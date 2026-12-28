/* ── build 144 ── h144/world4.js — the new stage 4's gates in the world (docs/specs/shlav-04-he.md nusach 7 §1, §4, §5).
 * What a visit leaves stays (§4 "מה נשאר בעולם"): a gold blueprint of two leaves in every opening until its leaves are built; built
 * leaves stand closed in the opening in their temporary frame on two trestles; hung leaves stand on their socket stones in their
 * bronze collars, OPEN by day (§1.3); a locked gate has its bracket and guide, its stone pocket, the pin house on the west leaf's back,
 * the loop on the east one's, the beam lying along the wall on its rope, and its key on a hook by the bracket. After the ending the
 * six gates are shut and barred, and Nikanor's opening keeps a gold blueprint of the doors still missing (stage 6).
 * Places: BOOK.s04 (w4: the court's face of the wall z ∓67.5, the floor y 6, the openings x c ± 5 up to y 26).
 * The wall's openings are holes again (stages.siteOpen + wallHoles: the pattern of h113/world.js).
 * LEAF FRAME: a leaf is a group at its pivot (the post's axis on the floor). Local +x along the leaf toward the opening's middle for the
 * west leaf (−x for the east one, built mirrored), local +z·k toward the court; θ (m-swing.js) turns it into the court. */
import { socketStone } from '../olam/tnu-melacha.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-10 ──
import { over } from '../olam/tnu-tzevet.js';   // ── tzevet-5 ── (one switch: ?tzevet=0 = as before)
import { BOOK } from '../world/grid.js';
import { tavla } from '../olam/tnu-tavla.js';   // ── tzevet-10 ──
import { TNUOT } from '../dmuyot/tnuot.js';
import { GATES, GATE } from './plan4.js';

export const W4 = BOOK.s04.w4;
export let FLOOR = W4.floor;   // (the court's floor as the world shows it: set from the world, see floorFrom)
export const HEAD = W4.head, LEAF_H = 20.3, LEAF_W = 5, POST_R = 0.25, THICK = 0.42;
export const OPEN_DAY = 1.45;   // (by day the leaves stand open into the court, §1.3)
/** a gate's frame: c (x of its middle), f (the court's face z), k (+1 north: into the court is +z), zp (the pivots' line), zb (the beam's) */
export function frameOf(gk) {
  const g = GATE[gk]; const f = W4.face[g.side], k = g.s;
  return { key: gk, name: g.name, c: g.c, f, k, side: g.side, zp: f + k * 0.3, zb: f + k * W4.boltOff, out: (d) => f - k * d, inn: (d) => f + k * d };
}
/** the pivot of leaf i (0 west, 1 east) */
export const pivotOf = (gk, i) => { const F = frameOf(gk); return { x: F.c + (i ? W4.half : -W4.half), y: FLOOR, z: F.zp }; };

let MATS = null;
export function mats(T) {
  if (MATS && MATS.T === T) return MATS;
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.82, metalness: 0, ...o });
  MATS = {
    T,
    cedar: M('#A8743E', { flatShading: true }), cedarD: M('#7C5230', { flatShading: true }), cedarL: M('#C8955A', { flatShading: true }),
    bronze: M('#9A6B2F', { metalness: 0.55, roughness: 0.45 }), iron: M('#4A4038', { metalness: 0.3 }),
    stone: M('#D8C9A6', { flatShading: true }), stoneD: M('#B7A684', { flatShading: true }), marble: M('#EDE8DF', { roughness: 0.4 }),
    rope: M('#C9A86A'), soot: M('#1E1A16'), peg: M('#5C3B1E'),
    gold: new T.MeshStandardMaterial({ color: '#FFD24A', emissive: '#7A5200', emissiveIntensity: 0.6, transparent: true, opacity: 0.32, depthWrite: false }),
    light: new T.MeshBasicMaterial({ color: '#FFF4C8', transparent: true, opacity: 0.9 }),
  };
  return MATS;
}
const box = (T, w, h, d, m, x, y, z, p) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (T, r, h, m, x, y, z, p, seg = 10) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, seg), m); c.position.set(x, y, z); c.castShadow = true; if (p) p.add(c); return c; };

