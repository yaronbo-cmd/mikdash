/* ── u143 ── kela/model.js — "קלע המחצבה" without a DOM (spec docs/specs/mischakei-beinayim-gal-2-he.md §2, §0.3).
 * The physics of one level on matter-js 0.20.0 (the vendored copy, the same file the old sling loads), a fixed step of 1/60 s:
 *   makeWorld(def)           build the level (ground, the slinger's rock, the items in file order), settle 90 steps with the
 *                            targets held still, then put everything to sleep (§2.3). Damage counts only from the first throw.
 *   input(W, action)         record { step, launch:{vx,vy} } or { step, tap:true }; it takes effect at the start of the next step
 *   stepWorld(W)             one step → the events of that step ({k:'hit'|'break'|'down'|'split'|'boost'|'goliath'|'fell'|'win'|'fail'})
 *   decide(W, s)             the shared decision (game and bot): 'win' | 'settled' | null (s = steps since the last launch)
 *   replay(def, inputs, n)   a fresh world with the recorded inputs played up to step n (the bot's snapshot; exact by §0.3)
 *   arc(v, steps) · velOf(pull, type) · solve(p, lob, type)   copied from src/games/sling.js with this game's constants
 * No Math.random anywhere here. The levels' data are in levels.js; the bot in bot.js.
 * ──────────────────────────────────────────────────────────────────────────── */
import Matter from '../../../games/vendor/matter.min.js';

const { Engine, Bodies, Body, Composite, Events, Sleeping } = Matter;

// ── u143 ── the world (§2.2, §2.3)
export const WW = 800, WH = 400, GROUND = 370, STEP_MS = 1000 / 60;
export const ROCK = { x0: 650, x1: 800, y0: 302, y1: 370 };
export const ANCHOR = { x: 666, y: 258 }, HAND = { x: 680, y: 246 };
export const MAXPULL = 110, MINPULL = 16, VMAX = 13.0, FA = 0.002;
export const G_STEP = 0.001 * STEP_MS * STEP_MS;   // 0.2778 units/step²
export const SETTLE = 90, READY = 66, LIFE = 480, DECIDE_MIN = 132, DECIDE_MAX = 360, STILL_V = 0.25;
export const GAP = 0.4;
export const OUT = { x0: -80, x1: 880, y1: 460 }, TOUT = { x0: -30, x1: 830, y1: 430 };

// ── u143 ── materials (§2.4) and stones (§2.5)
export const MAT = {
  clay: { density: 0.0006, friction: 0.5, frictionStatic: 0.6, restitution: 0.05, hp: 10, score: 300, he: 'חרס' },
  wood: { density: 0.0009, friction: 0.7, frictionStatic: 0.9, restitution: 0, hp: 30, score: 500, he: 'עץ' },
  stone: { density: 0.0024, friction: 0.7, frictionStatic: 0.9, restitution: 0, hp: 150, score: 1000, he: 'אבן' },
};
export const AMMO = {
  R: { r: 8.5, density: 0.006, vmax: VMAX, ability: null, K: { clay: 1, wood: 1, stone: 1, target: 1 }, he: 'אבן' },
  Q: { r: 8.5, density: 0.006, vmax: VMAX, ability: 'split', K: { clay: 2, wood: 0.5, stone: 0.3, target: 1 }, he: 'שלישייה' },
  F: { r: 7, density: 0.006, vmax: VMAX, ability: 'speed', K: { clay: 0.5, wood: 2, stone: 0.3, target: 1 }, he: 'מהירה' },
  H: { r: 12, density: 0.012, vmax: 0.9 * VMAX, ability: null, K: { clay: 1, wood: 1, stone: 2, target: 1 }, he: 'כבדה' },
};
export const PEBBLE = { r: 5, density: 0.006 }, SPLIT_DEG = 12, BOOST = 1.8;
export const SHOT_OPTS = { restitution: 0.2, friction: 0.5, frictionAir: FA };   // (from the old sling)
export const TARGET = { density: 0.0008, friction: 0.7, frictionStatic: 0.9 };
export const TARGET_INERTIA = 4;
export const MIN_VN = 1.0, TARGET_E = 8;
export const SCORE = { target: 5000, spare: 10000 };
export const WEAK_K = 0.25;

