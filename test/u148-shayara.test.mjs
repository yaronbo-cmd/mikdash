// ── u148 ── test/u148-shayara.test.mjs — "שיירת הגמלים" without a browser (spec gal-3 §6.1 shayara, items 1–9, and the checks of
// §4.11 יא, יב, טו.4: solvability with 3 and with 2 hearts, the capture check, the level data, the flood fill, the guard check).
//   node --test test/u148-shayara.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/ulam/shayara/model.js';
import { LEVELS, TABLE, CAL, featuresOf, goalsOf, NAMES, PXP_MARGIN } from '../src/game/ulam/shayara/levels.js';
import { makeBot, playOut, PROFILES } from '../src/game/ulam/shayara/bot.js';
import { SHAYARA } from '../src/game/ulam/shayara/index.js';
import { cameraOf, arrowsOf, focusOf, BOOST_PX, JOY_SIDE } from '../src/game/ulam/shayara/view.js';

const hyp = Math.hypot;
const run = (W, n, f) => { const ev = []; for (let i = 0; i < n && !W.over; i++) { if (f) f(W, i); ev.push(...M.stepWorld(W)); } return ev; };
const steer = (W, a) => M.input(W, { dir: M.quantDir(a) });
/** a small arena with the caravans given */
const lab = (o = {}) => ({ n: 1, arena: [30, 18], start: [5, 9, 0], food: [], jugs: [], rocks: [], bots: [], boss: null, h: 0.8, see: 5, ...o });
const setLvl = (W, lvl) => { W.xp = 3 * (lvl - 1); W.me.lvl = lvl; W.me.len = M.lenOf(lvl); W.me.bstep = -1; };
const routesOf = (L) => [...L.bots.map((B) => ({ B, lvl: B.lvl, hunt: B.kind === 'H' || B.kind === 'E' })), { B: 'boss', lvl: L.boss.lvl, hunt: L.n >= 9 }];

// ── (1) level and length
test('(1) the level is floor(XP/3)+1 and the length 2+level up to 14 camels', () => {
  assert.deepEqual([0, 1, 2, 3, 5, 6, 35, 36].map(M.levelOf), [1, 1, 1, 2, 2, 3, 12, 13]);
  assert.deepEqual([1, 2, 5, 11, 12, 13, 31].map(M.lenOf), [3, 4, 7, 13, 14, 14, 14]);
  const W = M.makeWorld(lab({ food: [[6, 9], [7, 9], [8, 9]] }));
  const ev = run(W, 60);
  assert.equal(W.xp, 3); assert.equal(W.me.lvl, 2); assert.equal(W.me.len, 4);
  assert.ok(ev.some((e) => e.k === 'level' && e.lvl === 2));
});

