// ── u143 ── tools/p143-migdal-calibrate.mjs — the calibration of "מגדל הנדבכים" (spec gal-2 §3.7, with the lead's change: the bot
// looks ahead in the physics, and K/H stay near the spec's table).
//   node tools/p143-migdal-calibrate.mjs [--write] [--seeds 200] [--levels 1-30] [--jobs 4] [--json out.json]
// Every level is played by the bot (migdal/bot.js, with its look-ahead) with bot seeds 1…S (S = 200), in the real physics, from
// the level's seed.
//  0. One run per bot seed is enough for every K (or H): the bot's choices never read K or H, so a game with a larger K is the same
//     game up to the settle where the tower first holds K stones (and a race with a higher flag the same up to the settle where the
//     tower first reaches the lower one). Each run goes to the largest K (H) allowed and records every settle (stones in the tower,
//     hearts, height, stones used); the outcome for any smaller K (H) is read off that record — exactly what a run with that K gives.
//  1. The allowed range (the lead's rule): from the table's value, at most ±25% (rounded), and never below the calibrated K (H) of a
//     level of the same mode in an earlier group. (Decision, reported: the same rule is applied to a race's H, which only goes down.)
//  2. race: the highest H in the range whose rate of reaching the flag within N stones is at the group's bar (levels 1–12: 80%,
//     others 70%). Then G = the median of the stones used in the runs that reached the flag and P = the 10th percentile (both
//     rounded up; P = G − 1 when they are equal; P raised to the fewest stones any run needed when no run reaches it).
//  3. puzzle and survival: among the K in the range whose "ok" rate is at the bar, one whose "perfect" rate is inside the group's
//     band (1: 30–60%; 2: 20–45%; 3: 15–35%; 4: 10–25%; 5: 5–15%), the closest to the table's K (then the larger); when no K puts
//     perfect in the band, the one closest to it (the bar wins over the band, reported).
//  4. a level seed with no K (H) in the range at the bar is replaced (seed + 30, as in gazit; up to three times). When none holds
//     the bar, K (H) stays at the limit, with the level seed that comes closest, and the measured rates are reported — never lower.
// The results go into the CAL block of src/game/ulam/migdal/levels.js (--write). The rates are kept with each level (the daily
// challenge's check reads them).
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const LEVELS_FILE = path.join(ROOT, 'src/game/ulam/migdal/levels.js');

export const BAND = [[0.30, 0.60], [0.20, 0.45], [0.15, 0.35], [0.10, 0.25], [0.05, 0.15]];
export const groupOf = (n) => Math.floor((n - 1) / 6);           // 0…4
export const barOf = (n) => (groupOf(n) <= 1 ? 0.8 : 0.7);
/** the allowed range of K (or H) of level T, given the calibrated rows so far: [lo, hi, floor] */
export function rangeOf(T, table, cal) {
  const key = T.mode === 'race' ? 'H' : 'K', v = T[key];
  let floor = 0;
  for (let m = 1; m < T.n; m++) {
    const U = table[m - 1];
    if (U.mode !== T.mode || groupOf(m) >= groupOf(T.n)) continue;
    const c = cal[m - 1]; floor = Math.max(floor, (c && c[key]) ?? U[key]);
  }
  const lo = Math.max(Math.round(v * 0.75), floor), hi = Math.max(T.mode === 'race' ? v : Math.round(v * 1.25), floor);
  return [lo, hi, floor];
}
/** the outcome of one recorded run for K (puzzle, survival) or H (race) */
export function outcome(T, run, x) {
  for (const [inTower, lives, height, used] of run.settles) {
    if (T.mode === 'race') {
      if (height >= x - 0.02) return { won: true, used, lives, height };
      if (used >= T.N) return { won: false };
    } else {
      if (T.mode === 'puzzle' && height > T.L + 0.02) return { won: false };
      if (inTower >= x) return { won: true, used, lives, height };
    }
  }
  return { won: false };
}
// ── u143 review 1 ── the table row as the game plays it: level 1 has no turning (levels.js NO_TURN, T6)
let NO_TURN_SET = new Set();
const asPlayed = (T) => (NO_TURN_SET.has(T.n) ? { ...T, noTurn: true } : T);
// ── u143 review 1 (T4) ── a puzzle's "מושלם": no stone fell AND the finished tower's top ≤ L − M (+0.02). M is one of these, the one
// whose perfect rate is inside the group's band (nearest its middle; a tie: the larger M); none inside: the nearest (reported).
export const M_STEPS = [0.5, 1, 1.5, 2];
export function pickM(T, oc, band) {
  const N = oc.length, [bl, bh] = band, mid = (bl + bh) / 2;
  const dist = (p) => (p < bl ? bl - p : p > bh ? p - bh : 0);
  const vs = M_STEPS.map((M) => ({ M, perfect: oc.filter((x) => x.won && x.lives >= 3 && x.height <= T.L - M + 0.02).length / N }));
  vs.sort((x, y) => dist(x.perfect) - dist(y.perfect) || Math.abs(x.perfect - mid) - Math.abs(y.perfect - mid) || y.M - x.M);
  return { ...vs[0], inBand: dist(vs[0].perfect) === 0, all: vs };
}

