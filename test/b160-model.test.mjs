// build 160 — Phase B wave 4 = rank 4 "מומחה", the Heichal (src/game/h160/): the plan (rank 4, the new roles, cards, chambers, the
// water works), and every new minigame's rules. Run: node --test test/b160-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH160, rankReady, seals4, DAWN, ROLES, R4, CARDS, newShift, freshH160 } from '../src/game/h160/plan160.js';
import { makeShaar } from '../src/game/h160/m-shaar.js';
import { makeZahav } from '../src/game/h160/m-zahav.js';
import { makeNerot, NR, markOf } from '../src/game/h160/m-nerot.js';
import { makeMachta } from '../src/game/h160/m-machta.js';
import { makeMagrefa } from '../src/game/h160/m-magrefa.js';
import { makeChatat, makeYoledet } from '../src/game/h160/m-cards4.js';
import { makeLechem, makeBenachiya, makeNeilah } from '../src/game/h160/m-lishkot4.js';
import { makeShichin, makeAma } from '../src/game/h160/m-mayim.js';

const play = (P, stars = 3, out = {}) => { const m = P.next(); P.pick(m.id); return P.done({ stars, out: out[m.k] || {} }); };

test('plan: rank 3 → 4 needs 80 stars and three "חותמות מומחה"; rank 4 opens the five, the two roles, the first request (בית גרמו)', () => {
  const P = createH160(null); P.st.rank = 3; P.st.learned = 2; P.st.stars = 78;
  P.st.s3.dam = { 1: 1 }; P.st.s3.nisuch = { 1: 1 };
  assert.equal(seals4(P.st).length, 2); assert.ok(!rankReady(P.st));
  P.st.s3.haalaa = { 2: 1 };
  P.st.choice.role = 'makriv'; P.begin(); while (!P.finished()) play(P);
  const sum = P.close();
  assert.ok(sum.rankUp); assert.equal(P.st.rank, 4); assert.equal(P.st.req, 'lechem');
  P.st.choice.role = 'memune'; const s = P.begin();
  assert.deepEqual(s.seq.slice(0, -1), DAWN.slice(), 'the memune at rank 4 = the full dawn');
  assert.deepEqual(ROLES.madshen.seq4, ['shaar', 'zahav', 'nerot']); assert.deepEqual(ROLES.machtah.seq4, ['machta', 'magrefa']);
});

test('plan: a rank-4 role divides the shift, the cards rotate through all eight, a 159 save carries over', () => {
  const st = freshH160(); st.rank = 4; st.learned = 2;
  const s = newShift(st, 'machtah');
  assert.deepEqual(s.seq.slice(0, -1), ['machta', 'magrefa']);
  assert.ok(s.helper.includes('shaar') && s.helper.includes('siyur'));
  const seen = new Set(); for (let i = 0; i < 8; i++) { st.cards = i; seen.add(newShift(st, 'machtah').card); } assert.deepEqual([...seen].sort(), CARDS.slice().sort());
  const P = createH160(null, { from159: { rank: 3, stars: 50, learned: 2, intro: 1, lv: { dam: 3 }, s3: { dam: { 2: 1 } } } });
  assert.equal(P.st.rank, 3); assert.equal(P.st.lv.dam, 3); assert.equal(P.st.stars, 50);
});

test('השער: A one turn; B a pin off its depth sticks (pull back frees it); C the leaves together = one voice, apart = two sounds', () => {
  const A = makeShaar({ lv: 1 }); A.turnSimple(); A.slide(1); A.push(0, 0.75, 1); A.push(1, 0.75, 1); for (let i = 0; i < 60 && !A.done; i++) A.time(0.05);
  assert.ok(A.done); assert.equal(A.pts, A.max);
  const B = makeShaar({ lv: 2, n: 1 }); B.reach(B.target() + 0.1); assert.equal(B.turn(), 'stuck'); assert.equal(B.turn(), null, 'stuck until pulled back');
  B.reach(B.target() - 0.05); B.reach(B.target()); assert.ok(B.on()); assert.equal(B.near(), 1); assert.equal(B.turn(), 'click');
  const C = makeShaar({ lv: 3 }); for (const p of C.pins) { C.reach(p); C.turn(); } C.slide(1);
  C.push(0, 0.75, 1); C.push(1, 0.75, 1); for (let i = 0; i < 60 && !C.done; i++) C.time(0.05); assert.ok(C.out().one);
  const C2 = makeShaar({ lv: 3 }); for (const p of C2.pins) { C2.reach(p); C2.turn(); } C2.slide(1);
  C2.push(0, 0.8, 0.6); C2.push(1, 0.3, 0.6); for (let i = 0; i < 600 && !C2.done; i++) { C2.time(0.05); for (const j of [0, 1]) if (C2.resting(j)) C2.push(j, 0.4, 0.4); } assert.ok(C2.done); assert.ok(!C2.out().one);
});

