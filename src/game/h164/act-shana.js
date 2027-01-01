/* ── build 164 ── h164/act-shana.js — the year's five in the world (rules: m-shana.js; detail docs/brainstorm/shlav-b-gal-8/ 01+04+06,
 * build conditions 07 §10–14). Left thumb = where / which, right thumb = the deed. The material is the interface: no meters, no numbers.
 *  · ח שמחת בית השואבה: the ladder — LEFT and RIGHT thumbs in turn (press = a hand on the rung; both pressed = the jar steadies); the
 *    cup — HOLD right to tilt the jar, "הורידו" (left) to lift it; the worn garment — DRAG a strip off it (its length against the
 *    cup); TAP the wick to light. Then the torches (optional): a resting thumb is a hand under the torch; SWIPE UP from it to toss —
 *    the swipe's length is the height, a slant toward the other side sends it to the other hand; "עוד אבוקה" / "דיה" at the top.
 *  · ט הפרים: (B/C) tap a day on the strip = the flag; (C) tap two tablets; TAP the tablet where the hand starts, then CIRCLE the table
 *    with a finger — a token falls on each tablet passed; the lambs: RIGHT tap = one lamb on the glowing tablet, LEFT tap = on to the
 *    next. Day 8: tap = the fingers out, tap = the one bull.
 *  · י פסח שני: tap what the traveller carries (the lens); LEFT "לא היום" / RIGHT "היכנס"; (C) "לממונה" at the top. The two houses:
 *    tap a thing in the second house. The kat: RIGHT tap = the bazich passes.
 *  · יא הקופות: karoz — swipe from the city out along a road; shulchani — tap coins from the purse onto the pan (tap on the pan = back),
 *    "שקלו"; truma — drag each suspect thing to its place on the shelf; "אתרום?"; (C) tap as the shekel passes before you; tap a big
 *    kupa, HOLD right to scoop, tap rolled shekels to gather them, DRAG the mitpachat onto the big, "השאירו גלויה" for the third.
 *  · יב הקהל: drag a beam to the slot its notches fit; drag a group onto a passage (C: the upper lane = the first call, the lower = the
 *    second), "תקעו"; drag the scroll to the next one by his clothes, a second thumb under it; RIGHT tap = the next passage. */
import { hakhelMen, kupotMan, courtGates } from './yad164.js';   // ── bamai-3 ──
import { kupotBoxes, BOXCAM } from './kupot9.js';   // ── bodkim 20 ──
import { flameMesh } from '../olam/tnu-props.js';
import * as K from '../olam/tnu-kupa.js';   // ── tzevet-10 ──
import { go } from '../olam/tnu-mesi.js';
import { feast, nation, bima } from '../olam/tnu-simcha.js';   // ── tzevet-10 ──
import * as THREE7 from 'three';
import { maalot } from '../olam/leviim/duchan.js';   // ── leviim ──
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { loadKli } from '../dmuyot/kelim.js';
import { table, tablet, beam, portal, shelf, trestle } from '../olam/tnu-pic.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-7, 10 ──
import { TMUNA, man } from '../dmuyot/tmuna.js';
import { NASHIM } from '../olam/tnu-pb.js';   // ── tzevet-5 ── (the women's court's floor)
import { makeShoeva, makeParim, makePesach2, makeKupot, makeHakhel, SH, MISHMAROT, SUSPECT, KP, CHAIN } from './m-shana.js';
import { parimTable, PARCAM } from './parim9.js';
import { MK } from '../world/mekomot.js';
import { stationAct as station0, S8, FL, kohenMesh, bigBtn, hitBtn, inRect, flame, clamp, feed164, lambMesh } from './kit164.js';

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
  if (L) { out.law = null; out.lawFor = 0; out.draw = (A, D, S, X) => { if (S.lph !== D.phase) { S.lph = D.phase; S.lt9 = A.t; } const on9 = A.t < 6 && !(spec.noLaw && spec.noLaw(D)) || !!(spec.noLaw && !spec.noLaw(D) && A.t - S.lt9 < 6); A.hintY = on9 ? 90 : 52; if (on9) lawFit(A, typeof L === 'function' ? L(D, S) : L); if (spec.draw) spec.draw(A, D, S, X); }; }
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

// (build 164, the probe: the book's eye for the bulls' table stood in the court's north wall (z 74 > 67.5): inside the Gazit, from the south)
const SV = S8.shoeva, PR = { ...S8.parim, cam: { eye: [-81, FL + 9, 53], aim: [-81, FL, 64] } }, P2 = S8.pesach2, KU = S8.kupot, HK = S8.hakhel;
const PH9 = typeof innerHeight === 'number' && innerHeight < 480, idle = (A) => A.t - (A.lost0 == null ? A.t : A.lost0), pt = (x, y) => [{ x, y }, { x, y }], one = (p) => [p, p];   // (bodkim 20: the teaching hand; the answer itself only to one who waits)
const shot = (X, c) => { try { X.shot(c.eye, c.aim, 1.2); } catch (e) { /* */ } };
const sparks = (X, p, y, n = 24) => { try { X.sparks(p.x, y, p.z, n); } catch (e) { /* */ } };

