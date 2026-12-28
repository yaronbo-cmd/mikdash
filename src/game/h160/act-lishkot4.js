/* ── build 160 ── h160/act-lishkot4.js — the three chambers of rank 4 and the water works (layer 3), in the world (rules and sources:
 * m-lishkot4.js, m-mayim.js). A chamber's work is at its door in the court [מח]; the water works on the map round Jerusalem [מח].
 *  · לחם הפנים: both thumbs raise the mold's two walls (equal; C the horns too) → "אפו"; the oven: B–C "הפכו" at the hot side's moment;
 *    the rada: both thumbs slide out together (their speeds compared).
 *  · בן אחיה: RIGHT drag up pours a sample, circles swirl the cup, the sign shows [מח] → good / harmful onto the shelf (it stays); then
 *    the kohanim's cups from a good jug, to the line.
 *  · הנעילה: lift the tablet; tap a gate on the map; close (swipe), bar (drag across), the key by its shape; C the round ends at בית
 *    המוקד; hang the keys.
 *  · השיחין: the slope grid: drag to dig channels, long-press a cell for a pit, "גשם".
 *  · אמת המים: the channel with its shafts: tap a shaft to open it; then mark the gap and fix it. */
import { makeLechem, makeBenachiya, makeNeilah, LP, BA, GATE_NAMES } from './m-lishkot4.js';
import { makeShichin, makeAma, SC, AM } from './m-mayim.js';
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-3 ──
import { lechemMan, benachiyaMan, neilahMen, gateCam9 } from './yad160b.js';   // ── bamai-3 ──
import { stationAct, S4, FL, kohenMesh, guide, lost, panel, bigBtn, hitBtn } from './kit160.js';
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-8 ──
import { tableMesh } from '../olam/tnu-props.js'; import { OR } from '../olam/tnu-or.js'; import { aqueduct, well, hillside, ditch, cistern } from '../olam/tnu-sade.js'; import { tavla } from '../olam/tnu-tavla.js';   // ── tzevet-10 ──

const LC = S4.lechem, BN = S4.benachiya, NL = S4.neilah, MY = S4.mayim;
const SLAB7 = [NL.moked.x, NL.moked.z - 5.5];   // (the marble slab of Beit HaMoked's floor, temple.js 'lishka:slab')
const nearSlab = () => ({ eye: [SLAB7[0] + 1.2, FL + 5.6, SLAB7[1] + 4.6], aim: [SLAB7[0] - 0.3, FL + 0.7, SLAB7[1]] });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shelfOf = (X) => { try { return X.M.st.shelf || {}; } catch (e) { return {}; } };

