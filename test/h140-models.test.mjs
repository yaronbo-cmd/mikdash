// build 140 — stage 0 "התכנון": the four documents' rules (docs/specs/shlav-00-he.md v5) and the stage's model, played by their rules
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeKamut, railOf, SHEETS } from '../src/game/h140/m-kamut.js';
import { makeSeker, SEKER } from '../src/game/h140/m-seker.js';
import { createS0, PLAN0 } from '../src/game/h140/plan0.js';

/** a group of the quantities, played clean: the rail to the row's kind, sweeps until full, the press, the stamp */
function cleanGroup(M, i) {
  M.select(i); const r = M.rows[i];
  M.setRail(M.lv === 3 ? (r.type === 'cart' ? 'cart' : r.type === 'garment' ? 'garment' : 'people') : r.type);
  if (M.lv === 2) M.setFrame(r.dir === 'in' ? 'small' : 'big');
  for (let k = 0; k < 6 && M.g.pits.length < 10; k++) { M.sweep(); for (const t of [...M.g.pits]) if (t.t !== r.type) M.unsettle(t.id); }
  M.press(1); return M.stamp();
}
function playKamut(M) { for (let n = 0; n < 40 && !M.done; n++) { const i = M.rows.findIndex((r) => r.filled < r.groups); if (i < 0) { if (M.splitDue) { M.split('chisel'); M.split('saw'); } continue; } cleanGroup(M, i); } return M.result(); }

test('kamut A: 6–9 loops a sheet, played clean = exact, 3 stars, perfect', () => {
  for (const r of ['sw', 's', 'e', 'n']) {
    const M = makeKamut({ lv: 1, region: r }), res = playKamut(M);
    assert.ok(M.done, r); assert.ok(M.loops >= 6 && M.loops <= 9, `${r} loops ${M.loops}`);
    assert.equal(res.q, 'exact'); assert.equal(res.stars, 3); assert.ok(res.perfect, r);
  }
});
test('kamut A: a token that does not fit jumps out (light), never settles; the press needs a full group; a short pull springs back', () => {
  const M = makeKamut({ lv: 1, region: 'sw' }); M.select(0); M.setRail('short');
  const e = M.sweep(); assert.equal(e.settled.length, 0); assert.ok(e.jumped.length > 0); assert.ok(M.dmg.light > 0);
  assert.equal(M.press(1), null, 'no press on an empty group');
  M.setRail('long'); M.sweep(); assert.equal(M.g.pits.length, 10);
  assert.equal(M.press(0.7), null); assert.equal(M.release().k, 'spring'); assert.equal(M.g.pressed, false);
  assert.equal(M.press(1).k, 'pressed'); assert.equal(M.stamp().k, 'stamped');
  assert.equal(M.rows[0].filled, 1);
});
test('kamut B: the wrong frame leaves a reddish mark (medium); three strokes scrape it, the tokens back; then it is pressed right', () => {
  const M = makeKamut({ lv: 2, region: 'sw' }); M.select(0); M.setRail('long'); M.sweep();
  M.setFrame('big');   // (row 0 is "in": taken → the small one)
  assert.equal(M.press(1).k, 'mark'); assert.equal(M.dmg.medium, 1); assert.equal(M.stamp(), null);
  M.scrape(); M.scrape(); assert.equal(M.scrape().k, 'scraped'); assert.equal(M.g.pits.length, 0);
  M.sweep(); M.setFrame('small'); assert.equal(M.press(1).k, 'pressed'); M.stamp();
  const res = playKamut(M); assert.equal(res.q, 'partial'); assert.ok(res.stars < 3);
});
test('kamut C: one global sheet of hundreds — 13 loops, the thousand, the priests split by two tools, the ten thousand; a priest among the craftsmen pressed = double count', () => {
  const M = makeKamut({ lv: 3, region: 'sw' });
  assert.equal(M.region, 'global'); assert.deepEqual(railOf(3, 'global'), ['cart', 'garment', 'people']);
  const res = playKamut(M);
  assert.equal(M.loops, 13); assert.ok(M.events.some((e) => e.k === 'tenThousand')); assert.ok(M.events.some((e) => e.k === 'thousand'));
  assert.equal(M.rows.find((r) => r.type === 'priest').split, 1); assert.equal(res.q, 'exact');
  const N = makeKamut({ lv: 3 }); const men = N.rows.findIndex((r) => r.type === 'man'); N.select(men); N.setRail('people');
  for (let k = 0; k < 4 && N.g.pits.length < 10; k++) N.sweep();
  if (N.g.pits.some((t) => t.t === 'priest')) { assert.equal(N.press(1).k, 'mark'); assert.equal(N.g.mark, 'double'); }
  else assert.fail('the tray brings a priest among the craftsmen');
  assert.equal(SHEETS.global.find((r) => r[0] === 'man')[1], 10000);
});