const dAng = (a) => { let x = a % (2 * Math.PI); if (x > Math.PI) x -= 2 * Math.PI; if (x < -Math.PI) x += 2 * Math.PI; return x; };

/* ── u143 ── the ready-made parts (§2.7): each → a list of body specs, in the table's order ── */
const rect = (x, y, w, h, mat, look) => ({ t: 'block', x, y, w, h, mat, look });
const blk = (x, y, m) => [rect(x, y - 15 - GAP, 30, 30, m, 'blk')];
const col = (x, y, n, m) => { const o = []; for (let i = 0; i < n; i++) o.push(...blk(x, y - 30 * i, m)); return o; };
const post = (x, y) => [rect(x, y - 32 - GAP, 12, 64, 'wood', 'post')];
const plank = (x, y, L) => [rect(x, y - 5 - GAP, L, 10, 'wood', 'plank')];
const slab = (x, y, L) => [rect(x, y - 9 - GAP, L, 18, 'stone', 'slab')];
const jar = (x, y) => [rect(x, y - 15 - GAP, 22, 30, 'clay', 'jar')];
const gate = (x, y) => [...post(x - 40, y), ...post(x + 40, y), ...plank(x, y - 64, 104)];
const hut = (x, y, m) => [...col(x - 36, y, 2, m), ...col(x + 36, y, 2, m), ...(m === 'stone' ? slab(x, y - 60, 110) : plank(x, y - 60, 110))];
const wall = (x, y, c, r, m) => { const o = []; for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) o.push(...blk(x + 30 * (i - (c - 1) / 2), y - 30 * j, m)); return o; };
const hill = (x, w, h) => [{ t: 'hill', x, y: GROUND - h / 2, w, h }];
const pole = (x, y, head, h) => [{ t: 'pole', x, y, head, h }];
export const PARTS = { blk, col, post, plank, slab, jar, gate, hut, wall, hill, pole };
/** the specs of one item row ['gate', 380, 370] */
export function expand(item) { const f = PARTS[item[0]]; if (!f) throw new Error('kela: unknown part ' + item[0]); return f(...item.slice(1)); }

/* ── u143 ── a target (the old sling's compound body: foot 14×6, shaft 6×h, a helmet / a round shield / the great shield) ── */
function makePole(s) {
  const { x, y, head, h } = s, top = y - 6 - h;
  const foot = Bodies.rectangle(x, y - 3 - GAP, 14, 6, { density: TARGET.density });
  const shaft = Bodies.rectangle(x, y - 6 - h / 2 - GAP, 6, h, { density: TARGET.density });
  const hd = head === 'helmet' ? Bodies.rectangle(x, top - 7 - GAP, 24, 14, { density: TARGET.density })
    : head === 'great' ? Bodies.rectangle(x, top + 20 - GAP, 16, 52, { density: TARGET.density })
      : Bodies.circle(x, top + 8 - GAP, 13, { density: TARGET.density });
  foot.plugin = { kind: 'foot', w: 14, h: 6 }; shaft.plugin = { kind: 'shaft', w: 6, h }; hd.plugin = { kind: head, w: head === 'great' ? 16 : 24, h: head === 'great' ? 52 : 14 };
  const b = Body.create({ parts: [foot, shaft, hd], friction: TARGET.friction, frictionStatic: TARGET.frictionStatic });
  b.label = 'target';
  // ── u143 ── the spec gives no inertia. matter's own (from the parts) lets these tall poles on a 14-unit foot tip over by themselves
  // once awake (contact-solver jitter): 275 of 656 heights × places alone on the ground, and in 13 of 24 levels with everything awake
  // (300 steps). ×2 cures the ground; ×4 also the poles on planks and slabs: none tips in any level, alone or all awake.
  Body.setInertia(b, b.inertia * TARGET_INERTIA);
  b.plugin = { kind: 'target', head, h };
  return b;
}

