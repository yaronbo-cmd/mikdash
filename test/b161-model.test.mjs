// build 161 — Phase B wave 5 = rank 5 "מצטיין המשמרת", the peak (src/game/h161/): the plan (rank 5, the new roles, the links 17→19→20,
// 12→24, the Gazit's winners), and every new minigame's rules: careful play reaches the full score, careless play loses points.
// Run: node --test test/b161-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH161, rankReady, seals5, DAWN, ROLES, R5, CARDS, newShift, freshH161 } from '../src/game/h161/plan161.js';
import { makeGazit, fits } from '../src/game/h161/m-gazit.js';
import { makeTzvira, makeHaktara, KT } from '../src/game/h161/m-ketoret.js';
import { makeBirkat } from '../src/game/h161/m-birkat.js';
import { makeMenorah } from '../src/game/h161/m-menorah.js';
import { makeNazir, makeMetzora, makeBechor, makeTzeruf } from '../src/game/h161/m-cards5.js';
import { makeParochet, makeKaroz, makeDrachim, makeTzon } from '../src/game/h161/m-lishkot5.js';

const play = (P, stars = 3, out = {}) => { const m = P.next(); P.pick(m.id); return P.done({ stars, out: out[m.k] || {} }); };

test('plan: rank 4 → 5 needs 140 stars and three "חותמות מצטיין"; the next shift opens with the ketoret; the order is Rambam 6:4–5', () => {
  const P = createH161(null); P.st.rank = 4; P.st.learned = 2; P.st.stars = 138;
  P.st.s3.shaar = { 1: 1 }; P.st.s3.zahav = { 1: 1 };
  assert.equal(seals5(P.st).length, 2); assert.ok(!rankReady(P.st));
  P.st.s3.nerot = { 2: 1 };
  P.st.choice.role = 'madshen'; P.begin(); while (!P.finished()) play(P);
  const sum = P.close();
  assert.ok(sum.rankUp); assert.equal(P.st.rank, 5); assert.equal(P.st.req, 'parochet'); assert.equal(P.st.peak, 1);
  const s = P.begin(); assert.equal(s.role, 'ketoret', 'the first shift after the rite = his first ketoret');
  assert.deepEqual(s.seq.slice(0, -1), ['gazit', 'tzvira', 'haktara', 'birkat']);
  const i = (k) => DAWN.indexOf(k);
  assert.ok(i('evarim') < i('gazit') && i('gazit') < i('machta') && i('machta') < i('tzvira') && i('tzvira') < i('haktara') && i('haktara') < i('magrefa') && i('magrefa') < i('haalaa') && i('haalaa') < i('birkat') && i('birkat') < i('nisuch') && i('nisuch') < i('menorah'));
});

test('plan: the links — 17 → 19 (the pan\'s quality), 19 → 20 (the bed), 12 → 24 (the lamps), 16\'s winner never new again', () => {
  const P = createH161(null); P.st.rank = 5; P.st.learned = 2; P.st.choice.role = 'memune'; P.begin();
  while (P.nowK() !== 'machta') play(P, 3, { nerot: { lamps: [1, 0, 1, 1, 1, 1, 1] }, gazit: { winner: 'פנחס' } });
  play(P, 1);
  assert.ok(Math.abs(P.feed().q - (0.6 + 0.4 / 3)) < 1e-9);
  play(P, 3, { tzvira: { bed: { dev: 0.1, line: [1, 1, 0.3, 1, 1, 1] } } });
  assert.deepEqual(P.feed().bed.line, [1, 1, 0.3, 1, 1, 1]);
  assert.deepEqual(P.feed().morning, [1, 0, 1, 1, 1, 1, 1]);
  assert.ok(P.st.zachu.includes('פנחס'));
  const G = makeGazit({ lv: 2, n: 3, zachu: ['פנחס'] }); assert.ok(!G.P.filter((p) => p.newOne).some((p) => p.name === 'פנחס'));
  assert.deepEqual(ROLES.ketoret.seq5, ['gazit', 'tzvira', 'haktara', 'birkat']); assert.ok(ROLES.madshen.seq5.includes('menorah'));
  const st = freshH161(); st.rank = 5; st.learned = 2; const e = newShift(st, 'erev');
  assert.deepEqual(e.seq.slice(0, -1), ['dam', 'haalaa', 'nisuch', 'menorah']); assert.ok(!e.helper.includes('deshen'), 'the afternoon: no deshen');
  const seen = new Set(); for (let k = 0; k < 12; k++) { st.cards = k; seen.add(newShift(st, 'ketoret').card); } assert.deepEqual([...seen].sort(), CARDS.slice().sort());
  const Q = createH161(null, { from160: { rank: 4, stars: 90, learned: 2, intro: 1, lv: { nerot: 3 }, lamps: [1, 1, 1, 1, 1, 1, 1] } });
  assert.equal(Q.st.rank, 4); assert.equal(Q.st.lv.nerot, 3); assert.equal(Q.st.lamps.length, 7);
});

