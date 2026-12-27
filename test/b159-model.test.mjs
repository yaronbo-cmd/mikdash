// build 159 — Phase B wave 3 = rank 3 "ותיק" (src/game/h159/): the plan (rank 3, the new roles, cards, chambers, the caravan), and every
// new minigame's rules. Run: node --test test/b159-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH159, rankReady, seals3, DAWN, ROLES, R3, L3, CARDS, PLAN, newShift, freshH159 } from '../src/game/h159/plan159.js';
import { makeChavitin, CH } from '../src/game/h159/m-chavitin.js';
import { makeDam, DM } from '../src/game/h159/m-dam.js';
import { makeNituach, BOARDS, boardFor } from '../src/game/h159/m-nituach.js';
import { makeHaalaa, HA } from '../src/game/h159/m-haalaa.js';
import { makeNisuch } from '../src/game/h159/m-nisuch.js';
import { makeTodah, makeAsham, makeKinim, LK4 } from '../src/game/h159/m-cards3.js';
import { makeChotamot, makeMalbish, makeAvtinas, SEALS, CH as CT, GARB, needOf, SAM } from '../src/game/h159/m-lishkot3.js';
import { makeShayara, simulate, shortest } from '../src/game/h159/m-shayara.js';

const play = (P, stars = 3, out = {}) => { const m = P.next(); P.pick(m.id); return P.done({ stars, out: out[m.k] || {} }); };

test('plan: rank 2 → 3 needs 40 stars and three "חותמות ותיק" (3★ in three rank-2 stations); rank 3 opens the five, the roles, the first request', () => {
  const P = createH159(null); P.st.rank = 2; P.st.learned = 2; P.st.stars = 38;
  P.st.s3.payis = { 1: 1 }; P.st.s3.tapuach = { 1: 1 };
  assert.equal(seals3(P.st).length, 2); assert.ok(!rankReady(P.st));
  P.st.s3.barkai = { 2: 1 }; assert.ok(!rankReady(P.st), 'still short of stars');
  P.st.choice.role = 'molich'; P.begin(); while (!P.finished()) play(P);
  const sum = P.close();
  assert.ok(sum.rankUp); assert.equal(P.st.rank, 3); assert.equal(P.st.req, 'chotamot', 'the first request is the new chamber');
  P.st.choice.role = 'memune'; const s = P.begin();
  assert.deepEqual(s.seq.slice(0, -1), DAWN.slice(), 'the memune at rank 3 = the full dawn');
  assert.deepEqual(ROLES.makriv.seq3, ['dam', 'nituach', 'haalaa']); assert.deepEqual(ROLES.segan.seq3, ['chavitin', 'nisuch']);
});

test('plan: a role at rank 3 divides the shift (helper does the rest), the cards rotate through all six, a 158 save carries over', () => {
  const st = freshH159(); st.rank = 3; st.learned = 2;
  const s = newShift(st, 'segan');
  assert.deepEqual(s.seq.slice(0, -1), ['chavitin', 'nisuch']);
  assert.ok(s.helper.includes('dam') && s.helper.includes('siyur'));
  const seen = new Set(); for (let i = 0; i < 6; i++) { st.cards = i; seen.add(newShift(st, 'segan').card); } assert.deepEqual([...seen].sort(), CARDS.slice().sort());
  const P = createH159(null, { from158: { rank: 2, stars: 30, learned: 2, intro: 1, lv: { payis: 3 }, s3: { payis: { 2: 1 } } } });
  assert.equal(P.st.rank, 2); assert.equal(P.st.lv.payis, 3); assert.equal(P.st.stars, 30);
});

test('plan: chamber and caravan deliveries reach the next shift; the caravan road and the incense stock stay in the save', () => {
  const P = createH159(null); P.st.rank = 3; P.st.learned = 2;
  P.autoTo((m) => m.k === 'shayara' && m.lv === 1); P.done({ stars: 3, out: { q: 1, roads: ['1,1', '2,1'] } }); P.close();
  P.autoTo((m) => m.k === 'avtinas' && m.lv === 1); P.done({ stars: 3, out: { q: 1 } }); P.close();
  P.autoTo((m) => m.k === 'chotamot' && m.lv === 1); P.done({ stars: 3, out: { q: 1 } }); P.close();
  assert.deepEqual(P.st.roads, ['1,1', '2,1']); assert.equal(P.st.stock, 1);
  P.st.choice.role = 'makriv'; const s = P.begin();
  assert.equal(s.link.caravan, 1); assert.equal(s.link.etzim, 1, 'the caravan wood reaches station 7'); assert.equal(s.link.nesachim, 1);
  assert.ok(PLAN.some((m) => m.id === 'shayara3'));
});

