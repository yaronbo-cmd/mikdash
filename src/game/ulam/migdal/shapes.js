/* ── u143 ── migdal/shapes.js — the seven stones of "מגדל הנדבכים" (spec gal-2 §3.2). Pure, no DOM.
 * A stone is four cells (col, row; the row grows downward). The body in the world is a compound of the few rectangles of the
 * table (no "seams" that catch). A rotation is 90° clockwise about the centre of the bounding box.
 *   SHAPES[key] = { key, cells:[[c, r]…], rects:[[x, y, w, h]…] }   (in cells, from the box's top-left)
 *   orient(key, rot) → { key, rot, cells, rects, w, h }              (rot 0…3, the box w×h in cells)
 *   rotsOf(key) → how many different rotations (O 1; I, S, Z 2; others 4)
 *   bag(seed, size) → () => key   (7-bag / 5-bag, Fisher-Yates over mulberry32(seed), bag after bag from one generator) */
import { rng } from '../gazit/model.js';

export const CELL = 24;          // a cell = 24 units
export const BIG_CELL = 36;      // a "big" stone (×1.5)
export const KEYS = ['I', 'O', 'T', 'S', 'Z', 'L', 'J'];
export const BAG5 = ['O', 'I', 'L', 'J', 'T'];

export const SHAPES = {
  I: { key: 'I', cells: [[0, 0], [1, 0], [2, 0], [3, 0]], rects: [[0, 0, 4, 1]] },
  O: { key: 'O', cells: [[0, 0], [1, 0], [0, 1], [1, 1]], rects: [[0, 0, 2, 2]] },
  T: { key: 'T', cells: [[0, 0], [1, 0], [2, 0], [1, 1]], rects: [[0, 0, 3, 1], [1, 1, 1, 1]] },
  S: { key: 'S', cells: [[1, 0], [2, 0], [0, 1], [1, 1]], rects: [[1, 0, 2, 1], [0, 1, 2, 1]] },
  Z: { key: 'Z', cells: [[0, 0], [1, 0], [1, 1], [2, 1]], rects: [[0, 0, 2, 1], [1, 1, 2, 1]] },
  L: { key: 'L', cells: [[0, 0], [0, 1], [0, 2], [1, 2]], rects: [[0, 0, 1, 3], [1, 2, 1, 1]] },
  J: { key: 'J', cells: [[1, 0], [1, 1], [1, 2], [0, 2]], rects: [[1, 0, 1, 3], [0, 2, 1, 1]] },
};

const ROTS = { O: 1, I: 2, S: 2, Z: 2, T: 4, L: 4, J: 4 };
export const rotsOf = (key) => ROTS[key] || 4;

const boxOf = (cells) => [Math.max(...cells.map((c) => c[0])) + 1, Math.max(...cells.map((c) => c[1])) + 1];

/** one clockwise quarter turn inside a w×h box (y down): a cell (c, r) → (h−1−r, c); a rect (x, y, w', h') → (h−y−h', x, h', w') */
function turn({ cells, rects, w, h }) {
  return {
    cells: cells.map(([c, r]) => [h - 1 - r, c]),
    rects: rects.map(([x, y, rw, rh]) => [h - y - rh, x, rh, rw]),
    w: h, h: w,
  };
}
const CACHE = new Map();
/** the shape turned rot quarter turns clockwise (rot is taken mod 4; O never turns) */
export function orient(key, rot = 0) {
  const r = key === 'O' ? 0 : ((rot % 4) + 4) % 4, id = key + r;
  if (CACHE.has(id)) return CACHE.get(id);
  const S = SHAPES[key];
  const [w, h] = boxOf(S.cells);
  let o = { cells: S.cells, rects: S.rects, w, h };
  for (let i = 0; i < r; i++) o = turn(o);
  const out = Object.freeze({ key, rot: r, cells: o.cells, rects: o.rects, w: o.w, h: o.h });
  CACHE.set(id, out);
  return out;
}

/** the stone sequence: a bag of 7 (or of 5: O, I, L, J, T), each bag a Fisher-Yates shuffle from one mulberry32(seed) */
export function bag(seed, size = 7) {
  const R = rng(seed), base = size === 5 ? BAG5 : KEYS;
  let cur = [];
  return () => {
    if (!cur.length) {
      const a = base.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
      cur = a;
    }
    return cur.shift();
  };
}
/** the first n keys of a level's sequence */
export function sequence(seed, size, n) { const f = bag(seed, size), out = []; for (let i = 0; i < n; i++) out.push(f()); return out; }
