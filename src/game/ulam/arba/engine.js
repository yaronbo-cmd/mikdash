/* ── u153 ── arba/engine.js — the builder of "ארבע בנדבך" (spec gal-4 §2.8, §10.1.3–5). One engine for the builder (10 grades),
 * the player bot (bot.js), the hint and the puzzles' answers.
 *  · A bitboard of 7 × 6 (+1 sentinel bit a column = 49 bits, kept as two 32-bit words lo/hi; bit = col·7 + row, row 0 = bottom)
 *    per side, plus the cornerstone (counts for both, §10.1.6) and the occupied cells; PopOut moves a whole column.
 *  · Negamax with alpha-beta, a transposition table (Zobrist keys from a fixed generator), the fixed order [3,2,4,1,5,0,6] inside
 *    the tree and the station's own preference list at the root (ties: the first in that list wins, §2.8).
 *  · Iterative deepening up to the grade's depth, under a cap of 200,000 nodes a turn (the depth drops when the cap is hit: the
 *    last complete depth answers). The cap is the ONLY limit (no clock), so the same board always gives the same column.
 *  · The search is an explicit stack, so it can run in slices (~5,000 nodes between frames, §10.1.3): startSearch(...).step(n).
 *  · No Math.random anywhere.
 * Moves are ints: 0…6 drop in that column, 7…13 pop that column (7 + c). */
import { R, C, EMPTY, ROCK, CORNER, ORDER } from './rules.js';

export const NODE_CAP = 200000, SLICE = 5000, WIN = 1000000, MATE = WIN - 1000, MAX_PLY_POP = 120;
/** the ten grades (§2.8 table): rule = the simple builders 1–3; depth in plies (a "move" of the table = one ply); full = the
 *  evaluation at the search's horizon: 0 = the plain one (the centre; the search itself sees every four it reaches), 2 = the full
 *  one (open threats, Allis' odd/even rule, the centre). The table's merged row "7–8: search 8 + the full evaluation" is split
 *  as 7 = depth 8 with the plain evaluation and 8 = depth 8 with the full one: measured against the depth-6 player bot (§2.9),
 *  the plain evaluation at depths 2/4/6 gives 86/66/77% wins (the 60–90% band of 11–24), depth 8 plain 38% and full 54% (the
 *  35–70% band of 25–48), depths 10/12 full 18/12% (the 15–45% band of 49–60). (1 = threats without parity, kept for tools.) */
export const GRADES = {
  1: { rule: 1 }, 2: { rule: 2 }, 3: { rule: 3 },
  4: { depth: 2, full: 0 }, 5: { depth: 4, full: 0 }, 6: { depth: 6, full: 0 },
  7: { depth: 8, full: 0 }, 8: { depth: 8, full: 2 }, 9: { depth: 10, full: 2 }, 10: { depth: 12, full: 2 },
};

/* ───────── the fixed keys (mulberry32 with a fixed seed: no chance, the same keys everywhere) ───────── */
function mul32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) | 0; }; }
const ZG = mul32(153004);
const Z1 = new Int32Array(42 * 4), Z2 = new Int32Array(42 * 4);
for (let i = 0; i < Z1.length; i++) { Z1[i] = ZG(); Z2[i] = ZG(); }
const S1 = ZG(), S2 = ZG();
const COL_LO = new Int32Array(7), COL_HI = new Int32Array(7);
for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) { const i = c * 7 + r; if (i < 32) COL_LO[c] |= 1 << i; else COL_HI[c] |= 1 << (i - 32); }

/** four in a row anywhere in the 49-bit mask (hi:lo) */
export function has4(lo, hi) {
  let mlo = lo & ((lo >>> 1) | (hi << 31)), mhi = hi & (hi >>> 1);
  if ((mlo & ((mlo >>> 2) | (mhi << 30))) | (mhi & (mhi >>> 2))) return true;
  mlo = lo & ((lo >>> 7) | (hi << 25)); mhi = hi & (hi >>> 7);
  if ((mlo & ((mlo >>> 14) | (mhi << 18))) | (mhi & (mhi >>> 14))) return true;
  mlo = lo & ((lo >>> 6) | (hi << 26)); mhi = hi & (hi >>> 6);
  if ((mlo & ((mlo >>> 12) | (mhi << 20))) | (mhi & (mhi >>> 12))) return true;
  mlo = lo & ((lo >>> 8) | (hi << 24)); mhi = hi & (hi >>> 8);
  if ((mlo & ((mlo >>> 16) | (mhi << 16))) | (mhi & (mhi >>> 16))) return true;
  return false;
}