test('מזבח הזהב: a slow sweep keeps the ash; fast flies it to the floor; grit untapped scratches; three dings', () => {
  const run = (v, tap) => { const M = makeZahav({ lv: 2 }); while (M.phase === 'scoop') M.scoop(); if (tap) for (const g of M.grits.slice()) M.tapGrit(g); M.setWide(false); for (let k = 0; k < 3 && !M.done; k++) for (let y = 0; y < 8 && !M.done; y++) { for (let x = 0; x < 8; x++) M.pass(x, y, v); M.pass(7, Math.min(5, Math.max(2, y)), v); M.lift(); } return M; };
  const good = run(1, true); assert.ok(good.done); assert.equal(good.scratch, 0); assert.equal(good.rang.length, 3, 'three dings');
  const fast = run(12, true); assert.ok(fast.floor > good.floor);
  const rough = run(1, false); assert.ok(rough.scratch > 0);
});

test('הנרות: B the plan by the western lamp; three passes over the five; oil past the line spills; C the late two', () => {
  const M = makeNerot({ lv: 3, n: 1 }); assert.equal(markOf(M.lamps, 1), 'altar', 'the western lamp out → from the outer altar');
  for (let i = 0; i < 7; i++) M.mark(i, markOf(M.lamps, i)); assert.equal(M.phase, 'clean');
  for (const p of ['clean', 'wick']) for (const i of NR.FIVE) for (let k = 0; k < 30; k++) M.over(i, 0.016);
  assert.equal(M.phase, 'oil');
  for (const i of NR.FIVE) { while (M.lamps[i].oil < 0.98) M.over(i, 0.01); M.leave(i); }
  assert.ok(M.events.some((e) => e.k === 'golden')); assert.equal(M.phase, 'late');
  for (const p of ['clean', 'wick']) for (const i of M.late) for (let k = 0; k < 60; k++) M.over(i, 0.016);
  for (const i of M.late) { while (M.lamps[i].oil < 0.98) M.over(i, 0.01); M.leave(i); }
  assert.ok(M.done); assert.equal(M.pts, M.max);
  const S = makeNerot({ lv: 1 }); for (const p of ['clean', 'wick']) for (const i of NR.FIVE) for (let k = 0; k < 30; k++) S.over(i, 0.016); for (let k = 0; k < 200; k++) S.over(2, 0.016); assert.ok(S.events.some((e) => e.k === 'spill'));
});

test('המחתה: four kav into three always scatters one; the sweep to the amah; C the psachter in one placement', () => {
  const B = makeMachta({ lv: 2 }); B.pushAside(); B.pushAside(); for (let i = 0; i < 4; i++) B.scoop();
  for (let i = 0; i < 400 && B.phase === 'pour'; i++) { B.setAim(B.drift); B.pour(0.8, 0.05); } assert.equal(B.phase, 'sweep'); assert.ok(B.coals.length >= 2);
  for (let g = 0; g < 100 && !B.done; g++) B.coals.forEach((c, i) => { if (!c.in) { B.tap(i); B.push(i, 1, 0); } }); assert.ok(B.done);
  const C = makeMachta({ lv: 3 }); C.pushAside(); C.pushAside(); for (let i = 0; i < 4; i++) C.scoop(); for (let i = 0; i < 400 && C.phase === 'pour'; i++) { C.setAim(C.drift); C.pour(0.8, 0.05); }
  assert.equal(C.phase, 'psachter'); const c = C.centre(); C.psachter(c.x, c.y); assert.ok(C.done);
});

test('המגרפה: one throw = land, slide, stop, voice — the reactions every time; salt stops, wet slides', () => {
  const M = makeMagrefa({ lv: 2 }); M.throw(0.2, 0); const ks = M.events.map((e) => e.k); assert.deepEqual(ks.filter((k) => ['land', 'slide', 'stop', 'voice'].includes(k)), ['land', 'slide', 'stop', 'voice']);
  M.after(); assert.ok(M.done); assert.equal(M.throw(0.5, 0), null, 'one throw only');
  for (let n = 0; n < 4; n++) { const Q = makeMagrefa({ lv: 3, n }); Q.throw(0.1, 0); const land = Q.land; if (Q.stones[land] === 'salt' || Q.stones[land] === 'crack') assert.equal(Q.stop, land); }
});

test('חטאת: C a male is returned; the four horns in order SE→NE→NW→SW, dip / stroke / wipe; a wrong horn shakes', () => {
  const M = makeChatat({ lv: 3, n: 0 }); assert.equal(M.animal.sex, 'male'); M.check(false); M.north('north');
  M.touch('se', 'dip'); assert.equal(M.touch('ne', 'stroke'), 'wrong'); assert.equal(M.touch('se', 'stroke'), 'ok'); assert.equal(M.touch(null, 'dip'), 'wait', 'wipe first'); M.touch(null, 'wipe');
  for (const h of ['ne', 'nw', 'sw']) { M.touch(h, 'dip'); M.touch(h, 'stroke'); M.touch(h, 'wipe'); }
  assert.deepEqual(M.gifts, ['se', 'ne', 'nw', 'sw']); M.restAt('south'); M.eatAt('azara'); assert.ok(M.done); assert.ok(M.pts < M.max, 'the wrong horn cost');
});

