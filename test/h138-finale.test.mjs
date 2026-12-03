// build 138: the finale's pure parts (finale.js): the camera path never looks west (toward the Holy of Holies), the wave's reach by
// stars, the rare ring's rule.
import test from 'node:test';
import assert from 'node:assert/strict';
const F = await import('../src/game/h138/finale.js').catch((e) => ({ err: e }));
test('finale module loads in node (no DOM at import)', () => { assert.ok(!F.err, F.err && F.err.message); });
test('inside the House the camera always faces east (the Heichal\'s opening), never into the Holy of Holies', () => {
  const path = F.PATH.map((q) => ({ ...q })); path[0].p = [-120, 33, 0]; path[0].a = [-100, 30, 0];
  for (let t = 0; t <= 5; t += 0.05) { const [p, a] = F.camAt(path, t); if (p[0] < -76 && p[1] < 95) assert.ok(a[0] - p[0] > 0, `t ${t.toFixed(2)}: aim west of eye`); }
});
test('the camera crosses the Heichal\'s threshold by 1.3 s (the wave starts there)', () => {
  const path = F.PATH.map((q) => ({ ...q })); path[0].p = [-120, 33, 0]; path[0].a = [-100, 30, 0];
  const [p] = F.camAt(path, 1.3); assert.ok(p[0] > F.THRESHOLD_X, String(p[0]));
});
test('the wave reaches by stars: 1 → the Ulam, 2 → the altar, 3 → the rock', () => {
  assert.equal(F.WAVE[F.REACH[1] - 1].k, 'ulam'); assert.equal(F.WAVE[F.REACH[2] - 1].k, 'mizbeach'); assert.equal(F.WAVE[F.REACH[3] - 1].k, 'even');
});
test('the rare ring: three stars in every work of at least eight stages', () => {
  const st = (s) => ({ res: { a1: { stars: s }, a2: { stars: 1 }, b1: { stars: 3 } } });
  const G = {}; for (let i = 0; i < 8; i++) G['h13' + i] = st(3);
  assert.equal(F.allThree(G), true); G.h131 = st(2); assert.equal(F.allThree(G), false); assert.equal(F.allThree({ h130: st(3) }), false);
});
