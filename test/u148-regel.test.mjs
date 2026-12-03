// ── u148 ── test/u148-regel.test.mjs — "עולה הרגל" without a browser (spec gal-3 §6.1 "ריצה", items 1–12, and the rules of §3).
//   node --test test/u148-regel.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/ulam/regel/model.js';
import { PIECE, labCourse, placeChunk, buildCourse, makeBuilder, CHUNK, ITEM_IDS, COMBO_IDS, vAt, endlessGap, laneX, OPEN, END_EMPTY, SHEEP, JAR, comboPlan, COMBO_GAP, fair } from '../src/game/ulam/regel/chunks.js';
import { LEVELS, BASE, CAL, ENDLESS_TARGETS, goalsOf, featuresOf } from '../src/game/ulam/regel/levels.js';
import { playBot } from '../src/game/ulam/regel/bot.js';
import { REGEL } from '../src/game/ulam/regel/index.js';

const DT = M.DT;
/** a hand-made run at a constant speed v */
const lab = (pieces = {}, v = 10) => { const len = pieces.len || 40; return M.makeRun({ len, v0: v, vmax: v, a: 0, u: 4, G: 1, P: 2, course: labCourse({ ...pieces, len }) }); };
const steps = (R, n) => { const ev = []; for (let i = 0; i < n && !R.over; i++) ev.push(...M.stepRun(R)); return ev; };
const until = (R, f, max = 5000) => { for (let i = 0; i < max && !R.over; i++) { const ev = M.stepRun(R); if (f(R, ev)) return ev; } return null; };
const { low, high, cart, ramp, fruit, item } = PIECE;

// ── (1) the jump, the shoes, a cart's front, PS, the items' metres
test('(1) jump: top 1.35 m after 0.30 s, 0.60 s in the air; with the shoes 2.604 m and 0.833 s (±0.02)', () => {
  for (const [shoes, top, air] of [[false, 1.35, 0.6], [true, 12.5 * 12.5 / 60, 12.5 / 15]]) {
    const R = lab();
    if (shoes) R.shoesTo = 1e9;
    M.act(R, 'U');
    let maxY = 0, tTop = 0, tLand = 0;
    for (let i = 1; i < 200; i++) {
      const ev = M.stepRun(R);
      if (R.Y > maxY) { maxY = R.Y; tTop = i * DT; }
      if (ev.some((e) => e.k === 'land')) { tLand = i * DT; break; }
    }
    assert.ok(Math.abs(maxY - top) <= 0.02, `top ${maxY} vs ${top}`);
    assert.ok(Math.abs(tTop - (shoes ? 12.5 : 9) / 30) <= DT + 1e-9, `peak at ${tTop}`);
    assert.ok(Math.abs(tLand - air) <= 0.02, `air ${tLand} vs ${air}`);
  }
  assert.ok(Math.abs(12.5 * 12.5 / 60 - 2.604) < 0.001);
});
test('(1) a cart\'s front: feet under 2.0 when the front reaches it = a crash; at 2.0 or more = a landing on the roof', () => {
  let crashes = 0, roofs = 0;
  for (let s = 0; s < 70; s++) {
    const R = lab({ obs: [cart(1, 30, 50)], len: 80 });
    R.shoesTo = 1e9;
    let at = null;
    for (let i = 0; i < 600 && !R.over; i++) {
      if (R.step === 120 + s) M.act(R, 'U');
      M.stepRun(R);
      if (at === null && R.d + 0.3 > 30.15) at = { Y: R.Y, over: R.over };
      if (R.d > 52) break;
    }
    const crashed = R.over === 'fail';
    assert.equal(crashed, at.Y < 2.0 - 1e-9, `jump at step ${120 + s}: feet ${at.Y} at the front, crashed ${crashed}`);
    if (crashed) { crashes++; assert.equal(R.failKind, 'front'); } else roofs++;
  }
  assert.ok(crashes > 10 && roofs > 3, `both cases met (${crashes} crashes, ${roofs} roofs)`);
  // a plain jump (top 1.35) never reaches a roof
  for (let s = 0; s < 40; s++) {
    const R = lab({ obs: [cart(1, 30, 50)], len: 80 });
    for (let i = 0; i < 400 && !R.over; i++) { if (R.step === 120 + s) M.act(R, 'U'); M.stepRun(R); }
    assert.equal(R.over, 'fail');
  }
});
test('(1) PS can be passed without the shoes in the free lane k\'\' (and k\'\' has no fruit)', () => {
  for (const k of [0, 1, 2]) {
    const others = [0, 1, 2].filter((x) => x !== k);
    for (const sb of [0, 1]) {
      const k1 = others[sb], k2 = others[1 - sb];
      const ch = placeChunk('PS', k, k1, k2, 20, { v: 12 });
      assert.ok(ch.fruits.every((f) => f.lane !== k2), 'no fruit in k\'\'');
      const R = lab({ obs: ch.obs, len: 120 }, 12);
      R.lane = k2; R.X = laneX(k2); R.from = k2;
      steps(R, 600);
      assert.equal(R.over, 'win'); assert.equal(R.stumbles, 0);
    }
  }
});
test('(1) an item ends at d_pick + 150, also in the air and in a stumble; a second pick starts the 150 again', () => {
  // shoes at z 5; a jump that is in the air at d_pick + 150; then a stumble on a cart in lane 0 around 300
  const R = lab({ items: [item('shoes', 1, 5), item('shoes', 1, 220)], obs: [cart(0, 280, 330)], len: 400 });
  until(R, (r) => r.shoesTo > 0);
  const pick = R.shoesAt;
  assert.ok(Math.abs(R.shoesTo - (pick + 150)) < 1e-9);
  until(R, (r) => r.d >= pick + 150 - 3);
  M.act(R, 'U');
  let sawOn = false, sawOff = false;
  for (let i = 0; i < 30; i++) {
    M.stepRun(R);
    if (R.air) { if (R.d < pick + 150) { assert.ok(M.shoesOn(R)); sawOn = true; } else { assert.ok(!M.shoesOn(R)); sawOff = true; } }
  }
  assert.ok(sawOn && sawOff, 'the shoes ran out in the air');
  // the second pick: 150 from the new pick (not added to what was left)
  until(R, (r) => r.shoesAt > 200);
  const p2 = R.shoesAt;
  assert.ok(Math.abs(R.shoesTo - (p2 + 150)) < 1e-9);
  // a stumble near the end: the count still goes by d
  until(R, (r) => r.d >= 290);
  M.act(R, 'L');
  const ev = until(R, (r, e) => e.some((x) => x.k === 'stumble'), 60);
  assert.ok(ev, 'stumbled');
  for (let i = 0; i < 30; i++) { M.stepRun(R); assert.equal(M.shoesOn(R), R.d < p2 + 150); }
  // the item's metres are d: re-picking while on resets
  const Q = lab({ items: [item('magnet', 1, 5), item('magnet', 1, 50)], len: 100 });
  until(Q, (r) => r.magnetAt > 40);
  assert.ok(Math.abs(Q.magnetTo - (Q.magnetAt + 150)) < 1e-9 && Q.magnetAt > 49);
});