/* the 69 windows of four (cell index = c·6 + r, r = 0 bottom) */
const WIN4 = (() => {
  const out = [];
  for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    const cs = []; for (let k = 0; k < 4; k++) { const cc = c + dc * k, rr = r + dr * k; if (cc < 0 || cc > 6 || rr < 0 || rr > 5) break; cs.push(cc * 6 + rr); }
    if (cs.length === 4) out.push(...cs);
  }
  return Int8Array.from(out);
})();
const CW = [1, 2, 3, 5, 3, 2, 1];

export const NONE = 0, MOVER_WINS = 1, OTHER_WINS = 2;

/** a position: the cells (c·6 + r, r = 0 bottom), the heights, the masks, the key, the side to move */
export class Pos {
  constructor() {
    this.cells = new Int8Array(42).fill(EMPTY); this.h = new Int8Array(7);
    this.lo = new Int32Array(2); this.hi = new Int32Array(2); this.clo = 0; this.chi = 0;
    this.side = 0; this.pop = false; this.k1 = 0; this.k2 = 0; this.ply = 0; this.maxPly = 0;
  }
  /** from a rules board (b[r][c], r = 0 top) */
  static from(b, side, pop = false, o = {}) {
    const P = new Pos(); P.side = side; P.pop = !!pop; P.ply = o.ply || 0; P.maxPly = o.maxPly != null ? o.maxPly : (pop ? MAX_PLY_POP : 0);
    for (let c = 0; c < C; c++) {
      let h = 0;
      for (let r = 0; r < R; r++) { const v = b[R - 1 - r][c]; if (v === EMPTY) break; P.cells[c * 6 + r] = v; h++; }
      P.h[c] = h;
      P.colBits(c);
      P.k1 ^= P.colKey1(c); P.k2 ^= P.colKey2(c);
    }
    if (side === 1) { P.k1 ^= S1; P.k2 ^= S2; }
    return P;
  }
  board() { const b = Array.from({ length: R }, () => new Array(C).fill(EMPTY)); for (let c = 0; c < C; c++) for (let r = 0; r < 6; r++) b[R - 1 - r][c] = this.cells[c * 6 + r]; return b; }
  colBits(c) {
    const nl = ~COL_LO[c], nh = ~COL_HI[c];
    this.lo[0] &= nl; this.lo[1] &= nl; this.hi[0] &= nh; this.hi[1] &= nh; this.clo &= nl; this.chi &= nh;
    for (let r = 0; r < this.h[c]; r++) {
      const v = this.cells[c * 6 + r], i = c * 7 + r;
      if (v === 0 || v === 1) { if (i < 32) this.lo[v] |= 1 << i; else this.hi[v] |= 1 << (i - 32); }
      else if (v === CORNER) { if (i < 32) this.clo |= 1 << i; else this.chi |= 1 << (i - 32); }
    }
  }
  colKey1(c) { let k = 0; for (let r = 0; r < this.h[c]; r++) k ^= Z1[(c * 6 + r) * 4 + this.cells[c * 6 + r]]; return k; }
  colKey2(c) { let k = 0; for (let r = 0; r < this.h[c]; r++) k ^= Z2[(c * 6 + r) * 4 + this.cells[c * 6 + r]]; return k; }
  four(p) { return has4(this.lo[p] | this.clo, this.hi[p] | this.chi); }
  canDrop(c) { return this.h[c] < 6; }
  canPop(c) { return this.pop && this.cells[c * 6] === this.side; }
  legal(m) { return m < 7 ? this.canDrop(m) : this.canPop(m - 7); }
  /** play move m for the side to move → NONE | MOVER_WINS | OTHER_WINS */
  make(m) {
    const s = this.side;
    if (m < 7) {
      const c = m, r = this.h[c], i = c * 7 + r, ci = c * 6 + r;
      this.cells[ci] = s; this.h[c] = r + 1;
      if (i < 32) this.lo[s] |= 1 << i; else this.hi[s] |= 1 << (i - 32);
      this.k1 ^= Z1[ci * 4 + s] ^ S1; this.k2 ^= Z2[ci * 4 + s] ^ S2;
      this.side = s ^ 1; this.ply++;
      return has4(this.lo[s] | this.clo, this.hi[s] | this.chi) ? MOVER_WINS : NONE;
    }
    const c = m - 7, base = c * 6, h = this.h[c];
    this.k1 ^= this.colKey1(c); this.k2 ^= this.colKey2(c);
    for (let r = 0; r < h - 1; r++) this.cells[base + r] = this.cells[base + r + 1];
    this.cells[base + h - 1] = EMPTY; this.h[c] = h - 1;
    this.colBits(c);
    this.k1 ^= this.colKey1(c) ^ S1; this.k2 ^= this.colKey2(c) ^ S2;
    this.side = s ^ 1; this.ply++;
    if (this.four(s)) return MOVER_WINS;
    return this.four(s ^ 1) ? OTHER_WINS : NONE;
  }
  unmake(m) {
    const s = this.side ^ 1; this.side = s; this.ply--;
    if (m < 7) {
      const c = m, r = this.h[c] - 1, i = c * 7 + r, ci = c * 6 + r;
      this.cells[ci] = EMPTY; this.h[c] = r;
      if (i < 32) this.lo[s] &= ~(1 << i); else this.hi[s] &= ~(1 << (i - 32));
      this.k1 ^= Z1[ci * 4 + s] ^ S1; this.k2 ^= Z2[ci * 4 + s] ^ S2;
      return;
    }
    const c = m - 7, base = c * 6, h = this.h[c];
    this.k1 ^= this.colKey1(c) ^ S1; this.k2 ^= this.colKey2(c) ^ S2;
    for (let r = h; r > 0; r--) this.cells[base + r] = this.cells[base + r - 1];
    this.cells[base] = s; this.h[c] = h + 1;
    this.colBits(c);
    this.k1 ^= this.colKey1(c); this.k2 ^= this.colKey2(c);
  }
  /** the legal moves in an order (drops in `order`, then pops in `order`) into arr from index at; → count */
  moves(arr, at = 0, order = ORDER) {
    let n = 0;
    for (let k = 0; k < 7; k++) { const c = order[k]; if (this.h[c] < 6) arr[at + n++] = c; }
    if (this.pop) for (let k = 0; k < 7; k++) { const c = order[k]; if (this.cells[c * 6] === this.side) arr[at + n++] = 7 + c; }
    return n;
  }
  /** the first column (in ORDER) where the side to move drops a four now, or −1 */
  dropWin(p = this.side, order = ORDER) {
    const lo = this.lo[p] | this.clo, hi = this.hi[p] | this.chi;
    for (let k = 0; k < 7; k++) {
      const c = order[k], r = this.h[c]; if (r >= 6) continue;
      const i = c * 7 + r;
      if (i < 32 ? has4(lo | (1 << i), hi) : has4(lo, hi | (1 << (i - 32)))) return c;
    }
    return -1;
  }
  stones() { let n = 0; for (let i = 0; i < 42; i++) if (this.cells[i] === 0 || this.cells[i] === 1) n++; return n; }
}

