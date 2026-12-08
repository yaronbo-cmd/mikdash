// build 139 — the new stage 01's four minigames against docs/specs/shlav-01-he.md v6 §12 (the numbers the spec fixes)
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBkia, BKIA } from '../src/game/h139/m-bkia.js';
import { makeHovala, HOV } from '../src/game/h139/m-hovala.js';
import { makeChoma, solvable, CHOMA, jointsOf, boundTo } from '../src/game/h139/m-choma.js';
import { makeMiluy, MIL, channelShape, limitAt, exitsOf } from '../src/game/h139/m-miluy.js';
import { BOOK } from '../src/game/world/grid.js';

test('BOOK.s01.site: the 16 stations of §5, inside the Mount, every minigame in its regions', () => {
  const S = BOOK.s01.site, V7 = (e) => /:(steps|wagons|pile|crane|pit|weep|fork)$/.test(e.id);   // build 165 (spec v7 §8) added 15 stations; the 16 of v6 §5 stay
  assert.equal(S.entries.filter((e) => !V7(e)).length, 16); assert.equal(S.entries.filter(V7).length, 15);
  for (const e of S.entries) { assert.ok(e.x >= -300 && e.x <= 277 && e.z >= -480 && e.z <= 400, e.id); assert.ok(e.label && e.src, e.id); }
  const by = (k) => S.entries.filter((e) => e.kind === k).map((e) => e.id).sort();
  assert.deepEqual(by('bkia'), ['e:rock', 'n:rock', 'sw:rock']); assert.deepEqual(by('choma'), ['e:wall', 's:wall', 'sw:wall']); assert.deepEqual(by('miluy'), ['e:fill', 's:fill', 'sw:fill']);
});

test('the wall: every row of the stock table is solvable with the carry-over (§12.3: a unit test that fails if the table loses its solution)', () => {
  const T = CHOMA.rows;
  const faces = {
    A: { len: T[1].len, from: [0, 0, 0], stock: T[1].stock }, 'B face A': T[2].A, 'B face B': T[2].B,
    'C and every 16': { len: T[3].len, from: [0, 0, 0, 0], stock: T[3].stock }, 'south-west 8': { len: T.sw8.len, from: T.sw8.len.map(() => 0), stock: T.sw8.stock },
  };
  for (const [n, f] of Object.entries(faces)) {
    const sol = solvable(f); assert.ok(sol, n);
    // every joint of every course bound to the course below
    for (let c = 1; c < sol.length; c++) for (const j of jointsOf(sol[c])) assert.ok(boundTo(j, jointsOf(sol[c - 1])), `${n} course ${c + 1} joint ${j}`);
  }
  // the spec's example for level A: joints at 3, 6, 8, 10 and above them at 2, 5, 7, 9 are all bound
  assert.ok([2, 5, 7, 9].every((x) => boundTo(x, [3, 6, 8, 10])));
  // and a table with no solution fails the check
  assert.equal(solvable({ len: [12, 12], from: [0, 0], stock: [[4, 0], [0, 6]] }), null);
});

test('the wall: open joints, three stacked slip the course (medium), the long stone\'s narrower window, undo', () => {
  const M = makeChoma({ lv: 1 });
  // course 1: 3 3 2 2 2 → joints 3, 6, 8, 10 (all bound on the foundation)
  for (const len of [3, 3, 2, 2, 2]) { M.pick(len); assert.equal(M.land(0, 0).k !== 'crooked', true); }
  assert.equal(M.course, 1);
  M.pick(3); assert.equal(M.land(0.35, 0).k, 'crooked');   // the long: 0.3 unit
  M.land(0.1, 0.8); assert.equal(M.held.crooked, 2);           // too fast sideways
  const third = M.land(0.5, 0); assert.equal(third.k, 'laid'); assert.equal(third.scratched, true);   // the third crooked landing: a scratch (light), laid
  assert.equal(M.dmg.light, 1);
  // a joint over a joint is open
  const M2 = makeChoma({ lv: 1 }); for (const len of [3, 3, 2, 2, 2]) { M2.pick(len); M2.land(0, 0); }
  M2.pick(3); M2.land(0, 0); assert.equal(M2.row()[0].joint.bound, false);
  M2.undo(); assert.equal(M2.row().length, 0); assert.equal(M2.heap.A.l, 3 + 0);
});