// ── (2) the touch
const lineBot = (lvl, x = 10, kind = 'P') => ({ lvl, kind, path: [[x, 9], [x + 12, 9]] });
test('(2a) my head into the tail of a smaller caravan: it joins, I get its level in XP', () => {
  const W = M.makeWorld(lab({ bots: [lineBot(2)] })); setLvl(W, 3);
  const ev = run(W, 400);
  const a = ev.find((e) => e.k === 'absorb');
  assert.ok(a, 'absorbed'); assert.equal(a.lvl, 2); assert.equal(W.xp, 6 + 2); assert.equal(W.absorbed, 1); assert.equal(W.lives, 3);
  assert.equal(W.bots[0].on, false);
});
test('(2b) my head into the tail of an equal caravan: both knocked back, no damage, the pair rests 4 units', () => {
  const W = M.makeWorld(lab({ bots: [lineBot(2)] })); setLvl(W, 2);
  const ev = run(W, 400, (W) => steer(W, 0));
  const bumps = ev.filter((e) => e.k === 'bump');
  assert.ok(bumps.length >= 1); assert.equal(W.lives, 3); assert.equal(W.bots[0].on, true);
  assert.ok(W.pairCd.b0 > 0);
});
test('(2c) my head into the tail of a bigger caravan: a heart, a ghost of 6 road units, knocked back, it rests', () => {
  const W = M.makeWorld(lab({ bots: [lineBot(4)], food: [] }));
  let hurt = null;
  for (let i = 0; i < 400 && !hurt; i++) { steer(W, 0); hurt = M.stepWorld(W).find((e) => e.k === 'hurt'); }
  assert.ok(hurt); assert.equal(hurt.mi, 0, 'my head'); assert.ok(hurt.ti > 0, 'its body');
  assert.equal(W.lives, 2); assert.equal(W.ghost, M.GHOST_D); assert.equal(W.bots[0].st, 'rest');
  assert.ok(Math.abs(M.wrap(W.me.ang - Math.PI)) < 0.6, 'knocked back toward me');
  // the ghost runs out after 6 road units of mine: no touch meanwhile, nothing picked up
  const D0 = W.me.D; W.food.push({ i: 99, x: W.me.x - 1, y: W.me.y, on: true, by: null });
  let n = 0;
  while (W.ghost > 0) { const ev = M.stepWorld(W); assert.ok(!ev.some((e) => e.k === 'hurt' || e.k === 'food')); n++; assert.ok(n < 400); }
  assert.ok(Math.abs(W.me.D - D0 - M.GHOST_D) < M.VSTEP + 1e-9);
});
test('(2d) a bigger caravan\'s head into my body is a heart too; a smaller one\'s head into my body joins it', () => {
  // I go down the column x = 10; a caravan comes along y = 8 from the left and meets my body
  const mk = (lvl) => M.makeWorld(lab({ see: 0, start: [10, 3, Math.PI / 2], bots: [{ lvl, kind: 'P', path: [[3.5, 8], [27, 8]] }] }));
  const hitOf = (W, k) => { for (let i = 0; i < 400; i++) { steer(W, Math.PI / 2); const e = M.stepWorld(W).find((e) => e.k === k); if (e) return e; } return null; };
  let W = mk(3); setLvl(W, 2); W.me.D = 0;
  const h = hitOf(W, 'hurt');
  assert.ok(h, 'hurt'); assert.ok(h.mi > 0, 'on my body'); assert.equal(h.ti, 0, 'its head'); assert.equal(W.lives, 2);
  W = mk(1); setLvl(W, 2);
  const a = hitOf(W, 'absorb');
  assert.ok(a, 'absorbed'); assert.equal(W.xp, 3 + 1);
});
test('(2e) the hearts: the third heart lost is the end — fail, grade "fail", the score 0 hearts', () => {
  const W = M.makeWorld(lab({ bots: [lineBot(4)] }), { lives: 1 });
  run(W, 400, (W) => steer(W, 0));
  assert.equal(W.over, 'fail'); assert.equal(W.lives, 0); assert.equal(M.gradeOf(W), 'fail'); assert.equal(M.scoreOf(W), W.xp);
  assert.deepEqual([3, 2, 1].map((lives) => M.gradeOf({ over: 'win', lives })), ['perfect', 'good', 'ok']);
  assert.equal(M.scoreOf({ lives: 2, xp: 17 }), 2017);
  // levels 1–8 (review round 1): 3 hearts short of the level's points is "good"; with them, "perfect"
  const L4 = LEVELS.find((L) => L.pxp > 0 && !L.pch);   // a level whose perfect asks for points only
  assert.ok(L4.pxp > 0);
  assert.equal(M.gradeOf({ over: 'win', lives: 3, xp: L4.pxp - 1, L: L4 }), 'good');
  assert.equal(M.gradeOf({ over: 'win', lives: 3, xp: L4.pxp, L: L4 }), 'perfect');
  assert.ok(goalsOf(L4).perfect.includes(String(L4.pxp)));
  for (const L of LEVELS) assert.ok(L.pxp >= 0 && L.pxp <= M.available(L).avail + L.boss.lvl, `level ${L.n}: pxp ${L.pxp}`);
});
test('(2f) one touch event a step at most, the caravans in file order (§4.11 ח, טו.3); no touch with my own body (ט)', () => {
  const W = M.makeWorld(lab({ bots: [lineBot(4), { lvl: 5, kind: 'P', path: [[10, 9.2], [22, 9.2]] }] }));
  let hurt = null;
  for (let i = 0; i < 400 && !hurt; i++) { steer(W, 0); const ev = M.stepWorld(W); assert.ok(ev.filter((e) => e.k === 'hurt').length <= 1); hurt = ev.find((e) => e.k === 'hurt'); }
  assert.equal(hurt.id, 'b0');
  // a tight circle: the head crosses its own body, nothing happens
  const V = M.makeWorld(lab({ food: [] })); setLvl(V, 12);
  const ev = run(V, 600, (W) => steer(W, W.me.ang + 1.5));
  assert.equal(ev.filter((e) => e.k === 'hurt' || e.k === 'bump').length, 0); assert.equal(V.lives, 3);
});

