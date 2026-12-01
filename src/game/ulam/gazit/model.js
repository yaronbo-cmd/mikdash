/* ── u142 ── gazit/model.js — the pure model of "נדבכי גזית" (spec v4 §4; a copy of Block Blast). No DOM.
 *
 *   const g = makeGame(def)       def = a level row of levels.js ({ seed, pre, rocks, logs, weights, goal, T })
 *                                 or an endless run ({ endless:true, seed, target })
 *   g.fits(slot, r, c) · g.preview(slot, r, c) → { ok, rows, cols } · g.place(slot, r, c) → the move's event
 *   g.state() → a plain snapshot for the view · g.grade() → 'fail'|'ok'|'good'|'perfect'
 *
 * The board: 8×8. A cell holds nothing, a stone (placed or laid at the opening), a marked stone, a rock (two clears),
 * a cracked rock (one more) or a third of a cedar log (1×3, lying in its row).
 * A full row or column is a course ("נדבך") and clears: stones go, a rock takes one hit for each cleared line through it,
 * a log goes only when its own row clears (a column through a log clears around it and leaves the log).
 * The tray k is made from (seed, k, the board at that moment) only — never from the player (§4.1, the fair tray). */
import { SHAPES, BY_SIZE } from './shapes.js';

export const N = 8;
export const EMPTY = 0, STONE = 1, MARKED = 2, ROCK = 3, CRACKED = 4, LOG = 5;
export const ENDLESS_TARGET = { bronze: 15, silver: 25, gold: 35, diamond: 45, master: 60 };
const RANKS = ['bronze', 'silver', 'gold', 'diamond', 'master'];
const RANK_HE = { 'ארד': 'bronze', 'כסף': 'silver', 'זהב': 'gold', 'יהלום': 'diamond', 'מופת': 'master' };

// ── u142 ── the fixed generator (mulberry32) and the tray's seed mix
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mix = (seed, k) => {
  let h = (Math.imul(seed | 0, 0x9E3779B1) ^ Math.imul((k | 0) + 1, 0x85EBCA77)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x7FEB352D) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x846CA68B) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
};

/** weights {family key or shape id: weight} → a weight per library shape. A family's weight is shared equally by its
 *  orientations (a shape id names one orientation alone). */
export function shapeWeights(weights) {
  const w = new Float64Array(SHAPES.length);
  for (const [k, v] of Object.entries(weights || {})) {
    const fam = SHAPES.filter((s) => s.key === k || s.id === k);
    for (const s of fam) w[s.i] += v / fam.length;
  }
  return w;
}
export const ALL_WEIGHTS = Object.fromEntries([...new Set(SHAPES.map((s) => s.key))].map((k) => [k, 1]));

/** the three raw picks of tray k (before the replacement rule) */
export function rawTray(seed, k, wts) {
  const w = wts instanceof Float64Array ? wts : shapeWeights(wts);
  const tot = w.reduce((a, b) => a + b, 0), R = rng(mix(seed, k)), out = [];
  for (let j = 0; j < 3; j++) {
    let x = R() * tot, i = 0;
    while (i < w.length - 1 && (x -= w[i]) >= 0) i++;
    while (w[i] === 0 && i > 0) i--;   // (float edge: never a zero-weight shape)
    out.push(i);
  }
  return out;
}

/** does shape si fit anywhere on the board (cells: Int8Array 64, non-zero = taken) */
export function fitsAt(cells, si, r, c) {
  const s = SHAPES[si];
  if (r < 0 || c < 0 || r + s.h > N || c + s.w > N) return false;
  for (const [dr, dc] of s.cells) if (cells[(r + dr) * N + c + dc]) return false;
  return true;
}
export function fitsAnywhere(cells, si) {
  const s = SHAPES[si];
  for (let r = 0; r + s.h <= N; r++) for (let c = 0; c + s.w <= N; c++) if (fitsAt(cells, si, r, c)) return true;
  return false;
}

/** the tray k (§4.1): three picks by the level's weights; if none fits the board, the third becomes the biggest library
 *  shape that fits (equal size: the first in library order); if no shape of the 37 fits, the tray stays and the game ends. */
export function dealTray(seed, k, cells, wts) {
  const t = rawTray(seed, k, wts);
  if (t.some((si) => fitsAnywhere(cells, si))) return { tray: t, replaced: false };
  const big = BY_SIZE.find((s) => fitsAnywhere(cells, s.i));
  if (!big) return { tray: t, replaced: false };
  return { tray: [t[0], t[1], big.i], replaced: true };
}

