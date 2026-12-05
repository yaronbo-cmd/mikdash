// build 155 — management wave 3 (src/game/nihul155/model.js): contracts, supply clocks, the fund, the cedar gate, the rafts, the merchant.
// Run: node --test test/b155-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWave3, workMs, routeAt, NEED_E, START_CEDAR, START_FUND, CEDAR_CAP, MAX_CLOCKS, WORK_FUND, raftYield, SUPPLIERS } from '../src/game/nihul155/model.js';
import { createNihul } from '../src/game/nihul150/model.js';

const MIN = 60000;
function setup({ built = 4, restFn = null } = {}) {
  const G = {};
  let t = Date.parse('2026-12-07T10:00:00Z');   // (a Monday)
  const N150 = createNihul({ G: () => G, site: () => null, now: () => t, rest: () => false });
  const W = createWave3({ G: () => G, n150: () => N150, now: () => t, restAt: restFn || (() => false), built: (n) => n <= built });
  return { G, N150, W, at: (x) => { t = x; }, t: () => t, adv: (ms) => { t += ms; } };
}
const gal = (id = 'gallery1') => ({ k: 'gallery', id });

test('opens with the first cedar station: nothing before stage 4 is built', () => {
  const a = setup({ built: 3 });
  assert.equal(a.W.open().scroll, false);
  assert.equal(a.W.gate(gal(), 'h130'), null, 'no gate before the wave');
  assert.equal(a.W.sign('x', 'tzidon', 'raft').shut, true);
  const b = setup({ built: 4 });
  assert.ok(b.W.open().scroll && b.W.open().erez);
});

test('opening: the first raft and the fund, once', () => {
  const { W, N150 } = setup();
  assert.ok(W.opening()); assert.equal(W.opening(), false);
  assert.equal(N150.store.free('erez'), START_CEDAR); assert.equal(W.n.fund, START_FUND);
});

test('the cedar gate: reserved before the work, used once on a finished work, given back on a loss; a missing beam blocks with why', () => {
  const { W, N150 } = setup();
  const r = W.gate(gal('g1'), 'h130'); assert.ok(r.ok); assert.equal(r.n, NEED_E['h130:gallery']);
  assert.equal(N150.store.free('erez'), START_CEDAR - 2);
  assert.ok(W.gate(gal('g1'), 'h130').again, 'the same work asks again: no double reserve');
  W.workEnd({ stars: 0, lost: true }); assert.equal(N150.store.free('erez'), START_CEDAR, 'a lost work gives the beams back');
  W.gate(gal('g1'), 'h130'); const e = W.workEnd({ stars: 2 }); assert.equal(e.used, 2); assert.equal(e.fund, WORK_FUND);
  assert.equal(N150.store.free('erez'), START_CEDAR - 2);
  W.gate(gal('g2'), 'h130'); W.workEnd({ stars: 3 });
  const no = W.gate(gal('g3'), 'h130'); assert.equal(no.ok, false); assert.equal(no.mat, 'erez'); assert.equal(no.need, 2); assert.equal(no.have, 0);
  assert.equal(W.gate({ k: 'wood', id: 'w1' }, 'h130'), null, 'a work without cedar has no gate');
  assert.equal(W.gate({ k: 'maalot', id: 'm1' }, 'h145'), null, 'stone works are build 154\'s gate');
});

test('a contract: paid from the fund once by op id (never from the purse), a real clock, max 2, lands when its time is up', () => {
  const { W, N150, adv } = setup();
  W.opening();
  const r = W.sign('c1', 'tzidon', 'raft'); assert.ok(r.ok); assert.equal(W.n.fund, START_FUND - 6);
  assert.ok(W.sign('c1', 'tzidon', 'raft').again, 'a double press signs once'); assert.equal(W.n.fund, START_FUND - 6);
  assert.equal(W.sign('c2', 'tzor', 'big').lack, 6, 'not enough in the fund: not signed');
  W.n.fund += 20;
  assert.ok(W.sign('c2', 'tzor', 'big').ok);
  assert.equal(W.sign('c3', 'tzidon', 'raft').full, true, `at most ${MAX_CLOCKS} clocks`);
  assert.equal(W.sign('c4', 'sid', 'x').ok, false, 'a locked supplier');
  adv(9 * MIN); assert.equal(W.tick().length, 0, 'not yet');
  assert.ok(W.status().ships[0].left > 0);
  adv(1 * MIN); const L = W.tick(); assert.equal(L[0].n, 4); assert.equal(N150.store.free('erez'), START_CEDAR + 4);
  assert.equal(W.tick().length, 0, 'lands once');
  adv(20 * MIN); const L2 = W.tick();
  const tot = L2.reduce((a, x) => a + (x.drain ? 0 : x.n + x.y), 0); assert.equal(tot, 8);
  assert.equal(N150.store.free('erez'), CEDAR_CAP, 'the store fills to its cap'); assert.equal(W.n.unload, START_CEDAR + 12 - CEDAR_CAP, 'the rest waits in the unloading area');
});

