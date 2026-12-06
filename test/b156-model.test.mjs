// build 156 — management wave 4 (src/game/nihul156/model.js): lime and rope, the kiln, local orders, recurring contracts, the Jaffa
// moment, the sea messenger, additions to the bill. Run: node --test test/b156-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWave4, NEED_SID, NEED_CHEVEL, START_M, KILN_PER, yafoBonus, ropeYield, SEA_EVENTS, ADD_MAX } from '../src/game/nihul156/model.js';
import { createWave3, JAFFA_F } from '../src/game/nihul155/model.js';
import { createNihul } from '../src/game/nihul150/model.js';

const MIN = 60000;
function setup({ built = 9, need = null } = {}) {
  const G = {};
  let t = Date.parse('2026-12-07T10:00:00Z');   // (a Monday)
  const N150 = createNihul({ G: () => G, site: () => null, now: () => t, rest: () => false });
  const W3 = createWave3({ G: () => G, n150: () => N150, now: () => t, restAt: () => false, built: (n) => n <= built });
  const needFn = need || ((m) => ({ need: 20, has: N150.store.free(m) }));
  const W4 = createWave4({ G: () => G, W3, n150: () => N150, now: () => t, restAt: () => false, built: (n) => n <= built, need: (m) => needFn(m) });
  W3.opening();
  return { G, N150, W3, W4, adv: (ms) => { t += ms; } };
}

test('lime and rope open with their first stations, once, with the city\'s first', () => {
  const a = setup({ built: 4 });
  assert.equal(a.W4.open().chevel, false); assert.equal(a.W4.open().sid, false); assert.deepEqual(a.W4.opening(), []);
  const b = setup({ built: 5 }); assert.deepEqual(b.W4.opening(), ['chevel']); assert.equal(b.N150.store.free('chevel'), START_M.chevel);
  const c = setup({ built: 9 }); c.W4.opening(); assert.deepEqual(c.W4.opening(), []); assert.equal(c.N150.store.free('sid'), START_M.sid);
});

test('the lime/rope gate: reserved, used once, given back on a loss, blocks with why', () => {
  const { W4, N150 } = setup();
  const r = W4.gate({ k: 'malben', id: 'malben1' }, 'h133'); assert.ok(r.ok); assert.equal(r.mat, 'sid'); assert.equal(N150.store.free('sid'), START_M.sid - NEED_SID['h133:malben']);
  W4.workEnd({ stars: 0, lost: true }); assert.equal(N150.store.free('sid'), START_M.sid);
  W4.gate({ k: 'malben', id: 'malben1' }, 'h133'); assert.equal(W4.workEnd({ stars: 2 }).used, 2);
  const x = W4.gate({ k: 'malben', id: 'malben2' }, 'h133'); assert.equal(x.ok, false); assert.equal(x.mat, 'sid'); assert.equal(x.need, 2);
  assert.ok(W4.gate({ k: 'sea', id: 'sea1' }, 'h128').ok, 'rope for the sea doors'); assert.equal(NEED_CHEVEL['h128:sea'], 2);
  assert.equal(W4.gate({ k: 'gallery', id: 'g' }, 'h130'), null, 'not a lime/rope work: passes on to the cedar gate');
});

test('local orders: from the fund, no clock, land after the next work — a replay too (no deadlock)', () => {
  const { W3, W4, N150 } = setup(); W4.opening();
  const f0 = W3.n.fund; const r = W4.order('o1', 'sid'); assert.ok(r.ok); assert.equal(W3.n.fund, f0 - 3);
  assert.equal(W4.order('o1', 'sid').again, true); assert.equal(W4.order('o2', 'sid').busy, true);
  const s0 = N150.store.free('sid'); W4.workEnd({ stars: 1, rep: true }); assert.equal(N150.store.free('sid'), s0 + 3, 'a replay brings it');
  W3.n.fund = 1; assert.ok(W4.order('o3', 'chevel').lack, 'no fund: not signed');
});

test('the kiln: only surplus stone, lime after the next work, free', () => {
  const { W4, N150 } = setup(); W4.opening();
  N150.store.add('st', 'even', 6);
  assert.equal(W4.burn('b0', 3, 6).ok, false, 'keeps what the works need');
  const r = W4.burn('b1', 3, 4); assert.ok(r.ok); assert.equal(r.k, 2); assert.equal(N150.store.free('even'), 4);
  assert.equal(W4.burn('b2', 1, 0).busy, true);
  const s0 = N150.store.free('sid'); W4.workEnd({ stars: 2 }); assert.equal(N150.store.free('sid'), s0 + 2 * KILN_PER);
});