// ── (3) speeds
test('(3) the speeds: a fleeing caravan 0.8 v, a hunter h·v with h < 1 in every level, the boss calm at 0.5 v and never fleeing', () => {
  // a small one flees when I come within its sight
  const W = M.makeWorld(lab({ start: [3, 9, 0], bots: [{ lvl: 1, kind: 'P', path: [[9, 9], [9, 12], [12, 12], [12, 9]] }] })); setLvl(W, 3);
  let fled = 0;
  for (let i = 0; i < 300; i++) { steer(W, Math.atan2(W.bots[0].y - W.me.y, W.bots[0].x - W.me.x)); const c = W.bots[0], x = c.x, y = c.y, st = c.st; M.stepWorld(W); if (!c.on) break; if (st === 'flee' && c.st === 'flee' && c.x > 1 && c.x < 29 && c.y > 1 && c.y < 17) { assert.ok(Math.abs(hyp(c.x - x, c.y - y) - M.K_FLEE * M.VSTEP) < 1e-9); fled++; } }
  assert.ok(fled > 10);
  for (const L of LEVELS) assert.ok(L.h > 0 && L.h < 1, `level ${L.n}: h = ${L.h}`);
  // the boss: once I am B+1 it goes round its oasis at 0.5 v and does not flee
  const L = LEVELS[0], V = M.makeWorld(L); setLvl(V, L.boss.lvl + 1);
  const b = V.boss; let n = 0;
  for (let i = 0; i < 120; i++) { const x = b.x, y = b.y; M.stepWorld(V); assert.equal(b.st, 'calm'); assert.ok(Math.abs(hyp(b.x - x, b.y - y) - M.K_CALM * M.VSTEP) < 1e-9); n++; }
  assert.equal(n, 120);
  // the hunter, in hunt, closes at h·v
  const H = M.makeWorld(lab({ start: [3, 9, 0], h: 0.85, bots: [{ lvl: 5, kind: 'H', path: [[8, 9], [8, 12], [11, 12], [11, 9]] }] }));
  let seen = 0;
  for (let i = 0; i < 200; i++) { steer(H, Math.PI); const c = H.bots[0], x = c.x, y = c.y, st = c.st; M.stepWorld(H); if (st === 'hunt' && c.st === 'hunt') { assert.ok(Math.abs(hyp(c.x - x, c.y - y) - 0.85 * M.VSTEP) < 1e-9); seen++; } }
  assert.ok(seen > 5);
});

/** the capture check (§4.11 יא.3): I am one level above caravan i, 8 units from its head, and aim only at it → caught within 12 s */
function capture(L, i) {
  const B = L.bots[i], c0 = M.makeWorld(L).bots[i];
  const lvl = B.kind === 'E' ? L.boss.lvl + 1 : B.lvl + 1;
  const free = (x, y) => x > 1.5 && y > 1.5 && x < L.arena[0] - 1.5 && y < L.arena[1] - 1.5 && L.rocks.every(([rx, ry, r]) => hyp(x - rx, y - ry) > r + 1.5);
  const tried = [];
  for (let k = 0; k < 16; k++) {
    const a = Math.PI + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8);   // from the left first (where the player comes from)
    const x = c0.x + Math.cos(a) * 8, y = c0.y + Math.sin(a) * 8;
    if (!free(x, y)) continue;
    const LL = { ...L, start: [x, y, Math.atan2(c0.y - y, c0.x - x)], bots: B.kind === 'E' ? L.bots.filter((q) => q.kind === 'E') : [B], boss: B.kind === 'E' ? L.boss : null };
    const W = M.makeWorld(LL); setLvl(W, lvl); W.food = []; W.jugsOn = [];
    const id = B.kind === 'E' ? 'b' + LL.bots.indexOf(B) : 'b0';
    const r = playOut(LL, 'exact', 1, { world: W, only: id, maxSteps: 12 * 60, until: (W) => !W.bots.find((c) => c.id === id).on });
    const ok = !W.bots.find((c) => c.id === id).on;
    tried.push(`${x.toFixed(1)},${y.toFixed(1)}:${ok ? (r.steps / 60).toFixed(1) + 's' : 'no'}`);
    return { ok, tried };
  }
  return { ok: false, tried };
}
test('(3+) the capture check: every caravan of every level that you can be bigger than is caught within 12 s from 8 units', () => {
  const bad = [];
  for (const L of LEVELS) L.bots.forEach((B, i) => { const r = capture(L, i); if (!r.ok) bad.push(`level ${L.n} bot ${i} (${B.kind}${B.lvl}): ${r.tried.join(' ')}`); });
  assert.deepEqual(bad, []);
});

// ── (4) XP
test('(4) XP available ≥ 1.33 × needed in every level (G eats every bundle within 1 of its loop first), bundles alone < needed', () => {
  for (const L of LEVELS) {
    const a = M.available(L);
    assert.equal(a.need, 3 * L.boss.lvl);
    assert.ok(a.avail >= 1.33 * a.need, `level ${L.n}: ${a.avail} < 1.33 × ${a.need}`);
    assert.ok(a.foodAll < a.need, `level ${L.n}: the bundles alone (${a.foodAll}) reach ${a.need}`);
  }
  // the worst case is really counted: a G over a heap of bundles lowers what is available
  const L = LEVELS.find((L) => L.bots.some((b) => b.kind === 'G'));
  assert.ok(L, 'a level with G');
  const g = M.gFoodOf(L);
  assert.ok([...g.values()].some((v) => v > 0), 'G loops go through bundles (§4.11 ה, 17–20)');
  assert.ok(M.available(L).food < L.food.length);
  // and a G caravan stops eating after 3 levels; its XP on joining is its level then
  const W = M.makeWorld(lab({ start: [3, 3, 0], food: Array.from({ length: 30 }, (_, k) => [10 + (k % 15) * 0.8, 9]), bots: [{ lvl: 2, kind: 'G', path: [[9, 9], [23, 9]] }] }));
  run(W, 900, (W) => steer(W, Math.PI / 2 * 0));
  assert.equal(W.bots[0].lvl, 2 + M.G_MAX_UP);
});

