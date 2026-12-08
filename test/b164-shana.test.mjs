// build 164 — Phase B wave 8: the year's five (shoeva, parim, pesach2, kupot, hakhel) — every model played through by rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeShoeva, makeParim, makePesach2, makeKupot, makeHakhel, SH, planOf, startOf, bullsOf, groovesAfter, bullDayOf, TRAVELLERS, gateOf, spotsOf, SUSPECT, stripOf, orderOf, KP, PURSES, beamsOf, groupsOf, CHAIN, PASSAGES } from '../src/game/h164/m-shana.js';

const stars = (M) => M.result().stars;
const full = (M) => { const r = M.result(); assert.ok(M.done, 'done'); assert.equal(r.stars, 3); assert.equal(r.pts, M.max); assert.ok(r.perfect || M.max === 0); };
const noRandom = (f) => { const R = Math.random, N = Date.now; Math.random = () => { throw new Error('random'); }; Date.now = () => { throw new Error('clock'); }; try { return f(); } finally { Math.random = R; Date.now = N; } };

/* ───────── ח שמחת בית השואבה ───────── */
function climbClean(M) { let hand = 'L'; while (M.phase === 'climb') { for (let i = 0; i < 20; i++) M.time(0.05, { hold: true }); assert.equal(M.step(hand), 'ok'); hand = hand === 'L' ? 'R' : 'L'; } }
function lightClean(M, lv) {
  climbClean(M);
  M.pour(true); let g = 0; while (M.cup < SH.BRIM[lv] + 0.02 && g++ < 1000) M.time(0.02); assert.equal(M.lift(), 'full');
  const [a, b] = SH.WICK[lv]; assert.equal(M.tear((a + b) / 2), 'ok');
  return M.light();
}
/** a clean cascade: always toss from the fuller hand across, each throw at its own height; thumbs always under */
function juggleTo(M, n) {
  let guard = 0;
  while (!M.done && guard++ < 20000) {
    if (M.best >= M.torches && M.torches < n) M.more();
    if (M.best >= n) { if (!M.done) M.enough(); break; }
    const h = M.hands.L >= M.hands.R ? 'L' : 'R';
    if (M.hands[h] > 0 && !M.air.some((a) => a.t < 0.18)) M.toss(h, 0.2 + 0.8 * (M.torches - 2) / 6, h === 'L' ? 'R' : 'L');
    M.time(0.02, { L: true, R: true });
  }
}
test('ח shoeva: climb, pour to the brim, a wick, light — all levels 3★; juggling is optional, eight = the feat', () => noRandom(() => {
  for (const lv of [1, 2, 3]) {
    const M = makeShoeva({ lv });
    const r = lightClean(M, lv);
    if (lv === 1) { assert.equal(r, 'done'); full(M); continue; }
    assert.equal(M.phase, 'juggle'); assert.equal(M.torches, 2); assert.deepEqual(M.hands, { L: 1, R: 1 });
    M.enough(); full(M); assert.equal(M.result().out.torches, 0);
  }
  const C = makeShoeva({ lv: 3 }); lightClean(C, 3); juggleTo(C, 8);
  assert.ok(C.done); assert.equal(C.best, 8); full(C); assert.equal(C.result().out.feat, true); assert.equal(C.result().out.torches, 8);
}));
test('ח shoeva: mistakes cost points, never below zero; drops are picked up free', () => {
  const M = makeShoeva({ lv: 3 });
  assert.equal(M.step('L'), 'ok'); assert.equal(M.step('L'), 'same');
  for (let i = 0; i < 4; i++) { M.time(0.35, {}); M.step(M.last === 'L' ? 'R' : 'L'); }
  assert.ok(M.slips > 0);
  while (M.phase === 'climb') { for (let i = 0; i < 30; i++) M.time(0.05, { hold: true }); M.step(M.last === 'L' ? 'R' : 'L'); }
  M.pour(true); for (let i = 0; i < 400; i++) M.time(0.02); assert.ok(M.events.some((e) => e.k === 'over'));
  assert.equal(M.lift(), 'full');
  assert.equal(M.tear(0.1), 'short'); assert.equal(M.tear(0.99), 'long'); assert.equal(M.tear(0.55), 'ok');
  M.light();
  M.toss('L', 0.5, 'R'); for (let i = 0; i < 200; i++) M.time(0.02, { L: false, R: false });
  assert.equal(M.floor, 1); assert.ok(M.pickup()); assert.equal(M.floor, 0);
  M.toss('L', 0.5, 'R'); M.toss('R', 0.5, 'R'); assert.ok(M.events.some((e) => e.k === 'touch'));
  M.enough(); const r = M.result(); assert.ok(r.pts >= 0 && r.pts < M.max); assert.ok(r.stars >= 1);
});