test('chavitin: a perfect batch at every level; fast rolling cracks; level C splits 12 + 12', () => {
  for (const lv of [1, 2, 3]) {
    const D = makeChavitin({ lv, n: 1 });
    for (const ph of ['oil', 'water']) { D.pour(0.5); D.stirBy(1.1); assert.notEqual(D.phase, ph); }
    if (lv >= 2) { D.halve(0.5); D.comb(0.5); D.comb(0.5); assert.ok(D.dev <= 0.05); }
    while (D.phase === 'shape') D.rollRow(D.rowsDone.length, 0.5, 300);
    let g = 0; while (D.phase === 'fry' && g++ < 20000) { D.time(0.05); for (const c of D.cakes) if (!c.out && c.c >= 1.0) D.flip(c.i); }
    if (lv === 3) { for (let i = 0; i < 12; i++) { D.halfTo('boker'); D.halfTo('erev'); } }
    assert.ok(D.done, 'lv ' + lv); assert.equal(D.pts, D.max, 'perfect lv ' + lv);
  }
  const C = makeChavitin({ lv: 1 }); C.pour(0.5); C.stirBy(1.1); C.pour(0.5); C.stirBy(1.1); C.rollRow(0, 0.3, CH.FAST + 100); assert.ok(C.cracked[0]);
});

test('dam: the line wakes before it is crossed; level B pasul returns to the zerika with a full mizrak (+10, no gift lost)', () => {
  const D = makeDam({ lv: 2, n: 0 });
  D.foldLeg(0, true); D.foldLeg(1, true); D.time(2.1); assert.equal(D.phase, 'kabbala');
  let g = 0; while (D.phase === 'kabbala' && g++ < 5000) { D.moveCup(D.streamX); D.time(0.05); }
  while (D.phase === 'holacha') { D.walk(true); D.time(0.3); D.level(D.tilt * 2, 0.3); }
  assert.equal(D.phase, 'zerika');
  assert.equal(D.strokeAt(-0.4, DM.WAKE + 0.01), 'ok'); assert.ok(D.woke);
  assert.equal(D.strokeAt(0.4, DM.LINE + 0.1), 'pasul'); assert.equal(D.phase, 'pasul');
  D.fill = 0.3; D.again(); assert.equal(D.phase, 'zerika'); assert.equal(D.fill, 1); assert.equal(D.gi, 0);
  D.strokeAt(-0.5, 0.4); D.strokeAt(0.5, 0.4); D.strokeEnd(); assert.equal(D.gi, 1, 'the retry gift counts as given');
  D.strokeAt(-0.5, 0.4); D.strokeAt(0.5, 0.4); D.strokeEnd(); assert.equal(D.phase, 'rest');
  for (let i = 0; i < 60 && !D.done; i++) D.pour(0.5, 0.1); assert.ok(D.done); assert.ok(D.result().stars < 3, 'a pasul is real: no 3★');
});

test('nituach: every board is solvable and starts unsolved; cuts in order; three washes clear the bowls', () => {
  for (const lv of [1, 2, 3]) for (let n = 0; n < 2; n++) {
    const D = makeNituach({ lv, n });
    assert.ok(!D.solved(), `board ${lv}/${n} starts scrambled`);
    for (let j = 0; j < D.nCuts; j++) assert.equal(D.cut(j, false), 'clean');
    for (const row of D.board.cells) for (const c of row) { let k = 0; while (c.r !== c.good && k++ < 4) D.turn(c.x, c.y); }
    assert.ok(D.solved(), `board ${lv}/${n} solves`);
    D.run(); D.run(); D.run(); assert.ok(D.done); assert.equal(D.pts, D.max);
  }
  const E = makeNituach({ lv: 1 }); assert.equal(E.cut(1, false), 'no', 'out of order');
});

