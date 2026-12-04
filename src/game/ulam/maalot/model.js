/* ── u153 ── maalot/model.js — "מרוץ המעלות" without a DOM (spec docs/specs/mischakei-beinayim-gal-4-he.md §3, closings §10.2).
 * Copied from Bridge Race (Supersonic): collect only the stones of your own colour, climb the stairs that lead to the next floor,
 * every step above you that is not yours costs one stone. The first one through the gate at the top of the last floor wins.
 * No timer, no luck: the world is a pure function of the level and the recorded inputs, on fixed steps of 1/60 s (gal-3 §0.3);
 * the rivals are deterministic state machines (rivals.js). No Math.random anywhere here.
 *   makeWorld(L)          a fresh world of level L (a levels.js row)
 *   input(W, a)           record { step, dir } (the joystick direction quantized to 1/256 of a turn, 0…255) or { step, stop:true };
 *                         it takes effect at the start of the next step
 *   stepWorld(W)          one step → the events of that step ({ k:'pick'|'pay'|'steal'|'reclaim'|'stuck'|'knock'|'bump'|'cart'
 *                         |'ladder'|'box'|'deposit'|'gate'|'floor'|'finish'|'win'|'fail', … })
 *   replay(L, inputs, n)  a fresh world with the recorded inputs played up to step n
 *   gradeOf(W) · scoreOf(W) · hashState(W) · remainingSteps(W, p) · stepRule(W, p, L, i)
 * Geometry (world units; x to the right, y DOWN as on the screen): every floor is a rectangle 30 wide; floor 0 (the plaza, 30×20)
 * is the lowest (largest y). Between floor k and floor k+1 is a gap of GAP units, crossed by the floor's links (stairs, a plank
 * bridge, a ladder, a hanging box, a shortcut gate). Above the last floor's real stairs is the landing with the gate.
 * A stair of n steps: step i spans y ∈ (yBot − (i+1)·len, yBot − i·len], len = GAP / n. Everything is "המחשה" except the number of
 * steps of the real stairs (§3.6). ──────────────────────────────────────────────────────────────────────────── */
import { rng } from '../gazit/model.js';
import { think } from './rivals.js';

export const TAU = Math.PI * 2;
export const DT = 1 / 60;
export const V = 4.0, VSTEP = V * DT;          // 4 units a second, all the same base speed; a stack does not slow
export const WID = 30, GAP = 7, LAND = 4;      // the floors' width, the stairs' length, the landing's depth
export const R_P = 0.45, R_PICK = 0.6, R_WALK = 0.38, CAP = 20;
export const HALO = 120, KNOCK = 2, PUSH = 0.35, PAIR_CD = 24;      // 2 s halo; at most 2 stones; equal = pushed apart
export const LADDER_T = 90, BOX_T = 120, BOX_COST = 4, GATE_COST = 5, GATE_PRIO = 60, GATE_EVERY = 12, GATE_N = 4;
export const FAST_K = 1.6, CART_V = 2.4, CART_R = 0.85, CART_KNOCK = 2;
export const Q_SLOTS = 6, Q_R = 1.1, STUCK_GRACE = 10, PLANK_K = 0.7, PERFECT_GAP = 5;
export const CAP_STEPS = 60 * 60 * 6;          // a safety stop for tools only (6 minutes); the game itself has no clock
export const REAL = [
  { n: 12, name: 'מעלות החיל', src: 'משנה מידות ב, ג', line: 'שתים עשרה מעלות היו שם, רום כל מעלה חצי אמה ושלחה חצי אמה' },
  { n: 15, name: 'חמש עשרה המעלות', src: 'משנה מידות ב, ה; סוכה ה, ד', line: 'חמש עשרה מעלות עולות מתוכה לעזרת ישראל, ועליהן הלויים אומרים בשיר' },
  { n: 12, name: 'המעלות שבין האולם ולמזבח', src: 'משנה מידות ג, ו', line: 'שתים עשרה מעלות היו שם, העולות לאולם' },
];
export const realOf = (n) => REAL[(n - 1) % 3];
export const KINDS = ['me', 'A', 'S', 'G'];

