/* ── build 158 ── h158/kit158.js — what wave 2's acts share, on top of wave 1's kit (h157/kit157.js, unchanged): the book's new places,
 * the visit number of any kind, a log mesh by its wood and thickness, a wrapped part, the lens with its "כך נראה שלם" twin, a drag
 * icon over the thumb, and a small world-anchored ring. No randomness. */
import { mumPic } from '../olam/tnu-mum.js';   // ── tzevet-10 ──
import { TNUOT as TN8 } from '../olam/tnu-poal.js';   // ── tzevet-8 ──
import { bundleMesh } from '../olam/tnu-props.js';
import { BOOK } from '../world/grid.js';
export { SB, FL, TOP, kohenMesh, lambMesh, torchMesh, onStand, flick, midSave, midGet, finishAct, LIFT, lift, tag, guide, lost } from '../h157/kit157.js';
import { quiet as quiet157 } from '../h157/kit157.js';
import { OR } from '../olam/tnu-or.js'; import { logMesh10 } from '../olam/tnu-even.js'; let N10 = 0;
export const S2 = BOOK.sB2;
export const visitOf = (X, k) => { try { const p = X.M.st.plays || {}; return (p[k + '1'] | 0) + (p[k + '2'] | 0) + (p[k + '3'] | 0); } catch (e) { return 0; } };
export const BARK = { teena: '#A7A39C', egoz: '#6B4A2E', shemen: '#8A6A3A', zayit: '#8F9A88', gefen: '#5A3E2A' };
/** a log lying along x (its thickness 1..3 → radius) */
export function logMesh(A, w, thick = 2, len = 3.2, crack = false) {
  const T = A.T, r = 0.13 + 0.07 * thick;
  if (OR && !crack) { const m = logMesh10(len, r, BARK[w] || '#8A6A3A', (N10 = (N10 + 1) % 23)); m.geometry.rotateZ(-Math.PI / 2); m.rotation.z = Math.PI / 2; A.G.add(m); return m; }   // ── tzevet-10 ── (they were eight-sided posts)
  const m = new T.Mesh(new T.CylinderGeometry(r, r * 1.05, len, 8), A.mat(BARK[w] || '#8A6A3A', { flatShading: true }));
  m.rotation.z = Math.PI / 2; m.castShadow = true;
  if (crack) { const c = new T.Mesh(new T.BoxGeometry(len * 0.6, 0.04, 0.05), A.mat('#1A120A')); c.position.set(0, r * 0.95, 0); m.add(c); c.rotation.z = -Math.PI / 2; }
  A.G.add(m); return m;
}
/** a linen-wrapped part (no flesh: DAM25) */
export function wrapMesh(A, w = 1, h = 0.5, d = 0.7, c = '#E8E0CC') { if (TN8) { const b = bundleMesh(A.T, w, h, d, c); A.G.add(b); return b; } const m = A.box(w, h, d, A.mat(c, { flatShading: true, emissive: '#FFFFFF', emissiveIntensity: 0 })); return m; }
/** the lens: a round magnified detail, and beside it the same detail whole ("כך נראה שלם") */
export function lens(A, x, y, icon, flaw, label, whole = true) {
  if (mumPic(A, x, y - 96, 60, icon, flaw)) { if (flaw) A.text(label || '', x, y - 168, { px: 14, c: '#FFE9A0' }); if (whole) { const sx = x < A.W / 2 ? x + 132 : x - 132; mumPic(A, sx, y - 96, 46, icon, false, '#9FD08A'); A.text('כך נראה שלם', sx, y - 154, { px: 13, c: '#CFF0C0' }); } return; }   // ── tzevet-10 ──
  A.disc(x, y - 90, 52, 'rgba(240,226,200,.95)', '#FFD24A', 4); A.text(icon, x, y - 92, { px: 40, stroke: false });
  if (flaw) { A.seg({ x: x + 14, y: y - 112 }, { x: x + 30, y: y - 96 }, '#E03A2A', 5); A.text(label || '', x, y - 152, { px: 14, c: '#FFE9A0' }); }
  if (whole) { const sx = x < A.W / 2 ? x + 120 : x - 120; A.disc(sx, y - 90, 40, 'rgba(240,236,220,.9)', '#9FD08A', 3); A.text(icon, sx, y - 92, { px: 30, stroke: false }); A.text('כך נראה שלם', sx, y - 140, { px: 13, c: '#CFF0C0' }); }
}
export function dragIcon(A, drag, ic, px = 40) { if (drag) A.text(ic, drag.x, drag.y, { px, stroke: false }); else { const R = A.right(); A.text(ic, R.x, R.y, { px, stroke: false }); A.hand(R.x, R.y); } }
export function ring(A, p, y, r = 30, label = '', c = '#FFD24A') { const s = A.scr(p.x, y, p.z); A.disc(s.x, s.y, r, 'rgba(255,210,90,.16)', c, 3); if (label) A.text(label, s.x, s.y + r + 14, { px: 13 }); return s; }
/** the world point under the screen point, on the horizontal plane at height y */
export const onY = (A, sx, sy, y) => A.onPlane(sx, sy, { x: 0, y, z: 0 });
export const near2 = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;

