import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/game/midrash/bodek/rules.js';

const LV = [1, 2, 3, 4];
test('every clause quotes a content item and a source', () => {
  for (const c of R.BOOK) { assert.ok(c.item && c.source && c.t.length > 10, c.id); assert.ok(c.lv >= 1 && c.lv <= 4); }
});
for (const lv of LV) {
  test(`level ${lv}: 200 rounds are well formed`, () => {
    for (let seed = 1; seed <= 200; seed++) {
      const round = R.makeRound(lv, seed);
      assert.equal(round.length, 9);
      const k = round.filter((c) => R.contradictions(c, lv).length === 0).length;
      assert.ok(k >= 1 && k <= 7, `kasher count ${k}`);
      for (const c of round) {
        const P = R.contradictions(c, lv), all = R.contradictions(c, 4, R.BOOK.map((x) => x.id));
        assert.equal(P.length === 0, all.length === 0, `hidden flaw: ${JSON.stringify(c)}`);
        if (lv >= 3) assert.ok(!R.KIND[c.kind].bird, 'no birds from level 3');
        // only opened clauses in the pairs
        for (const p of P) for (const t of p) if (t.startsWith('b:')) assert.ok(R.CLAUSE[t.slice(2)].lv <= lv, `${t} not open at ${lv}`);
        // every finding the pairs name is on the check list
        const checks = new Set(R.checksFor(lv, c.kind));
        for (const p of P) for (const t of p) if (t.startsWith('f:')) assert.ok(checks.has(t.slice(2)), `${t} not a check at ${lv} (${c.kind})`);
        // the judge: kasher only with every check
        if (!P.length) {
          assert.ok(R.judge(c, lv, { verdict: 'kasher', checked: [...checks] }));
          assert.ok(!R.judge(c, lv, { verdict: 'kasher', checked: [...checks].slice(1) }), 'kasher without all checks');
        } else {
          assert.ok(!R.judge(c, lv, { verdict: 'kasher', checked: [...checks] }));
          assert.ok(R.judge(c, lv, { verdict: 'pasul', pair: P[0] }));
          assert.ok(R.judge(c, lv, { verdict: 'pasul', pair: [P[0][1], P[0][0]] }), 'unordered');
          assert.ok(!R.judge(c, lv, { verdict: 'pasul', pair: ['n:korban', 'b:minim'] }) || P.some((p) => R.samePair(p, ['n:korban', 'b:minim'])));
        }
      }
    }
  });
}
test('level 4 traps: a short calf tail and a horned female are kasher by the book', () => {
  const c = { kind: 'calf', male: false, age: 5, flaws: { egel_zanav_katzar: 1 }, note: { korban: 'שלמים', min: 'עגל', male: false, age: 5 } };
  assert.equal(R.contradictions(c, 4).length, 0);
  const g = { kind: 'goat', male: false, age: 5, flaws: { nekeva_karnayim: 1 }, note: { korban: 'חטאת', min: 'עז', male: false, age: 5 } };
  assert.equal(R.contradictions(g, 4).length, 0);
});
test('palgas: a 13-month lamb is neither kevesh nor ayil at level 4', () => {
  const c = { kind: 'ram', male: true, age: 12.5, flaws: {}, note: { korban: 'עולה', min: 'איל', male: true, age: 12.5 } };
  assert.ok(R.contradictions(c, 4).some((p) => p.includes('b:palgas')));
});
test('ages in Hebrew', () => {
  assert.equal(R.ageHe(4 / 30), 'בן 4 ימים'); assert.equal(R.ageHe(12), 'בן שנה'); assert.equal(R.ageHe(16), 'בן 16 חודשים');
  assert.equal(R.ageHe(12.5), 'בן 12 חודשים ו־15 ימים');
});