const hyp = Math.hypot;
export const wrap = (a) => { a %= TAU; if (a > Math.PI) a -= TAU; if (a <= -Math.PI) a += TAU; return a; };
export const quantDir = (a) => ((Math.round((a / TAU) * 256) % 256) + 256) % 256;
export const dirAng = (q) => wrap((q / 256) * TAU);
export const chapterOf = (n) => Math.ceil(n / 6);

/* ── the world's layout from a level row ── */
export function layoutOf(L) {
  const F = L.fl.length, P = 1 + L.riv.length, real = realOf(L.n);
  const floors = new Array(F);
  const laneW = 2, laneGap = 2.3, lanes = P;
  const landW = (lanes - 1) * laneGap + laneW + 4, landD = Math.max(LAND, L.land || LAND);
  let y = landD;
  for (let k = F - 1; k >= 0; k--) {
    const f = L.fl[k], gap = k === F - 1 ? Math.max(GAP, L.rgap || GAP) : GAP;
    const top = y + gap, bot = top + f.h;
    floors[k] = { k, top, bot, h: f.h, gap, src: f, walls: (f.walls || []).map(([x, yy, w, h]) => ({ x, y: top + yy, w, h })), fast: (f.fast || []).map(([x, yy, w, h]) => ({ x, y: top + yy, w, h })) };
    y = bot;
  }
  const links = [];
  for (let k = 0; k < F; k++) {
    const fl = floors[k], last = k === F - 1, yBot = fl.top, yTop = fl.top - fl.gap;
    const ss = (L.fl[k].links || []).filter((l) => l[0] === 's').map((l) => l[2]);
    const reg = ss.length ? Math.max(...ss) : 10;
    fl.reg = last ? real.n : reg;
    if (last) {
      for (let i = 0; i < lanes; i++) links.push({ kind: 'real', k, x: WID / 2 + (i - (lanes - 1) / 2) * laneGap, w: laneW, n: real.n });
    } else {
      for (const l of L.fl[k].links) {
        const [kind, x, n] = l;
        if (kind === 's') links.push({ kind: 'stair', k, x, w: 2, n });
        else if (kind === 'p') links.push({ kind: 'plank', k, x, w: 2, n: Math.round(PLANK_K * (n || reg)) });
        else if (kind === 'l') links.push({ kind: 'ladder', k, x, w: 1, n: reg });
        else if (kind === 'b') links.push({ kind: 'box', k, x, w: 1.6, n: BOX_COST });
        else if (kind === 'g') links.push({ kind: 'gate', k, x, w: 2, n: GATE_N });
      }
    }
    for (const ln of links) if (ln.k === k) { ln.yBot = yBot; ln.yTop = yTop; ln.len = fl.gap / ln.n; }
  }
  links.forEach((ln, i) => { ln.id = i; });
  return { F, P, floors, links, land: { x: WID / 2 - landW / 2, y: 0, w: landW, h: landD }, H: floors[0].bot, real };
}
export const stepsLike = (ln) => ln.kind === 'stair' || ln.kind === 'plank' || ln.kind === 'real';

/* ── the stone spots of a floor: 12 for every colour, on a fixed symmetric grid (§10.2.1) ── */
export function spotsOf(fl, P) {
  const rows = 2 * P, cols = 6, out = [];
  const x0 = 2.5, x1 = WID - 2.5, y0 = fl.top + 2.2, y1 = fl.bot - 2.6;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let x = x0 + ((x1 - x0) * (c + (r % 2 ? 0.5 : 0.25))) / cols, yy = y0 + ((y1 - y0) * (r + 0.5)) / rows;
    // a spot inside a wall moves sideways (alternately) until it is free
    for (let t = 1; t < 24 && blockedFloor(fl, x, yy, 0.55); t++) x += (t % 2 ? 1 : -1) * t * 0.6;
    x = Math.max(1, Math.min(WID - 1, x));
    out.push({ x, y: yy, col: (c + r) % P });
  }
  return out;
}
function inRect(x, y, r, m = 0) { return x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m; }
export function blockedFloor(fl, x, y, m = R_WALK) {
  for (const w of fl.walls) if (inRect(x, y, w, m)) return true;
  return false;
}

