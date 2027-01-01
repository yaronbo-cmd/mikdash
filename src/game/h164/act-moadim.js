/* ── build 164 ── h164/act-moadim.js — five festivals of wave 8 in the world (rules and sources: m-moadim.js). Landscape phone, two
 * thumbs: the LEFT = where / how far / which way, the RIGHT = the action. The material itself is the interface: no meters, no grids,
 * no labels as the mechanic, no timing bars, no numbers on the screen. No randomness. The divine name is never written.
 *  · ג שתי הלחם: LEFT drags the kneading trough toward / away from the oven's mouth (the dough rises fast near it, slow far); RIGHT
 *    "ללוח" takes it out. On the board of 7×4: LEFT drags the length, RIGHT the width, "הנחתי"; then drag each of the four corners out
 *    into a horn; RIGHT "לתנור". B: the first loaf lies by the board — make the second like it. C: the two live lambs: put the LEFT
 *    thumb under the first loaf's centre of gravity, the RIGHT under the second's, and swipe (out, in, up, down).
 *  · ד הביכורים: tap a basket (wicker / gold) and a decoration, "יוצאים"; tap the species one by one (each settles with a click, or
 *    the material shows why not). B: LEFT drags up = walk behind the ox and the flute, RIGHT sideways = steady the basket; in the court
 *    the basket as it left beside the basket as it arrived. C: LEFT "שוב" = hear the makri's phrase, RIGHT HOLD = say it after him as
 *    long as he did; then the waving: swipe with the kohen's hand under the basket, the way it leads.
 *  · ה התקיעות: LEFT half held = the two instruments at the sides (two drawn), RIGHT half held = the middle one: in together, the left
 *    lifts first, the right stays alone. The terua: three short taps of the RIGHT. B: the hills echo each terua-length. C: the master's
 *    set heard once, then by ear. A public fast: trumpets in the middle (right, long), curved shofars with silver mouths at the sides.
 *  · ו יום הכיפורים: swipe DOWN (either thumb) to bow when the crowd's wave reaches you, UP to rise; on the station's hill: tap a far
 *    hill to look (the one waving a cloth is the previous station), RIGHT "הניפו"; at the court: tap where to stand, LEFT drags up to
 *    come near; the procession: tap a place, LEFT drags up = walk with the torch. No score, nothing fails.
 *  · ז הערבות: C: tap the willow long enough against the measuring rod. B: LEFT drags up = walk, RIGHT drags down = lower the head
 *    before the gate's lintel. The standing: RIGHT drags sideways = where the base stands on the yesod from the altar's wall, LEFT
 *    slides along the willow = where you hold it (the point laid on the edge); lift the LEFT = let go, and the willow settles by itself
 *    (or slips, flops, stands upright). The circuit: LEFT drags up = walk with the crowd; the seventh day: swipe down = beat the willow. */
import { kliMesh } from '../dmuyot/kelim.js';   // ── bamai-2 ──
import { willowBranch, soilTex, flameMesh } from '../olam/tnu-props.js';   // ── bamai-2 ──
import { ambientDmut } from '../dmuyot/index.js'; import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { TMUNA, man, OLIM } from '../dmuyot/tmuna.js';   // ── tzevet-9 ──
import { desert, peakY, warm } from '../olam/tnu-midbar.js';
import { portal9, fire9, wall9 } from './tziyur9.js';   // ── bodkim 20 ──
import { basketBack, basketFront, rod, leaves, tongueDoor, street, planks } from '../olam/tnu-pic.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-7 ──
import { bikurimMen, NACHCAM, SALCAM } from './yad164.js';   // ── bamai-3 ──
import { trumpet7, mouthY } from '../h162/act-shabbat.js';
import { nagan, ish } from '../olam/leviim/nagan.js';   // ── leviim ──
import { loadKli } from '../dmuyot/kelim.js';
import { PB } from '../olam/tnu-pb.js';   // ── tzevet-5 ──
import { makeShtei, makeBikurim, makeTekiot, makeYk, makeAravot, SH, WAVE4, MINIM, MIN_HE, DECOR, AR, phraseLen, gripFor, baseFor } from './m-moadim.js';
import { boardPic, sheetPic, troughPic, ovenPic } from '../olam/tnu-batzek.js';
import { MK } from '../world/mekomot.js';
import { guide, lost, stationAct as station0, S8, FL, kohenMesh, bigBtn, hitBtn, loaf, flame, dirOf, clamp, feed164 } from './kit164.js';

/* the law's line, its font fitted to the banner (kit160's law draws 18px always, and a long mishna ran out past the banner's ends) */
let MC0 = null;
function lawFit(A, s) {
  const w = Math.min(A.W - 40, 560); let px = 18;
  try { MC0 = MC0 || document.createElement('canvas').getContext('2d'); for (; px > 10; px--) { MC0.font = A.font(px, 800); if (MC0.measureText(s).width <= w - 30) break; } } catch (e) { /* */ }
  A.rr(A.W / 2 - w / 2, 46, w, 40, 20, 'rgba(120,80,10,.85)', '#FFD24A', 3); A.text(s, A.W / 2, 66, { px, c: '#FFF6E0' });
}
/* and the camera follows the phase: act3d shoots spec.cam once, at the act's start (a phase's own angle — the loaves' waving east of
 * the altar, the road, the city — was never reached) */
const camKey = (c) => (c && c.eye && c.aim ? c.eye.join() + '|' + c.aim.join() : '');
/* pops of one moment in turn: two or three events of the same frame (the basket full · the road · the king) popped at the same spot
 * and their lines lay over each other, unreadable; a pop waits until the one at its spot has risen and faded */
function popQueue(A) {
  if (A.q8) return; A.q8 = [];
  const p0 = A.pop, busy = (x, y) => A.pops.some((q) => q.t < 0.9 && Math.abs(q.x - x) < 80 && Math.abs(q.y - y) < 40);
  A.pop = (x, y, s, c) => { if (busy(x, y) || A.q8.length) A.q8.push([x, y, s, c]); else p0(x, y, s, c); };
  A.q8tick = () => { while (A.q8.length && !busy(A.q8[0][0], A.q8[0][1])) p0(...A.q8.shift()); if (A.q8.length > 4) A.q8.splice(0, A.q8.length - 4); };
}
const stationAct = (spec) => {
  const L = spec.law, out = { ...spec };
  const fr0 = spec.frame; out.frame = (dt, A, D, S, X) => { popQueue(A); A.q8tick(); if (fr0) fr0(dt, A, D, S, X); };
  /* (bodkim 17: with spec.lawFor the law stays that many seconds, the hint waits under it and then takes its place) */
  if (L) { out.law = null; out.lawFor = 0; out.draw = (A, D, S, X) => { const on9 = !spec.lawFor || A.t < spec.lawFor; if (spec.lawFor) A.hintY = on9 ? 90 : 52; if (on9) lawFit(A, typeof L === 'function' ? L(D, S) : L); if (spec.draw) spec.draw(A, D, S, X); }; }
  if (typeof spec.cam === 'function') {
    out.frame0 = out.frame;
    out.cam = (A, D, S) => { const c = spec.cam(A, D, S); S.camK = camKey(c); return c; };
    out.frame = (dt, A, D, S, X) => {
      out.frame0(dt, A, D, S, X);
      let c = null; try { c = spec.cam(A, D, S); } catch (e) { /* */ }
      const k = camKey(c); if (k && S.camK != null && k !== S.camK) { S.camK = k; try { X.shot(c.eye, c.aim, 1.2); } catch (e) { /* */ } }
    };
  }
  return station0(out);
};

// (build 164, the probe: three of the book's angles stood in the stone — the loaves' oven on the Ulam's steps, buried in them (its floor
// at 21, not 16); the waving's and Yom Kippur's eyes inside the Nikanor gate's walls (x > −4); the bikkurim's eye in the altar's ramp.
// The act's own places, on the court's floor, instead)
const SHT = { ...S8.shtei, tanur: { ...MK.tanur, y: FL }, cam: { eye: [-34, FL + 7, -22], aim: [-46, FL + 1.5, -34] }, tcam: { eye: [-7, FL + 5, 17], aim: [-16, FL + 1.5, 6] } };
const BKR = { ...S8.bikurim, cam: { eye: [-36, FL + 14, 50], aim: [-52, FL + 1, 20] } };   // (from the south-east: west of the altar stands the Ulam's crane)
const YKP = { ...S8.yk, cam: { eye: [-8, FL + 12, 26], aim: [-70, FL + 10, 0] } };
const TQ = S8.tokea, ARV = { ...S8.arava, cam: { eye: [-12, FL + 14, 34], aim: [-38, FL + 6, 0] } };   // (and the willows' eye: the book's stood by the Ulam's crane, its boom across half the screen)
/* (bodkim 20: how long no finger touched the screen: the hand first shows the move, and the answer itself only to one who waits) */
const idle = (A) => A.t - (A.lost0 == null ? A.t : A.lost0);
const upL = (A) => [{ x: A.W * 0.2, y: A.H - 50 }, { x: A.W * 0.2, y: A.H - 170 }];
const spark = (X, p, n = 24) => { try { X.sparks(p.x, (p.y == null ? FL + 2 : p.y), p.z, n); } catch (e) { /* */ } };
const DIRS = { out: 'מוליך', in: 'מביא', up: 'מעלה', down: 'מוריד' };

/* ───────── ג שתי הלחם ───────── */
const OVEN_X = (A) => 110;
const boardPx = (A) => Math.min((A.W - 260) / 9, (A.H - (A.H < 480 ? 165 : 260)) / 6);   // (px per tefach; the board itself is the measure)
const cornerAt = (A, D, i) => { const u = boardPx(A), cx = A.W / 2, cy = A.H / 2 + 20, hw = (D.len * u) / 2, hh = (D.wid * u) / 2; return { x: cx + (i % 2 ? hw : -hw), y: cy + (i < 2 ? -hh : hh), sx: i % 2 ? 1 : -1, sy: i < 2 ? -1 : 1 }; };
function doughSheet(A, cx, cy, len, wid, u, horns, o = {}) {
  const w = len * u, h = wid * u;
  if (OR && A.g) {   // ── tzevet-10 ── (olam/tnu-batzek.js)
    const g = A.g; if (horns) horns.forEach((L, i) => { if (L == null) return; const x = cx + (i % 2 ? w / 2 : -w / 2), y = cy + (i < 2 ? -h / 2 : h / 2), e = (L / 4) * u * 0.7, sx = i % 2 ? 1 : -1, sy = i < 2 ? -1 : 1; g.save(); g.lineCap = 'round'; g.strokeStyle = o.fill ? '#7A4212' : '#A8854C'; g.lineWidth = 17; g.beginPath(); g.moveTo(x - sx * 14, y - sy * 14); g.quadraticCurveTo(x, y, x + sx * e, y + sy * e); g.stroke(); g.strokeStyle = o.fill ? '#CC8A44' : '#F1DDAE'; g.lineWidth = 13; g.stroke(); g.strokeStyle = 'rgba(255,250,228,.5)'; g.lineWidth = 3; g.stroke(); g.restore(); });
    sheetPic(g, cx, cy, w, h, { baked: !!o.fill }); return;
  }
  A.rr(cx - w / 2, cy - h / 2, w, h, Math.min(w, h) * 0.25, o.fill || '#E8CC94', o.line || '#9A6A2A', 2);
  if (horns) horns.forEach((L, i) => { if (L == null) return; const x = cx + (i % 2 ? w / 2 : -w / 2), y = cy + (i < 2 ? -h / 2 : h / 2), e = (L / 4) * u * 0.7; A.seg({ x, y }, { x: x + (i % 2 ? e : -e), y: y + (i < 2 ? -e : e) }, o.fill || '#E8CC94', 12); });
}
// ── bamai-2 ── a clay oven with its fire, a wooden trough whose dough rises in it, the child behind it with both hands on its rim; and in the
// waving two real lambs with him between them, a hand under each loaf (Menachot 5:6). Before: a crate, a drawn trough, two emoji sheep
function build9(A, D, S) {
    const T = A.T, G = new T.Group(); A.G.add(G); G.position.set(SHT.tanur.x, FL, SHT.tanur.z);
    const tx = soilTex(T).clone(); tx.needsUpdate = true; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(3, 1.4); const clay = new T.MeshStandardMaterial({ color: '#D79A6A', map: tx, bumpMap: tx, bumpScale: 1.2, roughness: 1, side: T.DoubleSide });
    const ov = new T.Mesh(new T.LatheGeometry([[1.42, 0], [1.5, 0.35], [1.44, 1.1], [1.22, 1.8], [0.94, 2.3], [0.86, 2.42], [0.7, 2.42], [0.72, 2.28], [1.0, 1.7], [1.1, 0.6]].map((p) => new T.Vector2(...p)), 36), clay); ov.castShadow = ov.receiveShadow = true; G.add(ov);
    const em = new T.Mesh(new T.CircleGeometry(1.05, 20), new T.MeshBasicMaterial({ color: '#FF7A2A' })); em.rotation.x = -Math.PI / 2; em.position.y = 0.9; G.add(em); const fl = flameMesh(T, 0.42, 1.3); fl.position.y = 1.5; G.add(fl); S.fl9 = fl;
    const l = new T.PointLight('#FF8A3A', 7, 10, 1.6); l.position.y = 3; G.add(l);
    const r = [Math.SQRT1_2, -Math.SQRT1_2], wood = new T.MeshStandardMaterial({ color: '#8A5E36', roughness: 0.9, side: T.DoubleSide }), t = S.tr9 = new T.Group(); A.G.add(t);
    const bowl = new T.Mesh(new T.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), wood); bowl.scale.set(1.15, 0.62, 0.62); bowl.position.y = 1.5; bowl.castShadow = true; t.add(bowl); { const rim = new T.Mesh(new T.TorusGeometry(1, 0.05, 8, 36), wood); rim.rotation.x = Math.PI / 2; rim.scale.set(1.15, 0.62, 1.4); rim.position.y = 1.5; t.add(rim); }
    for (const [x, z] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) { const q = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 1.25, 8), wood); q.position.set(x, 0.62, z); q.castShadow = true; t.add(q); }
    const dough = S.do9 = new T.Mesh(new T.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: '#F0DDB2', roughness: 0.75 })); dough.position.y = 1.4; dough.castShadow = true; t.add(dough);
    const bm = new T.MeshStandardMaterial({ color: '#FBF0D2', roughness: 0.5 }); S.bu9 = Array.from({ length: 9 }, (_, i) => { const q = new T.Mesh(new T.SphereGeometry(0.06 + 0.02 * (i % 3), 10, 6), bm); q.visible = false; t.add(q); return q; }); t.rotation.y = Math.PI / 4;
    S.at9 = (d) => [SHT.tanur.x + r[0] * (2.9 + 3.4 * d) + 0.5, SHT.tanur.z + r[1] * (2.9 + 3.4 * d) + 0.5];
    const k = S.k9 = kohenMesh(A), H = { R: new T.Vector3(), L: new T.Vector3(), palm: true }; k.userData.own7 = true; k.userData.dmutAct = 'idle';
    k.userData.dmutReach = () => { if (D.phase === 'rise') { const p = t.position; H.R.set(p.x - r[0] * 0.45 - 0.36, FL + 1.56, p.z - r[1] * 0.45 - 0.36); H.L.set(p.x + r[0] * 0.45 - 0.36, FL + 1.56, p.z + r[1] * 0.45 - 0.36); return H; } if (D.phase === 'tnufa' && S.lm9) { for (const i of [0, 1]) { const g = S.lm9[i].position; (i ? H.L : H.R).set(g.x, FL + 2.0, g.z).lerp(k.position, 0.12).setY(FL + 2.0); } return H; } return null; };
  }