/* ───────── ח שמחת בית השואבה ───────── */
/** (bodkim 20) what is still drawn on the glass at the bowl: the worn garment, the strip that is torn from it, the drops that run over, the buttons */
function cupUi(A, D, S) {
  if (D.phase === 'pour') { if (D.overs && D.cup >= 1) { const q = A.scr(60.1, 55.2, 26.5); for (let i = 0; i < 4; i++) A.disc(q.x + i * 3, q.y + ((A.t * 60 + i * 14) % 60), 3, '#E0C060'); } S.lift = bigBtn(A, A.left().x, A.left().y, '🤚', 'הורידו', D.cup >= SH.BRIM[D.lv]); return; }
  if (D.phase === 'wick') { const w = A.W * 0.26, x = 24 + w / 2, y = A.H / 2 + 20; K.cloth(A, x, y, w, 130); A.text('בלאי מכנסי כהנים', x, A.H - 34, { px: 15 }); const [a, b] = SH.WICK[D.lv], f = A.has('strip'), x0 = f ? f.x0 : A.W * 0.14, y0 = f ? f.y0 : A.H * 0.6;
    if (D.lv < 3 || f) A.rr(x0 + a * A.W * 0.5, y0 - 15, (b - a) * A.W * 0.5, 30, 15, 'rgba(255,214,90,.16)', 'rgba(255,214,90,.85)', 2);   /* (from the bowl's lip down into the oil: so long) */
    if (f) { const x1 = Math.max(f.x0, f.x), g = A.g; g.save(); g.lineCap = 'round'; g.strokeStyle = '#CDBF9F'; g.lineWidth = 13; g.beginPath(); g.moveTo(f.x0, y0 + 2); g.lineTo(x1, y0 + 2); g.stroke(); g.strokeStyle = '#FBF6E8'; g.lineWidth = 9; g.beginPath(); g.moveTo(f.x0, y0); g.lineTo(x1, y0); g.stroke(); g.restore(); } return; }
  if (D.phase === 'light' && !D.lit) S.wick = bigBtn(A, A.right().x, A.right().y, '🔥', 'הדליקו');
}
const cupAt = (A) => ({ x: A.W / 2, y: 215 });   // (under the hint bar, the jar over it too)
/** ── tzevet-9 ── the line at the gate walks up */
const THIS7 = (S, D) => {
    if (!S.q7) return; const g = P2.gate, gate = D.phase === 'gate'; S.k.rotation.y = Math.atan2(4.6, -1);
    for (const q of S.q7) { const n = q.i - D.gi, k = q.root; if (n < 0 || !gate) { const u = go(k.r7 || (k.r7 = { root: k }), g.x - 6 - q.i, NASHIM, g.z - 9, Math.PI); k.visible = !(n < 0 && u); } else go(k.r7 || (k.r7 = { root: k }), g.x + 5.2 + n * 2.9, NASHIM, g.z + 1 - n * 1.7, S.thg9 && !n ? Math.atan2(-3.2, 3.4) : Math.atan2(-3.2, 1 + n * 1.7)); }
};
const MACAM = { eye: [29.5, 12.6, 6.2], aim: [14.5, 12.6, -0.6] };   // ── leviim ── (the singers on the fifteen steps)
const jugCam = () => (GOVA1 && TNUOT ? { eye: [SV.menorah.x + 3.8, NASHIM + 4.2, SV.menorah.z + 12.6], aim: [SV.menorah.x + 2, NASHIM + 2.95, SV.menorah.z + 2] } : SV.cam);
const AX9 = { x: 0, y: 0, z: 1 };   // (a rung's line)
const SV9 = (() => { const y = NASHIM + 46.9; return { x: 58 + 6.6 - Math.tan(0.12) * (y - 30) + 0.62, y, z: 26 }; })();   // (where he stands at the ladder's head)
/** (bodkim 20) the menorah's own golden bowl: the oil rising in it, the wick and its flame: it was a yellow plate drawn over a dark screen */
function goldCup(A) {
  const T = THREE7, g = new T.Group();
  const oil = new T.Mesh(new T.CircleGeometry(1, 36).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#C9A21E', roughness: 0.55, metalness: 0.1 })); g.add(oil);
  const wick = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.62, 8), new T.MeshStandardMaterial({ color: '#F4EEDD', roughness: 0.95 })); wick.position.set(0.72, 0.02, 0.45); wick.rotation.z = -0.5; g.add(wick);
  const fire = flameMesh(T, 0.3, 1.0); fire.position.set(0.88, 0.24, 0.45); g.add(fire); const run = new T.Mesh(new T.CylinderGeometry(0.05, 0.035, 1, 8), oil.material); g.add(run); g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.position.set(...MK.sefel); A.G.add(g);   /* the menorah's own east bowl (temple.js lampBowl) */
  return (D, tilt) => { globalThis.__CUP20 = !D.lit && D.phase !== 'juggle' ? performance.now() : 0; const on = D.phase !== 'climb' && D.phase !== 'juggle'; g.visible = on; if (!on) return; const l = D.phase === 'pour' ? clamp(D.cup, 0, 1) : 1, y = -0.41 + 0.36 * l; oil.visible = l > 0.01; oil.position.y = y; oil.scale.setScalar(0.42 + 0.52 * l); wick.visible = D.phase === 'light' || D.lit; fire.visible = !!D.lit; run.visible = tilt > 0.75 && D.phase === 'pour'; if (run.visible) { const top = 0.42; run.scale.y = top - y; run.position.set(0.22, (top + y) / 2, 0); } };
}
/** (bodkim 20) real torches: bound rods with a living flame, in his fists, in the air between them, and on the floor before him. They were two circles and a drawn stick */
function avukot(A, S) {
  const T = THREE7, wood = new T.MeshStandardMaterial({ color: '#6B4422', roughness: 0.9 }), head = new T.MeshStandardMaterial({ color: '#2A1A10', roughness: 1 }), bind = new T.MeshStandardMaterial({ color: '#C9AE78', roughness: 0.95 }), v = new T.Vector3(), L = [];
  for (let i = 0; i < 9; i++) { const g = new T.Group(), a = new T.Mesh(new T.CylinderGeometry(0.05, 0.035, 0.95, 8), wood), b = new T.Mesh(new T.CylinderGeometry(0.085, 0.06, 0.22, 10), head), f = flameMesh(T, 0.17, 0.62); a.position.y = 0.2; b.position.y = 0.74; f.position.y = 0.82; g.add(a, b, f); for (const y of [0.62, 0.68]) { const q = new T.Mesh(new T.TorusGeometry(0.07, 0.014, 6, 12).rotateX(Math.PI / 2), bind); q.position.y = y; g.add(q); } g.visible = false; A.G.add(g); L.push(g); }
  return (D, c) => {
    const on = D.phase === 'juggle'; let n = 0; const put = (x, y, z, rz, rx = 0) => { const g = L[n++]; if (!g) return; g.visible = true; g.position.set(x, y, z); g.rotation.set(rx, 0, rz); };
    if (on) {
      const P = { L: c.R, R: c.L };   /* (he faces the child: his right hand is on the screen's left) */ A.hx9 = {}; for (const h of ['L', 'R']) { const p = P[h]; A.hx9[h] = A.scr(p.x, p.y, p.z); for (let i = 0; i < D.hands[h]; i++) put(p.x + 0.05 * i, p.y - 0.05, p.z + 0.05, (h === 'L' ? 0.22 : -0.22) + (i - (D.hands[h] - 1) / 2) * -0.4); }
      for (const a of D.air) { const q = a.t / a.T, s = P[a.from], e = P[a.to]; put(s.x + (e.x - s.x) * q, s.y + 4 * q * (1 - q) * (0.5 + 1.6 * a.h), s.z + 0.12, q * Math.PI * 4 * (a.from === 'L' ? -1 : 1)); }
      for (let i = 0; i < D.floor; i++) put(S.k.position.x - 0.7 + i * 0.7, S.k.position.y + 0.12, S.k.position.z + 1.5, Math.PI / 2 - 0.2);
    }
    for (; n < L.length; n++) L[n].visible = false; void v;
  };
}
export const SHOEVA_ACT = stationAct({
  teach(A, D, S) {
    if (D.phase === 'climb') return pt(D.last === 'L' ? A.W * 0.8 : A.W * 0.2, A.H - 90);
    if (D.phase === 'pour') return D.cup > 0.8 ? one(A.left()) : pt(A.W * 0.8, A.H - 100);
    if (D.phase === 'wick') return [{ x: A.W * 0.14, y: A.H * 0.6 }, { x: A.W * 0.14 + A.W * 0.5 * (SH.WICK[D.lv][0] + SH.WICK[D.lv][1]) / 2, y: A.H * 0.6 }];
    if (D.phase === 'light') return one(A.right());
    if (D.phase === 'juggle') { if (S.more && D.best >= D.torches && D.torches < D.cap) return pt(A.W - 90, 200); if (D.floor) return pt(A.W / 2, A.H - 60); const L = D.hands.L >= D.hands.R, q9 = A.hx9 && A.hx9[L ? 'L' : 'R']; if (q9) return [q9, { x: q9.x + (L ? 90 : -90), y: q9.y - 130 }]; const x = A.W * (L ? 0.3 : 0.7); return [{ x, y: A.H - 110 }, { x: x + (L ? 90 : -90), y: A.H - 250 }]; }
    return null;
  },
  k: 'shoeva', walk: 'עזרת הנשים · מוצאי יום טוב',
  stand: { x: SV.menorah.x + 6, z: SV.menorah.z + 6 },
  model: (lv, n, X) => makeShoeva({ lv, n, day: feed164(X).day }),
  place: () => ({ x: SV.menorah.x, y: 30, z: SV.menorah.z }),
  /* ── tzevet-9 ── the young kohen climbs the menorah's own ladder (temple.js LAD7), and the camera climbs with him */
  cam: (A, D, S) => { if (!TNUOT || !S || !S.k) return SV.cam; const p = S.k.position; return D.phase === 'climb' ? (GOVA1 ? S.cam20 || (S.cam20 = { eye: [p.x + 4.4, p.y + 4.9, p.z + 12], aim: [p.x - 0.5, p.y + 2.5, p.z] }) : { eye: [p.x + 12.5, p.y + 6.5, p.z + 12], aim: [p.x - 1.5, p.y + 1.6, p.z] }) : D.phase === 'juggle' ? jugCam() : S.cup9 ? { eye: [SV9.x - 0.6, SV9.y + 5.6, SV9.z + 7.6], aim: [SV9.x - 0.8, SV9.y + 2.7, SV9.z] } : { eye: [p.x + 7, p.y + 6, p.z + 9], aim: [p.x - 3, p.y + 1.6, p.z - 1] }; },
  build(A, D, S) {
    S.f10 = feast(A); if (GOVA1 && TNUOT) S.ma9 = maalot(A);   // ── leviim ──
    S.k = kohenMesh(A, { id: TNUOT ? 'naar-kehuna' : undefined }); S.k.position.set(SV.menorah.x + 2, NASHIM, SV.menorah.z + 2);
    if (GOVA1 && TNUOT) { S.cup9 = goldCup(A); S.avu9 = avukot(A, S); }
    if (TNUOT) { S.k.userData.freeY = true; S.y7 = 0; S.at7 = (u) => { const y = NASHIM + 0.9 + u * (GOVA1 ? 46 : 45); S.k.position.set(58 + 6.6 - Math.tan(0.12) * (y - 30) + 0.62, y, 26); S.k.rotation.y = -Math.PI / 2; }; S.at7(0); S.jar7 = new THREE7.Group(); A.G.add(S.jar7);
      loadKli('52-kad-shemen-v3').then((src) => { const o = src.clone(true); o.updateMatrixWorld(true); const b = new THREE7.Box3().setFromObject(o), s = 1.5 / Math.max(0.01, b.max.y - b.min.y); o.scale.setScalar(s); o.position.y = -b.max.y * s; S.jar7.add(o); }).catch(() => {}); }
  },
  claim(f, A, D, S) {
    if (D.phase === 'climb') { const h = f.x < A.W / 2 ? 'L' : 'R'; const r = D.step(h); A.snd(r === 'ok' ? 'pop' : r === 'spill' ? 'splash' : 'ui'); return 'grip' + h; }
    if (D.phase === 'pour') { if (hitBtn(f, S.lift)) { const r = D.lift(); A.snd(r === 'full' ? 'chime' : 'ui'); return null; } return f.x > A.W / 2 ? 'tilt' : null; }
    if (D.phase === 'wick') return f.x < A.W * 0.4 ? 'strip' : null;
    if (D.phase === 'light') { if (hitBtn(f, S.wick)) { D.light(); A.snd('fanfare'); } return null; }
    if (D.phase === 'juggle') {
      if (hitBtn(f, S.more)) { D.more(); A.snd('chime'); return null; }
      if (hitBtn(f, S.enough)) { D.enough(); return null; }
      if (D.floor && Math.hypot(f.x - A.W / 2, f.y - (A.H - 60)) < 70) { D.pickup(); A.snd('ui'); return null; }
      return f.x < A.W / 2 ? 'hL' : 'hR';
    }
    return null;
  },
  up(f, A, D) {
    if (f.role === 'strip') { const len = clamp((f.x - f.x0) / (A.W * 0.5), 0, 1.2); if (len > 0.05) { const r = D.tear(len); A.snd(r === 'ok' ? 'pop' : 'ui'); } }
    if (f.role === 'hL' || f.role === 'hR') {
      const up = f.y0 - f.y; if (up < 40) return;
      const hand = f.role === 'hL' ? 'L' : 'R', dx = f.x - f.x0, to = hand === 'L' ? (dx > 40 ? 'R' : 'L') : (dx < -40 ? 'L' : 'R');
      const r = D.toss(hand, up / (A.H * 0.6), to); if (r) A.snd(r === 'touch' ? 'thud' : 'pop');
    }
  },
  frame(dt, A, D, S, X) {
    if (S.f10) S.f10.frame(dt);
    if (S.cup9 && D.phase === 'climb') { const p = S.k.position; try { X.track([p.x + 4.4, p.y + 4.9, p.z + 12], [p.x - 0.5, p.y + 2.5, p.z], 3, 0.8); } catch (e) { /* */ } }   /* (bodkim 20: every rung began a new shot, and he climbed out of the picture) */
    if (S.at7) {
      const on = D.phase !== 'juggle', want = D.phase === 'climb' ? D.rung / D.rungs : 1, d = want - S.y7; S.y7 += Math.sign(d) * Math.min(Math.abs(d), dt * 0.09 * Math.max(1, Math.abs(d) * 9));
      if (on) { S.at7(S.y7); S.k.userData.dmutAct = Math.abs(d) > 0.002 ? 'climb' : 'idle'; } else { S.k.position.set(SV.menorah.x + 2, NASHIM, SV.menorah.z + 2); S.k.rotation.y = S.cup9 ? 0.2 : 0.8; }
      if (S.cup9) S.cup9(D, S.h9 ? S.h9.k : 0);
      S.jar7.visible = D.phase === 'climb' || D.phase === 'pour'; const p = S.k.position; S.jar7.position.set(p.x + 0.35, p.y + 2.1, p.z + 1.05); S.jar7.rotation.x = D.phase === 'climb' ? 0.7 * Math.sin(D.sw) : 0;
      if (GOVA1) {   // ── bamai-2 ── (he went up with both arms hanging and the jar floated at his hip: it is on his left shoulder, the left hand on it, the right goes from rung to rung; at the top both hands tip it)
        const c = S.h9 || (S.h9 = { R: new THREE7.Vector3(), L: new THREE7.Vector3(), y: p.y + 2.9, k: 0 }); if (!S.k.userData.dmutReach) S.k.userData.dmutReach = () => (S.jar7.visible || D.phase === 'juggle' ? c : null); S.jar7.scale.setScalar(0.72);
        if (D.phase === 'climb') { const w = 0.16 * Math.sin(D.sw), ry = 6.9 + Math.ceil((p.y + 1.95 - 6.9) / 1.2) * 1.2; c.y += (ry - c.y) * Math.min(1, dt * 7); S.jar7.position.set(p.x + 0.12, p.y + 3.92, p.z + 0.62 + w); S.jar7.rotation.set(w * 1.6, 0, 0); c.R.set(64.6 - Math.tan(0.12) * (c.y - 30), c.y, p.z - 0.25); c.axisR = AX9; c.rad = 0.05; c.lean = false; c.L.set(p.x - 0.12, p.y + 3.42, p.z + 0.78 + w); } else { c.axisR = null; c.lean = true; }
        if (D.phase === 'climb') { /* (his fist is on the rung itself, yadayim3) */ } else if (D.phase === 'juggle') { const q = (h, s) => (A.has(h) ? 0.35 : 0) + 0.12 * Math.sin(A.t * 5 + s); c.R.set(p.x - 0.95, p.y + 1.9 + q('hL', 0), p.z + 0.8); c.L.set(p.x + 0.95, p.y + 1.9 + q('hR', 2), p.z + 0.8); }
        if (S.avu9) S.avu9(D, c);
        if (D.phase !== 'climb' && D.phase !== 'juggle') { c.k += ((A.has('tilt') ? 1 : 0) - c.k) * Math.min(1, dt * 5); S.jar7.scale.setScalar(0.68); S.jar7.position.set(p.x - 1.12 - 0.2 * c.k, p.y + 3.72 - 0.78 * c.k, p.z + 0.34); S.jar7.rotation.set(0, 0, 0.1 + 1.3 * c.k);   /* (bodkim 20: before his chest and over the bowl; it lay through his head) */ S.jar7.updateMatrixWorld(); S.jar7.localToWorld(c.R.set(0, -0.5, -0.42)); S.jar7.localToWorld(c.L.set(0, -0.7, 0.42)); }
      }
    }
    if (D.phase === 'climb') D.time(dt, { hold: !!(A.has('gripL') && A.has('gripR')) });
    else if (D.phase === 'pour') { D.pour(!!A.has('tilt')); D.time(dt); }
    else if (D.phase === 'juggle') D.time(dt, { L: !!A.has('hL'), R: !!A.has('hR') });
  },
  on: {
    same(e, A) { A.pop(A.W / 2, A.H - 84, 'יד ורגל לסירוגין: עכשיו היד השנייה', '#FFE9C0'); },
    spill(e, A) { A.buzz(25); A.pop(A.W / 2, A.H - 84, 'הכד מתנדנד והשמן נשפך: שתי ידיים על השלב, וחכו', '#FFC0A0'); },
    rung(e, A) { A.buzz(8); },
    cupTop(e, A) { A.snd('chime'); A.pop(A.W / 2, A.H - 84, 'בראש המנורה: ספל של זהב'); },
    over(e, A) { A.buzz(20); A.pop(A.W / 2, A.H - 84, 'השמן גולש על הקנה: הרימו את הכד', '#FFC0A0'); },
    low(e, A) { A.pop(A.W / 2, A.H - 84, 'הזהב עוד נראה מעל השמן: עוד קצת', '#FFE9C0'); },
    garments(e, A) { A.pop(A.W / 2, A.H - 84, 'מבלאי מכנסי הכהנים: הפתילות שלך'); },
    short(e, A) { A.pop(A.W / 2, A.H - 84, 'הפתילה קצרה: אינה מגיעה לשמן', '#FFE9C0'); },
    long(e, A) { A.pop(A.W / 2, A.H - 84, 'הפתילה ארוכה: טובעת בשמן', '#FFE9C0'); },
    city(e, A, D, S, X) { A.buzz([30, 30, 60]); A.pop(A.W / 2, A.H - 84, 'אין חצר בירושלים שאינה מאירה'); sparks(X, SV.menorah, 34, 40); setTimeout(() => shot(X, SV.city), 900); setTimeout(() => { if (D.phase === 'juggle') shot(X, jugCam()); }, 5200); },
    torches(e, A) { A.pop(A.W / 2, A.H - 58, 'רשות: שתי אבוקות. אגודל מתחת = יד מוכנה, החלקה למעלה = זריקה'); },
    toss(e, A) { A.buzz(6); },
    catch(e, A) { A.buzz(10); },
    drop(e, A) { A.snd('thud'); A.buzz(30); A.pop(A.W / 2, A.H - 84, 'האבוקה נפלה: הרימו אותה, וממשיכים', '#FFE9C0'); },
    touch(e, A) { A.buzz(30); A.pop(A.W / 2, A.H - 84, 'שתיים נגעו זו בזו: גבהים שונים', '#FFC0A0'); },
    pattern(e, A) { A.snd('starPop'); A.pop(A.W / 2, A.H - 84, `${['', '', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה'][e.n]} באוויר!`); },
    more(e, A) { A.pop(A.W / 2, A.H - 58, 'עוד אבוקה: התבנית משתנה'); },
    rsg8(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'שמונה אבוקות, ואין נוגעות זו בזו: כרבן שמעון בן גמליאל'); sparks(X, SV.menorah, 30, 60); },
    levites(e, A, D, S, X) { A.pop(A.W / 2, A.H - 34, 'הלויים בכלי שיר על חמש עשרה המעלות'); sparks(X, SV.steps, NASHIM + 4, 24); if (S.ma9) { shot(X, MACAM); setTimeout(() => { if (D.phase === 'juggle') shot(X, jugCam()); }, 6500); } },
  },
  snapAt: ['cupTop', 'garments', 'lit'],
  hint(D) {
    return {
      climb: 'אגודל שמאל, אגודל ימין, לסירוגין. שניהם לחוצים = הכד נרגע',
      pour: 'החזיקו מימין: מטים את הכד. מלא עד השפה? "הורידו"',
      wick: 'גררו רצועה מן הבגד הבלוי ימינה, עד המסגרת: כך תגיע לשמן',
      light: 'הקישו על הפתילה: הדליקו',
      juggle: D.best >= D.torches && D.torches < D.cap ? 'יפה! "עוד אבוקה" — או "דיה"' : 'אגודל מונח = יד מוכנה. החליקו למעלה: ארוך = גבוה, לצד = ליד השנייה',
    }[D.phase] || '';
  },
  law: (D) => (D.phase === 'juggle' ? 'היה נוטל שמונה אבוקות של אור, ואין נוגעות זו בזו (סוכה נג, א)' : 'מבלאי מכנסי כהנים ומהמייניהן היו מפקיעין, ובהן היו מדליקין (סוכה ה, ג)'),
  draw(A, D, S) {
    if (!(S.at7 && D.phase === 'climb')) A.rr(0, 0, A.W, A.H, 0, S.cup9 ? 'rgba(6,8,22,.12)' : 'rgba(6,8,22,.55)');
    if (S.at7 && D.phase === 'climb') {   // (he and his ladder are in the world; here only how far he is, and the oil that spills)
      const x = A.W - 40, y0 = 190, y1 = A.H - 190; A.rr(x - 6, y0, 12, y1 - y0, 6, 'rgba(255,240,200,.25)'); A.rr(x - 6, y1 - (y1 - y0) * S.y7, 12, (y1 - y0) * S.y7, 6, '#E9C46A'); A.disc(x, y0 - 14, 12, '#D9B24A', '#FFE27A', 2);
      if (Math.abs(D.sw) > SH.SLIP[D.lv] * 0.8) { const q = S.jar7.position, s = A.scr(q.x, q.y - 1, q.z); if (s) for (let i = 0; i < 3; i++) A.disc(s.x, s.y + 20 + ((A.t * 90 + i * 14) % 40), 3, '#E0C060'); }
      return;
    }
    if (D.phase === 'climb') {
      const x = A.W / 2, top = 170, bot = A.H - 40, n = D.rungs, step = (bot - top) / n;
      A.seg({ x: x - 50, y: top }, { x: x - 50, y: bot }, '#8A6A3A', 8); A.seg({ x: x + 50, y: top }, { x: x + 50, y: bot }, '#8A6A3A', 8);
      for (let i = 0; i <= n; i++) A.seg({ x: x - 50, y: bot - i * step }, { x: x + 50, y: bot - i * step }, i <= D.rung ? '#C9A060' : '#6A4A2A', 6);
      const y = bot - D.rung * step - 20; A.text('🧒', x, y, { px: 44 });
      const jx = x + 70 + 60 * Math.sin(D.sw), jy = y + 30 * Math.cos(D.sw) - 20; A.seg({ x: x + 40, y: y - 10 }, { x: jx, y: jy }, 'rgba(255,240,200,.6)', 2); A.text('🏺', jx, jy, { px: 34 });
      if (Math.abs(D.sw) > SH.SLIP[D.lv] * 0.8) for (let i = 0; i < 3; i++) A.disc(jx, jy + 20 + ((A.t * 90 + i * 14) % 40), 3, '#E0C060');
      flame(A, x, top - 30, 0.2); A.disc(x, top - 14, 18, '#D9B24A', '#FFE27A', 3);
      return;
    }
    const c = cupAt(A);
    if (S.cup9 && D.phase !== 'juggle') { cupUi(A, D, S); return; }
    if (D.phase !== 'juggle') A.rr(c.x - 70, c.y - 30, 140, 70, 30, '#D9B24A', '#FFE27A', 4);
    const lvl = D.phase === 'pour' ? D.cup : 1; if (D.phase !== 'juggle') A.rr(c.x - 62, c.y + 32 - 56 * clamp(lvl, 0, 1), 124, 56 * clamp(lvl, 0, 1), Math.min(20, 28 * clamp(lvl, 0, 1)), 'rgba(200,170,40,.9)');
    if (D.phase === 'pour') {
      if (A.has('tilt')) { A.text('🏺', c.x + 90, c.y - 60, { px: 50 }); A.seg({ x: c.x + 70, y: c.y - 46 }, { x: c.x + 20, y: c.y }, 'rgba(220,190,60,.9)', 5); } else A.text('🏺', c.x + 110, c.y - 40, { px: 50 });
      if (D.overs && D.cup >= 1) for (let i = 0; i < 4; i++) A.disc(c.x - 70 + i * 4, c.y + 40 + ((A.t * 60 + i * 12) % 60), 3, '#E0C060');
      S.lift = bigBtn(A, A.left().x, A.left().y, '🤚', 'הורידו', D.cup > 0.5);
      return;
    }
    if (D.phase === 'wick') {
      A.rr(30, A.H / 2 - 60, A.W * 0.3, 180, 14, '#E8E0D0', '#A09080', 3); for (let i = 0; i < 6; i++) A.seg({ x: 40, y: A.H / 2 - 40 + i * 28 }, { x: 30 + A.W * 0.3 - 10, y: A.H / 2 - 40 + i * 28 }, 'rgba(150,140,120,.6)', 2);
      A.text('בלאי מכנסי כהנים', 30 + A.W * 0.15, A.H / 2 + 136, { px: 14 });
      const f = A.has('strip'); if (f) { A.seg({ x: f.x0, y: f.y0 }, { x: Math.max(f.x0, f.x), y: f.y0 }, '#F4EEDD', 10); }
      A.seg({ x: c.x - 30, y: c.y - 30 }, { x: c.x - 30, y: c.y + 30 }, 'rgba(255,255,255,.15)', 1);
      return;
    }
    if ((D.lit && D.phase !== 'juggle') || D.phase === 'light') {
      A.seg({ x: c.x, y: c.y - 10 }, { x: c.x, y: c.y - 40 }, '#F4EEDD', 6);
      if (D.lit) flame(A, c.x, c.y - 40, 0.9); else S.wick = bigBtn(A, A.right().x, A.right().y, '🔥', 'הדליקו');
    }
    if (D.phase === 'juggle') {
      if (S.avu9) { for (const h of ['L', 'R']) { const q = A.hx9 && A.hx9[h]; if (q) A.disc(q.x, q.y, 34, null, A.has('h' + h) ? '#FFD24A' : 'rgba(255,235,190,.35)', A.has('h' + h) ? 4 : 2); } S.more = D.best >= D.torches && D.torches < D.cap && !D.floor ? bigBtn(A, A.W - 90, 200, '🔥', 'עוד אבוקה', true, 34) : null; S.enough = bigBtn(A, 90, 200, '🎶', 'דיה', false, 30); return; }
      const hx = { L: A.W * (S.cup9 ? 0.3 : 0.22), R: A.W * (S.cup9 ? 0.7 : 0.78) }, hy = A.H - 120;
      for (const h of ['L', 'R']) { A.disc(hx[h], hy, 46, A.has('h' + h) ? 'rgba(255,220,150,.35)' : 'rgba(255,255,255,.08)', 'rgba(255,235,190,.6)', 2); for (let i = 0; i < D.hands[h]; i++) { const x = hx[h] - 12 + i * 12; A.seg({ x, y: hy + 26 }, { x, y: hy - 14 }, '#5A3A1E', 6); flame(A, x, hy - 20, 0.4, { ph: i }); } }
      for (const a of D.air) { const q = a.t / a.T, x = hx[a.from] + (hx[a.to] - hx[a.from]) * q, y = hy - 4 * q * (1 - q) * (50 + a.h * (hy - 200)); /* (the highest throw peaks under the hint bar) */ flame(A, x, y, 0.5, { ph: q * 9 }); A.seg({ x, y }, { x, y: y + 26 }, '#6A4A2A', 4); }
      for (let i = 0; i < D.floor; i++) { A.seg({ x: A.W / 2 - 40 + i * 30, y: A.H - 60 }, { x: A.W / 2 - 14 + i * 30, y: A.H - 50 }, '#6A4A2A', 5); flame(A, A.W / 2 - 40 + i * 30, A.H - 62, 0.15); }
      S.more = D.best >= D.torches && D.torches < D.cap && !D.floor ? bigBtn(A, A.W - 90, 200, '🔥', 'עוד אבוקה', true, 34) : null;
      S.enough = bigBtn(A, 90, 200, '🎶', 'דיה', false, 30);
    }
  },
});

