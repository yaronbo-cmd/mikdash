import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/midrash/model.js';
import * as RK from '../src/game/midrash/ranks.js';
import { rightGap } from '../src/game/midrash/games/seder.js';
import { boards } from '../src/game/midrash/games/shemot.js';

const fresh = () => M.norm({});
test('rank 2 calls after level 1 baki in two groups; rise needs the condition', () => {
  const m = fresh(); m.rank = 1; m.log.push({});
  assert.equal(RK.calling(m), null);
  M.level(m, 1, 1).st = 'baki'; M.level(m, 9, 1).st = 'baki';
  assert.deepEqual(RK.calling(m), { n: 2, blocked: false });
  assert.equal(RK.rise(m, 3), 0, 'never skips a rank');
  assert.equal(RK.rise(m, 2), 2);
});
test('rank 3 needs the passage test: 10 of 12; a fail blocks only until the next play-day', () => {
  const m = fresh(); m.rank = 2; m.days = 5;
  for (const g of [1, 2, 9, 10, 12]) M.level(m, g, 1).st = 'baki';
  assert.equal(RK.calling(m).n, 3);
  assert.equal(RK.rise(m, 3), 0, 'no rank without the test');
  assert.equal(RK.testDone(m, 3, 9), false);
  assert.equal(RK.calling(m).blocked, true);
  m.days = 6; assert.equal(RK.calling(m).blocked, false);
  assert.equal(RK.testDone(m, 3, 10), true);
  assert.equal(RK.rise(m, 3), 3);
});
test('the passage test draws 12, at least one from each group of the condition', () => {
  const d = RK.testDraw(fresh(), 3, () => 0.3);
  assert.equal(d.length, 12);
  for (const g of [1, 2, 9, 10, 12]) assert.ok(d.some((x) => x.g === g), 'group ' + g);
});
test('Timeline: the right gap of a card among the placed ones', () => {
  assert.equal(rightGap([2, 5], 0), 0); assert.equal(rightGap([2, 5], 3), 1); assert.equal(rightGap([2, 5], 7), 2);
});
test('Match: up to 10 pairs, boards of at most 5', () => {
  const q = Array.from({ length: 7 }, (_, i) => ({ id: 'q' + i, a: ['x' + i], ok: 0 }));
  const B = boards(q, () => 0.5);
  assert.equal(B.flat().length, 7); assert.ok(B.every((b) => b.length <= 5));
});