test('haalaa: a choked spot scores 10 and smokes; level C forbids a spot twice; eight without smoke = the feat', () => {
  const D = makeHaalaa({ lv: 3, n: 0 });
  while (!D.done) { let best = -1, bh = -1; for (let i = 0; i < HA.SPOTS; i++) if (D.canUse(i) && D.heat[i] > bh) { bh = D.heat[i]; best = i; } D.lay(best); }
  assert.equal(D.laid.length, 8); assert.equal(new Set(D.used).size, 8);
  const C = makeHaalaa({ lv: 3, n: 0 }); C.lay(0); assert.equal(C.lay(0), null, 'no spot twice at C');
  const W = makeHaalaa({ lv: 2, n: 0 }); const weak = W.heat.indexOf(Math.min(...W.heat)); assert.equal(W.feel(weak, { w: 0.8 }), 'choke');
});

test('nisuch: the sudar only after the bow; a sign on a breath is no penalty (that perek 20); three in a row = fever', () => {
  const D = makeNisuch({ lv: 2, n: 0 });
  D.tilt(1, 2.1); D.stopPour(); D.showDone();
  for (const s of D.seq()) { if (s === 'N') { assert.equal(D.sign('N'), 'early'); D.time(0.7); for (const q of D.seq().slice(0, -1)) D.sign(q); D.time(0.7); } D.sign(s); }
  assert.equal(D.phase, 'song');
  const run = (signOnBreath) => { let g = 0; while (D.state !== 'rest' && g++ < 400) { if (D.state === 'breath' && signOnBreath) { assert.equal(D.sign('T'), 'nod'); signOnBreath = false; } D.time(0.1); } return D.sign('T'); };
  run(true); assert.equal(D.events.filter((e) => e.k === 'score').pop().n, 20);
  run(false); run(false);
  assert.ok(D.done);
  const F = makeNisuch({ lv: 3, n: 1 }); F.tilt(1, 2.1); F.stopPour(); F.showDone(); for (const s of F.seq()) { if (s === 'N') F.time(0.7); F.sign(s); }
  for (let p = 0; p < 4; p++) { let g = 0; while (F.state !== 'rest' && g++ < 400) F.time(0.1); F.sign('T'); }
  assert.ok(F.fever); assert.equal(F.pts, F.max);
});

test('cards: todah four trays of ten + the gap at C + the right time strip; asham two separate proofs; kinim low/high corners', () => {
  const T = makeTodah({ lv: 3, n: 1 });
  assert.ok(T.missing);
  assert.equal(T.toTray(T.clusters.find((q) => q.kind !== 'chala').id, 'chala'), 'wrong');
  for (const q of [...T.clusters]) T.toTray(q.id, q.kind);
  assert.equal(T.trays[T.missing], 9); T.giveBack(); for (const k of LK4) T.lift(k); T.wave();
  assert.equal(T.giveStrip('shelamim'), 'wrong'); T.giveStrip('todah'); assert.ok(T.done);
  for (let n = 0; n < 4; n++) {
    const A = makeAsham({ lv: 3, n });
    const age = A.okAge(), val = A.okValue(); assert.ok(!(age && val), 'level C: one proof fails');
    A.sayAge(age ? 'ayil' : 'keves'); A.sayValue(A.okValue() ? 'shaveh' : 'lo');
    assert.equal(A.toPlace('south'), 'stop'); A.toPlace('north');
    assert.equal(A.gift('ne', 1.2), 'wrong'); A.gift('ne', 0.4); A.gift('sw', 0.4); A.meatTo('kohanim'); assert.ok(A.done);
  }
  const K = makeKinim({ lv: 1 }); const ch = K.birds.find((b) => b.named === 'chatat');
  assert.equal(K.setRole(ch.id, 'olah'), 'wrong'); K.setRole(ch.id, 'chatat'); K.melikaDone();
  assert.equal(K.blood(ch.id, 'sw', 1.5, 'haza'), 'wrong', 'chatat is LOW');
  K.blood(ch.id, 'sw', 0.4, 'haza'); K.blood(ch.id, 'sw', 0.4, 'mitzui');
  const ol = K.birds.find((b) => b.role === 'olah'); assert.equal(K.blood(ol.id, 'se', 0.4, 'mitzui'), 'wrong', 'olah is HIGH'); K.blood(ol.id, 'se', 1.5, 'mitzui');
  K.send(ch.id, 'kohen'); K.send(ol.id, 'altar'); assert.ok(K.done);
});