/* ───────── ט הפרים ───────── */
// the round table seen at a slant: the 24 tablets on an ellipse under the hint bar (build 164, the probe: on a circle of H·0.36 round
// H/2+30 the top tablets lay under the law and the hint, and the days' flags on the ring)
const TB = (A) => { if (A.tab3) { const c = A.tab3.c(), t = A.tab3.at(0), r = A.tab3.at(6); return { cx: c.x, cy: c.y, rx: r.x - c.x, ry: c.y - t.y }; } const ry = (A.H - 210) / 2; return { cx: A.W / 2, cy: 190 + ry, rx: Math.min(A.W * 0.38, 340), ry }; };   // (the top row under the pops' line, y 164)
const tabAt = (A, i) => { if (A.tab3) return A.tab3.at(i); const T = TB(A), a = -Math.PI / 2 + (i * Math.PI * 2) / 24; return { x: T.cx + T.rx * Math.cos(a), y: T.cy + T.ry * Math.sin(a), a }; };
const sectorOf = (A, f) => { if (A.tab3) return A.tab3.sector(f); const T = TB(A); let a = Math.atan2((f.y - T.cy) / T.ry, (f.x - T.cx) / T.rx) + Math.PI / 2; if (a < 0) a += Math.PI * 2; return Math.round(a / (Math.PI * 2 / 24)) % 24; };
const TOK = { bull: '🐂', ram: '🐏', goat: '🐐', lamb: '🐑' };
const dayX = (A, d) => A.W / 2 + (d - 4) * Math.min(80, (A.W - 120) / 8);
export const PARIM_ACT = stationAct({
  teach(A, D) {
    const c = TB(A);
    if (D.phase === 'flag') return [{ x: dayX(A, D.day), y: c.cy + 14 }, { x: dayX(A, 7), y: c.cy + 14 }];
    if (D.phase === 'start') return idle(A) > (D.lv === 1 ? 4 : 10) ? one(tabAt(A, D.plan.s0)) : null;
    if (D.phase === 'sow') return [tabAt(A, D.cur), tabAt(A, (D.cur + 2) % 24)];
    if (D.phase === 'lambs') { if (D.ri > 1 && idle(A) < 8) return null; const left = D.plan.rem.length - D.ri, due = D.pile + D.on[D.ri] > left ? 2 : 1; return pt(A.W * (D.on[D.ri] < due ? 0.86 : 0.14), A.H - 90); }
    if (D.phase === 'pais' || D.phase === 'one') return pt(A.W / 2, A.H - 90);
    return null;
  },
  k: 'parim', walk: 'לשכת הגזית · חול המועד',
  stand: { x: PR.x + 4, z: PR.z - 7 },   // (inside the Gazit: z + 5 stood in the court's north wall)
  model: (lv, n, X) => makeParim({ lv, n, day: feed164(X).day }),
  place: () => ({ x: PR.x, y: PR.y + 2, z: PR.z }),
  cam: () => (GOVA1 ? PARCAM(PR) : PR.cam),
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(PR.x + (GOVA1 ? -1.5 : 7), FL, PR.z - (GOVA1 ? 4 : 2)); if (GOVA1) S.men9 = parimTable(A, S, PR); },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); },
  claim(f, A, D, S) {
    if (D.phase === 'flag') { for (let d = D.day; d <= 7; d++) if (Math.hypot(f.x - dayX(A, d), f.y - TB(A).cy) < 32) { D.flag(d); A.snd('pop'); return null; } if (Math.hypot(f.x - dayX(A, 8), f.y - TB(A).cy) < 32) { D.flag(0); A.snd('pop'); } return null; }
    const tab = () => { for (let i = 0; i < 24; i++) { const p = tabAt(A, i); if (Math.hypot(f.x - p.x, f.y - p.y) < 26) return i; } return -1; };
    if (D.phase === 'pair') { const i = tab(); if (i >= 0) { D.pick2(i); A.snd('pop'); } return null; }
    if (D.phase === 'start') { const i = tab(); if (i >= 0) { const r = D.begin(i); A.snd(r === 'ok' ? 'chime' : 'thud'); if (r === 'ok') return 'sow'; } return null; }
    if (D.phase === 'sow') return 'sow';
    if (D.phase === 'lambs') { if (f.x > A.W / 2) { const r = D.lamb(); A.snd(r === 'ok' ? 'pop' : 'ui'); } else { const r = D.next(); A.snd(r === 'crowd' ? 'thud' : 'ui'); } return null; }
    if (D.phase === 'pais') { D.finger(); A.snd('ui'); return null; }
    if (D.phase === 'one') { D.offer(); A.snd('chime'); return null; }
    return null;
  },
  move(f, A, D) { if (f.role === 'sow' && D.phase === 'sow' && sectorOf(A, f) === D.cur) { D.sow(); A.snd('pop'); A.buzz(8); } },
  on: {
    repel(e, A) { A.buzz(25); A.pop(A.W / 2, A.H - 84, 'הלוחית הזאת הקריבה פר אתמול: האסימון מחליק הלאה', '#FFC0A0'); },
    skip(e, A) { A.buzz(20); A.pop(A.W / 2, A.H - 84, 'חוזרין חלילה: מן הלוחית שאחרי הפר האחרון של אתמול', '#FFE9C0'); },
    lambsStart(e, A) { A.pop(A.W / 2, A.H - 84, 'הכבשים: לנותרות, שניים שניים לראשונות, ואחר כך אחד אחד'); },
    raise(e, A, D, S) { S.raise = { i: e.i, t: A.t }; A.buzz(25); A.pop(A.W / 2, A.H - 84, '✋ לוחית אחרונה מרימה יד: לא יישאר לה כבש', '#FFC0A0'); },
    crowd(e, A) { A.buzz(20); A.pop(A.W / 2, A.H - 84, 'הכבשים צפופים: לזו מגיעים שניים', '#FFE9C0'); },
    dayDone(e, A) { A.snd('fanfare'); },
    day(e, A) { A.pop(A.W / 2, A.H - 58, `היום ה${['', 'ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי'][e.d] || ''} של החג`); },
    myBull(e, A) { A.snd('starPop'); A.pop(A.W / 2, A.H - 34, 'פר הגיע אל המשמר שלך!'); },
    flagHit(e, A) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'הדגל עמד ביום הנכון'); },
    flagMiss(e, A) { A.pop(A.W / 2, A.H - 84, e.d ? `הפר הגיע ביום ה${['', 'ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי'][e.d]}` : 'בחג הזה לא הגיע אליך פר', '#FFE9C0'); },
    grooves(e, A, D, S, X) { A.pop(A.W / 2, A.H - 58, 'הביטו בחריצים: לכולן שלושה, ולשתיים שניים'); sparks(X, PR, PR.y + 2, 30); },
    count(e, A) { A.pop(A.W / 2, A.H - 84, `הממונה מונה... ${MISHMAROT[e.i]}`); },
    oneBull(e, A) { A.pop(A.W / 2, A.H - 84, 'פר אחד, איל אחד, שבעה כבשים. העזרה שקטה'); },
  },
  snapAt: ['dayDone', 'flagged', 'pinned'],
  hint(D) {
    return {
      flag: 'נעצו את דגל המשמר שלכם: באיזה יום יגיע אליכם פר?',
      pair: 'ומי שתי המשמרות שיקבלו פר רק פעמיים? הקישו על שתי לוחיות',
      start: D.lv < 3 ? 'הקישו על הלוחית שאחרי הפר האחרון של אתמול' : 'זכרו מי הקריב אתמול, והקישו על הלוחית שאחריו',
      sow: 'סובבו את היד סביב השולחן: אסימון לכל לוחית',
      lambs: 'ימין: כבש על הלוחית המאירה · שמאל: הלאה',
      pais: 'בשמיני חזרו לפייס: הקישו, והוציאו אצבע',
      one: 'הקישו: הפר האחד',
    }[D.phase] || '';
  },
  law: (D) => (D.day === 8 ? 'בשמיני חזרו לפייס כברגלים (סוכה ה, ו)' : 'מי שהקריב פרים היום לא יקריב למחר, אלא חוזרין חלילה (סוכה נה, ב)'),
  draw(A, D, S) {
    const { cx, cy, ry } = TB(A), R = ry * 0.8;
    if (D.phase === 'pais' || D.phase === 'one') { A.rr(0, 0, A.W, A.H, 0, 'rgba(10,10,20,.35)'); for (let i = 0; i < 12; i++) A.text('☝', cx - 220 + i * 40, cy, { px: 26, c: D.chosen === ((i * 2) % 24) ? '#FFD24A' : '#FFF6E0' }); if (D.phase === 'one') A.text('🐂', cx, cy - 90, { px: 60 }); return; }
    if (A.tab3) {   // (the table, its tablets and its figures stand in the world itself: parim9.js)
      const f = A.has('sow'); if (f) A.disc(f.x, f.y, 22, null, 'rgba(255,226,140,.9)', 4);
      { const i = D.phase === 'sow' ? D.cur : D.phase === 'lambs' ? D.lambAt() : -1; if (i >= 0 && MISHMAROT[i]) { const y0 = D.phase === 'sow' ? cy + ry * 0.42 : cy + ry * 0.42; A.rr(cx - 74, y0 - 19, 148, 38, 14, i === D.mine ? 'rgba(200,134,10,.95)' : 'rgba(30,20,10,.86)', '#E9C46A', 2); A.text(MISHMAROT[i], cx, y0, { px: 24 }); } }   /* (bodkim 20: the watch whose turn it is, large; the names on the tablets are small) */
      if (D.phase === 'flag') for (let d = D.day; d <= 8; d++) { A.disc(dayX(A, d), cy, 28, 'rgba(120,90,50,.95)', '#E9C46A', 3); A.text(d === 8 ? '—' : 'אבגדהוז'[d - 1], dayX(A, d), cy, { px: 20 }); }
      return;
    }
    const T7 = TNUOT ? TB(A) : null; if (T7) table(A, cx, cy, T7.rx + 42, ry + 30); else A.disc(cx, cy, R * 0.72, 'rgba(150,140,120,.85)', '#5A5040', 4);   // ── tzevet-7 ── (one round table that carries all the tablets)
    const y = D.plan ? D.yesterday() : [], show = D.lv < 3;
    for (let i = 0; i < 24; i++) {
      const p = tabAt(A, i), b = D.board ? D.board[i] : null;
      const glow = D.phase === 'lambs' && D.lambAt() === i, mine = i === D.mine, pin = D.pair.includes(i);
      if (T7) tablet(A, p.x, p.y, 46, 32, { glow, dark: show && y.includes(i) && D.phase === 'start', line: mine ? '#E0A020' : pin ? '#4A90E0' : 'rgba(90,76,50,.7)', lw: mine || pin ? 4 : 1.5 });
      else A.rr(p.x - 22, p.y - 16, 44, 32, 6, glow ? 'rgba(255,230,150,.95)' : show && y.includes(i) && D.phase === 'start' ? 'rgba(200,180,130,.95)' : 'rgba(215,208,190,.95)', mine ? '#FFD24A' : pin ? '#7AB8FF' : '#6A6050', mine || pin ? 4 : 2);
      for (let g = 0; g < D.grooves[i]; g++) A.seg({ x: p.x - 14 + g * 6, y: p.y + 6 }, { x: p.x - 14 + g * 6, y: p.y + 13 }, '#4A4030', 2);
      A.text(MISHMAROT[i], p.x, p.y - 5, { px: 9, c: '#3A3020', stroke: false });
      if (b) { const ks = [...Array(b.bull).fill('bull'), ...Array(b.ram).fill('ram'), ...Array(b.goat).fill('goat'), ...Array(b.lamb).fill('lamb')]; ks.forEach((k, j) => A.text(TOK[k], p.x + (cx - p.x) * 0.24 + j * 14 - (ks.length - 1) * 7, p.y + (cy - p.y) * 0.3, { px: k === 'bull' ? 22 : 16, stroke: false })); }
      if (S.raise && S.raise.i === i && A.t - S.raise.t < 2.4) { const w = 4 * Math.sin(A.t * 14); A.rr(p.x - 25 + w, p.y - 19, 50, 38, 8, null, 'rgba(255,200,120,' + (0.5 + 0.5 * Math.sin(A.t * 10)).toFixed(2) + ')', 3); A.text('✋', p.x + 18 + w, p.y - 20 - 6 * Math.sin(A.t * 10), { px: 22 }); }   // (rule 67 r1, Gemini: the tablet itself rocks and glows, inviting the lamb back)
    }
    if (D.mine != null) { const p = tabAt(A, D.mine); A.text('🚩', p.x + 20, p.y - 22, { px: 18 }); }
    if (D.phase === 'sow') { const left = D.plan.singles.slice(D.k); left.forEach((k, j) => A.text(TOK[k], cx - (left.length - 1) * 9 + j * 18, cy, { px: k === 'bull' ? 22 : 18, stroke: false })); const f = A.has('sow'); if (f) A.text('✋', f.x, f.y, { px: 30 }); }
    if (D.phase === 'lambs') for (let j = 0; j < D.pile; j++) A.text('🐑', cx - 60 + (j % 7) * 20, cy - 14 + Math.floor(j / 7) * 24, { px: 18, stroke: false });
    if (D.phase === 'flag') { for (let d = D.day; d <= 8; d++) { A.disc(dayX(A, d), cy, 28, 'rgba(120,90,50,.9)', '#E9C46A', 3); A.text(d === 8 ? '—' : 'אבגדהוז'[d - 1], dayX(A, d), cy, { px: 20 }); } }
  },
});