// ── (5) the level data (§4.11 יב, טו.4; ה)
test('(5) loops keep r + 0.6 from every rock centre; caravans and bundles start ≥ r + 0.5 from rocks and 1 from walls', () => {
  for (const L of LEVELS) {
    const [aw, ah] = L.arena;
    for (const B of L.bots) {
      const P = B.path;
      if (B.kind !== 'E') for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        for (const [rx, ry, r] of L.rocks) assert.ok(M.segDist(rx, ry, a[0], a[1], b[0], b[1]) >= r + 0.6, `level ${L.n}: a loop crosses a rock`);
        assert.ok(a[0] >= 1 && a[1] >= 1 && a[0] <= aw - 1 && a[1] <= ah - 1, `level ${L.n}: a loop point by the wall`);
      }
    }
    const W = M.makeWorld(L);
    for (const p of [...W.bots.map((c) => [c.x, c.y]), ...L.food, ...L.jugs]) {
      const [x, y] = p;
      assert.ok(x >= 1 && y >= 1 && x <= aw - 1 && y <= ah - 1, `level ${L.n}: ${p} by the wall`);
      for (const [rx, ry, r] of L.rocks) assert.ok(hyp(x - rx, y - ry) >= r + 0.5, `level ${L.n}: ${p} in a rock`);
    }
    // the boss's circle and the guards' circle stay clear of rocks too
    const ring = L.bots.some((b) => b.kind === 'E') ? M.BOSS_R + M.GUARD_R : M.BOSS_R;
    for (const [rx, ry, r] of L.rocks) assert.ok(hyp(rx - L.boss.at[0], ry - L.boss.at[1]) >= ring + r + 0.6, `level ${L.n}: a rock by the oasis`);
  }
});
test('(5+) every passage between two rocks, or a rock and a wall, is ≥ 3 units wide between the edges (§4.11 טו.4)', () => {
  for (const L of LEVELS) {
    const [aw, ah] = L.arena, R = L.rocks;
    for (let i = 0; i < R.length; i++) {
      const [x, y, r] = R[i];
      for (let j = i + 1; j < R.length; j++) { const gap = hyp(x - R[j][0], y - R[j][1]) - r - R[j][2]; assert.ok(gap >= 3 - 1e-9, `level ${L.n}: rocks ${i},${j} ${gap.toFixed(2)} apart`); }
      for (const gap of [x - r, aw - x - r, y - r, ah - y - r]) assert.ok(gap >= 3 - 1e-9, `level ${L.n}: rock ${i} ${gap.toFixed(2)} from a wall`);
    }
  }
});
test('(5+) the start is ≥ 8 from every bigger caravan\'s route and ≥ R_see + 2 from every hunter\'s (§4.11 יב)', () => {
  for (const L of LEVELS) {
    const [sx, sy] = L.start;
    for (const { B, lvl, hunt } of routesOf(L)) {
      if (lvl <= 1) continue;
      const d = M.routeDist(L, B, sx, sy);
      assert.ok(d >= 8, `level ${L.n}: ${B === 'boss' ? 'boss' : B.kind + B.lvl} ${d.toFixed(2)} from the start`);
      if (hunt) assert.ok(d >= (B === 'boss' ? L.bossSee : L.see) + 2, `level ${L.n}: a hunter ${d.toFixed(2)} from the start`);
    }
  }
});
test('(5+) the flood fill (0.5 grid, 0.6 margin) reaches every bundle, every jug and the boss from the start', () => {
  for (const L of LEVELS) {
    const rc = M.reach(L, 0.6, 0.5);
    for (const p of [...L.food, ...L.jugs, L.boss.at]) assert.ok(rc(p[0], p[1]), `level ${L.n}: ${p} not reached`);
  }
  // and the fill does stop at a wall of rocks
  const shut = lab({ rocks: [[15, 2, 2], [15, 6, 2], [15, 10, 2], [15, 14, 2], [15, 17, 2]] });
  assert.equal(M.reach(shut)(25, 9), false); assert.equal(M.reach(shut)(8, 9), true);
});
test('(5+) the level rows: 24 levels, fields and units (§4.7, טו.1), the groups\' rules (§4.11 ה), level 1 as in יד', () => {
  assert.equal(LEVELS.length, 24); assert.equal(TABLE.length, 24); assert.equal(NAMES.length, 24);
  assert.deepEqual(TABLE[0], { n: 1, arena: [30, 18], start: [3, 9, 0], food: [[6, 9], [8, 7], [8, 11], [10, 9], [13, 9], [16, 7], [16, 11], [19, 9], [13, 2], [13, 16], [23, 3], [23, 15]], jugs: [], rocks: [], bots: [{ lvl: 2, kind: 'P', path: [[11, 3], [15, 3], [15, 7], [11, 7]] }, { lvl: 2, kind: 'P', path: [[11, 11], [15, 11], [15, 15], [11, 15]] }, { lvl: 2, kind: 'P', path: [[17, 2], [21, 2], [21, 5], [17, 5]] }, { lvl: 2, kind: 'P', path: [[17, 13], [21, 13], [21, 16], [17, 16]] }], boss: { lvl: 5, at: [25, 9] }, h: null, see: 5 });
  for (const L of LEVELS) {
    assert.equal(L.n, LEVELS.indexOf(L) + 1);
    assert.ok(Array.isArray(L.jugs) && !('skins' in L)); assert.equal(L.start.length, 3);
    assert.ok(L.jugs.length <= 6);
    const kinds = new Set(L.bots.map((b) => b.kind));
    if (L.n < 9) assert.ok(!kinds.has('H') && !kinds.has('G') && !kinds.has('E'));
    if (L.n >= 9) assert.ok(kinds.has('H'), `level ${L.n}: hunters from 9`);
    if (L.n >= 13) assert.ok(L.rocks.length > 0); else assert.equal(L.rocks.length, 0);
    if (L.n >= 17 && L.n <= 20) assert.ok(kinds.has('G'));
    if (L.n >= 21) assert.equal(L.bots.filter((b) => b.kind === 'E').length, 2);
    if (L.n >= 6) assert.ok(L.jugs.length > 0); else assert.equal(L.jugs.length, 0);
    // 5–8: at least two small ones near a big P's loop (≤ 3) and at least two far from it
    if (L.n >= 5 && L.n <= 8) {
      const big = L.bots.filter((b) => b.kind === 'P' && b.lvl >= L.boss.lvl - 1), small = L.bots.filter((b) => b.lvl < L.boss.lvl - 1);
      const near = small.filter((s) => s.path.some(([x, y]) => big.some((q) => M.routeDist(L, q, x, y) <= 3)));
      assert.ok(big.length >= 1 && near.length >= 2 && small.length - near.length >= 2, `level ${L.n}: safe and risky prey`);
    }
    // 9–12: a third of the bundles by a hunter's loop
    if (L.n >= 9 && L.n <= 12) { const H = L.bots.filter((b) => b.kind === 'H'); const near = L.food.filter(([x, y]) => H.some((q) => M.routeDist(L, q, x, y) <= 2.5)).length; assert.ok(3 * near >= L.food.length, `level ${L.n}: ${near}/${L.food.length}`); }
    // 13–16: at least two passages between rocks, each with a bundle or a caravan's loop in it
    if (L.n >= 13 && L.n <= 16) {
      const pass = [];
      L.rocks.forEach((a, i) => L.rocks.forEach((b, j) => { if (j <= i) return; const gap = hyp(a[0] - b[0], a[1] - b[1]) - a[2] - b[2]; if (gap <= 8) pass.push([a, b]); }));
      const used = pass.filter(([a, b]) => L.food.some(([x, y]) => M.segDist(x, y, a[0], a[1], b[0], b[1]) <= 1.5) || L.bots.some((B) => B.kind !== 'E' && B.path.some(([x, y]) => M.segDist(x, y, a[0], a[1], b[0], b[1]) <= 1.5)));
      assert.ok(used.length >= 2, `level ${L.n}: ${used.length} passages with prey or bundles`);
    }
    const first = { P: 5, boost: 6, H: 9, rocks: 13, G: 17, E: 21 };
    for (const k of featuresOf(L)) assert.ok(first[k] <= L.n, `level ${L.n}: "${k}" before its level`);
    for (const [k, n] of Object.entries(first)) if (L.n === n) assert.ok(featuresOf(L).includes(k), `level ${n} brings "${k}"`);
  }
});