const gazitPerfect = (D) => { D.skipRead(); while (D.phase === 'filter') { const q = D.clue(); const p = D.left().find((x) => fits(q, x)); D.touch(p.i); } D.lot(D.lotTarget()); D.fourthLot(D.fourthTarget()); };
test('16 הגזית: every level has one solution of 2–3 new ones; careful = 120; a wrong touch is only counted', () => {
  for (const lv of [1, 2, 3]) for (let n = 0; n < 6; n++) {
    const D = makeGazit({ lv, n, today: ['deshen', 'zahav'] }); gazitPerfect(D);
    assert.equal(D.pts, 120, `lv ${lv} n ${n}`); assert.equal(D.P.filter((p) => !p.out).length, lv === 1 ? 2 : 3);
    assert.ok(D.P.filter((p) => !p.out).every((p) => p.newOne));
  }
  const D = makeGazit({ lv: 3, n: 1 }); D.skipRead(); const q = D.clue(); const wrong = D.left().find((x) => !fits(q, x)); assert.equal(D.touch(wrong.i), 'stay');
  assert.equal(new Set(makeGazit({ lv: 3, n: 2 }).P.map((p) => p.name)).size, 24, 'no two share a name');
});

function tzviraEven(D) {
  D.pourAt(2, 2); for (let j = 0; j < D.lumps.length; j++) while (D.lumps[j].hp > 0) D.tapLump(j);
  const N = KT.N;
  for (let r = 0; r < 40; r++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (x < N - 1) { D.rake(x, y, 1, 0); D.rake(x + 1, y, -1, 0); } if (y < N - 1) { D.rake(x, y, 0, 1); D.rake(x, y + 1, 0, -1); } }
}
test('19 צבירת הגחלים: an even bed = full; a heap left high = less; C the hot ones to the middle band', () => {
  for (const lv of [1, 2]) { const D = makeTzvira({ lv, n: 1 }); tzviraEven(D); D.bow(); assert.equal(D.pts, D.max, `lv ${lv}`); }
  const B = makeTzvira({ lv: 2, n: 1 }); B.pourAt(0, 0); B.bow(); assert.ok(B.pts < B.max);
  const C = makeTzvira({ lv: 3, n: 2 }); tzviraEven(C); for (const i of C.band()) C.heat[i] = 1; C.bow(); assert.equal(C.pts, C.max);
  const C2 = makeTzvira({ lv: 3, n: 2 }); tzviraEven(C2); for (const i of C2.band()) C2.heat[i] = 0.35; C2.bow(); assert.ok(C2.pts < C2.max);
  const Z = makeTzvira({ lv: 2, n: 0 }); Z.pourAt(0, 0); assert.equal(Z.rake(0, 0, -1, 0), 'edge'); assert.equal(Z.zer, 1);
});