/* ── u143 ── Goliath (the old level 10, moved by (+332, −220)): static parts, the forehead sensor, the fall forward ── */
function addGoliath(W, gx) {
  const add = (b) => { Composite.add(W.engine.world, b); return b; };
  const st = (x, y, w, h) => add(Bodies.rectangle(gx + x, y, w, h, { isStatic: true, label: 'goliath' }));
  const parts = [st(0, GROUND - 42, 34, 84), st(0, GROUND - 130, 56, 96), st(-2, GROUND - 196, 30, 34), st(-2, GROUND - 222, 34, 16)];
  const brow = add(Bodies.circle(gx + 12, GROUND - 205, 9, { isStatic: true, isSensor: true, label: 'forehead' }));
  W.goliath = { x: gx, parts, brow, fall: -1, ang: 0, down: false, hit: null, hitAt: null };
}

/** how far a held pole's foot is above what is under it (the ground, a hill, a block) */
function dropTo(W, t) {
  const f = (t.parts.find((p) => p.plugin && p.plugin.kind === 'foot') || t).bounds;
  let top = GROUND;
  for (const b of [...W.blocks, ...W.hills]) { const bb = b.bounds; if (bb.max.x > f.min.x + 0.5 && bb.min.x < f.max.x - 0.5 && bb.min.y >= f.max.y - 1 && bb.min.y < top) top = bb.min.y; }
  return Math.max(0, top - f.max.y - 0.02);
}
const matOf = (b) => (b.plugin && b.plugin.kind === 'target' ? 'target' : b.plugin && b.plugin.mat) || null;
const isShot = (b) => !!(b.plugin && b.plugin.kind === 'shot');

/** build one level (def: { ammo, items, weak, goliath }) — the ground, the rock, the items in file order, then settle */
export function makeWorld(def) {
  const engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
  engine.gravity.x = 0; engine.gravity.y = 1; engine.gravity.scale = 0.001;
  const W = {
    def, engine, step: 0, ammo: (def.ammo || ['R']).slice(), thrown: 0, launchStep: -1, armed: false,
    blocks: [], targets: [], props: [], hills: [], shots: [], cur: null, inputs: [], pending: [], ev: [], hitq: [],
    score: 0, broken: 0, down: 0, result: null, resultStep: -1, goliath: null, downAt: [],
  };
  const add = (b) => { Composite.add(engine.world, b); return b; };
  add(Bodies.rectangle(400, GROUND + 60, 1600, 120, { isStatic: true, friction: 0.9, label: 'ground' }));   // x −400…1200, top 370
  add(Bodies.rectangle((ROCK.x0 + ROCK.x1) / 2, (ROCK.y0 + ROCK.y1) / 2, ROCK.x1 - ROCK.x0, ROCK.y1 - ROCK.y0, { isStatic: true, friction: 0.9, label: 'rock' }));
  const weak = new Set((def.weak || []).map(([i, j]) => i + ':' + j));
  (def.items || []).forEach((it, i) => {
    expand(it).forEach((s, j) => {
      if (s.t === 'hill') { const b = add(Bodies.rectangle(s.x, s.y, s.w, s.h, { isStatic: true, friction: 0.9, label: 'hill' })); b.plugin = { kind: 'hill', w: s.w, h: s.h }; W.hills.push(b); return; }
      if (s.t === 'pole') {
        const b = add(makePole(s)); b.plugin.item = i;
        if (def.goliath) { b.plugin.kind = 'prop'; W.props.push(b); } else W.targets.push(b);
        return;
      }
      const m = MAT[s.mat], wk = weak.has(i + ':' + j);
      const b = add(Bodies.rectangle(s.x, s.y, s.w, s.h, { density: m.density, friction: m.friction, frictionStatic: m.frictionStatic, restitution: m.restitution, label: 'block' }));
      const hp = m.hp * (wk ? WEAK_K : 1);
      b.plugin = { kind: 'block', mat: s.mat, look: s.look, w: s.w, h: s.h, hp, hp0: hp, weak: wk, item: i, part: j };
      W.blocks.push(b);
    });
  });
  if (def.goliath) { addGoliath(W, def.goliath.x); W.targets.push({ goliath: true, down: false, plugin: { kind: 'goliath' } }); }
  Events.on(engine, 'collisionStart', (e) => onContacts(W, e.pairs));
  // the settling (from the old sling): the targets held still for 90 steps, then free, still and asleep
  const poles = [...W.targets.filter((t) => !t.goliath), ...W.props];
  for (const b of poles) Body.setStatic(b, true);
  for (let i = 0; i < SETTLE; i++) Engine.update(engine, STEP_MS);
  for (const b of poles) { Body.setStatic(b, false); Body.setVelocity(b, { x: 0, y: 0 }); Body.setAngularVelocity(b, 0); }
  // ── u143 ── a held target stays where it was put while what is under it settles (up to ~2 units): let it down onto it, so a
  // pole that wakes later does not drop and tip (the spec's settling leaves the gap; measured: 11 of 24 levels lost a pole that way)
  for (const b of poles) { const d = dropTo(W, b); if (d > 0) Body.setPosition(b, { x: b.position.x, y: b.position.y + d }); }
  for (const b of [...W.blocks, ...poles]) { Body.setVelocity(b, { x: 0, y: 0 }); Body.setAngularVelocity(b, 0); b.plugin.x0 = b.position.x; b.plugin.y0 = b.position.y; b.plugin.a0 = b.angle; Sleeping.set(b, true); }
  W.hitq.length = 0;
  return W;
}