/* ── a fresh world ── */
export function makeWorld(L, o = {}) {
  const Y = layoutOf(L);
  const W = {
    L, n: L.n, ch: chapterOf(L.n), step: 0, over: null, first: null, margin: null, inputs: [], pending: [], events: [],
    ...Y, stones: [], quarries: [], carts: [], ps: [], fin: [], seed: L.seed >>> 0, pairCd: {},
  };
  for (const ln of W.links) {
    if (stepsLike(ln)) { ln.own = new Array(ln.n).fill(-1); ln.orig = new Array(ln.n).fill(-1); ln.recl = new Array(ln.n).fill(0); ln.flash = new Array(ln.n).fill(-1e9); }
    if (ln.kind === 'gate') ln.gate = { paid: 0, open: false, by: [], prio: -1, until: 0 };
    if (ln.kind === 'ladder' || ln.kind === 'box') ln.occ = -1;
  }
  const P = W.P;
  for (const fl of W.floors) {
    for (const s of spotsOf(fl, P)) W.stones.push({ x: s.x, y: s.y, col: s.col, k: fl.k, on: true, q: -1 });
    const qs = fl.src.q || [];
    qs.forEach(([qx, qy], j) => {
      const R = rng((W.seed ^ Math.imul(fl.k + 1, 0x9E37) ^ Math.imul(j + 1, 0x85EB)) >>> 0);
      const order = [0, 1, 2, 3, 4, 5];
      for (let i = 5; i > 0; i--) { const t = Math.floor(R() * (i + 1)); [order[i], order[t]] = [order[t], order[i]]; }
      const slots = order.map((s) => ({ x: qx + Math.cos((s * TAU) / Q_SLOTS) * Q_R, y: fl.top + qy + Math.sin((s * TAU) / Q_SLOTS) * Q_R, stone: null }));
      W.quarries.push({ k: fl.k, x: qx, y: fl.top + qy, slots, next: (fl.k + j) % P, t: 0 });
    });
    if (fl.src.cart) {
      const pts = fl.src.cart.map(([x, yy]) => [x, fl.top + yy]);
      let per = 0; const seg = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], l = hyp(b[0] - a[0], b[1] - a[1]); seg.push(l); per += l; }
      W.carts.push({ k: fl.k, pts, seg, per, x: pts[0][0], y: pts[0][1], ang: 0 });
    }
  }
  W.qEvery = W.ch >= 3 ? 240 : 150;           // a stone every 2.5 s (from chapter ג: 4 s) in each quarry (§10.2.1)
  // the priests: the child (colour 0, white-blue squares) and the rivals, side by side at the plaza's foot
  const spd = L.spd || [];
  const kinds = ['me', ...L.riv];
  const f0 = W.floors[0];
  kinds.forEach((kind, i) => {
    const slot = [0, -1, 1, 2][i] ?? i;
    W.ps.push({
      id: i, col: i, kind, x: WID / 2 + slot * 3.2, y: f0.bot - 1.6, dir: null, ang: -Math.PI / 2, v: i === 0 ? 1 : (spd[i - 1] ?? 0.9),
      stack: 0, halo: 0, ride: null, passed: {}, stuckT: 0, stuck: 0, stuckEver: false, fin: 0, moved: 0, gateCd: 0, ai: {}, picks: 0, paid: 0, lost: 0, knocked: 0,
      reclaim: kind === 'G', push: null, topF: 0,
    });
  });
  W.me = W.ps[0];
  return W;
}

/* ── the child's input ── */
export function input(W, a) {
  if (W.over || !a) return false;
  if (a.stop) { const r = { step: W.step, stop: true }; W.inputs.push(r); W.pending.push(r); return true; }
  if (a.dir != null) { const q = ((Math.round(a.dir) % 256) + 256) % 256; const r = { step: W.step, dir: q }; W.inputs.push(r); W.pending.push(r); return true; }
  return false;
}