/* ───────── ט הפרים ───────── */
test('ט parim: the Mishna — 70 bulls, two-two then one-one, all equal on the seventh, 22×3 + 2×2 grooves', () => {
  assert.equal([1, 2, 3, 4, 5, 6, 7].reduce((a, d) => a + bullsOf(d), 0), 70);
  assert.equal(planOf(1).rem.length, 8); assert.equal(planOf(1).doubles, 6);
  assert.equal(planOf(2).doubles, 5); assert.equal(planOf(6).doubles, 1); assert.equal(planOf(7).doubles, 0);
  for (let d = 1; d <= 7; d++) { const P = planOf(d); assert.equal(P.give.reduce((a, g) => a + g.lamb, 0), 14); assert.equal(P.give.filter((g) => g.bull + g.ram + g.goat + g.lamb === 0).length, 0); }
  const g = groovesAfter(7); assert.equal(g.filter((x) => x === 3).length, 22); assert.equal(g.filter((x) => x === 2).length, 2);
});
test('ט parim: "חוזרין חלילה" — each day starts right after yesterday\'s last bull, no bull twice in a row', () => {
  assert.equal(startOf(1), 0); assert.equal(startOf(2), 13); assert.equal(startOf(3), 1); assert.equal(startOf(4), 12);
  for (let d = 2; d <= 7; d++) {
    const prevEnd = (startOf(d - 1) + bullsOf(d - 1) - 1) % 24; assert.equal(startOf(d), (prevEnd + 1) % 24);
    const y = new Set(Array.from({ length: bullsOf(d - 1) }, (_, i) => (startOf(d - 1) + i) % 24));
    assert.ok(!y.has(startOf(d)), 'day ' + d);   // (the start never had a bull yesterday; 24 tablets, so the tail may wrap)
  }
  const M = makeParim({ lv: 1, day: 3 }); assert.equal(M.begin(startOf(3) + 1), 'wrong');
  assert.equal(M.begin(startOf(2)), 'wrong'); assert.equal(M.events.filter((e) => e.k === 'repel').length, 1);
  assert.equal(M.begin(startOf(3)), 'ok');
});
function sowDay(M) {
  assert.equal(M.begin(M.plan.s0), 'ok');
  while (M.phase === 'sow') M.sow();
  const P = planOf(M.today());
  for (let j = 0; j < P.rem.length; j++) { const n = P.give[P.rem[j]].lamb; for (let q = 0; q < n; q++) assert.equal(M.lamb(), 'ok'); M.next(); }
}
test('ט parim: a perfect run at every level finishes at 3★; the board is the Mishna\'s', () => noRandom(() => {
  const A = makeParim({ lv: 1, day: 1 }); sowDay(A); full(A);
  const P = planOf(1); assert.equal(A.board.map((g) => g.lamb).join(), P.give.map((g) => g.lamb).join());
  for (const day of [1, 2, 4, 6, 7]) {
    for (const lv of [2, 3]) {
      const M = makeParim({ lv, day, mine: 9 });
      M.flag(bullDayOf(9, day));
      if (lv === 3) { M.pick2(22); M.pick2(23); }
      while (!M.done) sowDay(M);
      full(M); assert.equal(M.result().out.hit, true);
      if (lv === 3) { assert.equal(M.result().out.pairHit, 2); assert.equal(M.grooves.join(), groovesAfter(7).join()); }
    }
  }
}));
test('ט parim: an empty tablet raises a hand, crowding lambs stop you; points drop, never below zero', () => {
  const M = makeParim({ lv: 1, day: 1 });
  M.begin(5); M.begin(0); while (M.phase === 'sow') M.sow();
  M.lamb(); assert.equal(M.next(), 'crowd');                       // (the first should have two)
  M.lamb();
  assert.equal(M.next(), 'ok');
  for (let j = 1; j < 6; j++) { M.lamb(); M.lamb(); assert.equal(M.next(), 'ok'); }
  assert.equal(M.lamb(), 'ok'); assert.equal(M.lamb(), 'raise');   // (a third-from-last double would leave the last tablet empty)
  assert.equal(M.next(), 'ok'); M.lamb(); M.next();
  assert.ok(M.events.some((e) => e.k === 'raise')); assert.ok(M.done);
  const r = M.result(); assert.ok(r.pts > 0 && r.pts < M.max);
});
test('ט parim: Shmini Atzeret — a quiet pais, one bull, no score', () => {
  const M = makeParim({ lv: 3, day: 8 });
  assert.equal(M.phase, 'pais'); assert.equal(M.max, 0); assert.equal(M.begin(0), null);
  M.finger(); M.offer(); assert.ok(M.done); assert.equal(M.pts, 0); assert.ok(M.events.every((e) => e.k !== 'score'));
  assert.equal(M.result().out.quiet, true);
});