/* ───────── the evaluation (from the side to move): open threats (three and an empty cell), twos, the centre; the full one adds
 * Allis' rule: the player who moved first wants threats on odd rows (1st, 3rd, 5th from the bottom), the second on even rows ───────── */
export function evaluate(P, full, fp) {
  const s = P.side, o = s ^ 1, cells = P.cells, h = P.h;
  const lvl = full === true ? 2 : full === false || full == null ? 1 : full | 0;
  let sc = 0;
  for (let c = 0; c < 7; c++) for (let r = 0; r < h[c]; r++) { const v = cells[c * 6 + r]; if (v === s) sc += CW[c]; else if (v === o) sc -= CW[c]; }
  if (lvl === 0) return sc;   // the simple one: the centre only (the search itself sees the fours)
  full = lvl === 2;
  for (let w = 0; w < WIN4.length; w += 4) {
    let ns = 0, no = 0, ne = 0, ec = -1, rock = false;
    for (let k = 0; k < 4; k++) {
      const ci = WIN4[w + k], v = cells[ci];
      if (v === EMPTY) { ne++; ec = ci; } else if (v === CORNER) { ns++; no++; } else if (v === s) ns++; else if (v === o) no++; else { rock = true; break; }
    }
    if (rock) continue;
    // (the cornerstone sits in both counts: a window is "mine" when none of the other side's own stones is in it)
    const oOwn = countOwn(cells, w, o), sOwn = countOwn(cells, w, s);
    if (oOwn === 0 && ns + ne === 4) {
      if (ns === 3) { sc += 40; if (full) { const r = ec % 6; if ((r % 2 === 0) === (s === fp)) sc += 45; else sc += 5; } }
      else if (ns === 2) sc += 4;
    }
    if (sOwn === 0 && no + ne === 4) {
      if (no === 3) { sc -= 40; if (full) { const r = ec % 6; if ((r % 2 === 0) === (o === fp)) sc -= 45; else sc -= 5; } }
      else if (no === 2) sc -= 4;
    }
  }
  return sc;
}
function countOwn(cells, w, p) { let n = 0; for (let k = 0; k < 4; k++) if (cells[WIN4[w + k]] === p) n++; return n; }