test('the rock: taps 30/60/90/120, the blow\'s band (80% less 5 per wedge in range; widths 40/32/26 dp, the north 4 less), the outcomes', () => {
  const M = makeBkia({ lv: 1, region: 'sw', seed: 3 });
  M.setAngle(M.grain + 4); M.release(); assert.equal(M.forecast().grade, 'perfect');
  for (let i = 0; i < 3; i++) { M.place(i); M.tap(i); M.tap(i); }
  assert.equal(M.nIn(), 3); const B = M.band(); assert.ok(Math.abs(B.centre - 0.65) < 1e-9); assert.ok(Math.abs(B.w - 40 / 160) < 1e-9);
  assert.equal(M.blow(B.lo - 0.05).k, 'weak');
  M.blow(B.centre); assert.equal(M.split.kind, 'clean'); const r = M.result(); assert.equal(r.pts, 20 + 30 + 20 + 40); assert.equal(r.stars, 3);
  const N = makeBkia({ lv: 1, region: 'n', seed: 1 }); N.setAngle(N.grain); N.release(); for (let i = 0; i < 5; i++) N.place(i);
  assert.equal(N.nW, 5); assert.ok(Math.abs(N.band().w - 36 / 160) < 1e-9);
  N.tap(0); N.tap(0); N.tap(0); assert.equal(N.tap(0).k, 'chip'); assert.equal(N.dmg.light, 1);
  // over the band: deviates (medium)
  const O = makeBkia({ lv: 1, seed: 2 }); O.setAngle(O.grain); O.release(); for (let i = 0; i < 3; i++) { O.place(i); O.tap(i); O.tap(i); } O.blow(1); assert.equal(O.split.kind, 'deviated'); assert.equal(O.dmg.medium, 1);
});

test('the rock B/C: the weak point appears after 6 s on the grain, the bellows move it (≤ 8 dp/s), the water\'s distances; C fire before the wedges forks', () => {
  const M = makeBkia({ lv: 2, seed: 5 }); M.setAngle(M.grain); M.release(); M.light(0);
  for (let t = 0; t < 5.9; t += 0.1) M.step(0.1); assert.equal(M.weak, null); M.step(0.2); assert.ok(M.weak);
  const u0 = M.weak.u; const g = (M.grain * Math.PI) / 180; M.step(1, { x: 160 * Math.cos(g), y: 160 * Math.sin(g) }); assert.ok(Math.abs(M.weak.u - u0 - 8) < 1e-6 || M.weak.u === M.span);
  M.pour(97); assert.equal(M.split.kind, 'crater'); assert.equal(M.dmg.medium, 1);
  const C = makeBkia({ lv: 3, seed: 5 }); C.setAngle(C.grain); C.release(); C.place(0); C.light(1); assert.equal(C.split.kind, 'fork'); assert.equal(C.dmg.medium, 1);
});

