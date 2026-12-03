/* ── u143 ── migdal/model.js — the pure model of "מגדל הנדבכים" (spec gal-2 §3.4–3.5, with ג2/ג3/ג4 of §10). No DOM.
 * A copy of Tricky Towers' single-player trials on matter-js 0.20.0 (src/games/vendor/matter.min.js):
 *
 *   const g = makeGame(def)      def = a row of levels.js { n, mode:'race'|'puzzle'|'survival', plat, H?, L?, K?, N?, lives,
 *                                haz:{ slip?, heavy?, big?, lock? }, wind:{ from, a, dir }|null, help, bag, seed, G?, P? }
 *   g.hang                       the hanging stone { i, key, haz, cell, rot, left, bottom } (not in the world; moving and turning it
 *                                is not an input of the simulation) — null while a stone is on its way down (until it touches)
 *   g.moveHang(left) · g.turnHang() · g.canDrop() · g.drop([rot, left]) · g.canReinforce() · g.reinforce()
 *   g.tick() → the events of one fixed step (1/60 s): touch, settle, fall, reinforce, won, fail
 *   g.ghost(key, rot, left, cell) → where the stone would first touch, and whether its centre of mass is over its support
 *   g.grade() · g.score() · g.stats() · g.hash() · g.log (every input as { step, drop:{shape, rot, k} } | { step, reinforce:true })
 *
 * Determinism (§0.3): the clock is the step number; one Engine.update(engine, 1000/60) per tick; an input takes effect at the
 * start of the next tick; no Math.random (the sequence comes from mulberry32 of gazit/model.js); the world is always built in the
 * same order (the platform, the probe bodies, then the stones as they are dropped).
 *
 * Settling (§3.4, ג2–ג4): a stone "sits" after 30 steps in a row under 0.05 units/step and 0.002 rad/step (a sleeping stone sits).
 * 240 steps after the dropped stone's first touch, every dynamic stone still above those limits is damped ×0.85 a step (after the
 * update). 360 steps after it, the SUPPORT GRAPH decides first: a supporting contact of stone A on body B is a contact of the
 * engine's pairs that is active in this very step (engine.pairs.list, isActive — not only collisionStart) whose normal is mostly
 * vertical (|n.y| ≥ 0.5) and whose contact points lie below A's centre of mass. A stone is supported only through a path of such
 * contacts down to a static body (the platform or a reinforced stone); the set grows upward from the static bodies. Every dynamic
 * stone outside the set, or faster than 1.0 unit/step, counts as fallen (removed, dust, a heart); only then the rest get speed 0
 * and are put to sleep. A stone is never put to sleep in the air.
 * (Sleeping stones: matter keeps no pair between two resting bodies, so the contact a sleeping stone rests on is found by the
 * engine's own Collision.collides with the stone moved down by one unit — see restsOn below. A stone in contact with an awake
 * body has a live pair anyway.)
 * ──────────────────────────────────────────────────────────────────────────── */
import Matter from '../../../games/vendor/matter.min.js';
import { CELL, BIG_CELL, orient, bag, rotsOf } from './shapes.js';

const { Engine, Bodies, Body, Composite, Events, Sleeping, Collision, Bounds, Common } = Matter;

export const STEP_MS = 1000 / 60;
export const DROP_V = 2.4;                 // the steady descent before the first touch (6 cells a second)
export const CALM_V = 0.05, CALM_W = 0.002, CALM_N = 30;
export const DAMP_AT = 240, FORCE_AT = 360, DAMP = 0.85, FALL_V = 1.0;
export const FALL_Y = 48;                  // two cells under the platform's top
export const HANG_ABOVE = 6, HANG_MIN = 8; // the hanging stone: 6 cells over the measured height, at least 8 over the platform
export const G_STEP = 1000 / 60 * 1000 / 60 * 0.001;   // gravity per step² (0.2778)
export const STONE = { density: 0.0015, friction: 0.8, frictionStatic: 1.2, restitution: 0, frictionAir: 0.02 };
export const SLIP = { friction: 0.08, frictionStatic: 0.1 };
export const HEAVY_DENSITY = 0.0045;
export const ENGINE_OPTS = { enableSleeping: true, positionIterations: 12, velocityIterations: 10 };