/* ───────── י פסח שני ───────── */
function playP2(M) {
  while (M.phase === 'gate') { M.look(); M.judge(M.who().v); }
  while (M.phase === 'houses') { const s = M.spots.find((x) => x.kind === 'diff' && !x.found); M.spot(s.id); }
  while (M.phase === 'kat') M.pass();
}
test('י pesach2: the gate, the houses, the kat — every level 3★', () => noRandom(() => {
  for (const lv of [1, 2, 3]) { const M = makePesach2({ lv }); playP2(M); full(M); assert.equal(M.result().out.far, true); }
  assert.ok(gateOf(3).includes('ger')); assert.ok(!gateOf(1).includes('ger')); assert.equal(spotsOf(3).filter((s) => s.kind === 'decoy').length, 2);
}));
test('י pesach2: the story against the thing, the convert to the memune, only the Mishna\'s differences', () => {
  const M = makePesach2({ lv: 3 });
  assert.equal(M.line[0], 'knot'); assert.equal(M.judge('in'), 'cross'); assert.equal(M.judge('out'), 'next');
  while (M.line[M.gi] !== 'ger') M.judge(M.who().v);
  assert.equal(M.judge('in'), 'machloket'); assert.equal(M.judge('ask'), 'next');
  while (M.phase === 'gate') M.judge(M.who().v);
  assert.equal(M.spot('matza'), 'both'); assert.equal(M.spot('lamp'), 'decoy'); M.spot('chametz'); M.spot('hallel');
  M.pass(); M.pass(); M.pass(); assert.ok(M.done);
  const r = M.result(); assert.ok(r.pts > 0 && r.pts < M.max); assert.ok(r.stars < 3);
});

/* ───────── יא שלוש הקופות ───────── */
function strip(M) { for (const id of M.body.slice()) if (SUSPECT[id]) M.strip(id, SUSPECT[id]); }
function fill(M) { M.pour(0.5); M.pour(0.49); }
function truma(M, lv) {
  strip(M); M.ask(); for (let i = 0; i < 10 && M.phase === 'ask'; i++) M.time(0.25);
  if (lv === 3) { M.rsgThrow(); M.time(KP.RSG_T * 0.7); M.push(); }
  for (let k = 0; k < (lv === 1 ? 1 : 3); k++) { M.pick(M.order[k]); fill(M); if (k < 2) M.cover(); else M.leave(); }
}
test('יא kupot: every level 3★; each small from a different big; the uncovered third is the next start', () => noRandom(() => {
  for (const lv of [1, 2, 3]) {
    let open = 0;
    for (const perek of [0, 1, 2]) {
      const M = makeKupot({ lv, mode: 'truma', perek, open }); truma(M, lv); full(M);
      const out = M.result().out; assert.equal(new Set(out.from).size, 3); assert.equal(out.open, out.from[2]);
      if (perek > 0) assert.equal(out.from[0], open);
      open = out.open;
    }
  }
  // over the three perakim, each small came from each big (Rambam Shekalim 2:6)
  let open = 0; const seen = [new Set(), new Set(), new Set()];
  for (const perek of [0, 1, 2]) { const M = makeKupot({ lv: 2, perek, open }); truma(M, 2); M.result().out.from.forEach((b, i) => seen[i].add(b)); open = M.result().out.open; }
  assert.ok(seen.every((s) => s.size === 3));
  assert.deepEqual(orderOf(2), [2, 0, 1]);
}));
test('יא kupot: overflow is a sign (no penalty), a covered big refuses, a wrong order costs at most 10', () => {
  const M = makeKupot({ lv: 2, perek: 1, open: 2 });
  assert.equal(M.strip('tefillin', 'floor'), 'bounce'); strip(M);
  M.ask(); assert.equal(M.ask(), 'clash'); for (let i = 0; i < 10 && M.phase === 'ask'; i++) M.time(0.25);
  M.pick(0); fill(M); assert.equal(M.cover(), 'noSpread');                     // (the first is from the uncovered one: 2)
  M.pick(2); M.pour(0.5); assert.equal(M.cover(), null); M.pour(0.7); assert.ok(M.floor > 0); assert.equal(M.cover(), null);
  while (M.floor) M.gather(); assert.equal(M.cover(), 'covered'); assert.equal(M.pick(2), 'covered');
  M.pick(0); fill(M); M.cover(); M.pick(1); fill(M); assert.equal(M.cover(), 'leaveIt'); M.pick(1); fill(M); M.leave();
  const r = M.result(); assert.ok(M.done); assert.equal(r.out.open, 1); assert.deepEqual(r.out.from, [2, 0, 1]);
  assert.equal(M.events.filter((e) => e.k === 'score' && e.why === 'order')[0].n, 30);
  assert.ok(r.pts > 0 && r.pts < M.max);
  const C = makeKupot({ lv: 3 }); assert.ok(C.body.includes('tunic')); assert.equal(C.strip('tunic', 'peg'), 'stays');
});
test('יא kupot: the short openings — karoz (1 Adar) and shulchani (15/25 Adar) finish short', () => noRandom(() => {
  for (const lv of [1, 2, 3]) {
    const K = makeKupot({ lv, mode: 'karoz' }); for (const r of K.roads) K.send(r); full(K); assert.ok(K.events.length < 20);
    const S = makeKupot({ lv, mode: 'shulchani' });
    for (let c = 0; c < lv; c++) { while (S.weight() < 12 && S.purse.dinar > 0 && S.weight() + 6 <= 12) S.put('dinar'); while (S.weight() < 12) S.put('maah'); S.seal(); }
    full(S); assert.equal(S.result().out.open, null);
  }
  const K = makeKupot({ lv: 1, mode: 'karoz' }); K.send('north'); assert.equal(K.send('north'), 'already'); K.send('south'); assert.ok(K.done); assert.ok(K.pts < K.max);
  const S = makeKupot({ lv: 1, mode: 'shulchani' }); S.put('dinar'); assert.equal(S.seal(), 'tilt'); S.put('dinar'); S.seal(); assert.ok(S.done && S.pts === 20);
}));