export function rankKey(rank) {
  if (typeof rank === 'number') return RANKS[Math.max(0, Math.min(4, rank | 0))];
  if (typeof rank === 'string') { if (RANKS.includes(rank)) return rank; if (RANK_HE[rank]) return RANK_HE[rank]; }
  return 'bronze';
}
export const endlessTarget = (rank) => ENDLESS_TARGET[rankKey(rank)];
/** the endless thresholds: ok 60%, good 100%, perfect 130% of the day's target (rounded up to whole courses) */
export const endlessBars = (target) => ({ ok: Math.ceil(target * 0.6 - 1e-9), good: target, perfect: Math.ceil(target * 1.3 - 1e-9) });
export function endlessGrade(lines, target) {
  const b = endlessBars(target);
  return lines >= b.perfect ? 'perfect' : lines >= b.good ? 'good' : lines >= b.ok ? 'ok' : 'fail';
}
/** the level grade (§4.2): goal = ok; goal within T stones = good; and a combo (or a clean yard) = perfect; stuck = fail */
export function levelGrade({ won, stones, T, combos, cleans }) {
  if (!won) return 'fail';
  if (stones > T) return 'ok';
  return combos > 0 || cleans > 0 ? 'perfect' : 'good';
}

/** the line-clear rule on a board (shared by the game and the bot's look-ahead). Mutates kind/logId; returns the move. */
export function clearLines(kind, logId, logs) {
  const rows = [], cols = [];
  for (let r = 0; r < N; r++) { let f = true; for (let c = 0; c < N; c++) if (!kind[r * N + c]) { f = false; break; } if (f) rows.push(r); }
  for (let c = 0; c < N; c++) { let f = true; for (let r = 0; r < N; r++) if (!kind[r * N + c]) { f = false; break; } if (f) cols.push(c); }
  const res = { rows, cols, lines: rows.length + cols.length, gone: [], marked: 0, rockHits: 0, rocksBroken: 0, logsOut: [] };
  if (!res.lines) return res;
  const hits = new Uint8Array(N * N);
  for (const r of rows) for (let c = 0; c < N; c++) hits[r * N + c]++;
  for (const c of cols) for (let r = 0; r < N; r++) hits[r * N + c]++;
  const rowSet = new Set(rows);
  for (let i = 0; i < N * N; i++) {
    if (!hits[i]) continue;
    const k = kind[i];
    if (k === STONE || k === MARKED) { if (k === MARKED) res.marked++; kind[i] = EMPTY; res.gone.push(i); }
    else if (k === ROCK || k === CRACKED) {
      const hp = (k === ROCK ? 2 : 1) - hits[i]; res.rockHits += Math.min(hits[i], k === ROCK ? 2 : 1);
      if (hp <= 0) { kind[i] = EMPTY; res.gone.push(i); res.rocksBroken++; } else kind[i] = CRACKED;
    } else if (k === LOG) {
      const L = logs[logId[i]];
      if (L && L.alive && rowSet.has(L.r)) {
        L.alive = false; res.logsOut.push(logId[i]);
        for (let d = 0; d < 3; d++) { const j = L.r * N + L.c + d; kind[j] = EMPTY; logId[j] = -1; res.gone.push(j); }
      }
    }
  }
  return res;
}