// ── (2) the lane change and the one-action buffer
test('(2) a lane change takes 0.16 s (12.5 m/s); a second action waits in the buffer, a third replaces it', () => {
  const R = lab();
  M.act(R, 'L');
  let n = 0; while (R.X !== -2 && n < 30) { M.stepRun(R); n++; }
  assert.ok(n * DT >= 0.16 - 1e-9 && n * DT <= 0.16 + DT, `${n} steps`);
  // L, then U (kept), then R (replaces U): after the change, R runs; no jump
  const Q = lab();
  M.act(Q, 'L'); M.stepRun(Q); M.act(Q, 'U'); M.act(Q, 'R');
  assert.equal(Q.buf, 'R');
  const ev = steps(Q, 12);
  assert.ok(!ev.some((e) => e.k === 'jump'));
  assert.equal(Q.lane, 1);
  // L then U: the jump comes at the end of the change
  const P = lab();
  M.act(P, 'L'); M.act(P, 'U');
  const e2 = steps(P, 12);
  const iDone = e2.findIndex((e) => e.k === 'laneDone'), iJump = e2.findIndex((e) => e.k === 'jump');
  assert.ok(iDone >= 0 && iJump > iDone);
});

// ── (3) front and side
test('(3) a front hit (the z overlap starts now) ends the run; a side hit (z overlap already there, X starts now) is a stumble', () => {
  const R = lab({ obs: [low(1, 20)] });
  until(R, () => false, 300);
  assert.equal(R.over, 'fail'); assert.equal(R.failKind, 'front');
  const Q = lab({ obs: [cart(0, 10, 60)], len: 80 });
  until(Q, (r) => r.d > 30);
  M.act(Q, 'L');
  const ev = until(Q, (r, e) => e.some((x) => x.k === 'stumble'), 30);
  assert.ok(ev); assert.equal(Q.over, null); assert.equal(Q.lane, 1, 'back to the lane it came from');
  // a sheep that walks into the runner's lane while the runner is beside it: a stumble (the obstacle moved, §3.12 ב); here it
  // starts when it will reach the middle lane just as the runner is level with it
  const sh = PIECE.sheep(0, 60); sh.trig = 57.4;
  const S = lab({ obs: [sh], len: 80 }, 4);
  const se = until(S, (r, e) => e.some((x) => x.k === 'stumble' || x.k === 'crash'), 1200);
  assert.ok(se && se.some((x) => x.k === 'stumble'), 'the sheep made it stumble');
  assert.equal(S.over, null, 'no crash: a stumble');
  // … and the same with the feet above 0.9 m: nothing
  const sh2 = PIECE.sheep(0, 60); sh2.trig = 57.9;
  const S2 = lab({ obs: [sh2], len: 80 }, 4);
  until(S2, (r) => r.d >= 59.1); M.act(S2, 'U');
  until(S2, () => false, 1200);
  assert.equal(S2.stumbles, 0); assert.equal(S2.over, 'win');
});
test('(3) an X overlap of exactly 0.25 m is no hit; more than 0.25 is', () => {
  const at = (X) => { const o = low(1, 20); o.X = X; const R = lab({ obs: [o] }); until(R, () => false, 300); return R.over; };
  assert.equal(at(0.85), 'win', '0.35 + 0.75 − 0.85 = 0.25: no hit');
  assert.equal(at(-0.85), 'win');
  assert.equal(at(0.84), 'fail', '0.26: a hit');
  // a runner in the middle of a lane never touches a neighbour lane's obstacle
  const R = lab({ obs: [low(0, 20), cart(2, 30, 60), high(0, 70)], len: 90 }); until(R, () => false, 3000);
  assert.equal(R.over, 'win');
});

