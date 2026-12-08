// build 162 — Phase B wave 6 (the calendar): the day kinds and the 13 minigames' models, every level, played through by rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import { kindOf, boardOf, itemsOf, DAYS } from '../src/game/h162/cal162.js';
import { makePanim, makeMusafs, makeTekiot, makeChaluka, ORDER_DAY, AIMS } from '../src/game/h162/m-shabbat.js';
import { makeMusafRC, makeMasuot, BULL, RAM, linksOf } from '../src/game/h162/m-rc.js';
import { makeRegel, makeRegLuach, familiesOf } from '../src/game/h162/m-regel.js';
import { makeKitot, makeOmer, makeSefalim, makePach, sieveState, jugsOf } from '../src/game/h162/m-chag.js';

const stars = (M) => M.result().stars;

test('calendar: the day kinds by the real Jerusalem calendar', () => {
  assert.equal(kindOf(new Date('2026-12-08T10:00:00Z')), 'chanukah');           // 28 Kislev 5787
  assert.equal(kindOf(new Date('2026-12-12T10:00:00Z')), 'shabbat');
  assert.equal(kindOf(new Date('2026-12-11T10:00:00Z')), 'rc');                  // 1 Tevet (a Friday in Chanukah: RC first, then the blasts)
  assert.deepEqual(itemsOf('rc', new Date('2026-12-11T10:00:00Z')), ['musafrc', 'tekiot']);
  assert.equal(kindOf(new Date('2027-01-08T10:00:00Z')), 'erev');                // 29 Tevet, a plain Friday
  assert.equal(kindOf(new Date('2027-02-08T10:00:00Z')), 'rc');                  // 1 Adar I 5787 (Monday)
  assert.match(boardOf(new Date('2026-12-08T10:00:00Z')).small, /ראש חודש טבת/);
  assert.deepEqual(itemsOf('shabbat', new Date('2026-12-12T10:00:00Z')), ['panim', 'musafs', 'chaluka']);   // (Shabbat Chanukah: three, no more)
  assert.deepEqual(itemsOf('rc', new Date('2026-12-10T10:00:00Z')), ['musafrc', 'pach']);   // (30 Kislev, Thursday in Chanukah)
  for (const k of Object.keys(DAYS)) assert.ok(DAYS[k].he && DAYS[k].line);
});

test('ב panim: the two thumbs, a gap shines, a tefach breaks, all levels finish at 3★', () => {
  for (const lv of [1, 2, 3]) {
    const M = makePanim({ lv });
    while (!M.done) { const it = M.item(); if (it.grip) M.setGrip(it.grip); for (let i = 1; i <= 20; i++) M.move(i / 20, i / 20, 0.05); }
    assert.equal(stars(M), 3, 'lv' + lv);
  }
  const M = makePanim({ lv: 1 }); M.move(0.2, 0, 0.05); assert.ok(M.events.some((e) => e.k === 'break'));
  const G = makePanim({ lv: 3 }); assert.equal(G.move(0.1, 0.1, 0.05), 'grip');
});

test('ג musafs: the peaks wait, a voice joins on the phrase, C sets the order and burns', () => {
  for (const lv of [1, 2, 3]) {
    const M = makeMusafs({ lv }); let guard = 0;
    while (M.phase === 'lanes' && guard++ < 400) { M.time(0.1); M.lanes.forEach((L, i) => { if (M.waiting(i)) M.tap(i); }); }
    if (lv === 3) { for (const k of ORDER_DAY) M.put(k); M.burn(); M.burn(); }
    assert.ok(M.done, 'lv' + lv); assert.equal(stars(M), 3);
  }
});

