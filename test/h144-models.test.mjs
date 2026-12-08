// build 144 — the new stage 4 "שערי העזרה" (docs/specs/shlav-04-he.md nusach 7): the pure models.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLeaf, simPush, pushGrade, windowOf, SW, TILTS, tiltOf, tap, mag, bandDiff, hammerMm } from '../src/game/h144/m-swing.js';
import { makeTliya, TL } from '../src/game/h144/m-tliya.js';
import { makeKanaf, KN, depthOf, thumbFull, pegGrade, offGrade, planksOf } from '../src/game/h144/m-kanaf.js';
import { makeBariach, tryKey, look } from '../src/game/h144/m-bariach.js';
import { createH144, PLAN, GATES, PLACES } from '../src/game/h144/plan4.js';

test('swing: under 2 mm the leaf stands where it is left; 4 mm drifts toward θ0', () => {
  const a = makeLeaf({ th: 0.9, L: [0, 1.9] }); for (let i = 0; i < 600; i++) a.step(1 / 60); assert.ok(Math.abs(a.th - 0.9) < 1e-6);
  const b = makeLeaf({ th: 0.9, L: [0, 4] }); for (let i = 0; i < 600; i++) b.step(1 / 60); assert.ok(b.th > 1.2, 'drifts open toward 90°');
  const c = makeLeaf({ th: 0.9, L: [4, 0] }); for (let i = 0; i < 900; i++) c.step(1 / 60); assert.ok(c.th < 0.9, 'drifts shut toward 0°');
});
test('swing: the windows — 40 ≥ 24 dp, 20 ≥ 56 dp, from half open (0.6 … 1.5 rad)', () => {
  for (const th of [0.6, 0.9, 1.2, 1.5]) {
    const s = windowOf(th, 'soft'), k = windowOf(th, 'knock');
    assert.ok(s && s[1] - s[0] + 1 >= 24, `soft at ${th}: ${s}`);
    assert.ok(k && k[1] - k[0] + 1 >= 56, `knock at ${th}: ${k}`);
  }
});
test('swing: a wedge moves the axis away from it (1 … 3 mm); the tilt table clears with its own wedges', () => {
  assert.equal(hammerMm(0), 1); assert.equal(hammerMm(96), 3);
  let L = tiltOf(1, 0); assert.ok(Math.abs(mag(L) - 4) < 1e-9);
  L = tap(L, 0, 3); assert.ok(mag(L) < SW.STATIC, 'visit 1 west: one tap on wedge א stands it');
  L = tap(tiltOf(4, 0), 0, 3); L = tap(L, 1, 2); assert.ok(mag(L) < SW.STATIC, 'visit 4 west (60°): א and ב');
  for (let v = 1; v <= 6; v++) for (const leaf of [0, 1]) { const T = TILTS[v - 1][leaf]; assert.ok(T >= 0 && T < 360); }
  assert.equal(bandDiff([1, 0], [1.5, 0]), 2.5);
});
test('swing: the push grades by the meeting speed; a slam chips', () => {
  const r = simPush(0.9, 40); assert.equal(pushGrade(r), 'soft');
  assert.equal(pushGrade(simPush(0.9, 5)), 'short');
  assert.equal(pushGrade(simPush(0.9, 120)), 'knock');
});

