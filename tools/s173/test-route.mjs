// build 173 stage 2: the route, the jumps and the bucket chain (pure). node tools/s173/test-route.mjs
import * as R from '../../src/game/sod/route.js';
import { createChain, gradeOf, BCAL } from '../../src/game/sod/buckets.js';
import { freshSod } from '../../src/game/sod/model.js';
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

// the ground
ok(R.groundAt(0, -100) === 0, 'Mount 0'); ok(R.groundAt(121, -40) === 6, 'court 6'); ok(near(R.groundAt(146.5, 0), 3), 'ramp half');
ok(R.groundAt(-283.5, -20) === -0.5, 'first step'); ok(R.groundAt(-297.9, -20) === -6, 'last step'); ok(R.groundAt(-299, -20) === -6, 'landing');
ok(R.groundAt(-285, -25) === 0, 'beside the passage: the Mount');
// the route
const r = R.buildRoute();
ok(r.len > 690 && r.len < 720, 'route length ' + r.len.toFixed(1));
ok(r.at[9] - r.at[1] > 660 && r.at[9] - r.at[1] < 690, 'door to gate ≈ 675');
for (let k = 1; k < 9; k++) ok(r.at[k] < r.at[k + 1], 'points in order ' + k);
const p = r.pts.find((q) => q.x < -290 && q.x > -291); ok(p && p.y < -2.5, 'the line goes down the steps');
ok(R.segOf(r, r.at[4] + 5) === 4 && R.segOf(r, 0) === 0, 'segOf');
ok(R.lightsOf(r, r.at[4]) === 0 && R.lightsOf(r, r.at[4] + 31) === 1 && R.lightsOf(r, r.at[6]) === 13, 'lights on the north side');
ok(R.aheadOf(r, r.at[4] + 50) === 30 && R.aheadOf(r, r.at[2]) === 10, 'lit ahead 10 / 30');
const st = freshSod(); st.bowed = true;
ok(R.capOf(r, st, false) === r.at[4], 'cap at jump1'); st.jump1 = true; ok(R.capOf(r, st, false) === r.at[7], 'cap at jump2'); st.jump2 = true;
ok(R.capOf(r, st, false) === r.at[8] + 5, 'cap at the roof without torch'); ok(R.capOf(r, st, true) === r.len, 'torch: to the gate');
const pr = R.project(r, -100, -95); ok(near(pr.s, r.at[5], 2.5) && pr.d < 2.5, 'project');
// the jumps: every piece on its plane and inside its surface
for (const j of [1, 2]) {
  const segs = R.jumpSegs(j); ok(segs.every(Boolean), 'jump ' + j + ': every surface is cut');
  for (const sg of segs) if (sg) { ok(Math.abs(R.planeDist(j, sg.a)) < 1e-6 && Math.abs(R.planeDist(j, sg.b)) < 1e-6, 'on the plane ' + sg.name); ok(Math.hypot(...sg.a.map((v, i) => v - sg.b[i])) > 0.8, 'not a dot ' + sg.name); }
}
const s1 = R.jumpSegs(1); ok(Math.max(s1[0].a[2], s1[0].b[2]) < -91.5, 'jump 1 floor piece outside the soreg');
ok(s1[1].a[0] > 0 && s1[1].b[0] < 150, 'jump 1 wall piece on the wall');
// the buckets
ok(gradeOf(0.5, false) === 0 && gradeOf(0.6, false) === 20 && gradeOf(0.8, false) === 40 && gradeOf(0.92, false) === 20 && gradeOf(0.96, false) === 10 && gradeOf(0.88, false) === 40 && gradeOf(0.8, true) === 10, 'grades');
{ const C = createChain(1, { rnd: () => 0.1 }); let t = 0; while (C.fill < 0.8 && t < 5) { C.step(0.02, true); t += 0.02; }
  ok(near(t, 1.6, 0.05), 'level 1 fills to the line in 1.6 s'); C.step(0.02, false);
  while (C.hand.phase !== 'open') C.step(0.02, false);
  ok(C.swipe(-60, 0.5) === 'exact' && C.grades[0] === 40 && C.streak === 1, 'exact on the open hand'); }
{ const C = createChain(1); C.fill = 0.8; while (C.hand.phase !== 'ext') C.step(0.02, false); ok(C.swipe(-60, 0.5) === 'early' && C.grades[0] === 20, 'early: one grade down'); }
{ const C = createChain(1); C.fill = 0.8; while (C.hand.phase !== 'ret') C.step(0.02, false); ok(C.swipe(-60, 0.5) === 'late' && C.waiting && C.streak === 0, 'late: waits');
  let g = 0; for (let i = 0; i < 200 && !C.grades.length; i++) C.step(0.02, false); ok(C.grades[0] === 40, 'late: taken at the next open hand, no grade lost'); }
{ const C = createChain(1); C.fill = 0.8; while (C.hand.phase !== 'open') C.step(0.02, false); C.swipe(-60, 2.2); ok(C.grades[0] === 20, 'slosh: one grade down'); }
{ const C = createChain(1); C.fill = 0.4; ok(C.swipe(-60, 0.5) === 'notready' && C.idx === 0, 'not ready under 55%'); ok(C.swipe(-10, 0.5) === null, 'a short swipe is nothing'); }
{ const C = createChain(1); for (let i = 0; i < 120; i++) C.step(0.02, true); ok(C.spilled && C.fill === 1, 'holding too long spills'); }
{ const C = createChain(3, { rnd: () => 0.2 }); let told = false, guard = 0;
  while (!C.done && guard++ < 20000) { const ev = C.step(0.01, C.fill < 0.8); if (ev.some((e) => e.ev === 'tell')) told = true; if (C.fill >= 0.8 && C.hand.phase === 'open') C.swipe(-60, 0.4); }
  ok(C.done && C.total === 9 && told && C.changed && C.perfect, 'level 3: 9 buckets, one told change, perfect play'); }
console.log(`${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