function frame9(dt, A, D, S) {
    if (!S.tr9) return; if (S.fl9.userData.tick) S.fl9.userData.tick(A.t); const p = S.at9(S.dist), c = Math.SQRT1_2; S.tr9.position.set(p[0], FL, p[1]); S.tr9.visible = D.phase === 'rise'; const h = clamp(D.h || 0, 0, 1.1); S.do9.scale.set(1.02, 0.14 + 0.62 * h, 0.54);
    S.bu9.forEach((q, i) => { q.visible = h * 10 > i + 1; const a = i * 2.4, e = 0.2 + 0.55 * ((i * 0.37) % 1); q.position.set(Math.cos(a) * e, 1.4 + (0.14 + 0.62 * h) * Math.sqrt(1 - e * e), Math.sin(a) * e * 0.5); q.scale.setScalar(D.fizzed ? 1 + 0.5 * Math.abs(Math.sin(A.t * 14 + i)) : 1); });
    const k = S.k9;
    if (D.phase === 'tnufa') {
      const e = SHT.tcam.eye, a = SHT.tcam.aim, dx = a[0] - e[0], dz = a[2] - e[2], L = Math.hypot(dx, dz), f = [dx / L, dz / L], R = [-f[1], f[0]];
      if (!S.lm9) S.lm9 = [0, 1].map((i) => { const g = new A.T.Group(); A.G.add(g); ambientDmut(g, 'keves', 1.7); g.position.set(SHT.tnufa.x + R[0] * (i ? 1.75 : -1.75), FL, SHT.tnufa.z + R[1] * (i ? 1.75 : -1.75)); g.rotation.y = Math.atan2(-f[0], -f[1]) + (i ? -0.9 : 0.9); return g; });
      k.position.set(SHT.tnufa.x + f[0] * 0.75, FL, SHT.tnufa.z + f[1] * 0.75); k.rotation.y = Math.atan2(-f[0], -f[1]);
    } else { k.position.set(p[0] - c * 1.25, FL, p[1] - c * 1.25); k.rotation.y = Math.PI / 4; }
  }