test('the rope-walk by hand: 2/3/4 by stars, never under 2; the cap sends the rest to the yard', () => {
  assert.deepEqual([ropeYield(0), ropeYield(1), ropeYield(2), ropeYield(3)], [2, 2, 3, 4]);
  const { W4, N150 } = setup(); W4.opening();
  for (let i = 0; i < 3; i++) W4.ropeDone(3, 'rp' + i);
  assert.equal(N150.store.free('chevel'), 8); assert.ok(W4.n.yard.chevel > 0, 'overflow waits, nothing lost');
  assert.equal(W4.ropeDone(3, 'rp0').again, true);
});

test('the Jaffa moment: only once a raft is on the road, only a gain, once per raft', () => {
  const { W3, W4 } = setup();
  const s = W3.sign('c1', 'tzor', 'big'); assert.ok(s.ok);
  assert.equal(W4.atJaffa(JAFFA_F).length, 0, 'at sea: not yet');
  W3.n.ships[0].t -= 0.8 * 30 * MIN;
  assert.equal(W4.atJaffa(JAFFA_F).length, 1);
  const r = W4.yafoDone(s.sh.op, 3); assert.equal(r.bonus, yafoBonus(3, 0)); assert.equal(W3.n.ships[0].n, 8 + r.bonus);
  assert.equal(W4.atJaffa(JAFFA_F).length, 0); assert.equal(W4.yafoDone(s.sh.op, 3).again, true);
  assert.equal(yafoBonus(1, 2), 0); assert.equal(yafoBonus(3, 1), 2);
});

test('a recurring contract renews only on landing, only while the bill lacks, only from the fund; never skips a clock', () => {
  let lack = true;
  const a = setup({ need: (m) => ({ need: lack ? 99 : 0, has: 0 }) });
  a.W4.arm('tzidon', 'raft', true); a.W3.n.fund = 20;
  a.W3.sign('c1', 'tzidon', 'raft'); a.W4.recTick();
  assert.ok(a.W4.n.rec['tzidon:raft']); assert.equal(a.W4.recTick().length, 0, 'a raft on its way: no second');
  a.adv(10 * MIN + 1000); a.W3.tick(); const r = a.W4.recTick(); assert.equal(r.length, 1, 'renewed on landing');
  assert.equal(a.W3.n.fund, 20 - 6 - 6);
  a.adv(10 * MIN + 1000); a.W3.tick(); lack = false; assert.equal(a.W4.recTick().length, 0); assert.equal(a.W4.n.rec['tzidon:raft'].wait, 'covered');
  lack = true; a.W3.n.fund = 2; a.W4.recTick(); assert.equal(a.W4.n.rec['tzidon:raft'].wait, 'fund');
  a.W4.arm('tzidon', 'raft', false); a.W3.n.fund = 50; assert.equal(a.W4.recTick().length, 0, 'stopped');
});

test('the sea messenger: after a work, a fixed rotation, 2 a day, field only with a raft at sea, the bet loses nothing', () => {
  const { W3, W4, N150 } = setup();
  assert.equal(W4.arrive('walk', {}), null, 'not before a first work');
  W4.workEnd({ stars: 2 });
  const E = W4.arrive('walk', {}); assert.equal(E.id, SEA_EVENTS[0].id);
  assert.equal(W4.arrive('walk', {}), null, 'one at a time');
  assert.equal(W4.answer(0).ok, true, 'buy 2 beams from the fund');
  W4.workEnd({ stars: 2 });
  W3.n.fund = 20; const s = W3.sign('c1', 'tzor', 'big');
  const F = W4.arrive('walk', { seaShip: s.sh.op }); assert.equal(F.id, 'storm');
  const t0 = W3.n.ships[0].t; W4.answer(0); assert.equal(W3.n.ships[0].t, t0 + 3 * MIN, 'anchoring at Dor: +3 minutes');
  W4.workEnd({ stars: 2 }); assert.equal(W4.arrive('walk', {}), null, '2 a day');
  // the bet: ★ under ★★ → a beam washes ashore and comes with the next raft (nothing lost)
  W4.n.bets.push({ op: 'x', mat: 'erez', n: 1, at: W4.n.works + 1 }); W4.workEnd({ stars: 1 }); assert.equal(W4.n.ashore, 1);
  const e0 = N150.store.free('erez'); W4.onLanded(); assert.equal(N150.store.free('erez'), e0 + 1); assert.equal(W4.n.ashore, 0);
});

