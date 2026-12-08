// build 147, wave 2 of בית המדרש: the content gate for groups 4, 5, 7, 11, השערים, בנה במידות, "מקום ועבודה", ranks 6–8
import test from 'node:test';
import assert from 'node:assert/strict';
import { load, check, WAVE } from '../tools/midrash-content.mjs';
import { numberOf, playNumber, unitOf } from '../src/game/midrash/num.js';
import { triples, gatesOf } from '../src/game/midrash/games/shearim.js';
import { blocksOf, missText, trayOf } from '../src/game/midrash/games/midot.js';
import * as MK from '../src/game/midrash/tik/makom.js';
import * as TK from '../src/game/midrash/tik/rules.js';
import * as M from '../src/game/midrash/model.js';
import * as RK from '../src/game/midrash/ranks.js';
import * as D from '../src/game/midrash/data.js';

const C = load(), R = check(C);
const fresh = () => M.norm({});
test('wave 2 groups are in the gate and level 1 of each opens', () => {
  for (const g of [4, 5, 7, 11]) { assert.ok(WAVE.includes(g)); assert.equal(R.levels[`${g}-1`].open, true, `${g}-1`); }
  assert.equal(R.errors.length, 0, R.errors.join('\n'));
});
test('Hebrew numbers: words, teens, ordinals, digits; two numbers or a half = not a quantity', () => {
  assert.equal(numberOf('שניים'), 2); assert.equal(numberOf('ארבעה עשר'), 14); assert.equal(numberOf('שתים עשרה'), 12);
  assert.equal(numberOf('מהיום השמיני'), 8); assert.equal(numberOf('187 אמה'), 187); assert.equal(numberOf('רק אחת'), 1);
  assert.equal(numberOf('שני ימים ולילה אחד'), null); assert.equal(numberOf('שתיים וחצי אמות'), null); assert.equal(numberOf('500 על 500 אמה'), null);
  assert.equal(playNumber({ type: 'midot', q: 'איזה מזמור אמרו הלויים בשבת?', a: ['92'], ok: 0 }), null, 'a psalm number is a name, not a measure');
  assert.equal(unitOf('כמה כבשים במוסף שבת?', 'שניים'), 'כבשים'); assert.equal(unitOf('מה גובה ההיכל?', '100 אמה'), 'אמות');
});
test('בנה במידות: blocks, the miss message, the tray never hints at one question', () => {
  assert.deepEqual(blocksOf(187), { h: 1, t: 8, o: 7 });
  assert.equal(missText(10, 13, 'פרים'), 'חסרים 3 פרים ↑'); assert.equal(missText(15, 13, 'פרים'), 'יש 2 פרים יותר מדי ↓');
  assert.deepEqual(trayOf([{ type: 'midot', q: 'כמה?', a: ['13'], ok: 0 }]), [10, 1]);
  for (const q of R.pool.questions) if (playNumber(q) != null) assert.ok(playNumber(q) > 0 && playNumber(q) < 1000, q.id);
});
test('השערים: triples of 3, never a card alone; gates are the options, the right one not always first', () => {
  const u = (n) => Array.from({ length: n }, (_, i) => ({ id: 'q' + i, a: ['x', 'y', 'z'], ok: 0 }));
  assert.deepEqual(triples(u(9)).map((t) => t.length), [3, 3, 3]);
  assert.deepEqual(triples(u(7)).map((t) => t.length), [3, 2, 2]);
  assert.deepEqual(triples(u(8)).map((t) => t.length), [3, 3, 2]);
  assert.deepEqual(triples(u(4)).map((t) => t.length), [2, 2]);
  let firsts = 0; for (let i = 0; i < 60; i++) if (gatesOf({ a: ['a', 'b', 'c'], ok: 0 })[0].ok) firsts++;
  assert.ok(firsts < 45, 'shuffled');
});
test('every open level has a game with enough units, and shearim/midot play only their own type', () => {
  for (const [k, v] of Object.entries(R.levels)) if (v.open) {
    const [g, l] = k.split('-').map(Number);
    assert.ok(v.games.some((gm) => D.unitsOf(gm, g, l).length >= 4 || gm === 'seder'), k);
  }
  for (const q of D.unitsOf('shearim', 4, 1)) assert.equal(q.type, 'miyun');
  for (const q of D.unitsOf('midot', 11, 1)) assert.equal(q.type, 'midot');
});
test('מקום ועבודה: every scene leads to exactly one answer, every clue quotes a verified item', () => {
  const ids = new Map(C.items.map((i) => [i.id, i]));
  for (const s of MK.SCENES) assert.ok(MK.unique(s), JSON.stringify(s) + ' → ' + MK.candidates(s.c));
  for (const [id, c] of Object.entries(MK.CLUE)) { const it = ids.get(c[4]); assert.ok(it && it.status === 'verified', id + ' ' + c[4]); }
  for (const a of MK.NAMES) assert.ok(MK.SCENES.some((s) => s.a === a), a);
  // review round 1: 3–4 clues, every clue true for the answer, and no single clue settles the scene
  for (const s of MK.SCENES) {
    assert.ok(s.c.length >= 3 && s.c.length <= 4, JSON.stringify(s));
    for (const id of s.c) { assert.equal(MK.fits(s.a, id), true, s.a + ' ' + id); assert.ok(MK.candidates([id]).length > 1, s.a + ' alone ' + id); }
  }
  for (const a of MK.NAMES) for (const b of MK.card(a)) assert.ok(MK.bank().includes(b.right), b.right);
  const r = MK.makeRound(7); assert.equal(r.length, MK.NAMES.length);
  assert.equal(MK.wrongCount('הכיור', Object.fromEntries(MK.card('הכיור').map((b) => [b.slot, b.right]))), 0);
  assert.ok(TK.SPEC && MK.SPEC && MK.SPEC.slots.length === 4);
});
test('combined tests open by content at any rank; "קרבן" early on 5 and 7, "עבודת המקדש" waits', () => {
  const m = fresh();
  assert.equal(D.comboState(m, 'combo-makom').open, false);
  for (const g of [1, 2, 9]) M.level(m, g, 2).st = 'baki';
  assert.equal(D.comboState(m, 'combo-makom').open, true);
  assert.equal(D.comboState(m, 'combo-korban').open, false);
  for (const g of [5, 7]) M.level(m, g, 2).st = 'baki';
  // wave 3: group 6 is here, so "קרבן" is the full test: it waits for 6 too, and it is no longer practice
  assert.equal(D.comboState(m, 'combo-korban').open, false); assert.deepEqual(D.comboState(m, 'combo-korban').miss, [6]);
  M.level(m, 6, 2).st = 'baki';
  const k = D.comboState(m, 'combo-korban'); assert.equal(k.open, true); assert.equal(k.practice, false);
  // wave 3 round 2: groups 10 and 12 have a playable level 2 now (map tasks), so "עבודת המקדש" waits for 3, 10, 12 and is never practice
  assert.equal(D.comboState(m, 'combo-avoda').open, false); assert.ok(D.comboState(m, 'combo-avoda').miss.includes(3));
  M.level(m, 3, 2).st = 'baki';
  assert.equal(D.comboState(m, 'combo-avoda').open, false); assert.deepEqual(D.comboState(m, 'combo-avoda').miss, [10, 12]);
  for (const g of [10, 12]) M.level(m, g, 2).st = 'baki';
  const a = D.comboState(m, 'combo-avoda'); assert.equal(a.open, true); assert.equal(a.practice, false);
});
test('ranks 6–8: level-3 mastery plus the combined test; never skipped', () => {
  const m = fresh(); m.rank = 5;
  for (const g of [1, 2, 4]) Object.assign(M.level(m, g, 3), { st: 'baki', one: 0 });
  assert.equal(RK.cond(m, 6).ok, false, 'the test is missing');
  m.tests = { 'combo-korban': { best: 5, of: 6, passed: 3 } };
  assert.equal(RK.cond(m, 6).ok, true);
  assert.equal(RK.rise(m, 7), 0); assert.equal(RK.rise(m, 6), 6);
  assert.equal(RK.cond(m, 7).ok, false);
  assert.equal(RK.RANKS.length, 11);
});
test('group 4 has בודק המומים at levels 1–2, and at 3–4 only from rank 5', () => {
  const m = fresh();
  assert.ok(D.gamesOf(m, 4, 1).includes('bodek')); assert.ok(!D.gamesOf(m, 4, 3).includes('bodek'));
  m.rank = 5; assert.ok(D.gamesOf(m, 4, 3).includes('bodek'));
  assert.ok(!D.gamesOf(m, 5, 1).includes('bodek'));
});

