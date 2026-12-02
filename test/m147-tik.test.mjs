import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/game/midrash/tik/rules.js';

test('every scene leads to exactly one korban', () => {
  for (const s of T.SCENES) assert.deepEqual(T.candidates(s.c), [s.a], `${s.a}: ${s.c.join(',')} → ${T.candidates(s.c).join(',')}`);
});
test('every clue is true for its scene\'s answer', () => {
  for (const s of T.SCENES) for (const id of s.c) assert.equal(T.fits(s.a, id), true, `${s.a} ${id}`);
});
test('every card word is in the bank, and every blank has a right word', () => {
  const B = new Set(T.bank());
  for (const s of T.SCENES) for (const b of T.card(s.a)) { assert.ok(b.right, `${s.a} ${b.slot}`); assert.ok(B.has(b.right), `${b.right} not in bank`); }
});
test('the card is checked as a whole', () => {
  const right = Object.fromEntries(T.card('שלמים').map((b) => [b.slot, b.right]));
  assert.equal(T.wrongCount('שלמים', right), 0);
  assert.equal(T.wrongCount('שלמים', { ...right, until: 'ליום ולילה, עד חצות' }), 1);
});
test('a round: one card per answer, shuffled by the seed', () => {
  for (let s = 1; s < 50; s++) { const r = T.makeRound(s); assert.equal(r.length, 6); assert.equal(new Set(r.map((x) => x.a)).size, 6); }
});

test('cross-reference: no scene is solved by one clue alone (the deduction needs two or more)', () => {
  for (const s of T.SCENES) for (const id of s.c) assert.ok(T.candidates([id]).length > 1, `${s.a}: ${id} alone solves it`);
});
test('every plausible wrong card is caught: each wrong word in any blank makes the card wrong', () => {
  const B = T.bank();
  for (const a of ['שלמים', 'תודה', 'אשם', 'חטאת', 'בכור', 'מעשר']) {
    const right = Object.fromEntries(T.card(a).map((b) => [b.slot, b.right]));
    for (const b of T.card(a)) for (const w of B) if (w !== b.right) assert.ok(T.wrongCount(a, { ...right, [b.slot]: w }) === 1);
  }
});