/* ───────── לחם הפנים ───────── */
/** ── tzevet-10 ── the golden mould on the table itself: its two walls rise with the thumbs and the dough rises with them; a cord marks the height */
function bake(A, x, y, z) {
  const T = A.T, g = new T.Group(), gold = new T.MeshStandardMaterial({ color: '#C9A23A', metalness: 0.65, roughness: 0.35 }), dough = new T.MeshStandardMaterial({ color: '#EAD9B4', roughness: 0.95 }), H = 1.15, W = 2.2, D0 = 1.1;
  const part = (w, h, d, m, r = 0.05) => { const q = new T.BoxGeometry(w, h, d, 8, 3, 6), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i) / w * 2, b = P.getZ(i) / d * 2, c = P.getY(i); if (m === dough) P.setY(i, c + (c > 0 ? 0.05 * Math.sin(a * 5 + b * 3) : 0)); P.setX(i, P.getX(i) * (1 - r * b * b * b * b)); } q.computeVertexNormals(); const o = new T.Mesh(q, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const base = part(W + 0.2, 0.08, D0 + 0.12, gold); base.position.y = 0.05; const flat = part(W - 0.1, 0.16, D0, dough); flat.position.y = 0.17;
  const wall = [-1, 1].map((s) => { const k = new T.Group(); k.position.set(s * W / 2, 0.08, 0); g.add(k); const o = part(0.07, H, D0 + 0.12, gold), d = part(0.17, H * 0.95, D0, dough); o.position.set(s * 0.05, H / 2, 0); d.position.set(-s * 0.08, H / 2, 0); k.add(o, d); return k; });
  const horn = [-1, 1].map((s) => { const h = part(0.16, 0.4, 0.2, dough); h.visible = false; h.position.x = s * (W / 2 - 0.08); return h; });
  const cord = [-1, 1].map((s) => { const c = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, D0 + 0.8, 6), new T.MeshBasicMaterial({ color: '#C22A2A' })); c.rotation.x = Math.PI / 2; c.position.set(s * (W / 2 + 0.16), 0.08 + H * 0.6, 0); g.add(c); return c; });
  g.position.set(x, y, z); A.G.add(g);
  return { sync(D) { const on = D.phase === 'mold'; for (const s of [0, 1]) { cord[s].material.color.set(D.wall[s] >= 0.6 ? '#FFE27A' : '#C22A2A'); wall[s].scale.y = Math.max(0.12, on ? D.wall[s] : 1); horn[s].visible = on && D.lv === 3 && D.horns[s] > 0.05; horn[s].scale.y = Math.max(0.1, D.horns[s] || 0); horn[s].position.y = 0.08 + H * D.wall[s] + 0.2 * (D.horns[s] || 0); cord[s].visible = on; } g.visible = on; } };
}
/** the oven's mouth, embers under it */
function ovenMouth(g, x, y, t) {
  g.save(); const c = g.createRadialGradient(x, y + 30, 20, x, y, 200); c.addColorStop(0, '#C98A58'); c.addColorStop(1, '#7A4526'); g.fillStyle = c; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 20; g.beginPath(); g.ellipse(x, y, 200, 122, 0, 0, 7); g.fill(); g.shadowColor = 'transparent';
  const q = g.createRadialGradient(x, y + 70, 10, x, y, 170); q.addColorStop(0, `rgb(255,${150 + 25 * Math.sin(t * 5) | 0},60)`); q.addColorStop(0.45, '#A8390E'); q.addColorStop(1, '#1E0E08'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y + 6, 168, 96, 0, 0, 7); g.fill(); g.clip();
  for (let i = 0; i < 46; i++) { const a = x - 160 + (i * 73) % 320, b = y + 72 + (i * 31) % 34, k = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); g.fillStyle = `rgb(${200 + 55 * k | 0},${50 + 90 * k | 0},${16 + 20 * k | 0})`; g.beginPath(); g.ellipse(a, b, 7 + i % 6, 5 + i % 4, i, 0, 7); g.fill(); } g.restore();
}
/** a loaf of the shewbread, its foot at y: a floor and two walls folded up (Menachot 94b "כתיבה פרוצה"); k: 0 white … 1 golden */
function panimPic(g, x, y, w, k, glow) {
  const c = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), S = (a) => `rgb(${a})`, hi = c([250, 243, 224], [226, 164, 84]), lo = c([214, 200, 170], [148, 84, 34]), h = w * 0.52, t = w * 0.15; g.save(); if (glow) { g.shadowColor = '#FFD24A'; g.shadowBlur = 18; }
  const q = g.createLinearGradient(0, y - h, 0, y); q.addColorStop(0, S(hi)); q.addColorStop(1, S(lo)); g.fillStyle = q; g.beginPath(); g.moveTo(x - w / 2, y - 4); g.quadraticCurveTo(x - w / 2 - 3, y - h * 0.6, x - w / 2 + 1, y - h); g.quadraticCurveTo(x - w / 2 + t * 0.6, y - h - 6, x - w / 2 + t, y - h + 2); g.quadraticCurveTo(x - w / 2 + t + 2, y - t * 1.6, x - w / 2 + t * 1.7, y - t); g.lineTo(x + w / 2 - t * 1.7, y - t); g.quadraticCurveTo(x + w / 2 - t - 2, y - t * 1.6, x + w / 2 - t, y - h + 2); g.quadraticCurveTo(x + w / 2 - t * 0.6, y - h - 6, x + w / 2 - 1, y - h); g.quadraticCurveTo(x + w / 2 + 3, y - h * 0.6, x + w / 2, y - 4); g.quadraticCurveTo(x, y + 5, x - w / 2, y - 4); g.fill();
  g.shadowColor = 'transparent'; g.lineWidth = 1.5; g.strokeStyle = 'rgba(90,50,20,.6)'; g.stroke(); g.fillStyle = `rgba(110,56,18,${0.35 * k})`; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(x - w * 0.42 + (i * 37 % 84) / 100 * w, y - 3 - (i * 13 % 9), 3 + i % 3, 1.6, 0.2, 0, 7); g.fill(); } g.restore();
}
export const LECHEM_ACT = stationAct({
  k: 'lechem', walk: 'לשכת לחם הפנים · בית גרמו', quiet: false,
  stand: { x: LC.door.x + 3, z: LC.door.z + 4 },
  model: (lv, n) => makeLechem({ lv, n }),
  place: () => ({ x: LC.door.x, y: FL + 2, z: LC.door.z }),
  cam: () => (GOVA1 ? { eye: [LC.door.x + 4.4, FL + 4.5, LC.door.z + 9.4], aim: [LC.door.x - 0.9, FL + 1.9, LC.door.z + 1.6] } : LC.cam),
  build(A, D, S) { S.k = kohenMesh(A, { robe: '#EDE3C8' }); S.k.position.set(LC.door.x + 1.5, FL, LC.door.z + 1.5); if (TNUOT) { const t = tableMesh(A.T, 4, 2, 1.35); t.position.set(LC.door.x - 1, FL, LC.door.z + 2); A.G.add(t); S.b10 = bake(A, LC.door.x - 1, FL + 1.35, LC.door.z + 2); if (GOVA1) S.men9 = lechemMan(A, S, { x: LC.door.x - 1, y: FL + 1.35, z: LC.door.z + 2 }); } else A.box(4, 1, 2, A.mat('#8A6A4A'), LC.door.x - 1, FL + 0.5, LC.door.z + 2); },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); if (S.b10) S.b10.sync(D); D.time(dt); for (const [r, s] of [['wl', 0], ['wr', 1]]) { const f = A.has(r); if (f) { const was = D.wall[s] >= 0.6, h = f.data.h0 + (f.y0 - f.y) / 220; D.raise(s, Math.abs(h - 0.6) < 0.07 ? 0.6 : h);   /* (bodkim 14: the wall clicks to the cord, what is seen is what is measured) */ if (!was && D.wall[s] >= 0.6) { A.snd('pop'); A.buzz(12); } } } for (const [r, s] of [['hl', 0], ['hr', 1]]) { const f = A.has(r); if (f) D.hornUp(s, f.data.h0 + (f.y0 - f.y) / 220); } },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'mold') { const left = f.x < A.W / 2, horn = D.lv === 3 && f.y < A.H / 2; const side = left ? 0 : 1; f.data = { h0: horn ? D.horns[side] : D.wall[side] }; return (horn ? 'h' : 'w') + (left ? 'l' : 'r'); }
    if (D.phase === 'rada') { f.data = { t0: A.t }; return f.x < A.W / 2 ? 'rl' : 'rr'; }
    if (D.phase === 'oven') { const cx = A.W / 2, cy = A.H / 2 + 20; if (D.lv > 1 && Math.abs(f.y - cy - 22) < 40 && Math.abs(f.x - cx) < 140) { f.data = { loaf: 1 }; return 'peel'; }; return 'peel'; }
    return null;
  },
  up(f, A, D, S) {
    if (f.role === 'peel') { const dx = f.x - f.x0; if (dx > 70) D.takeOut(); else if (f.data && f.data.loaf && (dx < -50 || Math.hypot(dx, f.y - f.y0) < 24)) D.swap(); }   // (bodkim 14: a swipe that began on a loaf changed places and never took it out)
    if (f.role === 'rl' || f.role === 'rr') { const v = Math.max(0, f.x0 - f.x) / Math.max(0.05, A.t - f.data.t0) / 600; S.rv = S.rv || {}; S.rv[f.role] = v; if (S.rv.rl != null && S.rv.rr != null) { D.rada(S.rv.rl, S.rv.rr); S.rv = null; } else A.pop(A.W / 2, 164, 'שני האגודלים יחד!'); }
  },
  on: { mold(e, A) { A.snd(e.d <= LP.TOL ? 'chime' : 'thud'); }, low(e, A) { A.pop(A.W / 2, 164, 'הקירות נמוכים מדי', '#FFC0A0'); }, swap(e, A) { A.snd('pop'); }, raw(e, A) { A.pop(A.W / 2, 164, 'עוד לא: הלחם עוד לבן'); }, baked(e, A) { A.pop(A.W / 2, 164, e.ok ? 'אפוי שווה' : 'צד אחד שחום מדי', e.ok ? '#FFE9A0' : '#FFC0A0'); }, crack(e, A) { A.snd('crack'); A.buzz(60); A.pop(A.W / 2, 164, 'האגודלים לא יחד: הלחם נסדק', '#FFC0A0'); }, whole(e, A) { A.snd('starPop'); }, table(e, A, D, S, X) { try { X.play('fanfare'); X.sparks(LC.door.x, FL + 2, LC.door.z, 24); } catch (er) { /* */ } } },
  hint(D) { return { mold: Math.min(...D.wall) >= 0.6 ? 'הדפנות בגובה החוט. הקישו "אפו"' : D.lv === 3 ? 'שני אגודלים מרימים יחד: למטה דפנות, למעלה קרנות' : 'שני אגודלים: הרימו את שתי הדפנות עד החוט האדום', oven: D.lv === 1 ? 'חכו עד ששני הלחמים זהובים, והחליקו ימינה' : (Math.min(...D.b) >= LP.GOLD[0] ? 'זהובים! החליקו ימינה והוציאו' : 'צד אחד חם יותר: הקישו על לחם, והם יתחלפו'), rada: 'שני אגודלים מחליקים שמאלה, יחד' }[D.phase] || ''; },
  draw(A, D, S) {
    S.bt = []; const cx = A.W / 2, cy = A.H / 2 + 20;
    A.text(`זוג ${Math.min(D.pi + 1, D.pairs)} מתוך ${D.pairs}`, cx, 140, { px: 16 });
    if (D.phase === 'mold') { const h = 150; if (!S.b10) [0, 1].forEach((s) => { const x = cx + (s ? 90 : -110); A.rr(x, cy + 60 - h * D.wall[s], 20, h * D.wall[s], 6, '#C9A23A', '#8A6A2A', 2); if (D.lv === 3) A.rr(x + (s ? 0 : 10), cy + 60 - h * D.wall[s] - 40 * D.horns[s], 10, 40 * D.horns[s], 4, '#E9C46A'); }); if (!S.b10) A.rr(cx - 90, cy + 40, 180, 20, 8, '#D9B878'); if (!S.b10) A.seg({ x: cx - 130, y: cy + 60 - h * 0.6 }, { x: cx + 130, y: cy + 60 - h * 0.6 }, 'rgba(255,255,255,.4)', 2, [6, 6]); S.bt = [{ ...bigBtn(A, cx, A.H - 70, '🔥', 'אפו', Math.min(...D.wall) >= 0.6, 36), go: () => D.setMold() }]; if (Math.min(...D.wall) < 0.6) { const L = A.left(), R = A.right(); guide(A, L, { x: L.x, y: L.y - 100 }); guide(A, R, { x: R.x, y: R.y - 100 }); } else if (!A.F.size) A.hand(cx, A.H - 62); }
    if (D.phase === 'oven') {   // (rule 67 r1: no bar and no window: the colour through the oven's mouth; waiting never burns)
      if (S.b10) { ovenMouth(A.g, cx, cy + 10, A.t); for (let i = 0; i < 2; i++) panimPic(A.g, cx + (D.at[i] ? 70 : -70), cy + 44, 104, Math.min(1, D.b[i] / 1.1), D.gold(i)); if (Math.min(...D.b) >= LP.GOLD[0]) guide(A, { x: cx - 60, y: cy + 90 }, { x: cx + 110, y: cy + 90 }); else if (D.lv > 1 && Math.abs(D.b[0] - D.b[1]) > 0.25 && D.b[D.at[0] ? 1 : 0] > D.b[D.at[0] ? 0 : 1] && !A.F.size) A.hand(cx - 70, cy + 40); return; }   // ── tzevet-10 ──
      A.rr(cx - 170, cy - 70, 340, 170, 80, '#3A2418', '#8A5A3A', 6); A.rr(cx - 150, cy - 40, 300, 120, 60, `rgba(255,${120 + 40 * Math.sin(A.t * 3) | 0},40,.35)`);
      if (D.lv > 1) A.text('🔥 חם', cx - 90, cy - 54, { px: 13 });
      for (let i = 0; i < 2; i++) { const k = Math.min(1, D.b[i] / 1.1), x = cx + (D.at[i] ? 70 : -70); A.rr(x - 55, cy, 110, 44, 16, `rgb(${235 - 25 * k | 0},${225 - 85 * k | 0},${190 - 140 * k | 0})`, D.gold(i) ? '#FFD24A' : 'rgba(80,50,20,.6)', D.gold(i) ? 4 : 2); }
    }
    if (D.phase === 'rada') { if (S.b10) { A.text('⟵', cx + 104, cy, { px: 44 }); A.text('⟵', cx - 104, cy, { px: 44 }); panimPic(A.g, cx, cy + 26, 120, 1); } else A.text('⟵ 🍞 ⟵', cx, cy, { px: 40, stroke: false }); A.button(A.left().x, A.left().y, 40, '👍'); A.button(A.right().x, A.right().y, 40, '👍'); const L = A.left(), R = A.right(); guide(A, { x: L.x + 60, y: L.y }, { x: L.x - 50, y: L.y }); guide(A, { x: R.x + 30, y: R.y }, { x: R.x - 90, y: R.y }); }
  },
});