test('review r1: the round sizes agree between the content tool and the game', async () => {
  const T = await import('../tools/midrash-content.mjs');
  assert.deepEqual(T.ROUND, D.ROUND);
  assert.equal(D.shortRound('shemot', 1, 1), true);   // 6 of 10 (content report)
  assert.equal(D.shortRound('midot', 1, 3), false);   // 13 of 10
});

test('review r1 (wave 3): an early test is practice and does not count for a rank — now "עבודת המקדש" for rank 9', () => {
  assert.equal(D.comboState({ levels: {} }, 'combo-korban').practice, false);
  // round 2: every group has a playable level 2, so no combined test is practice; an old practice pass still never counts
  assert.equal(D.comboState({ levels: {} }, 'combo-avoda').practice, false);
  const m = { rank: 8, tests: { 'combo-avoda': { pPassed: 3, pBest: 6 } }, levels: {} };
  assert.equal(RK.cond(m, 9).ok, false);
});

test('review r1: בנה במידות level 3 is "פירוק והרכבה" (no cubes in the tray)', () => {
  const small = [{ type: 'midot', q: 'כמה כבשים?', a: ['14 כבשים'], ok: 0 }], big = [{ type: 'midot', q: 'כמה אמה גובהו?', a: ['187 אמה'], ok: 0 }];
  assert.deepEqual(trayOf(small, 1), [10, 1]);
  assert.deepEqual(trayOf(small, 3), [10]);
  assert.deepEqual(trayOf(big, 3), [100, 10]);
});