/** one leaf: { g, post, planks [6], halves [[0..2],[3..5]], battens [3], pegs [3][3], house, loop, wicket, setTheta(θ), paint(kind) }
 *  i: 0 west / 1 east; k: the inward sign; o.gold: the blueprint */
export function leafMesh(T, i, k, o = {}) {
  const Ms = mats(T), dir = i ? -1 : 1, g = new T.Group(); g.name = 'h144-leaf';
  const wood = o.gold ? Ms.gold : Ms.cedar, dark = o.gold ? Ms.gold : Ms.cedarD;
  const L = { g, i, k, dir, planks: [], battens: [], pegs: [], th: 0 };
  L.post = cyl(T, POST_R, LEAF_H + 0.3, dark, 0, (LEAF_H + 0.3) / 2, 0, g);
  const n = 6, pw = (LEAF_W - POST_R) / n;
  for (let p = 0; p < n; p++) L.planks.push(box(T, pw - 0.02, LEAF_H, THICK, wood, dir * (POST_R + pw * (p + 0.5)), LEAF_H / 2, 0, g));
  L.halves = [[0, 1, 2], [3, 4, 5]];
  for (const [b, y] of [[0, 3], [1, 10.15], [2, 17.3]]) {
    L.battens.push(box(T, LEAF_W - 0.5, 0.8, 0.3, dark, dir * (LEAF_W / 2 + 0.1), y, k * (THICK / 2 + 0.15), g));
    L.pegs.push([0.9, 2.5, 4.1].map((u) => { const c = cyl(T, 0.11, 0.08, o.gold ? Ms.gold : Ms.peg, dir * u, y, k * (THICK / 2 + 0.31), g, 8); c.rotation.x = Math.PI / 2; return c; }));
  }
  // the pin house (west) / the wooden loop (east) on the leaf's back at the beam's height (lockbox/loop: x c ∓ 1.5, y 3, z the beam's)
  if (!o.gold) {
    const zb = k * (W4.boltOff - 0.3);
    if (i === 0) { L.house = box(T, 1.0, 1.4, 0.55, Ms.cedarD, dir * 3.5, 3, zb, g); L.house.visible = false; }
    else { L.loop = new T.Group(); box(T, 0.25, 1.2, 0.5, Ms.cedarD, -0.45, 0, 0, L.loop); box(T, 0.25, 1.2, 0.5, Ms.cedarD, 0.45, 0, 0, L.loop); box(T, 1.15, 0.25, 0.5, Ms.cedarD, 0, 0.55, 0, L.loop); L.loop.position.set(dir * 3.5, 3, zb); g.add(L.loop); L.loop.visible = false; }
    // the wicket's outline (Beit HaMoked's east leaf only, made visible by the world): x c + 2.5 (BOOK moked:wicket), 2 wide, 4 high
    L.wicket = new T.Group(); for (const s of [-1, 1]) { box(T, 0.12, 4, THICK + 0.06, Ms.soot, dir * 2.5 + s * 1.0, 2.3, 0, L.wicket); } box(T, 2.12, 0.12, THICK + 0.06, Ms.soot, dir * 2.5, 4.3, 0, L.wicket); L.wicket.visible = false; g.add(L.wicket);
  }
  L.setTheta = (th) => { L.th = th; g.rotation.y = i ? k * th : -k * th; };
  /** the tip of the leaf (its free edge's middle) in world coordinates */
  L.edge = (y = LEAF_H / 2) => { const v = new T.Vector3(dir * LEAF_W, y, 0); g.updateMatrixWorld(true); return g.localToWorld(v); };
  return L;
}