/* ───────── בן אחיה ───────── */
export const BENACHIYA_ACT = stationAct({
  k: 'benachiya', walk: 'בן אחיה · היין הנכון', quiet: false,
  stand: { x: BN.door.x + 3, z: BN.door.z + 4 },
  model: (lv, n, X) => makeBenachiya({ lv, n, shelf: shelfOf(X) }),
  place: () => ({ x: BN.door.x, y: FL + 2, z: BN.door.z }),
  cam: () => (GOVA1 ? { eye: [BN.door.x + 5.6, FL + 4.3, BN.door.z + 8.4], aim: [BN.door.x - 0.1, FL + 2.1, BN.door.z + 1.4] } : BN.cam),
  build(A, D, S) { S.k = kohenMesh(A, GOVA1 ? { id: 'kohen-memune' } : { robe: '#8A7A5A' }); S.k.position.set(BN.door.x + 1.5, FL, BN.door.z + 1.5); if (GOVA1) S.men9 = benachiyaMan(A, S, BN); },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); if (A.has('pour')) D.pourSample(dt); },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'sort') { if (D.sample < 0.3) return 'pour'; S.last = { x: f.x, y: f.y }; return 'swirl'; }
    if (D.phase === 'serve') { const j = jugAt(A, D, f); if (j >= 0) { S.j = j; return 'cup'; } }
    return null;
  },
  move(f, A, D, S) { if (f.role === 'swirl' && S.last) { const d = Math.hypot(f.x - S.last.x, f.y - S.last.y); S.last = { x: f.x, y: f.y }; D.swirlBy(d / 620); } },
  up(f, A, D, S) { if (f.role === 'cup') { const q = clamp((f.y0 - f.y) / (A.H < 460 ? 150 : 200), 0, 1); const r = D.serve(S.j, q); if (r === 'bad') A.pop(A.W / 2, 164, 'מהכד הזה לא מוזגים', '#FFC0A0'); else A.snd('pop'); } },
  on: { sign(e, A) { A.snd('chime'); }, sorted(e, A) { A.snd(e.ok ? 'starPop' : 'thud'); if (!e.ok) A.pop(A.W / 2, 164, e.good ? 'היין צלול, והוא טוב. בחרו שוב' : 'היין עכור, והוא מזיק. בחרו שוב', '#FFC0A0'); }, serve(e, A) { A.pop(A.W / 2, 164, 'הכהנים באים: מזגו מכד טוב, עד הקו'); }, cup(e, A) { if (!e.ok) A.pop(A.W / 2, 164, 'לא בקו', '#FFC0A0'); } },
  hint(D) { if (D.phase === 'sort') return D.sample < 0.3 ? 'גררו למעלה: מוזגים מעט לכוס' : D.sign() ? (D.lv === 1 ? 'יין צלול טוב לבטן. יין עכור מזיק. ומה כאן?' : 'הסתכלו ביין: לאיזה מדף?') : 'סובבו את הכוס בעיגולים: השמרים יראו'; return 'גררו מכד טוב למעלה: הכוס מתמלאת עד הקו'; },
  draw(A, D, S) {
    S.bt = []; const cx = A.W / 2, cy = A.H / 2;
    D.jugs.forEach((j, i) => { const p = jugPos(A, D, i), cur = D.phase === 'sort' && i === D.ji; A.rr(p.x - 20, p.y - 30, 40, 60, 12, '#8A5A3A', cur ? '#FFD24A' : j.known ? (j.good ? '#9FD08A' : '#E07A5A') : '#5A3A2A', cur ? 4 : 3); A.text(j.known ? (j.good ? '✓' : '✗') : '?', p.x, p.y, { px: 18 }); });
    const low = A.H < 460, cy9 = low ? 218 : cy; if (!low) A.text('המדף', cx, 140, { px: 14 });
    if (D.phase === 'sort') {
      const cy = cy9, s = D.sign(), r = 60; A.disc(cx, cy + 40, r, 'rgba(240,230,220,.3)', '#FFE9A0', 3); A.disc(cx, cy + 40 + r * (1 - D.sample) * 0.5, r * Math.sqrt(D.sample) * 0.9, '#7A1A3A');
      if (D.sample >= 0.3 && !s && A.g) { A.g.save(); A.g.lineWidth = 7; A.g.lineCap = 'round'; A.g.strokeStyle = 'rgba(255,255,255,.25)'; A.g.beginPath(); A.g.arc(cx, cy + 40, r + 9, 0, 7); A.g.stroke(); A.g.strokeStyle = '#FFD24A'; A.g.beginPath(); A.g.arc(cx, cy + 40, r + 9, -1.571, -1.571 + 6.283 * D.swirl); A.g.stroke(); A.g.restore(); }   // (bodkim 14: the first slow rounds are seen to count)
      if (D.swirl > 0) A.seg({ x: cx + Math.cos(A.t * 8) * 30, y: cy + 40 + Math.sin(A.t * 8) * 30 }, { x: cx + Math.cos(A.t * 8 + 1) * 30, y: cy + 40 + Math.sin(A.t * 8 + 1) * 30 }, 'rgba(255,255,255,.4)', 3);
      if (s) { S.sAt = S.sAt == null ? A.t : S.sAt; const u = Math.min(1, (A.t - S.sAt) / 1.6);   // (rule 67 r1, Gemini: no words; the wine shows it: the lees sink in the good, swirl up in the harmful) [מח]
        if (s === 'clear') { for (let k = 0; k < 10; k++) A.disc(cx - 27 + k * 6, cy + 40 + 8 + 38 * u - (k % 3) * 3 * (1 - u), 3, 'rgba(60,20,20,.9)'); A.disc(cx - 14, cy + 20, 8, 'rgba(255,255,255,.35)'); }
        else { A.disc(cx, cy + 40, 50, 'rgba(190,150,140,.35)'); for (let k = 0; k < 14; k++) A.disc(cx + Math.cos(A.t * 2 + k) * (10 + k * 2.2), cy + 40 + Math.sin(A.t * 2.4 + k * 1.3) * 30 - 6 * u, 3, 'rgba(90,50,40,.85)'); } }
      else S.sAt = null;
      if (!s) { if (D.sample < 0.3) guide(A, { x: cx + 130, y: A.H - 70 }, { x: cx + 130, y: A.H - 170 }); else if (!A.F.size) A.hand(cx + 46 * Math.cos(A.t * 3), cy + 44 + 34 * Math.sin(A.t * 3)); }
      if (s) S.bt = [{ ...bigBtn(A, A.right().x, A.right().y, '✓', 'למדף הטוב'), go: () => D.sort(true) }, { ...bigBtn(A, A.left().x, A.left().y, '✗', 'למדף המזיק'), go: () => D.sort(false) }];
    }
    if (D.phase === 'serve') { A.text(`כוסות ${D.served}/${D.need}`, cx, low ? 132 : cy + 120, { px: 16 }); const f = A.has('cup'), g9 = D.jugs.findIndex((j) => j.good), p9 = jugPos(A, D, Math.max(0, g9)); if (!D.served) guide(A, p9, { x: p9.x, y: p9.y - 90 }); if (f) { const q = clamp((f.y0 - f.y) / (low ? 150 : 200), 0, 1), cy = low ? 170 : A.H / 2; A.rr(cx - 30, cy - 20, 60, 90, 10, 'rgba(240,230,220,.3)', '#FFE9A0', 3); A.rr(cx - 26, cy + 66 - 82 * q, 52, 82 * q, 8, '#7A1A3A'); A.seg({ x: cx - 40, y: cy + 66 - 82 * BA.LINE }, { x: cx + 40, y: cy + 66 - 82 * BA.LINE }, '#FFF', 2); } }
  },
});
function jugPos(A, D, i) { const n = D.jugs.length, w = Math.min(70, (A.W - 200) / n); return { x: A.W / 2 + ((n - 1) / 2 - i) * w, y: A.H < 460 ? (D.phase === 'serve' ? A.H - 62 : 142) : 190 }; }
function jugAt(A, D, f) { for (let i = 0; i < D.jugs.length; i++) { const p = jugPos(A, D, i); if (Math.abs(f.x - p.x) < 30 && Math.abs(f.y - p.y) < 40) return i; } return -1; }