// ── review round 1: a hunter never traps a child
test('(r1) a hunter: "!" for 0.8 s, a chase of at most 4 s, 3 s back to its route, no chase when you are cornered', () => {
  assert.equal(M.ALERT_STEPS, 48); assert.equal(M.CHASE_STEPS, 240); assert.equal(M.COOL_STEPS, 180);
  // I go round in a small circle; the hunter sees me, warns, chases, gives up and cools down
  const W = M.makeWorld(lab({ start: [6, 9, 0], h: 0.95, see: 7, bots: [{ lvl: 9, kind: 'H', path: [[12, 9], [12, 12], [15, 12], [15, 9]] }] }));
  const c = W.bots[0]; const log = [];
  for (let i = 0; i < 1500 && !W.over; i++) { steer(W, Math.PI + i * 0.004); const st = c.st; M.stepWorld(W); if (c.st !== st) log.push([W.step, c.st]); }
  const a = log.find(([, s]) => s === 'alert'), h = log.find(([k, s]) => s === 'hunt' && k > a[0]);
  assert.ok(a && h, JSON.stringify(log)); assert.equal(h[0] - a[0], M.ALERT_STEPS);
  const end = log.find(([k, s]) => k > h[0] && s !== 'hunt');
  assert.ok(end && end[0] - h[0] <= M.CHASE_STEPS);
  if (end[1] === 'rest') { const next = log.find(([k, s]) => k > end[0] && s === 'alert'); assert.ok(!next || next[0] - end[0] >= M.COOL_STEPS); }
  // cornered: every way out within 90° of straight away from it is shut within 4 → it does not start
  const V = M.makeWorld(lab({ start: [0.6, 0.6, Math.PI * 1.25], see: 7, bots: [{ lvl: 9, kind: 'H', path: [[4.5, 4.5], [8, 4.5], [8, 8], [4.5, 8]] }] }));
  assert.equal(M.canEscape(V, V.bots[0]), false);
  for (let i = 0; i < 30; i++) { steer(V, Math.PI * 1.25); M.stepWorld(V); assert.notEqual(V.bots[0].st, 'alert'); }
  const O = M.makeWorld(lab({ start: [3, 9, 0], bots: [{ lvl: 9, kind: 'H', path: [[8, 9], [8, 12], [11, 12], [11, 9]] }] }));
  assert.equal(M.canEscape(O, O.bots[0]), true);
});