// ── (4) the stumble
test('(4) a stumble costs 5 fruits (or all there are); a second one within 80 m fails, at 80.01 m it does not', () => {
  const mk = () => { const R = lab({ obs: [cart(0, 10, 60), cart(0, 62, 400)], len: 500 }); R.fruits = 7; return R; };   // (each obstacle makes one event at most)
  const R = mk();
  until(R, (r) => r.d > 30); M.act(R, 'L');
  until(R, (r, e) => e.some((x) => x.k === 'stumble'), 30);
  assert.equal(R.fruits, 2); assert.equal(R.lost, 5);
  const d1 = R.stumbleUntil - 80;
  // the second one: teleport to just before a known d, mid-change toward lane 0
  const second = (target) => {
    const C = M.cloneRun(R);
    until(C, (r) => r.slow === 0 && !M.changing(r), 200);
    const v = M.speedOf(C);
    C.d = target - 2 * v * DT; C.lane = 0; C.from = 1; C.X = -0.8; C.back = false;
    M.stepRun(C); assert.equal(C.stumbles, 1);
    const ev = M.stepRun(C);
    assert.ok(Math.abs(C.d - target) < 1e-6, `at ${C.d}`);
    return { C, ev };
  };
  const a = second(d1 + 79.99);
  assert.equal(a.C.over, 'fail'); assert.equal(a.C.failKind, 'second');
  const b = second(d1 + 80.01);
  assert.equal(b.C.over, null); assert.equal(b.C.stumbles, 2);
  assert.equal(b.C.fruits, 0, 'only 2 were left');
  // fewer than 5: all of them
  const Q = mk(); Q.fruits = 3; until(Q, (r) => r.d > 30); M.act(Q, 'L'); until(Q, (r, e) => e.some((x) => x.k === 'stumble'), 30);
  assert.equal(Q.fruits, 0);
});

// ── (5) the shield
test('(5) the shield takes one front hit, and one side hit: no stumble, no fruit lost, stumbleUntil unchanged', () => {
  const R = lab({ obs: [low(1, 20)] }); R.shield = true; R.fruits = 9;
  const ev = until(R, (r, e) => e.some((x) => x.k === 'shield'), 300);
  assert.ok(ev); assert.equal(R.over, null); assert.equal(R.shield, false); assert.equal(R.fruits, 9); assert.equal(R.stumbleUntil, -1);
  until(R, () => false, 200); assert.equal(R.over, 'win', 'the used obstacle is passed through');
  const Q = lab({ obs: [cart(0, 10, 80), low(0, 100)], len: 150 }); Q.shield = true; Q.fruits = 9;
  until(Q, (r) => r.d > 30); M.act(Q, 'L');
  const e2 = until(Q, (r, e) => e.some((x) => x.k === 'shield'), 30);
  assert.ok(e2); assert.equal(Q.stumbles, 0); assert.equal(Q.fruits, 9); assert.equal(Q.stumbleUntil, -1);
  until(Q, () => false, 1000); assert.equal(Q.over, 'fail', 'no shield for the next one');
});

// ── (6) ramp, roof, falling off, landing on a roof
test('(6) up a ramp onto the roof, off its end in a fall, and down; a jump from a roof lands on the next one', () => {
  const R = lab({ obs: [ramp(1, 10), cart(1, 14, 30)], len: 50 });
  let maxY = 0, fell = false, landed = false;
  for (let i = 0; i < 400 && !R.over; i++) {
    const ev = M.stepRun(R); maxY = Math.max(maxY, R.Y);
    if (R.d > 16 && R.d < 29) assert.equal(R.Y, 2.0, `on the roof at ${R.d}`);
    if (ev.some((e) => e.k === 'fall')) { fell = true; assert.ok(R.d > 30.2); }
    if (fell && ev.some((e) => e.k === 'land')) landed = true;
  }
  assert.equal(R.over, 'win'); assert.ok(fell && landed); assert.equal(maxY, 2.0);
  // CR's two roofs with a 2 m gap: running off the edge = a crash into the next front; a jump at the edge = a landing on it
  const two = () => lab({ obs: [ramp(1, 6), cart(1, 10, 22), cart(1, 24, 36)], len: 60 });
  const A = two(); until(A, () => false, 400); assert.equal(A.over, 'fail'); assert.equal(A.failKind, 'front');
  const B = two(); until(B, (r) => r.d > 21.5); M.act(B, 'U');
  const ev = until(B, (r, e) => e.some((x) => x.k === 'land'), 100);
  assert.ok(ev.find((x) => x.k === 'land').roof); until(B, () => false, 400); assert.equal(B.over, 'win');
  // the coyote time: a jump 0.05 s after the edge still counts; 0.12 s after does not
  const late = (s) => { const C = two(); until(C, (r, e) => e.some((x) => x.k === 'fall')); steps(C, s); M.act(C, 'U'); return C.air && C.vy > 0; };
  assert.ok(late(2)); assert.ok(!late(8));
});

// ── (7) dive, early jump, roll cancel
test('(7) down in the air dives (vy −15) and rolls on landing; an up in the air jumps on the landing step; up cancels a roll', () => {
  const R = lab(); M.act(R, 'U'); steps(R, 18); M.act(R, 'D');
  assert.equal(R.vy, M.VY_DOWN);
  const ev = until(R, (r, e) => e.some((x) => x.k === 'land'), 60);
  assert.ok(R.step < 36, 'landed before a full jump'); assert.ok(ev.some((x) => x.k === 'roll')); assert.ok(R.roll > 0);
  const early = (dt) => { const Q = lab(); M.act(Q, 'U'); steps(Q, Math.round((0.6 - dt) * 60)); M.act(Q, 'U'); const e = until(Q, (r, x) => x.some((y) => y.k === 'land'), 60); return e.some((y) => y.k === 'jump'); };
  assert.ok(early(0.1)); assert.ok(early(0.15)); assert.ok(early(0.25), 'review r1: an up in the air is never lost'); assert.ok(early(0.5));
  const P = lab(); M.act(P, 'D'); steps(P, 10); assert.ok(P.roll > 0); M.act(P, 'U'); assert.equal(P.roll, 0); assert.ok(P.air);
});