/* ── u143 ── the damage (§2.4): at the start of each contact, E = ½ μ vn², times K against a stone of the sling ── */
function onContacts(W, pairs) {
  for (const p of pairs) {
    const pa = p.bodyA, pb = p.bodyB;
    const a = pa.parent || pa, b = pb.parent || pb;
    if (pa.isSensor || pb.isSensor) {
      const g = W.goliath, sh = isShot(a) ? a : isShot(b) ? b : null;
      if (g && g.fall < 0 && !g.hit && sh && (pa.label === 'forehead' || pb.label === 'forehead')) g.hit = sh;
      continue;
    }
    if (isShot(a)) a.plugin.touched = true;
    if (isShot(b)) b.plugin.touched = true;
    if (!W.armed) continue;
    const n = p.collision && p.collision.normal; if (!n) continue;
    const vn = Math.abs((a.velocity.x - b.velocity.x) * n.x + (a.velocity.y - b.velocity.y) * n.y);
    if (vn < MIN_VN) continue;
    const mu = a.isStatic ? b.mass : b.isStatic ? a.mass : (a.mass * b.mass) / (a.mass + b.mass);
    const E = 0.5 * mu * vn * vn;
    const sup = p.collision.supports && p.collision.supports[0];
    for (const [t, o] of [[a, b], [b, a]]) {
      if (t.isStatic || isShot(t)) continue;
      const m = matOf(t); if (!m) continue;
      const K = isShot(o) ? AMMO[o.plugin.type].K[m] : 1;
      W.hitq.push({ t, e: E * K, vn, shot: isShot(o), x: sup ? sup.x : t.position.x, y: sup ? sup.y : t.position.y });
    }
  }
}

/** record an input; it takes effect at the start of the next step (§0.3) */
export function input(W, action) {
  const rec = { step: W.step, ...action };
  W.inputs.push(rec); W.pending.push(rec);
  return rec;
}
/** the next stone can leave now (§2.3: 66 steps after the one before; one in the air at a time) */
export const canLaunch = (W) => !W.result && W.thrown < W.ammo.length && (W.thrown === 0 || W.step - W.launchStep >= READY);
/** a tap now would use the flying stone's ability (§2.2: from leaving until its first contact) */
export const canTap = (W) => { const c = W.cur; return !W.result && !!c && !c.plugin.touched && !c.plugin.used && !!AMMO[c.plugin.type].ability && !c.plugin.gone; };
export const nextType = (W) => W.ammo[W.thrown] || null;
export const stepsSinceLaunch = (W) => (W.launchStep < 0 ? W.step : W.step - W.launchStep);

