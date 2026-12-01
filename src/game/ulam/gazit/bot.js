/* ── u142 ── gazit/bot.js — the greedy bot that calibrates T (spec v4 §4.2). Pure.
 * The bot picks the placement (any stone left on the tray, any cell) that clears the most courses; between those, the one
 * that leaves the most contiguous room (roomScore below). Among equal placements it chooses at random by
 * its own seed; with probability 10% it takes the second-best value instead (a child who does not play perfectly).
 * The level's board and trays are fixed by the level's seed; the 200 runs differ only in the bot's seed (1…200).
 * T = the median of the stones the bot needed over its winning runs. A level the bot wins under 40% is replaced (seed+1). */
import { SHAPES } from './shapes.js';
import { makeGame, fitsAt, clearLines, rng, N } from './model.js';

const MAX_STONES = 300;
/** "the most contiguous room" (§4.2): the sum, over the 8 rows and 8 columns, of the square of each empty run's length —
 *  long unbroken empty runs score high, scattered holes low. (The biggest 4-connected region was
 *  tried first: on an open board every placement ties with it, so the bot played at random and finished almost nothing.) */
function roomScore(kind) {
  let s = 0;
  for (let a = 0; a < N; a++) {
    let x = 0, y = 0;
    for (let b = 0; b < N; b++) {
      if (!kind[a * N + b]) x++; else { s += x * x; x = 0; }
      if (!kind[b * N + a]) y++; else { s += y * y; y = 0; }
    }
    s += x * x + y * y;
  }
  return s;
}
/** every legal placement with its value (courses × 10000 + the room left) */
export function candidates(g) {
  const { kind, logId, logs } = g.raw(), tray = g.tray, used = g.used, out = [];
  const tk = new Int8Array(N * N), tl = new Int8Array(N * N);
  for (let slot = 0; slot < 3; slot++) {
    if (used[slot]) continue;
    const si = tray[slot], sh = SHAPES[si];
    for (let r = 0; r + sh.h <= N; r++) for (let c = 0; c + sh.w <= N; c++) {
      if (!fitsAt(kind, si, r, c)) continue;
      tk.set(kind); tl.set(logId);
      for (const [dr, dc] of sh.cells) tk[(r + dr) * N + c + dc] = 1;
      const cl = clearLines(tk, tl, logs.map((l) => ({ ...l })));
      out.push({ slot, r, c, v: cl.lines * 10000 + roomScore(tk) });
    }
  }
  return out;
}

export function choose(cands, R) {
  if (!cands.length) return null;
  let b1 = -1, b2 = -1;
  for (const x of cands) { if (x.v > b1) { b2 = b1; b1 = x.v; } else if (x.v < b1 && x.v > b2) b2 = x.v; }
  const want = b2 >= 0 && R() < 0.1 ? b2 : b1;
  const pool = cands.filter((x) => x.v === want);
  return pool[Math.floor(R() * pool.length)];
}

/** one bot run of a level row (or an endless def) → { won, stones, lines, moves } */
export function botRun(def, botSeed) {
  const g = makeGame(def), R = rng((botSeed * 2654435761) >>> 0 ^ 0x5bd1e995);
  while (g.status === 'play' && g.stones < MAX_STONES) {
    const m = choose(candidates(g), R);
    if (!m) break;
    g.place(m.slot, m.r, m.c);
  }
  return { won: g.status === 'won', stones: g.stones, lines: g.lines, grade: g.grade(), moves: g.moves() };
}

const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };   // (even count: the upper middle)

/** calibrate a level row: from its seed upward, the first seed the bot wins at least 40% of 200 runs; T = the median.
 *  ── u142 integ ── a replaced seed steps by the row's own stride (row.seedStride: levels.js gives 30, the number of levels, and
 *  level i starts at SEED0 + i), so the seeds of two levels never meet (levels 26–30 had all landed on 4234: the same trays). */
export function calibrate(row, { runs = 200, maxTries = 40 } = {}) {
  const stride = row.seedStride || 1;
  for (let t = 0; t < maxTries; t++) {
    const seed = row.seed + t * stride, def = { ...row, seed };
    const won = [];
    for (let b = 1; b <= runs; b++) { const x = botRun(def, b); if (x.won) won.push(x.stones); }
    if (won.length >= 0.4 * runs) return { seed, T: median(won), rate: won.length / runs, tries: t + 1 };
  }
  return null;
}