/* ───────── י פסח שני ───────── */
const S72 = PH9 && TNUOT;
const thing9 = (A, S) => { const q = S72 && S && S.q7 && S.q7[0] ? (S.thg9 ? S.thg9.at() : A.scr(P2.gate.x + 3.7, NASHIM + 2.15, 1.8)) : null; return q || { x: A.W / 2 + 70, y: A.H / 2 + 34 }; };   // (bodkim 20: between the two men, where he holds it out; it lay on his face)
const THING = { dust: '📜', sprinkled: '💧', knot: '🪢', splint: '🦯', third: '💧', mikveh: '🌊' };
const LENS = { dust: 'אבק הדרך וחותם: בזריחה עמד מעבר למודיעים', sprinkled: 'הוזה בשלישי ובשביעי', knot: 'תווית חבורה: כבר אכל את הפסח הראשון', splint: 'רגל חבושה: נאנס', third: 'הוזה רק בשלישי: עדיין טמא', mikveh: 'טבל לפני ימים אחדים' };
const say9 = (A, S, text, bad) => { S.msg9 = { text, bad, t: A.t }; };   // (bodkim 20: one short line on a dark band, and it stays till he goes on)
/** (bodkim 20) the one company in the court: four kohanim in a row to the altar, the golden bowl goes from hand to hand, and the man of the far road with his lamb
 *  at the row's end. They were four little pictures standing beside real people twice their size. */
/** (bodkim 20) what the man at the gate carries is on him: the sealed sherd in his hand, the company's tag on his belt, the bound leg and the staff, the ash-water flask, the wet cloth */
function things9(A, S, D0) {
  const T = THREE7, std = (c, r = 0.9, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), M = {}, w = new T.Vector3(), H = { R: new T.Vector3(), L: new T.Vector3() }; let kind = null;
  const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }, grp = (k, f) => { const g = new T.Group(); f(g); if (k !== 'splint') g.scale.setScalar(k === 'knot' ? 1.7 : 1.35); g.visible = false; A.G.add(g); M[k] = g; };
  grp('dust', (g) => { add(g, new T.CylinderGeometry(0.3, 0.27, 0.05, 9).rotateX(Math.PI / 2), std('#B87A4A')); add(g, new T.CylinderGeometry(0.13, 0.13, 0.05, 16).rotateX(Math.PI / 2), std('#7A2A1E', 0.6), 0, 0, 0.04); add(g, new T.TorusGeometry(0.09, 0.015, 6, 18), std('#C8553A', 0.6), 0, 0, 0.07); });
  grp('knot', (g) => { add(g, new T.BoxGeometry(0.42, 0.28, 0.04), std('#E6D3A2')); for (const y of [0.05, -0.05]) add(g, new T.BoxGeometry(0.28, 0.025, 0.012), std('#4A2A12'), 0, y, 0.025); add(g, new T.TorusGeometry(0.06, 0.015, 6, 14), std('#8A5A2A'), 0, 0.18, 0); });
  grp('splint', (g) => { for (let i = 0; i < 6; i++) add(g, new T.CylinderGeometry(0.2 - i * 0.004, 0.2, 0.12, 14), std(i % 2 ? '#F4EEDD' : '#DCD2BA'), 0, 0.35 + i * 0.13, 0); for (const s of [-1, 1]) add(g, new T.BoxGeometry(0.06, 0.95, 0.05), std('#8A5A30'), s * 0.21, 0.68, 0); });
  for (const k of ['sprinkled', 'third']) grp(k, (g) => { add(g, new T.LatheGeometry([[0, -0.26], [0.16, -0.24], [0.2, -0.05], [0.1, 0.12], [0.07, 0.22], [0.1, 0.27]].map((p) => new T.Vector2(...p)), 18), std('#A8683C')); for (let i = 0; i < 6; i++) { const s = add(g, new T.CylinderGeometry(0.012, 0.012, 0.42, 5), std('#6E7B3A'), 0.02 * (i - 2.5), 0.42, 0.02 * (i % 3 - 1)); s.rotation.z = 0.1 * (2.5 - i); } });
  grp('mikveh', (g) => { for (let i = 0; i < 4; i++) add(g, new T.BoxGeometry(0.56 - i * 0.02, 0.07, 0.34), std(i % 2 ? '#F6F1E4' : '#DDE6EC'), 0, i * 0.07 - 0.1, 0); });
  const staff = new T.Mesh(new T.CylinderGeometry(0.035, 0.045, 3.1, 8), std('#6E4A26')); staff.castShadow = true; staff.visible = false; A.G.add(staff);
  const at = (k, f, r, y) => { const s = Math.sin(k.rotation.y), c = Math.cos(k.rotation.y); return w.set(k.position.x + s * f - c * r, k.position.y + y, k.position.z + c * f + s * r); };
  const F = (dt, D) => {
    const q = D.phase === 'gate' ? S.q7.find((o) => o.i === D.gi) : null, t = q ? D.who().thing : null; for (const k in M) M[k].visible = k === t; staff.visible = t === 'splint'; kind = t; for (const o of S.q7) if (o !== q) o.root.userData.dmutReach = null; if (!q) return; const k = q.root, g = M[t], hold = t !== 'knot' && t !== 'splint';
    k.userData.dmutReach = () => (t === 'knot' ? null : H); if (hold) { at(k, 0.72, -0.05, 2.05 + 0.03 * Math.sin(A.t * 2)); g.position.copy(w); g.rotation.set(0, k.rotation.y - 0.5, 0); at(k, 0.6, 0.24, 1.96); H.R.copy(w); at(k, 0.6, -0.3, 1.96); H.L.copy(w); }
    else if (t === 'knot') { at(k, 0.5, -0.12, 1.78); g.position.copy(w); g.rotation.set(0.1, k.rotation.y - 0.35, 0.06 * Math.sin(A.t * 2)); }
    else { at(k, 0.16, -0.26, 0); g.position.copy(w); g.rotation.set(0, k.rotation.y, 0); at(k, 0.5, 0.42, 1.5); staff.position.copy(w); at(k, 0.46, 0.4, 2.2); H.R.copy(w); at(k, 0.44, 0.3, 1.95); H.L.copy(w); }
  };
  F.at = () => { const g = M[kind]; return g ? A.scr(g.position.x, g.position.y + (kind === 'splint' ? 0.7 : 0), g.position.z) : A.scr(P2.gate.x + 3.7, NASHIM + 2.15, 1.8); }; return F;
}
const KAT = { x: -14, z: 17 }, KATCAM = { eye: [KAT.x - 0.6, FL + 5.2, KAT.z + 14.5], aim: [KAT.x + 0.2, FL + 2.4, KAT.z] };
function katMen(A) {
  const T = THREE7, G = new T.Group(); A.G.add(G); const M7 = [0, 1, 2, 3].map((i) => { const k = kohenMesh(A, { id: ['kohen-shura', 'kohen-tzair-kehe', 'kohen-memune', 'kohen-shura'][i] }), H = { R: new T.Vector3(), L: new T.Vector3(), on: false }; k.position.set(KAT.x + 1.6 - i * 2.1, FL, KAT.z); k.userData.own7 = true; k.userData.dmutAct = 'idle'; k.userData.dmutReach = () => (H.on ? H : null); return { k, H }; });
  const far = kohenMesh(A, { robe: '#8A6A3A', id: 'ole-regel' }); far.position.set(KAT.x + 4.4, FL, KAT.z + 0.4); far.rotation.y = -1.2; far.userData.own7 = true; far.userData.dmutAct = 'idle'; const lamb = lambMesh(A); lamb.position.set(KAT.x + 5.6, FL, KAT.z + 1.4); lamb.rotation.y = -0.6;
  const gold = new T.MeshStandardMaterial({ color: '#E6B94A', metalness: 0.85, roughness: 0.3, side: T.DoubleSide }), b = new T.Group(); b.add(new T.Mesh(new T.LatheGeometry([[0, -0.3], [0.06, -0.26], [0.2, -0.08], [0.27, 0.1], [0.28, 0.16]].map((p) => new T.Vector2(...p)), 24), gold)); A.G.add(b); const to = new T.Vector3(), all = [...M7.map((m) => m.k), far, lamb, b];
  return (dt, D) => {
    const on = D.phase === 'kat' || (D.done && D.passes > 0); for (const o of all) o.visible = on; if (!on) return; const h = Math.min(3, D.passes), m = M7[h], nx = M7[h + 1]; to.set(m.k.position.x - (nx ? 0.45 : 0.75), FL + 2.05 + 0.03 * Math.sin(A.t * 2), KAT.z + 0.5); b.position.lerp(to, b.position.y < FL ? 1 : Math.min(1, dt * 4));
    M7.forEach((q, i) => { const near = Math.abs(b.position.x - q.k.position.x) < 1.35, a = i <= h ? -0.9 : 0.9; q.k.rotation.y += (a - q.k.rotation.y) * Math.min(1, dt * 4); q.H.on = near; const s = i <= h ? 1 : -1; q.H.R.set(b.position.x + 0.2 * s, b.position.y - 0.04, b.position.z - 0.18 * s); q.H.L.set(b.position.x + 0.12 * s, b.position.y - 0.06, b.position.z + 0.24 * s); });
  };
}
const SPOT = { tzli: '🍖', chametz: '🍞', matza: '🫓', hallel: '🎶', maror: '🥬', guests: '👥', lamp: '🪔' };
const spotAt = (A, i) => ({ x: A.W * 0.56 + (i % 4) * A.W * 0.1, y: A.H / 2 - 5 + Math.floor(i / 4) * 80 });
export const PESACH2_ACT = stationAct({
  teach(A, D, S) {
    if (D.phase === 'gate') { if (!D.looked.includes(D.line[D.gi])) return one(thing9(A, S)); if (!(S.err9 && idle(A) > 3) && idle(A) < 40) return null; const v = D.who().v; return v === 'in' ? one(A.right()) : v === 'out' ? one(A.left()) : S72 ? pt(A.left().x, 148) : pt(A.W / 2, A.H - 70); }
    if (D.phase === 'houses') { if (idle(A) < 8) return null; const i = D.spots.findIndex((s) => s.kind === 'diff' && !s.found); return i < 0 ? null : one(spotAt(A, i)); }
    if (D.phase === 'kat') return pt(A.W * 0.75, A.H - 90);
    return null;
  },
  noLaw: (D) => S72 && D.phase !== 'houses',   // (on a phone the law, the hint and his story lay one on the other: the law comes with the houses)
  k: 'pesach2', walk: 'שער עזרת הנשים · י"ד באייר',
  stand: { x: P2.gate.x + 5, z: P2.gate.z },
  model: (lv, n) => makePesach2({ lv, n }),
  place: () => ({ x: P2.gate.x, y: NASHIM + 2, z: P2.gate.z }),
  cam: () => (S72 ? { eye: [P2.gate.x + 6.4, NASHIM + 4.4, 14.6], aim: [P2.gate.x + 4.4, NASHIM + 2.35, 1.2] } : P2.cam),
  build(A, D, S) {
    S.k = kohenMesh(A); S.k.position.set(P2.gate.x + 2, NASHIM, P2.gate.z + 2); if (GOVA1 && TNUOT) S.kat9 = katMen(A);
    // ── tzevet-9 ── the line of those who were far away, themselves: the first one before the kohen, the rest behind him; who was judged walks off, and the next comes up
    if (TNUOT) { const IDS = ['ole-regel', 'ole-regel-zaken', 'ole-regel-kehe']; S.q7 = (D.line || []).map((id, i) => { const k = kohenMesh(A, { robe: '#8A6A3A', id: IDS[i % 3] }); k.position.set(P2.gate.x + 6 + i * 3, NASHIM, P2.gate.z - 1 + i * 1.3); return { root: k, i }; }); if (S72) S.thg9 = things9(A, S, D); }
  },
  claim(f, A, D, S) {
    if (D.phase === 'gate') {
      if (((p) => Math.hypot(f.x - p.x, f.y - p.y))(thing9(A, S)) < 50) { D.look(); A.snd('ui'); return null; }
      const v = hitBtn(f, S.in) ? 'in' : hitBtn(f, S.out) ? 'out' : hitBtn(f, S.ask) ? 'ask' : null;
      if (v) { const r = D.judge(v); A.snd(r === 'next' || r === 'done' ? 'chime' : 'thud'); }
      return null;
    }
    if (D.phase === 'houses') { D.spots.forEach((s, i) => { const p = spotAt(A, i); if (!s.found && Math.hypot(f.x - p.x, f.y - p.y) < 34) { const r = D.spot(s.id); A.snd(r === 'diff' ? 'starPop' : 'ui'); } }); return null; }
    if (D.phase === 'kat') { if (f.x > A.W / 2) { D.pass(); A.snd('pop'); } return null; }
    return null;
  },
  frame(dt, A, D, S) { if (S.thg9) S.thg9(dt, D); if (S.kat9) S.kat9(dt, D); if (PH9 && (D.phase === 'kat' || D.done)) globalThis.__FREE10 = { t: performance.now(), box: [KAT.x - 9, KAT.z - 14, KAT.x + 12, KAT.z + 16] }; },
  on: {
    thing(e, A, D, S) { say9(A, S, LENS[e.thing]); },
    cross(e, A, D, S) { A.buzz(25); S.err9 = true; say9(A, S, `עוד לא. ${LENS[e.thing]}`, true); },
    machloket(e, A) { A.buzz(15); A.pop(A.W / 2, A.H - 84, 'רבי: עושה שני · רבי נתן: פטור. הממונה מכריע', '#FFE9C0'); },
    decided(e, A) { A.pop(A.W / 2, A.H - 84, 'הממונה: יעשה פסח שני (שתי הדעות בספר המקדש)'); },
    admit(e, A, D, S) { A.buzz(10); S.msg9 = null; S.err9 = false; },
    back(e, A, D, S) { S.msg9 = null; S.err9 = false; A.pop(A.W / 2, A.H - 84, 'לא היום'); },
    houses(e, A) { A.pop(A.W / 2, A.H - 84, 'מה בין ראשון לשני? מצאו בבית השני'); },
    both(e, A) { A.pop(A.W / 2, A.H - 84, 'זה וזה נאכלין צלי על מצה ומרורים', '#FFE9C0'); },
    notMishna(e, A) { A.pop(A.W / 2, A.H - 84, 'שונה למראה, אבל לא במשנה', '#FFE9C0'); },
    diff(e, A) { A.buzz(15); },
    kat(e, A, D, S, X) { A.pop(A.W / 2, A.H - 84, 'כת אחת, והעזרה כמעט ריקה'); if (S.kat9) try { X.shot(KATCAM.eye, KATCAM.aim, 0.05); } catch (er) { /* */ } else shot(X, { eye: [P2.cam.eye[0] - 30, P2.cam.eye[1], P2.cam.eye[2]], aim: [P2.gate.x - 40, NASHIM + 2, 0] }); },
    farMan(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'האיש מן הדרך הרחוקה, מאובק, עם הכבש שלו'); if (S.kat9) sparks(X, { x: KAT.x + 3, z: KAT.z }, FL + 2, 24); else sparks(X, P2.gate, NASHIM + 2, 24); },
  },
  snapAt: ['houses', 'kat'],
  hint(D) {
    if (D.phase === 'gate') return S72 ? (D.looked.includes(D.line[D.gi]) ? `הסיפור והחפץ מתאימים? ${D.lv === 3 ? 'ספק: "לממונה"' : 'החליטו'}` : 'הקישו על מה שהוא נושא') : `"${D.who().story}" — הקישו על מה שהוא נושא. ${D.lv === 3 ? 'ספק? "לממונה"' : ''}`;
    return { houses: 'בבית השני: מה שונה לפי המשנה?', kat: 'ימין: הבזיך עובר מיד ליד' }[D.phase] || '';
  },
  law: (D) => (D.phase === 'houses' ? 'הראשון אסור בבל יראה, והשני מצה וחמץ עמו בבית (פסחים ט, ג)' : 'שגג או נאנס ולא עשה את הראשון, יעשה את השני (פסחים ט, א)'),
  draw(A, D, S) {
    THIS7(S, D);
    if (D.phase === 'gate') {
      const t = D.who(), id = D.line[D.gi];
      if (S72) { const x = A.W / 2 + 40, y = 112, m = A.scr(P2.gate.x + 5.2, NASHIM + 3.7, 1), g = A.g; g.save(); g.fillStyle = 'rgba(250,240,220,.95)'; g.beginPath(); g.moveTo(m.x - 12, y + 16); g.lineTo(m.x + 12, y + 16); g.lineTo(m.x + 2, y + 34); g.fill(); g.restore(); A.rr(x - 190, y - 20, 380, 40, 18, 'rgba(250,240,220,.95)', '#8A6A3A', 2); A.text(t.story, x, y, { px: 17, c: '#3A2A10', stroke: false }); } else { A.rr(A.W / 2 - 200, 146, 400, 52, 20, 'rgba(250,240,220,.9)', '#8A6A3A', 2); A.text(t.story, A.W / 2, 172, { px: 18, c: '#3A2A10', stroke: false }); }
      if (!S.q7) A.text('🧔', A.W / 2 - 30, A.H / 2 + 44, { px: 80 }); if (!S.q7) if (t.thing === 'dust' || id === 'knot') A.disc(A.W / 2 - 30, A.H / 2 + 94, 40, 'rgba(180,150,100,.35)');
      if (S.msg9) { const w = Math.min(A.W - 260, 60 + S.msg9.text.length * 10.5), y = A.H - 30; A.rr(A.W / 2 - w / 2, y - 20, w, 40, 14, S.msg9.bad ? 'rgba(96,26,12,.94)' : 'rgba(24,18,12,.92)', '#E9C46A', 2); A.text(S.msg9.text, A.W / 2, y, { px: 18, c: '#FFF3D6' }); }
      if (S.thg9) { const p = thing9(A, S); A.disc(p.x, p.y, 27 + 3 * Math.sin(A.t * 4), D.looked.includes(id) ? null : 'rgba(255,240,190,.18)', D.looked.includes(id) ? 'rgba(233,196,106,.5)' : '#FFD24A', 3); } else { const p = thing9(A, S), r = S72 ? 30 : 40; A.disc(p.x, p.y, r, D.looked.includes(id) ? 'rgba(255,240,200,.85)' : 'rgba(255,255,255,.5)', '#E9C46A', 3); A.text(THING[t.thing], p.x, p.y, { px: r - 2, stroke: false }); }
      if (!S.q7) A.text(`${D.line.length - D.gi - 1 > 0 ? '🧍'.repeat(D.line.length - D.gi - 1) : ''}`, A.W / 2 + 200, A.H / 2 + 74, { px: 26, stroke: false });
      S.out = bigBtn(A, A.left().x, A.left().y, '✋', 'לא היום'); S.in = bigBtn(A, A.right().x, A.right().y, '🐑', 'היכנס');
      S.ask = D.lv === 3 ? bigBtn(A, S72 ? A.left().x : A.W / 2, S72 ? 148 : A.H - 70, '⚖', 'לממונה', false, 32) : null;
      return;
    }
    if (D.phase === 'houses' && OR && TMUNA) {   // ── tzevet-10 ── (two rooms, their lamps, their tables; olam/tnu-kupa.js)
      const w = A.W * 0.42, y0 = A.H / 2 - 65, a = K.room(A, A.W * 0.05, y0, w, 248, { window: 1 }), b = K.room(A, A.W * 0.53, y0, w, 248, { window: 1, who: D.lv === 3 ? ['ole-regel', 'isha-ola-regel', 'ole-regel-zaken', 'yeled-kehe', 'olat-regel', 'ole-regel-kehe'] : null });
      A.text('ליל פסח ראשון', A.W * 0.05 + w / 2, y0 + 17, { px: 15 }); A.text('ליל פסח שני', A.W * 0.53 + w / 2, y0 + 17, { px: 15 });
      ['tzli', 'matza', 'maror'].forEach((k, i) => K.dish(A, k, a.x + a.w * (0.2 + 0.3 * i), a.y - 11, 15)); if (D.lv === 3) A.text('🪔', A.W * 0.1, y0 + 66, { px: 30, stroke: false }); A.text('🎶', A.W * 0.05 + w * 0.8, y0 + 62 + 4 * Math.sin(A.t * 2), { px: 26, stroke: false });
      D.spots.forEach((q, i) => { const p = spotAt(A, i); A.disc(p.x, p.y, 27, 'rgba(255,240,205,.3)', q.found ? '#FFD24A' : 'rgba(233,196,106,.7)', q.found ? 5 : 2); if (q.id === 'hallel') { A.text('🎶', p.x, p.y, { px: 26, stroke: false }); A.seg({ x: p.x - 17, y: p.y + 17 }, { x: p.x + 17, y: p.y - 17 }, '#C0392B', 5); } else if (q.id === 'guests') A.text(SPOT.guests, p.x, p.y, { px: 30, stroke: false }); else K.dish(A, q.id, p.x, p.y, 17); }); void b;
      return;
    }
    if (D.phase === 'houses') {
      const w = A.W * 0.42;
      A.rr(A.W * 0.05, A.H / 2 - 65, w, 248, 16, 'rgba(90,60,30,.8)', '#E9C46A', 3); A.text('ליל פסח ראשון', A.W * 0.05 + w / 2, A.H / 2 - 48, { px: 15 });
      A.rr(A.W * 0.53, A.H / 2 - 65, w, 248, 16, 'rgba(90,60,30,.8)', '#E9C46A', 3); A.text('ליל פסח שני', A.W * 0.53 + w / 2, A.H / 2 - 48, { px: 15 });
      ['tzli', 'matza', 'maror', 'hallel'].forEach((k, i) => A.text(SPOT[k], A.W * 0.08 + (i % 4) * A.W * 0.1, A.H / 2 - 5, { px: 30, stroke: false }));
      if (D.lv === 3) A.text('🕯', A.W * 0.1, A.H / 2 + 75, { px: 26, stroke: false });
      for (let i = 0; i < 4; i++) A.text('🧑', A.W * 0.08 + i * 40 + 6 * Math.sin(A.t * 2 + i), A.H / 2 + 140, { px: 24, stroke: false });
      D.spots.forEach((s, i) => { if (s.id === 'hallel') return; const p = spotAt(A, i); A.text(SPOT[s.id], p.x, p.y, { px: 30, stroke: false }); if (s.found) A.disc(p.x, p.y, 30, null, '#FFD24A', 4); });
      { const i = D.spots.findIndex((s) => s.id === 'hallel'), p = spotAt(A, i); A.text('🤫', p.x, p.y, { px: 28, stroke: false }); if (D.spots[i].found) A.disc(p.x, p.y, 30, null, '#FFD24A', 4); }
      for (let i = 0; i < (D.lv === 3 ? 6 : 4); i++) A.text('🧑', A.W * 0.56 + i * 36 + 6 * Math.sin(A.t * 1.7 + i * 2), A.H / 2 + 140, { px: 24, stroke: false });
      return;
    }
    if (D.phase === 'kat' && S.kat9) return;
    if (D.phase === 'kat') { A.text('🧔🐑', A.W / 2 - 120, A.H / 2 + 30, { px: 48 }); for (let i = 0; i < 4; i++) A.text('🧑', A.W / 2 + i * 60, A.H / 2 + 40, { px: 34 }); A.disc(A.W / 2 + 60 * Math.min(3, D.passes), A.H / 2 - 20, 16, '#D9B24A', '#FFE27A', 3); }
  },
});