/* ───────── יב הקהל ───────── */
function playHakhel(M) {
  M.beams.forEach((b, bi) => { const si = M.slots.findIndex((s) => s.beam == null && s.s.join() === b.s.join()); M.fit(bi, si); });
  const used = {}; M.groups.forEach((g, gi) => { for (const p of g.via) for (let w = 1; w <= M.waves; w++) if (!used[p + w] && !g.p) { used[p + w] = 1; M.route(gi, p, w); } });
  assert.equal(M.go(), 'flow');
  for (let k = 1; k < CHAIN.length; k++) M.give(CHAIN[k], true);
  while (!M.done) M.next();
}
test('יב hakhel: bima, the people, the scroll by the clothes, the reading — every level 3★', () => noRandom(() => {
  for (const lv of [1, 2, 3]) { const M = makeHakhel({ lv }); playHakhel(M); full(M); assert.equal(M.result().out.stood, true); assert.ok(M.events.some((e) => e.k === 'achinu')); }
  assert.equal(PASSAGES.length, 7); assert.equal(beamsOf(3).beams.length, 6); assert.equal(groupsOf(3).length, 4);
}));
test('יב hakhel: a beam that does not fit wobbles, a jam reroutes, the wrong hand waits — fewer points', () => {
  const M = makeHakhel({ lv: 2 });
  assert.equal(M.fit(0, 1), 'wobble');
  M.beams.forEach((b, bi) => { const si = M.slots.findIndex((s) => s.beam == null && s.s.join() === b.s.join()); M.fit(bi, si); });
  M.route(0, 'S'); M.route(1, 'S'); M.route(2, 'E'); assert.equal(M.go(), 'jam'); assert.equal(M.go(), null);
  M.route(0, 'S'); M.route(1, 'N'); assert.equal(M.go(), 'flow');
  assert.equal(M.give('king'), 'notYet'); assert.equal(M.give('rosh', false), 'twoHands');
  for (let k = 1; k < CHAIN.length; k++) M.give(CHAIN[k]);
  while (!M.done) M.next();
  const r = M.result(); assert.ok(r.pts > 0 && r.pts < M.max);
});

test('models: snapshot and restore mid-act (plain data)', () => {
  const M = makeKupot({ lv: 2, perek: 1, open: 2 }); strip(M);
  const s = M.snapshot(); const N = makeKupot({ lv: 2, perek: 1, open: 2 }); N.restore(s); assert.equal(N.phase, 'ask');
  const P = makeParim({ lv: 2, day: 3 }); P.flag(3); const Q = makeParim({ lv: 2, day: 3 }); Q.restore(P.snapshot()); assert.equal(Q.phase, 'start'); assert.equal(Q.plan.s0, startOf(3));
});