/** the hazards of stone i (from 1): a property when i divides by the level's number; several may hold together */
export function hazOf(def, i) {
  const h = def.haz || {}, o = {};
  for (const k of ['slip', 'heavy', 'big', 'lock']) if (h[k] && i % h[k] === 0) o[k] = true;
  return o;
}
/** the range of the box's left edge: from 3 cells left of the platform's edge to 3 cells right of it, in half cells */
export function leftRange(plat, wUnits) {
  const lo = Math.ceil((-(plat / 2 + 3) * CELL) / 12) * 12, hi = Math.floor(((plat / 2 + 3) * CELL - wUnits) / 12) * 12;
  return [lo, Math.max(lo, hi)];
}
export const snap12 = (x) => Math.floor(x / 12 + 1e-9) * 12;
/** the box's left edge after a clockwise turn about the box's centre: rounded down to half a cell, then clamped */
export function turnedLeft(left, wOld, wNew, plat) {
  const [lo, hi] = leftRange(plat, wNew);
  return Math.max(lo, Math.min(hi, snap12(left + wOld / 2 - wNew / 2)));
}
/** a stone's rectangles in world units for a box with this left edge and bottom */
export function rectsAt(o, cell, left, bottom) {
  const top = bottom - o.h * cell;
  return o.rects.map(([x, y, w, h]) => ({ x: left + x * cell, y: top + y * cell, w: w * cell, h: h * cell }));
}
const comOf = (rs) => { let a = 0, x = 0, y = 0; for (const r of rs) { const s = r.w * r.h; a += s; x += (r.x + r.w / 2) * s; y += (r.y + r.h / 2) * s; } return { x: x / a, y: y / a }; };

/** the grade of a finished run (pure; also used by the calibration tool) */
export function gradeOf(def, r) {
  if (!r.won) return 'fail';
  if (def.mode === 'race') return r.used <= (def.P ?? -1) ? 'perfect' : r.used <= (def.G ?? -1) ? 'good' : 'ok';
  // ── u143 review 1 (T4) ── a puzzle's "מושלם" is an achievement: no stone fell AND the finished tower's top is at least M cells
  // under the line of light (the gold "קו המושלם", L − M; the same 0.02 of a cell as the line itself). M comes from the CAL block.
  if (def.mode === 'puzzle' && def.M != null && r.lives >= 3 && !(r.height != null && r.height <= perfectLine(def) + 0.02)) return 'good';
  return r.lives >= 3 ? 'perfect' : r.lives >= 2 ? 'good' : 'ok';
}
/** ── u143 review 1 (T4) ── the gold "קו המושלם" of a puzzle level, in cells (null when the level has none) */
export const perfectLine = (def) => (def && def.mode === 'puzzle' && def.M != null ? def.L - def.M : null);
export function scoreOf(def, r) {
  if (!r.won) return 0;
  return def.mode === 'race' ? 1000 + 100 * Math.max(0, def.N - r.used) : 1000 * r.lives;
}