/* ───────── יא שלוש הקופות ───────── */
const bigAt = (A, b) => (A.box9 ? A.box9.big(b) : { x: A.W / 2 + (b - 1) * Math.min(220, A.W * 0.26), y: A.H < 480 ? 152 : 230 });
const smallAt = (A, k) => (A.box9 ? A.box9.small(k) : { x: A.W / 2 + (k - 1) * Math.min(150, A.W * 0.18), y: A.H < 480 ? A.H - 64 : A.H - 140 });
const SLOT = typeof innerHeight === 'number' && innerHeight < 480 && GOVA1 && OR && TMUNA ? { floor: { x: 0.68, y: 0.84 }, niche: { x: 0.84, y: 0.47 }, peg: { x: 0.62, y: 0.47 } } : { floor: { x: 0.72, y: 0.78 }, niche: { x: 0.72, y: 0.43 }, peg: OR && TMUNA ? { x: 0.555, y: 0.35 } : { x: 0.9, y: 0.5 } };   // ── tzevet-10 ── (the peg hung before the pilgrims' faces: now on the bare wall)
const slotRect = (A, k) => ({ x: A.W * SLOT[k].x - 60, y: A.H * SLOT[k].y - 40, w: 120, h: 80 });
const rollAt = (A, i) => (A.box9 ? A.box9.roll(Math.min(4, i)) : { x: 60 + i * 26, y: A.H - 40 });
const itemAt = (A, i) => ({ x: A.W * 0.28 + (i % 2 ? 36 : -36), y: 170 + Math.floor(i / 2) * Math.min(70, (A.H - 230) / 3) });   // (two by two on the body: one above the other they lay on each other)
// ── tzevet-10 ── he stands on the chamber's floor, as tall as the men beside him, and each thing is where a man wears it
const GUF = (A) => ({ x: A.W * 0.28, y: A.H < 480 ? A.H * 0.95 : A.H * 0.9, h: A.H < 480 ? 236 : Math.max(270, A.H * 0.6) }), ON = { tefillin: [-0.05, -0.95], amulet: [0.05, -0.74], tunic: [-0.1, -0.56], hem: [0.1, -0.34], shoe: [-0.07, -0.05], sandal: [0.07, -0.05] };
const guf9 = (A) => { if (!A.tor9) return GUF(A); const p = A.tor9.position, a = A.scr(p.x, p.y, p.z), b = A.scr(p.x, p.y + 3.5, p.z); return { x: a.x, y: a.y, h: a.y - b.y }; };
const wornAt = (A, i, id) => { if (!(OR && TMUNA) || !ON[id]) return itemAt(A, i); const b = guf9(A); return { x: b.x + ON[id][0] * b.h, y: b.y + ON[id][1] * b.h }; };
const ITEM = { sandal: '🩴', shoe: '👞', tefillin: '📦', amulet: '🧿', hem: '🧥', tunic: '👕' };
const ROADV = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] };
const coinAt = (A, kind, i) => ({ x: 60 + (i % 6) * 34, y: A.H / 2 + (kind === 'dinar' ? -40 : 40) + Math.floor(i / 6) * 30 });
const panAt = (A) => ({ x: A.W * 0.62, y: A.H / 2 + 50 });   // (the beam and its pans under the hint bar)
const floor9 = (A, KU9) => { try { const y = A.ground(KU9.lishka.x + 2.4, KU9.lishka.z + 2.6); if (Number.isFinite(y)) return y; } catch (e) { /* */ } return NASHIM; };
const TOR9 = (y) => ({ eye: [KU.lishka.x + 3.7, y + 3.4, KU.lishka.z + 13], aim: [KU.lishka.x + 4.4, y + 2.35, KU.lishka.z + 2.6] });   // (bodkim 20: the man who is stripped of suspicion is the torem himself, near; a second, drawn man stood before him)
export const KUPOT_ACT = stationAct({
  teach(A, D, S) {
    const c = { x: A.W / 2, y: A.H / 2 + 40 };
    if (D.phase === 'karoz') { const r = D.roads.find((q) => !D.sent.includes(q)); if (!r) return null; const v = ROADV[r]; return [c, { x: c.x + v[0] * 170, y: c.y + v[1] * 90 }]; }
    if (D.phase === 'table') { const w = D.weight(); if (w === 12) return one(A.right()); if (w > 12) return one({ x: panAt(A).x - 90, y: panAt(A).y + 20 }); return D.purse.dinar && w <= 6 ? one(coinAt(A, 'dinar', 0)) : one(coinAt(A, 'maah', 0)); }
    if (D.phase === 'strip') { const i = D.body.findIndex((q) => SUSPECT[q]); if (i < 0 || (D.shelf.length && idle(A) < 8)) return null; const r = slotRect(A, SUSPECT[D.body[i]]); return [wornAt(A, i, D.body[i]), { x: r.x + r.w / 2, y: r.y + r.h / 2 }]; }
    if (D.phase === 'ask') return D.asked ? null : one(A.right());
    if (D.phase === 'rsg') return pt(A.W * 0.75, A.H - 100);
    if (D.phase === 'pick') return D.lv === 1 || D.perek === 0 || idle(A) > 10 ? one(bigAt(A, D.order[D.ki])) : null;
    if (D.phase === 'fill') { if (D.floor) return [rollAt(A, 0), rollAt(A, 4)]; if (D.lvl < KP.BRIM) return pt(A.W * 0.86, A.H - 110); return D.ki < 2 ? [{ x: 70, y: 150 }, bigAt(A, D.src)] : one(A.left()); }
    return null;
  },
  k: 'kupot', walk: 'לשכת התרומה',
  stand: { x: KU.lishka.x + 4, z: KU.lishka.z + 4 },
  model: (lv, n, X) => { const f = feed164(X); return makeKupot({ lv, n, mode: f.mode, perek: f.perek, open: f.open }); },
  place: (D) => (D.mode === 'shulchani' ? { x: KU.shulchani.x, y: NASHIM + 2, z: KU.shulchani.z } : { x: KU.lishka.x, y: NASHIM + 2, z: KU.lishka.z }),
  cam: (A, D, S) => (PH9 && S && S.men9 && (D.phase === 'strip' || D.phase === 'ask') ? TOR9(S.y9) : S && S.box9 && (D.phase === 'pick' || D.phase === 'fill' || D.phase === 'rsg') ? BOXCAM(KU, S.y9) : KU.cam),
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(KU.lishka.x + 2, NASHIM, KU.lishka.z + 2); S.wait = 0; A.tor9 = PH9 && GOVA1 && D.mode === 'truma' ? S.k : null; if (GOVA1 && D.mode !== 'shulchani') { const m9 = kupotMan(A, S, KU, S.y9 = floor9(A, KU)); if (D.mode === 'truma') S.box9 = kupotBoxes(A, S, KU, S.y9); S.men9 = S.box9 ? (dt, Q) => { const b = S.box9(dt, Q); m9(dt, Q, b); } : m9; } },
  claim(f, A, D, S) {
    if (D.phase === 'karoz') return 'road';
    if (D.phase === 'table') {
      if (hitBtn(f, S.seal)) { const r = D.seal(); A.snd(r === 'tilt' ? 'thud' : 'chime'); return null; }
      const p = panAt(A); if (Math.hypot(f.x - p.x, f.y - p.y) < 90) { const k = f.y < p.y ? 'dinar' : 'maah'; if (D.take(k) != null) A.snd('ui'); return null; }
      if (f.x < A.W * 0.42) { const k = f.y < A.H / 2 ? 'dinar' : 'maah'; if (D.put(k) != null) A.snd('pop'); }
      return null;
    }
    if (D.phase === 'strip') { for (let i = 0; i < D.body.length; i++) { const p = wornAt(A, i, D.body[i]); if (Math.hypot(f.x - p.x, f.y - p.y) < 34) { f.data = { id: D.body[i] }; return 'item'; } } return null; }
    if (D.phase === 'ask') { if (hitBtn(f, S.ask)) { const r = D.ask(); A.snd(r === 'clash' ? 'thud' : 'ui'); } return null; }
    if (D.phase === 'rsg') { if (f.x > A.W / 2) { const r = D.push(); if (r) A.snd(r === 'pushed' ? 'starPop' : 'thud'); } return null; }
    if (D.phase === 'pick') { for (let b = 0; b < 3; b++) { const p = bigAt(A, b); if (Math.hypot(f.x - p.x, f.y - p.y) < 70) { const r = D.pick(b); A.snd(r === 'ok' ? 'pop' : 'ui'); return null; } } return null; }
    if (D.phase === 'fill') {
      if (D.floor) for (let i = 0; i < D.floor; i++) { const p = rollAt(A, i); if (Math.hypot(f.x - p.x, f.y - p.y) < 34) return 'gather'; }
      if (hitBtn(f, S.leave)) { const r = D.leave(); if (r) A.snd(r === 'done' ? 'fanfare' : 'thud'); return null; }
      if (Math.hypot(f.x - 70, f.y - 150) < 50) return 'cloth';
      if (f.x > A.W / 2) { S.over = D.lvl >= 1; return 'scoop'; }
    }
    return null;
  },
  up(f, A, D) {
    if (f.role === 'road') { const dx = f.x - f.x0, dy = f.y - f.y0; if (Math.hypot(dx, dy) < 50) return; const r = Object.keys(ROADV).find((k) => (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) === ROADV[k][0] && ROADV[k][1] === 0 : Math.sign(dy) === ROADV[k][1] && ROADV[k][0] === 0)); if (r) { const q = D.send(r); if (q) A.snd(q === 'already' ? 'ui' : 'pop'); } }
    if (f.role === 'item') { const slot = Object.keys(SLOT).find((k) => inRect(f, slotRect(A, k))); if (slot || Math.hypot(f.x - f.x0, f.y - f.y0) > 80) { const r = D.strip(f.data.id, slot || null); A.snd(r === 'ok' ? 'pop' : 'thud'); } }
    if (f.role === 'cloth' && D.src != null) { const p = bigAt(A, D.src); if (Math.hypot(f.x - p.x, f.y - p.y) < 90) { const r = D.cover(); if (r) A.snd(r === 'covered' || r === 'done' ? 'chime' : 'thud'); } }
  },
  frame(dt, A, D, S) {
    D.time(dt); if (S.men9) S.men9(dt, D); if (A.tor9 && (D.phase === 'strip' || D.phase === 'ask' || S.box9)) globalThis.__FREE10 = { t: performance.now(), box: [KU.lishka.x + (S.box9 && D.phase !== 'strip' && D.phase !== 'ask' ? -4 : 3.6), KU.lishka.z - 9, KU.lishka.x + 14, KU.lishka.z + 13] };
    if (D.phase === 'fill' && A.has('scoop')) { const was = D.lvl; if (S.over) D.pour(dt * 0.45); else if (was < 1) { D.pour(Math.min(dt * 0.4, 1 - was)); if (D.lvl >= 1) { A.snd('chime'); A.buzz(20); A.pop(A.W / 2, A.H - 84, D.ki < 2 ? 'מלאה עד הקו! עכשיו המטפחת' : 'מלאה עד הקו! השאירו אותה גלויה'); } } }   /* (bodkim 20: the scooping stops by itself at the line) */
    if (D.floor && A.has('gather')) { D.gather(); A.snd('ui'); }
    if (D.phase === 'rsg' && !D.rsg) { S.wait += dt; if (S.wait > 1.2) { S.wait = 0; D.rsgThrow(); } }
  },
  on: {
    herald(e, A) { A.buzz(10); A.pop(A.W / 2, A.H - 84, 'משמיעין על השקלים ועל הכלאים'); },
    already(e, A) { A.pop(A.W / 2, A.H - 84, 'בדרך הזאת כבר יצא כרוז', '#FFE9C0'); },
    tilt(e, A) { A.buzz(25); A.pop(A.W / 2, A.H - 84, e.d > 0 ? 'הכף כבדה מדי' : 'הכף קלה מדי', '#FFC0A0'); },
    even(e, A) { A.snd('chime'); A.pop(A.W / 2, A.H - 84, 'הקורה שווה: מחצית השקל'); },
    stays(e, A) { A.pop(A.W / 2, A.H - 84, 'חלוק בלא שפה אינו חשוד: נשאר עליו', '#FFE9C0'); },
    bounce(e, A) { A.buzz(15); A.pop(A.W / 2, A.H - 84, 'לא זה מקומו', '#FFE9C0'); },
    enter(e, A) { A.pop(A.W / 2, A.H - 84, 'כך לא יאמרו: מתרומת הלשכה העשיר'); },
    etrom(e, A) { A.pop(A.W / 2, A.H - 84, '"אתרום?"'); },
    trom(e, A) { A.buzz(15); A.snd('pop'); A.pop(A.W / 2, A.H - 58 + e.n * 24, '"תרום!"'); },
    clash(e, A) { A.pop(A.W / 2, A.H - 84, 'הם עוד עונים', '#FFE9C0'); },
    flies(e, A) { A.snd('ui'); },
    fell(e, A) { A.snd('thud'); A.pop(A.W / 2, A.H - 84, 'השקל צלצל על הרצפה: הוא זורק שוב', '#FFE9C0'); },
    pushed(e, A) { A.buzz([20, 20, 40]); A.pop(A.W / 2, A.H - 84, 'התורם מתכוון ודוחפו לקופה'); },
    notThis(e, A, D) { A.buzz(20); A.pop(A.W / 2, A.H - 84, D.ki === 0 ? 'לא מכאן: מתחילים מן התיבה שנשארה גלויה' : 'לא מכאן: התורמים הולכים כסדר, אל התיבה הבאה', '#FFC0A0'); },
    covered(e, A) { A.buzz(15); A.pop(A.W / 2, A.H - 84, 'מטפחת עליה: ממנה כבר תרמו', '#FFE9C0'); },
    roll(e, A) { A.snd('crack'); A.pop(A.W / 2, A.H - 84, 'גדוש: שקלים מתגלגלים. אספו אותם', '#FFE9C0'); },
    rim(e, A) { A.pop(A.W / 2, A.H - 84, 'השפה עוד נראית: עוד מעט', '#FFE9C0'); },
    floor(e, A) { A.pop(A.W / 2, A.H - 84, 'קודם אספו את השקלים מן הרצפה', '#FFE9C0'); },
    noSpread(e, A) { A.pop(A.W / 2, A.H - 84, 'המטפחת אינה נפרשת... והשומרים שבחוץ שותקים', '#E0D4FF'); },
    silent(e, A) { A.pop(A.W / 2, A.H - 84, 'השומרים שבחוץ שותקים', '#E0D4FF'); },
    leaveIt(e, A) { A.pop(A.W / 2, A.H - 84, 'את האחרונה משאירים גלויה: ממנה מתחילים בפעם הבאה', '#FFE9C0'); },
    coverIt(e, A) { A.pop(A.W / 2, A.H - 84, 'ממנה כבר סיימת? מחפים אותה במטפחת', '#FFE9C0'); },
    lshem(e, A) { A.snd('chime'); A.pop(A.W / 2, A.H - 58, e.text); },
    helpers(e, A) { A.pop(A.W / 2, A.H - 34, 'אנשי הממונה ממלאים את ב ואת ג, כל אחת מגדולה אחרת'); },
    full3(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'מן הקופות האלה נקנים התמידים של המשמרת שלך'); sparks(X, KU.lishka, NASHIM + 2, 30); },
  },
  snapAt: ['enter', 'pushed', 'mitpachat'],
  hint(D) {
    const k = ['א', 'ב', 'ג'][D.ki] || '';
    return {
      karoz: 'החליקו מן העיר החוצה, בכל דרך: כרוז יוצא',
      table: 'מטבעות מן הצרור אל הכף, עד שהקורה שווה. ואז "שקלו"',
      strip: 'גררו כל דבר חשוד אל מקומו על המדף',
      ask: 'שאלו "אתרום?" — וחכו לשלוש התשובות',
      rsg: 'השקל עף לפניכם: הקישו מימין כשהוא מול הקופה',
      pick: D.lv === 1 || D.perek === 0 ? `קופה ${k}: הקישו על הגדולה שממנה תורמים` : `קופה ${k}: זכרו את הלשכה כפי שעזבתם אותה`,
      fill: D.ki < 2 ? `ימין: גורפים לקופה ${k} עד שפתה. ואז המטפחת על הגדולה` : 'עד השפה. את הגדולה הזאת משאירים גלויה',
    }[D.phase] || '';
  },
  law: (D) => (D.mode === 'karoz' ? 'באחד באדר משמיעין על השקלים ועל הכלאים (שקלים א, א)' : D.mode === 'shulchani' ? 'בחמישה עשר בו שולחנות היו יושבין במדינה, בעשרים וחמישה ישבו במקדש (שקלים א, ג)' : D.phase === 'strip' ? 'אין התורם נכנס לא בפרגוד חפות ולא במנעל ולא בסנדל ולא בתפילין ולא בקמיע (שקלים ג, ב)' : 'השלישית אינו מחפה, כדי שתהיה ניכרת שבה סיים (רמב"ם שקלים ב, ה)'),
  draw(A, D, S) {
    if (OR && TMUNA && D.phase === 'karoz') { K.roads(A, D, ROADV); const f = A.has('road'); if (f) A.seg({ x: f.x0, y: f.y0 }, f, 'rgba(255,230,150,.8)', 4, [10, 8]); return; }   // ── tzevet-10 ──
    if (OR && TMUNA && D.phase === 'table') {   // ── tzevet-10 ── (the balance, its chains and the coins of silver)
      const p = panAt(A), q = K.balance(A, p, clamp((D.weight() - 12) / 12, -1, 1) * 0.35), g = A.g; K.weight(g, q.R.x, q.R.y + 38, 17);
      for (let i = 0; i < D.pan.dinar; i++) K.coin(g, q.L.x - 24 + i * 14, q.L.y + 46 - (i % 2) * 4, 11, i); for (let i = 0; i < D.pan.maah; i++) K.coin(g, q.L.x - 28 + (i % 8) * 8, q.L.y + 40 - Math.floor(i / 8) * 5, 5, i + 9); q.lips();
      A.rr(32, A.H / 2 - 66, 232, 178, 12, 'rgba(240,231,211,.96)', '#A89468', 2); A.rr(40, A.H / 2 - 58, 216, 162, 8, null, 'rgba(74,104,168,.7)', 2); for (let i = 0; i < D.purse.dinar; i++) { const c = coinAt(A, 'dinar', i); K.coin(g, c.x, c.y, 14, i); } for (let i = 0; i < D.purse.maah; i++) { const c = coinAt(A, 'maah', i); K.coin(g, c.x, c.y, 8, i + 5); }
      for (let i = D.ci + 1; i < D.customers; i++) A.text('🧑', A.W - 60 - (i - D.ci) * 44, 200, { px: 46 });
      S.seal = bigBtn(A, A.right().x, A.right().y, '⚖', 'שקלו'); return;
    }
    if (OR && TMUNA && (D.phase === 'strip' || D.phase === 'ask')) {   // ── tzevet-10 ── (the man himself, a niche, a peg and a mat)
      for (const k of Object.keys(SLOT)) { const r = slotRect(A, k); K.place(A, k, r); D.shelf.filter((id) => SUSPECT[id] === k).forEach((id, j) => K.thingOf(A, id, r.x + 28 + j * 42, r.y + r.h / 2 + (k === 'floor' ? 12 : k === 'peg' ? 18 : 10), 19)); }
      if (!A.tor9) { const b = GUF(A), g = A.g; g.fillStyle = 'rgba(20,16,30,.34)'; g.beginPath(); g.ellipse(b.x + b.h * 0.12, b.y - 4, b.h * 0.26, b.h * 0.045, -0.12, 0, 7); g.fill(); man(A, 'kohen-shura', 'idle', b.x, b.y, b.h, { ph: 1 }); }
      D.body.forEach((id, i) => { const f = A.has('item'), p = f && f.data.id === id ? f : wornAt(A, i, id); A.disc(p.x, p.y, 30, 'rgba(255,244,216,.6)', '#E9C46A', 2.5); K.thingOf(A, id, p.x, p.y, 20); });
      if (D.phase === 'ask') { [[0.59, 0.7, 'kohen-shura'], [0.675, 0.72, 'naar-zakan-kehuna'], [0.76, 0.7, 'kohen-memune']].forEach(([x, y, id], i) => man(A, id, i < D.answers ? 'signal' : 'idle', A.W * x, A.H * y, A.H * 0.4, { ph: i * 1.7, yaw: -0.5 - i * 0.15 })); S.ask = bigBtn(A, A.right().x, A.right().y, '❓', 'אתרום?', !D.asked); }
      return;
    }
    if (OR && TMUNA) {   // ── tzevet-10 ── (the chamber: three great boxes, three small ones with their letters, the linen, the scoop)
      const bg = D.bigs(), g = A.g, b0 = bigAt(A, 0), b2 = bigAt(A, 2); if (!S.box9) shelf(A, Math.min(b0.x, b2.x) - 110, Math.max(b0.x, b2.x) + 110, b0.y + 68); if (!S.box9) for (let b = 0; b < 3; b++) { const p = bigAt(A, b); K.box(A, p.x, p.y, 150, 134, bg[b], { lit: D.src === b, cloth: D.covered[b] }); }
      if (!S.box9) for (let k = 0; k < 3; k++) { const p = smallAt(A, k); K.box(A, p.x, p.y, 96, 96, clamp(k < D.ki ? 1 : k === D.ki && D.phase === 'fill' ? D.lvl : 0, 0, 1), { lit: k === D.ki, letter: 'אבג'[k] }); }
      if (!S.box9) for (let i = 0; i < D.floor; i++) K.coin(g, 60 + i * 26, A.H - 40, 12, i);
      if (D.phase === 'rsg') { man(A, 'socher', 'signal', A.W * 0.08, 330, 190, { yaw: 0.9 }); if (D.rsg) { const q = D.rsg.t / KP.RSG_T; K.coin(g, A.W * 0.1 + q * A.W * 0.8, 180 + 120 * Math.sin(q * Math.PI), 13, Math.floor(A.t * 9)); } A.rr(A.W * 0.55, 170, A.W * 0.24, 200, 20, null, 'rgba(255,230,150,.35)', 2); }
      if (D.phase === 'fill') { if (D.ki < 2) { const f = A.has('cloth'); if (f) K.cloth(A, f.x, f.y, 150, 70); else K.folded(A, 70, 150); } S.leave = bigBtn(A, A.left().x, A.left().y, '👁', 'השאירו גלויה', D.ki === 2 && D.lvl >= KP.BRIM && !D.floor, 34); if (!S.box9 && A.has('scoop') && D.src != null) K.scoop(A, bigAt(A, D.src), smallAt(A, D.ki), A.t); }
      return;
    }
    if (D.phase === 'karoz') {
      const c = { x: A.W / 2, y: A.H / 2 + 40 }; A.text('🏙', c.x, c.y, { px: 40 });
      for (const r of D.roads) { const v = ROADV[r], ry = v[1] < 0 ? c.y - 165 : A.H - 36 - c.y, e = { x: c.x + v[0] * A.W * 0.36, y: c.y + v[1] * ry }; A.seg(c, e, 'rgba(200,170,110,.8)', 10); A.text('🏘', e.x, e.y, { px: 28 }); if (D.sent.includes(r)) A.text('📯', c.x + v[0] * A.W * 0.24, c.y + v[1] * ry * 0.66, { px: 26 }); }
      const f = A.has('road'); if (f) A.seg({ x: f.x0, y: f.y0 }, f, 'rgba(255,230,150,.7)', 4);
      return;
    }
    if (D.phase === 'table') {
      const p = panAt(A), tilt = clamp((D.weight() - 12) / 12, -1, 1) * 0.35;
      A.seg({ x: p.x, y: p.y - 70 }, { x: p.x, y: p.y + 90 }, '#8A6A3A', 6);
      const l = { x: p.x - 110 * Math.cos(tilt), y: p.y - 70 - 110 * Math.sin(tilt) }, r = { x: p.x + 110 * Math.cos(tilt), y: p.y - 70 + 110 * Math.sin(tilt) };
      A.seg(l, r, '#C9A060', 6); A.disc(l.x, l.y + 40, 40, 'rgba(200,160,80,.6)', '#E9C46A', 2); A.disc(r.x, r.y + 40, 40, 'rgba(200,160,80,.6)', '#E9C46A', 2);
      A.disc(r.x, r.y + 34, 14, '#C9CED6', '#F4F6FA', 2);   // (the half-shekel's weight)
      for (let i = 0; i < D.pan.dinar; i++) A.disc(l.x - 20 + i * 14, l.y + 30, 10, '#E6ECF4', '#8A8A90', 1);
      for (let i = 0; i < D.pan.maah; i++) A.disc(l.x - 30 + (i % 8) * 8, l.y + 50 - Math.floor(i / 8) * 6, 4, '#D9A05B', '#7A4A18', 1);
      for (let i = 0; i < D.purse.dinar; i++) { const q = coinAt(A, 'dinar', i); A.disc(q.x, q.y, 13, '#E6ECF4', '#8A8A90', 2); }
      for (let i = 0; i < D.purse.maah; i++) { const q = coinAt(A, 'maah', i); A.disc(q.x, q.y, 7, '#D9A05B', '#7A4A18', 1); }
      for (let i = D.ci + 1; i < D.customers; i++) A.text('🧑', A.W - 60 - (i - D.ci) * 34, 170, { px: 28 });
      S.seal = bigBtn(A, A.right().x, A.right().y, '⚖', 'שקלו');
      return;
    }
    if (D.phase === 'strip' || D.phase === 'ask') {
      A.text('🧍', A.W * 0.28, A.H / 2 + 20, { px: 120, stroke: false });
      D.body.forEach((id, i) => { const f = A.has('item'), p = f && f.data.id === id ? f : itemAt(A, i); A.disc(p.x, p.y, 28, 'rgba(255,240,210,.25)', '#E9C46A', 2); A.text(ITEM[id], p.x, p.y, { px: 30, stroke: false }); });
      for (const k of Object.keys(SLOT)) { const r = slotRect(A, k); A.rr(r.x, r.y, r.w, r.h, 12, 'rgba(90,60,30,.7)', '#8A6A3A', 3); D.shelf.filter((id) => SUSPECT[id] === k).forEach((id, j) => A.text(ITEM[id], r.x + 22 + j * 30, r.y + r.h / 2, { px: 24, stroke: false })); }
      if (D.phase === 'ask') { for (let i = 0; i < 9; i++) A.text(i < D.answers * 3 ? '🗣' : '🧑', A.W * 0.55 + (i % 3) * 50, 160 + Math.floor(i / 3) * 50, { px: 30 }); S.ask = bigBtn(A, A.right().x, A.right().y, '❓', 'אתרום?', !D.asked); }
      return;
    }
    // the lishka: the three bigs (their fullness by the perek; a mitpachat on the covered), the three small א ב ג
    const bf = D.bigs();
    for (let b = 0; b < 3; b++) {
      const p = bigAt(A, b); A.rr(p.x - 70, p.y - 70, 140, 140, 18, 'rgba(110,80,40,.9)', D.src === b ? '#FFD24A' : '#5A3A1A', D.src === b ? 5 : 3);
      for (let i = 0; i < Math.round(bf[b] * 24); i++) A.disc(p.x - 54 + (i % 8) * 15, p.y + 54 - Math.floor(i / 8) * 14, 6, '#E6ECF4', '#8A8A90', 1);
      if (D.covered[b]) A.rr(p.x - 76, p.y - 76, 152, 70, 10, 'rgba(240,230,210,.95)', '#B0A080', 2);
    }
    for (let k = 0; k < 3; k++) {
      const p = smallAt(A, k), lv = k < D.ki ? 1 : k === D.ki && D.phase === 'fill' ? D.lvl : 0;
      A.rr(p.x - 44, p.y - 50, 88, 100, 12, 'rgba(110,80,40,.9)', k === D.ki ? '#FFD24A' : '#5A3A1A', 3);
      A.rr(p.x - 40, p.y + 46 - 92 * clamp(lv, 0, 1), 80, 92 * clamp(lv, 0, 1), Math.min(8, 46 * clamp(lv, 0, 1)), '#D8DEE6');
      A.text('אבג'[k], p.x, p.y + 66, { px: 20, c: '#FFE9A0' });
    }
    for (let i = 0; i < D.floor; i++) A.disc(60 + i * 26, A.H - 40, 9, '#E6ECF4', '#8A8A90', 2);
    if (D.phase === 'rsg') { if (D.rsg) { const q = D.rsg.t / KP.RSG_T; A.disc(A.W * 0.1 + q * A.W * 0.8, 180 + 120 * Math.sin(q * Math.PI), 11, '#F2D26A', '#8A6A10', 2); } A.text('🤌', A.W * 0.08, 200, { px: 34 }); A.rr(A.W * 0.55 + 0.0, 170, A.W * 0.24, 200, 20, null, 'rgba(255,230,150,.25)', 2); }
    if (D.phase === 'fill') {
      if (D.ki < 2) { const f = A.has('cloth'), q = f || { x: 70, y: 150 }; A.rr(q.x - 40, q.y - 24, 80, 48, 8, 'rgba(240,230,210,.95)', '#B0A080', 2); }
      S.leave = bigBtn(A, A.left().x, A.left().y, '👁', 'השאירו גלויה', D.ki === 2 && D.lvl >= KP.BRIM && !D.floor, 34);
      if (A.has('scoop') && D.src != null) { const a = bigAt(A, D.src), b = smallAt(A, D.ki); A.seg(a, b, 'rgba(230,236,244,.6)', 6, [6, 8]); }
    }
  },
});