// ── (8) the builder
function checkFair(course, def, upTo = Infinity) {
  const ch = course.chunks.filter((c) => c.c < upTo);
  for (let i = 1; i < ch.length; i++) {
    const p = ch[i - 1], c = ch[i];
    const gap = Number.isFinite(def.len) ? def.gap : endlessGap(p.c);
    const need = Math.max(gap, 0.5 * vAt(def, p.c));
    assert.ok(c.c - Math.max(p.c + CHUNK[p.id].len, p.end) >= need - 1e-9, `(a) ${p.id}→${c.id} at ${c.c}`);
    assert.ok(!(c.id === 'M1' && (p.id === 'ZZ' || p.id === 'JR')), `(c) a mover right after ${p.id}`);
  }
  // §3.14 4א: the combos keep their room at the level's top speed; our rule: no fork while a magnet may be on
  for (const c of ch) if (COMBO_IDS.has(c.id)) assert.ok(comboPlan(c.id, def.vmax), `(3.14) ${c.id} at vmax ${def.vmax}`);
  for (let i = 0; i < ch.length; i++) if (ch[i].id === 'PM') for (const c of ch) if (c.id === 'FK') assert.ok(c.c < ch[i].c || c.c - ch[i].c >= 150 + 30, 'no fork under a magnet');
  const items = ch.filter((c) => ITEM_IDS.has(c.id));
  for (let i = 1; i < items.length; i++) assert.ok(items[i].c - items[i - 1].c >= 300 - 1e-9, `(d) items at ${items[i - 1].c} and ${items[i].c}`);
  // (b) at every z at least one lane free of carts (lows, highs and sheep are passed by a jump or a roll)
  const carts = course.obs.filter((o) => (o.t === 'cart' || o.t === 'mover') && o.z0 < upTo);
  const end = Math.min(upTo, Number.isFinite(course.len) ? course.len : upTo);
  for (let z = 0; z < end; z += 0.25) {
    const blocked = new Set(carts.filter((o) => z >= o.z0 && z <= o.z1).map((o) => o.lane));
    assert.ok(blocked.size < 3, `(b) all lanes blocked at z ${z}`);
  }
  if (Number.isFinite(course.len)) {
    assert.ok(ch[0].c >= OPEN - 1e-9);
    for (const c of ch) assert.ok(c.end <= course.len - END_EMPTY + 1e-9, `the last 40 m are empty (${c.id} ends at ${c.end})`);
  }
}
test('(8) the builder: the same seed gives the same course; the fairness rules hold in all 24 levels', () => {
  for (const L of LEVELS) {
    const a = buildCourse(L), b = buildCourse(L);
    assert.deepEqual(a, b);
    checkFair(a, L);
    if (L.n >= 6) assert.ok(a.chunks.filter((c) => c.id === 'FK').length >= 2, `level ${L.n}: at least 2 forks`);
    else assert.ok(!a.chunks.some((c) => c.id === 'FK'), `level ${L.n}: no fork before level 6`);
    if (L.n < 10) assert.ok(!a.chunks.some((c) => COMBO_IDS.has(c.id)), `level ${L.n}: no combo before level 10`);
    assert.ok(a.chunks.every((c) => L.chunks.includes(c.id) || c.id === 'F'), `level ${L.n}: only its chunks`);
  }
  // another seed, another course
  assert.notDeepEqual(buildCourse({ ...LEVELS[5], seed: 1 }).chunks, buildCourse(LEVELS[5]).chunks);
});
test('(8) the endless builder: 5,000 m on 30 seeds keep the rules; the same seed gives the same road', () => {
  for (let s = 0; s < 30; s++) {
    const R = M.makeRun(M.endlessDef(20261201 + s));
    R.d = 5000; M.grow(R);
    assert.ok(R.course.chunks.length > 100);
    checkFair(R.course, R.def, 5000);
    const Q = M.makeRun(M.endlessDef(20261201 + s));
    for (let d = 100; d <= 5000; d += 100) { Q.d = d; M.grow(Q); }
    assert.deepEqual(Q.course.chunks, R.course.chunks.slice(0, Q.course.chunks.length));
  }
  // the gap goes from 14 to 8 over the first 2,000 m
  assert.equal(endlessGap(0), 14); assert.equal(endlessGap(1000), 11); assert.equal(endlessGap(2000), 8); assert.equal(endlessGap(9000), 8);
});

// ── (9) the noiseless bot
test('(9) the noiseless bot finishes every level perfect, with no stumble, on every fork\'s challenging path', { timeout: 900000 }, () => {
  for (const L of LEVELS) {
    const { R } = playBot(L, { noise: false });
    assert.equal(R.over, 'win', `level ${L.n}`);
    assert.equal(R.stumbles, 0, `level ${L.n}: stumbles`);
    assert.equal(M.gradeOf(R), 'perfect', `level ${L.n}: ${R.fruits} fruits, P ${L.P}`);
    assert.ok(R.fruits >= R.course.F_max - 2, `level ${L.n}: ${R.fruits} of ${R.course.F_max}`);
    R.course.chunks.forEach((c, g) => {
      if (c.id !== 'FK') return;
      assert.ok(R.course.fruits.some((f, i) => f.g === g && f.jar && R.got[i]), `level ${L.n}: the fork at ${c.c} on the challenging path`);
    });
  }
});

// ── (10) determinism
test('(10) determinism: the same inputs give the same state hash; the same bot seed gives the same inputs', () => {
  for (const n of [3, 13, 24]) {
    const L = LEVELS[n - 1];
    const a = playBot(L, { seed: 7 }), b = playBot(L, { seed: 7 });
    assert.deepEqual(a.log, b.log);
    assert.equal(M.hashRun(a.R), M.hashRun(b.R));
    const r1 = M.replay(L, a.log), r2 = M.replay(L, a.log);
    assert.equal(M.hashRun(r1), M.hashRun(r2));
    assert.equal(M.hashRun(r1), M.hashRun(a.R));
    // a pause's resume in the log changes nothing
    const withResume = [...a.log, { step: 200, resume: true }].sort((x, y) => x.step - y.step);
    assert.equal(M.hashRun(M.replay(L, withResume)).split(':')[0], M.hashRun(r1).split(':')[0]);
  }
  const e1 = playBot(M.endlessDef(20261203), { seed: 3, maxSteps: 3000 }), e2 = playBot(M.endlessDef(20261203), { seed: 3, maxSteps: 3000 });
  assert.equal(M.hashRun(e1.R), M.hashRun(e2.R));
});