test('tliya: a whole clean visit at level A (both leaves) and the stars', () => {
  const M = makeTliya({ lv: 1, visit: 1, seed: 3 });
  for (let i = 0; i < 2; i++) {
    const f = M.cur();
    // the soot: check, rub the black ones, until all black; the rocking test both sides
    for (let k = 0; k < 6 && M.part === 'soot'; k++) { const e = M.check(); if (e.all) { M.rock(0); M.rock(1); break; } e.black.forEach((b, s) => { if (b) { M.check(); M.rub(s); } }); }
    assert.equal(M.part, 'stone'); assert.equal(f.extra, 0);
    M.slide(3); M.lockStone(); M.lift(96); M.trestle(); M.trestle(); M.pegOut(); M.lower(84); M.lower(168);
    assert.equal(M.part, 'collar'); M.collar(); M.latch(); assert.equal(M.part, 'swing');
    // tune: wedges until it stands, then a soft push
    const S = M.sw(); const th0 = TILTS[0][i]; const w = th0 === 0 ? 0 : th0 === 120 ? 1 : 2; M.wedge(w, 96);
    assert.ok(mag(S.L) < SW.STATIC);
    const W = windowOf(0.9, 'soft', S.L); assert.ok(W && W[1] - W[0] >= 20, String(W)); M.hold(0.9); M.release(); M.push((W[0] + W[1]) / 2);
    for (let t = 0; t < 900 && !(M.done || M.leaf !== i); t++) M.step(1 / 60);
  }
  assert.ok(M.done); const r = M.result(); assert.equal(r.pts, r.max); assert.equal(r.stars, 3);
});
test('tliya: a stone 20 mm off chips the cup (medium) and adds tilt; a needless rub digs a pit', () => {
  const M = makeTliya({ lv: 1, visit: 2, seed: 9 });
  const e = M.check(); const notBlack = e.black.findIndex((b) => !b); M.rub(notBlack);
  assert.equal(M.dmg.light, 1); assert.equal(M.cur().pits.length, 1);
  const M2 = makeTliya({ lv: 1, visit: 1, seed: 9 }); M2.part = 'stone';
  M2.slide(20); M2.lockStone(); M2.lift(96); M2.trestle(); M2.trestle(); M2.pegOut(); M2.lower(168);
  assert.equal(M2.dmg.medium, 1); assert.ok(mag(M2.cur().L) > 4);
});
test('tliya: the lever holds where the thumb stops (never down by itself)', () => {
  const M = makeTliya({ lv: 1, visit: 1 }); M.part = 'stone'; M.lockStone(); M.lift(96); M.trestle(); M.trestle(); M.pegOut();
  M.lower(60); const k = M.cur().low; M.lower(30); assert.equal(M.cur().low, k, 'a thumb that went back does not lift it');
});
test('tliya level B: the band', () => {
  const M = makeTliya({ lv: 2, visit: 4 }); M.part = 'band'; M.leaves.forEach((f) => { f.swing = makeLeaf({ th: 0, L: [1.5, 0] }); f.L = [1.5, 0]; f.met = 'soft'; });
  assert.equal(M.bandNow(), 3); M.bandWedge(0, 0, 0); assert.ok(Math.abs(M.bandNow() - 2) < 1e-9); M.bandDone(); assert.equal(M.pts, 40);
});

test('kanaf: the push depth (free, 3 : 1, 4 : 1) and the joint at 40', () => {
  assert.ok(depthOf(10) < 0); assert.ok(Math.abs(depthOf(KN.gap + 72) - 24) < 1e-9);
  const M = makeKanaf({ lv: 1, seed: 5 });
  const j = M.join(); M.height(-j.h); assert.equal(M.err(), 0);
  M.pushStart(0.5); let d; for (let dp = 0; dp <= thumbFull + 4; dp += 3) { d = M.pushTo(dp); if (M.part !== 'join') break; if (j.ch === 'thick' && j.stuckAt != null) { M.pushBack(dp - 10); dp -= 10; } }
  assert.equal(M.part, 'sweep', `${j.ch} seated`);
  M.sweep(j.ch === 'convex' ? [1, 0, 2] : [0, 1, 2]);
  assert.equal(j.pts, 40);
});
test('kanaf: tenons off by more than 16 mm stop; a third push in force crushes (medium)', () => {
  const M = makeKanaf({ lv: 1, seed: 5 }); const j = M.join(); M.height(-j.h + 30);
  for (let k = 0; k < 3; k++) { M.pushStart(0.5); M.pushTo(KN.gap + KN.force + 5); M.pushEnd(); }
  assert.ok(j.crushed); assert.equal(M.dmg.medium, 1);
});
test('kanaf: drawbore grades and the eye rule (a hair wider than the eye)', () => {
  assert.equal(offGrade(2), 'good'); assert.equal(offGrade(1.2), 'hair'); assert.equal(offGrade(0.5), 'loose'); assert.equal(offGrade(3.5), 'break');
  assert.equal(pegGrade(10, 9), 'good'); assert.equal(pegGrade(12, 9), 'hair'); assert.equal(pegGrade(8, 9), 'loose'); assert.equal(pegGrade(12, 7), 'break');
  for (let s = 1; s < 30; s++) { const P = planksOf(1, s); assert.equal(P[0].length + P[1].length, 4); assert.equal(new Set([...P[0], ...P[1]].map((p) => p.ch)).size, 3); const B = planksOf(2, s); assert.notEqual(B[0][0].ch, B[1][0].ch); }
});
test('kanaf level C: the floor — faults where the work was least good, the walk tells them apart', () => {
  const M = makeKanaf({ lv: 3, seed: 4 }); const F = M.floor;
  for (const b of F.beams) { M.beamY(-b.e0 + 6); M.beamIn(); }
  for (const b of F.boards) { M.boardY(-b.h + (b.i === 2 ? 12 : 0)); M.boardIn(); M.boardPeg([0, 1, 2]); }
  assert.equal(M.part, 'walk'); assert.equal(F.faults.board, 2); assert.equal(M.under(2), 'jump');
  M.floorTap('peg', 2); M.floorTap('wedge', F.faults.beam); assert.ok(M.floorQuiet()); M.guard(); assert.ok(M.done);
});

