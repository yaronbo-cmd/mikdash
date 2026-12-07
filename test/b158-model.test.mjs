// build 158 — Phase B wave 2 = rank 2 (src/game/h158/): the plan (ranks, roles, cards, chambers), and every new minigame's rules.
// Run: node --test test/b158-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH158, rankReady, DAWN, ROLES, PLAN, cardOf } from '../src/game/h158/plan158.js';
import { makePayis, circleFor, landOn } from '../src/game/h158/m-payis.js';
import { makeTapuach, remainsFor, packable, packPlan, TAP } from '../src/game/h158/m-tapuach.js';
import { makeMaaracha2, heapFor, isGood } from '../src/game/h158/m-maaracha2.js';
import { makeBarkai, BK } from '../src/game/h158/m-barkai.js';
import { makeEvarim, PLACES, LOADS } from '../src/game/h158/m-evarim.js';
import { makeShelamim, PARTS2 } from '../src/game/h158/m-shelamim.js';
import { makeMincha, MINCHOT, MN } from '../src/game/h158/m-mincha.js';
import { makeEtzim, makeTlaim, makeKelim } from '../src/game/h158/m-lishkot.js';
import { pileFor } from '../src/game/h157/m-maaracha.js';

const play = (P, out = {}, stars = 3) => { const m = P.next(); P.pick(m.id); return P.done({ stars, out: out[m.k] || {} }); };

test('plan: rank 1 = wave 1; rank-up after 15 stars and 3★ in 3 stations; rank 2 opens the full dawn and the roles', () => {
  const P = createH158(null);
  let s = P.begin(); assert.deepEqual(s.seq, ['siyur', 'kiyor', 'olah']);
  while (!P.finished()) play(P);
  P.close(); s = P.begin(); assert.deepEqual(s.seq, ['deshen', 'maaracha', 'olah']);
  while (!P.finished()) play(P, {}, 2);
  let sum = P.close(); assert.ok(sum.opened.includes('roles')); assert.equal(P.st.rank, 1, 'not yet: 3★ in only 2 stations');
  assert.ok(!rankReady(P.st));
  P.st.choice.role = 'memune';
  s = P.begin(); while (!P.finished()) play(P);
  sum = P.close();
  assert.ok(P.st.stars >= 15);
  assert.equal(P.st.rank, 2, 'rank 2'); assert.ok(sum.rankUp);
  assert.equal(P.st.req, 'etzim', 'the first chamber request');
  P.st.choice.role = 'memune';
  s = P.begin();
  assert.deepEqual(s.seq.slice(0, -1), DAWN.slice(), 'the full dawn order 1,2,4,5,6,7,8,9,15');
  assert.ok(['olah', 'shelamim', 'mincha'].includes(s.card));
  assert.deepEqual(ROLES.molich.seq2, ['payis', 'evarim']);
});

test('plan: roles at rank 2, helper does the rest in the dawn order, cards in turn, chamber delivery into the next shift', () => {
  const P = createH158(null); P.st.rank = 2; P.st.learned = 2;
  const s = P.begin('torem');
  assert.deepEqual(s.seq.slice(0, -1), ['deshen', 'tapuach', 'maaracha', 'maaracha2']);
  assert.deepEqual(P.helperBefore('deshen'), ['siyur', 'payis', 'kiyor']);
  const c0 = cardOf(P.st);
  while (!P.finished()) play(P);
  P.close();
  assert.notEqual(cardOf(P.st), c0, 'the next card is the next family');
  assert.equal(P.st.req, 'etzim');
  const l = P.begin('lishka:etzim'); assert.deepEqual(l.seq, ['etzim']);
  play(P, { etzim: { q: 1 } }); P.close();
  assert.equal(P.st.req, null); assert.ok(P.st.deliv.etzim);
  const s2 = P.begin('molich');
  assert.equal(s2.link.etzim, 1, 'good wood reaches the next shift');
  assert.deepEqual(P.st.deliv, {}, 'a delivery goes into one shift');
  const sh = P.begin('molich', 'short');
  assert.equal(sh, s2, 'a shift not finished goes on');
  assert.ok(PLAN.find((m) => m.id === 'payis3'));
});

