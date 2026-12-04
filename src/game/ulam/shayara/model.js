/* ── u148 ── shayara/model.js — "שיירת הגמלים" without a DOM (spec docs/specs/mischakei-beinayim-gal-3-he.md §4.4, §4.5, §4.11).
 * Copied from Snake Clash! (Supercent): steer a caravan, pick up bundles, run your head into a smaller caravan (head into any
 * part, or its head into your body) and it joins you; a bigger one cracks a heart. No timer, no luck: the world is a pure
 * function of the level and the recorded inputs, on fixed steps of 1/60 s (§0.3).
 *   makeWorld(L)          a fresh world of level L (levels.js row); the player at L.start, level 1, XP 0, three hearts
 *   input(W, a)           record { step, dir } (dir = the joystick's direction quantized to 1/256 of a turn, 0…255) or
 *                         { step, boost:true }; it takes effect at the start of the next step
 *   stepWorld(W)          one step → the events of that step ({ k:'food'|'jug'|'level'|'absorb'|'bump'|'hurt'|'boost'|'green'
 *                         |'alert'|'chain'|'win'|'fail', … })
 *   replay(L, inputs, n)  a fresh world with the recorded inputs played up to step n
 *   gradeOf(W) · scoreOf(W) · hashState(W) · available(L) · reach(L)
 * Units: an arena unit is the gap between two camels; x to the right, y down (as the screen), angles in radians, 0 = +x,
 * positive toward +y (§4.11 טו.1). No Math.random anywhere here.
 * ──────────────────────────────────────────────────────────────────────────── */

export const TAU = Math.PI * 2;
export const DT = 1 / 60;
export const V = 4.5, VSTEP = V * DT;                  // 0.075 units a step
export const OMEGA = 3.5, TURN = OMEGA * DT;           // 0.0583 rad a step
export const BOOST_K = 1.6, BOOST_D = 12, JUGS_MAX = 3; // "רוח": ×1.6 for 12 road units, one jug; at most 3 jugs
export const GHOST_D = 6, REST_D = 10, CHASE_D = 12, FLEE_D = 22, WIND_D = 6, PAIR_D = 4, CHAIN_D = 14, CHAIN_R = 12;
export const R_HEAD = 0.45, R_CAMEL = 0.42, R_FOOD = 0.3, R_JUG = 0.3, GAP = 1.0, MAX_LEN = 14, PUSH_GAP = 0.3;
export const K_PATROL = 0.7, K_FLEE = 0.8, K_WIND = 0.5, K_CALM = 0.5;
export const BOSS_R = 4, GUARD_R = 3, BOSS_SEE = 6, ALERT_STEPS = 48, REACH = 0.5, SLIDE_NEAR = 1.5, G_MAX_UP = 3;
export const BOSS_VALUE = 1000;
/* review round 1: a hunter never traps a child — "!" for 0.8 s (ALERT_STEPS), a chase of at most 4 s (CHASE_STEPS; and 12 road
 * units), then 3 s wandering back to its route (COOL_STEPS), and no chase at all when every way out of yours is shut by a wall or
 * a rock within ESCAPE_R (the 5 headings from straight away from it to 90° either side) */
export const CHASE_STEPS = 240, COOL_STEPS = 180, ESCAPE_R = 4;

export const levelOf = (xp) => Math.floor(xp / 3) + 1;
export const lenOf = (lvl) => Math.min(2 + lvl, MAX_LEN);
export const wrap = (a) => { a %= TAU; if (a > Math.PI) a -= TAU; if (a <= -Math.PI) a += TAU; return a; };
export const quantDir = (a) => ((Math.round((a / TAU) * 256) % 256) + 256) % 256;
export const dirAng = (q) => wrap((q / 256) * TAU);
const hyp = Math.hypot;