test('ד tekiot: a built blast reaches, a hard start cracks, the teruah is even', () => {
  for (const lv of [1, 2, 3]) {
    const M = makeTekiot({ lv });
    while (!M.done) {
      const b = M.blast();
      if (b.k === 'teruah') { for (let i = 0; i < 9; i++) M.tap(i * 0.3); continue; }
      if (M.target() != null) M.setAim(M.target());
      for (let t = 0; t < 0.2; t += 0.05) M.blow(t * 3, 0.05);
      for (let t = 0; t < 1.6; t += 0.05) M.blow(0.8, 0.05);
      for (let s = 0.8; s > 0; s -= 0.2) M.blow(s, 0.05);
      M.blow(0.2, 0.05); M.lift();
    }
    assert.equal(stars(M), 3, 'lv' + lv);
  }
  const C = makeTekiot({ lv: 1 }); C.setAim(AIMS.fields); C.blow(1, 0.05); for (let t = 0; t < 1.6; t += 0.05) C.blow(0.8, 0.05); C.blow(0.2, 0.05); C.lift();
  assert.ok(C.events.some((e) => e.k === 'reach' && e.cracked));
});

test('ה chaluka: the board decides the division; the pile slips; no hands on a full side', () => {
  for (const lv of [1, 2, 3]) {
    const M = makeChaluka({ lv });
    while (M.phase === 'carry') { M.pick(); M.walk(0.5, 0, false, 0.1); while (M.hand) { const i = M.groups.findIndex((g) => g.got < g.want); M.put(i); } }
    M.keys(); assert.ok(M.done); assert.equal(stars(M), 3, 'lv' + lv);
  }
  const S = makeChaluka({ lv: 1 }); S.pick(); for (let i = 0; i < 20; i++) S.walk(3, 1, false, 0.1); assert.ok(S.events.some((e) => e.k === 'slip'));
  const W = makeChaluka({ lv: 3 }); for (let n = 0; n < 2; n++) { W.pick(); W.put(1); } W.pick(); assert.equal(W.put(1), 'noHands');
});

test('ו musafrc: 24 carriers for the bull, 11 for the ram, the goat first, the march', () => {
  assert.equal(BULL.reduce((a, p) => a + p.want, 0), 24); assert.equal(RAM.reduce((a, p) => a + p.want, 0), 11);
  for (const lv of [1, 2, 3]) {
    const M = makeMusafRC({ lv });
    if (lv === 3) { assert.equal(M.first('par'), 'wait'); M.first('seir'); }
    while (M.phase === 'assign') { const L = M.load(); const pi = L.parts.findIndex((p) => p.got < p.want); M.assign(pi); }
    M.horn(1.2); for (let i = 0; i < 8; i++) M.step(i * 0.6);
    assert.ok(M.done, 'lv' + lv); assert.ok(stars(M) >= (lv === 3 ? 2 : 3));
  }
  const E = makeMusafRC({ lv: 2 }); E.assign(0); assert.equal(E.assign(0), 'extra');
});

test('ז masuot: wrap, wave smooth, the next hill answers only if it sees', () => {
  for (const lv of [1, 2, 3]) {
    const M = makeMasuot({ lv }); for (const w of ['erez', 'kanim', 'pishtan', 'mshicha']) M.wrap(w);
    while (!M.done) {
      const L = M.link(); if (L.spot) M.setSpot(L.spot); if (L.tall) M.setTall(true); if (L.via) M.setVia(L.via);
      for (let i = 0; i < 200; i++) M.wave(Math.sin(i * 0.05), 0.03);
      M.light();
    }
    assert.equal(stars(M), 3, 'lv' + lv);
  }
  const S = makeMasuot({ lv: 2 }); for (const w of ['erez', 'kanim', 'pishtan', 'mshicha']) S.wrap(w); for (let i = 0; i < 200; i++) S.wave(Math.sin(i * 0.05), 0.03); S.light();
  for (let i = 0; i < 200; i++) S.wave(Math.sin(i * 0.05), 0.03); assert.equal(S.light(), 'silence');
  assert.equal(linksOf(3).length, 4);
});