/* ───────── the transposition table (one per page; a generation stamp makes every search start empty) ───────── */
const TT_BITS = 18, TT_N = 1 << TT_BITS, TT_MASK = TT_N - 1;
const T_KEY = new Int32Array(TT_N), T_VAL = new Int32Array(TT_N), T_GEN = new Int32Array(TT_N);
const T_DEP = new Int8Array(TT_N), T_FLAG = new Int8Array(TT_N), T_MOVE = new Int8Array(TT_N);
let GEN = 0;
const EXACT = 1, LOWER = 2, UPPER = 3;
const toTT = (v, ply) => (v >= MATE ? v + ply : v <= -MATE ? v - ply : v);
const fromTT = (v, ply) => (v >= MATE ? v - ply : v <= -MATE ? v + ply : v);

const MAXP = 64, INF = 2 * WIN;

/**
 * Start a search of P (it is changed while the search runs and restored when it ends or is aborted).
 *   o: { depth, full, order (the root's preference list, §2.8), cap (default 200,000), fp (the side that moved first) }
 * → { step(budget) → true when finished, result: { move, score, depth, nodes } }
 */
export function startSearch(P, o = {}) {
  const D = Math.max(1, o.depth | 0), full = o.full == null ? false : o.full, order = o.order || ORDER, cap = o.cap || NODE_CAP;
  const fp = o.fp != null ? o.fp : ((P.stones() % 2 === 0) ? P.side : P.side ^ 1);
  const gen = ++GEN;
  const mv = new Int8Array(MAXP * 14), n = new Int8Array(MAXP), k = new Int8Array(MAXP), cur = new Int8Array(MAXP), dl = new Int8Array(MAXP), bm = new Int8Array(MAXP);
  const al = new Float64Array(MAXP), be = new Float64Array(MAXP), a0 = new Float64Array(MAXP), bs = new Float64Array(MAXP);
  let sp = -1, iter = 0, nodes = 0, done = false;
  const S = { result: { move: -1, score: 0, depth: 0, nodes: 0 }, step, get nodes() { return nodes; }, get done() { return done; } };
  const order7 = order.slice();

  function finish() { done = true; S.result.nodes = nodes; }
  function pushRoot() {
    const c = P.moves(mv, 0, order7);
    if (!c) { S.result = { move: -1, score: 0, depth: iter, nodes }; finish(); return false; }
    n[0] = c; k[0] = 0; al[0] = -INF; be[0] = INF; a0[0] = -INF; bs[0] = -INF; bm[0] = -1; dl[0] = iter; sp = 0;
    return true;
  }
  /** enter the child at ply j (its side to move); → its value, or NaN when a frame was pushed */
  function enter(j, d, alpha, beta) {
    if (P.maxPly && P.ply >= P.maxPly) return 0;
    const at = j * 14;
    const cnt = P.moves(mv, at, ORDER);
    if (!cnt) return 0;
    if (P.dropWin() >= 0) return WIN - (j + 1);
    if (d <= 0 || j >= MAXP - 1) return evaluate(P, full, fp);
    const ti = P.k1 & TT_MASK;
    let ttm = -1;
    if (T_GEN[ti] === gen && T_KEY[ti] === P.k2) {
      ttm = T_MOVE[ti];
      if (T_DEP[ti] >= d) {
        const v = fromTT(T_VAL[ti], j), f = T_FLAG[ti];
        if (f === EXACT) return v;
        if (f === LOWER && v > alpha) alpha = v; else if (f === UPPER && v < beta) beta = v;
        if (alpha >= beta) return v;
      }
    }
    if (ttm >= 0) { for (let q = 0; q < cnt; q++) if (mv[at + q] === ttm) { for (let z = q; z > 0; z--) mv[at + z] = mv[at + z - 1]; mv[at] = ttm; break; } }
    n[j] = cnt; k[j] = 0; al[j] = alpha; a0[j] = alpha; be[j] = beta; bs[j] = -INF; bm[j] = -1; dl[j] = d; sp = j;
    return NaN;
  }
  function consume(i, v, m) {
    if (v > bs[i]) { bs[i] = v; bm[i] = m; }
    if (v > al[i]) al[i] = v;
    if (al[i] >= be[i]) k[i] = n[i];
  }
  function store(i) {
    if (i === 0) return;
    const ti = P.k1 & TT_MASK, v = bs[i];
    T_GEN[ti] = gen; T_KEY[ti] = P.k2; T_VAL[ti] = toTT(v, i); T_DEP[ti] = dl[i]; T_MOVE[ti] = bm[i];
    T_FLAG[ti] = v <= a0[i] ? UPPER : v >= be[i] ? LOWER : EXACT;
  }
  function abort() { for (let i = sp; i >= 1; i--) P.unmake(cur[i - 1]); sp = -1; }

  function step(budget = Infinity) {
    if (done) return true;
    const stop = nodes + budget;
    while (!done) {
      if (sp < 0) {
        if (iter >= D) { finish(); return true; }
        iter++;
        if (!pushRoot()) return true;
      }
      if (nodes >= cap) { abort(); finish(); return true; }
      if (nodes >= stop) return false;
      const i = sp;
      if (k[i] < n[i]) {
        const m = mv[i * 14 + k[i]++];
        cur[i] = m;
        const st = P.make(m); nodes++;
        let v;
        if (st === MOVER_WINS) v = WIN - (i + 1);
        else if (st === OTHER_WINS) v = -(WIN - (i + 1));
        else {
          const r = enter(i + 1, dl[i] - 1, -be[i], -al[i]);
          if (r !== r) continue;
          v = -r;
        }
        P.unmake(m);
        consume(i, v, m);
      } else {
        const val = bs[i];
        store(i);
        sp--;
        if (i === 0) {
          S.result = { move: bm[0], score: val, depth: iter, nodes };
          if (val >= MATE) { finish(); return true; }   // a forced win found: deeper only repeats it
          continue;
        }
        const m = cur[i - 1];
        P.unmake(m);
        consume(i - 1, -val, m);
      }
    }
    return true;
  }
  return S;
}
/** a whole search at once (the tools, the tests, the bot) */
export function search(P, o = {}) { const S = startSearch(P, o); S.step(Infinity); return S.result; }