test('20 הקטורת: wait for "הקטר", start far, a steady stream = one straight column (full); early or jumpy = less', () => {
  const go = (D, steady) => { if (D.phase === 'spoon') for (let i = 0; i < 200 && D.phase === 'spoon'; i++) D.spoon(0.6, 0.2, 0.05); D.withdrawn(); D.haktar(); let p = 1, k = 0; while (!D.done && k++ < 2000) { D.setPos(p); D.pour(steady ? 0.5 : (k % 2 ? 0.95 : 0.15), 0.05); p = Math.max(0, p - 0.008); } };
  for (const lv of [1, 2, 3]) { const D = makeHaktara({ lv, bed: { dev: 0.1, line: [1, 1, 1, 1, 1, 1] } }); go(D, true); assert.equal(D.pts, D.max, `lv ${lv}`); assert.ok(D.column); }
  const J = makeHaktara({ lv: 2 }); go(J, false); assert.ok(J.pts < J.max && !J.column);
  const E = makeHaktara({ lv: 1 }); E.withdrawn(); E.pour(1, 0.05); E.haktar(); assert.equal(E.early, 1);
  const H = makeHaktara({ lv: 2 }); for (let i = 0; i < 200 && H.phase === 'spoon'; i++) H.spoon(0.6, 0.9, 0.05); assert.ok(H.spilt > 0.12);
  const C = makeHaktara({ lv: 3, bed: { dev: 0.1, line: [0.3, 0.3, 0.3, 0.3, 1, 1] } }); go(C, true); assert.ok(C.pts < C.max, 'C: smoke does not rise from a cold bed');
});

test('21 ברכת כהנים: each vessel to its own hand; B one hidden, C two; the blessing is held, not scored', () => {
  for (const lv of [1, 2, 3]) {
    const D = makeBirkat({ lv, n: 2 });
    for (const v of D.vs) D.give(v, D.owner[v]);
    for (const h of D.hide) D.step(h.who);
    assert.equal(D.phase, 'bless'); D.hold(true, 1); D.hold(true, 2.1); assert.ok(D.done); assert.equal(D.pts, D.max, `lv ${lv}`);
  }
  const W = makeBirkat({ lv: 3, n: 0 }); assert.equal(W.hide.length, 2); assert.equal(W.give('tani', (W.owner.tani + 1) % 5), 'wrong');
});

test('24 המנורה: a careful hand lights all (full); a hasty one puts it out; C the fire from the outer altar', () => {
  const careful = (D) => { let k = 0; while (!D.done && k++ < 20000) { if (!D.burning) D.relight(); const w = D.wind(); D.step(0.05, 0.05, Math.sign(D.lean || w) * 1); D.walk(0.02); if (D.phase === 'light') D.touch(0.05); } };
  for (const lv of [1, 2, 3]) { const D = makeMenorah({ lv, n: 1, morning: [1, 0, 1, 0, 1, 1, 1] }); careful(D); assert.equal(D.pts, D.max, `lv ${lv}`); }
  const H = makeMenorah({ lv: 2, n: 1 }); let k = 0; while (!H.done && k++ < 4000) { if (!H.burning) H.relight(); H.step(0.05, 0.9, 0); H.walk(0.2); H.touch(0.05); } assert.ok(H.outs > 0 && H.pts < H.max);
});

test('cards: נזיר, מצורע, בכור ומעשר, צירופים — the law played right = full', () => {
  for (const lv of [1, 2, 3]) for (const n of [0, 1]) {
    const Z = makeNazir({ lv, n }); const SH = { kivsa: 'chatat', keves: 'olah', ayil: 'shelamim', sal: 'sal' };
    Z.items.forEach((it, j) => { if (Z.wrongSet() && it === 'keves' && Z.placed.some((q) => Z.items[q] === 'keves')) Z.sort(j, 'back'); else Z.sort(j, SH[it]); });
    Z.confirm('up'); Z.confirm('down'); Z.confirm('azara'); Z.pass('long', 1); Z.pass('right', 0.9); Z.pass('left', 0.9); Z.pass('back', 0.9); Z.hairTo('fire'); for (const d of ['out', 'in', 'up', 'down']) Z.wave(d);
    assert.equal(Z.pts, Z.max, `nazir ${lv}/${n}`);
    const M = makeMetzora({ lv, n }); if (M.phase === 'id') M.say(M.rich ? 'rich' : 'poor'); M.wave(); M.wave(); for (const p of ['ear', 'thumb', 'toe']) M.touch(p, 'R'); for (let i = 0; i < 7; i++) { M.dip(); M.sprinkle('west'); } for (const p of ['ear', 'thumb', 'toe']) M.touch(p, 'R'); M.headOil();
    assert.equal(M.pts, M.max, `metzora ${lv}/${n}`);
    const B = makeBechor({ lv, n }); while (!B.done) { const h = B.now(); if (h === 'mum') { B.say('out'); continue; } B.say(h); B.moveTo('w'); B.give(); B.eatBy(h === 'bechor' ? 'kohen' : 'owner'); }
    assert.equal(B.pts, B.max, `bechor ${lv}/${n}`);
    for (const k of [0, 1, 2]) { const T = makeTzeruf({ lv, n: k }); T.items.forEach((x, j) => T.sort(j, x.as || 'back')); for (const s of T.C.order) T.next(s); assert.equal(T.pts, T.max, `tzeruf ${lv}/${k}`); }
  }
  const M = makeMetzora({ lv: 2, n: 0 }); M.say('rich'); M.wave(); M.wave(); assert.equal(M.touch('ear', 'L'), 'wrong', 'his right is on the child\'s left');
  const B = makeBechor({ lv: 2, n: 0 }); B.say('bechor'); assert.equal(B.give(), 'wrong', 'no yesod under the SE horn');
  const T = makeTzeruf({ lv: 1, n: 2 }); T.items.forEach((x, j) => T.sort(j, x.as)); assert.equal(T.next('olah'), 'wrong', 'חטאת קודמת לעולה');
});