/** ── b158 ── a roof off for an act seen from above (the Gazit's roof for the lot, as stage 07's play view with its roof not on
 *  yet): hides the named world objects, returns the restore */
export function roofOff(names) {
  const sc = globalThis.__T && globalThis.__T.scene; if (!sc) return () => {};
  const off = [];
  for (const n of names) { const o = sc.getObjectByName(n); if (o && o.visible) { o.visible = false; off.push(o); } }
  return () => { for (const o of off) o.visible = true; };
}

/** ── b158 ── the Gazit open for the lot as stage 07 opens it (stages.subSet): the north wall's whole model out, its cut model (with
 *  the room's half in the court) in, the room's roof and top course off; returns the restore (each set back as it was) */
export function gazitOpen() {
  const T = globalThis.__T, S0 = T && T.stages, sc = T && T.scene;
  const want = { 'wall:whole': false, 'wall:cut': true, 'lishka:gzroof': false, 'wall:gzt': false };
  if (!S0 || !S0.subSet || !sc) return roofOff(['lishka:gzroof', 'wall:gzt']);
  const prev = {};
  for (const k of Object.keys(want)) { const o = sc.getObjectByName(k); prev[k] = o ? o.visible : null; S0.subSet(k, want[k]); }
  return () => { for (const k of Object.keys(want)) if (prev[k] !== null) S0.subSet(k, prev[k]); };
}

/** ── b158 ── the world quiet for a wave-2 act: wave 1's quiet (the crowd out of the rect, the altar's smoke out) and the walkers too
 *  (the priests walking the kevesh stood in the child's way on it) */
export function quiet(on, rect, fire) {
  quiet157(on, rect, fire);
  try { const L = globalThis.__T && globalThis.__T.life; if (L && L.setWalkers) L.setWalkers(!on); } catch (e) { /* */ }
}

/** ── b158 ── (rule 67 round 1, Gemini: the comparison in ONE frame, as a before/after slider) the two lambs' same detail side by side
 *  in one split lens: this lamb on the left half, its neighbour on the right, a gold divider between; a red slash on a blemish. And
 *  the focus ring on the lamb's body where the torch looks (the 3D spot), so the eye knows what the lens shows. */
export function pairLens(A, x, y, icon, mum, label, mum2, focus) {
  if (focus) { const k = 0.5 + 0.5 * Math.sin(A.t * 8); A.disc(focus.x, focus.y, 14 + 4 * k, null, '#FFD24A', 3); }
  const W = 230, H = 112, x0 = Math.max(10, Math.min(A.W - W - 10, x - W / 2)), y0 = Math.max(160, y - H - 70);
  A.rr(x0, y0, W, H, 18, 'rgba(240,232,212,.96)', '#FFD24A', 4);
  A.seg({ x: x0 + W / 2, y: y0 + 6 }, { x: x0 + W / 2, y: y0 + H - 6 }, '#C9A43A', 3);
  for (const [i, m] of [[0, mum], [1, mum2]]) {
    const cx = x0 + W / 4 + i * W / 2, cy = y0 + 48;
    A.text(icon, cx, cy, { px: 40, stroke: false });
    if (m) A.seg({ x: cx - 22, y: cy + 20 }, { x: cx + 22, y: cy - 20 }, '#E03A2A', 5);
    A.text(i ? 'השכן' : 'זה', cx, y0 + H - 16, { px: 13, c: '#3A2A10', stroke: false });
  }
  if (label) A.text(label, x0 + W / 2, y0 - 14, { px: 14, c: '#FFE9A0' });
}