/* ── the trail: the head leaves a point every step (x, y, and the road walked so far); camel i sits on it i units back ── */
function pushTrail(c) {
  c.tx.push(c.x); c.ty.push(c.y); c.ts.push(c.D);
  const keep = c.len + 3;
  while (c.t0 + 1 < c.ts.length && c.ts[c.t0 + 1] < c.D - keep) c.t0++;
  if (c.t0 > 600) { c.tx.splice(0, c.t0); c.ty.splice(0, c.t0); c.ts.splice(0, c.t0); c.t0 = 0; }
}
/** the point `back` road units behind the head (the oldest point when the trail is shorter) */
export function trailAt(c, back) {
  const S = c.D - back, ts = c.ts, n = ts.length;
  if (S <= ts[c.t0]) return [c.tx[c.t0], c.ty[c.t0]];
  if (S >= ts[n - 1]) return [c.tx[n - 1], c.ty[n - 1]];
  let lo = c.t0, hi = n - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ts[m] <= S) lo = m; else hi = m; }
  const d = ts[hi] - ts[lo], f = d > 1e-12 ? (S - ts[lo]) / d : 0;
  return [c.tx[lo] + (c.tx[hi] - c.tx[lo]) * f, c.ty[lo] + (c.ty[hi] - c.ty[lo]) * f];
}
/** the camels' centres (index 0 = the head), cached per step */
export function bodyOf(W, c) {
  if (c.bstep === W.step && c.bx.length === c.len) return c;
  c.bx.length = c.len; c.by.length = c.len; c.bx[0] = c.x; c.by[0] = c.y;
  for (let i = 1; i < c.len; i++) { const p = trailAt(c, i * GAP); c.bx[i] = p[0]; c.by[i] = p[1]; }
  c.bstep = W.step;
  return c;
}

function makeCaravan(o) {
  const c = {
    id: o.id, kind: o.kind, x: o.x, y: o.y, ang: o.ang, want: o.ang, lvl: o.lvl, lvl0: o.lvl, xp: 3 * (o.lvl - 1), len: lenOf(o.lvl),
    D: 0, tx: [], ty: [], ts: [], t0: 0, bstep: -1, bx: [], by: [], on: true,
    path: o.path || null, orbit: o.orbit || null, wp: 1 % Math.max(1, (o.path || [0]).length),
    st: 'patrol', alert: 0, chase: 0, chaseT: 0, cool: 0, rest: 0, flee: 0, wind: 0, hunt: !!o.hunt, see: o.see, h: o.h, calm: false,
  };
  // the trail behind the head: along the given polyline (the patrol loop backwards), then straight on; one point every 0.25
  const back = o.back || [];
  const pts = [[o.x, o.y]];
  let px = o.x, py = o.y, need = MAX_LEN + 4, k = 0;
  let dir = [-Math.cos(o.ang), -Math.sin(o.ang)];
  while (need > 1e-6) {
    let tx, ty;
    if (k < back.length) { tx = back[k][0]; ty = back[k][1]; k++; } else { tx = px + dir[0] * need; ty = py + dir[1] * need; }
    const L = hyp(tx - px, ty - py); if (L < 1e-9) { if (k >= back.length) break; continue; }
    dir = [(tx - px) / L, (ty - py) / L];
    const use = Math.min(L, need);
    for (let s = 0.25; s <= use + 1e-9; s += 0.25) pts.push([px + dir[0] * s, py + dir[1] * s]);
    px += dir[0] * use; py += dir[1] * use; need -= use;
  }
  const A = o.arena;
  for (let i = pts.length - 1; i >= 0; i--) {
    const x = A ? Math.max(0.2, Math.min(A[0] - 0.2, pts[i][0])) : pts[i][0], y = A ? Math.max(0.2, Math.min(A[1] - 0.2, pts[i][1])) : pts[i][1];
    c.tx.push(x); c.ty.push(y); c.ts.push(-i * 0.25);
  }
  return c;
}

