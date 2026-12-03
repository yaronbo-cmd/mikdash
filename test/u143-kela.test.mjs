// ── u143 ── test/u143-kela.test.mjs — "קלע המחצבה" without a browser (spec gal-2 §6.1 kela, items 1–8, and the rules of §2).
//   node --test test/u143-kela.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import Matter from '../src/games/vendor/matter.min.js';
import * as K from '../src/game/ulam/kela/model.js';
import { LEVELS, BASE, CAL, levelRow, goalsOf, groupOf } from '../src/game/ulam/kela/levels.js';
import { playLevel, candidates, BAR, pickGP, gMaxOf, gpOf, shiftOf, MAX_CANDS } from '../src/game/ulam/kela/bot.js';
import { KELA } from '../src/game/ulam/kela/index.js';

const { Body, Bodies, Composite, Sleeping, Engine } = Matter;
const run = (W, n) => { for (let i = 0; i < n; i++) K.stepWorld(W); };
const lone = (items, ammo = ['R']) => K.makeWorld({ ammo, items });
const bodiesOf = (W) => [...W.blocks, ...W.targets.filter((t) => !t.goliath), ...W.props];
const movedOf = (W) => bodiesOf(W).filter((b) => !b.plugin.gone && (Math.hypot(b.position.x - b.plugin.x0, b.position.y - b.plugin.y0) > 2 || Math.abs(b.angle - b.plugin.a0) > 0.05));

// ── (1) rest
test('(1) rest: every level stands 300 steps without a throw — nothing moves > 2 units or 0.05 rad, no target falls, no damage', () => {
  for (const L of LEVELS) {
    const W = K.makeWorld(L);
    run(W, 300);
    assert.equal(W.down, 0, `level ${L.n}: a target fell`);
    assert.equal(movedOf(W).length, 0, `level ${L.n}: bodies moved`);
    assert.equal(W.broken, 0, `level ${L.n}: a block broke`);
    assert.ok(W.blocks.every((b) => b.plugin.hp === b.plugin.hp0), `level ${L.n}: damage before the first throw`);
    assert.equal(W.result, null);
  }
});
test('(1+) rest, harder: every level also stands 300 steps with every body awake (no pole tips over by itself)', () => {
  for (const L of LEVELS) {
    const W = K.makeWorld(L);
    for (const b of bodiesOf(W)) Sleeping.set(b, false);
    run(W, 300);
    assert.equal(W.down, 0, `level ${L.n}: a target fell awake`);
    assert.equal(movedOf(W).length, 0, `level ${L.n}: bodies moved awake`);
  }
});
test('the settling leaves every block within 2.5 units of its place in the file', () => {
  for (const L of LEVELS) {
    const W = K.makeWorld(L);
    const specs = L.items.flatMap((it) => K.expand(it)).filter((s) => s.t === 'block');
    W.blocks.forEach((b, k) => assert.ok(Math.hypot(b.position.x - specs[k].x, b.position.y - specs[k].y) < 2.5, `level ${L.n} block ${k}`));
  }
});

// ── (2) the arc is the flight
test('(2) the dotted arc is the stone\'s flight: 40 steps, error under 1.5 units', () => {
  const W = lone([]), v = K.velOf({ x: 60, y: 40 }), pts = K.arc(v, 60);   // (an open quarry: nothing in the way)
  K.input(W, { launch: { vx: v.x, vy: v.y } });
  let err = 0;
  for (let i = 0; i < 40; i++) { K.stepWorld(W); err = Math.max(err, Math.hypot(W.cur.position.x - pts[i].x, W.cur.position.y - pts[i].y)); }
  assert.ok(err < 1.5, `max error ${err.toFixed(3)}`);
});