// ── (11) CAL
test('(11) CAL: 0 < G < P ≤ F_max in every level (P > F_safe when there are forks); the chunk counts are the builder\'s (a snapshot)', () => {
  assert.ok(CAL && Array.isArray(CAL.levels) && CAL.levels.length === 24, 'the calibration ran');
  for (const L of LEVELS) {
    const c = M.courseOf(L), cal = L.cal;
    assert.ok(cal, `level ${L.n} has a CAL row`);
    assert.ok(L.G > 0 && L.G < L.P && L.P <= c.F_max, `level ${L.n}: G ${L.G} P ${L.P} F ${c.F_max}`);
    // the forks (§3.14 1, as decided): of the bot's runs that reach P, at least 80% took a challenging path (or the level is flagged)
    if (c.forks) assert.ok(cal.hardShare >= 0.8 || /challenging/.test(cal.flag || ''), `level ${L.n}: hardShare ${cal.hardShare}`);
    if (cal.a != null) assert.ok(cal.a >= cal.a0 * 0.9 - 1e-9 && cal.a <= cal.a0, 'a lowered by 10% at most');
    if (cal.vmax0 != null && cal.a != null) assert.ok(cal.vmax >= cal.vmax0 * 0.9 - 0.05, 'vmax lowered by 10% at most');
    assert.equal(c.chunks.length, cal.count, `level ${L.n}: chunk count`);
    assert.equal(c.F_max, cal.F, `level ${L.n}: F_max`);
    assert.ok(L.vmax <= BASE[L.n - 1].vmax && L.gap >= BASE[L.n - 1].gap && L.a <= BASE[L.n - 1].a, 'the calibration only slows down / spreads out');
  }
  assert.equal(ENDLESS_TARGETS.length, 5);
  assert.ok(ENDLESS_TARGETS.every((x, i) => x % 50 === 0 && (i === 0 || x > ENDLESS_TARGETS[i - 1])));
});

// ── (12) the swipe
test('(12) the swipe: 28 px, the dominant axis, a second action in the same touch, 56 px for the same way again', () => {
  const s = M.swipeTracker();
  s.down(1, 100, 100);
  assert.deepEqual(s.move(1, 120, 100), []);
  assert.deepEqual(s.move(1, 72.5, 100), [], '27.5 px: nothing yet');
  assert.deepEqual(s.move(1, 72, 100), ['L']);
  // a fresh touch: 27 px is nothing, 28 is an action
  const t = M.swipeTracker(); t.down(1, 0, 0);
  assert.deepEqual(t.move(1, 27, 0), []);
  assert.deepEqual(t.move(1, 28, 0), ['R']);
  // the same touch, then up: a second action without lifting
  assert.deepEqual(t.move(1, 28, -28), ['U']);
  // the same way again needs 56 px
  assert.deepEqual(t.move(1, 28, -28 - 40), []);
  assert.deepEqual(t.move(1, 28, -28 - 56), ['U']);
  // not dominant (|dx| ≤ 1.2·|dy| and |dy| ≤ 1.2·|dx|): nothing until it is clear
  const d = M.swipeTracker(); d.down(2, 0, 0);
  assert.deepEqual(d.move(2, 30, 30), []);
  assert.deepEqual(d.move(2, 30, 35), []);
  assert.deepEqual(d.move(2, 30, 60), ['D']);
  // two fingers are two anchors
  const m = M.swipeTracker(); m.down(1, 0, 0); m.down(2, 500, 0);
  assert.deepEqual(m.move(2, 470, 0), ['L']); assert.deepEqual(m.move(1, 0, -30), ['U']);
});

