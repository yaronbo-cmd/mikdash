/* ── gader (30.12.2026) ── the fence in three visits with another work between them; an old save goes on where it was */
import test from 'node:test'; import assert from 'node:assert/strict';
import * as P from '../src/game/h145/plan3.js';
test('three visits, a pair of steps between them, the fence waits', () => {
  const M = P.create3(null, { random: () => 0.9 }), st = M.st, can = (id) => M.canDo(M.byId(id)), fin = (id) => { st.cur = id; M.done({ stars: 3 }); }; st.intro = 1;
  assert.ok(can('gader1') && !can('gader2') && !can('maalot'));
  fin('gader1'); assert.equal(st.gv.E.part, 1); assert.ok(can('maalot') && !can('gader2'));
  fin('maalot'); assert.ok(can('gader2') && !can('gader3'));
  fin('gader2'); assert.equal(st.gv.E.part, 2); assert.ok(can('maalot2') && !can('gader3'));
  fin('maalot2'); assert.ok(can('gader3')); fin('gader3'); assert.equal(st.gv.E.lv, 2); assert.ok(can('gvulN') && can('gvul2'));
});
test('an old save: the first place stands, nothing of it is asked again', () => {
  const M = P.create3({ v: 3, intro: 1, done: ['gvul1'], gv: { E: { done: 1, lv: 1, built: 3, ang: [0, 0, 0], layers: [1, 1, 1] } }, visits: 1 });
  for (const k of [1, 2, 3]) assert.ok(!M.canDo(M.byId('gader' + k))); assert.ok(M.canDo(M.byId('gvulN')) && M.canDo(M.byId('maalot')));
});
