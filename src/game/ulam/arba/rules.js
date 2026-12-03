/* ── u153 ── arba/rules.js — the pure board rules of "ארבע בנדבך" (spec gal-4 §2.1, §2.4, §2.5, §10.1.6).
 * Copied (not imported) from src/games/four.js: R, C, emptyBoard, rowFor, validCols, winAt (spec §2.10); four.js is not touched.
 * Added here: the rock (a blocked cell, counts for nobody, stones stack on it), the cornerstone (counts for BOTH sides in every
 * win check, also after a pop; it drops with its column and cannot be popped), PopOut (pop your own bottom stone; the column drops
 * one row; if both sides then have four, the popper wins; no "full board draw": on a full board you must pop).
 * The board: b[r][c], r = 0 is the TOP row (as in four.js), values EMPTY −1, 0 = the child (white, square boss), 1 = the builder
 * (gold, round boss), ROCK 2, CORNER 3. A move: { t:'d', c } (drop) or { t:'p', c } (pop); as an int: 0…6 drop, 7…13 pop.
 * Nothing here draws, waits or uses chance. */

export const R = 6, C = 7;
export const EMPTY = -1, CHILD = 0, BUILDER = 1, ROCK = 2, CORNER = 3;
/** the fixed order (spec §2.8) */
export const ORDER = [3, 2, 4, 1, 5, 0, 6];
/** a cell's value counts for player p (the cornerstone counts for both, §2.5.1, §10.1.6) */
export const owns = (v, p) => v === p || v === CORNER;

/* ───────── copied from four.js (adapted only for the rock and the cornerstone) ───────── */
export const emptyBoard = () => Array.from({ length: R }, () => new Array(C).fill(-1));
export const rowFor = (b, c) => { for (let r = R - 1; r >= 0; r--) if (b[r][c] < 0) return r; return -1; };
export const validCols = (b) => { const v = []; for (let c = 0; c < C; c++) if (b[0][c] < 0) v.push(c); return v; };
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
/** the run of ≥ 4 through (r, c) for player p (default: the cell's owner; for a cornerstone cell, either side), or null */
export function winAt(b, r, c, p) {
  const v = b[r] && b[r][c];
  if (v == null || v < 0 || v === ROCK) return null;
  const who = p != null ? [p] : v === CORNER ? [CHILD, BUILDER] : [v];
  for (const q of who) {
    if (!owns(v, q)) continue;
    for (const [dr, dc] of DIRS) {
      const cells = [[r, c]];
      for (const s of [1, -1]) {
        let rr = r + dr * s, cc = c + dc * s;
        while (rr >= 0 && rr < R && cc >= 0 && cc < C && owns(b[rr][cc], q)) { cells.push([rr, cc]); rr += dr * s; cc += dc * s; }
      }
      if (cells.length >= 4) return cells;
    }
  }
  return null;
}

/* ───────── the whole board ───────── */
/** every window of four cells (69 of them), as [[r,c]×4] */
export const WINDOWS = (() => {
  const out = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of DIRS) {
    const cells = []; for (let k = 0; k < 4; k++) cells.push([r + dr * k, c + dc * k]);
    if (cells.every(([rr, cc]) => rr >= 0 && rr < R && cc >= 0 && cc < C)) out.push(cells);
  }
  return out;
})();
/** p's fours anywhere on the board (a window whose four cells all count for p), merged per line is not needed: each window */
export function foursOf(b, p) { return WINDOWS.filter((w) => w.every(([r, c]) => owns(b[r][c], p))); }
export const hasFour = (b, p) => WINDOWS.some((w) => w.every(([r, c]) => owns(b[r][c], p)));
/** all the cells of p's fours (for the glow), sorted and unique; [] when none */
export function fourCells(b, p) {
  const seen = new Set(), out = [];
  for (const w of foursOf(b, p)) for (const [r, c] of w) { const k = r * C + c; if (!seen.has(k)) { seen.add(k); out.push([r, c]); } }
  return out;
}
/** one line through p's four (its two ends), for the gold line: the first four found in window order */
export function fourLine(b, p) { const w = foursOf(b, p)[0]; return w ? [w[0], w[3]] : null; }

export const isFull = (b) => validCols(b).length === 0;
export const clone = (b) => b.map((row) => row.slice());
export const canPop = (b, c, p) => b[R - 1][c] === p;
export const popCols = (b, p) => { const v = []; for (let c = 0; c < C; c++) if (canPop(b, c, p)) v.push(c); return v; };