test('the unloading area empties into the store as beams are used', () => {
  const { W, N150 } = setup();
  W.opening(); W.raftsDone(3, 'r1'); W.raftsDone(3, 'r2');   // 4 + 4 + 4 = 12 → 10 + 2
  assert.equal(N150.store.free('erez'), CEDAR_CAP); assert.equal(W.n.unload, 2);
  W.gate(gal('a'), 'h130'); W.workEnd({ stars: 1 });
  assert.equal(N150.store.free('erez'), CEDAR_CAP, 'two used, two came from the unloading area'); assert.equal(W.n.unload, 0);
});

test('the clocks stop on Shabbat', () => {
  const sat = (t) => new Date(t).getUTCDay() === 6;
  const fri = Date.parse('2026-12-11T23:50:00Z');
  assert.equal(workMs(fri, fri + 20 * MIN, sat), 10 * MIN, 'only the Friday minutes count');
  const { W, at } = setup({ restFn: sat });
  at(Date.parse('2026-12-11T23:57:00Z')); W.opening();
  assert.ok(W.sign('c1', 'tzidon', 'raft').ok);
  at(Date.parse('2026-12-12T20:00:00Z')); assert.equal(W.tick().length, 0, 'Shabbat: the raft rests');
  assert.equal(W.sign('c2', 'tzidon', 'raft').closed, true, 'no signing on Shabbat');
  at(Date.parse('2026-12-13T00:10:00Z')); assert.equal(W.tick().length, 1, 'arrives after Shabbat');
});

test('the rafts by hand: free, beams by stars, the level rises after ★★★', () => {
  const { W, N150 } = setup();
  assert.equal(raftYield(0), 2); assert.equal(raftYield(1), 2); assert.equal(raftYield(2), 3); assert.equal(raftYield(3), 4);
  const r = W.raftsDone(2, 'op'); assert.equal(r.n, 3); assert.ok(W.raftsDone(2, 'op').again);
  assert.equal(N150.store.free('erez'), 3); assert.equal(W.n.raftLv, 0);
  W.raftsDone(3, 'op2'); assert.equal(W.n.raftLv, 1);
});

test('the merchant: only surplus stone, the price goes to the hill fund (never to the purse)', () => {
  const { W, N150 } = setup();
  W.opening(); N150.store.add('s', 'even', 5);
  assert.equal(W.surplus(3), 2);
  const r = W.sell('m1', 5, 3); assert.ok(r.ok); assert.equal(r.k, 2, 'only the surplus'); assert.equal(W.n.fund, START_FUND + 2);
  assert.equal(N150.store.free('even'), 3);
  assert.ok(W.sell('m1', 5, 3).again);
  assert.equal(W.sell('m2', 1, 3).ok, false, 'no surplus left');
});

test('the map route and the suppliers', () => {
  assert.deepEqual([routeAt(0).x, routeAt(0).y], [70, 8]); assert.deepEqual([routeAt(1).x, routeAt(1).y], [52, 80]);
  assert.equal(routeAt(0.2).leg, 'sea');
  for (const S of SUPPLIERS) if (!S.lock) for (const O of S.offers) { assert.ok(S.short(O).length <= 3, 'a short letter first'); const L = S.letter(O); assert.ok(L.length >= 5 && L.length <= 8, 'a letter of 5–8 sentences'); assert.ok(L.some((x) => /\*\*/.test(x)), 'terms in bold'); }
});