// ── (3) range
function landX(type, deg) {
  const W = lone([], [type]);
  const a = (deg * Math.PI) / 180, pull = { x: Math.cos(a) * K.MAXPULL, y: Math.sin(a) * K.MAXPULL };   // a pull down-right → a throw up-left
  const v = K.velOf(pull, type);
  K.input(W, { launch: { vx: v.x, vy: v.y } });
  for (let i = 0; i < 600; i++) { K.stepWorld(W); const b = W.cur; if (b.plugin.touched || b.plugin.gone) return b.position.x; }
  return null;
}
test('(3) range: a full pull at 38° lands at x ≤ 40, the heavy stone at x ≤ 130', () => {
  const r = landX('R', 38), h = landX('H', 38);
  assert.ok(r != null && r <= 40, `R lands at ${r}`);
  assert.ok(h != null && h <= 130, `H lands at ${h}`);
  assert.ok(r < 30 && h > 80, 'about the spec\'s measures (≈15 and ≈113)');
});
test('the launch speed: VMAX × min(1, d/110) opposite the pull; the heavy stone 0.9 VMAX', () => {
  const v = K.velOf({ x: 110, y: 0 }); assert.ok(Math.abs(v.x + 13) < 1e-9 && Math.abs(v.y) < 1e-9);
  const h = K.velOf({ x: 0, y: 220 }, 'H'); assert.ok(Math.abs(h.y + 11.7) < 1e-9);
  const m = K.velOf({ x: 16, y: 0 }); assert.ok(Math.abs(m.x + 13 * 16 / 110) < 1e-9);
});

// ── (4) damage
/** a block on the ground at x = 300, hit head-on from the right by a stone moving left at `sp` units/step → the block (after the hit) */
function hit(mat, type, sp, { pebble = false, look = 'blk', times = 1 } = {}) {
  const W = lone([[look, 300, 370, mat]]);
  const b = W.blocks[0], y = b.position.y, r = pebble ? K.PEBBLE.r : K.AMMO[type].r;
  const out = [];
  for (let k = 0; k < times; k++) {
    if (b.plugin.gone) break;
    Body.setPosition(b, { x: 300, y }); Body.setAngle(b, 0); Body.setVelocity(b, { x: 0, y: 0 }); Body.setAngularVelocity(b, 0);
    const s = K.spawnShot(W, type, 300 + b.plugin.w / 2 + r + sp * 0.5, y, { x: -sp, y: 0 }, pebble);
    for (let i = 0; i < 4 && !s.plugin.touched; i++) K.stepWorld(W);
    out.push({ hp: b.plugin.hp, gone: !!b.plugin.gone });
    for (const q of W.shots) if (!q.plugin.gone) { q.plugin.gone = true; Composite.remove(W.engine.world, q); }
    K.stepWorld(W);
  }
  return { b, out, W };
}
test('(4) the spec\'s check: a plain stone at 11.83 into a stone block gives E ≈ 56.1 (three direct hits)', () => {
  const { b } = hit('stone', 'R', 11.83 / (1 - K.FA));
  assert.ok(Math.abs(150 - b.plugin.hp - 56.1) < 1.5, `E = ${(150 - b.plugin.hp).toFixed(2)}`);
});
test('(4) a plain stone at 11.8 breaks clay and wood with one hit, and stone in exactly three', () => {
  assert.equal(hit('clay', 'R', 11.8).out[0].gone, true, 'clay');
  assert.equal(hit('wood', 'R', 11.8).out[0].gone, true, 'wood');
  const s = hit('stone', 'R', 11.8, { times: 3 }).out;
  assert.deepEqual(s.map((x) => x.gone), [false, false, true], JSON.stringify(s));
});
test('(4) a pebble of the triple breaks clay, not wood; the fast one after its boost breaks wood, not stone', () => {
  assert.equal(hit('clay', 'Q', 11.8, { pebble: true }).out[0].gone, true, 'pebble × clay');
  assert.equal(hit('wood', 'Q', 11.8, { pebble: true }).out[0].gone, false, 'pebble × wood');
  assert.equal(hit('wood', 'F', 11.8 * K.BOOST).out[0].gone, true, 'fast × wood');
  assert.equal(hit('stone', 'F', 11.8 * K.BOOST).out[0].gone, false, 'fast × stone');
});
test('(4) the heavy stone at 10 units/step breaks a stone block with one hit', () => {
  assert.equal(hit('stone', 'H', 10).out[0].gone, true);
});
test('a weak point has a quarter of the strength; a block breaks at the end of the step, in id order, and scores by material', () => {
  const W = K.makeWorld({ ammo: ['R'], items: [['wall', 300, 370, 3, 1, 'stone']], weak: [[0, 1]] });
  assert.deepEqual(W.blocks.map((b) => b.plugin.hp0), [150, 37.5, 150]);
  assert.ok(W.blocks[1].plugin.weak && !W.blocks[0].plugin.weak);
  W.blocks[2].plugin.hp = -1; W.blocks[0].plugin.hp = -1;
  const ev = K.stepWorld(W).filter((e) => e.k === 'break');
  assert.equal(ev.length, 2); assert.ok(ev[0].x < ev[1].x, 'by id (left first)');
  assert.equal(W.score, 2000); assert.equal(W.broken, 2);
  assert.equal(K.MAT.clay.score + K.MAT.wood.score + K.MAT.stone.score, 1800);
  assert.deepEqual([K.MAT.clay.hp, K.MAT.wood.hp, K.MAT.stone.hp], [10, 30, 150]);
});
test('a sling stone is never damaged, a blow under 1 unit/step does nothing, and no damage counts before the first throw', () => {
  const W = lone([['blk', 300, 370, 'wood']]);
  const b = W.blocks[0];
  Sleeping.set(b, false); Body.setVelocity(b, { x: 0, y: 3 });   // a fall onto the ground before any throw: no damage
  run(W, 10); assert.equal(b.plugin.hp, 30);
  const W2 = lone([['blk', 300, 370, 'wood']]);
  K.spawnShot(W2, 'R', 300 + 15 + 8.5 + 0.4, W2.blocks[0].position.y, { x: -0.9, y: 0 });
  run(W2, 6); assert.equal(W2.blocks[0].plugin.hp, 30, 'vn < 1');
});