/* ───────── הנעילה ───────── */
export const NEILAH_ACT = stationAct({
  k: 'neilah', walk: 'הנעילה · שערי העזרה בלילה', quiet: false,
  stand: { x: NL.moked.x + 4, z: NL.moked.z + 4 },
  model: (lv, n) => makeNeilah({ lv, n }),
  place: (D) => { const g = D.cur && NL.gates.find((q) => q.k === D.cur); return g ? { x: g.x, y: FL + 3, z: g.z } : { x: NL.moked.x, y: FL + 3, z: NL.moked.z }; },
  cam: (A, D) => OR && D.phase === 'tablet' ? nearSlab() : NL.cam.night,
  build(A, D, S, X) { S.k = kohenMesh(A); S.k.position.set(NL.moked.x + 2, FL, NL.moked.z + 2);
    if (OR && D.phase === 'tablet') {   // ── tzevet-10 ── (Middot 1:9: the slab, its ring and the keys on their chain under it; it was a card on the screen and the eye was over the whole courtyard)
      const T = A.T; S.tv = tavla(T, new T.MeshStandardMaterial({ color: '#F1ECE0', roughness: 0.35 }), new T.MeshStandardMaterial({ color: '#B8863C', roughness: 0.35, metalness: 0.8 })); S.tv.g.position.set(SLAB7[0], FL + 0.04, SLAB7[1]); S.tv.g.scale.setScalar(1.25); S.tv.set(0); S.k.parent.add(S.tv.g);
      try { X.stages.subSet('lishka:slab', false); } catch (e) { /* */ }
      S.lamp7 = new T.PointLight(0xFFC080, 14, 14, 1.4); S.lamp7.position.set(SLAB7[0] + 1.6, FL + 3.4, SLAB7[1] + 1.4); S.k.parent.add(S.lamp7);
      S.k.position.set(SLAB7[0] + (GOVA1 ? 1.35 : 1.75), FL, SLAB7[1] - 0.1); S.k.rotation.y = Math.atan2(-1, 0);
    } if (GOVA1) S.men9 = neilahMen(A, S, NL); },
  dispose(A, D, S, X) { if (S.leaves9) try { S.leaves9.back(); } catch (e) { /* */ } if (S.tv) try { X.stages.subSet('lishka:slab', true); } catch (e) { /* */ } },
  frame(dt, A, D, S, X) { if (S.men9 && D.phase !== 'tablet') { const near = S.men9(dt, D), key = near ? D.cur : ''; if (S.cam9 !== key && (S.cam9 != null || key)) { S.cam9 = key; const g = key && NL.gates.find((q) => q.k === key), c = g ? gateCam9(g) : NL.cam.night; try { X.shot(c.eye, c.aim, 1.4); } catch (e) { /* */ } } }   // ── bamai-3 ──
    if (S.tv) { const u = D.phase === 'tablet' ? Math.min(1, (S.lift || 0) / 0.7) : 1; S.lk = (S.lk || 0) + (u - (S.lk || 0)) * Math.min(1, dt * 6); S.tv.set(S.lk); if (D.phase !== 'tablet' && !S.went) { S.went = A.t; } if (S.went && !S.far && A.t - S.went > 1.3) { S.far = 1; S.tv.keys.userData.taken = 1; S.lamp7.visible = false; try { X.shot(NL.cam.night.eye, NL.cam.night.aim, 1.6); } catch (e) { /* */ } } }
    if (S.tv && S.slab9 && D.phase === 'tablet') S.slab9(dt);
    if (D.phase === 'tablet') { if (A.has('tl') && A.has('tr')) { S.lift = (S.lift || 0) + dt; if (S.lift > 0.7) D.lift(); } else S.lift = 0; } },
  claim(f, A, D, S) {
    if (D.phase === 'tablet') return f.x < A.W / 2 ? 'tl' : 'tr';   // (the marble tablet: both thumbs lift it by its ring)
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'gates' && !D.cur) { for (const g of NL.gates) { if (!D.gates.includes(g.k) || D.locked.includes(g.k)) continue; const p = A.scr(g.x, FL + 3, g.z); if (Math.hypot(f.x - p.x, f.y - p.y) < 50) { D.pick(g.k); A.snd('ui'); return null; } } }
    if (D.phase === 'gates' && D.cur && D.step !== 'key') return 'swipe';
    return null;
  },
  up(f, A, D) { if (f.role !== 'swipe') return; if (Math.abs(f.x - f.x0) < 60) { A.pop(A.W / 2, 164, D.step === 'close' ? 'החליקו: סוגרים את הדלתות' : 'גררו את הנגר לרוחב'); return; } if (D.step === 'close') D.close(); else D.bar(); },
  on: { boom(e, A) { A.snd('thud'); A.buzz(40); }, bar(e, A) { A.snd('creak'); }, jam(e, A) { A.snd('thud'); A.buzz(60); A.pop(A.W / 2, 164, 'המפתח לא נכנס: צורה אחרת', '#FFC0A0'); }, locked(e, A, D, S, X) { A.snd('chime'); const g = NL.gates.find((q) => q.k === e.g); try { X.sparks(g.x, FL + 3, g.z, 10); } catch (er) { /* */ } }, chain(e, A, D) { A.pop(A.W / 2, 164, D.lv === 1 ? 'השערים שלכם נעולים. חברים נעלו את השאר' : 'כל השערים נעולים. תלו את המפתחות בשלשלת'); }, hung(e, A) { A.snd('fanfare'); } },
  hint(D) { if (D.phase === 'tablet') return 'שני האגודלים: הרימו את טבלת השיש בטבעת. המפתחות תחתיה'; if (D.phase === 'chain') return 'הקישו: המפתחות חוזרים לשלשלת'; if (!D.cur) return D.lv === 3 ? 'הקישו על שער במפה. הסבב נגמר בבית המוקד' : 'הקישו על שער במפה'; return `${GATE_NAMES[D.cur]}: ${{ close: 'החליקו: סוגרים', bar: 'גררו את הנגר', key: 'איזה מפתח מתאים לחור? הסתכלו על השיניים' }[D.step]}`; },
  draw(A, D, S) {
    S.bt = [];
    if (!S.tv || S.far) for (const g of NL.gates) { if (!D.gates.includes(g.k)) continue; const p = A.scr(g.x, FL + 3, g.z), dn = D.locked.includes(g.k); A.disc(p.x, p.y, 26, dn ? 'rgba(120,200,120,.6)' : 'rgba(255,210,90,.25)', D.cur === g.k ? '#FFF' : '#FFD24A', 3); A.text(dn ? '🔒' : D.lv === 1 ? D.keyOf(g.k) : '🚪', p.x, p.y, { px: 18 }); A.text(GATE_NAMES[g.k].replace('שער ', ''), p.x, p.y + 38, { px: 12 }); }
    if (D.phase === 'tablet') { const u = Math.min(1, (S.lift || 0) / 0.7); if (!S.tv) { A.rr(A.W / 2 - 120, A.H - 130 - 30 * u, 240, 70, 10, '#E8E2D4', '#8A7A60', 3); A.disc(A.W / 2, A.H - 95 - 30 * u, 12, null, '#6A5A40', 4); } A.button(A.left().x, A.left().y, 40, '👍', { line: A.has('tl') ? '#FFD24A' : null }); A.button(A.right().x, A.right().y, 40, '👍', { line: A.has('tr') ? '#FFD24A' : null }); if (!A.F.size) for (const p of [A.left(), A.right()]) A.hand(p.x, p.y + 8); }
    if (D.phase === 'chain') S.bt = [{ ...bigBtn(A, A.W / 2, A.H - 80, '⛓', 'תלו'), go: () => D.hang() }];
    if (D.cur && D.step === 'key') { keyhole(A, A.W / 2, A.H - 200, D.teeth(D.keyOf(D.cur))); S.bt = D.choices(D.cur).map((k, i) => { const x = A.W / 2 + (i - 1) * 140, y = A.H - 70; keyShape(A, x, y, D.teeth(k), D.lv === 1 ? k : ''); return { x, y, r: 50, go: () => D.key(k) }; }); }
    if (D.cur && D.step !== 'key') A.text(D.step === 'close' ? '⟵ 🚪 ⟶' : '⟵ ▬ ⟶', A.W / 2, A.H - 90, { px: 34 });
    if (D.cur && D.step !== 'key') guide(A, { x: A.W / 2 - 110, y: A.H - 80 }, { x: A.W / 2 + 90, y: A.H - 80 });
    if (D.phase === 'gates' && !D.cur && (!S.tv || S.far) && !A.F.size) { const g = NL.gates.find((q) => D.gates.includes(q.k) && !D.locked.includes(q.k) && (D.lv < 3 || q.k !== 'moked')); if (g && D.locked.length < 2) { const p = A.scr(g.x, FL + 3, g.z); A.hand(p.x, p.y + 6); } }
  },
});