// ── the contract
test('the contract: levels() has 24 rows and "endless" (open after ok in level 8), goals, and run() never throws', async () => {
  const rows = REGEL.levels({ best: {} });
  assert.equal(rows.length, 25);
  assert.equal(rows[24].id, 'endless'); assert.ok(rows[24].locked);
  assert.ok(!rows[0].locked && rows[1].locked);
  assert.ok(!REGEL.levels({ best: { 8: 'ok' } })[24].locked);
  assert.ok(!REGEL.levels({ best: { 1: 'good' } })[1].locked);
  assert.deepEqual(rows[0].goals, goalsOf(LEVELS[0]));
  assert.ok(rows[24].goals && rows[24].unit === 'מטרים');
  const r = await REGEL.run({});
  assert.equal(r.quit, true); assert.equal(r.grade, null);
  const r2 = await REGEL.run({ root: null, level: 99 });
  assert.equal(r2.quit, true);
  assert.deepEqual(featuresOf(LEVELS[2]), ['roll']);
  assert.deepEqual(featuresOf(LEVELS[12]).sort(), ['combo', 'fork', 'mover', 'shoes']);
  assert.deepEqual(featuresOf(LEVELS[5]).sort(), ['fork', 'ramp', 'roll']);
});
test('the grade: gate = ok, ≥ G = good, ≥ P = perfect, a crash = fail; the inner score; endless by the metres', () => {
  const L = LEVELS[0];
  const R = M.makeRun(L); R.over = 'win';
  R.fruits = L.G - 1; assert.equal(M.gradeOf(R), 'ok');
  R.fruits = L.G; assert.equal(M.gradeOf(R), 'good');
  R.fruits = L.P; assert.equal(M.gradeOf(R), 'perfect');
  R.over = 'fail'; assert.equal(M.gradeOf(R), 'fail');
  R.fruits = 12; R.pts = 12 * 10; R.cleanBest = 100.7; R.cleanFrom = 0; R.d = 50; assert.equal(M.scoreOf(R), 12 * 10 + 100);
  const E = M.makeRun(M.endlessDef(1)); E.d = 700.9; E.over = 'fail';
  assert.equal(M.scoreOf(E), 700);
  assert.equal(M.gradeOf(E, 600), 'good'); assert.equal(M.gradeOf(E, 1000), 'ok'); assert.equal(M.gradeOf(E, 500), 'perfect'); assert.equal(M.gradeOf(E, 2000), 'fail');
});
test('the fruits: each is picked once; a row gives "row"; the magnet pulls every fruit up to 6 m ahead in any lane', () => {
  const R = lab({ fruits: [fruit(1, 10, 0.8), fruit(1, 12, 0.8), fruit(1, 14, 0.8), fruit(0, 20, 0.8)] });
  const ev = steps(R, 200);
  assert.equal(R.fruits, 3);
  assert.ok(ev.some((e) => e.k === 'row') === false, 'the row (all four) is not complete');
  const Q = lab({ items: [item('magnet', 1, 3)], fruits: [fruit(0, 20, 0.8), fruit(2, 30, 0.8), fruit(1, 40, 2.8)] });
  steps(Q, 400);
  assert.equal(Q.fruits, 3);
  // the rows of a level's chunks
  const c = placeChunk('F', 1, 0, 2, 0, { v: 10 });
  assert.equal(c.fruits.length, 6); assert.ok(c.fruits.every((f) => f.gs === 6));
});
test('the moving cart: it starts at 22·(1 + u/v) and meets a runner arriving at v around z 22', () => {
  const v = 12, u = 4;
  const ch = placeChunk('M1', 1, 0, 2, 0, { v, u });
  const mv = ch.obs.find((o) => o.t === 'mover');
  assert.ok(Math.abs(mv.z0 - 22 * (1 + u / v)) < 1e-9);
  const R = lab({ obs: ch.obs }, v); R.d = 0;
  const ev = until(R, (r, e) => e.some((x) => x.k === 'crash'), 600);
  assert.ok(ev); assert.ok(Math.abs(R.d + 0.3 - 22) < 0.6, `met at ${R.d}`);
  // level 24: the double mover
  const d2 = placeChunk('M1', 1, 0, 2, 0, { v, u, double: true });
  assert.equal(d2.obs.filter((o) => o.t === 'mover').length, 2);
  assert.ok(d2.fruits.every((f) => f.lane === 2));
});
test('the step order: a crash on the step that would reach the gate wins over the gate; the last 40 m are empty', () => {
  const R = lab({ obs: [low(1, 100)], len: 99.66 });
  until(R, () => false, 1000);
  assert.equal(R.over, 'fail');
});