test('chambers and layer 3: the curtain, the crier, the roads, the flock — careful = full, careless = less', () => {
  for (const lv of [1, 2, 3]) {
    const P = makeParochet({ lv, n: 1 }); while (P.phase === 'pull') P.pull(0.1, 1); while (P.turns < 4.2) P.twist(0.2); P.startWeave(); while (!P.done) P.pass(P.want());
    assert.equal(P.pts, P.max, `parochet ${lv}`); assert.equal(P.strands, 24);
    const K = makeKaroz({ lv, n: 1 }); for (const g of Object.keys(K.missing)) K.fetch(g); for (const g of K.calls.slice()) K.call(g); assert.equal(K.pts, K.max); assert.ok(K.fever);
    const D = makeDrachim({ lv, n: 1 }); if (D.phase === 'choose') D.choose(1); D.spots.forEach((s, i) => { D.look(i); if (s.g) D.mark(i); }); if (D.phase === 'graves') D.closeGraves(); while (D.level < 0.04) D.pour(0.1); while (D.level > 0.05) D.tamp(); D.cart();
    assert.equal(D.pts, D.max, `drachim ${lv}`);
    const Z = makeTzon({ lv, n: 1 }); let t = 0; while (!Z.done && t < 400) { const z = Z.zone(); Z.step(0.05, Z.caravan === 'crossing' ? 0 : 0.45, z === 'field' ? 1 : 0); t += 0.05; } assert.equal(Z.pts, Z.max, `tzon ${lv}`);
  }
  const P = makeParochet({ lv: 2 }); P.pull(0.2, 5); assert.equal(P.tear, 1);
  const K = makeKaroz({ lv: 2, n: 1 }); K.call('kohanim'); assert.ok(!K.fever, 'a call with one missing moves only part');
  const Z = makeTzon({ lv: 2, n: 1 }); let t = 0; while (!Z.done && t < 400) { Z.step(0.05, 0.9, 0); t += 0.05; } assert.ok(Z.done && Z.pts < Z.max, 'a rushed flock scatters and jams the bridge'); assert.equal(Z.out().lambs, Z.N, 'rule 67 r1: no lamb is lost — the dog brings it back');
});

test('rule 67 r1: a wrong wave undoes only itself (nazir); metzora a dip for each sprinkle (Negaim 14:10)', () => {
  const Z = makeNazir({ lv: 1, n: 0 }); Z.phase = 'wave'; Z.wave('out'); Z.wave('in'); assert.equal(Z.wave('down'), 'wrong'); assert.equal(Z.waves.length, 2, 'the two good swipes stay');
  const M = makeMetzora({ lv: 1, n: 0 }); M.phase = 'sprinkle'; M.dip(); assert.equal(M.sprinkle('west'), 'ok'); assert.equal(M.sprinkle('west'), 'wrong', 'dip again before the next');
});
