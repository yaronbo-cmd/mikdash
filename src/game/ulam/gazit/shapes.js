/* ── u142 ── gazit/shapes.js — the closed library of "נדבכי גזית" (spec v4 §4.1): exactly 37 shapes.
 * Each shape is a list of cells [row, col] from the top-left corner. The table gives the base shape of each family; every
 * further orientation is the previous one turned 90° clockwise, (r, c) → (c, H−1−r) with H the height before the turn, then
 * moved to the corner (0,0). The order is the table's order, and inside a family the order of the turns — it is the
 * tie-breaker of the tray's replacement rule (model.js), so it must never change. */

// ── u142 ── the table: [key, base cells, orientations]
const TABLE = [
  ['D1', [[0, 0]], 1],
  ['I2', [[0, 0], [0, 1]], 2],
  ['I3', [[0, 0], [0, 1], [0, 2]], 2],
  ['I4', [[0, 0], [0, 1], [0, 2], [0, 3]], 2],
  ['I5', [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], 2],
  ['O2', [[0, 0], [0, 1], [1, 0], [1, 1]], 1],
  ['O3', [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], 1],
  ['R23', [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], 2],
  ['L3', [[0, 0], [1, 0], [1, 1]], 4],
  ['L4', [[0, 0], [1, 0], [2, 0], [2, 1]], 4],
  ['J4', [[0, 1], [1, 1], [2, 1], [2, 0]], 4],
  ['V5', [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], 4],
  ['T4', [[0, 0], [0, 1], [0, 2], [1, 1]], 4],
  ['S4', [[0, 1], [0, 2], [1, 0], [1, 1]], 2],
  ['Z4', [[0, 0], [0, 1], [1, 1], [1, 2]], 2],
];

const norm = (cells) => {
  const r0 = Math.min(...cells.map((p) => p[0])), c0 = Math.min(...cells.map((p) => p[1]));
  return cells.map(([r, c]) => [r - r0, c - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
};
/** one clockwise quarter turn: (r, c) → (c, H−1−r), then to the corner */
export const rotate = (cells) => {
  const H = Math.max(...cells.map((p) => p[0])) + 1;
  return norm(cells.map(([r, c]) => [c, H - 1 - r]));
};

/** SHAPES[i] = { i, id ('L3.2'), key ('L3'), turn, cells, n, h, w } — in library order */
export const SHAPES = [];
for (const [key, base, k] of TABLE) {
  let cells = norm(base);
  for (let t = 0; t < k; t++) {
    const h = Math.max(...cells.map((p) => p[0])) + 1, w = Math.max(...cells.map((p) => p[1])) + 1;
    SHAPES.push(Object.freeze({ i: SHAPES.length, id: `${key}.${t}`, key, turn: t, cells: Object.freeze(cells.map((p) => Object.freeze(p))), n: cells.length, h, w }));
    cells = rotate(cells);
  }
}
Object.freeze(SHAPES);
export const FAMILIES = TABLE.map(([key, , k]) => ({ key, k }));
export const BY_ID = Object.fromEntries(SHAPES.map((s) => [s.id, s]));
/** the library order of the replacement rule: biggest first, the earlier in the library first among equal sizes */
export const BY_SIZE = SHAPES.slice().sort((a, b) => b.n - a.n || a.i - b.i);