/** a new game. def: a level row, or { endless:true, seed, target, weights? } */
export function makeGame(def) {
  const endless = !!def.endless;
  const seed = def.seed | 0, goal = endless ? {} : { ...(def.goal || {}) }, T = endless ? Infinity : def.T;
  const wts = shapeWeights(def.weights || ALL_WEIGHTS);
  const target = endless ? (def.target || 15) : 0;
  const kind = new Int8Array(N * N), logId = new Int8Array(N * N).fill(-1), logs = [];
  for (const [r, c] of def.pre || []) kind[r * N + c] = goal.marked ? MARKED : STONE;   // (levels 6–10: the opening stones are the marked ones)
  for (const [r, c] of def.rocks || []) kind[r * N + c] = ROCK;
  for (const [r, c] of def.logs || []) {
    const id = logs.length; logs.push({ id, r, c, alive: true });
    for (let d = 0; d < 3; d++) { kind[r * N + c + d] = LOG; logId[r * N + c + d] = id; }
  }
  const S = {
    kind, logId, logs, k: 0, tray: [], used: [false, false, false], stones: 0, cellsPlaced: 0,
    lines: 0, comboLines: 0, combos: 0, cleans: 0, streak: 0, bestStreak: 0, score: 0,
    marked0: count(kind, MARKED), rocks0: count(kind, ROCK) + count(kind, CRACKED), logs0: logs.length,
    status: 'play', moves: [],
  };
  function count(a, v) { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] === v) n++; return n; }
  const left = () => ({ marked: count(kind, MARKED), rocks: count(kind, ROCK) + count(kind, CRACKED), logs: logs.filter((l) => l.alive).length });
  function goalDone() {
    if (endless) return false;
    const L = left();
    if (goal.lines != null && S.lines < goal.lines) return false;
    if (goal.combo != null && S.comboLines < goal.combo) return false;
    if (goal.marked && L.marked) return false;
    if (goal.rocks && L.rocks) return false;
    if (goal.logs && L.logs) return false;
    return true;
  }
  function deal() {
    const d = dealTray(seed, S.k, kind, wts);
    S.tray = d.tray; S.used = [false, false, false]; S.replaced = d.replaced;
  }
  /** stuck = none of the stones left on the tray fits */
  function stuck() { for (let j = 0; j < 3; j++) if (!S.used[j] && fitsAnywhere(kind, S.tray[j])) return false; return true; }
  deal();
  if (stuck()) S.status = 'stuck';

  const g = {
    def, endless, goal, T, target, seed,
    get status() { return S.status; },
    get tray() { return S.tray.slice(); },
    get used() { return S.used.slice(); },
    get k() { return S.k; },
    get stones() { return S.stones; },
    get lines() { return S.lines; },
    get score() { return S.score; },
    kindAt: (r, c) => kind[r * N + c],
    cells: () => kind,
    raw: () => ({ kind, logId, logs }),   // (the bot's look-ahead reads the board as it is; never written through)
    logs: () => logs.map((l) => ({ ...l })),
    left,
    /** the next tray's raw picks (shown in levels 21–25; the replacement rule may still change its third when it comes) */
    nextRaw: () => rawTray(seed, S.k + 1, wts),
    fits(slot, r, c) { return S.status === 'play' && !S.used[slot] && fitsAt(kind, S.tray[slot], r, c); },
    canUse(slot) { return S.status === 'play' && !S.used[slot] && fitsAnywhere(kind, S.tray[slot]); },
    /** what a drop would do: the cells and the rows/columns it would complete */
    preview(slot, r, c) {
      if (!g.fits(slot, r, c)) return { ok: false, rows: [], cols: [] };
      const sh = SHAPES[S.tray[slot]], tk = Int8Array.from(kind);
      for (const [dr, dc] of sh.cells) tk[(r + dr) * N + c + dc] = STONE;
      const rows = [], cols = [];
      for (let y = 0; y < N; y++) { let f = true; for (let x = 0; x < N; x++) if (!tk[y * N + x]) { f = false; break; } if (f) rows.push(y); }
      for (let x = 0; x < N; x++) { let f = true; for (let y = 0; y < N; y++) if (!tk[y * N + x]) { f = false; break; } if (f) cols.push(x); }
      return { ok: true, rows, cols, cells: sh.cells.map(([dr, dc]) => [r + dr, c + dc]) };
    },
    place(slot, r, c) {
      if (!g.fits(slot, r, c)) return null;
      const si = S.tray[slot], sh = SHAPES[si];
      const placed = sh.cells.map(([dr, dc]) => (r + dr) * N + c + dc);
      for (const i of placed) kind[i] = STONE;
      S.used[slot] = true; S.stones++; S.cellsPlaced += sh.n;
      const cl = clearLines(kind, logId, logs);
      const L = cl.lines;
      S.lines += L;
      if (L >= 2) { S.comboLines += L; S.combos++; }
      S.streak = L ? S.streak + 1 : 0; S.bestStreak = Math.max(S.bestStreak, S.streak);
      const clean = L > 0 && kind.every((v) => v === EMPTY);
      if (clean) S.cleans++;
      // the inner score (record only): a cell 1, a course 10; the combo (lines in the move) and the streak multiply
      const pts = sh.n + 10 * L * Math.max(1, L) * Math.max(1, S.streak);
      S.score += pts;
      const ev = { slot, si, r, c, placed, ...cl, combo: L >= 2 ? L : 0, streak: S.streak, clean, points: pts, newTray: false, won: false, stuck: false };
      S.moves.push([slot, r, c]);
      if (goalDone()) { S.status = 'won'; ev.won = true; return ev; }
      if (S.used.every(Boolean)) { S.k++; deal(); ev.newTray = true; ev.replaced = S.replaced; }
      if (stuck()) { S.status = 'stuck'; ev.stuck = true; }
      return ev;
    },
    grade() {
      if (endless) return endlessGrade(S.lines, target);
      return levelGrade({ won: S.status === 'won', stones: S.stones, T, combos: S.combos, cleans: S.cleans });
    },
    state() {
      return {
        kind: Array.from(kind), logs: logs.map((l) => ({ ...l })), tray: S.tray.slice(), used: S.used.slice(), k: S.k,
        stones: S.stones, lines: S.lines, comboLines: S.comboLines, combos: S.combos, cleans: S.cleans, streak: S.streak,
        bestStreak: S.bestStreak, score: S.score, status: S.status, left: left(),
        start: { marked: S.marked0, rocks: S.rocks0, logs: S.logs0 },
      };
    },
    stats() {
      return { lines: S.lines, comboLines: S.comboLines, combos: S.combos, cleans: S.cleans, stones: S.stones, bestStreak: S.bestStreak, trays: S.k + 1, T: endless ? null : T, target: endless ? target : null };
    },
    moves: () => S.moves.map((m) => m.slice()),
  };
  return g;
}