export function makeGame(def) {
  const plat = def.plat, mode = def.mode;
  const engine = Engine.create(ENGINE_OPTS);
  const world = engine.world;
  // ── the world, always in the same order: the platform, then the probes (never in the world), then the stones
  const ground = Bodies.rectangle(0, 120, plat * CELL, 240, { isStatic: true, friction: 1, frictionStatic: 1, label: 'plat' });
  Composite.add(world, ground);
  const PROBE = new Map();
  const probe = (w, h) => { const id = w + 'x' + h; let b = PROBE.get(id); if (!b) { b = Bodies.rectangle(0, 0, w, h); PROBE.set(id, b); } return b; };
  for (const c of [CELL, BIG_CELL]) { for (const [w, h] of [[4, 1], [1, 4], [2, 2], [3, 1], [1, 3], [1, 1], [2, 1], [1, 2]]) probe(w * c, h * c); probe(c / 2 - 2, 2); }

  const nextKey = bag(def.seed, def.bag);
  const keys = [null];
  const keyAt = (i) => { while (keys.length <= i) keys.push(nextKey()); return keys[i]; };
  const specOf = (i) => { const haz = hazOf(def, i); return { i, key: keyAt(i), haz, cell: haz.big ? BIG_CELL : CELL }; };

  const stones = [];        // every stone dropped, in order: { i, key, rot, cell, haz, body, state, calm, touch }
  const pending = [];       // inputs that take effect at the start of the next tick
  const log = [];
  let step = 0, used = 0, fallen = 0, lives = def.lives ?? 3, help = def.help | 0, helpUsed = 0;
  let height = 0, settled = true, t0 = null, status = 'play', why = '', descending = null, wonAt = null;
  let maxHeight = 0, forced = 0, damped = 0;
  let hang = null;
  let events = [];

  function hangBottom() { return -Math.max(height + HANG_ABOVE, HANG_MIN) * CELL; }
  function newHang() {
    if (status !== 'play') { hang = null; return; }
    if (mode === 'race' && used >= def.N) { hang = null; return; }
    const s = specOf(used + 1), o = orient(s.key, 0), w = o.w * s.cell;
    const [lo, hi] = leftRange(plat, w);
    hang = { ...s, rot: 0, left: Math.max(lo, Math.min(hi, snap12(-w / 2))), bottom: hangBottom() };
  }
  newHang();

  // ── the first touch of the stone on its way down (collisionStart; the parent of the part)
  Events.on(engine, 'collisionStart', (ev) => {
    for (const p of ev.pairs) {
      for (const b of [p.bodyA.parent, p.bodyB.parent]) {
        const s = b.plugin && b.plugin.mg;
        if (s && s.state === 'descend') { s.state = 'free'; s.touch = step; descending = null; t0 = step; events.push({ type: 'touch', i: s.i, x: b.position.x, y: b.position.y }); newHang(); }
      }
    }
  });

  function addStone(spec, rot, left, bottom, state) {
    const o = orient(spec.key, spec.haz.lock ? 0 : rot), cell = spec.cell;
    const rs = rectsAt(o, cell, left, bottom);
    const density = spec.haz.heavy ? HEAVY_DENSITY : STONE.density;
    const fr = spec.haz.slip ? SLIP : STONE;
    const parts = rs.map((r) => Bodies.rectangle(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, { density }));
    const body = Body.create({ parts, friction: fr.friction, frictionStatic: fr.frictionStatic, restitution: 0, frictionAir: STONE.frictionAir, label: 'stone' });
    const c = comOf(rs);
    const st = { i: spec.i, key: spec.key, rot: o.rot, cell, haz: spec.haz, body, state, calm: 0, touch: null,
      local: rs.map((r) => ({ x: r.x - c.x, y: r.y - c.y, w: r.w, h: r.h })) };   // the rectangles about the centre of mass, at angle 0
    body.plugin = body.plugin || {}; body.plugin.mg = st;
    Composite.add(world, body);
    stones.push(st);
    return st;
  }

  const dyn = () => stones.filter((s) => s.state === 'free' || s.state === 'descend');
  const inTower = () => stones.filter((s) => s.state === 'free' || s.state === 'static').length;
  function measure() {
    let y = 0;
    for (const s of stones) if (s.state === 'free' || s.state === 'static') for (const p of s.body.parts.length > 1 ? s.body.parts.slice(1) : s.body.parts) for (const v of p.vertices) if (v.y < y) y = v.y;
    return -y / CELL;
  }
  function loseStone(s, why2) {
    s.state = 'fallen'; fallen++;
    Composite.remove(world, s.body);
    if (descending === s) { descending = null; newHangLater = true; }
    if (mode !== 'race' && status === 'play') lives = Math.max(0, lives - 1);   // (after the decision nothing changes it)
    events.push({ type: 'fall', i: s.i, x: s.body.position.x, y: s.body.position.y, why: why2, lives });
    if (mode !== 'race' && lives === 0 && status === 'play') finish(false, 'lives');
  }
  let newHangLater = false;
  function finish(won, w) {
    status = won ? 'won' : 'fail'; why = w; wonAt = step; hang = null;
    events.push({ type: won ? 'won' : 'fail', why: w });
  }

  // ── contacts: the engine's live pairs of this step, and the resting contact of a sleeping stone
  const partsOf = (b) => (b.parts.length > 1 ? b.parts.slice(1) : b.parts);
  const bodiesNow = () => [ground, ...stones.filter((s) => s.state === 'free' || s.state === 'static' || s.state === 'descend').map((s) => s.body)];
  const meanY = (pts, n) => { let y = 0; for (let k = 0; k < n; k++) y += (pts[k].vertex ? pts[k].vertex.y : pts[k].y); return y / n; };
  /** support edges [A, B] (A rests on B): live pairs of this step, plus, for a sleeping stone, what it rests on */
  function supportEdges() {
    const E = [];
    for (const p of engine.pairs.list) {
      if (!p.isActive) continue;   // (Pairs.update leaves active only the pairs the detector found in this very step)
      const n = p.collision.normal; if (Math.abs(n.y) < 0.5 || !p.contactCount) continue;
      const A = p.collision.parentA, B = p.collision.parentB, y = meanY(p.contacts, p.contactCount);
      if (A.plugin && A.plugin.mg && y > A.position.y) E.push([A, B]);
      if (B.plugin && B.plugin.mg && y > B.position.y) E.push([B, A]);
    }
    for (const s of stones) if (s.state === 'free' && s.body.isSleeping) for (const B of restsOn(s.body, 0, 1)) E.push([s.body, B]);
    return E;
  }
  /** the bodies `b` touches when moved by (dx, dy) (the engine's own Collision.collides; b is put back exactly) — for a support
   *  test only collisions with a mostly vertical normal and contact points under b's centre of mass count */
  function restsOn(b, dx, dy, any = false) {
    const out = new Set(), save = saveBody(b);
    Body.translate(b, { x: dx, y: dy });
    for (const o of bodiesNow()) {
      if (o === b) continue;
      if (!Bounds.overlaps(b.bounds, o.bounds)) continue;
      for (const pa of partsOf(b)) for (const pb of partsOf(o)) {
        if (!Bounds.overlaps(pa.bounds, pb.bounds)) continue;
        const c = Collision.collides(pa, pb);
        if (!c) continue;
        if (any) { out.add(o); continue; }
        if (Math.abs(c.normal.y) < 0.5 || !c.supportCount) continue;
        if (meanY(c.supports, c.supportCount) - dy > save.py) out.add(o);
      }
    }
    restoreBody(b, save);
    return out;
  }
  function saveBody(b) {
    return { px: b.position.x, py: b.position.y, parts: b.parts.map((p) => ({ x: p.position.x, y: p.position.y, v: p.vertices.map((v) => [v.x, v.y]), bmin: { ...p.bounds.min }, bmax: { ...p.bounds.max } })), ppx: b.positionPrev.x, ppy: b.positionPrev.y };
  }
  function restoreBody(b, s) {
    b.parts.forEach((p, k) => { const q = s.parts[k]; p.position.x = q.x; p.position.y = q.y; p.vertices.forEach((v, j) => { v.x = q.v[j][0]; v.y = q.v[j][1]; }); p.bounds.min.x = q.bmin.x; p.bounds.min.y = q.bmin.y; p.bounds.max.x = q.bmax.x; p.bounds.max.y = q.bmax.y; });
    b.positionPrev.x = s.ppx; b.positionPrev.y = s.ppy;
  }
  /** the supported set: grown upward from the static bodies along supporting contacts */
  function supportedSet() {
    const E = supportEdges(), S = new Set();
    let grew = true;
    while (grew) {
      grew = false;
      for (const [A, B] of E) if (!S.has(A) && (B.isStatic || S.has(B))) { S.add(A); grew = true; }
    }
    return S;
  }

  // ── settling
  function calmOf(s) { const b = s.body; return b.isSleeping || (Body.getSpeed(b) < CALM_V && Body.getAngularSpeed(b) < CALM_W); }
  function doSettle() {
    settled = true; t0 = null;
    const before = height;
    height = measure(); maxHeight = Math.max(maxHeight, height);
    const n = inTower();
    events.push({ type: 'settle', height, before, inTower: n });
    if (status === 'play') {
      if (mode === 'race') {
        if (height >= def.H - 0.02) finish(true, 'flag');   // (the same 0.02 of a cell as the puzzle's line: stones sink a hair into each other)
        else if (used >= def.N) finish(false, 'stones');
      } else if (mode === 'puzzle') {
        if (height > def.L + 0.02) finish(false, 'line');
        else if (n >= def.K) finish(true, 'stands');
      } else if (n >= def.K) finish(true, 'stands');
    }
    if (hang) { hang.bottom = hangBottom(); events.push({ type: 'rehang', bottom: hang.bottom }); }
  }
  function forceSettle() {
    forced++;
    const S = supportedSet();
    for (const s of dyn()) if (s.state === 'free' && (!S.has(s.body) || Body.getSpeed(s.body) > FALL_V)) loseStone(s, 'graph');
    for (const s of dyn()) if (s.state === 'free') { Body.setVelocity(s.body, { x: 0, y: 0 }); Body.setAngularVelocity(s.body, 0); Sleeping.set(s.body, true); s.calm = CALM_N; }
    doSettle();
  }

  function applyInput(a) {
    if (a.drop) {
      const spec = specOf(used + 1), o = orient(spec.key, spec.haz.lock ? 0 : a.drop.rot);
      used++;
      const s = addStone(spec, o.rot, a.drop.k * 12, a.bottom ?? hangBottom(), 'descend');
      descending = s; settled = false; t0 = null;
      events.push({ type: 'drop', i: s.i });
    } else if (a.reinforce) {
      doReinforce();
    }
  }
  function lastInTower() { for (let k = stones.length - 1; k >= 0; k--) if (stones[k].state === 'free' || stones[k].state === 'static') return stones[k]; return null; }
  function doReinforce() {
    const s = lastInTower(); if (!s || help <= 0) return;
    const touch = new Set([s.body]);
    for (const p of engine.pairs.list) {
      if (!p.isActive) continue;
      const A = p.collision.parentA, B = p.collision.parentB;
      if (A === s.body) touch.add(B); if (B === s.body) touch.add(A);
    }
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const b of restsOn(s.body, dx, dy, true)) touch.add(b);
    help--; helpUsed++;
    const made = [];
    for (const b of touch) { const t = b.plugin && b.plugin.mg; if (t && t.state === 'free') { Body.setStatic(b, true); t.state = 'static'; made.push(t.i); } }
    events.push({ type: 'reinforce', ids: made });
  }

  function tick() {
    events = [];
    if (newHangLater) { newHangLater = false; if (!descending) newHang(); }
    while (pending.length) applyInput(pending.shift());
    // before the update: the steady descent, and the wind on every free stone above its line
    if (descending) { Body.setVelocity(descending.body, { x: 0, y: DROP_V }); Body.setAngularVelocity(descending.body, 0); }
    if (def.wind) {
      const yl = -def.wind.from * CELL;
      for (const s of stones) if (s.state === 'free' && !s.body.isSleeping && s.body.position.y < yl) Body.applyForce(s.body, s.body.position, { x: def.wind.dir * def.wind.a * s.body.mass / (1000 * G_STEP) * 1, y: 0 });
    }
    Engine.update(engine, STEP_MS);
    step++;
    // fallen: under the platform's top by two cells, or far beyond its edge
    const xMax = (plat / 2 + 10) * CELL;
    for (const s of dyn()) if (s.body.position.y > FALL_Y || Math.abs(s.body.position.x) > xMax) loseStone(s, 'edge');
    if (newHangLater && !descending) { newHangLater = false; newHang(); }
    // settling
    let all = !descending;
    for (const s of stones) if (s.state === 'free') { s.calm = calmOf(s) ? s.calm + 1 : 0; if (s.calm < CALM_N && !s.body.isSleeping) all = false; }
    if (!settled) {
      if (all) doSettle();
      else if (t0 != null) {
        const e = step - t0;
        if (e >= FORCE_AT) forceSettle();
        else if (e >= DAMP_AT) {
          damped++;
          for (const s of stones) if (s.state === 'free' && !s.body.isSleeping && !(Body.getSpeed(s.body) < CALM_V && Body.getAngularSpeed(s.body) < CALM_W)) {
            const v = Body.getVelocity(s.body);
            Body.setVelocity(s.body, { x: v.x * DAMP, y: v.y * DAMP }); Body.setAngularVelocity(s.body, Body.getAngularVelocity(s.body) * DAMP);
          }
        }
      }
    } else if (!all) { settled = false; t0 = step; }   // something started to move again with no new stone: a new episode
    return events;
  }

  const g = {
    def, engine, world, ground, stones, log,
    get step() { return step; }, get used() { return used; }, get fallen() { return fallen; }, get lives() { return lives; },
    get help() { return help; }, get helpUsed() { return helpUsed; }, get height() { return height; }, get maxHeight() { return maxHeight; },
    get settled() { return settled; }, get status() { return status; }, get why() { return why; }, get hang() { return hang; },
    get descending() { return descending; }, get inTower() { return inTower(); }, get forced() { return forced; }, get damped() { return damped; },
    get pending() { return pending.length; }, get wonAt() { return wonAt; },
    keyAt, specOf, hazOf: (i) => hazOf(def, i),
    /** the next n stones after the hanging one (with their hazards) */
    queue(n = 3) { const out = []; const from = used + (hang || descending ? 2 : 1); for (let k = 0; k < n; k++) { if (mode === 'race' && from + k > def.N) break; out.push(specOf(from + k)); } return out; },
    moveHang(left) { if (!hang) return; const o = orient(hang.key, hang.rot), [lo, hi] = leftRange(plat, o.w * hang.cell); hang.left = Math.max(lo, Math.min(hi, snap12(left))); },
    turnHang() {
      if (!hang || hang.haz.lock || hang.key === 'O' || def.noTurn) return false;   // (── u143 review 1 (T6) ── level 1: no turning yet)
      const a = orient(hang.key, hang.rot), b = orient(hang.key, hang.rot + 1);
      hang.left = turnedLeft(hang.left, a.w * hang.cell, b.w * hang.cell, plat); hang.rot = b.rot; return true;
    },
    canDrop() { return status === 'play' && settled && !descending && !pending.length && !!hang; },
    /** drop the hanging stone (or the given rotation and left edge): recorded as { step, drop:{ shape, rot, k } } */
    drop(rot, left) {
      if (!g.canDrop()) return false;
      if (rot != null) { hang.rot = hang.haz.lock || hang.key === 'O' || def.noTurn ? 0 : orient(hang.key, rot).rot; }
      if (left != null) g.moveHang(left);
      const a = { step, drop: { shape: hang.key, rot: hang.rot, k: Math.round(hang.left / 12) } };
      log.push(a); pending.push({ drop: a.drop, bottom: hang.bottom }); hang = null;
      return a;
    },
    canReinforce() { return status === 'play' && settled && !descending && !pending.length && help > 0 && inTower() > 0; },
    reinforce() { if (!g.canReinforce()) return false; const a = { step, reinforce: true }; log.push(a); pending.push({ reinforce: true }); return a; },
    /** replay a recorded input (the robot and the determinism test): call it when g.step === a.step */
    input(a) {
      if (a.drop) { if (!g.canDrop()) return false; hang.rot = orient(hang.key, a.drop.rot).rot; hang.left = a.drop.k * 12; log.push({ step, drop: { ...a.drop } }); pending.push({ drop: a.drop, bottom: hang.bottom }); hang = null; return true; }
      if (a.reinforce) return !!g.reinforce();
      return false;
    },
    tick,
    /** run fn(g) on this very game and then put everything back exactly — the engine's bodies, its pairs with their cached
     *  impulses, the detector's order, the world's lists, matter's id counter and the game's own state — so that the next real
     *  step is bit for bit the step it would have been (the bot's look-ahead, §3.7; the determinism test replays a game the
     *  look-ahead bot played and must reach the same hash). Returns what fn returns. */
    trial(fn) { const sv = saveAll(); try { return fn(g); } finally { restoreAll(sv); } },
    ghost: (key, rot, left, cell, opt) => ghost(key, rot, left, cell, opt),
    /** a test hook: put a stone straight into the world as a free stone (its box's left edge and bottom), not counted as used */
    _place(key, rot, left, bottom, haz = {}, o = {}) { const st = addStone({ i: stones.length + 1000, key, haz, cell: haz.big ? BIG_CELL : CELL }, rot, left, bottom, 'free'); settled = false; if (!o.keepClock || t0 == null) t0 = step; return st; },
    get t0() { return t0; },
    _supported: () => supportedSet(),
    _edges: () => supportEdges(),
    grade: () => gradeOf(def, { won: status === 'won', used, lives, height }),
    score: () => scoreOf(def, { won: status === 'won', used, lives }),
    stats: () => ({ mode, used, fallen, lives, inTower: inTower(), height: Math.round(height * 100) / 100, maxHeight: Math.round(maxHeight * 100) / 100, helpUsed, steps: step, why, forced }),
    hash() {
      let s = `${step}|${status}|${used}|${fallen}|${lives}|${help}|`;
      for (const t of stones) { const b = t.body; s += `${t.i}:${t.state}:${b.isSleeping ? 1 : 0}:${b.position.x.toFixed(6)},${b.position.y.toFixed(6)},${b.angle.toFixed(6)};`; }
      let h = 2166136261;
      for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; }
      return h.toString(16) + ':' + s.length;
    },
  };

  /** the shadow (§3.4): the stone's rectangles lowered from the hanging height in steps of 2 units with Matter.Collision.collides
   *  against the parts of every body whose box overlaps, then refined by single units; the last place without overlap.
   *  Support = the x range of the stone's bottom points that lie within 2 units above another body (per half-cell column). */
  function ghost(key, rot, left, cell = CELL, opt = {}) {
    const o = orient(key, rot), w = o.w * cell, hb = opt.from ?? (hang ? hang.bottom : hangBottom());
    const others = [];
    for (const b of bodiesNow()) { if (descending && b === descending.body) continue; for (const p of partsOf(b)) if (p.bounds.max.x > left + 0.01 && p.bounds.min.x < left + w - 0.01) others.push(p); }
    const rs0 = rectsAt(o, cell, left, 0);
    const pb = rs0.map((r) => probe(r.w, r.h));
    const hits = (bottom) => {
      for (let k = 0; k < rs0.length; k++) {
        const r = rs0[k], b = pb[k];
        Body.setPosition(b, { x: r.x + r.w / 2, y: r.y + r.h / 2 + bottom });
        for (const p of others) if (Bounds.overlaps(b.bounds, p.bounds) && Collision.collides(b, p)) return true;
      }
      return false;
    };
    const com = comOf(rs0);
    if (!others.length) return { fall: true, left, rot: o.rot, w, com: { x: com.x, y: com.y } };
    // start just above the highest body under the stone, on the 2-unit grid of the hanging height (same result as from the top)
    let topY = Infinity; for (const p of others) topY = Math.min(topY, p.bounds.min.y);
    let y = hb; if (topY - 4 > hb) y = hb + 2 * Math.floor((topY - 4 - hb) / 2);
    if (hits(y)) { /* (only when the hanging stone is already inside something: never in play) */ return { fall: false, bottom: y, top: y - o.h * cell, left, rot: o.rot, w, inside: true, ...supportOf(y) }; }
    let lastFree = y;
    while (y < 400) { y += 2; if (hits(y)) break; lastFree = y; }
    if (y >= 400) return { fall: true, left, rot: o.rot, w, com: { x: com.x, y: com.y } };
    while (!hits(lastFree + 1)) lastFree += 1;
    return { fall: false, bottom: lastFree, top: lastFree - o.h * cell, left, rot: o.rot, w, ...supportOf(lastFree) };

    function supportOf(bottom) {
      const half = cell / 2, cols = Math.round(w / half), pr = probe(half - 2, 2);
      const rs = rs0.map((r) => ({ ...r, y: r.y + bottom }));
      let lo = Infinity, hi = -Infinity, holes = 0;
      const colBottoms = [];
      for (let c = 0; c < cols; c++) {
        const x0 = left + c * half, xc = x0 + half / 2;
        let yb = -Infinity; for (const r of rs) if (xc > r.x && xc < r.x + r.w) yb = Math.max(yb, r.y + r.h);
        if (yb === -Infinity) continue;
        Body.setPosition(pr, { x: xc, y: yb + 1 });
        let sup = false;
        for (const p of others) if (Bounds.overlaps(pr.bounds, p.bounds) && Collision.collides(pr, p)) { sup = true; break; }
        colBottoms.push({ x0, sup });
        if (sup) { lo = Math.min(lo, x0); hi = Math.max(hi, x0 + half); } else holes++;
      }
      const cx = com.x, cy = com.y + bottom;
      const over = o.cells.filter(([c]) => Math.abs(left + (c + 0.5) * cell) > plat * CELL / 2).length;
      return { lo, hi, com: { x: cx, y: cy }, ok: lo < cx - 1e-6 && cx + 1e-6 < hi, holes, over, cols: colBottoms };
    }
  }
  // ── save / restore everything (g.trial)
  const BODY_V = ['position', 'positionPrev', 'velocity', 'positionImpulse', 'constraintImpulse', 'force'];
  const BODY_N = ['angle', 'anglePrev', 'angularVelocity', 'speed', 'angularSpeed', 'motion', 'sleepCounter', 'isSleeping', 'totalContacts', 'torque', 'deltaTime'];
  function saveB(b) {
    const o = { b, v: BODY_V.map((k) => ({ ...b[k] })), n: BODY_N.map((k) => b[k]), vx: b.vertices.map((v) => [v.x, v.y]), ax: b.axes.map((v) => [v.x, v.y]),
      bo: [b.bounds.min.x, b.bounds.min.y, b.bounds.max.x, b.bounds.max.y] };
    return o;
  }
  function restoreB(o) {
    const b = o.b;
    BODY_V.forEach((k, j) => Object.assign(b[k], o.v[j]));
    BODY_N.forEach((k, j) => { b[k] = o.n[j]; });
    b.vertices.forEach((v, j) => { v.x = o.vx[j][0]; v.y = o.vx[j][1]; });
    b.axes.forEach((v, j) => { v.x = o.ax[j][0]; v.y = o.ax[j][1]; });
    b.bounds.min.x = o.bo[0]; b.bounds.min.y = o.bo[1]; b.bounds.max.x = o.bo[2]; b.bounds.max.y = o.bo[3];
  }
  function savePair(p) {
    const c = p.collision;
    return { p, f: { ...p }, c, cf: { ...c, normal: { ...c.normal }, tangent: { ...c.tangent }, penetration: { ...c.penetration }, supports: c.supports.slice() },
      ct: p.contacts.slice(), ctf: p.contacts.map((q) => ({ ...q })) };
  }
  function restorePair(o) {
    const { p, c } = o;
    Object.assign(p, o.f);
    const { normal, tangent, penetration, supports, ...rest } = o.cf;
    Object.assign(c, rest); Object.assign(c.normal, normal); Object.assign(c.tangent, tangent); Object.assign(c.penetration, penetration);
    c.supports.length = 0; c.supports.push(...supports);
    p.contacts.length = 0; p.contacts.push(...o.ct); o.ct.forEach((q, j) => Object.assign(q, o.ctf[j]));
  }
  const arr = (a) => (a ? { a, c: a.slice() } : null);
  const putArr = (o) => { if (o) { o.a.length = 0; o.a.push(...o.c); } };
  function saveAll() {
    const det = engine.detector, P = engine.pairs;
    const bodies = [];
    for (const b of Composite.allBodies(world)) { bodies.push(saveB(b)); if (b.parts.length > 1) for (const q of b.parts.slice(1)) bodies.push(saveB(q)); }
    return {
      bodies, pairs: P.list.map(savePair), table: Object.entries(P.table), list: arr(P.list),
      cs: arr(P.collisionStart), ca: arr(P.collisionActive), ce: arr(P.collisionEnd),
      det: det.bodies, detC: det.bodies.slice(), wb: arr(world.bodies), mod: world.isModified, cache: { ...world.cache }, cacheAll: arr(world.cache.allBodies),
      timing: { ...engine.timing }, nextId: Common._nextId,
      vars: { step, used, fallen, lives, help, helpUsed, height, settled, t0, status, why, descending, wonAt, maxHeight, forced, damped, hang, events, newHangLater },
      hangF: hang ? { ...hang } : null, nStones: stones.length, st: stones.map((t) => [t.state, t.calm, t.touch]), pending: pending.slice(), nLog: log.length,
    };
  }
  function restoreAll(sv) {
    const det = engine.detector, P = engine.pairs;
    for (const o of sv.bodies) restoreB(o);
    for (const o of sv.pairs) restorePair(o);
    for (const k of Object.keys(P.table)) delete P.table[k];
    for (const [k, v] of sv.table) P.table[k] = v;
    putArr(sv.list); putArr(sv.cs); putArr(sv.ca); putArr(sv.ce);
    det.bodies = sv.det; det.bodies.length = 0; det.bodies.push(...sv.detC);
    putArr(sv.wb); world.isModified = sv.mod; Object.assign(world.cache, sv.cache); putArr(sv.cacheAll);
    Object.assign(engine.timing, sv.timing); Common._nextId = sv.nextId;
    ({ step, used, fallen, lives, help, helpUsed, height, settled, t0, status, why, descending, wonAt, maxHeight, forced, damped, hang, events, newHangLater } = sv.vars);
    if (hang) Object.assign(hang, sv.hangF);
    stones.length = sv.nStones; stones.forEach((t, j) => { [t.state, t.calm, t.touch] = sv.st[j]; });
    pending.length = 0; pending.push(...sv.pending); log.length = sv.nLog;
  }

  return g;
}

/** run a game to its end with a player function (the bot) — for the calibration tool and the tests.
 *  player(g) → { rot, left } | { reinforce:true } | null, asked whenever the tower has settled and a stone hangs. */
export function playOut(g, player, maxSteps = 200000) {
  while (g.status === 'play' && g.step < maxSteps) {
    if (g.canDrop()) {
      const m = player(g);
      if (m && m.reinforce) { g.reinforce(); }
      else if (m) g.drop(m.rot, m.left);
      else break;
    }
    g.tick();
  }
  return g;
}
export { rotsOf };