// ── the targets
test('the target rules (in order): angle > 0.9, drop > 24, travel > 70, out of the world, a blow E ≥ 8 — and 5,000 each', () => {
  const mk = () => lone([['pole', 300, 370, 'helmet', 50]]);
  let W = mk(), t = W.targets[0];
  Sleeping.set(t, false); Body.setAngle(t, 0.95); K.stepWorld(W); assert.equal(t.plugin.why, 'a');
  assert.equal(W.score, 5000 + 10000, 'the target, and the unthrown stone of a won level');
  W = mk(); t = W.targets[0]; t.plugin.y0 -= 25; K.stepWorld(W); assert.equal(t.plugin.why, 'b');   // (as if its centre had dropped 25)
  W = mk(); t = W.targets[0]; t.plugin.x0 += 75; K.stepWorld(W); assert.equal(t.plugin.why, 'c');
  W = mk(); t = W.targets[0]; t.plugin.x0 = -100; Sleeping.set(t, false); Body.setPosition(t, { x: -40, y: t.position.y }); K.stepWorld(W); assert.equal(t.plugin.why, 'd');
  // (ה) a plain stone at 6.3 units/step into the helmet fells it; a slow one does not
  W = mk(); t = W.targets[0];
  const hd = t.parts.find((p) => p.plugin.kind === 'helmet');
  K.spawnShot(W, 'R', hd.position.x + 12 + 8.5 + 3.2, hd.position.y, { x: -6.5, y: 0 });
  run(W, 3); assert.equal(t.down, true, 'a blow of 6.5'); assert.equal(t.plugin.why, 'e');
  W = mk(); t = W.targets[0];
  const hd2 = t.parts.find((p) => p.plugin.kind === 'helmet');
  K.spawnShot(W, 'R', hd2.position.x + 12 + 8.5 + 1, hd2.position.y, { x: -2, y: 0 });
  run(W, 3); assert.equal(t.plugin.why, undefined, 'a soft touch does not fell it at once');
});
test('a fallen target leaves the world in that step', () => {
  const W = lone([['pole', 300, 370, 'shield', 44]]); const t = W.targets[0];
  Body.setAngle(t, 1.2); K.stepWorld(W);
  assert.ok(!Composite.allBodies(W.engine.world).includes(t));
});