// ── §3.13: the closing rules
test('(3.13 א) the builder: a draw that breaks a rule is drawn again (20 times), then the shortest allowed chunk that keeps the rules, else the road ends', () => {
  const base = { len: 2000, v0: 10, vmax: 10, a: 0, u: 4, gap: 10 };
  // M1 and J1 after a ZZ: M1 breaks rule (c), so the chunk is always J1 (by a redraw, or by the shortest-chunk fallback)
  for (let s = 0; s < 200; s++) { const b = makeBuilder({ ...base, seed: s, chunks: ['J1', 'M1'] }); b.st.prev = 'ZZ'; assert.equal(b.next().id, 'J1'); }
  // M1 alone after a ZZ: nothing keeps the rules → the building ends
  for (let s = 0; s < 20; s++) { const b = makeBuilder({ ...base, seed: s, chunks: ['M1'] }); b.st.prev = 'ZZ'; assert.equal(b.next(), null); }
  // only item chunks: after the first, none keeps rule (d) → one chunk, then the rest of the road is empty
  const c2 = buildCourse({ ...base, seed: 5, chunks: ['PS', 'PM', 'PG'] });
  assert.equal(c2.chunks.length, 1);
  // a level's rule (c) holds everywhere
  const c = buildCourse({ ...base, seed: 5, chunks: ['M1', 'ZZ'] });
  for (let i = 1; i < c.chunks.length; i++) assert.ok(!(c.chunks[i].id === 'M1' && c.chunks[i - 1].id === 'ZZ'));
});
test('(3.13 ב) the sheep crosses at 2.5 m/s from X = −2 to +4.5 (6.5 m in 2.6 s), then is gone', () => {
  assert.equal(SHEEP.run, 6.5); assert.equal(SHEEP.v, 2.5);
  const R = lab({ obs: [PIECE.sheep(0, 100)], len: 200 }, 10);
  until(R, (r, e) => e.some((x) => x.k === 'sheepGo'));
  const oo = R.course.obs[0];
  assert.equal(M.sheepXNow(R, oo), -2 + 2.5 * (R.simT - R.tt[0]));
  until(R, (r) => r.simT - r.tt[0] >= 2.6 - DT - 1e-9);
  const x = M.sheepXNow(R, oo); assert.ok(x != null && x > 4.4, `at ${x}`);
  M.stepRun(R); M.stepRun(R);
  assert.equal(M.sheepXNow(R, oo), null, 'gone'); assert.equal(M.boxNow(R, oo), null);
  const m = PIECE.sheep(2, 50); assert.equal(m.dir, -1); assert.equal(m.X0, 2);
});
test('(3.13 ג–ד) PS: carts at z 16–36, ten roof fruits at 17 + 1.8·i; ZZ: three segments, three fruits each at +2, +5, +8, height 0.8', () => {
  const ps = placeChunk('PS', 0, 1, 2, 0, { v: 12 });
  assert.deepEqual(ps.obs.filter((o) => o.t === 'cart').map((o) => [o.z0, o.z1]), [[16, 36], [16, 36]]);
  const pf = ps.fruits.map((f) => +f.z.toFixed(6));
  assert.deepEqual(pf, Array.from({ length: 10 }, (_, i) => +(17 + 1.8 * i).toFixed(6)));
  assert.ok(Math.abs(36 - pf[9] - 2.8) < 1e-9);
  // ZZ from the builder: k' always next to k
  for (let s = 0; s < 60; s++) {
    const b = makeBuilder({ len: Infinity, v0: 12, vmax: 12, a: 0, u: 0, gap: 10, seed: s, chunks: ['ZZ'] });
    const ch = b.next();
    const seg = (z0) => ch.obs.filter((o) => Math.abs(o.z0 - (ch.c + z0)) < 1e-9);
    const free = [0, 13, 26].map((z0) => [0, 1, 2].find((l) => !seg(z0).some((o) => o.lane === l)));
    assert.equal(free[0], free[2]); assert.equal(Math.abs(free[0] - free[1]), 1, 'k\' next to k');
    for (const [i, z0] of [0, 13, 26].entries()) {
      assert.equal(seg(z0).length, 2); assert.ok(seg(z0).every((o) => Math.abs(o.z1 - (ch.c + z0 + 10)) < 1e-9));
      const fs = ch.fruits.filter((f) => f.z >= ch.c + z0 && f.z <= ch.c + z0 + 10);
      assert.deepEqual(fs.map((f) => [f.lane, +(f.z - ch.c - z0).toFixed(6), f.Y]), [[free[i], 2, 0.8], [free[i], 5, 0.8], [free[i], 8, 0.8]]);
    }
    assert.equal(ch.fruits.length, 9);
  }
});
test('(3.13 ה) several new hits in one step make ONE event: the shield takes it all; else front beats a stumble; all become used', () => {
  const two = () => [low(1, 20), { ...low(1, 20), X: 0.05 }];
  const A = lab({ obs: two() });
  const ea = until(A, (r, e) => e.some((x) => x.k === 'crash' || x.k === 'shield'), 300);
  assert.equal(ea.filter((x) => x.k === 'crash').length, 1); assert.equal(A.failKind, 'front');
  const B = lab({ obs: two() }); B.shield = true;
  const eb = until(B, (r, e) => e.some((x) => x.k === 'shield'), 300);
  assert.equal(eb.filter((x) => x.k === 'shield').length, 1); assert.equal(eb.find((x) => x.k === 'shield').ids.length, 2);
  until(B, () => false, 300); assert.equal(B.over, 'win', 'both were used');
  // a side hit (the cart in lane 0, beside) and a front hit (a low, just ahead) on the same step: a crash, and no stumble
  const C = lab({ obs: [cart(0, 10, 60)], len: 80 });
  until(C, (r) => r.d >= 30);
  const d1 = C.d + 10 / 60, lw = { ...low(0, 0), X: -1.3, z0: d1 + 0.3 - 0.06 - 0.15, z1: d1 + 0.5, cz0: d1 + 0.3 - 0.06, cz1: d1 + 0.35, id: 1, ch: 0 };
  C.course = { ...C.course, obs: [...C.course.obs, lw] }; C.fl = new Uint8Array(4); C.fl[0] = 1;
  C.lane = 0; C.from = 1; C.X = -1.1;
  const ec = M.stepRun(C);
  assert.equal(ec.filter((x) => x.k === 'crash').length, 1); assert.equal(C.failKind, 'front');
  assert.equal(ec.filter((x) => x.k === 'stumble').length, 0); assert.equal(C.stumbles, 0);
  // two side hits on one step: a single stumble
  const D = lab({ obs: [cart(0, 10, 60), cart(0, 10, 60)], len: 80 }); D.fruits = 20;
  until(D, (r) => r.d > 30); M.act(D, 'L');
  const ed = until(D, (r, e) => e.some((x) => x.k === 'stumble'), 30);
  assert.equal(ed.filter((x) => x.k === 'stumble').length, 1); assert.equal(D.fruits, 15); assert.equal(D.stumbles, 1);
  assert.equal(ed.find((x) => x.k === 'stumble').ids.length, 2);
  until(D, () => false, 600); assert.equal(D.over, 'win');
});
test('(3.13 ו) a ramp is a surface, never a box: entering it from the side lifts the runner to its height at that z', () => {
  const R = lab({ obs: [ramp(0, 20)], len: 50 });
  until(R, (r) => r.d >= 21.5); M.act(R, 'L');
  const ev = []; let maxY = 0;
  for (let i = 0; i < 30; i++) { ev.push(...M.stepRun(R)); maxY = Math.max(maxY, R.Y); }
  assert.ok(!ev.some((x) => x.k === 'crash' || x.k === 'stumble'));
  assert.ok(maxY > 1.0, `lifted to ${maxY}`);
  until(R, () => false, 600); assert.equal(R.over, 'win'); assert.equal(R.stumbles, 0);
  assert.equal(M.boxNow(R, R.course.obs[0]), null);
});