/* ───────── יב הקהל ───────── */
const slotAt = (A, i, n) => ({ x: A.W / 2 + (i - (n - 1) / 2) * Math.min(130, (A.W - 120) / n), y: 190 });
const beamAt = (A, i, n) => ({ x: A.W / 2 + (i - (n - 1) / 2) * Math.min(130, (A.W - 120) / n), y: A.H - 120 });
const notch = (A, x, y, s, up, c) => { const w = 90; if (TNUOT) { beam(A, x, y, 104, 26, s, up, c.endsWith(',.5)')); return; }   // ── tzevet-7 ── (squared timber, its tenons and its mortises)
  A.rr(x - w / 2, y - 12, w, 24, 4, c, '#5A3A1A', 2); s.forEach((t, j) => { if (t) A.rr(x - w / 2 + 8 + j * (w - 16) / s.length, up ? y - 22 : y + 10, (w - 16) / s.length - 6, 12, 2, c, '#5A3A1A', 1); }); };
// (build 164, the probe: the court's map ran from 0.28·H, its north passage under the law and the hint bar; now from 0.5·H, and west of
// the 'תקעו' button)
const GATE = { chulda1: { x: 0.12, y: 0.8 }, chulda2: { x: 0.24, y: 0.86 }, kiponos: { x: 0.08, y: 0.5 } };
const PH7 = OR && typeof innerHeight === 'number' && innerHeight < 460;   // (a phone: the bars take the top)
const PASS = PH7 ? { S: { x: 0.46, y: 0.87 }, N: { x: 0.31, y: 0.62 }, E: { x: 0.74, y: 0.64 } } : OR ? { S: { x: 0.4, y: 0.87 }, N: { x: 0.31, y: 0.46 }, E: { x: 0.78, y: 0.64 } } : { S: { x: 0.46, y: 0.87 }, N: { x: 0.46, y: 0.5 }, E: { x: 0.7, y: 0.68 } };   // ── tzevet-10 ── (the gates stand round the platform, not on it)
/* where a passage and a waiting group stand on the glass: at the court's real gates, seen from above, when they are there */
const passAt = (A, S, p) => (S.pass9 ? (({ x, y }) => ({ x, y: Math.min(y, A.H - 44) }))(S.pass9(p)) : { x: A.W * PASS[p].x, y: A.H * PASS[p].y });
const WAIT9 = [{ x: 0.075, y: 0.62 }, { x: 0.93, y: 0.44 }, { x: 0.16, y: 0.9 }, { x: 0.8, y: 0.9 }];   // (the men and the children before the southern side, the women and the elders before the northern)
const groupAt = (A, S, D, g) => { const q = S.pass9 ? WAIT9[g] : GATE[D.groups[g].gate]; return { x: A.W * q.x + (!S.pass9 && g === 3 ? 50 : 0), y: A.H * q.y }; };
const WHO = { men: '👨', women: '👩', kids: '🧒', elders: '👴' };
const FIG = { chazan: { i: '🧑‍💼', c: 'rgba(120,120,140,.9)' }, rosh: { i: '🧓', c: 'rgba(60,60,120,.9)' }, segan: { i: '🧑', c: 'rgba(245,245,245,.95)' }, kg: { i: '🧑', c: 'rgba(30,60,160,.95)' }, king: { i: '🤴', c: 'rgba(130,20,40,.95)' } };
const figAt = (A, i) => ({ x: A.W / 2 + (i - 2) * Math.min(150, (A.W - 120) / 5), y: A.H / 2 + 20 });
/** (bodkim 20) whichever thumb came first: the one that travels carries the scroll, the other one is under it; near the hands of him whose turn it is it passes by itself */
const near9 = (A, S, D, f) => { let b = -1, d = 1e9; const n = D.stand.length, w = S.fig9 ? Math.abs(S.fig9(n - 1).x - S.fig9(0).x) / (n - 1) : 150; for (let i = 0; i < n; i++) { const p = S.fig9 ? S.fig9(i) : figAt(A, i), e = Math.abs(f.x - p.x); if (e < d) { d = e; b = i; } } return d < w * 0.6 ? b : -1; };
function scroll9(dt, A, D, S) {
  if (D.phase !== 'handoff') return; const L = [...A.F.values()].filter((f) => f.role === 'scroll' || f.role === 'under'); if (L.length > 1) S.two9 = A.t; if (!L.length) { S.near9 = 0; return; }
  const c = L.reduce((a, f) => (Math.abs(f.x - f.x0) > Math.abs(a.x - a.x0) + 6 ? f : a), L.find((f) => f.role === 'scroll') || L[0]); if (Math.abs(c.x - c.x0) > 14) for (const f of L) f.role = f === c ? 'scroll' : 'under';
  const i = near9(A, S, D, c), next = CHAIN[D.hold + 1]; S.near9 = c.role === 'scroll' && L.length > 1 && i >= 0 && D.stand[i] === next ? (S.near9 || 0) + dt : 0;
  if (S.near9 > 0.3) { S.near9 = 0; c.gave = true; if (D.give(next, true) === 'ok') A.snd('chime'); }
}
export const HAKHEL_ACT = stationAct({
  teach(A, D, S) {
    if (D.phase === 'bima') { const s = D.slots.findIndex((q) => q.beam == null); if (s < 0 || (s && idle(A) < 8)) return null; const i = D.beams.findIndex((b) => !b.used && b.s.join() === D.slots[s].s.join()); return i < 0 ? null : [beamAt(A, i, D.beams.length), slotAt(A, s, D.slots.length)]; }
    if (D.phase === 'gather') { const g = D.groups.findIndex((q) => !q.p); if (g < 0) return one(A.right()); if (g && idle(A) < 8) return null; const used = D.groups.map((q) => q.p); const via = D.groups[g].via; return [groupAt(A, S, D, g), passAt(A, S, via.find((v) => !used.includes(v)) || via[0])]; }
    if (D.phase === 'handoff' && S.fig9) { const n = D.stand.indexOf(CHAIN[D.hold + 1]), p = S.fig9(D.stand.indexOf(D.holder())); return [p, S.fig9(n), { x: A.W * 0.12, y: A.H - 70 }, { x: A.W * 0.12, y: A.H - 70 }]; }
    if (D.phase === 'read') return pt(A.W * 0.8, A.H - 90);
    return null;
  },
  k: 'hakhel', walk: 'עזרת הנשים · מוצאי שביעית',
  stand: { x: HK.bima.x + 8, z: HK.bima.z + 8 },
  model: (lv, n, X) => makeHakhel({ lv, n, hakhelYear: feed164(X).hakhelYear }),
  place: () => ({ x: HK.bima.x, y: NASHIM + 3, z: HK.bima.z }),
  cam: () => HK.cam,
  build(A, D, S) { S.n10 = nation(A); S.b10 = bima(A, HK.bima); S.k = kohenMesh(A); S.k.position.set(HK.bima.x + (S.b10 ? 5.4 : 3), NASHIM, HK.bima.z + (S.b10 ? 3.4 : 3)); if (S.b10) S.k.rotation.y = -1.9; if (GOVA1 && S.b10) { S.men9 = hakhelMen(A, S, D, HK.bima, NASHIM); if (OR && TMUNA) S.gates9 = courtGates(A, S, NASHIM); } },   // ── bodkim ── (gates in the court's own walls)
  frame(dt, A, D, S, X) { scroll9(dt, A, D, S); if (S.men9) S.men9(dt, D, X); if (S.gates9) S.gates9(dt, D, X); if (S.n10) S.n10.frame(dt, D); if (S.b10) S.b10.set(D.phase === 'bima' ? D.slots.filter((x) => x.beam != null).length / D.slots.length : 1); },
  claim(f, A, D, S) {
    if (D.phase === 'bima') { const n = D.beams.length; for (let i = 0; i < n; i++) { const p = beamAt(A, i, n); if (!D.beams[i].used && Math.abs(f.x - p.x) < 50 && Math.abs(f.y - p.y) < 30) { f.data = { i }; return 'beam'; } } return null; }
    if (D.phase === 'gather') {
      if (hitBtn(f, S.go)) { const r = D.go(); A.snd(r === 'flow' ? 'fanfare' : r === 'jam' ? 'thud' : 'ui'); return null; }
      for (let g = 0; g < D.groups.length; g++) { const p = groupAt(A, S, D, g); if (Math.hypot(f.x - p.x, f.y - p.y) < 40) { f.data = { g }; return 'group'; } }
      return null;
    }
    if (D.phase === 'handoff') { if (S.scroll && Math.hypot(f.x - S.scroll.x, f.y - S.scroll.y) < 64 && !A.has('scroll')) return 'scroll'; return 'under'; }
    if (D.phase === 'read') { if (f.x > A.W / 2) { D.next(); A.snd('ui'); } return null; }
    return null;
  },
  up(f, A, D, S) {
    if (f.role === 'beam') { const n = D.slots.length; for (let s = 0; s < n; s++) { const p = slotAt(A, s, n); if (Math.abs(f.x - p.x) < 55 && Math.abs(f.y - p.y) < 40) { const r = D.fit(f.data.i, s); A.snd(r === 'fits' ? 'crack' : 'thud'); return; } } }
    if (f.role === 'group') { for (const p of Object.keys(PASS)) { const q = passAt(A, S, p); if (Math.hypot(f.x - q.x, f.y - q.y) < 60) { const r9 = D.route(f.data.g, p, D.waves > 1 && f.y > q.y ? 2 : 1); A.snd(r9 ? 'pop' : 'ui'); if (!r9) A.pop(A.W / 2, A.H - 58, 'השער הזה רחוק מהם. נסו שער אחר', '#FFE9C0'); return; } } }
    if (f.role === 'scroll') { const i = near9(A, S, D, f); if (i < 0 || D.stand[i] === D.holder()) return; const r = D.give(D.stand[i], [...A.F.values()].some((g) => g !== f) || A.t - (S.two9 == null ? -9 : S.two9) < 0.8); A.snd(r === 'ok' ? 'chime' : 'ui'); }
  },
  on: {
    wobble(e, A) { A.buzz(20); A.pop(A.W / 2, A.H - 84, 'השגמים אינם מתאימים: הקורה מתנדנדת', '#FFE9C0'); },
    fits(e, A) { A.buzz(12); },
    trumpets(e, A) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'הכהנים תוקעים בחצוצרות בכל ירושלים: הקהל את העם'); },
    jam(e, A) { A.buzz(30); A.pop(A.W / 2, A.H - 84, 'שתי קבוצות בשער אחד: עומדים צפופים. בחרו שוב', '#FFC0A0'); },
    flow(e, A, D, S, X) { A.pop(A.W / 2, A.H - 84, 'האנשים והנשים והטף נכנסים, בלי פקק'); sparks(X, HK.bima, NASHIM + 3, 30); },
    scroll(e, A) { A.pop(A.W / 2, A.H - 58, 'חזן הכנסת נוטל ספר תורה'); },
    twoHands(e, A) { A.buzz(15); A.pop(A.W / 2, A.H - 84, 'הספר שוקע: אגודל שני מתחתיו', '#FFE9C0'); },
    notYet(e, A) { A.pop(A.W / 2, A.H - 84, 'הוא משלב את ידיו: עוד לא תורו. הביטו בבגדים', '#FFE9C0'); },
    handed(e, A, D, S, X) { S.hush = (S.hush | 0) + 1; A.snd(['ui', 'pop', 'chime', 'bell'][Math.min(3, S.hush - 1)]); sparks(X, HK.bima, NASHIM + 3, 8 + 8 * S.hush); A.buzz(15);   // (rule 67 r1, Gemini: each hand-off, the crowd grows quieter and leans in)
      A.pop(A.W / 2, A.H - 58, { rosh: 'לראש הכנסת', segan: 'לסגן', kg: 'לכהן הגדול', king: 'למלך' }[e.who]); },
    stood(e, A) { A.snd('fanfare'); A.buzz([20, 40, 60]); A.pop(A.W / 2, A.H - 84, 'המלך אגריפס עמד וקיבל, וקרא עומד, ושיבחוהו חכמים'); },
    passage(e, A) { A.pop(A.W / 2, A.H - 58, e.text); },
    achinu(e, A) { A.buzz([30, 30, 60]); A.pop(A.W / 2, A.H - 34, 'זלגו עיניו דמעות. "אל תתירא, אחינו אתה!"'); },
    amen(e, A, D, S, X) { sparks(X, HK.bima, NASHIM + 4, 40); },
  },
  snapAt: ['trumpets', 'flow', 'stood'],
  hint(D) {
    return {
      bima: 'גררו כל קורה אל המקום שהשגמים שלה מתאימים לו',
      gather: D.waves > 1 ? 'כל קבוצה אל שער: למעלה = תקיעה ראשונה, למטה = שנייה. "תקעו"' : 'גררו כל קבוצה אל שער משלה. ואז "תקעו"',
      handoff: 'אגודל אחד מתחת לספר, והשני גורר אותו אל הבא — לפי הבגד',
      read: 'הקישו מימין: המלך קורא',
    }[D.phase] || '';
  },
  law: (D) => (D.phase === 'bima' || D.phase === 'gather' ? 'עושין לו בימה של עץ בעזרה (סוטה ז, ח); באמצע עזרת נשים (רמב"ם חגיגה ג, ד)' : 'והמלך עומד ומקבל, וקורא יושב. אגריפס המלך עמד (סוטה ז, ח)'),
  draw(A, D, S) {
    if (D.phase === 'bima') {
      const n = D.slots.length;
      if (OR) { const a = slotAt(A, 0, n), b = slotAt(A, n - 1, n); trestle(A, Math.min(a.x, b.x) - 70, Math.max(a.x, b.x) + 70, a.y + 14, 78); }   // ── tzevet-10 ──
      D.slots.forEach((s, i) => { const p = slotAt(A, i, n); notch(A, p.x, p.y, s.s, false, s.beam != null ? 'rgba(200,150,90,.95)' : 'rgba(90,60,30,.5)'); });
      const f = A.has('beam');
      D.beams.forEach((b, i) => { if (b.used) return; const p = f && f.data.i === i ? f : beamAt(A, i, n); notch(A, p.x, p.y, b.s, true, 'rgba(200,150,90,.95)'); });
      return;
    }
    if (OR && TMUNA && D.phase === 'gather') {   // ── tzevet-10 ── (three walls' gates open on the court; the groups stand outside in their own bodies)
      const PEOPLE = { men: ['ole-regel', 'ole-regel-kehe', 'ole-regel'], women: ['isha-ola-regel', 'olat-regel', 'naara-chag'], kids: ['yalda-a', 'yeled-kehe', 'yalda-b'], elders: ['ole-regel-zaken', 'ole-regel-zaken', 'ole-regel-kehe'] };
      for (const p of Object.keys(PASS)) { const g = passAt(A, S, p); if (!S.pass9) portal(A, g.x, g.y + 44, Math.min(140, A.H * (PH7 ? 0.25 : 0.3)), D.groups.some((q) => q.p === p)); if (D.waves > 1) for (const [k, y] of [['א', -20], ['ב', 22]]) A.text(k, g.x, g.y + y, { px: 18, c: '#FFE9A0' }); }
      const crowd = (g, x, y, k) => PEOPLE[g.id].forEach((id, j) => man(A, id, k ? 'walk' : 'idle', x + (j - 1) * 30, y + (j === 1 ? 6 : 0), g.id === 'kids' ? 64 : 88, { ph: j * 1.9 + g.id.length, yaw: k ? 0.9 : 0.3 * (j - 1) }));
      const f = A.has('group'); D.groups.forEach((g, i) => { if (f && f.data.g === i) return; const q = GATE[g.gate], o = S.pass9 ? groupAt(A, S, D, i) : { x: A.W * q.x + (i === 3 ? 90 : 0), y: A.H * q.y }; if (g.p) { const c9 = passAt(A, S, g.p), t = { x: c9.x, y: c9.y + (D.waves > 1 ? (g.w === 1 ? -20 : 20) : 0) }; A.seg(o, t, 'rgba(255,230,150,.7)', 4, [10, 8]); crowd(g, t.x - (S.pass9 ? 0 : 74), t.y + (S.pass9 ? 30 : 44), 0); } else { A.disc(o.x, o.y + 4, 46, 'rgba(255,240,205,.22)', '#E9C46A', 2); crowd(g, o.x, o.y + 36, 0); } });
      if (f) crowd(D.groups[f.data.g], f.x, f.y + 40, 1);
      S.go = bigBtn(A, A.right().x, A.right().y, '📯', 'תקעו', D.groups.every((g) => g.p)); return;
    }
    if (D.phase === 'gather') {
      A.rr(A.W * 0.5, A.H * 0.5, A.W * 0.22, A.H * 0.37, 16, 'rgba(200,180,140,.25)', '#E9C46A', 2);
      for (const p of Object.keys(PASS)) { const q = { x: A.W * PASS[p].x, y: A.H * PASS[p].y }; A.rr(q.x - 18, q.y - 40, 36, 80, 8, 'rgba(90,60,30,.85)', '#E9C46A', 2); if (D.waves > 1) A.seg({ x: q.x - 18, y: q.y }, { x: q.x + 18, y: q.y }, '#E9C46A', 1); }
      D.groups.forEach((g, i) => {
        const q = GATE[g.gate], p = { x: A.W * q.x + (i === 3 ? 50 : 0), y: A.H * q.y };
        A.text(WHO[g.id].repeat(3), p.x, p.y, { px: 22, stroke: false });
        if (g.p) { const t = { x: A.W * PASS[g.p].x, y: A.H * PASS[g.p].y + (D.waves > 1 ? (g.w === 1 ? -20 : 20) : 0) }; A.seg(p, t, 'rgba(255,230,150,.6)', 4); }
      });
      const f = A.has('group'); if (f) A.text(WHO[D.groups[f.data.g].id], f.x, f.y, { px: 30 });
      S.go = bigBtn(A, A.right().x, A.right().y, '📯', 'תקעו', D.groups.every((g) => g.p));
      return;
    }
    if (S.men9 && (D.phase === 'handoff' || D.phase === 'read')) { const hi = D.stand.indexOf(D.holder()), p = S.fig9(hi), f = A.has('scroll'); S.scroll = f || { x: p.x, y: p.y }; if (f) A.disc(f.x, f.y, 26, null, 'rgba(255,230,140,.8)', 3); return; }   // ── bamai-3 ──
    if (D.phase === 'handoff' || D.phase === 'read') {
      D.stand.forEach((who, i) => { const p = figAt(A, i), F = FIG[who]; if (TNUOT && TMUNA && man(A, { chazan: 'levi-shoer', rosh: 'ole-regel-zaken', segan: 'kohen-memune', kg: 'kohen-gadol-zahav', king: 'melech' }[who], D.holder() === who ? 'greet' : 'idle', p.x, p.y + 92, 168, { ph: i, yaw: 0.2 - i * 0.1 })) { if (who === 'king') A.text('👑', p.x, p.y - 82, { px: 34, stroke: false }); return; } A.rr(p.x - 34, p.y - 10, 68, 90, 18, F.c, who === 'kg' ? '#FFD24A' : '#3A2A10', who === 'kg' ? 4 : 2); A.text(F.i, p.x, p.y - 30, { px: 44, stroke: false }); if (who === 'king') A.text('👑', p.x, p.y - 66, { px: 24, stroke: false }); if (who === 'kg') { A.rr(p.x - 14, p.y + 10, 28, 28, 4, 'rgba(230,190,60,.95)'); A.rr(p.x - 20, p.y - 58, 40, 8, 4, '#FFD24A'); } if (who === 'segan') A.seg({ x: p.x - 30, y: p.y + 40 }, { x: p.x + 30, y: p.y + 40 }, 'rgba(200,60,60,.8)', 3); });
      const hi = D.stand.indexOf(D.holder()), hp = figAt(A, hi), f = A.has('scroll');
      S.scroll = f || { x: hp.x, y: hp.y + 30 };
      A.rr(S.scroll.x - 26, S.scroll.y - 14, 52, 28, 12, '#F4EEDD', '#8A6A3A', 3);
      if (D.phase === 'read') { const k = D.stand.indexOf('king'), p = figAt(A, k); A.text('📜', p.x, p.y - 100, { px: 30 }); for (let i = 0; i < 14; i++) A.text('🧑', 40 + i * (A.W - 80) / 13, A.H - 40, { px: 20 }); }
    }
  },
});