test('יולדת: rich / poor by the basket, C a mixed one returned; the chatat first, below the line; the olah bird above', () => {
  const M = makeYoledet({ lv: 3, n: 0 });
  for (let g = 0; g < 40 && !M.done; g++) { if (M.phase === 'id') { const b = M.basket(); M.say(b === 'mixed' ? 'return' : b); } else if (M.phase === 'order') M.first('chatat'); else if (M.phase === 'blood') M.blood(M.birds.length ? 1.5 : 0.5); else if (M.phase === 'home') M.goHome(); }
  assert.ok(M.done); assert.equal(M.pts, M.max);
  const P = makeYoledet({ lv: 1, n: 1 }); P.say('poor'); P.first('chatat'); assert.equal(P.blood(1.5), 'wrong', 'the chatat is below the line');
});

test('לחם הפנים: walls unequal cost; B the hot side evened by a swap (any time); waiting never burns; the rada cracks when the thumbs differ', () => {
  const M = makeLechem({ lv: 2 }); M.raise(0, 0.8); M.raise(1, 0.6); M.setMold();
  assert.equal(M.takeOut(), 'raw', 'not before they have colour');
  for (let i = 0; i < 40; i++) M.time(0.05); M.swap(); for (let i = 0; i < 40; i++) M.time(0.05);
  assert.ok(M.gold(0) && M.gold(1), 'the swap evened them'); M.takeOut(); assert.equal(M.rada(1, 0.4), 'next'); assert.equal(M.cracks, 1);
  M.raise(0, 0.8); M.raise(1, 0.8); M.setMold(); for (let i = 0; i < 2000; i++) M.time(0.05); assert.ok(M.b[0] <= 1.6, 'no burning'); M.takeOut(); assert.ok(M.events.some((e) => e.k === 'baked' && !e.ok));
});

test('בן אחיה: the sign after the swirl; the shelf stays to the next visit (sorted jugs are skipped)', () => {
  const M = makeBenachiya({ lv: 1, n: 0 }); M.pourSample(1); assert.equal(M.sign(), null); M.swirlBy(1); assert.ok(M.sign());
  while (M.phase === 'sort') { M.pourSample(1); M.swirlBy(1); M.sort(M.jug().good); }
  const shelf = M.out().shelf; const N = makeBenachiya({ lv: 1, n: 0, shelf }); assert.equal(N.phase, 'serve', 'all known: straight to serving');
});

test('הנעילה: 7 gates at B–C; the wrong key jams; C the round ends at בית המוקד', () => {
  const M = makeNeilah({ lv: 3 }); M.lift(); M.pick('moked'); M.close(); M.bar(); assert.equal(M.key('x'), 'wrong'); M.key(M.keyOf('moked'));
  for (const g of M.gates.filter((q) => q !== 'moked')) { M.pick(g); M.close(); M.bar(); M.key(M.keyOf(g)); }
  M.hang(); assert.ok(M.done); assert.ok(M.pts < M.max, 'moked first + a jam cost');
});

test('השיחין + אמת המים: rain fills connected pits and vein-end pits; the amah by halving within par', () => {
  const M = makeShichin({ lv: 2, n: 0 }); M.readRock(...(() => { const i = M.field.indexOf('r'); return [i % 10, Math.floor(i / 10)]; })()); assert.ok(M.read); const col = [...Array(10).keys()].find((x) => [...Array(6).keys()].every((y) => 'sf'.includes(M.cell(x, y))));
  for (let y = 0; y < 5; y++) M.dig(col, y); M.pit(col, 5); for (let i = 0; i < 60; i++) if (M.field[i] === 'v') M.pit(i % 10, Math.floor(i / 10));
  M.rain(); assert.ok(M.done); assert.equal(M.pts, M.max);
  assert.equal(makeShichin({ lv: 3 }).dig(...(() => { const S = makeShichin({ lv: 3 }); const i = S.field.indexOf('d'); return [i % 10, Math.floor(i / 10)]; })()), 'no', 'no digging on the road');
  const A = makeAma({ lv: 2, n: 1 }); let lo = -1, hi = A.shafts; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A.open(m) === 'flow') lo = m; else hi = m; } A.mark(Math.max(0, lo)); A.fix(A.kind === 'leak' ? 'seal' : 'sweep');
  assert.ok(A.done); assert.ok(A.opens <= A.par); assert.equal(A.pts, A.max);
});