/** a keyhole's silhouette (the teeth it takes) and a key with its teeth — matched by eye (rule 67 r1 self-check: The Room) */
function keyhole(A, x, y, t) { A.rr(x - 70, y - 34, 140, 68, 12, '#2A2018', '#8A7A60', 3); for (let i = 0; i < 3; i++) A.rr(x - 40 + i * 30, y - 6 - t[i] * 7, 16, 12 + t[i] * 7, 3, '#0A0806'); }
function keyShape(A, x, y, t, mark) { A.disc(x - 38, y, 14, null, '#C9A23A', 5); A.rr(x - 24, y - 4, 64, 8, 4, '#C9A23A'); for (let i = 0; i < 3; i++) A.rr(x - 2 + i * 14, y + 3, 9, t[i] * 6, 2, '#C9A23A'); if (mark) A.text(mark, x - 38, y, { px: 12 }); }

/* ───────── השיחין ───────── */
const SCELL = (A) => (A.H < 460 ? Math.min(39, (A.H - 122) / SC.H) : Math.min(56, (A.W - 160) / SC.W, (A.H - 230) / SC.H));   /* (bodkim 15: a square was 22 pixels on a phone) */
const scOrg = (A) => { const c = SCELL(A); return { x: A.W / 2 - c * SC.W / 2, y: A.H < 460 ? 112 : 130, c }; };
/** a column with no rock and no road, for the teaching hand */
const scCol = (D) => { for (const x of [5, 6, 4, 7, 3, 8, 2, 9, 1, 0]) if (Array.from({ length: SC.H }, (_, y) => D.cell(x, y)).every((q) => q === 's' || q === 'f')) return x; return null; };
/** is there a dug channel's lower end with no pit yet */
const loose = (D) => D.dug.find((i) => { const x = i % SC.W, y = Math.floor(i / SC.W), dn = i + SC.W; if (D.pits.includes(i) || D.pits.includes(dn) || D.dug.includes(dn)) return false; const near = [x > 0 ? i - 1 : -1, x < SC.W - 1 ? i + 1 : -1]; return !(near.some((q) => D.pits.includes(q)) || (y > 0 && near.some((q) => D.dug.includes(q) && D.dug.includes(q + SC.W)))); });
const scAt = (A, f) => { const o = scOrg(A), x = SC.W - 1 - Math.floor((f.x - o.x) / o.c), y = Math.floor((f.y - o.y) / o.c); return x >= 0 && y >= 0 && x < SC.W && y < SC.H ? { x, y } : null; };
const CELLC = { s: '#A88A5A', f: '#C8A878', r: '#7A7670', v: '#8A8478', d: '#D8C8A0' };
export const SHICHIN_ACT = stationAct({
  k: 'shichin', walk: 'השיחין · מפת המים סביב ירושלים', quiet: false,
  stand: { x: 0, z: 40 },
  place: () => ({ x: 0, y: FL + 2, z: 0 }),
  model: (lv, n) => makeShichin({ lv, n }),
  cam: () => MY.cam,
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    const c = scAt(A, f); if (!c) return null; if (D.cell(c.x, c.y) === 'r') { D.readRock(c.x, c.y); A.snd('chime'); return null; } f.data = { c, t: A.t, moved: false }; return 'dig';
  },
  move(f, A, D) { const c = scAt(A, f); if (!c || (c.x === f.data.c.x && c.y === f.data.c.y)) return; if (!f.data.moved) { f.data.moved = true; D.dig(f.data.c.x, f.data.c.y); } D.dig(c.x, c.y); f.data.c = c; },
  up(f, A, D) { if (f.data.moved) return; const c = f.data.c; if (A.t - f.data.t > 0.4) { const r = D.pit(c.x, c.y); A.snd(r === 'ok' ? 'pop' : 'ui'); if (r === 'max') A.pop(A.W / 2, 164, `${D.nPits} בורות לכל היותר`); } else D.dig(c.x, c.y); },
  on: { veins(e, A) { A.pop(A.W / 2, 164, 'השרברובין נראים: עד היכן הם מגיעים'); }, rock(e, A) { A.snd('thud'); }, road(e, A) { A.pop(A.W / 2, 164, 'דרך עולי הרגל: לא חופרים עליה', '#FFC0A0'); }, dig(e, A) { A.snd('ui'); }, rain(e, A, D) { A.snd('chime'); A.pop(A.W / 2, 164, `${e.full.length} מתוך ${D.nPits} מלאים${e.spring.length ? ' · מעיין מהשרברובין!' : ''}`); }, cistern(e, A) { A.snd('fanfare'); A.buzz([30, 30, 60]); } },
  hint(D) { if (!D.dug.length) return D.lv >= 2 && !D.read ? 'הקישו על סלע: נחוניא ידע למצוא בו מים' : 'גררו מלמעלה למטה: חופרים תעלה לגשם'; if (D.pits.length < D.nPits && D.pits.length && !loose(D)) return `חפרו עוד תעלה מלמעלה: חסר עוד בור (${D.pits.length}/${D.nPits})`; if (D.pits.length < D.nPits) return `לחצו לחיצה ארוכה בסוף התעלה: בור למים (${D.pits.length}/${D.nPits})`; return 'הקישו גשם, והמים ירדו אל הבור'; },
  draw(A, D, S) {
    const o = scOrg(A), w = D.rains ? D.wet() : null;
    if (OR) hillside(A, o, SC.W, SC.H, Array.from(D.field)); A.text('☁ הגשם בא מכאן ☁', A.W / 2, o.y - 16, { px: 13 });
    for (let y = 0; y < SC.H; y++) for (let x = 0; x < SC.W; x++) {
      const i = y * SC.W + x, c = D.field[i], sx = o.x + (SC.W - 1 - x) * o.c, sy = o.y + y * o.c;
      if (!OR) A.rr(sx + 1, sy + 1, o.c - 2, o.c - 2, 5, CELLC[c], null);
      if (c === 'r' && D.read) A.seg({ x: sx + 6, y: sy + o.c / 2 }, { x: sx + o.c - 6, y: sy + o.c / 2 + 4 }, 'rgba(120,180,230,.7)', 2);
      if (c === 'v' && D.read) { A.seg({ x: sx + 4, y: sy + 6 }, { x: sx + o.c / 2, y: sy + o.c / 2 }, 'rgba(120,200,255,.9)', 3); A.disc(sx + o.c / 2, sy + o.c / 2, 5 + Math.sin(A.t * 5), 'rgba(140,210,255,.9)'); }
      if (c === 'd') A.text('👣', sx + o.c / 2, sy + o.c / 2, { px: 12, stroke: false });
      if (D.dug.includes(i) && OR) ditch(A, sx, sy, o.c, !!(w && w.has(i)), A.t); else if (D.dug.includes(i)) A.rr(sx + o.c * 0.3, sy + 2, o.c * 0.4, o.c - 4, 4, w && w.has(i) ? '#5AA8E8' : '#5A4028');
      if (D.pits.includes(i) && OR) cistern(A, sx + o.c / 2, sy + o.c / 2, o.c * 0.38, D.full.includes(i), A.t); else if (D.pits.includes(i)) A.disc(sx + o.c / 2, sy + o.c / 2, o.c * 0.36, D.full.includes(i) ? '#5AA8E8' : '#3A2818', '#E9C46A', 2);
    }
    if (S.rainT && A.t - S.rainT < 1.6) { const u = A.t - S.rainT; for (let k = 0; k < 90; k++) { const x = o.x + ((k * 73.7) % (SC.W * o.c)), y = o.y - 30 + ((k * 41.3 + u * 620) % (SC.H * o.c + 30)); A.seg({ x, y }, { x: x - 3, y: y + 13 }, 'rgba(190,225,250,.65)', 2); } }
    S.bt = [{ ...bigBtn(A, A.right().x, A.right().y, '🌧', `גשם (${D.rains})`, D.pits.length > 0), go: () => { S.rainT = A.t; A.snd('ui'); if (!D.pits.length) A.pop(A.W / 2, 164, 'המים נבלעו באדמה. חפרו להם בור', '#FFC0A0'); else D.rain(); } }];   // (bodkim 15: the rain falls also with no pit, and is swallowed)
    { const f = A.has('dig'); if (f && f.data && !f.data.moved) { const u = Math.min(1, (A.t - f.data.t) / 0.4); A.disc(f.x, f.y, 12 + 16 * u, null, u >= 1 ? '#7CE08A' : '#FFD24A', 4); } }
    { const x = scCol(D), P = (cx, cy) => ({ x: o.x + (SC.W - 1 - cx + 0.5) * o.c, y: o.y + (cy + 0.5) * o.c }); if (D.lv >= 2 && !D.read && !D.dug.length) { const i = D.field.indexOf('r'); if (i >= 0 && !A.F.size) { const p = P(i % SC.W, Math.floor(i / SC.W)); A.hand(p.x, p.y); } } else if (x != null && !D.done) { if (!D.dug.length) guide(A, P(x, 0), P(x, SC.H - 1)); else if (!D.pits.length) { const e = D.dug[D.dug.length - 1], p = P(e % SC.W, Math.floor(e / SC.W)); if (!A.F.size) { A.disc(p.x, p.y, 12 + 14 * (A.t % 1.4) / 1.4, null, '#FFD24A', 3); A.hand(p.x, p.y); } } else if (D.pits.length < D.nPits && loose(D) == null) { const q = [5, 6, 4, 7, 3, 8, 2, 9, 1, 0].find((c) => Array.from({ length: SC.H }, (_, y) => y * SC.W + c).every((i) => 'sf'.includes(D.field[i]) && !D.dug.includes(i) && !D.pits.includes(i))); if (q != null) guide(A, P(q, 0), P(q, SC.H - 1)); } else if (D.pits.length < D.nPits) { const e = loose(D), p = P(e % SC.W, Math.floor(e / SC.W)); if (!A.F.size) A.hand(p.x, p.y); } else if (D.pits.length >= D.nPits && !A.F.size) A.hand(A.right().x, A.right().y + 8); } }
  },
});