// ── (6) the wall
test('(6) the wall and the rocks: a head driven into them slides along, no damage, never out of the arena', () => {
  const W = M.makeWorld(lab({ start: [5, 3, -Math.PI / 2], rocks: [[20, 2.5, 1]] }));
  const x0 = W.me.x;
  const ev = run(W, 600, (W) => steer(W, -Math.PI / 2 + 0.4));
  assert.ok(W.me.x > x0 + 15, 'slid along the wall'); assert.equal(W.lives, 3); assert.equal(ev.filter((e) => e.k === 'hurt').length, 0);
  assert.ok(W.me.y >= M.R_HEAD - 1e-9);
  const V = M.makeWorld(lab({ start: [3, 9.4, 0], rocks: [[10, 9, 1.5]] }));
  run(V, 600, (W) => { steer(W, 0); assert.ok(hyp(W.me.x - 10, W.me.y - 9) >= 1.5 + M.R_HEAD - 1e-9); });
  assert.ok(V.me.x > 12, 'went round the rock'); assert.equal(V.lives, 3);
  // a fleeing caravan by the wall slides along it and does not stick
  const F = M.makeWorld(lab({ start: [3, 9, 0], bots: [{ lvl: 1, kind: 'P', path: [[8, 2], [12, 2], [12, 4], [8, 4]] }] })); setLvl(F, 3);
  const c = F.bots[0]; let D0 = null;
  run(F, 400, (W) => { steer(W, Math.atan2(c.y - W.me.y, c.x - W.me.x)); if (c.st === 'flee' && D0 == null) D0 = c.D; });
  assert.ok(D0 != null && (c.D - D0 > 5 || !c.on));
});

// ── (7) solvability (§4.11 יא)
test('(7) the bot with no noise wins every level with 3 hearts, and also when it starts with 2', () => {
  const bad = [];
  for (const L of LEVELS) {
    // a level with a points target ("perfect" needs pxp XP too): 3 hearts is the check, and perfect is reached by the recorded run
    // (integration round 3) both clear the points with a margin of PXP_MARGIN, playing for pxp + PXP_MARGIN
    const hold = L.pxp ? L.pxp + PXP_MARGIN : 0;
    const a = playOut(L, 'exact', 1, { holdXp: hold });
    // the no-noise run is never within the margin: it clears the target by it, or (22: only a skilled run reaches it) ends that far short
    if (L.pxp && a.W.xp < hold && a.W.xp > L.pxp - PXP_MARGIN) bad.push(`level ${L.n}: the no-noise run ends with ${a.W.xp} points, target ${L.pxp} ± ${PXP_MARGIN}`);
    if ((L.pxp || L.pch) && a.grade === 'good' && a.W.lives >= 3) a.grade = 'perfect';
    if (L.pxp || L.pch) {
      const c = CAL[L.n - 1], p = playOut(L, c.rates.perfProf, c.pseed, { holdXp: hold });
      if (p.grade !== 'perfect') bad.push(`level ${L.n}: the recorded perfect run (seed ${c.pseed}) is ${p.grade}`);
      if (L.pxp && p.W.xp < hold) bad.push(`level ${L.n}: the recorded perfect run ends with ${p.W.xp} points, target ${L.pxp} + ${PXP_MARGIN}`);
    }
    if (a.grade !== 'perfect') bad.push(`level ${L.n}: ${a.grade} (${a.W.lives} hearts, ${(a.steps / 60).toFixed(0)} s)`);
    const b = playOut(L, 'exact', 1, { lives: 2 });
    if (b.grade !== 'good') bad.push(`level ${L.n} with 2: ${b.grade}`);
  }
  assert.deepEqual(bad, []);
});
test('(7+) the guard check (21–24): from B+1, 10 units from the boss, the bot reaches it within 20 s without a heart, both ways in', () => {
  const bad = [];
  for (const L of LEVELS.filter((L) => L.bots.some((b) => b.kind === 'E'))) {
    const hx = L.boss.at[0], hy = L.boss.at[1] - M.BOSS_R;
    for (const a of [Math.PI - 0.7, Math.PI + 0.7]) {
      const x = hx + Math.cos(a) * 10, y = Math.max(2, Math.min(L.arena[1] - 2, hy + Math.sin(a) * 10));
      const LL = { ...L, start: [x, y, a + Math.PI] };
      const W = M.makeWorld(LL); setLvl(W, L.boss.lvl + 1); W.green = true;
      const r = playOut(LL, 'exact', 1, { world: W, maxSteps: 20 * 60 });
      if (W.over !== 'win' || W.lives < 3) bad.push(`level ${L.n} from ${x.toFixed(1)},${y.toFixed(1)}: ${r.grade} ${W.lives} hearts`);
    }
  }
  assert.deepEqual(bad, []);
});