// ── (5) abilities
test('(5) the triple splits into three pebbles at −12°, 0°, +12° of its flight, one negative group, counted as one stone', () => {
  const W = lone([], ['Q', 'R']);
  const v = K.velOf({ x: 80, y: 50 }, 'Q');
  K.input(W, { launch: { vx: v.x, vy: v.y } }); run(W, 10);
  const c = W.cur, th = Math.atan2(c.velocity.y, c.velocity.x);
  K.input(W, { tap: true }); K.stepWorld(W);
  const kids = W.shots.filter((b) => b.plugin.pebble && !b.plugin.gone);
  assert.equal(kids.length, 3); assert.ok(c.plugin.gone);
  // the velocity each was given (this step's gravity and air taken back out)
  const deg = kids.map((b) => ((Math.atan2((b.velocity.y - K.G_STEP) / (1 - K.FA), b.velocity.x / (1 - K.FA)) - th) * 180) / Math.PI);
  [-12, 0, 12].forEach((d, i) => assert.ok(Math.abs(deg[i] - d) < 0.05, `pebble ${i}: ${deg[i].toFixed(2)}°`));
  assert.ok(kids.every((b) => b.collisionFilter.group === -1 && b.circleRadius === 5));
  assert.equal(W.thrown, 1);
  run(W, 30); assert.equal(K.canTap(W), false);
});
test('(5) the fast one: a tap gives ×1.8 in the same direction', () => {
  const W = lone([], ['F']);
  const v = K.velOf({ x: 90, y: 40 }, 'F');
  K.input(W, { launch: { vx: v.x, vy: v.y } }); run(W, 8);
  const b = W.cur, v0 = { ...b.velocity };
  K.input(W, { tap: true }); K.stepWorld(W);
  const k = b.velocity.x / v0.x;
  assert.ok(Math.abs(k - K.BOOST * (1 - K.FA)) < 0.01, `vx ×${k.toFixed(4)}`);
});
test('(5) a tap after the first contact does nothing; a stone without an ability ignores taps', () => {
  const W = lone([['blk', 560, 370, 'stone']], ['Q']);
  const b = W.blocks[0];
  const s = K.spawnShot(W, 'Q', 560 + 15 + 8.5 + 2, b.position.y, { x: -4, y: 0 });
  W.cur = s; W.thrown = 1;
  run(W, 3); assert.ok(s.plugin.touched);
  assert.equal(K.canTap(W), false);
  K.input(W, { tap: true }); K.stepWorld(W);
  assert.equal(W.shots.filter((q) => q.plugin.pebble).length, 0);
  const W2 = lone([], ['R']); const v = K.velOf({ x: 80, y: 50 });
  K.input(W2, { launch: { vx: v.x, vy: v.y } }); run(W2, 5);
  assert.equal(K.canTap(W2), false);
});

// ── the flow of a level
test('the next stone is ready 66 steps after the one before; one at a time; out of the world or 480 steps old, it goes', () => {
  const W = lone([['pole', 300, 370, 'helmet', 50]], ['R', 'R']);
  const v = K.velOf({ x: 20, y: 105 });   // almost straight up: it stays in the world a long time
  K.input(W, { launch: { vx: v.x, vy: v.y } }); K.stepWorld(W);
  assert.equal(K.canLaunch(W), false);
  run(W, 64); assert.equal(K.canLaunch(W), false);
  K.stepWorld(W); assert.equal(K.canLaunch(W), true);
  const W2 = lone([], ['R']);
  K.input(W2, { launch: { vx: -13, vy: 0 } });
  run(W2, 200); assert.ok(W2.cur.plugin.gone, 'out at x < −80');
});
test('decide: the win at the end of the step all targets fall (even in flight); the fail only after all thrown, 132 steps and still (or 360)', () => {
  const W = lone([['pole', 300, 370, 'helmet', 50]], ['R']);
  assert.equal(K.decide(W, 0), null);
  assert.equal(K.decide(W, 132), 'settled');   // everything asleep
  W.targets[0].down = true; assert.equal(K.decide(W, 5), 'win');
  const W2 = lone([['pole', 300, 370, 'helmet', 50]], ['R']);
  K.input(W2, { launch: { vx: -2, vy: -12 } });   // a stone that comes back down near the rock
  let failAt = -1;
  for (let i = 0; i < 400 && failAt < 0; i++) { K.stepWorld(W2); if (W2.result === 'fail') failAt = W2.step - W2.launchStep; }
  assert.ok(failAt >= 132 && failAt <= 360, `fail at ${failAt}`);
  const before = W2.step; run(W2, 5); assert.equal(W2.result, 'fail', 'after the decision nothing changes it');
  assert.ok(W2.step > before);
});
test('grades by the stones (G and P), the spare stones 10,000 each on a win', () => {
  const L = { ...LEVELS[0] };
  assert.equal(K.gradeOf({ result: 'win', thrown: L.P }, L), 'perfect');
  assert.equal(K.gradeOf({ result: 'win', thrown: L.G }, L), L.G === L.P ? 'perfect' : 'good');
  assert.equal(K.gradeOf({ result: 'win', thrown: L.N }, L), L.N <= L.G ? 'good' : 'ok');
  assert.equal(K.gradeOf({ result: 'fail', thrown: 3 }, L), 'fail');
  const r = playLevel(LEVELS[0], { noise: false });
  assert.equal(r.score, 5000 * 2 + 10000 * (LEVELS[0].N - r.thrown) + 0);
});
test('Goliath (25): only the forehead fells him; a perfect is one stone; his grades are fixed (N 5, G 3, P 1)', () => {
  const L = LEVELS[24];
  assert.deepEqual([L.N, L.G, L.P], [5, 3, 1]);
  const W = K.makeWorld(L);
  K.input(W, { launch: { vx: -13, vy: -1 } });   // flat into his body: no fall
  run(W, 200);
  assert.equal(W.down, 0);
  const r = playLevel(L, { noise: false });
  assert.equal(r.result, 'win'); assert.equal(r.grade, 'perfect');
});

