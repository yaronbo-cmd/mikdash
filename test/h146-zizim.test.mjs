// build 146 — the bosses (h146/m-zizim.js, spec v5 §3.2): the fixed order of heights, the blow table, the fewest blows, the corner.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeZizim, minBlows } from '../src/game/h146/m-zizim.js';

function perfect(M) {
  let k = 0;
  while (!M.done && k++ < 80) { if (M.turning) { M.step(2.1); continue; } const s = M.stage(); const corner = M.kind === 'corner' && M.boss.at === 0;
    if (s === 'f') { M.setAngle(M.lv === 1 ? 60 : 25); M.blow(M.lv === 1); } else if (corner) { M.setAngle(60); M.blow(false); } else { M.setAngle(60); M.blow(true); } }
  return M;
}
test('the order: in high, reg, low; out low, reg, high (a turn between)', () => {
  const M = makeZizim({ lv: 1 }); assert.deepEqual(M.B.map((b) => b.face + b.type), ['inhigh', 'inreg', 'inlow', 'outlow', 'outreg', 'outhigh']);
});
test('the fewest blows: regular 3 at A, 4 at B; high +1; low −1', () => {
  assert.equal(minBlows('reg', 1), 3); assert.equal(minBlows('reg', 2), 4); assert.equal(minBlows('high', 2), 5); assert.equal(minBlows('low', 1), 2);
});
test('perfect play: every boss 40, three stars, at A and at B', () => {
  for (const lv of [1, 2]) { const M = perfect(makeZizim({ lv })); assert.ok(M.done); assert.equal(M.pts, 240, `lv ${lv}`); assert.equal(M.result().stars, 3); }
});
test('strict fine stage: a deep blow gouges (medium), a gentle steep one scratches (light)', () => {
  const M = makeZizim({ lv: 2, kind: 'closing' }); M.setAngle(60); M.blow(true); M.blow(true);
  M.blow(true); assert.ok(M.events.some((e) => e.why === 'gouge'));
  const N = makeZizim({ lv: 2, kind: 'closing' }); N.setAngle(60); N.blow(true); N.blow(true); N.blow(false);
  assert.ok(N.events.some((e) => e.why === 'scratch' && e.level === 'light'));
});
test('a flat blow on a coarse stage slips and scratches the margin', () => {
  const M = makeZizim({ lv: 1 }); M.setAngle(20); M.blow(true); assert.ok(M.events.some((e) => e.why === 'scratchMargin'));
});
test('the corner: a deep blow at the edge breaks the corner; gentle there is safe', () => {
  const M = makeZizim({ lv: 3, kind: 'corner' }); M.setAngle(60); M.blow(true); assert.ok(M.events.some((e) => e.why === 'cornerBreak'));
  const N = perfect(makeZizim({ lv: 3, kind: 'corner' })); assert.equal(N.dmg.medium, 0); assert.ok(N.done);
});
