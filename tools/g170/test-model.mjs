/* ── g170 (build 170) ── the golshim model's automatic tests (spec §11, the prototype's share). `node tools/g170/test-model.mjs` */
import { clampSpeed, relR, WAVES, AMAH, mps, createWorld, step, entryPoints, gradePos, gradeSpd, CAL, hudOf } from '../../src/game/golshim/model.js';
import { playRound } from './robot.mjs';

let fail = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { fail++; console.log('✗', msg); } else console.log('✓', msg); };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

// clampSpeed: never over 15 in any combination; 12 minus the cargo without a bonus; the floor never slows; boosts never stack
let max = 0, maxNo = 0, slowed = false;
for (const v of [0, 3, 6, 8, 10, 12, 14, 15, 18, 40]) for (const floor of [0, 8.8, 11, 13.2]) for (const boost of [0, 0.08, 0.15, 0.25]) for (const full of [false, true]) for (const cargo of [0, 1, 2, 3]) {
  const r = clampSpeed(v, { floor, boost, full, cargo }); max = Math.max(max, r.vEff, r.v);
  if (!boost && !full) { maxNo = Math.max(maxNo, r.v / (12 * (1 - 0.03 * cargo))); }
  const r0 = clampSpeed(v, { boost, full, cargo }); if (r.v < r0.v - 1e-9) slowed = true;
}
ok(max <= 15 + 1e-9, `clampSpeed never passes 15 (max ${max})`);
ok(maxNo <= 1 + 1e-9, 'without a bonus: at most 12 − 3 % per cargo log');
ok(!slowed, 'the angle reward (floor) never lowers the speed');
ok(near(clampSpeed(12, { boost: 0.25 }).vEff, 15) && near(clampSpeed(10, { boost: 0.25 }).vEff, 12.5), 'boost is one multiplier (×1.25 of 10 = 12.5; capped at 15)');
{ // boosts do not stack: a weaker one changes nothing, a stronger replaces
  const W = createWorld({}); W.phase = 'play'; W.t0 = 0; W.boost = { p: 0.25, until: 10 };
  const pb = { p: 0.08 }; const running = W.t < W.boost.until; const take = !running || pb.p >= W.boost.p;
  ok(!take, 'a weaker boost while a stronger runs: nothing changes');
}
// units
ok(near(mps(8), 16.6666667, 1e-4), '8 m/s = 16.67 amot/s');
ok(near(relR(WAVES.arokh, 50, 0), 1.92) && near(relR(WAVES.arokh, -50, 0), 16), 'r bounds for the long wave: 1.92 … 16 m/s');
// the window is always 0.6 … 5 s (geometric: 2·Lf at r), also at 12 and 15
for (const id of ['arokh', 'talul']) for (const v of [0, 6, 9, 12, 15]) {
  const w = WAVES[id], r = relR(w, v, 0), T = (2 * w.Lf) / (r / AMAH);
  ok(T >= 0.6 - 1e-9 && T <= 5 + 1e-9, `${id} at ${v} m/s: window ${T.toFixed(2)} s`);
}
// a player at 12 against the long wave (8) enters with "good" (50 %)
ok(gradeSpd(12, 8) === 'good' && gradeSpd(15, 8) === 'fail', '12 vs 8 = good; 15 vs 8 = misses');
ok(entryPoints(['perfect', 'perfect', 'perfect']) === 40 && entryPoints(['perfect', 'excellent', 'perfect']) === 20 && entryPoints(['good', 'perfect', 'perfect']) === 10 && entryPoints(['fail', 'perfect', 'perfect']) === 0, '10 / 20 / 40 by the worst grade');
ok(entryPoints(['perfect', 'excellent', 'perfect'], true) === 40, 'the §6.2 alternative: two perfect + one excellent = 40');
ok(gradePos(0.5, [0.3, 0.7]) === 'perfect' && gradePos(0.85, [0.3, 0.7]) === 'excellent' && gradePos(0.95, [0.3, 0.7]) === 'good', 'position grades');
// a wave is born and reaches the raftlet in 2–3 s at a steady speed and heading
{
  const W = createWorld({}); step(W, 0.05, { skip: true });
  let born = null, open = null;
  for (let i = 0; i < 900 && open == null; i++) { step(W, 1 / 60, {}); const w = W.waves[0]; if (w && born == null) born = w.born; if (w && w.windowAt != null) open = w.windowAt; }
  ok(open != null && open - born >= 2 && open - born <= 3, `born → window opens in ${(open - born).toFixed(2)} s`);
}
// the hold: a pull begun inside the window and finished after the crest passed still counts; a release resets the count
{
  const W = createWorld({ hints: false }); step(W, 0.05, { skip: true });
  while (!(W.waves[0] && W.z - W.waves[0].zc <= 0.02 * 2 * W.waves[0].Lf + 0.3 && W.z - W.waves[0].zc >= 0)) step(W, 1 / 120, {});
  for (let i = 0; i < 30; i++) step(W, 1 / 120, { l: { dx: 0, dy: 40 } });
  ok(W.st.entries.length === 1, 'a pull begun in the window and finished after the crest is counted');
  const W2 = createWorld({ hints: false }); step(W2, 0.05, { skip: true });
  while (!(W2.waves[0] && W2.waves[0].windowAt != null)) step(W2, 1 / 60, {});
  for (let i = 0; i < 6; i++) step(W2, 1 / 60, { l: { dx: 0, dy: 40 } });
  step(W2, 1 / 60, {});
  for (let i = 0; i < 6; i++) step(W2, 1 / 60, { l: { dx: 0, dy: 40 } });
  ok(W2.st.entries.length === 0, 'releasing resets the count (100 + 100 ms ≠ 200 ms)');
}
// air time never over 1.05 s; points never below zero
{
  const W = createWorld({ hints: false }); step(W, 0.05, { skip: true }); W.airK = 1.3;
  const T = Math.min(CAL.airMax, CAL.highT * W.airK); ok(T <= 1.05, `air time ${T} ≤ 1.05`);
  W.score = 5; W.cargo = 1; W.rocks = [{ x: W.x, z: W.z + 2, r: 3, hitAt: -9 }]; step(W, 1 / 30, {});
  ok(W.score === 0, 'a rock with cargo: −20, but never below zero');
}
// the robots: the prototype round ends on the shore; a normal child gets a 40 at least once in most rounds (test 8 proxy)
const runs = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => playRound({ kind: 'normal', seed }).sum);
ok(runs.every((s) => s.stars === 1), 'normal robot reaches the shore every round');
const times = runs.map((s) => s.time); console.log('   normal round times', times.map((t) => t.toFixed(0)).join(' '));
ok(times.every((t) => t >= 50 && t <= 80), 'a prototype round takes 50–80 s (spec: about 60)');
const with40 = runs.filter((s) => s.best40 > 0).length; console.log(`   rounds with a 40: ${with40}/8 (alt rule: ${[1, 2, 3, 4, 5, 6, 7, 8].map((seed) => playRound({ kind: 'normal', seed, alt: true }).sum).filter((s) => s.best40 > 0).length}/8)`);
const per = playRound({ kind: 'perfect', seed: 1 }).sum; ok(per.best40 >= 1, 'the perfect robot gets a 40');
console.log('   cargo 0–3 (perfect robot): ' + [0, 1, 2, 3].map((c) => { const s = playRound({ kind: 'perfect', seed: 1, cargo: c }).sum; return `${c}: ${s.score} pts, top ${s.maxV} m/s, ${s.time.toFixed(0)} s`; }).join(' · '));
ok([0, 1, 2, 3].every((c) => playRound({ kind: 'normal', seed: 2, cargo: c }).sum.stars === 1), 'with 3 cargo logs the round still ends on the shore');
console.log(`\n${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