function shotBody(W, type, x, y, r, density, v, group) {
  const b = Bodies.circle(x, y, r, { density, ...SHOT_OPTS, label: 'shot' });
  if (group) b.collisionFilter.group = group;
  b.plugin = { kind: 'shot', type, throw: W.thrown, born: W.launchStep, touched: false, used: false, gone: false, r };
  Composite.add(W.engine.world, b);
  Body.setVelocity(b, v);
  W.shots.push(b);
  return b;
}
function apply(W, a) {
  if (a.launch) {
    if (!canLaunch(W)) return;
    const type = nextType(W), A = AMMO[type];
    W.launchStep = W.step; W.thrown++; W.armed = true;
    W.cur = shotBody(W, type, ANCHOR.x, ANCHOR.y, A.r, A.density, { x: a.launch.vx, y: a.launch.vy }, 0);
    W.ev.push({ k: 'launch', type, n: W.thrown });
  } else if (a.tap) {
    if (!canTap(W)) return;
    const c = W.cur, A = AMMO[c.plugin.type];
    c.plugin.used = true;
    if (A.ability === 'speed') {
      Body.setVelocity(c, { x: c.velocity.x * BOOST, y: c.velocity.y * BOOST });
      W.ev.push({ k: 'boost', x: c.position.x, y: c.position.y });
    } else if (A.ability === 'split') {
      const p = { x: c.position.x, y: c.position.y }, sp = Math.hypot(c.velocity.x, c.velocity.y), th = Math.atan2(c.velocity.y, c.velocity.x);
      removeShot(W, c);
      const kids = [];
      for (const d of [-SPLIT_DEG, 0, SPLIT_DEG]) {
        const q = th + (d * Math.PI) / 180;
        const k = shotBody(W, 'Q', p.x, p.y, PEBBLE.r, PEBBLE.density, { x: Math.cos(q) * sp, y: Math.sin(q) * sp }, -W.thrown);
        k.plugin.pebble = true; k.plugin.used = true; kids.push(k);
      }
      W.cur = kids[1];
      W.ev.push({ k: 'split', x: p.x, y: p.y });
    }
  }
}
/** (tests and tools) a stone of the sling put straight into the world at (x, y) with velocity v; it arms the damage */
export function spawnShot(W, type, x, y, v, pebble = false) {
  const A = AMMO[type];
  W.armed = true;
  const b = shotBody(W, type, x, y, pebble ? PEBBLE.r : A.r, pebble ? PEBBLE.density : A.density, v, 0);
  if (pebble) { b.plugin.pebble = true; b.plugin.used = true; }
  return b;
}
function removeShot(W, b) { if (b.plugin.gone) return; b.plugin.gone = true; Composite.remove(W.engine.world, b); }

/** the Goliath hit (after the step: the pairs still hold his bodies inside it) */
function fell(W) {
  const g = W.goliath, sh = g.hit; g.fall = 0; g.hitAt = { x: g.brow.position.x, y: g.brow.position.y };
  for (const b of [...g.parts, g.brow]) Composite.remove(W.engine.world, b);
  if (!sh.plugin.gone) Body.setVelocity(sh, { x: -sh.velocity.x * 0.2, y: -2 });
  // ── u143 ── he counts as fallen at the blow (the fall forward is the picture): "מושלם = באבן הראשונה" stays possible
  W.targets[0].down = true; W.down++; W.score += SCORE.target; W.downAt.push(W.step);
  W.ev.push({ k: 'goliath', x: g.hitAt.x, y: g.hitAt.y, n: W.thrown, i: 0 });
}
export const GOLIATH_FALL = 57;   // steps (0.95 s, the old fall)