/** the boss's circle and the guards' circle: the point on it a little ahead of the caravan (it goes round, clockwise on screen) */
function orbitPoint(c, cx, cy, R) {
  const a = Math.atan2(c.y - cy, c.x - cx) + 0.55;
  return [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
}

/* ── the world ── */
export function makeWorld(L, o = {}) {
  const [aw, ah] = L.arena;
  const W = {
    L, step: 0, xp: 0, lives: o.lives != null ? o.lives : 3, jugs: 0, ghost: 0, boostD: 0, over: null,
    arena: [aw, ah], rocks: (L.rocks || []).map(([x, y, r]) => ({ x, y, r })),
    food: (L.food || []).map(([x, y], i) => ({ i, x, y, on: true, by: null })),
    jugsOn: (L.jugs || []).map(([x, y], i) => ({ i, x, y, on: true })),
    bots: [], boss: null, me: null, pending: [], inputs: [], pairCd: {}, chain: { until: -1, n: 0, mark: null },
    green: false, absorbed: 0, hits: 0, foodN: 0, maxChain: 0, lastHit: null, events: [],
  };
  W.me = makeCaravan({ id: 'me', kind: 'me', x: L.start[0], y: L.start[1], ang: L.start[2] || 0, lvl: 1, arena: L.arena });
  W.me.xp = 0;
  const see = L.see != null ? L.see : 5, h = L.h != null ? L.h : 0.8;
  (L.bots || []).forEach((B, i) => {
    let c;
    if (B.kind === 'E') {
      const [x, y] = B.path[0];
      const a0 = Math.atan2(y - L.boss.at[1], x - L.boss.at[0]) + Math.PI / 2;
      c = makeCaravan({ id: 'b' + i, kind: 'E', x, y, ang: a0, lvl: B.lvl, see, h, hunt: true, orbit: 'guard', arena: L.arena });
    } else {
      const P = B.path, n = P.length, [x, y] = P[0], [x1, y1] = P[1 % n];
      const back = []; for (let k = 1; k <= n; k++) back.push(P[(n - k) % n]);
      c = makeCaravan({ id: 'b' + i, kind: B.kind, x, y, ang: Math.atan2(y1 - y, x1 - x), lvl: B.lvl, path: P, back, see, h, hunt: B.kind === 'H' || !!B.hunt, arena: L.arena });
    }
    W.bots.push(c);
  });
  if (L.boss) {
    const [cx, cy] = L.boss.at, B = L.boss.lvl;
    const x = cx, y = cy - BOSS_R;   // on its circle, at the top, going round
    const back = []; for (let k = 1; k <= 12; k++) { const a = -Math.PI / 2 - k * 0.5; back.push([cx + Math.cos(a) * BOSS_R, cy + Math.sin(a) * BOSS_R]); }
    W.boss = makeCaravan({ id: 'boss', kind: 'boss', x, y, ang: 0, lvl: B, see: L.bossSee != null ? L.bossSee : BOSS_SEE, h, hunt: L.boss.hunt != null ? !!L.boss.hunt : L.n >= 9, orbit: 'boss', back, arena: L.arena });
    W.bots.push(W.boss);   // the boss is checked last (§4.11 טו.3)
  }
  for (const c of [W.me, ...W.bots]) pushTrail(c);
  return W;
}
export const mine = (W) => levelOf(W.xp);

/** record an input; it acts at the start of the next step */
export function input(W, a) {
  if (W.over || !a) return false;
  if (a.boost) { const r = { step: W.step, boost: true }; W.inputs.push(r); W.pending.push(r); return true; }
  if (a.dir != null) { const q = ((Math.round(a.dir) % 256) + 256) % 256; const r = { step: W.step, dir: q }; W.inputs.push(r); W.pending.push(r); return true; }
  return false;
}

/* ── moving a head: turn toward the wanted direction at most TURN, go `sp` units, slide along the wall and the rocks ── */
function blockPos(W, x, y, r) {
  const [aw, ah] = W.arena;
  x = Math.max(r, Math.min(aw - r, x)); y = Math.max(r, Math.min(ah - r, y));
  for (const k of W.rocks) {
    const dx = x - k.x, dy = y - k.y, d = hyp(dx, dy), m = k.r + r;
    if (d < m) { if (d < 1e-9) { x = k.x + m; } else { x = k.x + (dx / d) * m; y = k.y + (dy / d) * m; } }
  }
  return [Math.max(r, Math.min(aw - r, x)), Math.max(r, Math.min(ah - r, y))];
}
function turnTo(c, want) {
  const d = wrap(want - c.ang);
  c.ang = Math.abs(d) <= TURN ? wrap(want) : wrap(c.ang + Math.sign(d) * TURN);
}
function moveHead(W, c, sp) {
  const nx = c.x + Math.cos(c.ang) * sp, ny = c.y + Math.sin(c.ang) * sp;
  const [x, y] = blockPos(W, nx, ny, R_HEAD);
  const moved = hyp(x - c.x, y - c.y);
  c.x = x; c.y = y; c.bstep = -1;
  if (moved > 1e-9) { c.D += moved; pushTrail(c); }
  return moved;
}
/** a wanted direction near a wall or a rock (closer than SLIDE_NEAR): the part that goes into it is dropped (it slides) */
function slideDir(W, c, vx, vy) {
  const [aw, ah] = W.arena;
  if (c.x < SLIDE_NEAR && vx < 0) vx = 0;
  if (c.x > aw - SLIDE_NEAR && vx > 0) vx = 0;
  if (c.y < SLIDE_NEAR && vy < 0) vy = 0;
  if (c.y > ah - SLIDE_NEAR && vy > 0) vy = 0;
  for (const k of W.rocks) {
    const dx = c.x - k.x, dy = c.y - k.y, d = hyp(dx, dy);
    if (d - k.r < SLIDE_NEAR && d > 1e-9) { const nx = dx / d, ny = dy / d, into = vx * nx + vy * ny; if (into < 0) { vx -= into * nx; vy -= into * ny; } }
  }
  return [vx, vy];
}
function nearestWp(c) {
  let best = 0, bd = Infinity;
  c.path.forEach(([x, y], i) => { const d = hyp(x - c.x, y - c.y); if (d < bd - 1e-12) { bd = d; best = i; } });
  return best;
}
/** the patrol target of a caravan: its loop, the boss's circle, or the guard's circle round the boss's head */
function patrolTarget(W, c) {
  if (c.orbit === 'boss') return orbitPoint(c, W.L.boss.at[0], W.L.boss.at[1], BOSS_R);
  if (c.orbit === 'guard') return orbitPoint(c, W.boss ? W.boss.x : W.L.boss.at[0], W.boss ? W.boss.y : W.L.boss.at[1], GUARD_R);
  let p = c.path[c.wp];
  if (hyp(p[0] - c.x, p[1] - c.y) <= REACH) { c.wp = (c.wp + 1) % c.path.length; p = c.path[c.wp]; }
  return p;
}
/** the free road from (x, y) toward angle a before a wall or a rock, up to `max` */
export function freeRun(W, x, y, a, max = ESCAPE_R) {
  const [aw, ah] = W.arena, dx = Math.cos(a), dy = Math.sin(a);
  for (let d = 0.25; d <= max + 1e-9; d += 0.25) {
    const px = x + dx * d, py = y + dy * d;
    if (px < R_HEAD || py < R_HEAD || px > aw - R_HEAD || py > ah - R_HEAD) return d - 0.25;
    for (const k of W.rocks) if (hyp(px - k.x, py - k.y) < k.r + R_HEAD) return d - 0.25;
  }
  return max;
}
/** can you get away from caravan c: one of the 5 headings within 90° of straight away is free for ESCAPE_R */
export function canEscape(W, c) {
  const me = W.me, a0 = Math.atan2(me.y - c.y, me.x - c.x);
  for (const k of [0, -1, 1, -2, 2]) if (freeRun(W, me.x, me.y, a0 + (k * Math.PI) / 4) >= ESCAPE_R - 1e-9) return true;
  return false;
}
function backToPatrol(c) { c.st = 'patrol'; c.flee = 0; c.chase = 0; if (c.path) c.wp = nearestWp(c); }

/** one caravan of the computer: decide (§4.5, §4.11 א, ד, יג) and move */
function stepBot(W, c, ghostOn) {
  const me = W.me, my = mine(W), d = hyp(me.x - c.x, me.y - c.y);
  const smaller = c.lvl < my, bigger = c.lvl > my;
  const see = c.see;
  if (c.kind === 'boss' && smaller) { c.calm = true; c.st = 'calm'; }
  // state changes
  switch (c.st) {
    case 'patrol':
      if (smaller && c.kind !== 'boss' && d < see) { c.st = 'flee'; c.flee = 0; }
      else if (bigger && c.hunt && d < see && !ghostOn && canEscape(W, c)) { c.st = 'alert'; c.alert = ALERT_STEPS; W.events.push({ k: 'alert', id: c.id }); }
      break;
    case 'alert':
      if (!bigger) backToPatrol(c);
      else if (--c.alert <= 0) { if (canEscape(W, c)) { c.st = 'hunt'; c.chase = 0; c.chaseT = 0; } else backToPatrol(c); }
      break;
    case 'hunt':
      if (!bigger) backToPatrol(c);
      else if (d > see + 3) { c.st = 'rest'; c.rest = REST_D; c.cool = COOL_STEPS; if (c.path) c.wp = nearestWp(c); }
      break;
    case 'flee':
      if (!smaller) backToPatrol(c);
      else if (d > see + 3) backToPatrol(c);
      break;
    default: break;
  }
  // the wanted direction and the speed
  let tx, ty, k = K_PATROL;
  if (c.st === 'calm') { [tx, ty] = orbitPoint(c, W.L.boss.at[0], W.L.boss.at[1], BOSS_R); k = K_CALM; }
  else if (c.st === 'hunt') { tx = me.x + Math.cos(me.ang) * 0.5; ty = me.y + Math.sin(me.ang) * 0.5; k = c.h; }
  else if (c.st === 'flee') {
    let vx = c.x - me.x, vy = c.y - me.y; const n = hyp(vx, vy) || 1; vx /= n; vy /= n;
    [vx, vy] = slideDir(W, c, vx, vy);
    if (hyp(vx, vy) > 1e-6) { tx = c.x + vx; ty = c.y + vy; } else { tx = c.x + Math.cos(c.ang); ty = c.y + Math.sin(c.ang); }
    k = K_FLEE;
  } else if (c.st === 'wind') { const p = c.path ? c.path[c.wp] : patrolTarget(W, c); tx = p[0]; ty = p[1]; k = K_WIND; }
  else { [tx, ty] = patrolTarget(W, c); }
  if (hyp(tx - c.x, ty - c.y) > 1e-9) c.want = Math.atan2(ty - c.y, tx - c.x);
  turnTo(c, c.want);
  const moved = moveHead(W, c, k * VSTEP);
  // counters in the caravan's own road units
  if (c.st === 'hunt') { c.chase += moved; c.chaseT++; if (c.chase >= CHASE_D || c.chaseT >= CHASE_STEPS) { c.st = 'rest'; c.rest = REST_D; c.cool = COOL_STEPS; if (c.path) c.wp = nearestWp(c); } }
  else if (c.st === 'flee') { c.flee += moved; if (c.flee >= FLEE_D) { c.st = 'wind'; c.wind = WIND_D; c.flee = 0; if (c.path) c.wp = nearestWp(c); } }
  else if (c.st === 'wind') { c.wind -= moved; if (c.wind <= 0) backToPatrol(c); }
  else if (c.st === 'rest') {
    c.rest -= moved; if (c.cool > 0) c.cool--;
    if (c.rest <= 0 && !(c.cool > 0)) {
      c.st = 'patrol';
      if (bigger && c.hunt && hyp(me.x - c.x, me.y - c.y) < see && !ghostOn && canEscape(W, c)) { c.st = 'alert'; c.alert = ALERT_STEPS; W.events.push({ k: 'alert', id: c.id }); }
    }
  }
  // a growing caravan picks up the bundles its head touches, until it has gone up G_MAX_UP levels (§4.11 י)
  if (c.kind === 'G' && c.lvl < c.lvl0 + G_MAX_UP) {
    for (const f of W.food) {
      if (!f.on || hyp(f.x - c.x, f.y - c.y) >= R_HEAD + R_FOOD) continue;
      f.on = false; f.by = c.id; c.xp++;
      const nl = Math.min(c.lvl0 + G_MAX_UP, levelOf(c.xp));
      if (nl !== c.lvl) { c.lvl = nl; c.len = lenOf(nl); c.bstep = -1; W.events.push({ k: 'glevel', id: c.id, lvl: nl }); }
      W.events.push({ k: 'gfood', id: c.id, i: f.i, x: f.x, y: f.y });
      if (c.lvl >= c.lvl0 + G_MAX_UP) break;
    }
  }
}

/** the first touching pair of circles between my caravan and caravan c, or null */
function contact(W, c) {
  const me = W.me;
  if (hyp(me.x - c.x, me.y - c.y) > me.len + c.len + 1) return null;
  bodyOf(W, me); bodyOf(W, c);
  for (let i = 0; i < c.len; i++) {   // my head into any of its parts
    const r = i === 0 ? R_HEAD : R_CAMEL;
    if (hyp(me.x - c.bx[i], me.y - c.by[i]) < R_HEAD + r) return { m: [me.x, me.y, R_HEAD, 0], t: [c.bx[i], c.by[i], r, i] };
  }
  for (let i = 1; i < me.len; i++) {  // its head into my body
    if (hyp(c.x - me.bx[i], c.y - me.by[i]) < R_HEAD + R_CAMEL) return { m: [me.bx[i], me.by[i], R_CAMEL, i], t: [c.x, c.y, R_HEAD, 0] };
  }
  return null;
}
/** knock caravan k back (§4.11 ז, טו.2): A = its circle, B = the other's; frac 1 (alone) or 0.5 (each, at an equal level) */
function knock(W, k, A, B, frac) {
  const [ax, ay, ra] = A, [bx, by, rb] = B;
  let ux = bx - ax, uy = by - ay, n = hyp(ux, uy);
  const cx = n > 1e-12 ? ax + (ux / n) * ra : ax, cy = n > 1e-12 ? ay + (uy / n) * ra : ay;   // the contact point
  let px = k.x - cx, py = k.y - cy, m = hyp(px, py);
  if (m < 1e-12) { px = ax - bx; py = ay - by; m = hyp(px, py); }
  if (m < 1e-12) { px = -Math.cos(k.ang); py = -Math.sin(k.ang); m = 1; }
  px /= m; py /= m;
  k.ang = Math.atan2(py, px); k.want = k.ang;
  // move along (px, py) so that the two circles' centres are ra + rb + PUSH_GAP apart (A moves with the head)
  const D = ra + rb + PUSH_GAP, wx = ax - bx, wy = ay - by, b = px * wx + py * wy, c0 = wx * wx + wy * wy - D * D;
  const disc = b * b - c0, t = disc > 0 ? Math.max(0, -b + Math.sqrt(disc)) : 0;
  const [x, y] = blockPos(W, k.x + px * t * frac, k.y + py * t * frac, R_HEAD);
  const j = hyp(x - k.x, y - k.y);
  k.x = x; k.y = y; k.bstep = -1;
  if (j > 1e-9) { k.D += j; pushTrail(k); }
}

function setLevel(W) {
  const me = W.me, nl = levelOf(W.xp);
  if (nl !== me.lvl) {
    me.lvl = nl; me.len = lenOf(nl); me.bstep = -1; W.events.push({ k: 'level', lvl: nl });
    if (W.boss && !W.green && nl > W.boss.lvl) { W.green = true; W.events.push({ k: 'green' }); }
  }
}

/** one step of the world → its events */
export function stepWorld(W) {
  W.events = [];
  if (W.over) return W.events;
  const me = W.me;
  // the inputs of the step before
  for (const a of W.pending) {
    if (a.dir != null) me.want = dirAng(a.dir);
    else if (a.boost && W.jugs > 0 && W.boostD <= 0) { W.jugs--; W.boostD = BOOST_D; W.events.push({ k: 'boost' }); }
  }
  W.pending = [];
  const ghostOn = W.ghost > 0;   // a ghost that ends during this step is a ghost until the next one (§4.11 ח)
  // my caravan
  turnTo(me, me.want);
  const moved = moveHead(W, me, VSTEP * (W.boostD > 0 ? BOOST_K : 1));
  if (W.boostD > 0) W.boostD = Math.max(0, W.boostD - moved);
  if (W.ghost > 0) W.ghost = Math.max(0, W.ghost - moved);
  // bundles and jugs (not as a ghost)
  if (!ghostOn) {
    for (const f of W.food) {
      if (!f.on || hyp(f.x - me.x, f.y - me.y) >= R_HEAD + R_FOOD) continue;
      f.on = false; f.by = 'me'; W.xp++; W.foodN++; W.events.push({ k: 'food', i: f.i, x: f.x, y: f.y });
      setLevel(W);
    }
    for (const j of W.jugsOn) {
      if (!j.on || W.jugs >= JUGS_MAX || hyp(j.x - me.x, j.y - me.y) >= R_HEAD + R_JUG) continue;
      j.on = false; W.jugs++; W.events.push({ k: 'jug', i: j.i, x: j.x, y: j.y });
    }
  }
  // the computer's caravans (they never touch each other)
  for (const c of W.bots) if (c.on) stepBot(W, c, ghostOn);
  // the touch: in file order, the boss last; the first one that touches decides; one event at most (§4.11 ח, טו.3)
  if (!ghostOn) {
    const my = mine(W);
    for (const c of W.bots) {
      if (!c.on) continue;
      const hit = contact(W, c);
      if (!hit) continue;
      if (my > c.lvl) {                                  // it joins
        c.on = false; W.xp += c.lvl; W.absorbed++;
        const inChain = me.D <= W.chain.until;
        W.chain.n = inChain ? W.chain.n + 1 : 1; if (c.kind !== 'boss') W.maxChain = Math.max(W.maxChain, W.chain.n);   // the hunts the child sees called out (the boss ends the level)
        W.chain.until = me.D + CHAIN_D;
        W.events.push({ k: 'absorb', id: c.id, lvl: c.lvl, len: c.len, x: c.x, y: c.y, boss: c.kind === 'boss', chain: W.chain.n });
        if (W.chain.n >= 2 && c.kind !== 'boss') W.events.push({ k: 'chain', n: W.chain.n });
        setLevel(W);
        if (c.kind === 'boss') { W.over = 'win'; W.events.push({ k: 'win' }); W.step++; return W.events; }
      } else if (my === c.lvl) {                         // an equal level: both knocked back, no damage; the pair rests 4 units
        if ((W.pairCd[c.id] ?? -1) > me.D) continue;
        W.pairCd[c.id] = me.D + PAIR_D;
        knock(W, me, hit.m, hit.t, 0.5); knock(W, c, hit.t, hit.m, 0.5);
        W.events.push({ k: 'bump', id: c.id, x: (hit.m[0] + hit.t[0]) / 2, y: (hit.m[1] + hit.t[1]) / 2 });
      } else {                                           // a bigger one: a heart cracks
        W.lives--; W.hits++; W.ghost = GHOST_D; W.lastHit = { id: c.id, step: W.step };
        knock(W, me, hit.m, hit.t, 1);
        c.st = 'rest'; c.rest = REST_D; if (c.path) c.wp = nearestWp(c);
        W.events.push({ k: 'hurt', id: c.id, lives: W.lives, mi: hit.m[3], ti: hit.t[3], x: (hit.m[0] + hit.t[0]) / 2, y: (hit.m[1] + hit.t[1]) / 2 });
        if (W.lives <= 0) { W.over = 'fail'; W.events.push({ k: 'fail' }); W.step++; return W.events; }
      }
      break;
    }
  }
  // the hunt chain's gold ring: the nearest smaller caravan within CHAIN_R while the window is open (§4.11 ב)
  W.chain.mark = null;
  if (me.D <= W.chain.until) {
    const my = mine(W); let bd = CHAIN_R;
    for (const c of W.bots) if (c.on && c.kind !== 'boss' && c.lvl < my) { const d = hyp(c.x - me.x, c.y - me.y); if (d < bd) { bd = d; W.chain.mark = c.id; } }
  }
  W.step++;
  return W.events;
}

/** a fresh world with the recorded inputs played up to step n */
export function replay(L, inputs, n, o) {
  const W = makeWorld(L, o); let k = 0;
  while (W.step < n && !W.over) {
    while (k < inputs.length && inputs[k].step === W.step) { input(W, inputs[k].boost ? { boost: true } : { dir: inputs[k].dir }); k++; }
    stepWorld(W);
  }
  return W;
}

/** the grade: ok = a win; good = 2 hearts (or 3 short of what the level's perfect asks); perfect = 3 hearts, at least `pxp` XP and,
 *  on a level with `pch` (review round 3), a hunt chain of at least `pch` ("ציד כפול" = 2, "ציד משולש" = 3) */
export const perfectOf = (W) => W.lives >= 3 && (W.xp || 0) >= ((W.L && W.L.pxp) || 0) && (W.maxChain || 0) >= ((W.L && W.L.pch) || 0);
export const gradeOf = (W) => (W.over === 'win' ? (W.lives >= 3 ? (perfectOf(W) ? 'perfect' : 'good') : W.lives === 2 ? 'good' : 'ok') : W.over === 'fail' ? 'fail' : null);
export const scoreOf = (W) => 1000 * Math.max(0, W.lives) + W.xp;

/** a hash of the whole state, numbers rounded to 1e-6 (§0.3) */
export function hashState(W) {
  const r = (v) => Math.round(v * 1e6);
  const parts = [W.step, W.xp, W.lives, W.jugs, r(W.ghost), r(W.boostD), W.over || '-'];
  for (const c of [W.me, ...W.bots]) parts.push(c.id, c.on ? 1 : 0, r(c.x), r(c.y), r(c.ang), r(c.D), c.lvl, c.st, c.wp, r(c.chase), r(c.rest), r(c.flee), r(c.wind), c.alert, c.chaseT, c.cool);
  for (const f of W.food) parts.push(f.on ? 1 : 0);
  for (const j of W.jugsOn) parts.push(j.on ? 1 : 0);
  const s = parts.join(',');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/* ── the level's data checks (§4.6, §4.11 י, יב, טו.4) ── */
/** the distance from point p to the segment a–b */
export function segDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy;
  const t = L2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L2)) : 0;
  return hyp(px - (ax + vx * t), py - (ay + vy * t));
}
/** the distance from a point to a caravan's patrol route (its loop; the boss's circle; the guard's circle round the boss's circle) */
export function routeDist(L, B, x, y) {
  if (B === 'boss') return Math.abs(hyp(x - L.boss.at[0], y - L.boss.at[1]) - BOSS_R);
  if (B.kind === 'E') return Math.max(0, Math.abs(hyp(x - L.boss.at[0], y - L.boss.at[1]) - BOSS_R) - GUARD_R);
  let m = Infinity; const P = B.path;
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; m = Math.min(m, segDist(x, y, a[0], a[1], b[0], b[1])); }
  return m;
}
/** the food a growing caravan may eat before you get there, in the worst case: every bundle within 1 unit of its loop */
export function gFoodOf(L) {
  const out = new Map();
  (L.bots || []).forEach((B, i) => { if (B.kind === 'G') out.set(i, (L.food || []).filter(([x, y]) => routeDist(L, B, x, y) <= 1).length); });
  return out;
}
/** "XP זמין" by the greedy order (§4.6, §4.11 י): first the bundles (less the ones G may eat), then every caravan smaller than you,
 *  smallest first (the boss is not counted); a G is worth its level after eating (it goes up at most G_MAX_UP levels). → { avail, need, food } */