/* ───────── the builder: move(board, level) → col (a pure function of the board; §0.3) ───────── */
/**
 * The builder's move for the side to move of P.
 *   grade 1: its own four if there is one; else the first legal column of the station's list (`order`).
 *   grade 2: + blocks the child's immediate four.  grade 3: + not a stone right under the child's four.
 *   grades 4–10: the search (GRADES[g]), ties by `order`.
 * → a move int (0…13), or −1 when there is none. For slices use builderSearch().
 */
export function builderMove(P, g, order = ORDER, o = {}) {
  const S = builderSearch(P, g, order, o); S.step(Infinity); return S.result.move;
}
/** the same as a stepper: { step(n) → done, result } (rules 1–3 finish at once) */
export function builderSearch(P, g, order = ORDER, o = {}) {
  const G = GRADES[g] || GRADES[1];
  if (G.rule) { const m = ruleMove(P, G.rule, order); return { step: () => true, result: { move: m, score: 0, depth: 0, nodes: 0 }, done: true }; }
  return startSearch(P, { depth: G.depth, full: G.full, order, cap: o.cap || NODE_CAP, fp: o.fp });
}
/** the simple builders (grades 1–3) */
export function ruleMove(P, rule, order = ORDER) {
  const s = P.side, o = s ^ 1;
  const own = P.dropWin(s, order);
  if (own >= 0) return own;
  if (P.pop) for (const c of order) if (P.canPop(c)) { const st = P.make(7 + c); P.unmake(7 + c); if (st === MOVER_WINS) return 7 + c; }
  const drops = order.filter((c) => P.canDrop(c));
  if (rule >= 2) { const b = P.dropWin(o, order); if (b >= 0) return b; }
  if (rule >= 3) {
    for (const c of drops) {
      P.make(c);
      const bad = P.h[c] < 6 && (() => { const i = c * 7 + P.h[c]; const lo = P.lo[o] | P.clo, hi = P.hi[o] | P.chi; return i < 32 ? has4(lo | (1 << i), hi) : has4(lo, hi | (1 << (i - 32))); })();
      P.unmake(c);
      if (!bad) return c;
    }
  }
  if (drops.length) return drops[0];
  for (const c of order) if (P.canPop(c)) return 7 + c;
  return -1;
}