/** one step of 1/60 s → the events of this step */
export function stepWorld(W) {
  for (const a of W.pending) apply(W, a);
  W.pending.length = 0;
  Engine.update(W.engine, STEP_MS);
  W.step++;
  const g = W.goliath;
  if (g && g.hit && g.fall < 0) fell(W);
  // the blows of this step: blocks lose HP; a target hit hard enough falls (rule ה)
  for (const h of W.hitq) {
    const t = h.t;
    if (t.plugin.kind === 'block') { if (t.plugin.hp > 0) { t.plugin.hp -= h.e; if (h.e >= 1) W.ev.push({ k: 'hit', x: h.x, y: h.y, mat: t.plugin.mat, e: h.e, vn: h.vn, shot: h.shot }); } }
    else if (t.plugin.kind === 'target') { if (h.e >= TARGET_E) t.plugin.hard = true; if (h.e >= 1) W.ev.push({ k: 'hit', x: h.x, y: h.y, mat: 'target', e: h.e, vn: h.vn, shot: h.shot }); }
  }
  W.hitq.length = 0;
  // broken blocks leave the world at the end of the step, by id
  const dead = W.blocks.filter((b) => !b.plugin.gone && b.plugin.hp <= 0).sort((a, b) => a.id - b.id);
  for (const b of dead) {
    b.plugin.gone = true; Composite.remove(W.engine.world, b);
    W.broken++; W.score += MAT[b.plugin.mat].score;
    W.ev.push({ k: 'break', x: b.position.x, y: b.position.y, a: b.angle, mat: b.plugin.mat, look: b.plugin.look, w: b.plugin.w, h: b.plugin.h, score: MAT[b.plugin.mat].score, n: W.thrown });
  }
  // the stones of the sling: out of the world, or too old
  for (const s of W.shots) {
    if (s.plugin.gone) continue;
    const p = s.position;
    if (p.x < OUT.x0 || p.x > OUT.x1 || p.y > OUT.y1 || W.step - s.plugin.born >= LIFE) removeShot(W, s);
  }
  // the targets (§2.6, in this order): angle, drop, travel, out of the world, a hard blow
  for (const t of W.targets) {
    if (t.goliath || t.down) continue;
    const P = t.plugin, x = t.position.x, y = t.position.y;
    const why = Math.abs(dAng(t.angle - P.a0)) > 0.9 ? 'a' : y - P.y0 > 24 ? 'b' : Math.hypot(x - P.x0, y - P.y0) > 70 ? 'c'
      : (x < TOUT.x0 || x > TOUT.x1 || y > TOUT.y1) ? 'd' : P.hard ? 'e' : null;
    if (!why) continue;
    t.down = true; P.why = why; W.down++; W.score += SCORE.target; W.downAt.push(W.step);
    Composite.remove(W.engine.world, t);
    W.ev.push({ k: 'down', x, y, head: P.head, why, n: W.thrown, i: W.targets.indexOf(t) });
  }
  // Goliath falls forward, faster and faster
  if (g && g.fall >= 0 && !g.down) {
    g.fall++;
    const u = Math.min(1, g.fall / GOLIATH_FALL); g.ang = (Math.PI / 2) * u * u;
    if (u >= 1) { g.down = true; g.ang = Math.PI / 2; W.ev.push({ k: 'fell', x: g.x + 150, y: GROUND - 10, n: W.thrown, i: 0 }); }
  }
  // the decision (§2.3); after it nothing is checked any more
  if (!W.result) {
    const d = decide(W, stepsSinceLaunch(W));
    if (d === 'win') { W.result = 'win'; W.resultStep = W.step; W.score += SCORE.spare * (W.ammo.length - W.thrown); W.ev.push({ k: 'win' }); }
    else if (d === 'settled' && W.thrown >= W.ammo.length) { W.result = 'fail'; W.resultStep = W.step; W.ev.push({ k: 'fail' }); }
  }
  const ev = W.ev; W.ev = [];
  return ev;
}

/** every dynamic body asleep or slower than 0.25 units/step */
export function still(W) {
  for (const b of Composite.allBodies(W.engine.world)) {
    if (b.isStatic || b.parent !== b) continue;
    if (!b.isSleeping && Math.hypot(b.velocity.x, b.velocity.y) >= STILL_V) return false;
  }
  return true;
}
/** the one decision function of the game and of the bot (§2.3, §2.9 ג3): 'win' when every target is down (checked every step);
 *  'settled' from 132 steps after the launch once everything is asleep or slow, or at 360 steps; else null */
export function decide(W, s) {
  if (W.targets.length && W.targets.every((t) => t.down)) return 'win';
  if (s >= DECIDE_MIN && (s >= DECIDE_MAX || still(W))) return 'settled';
  return null;
}
export const allDown = (W) => W.targets.every((t) => t.down);

/** a fresh world with the recorded inputs replayed up to step n (default: all of them, then up to the last input's step) */
export function replay(def, inputs, n) {
  const W = makeWorld(def);
  const end = n == null ? (inputs.length ? inputs[inputs.length - 1].step : 0) : n;
  let k = 0;
  for (;;) {
    while (k < inputs.length && inputs[k].step === W.step) { const { step, ...a } = inputs[k++]; input(W, a); }
    if (W.step >= end) break;
    stepWorld(W);
  }
  return W;
}

/** the grade by the stones thrown (§2.9) */
export function gradeOf(W, L) {
  if (W.result !== 'win') return W.result === 'fail' ? 'fail' : null;
  return W.thrown <= L.P ? 'perfect' : W.thrown <= L.G ? 'good' : 'ok';
}