test('plan: a wave-1 save carries over', () => {
  const P = createH158(null, { from157: { lv: { siyur: 2 }, s3: { siyur: { 1: 1 } }, learned: 2, intro: 1, best: { siyur1: 3 } } });
  assert.equal(P.st.lv.siyur, 2); assert.equal(P.st.learned, 2); assert.equal(P.st.stars, 3);
});

test('payis: every finger counts; predict first; two lots, the circle closes; double', () => {
  const ring = [{ f: 1 }, { f: 2 }, { f: 1 }, { f: 2 }];
  assert.equal(landOn(ring, 0, 1), 0); assert.equal(landOn(ring, 0, 3), 1); assert.equal(landOn(ring, 0, 6), 3); assert.equal(landOn(ring, 0, 7), 0);
  const M = makePayis({ lv: 2, n: 1 });
  assert.equal(M.lots, 2);
  assert.equal(M.slide(M.ring.length), M.lap()); assert.ok(M.events.some((e) => e.k === 'lap'));
  const N0 = M.ring.length;
  assert.equal(M.predict(M.target()), 'right'); M.counted_();
  assert.equal(M.ring.length, N0 - 1, 'the chosen one stepped out');
  assert.ok(M.events.some((e) => e.k === 'closed'));
  M.predict(M.target()); M.counted_();
  assert.ok(M.done); assert.equal(M.result().stars, 3); assert.ok(M.result().perfect);
  const C = circleFor(3, 0); assert.equal(C.ring.length, 24); assert.ok(C.K.every((k) => k >= 90 && k <= 210));
  const W = makePayis({ lv: 1, n: 0 }); W.predict((W.target() + 1) % W.ring.length); assert.equal(W.pts, 10);
});

test('payis level C: skip whole laps', () => {
  const M = makePayis({ lv: 3, n: 2 });
  assert.equal(M.skip(), null, 'only after a lap was seen');
  M.slide(M.ring.length); assert.equal(M.skip(), 1);
});

test('tapuach: every set of remains packs exactly; the cone can be built by waves without spilling', () => {
  for (const lv of [1, 2, 3]) for (const n of [0, 1]) { const R = remainsFor(lv, n); assert.ok(packable(R.SW, R.SH, R.list), `lv ${lv} n ${n}`); }
  for (const lv of [1, 2, 3]) {
    const M = makeTapuach({ lv, n: 0 }); const G = M.G, c = (G - 1) / 2;
    // pack by search
    const R = remainsFor(lv, 0);
    packPlan(R.SW, R.SH, R.list).forEach((p, i) => { for (let r = 0; r < p.r; r++) M.turn(i); assert.equal(M.put(i, p.ax, p.ay) !== 'bounce', true); });
    assert.equal(M.phase, 'cone'); assert.equal(M.pts, 40);
    // a simple player: waves toward the centre, outer rings first
    for (let it = 0; it < 200 && !M.done; it++) {
      for (let d = Math.floor(c); d >= 1 && !M.done; d--) {
        const k = d === 1 || lv === 3 ? 0.3 : 0.8;
        M.swipe(Array.from({ length: G }, (_, y) => [c - d, y]), 1, 0, k); M.swipe(Array.from({ length: G }, (_, y) => [c + d, y]), -1, 0, k);
        M.swipe(Array.from({ length: G }, (_, x) => [x, c - d]), 0, 1, k); M.swipe(Array.from({ length: G }, (_, x) => [x, c + d]), 0, -1, k);
      }
    }
    assert.ok(M.done, `cone built at level ${lv} (centre ${M.centre().toFixed(2)}, share ${M.coneShare().toFixed(2)})`);
    assert.ok(M.centre() >= TAP.TARGET[lv]);
  }
});

