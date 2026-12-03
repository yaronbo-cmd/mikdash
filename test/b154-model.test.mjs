// build 154 — management wave 2 (src/game/nihul154/model.js): shifts, the messenger and the events. Run: node --test test/b154-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWave2, EVENTS, WORKER_DINARS, STAY, STORE_CAP } from '../src/game/nihul154/model.js';
import { createNihul } from '../src/game/nihul150/model.js';
import { freshBase, createBaseModel } from '../src/game/base141/model.js';

function setup({ built = 2, dinars = 30, yard = 0, restOn = false } = {}) {
  const G = { b141: freshBase() };
  G.b141.grants = dinars;
  let t = Date.parse('2026-12-03T10:00:00Z'), rest = restOn, Y = yard;
  const N150 = createNihul({ G: () => G, site: () => null, now: () => t, rest: () => rest });
  const B = createBaseModel({ G: () => G, now: () => t, rest: () => rest, score: () => 0 });
  const W = createWave2({ G: () => G, n150: () => N150, now: () => t, rest: () => rest, built: (n) => n <= built,
    purse: { spend: (op, k) => B.spend(op, k) }, yard: () => Y, takeYard: (k) => { Y -= k; } });
  return { G, N150, B, W, at: (x) => { t = x; }, rest: (v) => { rest = v; }, yard: () => Y };
}

test('opens by stage: nothing before stage 2; crews + one messenger after 2; field decisions + a second messenger after 4', () => {
  assert.deepEqual(setup({ built: 1 }).W.open(), { crews: false, messenger: false, opp: false, look: false, field: false, messengers: 0 });
  const two = setup({ built: 2 }).W.open(); assert.ok(two.crews && two.messenger && !two.field); assert.equal(two.messengers, 1);
  const four = setup({ built: 4 }).W.open(); assert.ok(four.field); assert.equal(four.messengers, 2);
  assert.equal(setup({ built: 1 }).W.fund('a', 3, 'chatziva').shut, true);
});

test('a shift: paid once from my dinars by op id, help counted, units land in the store only after my next FINISHED work', () => {
  const { W, N150, B } = setup({ dinars: 30 });
  const d0 = B.purse().dinars;
  const r = W.fund('op1', 3, 'chatziva');
  assert.ok(r.ok); assert.equal(r.cost, Math.ceil(3 * WORKER_DINARS / 2), "the day's first shift is half");
  assert.equal(B.purse().dinars, d0 - r.cost);
  assert.ok(W.fund('op1', 3, 'chatziva').again, 'a double tap pays once');
  assert.equal(B.purse().dinars, d0 - r.cost);
  assert.equal(W.shiftCost(3), 3 * WORKER_DINARS, 'the next shift today: full price');
  assert.equal(W.fund('op2', 2, 'chatziva').busy, true, 'one shift at a time');
  assert.equal(W.n.help, r.cost);
  assert.equal(N150.store.free('even'), 0, 'nothing before the work');
  const e = W.workEnd({ stars: 0, lost: true }); assert.equal(e.landed[0].n, 3, 'any minigame I come back from ends the shift (won or lost)');
  assert.equal(N150.store.free('even'), 3); assert.equal(W.n.shift, null, 'the crew goes home: no idle figures');
});

test('a shift: sizes clamp to 2–5, no dinars → no shift (and no debt), Shabbat closed, haulage needs stones in the yard', () => {
  const poor = setup({ dinars: 3 });
  const r = poor.W.fund('x', 5, 'chatziva'); assert.equal(r.ok, false); assert.ok(r.lack > 0); assert.equal(poor.B.purse().dinars, 3);
  const s = setup(); assert.equal(s.W.fund('a', 9, 'chatziva').shift.size, 5);
  const sh = setup({ restOn: true }); assert.equal(sh.W.fund('a', 2, 'chatziva').ok, false);
  const h = setup({ yard: 0 }); assert.equal(h.W.fund('a', 3, 'hovala').ok, false);
  const h2 = setup({ yard: 2 }); const q = h2.W.fund('a', 4, 'hovala'); assert.ok(q.ok); assert.equal(q.shift.units, 2, 'haul only what is there');
  h2.W.workEnd({ stars: 1 }); assert.equal(h2.yard(), 0); assert.equal(h2.N150.store.free('even'), 2);
});

test('the messenger: never inside a minigame, not before a first work, at most one event between works, two a day, fixed rotation', () => {
  const { W, at } = setup({ built: 2 });
  assert.equal(W.arrive('walk'), null, 'not before a first work');
  W.workEnd({ stars: 3 });
  assert.equal(W.arrive('act'), null, 'never inside a minigame');
  const e1 = W.arrive('walk'); assert.ok(e1); assert.equal(e1.id, EVENTS[0].id);
  assert.equal(W.arrive('walk'), null, 'one at a time');
  W.dismiss(); assert.equal(W.arrive('walk'), null, 'not again before another work');
  W.workEnd({ stars: 3 });
  const e2 = W.arrive('walk'); assert.ok(e2); assert.notEqual(e2.id, e1.id);
  assert.notEqual(e2.kind, 'field', 'no field decisions before stage 4'); W.dismiss();
  W.workEnd({ stars: 3 }); assert.equal(W.arrive('walk'), null, 'two a day with one messenger');
  at(Date.parse('2026-12-04T10:00:00Z')); assert.ok(W.arrive('walk'), 'a new day');
});

