// build 141: the shared base's rules (src/game/base141/model.js, catalog.js) — the purse, the seal, the collection
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/game/base141/catalog.js';
import { createBaseModel, DINAR_EVERY } from '../src/game/base141/model.js';

const mk = (o = {}) => { const G = {}; let t = Date.UTC(2026, 11, 1, 10); let pts = 0; const M = createBaseModel({ G: () => G, now: () => t, score: () => pts, rest: () => !!o.rest }); return { G, M, setPts: (n) => { pts = n; }, day: () => { t += 864e5; } }; };

test('50 unique ids: 31 things, 19 badges; 6 looks open from the start', () => {
  assert.equal(C.ALL0.length, 50); assert.equal(new Set(C.ALL.map((x) => x.id)).size, C.ALL.length); assert.equal(C.ULAM.length, 58); assert.equal(C.MIDRASH.length, 25);   // (build 148: + 12 ids of shir, regel, shayara; build 153: + 12 of arba, maalot, sefer)
  assert.equal(C.THINGS.length, 31); assert.equal(C.BADGES.length, 19);
  const { M } = mk(); assert.deepEqual(M.level(), { n: 6, of: 31, badges: 0, badgesOf: 19, frac: 6 / 31 });
});
test('one dinar for every 1,000 points; a dinar is never lost when points go down', () => {
  const { M, setPts } = mk();
  setPts(2999); assert.equal(M.purse().dinars, 2); assert.equal(M.purse().toNext, 1);
  setPts(500); assert.equal(M.purse().dinars, 2, 'never lost');
  assert.equal(DINAR_EVERY, 1000);
});
test('spending: atomic by op id, never below zero, closed on Shabbat', () => {
  const { M, setPts } = mk(); setPts(50000);
  assert.equal(M.spend('a', 30).ok, true); assert.equal(M.spend('a', 30).again, true); assert.equal(M.purse().dinars, 20);
  assert.equal(M.spend('b', 21).ok, false); assert.equal(M.spend('b', 21).lack, 1);
  const R = mk({ rest: true }); R.setPts(50000); assert.equal(R.M.spend('x', 1).closed, true);
});
test('the allowance: 10 once a game day, only after a real work', () => {
  const { M, day } = mk();
  assert.equal(M.purse().dinars, 0);
  assert.equal(M.workDone(), 10); assert.equal(M.workDone(), 0); assert.equal(M.purse().dinars, 10);
  day(); assert.equal(M.workDone(), 10); assert.equal(M.purse().dinars, 20);
});
test('the seal: 5 clean works in a row at the own bar, the same unit counted twice at most, 3 a day', () => {
  const { M } = mk();
  for (const k of ['a', 'b', 'c', 'd']) assert.equal(M.result({ id: k, lv: 1, stars: 3 }).seal, 0);
  assert.equal(M.result({ id: 'e', lv: 1, stars: 3 }).seal, 1);
  assert.equal(M.result({ id: 'a', lv: 1, stars: 2 }).run, 0, 'level א needs 3 stars');
  for (let i = 0; i < 5; i++) M.result({ id: 'same', lv: 2, stars: 2 });
  assert.equal(M.purse().seals, 1, 'repeating one unit gives nothing');
  for (let n = 0; n < 4; n++) for (const k of ['p', 'q', 'r', 's', 't']) M.result({ id: k + n, lv: 2, stars: 2 });
  assert.equal(M.purse().seals, 3, 'three a day');
});
test('unlocks: a tool at level ב, a garment at level ג, the milestone pair is a choice, the collection rewards', () => {
  const { M } = mk();
  M.evaluate({ lv: { bkia: 2 } }); assert.ok(M.owns('tool-1-1')); assert.ok(!M.owns('wear-1-1'));
  M.evaluate({ lv: { bkia: 3 } }); assert.ok(M.owns('wear-1-1')); assert.ok(M.owns('title-07'));
  M.evaluate({ lv: { bkia: 3 }, s1: 0.5 }); assert.equal(M.b.choice, 'p50'); assert.ok(M.owns('title-01'));
  assert.ok(M.choose('look-08')); assert.ok(M.owns('look-08')); assert.ok(!M.owns('look-07'));
  M.evaluate({ lv: { bkia: 3 }, s1: 1 }); assert.ok(M.owns('look-07')); assert.ok(M.owns('frame-01'));
  // 6 looks + 2 + tool + wear = 10 → title-02 (7), look-12 (8), pin-07 (10)
  assert.ok(M.owns('title-02')); assert.ok(M.owns('look-12')); assert.ok(M.owns('pin-07'));
});
test('a finish is look only: on owned things, not an item, no collection point; gameplay identical in every finish', () => {
  const { M, setPts } = mk(); setPts(200000);
  assert.equal(M.buyFinish('tool-1-1', 'mehudar').notOwned, true);
  M.evaluate({ lv: { bkia: 2 } }); const n = M.level().n;
  const r = M.buyFinish('tool-1-1', 'mehudar'); assert.equal(r.ok, true); assert.equal(r.cost, 40);
  assert.equal(M.level().n, n, 'no collection point'); assert.equal(M.finishOf('tool-1-1'), 'mehudar');
  for (const t of C.TOOLS) assert.equal(t.gameplay, C.TOOL_GAMEPLAY, 'one gameplay object for every finish');
  assert.equal(M.buyVariant('v-band-tchelet').ok, true); assert.equal(M.level().n, n, 'a variant is not counted');
});
test('wearing: two touches at most; a closed thing cannot be worn; saved outfits', () => {
  const { M } = mk();
  assert.equal(M.wear('look-09'), false); assert.equal(M.wear('look-03'), true); assert.equal(M.b.look, 'look-03');
  M.evaluate({ lv: { choma: 3 } }); assert.ok(M.wear('wear-1-3')); assert.equal(M.b.outfit.head, 'wear-1-3');
  assert.ok(M.saveOutfit(0)); M.wear('look-01'); assert.ok(M.loadOutfit(0)); assert.equal(M.b.look, 'look-03');
  const p = M.lookNow('look-05'); assert.equal(p.look.id, 'look-05'); assert.equal(M.b.look, 'look-03', 'a preview changes nothing');
});