test('maaracha2: only beautiful fig; the se\'ah fills exactly to the line; the flame leaps by the right lean', () => {
  const M = makeMaaracha2({ lv: 2, n: 0 });
  const bad = M.heap.find((q) => !isGood(q)); assert.equal(M.lay(bad.id, 0), 'pasul');
  const good = M.heap.filter((q) => isGood(q) && !q.used);
  // find an exact subset to 5
  const pick = []; const go = (i, s) => { if (s === 5) return true; if (i >= good.length || s > 5) return false; pick.push(good[i]); if (go(i + 1, s + good[i].thick)) return true; pick.pop(); return go(i + 1, s); };
  assert.ok(go(0, 0));
  pick.forEach((q, j) => M.lay(q.id, [0, 2, 4, 1, 3][j]));
  assert.equal(M.fill(), 5); assert.equal(M.phase, 'two');
  M.two(); M.two(); assert.equal(M.phase, 'light');
  for (let g = 0; g < 20 && !M.done; g++) { const w = M.gapWay(M.at); M.lean(-w || 0.9, 0.1); M.lean(w ? w * 0.9 : 0, 1); }
  assert.ok(M.done); assert.ok(M.wrong >= 1, 'a wrong lean was counted'); assert.ok(M.events.some((e) => e.k === 'wait'));
  for (const lv of [1, 2, 3]) for (const n of [0, 1, 2]) {
    const g = heapFor(lv, n).filter(isGood), T = { 1: 3, 2: 5, 3: 8 }[lv];
    const can = (i, s) => s === T || (i < g.length && s < T && (can(i + 1, s + g[i].thick) || can(i + 1, s)));
    assert.ok(can(0, 0), `exact se'ah possible lv ${lv} n ${n}`);
  }
});

test('barkai: the light waits for the looker; the moon is an early call; the lamb, the cup, the blasts', () => {
  const M = makeBarkai({ lv: 2, n: 0 });
  M.view(180); M.tick(1); assert.equal(M.call(), 'early', 'the moon');
  M.view(BK.HEBRON, 2);
  for (let i = 0; i < 80; i++) M.tick(0.1);
  assert.equal(M.call(), 'barkai'); assert.equal(M.pts, 30);
  const whole = M.lambs.findIndex((q) => !q.mum), sick = M.lambs.findIndex((q) => q.mum);
  assert.equal(M.lens(sick, M.lambs[sick].mum, 0).mum, M.lambs[sick].mum);
  assert.equal(M.pick(sick), 'stop'); assert.equal(M.pick(whole), 'ok');
  M.cup(true); for (let i = 0; i < 40 && M.phase === 'cup'; i++) M.tick(0.1);
  assert.equal(M.phase, 'blast');
  assert.equal(M.blast(), 'wait');
  for (let i = 0; i < 200 && !M.done; i++) { M.tick(0.05); if (M.sign) M.blast(); }
  assert.ok(M.done);
  const C = makeBarkai({ lv: 3, n: 0 }); C.view(BK.HEBRON, 2); for (let i = 0; i < 60; i++) C.tick(0.1);
  let got = null; for (let i = 0; i < 200 && !got; i++) { C.tick(0.05); if (!C.hidden()) got = C.call(); }
  assert.equal(got, 'barkai', 'a cloud gap comes');
  const D = makeBarkai({ lv: 1, n: 0, checked: true }); assert.equal(D.lambs.filter((q) => q.pre).length, 1);
});

test('evarim: pace by weight, active recovery, the place, the even salt; level C salts the kevesh first', () => {
  const M = makeEvarim({ lv: 2, n: 0 });
  assert.equal(M.list.length, 3);
  for (let li = 0; li < 3; li++) {
    const L = LOADS[M.loadK()];
    while (M.phase === 'walk') { M.time(L.beat); if (M.wobble) M.hold(Math.sign(M.cog) * 2, 1); M.hold(Math.sign(M.cog) * Math.min(1, Math.abs(M.cog)), 0.3); M.step(); }
    assert.equal(M.phase, 'place');
    M.place(PLACES[M.loadK()]);
    for (let i = 0; i < 6; i++) M.shake(i, 1);
    M.saltDone();
  }
  assert.ok(M.done); assert.ok(M.result().stars >= 2);
  const S = makeEvarim({ lv: 1, n: 0 }); S.time(0.1); S.step(); S.time(0.01); assert.equal(S.step(), 'slide', 'too fast on a heavy load');
  const C = makeEvarim({ lv: 3, n: 0 }); assert.equal(C.phase, 'kevesh'); for (let i = 0; i < 8; i++) C.saltKevesh(i, 1); assert.equal(C.phase, 'walk');
});