test('bariach: the pin lock — the right key frees with one triple click; short and long', () => {
  assert.deepEqual(tryKey([4, 6, 3], [4, 6, 3]).out, true);
  const s = tryKey([4, 6, 3], [4, 5, 3]); assert.equal(s.out, false); assert.ok(Math.abs(s.pins[1] - 1.5) < 1e-9);
  assert.equal(tryKey([4, 6, 3], [5, 6, 3]).blocked, true);
  assert.equal(look(3, 4), 'short'); assert.equal(look(4, 4), 'fit'); assert.equal(look(5, 4), 'long');
});
test('bariach: a whole level-B visit; an ajar leaf stops the beam until pressed', () => {
  const M = makeBariach({ lv: 2, seed: 3, ajar: [false, true] });
  M.boxY(4); M.boxPeg(); M.headUp(1); M.slide(250); assert.ok(M.bolt.stuck === 1); M.press(1); M.slide(200); assert.equal(M.part, 'soot');
  M.plateIn(); M.pressPlate(); M.sh.forEach((h, i) => { M.place(i, h); M.setPeg(i); });
  M.keyIn(1); assert.ok(M.pullBolt());
  for (const w of ['cover', 'keyUp', 'boltIn', 'keyOut', 'pull']) M.tlock(w);
  for (const w of ['keyUp', 'boltOut', 'leafA', 'leafB', 'hook']) M.open(w);
  assert.ok(M.done); assert.equal(M.pts, 40 + 20 + 40);
});
test('bariach level C: the blind key, the slab and the order', () => {
  const M = makeBariach({ lv: 3, seed: 8, keys: 6 }); M.plateIn(); M.pressPlate();
  M.sh.forEach((h, i) => { M.place(i, h - (i === 0 ? 1 : 0)); M.setPeg(i); });
  const r = M.wtry(); assert.equal(r.clicks, 1);
  M.place(0, M.sh[0]); M.setPeg(0); M.wtry(); assert.equal(M.part, 'slab');
  M.slabX(5); M.slabDown(); for (let i = 0; i < 7; i++) M.hangKey();
  for (const w of ['ring', 'take', 'wopen', 'wlock', 'back', 'down']) M.order(w);
  assert.ok(M.done);
});

test('plan: 22 places; gates in order build → hang → lock; levels A then B; C after a B visit; the ending after 21', () => {
  assert.equal(PLAN.length, 10); assert.equal(GATES.length, 6); assert.equal(PLACES, 22);
  const M = createH144(null);
  assert.deepEqual(M.open().map((m) => m.id), ['kanaf1']);
  const run = (id, out) => { assert.ok(M.pick(id), id); M.done({ stars: 2, out }); };
  for (let i = 0; i < 6; i++) { const k = M.visitOf('kanaf'); run(k.id); if (i === 3) assert.ok(M.c3Open('kanaf')); }
  assert.equal(M.lvOf('kanaf'), 2); assert.ok(M.open().some((m) => m.id === 'kanaf3'));
  run('kanaf3');
  for (let i = 0; i < 6; i++) run(M.visitOf('tliya').id);
  run('tliya3');
  for (let i = 0; i < 6; i++) run(M.visitOf('bariach').id);
  assert.ok(!M.neilaOpen()); run('bariach3'); assert.ok(M.neilaOpen()); assert.equal(M.placesDone(), 21);
  run('neila'); assert.ok(M.finished());
});
test('plan: the work links set the gates up (#tliya2, #bariach3, #neila)', () => {
  for (const id of ['kanaf1', 'kanaf2', 'kanaf3', 'tliya1', 'tliya2', 'tliya3', 'bariach1', 'bariach2', 'bariach3', 'neila']) {
    const M = createH144(null); const m = M.autoTo((q) => q.id === id); assert.equal(m && m.id, id); assert.ok(M.st.where, id);
  }
});
test('plan: the events — from the 3rd visit, never twice running, the 5th after four quiet', () => {
  const M = createH144({ ...createH144(null).st, seed: 12345 });
  for (const g of GATES) { M.st.gates[g.key].built = 1; M.st.gates[g.key].hung = 1; }
  let last = false, quiet = 0, any = 0;
  for (let n = 1; n <= 40; n++) { M.st.visits.kanaf = n; const e = M.eventDue(); if (n < 3) assert.equal(e, null); if (e) { assert.ok(!last, "never twice"); any++; quiet = 0; } else if (n >= 3) quiet++; assert.ok(quiet <= 5); last = !!e; }
  assert.ok(any >= 5);
});