/* ── u143 ── aiming (copied from the old sling, with this game's constants; the pull is in CSS px) ── */
export const vmaxOf = (type) => (AMMO[type] || AMMO.R).vmax;
/** the stone's velocity for a pull (the drag from the touch to the finger, CSS px): opposite, power min(1, d/110) */
export function velOf(pull, type = 'R') {
  const d = Math.hypot(pull.x, pull.y); if (d < 1e-9) return { x: 0, y: 0 };
  const k = Math.min(1, d / MAXPULL) * vmaxOf(type);
  return { x: (-pull.x / d) * k, y: (-pull.y / d) * k };
}
/** a pull that gives velocity v (the inverse of velOf) */
export function pullOf(v, type = 'R') { const vm = vmaxOf(type); return { x: (-v.x * MAXPULL) / vm, y: (-v.y * MAXPULL) / vm }; }
/** the arc a stone flies, ignoring what it hits: a point every step (the dots, and the solver) */
export function arc(v, steps = 240, from = ANCHOR, tapX = null, mult = BOOST) {
  const out = []; let x = from.x, y = from.y, vx = v.x, vy = v.y, tapped = tapX == null;
  for (let i = 0; i < steps; i++) {
    if (!tapped && x <= tapX) { tapped = true; vx *= mult; vy *= mult; }   // (the bot's tap: seen after a step, applied at the next one's start)
    vx *= 1 - FA; vy = vy * (1 - FA) + G_STEP;
    x += vx; y += vy;
    out.push({ x, y });
    if (y > GROUND + 10 || x < -40) break;
  }
  return out;
}
/** the solver: a pull (CSS px) whose arc passes through p — flat, or the high one (lob) → {x, y} | null.
 *  ── u143 ── tapX: the fast stone's arc with its ×1.8 at the tap point (the bot's boosted paths; see bot.js) */
export function solve(p, lob = false, type = 'R', tapX = null) {
  const vm = vmaxOf(type);
  for (let a = 0; a <= 80; a += 1) {
    const ang = ((lob ? 80 - a : a) - 5) * Math.PI / 180;
    let lo = MINPULL / MAXPULL, hi = 1;
    for (let it = 0; it < 22; it++) {
      const m = (lo + hi) / 2, v = { x: -Math.cos(ang) * vm * m, y: -Math.sin(ang) * vm * m };
      const pts = arc(v, 260, ANCHOR, tapX); let yAt = null;
      for (let j = 1; j < pts.length; j++) if (pts[j].x <= p.x) { const q = pts[j - 1], r = pts[j], f = (q.x - p.x) / Math.max(1e-6, q.x - r.x); yAt = q.y + (r.y - q.y) * f; break; }
      if (yAt == null) { lo = m; continue; }
      if (yAt > p.y) lo = m; else hi = m;
    }
    const m = (lo + hi) / 2, v = { x: -Math.cos(ang) * vm * m, y: -Math.sin(ang) * vm * m };
    const pts = arc(v, 260, ANCHOR, tapX);
    let d = 1e9; for (const q of pts) d = Math.min(d, Math.hypot(q.x - p.x, q.y - p.y));
    if (d < 4 && m < 0.995) return pullOf(v, type);
  }
  return null;
}

/** a hash of every body's position, angle and state, rounded to 1e-6 (the determinism test, §0.3) */
export function worldHash(W) {
  const r = (v) => Math.round(v * 1e6);
  let h = 2166136261 >>> 0;
  const mix = (n) => { const s = String(n); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= 44; h = Math.imul(h, 16777619) >>> 0; };
  const all = [...W.blocks, ...W.targets.filter((t) => !t.goliath), ...W.props, ...W.shots];
  for (const b of all) { mix(r(b.position.x)); mix(r(b.position.y)); mix(r(b.angle)); mix(b.isSleeping ? 1 : 0); mix(b.plugin.gone || b.down ? 1 : 0); if (b.plugin.hp != null) mix(r(b.plugin.hp)); }
  mix(W.down); mix(W.broken); mix(W.thrown); mix(W.result || '-'); mix(W.score);
  return h.toString(16);
}