// ── §3.14: the fork, the combos, the row multiplier
test('(3.14 1) the fork: safe path (a low at 20, 3 fruits) and challenging path (ramp, two roofs, 10 fruits + the jar worth 3)', () => {
  for (const k of [0, 2]) {
    const k1 = 1, k2 = 2 - k;
    const fk = placeChunk('FK', k, k1, k2, 0, { v: 12 });
    const safe = fk.fruits.filter((f) => f.sub === 1), hard = fk.fruits.filter((f) => f.sub === 2);
    assert.equal(safe.length, 3); assert.ok(safe.every((f) => f.lane === k && f.gs === 3));
    assert.equal(hard.length, 11); assert.ok(hard.every((f) => f.gs === 11), 'the row of the challenging path has the jar too');
    assert.equal(hard.reduce((a, f) => a + f.val, 0), 10 + JAR);
    assert.equal(hard.find((f) => f.jar).lane, k2);
    assert.deepEqual(fk.obs.filter((o) => o.t === 'low').map((o) => [o.lane, (o.z0 + o.z1) / 2]), [[k, 20]]);
    assert.deepEqual(fk.obs.filter((o) => o.t === 'cart').map((o) => [o.lane, o.z0, o.z1]), [[k1, 8, 20], [k2, 22, 36]]);
    assert.ok(fk.obs.some((o) => o.t === 'ramp' && o.lane === k1 && o.z0 === 4));
    assert.equal(fk.marks[0].t, 'fork'); assert.equal(fk.marks[0].safe, k);
    // the safe path by hand: a jump over the low gives the 3 fruits
    const S = lab({ obs: fk.obs, fruits: fk.fruits, len: 60 }, 12);
    S.course.fruits.forEach((f) => { f.gs = f.sub === 1 ? 3 : 11; });
    S.lane = k; S.X = laneX(k); S.from = k;
    until(S, (r) => r.d >= 16); M.act(S, 'U');
    until(S, () => false, 600);
    assert.equal(S.over, 'win'); assert.equal(S.fruits, 3); assert.equal(S.streak, 1, 'the safe path is a row');
  }
  const c = M.courseOf(LEVELS[6]);
  assert.ok(c.forks >= 2); assert.equal(c.F_max - c.F_safe, 10 * c.forks);
});
test('(3.14 2, 4) the combos: CB1 and CB2 keep max(9, 0.45·vmax) m between required actions at every level\'s vmax', () => {
  for (const L of LEVELS) for (const id of ['CB1', 'CB2']) {
    if (!L.chunks.includes(id)) continue;
    const p = comboPlan(id, L.vmax); assert.ok(p, `${id} at ${L.vmax}`);
    if (id === 'CB1') { assert.ok(p.move - p.land >= COMBO_GAP(L.vmax) - 1e-9); assert.ok(p.roll - p.moveEnd >= COMBO_GAP(L.vmax) - 1e-9); }
    else assert.ok(p.roll - p.moveEnd >= COMBO_GAP(L.vmax) - 1e-9 && p.roll >= p.land);
  }
  assert.ok(comboPlan('CB1', 22) && comboPlan('CB2', 22), 'the endless top speed too');
  assert.equal(COMBO_GAP(10), 9); assert.equal(COMBO_GAP(30), 13.5);
  assert.ok(!fair('CB1', { prev: null, c: 1000, lastItem: -1e9 }, 40), 'too fast: CB1 breaks the rule');
  const cb1 = placeChunk('CB1', 1, 2, 0, 0, { v: 12 });
  assert.deepEqual(cb1.obs.map((o) => [o.t, o.lane]).sort(), [['cart', 1], ['cart', 2], ['high', 0], ['sheep', 1]].sort());
  assert.ok(cb1.obs.find((o) => o.t === 'sheep').stand);
  assert.equal(cb1.fruits.length, 5); assert.equal(CHUNK.CB1.len, 50); assert.equal(CHUNK.CB2.len, 40);
  const cb2 = placeChunk('CB2', 0, 1, 2, 0, { v: 12 });
  assert.deepEqual(cb2.obs.map((o) => [o.t, o.lane, +o.z0.toFixed(6)]), [['ramp', 0, 0], ['cart', 0, 4], ['high', 1, 29.8]]);
  assert.equal(cb2.fruits.length, 5);
});
test('(3.14 3) the row multiplier: 3 rows in a row ×2, 6 ×3; a stumble resets it; the fruit count (the grade) is never multiplied', () => {
  const fruits = [], chunks = [];
  for (let r = 0; r < 7; r++) { for (let j = 0; j < 3; j++) fruits.push(fruit(1, 10 + 12 * r + 2 * j, 0.8)); chunks.push({ id: 'F', c: 8 + 12 * r, k: 1, end: 16 + 12 * r, nf: 3 }); }
  const course = labCourse({ fruits, obs: [cart(0, 95, 140)], len: 160 });
  course.fruits.forEach((f, i) => { f.g = Math.floor(i / 3); f.gs = 3; });
  course.chunks = chunks;
  const R = M.makeRun({ len: 160, v0: 10, vmax: 10, a: 0, u: 0, G: 1, P: 2, course });
  const mults = [];
  for (let i = 0; i < 2000 && !R.over; i++) {
    if (R.d > 98 && R.stumbles === 0 && R.lane === 1 && !M.changing(R)) M.act(R, 'L');
    for (const e of M.stepRun(R)) if (e.k === 'mult') mults.push(e.m);
  }
  assert.deepEqual(mults, [2, 3, 1]);
  assert.equal(R.stumbles, 1); assert.equal(R.over, 'win');
  assert.equal(R.fruits, 21 - 5, 'the count is plain');
  assert.equal(R.pts, 9 * 10 + 9 * 20 + 3 * 30 - 50, 'rows 1–3 ×1, 4–6 ×2, 7 ×3, minus the 5 lost');
  // a chunk passed without its whole row breaks the streak
  const Q = M.makeRun({ len: 160, v0: 10, vmax: 10, a: 0, u: 0, G: 1, P: 2, course: { ...course, obs: [] } });
  Q.course.fruits = course.fruits.filter((f, i) => i !== 7);   // the row of chunk 2 is now 2 of 3
  Q.got = new Uint8Array(30);
  until(Q, () => false, 2000);
  assert.equal(Q.mult, 2, "rows 4–7 after the break: ×2");
});