test('ח regel: purse vs plates, the owner leans, the tenufah under his hands, two purses at C', () => {
  const plan = { A: ['chagiga', 'olah', 'home', 'home', 'home'], B: ['olah', 'home', 'olah', 'chagiga', 'home'], C: ['olah', 'home', 'chagiga', 'simcha', 'home'] };
  for (const lv of [1, 2, 3]) {
    const M = makeRegel({ lv });
    while (M.phase === 'choose' || M.phase === 'kohen') {
      if (M.phase === 'choose') { const F = M.fam(), p = F.eaters === 6 ? plan.A : F.eaters === 2 ? plan.B : plan.C; p.forEach((w, j) => M.place(j, w)); assert.equal(M.send(), 'enter', JSON.stringify(M.view())); }
      else for (const d of ['out', 'in', 'up', 'down']) M.act(d);
    }
    M.lift(1); assert.ok(M.done); assert.equal(stars(M), 3, 'lv' + lv);
  }
  const P = makeRegel({ lv: 1 }); P.place(0, 'chagiga'); P.place(1, 'olah'); P.place(2, 'simcha'); assert.equal(P.send(), 'purse');
  const G = makeRegel({ lv: 1 }); G.place(1, 'olah'); G.place(2, 'chagiga'); assert.equal(G.send(), 'emptyPlate');
  const C3 = makeRegel({ lv: 3 }); ['chagiga', 'olah'].forEach((w, j) => C3.place(j, w)); C3.payFrom(1, 'maaser'); assert.equal(C3.send(), 'maaser');
});

test('ט regluach: Shabbat slides, shelamim cover two days, the order in a slot', () => {
  const sol = { 1: { reiyah: 0, chagiga: 0, simcha: 1 }, 2: { reiyah: 0, chagiga: 0, simcha: [1, 3] }, 3: { kinim: 0, reiyah: 0, chagiga: 0, simcha: [2, 4], todah: 1 } };
  for (const lv of [1, 2, 3]) {
    const M = makeRegLuach({ lv }); const used = {};
    for (const t of M.tiles) { const s = sol[lv][t.k]; const d = Array.isArray(s) ? s[(used[t.k] = (used[t.k] | 0) + 1) - 1] : s; M.drop(t.id, d); }
    assert.ok(M.done, 'lv' + lv + ' ' + JSON.stringify(M.covered())); assert.equal(stars(M), 3);
  }
  const S = makeRegLuach({ lv: 2 }); assert.equal(S.preview(0, 2), 'shabbat'); assert.equal(S.drop(0, 2), 'shabbat');
  const O = makeRegLuach({ lv: 3 }); O.drop(1, 0); assert.equal(O.drop(0, 0), 'order');
});

test('י kitot: full before empty, silver and gold never mixed, the third throws', () => {
  for (const lv of [1, 2, 3]) {
    const M = makeKitot({ lv }); let t = 0, g = 0;
    while (!M.done && g++ < 200) {
      if (M.phase === 'gate') { M.gate(); M.gate(); continue; }
      if (M.phase === 'throw') { M.throwAt(0, t += 1); continue; }
      M.take(t += 1); M.giveBack(); M.pass(M.full);
    }
    assert.ok(M.done, 'lv' + lv); assert.equal(stars(M), 3);
  }
  const E = makeKitot({ lv: 1 }); E.take(0); E.pass(); assert.equal(E.giveBack(), 'fullFirst');
});

test('יא omer: call and answer, the gold window, the 13 sieves by what is seen', () => {
  for (const lv of [1, 2, 3]) {
    const M = makeOmer({ lv });
    while (M.phase === 'call') { M.ask(); M.time(1); }
    for (let i = 0; i < 3; i++) M.reap();
    if (lv >= 2) { M.turn(true); while (M.color < 0.6) M.time(0.1); M.off(); M.mill(Math.PI * 6.1); }
    if (lv === 3) { const mv = { lumps: 'tap', edge: 'turn', flow: 'shake' }; while (M.phase === 'sieve') M.sift(mv[M.state()]); for (const d of ['out', 'in', 'up', 'down']) M.tnufa(d); }
    assert.ok(M.done, 'lv' + lv); assert.equal(stars(M), 3);
  }
  const C = makeOmer({ lv: 1 }); C.ask(); assert.equal(C.ask(), 'clash');
  assert.equal(new Set(Array.from({ length: 13 }, (_, i) => sieveState(i))).size, 3);
});