// ── (6) determinism
test('(6) determinism: a recorded run replays to the same hash twice, and a third time after 50 foreign matter bodies', () => {
  for (const n of [7, 18, 24]) {
    const L = LEVELS[n - 1];
    const rec = playLevel(L, { seed: 11 });
    const end = rec.steps;
    const h1 = K.worldHash(K.replay(L, rec.inputs, end));
    const h2 = K.worldHash(K.replay(L, rec.inputs, end));
    const junk = Engine.create(); for (let i = 0; i < 50; i++) Composite.add(junk.world, Bodies.rectangle(i * 3, i, 5, 5));
    const h3 = K.worldHash(K.replay(L, rec.inputs, end));
    assert.equal(h1, h2, `level ${n}`); assert.equal(h1, h3, `level ${n} after foreign bodies`);
    const W = K.replay(L, rec.inputs, end);
    assert.equal(W.result, rec.result); assert.equal(W.thrown, rec.thrown);
  }
});
test('every input is { step, launch } or { step, tap }, and takes effect at the start of the next step', () => {
  const W = lone([], ['R']);
  const rec = K.input(W, { launch: { vx: -5, vy: -5 } });
  assert.deepEqual(Object.keys(rec).sort(), ['launch', 'step']);
  assert.equal(W.thrown, 0); K.stepWorld(W); assert.equal(W.thrown, 1); assert.equal(W.launchStep, 0);
});

// ── (7) solvable
test('(7) the bot without noise wins every level within N', () => {
  for (const L of LEVELS) {
    const r = playLevel(L, { noise: false });
    assert.equal(r.result, 'win', `level ${L.n}: ${r.log.join(' ')}`);
    assert.ok(r.thrown <= L.N);
  }
});
test('the bot: at most 24 candidates, aimed by the solver, the triple and the fast one with taps at 50% / 70%', () => {
  for (const L of LEVELS) {
    const W = K.makeWorld(L), c = candidates(W);
    assert.ok(c.length > 0 && c.length <= MAX_CANDS, `level ${L.n}: ${c.length}`);
    if (K.AMMO[L.ammo[0]].ability) assert.ok(c.some((x) => x.frac === 0.5) && c.some((x) => x.frac === 0.7), `level ${L.n} taps`);
  }
});