/* ───────── אמת המים ───────── */
const shaftX = (A, D, i) => A.W - 120 - i * ((A.W - 240) / Math.max(1, D.shafts - 1));
/** the last shaft known to have water, the first known to be dry */
const span = (D) => { const k = Object.keys(D.opened).map(Number); return { a: Math.max(0, ...k.filter((i) => D.opened[i] === 'flow')), b: Math.min(D.shafts, ...k.filter((i) => D.opened[i] === 'dry')) }; };
const amaY = (A) => (A.H < 460 ? 226 : A.H / 2);   // (bodkim 15: the bar lay over the shafts' heads)
export const AMA_ACT = stationAct({
  k: 'ama', walk: 'אמת המים · מעיטם אל העזרה', quiet: false,
  stand: { x: 0, z: 40 },
  place: () => ({ x: 0, y: FL + 2, z: 0 }),
  model: (lv, n) => makeAma({ lv, n }),
  cam: () => MY.cam,
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'fix') { S.hold = A.t; return 'fix'; }
    if (D.phase === 'find') { const y = amaY(A); for (let i = 0; i < D.shafts; i++) if (Math.abs(f.x - shaftX(A, D, i)) < 34 && f.y > y - 130 && f.y < y + 14) { const r = D.open(i); if (r) A.snd(r === 'flow' ? 'chime' : 'thud'); return null; } for (let i = 0; i < D.shafts; i++) { const mx = i + 1 < D.shafts ? (shaftX(A, D, i) + shaftX(A, D, i + 1)) / 2 : shaftX(A, D, i) - 50; if (Math.abs(f.x - mx) < 26 && Math.abs(f.y - (y + 60)) < 30) { const r = D.mark(i); if (r === 'wrong') A.pop(A.W / 2, 164, 'לא כאן', '#FFC0A0'); return null; } } }
    return null;
  },
  frame(dt, A, D, S) { if (D.phase === 'fix' && S.hold && A.t - S.hold > 0.9) { S.hold = null; const r = D.fix('seal'); A.snd(r === 'wrong' ? 'thud' : 'pop'); } },
  move(f, A, D, S) { if (f.role === 'fix' && Math.abs(f.x - f.x0) > 30) S.hold = null; },
  up(f, A, D, S) { if (f.role !== 'fix') return; S.hold = null; if (Math.abs(f.x - f.x0) > 60) { S.sw = (S.sw | 0) + 1; A.snd('ui'); if (S.sw >= 3) { S.sw = 0; D.fix('sweep'); } } },
  on: { found(e, A) { A.snd('starPop'); A.pop(A.W / 2, 164, 'נמצא! עכשיו מתקנים בידיים'); }, flows(e, A) { A.snd('fanfare'); A.buzz([30, 30, 60]); }, stillBad(e, A) { A.pop(A.W / 2, 164, 'לא זה התיקון', '#FFC0A0'); } },
  endMs: 4600,
  hint(D) { if (D.phase !== 'find') return D.lv < 3 ? 'המים סתומים! החליקו שלוש פעמים, וגרפו' : 'סתימה? החליקו שלוש פעמים. דליפה? לחצו ארוך'; const o = Object.values(D.opened); return !o.length ? 'המים נעצרו בדרך. הקישו על פיר: יש בו מים?' : o.includes('flow') && o.includes('dry') ? (span(D).b - span(D).a > 1 ? 'התקלה בין המים ליבש. פתחו פיר באמצע' : 'הקישו על החץ שבין פיר עם מים לפיר יבש') : o.includes('flow') ? 'יש מים: התקלה בהמשך. בדקו פיר הלאה' : 'יבש: התקלה לפני כן. בדקו פיר קודם'; },
  draw(A, D, S) {
    S.bt = []; const y = amaY(A);
    if (OR) aqueduct(A, y, Array.from({ length: D.shafts })); else A.rr(80, y - 10, A.W - 160, 20, 10, 'rgba(120,110,90,.8)', '#5A4A30', 2); A.text('עיטם ⟵', A.W - 60, y - 30, { px: 13 }); A.text('⟵ העזרה', 80, y - 30, { px: 13 });
    if (D.phase !== 'find') {   /* (bodkim 15: the blockage and its water are seen; the fixed channel runs to the court) */
      const g = A.g, fx = shaftX(A, D, Math.min(D.shafts - 1, Math.floor(D.fault))) - 40, k = D.done ? 3 : (S.sw | 0) + (A.has('fix') ? Math.min(0.9, Math.abs(A.has('fix').x - A.has('fix').x0) / 90) : 0); if (D.done && S.run == null) S.run = A.t;
      const x0 = D.done ? Math.max(0, fx - (A.t - S.run) * (fx / 2.4 + 60)) : D.kind === 'block' ? fx + 26 : fx - 4, wv = (x) => y - 5 + 1.8 * Math.sin(x * 0.09 + A.t * 6);
      g.save(); const q = g.createLinearGradient(0, y - 6, 0, y + 13); q.addColorStop(0, '#A9DDF2'); q.addColorStop(1, '#3C7EA6'); g.fillStyle = q; g.beginPath(); g.moveTo(A.W + 5, y + 13); g.lineTo(x0, y + 13); for (let x = x0; x <= A.W + 5; x += 8) g.lineTo(x, wv(x)); g.closePath(); g.fill();
      if (D.done) { for (let i = 0; i < 16; i++) A.disc(x0 + 26 * ((i * 0.37) % 1), y - 6 + 16 * ((i * 0.61 + A.t * 2) % 1), 3, 'rgba(235,248,255,.9)'); if (x0 <= 2) A.text('💧 המים הגיעו לעזרה!', A.W / 2, y + 60, { px: 22, c: '#DFF4FF' }); }
      if (D.kind === 'block' && !D.done) { const n = Math.round(22 * (1 - k / 3.4)); for (let i = 0; i < n; i++) { const a = (i * 0.618) % 1, b = i / 22; g.fillStyle = ['#6B4E2E', '#8A7350', '#57412A', '#9C8A68'][i % 4]; g.beginPath(); g.ellipse(fx - 24 + a * 50 - 8 * b, y + 11 - 22 * b * (1 - Math.abs(a - 0.5)), 7 + 4 * ((i * 0.31) % 1), 5 + 2 * ((i * 0.77) % 1), i, 0, 7); g.fill(); } for (let i = 0; i < 6 && k > 0.5; i++) A.disc(fx - 26 - i * 9 - (A.t * 30) % 9, y + 9, 2.4, 'rgba(170,220,245,.9)'); }
      if (D.kind === 'leak' && !D.done) for (let i = 0; i < 9; i++) { const u = (A.t * 0.9 + i / 9) % 1; A.disc(fx + 6 * Math.sin(i * 4), y + 12 + 52 * u, 3 * (1 - u) + 1, 'rgba(120,190,235,.85)'); }
      g.restore();
    }
    if (D.kind === 'leak' && D.wetPatch() != null) { const x = shaftX(A, D, Math.min(D.shafts - 1, D.wetPatch())); A.disc(x + 20, y - 26, 16, 'rgba(80,140,200,.35)'); }
    for (let i = 0; i < D.shafts; i++) { const x = shaftX(A, D, i), o = D.opened[i]; if (OR) { well(A, x, y, !!o, o === 'flow', A.t); if (!o) A.text(String(i + 1), x, y - 128, { px: 17 }); } else { A.rr(x - 16, y - 90, 32, 80, 8, o ? 'rgba(40,30,20,.9)' : 'rgba(160,150,130,.9)', '#E9C46A', 2); A.text(o === 'flow' ? '💧' : o === 'dry' ? '—' : String(i + 1), x, y - 50, { px: 18 }); } if (D.phase === 'find' && i < D.shafts) { const mx = i + 1 < D.shafts ? (x + shaftX(A, D, i + 1)) / 2 : x - 50; A.text('⬇', mx, y + 60, { px: 18, c: '#FFE9A0' }); } }
    if (D.phase === 'find') A.text(`פתיחות ${D.opens} · יעד ${D.par}`, A.W / 2, y + 110, { px: 14 });
    if (D.phase === 'find' && lost(A, D) && !A.F.size) { const { a, b } = span(D); if (b - a > 1) { const i = Math.floor((a + b) / 2); A.hand(shaftX(A, D, i), y - 40); } else A.hand(a + 1 < D.shafts ? (shaftX(A, D, a) + shaftX(A, D, a + 1)) / 2 : shaftX(A, D, a) - 50, y + 66); }
    if (D.phase === 'fix' && !D.done) {   // (the fix by hand: the blockage swept in three swipes, the leak sealed by a long press with lime)
      const sp = shaftX(A, D, Math.min(D.shafts - 1, Math.floor(D.fault))) - 40; A.disc(sp, y, 30 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3);
      A.text(`🧹 החלקות ${S.sw | 0}/3${D.lv === 3 ? '   ·   🧱 לחיצה ארוכה' : ''}`, A.W / 2, Math.min(y + 150, A.H - 14), { px: 15 }); if (D.kind === 'block') guide(A, { x: sp - 60, y: y + 6 }, { x: sp + 70, y: y + 6 }); if (S.hold) A.disc(sp, y, 34 * Math.min(1, (A.t - S.hold) / 0.9), 'rgba(230,230,220,.6)'); }
  },
});