test('seker A: aim, level (lock after 0.8 s within the mark), seal — four stations; 40 for a lock with no more than one crossing', () => {
  const M = makeSeker({ lv: 1, region: 'sw' });
  for (let i = 0; i < 4; i++) {
    const s = M.cur(); M.aim(-s.yaw); assert.ok(s.aimed);
    M.leg(s.kT); for (let t = 0; t < 1; t += 0.1) M.step(0.1, true);
    assert.ok(s.locked, `station ${i}`); assert.equal(s.pts, 40); M.seal();
  }
  assert.ok(M.done); const r = M.result(); assert.equal(r.q, 'exact'); assert.equal(r.stars, 3); assert.equal(r.pts, r.max);
});
test('seker B: the wind swings the plumbs past the mark (no lock) until the channel is poured; the rope: the right knot exact, one late = partial', () => {
  const M = makeSeker({ lv: 2, region: 'sw', knots: [3, 4, 2] });
  let s = M.cur(); M.aim(-s.yaw); M.leg(s.kT); for (let t = 0; t < 3; t += 0.05) M.step(0.05, true);
  assert.equal(s.locked, false, 'the wind'); assert.ok(SEKER.sway > SEKER.mark);
  M.pour(); for (let t = 0; t < 1; t += 0.1) M.step(0.1, true); assert.ok(s.locked); M.seal();
  for (let i = 1; i < 4; i++) { s = M.cur(); M.aim(-s.yaw); M.leg(s.kT); for (let t = 0; t < 1; t += 0.1) M.step(0.1, true); M.seal(); }
  assert.equal(M.phase, 'depth');
  M.pull(3 * SEKER.knotDp + 1); assert.equal(M.cur().knots, 3); M.seal();
  M.pull(5 * SEKER.knotDp + 1); M.seal();   // (one late: 5 of 4)
  M.pull(2 * SEKER.knotDp + 1); M.seal();
  assert.ok(M.done); assert.equal(M.knotErr, 1); assert.equal(M.result().q, 'partial'); assert.equal(M.dmg.medium, 1);
});
test('seker C: the jug flows after 1.5 s, the drain to the right outlet; the loop open → yellow, the worst station measured again turns red', () => {
  const M = makeSeker({ lv: 3, region: 'sw', knots: [1, 1, 1], exits: { ids: ['o1', 'o2', 'o3'], ok: ['o3'] } });
  M.pour();
  for (let i = 0; i < 4; i++) { const s = M.cur(); M.aim(-s.yaw); M.leg(s.kT + (i === 1 ? 10 : 2) / (160 * SEKER.legGain)); for (let t = 0; t < 1; t += 0.1) M.step(0.1, true); assert.ok(s.locked); M.seal(); }   // (one locked 10 dp high, three 2: 16 in all, more than a mark)
  for (let j = 0; j < 3; j++) { M.pull(SEKER.knotDp + 1); M.seal(); }
  assert.equal(M.phase, 'drain'); for (let t = 0; t < 1.6; t += 0.1) M.jugHold(0.1); assert.ok(M.jug.flowed);
  M.drainTo('o3'); M.seal();
  assert.ok(M.loop.yellow, 'the loop is open'); const w = M.loop.wrong; assert.equal(w, 1);
  M.remeasure(w); const s = M.st[w]; assert.ok(s.red); M.leg(s.kT); for (let t = 0; t < 1; t += 0.1) M.step(0.1, true); M.seal();
  assert.ok(M.done, 'closed after the wrong one'); assert.equal(M.result().q, 'exact');
});