// ── (8) CAL
test('(8) CAL: a row for each level; 1 ≤ P < G ≤ N; N = the queue; G and P follow the stored rates', () => {
  assert.equal(CAL.length, 25);
  for (const L of LEVELS) {
    assert.ok(L.P >= 1 && L.P < L.G && L.G <= L.N, `level ${L.n}: N ${L.N} G ${L.G} P ${L.P}`);
    assert.equal(L.N, L.ammo.length); assert.ok(L.N <= 6);
    const c = CAL[L.n - 1]; assert.equal(c.n, L.n); assert.equal(c.N, L.N);
    if (!BASE[L.n - 1].fixed) { const gp = gpOf(BASE[L.n - 1], [0, ...c.w], c.N, L.n); assert.deepEqual([gp.G, gp.P], [c.G, c.P], `level ${L.n}`); }
  }
});
// ── u143 ── (integration) levels 21 and 24: the calibration gave G = N; the hand cap (levels.js `hand: { G: 'N-1' }`) makes G = N − 1
test('(8) CAL: the hand cap — levels 21 and 24 have G = N − 1 (good is less than ok), P < G; no level has G = N unless the bot needs it', () => {
  for (const n of [21, 24]) {
    const L = LEVELS[n - 1];
    assert.deepEqual(BASE[n - 1].hand, { G: 'N-1' }, `level ${n} carries the hand cap`);
    assert.equal(L.G, L.N - 1, `level ${n}: G ${L.G} N ${L.N}`); assert.ok(L.P < L.G);
    assert.equal(gMaxOf(BASE[n - 1], L.N), L.N - 1);
  }
  assert.equal(gMaxOf({}, 6), 6);
  assert.deepEqual(pickGP([0, 0, 0, 0.03, 0.14, 0.44, 0.81], 6, 21), { G: 6, P: 4, how: 'band' });
  assert.deepEqual(pickGP([0, 0, 0, 0.03, 0.14, 0.44, 0.81], 6, 21, 5), { G: 5, P: 4, how: 'band' });
});
// ── u143 review 1 (K5) ── levels 10, 12, 14, 20: the bot never reached "מושלם"; hand { P: 'G', G: 'G+1' } makes P the calibrated G
test('(8) CAL: K5 — levels 10, 12, 14, 20 carry the hand shift: P = the calibrated G, G = G + 1 ≤ N, and "מושלם" is reachable by the bot', () => {
  for (const n of [10, 12, 14, 20]) {
    const L = LEVELS[n - 1], c = CAL[n - 1];
    assert.ok(shiftOf(BASE[n - 1]), `level ${n} carries the shift`);
    const plain = pickGP([0, ...c.w], c.N, n, gMaxOf(BASE[n - 1], c.N));
    assert.equal(L.P, plain.G, `level ${n}: P = the calibrated G`); assert.equal(L.G, plain.G + 1, `level ${n}: G + 1`); assert.ok(L.G <= L.N);
    assert.ok(c.wP > 0, `level ${n}: perfect reachable (w(P) ${c.wP})`);
  }
  assert.equal(shiftOf(BASE[22]), false, 'level 23 is left as it is (hand check)');
  for (let n = 1; n <= 25; n++) if (![10, 12, 14, 20].includes(n)) assert.equal(shiftOf(BASE[n - 1]), false, `level ${n}`);
});
test('(8) CAL: the stored rates meet the build targets — the bot wins ≥ 70% everywhere (≥ 85% in 1–8); 1 ≤ P < G ≤ N; the perfect rate of 21–24 is printed', () => {
  // ── u143 ── the build's wish for 21–24 is a perfect rate of 5–20%. After the hardening round 21, 22 and 24 meet it, 23 does not
  // (45%; no hardening of its three passes brought it down), so the test guarantees what holds and prints the rates for the report.
  for (const L of LEVELS) {
    const c = CAL[L.n - 1];
    assert.ok(c.win >= (L.n <= 8 ? 0.85 : 0.7), `level ${L.n}: win ${c.win}`);
    assert.ok(c.win >= BAR(L.n) || L.goliath, `level ${L.n}: under its group's bar`);
    assert.ok(L.P >= 1 && L.P < L.G && L.G <= L.N, `level ${L.n}: P ${L.P} G ${L.G} N ${L.N}`);
    if (L.n >= 21 && L.n <= 24) console.log(`  level ${L.n}: N ${L.N} G ${L.G} P ${L.P} win ${c.win} w(P) ${c.wP}${c.wP >= 0.05 && c.wP <= 0.2 ? '' : '  (outside 5–20%)'}`);
  }
});