if (!isMainThread) {
  const { makeGame } = await import('../src/game/ulam/migdal/model.js');
  const { makeBot } = await import('../src/game/ulam/migdal/bot.js');
  parentPort.on('message', ({ id, def, seeds }) => {
    const out = [];
    for (const s of seeds) {
      const g = makeGame(def), bot = makeBot(s), settles = [];
      while (g.status === 'play' && g.step < 400000) {
        if (g.canDrop()) {
          const m = bot(g);
          if (m && m.reinforce) g.reinforce(); else if (m) g.drop(m.rot, m.left); else break;
        }
        for (const e of g.tick()) if (e.type === 'settle') settles.push([e.inTower, g.lives, e.height, g.used]);
      }
      out.push({ s, settles, steps: g.step });
    }
    parentPort.postMessage({ id, out });
  });
}

const pct = (xs, q) => { const s = xs.slice().sort((x, y) => x - y); if (!s.length) return NaN; const i = (s.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
const r3 = (x) => Math.round(x * 1000) / 1000;

async function main() {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const S = +opt('--seeds', 200), JOBS = +opt('--jobs', 4), WRITE = args.includes('--write'), JSON_OUT = opt('--json', null);
  const [a, b] = String(opt('--levels', '1-30')).split('-').map(Number);
  const RESCUE = opt('--rescue', null), MODES = opt('--modes', 'race,puzzle,survival').split(','), PLUS = +opt('--plus', 2);
  const { TABLE: TABLE0, CAL: OLD, LEVELS, NO_TURN } = await import('../src/game/ulam/migdal/levels.js');
  NO_TURN_SET = NO_TURN || new Set();
  const TABLE = TABLE0.map(asPlayed);
  const PLINE = args.includes('--perfect-line'), LOWER = opt('--lower', null), OKMIN = +opt('--okmin', 0.35);
  const pool = Array.from({ length: JOBS }, () => new Worker(fileURLToPath(import.meta.url)));
  let nextId = 0; const waiting = new Map();
  for (const w of pool) w.on('message', ({ id, out }) => { const f = waiting.get(id); waiting.delete(id); f(out); });
  const runAll = async (def) => {
    const seeds = Array.from({ length: S }, (_, k) => k + 1);
    const parts = pool.map((w, j) => seeds.filter((_, k) => k % JOBS === j));
    const res = await Promise.all(parts.map((p, j) => new Promise((r) => { const id = nextId++; waiting.set(id, r); pool[j].postMessage({ id, def, seeds: p }); })));
    return res.flat().sort((x, y) => x.s - y.s);
  };
  const t0 = Date.now();
  const CAL = [], report = [];
  if (RESCUE) {
    const list = RESCUE === 'auto' ? OLD.map((c, k) => (c && c.rates.ok < 0.6 ? k + 1 : 0)).filter(Boolean) : RESCUE.split(',').map(Number);
    CAL.push(...OLD);
    for (const n of list) {
      const t1 = Date.now(), T = TABLE[n - 1];
      const r = await rescue(T, OLD[n - 1], rangeOf(T, TABLE, OLD), runAll, PLUS);
      CAL[n - 1] = r.cal; report.push({ n, mode: T.mode, table: T.K, ...r.cal, tries: r.tries, secs: (Date.now() - t1) / 1000 });
      console.log(`level ${String(n).padStart(2)} ${T.mode.padEnd(8)} ${JSON.stringify(r.cal)}  (${r.tries.join(' · ')})  ${((Date.now() - t1) / 1000).toFixed(0)}s / ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
  // ── u143 review 1 (T4) ── the puzzle levels' "קו המושלם": the level as calibrated (seed, K, help), one run per bot seed, M picked
  if (PLINE) {
    CAL.push(...OLD);
    for (let n = a; n <= b; n++) {
      const T = TABLE[n - 1]; if (T.mode !== 'puzzle') continue;
      const t1 = Date.now(), L = LEVELS[n - 1], c0 = OLD[n - 1];
      const res = await runAll({ ...L, M: undefined });
      const oc = res.map((run) => outcome(T, run, L.K)), N = oc.length;
      const ok = oc.filter((x) => x.won).length / N, good = oc.filter((x) => x.won && x.lives >= 2).length / N;
      const pm = pickM(T, oc, BAND[groupOf(n)]);
      const old = (c0.note || '').replace(/;? ?perfect outside the band( \(the ok bar wins\))?/g, '').replace(/;? ?perfect line M [\d.]+[^;]*/g, '').replace(/^; /, '');
      const note = [old, `perfect line M ${pm.M} (build 143 review: perfect = no stone fell and the top ≤ L − M)`, pm.inBand ? '' : 'perfect outside the band'].filter(Boolean).join('; ');
      CAL[n - 1] = { ...c0, M: pm.M, rates: { ok: r3(ok), good: r3(good), perfect: r3(pm.perfect) }, note };
      report.push({ n, M: pm.M, all: pm.all, ok, good });
      console.log(`level ${String(n).padStart(2)} puzzle K ${L.K} L ${L.L}: ok ${r3(ok)} good ${r3(good)} old perfect ${c0.rates.perfect} → M ${pm.M} perfect ${r3(pm.perfect)}${pm.inBand ? '' : ' (outside the band)'}  [${pm.all.map((v) => `M${v.M} ${r3(v.perfect)}`).join(' ')}]  ${((Date.now() - t1) / 1000).toFixed(0)}s`);
    }
  }
  // ── u143 review 1 (T5) ── a survival level the bot cannot pass: K lower than the floor (hazards, wind and help kept) until ok ≥ OKMIN
  if (LOWER) {
    if (!CAL.length) CAL.push(...OLD);
    for (const n of LOWER.split(',').map(Number)) {
      const T = TABLE[n - 1], t1 = Date.now(), L = LEVELS[n - 1], c0 = OLD[n - 1];
      const res = await runAll({ ...L });
      let v = null;
      for (let K = L.K; K >= 1; K--) {
        const oc = res.map((run) => outcome(T, run, K)), N = oc.length;
        v = { K, ok: oc.filter((x) => x.won).length / N, good: oc.filter((x) => x.won && x.lives >= 2).length / N, perfect: oc.filter((x) => x.won && x.lives >= 3).length / N };
        console.log(`  level ${n} K ${K}: ok ${r3(v.ok)} good ${r3(v.good)} perfect ${r3(v.perfect)}`);
        if (v.ok >= OKMIN) break;
      }
      let note = (c0.note || '').replace(/K \d+→\d+/, `K ${T.K}→${v.K}`).replace(/;? ?still under 0\.6: hand check \([\d.]+\)/, '').replace(/;? ?K lowered under the floor[^;]*/, '');
      note += `; K lowered under the floor to ${v.K} (build 143 review: ok ≥ ${OKMIN}; hazards, wind and help kept)`;
      if (v.ok < RESCUE_OK) note += `; still under ${RESCUE_OK}: hand check (${r3(v.ok)})`;
      CAL[n - 1] = { ...c0, K: v.K, rates: { ok: r3(v.ok), good: r3(v.good), perfect: r3(v.perfect) }, note };
      console.log(`level ${String(n).padStart(2)} ${JSON.stringify(CAL[n - 1])}  ${((Date.now() - t1) / 1000).toFixed(0)}s`);
    }
  }
  for (let n = 1; n <= 30 && !RESCUE && !PLINE && !LOWER; n++) {
    const T = TABLE[n - 1];
    if (n < a || n > b || !MODES.includes(T.mode)) { CAL.push(OLD[n - 1] || null); continue; }
    const t1 = Date.now();
    const range = rangeOf(T, TABLE, CAL);
    let r = T.mode === 'race' ? await calRace(T, range, runAll) : await calCount(T, range, runAll);
    if (T.mode !== 'race' && r.cal.rates.ok < RESCUE_OK) { const r2 = await rescue(T, r.cal, range, runAll, PLUS); r = { cal: r2.cal, tries: [...r.tries, ...r2.tries] }; }
    CAL.push(r.cal); report.push({ n, mode: T.mode, table: T.mode === 'race' ? T.H : T.K, range, ...r.cal, tries: r.tries, secs: (Date.now() - t1) / 1000 });
    console.log(`level ${String(n).padStart(2)} ${T.mode.padEnd(8)} range ${range[0]}–${range[1]} ${JSON.stringify(r.cal)}  (${r.tries.join(' · ')})  ${((Date.now() - t1) / 1000).toFixed(0)}s / ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  for (const w of pool) w.terminate();
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(report, null, 1));
  if (WRITE) {
    const src = fs.readFileSync(LEVELS_FILE, 'utf8');
    const lines = CAL.map((c, k) => `  ${c ? JSON.stringify(c).replace(/"(\w+)":/g, '$1: ').replace(/,(?=\w)/g, ', ') : 'null'},   // ${k + 1}`);
    const block = `// ── CAL (written by tools/p143-migdal-calibrate.mjs --write) ──\n// bot seeds 1…${S} (with the look-ahead); written ${new Date().toISOString().slice(0, 10)}\nexport const CAL = [\n${lines.join('\n')}\n];\n// ── /CAL ──`;
    const out = src.replace(/\/\/ ── CAL \(written[\s\S]*?\/\/ ── \/CAL ──/, block);
    if (out === src) throw new Error('CAL block not found');
    fs.writeFileSync(LEVELS_FILE, out);
    console.log('CAL written to', LEVELS_FILE);
  }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

async function calRace(T, [lo, hi], runAll) {
  const tries = [], bar = barOf(T.n);
  let best = null;
  for (let sw = 0; sw < 4; sw++) {
    const seed = T.seed + 30 * sw;
    const res = await runAll({ ...T, seed, H: hi, lives: 3, G: 0, P: 0 });
    for (let H = hi; H >= lo; H--) {
      const oc = res.map((run) => outcome(T, run, H)), won = oc.filter((x) => x.won), rate = won.length / oc.length;
      tries.push(`seed ${seed} H ${H}: ${(rate * 100).toFixed(0)}%`);
      if (H === lo && (!best || rate > best.rate)) best = { seed, H, oc, rate };
      if (rate >= bar) return { cal: raceCal(T, seed, H, oc, ''), tries };
    }
  }
  return { cal: raceCal(T, best.seed, best.H, best.oc, `H at the limit ${best.H}: ok under the bar`), tries };
}
function raceCal(T, seed, H, oc, extra) {
  const won = oc.filter((x) => x.won), rate = won.length / oc.length, used = won.map((x) => x.used);
  let G = Math.min(T.N, Math.ceil(pct(used, 0.5) - 1e-9)), P = Math.max(1, Math.ceil(pct(used, 0.1) - 1e-9));
  if (P >= G) P = Math.max(1, G - 1);
  let pNote = '';
  // (decision, reported: a P that no bot run reaches would make "perfect" impossible — then P = the fewest stones any run needed,
  // and G at least P + 1)
  if (used.length && !used.some((u) => u <= P)) { P = Math.min(...used); if (G <= P) G = Math.min(T.N, P + 1); pNote = 'P raised to the fewest stones the bot needed'; }
  const good = won.filter((x) => x.used <= G).length / oc.length, perfect = won.filter((x) => x.used <= P).length / oc.length;
  const cal = { seed, H, G, P, rates: { ok: r3(rate), good: r3(good), perfect: r3(perfect) } };
  const notes = [seed !== T.seed ? `seed+${seed - T.seed}` : '', H !== T.H ? `H ${T.H}→${H}` : '', pNote, extra].filter(Boolean);
  if (notes.length) cal.note = notes.join('; ');
  return cal;
}

async function calCount(T, [lo, hi], runAll) {
  const tries = [], bar = barOf(T.n), [bl, bh] = BAND[groupOf(T.n)];
  const dist = (v) => (v.perfect < bl ? bl - v.perfect : v.perfect > bh ? v.perfect - bh : 0);
  let best = null;
  for (let sw = 0; sw < 4; sw++) {
    const seed = T.seed + 30 * sw;
    const res = await runAll({ ...T, seed, K: hi, lives: 3 });
    const vs = [];
    for (let K = lo; K <= hi; K++) {
      const oc = res.map((run) => outcome(T, run, K)), N = oc.length;
      const v = { K, ok: oc.filter((x) => x.won).length / N, good: oc.filter((x) => x.won && x.lives >= 2).length / N, perfect: oc.filter((x) => x.won && x.lives >= 3).length / N };
      vs.push(v);
    }
    tries.push(`seed ${seed}: ` + vs.map((v) => `K${v.K} ${(v.ok * 100).toFixed(0)}/${(v.perfect * 100).toFixed(0)}`).join(' '));
    const atBar = vs.filter((v) => v.ok >= bar);
    if (atBar.length) {
      atBar.sort((x, y) => dist(x) - dist(y) || Math.abs(x.K - T.K) - Math.abs(y.K - T.K) || y.K - x.K);
      const v = atBar[0], c = countCal(T, seed, v);
      if (dist(v) > 0) c.note = (c.note ? c.note + '; ' : '') + 'perfect outside the band (the ok bar wins)';
      return { cal: c, tries };
    }
    if (!best || vs[0].ok > best.v.ok) best = { seed, v: vs[0] };
  }
  const c = countCal(T, best.seed, best.v);
  c.note = (c.note ? c.note + '; ' : '') + `K at the limit ${best.v.K}: ok under the bar${dist(best.v) > 0 ? '; perfect outside the band' : ''}`;
  return { cal: c, tries };
}
// ── the lead's rescue of a puzzle or survival level still under 0.60 after the calibration above (final round): K as calibrated,
// "חיזוק" +1, then +2 over the table (no more); only then K lower, to at most −35% of the table (the same floor). No hazard is
// softened. What is still under 0.60 stays, noted "still under 0.6: hand check".
export const RESCUE_OK = 0.6;
async function rescue(T, c, [, , floor], runAll, plus = 2) {
  const tries = [], seed = c.seed, K0 = c.K, lo = Math.max(Math.round(T.K * 0.65), floor);
  const rates = (res, K) => { const oc = res.map((run) => outcome(T, run, K)), N = oc.length; return { K, ok: oc.filter((x) => x.won).length / N, good: oc.filter((x) => x.won && x.lives >= 2).length / N, perfect: oc.filter((x) => x.won && x.lives >= 3).length / N }; };
  const pc = (v) => `${(v.ok * 100).toFixed(1)}%`;
  const done = (v, help, note = []) => {
    const cal = { seed, K: v.K, help, rates: { ok: r3(v.ok), good: r3(v.good), perfect: r3(v.perfect) } };
    const notes = [seed !== T.seed ? `seed+${seed - T.seed}` : '', v.K !== T.K ? `K ${T.K}→${v.K}` : '', `help ${T.help}→${help}`, ...note];
    if (v.ok < RESCUE_OK) notes.push(`still under ${RESCUE_OK}: hand check (${r3(v.ok)})`);
    cal.note = notes.filter(Boolean).join('; ');
    return { cal, tries };
  };
  let res, h;
  for (h = T.help + 1; h <= T.help + plus; h++) {
    res = await runAll({ ...T, seed, K: K0, help: h, lives: 3 });
    const v = rates(res, K0); tries.push(`K${K0} help ${h}: ${pc(v)}`);
    if (v.ok >= RESCUE_OK) return done(v, h);
  }
  h = T.help + plus;
  let v = rates(res, K0);
  for (let K = K0 - 1; K >= lo; K--) {
    v = rates(res, K); tries.push(`K${K} help ${h}: ${pc(v)}`);
    if (v.ok >= RESCUE_OK) break;
  }
  return done(v, h, v.K < K0 ? [`K lowered (help +${plus} not enough)`] : []);
}
function countCal(T, seed, v) {
  const c = { seed, K: v.K, rates: { ok: r3(v.ok), good: r3(v.good), perfect: r3(v.perfect) } };
  const notes = [seed !== T.seed ? `seed+${seed - T.seed}` : '', v.K !== T.K ? `K ${T.K}→${v.K}` : ''].filter(Boolean);
  if (notes.length) c.note = notes.join('; ');
  return c;
}

if (isMainThread && process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await main();