// ── (8) determinism
test('(8) determinism: the same inputs give the same world; the same bot seed gives the same inputs; no Math.random', async () => {
  for (const n of [3, 12, 22]) {
    const L = LEVELS[n - 1];
    const a = playOut(L, 'mid', 7, { maxSteps: 3000 }), b = playOut(L, 'mid', 7, { maxSteps: 3000 });
    assert.equal(M.hashState(a.W), M.hashState(b.W)); assert.deepEqual(a.W.inputs, b.W.inputs);
    const R = M.replay(L, a.W.inputs, a.W.step);
    assert.equal(M.hashState(R), M.hashState(a.W), `level ${n}: the replay`);
    const c = playOut(L, 'mid', 8, { maxSteps: 3000 });
    assert.notDeepEqual(c.W.inputs, a.W.inputs);
  }
  const fs = await import('node:fs');
  for (const f of ['model', 'bot', 'levels']) {
    const s = fs.readFileSync(new URL(`../src/game/ulam/shayara/${f}.js`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    assert.ok(!/Math\.random/.test(s), `${f}.js uses Math.random`);
  }
  // an input acts from the next step, quantized to 1/256 of a turn
  const W = M.makeWorld(lab());
  M.input(W, { dir: 64 }); assert.equal(W.me.want, 0);
  M.stepWorld(W); assert.ok(Math.abs(W.me.want - Math.PI / 2) < 1e-12);
  assert.equal(M.quantDir(-Math.PI / 2), 192); assert.equal(M.quantDir(Math.PI * 2), 0);
});
test('(8+) "רוח": a jug, ×1.6 for 12 road units, at most 3 jugs, a second press meanwhile does nothing', () => {
  const W = M.makeWorld(lab({ start: [3, 9, 0], jugs: [[5, 9], [6, 9], [7, 9], [8, 9]] }));
  run(W, 90);
  assert.equal(W.jugs, M.JUGS_MAX); assert.equal(W.jugsOn.filter((j) => j.on).length, 1);
  M.input(W, { boost: true }); M.input(W, { boost: true });
  const x = W.me.x; M.stepWorld(W);
  assert.equal(W.jugs, 2); assert.ok(Math.abs(W.me.x - x - M.BOOST_K * M.VSTEP) < 1e-9);
  const D0 = W.me.D - M.BOOST_K * M.VSTEP;
  while (W.boostD > 0) M.stepWorld(W);
  assert.ok(Math.abs(W.me.D - D0 - M.BOOST_D) < M.BOOST_K * M.VSTEP);
});

// ── (9) CAL
test('(9) CAL: one row a level (or none yet), h in [0.70, 0.95], R_see ≥ 5, levels 1–8 keep h, rates in [0, 1] and marked', () => {
  assert.ok(Array.isArray(CAL)); assert.ok(CAL.length === 0 || CAL.length === 24);
  CAL.forEach((c, k) => {
    const L = LEVELS[k];
    assert.equal(c.n, k + 1);
    if (L.n >= 9) { assert.ok(c.h >= 0.70 - 1e-9 && c.h <= 0.95 + 1e-9, `level ${L.n}: h ${c.h}`); assert.equal(L.h, c.h); }
    else assert.equal(c.h ?? null, null, `level ${L.n}: no hunters, h stays`);
    assert.ok(c.see >= 5 && c.bossSee >= 5);
    if (L.n <= 4) { assert.equal(c.see, TABLE[k].see); assert.equal(c.bossSee, 6); }
    for (const v of [c.rates.ok, c.rates.perfect]) assert.ok(v >= 0 && v <= 1); assert.ok(c.rates.seeds >= 50);
    assert.ok(typeof c.ok === 'boolean' && typeof c.band === 'boolean');
  });
});

// ── the hall's contract (wave-2 §7)
test('the contract: id, title, kind, levels(ctx) with locks and goals, run never throws, quit with nothing to play on', async () => {
  assert.equal(SHAYARA.id, 'shayara'); assert.equal(SHAYARA.kind, 'levels'); assert.equal(SHAYARA.title, 'שיירת הגמלים');
  const ls = SHAYARA.levels({ best: { 1: 'ok', 2: 'fail' } });
  assert.equal(ls.length, 24);
  assert.deepEqual(ls.slice(0, 4).map((l) => l.locked), [false, false, true, true]);
  assert.deepEqual(ls[0].goals, goalsOf(LEVELS[0])); assert.equal(ls[20].news.includes('E'), true);
  assert.ok(SHAYARA.levels({}).every((l, i) => l.locked === i > 0));
  for (const ctx of [{}, { root: null, level: 1 }, { root: {}, level: 99 }, { root: { replaceChildren() {} }, level: 3 }]) {
    const r = await SHAYARA.run(ctx);
    assert.equal(r.quit, true); assert.equal(r.grade, null); assert.equal(r.done, true); assert.equal(r.score, 0);
  }
  assert.equal(typeof SHAYARA.card({}).destroy, 'function'); // no DOM: a no-op card
  assert.ok(Object.keys(PROFILES).join() === 'begin,mid,pro,exact');
});

// ── review round 1: the screen
test('(r1) the camera never shows outside the arena; the wind button ≥ 88 px; the ring in the left 55%; green arrows for prey', () => {
  for (const [Wd, Hd] of [[640, 360], [844, 390]]) for (const L of [LEVELS[0], LEVELS[23]]) {
    const W = M.makeWorld(L);
    for (const [x, y, a] of [[0.5, 0.5, Math.PI], [L.arena[0] - 0.5, L.arena[1] - 0.5, 0], [L.arena[0] / 2, 0.5, -Math.PI / 2]]) {
      W.me.x = x; W.me.y = y; W.me.ang = a;
      const c = cameraOf(W, Wd, Hd), hw = Wd / c.s / 2, hh = Hd / c.s / 2;
      assert.ok(c.cx - hw >= -1e-9 && c.cx + hw <= L.arena[0] + 1e-9, `x at ${Wd}`);
      assert.ok(c.cy - hh >= -1e-9 && c.cy + hh <= L.arena[1] + 1e-9, `y at ${Wd}`);
    }
  }
  assert.ok(BOOST_PX >= 88); assert.equal(JOY_SIDE, 0.55);
  const W = M.makeWorld(lab({ start: [3, 9, 0], bots: [{ lvl: 1, kind: 'P', path: [[12, 9], [12, 12], [15, 12], [15, 9]] }, { lvl: 1, kind: 'P', path: [[3, 14], [6, 14], [6, 16], [3, 16]] }] })); setLvl(W, 3);
  const prey = arrowsOf(W).filter((a) => a.small);
  assert.equal(prey.length, 2); assert.equal(prey[0].c.id, 'b1');
});

// ── review round 2: one caravan to join and one danger, highlighted
test('(r2) focus: the nearest caravan you can join and the nearest bigger one within its sight, one of each', () => {
  const W = M.makeWorld(lab({ start: [3, 9, 0], see: 5, bots: [
    { lvl: 1, kind: 'P', path: [[12, 9], [12, 12], [15, 12], [15, 9]] }, { lvl: 1, kind: 'P', path: [[7, 3], [9, 3], [9, 5], [7, 5]] },
    { lvl: 6, kind: 'P', path: [[6, 12], [9, 12], [9, 15], [6, 15]] }, { lvl: 7, kind: 'P', path: [[24, 3], [27, 3], [27, 6], [24, 6]] }] }));
  setLvl(W, 3);
  const f = focusOf(W);
  assert.equal(f.prey.id, 'b1'); assert.equal(f.danger.id, 'b2');
  W.ghost = 3; assert.equal(focusOf(W).danger, null);   // a ghost has nothing to fear
});

// ── review round 3: a hunt chain on the levels whose points cluster at "all there is"
test('(r3) perfect may also ask for a hunt chain (pch), said on the level card; only the hunts the child sees count', () => {
  const L3 = LEVELS[2];
  assert.ok(L3.pch >= 2);
  const W = { over: 'win', lives: 3, xp: L3.pxp, maxChain: L3.pch - 1, L: L3 };
  assert.equal(M.gradeOf(W), 'good');
  W.maxChain = L3.pch; assert.equal(M.gradeOf(W), 'perfect');
  assert.ok(goalsOf(L3).perfect.includes('ציד'));
  for (const L of LEVELS) assert.ok(L.pch >= 0 && L.pch <= 4 && (!L.pch || L.pch <= L.bots.length), `level ${L.n}: pch ${L.pch}`);
});