/* ── where a priest is ── */
/** the floor index of a point (or of the floor a link starts from, on a link); −1 on the landing */
export function floorAt(W, y) {
  if (y < W.land.h) return W.F;   // the landing (above the last floor)
  for (const fl of W.floors) if (y >= fl.top - fl.gap && y <= fl.bot) return fl.k;
  return 0;
}
export function onFloor(W, p) { const fl = W.floors.find((f) => p.y >= f.top && p.y <= f.bot); return fl ? fl.k : -1; }
/** the link whose corridor holds the point (stairs, planks, real lanes, an open gate), or null */
export function linkAt(W, x, y) {
  for (const ln of W.links) {
    if (ln.kind === 'ladder' || ln.kind === 'box') continue;
    if (y < ln.yTop || y > ln.yBot) continue;
    if (Math.abs(x - ln.x) <= ln.w / 2) return ln;
  }
  return null;
}
/** the step index of y on a stair-like link: −1 below it (on its floor), n beyond it */
export const stepIdx = (ln, y) => (y >= ln.yBot ? -1 : y <= ln.yTop ? ln.n : Math.min(ln.n - 1, Math.floor((ln.yBot - y) / ln.len)));

/** can a point stand here? the floors (minus their walls), the corridors of the stairs and of an open gate, the landing */
export function walkable(W, x, y, pid = -1) {
  const r = R_WALK;
  for (const fl of W.floors) {
    if (y >= fl.top + r && y <= fl.bot - r && x >= r && x <= WID - r) return !blockedFloor(fl, x, y);
  }
  const ld = W.land;
  if (y >= ld.y + r && y <= ld.y + ld.h + 0.6 && x >= ld.x + r && x <= ld.x + ld.w - r) return true;
  for (const ln of W.links) {
    if (ln.kind === 'ladder' || ln.kind === 'box') continue;
    if (ln.kind === 'gate' && (!ln.gate.open || (ln.gate.until > W.step && ln.gate.prio !== pid))) continue;
    if (y >= ln.yTop - 1 && y <= ln.yBot + 1 && Math.abs(x - ln.x) <= ln.w / 2 - r) return true;
  }
  return false;
}

/** the rule for priest p entering step i of link ln (§3.3, §10.2.2):
 *   'own'  the step is mine, or I passed it before (free, no colour change)
 *   'pay'  empty: one stone
 *   'steal' a rival's step above that rival (the rival stands lower than the step): one stone, it becomes mine
 *   'lock' a rival's step that the rival stands on or above: no way up here
 *   → with `stones` false when the price is a stone and I have none */
export function stepRule(W, p, ln, i) {
  const o = ln.own[i];
  if (o === p.id || (p.passed[ln.id] ?? -1) >= i) return { r: 'own', ok: true };
  if (o < 0) return { r: 'pay', ok: p.stack > 0 };
  const q = W.ps[o], bottom = ln.yBot - i * ln.len;
  if (q.fin || q.y <= bottom + 1e-9) return { r: 'lock', ok: false };
  return { r: 'steal', ok: p.stack > 0 };
}