/* ───────── the gates in the world ───────── */
/** the act's own slab stands in for the world's while it is lifted */
export function slabAside(on) { try { for (const c of SH.slab.children) c.visible = !on; } catch (e) { /* */ } }
const SH = { root: null, gates: {}, opened: false, hide: {}, final: false, nik: null, floor: null, slab: null, ev: null, X: null };
export const W4SH = SH;
function holeRects() {
  const Bd = BOOK.s02.band;
  return GATES.map((g) => (g.side === 'N' ? [g.c - 5, Bd.N[0], g.c + 5, Bd.N[1]] : [g.c - 5, Bd.S[0], g.c + 5, Bd.S[1]]));
}
function holesSync(X) {
  try { if (!SH.opened && X.stages.siteOpen) SH.opened = X.stages.siteOpen('wall', true); } catch (e) { /* */ }
  try { if (X.stages.wallHoles) X.stages.wallHoles(holeRects(), W4.floor, W4.head); } catch (e) { /* */ }   // (build 146: the openings' heights)
}
function gateGroup(T, gk) {
  const Ms = mats(T), F = frameOf(gk), G = new T.Group(); G.name = 'h144-gate-' + gk;
  const Q = { G, F, leaves: [], ghosts: [] };
  for (let i = 0; i < 2; i++) {
    const P = pivotOf(gk, i);
    const L = leafMesh(T, i, F.k); L.g.position.set(P.x, FLOOR, P.z); G.add(L.g); Q.leaves.push(L);
    const Gh = leafMesh(T, i, F.k, { gold: true }); Gh.g.position.set(P.x, FLOOR, P.z); G.add(Gh.g); Q.ghosts.push(Gh);
  }
  // the temporary frame: two posts and a head beam on the court side, and two trestles under each leaf
  Q.frame = new T.Group(); G.add(Q.frame);
  for (const s of [-1, 1]) box(T, 0.5, 22, 0.5, Ms.cedarL, F.c + s * 5.6, FLOOR + 11, F.inn(1.2), Q.frame);
  box(T, 12, 0.5, 0.5, Ms.cedarL, F.c, FLOOR + 22, F.inn(1.2), Q.frame);
  for (const x of [-3.8, -1.2, 1.2, 3.8]) { box(T, 0.9, 0.5, 1.6, Ms.cedarL, F.c + x, FLOOR + 0.25, F.zp, Q.frame); }
  // the socket stones, the collars (bronze rings round the posts' heads, held in a housing set in the lintel's face), the stop
  Q.hung = new T.Group(); G.add(Q.hung);
  for (const i of [0, 1]) {
    const P = pivotOf(gk, i);
    if (OR) { const k = socketStone(T, 1.4, 0.36, Ms.stoneD, new T.MeshStandardMaterial({ color: '#8E8272', roughness: 0.22, metalness: 0.1 })); k.position.set(P.x, FLOOR - 0.08, P.z); k.rotation.y = i; Q.hung.add(k); }   // ── tzevet-10 ──
    else box(T, 1.3, 0.35, 1.3, Ms.stoneD, P.x, FLOOR - 0.1, P.z, Q.hung);
    const ring = new T.Mesh(new T.TorusGeometry(0.42, 0.12, 6, 14), Ms.bronze); ring.rotation.x = Math.PI / 2; ring.position.set(P.x, FLOOR + LEAF_H + 0.15, P.z); Q.hung.add(ring);
    box(T, 1.2, 0.6, 0.6, Ms.bronze, P.x + (i ? 0.2 : -0.2), FLOOR + LEAF_H + 0.15, F.f + F.k * 0.05, Q.hung);
    // the three wedges round the collar (0°, 120°, 240° in the leaf's frame)
    for (const w of [0, 120, 240]) { const a = (w * Math.PI) / 180, dx = (i ? -1 : 1) * Math.cos(a) * 0.62, dz = F.k * Math.sin(a) * 0.62; box(T, 0.22, 0.5, 0.22, Ms.cedarD, P.x + dx, FLOOR + LEAF_H + 0.15, P.z + dz, Q.hung); }
  }
  box(T, 10, 0.22, 0.35, Ms.stoneD, F.c, FLOOR + 0.11, F.f + F.k * 0.12, Q.hung);   // the sill's step
  box(T, 10, 0.35, 0.3, Ms.stoneD, F.c, HEAD + 0.15, F.f + F.k * 0.1, Q.hung);   // the lintel's strip
  // the lock: the bracket and its guide (west), the pocket (east), the beam on its rope, the key's hook
  Q.lock = new T.Group(); G.add(Q.lock);
  box(T, 1.4, 1.8, 1.1, Ms.stone, F.c - 6, FLOOR + 3, F.zb, Q.lock);
  const guide = box(T, 0.4, 0.25, 5.2, Ms.cedarD, F.c - 6.9, FLOOR + 1.6, F.zb, Q.lock); guide.rotation.x = F.k * 0.55;
  box(T, 1.6, 1.8, 1.1, Ms.stone, F.c + 6, FLOOR + 3, F.zb, Q.lock);
  Q.beamDay = box(T, 13, 0.55, 0.55, Ms.cedarD, F.c - 6 - 6.8, FLOOR + 0.3, F.zb + F.k * 0.3, Q.lock);
  Q.beamNight = box(T, 13, 0.55, 0.55, Ms.cedarD, F.c, FLOOR + 3, F.zb, Q.lock); Q.beamNight.visible = false;
  box(T, 0.18, 0.18, 0.6, Ms.iron, F.c - 7.6, FLOOR + 5, F.f + F.k * 0.3, Q.lock);
  Q.key = box(T, 0.5, 0.9, 0.12, Ms.cedarL, F.c - 7.6, FLOOR + 4.4, F.f + F.k * 0.55, Q.lock);
  return Q;
}
/** the court's floor in front of the gates as the world shows it now (the new line's world: 16; the openings were cut from 6, stage 2's
 *  BOOK: the new stage 2 will set the openings and lintels on the court's floor — until then the leaves stand on the floor that is there) */
