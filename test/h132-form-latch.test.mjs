// 27.12: the first level's latch — a wall pushed far past upright is caught at the corner and never falls outward
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, stakeTap, rodTo, grab, push, step, release, stakesIn } from '../src/game/h132/form-model.js';
const DT = 1 / 60;
function over(latch) {
  const S = fresh(1); S.latch = latch; for (const k of ['NW', 'NE', 'SW', 'SE']) { rodTo(S, k, 1); stakeTap(S, k); }
  assert.ok(stakesIn(S)); const k = ['N', 'S', 'E', 'W'].find((q) => S.W[q].st === 'lie'), ev = [];
  assert.ok(grab(S, k)); for (let i = 0; i < 90; i++) { push(S, 1.6); ev.push(...step(S, DT)); } release(S);
  for (let i = 0; i < 240; i++) ev.push(...step(S, DT)); return { st: S.W[k].st, a: S.W[k].a };
}
test('with the latch the pull too many ends locked; without it the wall falls', () => {
  assert.equal(over(true).st, 'lock'); assert.notEqual(over(false).st, 'lock');
});