export function available(L) {
  const g = gFoodOf(L), eaten = [...g.values()].reduce((a, b) => a + b, 0);
  const food = (L.food || []).length - eaten;
  const bots = (L.bots || []).map((B, i) => (B.kind === 'G' ? Math.min(B.lvl + G_MAX_UP, levelOf(3 * (B.lvl - 1) + (g.get(i) || 0))) : B.lvl)).sort((a, b) => a - b);
  let xp = food;
  for (let more = true; more;) {
    more = false;
    for (let k = 0; k < bots.length; k++) if (bots[k] != null && bots[k] < levelOf(xp)) { xp += bots[k]; bots[k] = null; more = true; break; }
  }
  return { avail: xp, need: 3 * (L.boss ? L.boss.lvl : 0), food, foodAll: (L.food || []).length };
}
/** flood fill on a 0.5 grid from the start, a cell free when its centre is ≥ 0.6 from the wall and from every rock's edge (§4.11 טו.4)
 *  → (x, y) => true when that point's nearest cell was reached */
export function reach(L, margin = 0.6, step = 0.5) {
  const [aw, ah] = L.arena, nx = Math.floor(aw / step) + 1, ny = Math.floor(ah / step) + 1;
  const free = (i, j) => { const x = i * step, y = j * step; if (x < margin || y < margin || x > aw - margin || y > ah - margin) return false; for (const [rx, ry, r] of L.rocks || []) if (hyp(x - rx, y - ry) < r + margin) return false; return true; };
  const seen = new Uint8Array(nx * ny), q = [];
  const si = Math.round(L.start[0] / step), sj = Math.round(L.start[1] / step);
  if (free(si, sj)) { seen[sj * nx + si] = 1; q.push(si, sj); }
  for (let h = 0; h < q.length; h += 2) {
    const i = q[h], j = q[h + 1];
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= ny || seen[b * nx + a] || !free(a, b)) continue; seen[b * nx + a] = 1; q.push(a, b); }
  }
  return (x, y) => {
    // the point is reached when a reached cell is within its touch distance (a head touches a bundle 0.75 away)
    const i0 = Math.floor(x / step), j0 = Math.floor(y / step);
    for (let i = i0 - 1; i <= i0 + 2; i++) for (let j = j0 - 1; j <= j0 + 2; j++) if (i >= 0 && j >= 0 && i < nx && j < ny && seen[j * nx + i] && hyp(i * step - x, j * step - y) < R_HEAD + R_FOOD) return true;
    return false;
  };
}