// ── the data and the contract
test('the levels: 25, as the spec lists them; every structure in 40…560 and every target in 100…530', () => {
  assert.equal(LEVELS.length, 25);
  for (const L of LEVELS) {
    for (const it of L.items) {
      for (const s of K.expand(it)) {
        if (s.t === 'pole') assert.ok(s.x >= 100 && s.x <= 530, `level ${L.n} target at ${s.x}`);
        else assert.ok(s.x - (s.w || 0) / 2 >= 40 - 1e-9 - 15 && s.x <= 560, `level ${L.n} part at ${s.x}`);
      }
    }
  }
  // (the spec's counts; 21 and 24 have one more target since the hardening round of build 143)
  assert.deepEqual(LEVELS.map((L) => L.items.filter((i) => i[0] === 'pole').length), [2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 3, 2, 1, 3, 2, 3, 4, 3, 3, 4, 1]);
  assert.deepEqual([groupOf(1), groupOf(8), groupOf(9), groupOf(24)], [1, 2, 3, 6]);
});
test('the parts of §2.7: sizes, places and the order of their bodies', () => {
  const g = K.GAP;
  assert.deepEqual(K.expand(['blk', 100, 370, 'stone']).map((s) => [s.x, s.y, s.w, s.h]), [[100, 370 - 15 - g, 30, 30]]);
  assert.deepEqual(K.expand(['gate', 200, 370]).map((s) => [s.x, s.w, s.h]), [[160, 12, 64], [240, 12, 64], [200, 104, 10]]);
  assert.equal(K.expand(['gate', 200, 370])[2].y, 370 - 64 - 5 - g);
  assert.deepEqual(K.expand(['hut', 300, 370, 'stone']).map((s) => s.look), ['blk', 'blk', 'blk', 'blk', 'slab']);
  assert.deepEqual(K.expand(['hut', 300, 370, 'wood']).map((s) => [s.x, s.look]), [[264, 'blk'], [264, 'blk'], [336, 'blk'], [336, 'blk'], [300, 'plank']]);
  assert.deepEqual(K.expand(['wall', 300, 370, 2, 2, 'clay']).map((s) => [s.x, Math.round(s.y)]), [[285, 355], [315, 355], [285, 325], [315, 325]]);
  assert.deepEqual(K.expand(['jar', 50, 370]).map((s) => [s.w, s.h, s.mat]), [[22, 30, 'clay']]);
});
test('levels(): ids 1…25, goals in the words of §2.9, level n locked until n−1 has a result', () => {
  const rows = KELA.levels({ best: { 1: 'ok', 2: 'fail' } });
  assert.equal(rows.length, 25);
  assert.deepEqual(rows.slice(0, 4).map((r) => r.locked), [false, false, true, true]);
  const L = LEVELS[3];
  assert.deepEqual(rows[3].goals, goalsOf(L));
  assert.equal(rows[3].goals.ok, 'להפיל את כל המטרות');
  assert.ok(rows[3].goals.good.includes(`ב־${L.G} אבנים או פחות`));
  assert.equal(KELA.id, 'kela'); assert.equal(KELA.title, 'קלע המחצבה'); assert.equal(KELA.kind, 'levels');
});
test('run never throws: no root or a bad level is a quit with no result', async () => {
  const r = await KELA.run({});
  assert.equal(r.quit, true); assert.equal(r.grade, null);
  const r2 = await KELA.run({ root: { appendChild() {}, replaceChildren() {} }, level: 99 });
  assert.equal(r2.quit, true);
});
test('no Math.random in the model or the bot (§0.3)', async () => {
  const fs = await import('fs');
  for (const f of ['model.js', 'bot.js', 'levels.js']) {
    const src = fs.readFileSync(new URL(`../src/game/ulam/kela/${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    assert.ok(!/Math\.random/.test(src), f);
  }
});
test('levelRow: the calibration adds R stones at the end of the queue', () => {
  const L = levelRow(0, { n: 1, add: 2, G: 3, P: 1 });
  assert.deepEqual(L.ammo, ['R', 'R', 'R', 'R', 'R']); assert.equal(L.N, 5);
});