test('shelamim: the sentence decides; the court is planned; the bowls; the waving', () => {
  const M = makeShelamim({ lv: 2, n: 0 });
  M.verdict('tamim');
  assert.equal(M.phase, 'semicha'); M.thumb('L', true, 10); M.thumb('R', true, 10); M.step(1);
  assert.equal(M.phase, 'place'); assert.equal(M.owner().kind, 'olah');
  assert.equal(M.lead(-18, 22), 'stop', 'an olah in the south');
  assert.equal(M.lead(-44, -36), 'next');
  assert.equal(M.owner().kind, 'shelamim');
  assert.equal(M.lead(-54, 30), 'ok');
  M.bloodDone(); assert.equal(M.phase, 'sort');
  for (const p of M.parts) M.sort(p.id, p.to);
  assert.equal(M.phase, 'wave');
  for (const d of ['fwd', 'back', 'up', 'down']) M.waveMove(d);
  M.burn(true); assert.ok(M.done);
  const F = makeShelamim({ lv: 3, n: 1 }); F.verdict('tamim'); F.thumb('L', true, 1); F.thumb('R', true, 1); F.step(1);
  assert.equal(F.owner().kind, 'shelamim'); assert.equal(F.lead(-44, -36), 'stop', 'the north is busy on the festival');
  assert.ok(PARTS2.some((p) => p.id === 'alya'));
});

test('mincha: the vessel names it; the kometz by depth with a consistent calibration; the wipe levels the excess', () => {
  const M = makeMincha({ lv: 2, n: 0 });
  assert.equal(M.which('solet'), 'stop'); assert.equal(M.which(M.kind), 'ok');
  M.pour('levona', 'mid'); M.pour('oil'); M.pour('levona', 'side'); assert.equal(M.phase, 'kemitza');
  const dyFull = MN.MID * MINCHOT[M.kind].depth * 2;
  M.dig(dyFull * 1.4); assert.equal(M.release(), 'more'); assert.equal(M.wipe(), 'ok');
  for (let i = 0; i < 5; i++) M.gather();
  M.burn(true); M.rest(true); assert.ok(M.done);
  const A = makeMincha({ lv: 2, n: 0 }), B = makeMincha({ lv: 2, n: 5 });
  assert.equal(A.kind, B.kind); assert.equal(A.depthOf(100), B.depthOf(100), 'same vessel, same depth');
  const S = makeMincha({ lv: 1, n: 1 }); assert.equal(S.phase, 'oil');
});

test('chambers: wood rows, the lambs, the vessels', () => {
  const E = makeEtzim({ lv: 1, n: 0 });
  const bykind = {};
  for (const q of E.logs) { if (q.worm || !['teena', 'egoz', 'shemen'].includes(q.w)) { E.toSide(q.id); continue; } const r = { teena: 0, egoz: 1, shemen: 2 }[q.w]; if (E.rows[r].length < 3) E.toRow(q.id, r); else E.toSide(q.id); bykind[q.w] = 1; }
  assert.ok(E.done); assert.ok(E.gold.length >= 2);
  const T = makeTlaim({ lv: 2, n: 1 });
  for (const q of T.flock) T.mark(q.i, q.mum ? 'mum' : 'tamim');
  assert.ok(T.done); assert.equal(T.result().stars, 3);
  const K = makeKelim({ lv: 1, n: 0 });
  K.list.forEach((q, i) => K.place(q.id, (i % 2 ? 'b' : 'f') + Math.floor(i / 2)));
  assert.equal(K.phase, 'fetch');
  for (let a = 0; a < 3; a++) {
    const want = K.asks[K.ai]; const q = K.list.find((x) => x.v === want && !x.taken && x.slot && !K.blocked(x.slot)) || K.list.find((x) => x.v === want && !x.taken);
    if (K.blocked(q.slot)) { const fr = 'f' + q.slot.slice(1); const free = Object.keys({ ...Object.fromEntries(Array.from({ length: K.cols }, (_, c) => ['f' + c, 1])) }).find((s) => K.free(s)); K.place(K.slots[fr], free); }
    K.take(q.slot);
  }
  assert.ok(K.done);
  // the wood's delivery reaches station 7: no olive or vine in its heap
  assert.ok(pileFor(2, 0, { good: 1 }).every((q) => ['teena', 'egoz', 'shemen'].includes(q.w)));
});
