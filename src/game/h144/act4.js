/* ── build 144 ── h144/act4.js — what the new stage 4's acts share (spec nusach 7 §3.0): the gate in the act (its two leaves at their
 * pivots, the world's own gate set aside meanwhile), the camera on the gate from the court, the screen's two halves (left = place and
 * direction, right = the action, §0), a drag that is always relative to where the thumb touched (§3.0 "כל גרירה היא יחסית"), the sweep
 * over three pegs, and THE CLOSE LOOK: where exactness is asked the place is shown enlarged in a round window (the material itself:
 * wood, light, soot; no gauge, no number, §0), so that the 40 tolerance is ≥ 16 dp a side and the 20 one ≥ 32 dp. */
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { act3d, addLabels, DP } from '../h139/act3d.js';
import { leafMesh, frameOf, pivotOf, hideGate, FLOOR, LEAF_H, LEAF_W, POST_R, mats, floorFrom } from './world4.js';
export { floorFrom };
import { gateYard, gateTorches } from './tnufa4.js';

addLabels({
  crush: 'כתף השגם נמעכה', pegBreak: 'היתד נשבר', plankCrack: 'הלוח נסדק', pit: 'גומה באבן', slam: 'טריקה: שבב בשפת הכנף',
  chip: 'שבב בשפת הגומה', scratch: 'שריטה בבית הפינים',
}, { crush: 'kanaf.crush', pegBreak: 'kanaf.peg', plankCrack: 'kanaf.crack', pit: 'tliya.pit', slam: 'tliya.slam', chip: 'tliya.chip' });

