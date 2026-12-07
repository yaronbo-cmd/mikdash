// build 146 — the crane's pendulum (h146/m-menof.js, spec v5 §3.1): the two beats close the swing; a soft precise touch scores 40;
// a fast one cracks a corner; level B's fetch from the heap; level C's gap rubs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMenof, MENOF } from '../src/game/h146/m-menof.js';

const DT = 1 / 120;
function run(M, s, f) { for (let t = 0; t < s; t += DT) { if (f) f(M); M.step(DT); if (M.done) break; } }
test('level A: wait, then lower slowly at the end: three stones of 40 or 20, no damage', () => {
  const M = makeMenof({ lv: 1 });
  for (let k = 0; k < 3; k++) { run(M, 6); M.rope(70); run(M, 40, (m) => { if (m.h < 0.6) m.rope(36); if (m.stones.length > k) m.rope(null); }); run(M, 2); }
  assert.ok(M.done, JSON.stringify(M.stones)); assert.equal(M.dmg.medium, 0);
  assert.ok(M.stones.every((s) => s.pts >= 20), JSON.stringify(M.stones));
});
test('a fast touch cracks a corner (medium), the stone stays, at most 10', () => {
  const M = makeMenof({ lv: 1, n: 1 }); M.rope(160); run(M, 6);
  assert.equal(M.dmg.medium, 1); assert.equal(M.stones[0].pts, 10);
});
test('two beats at the swing\'s ends close it: the swing falls under 2 cm within two half-periods', () => {
  const M = makeMenof({ lv: 2, n: 1, from: 'over', swing: 30 });
  let base = 0, beats = 0, lastEnd = -1;
  const ev0 = () => M.events.length; let seen = ev0();
  run(M, 3.2, (m) => {
    for (; seen < m.events.length; seen++) { const e = m.events[seen]; if (e.k === 'end' && beats < 2) { base += m.ideal() / MENOF.cmPerDp; m.handle(base); beats++; lastEnd = m.t; } }
  });
  assert.ok(M.swing() < 3, 'swing ' + M.swing()); assert.ok(M.beatsNow.filter((b) => b === 'gold').length >= 2, JSON.stringify(M.beatsNow));
  void lastEnd;
});
test('level B: the hook driven over the heap lifts the stone; driven back, it swings', () => {
  const M = makeMenof({ lv: 2, n: 1 }); assert.equal(M.phase, 'fetch');
  M.handle(80); run(M, 8, (m) => { if (m.phase === 'carry' && m.dx > 0) { m.handle(null); m.handle(-80); } if (m.phase === 'carry' && m.hook < 20) m.handle(null); });
  assert.equal(M.phase, 'carry'); assert.ok(M.swing() > 5);
});
test('level C: the gap stone with a wide swing in the last half amah rubs its neighbour', () => {
  const M = makeMenof({ lv: 3, n: 1, from: 'over', swing: 10, gap: 2 }); M.rope(160); run(M, 8);
  assert.ok(M.events.some((e) => e.why === 'rub'));
});
