// build 149 — "מחנה הבונים" model tests (node --test test/m149-model.test.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/machane/model.js';

const board = (o = {}) => M.createBoard({ w: 20, d: 20, h: 6, area: 20, inv: { gevil: 999, gazit: 999, etz: 999, sid: 999, nechoshet: 999 }, ...o });
/** walls of 2 rows round a rectangle x0..x1, z0..z1 (inclusive, the walls ON those lines), with openings at the given cells */
function room(B, x0, z0, x1, z1, open = [], mat = 'even', y0 = 0) {
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if (!(x === x0 || x === x1 || z === z0 || z === z1)) continue;
    if (open.some(([a, b]) => a === x && b === z)) continue;
    for (let y = y0; y < y0 + 2; y++) if (!B.get(x, y, z)) assert.equal(B.place(x, y, z, 'full', 0, mat).ok, true, `place ${x},${y},${z}`);
  }
}
test('materials: stars pay +2/+2/+3 a level, only new stars', () => {
  const s = M.fresh();
  assert.deepEqual(M.creditStars(s, 'choma', 1, 1), { mat: 'gazit', n: 2 });
  assert.deepEqual(M.creditStars(s, 'choma', 1, 1), { mat: 'gazit', n: 0 });
  assert.deepEqual(M.creditStars(s, 'choma', 1, 3), { mat: 'gazit', n: 5 });
  assert.deepEqual(M.creditStars(s, 'choma', 2, 2), { mat: 'gazit', n: 4 });
  assert.equal(s.cart.gazit, 11);
  assert.equal(M.creditStars(s, 'otzar', 1, 3).n, 0);   // the games hall gives no material
  assert.equal(M.creditStars(s, 'seker', 1, 1).mat, 'sid');
  const got = M.unload(s); assert.equal(s.inv.gazit, 11); assert.equal(got.length, 2); assert.equal(M.cartSize(s), 0); assert.equal(s.arrivals, 1);
});
test('backfill: levels under the record count ★★★', () => {
  const s = M.fresh(); M.backfill(s, { bkia: { lv: 2, stars: 1 }, hovala: { lv: 1, stars: 3 } });
  assert.equal(s.cart.gevil, 7 + 2); assert.equal(s.cart.etz, 7);
  assert.equal(M.backfill(s, { bkia: { lv: 3, stars: 3 } }).length, 0);   // once only
});
test('camp opens after a star in each of stage 1\'s four', () => {
  assert.equal(M.campOpen({ bkia: { stars: 1 }, hovala: { stars: 1 }, choma: { stars: 2 } }), false);
  assert.equal(M.campOpen({ bkia: { stars: 1 }, hovala: { stars: 1 }, choma: { stars: 2 }, miluy: { stars: 1 } }), true);
});
test('tiers and recipes by stages done', () => {
  assert.equal(M.tierOf(new Set([1])), 'a'); assert.equal(M.tierOf(new Set([1, 2, 3, 4])), 'b'); assert.equal(M.tierOf(new Set([10, 4])), 'c');
  assert.deepEqual(M.recipesOpen(new Set([1, 2])), [1, 2]);
});
test('placing: support, area, height, stock; field stone free; rows cut', () => {
  const B = M.createBoard({ w: 28, d: 28, h: 6, area: 12, inv: { gazit: 3 } });
  assert.equal(B.why(0, 0, 0, 'full', 'even'), 'lock');   // outside the 12×12
  assert.equal(B.why(10, 1, 10, 'full', 'even'), 'air');
  assert.equal(B.place(10, 0, 10, 'full', 0, 'even').ok, true);
  assert.equal(B.why(10, 6, 10, 'full', 'even'), 'high');
  const row = B.rowCells(10, 0, 11, 'z', 1, 5, 'full', 'gazit');
  assert.deepEqual(row.map((c) => c.ok), [true, true, true, false, false]);
  assert.equal(B.placeRow(row, 'full', 0, 'gazit'), 3); assert.equal(B.inv.gazit, 0);
  assert.equal(B.doUndo(), true); assert.equal(B.inv.gazit, 3); assert.equal(B.count(), 1);   // the row = one undo step
  assert.equal(B.doRedo(), true); assert.equal(B.count(), 4);
  assert.equal(B.remove(10, 0, 11).ok, true); assert.equal(B.inv.gazit, 1);
  const col = B.rowCells(10, 1, 10, 'y', 1, 12, 'full', 'even');
  assert.equal(col.filter((c) => c.ok).length, 5);   // up to the height 6
});
test('halves: low + high = a double, both refunded', () => {
  const B = board();
  B.place(5, 0, 5, 'lo', 0, 'gazit'); B.place(5, 0, 5, 'hi', 0, 'etz');
  assert.equal(B.get(5, 0, 5).s, 'dbl'); assert.equal(B.inv.gazit, 998); assert.equal(B.inv.etz, 998);
  B.remove(5, 0, 5); assert.equal(B.inv.gazit, 999); assert.equal(B.inv.etz, 999);
});
test('rooms: a closed 3×3 inside with one opening and the recipe items', () => {
  const B = board();
  room(B, 2, 2, 6, 6, [[4, 2]]);
  let R = M.findRooms(B, [1]);
  assert.equal(R.rooms.length, 1); assert.equal(R.rooms[0].cells.length, 9); assert.equal(R.rooms[0].recipe, null);
  for (const [t, x] of [['situt', 3], ['izmelim', 4]]) assert.equal(B.placeItem(x, 0, 4, t, 0).ok, true);
  R = M.findRooms(B, [1]);
  assert.equal(R.signs.find((s) => s.kind === 'miss').text, 'חסר: ארגז אבנים');
  B.placeItem(5, 0, 5, 'argaz', 0);
  R = M.findRooms(B, [1]);
  assert.equal(R.rooms[0].recipe, 1);
});
test('rooms: no opening = no room; 5 openings = no room; a gap 2 wide says "לא סגור"', () => {
  const B = board(); room(B, 2, 2, 6, 6, []);
  assert.equal(M.findRooms(B).rooms.length, 0);
  const C = board(); room(C, 2, 2, 6, 6, [[4, 2], [4, 6], [2, 4], [6, 4], [3, 2]]);
  assert.equal(M.findRooms(C).rooms.length, 0);
  const D = board(); room(D, 2, 2, 7, 6, [[4, 2], [5, 2]]);
  const R = M.findRooms(D);
  assert.equal(R.rooms.length, 0); assert.ok(R.signs.some((s) => s.kind === 'open'));
});
test('rooms: two rooms joined by an opening are two; a high half alone does not close', () => {
  const B = board(); room(B, 2, 2, 6, 6, [[4, 2]]); room(B, 6, 2, 10, 6, [[8, 2]]); B.remove(6, 0, 4); B.remove(6, 1, 4);
  assert.equal(M.findRooms(B).rooms.length, 2);
  const C = board(); room(C, 2, 2, 6, 6, [[4, 2]]);
  C.remove(2, 0, 4); C.place(2, 0, 4, 'hi', 0, 'even');   // a hole at the bottom of the wall
  assert.equal(M.findRooms(C).rooms.length, 0);
});
test('rooms: floors at different heights never merge', () => {
  const B = board(); for (let x = 0; x < 20; x++) for (let z = 0; z < 20; z++) B.place(x, 0, z, 'full', 0, 'even');
  room(B, 2, 2, 6, 6, [[4, 2]], 'even', 1);   // a room on the slab (floor y 1)
  room(B, 2, 2, 6, 6, [[4, 6]], 'even', 3);   // and one over it (its floor: the first room's wall tops do not floor it — y 3 has no floor inside)
  const R = M.findRooms(B); assert.equal(R.rooms.length, 1); assert.equal(R.rooms[0].y, 1);
});
test('the arch: a round arch locks; a broken one is red; the keystone counts', () => {
  const fr = M.archFrame(3);
  const ok = M.archCheck(fr, [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0]]);
  assert.equal(ok.locked, true);
  const no = M.archCheck(fr, [[0, 0], [1, 1], [3, 1], [4, 0], [0, 1]]);
  assert.equal(no.locked, false); assert.ok(no.colors.includes('red') || no.colors.includes('yellow'));
});
test('the model challenge: square + wall + flat = ★★★; grey not counted; only the difference paid', () => {
  const B = M.createBoard({ w: 20, d: 20, h: 12, unlimited: true });
  for (let x = 2; x < 8; x++) for (let z = 2; z < 8; z++) B.place(x, 0, z, 'full', 0, 'gazit');
  for (let x = 2; x < 8; x++) for (let z = 2; z < 8; z++) if (x === 2 || x === 7 || z === 2 || z === 7) B.place(x, 1, z, 'full', 0, 'gazit');
  const r = M.checkModel(B, 'har'); assert.equal(r.stars, 3); assert.equal(r.rules.find((x) => x.id === 'height').v, 'grey');
  const s = M.fresh(); assert.equal(M.payModel(s, 'har', 1), 10); assert.equal(M.payModel(s, 'har', 3), 30); assert.equal(M.payModel(s, 'har', 2), 0);
});
test('the save: pack / unpack, versioned', () => {
  const B = board(); B.place(1, 0, 1, 'stair', 2, 'etz'); B.placeItem(3, 0, 3, 'madaf', 1);
  const p = B.pack(); const C = board(); C.unpack(JSON.parse(JSON.stringify(p)));
  assert.equal(C.get(1, 0, 1).r, 2); assert.equal(C.items.size, 1);
  assert.equal(M.norm({ v: 99 }).v, M.VERSION);
});