test('the road: the tension (A full brake at 1.5 = 90%, at 2.0 = 110%; C at 1.5 = 110%), locking, the roller cycle, the thump, the stop', () => {
  const M = makeHovala({ lv: 1 }); M.attach(); M.setBrake(0.01);
  M.v = 1.5; M.brake = 1; M.step(0.0001); assert.ok(Math.abs(M.tension - 90) < 0.5);
  M.v = 2.0; M.brake = 1; M.step(0.0001); assert.ok(Math.abs(M.tension - 110) < 0.5);
  const C = makeHovala({ lv: 3 }); C.attach(); C.setBrake(0.5); C.v = 1.5; C.brake = 1; C.step(0.0001); assert.ok(Math.abs(C.tension - 110) < 0.5);
  // the cycle: run to 12, the rear roller comes back; not stopping = a thump after one amah
  // (level A has no roller cycle since the rule-67 review of build 139: the brake and the rope only)
  const A1 = makeHovala({ lv: 1 }); A1.attach(); A1.setBrake(0.2);
  for (let i = 0; i < 1200 && A1.s < 30; i++) { A1.setBrake(A1.v > 1.0 ? 0.6 : 0.05); A1.step(0.05); }
  assert.ok(A1.s >= 30); assert.ok(!A1.events.some((e) => e.k === 'out' || e.k === 'thump')); assert.equal(A1.rollers.length, 4);
  const R = makeHovala({ lv: 2 }); R.attach(); R.setBrake(0.2);
  let guard = 0; while (!R.events.some((e) => e.k === 'thump') && guard++ < 4000) { R.setBrake(R.v > 1.0 ? 0.6 : 0.05); R.step(0.05); }
  assert.ok(R.events.some((e) => e.k === 'out')); assert.ok(R.events.some((e) => e.k === 'thump')); assert.equal(R.rollers[0].hp, 2);
  assert.ok(R.locked); assert.equal(R.placeRoller().k, 'roller'); assert.equal(R.rollers.length, 4);
  // the balance target: 50% + the signed bend × 1.5%, within 30..70
  assert.equal(C.balTarget(0), 0.5); assert.ok(Math.abs(C.balTarget(70) - 0.89) > 0.1 && C.balTarget(70) === 0.7); assert.ok(Math.abs(C.balTarget(30) - 0.2) > 0 && C.balTarget(30) === 0.3);
});

test('the fill: thickness grades, one pass vs two, the pocket, the oxen sink a pocketed column; the lean (sw 1.5 / 2.5)', () => {
  assert.deepEqual([0.4, 0.6, 1.0, 1.3, 1.7].map((t) => makeMiluy({}).grade(t)), ['little', 'thin', 'good', 'thick', 'pocket']);
  const M = makeMiluy({ lv: 1, region: 'sw' });
  M.send(0); M.step(3.01); M.hold(true); M.step(2.0); M.hold(false); assert.ok(Math.abs(M.cols[0].layer - 1.0) < 1e-6);
  M.pass(0); assert.equal(M.pts, 30);
  M.hold(true); M.step(3.6); M.hold(false); M.pass(0); assert.ok(M.cols[0].cells[0].pocket > 0.2);   // 1.8: a pocket stays
  const B = makeMiluy({ lv: 2, region: 'sw' }); B.send(0); B.step(3.01); B.hold(true); for (let i = 0; i < 31; i++) B.step(0.1); assert.equal(B.leanLevel, 'warn');
  for (let i = 0; i < 20; i++) B.step(0.1); assert.equal(B.dmg.medium, 1);
});

test('the channel: the rule (each segment down ≥ 0.15), the east\'s rock — exactly 13 solutions in single and double steps', () => {
  assert.deepEqual(channelShape([0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5]), new Array(8).fill('down'));
  assert.deepEqual(channelShape([0.75, 0.75, 1, 0.9]).slice(0, 4), ['down', 'flat', 'down', 'up']);
  const pit = exitsOf('e')[0]; let n = 0;
  (function go(i, d) { if (i === 8) { n++; return; } for (const st of [1, 2]) { const nd = d + st * MIL.step; if (nd > limitAt('e', pit, i) + 1e-9) continue; go(i + 1, nd); } })(0, MIL.d0);
  assert.equal(n, 13);
  const M = makeMiluy({ lv: 3, region: 'e' }); M.choose('pit'); assert.equal(M.setDepth(2, 1).d, 1.25); assert.equal(M.setDepth(2, 1).rock, true);
  [0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5].forEach((d, i) => M.setDepth(i, (d - 0.5) / 2.5)); assert.equal(M.rainNow().result, 'good'); assert.equal(M.pts, 40);
  const W = makeMiluy({ lv: 3, region: 'sw' }); W.choose('wall'); for (let i = 0; i < 8; i++) W.setDepth(i, (i + 1) / 10); assert.equal(W.rainNow().result, 'wall'); assert.equal(W.dmg.medium, 1);
});
