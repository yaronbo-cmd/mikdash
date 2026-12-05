// build 146 — the lintel's model (h146/m-mashkof.js) against the spec's tested script (docs/specs/shlav-02-sim/mashkof_sim.py) and
// spec v5 §3.3: the three conditions of every tuning, level A / B routes, level C's heaviest-first rule with every tie.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMashkof, heaviestRoutes } from '../src/game/h146/m-mashkof.js';

function play(lv, seq, o = {}) {
  const M = makeMashkof({ lv, ...o });
  for (const ch of seq) {
    if (ch === 'J') { M.select(o.flip ? 1 : 0); M.knock(); M.knock(); continue; }
    M.select('WE'.indexOf(ch)); M.pull(1);
  }
  return M;
}
const ks = (M, k) => M.events.filter((e) => e.k === k);
test('level A: alternate steps — no shout, the plumb on its mark, seated after 8; 40', () => {
  const M = play(1, 'WEWEWEWE');
  assert.equal(M.phase, 'test'); assert.equal(ks(M, 'shout').length, 0); assert.equal(ks(M, 'plumbOut').length, 0); assert.equal(ks(M, 'damage').length, 0);
  assert.equal(M.test(), 40); assert.equal(M.result().stars, 3);
});
test('level A: the peak on the right route is 3.34 t (55.7 %), under the 57 % shout (condition 1)', () => {
  const M = play(1, 'WEWEWEWE'); const peak = Math.max(...ks(M, 'step').flatMap((e) => e.F));
  assert.ok(peak > 3.3 && peak < M.warnT, String(peak));
});
test('level A: three steps on one side cracks (condition 3), the rope catches, a new prop resets', () => {
  const M = play(1, 'WWW');
  assert.equal(ks(M, 'damage')[0].level, 'severe'); assert.equal(M.phase, 'recover');
  M.replace(); assert.equal(M.phase, 'release'); assert.deepEqual(M.n, [0, 0]);
  for (const ch of 'WEWEWEWE') { M.select('WE'.indexOf(ch)); M.pull(1); }
  assert.equal(M.test(), 10);
});
test('level A: two steps ahead when an end lands = a chip (medium) and a shout, no crack (condition 2)', () => {
  const M = play(1, 'WWEW');
  assert.ok(ks(M, 'damage').some((e) => e.level === 'medium' && e.why === 'chip'));
  assert.ok(ks(M, 'shout').length >= 1); assert.ok(!M.cracked);
});
test('level B: route 1 and route 2 score 40; level then free at once 20; free the stuck first 10; never free it cracks', () => {
  assert.equal(play(2, 'EEEJEWEWE').test(), 40);
  assert.equal(play(2, 'EEEJEEWWE').test(), 40);
  const r3 = play(2, 'EEJEEWEWE'); assert.equal(ks(r3, 'damage').length, 0); assert.equal(r3.test(), 20);
  const r4 = play(2, 'JEEEEWEWE'); assert.ok(ks(r4, 'damage').some((e) => e.why === 'chip')); assert.ok(!r4.cracked); assert.equal(r4.test(), 10);
  const r5 = play(2, 'EEEEE'); assert.ok(r5.cracked);
});
test('level B: a swipe on the stuck pair does nothing; the mirror visit swaps the sides', () => {
  const M = makeMashkof({ lv: 2 }); M.select(0); assert.equal(M.pull(1).k, 'stuck'); assert.deepEqual(M.n, [0, 0]);
  const F = makeMashkof({ lv: 2, flip: true }); F.select(1); assert.equal(F.pull(1).k, 'stuck');
  const W = play(2, 'WWWJWEWEW'.replace(/W/g, 'x').replace(/E/g, 'W').replace(/x/g, 'E'), { flip: true });
  void W;
});
test('level C: heaviest-first, every tie, every seat pair — seated, the peak under the warning', () => {
  for (const seats of [[0, 1], [0, 2], [1, 2]]) {
    const R = heaviestRoutes(seats); assert.ok(R.length > 0);
    for (const r of R) assert.ok(r.peak < r.warn, `${seats} ${r.seq} ${r.peak}`);
  }
});
test('level C: lightest-first cracks a prop', () => {
  const M = makeMashkof({ lv: 3 }); M.seat(0); M.seat(1);
  for (let k = 0; k < 30 && M.phase === 'release'; k++) { const a = [0, 1, 2].filter((i) => !M.free(i)); const i = a.reduce((b, j) => (M.st.F[j] < M.st.F[b] ? j : b), a[0]); M.select(i); M.pull(1); }
  assert.ok(M.cracked);
});
test('level C: the stones count: base 160', () => {
  const M = makeMashkof({ lv: 3 }); M.seat(0, 40); M.seat(2, 40);
  for (let k = 0; k < 30 && M.phase === 'release'; k++) { const a = [0, 1, 2].filter((i) => !M.free(i)); const i = a.reduce((b, j) => (M.st.F[j] > M.st.F[b] ? j : b), a[0]); M.select(i); M.pull(1); }
  assert.equal(M.phase, 'test'); M.test(40); assert.equal(M.pts, 160); assert.equal(M.result().stars, 3);
});
