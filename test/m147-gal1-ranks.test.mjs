import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/midrash/model.js';
import * as RK from '../src/game/midrash/ranks.js';
import { rightGap } from '../src/game/midrash/games/seder.js';
import { boards } from '../src/game/midrash/games/shemot.js';
import * as D from '../src/game/midrash/data.js';

const fresh = () => M.norm({});
test('rank 2 calls after level 1 baki in two groups (one game counts); rise needs the condition', () => {
  const m = fresh(); m.rank = 1; m.log.push({});
  assert.equal(RK.calling(m), null);
  Object.assign(M.level(m, 1, 1), { st: 'baki', one: 1 }); M.level(m, 9, 1).st = 'baki';
  assert.deepEqual(RK.calling(m), { n: 2, blocked: false, prep: false });
  assert.equal(RK.rise(m, 3), 0, 'never skips a rank');
  assert.equal(RK.rise(m, 2), 2);
});
test('rank 3 = the spec: full baki in all 12 + the test; wave 1 gives the test early and keeps it, the rank waits', () => {
  const m = fresh(); m.rank = 2; m.days = 5;
  for (const g of D.WAVE) Object.assign(M.level(m, g, 1), { st: 'baki', one: 1 });
  const c = RK.calling(m);
  assert.equal(c.n, 3); assert.equal(c.prep, true, 'an early test, not the rank');
  assert.equal(RK.cond(m, 3).ok, false); assert.equal(RK.cond(m, 3).need, 12);
  assert.equal(RK.testDone(m, 3, 9), false);
  assert.equal(RK.calling(m).blocked, true);
  m.days = 6; assert.equal(RK.calling(m).blocked, false);
  assert.equal(RK.testDone(m, 3, 10), true);
  assert.equal(RK.rise(m, 3), 0, 'no permanent rank on part of the 12 groups');
  assert.equal(RK.calling(m), null, 'the test is kept, no second call');
  for (let g = 1; g <= 12; g++) Object.assign(M.level(m, g, 1), { st: 'baki', one: 0 });
  // (waves 1–2 have 9 groups in D.WAVE: the full condition is unreachable until wave 3, as the bar says)
  assert.equal(RK.cond(m, 3).have <= D.WAVE.length, true);
});
test('one-game baki is marked and a good round in a second game completes it', () => {
  const m = fresh();
  const r = (game, ids, date) => M.scoreRound(m, { group: 1, level: 2, game, date, results: ids.map((id) => ({ id, ok: true })), solo: true });
  r('mapa', ['a', 'b', 'c', 'd'], '2026-12-01'); const x = r('mapa', ['e', 'f', 'g', 'h'], '2026-12-02');
  assert.equal(x.after, 'baki'); assert.equal(M.level(m, 1, 2).one, 1); assert.equal(x.afterHe, 'בקיא (משחק אחד)');
  r('seder', ['i', 'j', 'k', 'l'], '2026-12-03');
  assert.equal(M.level(m, 1, 2).one, 0); assert.equal(M.isFull(M.level(m, 1, 2)), true);
});
test('the passage test draws 12, at least one from each group of the condition', () => {
  const d = RK.testDraw(fresh(), 3, () => 0.3);
  assert.equal(d.length, 12);
  for (const g of D.WAVE) assert.ok(d.some((x) => x.g === g), 'group ' + g);
});
test('Timeline: the right gap of a card among the placed ones', () => {
  assert.equal(rightGap([2, 5], 0), 0); assert.equal(rightGap([2, 5], 3), 1); assert.equal(rightGap([2, 5], 7), 2);
});
test('Match: up to 10 pairs, boards of at most 5', () => {
  const q = Array.from({ length: 7 }, (_, i) => ({ id: 'q' + i, a: ['x' + i], ok: 0 }));
  const B = boards(q, () => 0.5);
  assert.equal(B.flat().length, 7); assert.ok(B.every((b) => b.length <= 5));
});
test('Match decoys: wrong options only, never a right answer of the level, never a vetoed text next to its question', async () => {
  const { decoys } = await import('../src/game/midrash/games/shemot.js');
  const D = await import('../src/game/midrash/data.js');
  for (const [g, l] of [[1, 1], [2, 1], [9, 1], [10, 1], [12, 1]]) {
    const U = D.unitsOf('shemot', g, l);
    for (let k = 0; k < 30; k++) {
      const qs = U.slice(k % U.length).concat(U).slice(0, 3);
      const d = decoys(qs, Math.random, U);
      const right = new Set(U.map((q) => q.a[q.ok]));
      for (const t of d) {
        assert.ok(!right.has(t), t);
        assert.ok(qs.some((q) => q.a.some((a, i) => a === t && i !== q.ok)), t);
        for (const q of qs) assert.ok(!((D.C.veto || {})[q.id] || []).includes(t), `${q.id} ${t}`);
      }
    }
  }
});
