import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../tools/midrash-content.mjs';

const c = T.load();
const r = T.check(c);
test('the verified content passes the gate: no errors', () => { assert.deepEqual(r.errors, []); });
test('every pooled question is verified, and so is its item (§10)', () => {
  const items = new Map(c.items.map((i) => [i.id, i]));
  for (const q of r.pool.questions) { assert.equal(q.status, 'verified'); assert.equal(items.get(q.item).status, 'verified'); }
});
test('an unverified question in the pool would be left out, a broken one blocks', () => {
  const c2 = structuredClone(c); c2.questions[0].status = 'draft';
  const r2 = T.check(c2);
  assert.ok(!r2.pool.questions.some((q) => q.id === c2.questions[0].id));
  c2.questions[1].ok = 9;
  assert.ok(T.check(c2).errors.some((e) => e.includes('ok index')));
});
test('the divine-name scan catches an explicit name', () => {
  const c2 = structuredClone(c); c2.items[0].he = 'ברוך יהוה';
  assert.ok(T.check(c2).errors.some((e) => e.includes('divine name')));
});
test('a chain step out of order in its item is an error', () => {
  const c2 = structuredClone(c); const ch = c2.seq.chains[0]; ch.steps = [...ch.steps].reverse();
  assert.ok(T.check(c2).errors.some((e) => e.startsWith('seq ')));
});
test('level 1 of every wave group opens; each open level has at least one wave game', () => {
  for (const g of T.WAVE) assert.ok(r.levels[`${g}-1`].open, `group ${g}`);
  for (const v of Object.values(r.levels)) if (v.open) assert.ok(v.games.length >= 1);
});