export { act3d, DP, FLOOR, LEAF_H, LEAF_W, POST_R, frameOf, pivotOf, mats };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export { sleep };
/** the station of a work now: the gate (the save's where while it runs; else what the plan would give) */
export function gateOfWork(m, X) {
  const Mo = X.M; let w = Mo && Mo.st && Mo.st.cur === m.id && Mo.st.where ? Mo.st.where : null;
  if (!w && Mo && Mo.stationOf) w = Mo.stationOf(m.k, m.lv);
  return (w && w.gate) || 'korban';
}
/** where the kohen stands for a gate's work: in the court, a few amot in front of the opening's middle, facing it */
export function standAt(gk, d = 9, dx = 0) { const F = frameOf(gk); return { x: F.c + dx, z: F.inn(d), face: [F.c, F.f] }; }
/** the act's own copy of the gate: two leaves (wood, and their gold blueprint), the world's gate hidden until the act ends */
export function gateInAct(A, gk, o = {}) {
  floorFrom(A.X);
  const T = A.T, F = frameOf(gk), Q = { F, leaves: [], ghosts: [] };
  for (let i = 0; i < 2; i++) {
    const P = pivotOf(gk, i);
    const L = leafMesh(T, i, F.k); L.g.position.set(P.x, FLOOR, P.z); A.G.add(L.g); Q.leaves.push(L);
    if (o.ghost !== false) { const Gh = leafMesh(T, i, F.k, { gold: true }); Gh.g.position.set(P.x, FLOOR, P.z); A.G.add(Gh.g); Q.ghosts.push(Gh); }
  }
  hideGate(gk, true);
  A.onEnd = A.onEnd || []; A.onEnd.push(() => hideGate(gk, false));
  return Q;
}
/** the camera on a gate from the court: the whole opening (20 amot) in the frame; dx, up, d move it */
export function gateCam(gk, o = {}) {
  const F = frameOf(gk), d = o.d || 30, up = o.up != null ? o.up : 12, dx = o.dx || 0, ty = o.ty != null ? o.ty : FLOOR + 10;
  return { eye: [F.c + dx, FLOOR + up, F.inn(d)], aim: [F.c + (o.ax || 0), ty, F.f + F.k * (o.az || 0)] };
}
/** a point on a leaf (local x along it from the pivot, y over the floor, z off its plane) → world */
export function onLeaf(T, L, x, y, z = 0) { L.g.updateMatrixWorld(true); const w = L.g.localToWorld(new T.Vector3(L.dir * x, y, z)); return { x: w.x, y: w.y, z: w.z }; }
/** the screen's halves: the left hand's and the right hand's (§0) */
export const isLeft = (f, A) => f.x < A.W * 0.5;
/** a relative drag: the thumb's way from where it touched (dp), along a screen direction (unit) or as dx/dy */
export const way = (f, u) => (u ? (f.x - f.x0) * u.x + (f.y - f.y0) * u.y : Math.hypot(f.x - f.x0, f.y - f.y0));
/** a sweep: the order the thumb passed three (or more) screen points (each within r dp) */
export function sweepStart(f) { f.data = f.data || {}; f.data.order = []; }
export function sweepMove(f, pts, r = 40) { const o = f.data.order; pts.forEach((p, i) => { if (p && Math.hypot(f.x - p.x, f.y - p.y) <= r && o[o.length - 1] !== i && !o.includes(i)) o.push(i); }); return o; }
/** THE CLOSE LOOK: a round window (centre cx, cy; radius R) clipped, its drawing in fn(g) in dp round its centre */
export function loupe(A, cx, cy, R, fn, o = {}) {
  const g = A.g; g.save();
  g.beginPath(); g.arc(cx, cy, R + 5, 0, Math.PI * 2); g.fillStyle = 'rgba(30,20,10,.75)'; g.fill();
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip();
  g.fillStyle = o.bg || '#3A2A1A'; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  g.translate(cx, cy); try { fn(g); } catch (e) { /* */ }
  g.restore();
  A.disc(cx, cy, R, null, 'rgba(255,235,190,.85)', 3);
  if (o.from) A.seg({ x: cx, y: cy + R }, o.from, 'rgba(255,235,190,.35)', 2, [4, 6]);
}
/** the loupe's place: the upper middle of the screen, clear of the two corners and of the line at the top */
// (under the hint's bar: the loupe's top just below it)
export const loupeAt = (A, side = 0) => ({ x: A.W / 2 + side * Math.min(170, A.W * 0.22), y: Math.max(190, A.H * 0.52), R: Math.min(86, A.H * 0.22) });
/** a wood board in the loupe (x, y, w, h), with its grain */
export function board(g, x, y, w, h, c = '#B07A40') {
  g.fillStyle = c; g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(70,40,15,.35)'; g.lineWidth = 1;
  for (let i = 1; i < 5; i++) { g.beginPath(); const yy = y + (h * i) / 5; g.moveTo(x, yy); g.bezierCurveTo(x + w * 0.3, yy - 3, x + w * 0.7, yy + 3, x + w, yy); g.stroke(); }
}
/** the end of an act: its own things out, the world's gate back */
export function endAll(A) { for (const f of A.onEnd || []) { try { f(); } catch (e) { /* */ } } A.onEnd = []; }
/** an act3d def with the gate's end hook */
export function act4(m, X, def) {
  const d0 = def.dispose;
  let YD = null, ydTried = false;   // ── tnufa (23.12): the gate's building yard, see tnufa4.js ──
  { const f0 = def.frame; def.frame = function (dt, A) { const r = f0 ? f0.call(this, dt, A) : undefined; try { if (!ydTried) { ydTried = true; YD = gateYard(A, X, gateOfWork(m, X), { delivery: !!def.tnuDelivery, night: TNUOT && !!def.tnuEvening }); } if (YD) YD.frame(dt); } catch (e) { /* */ } return r; }; }
  // ── tnufa: the workers raise their hands when the child's leaf is done (A.sent), and the evening's torches (neila) ──
  let cheered = false, TR = null;
  { const f1 = def.frame; def.frame = function (dt, A) { const r = f1.call(this, dt, A); try { if (YD && A.sent && !cheered) { cheered = true; YD.cheer(); } if (def.tnuEvening && !TR) { TR = gateTorches(A, def.tnuEvening); def.tnuLit = (g) => { TR && TR.lit(g); YD && YD.cheer(); }; } if (TR) TR.frame(dt); } catch (e) { /* */ } return r; }; }
  def.dispose = (A) => { try { d0 && d0(A); } catch (e) { /* */ } try { YD && YD.dispose(); } catch (e) { /* */ } try { TR && TR.dispose(); } catch (e) { /* */ } endAll(A); };
  const act = act3d(m, X, def); try { act.tnuLit = (g) => def.tnuLit && def.tnuLit(g); } catch (e) { /* */ } return act;
}
/** a small world-to-screen helper for a world point object */
export const S = (A, p) => A.scr(p.x, p.y, p.z);
/** a press button in a corner (the right hand's action): its centre */
export const rightBtn = (A, dy = 0) => ({ x: A.W - 24 - 64, y: A.H - 24 - 64 - dy });
export const leftBtn = (A, dy = 0, dx = 0) => ({ x: 24 + 64 + dx, y: A.H - 24 - 64 - dy });
/** ── bodkim ── a touch target never lies outside the picture nor under the bars: pushed in, it is drawn and touched at the same place */
export const onGlass = (A, p, top = 178) => ({ ...p, x: Math.max(44, Math.min(A.W - 44, p.x)), y: Math.max(Math.min(top, A.H - 90), Math.min(A.H - 44, p.y)) });
export const near = (f, p, r = DP.target / 2 + 8) => !!p && Math.hypot(f.x - p.x, f.y - p.y) <= r;
export { LEAF_W as LW, POST_R as PR };
void sleep;