test('stage 0: the chain, the first readiness (four level-A sheets in the south-west), the levels after three 3-star sheets, the account', () => {
  const st = {}; const S = createS0(null, { regionOpen: () => false });
  assert.equal(S.unlocked('seker'), true); assert.equal(S.unlocked('gram'), false);
  S.finish('seker', 1, 'sw', { q: 'exact', stars: 3 }); assert.equal(S.unlocked('gram'), true); assert.equal(S.unlocked('kamut'), false);
  S.finish('gram', 1, 'sw', { q: 'partial', stars: 2 }); S.finish('kamut', 1, 'sw', { q: 'wrong', stars: 1 });
  assert.equal(S.ready(), false);
  const r = S.finish('ishur', 1, 'sw', { q: 'partial', stars: 2 }); assert.equal(r.ready, true); assert.deepEqual(r.gold, ['sw']);
  const d = S.debts('sw'); assert.equal(d.stakes, 1); assert.equal(d.rounds, 2); assert.equal(d.tie, 1);
  // mending a sheet erases its debt (§5)
  S.finish('kamut', 1, 'sw', { q: 'exact', stars: 3 }); assert.equal(S.debts('sw').rounds, 0);
  // the level: three 3-star sheets (a replay counts)
  S.finish('seker', 1, 'sw', { q: 'exact', stars: 3 }); assert.equal(S.levelOf('seker'), 1);
  const up = S.finish('seker', 1, 'sw', { q: 'exact', stars: 3 }); assert.equal(up.up, true); assert.equal(S.levelOf('seker'), 2);
  void st; assert.equal(PLAN0.length, 12);
});

import { makeGram, leafCoords, PLAN_SEGS, ELEV_SEGS, GRAM } from '../src/game/h140/m-gram.js';
function drawAll(M) { for (const s of M.need) { const [a, b] = s.split('-'); M.setAnchor(a); M.drop(b); } }
test('gram A: the plan lines locked in one pull each, the fold opens the elevation; exact, 3 stars, perfect', () => {
  const M = makeGram({ lv: 1 }); assert.equal(M.need.length, PLAN_SEGS(true).length);
  drawAll(M); assert.equal(M.phase, 'fold');
  assert.equal(M.fold(100), null, 'short'); M.fold(GRAM.fold); assert.ok(M.done);
  const r = M.result(); assert.equal(r.q, 'exact'); assert.equal(r.stars, 3); assert.ok(r.perfect); assert.equal(r.pts, r.max);
});
test('gram A: a pair not required creases once per pair (light), the line returns; four creases = wrong', () => {
  const M = makeGram({ lv: 1 }); M.setAnchor('c1');
  assert.equal(M.drop('p3').k, 'crease'); M.drop('p3'); assert.equal(M.creases.length, 1, 'the same pair: one crease');
  M.drop('d3'); M.drop('p2'); M.drop('d2'); assert.equal(M.quality(), 'wrong'); assert.equal(M.dmg.light, 4);
  assert.equal(M.drop(null).k, 'back');
  M.drop('c2'); assert.equal(M.pts, GRAM.pts.more, 'after wrong tries: 10');
});
test('gram B: the elevation lines (with fill) then the fold back; gram C: two folds, the view held at 30° for 0.8 s rises', () => {
  const B = makeGram({ lv: 2 }); assert.deepEqual(B.need, ELEV_SEGS(true)); drawAll(B); B.fold(130); assert.ok(B.done); assert.equal(B.result().stars, 3);
  const C = makeGram({ lv: 3 }); assert.equal(C.phase, 'fold'); C.fold(120); assert.equal(C.leaf, 'elev'); C.fold(120); assert.equal(C.phase, 'view');
  C.turnStart(); C.turn(28); assert.equal(C.view.deg, 30); for (let t = 0; t < 0.9; t += 0.1) C.step(0.1);
  assert.ok(C.done); assert.equal(C.result().pts, C.max);
  const pts = { c1: { x: 0, z: 0, y: 0 }, c2: { x: 10, z: 0, y: 1 }, inward: { x: 0, z: 1 } };
  for (const k of ['p1', 'p2', 'p3', 'p4', 'd1', 'd2', 'd3']) pts[k] = { x: 5, z: 3, y: 0.5 };
  const L = leafCoords(pts); assert.deepEqual(L.plan.c1, [0.1, 0.2 * 0.62]); assert.ok(Math.abs(L.plan.c2[0] - 0.9) < 1e-9);
});