const lambX = (A, S, i) => (S.lm9 ? A.scr(S.lm9[i].position.x, FL + 1.7, S.lm9[i].position.z).x : A.W * (i ? 0.72 : 0.28));   // ── bamai-2 ──
export const SHTEI_ACT = stationAct({
  k: 'shtei', walk: 'העזרה · שבועות',
  stand: { x: SHT.tanur.x + 6, z: SHT.tanur.z + 4 }, quiet: { x0: SHT.tanur.x - 10, x1: SHT.tnufa.x + 8, z0: SHT.tanur.z - 8, z1: SHT.tnufa.z + 8 },
  model: (lv, n) => makeShtei({ lv, n }),
  place: (D) => (D.phase === 'tnufa' ? { x: SHT.tnufa.x, y: FL + 2, z: SHT.tnufa.z } : { x: SHT.tanur.x, y: FL + 2, z: SHT.tanur.z }),
  cam: (A, D) => (D.phase === 'tnufa' ? SHT.tcam : SHT.cam),
  build(A, D, S) {
    S.dist = 0.6; S.sw = 0;
    if (GOVA1) try { build9(A, D, S); } catch (e) { console.error('[h164] shtei', e && e.message); } else
    try { A.box(3, 2.4, 3, A.mat('#8A6A4A'), SHT.tanur.x, FL + 1.2, SHT.tanur.z);
      const k = kohenMesh(A); k.position.set(SHT.tanur.x + 3, FL, SHT.tanur.z + 2); } catch (e) { /* */ }
  },
  claim(f, A, D, S) {
    if (D.phase === 'rise') { if (hitBtn(f, S.take)) { const r = D.take(); A.snd(r === 'board' ? 'chime' : 'thud'); return null; } if (f.x < A.W * 0.6) { f.data = { d0: S.dist }; return 'trough'; } return null; }
    if (D.phase === 'shape') { if (hitBtn(f, S.lay)) { const r = D.lay(); A.snd(r === 'horns' ? 'settle' : 'thud'); return null; } f.data = { l0: D.len, w0: D.wid }; return f.x < A.W / 2 ? 'len' : 'wid'; }
    if (D.phase === 'horns') { for (let i = 0; i < 4; i++) { if (D.horns[i] != null) continue; const c = cornerAt(A, D, i); if (Math.hypot(f.x - c.x, f.y - c.y) < 48) { f.data = { i, c }; return 'horn'; } } return null; }
    if (D.phase === 'bake') { if (hitBtn(f, S.bake)) { D.bake(); A.snd('fanfare'); } return null; }
    if (D.phase === 'tnufa') { const i = f.x < A.W / 2 ? 0 : 1, cx = lambX(A, S, i); D.hold(i, (f.x - cx) / (A.W * 0.14)); return 'lamb' + i; }
    return null;
  },
  move(f, A, D, S) {
    const u = boardPx(A);
    if (f.role === 'trough') S.dist = clamp(f.data.d0 + (f.x - f.x0) / (A.W * 0.45), 0, 1);
    const cy = A.H / 2 + 20;   // (a thumb drawn away from the board's middle spreads the dough that way, both sides together)
    if (f.role === 'len') D.stretch(f.data.l0 + ((Math.abs(f.x - A.W / 2) - Math.abs(f.x0 - A.W / 2)) * 2) / u, D.wid);
    if (f.role === 'wid') D.stretch(D.len, f.data.w0 + ((Math.abs(f.y - cy) - Math.abs(f.y0 - cy)) * 2) / u);
  },
  up(f, A, D) {
    if (f.role === 'horn') { const c = f.data.c, out = ((f.x - c.x) * c.sx + (f.y - c.y) * c.sy) / Math.SQRT2, len = out / (boardPx(A) / 4) / 0.7; if (len > 0.5) { const r = D.pinch(f.data.i, len); A.snd(r === 'ok' ? 'pop' : 'thud'); } }
    if (f.role === 'lamb0' || f.role === 'lamb1') { const d = dirOf(f); if (d) { const r = D.wave(d); A.snd(r === 'ok' || r === 'done' ? 'swoosh' : 'ui'); } D.hold(f.role === 'lamb0' ? 0 : 1, null); }
  },
  frame(dt, A, D, S) { if (GOVA1) frame9(dt, A, D, S); if (D.phase === 'rise') { D.rise(S.dist, dt); if (D.h > SH.FIZZ - 0.03 && Math.floor(A.t * 8) % 2) A.buzz(5); } },
  on: {
    fizz(e, A) { A.snd('crack'); A.buzz([10, 30, 10, 30, 10]); },
    fall(e, A) { A.snd('thud'); A.buzz(40); A.pop(A.W / 2, A.H - 84, 'הבצק קרס. לשים שוב, ולקרוא אותו מוקדם יותר', '#FFC0A0'); },
    young(e, A) { A.pop(A.W / 2, A.H - 84, 'הבצק עוד דחוס: הוא ייאפה שטוח', '#FFE9C0'); },
    board(e, A) { A.pop(A.W / 2, A.H - 84, 'על הלוח: מעצבים ביד, בלי דפוס'); },
    over(e, A) { A.buzz(20); A.pop(A.W / 2, A.H - 84, 'הבצק גולש מעבר לשפת הלוח', '#FFC0A0'); },
    short(e, A) { A.pop(A.W / 2, A.H - 84, 'הלוח עוד נראה חשוף בשוליים', '#FFE9C0'); },
    hornBad(e, A) { A.buzz(15); A.pop(A.W / 2, A.H - 84, e.len < SH.HORN ? 'הקרן קצרה: משכו עוד' : 'הקרן נקרעה: עדינות', '#FFE9C0'); },
    toOven(e, A) { A.pop(A.W / 2, A.H - 84, 'ארבע קרנות. לתנור'); },
    baked(e, A, D, S, X) { spark(X, { x: SHT.tanur.x, z: SHT.tanur.z }); },
    second(e, A) { A.pop(A.W / 2, A.H - 84, 'ועכשיו השנייה, לבדה: שתצא כמו הראשונה'); },
    twins(e, A) { A.snd('fanfare'); A.buzz([30, 30, 60]); A.pop(A.W / 2, A.H - 84, 'שתיים שוות'); },
    unlike(e, A) { A.pop(A.W / 2, A.H - 84, 'הביטו: הן אינן שוות לגמרי', '#FFE9C0'); },
    lambs(e, A) { A.pop(A.W / 2, A.H - 84, 'על גבי שני כבשים חיים'); },
    slide(e, A) { A.buzz(30); A.pop(A.W / 2, A.H - 84, 'הלחם החליק על גב הכבש: היד תחת מרכז הכובד', '#FFC0A0'); },
    order(e, A) { A.pop(A.W / 2, A.H - 84, `עכשיו: ${DIRS[e.want]}`, '#FFE9C0'); },
    look(e, A) { A.snd('pop'); A.pop(A.W * 0.72, 220, '🐑 הכבש מביט לאחור', '#FFF6E0'); },
    waved(e, A) { A.buzz(12); },
  },
  snapAt: ['baked', 'twins', 'unlike'],
  teach(A, D, S) {
    const to = (b) => (b ? [{ x: b.x - 30, y: b.y + 50 }, { x: b.x, y: b.y }] : null), cx = A.W / 2, cy = A.H / 2 + 20, u = boardPx(A);
    if (D.phase === 'rise') return D.h >= SH.RIPE ? to(S.take) : S.dist > 0.25 ? [{ x: A.W * 0.45, y: A.H * 0.7 }, { x: A.W * 0.24, y: A.H * 0.7 }] : null;
    if (D.phase === 'shape') return D.len < SH.BL - SH.TOL ? [{ x: cx - (D.len * u) / 2, y: cy }, { x: cx - (D.len * u) / 2 - 80, y: cy }] : D.wid < SH.BW - SH.TOL ? [{ x: cx + 40, y: cy + (D.wid * u) / 2 }, { x: cx + 40, y: cy + (D.wid * u) / 2 + 60 }] : to(S.lay);
    if (D.phase === 'horns') { const i = [0, 1, 2, 3].find((k) => D.horns[k] == null); if (i == null) return null; const c = cornerAt(A, D, i), k = (boardPx(A) / 4) * 0.7 * SH.HORN / Math.SQRT2; return [c, { x: c.x + c.sx * k, y: c.y + c.sy * k }]; }
    return D.phase === 'bake' ? to(S.bake) : null;
  },
  hint(D) { return { rise: 'שמאל: קרבו את העריבה לפי התנור או הרחיקו. תפח? ימין: ללוח', shape: 'שמאל: אורך, ימין: רוחב. כמו הלוח, ואז "הנחתי"', horns: 'משכו כל פינה החוצה: ארבע קרנות', bake: 'ימין: לתנור', tnufa: 'אגודל תחת מרכז כובדו של כל לחם. החליקו: מוליך, מביא, מעלה, מוריד' }[D.phase] || ''; },
  lawFor: 8, law: (D) => (D.phase === 'tnufa' ? 'מניח שתי הלחם על גבי שני כבשים... מוליך ומביא, מעלה ומוריד (מנחות ה, ו)' : 'ארכן שבעה ורחבן ארבעה, וקרנותיהן ארבע אצבעות (מנחות יא, ד)'),
  draw(A, D, S) {
    const u = boardPx(A);
   if (D.phase === 'rise' && S.tr9) { if (D.li === 1 && D.loaves[0]) { const L = D.loaves[0]; doughSheet(A, 96, 150, L.len, L.wid, 15, L.horns, { fill: '#D9A05B', line: '#7A4A18' }); } S.take = bigBtn(A, A.right().x, A.right().y, '🍞', D.h >= SH.RIPE ? 'תפח! ללוח' : 'עוד תופח', D.h >= SH.RIPE); return; }   // ── bamai-2 ──
    if (D.phase === 'rise') {
      const ox = OVEN_X(A), oy = A.H / 2; if (OR && A.g) ovenPic(A.g, ox - 10, oy + 96, 190, A.t); else { A.disc(ox - 20, oy, 90, '#3A1A0A', '#8A4A1A', 6); for (let i = 0; i < 5; i++) flame(A, ox - 70 + i * 16, oy + 30, 0.6, { ph: i }); }
      const tx = ox + 120 + S.dist * A.W * 0.45, ty = A.H / 2 + 60, hd = 30 + 70 * clamp(D.h, 0, 1.1);
      if (OR && A.g) troughPic(A.g, tx, ty, 190, 62, hd, () => { const g = A.g, m = Math.floor(clamp(D.h, 0, 1.1) * 12); for (let i = 0; i < m; i++) { const bx = tx - 66 + ((i * 37) % 132), by = ty + 6 - hd * 0.7 + ((i * 23) % Math.max(10, hd * 0.65)), r = 3 + (i % 3) * 1.4 + (D.fizzed ? 2 * Math.abs(Math.sin(A.t * 20 + i)) : 0); g.fillStyle = 'rgba(255,250,228,.7)'; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(150,108,50,.55)'; g.lineWidth = 1.2; g.beginPath(); g.arc(bx, by, r, 0.2, 2.6); g.stroke(); } }); else {
      A.rr(tx - 90, ty, 180, 60, 18, '#7A5030', '#3A2010', 3);
      A.rr(tx - 80, ty - hd + 10, 160, hd, Math.min(60, hd / 2), '#EED7A6', '#A07A40', 2);
      const nb = Math.floor(clamp(D.h, 0, 1.1) * 9); for (let i = 0; i < nb; i++) { const bx = tx - 60 + ((i * 37) % 120), by = ty - hd * 0.6 + ((i * 23) % Math.max(10, hd * 0.6)); A.disc(bx, by, 3 + (i % 3) + (D.fizzed ? 2 * Math.abs(Math.sin(A.t * 20 + i)) : 0), null, 'rgba(140,100,50,.7)', 1.5); } }
      if (D.li === 1 && D.loaves[0]) loaf(A, A.W - 125, 195, 130, 38);
      S.take = bigBtn(A, A.right().x, A.right().y, '🍞', 'ללוח'); return;
    }
    if (D.phase === 'tnufa') {
      for (let i = 0; i < 2; i++) {
        const cx = lambX(A, S, i), cy = S.lm9 ? A.scr(S.lm9[i].position.x, FL + 1.75, S.lm9[i].position.z).y + 14 : A.H / 2 + 40, ln = D.lean(i), wob = Math.sin(A.t * 3 + i * 2) * 0.05, ang = (ln + wob) * 0.35;
        if (!S.lm9) A.text('🐑', cx, cy + 40, { px: 120, stroke: false });
        const sup = D.sup[i], off = sup == null ? ln * 40 : (ln - sup) * 60, bx = cx + Math.cos(ang) * off;
        A.seg({ x: cx - 70 * Math.cos(ang), y: cy - 20 - 70 * Math.sin(ang) }, { x: cx + 70 * Math.cos(ang), y: cy - 20 + 70 * Math.sin(ang) }, 'rgba(240,230,210,.6)', 6);
        loaf(A, bx, cy - 36 + Math.sin(ang) * off, 120, 34);
        const f = A.has('lamb' + i); if (f) A.text('✋', f.x0, cy + 12, { px: 30, stroke: false });
      }
      return;
    }
    const cx = A.W / 2, cy = A.H / 2 + 20;
    if (OR && A.g) boardPic(A.g, cx, cy, SH.BL * u, SH.BW * u); else {
    A.rr(cx - (SH.BL * u) / 2, cy - (SH.BW * u) / 2, SH.BL * u, SH.BW * u, 6, '#B08452', '#5A3A1A', 4);   // the board (7×4 tefachim)
    for (let k = 1; k < 6; k++) A.seg({ x: cx - (SH.BL * u) / 2 + 6, y: cy - (SH.BW * u) / 2 + k * (SH.BW * u) / 6 }, { x: cx + (SH.BL * u) / 2 - 6, y: cy - (SH.BW * u) / 2 + k * (SH.BW * u) / 6 }, 'rgba(90,58,26,.25)', 1);   // (the wood's grain)
    }
    if (D.phase !== 'bake') doughSheet(A, cx, cy, D.len, D.wid, u, D.phase === 'horns' ? D.horns : null);
    else doughSheet(A, cx, cy, D.len, D.wid, u, D.horns, D.loaves.length > D.li || D.done ? { fill: '#D9A05B', line: '#7A4A18' } : {});   /* (pale and with its four horns until the oven) */
    if (D.phase === 'horns' && A.g) for (let i = 0; i < 4; i++) if (D.horns[i] == null) { const c = cornerAt(A, D, i), k = (u / 4) * 0.7 * SH.HORN / Math.SQRT2, g = A.g; g.save(); g.strokeStyle = 'rgba(255,240,190,.9)'; g.lineWidth = 2.5; g.setLineDash([5, 5]); g.beginPath(); g.arc(c.x + c.sx * k, c.y + c.sy * k, 9 + Math.sin(A.t * 4), 0, 7); g.stroke(); g.restore(); }   /* (how far a horn goes: its tip lands in the ring) */
    const hf = A.has('horn'); if (hf && OR && A.g) { A.seg(hf.data.c, hf, '#A8854C', 17); A.seg(hf.data.c, hf, '#F1DDAE', 13); } else if (hf) A.seg(hf.data.c, hf, '#E8CC94', 12);
    if (D.loaves[0] && D.li === 1) { const L = D.loaves[0]; doughSheet(A, 130, A.H / 2 + 20, L.len, L.wid, u * 0.35, L.horns, { fill: '#D9A05B', line: '#7A4A18' }); }
    if (D.phase === 'shape') S.lay = bigBtn(A, A.W - 90, A.H / 2 - 40, '✋', 'הנחתי', true, 36);
    if (D.phase === 'bake') S.bake = bigBtn(A, A.right().x, A.right().y, '🔥', 'לתנור');
  },
});

/* ───────── ד הביכורים ───────── */
const ICON = OR ? { seorim: 'שעורה', chitim: 'חיטה', zeitim: '🫒', tmarim: 'תמר', rimonim: 'רימון', teenim: 'תאנה', anavim: '🍇' } : { seorim: '🌾', chitim: '🌾', zeitim: '🫒', tmarim: '🌴', rimonim: '🔴', teenim: '🟣', anavim: '🍇' };   // ── tzevet-10 ── (drawn in olam/tnu-pic.js)
const DEC_IC = { zayit: '🌿', perach: '🌸', kesher: '🎀', shibolet: '🌾' };
const BY = (A) => A.H / 2 + 5;   // (the basket's middle: its rim clear of the hint bar)
const matAt = (A, i) => ({ x: A.W / 2 + (i - 3) * Math.min(100, (A.W - 120) / 7), y: A.H - 90 });
function basketPic(A, D, cx, cy, o = {}) {
  const gold = D.basket === 'zahav', w = 200, h = 150, tilt = o.tilt || 0;
  if (TNUOT) {   // ── tzevet-7 ── (a woven basket; the fruits lie in it layer over layer, seen through its near side while it is being filled)
    const L = (o.list || D.basketIn), inn = L.filter((k) => k !== 'anavim'); A.g.save(); A.g.translate(cx, cy + h / 2); A.g.rotate(tilt * 0.22); A.g.translate(-cx, -cy - h / 2);
    basketBack(A, cx, cy, w, h, gold);
    inn.forEach((k, i) => { const sl = o.shift && k === 'teenim' ? o.shift * 26 : 0, y = cy + h / 2 - 20 - i * 25, n = 6 + (i > 1 ? 1 : 0), ww = w * (0.6 + 0.07 * i); for (let j = 0; j < n; j++) A.text(ICON[k], cx - ww / 2 + (j + 0.5) * ww / n + sl + tilt * 14, y - 5 * ((j * 7 + i) % 3) / 2, { px: 27, stroke: false }); });
    basketFront(A, cx, cy, w, h, gold, inn.length > 0);
    if (L.includes('anavim')) for (let j = 0; j < 6; j++) A.text('🍇', cx - w / 2 - 4 + (j % 2) * (w + 8), cy - 44 + Math.floor(j / 2) * 34, { px: 34, stroke: false });
    if (D.decor) for (const s of [-1, 0, 1]) A.text(DEC_IC[D.decor], cx + s * w * 0.36, cy - h / 2 + (s ? 4 : 14), { px: 28, stroke: false });
    A.g.restore(); return;
  }
  A.rr(cx - w / 2, cy - h / 2, w, h, 30, gold ? '#D9B24A' : '#C8A070', gold ? '#FFE27A' : '#7A5A30', 4);
  if (!gold) for (let k = 0; k < 6; k++) A.seg({ x: cx - w / 2 + 10, y: cy - h / 2 + 14 + k * 22 }, { x: cx + w / 2 - 10, y: cy - h / 2 + 14 + k * 22 }, 'rgba(110,80,40,.5)', 2);   // (the peeled-willow weave)
  const inner = (o.list || D.basketIn).filter((k) => k !== 'anavim');
  inner.forEach((k, i) => { const slide = o.shift && k === 'teenim' ? o.shift * 26 : 0; for (let j = 0; j < 5; j++) A.text(ICON[k], cx - 64 + j * 32 + slide + tilt * 20, cy + h / 2 - 18 - i * 20, { px: 20, stroke: false }); });
  if ((o.list || D.basketIn).includes('anavim')) for (let j = 0; j < 6; j++) A.text('🍇', cx - w / 2 - 6 + (j % 2) * (w + 12), cy - 40 + Math.floor(j / 2) * 40, { px: 24, stroke: false });
  if (D.decor) A.text(DEC_IC[D.decor], cx, cy - h / 2 + 6, { px: 26, stroke: false });
}
const decAt = (A, i) => (A.H < 480 ? { x: 62, y: 128 + i * 60 } : { x: A.W / 2 + (i - 1.5) * 80, y: A.H - 80 });   // (bodkim 20: on a phone they lay on the baskets themselves)
export const BIKURIM_ACT = stationAct({
  lawFor: 6,
  teach(A, D, S) {
    const c = { x: A.W / 2, y: A.H * 0.62 };
    if (D.phase === 'choose') { const p = !D.basket ? (S.sal ? S.sal.basket('nitzarim') : { x: A.W * 0.3, y: BY(A) }) : !D.decor ? decAt(A, 1) : { x: A.right().x, y: A.right().y - 60 }; return [p, p]; }
    if (D.phase === 'arrange') { if (D.basketIn.length && idle(A) < 9) return null; const k = D.want(), p = S.sal ? S.sal.at(k) : matAt(A, D.mat.indexOf(k)); return [p, p]; }
    if (D.phase === 'carry') { const s = Math.sign(D.lean) || 1, r = { x: A.W * 0.8, y: A.H - 70 }; return [...upL(A), r, { x: r.x + 80 * s, y: r.y }]; }
    if (D.phase === 'read') { if (S.say && A.t < S.say.t0 + S.say.len) return null; const p = D.heard ? A.right() : A.left(); return [p, p]; }
    if (D.phase === 'wave') { const v = { out: [-1, 0], in: [1, 0], up: [0, -1], down: [0, 1] }[D.kohenDir()] || [0, 0]; return [{ x: c.x - 50 * v[0], y: c.y - 50 * v[1] }, { x: c.x + 70 * v[0], y: c.y + 70 * v[1] }]; }
    return null;
  },
  k: 'bikurim', walk: 'הר הבית · מביאי הביכורים',
  stand: { x: BKR.gate.x + 4, z: BKR.gate.z + 3 }, quiet: false,
  model: (lv, n) => makeBikurim({ lv, n }),
  place: (D) => (D.phase === 'carry' ? { x: BKR.gate.x, y: FL + 2, z: BKR.gate.z } : { x: BKR.mizbe.x, y: FL + 2, z: BKR.mizbe.z }),
  cam: (A, D) => (D.phase === 'carry' ? (GOVA1 ? { eye: [44.6, 10.2, 9.6], aim: [55.4, A.H < 480 ? 9.2 : 8.4, 0.6] } : BKR.road) : GOVA1 && (D.phase === 'read' || D.phase === 'wave' || D.done) ? NACHCAM(BKR.mizbe) : GOVA1 ? SALCAM(BKR.mizbe) : TNUOT ? { eye: [-48.6, FL + 7.5, 33], aim: [-50.4, FL + 2.2, 13] } : BKR.cam),
  build(A, D, S) { S.hand = 0; try { const k = kohenMesh(A); k.position.set(BKR.mizbe.x + 3, FL, BKR.mizbe.z + 2); S.k9 = k; if (GOVA1) S.men9 = bikurimMen(A, S, D, BKR.mizbe); } catch (e) { /* */ } },
  claim(f, A, D, S) {
    if (D.phase === 'choose') {
      if (S.sal) for (const b of ['nitzarim', 'zahav']) { const p = S.sal.basket(b); if (Math.hypot(f.x - p.x, f.y - p.y) < 85) { D.choose(b); A.snd(b === 'zahav' ? 'chime' : 'wood'); return null; } }
      if (!S.sal && Math.hypot(f.x - A.W * 0.3, f.y - BY(A)) < 90) { D.choose('nitzarim'); A.snd('wood'); return null; }
      if (!S.sal && Math.hypot(f.x - A.W * 0.7, f.y - BY(A)) < 90) { D.choose('zahav'); A.snd('chime'); return null; }
      for (let i = 0; i < DECOR.length; i++) if (((p) => Math.hypot(f.x - p.x, f.y - p.y))(decAt(A, i)) < 32) { D.decorate(DECOR[i]); A.snd('pop'); return null; }
      if (hitBtn(f, S.go)) { D.ready(); A.snd('fanfare'); }
      return null;
    }
    if (D.phase === 'arrange') { const free = D.mat.filter((k) => !D.basketIn.includes(k)); for (let i = 0; i < free.length; i++) { const p = S.sal ? S.sal.at(free[i]) : matAt(A, i); if (Math.hypot(f.x - p.x, f.y - p.y) < 44) { const r = D.pick(free[i]); A.snd(r === 'ok' ? 'settle' : r === 'carry' || r === 'wave' ? 'fanfare' : 'thud'); return null; } } return null; }
    if (D.phase === 'carry') return f.x < A.W / 2 ? 'walk' : 'bal';
    if (D.phase === 'read') { if (hitBtn(f, S.listen)) { const len = D.listen(); S.say = { t0: A.t, len, text: D.phrase() }; A.snd('ui'); return null; } if (f.x > A.W / 2) { f.data = { t0: A.t }; return 'say'; } return null; }
    if (D.phase === 'wave') return 'wave';
    return null;
  },
  up(f, A, D, S) {
    if (f.role === 'say') { const r = D.repeat(A.t - f.data.t0); A.snd(r === 'ok' || r === 'wave' || r === 'done' ? 'chime' : 'ui'); }
    if (f.role === 'wave') { const d = dirOf(f); if (d) { const r = D.wave(d); A.snd(r === 'against' ? 'thud' : 'swoosh'); } }
  },
  frame(dt, A, D, S, X) {
    if (S.men9) S.men9(dt, D, X);
    if (D.phase === 'carry') { const w = A.has('walk'), b = A.has('bal'); const v = w ? clamp((w.y0 - w.y) / 140, 0, 1) : 0; S.hand = b ? clamp((b.x - b.x0) / 120, -1, 1) : 0; D.carry(v, S.hand, dt); if (Math.abs(D.lean) > 0.3 && v > 0.05) A.buzz(4); }
  },
  on: {
    click(e, A) { A.buzz(8); },
    crush(e, A) { A.buzz(30); A.pop(A.W / 2, A.H - 84, 'התאנה נמעכת תחת מה שיבוא עליה', '#FFC0A0'); },
    press(e, A) { A.buzz(30); A.pop(A.W / 2, A.H - 84, 'האשכול נלחץ בפנים: הענבים מקיפים מבחוץ', '#FFC0A0'); },
    tilt(e, A) { A.buzz(20); A.pop(A.W / 2, A.H - 84, 'הסל אינו יושב: השכבה שמתחת עוד חסרה', '#FFE9C0'); },
    full(e, A) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'הסל יושב. הגוזלות נקשרות בצדו'); },
    road(e, A) { A.pop(A.W / 2, A.H - 84, 'השור הולך לפניכם, והחליל מכה'); },
    shift(e, A) { A.buzz(25); A.pop(A.W / 2, A.H - 84, 'התאנים שלמעלה זזו', '#FFE9C0'); },
    har(e, A) { A.snd('chime'); A.pop(A.W / 2, A.H - 84, 'בהר הבית: גם אגריפס המלך נוטל סל על כתפו'); },
    compare(e, A) { A.pop(A.W / 2, A.H - 84, e.shifted ? 'הביטו: הסל שהגיע אינו כמו הסל שיצא' : 'כפי שיצא, כך הגיע', e.shifted ? '#FFE9C0' : '#CFF0C0'); },
    levites(e, A) { A.snd('chime'); },
    makri(e, A) { A.buzz(6); },
    again(e, A) { A.pop(A.W / 2, A.H - 84, e.short ? 'קצר מדי: הקשיבו שוב, וחזרו כמותו' : 'ארוך מדי: הקשיבו שוב', '#FFE9C0'); },
    listenFirst(e, A) { A.pop(A.W / 2, A.H - 84, 'קודם מקשיבים למקריא', '#FFE9C0'); },
    kohen(e, A) { A.pop(A.W / 2, A.H - 84, 'אוחזים בשפת הסל. הכהן מניח ידו תחתיו'); },
    against(e, A) { A.lost0 = A.t - 8; A.buzz(25); A.pop(A.W / 2, A.H - 84, 'הסל נמשך בין ארבע ידיים: לכו עם יד הכהן', '#FFC0A0'); },
    arami(e, A) { A.pop(A.W / 2, A.H - 84, '"ארמי אובד אבי"'); },
    nach(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'ומניחו בצד המזבח'); spark(X, { x: BKR.mizbe.x, z: BKR.mizbe.z }); },
  },
  snapAt: ['full', 'compare'],
  hint(D) { return { choose: 'בחרו סל ועיטור משלכם, ויוצאים', arrange: 'הקישו על המינים, מלמטה למעלה', carry: 'שמאל למעלה: הולכים. ימין לצדדים: שומרים על הסל', read: 'שמאל: הקשיבו למקריא. ימין: החזיקו וחזרו כמותו', wave: 'החליקו לצד החץ המאיר: כך הכהן מניף' }[D.phase] || ''; },
  law: (D) => (D.phase === 'wave' ? 'ואוחזו בשפתותיו, וכהן מניח ידו תחתיו ומניפו (ביכורים ג, ו)' : D.phase === 'read' ? 'בראשונה כל מי שיודע לקרות קורא, ומי שאינו יודע מקרין אותו (ביכורים ג, ז)' : 'שעורים למטה... ותאנים למעלה מכולן, ואשכולות מבחוץ (רמב"ם ביכורים ג, ז)'),
  draw(A, D, S) {
    if (D.phase === 'choose') {
      if (S.sal) { if (D.basket) { const p = S.sal.basket(D.basket); A.disc(p.x, p.y, 74, null, '#FFD24A', 4); } } else {
      if (OR) planks(A, BY(A) + 58);   // ── tzevet-10 ── (the baskets stand on a table: they hung before the men's faces)
      const b0 = { ...D, basket: 'nitzarim', basketIn: [], decor: null }, b1 = { ...D, basket: 'zahav', basketIn: [], decor: null };
      basketPic(A, b0, A.W * 0.3, BY(A), { list: [] }); basketPic(A, b1, A.W * 0.7, BY(A), { list: [] });
      if (D.basket) A.rr(A.W * (D.basket === 'zahav' ? 0.7 : 0.3) - 114, BY(A) - 89, 228, 178, 36, null, '#FFD24A', 4);
      }
      DECOR.forEach((d, i) => { const { x, y } = decAt(A, i); A.disc(x, y, A.H < 480 ? 26 : 30, 'rgba(40,30,20,.6)', D.decor === d ? '#FFD24A' : 'rgba(255,235,190,.5)', 3); A.text(DEC_IC[d], x, y, { px: 28, stroke: false }); });
      S.go = D.basket ? bigBtn(A, A.right().x, A.right().y - 60, '🧺', 'יוצאים') : null; return;
    }
    if (D.phase === 'carry' && S.men9) return;   // ── bamai-3 ──
    if (D.phase === 'carry') {
      A.text('🐂', A.W * 0.16 + 10 * Math.sin(A.t * 2), A.H * 0.35, { px: 60, stroke: false }); A.text('🪈', A.W * 0.3, A.H * 0.3 + 6 * Math.sin(A.t * 6), { px: 34, stroke: false });
      basketPic(A, D, A.W * 0.6, A.H / 2 - 10 + 6 * Math.sin(D.walked * 30), { tilt: D.lean, shift: D.shifted });
      if (D.har) A.text('👑🧺', A.W * 0.85, A.H / 2 - 40, { px: 34, stroke: false });
      return;
    }
    if (S.sal && D.phase === 'arrange') { D.mat.filter((k) => !D.basketIn.includes(k)).forEach((k) => { const p = S.sal.label(k); A.text(MIN_HE[k], p.x, p.y + 10, { px: 15 }); }); return; }   // (the real fruit lies on the table)
    if (OR && D.phase === 'arrange') planks(A, BY(A) + 58);
    if (!S.men9 && D.events.some((e) => e.k === 'compare') && D.phase !== 'arrange') {   // as it left · as it arrived
      if (D.lv >= 2) { basketPic(A, D, A.W * 0.22, BY(A), { list: MINIM }); basketPic(A, D, A.W * 0.5, BY(A), { list: MINIM, shift: D.shifted }); }
    } else if (!S.men9 || D.phase === 'arrange') basketPic(A, D, A.W / 2, BY(A));
    if (D.phase === 'arrange') { const free = D.mat.filter((k) => !D.basketIn.includes(k)); free.forEach((k, i) => { const p = matAt(A, i); A.disc(p.x, p.y, 34, 'rgba(120,90,50,.85)', '#E9C46A', 2); A.text(ICON[k], p.x, p.y - 4, { px: 30, stroke: false }); A.text(MIN_HE[k], p.x, p.y + 44, { px: 13 }); }); return; }
    if (D.phase === 'read') {
      S.listen = bigBtn(A, A.left().x, A.left().y, '👂', 'שוב', !D.heard);
      if (S.say) { const k = clamp((A.t - S.say.t0) / S.say.len, 0, 1), s = S.say.text; if (k < 1) A.text(s.slice(0, Math.ceil(s.length * k)), A.W / 2, A.H - 200, { px: 28, c: '#FFE9A0' }); }
      const f = A.has('say'); if (f) { const s = D.phrase(), k = clamp((A.t - f.data.t0) / phraseLen(s), 0, 1.4); A.text(s.slice(0, Math.ceil(s.length * Math.min(1, k))), A.W / 2, A.H - 150, { px: 28, c: '#CFF0C0' }); }
      A.disc(A.right().x, A.right().y, 50, f ? 'rgba(120,200,120,.5)' : 'rgba(30,20,10,.5)', '#E9C46A', 3); A.text('🗣', A.right().x, A.right().y, { px: 30, stroke: false });
      return;
    }
    if (D.phase === 'wave' && S.men9 && S.bsk9) { const p = S.bsk9(), V = [[-1, 0], [1, 0], [0, -1], [0, 1]], g = A.g; V.forEach(([vx, vy], i) => { const on = i === D.step, ok = i < D.step, r = 82 + (on ? 7 * Math.sin(A.t * 5) : 0), x = p.x + vx * r * 1.15, y = p.y + vy * r * 0.82; A.disc(x, y, on ? 22 : 16, ok ? 'rgba(70,150,60,.92)' : on ? 'rgba(255,210,74,.95)' : 'rgba(20,16,10,.5)', on || ok ? '#FFF3D6' : 'rgba(255,240,210,.5)', 2); g.save(); g.translate(x, y); g.lineWidth = on ? 5 : 3.5; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = on ? '#4A2A08' : '#FFF3D6'; g.beginPath(); if (ok) { g.moveTo(-7, 0); g.lineTo(-2, 6); g.lineTo(8, -6); } else { g.rotate(Math.atan2(vy, vx)); g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(2, -7); g.lineTo(9, 0); g.lineTo(2, 7); } g.stroke(); g.restore(); }); }   /* (bodkim 20: which way now, and what is done already) */
    if (D.phase === 'wave' && !S.men9) { const d = D.kohenDir(), ph = (A.t * 1.2) % 1, v = { out: [-1, 0], in: [1, 0], up: [0, -1], down: [0, 1] }[d] || [0, 0]; A.text('✋', A.W * 0.72 + v[0] * 40 * ph, A.H / 2 + 90 + v[1] * 40 * ph, { px: 44, stroke: false }); }
  },
});