/** the legal moves of p, drops in the fixed order then pops (spec §2.8), unless `order` is given */
export function legalMoves(b, p, pop = false, order = ORDER) {
  const out = [];
  for (const c of order) if (b[0][c] < 0) out.push({ t: 'd', c });
  if (pop) for (const c of order) if (canPop(b, c, p)) out.push({ t: 'p', c });
  return out;
}
export const moveInt = (m) => (m.t === 'p' ? 7 + m.c : m.c);
export const intMove = (k) => (k >= 7 ? { t: 'p', c: k - 7 } : { t: 'd', c: k });
export const moveName = (m) => (typeof m === 'number' ? moveName(intMove(m)) : (m.t === 'p' ? 'p' : 'd') + m.c);

/** drop p's stone in column c (mutates); → the row, or −1 if the column is full */
export function doDrop(b, c, p) { const r = rowFor(b, c); if (r >= 0) b[r][c] = p; return r; }
/** pop the bottom stone of column c (mutates): every stone above drops one row; → the value popped */
export function doPop(b, c) {
  const v = b[R - 1][c];
  for (let r = R - 1; r > 0; r--) b[r][c] = b[r - 1][c];
  b[0][c] = EMPTY;
  return v;
}

/**
 * Play move m for p on a copy of b. → { b, r, winner, cells }
 *   winner: p | 1 − p | null. After a drop only the dropper can have made four. After a pop both are checked, and if both
 *   have four the popper wins (Hasbro's rule, §2.4). The cornerstone counts for both in every check (§10.1.6).
 */
export function play(b0, m, p) {
  const b = clone(b0);
  let r = -1;
  if (m.t === 'p') {
    if (!canPop(b, m.c, p)) throw new Error('illegal pop');
    doPop(b, m.c);
    const me = hasFour(b, p), other = hasFour(b, 1 - p);
    const winner = me ? p : other ? 1 - p : null;
    return { b, r: R - 1, winner, cells: winner == null ? [] : fourCells(b, winner) };
  }
  r = doDrop(b, m.c, p);
  if (r < 0) throw new Error('illegal drop');
  const w = winAt(b, r, m.c, p);
  return { b, r, winner: w ? p : null, cells: w ? fourCells(b, p) : [] };
}
export const isLegal = (b, m, p, pop) => (m.t === 'p' ? !!pop && canPop(b, m.c, p) : m.c >= 0 && m.c < C && b[0][m.c] < 0);

/** the immediate threats of p (spec §2.7, ChatGPT): the columns where p's drop NOW makes four (a legal cell) */
export function threatCols(b, p) {
  const out = [];
  for (let c = 0; c < C; c++) { const r = rowFor(b, c); if (r < 0) continue; b[r][c] = p; const w = !!winAt(b, r, c, p); b[r][c] = EMPTY; if (w) out.push(c); }
  return out;
}
/** p's winning moves now (drops and, in PopOut, pops) */
export function winningMoves(b, p, pop = false) {
  const out = [];
  for (const m of legalMoves(b, p, pop)) if (play(b, m, p).winner === p) out.push(m);
  return out;
}

/* ───────── text boards (for the puzzles and the tests) ───────── */
/** 6 strings top → bottom: '.' empty, 'x' the child, 'o' the builder, '#' rock, '*' cornerstone */
export function boardFrom(rows) {
  const map = { '.': EMPTY, x: CHILD, o: BUILDER, '#': ROCK, '*': CORNER };
  const b = emptyBoard();
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const ch = (rows[r] || '')[c] || '.'; if (!(ch in map)) throw new Error('bad cell ' + ch); b[r][c] = map[ch]; }
  return b;
}
export const boardStr = (b) => b.map((row) => row.map((v) => ({ [-1]: '.', 0: 'x', 1: 'o', 2: '#', 3: '*' }[v])).join(''));
/** a board is settled: nothing floats over an empty cell */
export function settled(b) { for (let c = 0; c < C; c++) { let seen = false; for (let r = 0; r < R; r++) { if (b[r][c] >= 0) seen = true; else if (seen) return false; } } return true; }
export const count = (b, v) => b.reduce((s, row) => s + row.filter((x) => x === v).length, 0);