test('answers are real and once: store now, later after the next work; a missed opportunity goes after STAY works with no fine', () => {
  const { W, N150 } = setup({ built: 4 });
  W.workEnd({ stars: 3 });
  const e = W.arrive('walk'); assert.equal(e.id, 'olim');
  const a = W.answer(1); assert.ok(a.ok); assert.equal(a.got[0].k, 'later');
  assert.equal(N150.store.free('even'), 0);
  W.workEnd({ stars: 2 }); assert.equal(N150.store.free('even'), 4, 'two stars: the full amount');
  W.arrive('walk');   // shayara is skipped (empty yard) → look
  assert.equal(W.current().kind, 'look');
  W.workEnd({ stars: 1 }); W.workEnd({ stars: 1 });
  assert.equal(W.current(), null, `gone after ${STAY} works`);
  assert.equal(N150.store.free('even'), 4, 'no fine');
});

test('the stone gate: only stone works from stage 3 on; reserved at the start, used on a finished work, given back on a lost one', () => {
  const { W, N150 } = setup({ built: 3 });
  assert.equal(W.gate({ id: 'kanaf1', k: 'kanaf' }, 'h144'), null, 'a door is not stone');
  assert.equal(W.gate({ id: 'y', k: 'yesod' }, 'h131'), null, 'the altar is field stones, not from this store');
  const g = W.gate({ id: 'maalot', k: 'maalot' }, 'h145'); assert.ok(g.ok); assert.equal(N150.store.free('even'), 4 - 2, 'the opening stock, 2 reserved');
  assert.ok(W.gate({ id: 'maalot', k: 'maalot' }, 'h145').again, 'the same work asked again reserves once');
  W.workEnd({ stars: 0, lost: true }); assert.equal(N150.store.free('even'), 4, 'a lost work gives the stone back');
  W.gate({ id: 'maalot', k: 'maalot' }, 'h145'); const e = W.workEnd({ stars: 2 }); assert.equal(e.used, 2); assert.equal(N150.store.free('even'), 2);
  W.gate({ id: 'maalot2', k: 'maalot' }, 'h145'); W.workEnd({ stars: 3 }); assert.equal(N150.store.free('even'), 0);
  const no = W.gate({ id: 'ot1', k: 'ot' }, 'h145'); assert.equal(no.ok, false); assert.equal(no.lack, 1);
});

test('the quarry by hand gives stones by the quality of the work (free: 0 dinars builds everything); replays use no stone', () => {
  const { W, N150, B } = setup({ built: 3, dinars: 0 });
  W.opening(); const s0 = N150.store.free('even');
  W.workEnd({ stars: 3, rep: true, pack: 'h139', k: 'bkia' }); assert.equal(N150.store.free('even'), s0 + 4);
  W.workEnd({ stars: 1, rep: true, pack: 'h139', k: 'bkia' }); assert.equal(N150.store.free('even'), s0 + 6);
  W.workEnd({ stars: 3, rep: true, pack: 'h139', k: 'choma' }); assert.equal(N150.store.free('even'), s0 + 6, 'only the quarry');
  assert.equal(B.purse().dinars, 0);
});

test('rule 67 round 1: waiting is a bet on my own hands (full with ★★, less without); the store has a cap and loses nothing; status shows free/held/on the way', () => {
  const { W, N150 } = setup({ built: 4 });
  W.workEnd({ stars: 3 }); W.arrive('walk'); W.answer(1);
  assert.equal(W.status().way, 4);
  const r = W.workEnd({ stars: 1 }); assert.equal(r.landed[0].n, 2, 'one star: the "now" amount'); assert.equal(r.landed[0].low, true);
  N150.store.add('fill', 'even', STORE_CAP - N150.store.free('even'));
  assert.equal(W.room(), 0);
  const q = W.workEnd({ stars: 3, rep: true, pack: 'h139', k: 'bkia' }); assert.equal(q.landed[0].n, 0); assert.equal(q.landed[0].y, 4, 'the overflow waits in the yard');
  assert.equal(N150.store.free('even'), STORE_CAP); assert.equal(W.yard(), 4, 'nothing lost');
  N150.store.add('use', 'even', 0);
  const z = setup({ built: 3 }); z.W.opening(); const s0 = z.N150.store.free('even');
  z.W.workEnd({ stars: 0, rep: true, pack: 'h139', k: 'bkia' }); assert.equal(z.N150.store.free('even'), s0 + 2, 'a played quarry visit never gives under 2');
});

test('rule 67 round 2: a paid shift never loses a stone (the overflow waits in the yard, haulage brings it); a replay never answers a "later"', () => {
  const { W, N150 } = setup({ built: 4, dinars: 30 });
  N150.store.add('fill', 'even', STORE_CAP - 2);
  W.fund('a', 5, 'chatziva'); const e = W.workEnd({ stars: 2 });
  assert.equal(e.landed[0].n, 2); assert.equal(e.landed[0].y, 3); assert.equal(W.yard(), 3);
  assert.equal(W.canTask('hovala').ok, true, 'the yard now has a source');
  W.arrive('walk'); W.answer(1);   // olim: "later"
  const rp = W.workEnd({ stars: 3, rep: true, pack: 'h145', k: 'maalot' }); assert.equal(rp.landed.length, 0, 'a replay is not the next work');
  assert.equal(W.n.later.length, 1);
});