/* ───────── ה התקיעות ───────── */
const DEMO = [[0, 3.0, 'L'], [0, 2.2, 'S'], [3.8, 0.2, 'Y'], [4.15, 0.2, 'Y'], [4.5, 0.2, 'Y'], [5.4, 3.0, 'L'], [5.4, 2.2, 'S']];
function instr(A, x, y, kind, on, flip) {
  if (kind === 'shofar' || kind === 'shofarot') {   // a ram's horn (curved, silver mouth on a fast) / an ibex's (straight, gold mouth)
    const curved = kind === 'shofarot'; A.seg({ x, y: y + 40 }, { x: x + (curved ? 26 : 8) * flip, y: y - 10 }, '#C9A66B', 14); A.seg({ x: x + (curved ? 26 : 8) * flip, y: y - 10 }, { x: x + (curved ? 6 : 14) * flip, y: y - 50 }, '#E0C080', 18);
    A.disc(x, y + 42, 7, curved ? '#C9CED6' : '#FFD24A');
  } else { A.seg({ x, y: y + 44 }, { x, y: y - 40 }, '#D8DCE4', 7); A.disc(x, y - 44, 14, '#E6ECF4', '#9AA0AA', 2); }   // a silver trumpet
  if (on) for (let k = 0; k < 3; k++) { const t = (A.t * 1.6 + k / 3) % 1; A.disc(x, y - 50, 14 + 50 * t, null, `rgba(255,240,200,${0.6 * (1 - t)})`, 3); }
}
// ── tzevet-7 ── the instruments themselves at the three mouths (they were sticks drawn over the heads): silver trumpets, and a ram's horn of ours
function horns7(A, D, S) {
  const mid = D.mid, side = D.sides; S.m7.forEach((k, i) => {
    const sh = i === 1 ? mid === 'shofar' : side !== 'chatzotzrot'; if (!sh) { trumpet7(A, k); return; }
    const y = k.rotation.y, d = { x: Math.sin(y), z: Math.cos(y) }, H = {}; const at = (s, u) => ({ x: k.position.x + d.x * s, y: k.position.y + u, z: k.position.z + d.z * s }); let w7 = null, m0 = 2.5; H.R = at(0.62, m0 - 0.02); H.L = at(0.98, m0 + 0.08); k.userData.own7 = true; k.userData.dmutAct = null; k.userData.dmutReach = () => { const v = mouthY(A, k); if (v != null) { m0 = v; H.R.y = k.position.y + m0 - 0.02; H.L.y = k.position.y + m0 + 0.08; if (w7) w7.position.y = k.position.y + m0 + 0.12; } return H; };
    loadKli('59-shofar-v4').then((s) => { if (!s) return; const o = (s.scene || s).clone(true), B = new A.T.Box3().setFromObject(o), z = B.getSize(new A.T.Vector3()), c = B.getCenter(new A.T.Vector3()), w = new A.T.Group(), m = Math.max(z.x, z.y, z.z); o.position.sub(c); w.add(o); w.scale.setScalar(1.25 / m); w.position.copy(at(0.98, m0 + 0.12)); w7 = w; w.rotation.y = y - (z.x >= z.z ? Math.PI / 2 : 0); A.G.add(w); }).catch(() => {});
  });
}
// ── leviim ── ("the shofar of Rosh Hashanah is of an ibex, straight … and two trumpets at the sides", RH 3:3; "on the fasts, of rams, bent … and two trumpets in the middle", 3:4): real
// instruments in the hands of kohanim, at their lips; each breathes in before he blows, and he blows exactly as long as the thumb holds
function toke9(A, D, S) {
  const fast = D.mid !== 'shofar', M = fast ? [['kohen-tzair-kehe', 'shofarAyil', -3.1, 'L'], ['kohen-shura', 'chatzotzra', -1.05, 'R'], ['kohen-memune', 'chatzotzra', 1.05, 'R'], ['kohen-zaken', 'shofarAyil', 3.1, 'L']] : [['kohen-shura', 'chatzotzra', -2.1, 'L'], ['kohen-memune', 'shofar', 0, 'R'], ['kohen-tzair-kehe', 'chatzotzra', 2.1, 'L']];
  S.t9 = M.map(([id, kind, z, h], i) => { const g = ish(A, id, TQ.x + (Math.abs(z) > 0.5 && !fast ? 0.35 : 0), FL, TQ.z + z, Math.PI / 2 + 0.05 * z), q = nagan(g, kind, { seed: 3 + i }); (S.m7 = S.m7 || []).push(g); return { q, h }; });
  S.f9 = () => { let L = !!(D.L && D.L.t1 == null), R = !!(D.R && D.R.t1 == null), sh = false; if (D.blast() === 'terua' && D.phase === 'blow') { R = D.taps.some((y) => y.t1 == null || A.t - y.t1 < 0.05); sh = true; }
    let soon = D.phase === 'blow' && !L && !R; if (D.phase === 'listen' && S.demo != null) { const t = S.demo, on = (f, d0) => DEMO.some(([a, d, k]) => f(k) && t >= a - d0 && t < a + d); L = on((k) => k === 'S', 0); R = on((k) => k !== 'S', 0); sh = on((k) => k === 'Y', 0.1); soon = !L && !R && on(() => true, 0.7); }
    for (const { q, h } of S.t9) if (q) { q.on = h === 'L' ? L : R; q.short = h === 'R' && sh; q.soon = soon; q.ready = D.phase === 'blow' || D.phase === 'listen'; } };
}
const mouth7 = (A, S, i) => { const k = S.m7[i]; return A.scr(k.position.x + 2.1 * Math.sin(k.rotation.y), k.position.y + 2.9, k.position.z + 2.1 * Math.cos(k.rotation.y)); };
export const TEKIOTRH_ACT = stationAct({
  k: 'tekiotrh', walk: 'העזרה · התקיעות',
  stand: { x: TQ.x + 4, z: TQ.z + 3 }, quiet: { x0: TQ.x - 8, x1: TQ.x + 8, z0: TQ.z - 8, z1: TQ.z + 8 },
  model: (lv, n, X) => makeTekiot({ lv, n, taanit: !!feed164(X).taanit }),
  place: () => ({ x: TQ.x, y: (TQ.y || FL) + 3, z: TQ.z }),
  cam: () => (GOVA1 && TNUOT ? { eye: [TQ.x + 8.9, FL + 3.5, TQ.z + 6.2], aim: [TQ.x + 0.5, FL + 2.75, TQ.z + 0.25] } : TNUOT ? { eye: [TQ.x + 8.6, FL + 3.7, TQ.z + 3.4], aim: [TQ.x, FL + 2.7, TQ.z] } : TQ.cam),   // ── tzevet-7 ── (their faces, and the horns at their mouths)
  build(A, D, S) { S.demo = D.phase === 'listen' ? 0 : null; if (GOVA1 && TNUOT) { toke9(A, D, S); return; } try { for (let i = -1; i <= 1; i++) { const k = kohenMesh(A); k.position.set(TQ.x, FL, TQ.z + i * (TNUOT ? 2.5 : 1.6)); if (PB) k.rotation.y = Math.PI / 2; if (TNUOT) (S.m7 = S.m7 || []).push(k); } if (TNUOT) horns7(A, D, S); } catch (e) { /* */ } },
  claim(f, A, D) { if (D.phase !== 'blow') return null; const hand = f.x < A.W / 2 ? 'L' : 'R'; D.press(hand, A.t); return hand; },
  up(f, A, D) { if (f.role === 'L' || f.role === 'R') { const r = D.release(f.role, A.t); if (r === 'again') A.snd('thud'); } },
  frame(dt, A, D, S) {
    if (S.f9) S.f9();
    if (D.phase === 'listen' && S.demo != null) { S.demo += dt; if (S.demo > 9.2) { S.demo = null; D.heard(); } }
    if (D.phase === 'blow' && D.R && D.R.t1 == null && Math.floor(A.t * 10) % 3 === 0) A.buzz(4);
  },
  on: {
    voice(e, A) { A.snd(e.hand === 'R' ? 'fanfare' : 'bell'); },
    yevava(e, A) { A.snd('pop'); A.buzz(10); },
    alone(e, A, D) { A.pop(A.W / 2, A.H - 40, e.missing === 'sides' ? 'שני קולות: גם הכלים שבצדדים' : 'שני קולות: גם הכלי שבאמצע', '#FFE9C0'); },
    apart(e, A) { A.pop(A.W / 2, A.H - 40, 'נכנסים יחד, באותו רגע', '#FFE9C0'); },
    sidesLong(e, A, D) { A.buzz(20); A.pop(A.W / 2, A.H - 40, D.taanit ? 'השופרות מקצרים, והחצוצרות מאריכות' : 'החצוצרות מקצרות, והשופר מאריך', '#FFC0A0'); },
    tooShort(e, A) { A.pop(A.W / 2, A.H - 40, 'קצרה מדי: תקיעה כשלוש תרועות', '#FFC0A0'); },
    tooLong(e, A) { A.pop(A.W / 2, A.H - 40, 'ארוכה מאוד. כשרה, אבל לא בשיעורה', '#FFE9C0'); },
    notYevava(e, A) { A.pop(A.W / 2, A.H - 40, 'יבבה קצרה: הקשה, לא החזקה', '#FFE9C0'); },
    solo(e, A) { A.buzz([20, 20, 40]); },
    setDone(e, A) { A.snd('chime'); },
    yourTurn(e, A) { A.pop(A.W / 2, A.H - 40, 'שמעתם. עכשיו אתם, באוזן בלבד'); },
    silence(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 40, D.taanit ? 'החצוצרות לבדן, ואחר כך ההמון' : 'השופר לבדו, ואחר כך ההמון'); spark(X, { x: TQ.x, z: TQ.z, y: FL + 4 }, 30); },
  },
  snapAt: ['setDone'],
  hint(D) { if (D.phase === 'listen') return 'הקשיבו לסדר אחד, פעם אחת'; return D.blast() === 'terua' ? 'תרועה: שלוש הקשות קצרות בימין' : D.lv === 1 ? 'החזיקו שני אגודלים יחד. שמאל מרים ראשון, ימין נשאר' : 'תקיעה: שני אגודלים יחד, שמאל ראשון, ימין כשלוש תרועות'; },
  law: (D) => (D.taanit ? 'שופר מקצר וחצוצרות מאריכות, שמצות היום בחצוצרות (ראש השנה ג, ד)' : 'שופר מאריך וחצוצרות מקצרות, שמצות היום בשופר (ראש השנה ג, ג)'), lawFor: 8,
  draw(A, D, S) {
    const cy = A.H / 2 + 10, mid = D.mid, side = D.sides;
    let Lon = !!(D.L && D.L.t1 == null), Ron = !!(D.R && D.R.t1 == null) || (D.blast() === 'terua' && D.taps.some((y) => y.t1 == null));
    if (D.phase === 'listen' && S.demo != null) { const t = S.demo; Lon = DEMO.some(([a, d, k]) => k === 'S' && t >= a && t < a + d); Ron = DEMO.some(([a, d, k]) => k !== 'S' && t >= a && t < a + d); }
    if (TNUOT && S.m7) { const w = (i) => { const p = mouth7(A, S, i); for (let k = 0; k < 3; k++) { const t = (A.t * 1.6 + k / 3) % 1; A.disc(p.x, p.y, 10 + 46 * t, null, `rgba(255,240,200,${0.7 * (1 - t)})`, 3); } }; if (S.t9) { S.t9.forEach((q, i) => { if (q.h === 'L' ? Lon : Ron) w(i); }); } else { if (Lon) { w(0); w(2); } if (Ron) w(1); } } else {
    if (mid === 'shofar') instr(A, A.W / 2, cy, 'shofar', Ron, 1); else { instr(A, A.W / 2 - 18, cy, 'chatzotzra', Ron, 1); instr(A, A.W / 2 + 18, cy, 'chatzotzra', Ron, 1); }
    if (side === 'chatzotzrot') { instr(A, A.W / 2 - 150, cy, 'chatzotzra', Lon, -1); instr(A, A.W / 2 + 150, cy, 'chatzotzra', Lon, 1); }   // (two trumpets, seen as two)
    else { instr(A, A.W / 2 - 150, cy, 'shofarot', Lon, -1); instr(A, A.W / 2 + 150, cy, 'shofarot', Lon, 1); }
    }
    if (D.guide && D.R && D.R.t1 == null) { const n = D.echoes(A.t - D.R.t0); for (let k = 0; k < n; k++) { A.seg({ x: 40 + k * 70, y: 170 }, { x: 70 + k * 70, y: 140 }, 'rgba(200,180,140,.8)', 5); A.seg({ x: 70 + k * 70, y: 140 }, { x: 100 + k * 70, y: 170 }, 'rgba(200,180,140,.8)', 5); A.disc(70 + k * 70, 140, 16 + 8 * Math.sin(A.t * 8), null, 'rgba(255,240,200,.6)', 2); } }   // (the hills answer, one by one)
    if (D.phase === 'blow' && lost(A, D) && !A.F.size) { const u = (A.t % 3) / 3, w = 14 * Math.max(0, Math.sin(u * 6.283)); if (D.blast() !== 'terua') { if (u < 0.75) A.hand(A.left().x, A.left().y + 30 - w); A.hand(A.right().x, A.right().y + 30 - w); } else A.hand(A.right().x, A.right().y + 20 + 10 * Math.sin(A.t * 9)); }
    A.disc(A.left().x, A.left().y, 50, D.L && D.L.t1 == null ? 'rgba(200,200,220,.4)' : 'rgba(30,20,10,.4)', '#C9CED6', 3);
    A.disc(A.right().x, A.right().y, 50, Ron ? 'rgba(255,220,120,.4)' : 'rgba(30,20,10,.4)', '#FFD24A', 3);
  },
});