/* ───────── exact short searches: the puzzles (§2.5, §10.1.5), the hint, the immediate threat ───────── */
const LEGAL = (P) => { const a = []; for (const c of ORDER) if (P.canDrop(c)) a.push(c); if (P.pop) for (const c of ORDER) if (P.canPop(c)) a.push(7 + c); return a; };
export const legalOf = LEGAL;
/** the side to move forces four within n of its own moves */
export function winIn(P, n, cnt = { n: 0 }) {
  const ms = LEGAL(P);
  for (const m of ms) { const st = P.make(m); cnt.n++; P.unmake(m); if (st === MOVER_WINS) return true; }
  if (n <= 1) return false;
  for (const m of ms) {
    const st = P.make(m); cnt.n++;
    const ok = st === NONE && defenderLoses(P, n - 1, cnt);
    P.unmake(m);
    if (ok) return true;
  }
  return false;
}
/** the side to move (the defender) loses within n of the attacker's moves whatever it plays */
export function defenderLoses(P, n, cnt = { n: 0 }) {
  if (P.maxPly && P.ply >= P.maxPly) return false;
  const ms = LEGAL(P);
  if (!ms.length) return false;
  for (const m of ms) {
    const st = P.make(m); cnt.n++;
    let ok;
    if (st === MOVER_WINS) ok = false; else if (st === OTHER_WINS) ok = true; else ok = winIn(P, n, cnt);
    P.unmake(m);
    if (!ok) return false;
  }
  return true;
}
/** the smallest n ≤ max with winIn(P, n), else Infinity */
export function mateDist(P, max, cnt) { for (let n = 1; n <= max; n++) if (winIn(P, n, cnt)) return n; return Infinity; }

/** a puzzle move of the child is correct (§10.1.5): win puzzles: the solver proves a win from it within the moves left;
 *  block puzzles: after it the builder cannot force four within the builder's moves left (left = the child's moves left) */
export function puzzleCorrect(P, m, kind, left, cnt) {
  if (!P.legal(m)) return false;
  const st = P.make(m);
  let ok;
  if (kind === 'block') ok = st !== OTHER_WINS && (st === MOVER_WINS || !winIn(P, left, cnt));
  else ok = st === MOVER_WINS || (st === NONE && left > 1 && defenderLoses(P, left - 1, cnt));
  P.unmake(m);
  return ok;
}
export function puzzleCorrectMoves(P, kind, left, cnt) { return LEGAL(P).filter((m) => puzzleCorrect(P, m, kind, left, cnt)); }

/** the builder's answer in a puzzle (§10.1.5), P with the builder to move, `left` = the child's moves left after this answer:
 *   its own four now if it has one (first in the fixed order);
 *   win puzzles: the move that puts the child's four furthest off (by the solver), ties by the fixed order;
 *   block puzzles: the move that leaves the child the fewest correct answers, ties by the fixed order. */
export function puzzleReply(P, kind, left, cnt) {
  const ms = LEGAL(P);
  if (!ms.length) return -1;
  for (const m of ms) { const st = P.make(m); P.unmake(m); if (st === MOVER_WINS) return m; }
  let best = -1, bv = -Infinity;
  for (const m of ms) {
    const st = P.make(m);
    let v;
    if (st === OTHER_WINS) v = -1e9;
    else if (kind === 'block') v = -puzzleCorrectMoves(P, 'block', left, cnt).length;
    else { const d = left > 0 ? mateDist(P, left, cnt) : Infinity; v = d === Infinity ? 1e9 : d; }
    P.unmake(m);
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}

/** the immediate threats of side p (§2.7): the columns where p's drop now makes four */
export function threats(P, p) {
  const out = [], lo = P.lo[p] | P.clo, hi = P.hi[p] | P.chi;
  for (let c = 0; c < 7; c++) { const r = P.h[c]; if (r >= 6) continue; const i = c * 7 + r; if (i < 32 ? has4(lo | (1 << i), hi) : has4(lo, hi | (1 << (i - 32)))) out.push(c); }
  return out;
}