test('chotamot: the measures by Rambam (bull 3/6/6, ram 2/4/4, sheep 1/3/3), "חוטא" = three sheep portions only at C; the evening table', () => {
  assert.deepEqual([SEALS.egel.solet, SEALS.egel.shemen, SEALS.egel.yayin], [3, 6, 6]);
  assert.deepEqual([SEALS.zachar.solet, SEALS.zachar.shemen], [2, 4]); assert.deepEqual([SEALS.gdi.solet, SEALS.gdi.yayin], [1, 3]);
  for (const lv of [1, 2]) assert.ok(!makeChotamot({ lv }).seals.includes('chote'));
  const D = makeChotamot({ lv: 3, n: 1 }); assert.equal(D.portions.length, 5);
  while (D.phase === 'pour') for (const v of CT.VESSELS) { const t = D.target(v); while (D.portion() && D.portion().fill[v] < t - 0.03) D.pour(v, 0.4, 1 / 60); D.stop(v); }
  const T = D.table(); assert.equal(T.coins.length, T.seals.length - 1, 'a short day');
  for (const s of T.seals) { const c = T.coins.find((q) => q.seal === s.seal && !Object.values(D.links).includes(q.id)); if (c) D.link(s.id, c.id); }
  assert.equal(D.settle('hekdesh'), 'wrong'); D.settle('yochanan'); assert.ok(D.done);
});

test('malbish: order and size; avtinas: the right move per material grinds, the call answered = a double pound', () => {
  const M = makeMalbish({ lv: 2, n: 1 }); const k = M.cur();
  assert.equal(M.dress('ketonet', needOf(k, 'ketonet')), 'order');
  assert.equal(M.dress('michnasayim', (needOf(k, 'michnasayim') + 1) % 3) === 'ok', false);
  while (M.phase === 'dress') { const c = M.cur(); const it = GARB[c.on.length]; M.dress(it, needOf(c, it)); }
  assert.equal(M.worn(0, 'bin'), 'wrong'); M.worn(0, 'wicks'); M.worn(1, 'wicks'); assert.ok(M.done);
  const A = makeAvtinas({ lv: 2, n: 0 }); let f = 0, echo = false;
  while (!A.done) { A.tick(1 / 30); f++; if (A.calls && !A.answered && !echo) { A.stroke('pound'); echo = true; } if (f % 6 === 0) A.stroke(SAM[A.top()].move); }
  assert.equal(A.pts, A.max); assert.ok(A.echoes >= 1);
});

test('shayara: without a wait the caravans meet in the narrow pass; a wait sign on the plaza solves it; the roads stay', () => {
  for (const lv of [1, 2, 3]) {
    const S = makeShayara({ lv, n: 0 }), map = S.map;
    const bfs = (a, b) => { const k = (c) => c + ''; const prev = new Map([[k(a), null]]), q = [a]; while (q.length) { const c = q.shift(); if (k(c) === k(b)) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + dx, c[1] + dy]; if (!S.free(n) || prev.has(k(n))) continue; prev.set(k(n), c); q.push(n); } } const p = []; let c = b; while (c) { p.unshift(c); c = prev.get(k(c)); } return p; };
    const sp = Object.fromEntries(map.villages.map((v) => [v.id, bfs(v.at, map.gate)]));
    assert.ok(!simulate(map, sp, new Set()).ok, 'lv ' + lv + ': no wait = stuck');
    for (const v of map.villages) assert.ok(shortest(map, v.at) < Infinity);
  }
  const S = makeShayara({ lv: 1, n: 0 }), map = S.map, pz = map.plaza[0];
  const path = (from, via) => { const out = [from]; let c = from.slice(); const step = (t) => { while (c[0] !== t[0] || c[1] !== t[1]) { if (c[0] !== t[0]) c = [c[0] + Math.sign(t[0] - c[0]), c[1]]; else c = [c[0], c[1] + Math.sign(t[1] - c[1])]; out.push(c); } }; for (const t of via) step(t); return out; };
  const [a, b] = map.villages;
  for (const c of path(a.at, [pz, [6, 3], [7, 3], map.gate]).slice(1)) S.draw(a.id, c);
  for (const c of path(b.at, [[b.at[0], 3], map.gate]).slice(1)) S.draw(b.id, c);
  assert.equal(S.go(), 'stuck'); assert.equal(S.phase, 'plan');
  S.wait(a.id, pz); assert.equal(S.go(), 'done'); assert.ok(S.result().out.roads.length > 10);
});