/* ───────── ו יום הכיפורים: הייתי שם ───────── */
const CHILD_X = (A) => A.W * 0.7;
const makom9 = (A, i) => (A.H < 480 ? { x: A.W - 62, y: 128 + i * 76 } : { x: A.W * 0.35 + i * A.W * 0.15, y: A.H - 70 });   // (bodkim 20: on a phone beside the door, which may then fill the picture)
export const YK_ACT = stationAct({
  lawFor: 6,
  teach(A, D, S) {
    const p = (x, y) => [{ x, y }, { x, y }], cx = A.W / 2;
    if (D.phase === 'bow') return D.bowed ? [{ x: cx, y: A.H - 60 }, { x: cx, y: A.H - 170 }] : [{ x: cx, y: A.H - 170 }, { x: cx, y: A.H - 60 }];
    if (D.phase === 'darkiyot') { if (D.found) return p(A.right().x, A.right().y); return idle(A) > 8 ? p(D.hills[D.prev].x * A.W, OR ? peakY(A, D.prev) - 24 : A.H * 0.42) : null; }
    if (D.phase === 'lashon') return D.spot ? (D.dist > 0.1 ? upL(A) : null) : p(makom9(A, 1).x, makom9(A, 1).y);
    if (D.phase === 'tahalucha') return D.place ? upL(A) : p(A.W * 0.35, A.H / 2);
    return null;
  },
  k: 'yk', walk: 'עזרת ישראל · יום הכיפורים', word: 'הייתי שם', endMs: 2600,
  stand: { x: YKP.am.x, z: YKP.am.z }, quiet: false,
  model: (lv, n) => makeYk({ lv, n }),
  place: (D) => (D.phase === 'darkiyot' ? { x: YKP.darkiyot[0][0], y: 30, z: YKP.darkiyot[0][1] } : { x: YKP.am.x, y: FL + 2, z: YKP.am.z }),
  cam: (A, D) => (D.phase === 'darkiyot' ? YKP.map : TNUOT && D.phase === 'bow' ? (A.H < 480 ? { eye: [-19, FL + 7, 15], aim: [-7, FL + 0.6, 0] } : { eye: [-18.5, FL + 8.5, 33], aim: [-5, FL - 1, 2] }) : YKP.cam),
  build(A, D, S) {
    S.dist = 1; S.walkV = 0;
    // ── tzevet-9 ── the people themselves in the court of Israel (Yoma 6:2), each bows in his own moment as the wave comes to him; rows of little pictures hung over the altar
    if (TNUOT) { S.am = []; const IDS = ['ole-regel', 'ole-regel-kehe', 'ole-regel-zaken', 'ole-regel', 'naar-zakan-avoda', 'ole-regel-kehe'];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const me = r === 0 && i === 4, k = kohenMesh(A, { robe: '#8A6A3A', id: me ? 'naar-kehuna' : IDS[(i * 5 + r * 2) % IDS.length] }), x = -8.6 + r * 3.1 + 0.5 * Math.sin(i * 2.3 + r), z = 20 - i * 4.6 + (r % 2) * 2.2 + 0.5 * Math.cos(i * 1.7 + r * 2); let y = FL; try { const g = A.ground(x, z); if (Number.isFinite(g)) y = g; } catch (e) { /* */ } k.position.set(x, y, z); k.rotation.y = -Math.PI / 2 + 0.14 * Math.sin(i * 3.1 + r); S.am.push({ k, me, u: i / 8, w: 0.05 + 0.32 * ((i * 7 + r * 5) % 9) / 9, t: 0, d: false }); } }
  },
  claim(f, A, D, S) {
    if (D.phase === 'bow') return 'body';
    if (D.phase === 'darkiyot') { if (hitBtn(f, S.wave)) { const r = D.wave(); S.waved = A.t; A.snd(r === 'lashon' ? 'chime' : 'swoosh'); return null; } for (let i = 0; i < D.hills.length; i++) { const h = D.hills[i]; if (Math.hypot(f.x - h.x * A.W, f.y - (OR ? peakY(A, i) - 24 : A.H * 0.42)) < (OR ? 64 : 50)) { D.look(i); S.lens = i; A.snd('ui'); return null; } } return null; }
    if (D.phase === 'lashon') { for (let i = 0; i < 3; i++) if (((p) => Math.hypot(f.x - p.x, f.y - p.y))(makom9(A, i)) < 36) { D.stand(['mizbe', 'ulam', 'shaar'][i]); A.snd('pop'); return null; } if (f.x < A.W / 2) { f.data = { d0: S.dist }; return 'near'; } return null; }
    if (D.phase === 'tahalucha') { if (!D.place) { if (Math.hypot(f.x - A.W * 0.35, f.y - A.H / 2) < 70) D.choosePlace('rosh'); else if (Math.hypot(f.x - A.W * 0.65, f.y - A.H / 2) < 70) D.choosePlace('kg'); return null; } return f.x < A.W / 2 ? 'walk' : null; }
    return null;
  },
  move(f, A, D, S) { if (f.role === 'near') { S.dist = clamp(f.data.d0 - (f.y0 - f.y) / (A.H * 0.5), 0, 1); D.approach(S.dist); } },
  up(f, A, D) { if (f.role === 'body') { const d = dirOf(f); if (d === 'down') { D.bow(); A.buzz(20); } else if (d === 'up') D.rise(); } },
  frame(dt, A, D, S) { D.time(dt); if (S.am) for (const q of S.am) { q.k.visible = D.phase === 'bow'; const want = q.me ? !!D.bowed : q.u < D.crowd; if (want !== q.d) { q.t += dt; if (q.me || q.t > q.w) { q.d = want; q.t = 0; } } else q.t = 0; q.k.userData.dmutAct = q.d ? 'bow' : 'idle'; } if (D.phase === 'tahalucha') { const w = A.has('walk'); D.walkOn(w ? clamp((w.y0 - w.y) / 140, 0, 1) : 0, dt); } },
  on: {
    near(e, A) { A.buzz(6); },
    rewach(e, A) { A.snd('settle'); A.pop(A.W / 2, A.H - 84, 'עומדים צפופים, ומשתחווים רווחים'); },
    bama(e, A) { A.pop(A.W / 2, A.H - 84, 'אתם על אחת הבמות שבדרך למדבר'); },
    seen(e, A) { A.snd('chime'); A.buzz([12, 40, 12]); },   // (rule 67 r1, Gemini: a soft double pulse when the eye lands on the waving station)
    relay(e, A) { A.snd('swoosh'); },
    midbar(e, A) { A.pop(A.W / 2, A.H - 84, 'ויודעין שהגיע שעיר למדבר'); },
    see(e, A) { A.buzz(10); },
    lavan(e, A) { A.snd('chime'); A.pop(A.W / 2, A.H - 84, 'הלשון הלבין'); },
    avuka(e, A) { A.snd('light'); },
    home(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'ויום טוב היה עושה לאוהביו'); spark(X, { x: YKP.am.x, z: YKP.am.z }, 30); },
  },
  hint(D) { return { bow: D.bowed ? 'החליקו למעלה: קמים' : 'ההמון משתחווה בגל. כשהוא מגיע אליכם: החליקו למטה', darkiyot: 'מצאו בעין את הבמה הקודמת, והניפו', lashon: 'בחרו היכן לעמוד, והתקרבו (שמאל למעלה)', tahalucha: D.place ? 'שמאל למעלה: הולכים עם האבוקה' : 'בחרו מקום בתהלוכה' }[D.phase] || ''; },
  law: 'דרכיות (תנא קמא), חישוב (ר\' יהודה), לשון של זהורית (ר\' ישמעאל): יומא ו, ח',
  draw(A, D, S) {
    if (OR && TMUNA && D.phase === 'bow') warm(A, D, S, OLIM);
    if (D.phase === 'bow' && S.am) { const me = S.am.find((q) => q.me).k.position, s = A.scr(me.x, me.y + 0.1, me.z); if (s) A.disc(s.x, s.y, 34, null, D.bowed ? 'rgba(255,240,200,.45)' : 'rgba(255,214,90,.95)', 4); return; }
    if (D.phase === 'bow') {
      const front = D.crowd * A.W;
      for (let r = 0; r < 4; r++) for (let i = 0; i < 18; i++) { const x = 20 + i * (A.W - 40) / 17 + (r % 2) * 12, y = A.H * 0.42 + r * 46, down = x < front; A.text(down ? '🙇' : '🧍', x, y + (down ? 14 : 0), { px: 30 + r * 4, stroke: false }); }
      const cx = CHILD_X(A); if (D.bowed) A.disc(cx, A.H * 0.42 + 160, 70, null, 'rgba(255,240,200,.35)', 3);
      A.text(D.bowed ? '🙇' : '🧒', cx, A.H * 0.42 + 160, { px: 46, stroke: false });
      return;
    }
    if (D.phase === 'darkiyot') {
      if (OR && TMUNA) { desert(A, D, S, OLIM); S.wave = bigBtn(A, A.right().x, A.right().y, '🏳️', 'הניפו', D.found); return; }   // ── tzevet-10 ──
      if (!TMUNA) A.rr(0, A.H * 0.45, A.W, A.H * 0.55, 0, 'rgba(176,140,90,.55)');
      D.hills.forEach((h, i) => { const x = h.x * A.W, y = A.H * 0.42; if (TMUNA) { const b = i === D.prev, w = b ? Math.sin(A.t * 5) : 0; A.disc(x, y + 32, 20 * h.s, 'rgba(60,45,25,.28)'); man(A, OLIM[(i * 3) % OLIM.length], b ? 'signal' : 'idle', x, y + 34, 46 + 14 * h.s, { ph: i * 1.3, yaw: 0.3 * (i % 3 - 1) }); if (b) { A.seg({ x: x + 9, y: y - 6 }, { x: x + 13, y: y - 26 }, '#6A4A2A', 2); A.rr(x + 13 + (w > 0 ? 0 : -12), y - 28, 13, 8, 2, 'rgba(255,255,255,.95)'); } return; } A.disc(x, y + 30, 40 * h.s, 'rgba(150,115,70,.9)'); if (i === D.prev) { const s = Math.sin(A.t * 5); A.seg({ x, y: y + 2 }, { x: x + 3 * s, y: y - 10 }, 'rgba(240,240,240,.9)', 2); } });   // (the cloth far away is tiny, and waves until you see it)
      if (S.lens != null) { const h = D.hills[S.lens], x = h.x * A.W, y = A.H * 0.42 + 30; A.disc(x, y, 54, 'rgba(240,230,200,.25)', '#E9C46A', 3); A.text(S.lens === D.prev ? '🧍‍♂️🏳️' : '⛰', x, y, { px: 32, stroke: false }); }   // (the lens on the hill itself, under the hint bar)
      S.wave = bigBtn(A, A.right().x, A.right().y, '🏳️', 'הניפו', D.found); return;
    }
    if (D.phase === 'lashon') {
      const k = 1 - S.dist, top = 146, w = ((A.H - 112 - top) / 1.6) * (0.45 + 0.55 * k), y = top + w * 0.9;   // (the door grows as you come near; its top stays under the hint bar, its foot above the places)
      if (OR && A.H < 480) { const h = (A.H - 96) * (0.55 + 0.45 * k); wall9(A, k); tongueDoor(A, A.W / 2, 88, h / 1.45, h, D.white, 0.5 + 0.9 * k); if (TMUNA) [['ole-regel', 0.16], ['ole-regel-zaken', 0.25], ['kohen-shura', 0.74]].forEach(([id, x], i) => man(A, id, D.white > 0.8 ? 'cheer' : 'idle', A.W * x, A.H - 6 + (i % 2) * 6, 118 + 26 * k, { ph: i * 1.9, yaw: x < 0.5 ? 0.7 : -0.7 })); } else if (OR) tongueDoor(A, A.W / 2, y - w * 0.9 + 12, w, w * 1.6 - 12, D.white, k); else {
        A.rr(A.W / 2 - w / 2, y - w * 0.9, w, w * 1.6, 6, 'rgba(60,40,20,.8)', '#E9C46A', 3);
      const col = `rgb(${Math.round(170 + 85 * D.white)},${Math.round(20 + 235 * D.white)},${Math.round(30 + 225 * D.white)})`; A.seg({ x: A.W / 2, y: y - w * 0.9 }, { x: A.W / 2 + 2, y: y - w * 0.9 + 8 + 30 * k }, col, 2 + 6 * k);   // (the tongue, small far off)
      }
      ['🔥', '🏛', '🚪'].forEach((ic, i) => { const { x, y: y9 } = makom9(A, i); A.disc(x, y9, 30, 'rgba(40,30,20,.6)', D.spot === ['mizbe', 'ulam', 'shaar'][i] ? '#FFD24A' : 'rgba(255,235,190,.5)', 3); A.text(ic, x, y9, { px: 26, stroke: false }); });
      return;
    }
    { const g = A.g, q = g.createLinearGradient(0, 0, 0, A.H); for (const [k, c] of [[0, '#141C3C'], [0.45, '#3E3A5C'], [0.66, '#B0704A'], [0.72, '#4A3A2A'], [1, '#2A2018']]) q.addColorStop(k, c); g.fillStyle = q; g.fillRect(0, 0, A.W, A.H); }   /* (bodkim 20: the evening's own sky and road; the altar and its kohanim were seen through the houses) */
    if (!D.place) { A.text('🚶🔥', A.W * 0.35, A.H / 2, { px: 50, stroke: false }); A.text('👳🔥', A.W * 0.65, A.H / 2, { px: 50, stroke: false }); A.disc(A.W * 0.35, A.H / 2, 64, null, 'rgba(255,235,190,.5)', 3); A.disc(A.W * 0.65, A.H / 2, 64, null, 'rgba(255,235,190,.5)', 3); return; }
    if (OR && TMUNA) {   // (the elders of the people and the torches walk him home through the lit street)
      const P9 = A.H < 480; street(A, A.H * (P9 ? 0.76 : 0.56), D.walk * 700, 0.25 + 0.75 * D.walk); const go = A.has('walk') ? 'walk' : 'idle', y = A.H * (P9 ? 0.92 : 0.72), kg = D.place === 'kg', row = kg ? [['ole-regel-zaken', 0], ['naar-kehuna', 62], ['kohen-shura', -70], ['ole-regel', -140], ['ole-regel-kehe', 132], ['naar-zakan-kehuna', 200]] : [['naar-kehuna', 40], ['ole-regel', 110], ['ole-regel-zaken', -60], ['kohen-shura', -130], ['ole-regel-kehe', -200]];
      row.forEach(([id, dx], i) => { const x = A.W / 2 + dx, me = id === 'naar-kehuna', q = me || i > 2, h = me ? 100 : 108, k = h / 108, yy = y + (i % 2 ? 12 : 0); if (q) { rod(A, { x: x + 19 * k, y: yy - 88 * k }, { x: x + 25 * k, y: yy - 134 * k }, 2.2, 3.4); rod(A, { x: x + 24.4 * k, y: yy - 128 * k }, { x: x + 25.4 * k, y: yy - 137 * k }, 5, 5.5); fire9(A, x + 25.5 * k, yy - 134 * k, 34, i); } man(A, id, go, x, yy, h, { ph: i * 1.7, yaw: 1.2, reach: q ? -0.9 : undefined }); }); return;
    }
    for (let i = 0; i < 14; i++) { const x = ((i * 90 - D.walk * 600) % (A.W + 90) + A.W + 90) % (A.W + 90) - 45; A.text('🏠', x, A.H * 0.4, { px: 30, stroke: false }); flame(A, x + 10, A.H * 0.4 - 20, 0.2 + 0.6 * D.walk, { ph: i }); }
    A.text(D.place === 'kg' ? '👳 🧒' : '🧒', A.W / 2, A.H * 0.6, { px: 46, stroke: false }); flame(A, A.W / 2 + 30, A.H * 0.6 - 30, 0.5);
  },
});