/* ── the build 149 review, round 1 ── */
test('a rectangle: a floor 4 × 3 in one step, cut by the stock; a wall over a row leans on it', () => {
  const inv = { gazit: 10 };
  const B = M.createBoard({ w: 12, d: 12, h: 6, inv });
  const R = B.rectCells(1, 0, 1, 'x', 1, 4, 'z', 1, 3, 'full', 'gazit');
  assert.equal(R.length, 12); assert.equal(R.filter((c) => c.ok).length, 10); assert.equal(R.filter((c) => c.why === 'mat').length, 2);
  assert.equal(B.placeRow(R, 'full', 0, 'gazit'), 10); assert.equal(inv.gazit, 0);
  B.doUndo(); assert.equal(B.count(), 0); assert.equal(inv.gazit, 10);
  const E = M.createBoard({ w: 12, d: 12, h: 6 });
  const wall = E.rectCells(0, 0, 0, 'x', 1, 5, 'y', 1, 3, 'full', 'even');
  assert.equal(wall.filter((c) => c.ok).length, 15);   // (the upper rows lean on the row under them)
  const air = E.rectCells(0, 3, 0, 'x', 1, 3, 'z', 1, 3, 'full', 'even');
  assert.ok(air.every((c) => !c.ok && c.why === 'air'));
});
test('a finish is kept through undo, pack and unpack', () => {
  const B = M.createBoard({ w: 8, d: 8, h: 4 });
  B.place(1, 0, 1, 'full', 0, 'even', { f: 2 }); B.place(2, 0, 1, 'lo', 0, 'even');
  const P = B.pack(); const C = M.createBoard({ w: 8, d: 8, h: 4 }); C.unpack(P);
  assert.equal(C.get(1, 0, 1).f, 2); assert.equal(C.get(2, 0, 1).f, undefined); assert.equal(C.get(2, 0, 1).s, 'lo');
  B.doUndo(); B.doUndo(); B.doRedo(); assert.equal(B.get(1, 0, 1).f, 2);
});
test('the model check: bounds alone are not a square; a broken wall names its missing stones', () => {
  const B = M.createBoard({ w: 20, d: 20, h: 12, unlimited: true });
  for (const [x, z] of [[0, 0], [5, 0], [0, 5], [5, 5]]) B.place(x, 0, z, 'full', 0, 'gazit');
  let r = M.checkModel(B, 'har'); const sq = r.rules.find((x) => x.id === 'square');
  assert.equal(sq.v, 'red'); assert.equal(sq.bad.length, 32); assert.ok(sq.hint);
  for (let x = 0; x < 6; x++) for (let z = 0; z < 6; z++) if (!B.get(x, 0, z)) B.place(x, 0, z, 'full', 0, 'gazit');
  for (let x = 0; x < 6; x++) for (let z = 0; z < 6; z++) if (x === 0 || x === 5 || z === 0 || z === 5) B.place(x, 1, z, 'full', 0, 'gazit');
  B.remove(3, 1, 0);
  r = M.checkModel(B, 'har'); const w = r.rules.find((x) => x.id === 'wall');
  assert.equal(w.v, 'red'); assert.deepEqual(w.bad, [[3, 1, 0]]); assert.equal(r.stars, 2);
  B.place(3, 1, 0, 'full', 0, 'gazit'); r = M.checkModel(B, 'har'); assert.equal(r.stars, 3);
});
test('a room grows with the decorations inside it', () => {
  const B = M.createBoard({ w: 8, d: 8, h: 4 });
  const room = { y: 0, cells: [[1, 1], [1, 2], [2, 1], [2, 2]] };
  assert.equal(M.roomLevel(B, room), 1);
  B.decos.set('1,0,1', { t: 'agan', r: 0 }); B.decos.set('2,0,2', { t: 'agan', r: 0 }); assert.equal(M.roomLevel(B, room), 2);
  B.decos.set('1,0,2', { t: 'agan', r: 0 }); B.decos.set('2,0,1', { t: 'agan', r: 0 }); assert.equal(M.roomLevel(B, room), 3);
});
test('a moved item comes back with one undo; the arch finds its best path', () => {
  const inv = { gazit: 50, etz: 50, gevil: 50, sid: 50, nechoshet: 50 };
  const B = M.createBoard({ w: 8, d: 8, h: 4, inv });
  assert.equal(B.placeItem(1, 0, 1, 'situt', 0).ok, true); const before = { ...inv };
  B.remove(1, 0, 1); assert.equal(B.placeItem(4, 0, 4, 'situt', 0).ok, true); assert.ok(B.groupMove());
  assert.deepEqual(inv, before); B.doUndo(); assert.ok(B.items.has('1,0,1')); assert.ok(!B.items.has('4,0,4')); assert.deepEqual(inv, before);
  for (const gap of [3, 4, 5]) {
    const fr = M.archFrame(gap), w = fr.w;
    const stones = gap === 3 ? [[0, 0], [1, 1], [3, 1], [4, 0], [2, 2]] : gap === 4 ? [[0, 0], [1, 1], [4, 1], [5, 0], [2, 2], [3, 2]] : [[0, 0], [1, 1], [2, 2], [4, 2], [5, 1], [6, 0], [3, 3]];
    void w; const r = M.archCheck(fr, stones);
    assert.equal(r.reached, true, 'gap ' + gap);
  }
});