test('additions to the bill: a reason, an amount, the original kept, versions, a cap', () => {
  const { W4 } = setup();
  assert.equal(W4.version(), 1);
  assert.equal(W4.propose('p0', 'erez', 2, '').ok, false, 'a reason is needed');
  const r = W4.propose('p1', 'erez', 2, 'worm'); assert.ok(r.ok); assert.equal(r.ver, 2); assert.equal(W4.addTotal('erez'), 2);
  assert.equal(W4.propose('p2', 'sid', 1, 'worm').ok, false, 'the reason fits the material');
  W4.propose('p3', 'erez', 4, 'lv'); assert.equal(W4.propose('p4', 'erez', 4, 'fix').ok, false, `at most ${ADD_MAX}`);
  const w = W4.withdraw(r.a.id); assert.ok(w.ok); assert.equal(W4.addTotal('erez'), 4); assert.equal(w.ver, 4);
  assert.equal(W4.n.adds.length, 2, 'the history stays');
});

/* ── rule 67, round 1 fixes ── */
test('round 1: the last renewal is fitted to what is missing (price by the beams, the rest back to the fund); a preview ahead', () => {
  let miss = 99;
  const a = setup({ need: (m) => ({ need: miss, has: 0 }) });
  a.W4.arm('tzor', 'big', true); a.W3.n.fund = 30;
  a.W3.sign('c1', 'tzor', 'big'); a.W4.recTick();
  const p = a.W4.recNext('tzor:big'); assert.equal(p.n, 8); assert.equal(p.price, 8); assert.equal(p.wait, '');
  miss = 3; const q = a.W4.recNext('tzor:big'); assert.equal(q.n, 3); assert.equal(q.price, 3); assert.ok(q.last);
  a.adv(31 * MIN); a.W3.tick(); const f0 = a.W3.n.fund; const r = a.W4.recTick(); assert.equal(r.length, 1);
  assert.equal(r[0].n, 3, 'only what is missing'); assert.equal(a.W3.n.fund, f0 - 3, 'paid 3 of 8');
  miss = 0; assert.equal(a.W4.recNext('tzor:big').wait, 'covered');
});

test('round 1: an unanswered offer comes back once; the port event is certain (2 wet beams after the next work); ashore beams come by porters', () => {
  const { W3, W4, N150 } = setup();
  W4.workEnd({ stars: 2 });
  const E = W4.arrive('walk', {}); assert.equal(E.id, 'tzidon2');
  W4.workEnd({ stars: 2 }); W4.workEnd({ stars: 2 }); assert.equal(W4.current(), null, 'gone after SEA_STAY works');
  W4.n.day.n = 0; const B = W4.arrive('walk', {}); assert.equal(B.id, 'tzidon2', 'it came back'); assert.ok(B.ev.back);
  W4.dismiss(); W4.n.day.n = 0; W4.n.lastWork = -1; const C = W4.arrive('walk', {}); assert.notEqual(C.id, 'tzidon2', 'only once');
  W4.dismiss();
  // the port: certain split
  W3.n.fund = 20; const s = W3.sign('c9', 'tzor', 'big'); W4.n.evI = SEA_EVENTS.findIndex((e) => e.id === 'namal'); W4.n.day.n = 0; W4.n.lastWork = -1;
  const P = W4.arrive('walk', { seaShip: s.sh.op }); assert.equal(P.id, 'namal');
  W4.answer(1); assert.equal(W3.n.ships.find((x) => x.op === s.sh.op).n, 6, '2 beams off the raft');
  const e0 = N150.store.free('erez'); W4.workEnd({ stars: 1 }); assert.equal(N150.store.free('erez'), e0 + 2, 'certain even with ★');
  // ashore: the porters bring it after 2 works if no raft lands
  W4.n.bets.push({ op: 'y', mat: 'erez', n: 1, at: W4.n.works + 1 }); W4.workEnd({ stars: 1 }); assert.equal(W4.n.ashore, 1);
  const e1 = N150.store.free('erez'); W4.workEnd({ stars: 2 }); W4.workEnd({ stars: 2 }); assert.equal(W4.n.ashore, 0); assert.equal(N150.store.free('erez'), e1 + 1);
});

test('round 2: the yard is usable for work even when the store is full; on its way is not', () => {
  const { W4, N150 } = setup(); W4.opening();
  const k = N150.store.free('sid'); const r0 = N150.store.reserve('eat', 'sid', k); assert.ok(r0.ok); N150.store.consume('eat', 'sid');
  W4.n.yard = { sid: 2 };
  const g = W4.gate({ k: 'malben', id: 'm1' }, 'h133'); assert.ok(g.ok, 'the yard covers the work'); assert.equal(W4.n.yard.sid, 0);
  W4.workEnd({ stars: 2 });
  W4.n.local.push({ op: 'w', id: 'sid', mat: 'sid', k: 3, price: 3, t: 0 });
  const x = W4.gate({ k: 'malben', id: 'm2' }, 'h133'); assert.equal(x.ok, false, 'on its way is not usable yet');
});