/* ───────── ז הערבות ───────── */
// px per amah (the wall and the rod are the measure). (build 164, the probe: at H/14 the 12.6-amah willow and the 9-amah wall rose over the
// hint bar and the law to the screen's top; now the tallest willow stands from the yesod up to under the hint bar)
const YES = (A) => A.H - 50;
const AM = (A) => Math.min((YES(A) - 150) / 12.6, A.W / 22);
// ── tzevet-7 ── the willow is stood against the altar that is there: the eye south-east of it, level, so that the altar's own east side (x −23) and the
// floor by it ARE the wall and the ground of the measure; u = the pixels of an amah at that side
/* ── middot ── (from (-17.6, 44) the row of the Levites stood ten amot before the lens: heads twice the size of the man at the altar. From farther, a little
   to the west and higher the row begins far off, and the altar's whole east face, its ramp and its fire are over the man with the willow) */
const PH9 = typeof innerHeight === 'number' && innerHeight < 480;   // (bodkim 20: on a phone an amah was 12 px, and the hand had to stop within 4 of them)
const AC = GOVA1 && PH9 ? { eye: [-20.6, FL + 8.8, 46], aim: [-20.6, FL + 8.8, 14] } : GOVA1 ? { eye: [-23.6, FL + 9.4, 52], aim: [-23.6, FL + 9.4, 14] } : { eye: [-17.6, FL + 8.6, 44], aim: [-17.6, FL + 8.6, 14] }, AF = (A) => { const a = A.scr(-23, FL + 1, 14.5), b = A.scr(-23, FL + 11, 14.5); return { wall: a.x, yes: a.y, u: Math.max(6, (a.y - b.y) / 10) }; };
function willowPic(A, x0, y0, ang, len, u, o = {}) {   // a long rod with a leafy head; ang from the vertical toward the altar (left)
  const s = o.s == null ? len : o.s, ex = x0 - Math.sin(ang) * s * u, ey = y0 - Math.cos(ang) * s * u;
  const o2 = (len - s) * u, bend = (o.bend || 0) * u, hx = ex - Math.sin(ang) * o2, hy = ey - Math.cos(ang) * o2 + bend;
  if (TNUOT) {   // ── tzevet-7 ── (a branch with its bark and its narrow leaves)
    const a = { x: x0, y: y0 }, m = { x: ex, y: ey }, h = { x: hx, y: hy }, w = Math.max(2.4, u * 0.2), at = (k) => ({ x: x0 + (ex - x0) * k, y: y0 + (ey - y0) * k });
    if (GOVA1) {   // ── bamai-2 ── (a willow's leaf is a narrow strip, many of them; the head hangs over: "their tops bent over the altar", Sukkah 4:5)
      const sn = Math.sin(ang), cs = Math.cos(ang), q = [{ x: hx - sn * u * 0.9 - u * 0.25, y: hy - cs * u * 0.55 }, { x: hx - sn * u * 1.3 - u * 1.1, y: hy - cs * u * 0.5 + u * 0.25 }, { x: hx - sn * u * 1.4 - u * 1.7, y: hy - cs * u * 0.2 + u * 1.1 }];
      rod(A, a, m, w * 0.55, w * 0.4); if (o2 > 0) rod(A, m, h, w * 0.4, w * 0.3); rod(A, h, q[0], w * 0.3, w * 0.24); rod(A, q[0], q[1], w * 0.24, w * 0.18); rod(A, q[1], q[2], w * 0.18, w * 0.1);
      const lf = u * 0.42; leaves(A, at(0.4), m, 90, lf, 3); if (o2 > 0) leaves(A, m, h, 70, lf, 7); leaves(A, h, q[0], 26, lf, 5); leaves(A, q[0], q[1], 26, lf, 9); leaves(A, q[1], q[2], 26, lf, 11); return { hx, hy, ex, ey };
    }
    rod(A, a, m, w, w * 0.62); if (o2 > 0) rod(A, m, h, w * 0.62, w * 0.3); leaves(A, at(0.45), m, 26, u * 1.25, 3); if (o2 > 0) leaves(A, m, h, 18, u * 1.35, 7); leaves(A, { x: hx, y: hy }, { x: hx - Math.sin(ang) * u * 0.8, y: hy - Math.cos(ang) * u * 0.8 + bend }, 9, u * 1.4, 5); return { hx, hy, ex, ey };
  }
  A.seg({ x: x0, y: y0 }, { x: ex, y: ey }, '#6A8A3A', 5);
  if (o2 > 0) A.seg({ x: ex, y: ey }, { x: hx, y: hy }, '#7AAA4A', 4);
  for (let k = 0; k < 7; k++) A.disc(hx + (k - 3) * 4, hy + Math.abs(k - 3) * 3, 6, 'rgba(110,170,80,.85)');
  return { hx, hy, ex, ey };
}
/** a place on the way round the altar and its ramp, k = 0..1, off = how far out of the inner file; yaw = the way they walk */
function ringAt(k, off = 0) {
  const R = [[-19 + off, -19 - off], [-56, -19 - off], [-56, 51 + off], [-19 + off, 51 + off]], L = R.map((p, i) => Math.hypot(R[(i + 1) % 4][0] - p[0], R[(i + 1) % 4][1] - p[1])), T = L.reduce((a, b) => a + b, 0); let s = (((k % 1) + 1) % 1) * T;
  for (let i = 0; i < 4; i++) { if (s <= L[i]) { const a = R[i], b = R[(i + 1) % 4], q = s / L[i]; return { x: a[0] + (b[0] - a[0]) * q, z: a[1] + (b[1] - a[1]) * q, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } s -= L[i]; } return { x: R[0][0], z: R[0][1], yaw: 0 };
}
const gripPt = (A, S, D, g) => { const a = Math.atan2(S.b, AR.H), r = g * D.L; return A.scr(-23 + S.b - Math.sin(a) * r, FL + 1 + Math.cos(a) * r, 14.4); };
export const ARAVOT_ACT = stationAct({
  lawFor: 6,
  teach(A, D, S) {
    if (D.phase === 'motza') { if (idle(A) < 9) return null; const p = { x: A.W * 0.3 + 2 * A.W * 0.13, y: A.H * 0.6 }; return [p, p]; }
    if (D.phase === 'gate') { const r = { x: A.W * 0.8, y: A.H * 0.4 }; return [...upL(A), r, { x: r.x, y: r.y + 120 }]; }
    if (D.phase === 'stand' && S.kh && Math.abs(S.b - baseFor(D.L)) > 0.55) { const q = { x: A.W * 0.72, y: A.H - 90 }; return [q, { x: q.x + (baseFor(D.L) - S.b) * AF(A).u, y: q.y }]; }
    if (D.phase === 'stand' && S.kh) { const a = gripPt(A, S, D, S.g), b = gripPt(A, S, D, gripFor(D.L, S.b)), dx = Math.min(0, A.W * 0.44 - a.x); return [{ x: a.x + dx, y: a.y + 20 }, { x: a.x + dx + (b.x - a.x) * 2.5, y: a.y + 20 + (b.y - a.y) * 2.5 }]; }
    if (D.phase === 'hakafa') return upL(A);
    if (D.phase === 'chibut') return [{ x: A.W / 2, y: A.H - 170 }, { x: A.W / 2, y: A.H - 60 }];
    return null;
  },
  k: 'aravot', walk: 'המזבח · הושענא',
  stand: { x: ARV.x + 6, z: ARV.z + 10 }, quiet: { x0: ARV.x - 6, x1: ARV.x + 34, z0: -14, z1: 14 },
  model: (lv, n, X) => makeAravot({ lv, n, day: feed164(X).day }),
  place: (D) => { const s = ARV.side[Math.min(D.wi, ARV.side.length - 1)]; return { x: s[0], y: (ARV.y || FL) + 4, z: s[1] }; },
  cam: (A, D) => (!TNUOT ? ARV.cam : D.phase === 'hakafa' || D.phase === 'chibut' ? { eye: [4, FL + 26, 58], aim: [-34, FL + 2, 4] } : AC),
  build(A, D, S) {
    S.b = 1.5; S.g = 0.7; S.meshes = 0;
    // ── bamai-2 ── (the willow stood by itself with a drawn palm beside it: a kohen holds its stem in his two hands and leans it on the altar)
    if (GOVA1) { const k = S.kh = kohenMesh(A), H = { R: new A.T.Vector3(), L: new A.T.Vector3() }; k.position.set(-21, FL, 14.4); k.rotation.y = -Math.PI / 2; k.userData.own7 = true; k.userData.dmutAct = 'idle';
      k.userData.dmutReach = () => { if (D.phase !== 'stand' && D.phase !== 'settle') return null; const g = Math.atan2(S.b, AR.H), at = (v, r) => v.set(-23 + S.b - Math.sin(g) * r, FL + 1 + Math.cos(g) * r, 14.4); at(H.R, 2.1); at(H.L, 1.35); H.R.z -= 0.05; H.L.z += 0.05; k.position.x = -23 + S.b + 0.75; return H; }; }
    if (TNUOT) { S.ring = []; for (let i = 0; i < 22; i++) { const k = kohenMesh(A, i % 3 ? {} : { robe: '#8A6A3A', id: OLIM[i % OLIM.length] }); k.visible = false; S.ring.push(k); } }   // (they who go round the altar, the people themselves)
  },
  claim(f, A, D, S) {
    if (D.phase === 'motza') { for (let i = 0; i < AR.MOTZA.length; i++) if (Math.abs(f.x - (A.W * 0.3 + i * A.W * 0.13)) < 40 && f.y > 80) { const r = D.cut(i); A.snd(r === 'gate' ? 'crack' : 'thud'); return null; } return null; }
    if (D.phase === 'gate') return f.x < A.W / 2 ? 'walk' : 'tilt';
    if (D.phase === 'stand') { if (f.x < A.W / 2) { f.data = { moved: false, g0: S.g }; return 'grip'; } f.data = { b0: S.b }; return 'base'; }
    if (D.phase === 'hakafa') return f.x < A.W / 2 ? 'walk' : null;
    if (D.phase === 'chibut') return 'beat';
    return null;
  },
  move(f, A, D, S) {
    const F7 = TNUOT ? AF(A) : null, u = F7 ? F7.u : AM(A), wall = F7 ? F7.wall : A.W * 0.42, yes = F7 ? F7.yes : YES(A);
    if (f.role === 'base') S.b = clamp(f.data.b0 + (f.x - f.x0) / u, 0, 5);
    if (f.role === 'grip' && PH9) { const a = Math.atan2(S.b, AR.H), d = ((f.y0 - f.y) * Math.cos(a) - (f.x - f.x0) * Math.sin(a)) / u; S.g = clamp(f.data.g0 + d * 0.4 / D.L, 0.3, 1); f.data.moved = true; } else if (f.role === 'grip') { const ang = Math.atan2(S.b, AR.H), along = ((wall + S.b * u - f.x) * Math.sin(ang) + (yes - f.y) * Math.cos(ang)) / u; S.g = clamp(along / D.L, 0.3, 1); f.data.moved = true; }
  },
  up(f, A, D, S) {
    if (f.role === 'base') { const b = baseFor(D.L); if (Math.abs(S.b - b) < 0.7) { S.b = b; A.snd('settle'); A.buzz(8); } }
    if (f.role === 'grip' && f.data.moved) { const g9 = gripFor(D.L, S.b); if (Math.abs(S.g - g9) * D.L < (PH9 ? 0.9 : 0.5)) S.g = g9;   /* (bodkim 20: near the mark it lies on the mark) */ const r = D.release(S.g, S.b); A.snd(r === 'settle' ? 'settle' : 'crack'); }
    if (f.role === 'beat') { if (dirOf(f) === 'down') { D.beatOne(); A.snd('strike'); } }
  },
  frame(dt, A, D, S) {
    if (D.phase !== 'hakafa' && D.phase !== 'chibut' && !D.done) globalThis.__FREE10 = { t: performance.now(), box: [-54, -20, -4, 52] };
    if (S.kh) {   // (the willow in his hands is a real one, eleven amot, the same that stays standing by the altar)
      const on = D.phase === 'stand' || D.phase === 'settle'; if (on && S.wl !== D.L) { if (S.wil) A.G.remove(S.wil); S.wl = D.L; S.wil = new A.T.Group(); const w = willowBranch(A.T, D.L, 3 + (D.wi | 0)); w.rotation.y = Math.PI; S.wil.add(w); A.G.add(S.wil); }
      if (S.wil) { S.wil.visible = on; S.wil.position.set(-23 + S.b, FL + 1, 14.4); S.wil.rotation.z = Math.atan2(S.b, AR.H) + (D.phase === 'settle' ? (D.sway - D.eq) * 0.08 : 0); }
    }
    if (S.ring) { const on = D.phase === 'hakafa' || D.phase === 'chibut'; S.ring.forEach((k, i) => { k.visible = on; if (!on) return; const w = A.has('walk') && D.phase === 'hakafa', p = ringAt(i / S.ring.length + 0.008 * Math.sin(i * 5.3) + D.circ, i % 2 * 2.1); let y = FL; try { const g = A.ground(p.x, p.z); if (Number.isFinite(g) && Math.abs(g - FL) < 3) y = g; } catch (e) { /* */ } k.position.set(p.x, y, p.z); k.rotation.y = D.phase === 'chibut' ? p.yaw + Math.PI / 2 : p.yaw; k.userData.own7 = true; k.userData.dmutAct = w ? null : i % 3 === 0 ? 'bless' : i % 3 === 1 ? 'cheer' : 'greet'; }); }
    if (D.phase === 'gate') { const w = A.has('walk'), t = A.has('tilt'); D.carry(w ? clamp((w.y0 - w.y) / 140, 0, 1) : 0, t ? clamp((t.y - t.y0) / 140, 0, 1) : 0, dt); }
    if (D.phase === 'settle') D.time(dt);
    if (D.phase === 'hakafa') { const w = A.has('walk'); D.walkRound(w ? clamp((w.y0 - w.y) / 140, 0, 1) : 0, dt); }
  },
  on: {
    tooShort(e, A) { A.pop(A.W / 2, A.H - 84, 'קצרה: לא תגחן על המזבח', '#FFE9C0'); },
    tooHeavy(e, A) { A.pop(A.W / 2, A.H - 84, 'ארוכה וכבדה מדי לשאת', '#FFE9C0'); },
    cut(e, A) { A.pop(A.W / 2, A.H - 84, 'מורבייה של ערבה, ממוצא'); },
    lintel(e, A) { A.snd('thud'); A.buzz(30); A.pop(A.W / 2, A.H - 84, 'הראש נתקע במשקוף: עמדו, והטו את הענף', '#FFC0A0'); },
    yesod(e, A) { A.pop(A.W / 2, A.H - 84, 'אל היסוד, בצד המזבח'); },
    short(e, A) { A.buzz(25); A.pop(A.W / 2, A.H - 84, 'הטבעת נמוכה מן הנקודה: קצת למעלה', '#FFC0A0'); },
    slip(e, A) { A.buzz(30); A.pop(A.W / 2, A.H - 84, 'הבסיס החליק החוצה', '#FFC0A0'); },
    flop(e, A) { A.buzz(30); A.pop(A.W / 2, A.H - 84, 'הראש צנח פנימה: אחזתם נמוך מדי', '#FFC0A0'); },
    upright(e, A) { A.buzz(15); A.pop(A.W / 2, A.H - 84, 'הענף עומד זקוף ואינו גוחן', '#FFE9C0'); },
    lean(e, A) { A.buzz(8); },
    rest(e, A, D, S, X) {
      A.snd('settle'); A.buzz([10, 20, 10]);
      try { const s = ARV.side[e.i % ARV.side.length], m = GOVA1 ? willowBranch(A.T, 11, e.i) : A.cyl(0.12, 11, A.mat('#6A9A3A')); if (GOVA1) { A.G.add(m); m.rotation.y = Math.atan2(-(ARV.z != null ? ARV.z - s[1] : 0), ARV.x - s[0]); m.position.set(s[0], (ARV.y || FL), s[1]); return; } m.position.set(s[0], (ARV.y || FL) + 5, s[1]); m.rotation.z = (s[0] < ARV.x + 10 ? -1 : 1) * 0.25; } catch (er) { /* */ }   // (what the child stood stays standing)
    },
    hakafa(e, A) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, e.rounds === 7 ? 'היום מקיפין שבע פעמים' : 'מקיפין את המזבח פעם אחת'); },
    round(e, A) { A.snd('chime'); },
    chibutNow(e, A) { A.pop(A.W / 2, A.H - 84, 'חבטו ערבה אחת'); },
    yofi(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'יופי לך מזבח! יופי לך מזבח!'); spark(X, { x: ARV.x + 14, z: ARV.z, y: FL + 6 }, 40); },
  },
  snapAt: ['cut', 'yesod', 'rest'],
  hint(D) { return { motza: 'בחרו ערבה ארוכה דיה, מול מוט המידה', gate: 'שמאל למעלה: הולכים. ימין למטה: מטים את הראש לפני השער', stand: 'שמאל: הטבעת אל הנקודה האדומה. ימין: הבסיס אל הכתם המאיר', settle: '', hakafa: 'שמאל למעלה: מקיפים עם ההמון', chibut: 'החליקו למטה: חובטים' }[D.phase] || ''; },
  law: (D) => (D.phase === 'hakafa' || D.phase === 'chibut' ? 'בכל יום מקיפין את המזבח פעם אחת, ואותו היום שבע פעמים (סוכה ד, ה)' : 'וזוקפין אותן בצדי המזבח, וראשיהן כפופין על גבי המזבח (סוכה ד, ה)'),
  draw(A, D, S) {
    const FG = GOVA1 && TNUOT && (D.phase === 'motza' || D.phase === 'gate') ? AF(A) : null, F7 = !FG && TNUOT && D.phase !== 'motza' && D.phase !== 'gate' ? AF(A) : null, u = FG ? FG.u : F7 ? F7.u : AM(A), wall = F7 ? F7.wall : A.W * 0.42, yes = FG ? FG.yes + FG.u : F7 ? F7.yes : YES(A), top = yes - AR.H * u;
    if (D.phase === 'motza') {
      const rx = A.W * 0.16; A.seg({ x: rx, y: yes }, { x: rx, y: yes - 11 * u }, '#8A6A3A', 8); for (let k = 0; k <= 11; k++) A.seg({ x: rx - 8, y: yes - k * u }, { x: rx + 8, y: yes - k * u }, '#E9C46A', 2);   // (the measuring rod of stage A, notched)
      AR.MOTZA.forEach((L, i) => willowPic(A, A.W * 0.3 + i * A.W * 0.13, yes, 0, L, u));
      if (FG) man(A, 'kohen-zaken', 'idle', A.W * 0.16 + 1.7 * u, yes, 3.5 * u, { yaw: 0.5 });   // ── middot ── (the willows by the measure of the altar behind them, eleven of its amot, and a man beside the rod: they were half as big again, trees with no one by them)
      if (GOVA1) for (const q of ['idle', 'walk']) man(A, 'kohen-shura', q, -900, yes, 3.5 * u, { yaw: 0.9, reach: 0 });   // ── middot ── (his pictures are made now, out of sight, so that he is there when the next part opens)
      A.text('🏞 מוצא', A.W - 90, 170, { px: 18 }); return;
    }
    if (D.phase === 'gate') {
      const gx = A.W * (1.3 - D.p * 1.2); if (FG) { portal9(A, gx, yes, u, 0); } else { A.rr(gx - 10, 170, 20, yes - 170, 4, '#8A7A60'); A.rr(gx - 70, 146, 140, 24, 4, '#9A8A70', '#5A4A30', 2); }   // (the gate and its lintel come toward you)
      const t = A.has('tilt'), tl = t ? clamp((t.y - t.y0) / 140, 0, 1) : D.tilt;
      if (GOVA1 && man(A, 'kohen-shura', A.has('walk') ? 'walk' : 'idle', A.W * 0.3, yes, 3.5 * u, { yaw: 0.9, reach: 0 })) { willowPic(A, A.W * 0.3 + 0.55 * u, yes - 1.2 * u, -(0.12 + tl * 1.1), D.L, u); if (FG) portal9(A, gx, yes, u, 1); return; }   // ── middot ── (he and his willow by one measure: 3.5 amot and eleven)
      A.text('🧒', A.W * 0.3, yes - 20, { px: 46, stroke: false });
      willowPic(A, A.W * 0.3 + 10, yes - 40, -(0.2 + tl * 1.1), D.L, u * 0.8); return;
    }
    if (F7 && (D.phase === 'hakafa' || D.phase === 'chibut')) { if (D.phase === 'chibut') { const y = A.H / 2 + 40 + 10 * Math.sin(A.t * 4); willowPic(A, A.W * 0.78, y + 70, 0.5, 5, 30, { s: 3.4, bend: 0.4 }); } return; }
    if (!F7) A.rr(wall - AR.H * u * 0.9, top, AR.H * u * 0.9, AR.H * u, 4, 'rgba(210,200,180,.9)', '#8A8070', 3);   // the altar's side
    if (!F7) A.rr(wall - AR.H * u * 0.9, yes, AR.H * u * 0.9 + 6 * u, 14, 2, 'rgba(180,170,150,.95)', '#7A7060', 2);   // the yesod
    if (D.phase === 'hakafa' || D.phase === 'chibut') {
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + D.circ * Math.PI * 2; A.text('🌿', wall - AR.H * u * 0.45 + Math.cos(a) * AR.H * u * 0.7, top + AR.H * u * 0.4 + Math.sin(a) * 40, { px: 24, stroke: false }); }
      if (D.phase === 'chibut') A.text('🌿', A.W * 0.75, A.H / 2 + 10 * Math.sin(A.t * 4), { px: 60, stroke: false }); return;
    }
    if (S.kh && D.phase === 'stand') { const b9 = baseFor(D.L), p = A.scr(-23 + b9, FL + 1, 14.4), ok = Math.abs(S.b - b9) < 0.1, r = 17 + 2 * Math.sin(A.t * 4), q = A.g; q.save(); q.fillStyle = ok ? 'rgba(124,224,90,.45)' : 'rgba(255,214,90,.5)'; q.strokeStyle = ok ? '#7CE05A' : '#FFD24A'; q.lineWidth = 3; q.beginPath(); q.ellipse(p.x, p.y, r, r * 0.38, 0, 0, 7); q.fill(); q.stroke(); q.restore(); }
    if (S.kh) { if (D.phase !== 'stand') return; const g = Math.atan2(S.b, AR.H), r = S.g * D.L, p = A.scr(-23 + S.b - Math.sin(g) * r, FL + 1 + Math.cos(g) * r, 14.4); A.disc(p.x, p.y, 13 + 2 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.disc(wall, top, PH9 ? 7 : 5, '#FFF6E0', '#B0242E', 2); return; }
    D.stood.forEach((r, i) => { const x = wall + 3 * u + i * 0.5 * u; willowPic(A, x, yes, Math.atan2(3, AR.H), 11, u, { s: Math.hypot(3, AR.H), bend: 0.6 }); });
    const x0 = wall + S.b * u, ang = Math.atan2(S.b, AR.H);
    if (D.phase === 'settle') { const w = D.last; willowPic(A, x0, yes, ang, D.L, u, { s: w.s, bend: 0.4 + (D.sway - D.eq) }); return; }
    const p = willowPic(A, x0, yes, ang, D.L, u, { s: S.g * D.L, bend: 0.3 });
    if (!S.kh) A.text('✋', p.ex, p.ey, { px: 30, stroke: false }); else A.disc(p.ex, p.ey, 13 + 2 * Math.sin(A.t * 5), null, '#FFD24A', 3);   // (the hand on the willow: lay it on the altar's edge)
    A.disc(wall, top, 5, '#FFF6E0');
  },
});