export function floorFrom(X) { try { const y = X.ground(GATES[1].c, W4.face.N + 8); if (Number.isFinite(y)) FLOOR = y; } catch (e) { /* */ } return FLOOR; }
function ensure(X) {
  if (SH.root && SH.root.parent && SH.X === X) return true;
  floorFrom(X);
  const T = X.THREE; if (!T || !X.props || !X.props.root) return false;
  SH.X = X; SH.root = new T.Group(); SH.root.name = 'h144-world'; X.props.root.add(SH.root); SH.gates = {};
  for (const g of GATES) { const Q = gateGroup(T, g.key); SH.root.add(Q.G); SH.gates[g.key] = Q; }
  const Ms = mats(T);
  // the upper storey's floor over שער הניצוץ (on the wall's top, BOOK nitzotz:floor) and its gold blueprint
  const Fn = frameOf('nitzotz');
  SH.floor = new T.Group(); SH.root.add(SH.floor);
  for (let i = 0; i < 3; i++) box(T, 0.7, 0.7, 6.2, Ms.cedarD, Fn.c - 4 + i * 4, W4.floorY + 0.35, -70.5, SH.floor);
  for (let b = 0; b < 6; b++) box(T, 12, 0.35, 0.98, Ms.cedar, Fn.c, W4.floorY + 0.9, -73.1 + b * 1.0, SH.floor);
  for (const x of [-6, 6]) box(T, 0.3, 2.4, 0.3, Ms.cedarD, Fn.c + x, W4.floorY + 2.1, -67.8, SH.floor);
  box(T, 12.3, 0.25, 0.25, Ms.cedarD, Fn.c, W4.floorY + 3.2, -67.8, SH.floor);
  // the sparks gate's three ascent stones on its lintel (build 146 draws them when its save is there; on a page that starts at stage 4
  // without it, the same three stones stand here, so the storey's floor always has its seats)
  SH.ascent = new T.Group(); SH.root.add(SH.ascent);
  for (const dx of [-4, 0, 4]) box(T, 3.6, 2.5, 6.1, Ms.stone, Fn.c + dx, W4.floorY - 1.25, -70.5, SH.ascent);
  SH.floorGhost = box(T, 12, 0.35, 6, Ms.gold, Fn.c, W4.floorY + 0.9, -70.5, SH.root);
  // Beit HaMoked's slab on the chel side, its ring and chain (BOOK moked:slab)
  SH.slab = new T.Group(); SH.root.add(SH.slab);
  { const [sx, sz] = W4.slab; let gy = FLOOR; try { gy = X.ground(sx, sz); } catch (e) { /* */ } if (TNUOT) { const V = tavla(T, Ms.marble, Ms.bronze); V.g.position.set(sx, gy, sz); V.set(0); SH.slab.add(V.g); } else { box(T, 2.4, 0.3, 2.4, Ms.marble, sx, gy + 0.15, sz, SH.slab); const r = new T.Mesh(new T.TorusGeometry(0.3, 0.07, 6, 12), Ms.bronze); r.rotation.x = Math.PI / 2; r.position.set(sx, gy + 0.34, sz); SH.slab.add(r); } }
  // Nikanor's doors, still missing (stage 6): a gold blueprint, shown after the ending
  SH.nik = new T.Group(); SH.root.add(SH.nik); SH.nik.visible = false;
  { const [nx, nz] = BOOK.s04.nikanor; let gy = FLOOR; try { gy = X.ground(nx - 4, nz); } catch (e) { /* */ } for (const s of [-1, 1]) box(T, 0.4, 20, 5, Ms.gold, nx, gy + 10, nz + s * 2.55, SH.nik).name = 'h144-nik'; }
  return true;
}
/* ── tzevet-4 ── (R55, ?shaar=0) after stage 4's own evening the court's gates are shut by night only, and stand open all the day */
const later = (X) => over(X, 'nashim') || !!globalThis.__B_ON;
const SHAAR0 = (() => { try { return /[?&#]shaar=0\b/.test(location.search + location.hash); } catch (e) { return false; } })();
/* ── tzevet-10 ── once Beit HaMoked is built round that gate (stage 7) its own two gates serve: the great leaves of stage 4 stood alone in the middle of the hall, taller than its chambers' walls */
const inHall = (X, k) => k === 'moked' && !SHAAR0 && over(X, 'lishka');
const isNight = () => { try { return !!(globalThis.__LIFE && globalThis.__LIFE.night); } catch (e) { return false; } };
const shut = (X, st) => !!st.neila && (SHAAR0 || !later(X) || isNight());
let LN = null, LW = null, LM = null, LT = 0;
/** the world against the save (M.st.gates) */
export function sync(X, M) {
  if (!ensure(X)) return;
  LM = M; LN = isNight(); LW = later(X) + '' + inHall(X, 'moked'); globalThis.__W4TICK = frameWorld;
  holesSync(X);
  const st = M.st;
  for (const g of GATES) {
    const Q = SH.gates[g.key], x = st.gates[g.key], hide = !!SH.hide[g.key] || inHall(X, g.key), fin = shut(X, st);
    Q.G.visible = !hide;
    for (const Gh of Q.ghosts) Gh.g.visible = !x.built;
    for (const L of Q.leaves) { L.g.visible = !!x.built; L.setTheta(x.hung && !fin ? (L.th0 != null ? L.th0 : OPEN_DAY) : 0); if (L.house) L.house.visible = !!x.lock; if (L.loop) L.loop.visible = !!x.lock; if (L.wicket) L.wicket.visible = g.key === 'moked' && !!x.wicket; }
    // the lines of light a crushed shoulder left, and a chip from the cup's rim (the work's marks stay, §0)
    Q.frame.visible = !!x.built && !x.hung;
    Q.hung.visible = !!x.hung;
    Q.lock.visible = !!x.lock;
    Q.beamDay.visible = !!x.lock && !fin; Q.beamNight.visible = !!x.lock && fin; Q.key.visible = !!x.lock && !fin;
  }
  SH.floor.visible = !!st.gates.nitzotz.floor;
  if (SH.ascentOwn == null || (SH.tAsc = (SH.tAsc | 0) + 1) % 20 === 0) { let own = false; try { own = !!X.scene.getObjectByName('h146-ascent'); } catch (e) { /* */ } SH.ascentOwn = own; SH.ascent.visible = !own; }
  SH.floorGhost.visible = !st.gates.nitzotz.floor && !!st.gates.nitzotz.built;
  SH.slab.visible = !!st.gates.moked.slab;
  SH.nik.visible = !!st.neila && !later(X);   // ── tzevet-5 ── (R17: the gold plan of Nikanor's leaves: glass sheets before the gate in every later stage)
}
/** a gate set aside while an act works on it (the act draws its own leaves) */
export function hideGate(gk, on) { SH.hide[gk] = !!on; const Q = SH.gates[gk]; if (Q) Q.G.visible = !on && !(SH.X && inHall(SH.X, gk)); }
export function gateOf(gk) { return SH.gates[gk] || null; }
export function initWorld(X) { ensure(X); globalThis.__W4TICK = frameWorld; }
export function restWorld(X, M) { sync(X, M); }
export function frameWorld(dt) { /* (the leaves stand; the acts and the films move them; the evening shuts them) */
  LT -= dt || 0.016; if (LT > 0) return; LT = 1;
  if (LM && SH.X && LM.st.neila && LN + '|' + LW !== isNight() + '|' + later(SH.X) + inHall(SH.X, 'moked')) try { sync(SH.X, LM); } catch (e) { /* */ }
}