/* ── moving one priest by (dx, dy), with the stairs' toll and sliding along the edges ── */
function tryMove(W, p, dx, dy, ev) {
  let nx = p.x + dx, ny = p.y + dy;
  // the toll of a step boundary crossed upward (at most one a step: a step is ≥ 0.46 long, a move ≤ 0.11)
  const ln = linkAt(W, p.x, p.y) || linkAt(W, nx, ny);
  let blocked = false;
  if (ln && stepsLike(ln) && dy < 0 && Math.abs(nx - ln.x) <= ln.w / 2) {
    const i0 = stepIdx(ln, p.y), i1 = stepIdx(ln, ny);
    if (i1 > i0 && i1 < ln.n) {
      const rule = stepRule(W, p, ln, i1);
      if (!rule.ok) {
        ny = ln.yBot - i1 * ln.len + 1e-6; blocked = true;
        if (rule.r !== 'lock') { p.stuckT++; if (p.stuckT === STUCK_GRACE) { p.stuck++; if (p.id === 0) p.stuckEver = true; ev.push({ k: 'stuck', p: p.id, x: p.x, y: p.y }); } }
      } else if (rule.r === 'pay' || rule.r === 'steal') {
        const was = ln.own[i1];
        p.stack--; p.paid++; ln.own[i1] = p.id; ln.flash[i1] = W.step; if (ln.orig[i1] < 0) ln.orig[i1] = p.id;
        ev.push({ k: rule.r, p: p.id, link: ln.id, i: i1, from: was, x: ln.x, y: ln.yBot - (i1 + 0.5) * ln.len });
        if (rule.r === 'steal') W.ps[was].lost++;
      } else if (p.reclaim && ln.orig[i1] === p.id && ln.own[i1] !== p.id && ln.own[i1] >= 0 && !ln.recl[i1] && p.stack > 0) {
        // the guardian takes back a step that was his (once a step, §3.5), only while its new owner stands lower
        const q = W.ps[ln.own[i1]];
        if (!q.fin && q.y > ln.yBot - i1 * ln.len) { const was = ln.own[i1]; p.stack--; p.paid++; ln.own[i1] = p.id; ln.recl[i1] = 1; ln.flash[i1] = W.step; ev.push({ k: 'reclaim', p: p.id, link: ln.id, i: i1, from: was, x: ln.x, y: ln.yBot - (i1 + 0.5) * ln.len }); }
      }
      if (!blocked) p.passed[ln.id] = Math.max(p.passed[ln.id] ?? -1, i1);
    }
  }
  if (!blocked) p.stuckT = 0;
  if (walkable(W, nx, ny, p.id)) { p.x = nx; p.y = ny; return blocked ? 0.5 : 1; }
  if (walkable(W, nx, p.y, p.id)) { p.x = nx; return 0.5; }
  if (!blocked && walkable(W, p.x, ny, p.id)) { p.y = ny; return 0.5; }
  if (blocked && walkable(W, p.x, ny, p.id)) { p.y = ny; }
  return 0;
}

/* ── rides: a ladder (free, one at a time) and the hanging box (4 stones, one at a time) ── */
function startRide(W, p, ln, ev) {
  ln.occ = p.id; p.ride = { link: ln.id, t: 0, T: ln.kind === 'ladder' ? LADDER_T : BOX_T, x0: p.x, y0: p.y };
  if (ln.kind === 'box') { p.stack -= BOX_COST; p.paid += BOX_COST; }
  ev.push({ k: ln.kind, p: p.id, link: ln.id, x: ln.x, y: ln.yBot });
}
function advanceRide(W, p, ev) {
  const ln = W.links[p.ride.link], r = p.ride;
  r.t++;
  const f = Math.min(1, r.t / r.T);
  p.x = r.x0 + (ln.x - r.x0) * Math.min(1, f * 4);
  p.y = ln.yBot + 0.6 + (ln.yTop - 1.0 - (ln.yBot + 0.6)) * f;
  if (r.t >= r.T) { p.ride = null; ln.occ = -1; p.x = ln.x; p.y = ln.yTop - 1.0; p.topF = Math.max(p.topF, ln.k + 1); ev.push({ k: 'floor', p: p.id, f: ln.k + 1, x: p.x, y: p.y }); }
}
export const baseOf = (ln) => ({ x: ln.x, y: ln.yBot + 0.6 });
/** wants up: the direction points up the screen (sin < −0.5) */
const wantsUp = (a) => a != null && Math.sin(a) < -0.5;

/* ── scatter stones that were knocked off ── */
function scatter(W, p, n, fromAng) {
  const fl = W.floors.find((f) => p.y >= f.top && p.y <= f.bot);
  for (let j = 0; j < n; j++) {
    const a = fromAng + (j - (n - 1) / 2) * 0.9;
    let x = p.x + Math.cos(a) * 1.4, y = p.y + Math.sin(a) * 1.4, k;
    if (fl && walkable(W, x, y) && y >= fl.top + 0.6 && y <= fl.bot - 0.6) k = fl.k;
    else {
      // knocked on a stair: the stones fall to the foot of it, on the floor below
      const ln = linkAt(W, p.x, p.y);
      const kk = ln ? ln.k : Math.max(0, Math.min(W.F - 1, floorAt(W, p.y)));
      const f2 = W.floors[kk];
      x = Math.max(1, Math.min(WID - 1, (ln ? ln.x : p.x) + (j - (n - 1) / 2) * 1.0)); y = f2.top + 1.3; k = kk;
      if (blockedFloor(f2, x, y, 0.4)) y = f2.top + 2.4;
    }
    x = Math.max(0.8, Math.min(WID - 0.8, x));
    W.stones.push({ x, y, col: p.col, k, on: true, q: -1 });
  }
}