import { makeIshur, capA, capC, ISHUR } from '../src/game/h140/m-ishur.js';
const hold = (M, v, s = 1) => { M.setLoad(v); for (let t = 0; t < s; t += 0.1) M.step(0.1); };
test('ishur A: the props table (§15.8.1), a missing peg a step down; 2&4 with pegs green = exact; 1&5 yellow = partial; 1&3 cracks, a free retry', () => {
  assert.equal(capA([2, 4], [true, true]), 110); assert.equal(capA([5, 1], [true, true]), 90); assert.equal(capA([1, 4], [true, true]), 75); assert.equal(capA([1, 3], [true, true]), 60);
  assert.equal(capA([2, 4], [true, false]), 90); assert.equal(capA([1, 3], [false, false]), 60);
  let M = makeIshur({ lv: 1 }); M.place(0, 2); M.place(1, 4); M.peg(0); M.peg(1);
  hold(M, 70); assert.ok(M.done); let r = M.result(); assert.equal(r.q, 'exact'); assert.equal(r.stars, 3); assert.ok(r.perfect);
  M = makeIshur({ lv: 1 }); M.place(0, 1); M.place(1, 5); M.peg(0); M.peg(1); hold(M, 70); r = M.result(); assert.equal(r.colors[0], 'yellow'); assert.equal(r.q, 'partial'); assert.ok(r.stars <= 2);
  M = makeIshur({ lv: 1 }); M.place(0, 1); M.place(1, 3); hold(M, 70); assert.equal(M.done, false); assert.equal(M.cracks, 1); assert.equal(M.load, 0, 'the load back');
  assert.equal(M.place(1, 5).k, 'placed'); M.peg(0); M.peg(1); hold(M, 72); assert.ok(M.done);
  M = makeIshur({ lv: 1 }); M.place(0, 2); M.place(1, 4); hold(M, 50, 3); assert.equal(M.done, false, 'stopping elsewhere is no result');
});
test('ishur B: the wall turned into the window and held → the waves; a lime pull on each half; the carving; always exact', () => {
  const M = makeIshur({ lv: 2 }); M.turnStart(); M.setTurn(40); M.step(1); assert.equal(M.waves, false);
  M.setTurn(66); for (let t = 0; t < 1; t += 0.1) M.step(0.1); assert.ok(M.waves);
  assert.equal(M.lime('stone', 100).k, 'limeShort'); M.lime('stone', ISHUR.lime); M.lime('gold', ISHUR.lime); M.carve();
  assert.ok(M.done); const r = M.result(); assert.equal(r.q, 'exact'); assert.equal(r.pts, r.max); assert.equal(r.stars, 3);
});
test('ishur C: the seam with two ties holds both tests green; one tie: the offset test red (partial); off the seam cracks and starts over', () => {
  assert.equal(capC('seam', 1, 'side'), 90); assert.equal(capC('seam', 1, 'offset'), 75); assert.equal(capC('left', 2, 'side'), 60);
  let M = makeIshur({ lv: 3 }); M.setTop('seam'); M.tie(0); M.tie(1); hold(M, 70); assert.equal(M.test(), 'offset'); hold(M, 70); assert.ok(M.done); assert.equal(M.result().q, 'exact');
  M = makeIshur({ lv: 3 }); M.setTop('seam'); M.tie(0); hold(M, 70); hold(M, 70); assert.deepEqual(M.result().colors, ['yellow', 'red']); assert.equal(M.result().q, 'partial');
  M = makeIshur({ lv: 3 }); M.setTop('left'); hold(M, 70); assert.equal(M.cracks, 1); assert.equal(M.ti, 0); M.setTop('seam'); M.tie(0); M.tie(1); hold(M, 70); hold(M, 70); assert.ok(M.done);
});
import { ELEV_PRE } from '../src/game/h140/m-gram.js';
test('gram B (review of build 140): the wall from its base up — the top before the heights creases, then the order holds', () => {
  const M = makeGram({ lv: 2 }); M.setAnchor('c1t'); const e = M.drop('c2t'); assert.equal(e.why, 'order'); assert.equal(M.creases.length, 1);
  assert.ok(ELEV_PRE['f1-f3']); drawAll(M); assert.equal(M.phase, 'fold'); assert.equal(M.quality(), 'exact');
});
test('ishur (review of build 140): C keeps the passed push while the arrangement stands; a change starts from the first; B: gold first slides (no points), then stone 20', () => {
  let M = makeIshur({ lv: 3 }); M.setTop('seam'); M.tie(0); hold(M, 70); assert.equal(M.test(), 'offset');
  hold(M, 80); assert.equal(M.cracks, 1); assert.equal(M.ti, 1, 'the push stays passed'); assert.equal(M.events.filter((e) => e.k === 'crack').pop().cause, 'ties');
  M.tie(1); assert.equal(M.ti, 0, 'a new tie: from the first test'); hold(M, 70); hold(M, 70); assert.ok(M.done); assert.equal(M.result().q, 'exact');
  M = makeIshur({ lv: 2 }); M.turnStart(); M.setTurn(70); for (let t = 0; t < 1; t += 0.1) M.step(0.1);
  M.lime('gold', ISHUR.lime); assert.equal(M.phase, 'lime'); const p = M.pts; M.lime('stone', ISHUR.lime); assert.equal(M.pts - p, ISHUR.pts.lime); M.carve(); assert.ok(M.done); assert.ok(M.result().pts < M.result().max);
});