test('יב sefalim: the two streams end together; hands low = murmur, at C an etrog', () => {
  for (const lv of [1, 2, 3]) {
    const M = makeSefalim({ lv }); while (M.phase === 'walk') M.walk(1, 0, 0.1);
    let g = 0; while (!M.done && g++ < 4000) { const r = M.cups.map((c) => (c.lvl < 0.5 ? c.out / 0.9 * 1.3 : 0.1)); M.pour(r, 0.9, 0.05); }
    assert.ok(M.done, 'lv' + lv); assert.ok(stars(M) >= 2, 'lv' + lv + ' ' + JSON.stringify(M.result()));
  }
  const L = makeSefalim({ lv: 3 }); while (L.phase === 'walk') L.walk(1, 0, 0.1); for (let i = 0; i < 100; i++) L.pour([0, 0], 0.1, 0.05);
  assert.ok(L.events.some((e) => e.k === 'etrog'));
});

test('יג pach: clues in the material, seven iron lamps, whole stones by touch', () => {
  for (const lv of [1, 2, 3]) {
    const M = makePach({ lv, course: 2 });
    const i = M.jugs.findIndex((j) => j.dust === 'whole' && j.wax === 'whole' && j.seal === 'kg'); M.lift(i); M.lens(i); M.take(i);
    for (let l = 0; l < 7; l++) { M.fill(l, 1); M.light(l); }
    while (M.phase === 'carry') M.carryOne();
    for (const s of M.stones) if (s.flaw == null && !M.done) M.lay(s.i);
    assert.ok(M.done, 'lv' + lv); assert.equal(stars(M), 3); assert.equal(M.result().out.course, 3);
  }
  assert.equal(jugsOf(3).filter((j) => j.dust === 'whole' && j.wax === 'whole' && j.seal === 'kg').length, 1);
  const A = makePach({ lv: 1, again: true }); assert.equal(A.phase, 'menorah');
  const F = makePach({ lv: 1 }); F.phase = 'stones'; assert.equal(F.feel(2, F.stones[2].flaw), true); assert.equal(F.lay(2), 'flawed');
});

import { createH162, YOMI } from '../src/game/h162/plan162.js';
test('plan162: the day adds to the shift; Shabbat and RC replace the card; requests; the altar by shifts played', () => {
  const mk = (yom, now) => createH162(null, { yom, now: () => now || Date.parse('2026-11-03T10:00:00Z') });
  const C = mk('chol'); C.st.learned = 2; C.st.rank = 5; const s0 = C.begin('shomer', 'regular', 'd1'); assert.ok(!s0.seq.some((k) => YOMI.includes(k))); assert.ok(s0.card);
  const E = mk('erev'); E.st.learned = 2; const s1 = E.begin('shomer', 'regular', 'd1'); assert.equal(s1.seq[s1.seq.length - 1], 'tekiot'); assert.ok(s1.seq.includes(s1.card));
  const SH = mk('shabbat'); SH.st.learned = 2; const s2 = SH.begin('shomer', 'regular', 'd1'); assert.deepEqual(s2.seq.slice(-3), ['panim', 'musafs', 'chaluka']); assert.equal(s2.card, null);
  const R = mk('rc'); R.st.learned = 2; const s3 = R.begin('shomer', 'regular', 'd1'); assert.equal(s3.seq[s3.seq.length - 1], 'musafrc'); assert.equal(R.yreq(), 'masuot');
  const L = mk('shabbat'); const s4 = L.begin('learn1', 'regular', 'd1'); assert.ok(!s4.seq.includes('panim'));   // (learning shifts stay as they were)
  const H = mk('chanukah', Date.parse('2026-12-08T10:00:00Z')); H.autoTo((m) => m.k === 'pach' && m.lv === 1); assert.equal(H.feed162().course, 0); H.done({ stars: 3, out: {} }); assert.equal(H.feed162().course, 1); assert.equal(H.feed162().again, true);
  const Q = mk('rc'); Q.autoTo((m) => m.k === 'masuot' && m.lv === 2); assert.equal(Q.shift().kind, 'lishka'); Q.st.yreq = 'masuot:d1'; Q.done({ stars: 3, out: {} }); assert.equal(Q.yreq(), null);
});