/* ── one step of the world ── */
export function stepWorld(W) {
  W.events = [];
  if (W.over) return W.events;
  const ev = W.events, me = W.me;
  for (const a of W.pending) { if (a.stop) me.dir = null; else if (a.dir != null) me.dir = dirAng(a.dir); }
  W.pending = [];
  // the rivals decide (rivals.js: a state machine each, A* on a 0.5 grid, fixed tie order)
  for (let i = 1; i < W.ps.length; i++) { const p = W.ps[i]; if (!p.fin && !p.ride) p.dir = think(W, p); }
  // the carts
  for (const c of W.carts) {
    let s = (W.step * CART_V * DT) % c.per, i = 0;
    while (s > c.seg[i]) { s -= c.seg[i]; i = (i + 1) % c.seg.length; }
    const a = c.pts[i], b = c.pts[(i + 1) % c.pts.length], f = c.seg[i] > 0 ? s / c.seg[i] : 0;
    c.x = a[0] + (b[0] - a[0]) * f; c.y = a[1] + (b[1] - a[1]) * f; c.ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  }
  // moving
  for (const p of W.ps) {
    if (p.fin) continue;
    if (p.halo > 0) p.halo--;
    if (p.gateCd > 0) p.gateCd--;
    if (p.ride) { advanceRide(W, p, ev); continue; }
    if (p.push) { tryMove(W, p, p.push.dx, p.push.dy, ev); if (--p.push.t <= 0) p.push = null; }
    if (p.dir == null) { p.stuckT = 0; continue; }
    p.ang = p.dir;
    const fl = W.floors.find((f) => p.y >= f.top && p.y <= f.bot);
    let sp = VSTEP * p.v;
    if (fl && fl.fast.some((z) => inRect(p.x, p.y, z))) sp *= FAST_K;
    const before = p.y;
    const mv = tryMove(W, p, Math.cos(p.dir) * sp, Math.sin(p.dir) * sp, ev);
    p.moved += mv;
    // a ride or a gate at the floor's top edge
    if (fl && wantsUp(p.dir) && p.y - fl.top < 1.4) {
      for (const ln of W.links) {
        if (ln.k !== fl.k) continue;
        const b = baseOf(ln), d = hyp(p.x - b.x, p.y - b.y);
        if ((ln.kind === 'ladder' || ln.kind === 'box') && d < 0.85 && ln.occ < 0 && (ln.kind === 'ladder' || p.stack >= BOX_COST)) { startRide(W, p, ln, ev); break; }
        if (ln.kind === 'gate' && !ln.gate.open && d < 1.1 && p.stack > 0 && p.gateCd <= 0) {
          p.stack--; p.paid++; ln.gate.paid++; ln.gate.by.push(p.id); p.gateCd = GATE_EVERY;
          ev.push({ k: 'deposit', p: p.id, link: ln.id, paid: ln.gate.paid, x: ln.x, y: ln.yBot });
          if (ln.gate.paid >= GATE_COST) { ln.gate.open = true; ln.gate.prio = p.id; ln.gate.until = W.step + GATE_PRIO; ev.push({ k: 'gate', p: p.id, link: ln.id, x: ln.x, y: ln.yBot }); }
        }
      }
    }
    // a new floor reached by the stairs
    if (before >= 0 && fl == null) {
      const f2 = W.floors.find((f) => p.y >= f.top && p.y <= f.bot);
      if (f2 && f2.k > p.topF) { p.topF = f2.k; ev.push({ k: 'floor', p: p.id, f: f2.k, x: p.x, y: p.y }); }
    }
  }
  // touching: the one who carries more knocks up to 2 stones off the other (halo 2 s); equal = both pushed a little (§3.3)
  for (let i = 0; i < W.ps.length; i++) for (let j = i + 1; j < W.ps.length; j++) {
    const a = W.ps[i], b = W.ps[j];
    if (a.fin || b.fin || a.ride || b.ride) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy);
    if (d >= 2 * R_P) continue;
    const key = i * 8 + j, ang = d > 1e-9 ? Math.atan2(dy, dx) : (i + j) * 1.3;
    if ((W.pairCd[key] || 0) > W.step) { separate(W, a, b, ang, d, ev); continue; }
    W.pairCd[key] = W.step + PAIR_CD;
    if (a.stack !== b.stack) {
      const big = a.stack > b.stack ? a : b, small = big === a ? b : a;
      if (small.halo <= 0 && small.stack > 0) {
        const n = Math.min(KNOCK, small.stack);
        small.stack -= n; small.halo = HALO; small.knocked += n;
        scatter(W, small, n, Math.atan2(small.y - big.y, small.x - big.x));
        ev.push({ k: 'knock', p: big.id, q: small.id, n, x: small.x, y: small.y });
      }
      separate(W, a, b, ang, d, ev);
    } else {
      a.push = { dx: -Math.cos(ang) * PUSH / 8, dy: -Math.sin(ang) * PUSH / 8, t: 8 };
      b.push = { dx: Math.cos(ang) * PUSH / 8, dy: Math.sin(ang) * PUSH / 8, t: 8 };
      ev.push({ k: 'bump', p: a.id, q: b.id, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
  }
  // the carts knock 2 stones
  for (const c of W.carts) for (const p of W.ps) {
    if (p.fin || p.ride || p.halo > 0) continue;
    const d = hyp(p.x - c.x, p.y - c.y);
    if (d < CART_R + R_P * 0.6) {
      const n = Math.min(CART_KNOCK, p.stack), a = Math.atan2(p.y - c.y, p.x - c.x);
      if (n > 0) { p.stack -= n; p.knocked += n; scatter(W, p, n, a); }
      p.halo = HALO; p.push = { dx: Math.cos(a) * 0.08, dy: Math.sin(a) * 0.08, t: 8 };
      ev.push({ k: 'cart', p: p.id, n, x: p.x, y: p.y });
    }
  }
  // picking up: only your colour, radius 0.6, the stack up to 20
  for (const p of W.ps) {
    if (p.fin || p.ride || p.stack >= CAP) continue;
    const k = onFloor(W, p); if (k < 0) continue;
    for (const s of W.stones) {
      if (!s.on || s.col !== p.col || s.k !== k) continue;
      if (Math.abs(s.x - p.x) > R_PICK || Math.abs(s.y - p.y) > R_PICK || hyp(s.x - p.x, s.y - p.y) > R_PICK) continue;
      s.on = false; p.stack++; p.picks++;
      if (s.q >= 0) { const sl = W.quarries[s.q >> 3].slots[s.q & 7]; if (sl.stone === s) sl.stone = null; }
      ev.push({ k: 'pick', p: p.id, x: s.x, y: s.y, n: p.stack });
      if (p.stack >= CAP) break;
    }
  }
  // the quarries: each makes a stone every 2.5 s (4 s from chapter ג) in its next empty slot, the colours in a fixed round (§10.2.1)
  W.quarries.forEach((q, qi) => {
    if (++q.t < W.qEvery) return;
    q.t = 0;
    const col = q.next; q.next = (q.next + 1) % W.P;
    const si = q.slots.findIndex((s) => !s.stone);
    if (si < 0) return;                       // full: nothing this time
    const s = { x: q.slots[si].x, y: q.slots[si].y, col, k: q.k, on: true, q: qi * 8 + si };
    q.slots[si].stone = s; W.stones.push(s);
  });
  if (W.stones.length > 400) W.stones = W.stones.filter((s) => s.on);
  // through the gate
  for (const p of W.ps) {
    if (p.fin || p.y > LAND) continue;
    p.fin = W.step + 1; W.fin.push(p.id);
    ev.push({ k: 'finish', p: p.id, x: p.x, y: p.y });
    if (!W.over) {
      W.first = p.id;
      if (p.id === 0) { W.margin = Math.min(...W.ps.slice(1).map((q) => remainingSteps(W, q))); W.over = 'win'; ev.push({ k: 'win', margin: W.margin }); }
      else { W.over = 'fail'; ev.push({ k: 'fail', by: p.id }); }
    }
  }
  W.step++;
  return ev;
}
function separate(W, a, b, ang, d, ev) {
  const need = (2 * R_P - d) / 2 + 0.01;
  tryMove(W, a, -Math.cos(ang) * need, -Math.sin(ang) * need, ev);
  tryMove(W, b, Math.cos(ang) * need, Math.sin(ang) * need, ev);
}

/* ── the steps still to climb on the shortest remaining path to the gate (§10.2.5) ──
 * A floor's cheapest link counts its steps (a stair, the plank bridge, the real stairs), a ladder its rungs (the floor's stair
 * length), the hanging box its 4 stones, a shortcut gate its short pre-built ramp (4). On a stair: the steps above you on it. */
export function linkSteps(W, ln) { return ln.kind === 'ladder' ? W.floors[ln.k].reg : ln.n; }
export function remainingSteps(W, p) {
  if (p.fin) return 0;
  const minOf = (k) => Math.min(...W.links.filter((l) => l.k === k).map((l) => linkSteps(W, l)));
  let k, here = 0;
  if (p.ride) { const ln = W.links[p.ride.link]; k = ln.k; here = Math.ceil(linkSteps(W, ln) * (1 - p.ride.t / p.ride.T)); }
  else {
    const ln = linkAt(W, p.x, p.y);
    if (ln && p.y < ln.yBot) { k = ln.k; here = stepsLike(ln) ? ln.n - 1 - stepIdx(ln, p.y) : Math.ceil(ln.n * (p.y - ln.yTop) / (ln.yBot - ln.yTop)); }
    else { k = onFloor(W, p); if (k < 0) k = Math.max(0, floorAt(W, p.y)); if (k >= W.F) return 0; here = minOf(k); }
  }
  let sum = here;
  for (let g = k + 1; g < W.F; g++) sum += minOf(g);
  return sum;
}

/* ── replay, grade, score, hash ── */
export function replay(L, inputs, n, o) {
  const W = makeWorld(L, o); let k = 0;
  while (W.step < n && !W.over) {
    while (k < inputs.length && inputs[k].step === W.step) { input(W, inputs[k].stop ? { stop: true } : { dir: inputs[k].dir }); k++; }
    stepWorld(W);
  }
  return W;
}
/** nested (§3.7, §10.2.5): fail = not first; ok = first; good = first and never stuck on a step for want of stones; perfect = good
 *  and, at the gate, the nearest rival still has 5 steps or more on its shortest path */
export function gradeOf(W) {
  if (W.over === 'fail') return 'fail';
  if (W.over !== 'win') return null;
  if (W.me.stuckEver) return 'ok';
  return W.margin >= PERFECT_GAP ? 'perfect' : 'good';
}
/** the inner score for the personal best: the lead in steps at the gate (§1.2: "the biggest gap") */
export const scoreOf = (W) => (W.over === 'win' ? Math.max(0, W.margin | 0) : 0);

/** a hash of the whole state, numbers rounded to 1e-6 (§0.3) */
export function hashState(W) {
  const r = (v) => Math.round(v * 1e6);
  const parts = [W.step, W.over || '-', W.first ?? '-'];
  for (const p of W.ps) parts.push(p.id, r(p.x), r(p.y), p.stack, p.halo, p.fin, p.ride ? `${p.ride.link}:${p.ride.t}` : '-', p.dir == null ? '-' : r(p.dir), p.stuck, p.ai.st || '-');
  for (const ln of W.links) { if (ln.own) parts.push(ln.own.join('.')); if (ln.gate) parts.push(ln.gate.paid); if (ln.occ != null) parts.push(ln.occ); }
  for (const s of W.stones) if (s.on) parts.push(r(s.x), r(s.y), s.col);
  const s = parts.join(',');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}
