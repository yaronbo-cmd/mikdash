/* ── build 159 ── h159/act-stations3.js — the five new stations of rank 3 in the world (rules: m-chavitin, m-dam, m-nituach, m-haalaa,
 * m-nisuch). Each is the skeleton of kit159 with its own world props, camera and two thumbs:
 *  · 3 חביתין (by Nikanor, BOOK.sB3.chavitin): LEFT holds the jug (oil, then hot water), RIGHT stirs circles; the dough's look tells
 *    (grain / sticky / smooth / cracks / a puddle). B–C: the halving cut and the comb of six; both thumbs roll each row (too fast =
 *    cracks); the griddle: drag a cake between centre and rim, tap it to turn (gold = the band); C: the halves to morning and evening.
 *  · 13 הדם (the ring, the corners, the yesod): both thumbs fold the legs (akeda); the linen screen; RIGHT holds the mizrak under the
 *    moving stream; B–C carry it (RIGHT steps, LEFT levels); THE GIFT: RIGHT draws one stroke round the corner; the red line WAKES
 *    (trembles, buzzes) before it is crossed; crossed = pasul at B–C → back to the zerika's start in ≤ 3 s with a full mizrak.
 *  · 14 ניתוח והדחה (the marble tables): RIGHT draws a cut through each joint in order (the bone band breaks it); then the rinse board:
 *    tap a pipe to turn it, "פתחו" sends the water; three washes make the bowls clear.
 *  · 22 אברים למזבח (the great pyre): the load in the hand; RIGHT drags it over the 3 × 3 field: a choked spot RESISTS (the load lags
 *    behind the thumb, smoke); lift = lay.
 *  · 23 ניסוך ושיר (the SW cups, the duchan): RIGHT tilts the wine (lift = stop); the memune shows the signs; answer: hold = tekia,
 *    three taps = terua, a swipe up = the sudar (only when the pourer bows); the song's light wave: at rest on the duchan's line = the
 *    perek's end (tekia), up in the air = a breath (nothing). */
import { mizrakPic } from '../olam/tnu-pic.js';   // ── bamai-2 ──
import { GOVA1 } from '../dmuyot/gova.js'; import { DAMCAM, NITCAM, HAACAM, haalaaShare, CHAVCAM, damMen, nituachMen, haalaaMen, chavitinMen, nitX } from './yad159.js';   // ── bamai-2 ──
import { kliMesh } from '../dmuyot/kelim.js'; import { boardPic, sheetPic, rollPic } from '../olam/tnu-batzek.js'; import { OR as OR3 } from '../olam/tnu-or.js'; import { logMesh10 } from '../olam/tnu-even.js'; import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { share } from '../olam/tnu-ezrach.js';   // ── tzevet-7 ──
import { duchan } from '../olam/leviim/duchan.js';   // ── leviim ──
import { tableMesh, linenScreen, bowlMesh, mound, panMesh, stoneMesh, lumps, coalLook, flameMesh } from '../olam/tnu-props.js';   // ── tzevet-8 ──
import { slab, channel, basin, spout, drain, edge } from '../olam/tnu-tzinor.js'; import { OR as OR10 } from '../olam/tnu-or.js';   // ── tzevet-10 ──
import { PB } from '../world/grid.js';   // ── tzevet-4 ──
import { makeChavitin, CH } from './m-chavitin.js';
import { makeDam, DM } from './m-dam.js';
import { makeNituach, JOINTS } from './m-nituach.js';
import { makeHaalaa, HA } from './m-haalaa.js';
import { makeNisuch, SIGNS, NS } from './m-nisuch.js';
import { stationAct, S3, S2, FL, TOP, kohenMesh, lambMesh, panel, bigBtn, hitBtn, inRect, LIFT, lift, guide } from './kit159.js';

const C3 = S3.chavitin, DA = S3.dam, NI = S3.nituach, HL = S3.haalaa, NS3 = S3.nisuch;
const TEX = { grain: ['גרגרים', '#D9C9A0'], sticky: ['דביק', '#E6D4A0'], smooth: ['חלק ומבריק', '#F4E2A8'], cracks: ['סדקים', '#C9B07A'], puddle: ['שלולית', '#C8B890'] };

/* ───────── 3 חביתין ───────── */
export const CHAVITIN_ACT = stationAct({
  k: 'chavitin', walk: 'החביתין · לשכת עושי החביתין ליד שער ניקנור',
  stand: { x: C3.x + 4, z: C3.z + 6 }, quiet: { x0: -20, x1: 10, z0: 0, z1: 28 },
  model: (lv, n) => makeChavitin({ lv, n }),
  place: () => ({ x: C3.pan.x, y: FL + 1.4, z: C3.pan.z }),
  cam: () => (GOVA1 ? CHAVCAM(C3) : C3.cam),
  build(A, D, S) {
    const T = A.T; if (TNUOT) { const t = tableMesh(T, 6, 2.4, 1); t.position.set(C3.x, FL, C3.z); A.G.add(t); } else A.box(6, 1, 2.4, A.mat('#B9A98A', { flatShading: true }), C3.x, FL + 0.5, C3.z);
    S.bowl = A.cyl(0.9, 0.5, A.mat('#8A6A3A'), A.G, 14); S.bowl.position.set(C3.x - 1.5, FL + 1.25, C3.z);
    S.dough = A.cyl(0.75, 0.2, A.mat('#D9C9A0', { flatShading: true })); S.dough.position.set(C3.x - 1.5, FL + 1.5, C3.z);
    S.pan = A.cyl(1.4, 0.12, A.mat('#3A3A40', { metalness: 0.6 }), A.G, 20); S.pan.position.set(C3.pan.x, FL + 1.2, C3.pan.z);
    if (TNUOT) {   // ── tzevet-8 ── (a kneading bowl of wood, a soft mound of dough, a griddle with its ears)
      for (const o of [S.bowl, S.dough, S.pan]) A.G.remove(o);
      S.bowl = bowlMesh(T, 0.95, 0.55, '#8A5E36', 0); S.bowl.position.set(C3.x - 1.5, FL + 1, C3.z); S.dough = mound(T, 0.78, 0.34, '#D9C9A0', 4, 0.05); S.dough.position.set(C3.x - 1.5, FL + 1.3, C3.z); S.pan = panMesh(T, 1.42, 0.16, '#55483E'); S.pan.position.set(C3.pan.x, FL + 1.12, C3.pan.z); A.G.add(S.bowl, S.dough, S.pan);
    }
    S.cakes = Array.from({ length: 6 }, () => { const c = A.cyl(0.29, 0.09, A.mat('#E8D6A0', { emissive: '#000000' }).clone(), A.G, 28); c.visible = false; return c; });
    S.k = kohenMesh(A); S.k.position.set(C3.x + 2.6, FL, C3.z + 1.6); S.k.rotation.y = Math.PI * 0.8;
    if (PB) {   // ── tzevet-4 ── (he stood inside the griddle, and it hung in the air: he works behind his table, it lies on a hearth of stones)
      S.k.position.set(C3.x - 0.6, FL, C3.z - 2); S.k.rotation.y = 0;
      const st = A.mat('#8E8068', { flatShading: true });
      if (TNUOT) { [[-0.95, 0.1], [0.95, 0], [0, -0.95], [-0.7, -0.7], [0.72, -0.72]].forEach(([x, z], i) => { const s = stoneMesh(T, 0.85, 1.12, 0.8, i + 1); s.position.set(C3.pan.x + x, FL, C3.pan.z + z); s.rotation.y = i * 1.1; A.G.add(s); }); const e = new T.Mesh(lumps(T, 1.2, 3), coalLook(new T.MeshStandardMaterial({ color: '#241612', roughness: 1, flatShading: true, emissive: '#FF4A0C', emissiveIntensity: 0.8 }))); e.position.set(C3.pan.x, FL + 0.02, C3.pan.z); A.G.add(e); } else
      for (const [x, z] of [[-0.95, 0], [0.95, 0], [0, -0.95]]) A.box(0.8, 1.1, 0.8, st, C3.pan.x + x, FL + 0.55, C3.pan.z + z);
      if (!TNUOT) A.box(1.1, 0.25, 1.1, A.mat('#FF7A2A', { emissive: '#FF5A10', emissiveIntensity: 0.8 }), C3.pan.x, FL + 0.13, C3.pan.z);
    }
    S.tray = bowlMesh(T, 0.95, 0.14, '#D8DEE6'); S.tray.position.set(C3.x - 0.1, FL + 1.02, C3.z - 0.1); A.G.add(S.tray); S.ready = 0;   // (27.12: what is baked is seen, on a silver tray)
    if (GOVA1 && TNUOT) S.men9 = chavitinMen(A, S, C3);   // ── bamai-2 ──
  },
  frame(dt, A, D, S, X) {
    D.time(dt); if (S.men9) S.men9(dt, D); if (D.done) S.dough.visible = false;
    panLens(D.phase === 'fry', S, X);
    if ((D.phase === 'oil' || D.phase === 'water') && A.has('jug')) D.pour(dt * 0.22);
    const t = TEX[D.texture ? D.texture() : 'grain'] || TEX.grain; S.dough.material.color.set(t[1]);
    D.cakes.forEach((c, i) => { const m = S.cakes[i]; m.visible = D.phase === 'fry' && !c.out; const p = cakeXZ(c, i); m.position.set(p.x, FL + 1.32, p.z); const k = Math.min(1.45, c.c) / 1.45; const g = CH.GOLD[0] / 1.45, a = Math.min(1, k / g), b = Math.max(0, (k - g) / (1 - g)); m.material.color.setRGB(0.95 - 0.1 * a * a - 0.25 * b, 0.89 - 0.4 * a * a - 0.22 * b, 0.74 - 0.62 * a * a - 0.03 * b); });
  },
  dispose(A, D, S, X) { panLens(false, S, X, true); },
  claim(f, A, D, S) {
    if (D.phase === 'oil' || D.phase === 'water') { if (f.x < A.W / 2) return 'jug'; S.last = { x: f.x, y: f.y }; return 'stir'; }
    if (D.phase === 'cut') return 'cut';
    if (D.phase === 'comb') return 'comb';
    if (D.phase === 'shape') { f.data = { t: A.t }; S.last = null; return 'roll'; }
    if (D.phase === 'fry') { const i = cakeAt(A, D, f); if (i >= 0) { f.data = { i, x0: f.x, y0: f.y }; return 'cake'; } return null; }
    if (D.phase === 'split') { D.halfTo(f.x > A.W / 2 ? 'boker' : 'erev'); A.snd('ui'); return null; }
    return null;
  },
  move(f, A, D, S) {
    if (f.role === 'stir') { const d = S.last ? Math.hypot(f.x - S.last.x, f.y - S.last.y) : 0; S.last = { x: f.x, y: f.y }; D.stirBy(d / 1400); }
    if (f.role === 'roll') { const d = Math.abs(f.x - (f.px || f.x)) + Math.abs(f.y - (f.py || f.y)); const dt = Math.max(0.016, A.t - (f.data.t || A.t)); f.data.t = A.t; f.px = f.x; f.py = f.y; if (d > 0) D.rollRow(D.rowsDone.length, d / 1200, d / dt); }
  },
  up(f, A, D, S) {
    if (f.role === 'cut') D.halve(Math.max(0.2, Math.min(0.8, (f.x - (A.W / 2 - 160)) / 320)));
    if (f.role === 'comb') D.comb(Math.max(0.1, Math.min(0.9, Math.abs(f.x - f.x0) / 320 + 0.15)));
    if (f.role === 'cake') { const c = D.cakes[f.data.i]; if (Math.hypot(f.x - f.data.x0, f.y - f.data.y0) < 18) { const r = D.flip(f.data.i); A.snd(r === 'raw' ? 'ui' : 'pop'); if (r === 'raw') A.pop(f.x, f.y - 40, 'עוד לא: הצבע לא הגיע'); } else { const p = A.scr(C3.pan.x, FL + 1.3, C3.pan.z); D.move(f.data.i, Math.hypot(f.x - p.x, f.y - p.y) < hotR(A) ? 'centre' : 'rim'); void c; } }
    S.last = null;
  },
  on: {
    oiled(e, A) { A.snd('chime'); A.pop(A.W / 2, 200, 'השמן נבלע. עכשיו המים החמים'); },
    dough(e, A) { A.snd(e.shine ? 'starPop' : 'thud'); },
    crack(e, A) { A.snd('crack'); A.buzz(20); A.pop(A.W / 2, 220, 'מהר מדי: השורה נסדקה', '#FFC0A0'); },
    flip(e, A, D, S, X) { if (e.g >= 40) try { X.sparks(C3.pan.x, FL + 1.6, C3.pan.z, 8); } catch (er) { /* */ } },
    out(e, A, D, S) { const n = S.ready++, m = A.cyl(0.29, 0.09, A.mat('#DDA03C'), A.G, 28), a = n % 6 * Math.PI / 3 + (n > 5 ? 0.5 : 0); m.position.set(S.tray.position.x + 0.55 * Math.cos(a), FL + 1.16 + 0.1 * Math.floor(n / 6), S.tray.position.z + 0.55 * Math.sin(a)); },
    gold(e, A, D, S, X) { try { X.play('fanfare'); X.sparks(C3.pan.x, FL + 2, C3.pan.z, 30); } catch (er) { /* */ } },
  },
  snapAt: ['row', 'pan'],
  hint(D) {
    return { oil: 'שמאל: החזיקו את הכד ושפכו שמן. ימין: עגולים בקערה עד שהבצק חלק', water: 'עכשיו מים חמים: לא שלולית ולא סדקים', cut: 'גררו קו: חוצים את העיסה לשניים', comb: 'גררו לרוחב: המסרק מחלק כל חצי לשש', shape: 'שפשפו לאורך השורה: לאט, שלא ייסדק', fry: 'במרכז חם, בשוליים קל. חלה זהובה? הקישו עליה', split: 'כל הקשה חוצה חלה: חצי לבוקר (ימין), חצי לערב (שמאל)' }[D.phase] || '';
  },
  draw(A, D, S) {
    const cx = A.W / 2, cy = A.H / 2 + 30;
    if (D.phase === 'oil' || D.phase === 'water') {
      const L = A.left(), R = A.right(), liq = D.phase === 'oil' ? D.oil : D.water, band = D.phase === 'oil' ? CH.OIL : CH.WATER;
      A.button(L.x, L.y, 46, D.phase === 'oil' ? '🫒' : '💧', { label: A.has('jug') ? 'שופכים…' : 'החזיקו', line: A.has('jug') ? '#FFD24A' : null });
      A.text('🌀', R.x, R.y, { px: 40, stroke: false }); A.hand(R.x, R.y);
      const gx = 40, gy = 170, gh = 160; A.rr(gx, gy, 22, gh, 10, 'rgba(20,14,8,.6)', '#FFE9A0', 2); A.rr(gx, gy + gh * (1 - band[1]), 22, gh * (band[1] - band[0]), 6, 'rgba(255,210,90,.45)'); A.rr(gx + 3, gy + gh * (1 - Math.min(1, liq)), 16, gh * Math.min(1, liq), 6, D.phase === 'oil' ? '#C8A43A' : '#9FC8E8');
      const t = TEX[D.texture()] || TEX.grain; A.text('הבצק: ' + t[0], cx, 160, { px: 18, c: D.texture() === 'smooth' ? '#CFF0C0' : '#FFE9A0' });
      A.rr(cx - 100, 180, 200, 10, 5, 'rgba(255,255,255,.15)'); A.rr(cx - 100, 180, 200 * Math.min(1, D.stir), 10, 5, '#FFD24A');
    }
    if (D.phase === 'cut' || D.phase === 'comb') {
      if (OR3 && A.g) { boardPic(A.g, cx, cy, 390, 352); sheetPic(A.g, cx, cy, 320, 320, { r: 160 }); } else A.disc(cx, cy, 160, '#E6D4A0', '#8A6A3A', 4);
      if (D.phase === 'cut') { const f = A.has('cut'); if (f) A.seg({ x: f.x, y: cy - 165 }, { x: f.x, y: cy + 165 }, '#5A3A1A', 4, [8, 6]); }
      else { const xc = cx - 160 + 320 * D.cut; A.seg({ x: xc, y: cy - 160 }, { x: xc, y: cy + 160 }, '#5A3A1A', 4); const f = A.has('comb'); const w = f ? Math.max(0.1, Math.min(0.9, Math.abs(f.x - f.x0) / 320 + 0.15)) : 0.3; const half = D.combs.length === 0 ? D.cut : 1 - D.cut; const x0 = D.combs.length === 0 ? cx - 160 : xc; for (let i = 1; i <= 6; i++) { const x = x0 + 320 * Math.min(w, half) / 6 * i; A.seg({ x, y: cy - 140 }, { x, y: cy + 140 }, i === 6 ? '#E03A2A' : '#FFD24A', 2); } A.text('רוחב השן: ' + Math.round(w * 100) + '%', cx, cy + 190, { px: 15 }); }
    }
    if (D.phase === 'shape') { const r = D.rowsDone.length; if (OR3 && A.g) { boardPic(A.g, cx, cy + 4, 520, 116); rollPic(A.g, cx, cy, 440, 60, D.roll[r], D.cracked[r]); } else { A.rr(cx - 220, cy - 30, 440, 60, 30, '#E6D4A0', '#8A6A3A', 3); A.rr(cx - 220, cy - 30, 440 * D.roll[r], 60, 30, 'rgba(255,240,200,.8)'); } if (D.cracked[r] && !OR3) A.seg({ x: cx - 40, y: cy - 20 }, { x: cx + 20, y: cy + 18 }, '#5A3A1A', 3); A.text(`שורה ${r + 1}`, cx, cy - (OR3 ? 74 : 50), { px: 16 }); }
    if (D.phase === 'fry') { const p = A.scr(C3.pan.x, FL + 1.3, C3.pan.z); A.disc(p.x, p.y, hotR(A), null, 'rgba(255,140,40,.7)', 3); D.cakes.forEach((c, i) => { if (c.out) return; const q = cakeScr(A, c, i); const gold = c.c >= CH.GOLD[0] && c.c <= CH.GOLD[1]; A.disc(q.x, q.y, 30, null, gold ? '#FFD24A' : c.c > CH.GOLD[1] ? '#FF6A3A' : 'rgba(255,255,255,.4)', gold ? 4 : 2); if (gold) A.text(c.side ? 'הורידו' : 'הפכו', q.x, q.y, { px: 14 }); }); A.text(`מחבת ${D.batch + 1} · על המגש ${S.ready}`, A.W * 0.2, A.H - 26, { px: 15 }); }
    if (D.phase === 'split') { panel(A, A.W - 230, 170, 200, 110, 'מגש הבוקר'); panel(A, 30, 170, 200, 110, 'מגש הערב'); A.text(`${D.trays.boker} / 12`, A.W - 130, 230, { px: 28 }); A.text(`${D.trays.erev} / 12`, 130, 230, { px: 28 }); }
  },
});
function cakeXZ(c, i) { const a = [0, 3, 1, 2, 4, 5][i] / 6 * Math.PI * 2, r = c.spot === 'centre' ? 0.5 : 1.08; return { x: C3.pan.x + Math.cos(a) * r, z: C3.pan.z + Math.sin(a) * r }; }
/** the hot middle's radius on the screen */
function hotR(A) { const p = A.scr(C3.pan.x, FL + 1.3, C3.pan.z), q = A.scr(C3.pan.x + 0.78, FL + 1.3, C3.pan.z); return Math.max(40, Math.hypot(q.x - p.x, q.y - p.y)); }
/** ── 27.12, the testers: cakes of ten pixels ── while it fries the eye comes over the pan; afterwards it goes back to the table and its tray */
function panLens(on, S, X, now) {
  if (!GOVA1 || !X || !X.camera) return; const c = X.camera;
  if (on !== !!S.near9) { S.near9 = on; if (on) S.fov9 = S.fov9 || c.fov; const q = CHAVCAM(C3); if (!now) try { if (on) X.shot([C3.pan.x - 0.9, FL + 6.6, C3.pan.z + 4.3], [C3.pan.x - 0.7, FL + 1, C3.pan.z - 0.35], 1); else X.shot(q.eye, q.aim, 1.2); } catch (e) { /* */ } }
  if (!S.fov9) return; const w = on ? 33 : S.fov9; if (Math.abs(c.fov - w) > 0.05) { c.fov = now ? w : c.fov + (w - c.fov) * 0.12; c.updateProjectionMatrix(); }
}
function cakeScr(A, c, i) { const p = cakeXZ(c, i); return A.scr(p.x, FL + 1.35, p.z); }
function cakeAt(A, D, f) { let b = -1, bd = 40; D.cakes.forEach((c, i) => { if (c.out) return; const q = cakeScr(A, c, i), d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; b = i; } }); return b; }

/* ───────── 13 הדם ───────── */
const cornerOf = (D) => DA[D.corner ? D.corner() : 'ne'] || DA.ne;
export const DAM_ACT = stationAct({
  k: 'dam', walk: 'הדם · בטבעות שבצפון המזבח',
  stand: { x: DA.ring.x + 3, z: DA.ring.z + 4 }, quiet: { x0: -70, x1: -10, z0: -45, z1: 20 },
  model: (lv, n) => makeDam({ lv, n }),
  place: (D) => { const c = cornerOf(D); return D.phase === 'zerika' || D.phase === 'pasul' ? { x: c.x, y: DA.line, z: c.z } : { x: DA.ring.x, y: FL + 1.5, z: DA.ring.z }; },
  cam(A, D) { const p = D.phase; if (GOVA1) return DAMCAM[p === 'zerika' || p === 'pasul' ? D.corner() || 'ne' : p === 'rest' ? 'yesod' : 'ring']; return p === 'zerika' || p === 'pasul' ? DA.cam[D.corner() || 'ne'] : p === 'rest' ? DA.cam.yesod : DA.cam.ring; },
  build(A, D, S) {
    S.lamb = lambMesh(A); S.lamb.position.set(DA.ring.x, FL, DA.ring.z); S.lamb.rotation.y = Math.PI / 2;
    S.screen = A.box(4, 2.6, 0.08, A.mat('#F2EEE2', { transparent: true, opacity: 0.92 }), DA.ring.x + 1.6, FL + 1.3, DA.ring.z + 1.2); if (OR10) { A.G.remove(S.screen); S.screen = linenScreen(A.T, 4, 3.4); S.screen.position.set(DA.ring.x + 1.6, FL, DA.ring.z + 1.2); A.G.add(S.screen); } S.screen.visible = false;
    S.k = kohenMesh(A); S.k.position.set(DA.ring.x + 2, FL, DA.ring.z + 2);
    S.cup = A.cyl(0.22, 0.6, A.mat('#D8B84A', { metalness: 0.7, emissive: '#5A3A00', emissiveIntensity: 0.3 }), A.G, 12); S.cup.position.set(DA.ring.x + 1.2, FL + 1.4, DA.ring.z + 1); if (GOVA1) { S.cup.material = new A.T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }); const v = bowlMesh(A.T, 0.42, 0.46, '#D8DEE6'); v.position.y = -0.24; const q = new A.T.Mesh(new A.T.CircleGeometry(0.35, 28).rotateX(-Math.PI / 2), new A.T.MeshStandardMaterial({ color: '#7A1218', roughness: 0.3 })); q.position.y = 0.32; v.add(q); S.cup.userData.dam = q; S.cup.add(v); }   // ── bamai-2 ── (the mizrak itself, not a glowing drum)
    S.view = 'ring';   // (27.12: the silver bowl of the picture is the one in his hands, and it holds what was received)
    if (TNUOT) { const R = new A.T.Vector3(), L = new A.T.Vector3(); S.k.userData.dmutReach = () => { if (!S.cup.visible || S.k.position.distanceTo(S.cup.position) > 2.6) return null; const c = S.cup.position; R.set(c.x, c.y, c.z + 0.25); L.set(c.x, c.y, c.z - 0.25); return { R, L }; }; }   // ── tzevet-7 ── (both hands on the bowl)
    if (GOVA1 && TNUOT) S.men9 = damMen(A, S, DA);   // ── bamai-2 ──
  },
  frame(dt, A, D, S, X) {
    D.time(dt);
    const v = D.phase === 'zerika' || D.phase === 'pasul' ? D.corner() : D.phase === 'rest' ? 'yesod' : 'ring';
    if (S.cup.userData.dam) S.cup.userData.dam.visible = D.phase !== 'screen' && !(D.phase === 'rest' && D.rest > 0.9) && (D.fill == null || D.fill > 0.06);
    if (v !== S.view) { S.view = v; const c = (GOVA1 ? DAMCAM : DA.cam)[v] || DA.cam[v]; try { X.shot(c.eye, c.aim, 0.9); } catch (e) { /* */ } }
    if (GOVA1 && D.phase === 'holacha' && S.stepV !== D.step) { S.stepV = D.step; const u = Math.min(1, D.step / DM.STEPS), x = DA.ring.x + 2 + (DA.ne.x + 2 - DA.ring.x - 2) * u, z = DA.ring.z + 1.6 + (DA.ne.z - 3.5 - DA.ring.z - 1.6) * u; try { X.shot([x + 6.4, FL + 5.2, z + 5.4], [x + 0.4, FL + 1.9, z], 0.8); } catch (e) { /* */ } }   // (the eye goes with him)
    if (S.men9) { S.men9(dt, D); if (D.phase === 'holacha') { const L = A.has('level'); if (L) D.level((L.x - L.x0) / 90, dt); } } else S.screen.visible = D.phase === 'screen' || D.phase === 'kabbala';
    if (!S.men9 && D.phase === 'holacha') { const L = A.has('level'); if (L) D.level((L.x - L.x0) / 90, dt); const u = D.step / DM.STEPS; S.k.position.set(DA.ring.x + 2 + (DA.ne.x - DA.ring.x) * u * 0.8, FL, DA.ring.z + 2 + (DA.ne.z - DA.ring.z) * u * 0.8); S.cup.position.set(S.k.position.x - 0.6, FL + 1.4, S.k.position.z); S.cup.rotation.z = D.tilt; }
    if (D.phase === 'pasul') { S.pasulT = (S.pasulT || 0) + dt; if (S.pasulT > 1.6) { S.pasulT = 0; D.again(); } }
    if (D.phase === 'rest') { const f = A.has('pour'); D.pour(f ? Math.max(0, Math.min(1, (f.y0 - f.y) / 160)) : 0, dt); }
  },
  claim(f, A, D, S) {
    if (D.phase === 'akeda') { D.foldLeg(f.x < A.W / 2 ? 0 : 1, true); A.snd('thud'); return 'leg'; }
    if (D.phase === 'kabbala') return 'cup';   // (rule 67 r1, ChatGPT: LEFT places and balances, RIGHT does)
    if (D.phase === 'holacha') { if (f.x < A.W / 2) return 'level'; const careful = A.t - (S.lastStep || 0) > 0.45; S.lastStep = A.t; D.walk(careful); A.snd('thud'); return null; }
    if (D.phase === 'zerika') { stroke(f, A, D); return 'stroke'; }
    if (D.phase === 'rest') return 'pour';
    return null;
  },
  move(f, A, D) {
    if (f.role === 'cup') D.moveCup((f.x - A.W / 2) / 260);
    if (f.role === 'stroke') stroke(f, A, D);
  },
  up(f, A, D) { if (f.role === 'leg' && D.phase === 'akeda') D.foldLeg(f.x < A.W / 2 ? 0 : 1, false); if (f.role === 'stroke') D.strokeEnd(); },
  on: {
    bound(e, A) { A.snd('chime'); },
    stream(e, A) { A.pop(A.W / 2, 220, 'מאחורי מסך הפשתן: קבלו את הדם בכלי'); },
    spill(e, A) { A.buzz(18); A.pop(A.W / 2, 220, 'נשפך מעט: יישרו את הכלי', '#FFC0A0'); },
    wake(e, A) { A.buzz(30); A.snd('crack'); },
    caught(e, A) { A.pop(A.W / 2, 200, 'הממונה תפס את היד: מתחת לחוט!', '#FFC0A0'); },
    pasul(e, A) { A.buzz(60); A.snd('crack'); A.pop(A.W / 2, 200, 'מעל החוט: פסול. מביאים כבש אחר', '#FF8A6A'); },
    again(e, A) { A.pop(A.W / 2, 200, 'המזרק מלא שוב. מתחילים את הזריקה'); },
    gift(e, A, D, S, X) { if (S.throw9) { S.thrKey = e.corner; S.throw9(); } if (e.both && e.g >= 40) S.goldT = A.t; A.snd(e.both ? 'starPop' : 'ui'); if (e.both) try { const c = DA[e.corner]; X.sparks(c.x, DA.line - 1.5, c.z, 14); } catch (er) { /* */ } },
    splash(e, A) { A.pop(A.W / 2, 220, 'חזק מדי: ניתז', '#FFC0A0'); },
    goldLine(e, A, D, S, X) { try { X.play('fanfare'); } catch (er) { /* */ } },
  },
  snapAt: ['nextCorner', 'arrived'],
  hint(D) { return { akeda: 'עקדה: שני אגודלים יחד, יד עם רגל', screen: 'מאחורי מסך הפשתן…', kabbala: 'הזיזו את המזרק מתחת לזרם', holacha: 'ימין: צעד (לאט = זהיר). שמאל: יישרו את הכלי', zerika: 'משיכה אחת סביב הקרן: על שתי הדפנות, מתחת לחוט האדום', pasul: 'פסול…', rest: 'הטו לאט: השיריים על יסוד דרום' }[D.phase] || ''; },
  draw(A, D, S) {
    const cx = A.W / 2;
    if (D.phase === 'akeda') { const L = A.left(), R = A.right(); A.button(L.x, L.y, 46, '🦵', { label: D.fold[0] ? 'עקודה' : 'החזיקו', line: D.fold[0] ? '#9FD08A' : '#FFD24A' }); A.button(R.x, R.y, 46, '🦵', { label: D.fold[1] ? 'עקודה' : 'החזיקו', line: D.fold[1] ? '#9FD08A' : '#FFD24A' }); }
    if (D.phase === 'kabbala') { const sx = cx + D.streamX * 260, cxp = cx + D.cupX * 260, y = A.H / 2; if (GOVA1 && A.g) mizrakPic(A.g, cxp, y + 40, sx, Math.max(118, y - 160), D.fill, A.t); else { A.seg({ x: sx, y: y - 160 }, { x: sx, y: y + 40 }, '#B0202A', 6); A.rr(cxp - 30, y + 40, 60, 70, 12, 'rgba(216,184,74,.9)', '#FFF6E0', 3); A.rr(cxp - 26, y + 106 - 62 * D.fill, 52, 62 * D.fill, 8, '#8A1A20'); A.text('🫴', cxp, y + 140, { px: 30, stroke: false }); } if (!A.has('cup')) A.hand(A.left().x, A.left().y); }
    if (D.phase === 'holacha') { const L = A.left(), R = A.right(); A.button(R.x, R.y, 46, '👣', { label: `${D.step}/${DM.STEPS}` }); A.disc(L.x, L.y, 50, 'rgba(30,20,10,.4)', Math.abs(D.tilt) > DM.TIP * 0.7 ? '#FF8A4A' : '#FFE9A0', 3); A.disc(L.x + D.tilt * 80, L.y, 12, '#B0202A'); A.text('⇆ יישור', L.x, L.y - 64, { px: 14 }); }
    if (D.phase === 'zerika' || D.phase === 'pasul') {
      const c = cornerOf(D), y0 = A.scr(c.x, FL + 2, c.z).y, l = A.scr(c.x, DA.line, c.z), wake = D.woke ? 4 * Math.sin(A.t * 40) : 0;
      const gold = S.goldT && A.t - S.goldT < 1.2; A.seg({ x: l.x - 220, y: l.y + wake }, { x: l.x + 220, y: l.y - wake }, gold ? '#FFD24A' : D.woke ? '#FF3A2A' : '#C0302A', D.woke || gold ? 7 : 5);
      A.text('חוט הסיקרא', l.x + 160, l.y - 18, { px: 13 });
      A.seg({ x: l.x, y: y0 }, { x: l.x, y: l.y - 140 }, 'rgba(255,235,190,.35)', 2, [6, 6]);
      if (D.record.length) for (const r of D.record) A.text(r.both ? '✓' : '·', l.x, y0 + 20, { px: 18, c: '#CFF0C0' });
      A.text(`מתנה ${D.gi + 1} מתוך ${D.gifts.length} · ${D.corner() === 'ne' ? 'קרן מזרחית־צפונית' : 'קרן מערבית־דרומית'}`, cx, A.H - 30, { px: 15 });
      A.rr(30, 170, 18, 120, 8, 'rgba(20,14,8,.5)', '#FFE9A0', 2); A.rr(33, 170 + 117 * (1 - D.fill), 12, 117 * D.fill, 6, '#8A1A20');
    }
    if (D.phase === 'rest') { const R = A.right(); A.text('↕', R.x, R.y, { px: 40 }); A.hand(R.x, R.y); A.rr(cx - 100, 170, 200, 10, 5, 'rgba(255,255,255,.15)'); A.rr(cx - 100, 170, 200 * D.rest, 10, 5, '#8A1A20'); }
  },
});
function stroke(f, A, D) {
  const c = cornerOf(D), base = A.scr(c.x, FL + 2, c.z), l = A.scr(c.x, DA.line, c.z);
  const u = Math.max(-1, Math.min(1, (f.x - base.x) / 150)), h = Math.max(0, (base.y - f.y) / Math.max(30, base.y - l.y));
  if (D.strokeAt(u, h) === 'caught') { D.stroke = null; f.role = 'over'; }   // (27.12: a hand over the thread stops there, and the gift is begun again)
}

/* ───────── 14 ניתוח והדחה ───────── */
export const NITUACH_ACT = stationAct({
  k: 'nituach', walk: 'הניתוח וההדחה · שולחנות השיש',
  stand: { x: NI.x, z: NI.z + 6 }, quiet: { x0: -65, x1: -20, z0: -66, z1: -44 },
  model: (lv, n) => makeNituach({ lv, n }),
  place: () => ({ x: NI.x, y: FL + 1.6, z: NI.z }),
  cam: () => (GOVA1 && TNUOT ? NITCAM : NI.cam),
  build(A, D, S) {
    if (TNUOT) { const t = tableMesh(A.T, 5, 2.2, 1.1, true); t.position.set(NI.x, FL, NI.z); A.G.add(t); } else A.box(5, 1.1, 2.2, A.mat('#E8E4DA', { flatShading: true }), NI.x, FL + 0.55, NI.z);   // ── tzevet-8 ──
    S.parts = []; for (let i = 0; i < 6; i++) { const b = A.box(0.7, 0.4, 0.6, A.mat('#E8E0CC', { flatShading: true }), NI.x - 1.8 + i * 0.7, FL + 1.3, NI.z); if (TNUOT) { const q = share(i); q.position.set(NI.x - 1.9 + i * 0.76, FL + 1.3, NI.z); q.rotation.y = Math.PI / 2; A.G.remove(b); A.G.add(q); S.parts.push(q); } else S.parts.push(b); }
    S.k = kohenMesh(A); if (OR10) { S.k.position.set(NI.x + 1.2, FL, NI.z - 1.9); S.k.rotation.y = 0; } else S.k.position.set(NI.x + 1, FL, NI.z + 2);   // (tzevet-10: behind the table; from this side the cut lay over his head)
    if (GOVA1 && TNUOT) S.men9 = nituachMen(A, S, NI, D);   // ── bamai-2 ──
  },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt); },
  claim(f, A, D, S) {
    if (D.phase === 'cut') { S.path = [{ x: f.x, y: f.y }]; return 'knife'; }
    if (D.phase === 'rinse') { if (hitBtn(f, S.tap)) { D.run(); return null; } const c = cellAt(A, D, f); if (c) { D.turn(c.x, c.y); A.snd('ui'); } return null; }
    return null;
  },
  move(f, A, D, S) { if (f.role === 'knife') S.path.push({ x: f.x, y: f.y }); },
  up(f, A, D, S) {
    if (f.role !== 'knife') return;
    const P = S.path; S.path = null; if (!P || P.length < 3) return;
    const J = jointRects(A, D), j = J.findIndex((r) => P.some((p) => Math.abs(p.x - r.x) < 26 && Math.abs(p.y - r.y) < 60));
    const bone = P.some((p) => Math.abs(p.y - (J[0] && S.men9 ? J[0].y : A.H / 2 + 10)) < 14 && P.length > 0 && Math.abs(p.x - (J[j] ? J[j].x : -999)) > 40);
    const r = D.cut(j, bone); A.snd(r === 'broken' ? 'crack' : r === 'clean' ? 'chime' : 'ui');
    if (r === 'no') A.pop(A.W / 2, 220, 'קודם: ' + JOINTS[D.nextJoint()], '#FFC0A0');
  },
  on: {
    cut(e, A, D, S) { const b = S.parts[e.j]; if (S.cut9) S.cut9(e.j); else if (b) { b.position.y += 0.15; b.position.z += 0.4; } A.pop(A.W / 2, 200, e.bone ? 'נשברה עצם: חתכו במפרק' : e.name, e.bone ? '#FFC0A0' : '#CFF0C0'); },
    toRinse(e, A) { A.pop(A.W / 2, 200, 'עכשיו הקרביים: הדיחו אותם בלשכת המדיחין'); },
    stream(e, A) { A.snd(e.spill ? 'thud' : 'chime'); if (e.spill) A.pop(A.W / 2, 200, 'המים נשפכו: סובבו צינור', '#FFC0A0'); },
    mixed(e, A) { A.pop(A.W / 2, 230, 'שתי הרשתות התערבבו', '#FFC0A0'); },
  },
  hint(D) { return D.phase === 'cut' ? `חתכו בקו אחד דרך המפרק: ${JOINTS[D.nextJoint()] || ''}` : D.phase === 'rinse' ? 'הקישו על צינור לסובב, ואז "פתחו": כל קערה צריכה שלוש שטיפות' : ''; },
  draw(A, D, S) {
    if (OR10 && S.parts && !S.men9) S.parts.forEach((q, i) => { q.visible = D.phase !== 'cut' || i < D.cuts.length; });   // (a share is there when it is cut)
    if (D.phase === 'cut') {
      const J = jointRects(A, D), y = A.H / 2 + 10;
      if (S.men9) { /* the side itself lies on the marble */ } else if (TNUOT) side8(A, A.W / 2, y); else {
      A.rr(A.W / 2 - 300, y - 50, 600, 100, 40, 'rgba(232,224,204,.92)', '#8A6A3A', 3);
      A.seg({ x: A.W / 2 - 290, y }, { x: A.W / 2 + 290, y }, 'rgba(255,255,255,.9)', 10); }
      J.forEach((r, i) => { if (S.men9) { if (i === D.nextJoint()) A.seg({ x: r.x, y: r.y - 46 }, { x: r.x, y: r.y + 46 }, '#FFD24A', 4, [7, 6]); return; } const done = i < D.cuts.length; A.seg({ x: r.x, y: r.y - 50 }, { x: r.x, y: r.y + 50 }, done ? '#9FD08A' : i === D.nextJoint() ? '#FFD24A' : 'rgba(120,90,50,.6)', i === D.nextJoint() ? 4 : 2, [6, 6]); });
      if (S.path) for (let i = 1; i < S.path.length; i++) A.seg(S.path[i - 1], S.path[i], '#B0202A', 3);
    }
    if (D.phase === 'rinse') {
      const B = D.board, G = grid(A, D), fl = {}; for (const net of D.nets()) { const r = D.flowOf(net); for (const c of r.cells) fl[c.split(',').slice(0, 2).join(',')] = 1; }
      panel(A, G.x - 16, G.y - 40, G.s * B.W + 32, G.s * B.H + 56, 'לשכת המדיחין: הצינורות');
      for (const row of B.cells) for (const c of row) {
        const x = G.x + c.x * G.s, y = G.y + c.y * G.s, cx = x + G.s / 2, cy = y + G.s / 2;
        if (OR10) { slab(A, x, y, G.s, c.x * 7 + c.y * 31 + 3); if (c.kind !== '.') channel(A, cx, cy, G.s, c.kind === 'x' ? 15 : rotm({ I: 5, L: 3, T: 7 }[c.kind], c.r), fl[c.x + ',' + c.y]); const w = B.bowls.find((b) => b[0] === c.x && b[1] === c.y); if (w) basin(A, cx, cy, G.s * 0.3, Math.min(3, D.washed[c.x + ',' + c.y] | 0), w[2] === 'b' ? '#E9A0FF' : '#FFE9A0'); continue; }   // ── tzevet-10 ──
        A.rr(x + 2, y + 2, G.s - 4, G.s - 4, 8, 'rgba(240,236,224,.12)');
        if (c.kind === '.') continue;
        const open = c.kind === 'x' ? 15 : rotm({ I: 5, L: 3, T: 7 }[c.kind], c.r), wet = fl[c.x + ',' + c.y];
        for (const [bit, dx, dy] of [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]]) if (open & bit) A.seg({ x: cx, y: cy }, { x: cx + dx * G.s / 2, y: cy + dy * G.s / 2 }, wet ? '#6FB8E8' : '#9A8A6A', 9);
        const bowl = B.bowls.find((b) => b[0] === c.x && b[1] === c.y);
        if (bowl) { const w = Math.min(3, D.washed[c.x + ',' + c.y] | 0); A.disc(cx, cy, 14, w >= 3 ? '#CFF0FF' : ['#7A5A3A', '#9A7A5A', '#BCA88A'][w], bowl[2] === 'b' ? '#E9A0FF' : '#FFE9A0', 3); }
      }
      if (OR10) { const col = (n) => (n === 'b' ? '#E9A0FF' : '#FFE9A0'); for (const t of B.holes) { const q = edge(G, t); drain(A, q.x, q.y, t[2], col(t[3])); } for (const t of B.taps) { const q = edge(G, t); spout(A, q.x, q.y, t[2], fl[t[0] + ',' + t[1]]); } }
      else for (const t of B.taps) A.text('🚰', G.x + t[0] * G.s + G.s / 2 + (t[2] === 'W' ? -G.s / 2 : 0), G.y + t[1] * G.s + G.s / 2 + (t[2] === 'N' ? -G.s / 2 : 0), { px: 22, stroke: false });
      S.tap = bigBtn(A, A.right().x, A.right().y, '💧', 'פתחו', true);
    }
  },
});
/** ── tzevet-8 ── the side on the marble: the back's line along its middle (where one may not cut), the ribs, the thighs at its ends */
function side8(A, cx, y) {
  const g = A.g, W = 300, o = new Path2D(); o.moveTo(cx - W, y - 16); o.bezierCurveTo(cx - W * 0.92, y - 66, cx - W * 0.66, y - 60, cx - W * 0.5, y - 48); o.bezierCurveTo(cx - W * 0.2, y - 60, cx + W * 0.25, y - 60, cx + W * 0.5, y - 46); o.bezierCurveTo(cx + W * 0.7, y - 70, cx + W * 0.98, y - 58, cx + W, y - 8); o.bezierCurveTo(cx + W * 0.98, y + 58, cx + W * 0.7, y + 68, cx + W * 0.5, y + 46); o.bezierCurveTo(cx + W * 0.25, y + 60, cx - W * 0.2, y + 60, cx - W * 0.5, y + 48); o.bezierCurveTo(cx - W * 0.66, y + 60, cx - W * 0.92, y + 62, cx - W, y + 16); o.closePath();
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 7; const q = g.createLinearGradient(0, y - 60, 0, y + 64); q.addColorStop(0, '#D99A86'); q.addColorStop(0.5, '#C4705E'); q.addColorStop(1, '#A34E42'); g.fillStyle = q; g.fill(o); g.shadowColor = 'transparent'; g.clip(o);
  g.strokeStyle = 'rgba(250,232,212,.55)'; g.lineWidth = 5; for (let i = -7; i < 8; i++) for (const s of [-1, 1]) { const x = cx + i * 20; g.beginPath(); g.moveTo(x, y + s * 6); g.quadraticCurveTo(x + 12, y + s * 26, x + 4, y + s * 46); g.stroke(); }
  g.fillStyle = 'rgba(250,232,212,.5)'; for (const s of [-1, 1]) for (const [a, b, r] of [[0.78, 20, 26], [0.72, -26, 20]]) { g.beginPath(); g.ellipse(cx + s * W * a, y + b, r * 1.5, r * 0.5, s * 0.5, 0, 7); g.fill(); }
  g.fillStyle = '#F4EADB'; for (let i = 0; i < 29; i++) { g.beginPath(); g.ellipse(cx - 290 + i * 20.7, y, 8.5, 6, 0, 0, 7); g.fill(); } g.restore(); g.save(); g.lineWidth = 2; g.strokeStyle = 'rgba(90,34,26,.7)'; g.stroke(o); g.restore();
}
const rotm = (m, r) => { let v = m; for (let i = 0; i < (r & 3); i++) v = ((v << 1) | (v >> 3)) & 15; return v; };
/** (27.12, the testers: on a phone's 360 the board was 20 px high and broke off before its button was drawn: it takes the height it has) */
function grid(A, D) { const B = D.board, y = A.H < 520 ? 134 : 190, s = Math.max(40, Math.min(OR10 ? 128 : 78, (A.H - y - 26) / B.H, (A.W - 330) / B.W)); return { s, x: A.W / 2 - (s * B.W) / 2, y }; }
function cellAt(A, D, f) { const G = grid(A, D), x = Math.floor((f.x - G.x) / G.s), y = Math.floor((f.y - G.y) / G.s); return D.board.cells[y] && D.board.cells[y][x] ? { x, y } : null; }
function jointRects(A, D) { if (GOVA1 && TNUOT) return Array.from({ length: D.nCuts }, (_, i) => { const q = A.scr(nitX(NI, i, D.nCuts) + (D.nCuts > 3 ? 0.26 : 0.4), FL + 1.45, NI.z - 0.35); return { x: q.x, y: q.y }; }); const n = D.nCuts, y = A.H / 2 + 10; return Array.from({ length: n }, (_, i) => ({ x: A.W / 2 - 250 + (500 / (n - 1 || 1)) * i, y })); }

/* ───────── 22 אברים למזבח ───────── */
const fieldXZ = (i) => ({ x: HL.pyre.x - 3 + (i % HA.COLS) * 3, z: HL.pyre.z - 3 + Math.floor(i / HA.COLS) * 3 });
export const HAALAA_ACT = stationAct({
  k: 'haalaa', walk: 'האברים למזבח · מן הכבש אל המערכה הגדולה',
  stand: { x: HL.pyre.x + 6, z: HL.pyre.z + 6 }, quiet: { x0: -50, x1: -10, z0: -20, z1: 40 }, fire: 0.2,   // (27.12: the old fire hid the field and the men)
  model: (lv, n, X) => { let spots = null; try { const s = X.M.shift(); spots = s && s.link && s.link.spots; } catch (e) { /* */ } return makeHaalaa({ lv, n, spots }); },
  place: (D) => { const l = D.laid[D.laid.length - 1]; const p = l ? fieldXZ(l.spot) : HL.pyre; return { x: p.x, y: TOP + 1, z: p.z }; },
  cam: () => (GOVA1 && TNUOT ? HAACAM : HL.cam),
  build(A, D, S) {
    S.cells = Array.from({ length: HA.SPOTS }, (_, i) => { const p = fieldXZ(i); const b = A.box(2.6, 0.15, 2.6, A.mat('#7A3A1A', { emissive: '#FF4A00', emissiveIntensity: 0.4 }).clone(), p.x, TOP + 0.08, p.z); return b; });
    if (TNUOT) {   // ── tzevet-7 ── (the great pyre: logs crosswise, glowing coals on them; and what he carries is the real share)
      const T = A.T, log = new T.MeshStandardMaterial({ color: '#3A2418', roughness: 1 }), c = fieldXZ(Math.floor(HA.SPOTS / 2));
      if (OR3) for (let i = 0; i < 11; i++) { const up = i > 4, l = logMesh10(9 + 0.6 * Math.sin(i * 3), up ? 0.2 : 0.28, up ? '#3E2A1E' : '#2A1D17', i + 60); if (!up) l.rotation.y = Math.PI / 2; l.rotation.y += 0.03 * Math.sin(i * 5); l.position.set(c.x + (up ? 0 : (i - 2) * 1.9), TOP + (up ? 0.72 : 0.28), c.z + (up ? (i - 7.5) * 1.75 : 0)); A.G.add(l); } else for (let i = -2; i < 3; i++) { const l = new T.Mesh(new T.CylinderGeometry(0.26, 0.3, 9.2, 10), log); l.rotation.set(Math.PI / 2, 0, 0); l.position.set(c.x + i * 1.9, TOP + 0.28, c.z); l.castShadow = true; A.G.add(l); }
      S.cells.forEach((b, i) => { const p = fieldXZ(i), m = new T.Mesh(embers(T, i), coalLook(b.material)); m.position.set(p.x, TOP + 0.5, p.z); b.visible = false; A.G.add(m); });
      S.fl10 = S.cells.flatMap((b, i) => { const p = fieldXZ(i); return [0, 1, 2].map((k) => { const f = flameMesh(T, 0.26 - 0.04 * k, 1.5 - 0.35 * k); f.position.set(p.x + 0.62 * Math.cos(k * 2.1 + i), TOP + 0.62, p.z + 0.62 * Math.sin(k * 2.1 + i)); f.userData.c = i; f.userData.ph = i * 1.7 + k * 2.3; A.G.add(f); return f; }); });
      S.load = haalaaShare(D.loads[D.li]); S.load.scale.setScalar(1.3); S.li7 = 0; S.load.position.set(HL.pyre.x + 5, TOP + 1.5, HL.pyre.z + 5); A.G.add(S.load);
    } else S.load = A.box(1.1, 0.55, 0.9, A.mat('#E8E0CC', { flatShading: true }), HL.pyre.x + 5, TOP + 1.5, HL.pyre.z + 5);
    S.smoke = []; if (GOVA1 && TNUOT) S.men9 = haalaaMen(A, S, HL, D);   // ── bamai-2 ──
  },
  frame(dt, A, D, S) {
    if (TNUOT) S.cells.forEach((b, i) => { const h = D.heat[i]; b.material.color.setRGB(0.1 + 0.16 * h, 0.05 + 0.03 * h, 0.035); b.material.emissive.setRGB(1, 0.09 + 0.13 * h, 0.01); b.material.emissiveIntensity = 0.04 + 0.62 * h * h * (0.85 + 0.15 * Math.sin(A.t * 6 + i)); });   // ── tzevet-10 ── (glowing coals: they came out yellow like popcorn)
    else S.cells.forEach((b, i) => { const h = D.heat[i]; b.material.color.setRGB(0.25 + 0.6 * h, 0.12 + 0.3 * h * h, 0.08); b.material.emissive.setRGB(1, 0.25 + 0.35 * h, 0); b.material.emissiveIntensity = 0.05 + 0.9 * h * h * (0.85 + 0.15 * Math.sin(A.t * 6 + i)); });
    if (S.fl10) for (const q of S.fl10) { const h = Math.max(0, D.heat[q.userData.c] - 0.25) / 0.75, p = q.userData.ph, t = A.t; q.visible = h > 0.05; q.scale.set(0.6 + 0.4 * h, h * (1 + 0.22 * Math.sin(t * 8.7 + p * 2) + 0.1 * Math.sin(t * 19 + p)), 0.6 + 0.4 * h); q.rotation.z = 0.09 * Math.sin(t * 5 + p); }
    const f = A.has('load');
    if (f) { const p = A.onPlane(f.x, f.y - lift(f.y), { x: 0, y: TOP + 1.2, z: 0 }); if (p) { const i = spotAt(p), W = S.aim || S.load; const k = i >= 0 && D.feel(i) === 'choke' ? 0.06 : i >= 0 && D.feel(i) === 'mid' ? 0.25 : 0.6; W.position.x += (p.x - W.position.x) * k; W.position.z += (p.z - W.position.z) * k; W.position.y = TOP + 1.2; S.over = i; } }
    if (TNUOT && S.li7 !== D.li && !D.done) { const n = haalaaShare(D.loads[D.li]); n.scale.setScalar(1.3); n.position.copy(S.load.position); A.G.remove(S.load); A.G.add(n); S.load = n; S.li7 = D.li; }
    S.load.visible = !D.done; if (S.men9) S.men9(dt);
  },
  claim(f, A, D) { return D.phase === 'place' ? 'load' : null; },
  up(f, A, D, S) {
    if (f.role !== 'load') return;
    const free = (i) => i >= 0 && D.canUse(i), at = (y) => A.onPlane(f.x, y, { x: 0, y: TOP + 1.2, z: 0 }), P = [f.y - lift(f.y), f.y].map(at).filter(Boolean);
    let i = S.over; if (!free(i)) i = P.map(spotAt).find(free) ?? -1;   // (27.12, the testers: the finger lay on the coals and the share came back)
    if (!free(i) && P.length) { let b = 3.4; for (let q = 0; q < HA.SPOTS; q++) if (D.canUse(q)) for (const p of P) { const c = fieldXZ(q), d = Math.hypot(p.x - c.x, p.z - c.z); if (d < b) { b = d; i = q; } } }
    S.over = -1; if (!free(i)) { A.pop(A.W / 2, 220, 'גררו עד המערכה', '#FFC0A0'); return; }
    const r = D.lay(i); A.snd(r === 'live' ? 'chime' : r === 'mid' ? 'thud' : 'crack');
    const p = fieldXZ(i); if (TNUOT) { const s = haalaaShare(D.loads[D.li - 1], true); s.scale.setScalar(1.25); s.rotation.y = i * 1.7; s.position.set(p.x, TOP + 0.95 + 0.4 * (D.laid.filter((q) => q.spot === i).length - 1), p.z); A.G.add(s); if (S.toss) { S.toss(s, s.position.x, s.position.y, s.position.z); return; } S.load.position.set(HL.pyre.x + 5, TOP + 1.5, HL.pyre.z + 5); return; }
    const b = A.box(1.0, 0.45, 0.8, A.mat('#E2DAC4', { flatShading: true }), p.x, TOP + 0.4 + 0.2 * D.laid.filter((q) => q.spot === i).length, p.z); void b;
    S.load.position.set(HL.pyre.x + 5, TOP + 1.5, HL.pyre.z + 5);
  },
  on: {
    laid(e, A, D, S, X) { const p = fieldXZ(e.spot); try { if (e.f === 'choke') { X.dust(p.x, TOP + 1, p.z, 10, 1.5); A.pop(A.W / 2, 220, 'חנק את האש: עשן', '#FFC0A0'); } else X.sparks(p.x, TOP + 1, p.z, e.f === 'live' ? 16 : 6); } catch (er) { /* */ } },
    blaze(e, A, D, S, X) { if (D.lv > 1) A.pop(A.W / 2, 200, 'והכוהן התשיעי הולך עם היין אל הספלים'); try { X.play('fanfare'); X.sparks(HL.pyre.x, TOP + 3, HL.pyre.z, 40); } catch (er) { /* */ } },
  },
  snapAt: ['laid'], endMs: 3000,
  hint(D) { const L = D.load(); return L ? `${L.name}: גררו אל האש, למקום שמאיר` : ''; },
  draw(A, D, S) {
    const L = D.load(); if (!L) return;
    A.text(`${D.li + 1} מתוך ${D.loads.length} · ${L.name}`, A.W / 2, A.H - 24, { px: 16 });
    if (A.has('load')) for (let i = 0; i < HA.SPOTS; i++) if (i !== S.over && D.canUse(i)) { const p = fieldXZ(i), q = A.scr(p.x, TOP + 0.6, p.z); A.disc(q.x, q.y, 15, 'rgba(255,240,190,.12)', 'rgba(255,240,190,.75)', 2); }
    if (D.lv === 3) D.used.forEach((i) => { const p = fieldXZ(i), q = A.scr(p.x, TOP + 0.3, p.z); A.text('✓', q.x, q.y, { px: 18, c: '#CFF0C0' }); });
    if (S.over >= 0 && A.has('load')) { const p = fieldXZ(S.over), q = A.scr(p.x, TOP + 0.3, p.z), f = D.feel(S.over); A.disc(q.x, q.y, 30, null, f === 'live' ? '#9FD08A' : f === 'mid' ? '#FFD24A' : '#FF6A3A', 4); }
    if (!A.has('load')) { const q = A.scr(S.load.position.x, S.load.position.y, S.load.position.z), c = fieldXZ(4); if (D.li < 2) guide(A, q, A.scr(c.x, TOP + 0.6, c.z)); else A.hand(q.x, q.y); }
  },
});
/** ── tzevet-7 ── a bed of coals, 2.7 amot wide: lumps of many sizes, heaped in the middle (one mesh, its glow follows the spot's heat) */
function embers(T, s) {
  if (OR3) return lumps(T, 2.8, s + 3, 90, 0.52);   // ── tzevet-10 ──
  const P = [], v = new T.Vector3(); let r = s * 7919 + 13; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const q = new T.IcosahedronGeometry(0.16 + rnd() * 0.2, 0), a = q.attributes.position, x = (rnd() + rnd() - 1) * 1.35, z = (rnd() + rnd() - 1) * 1.35, y = 0.1 + 0.3 * Math.max(0, 1 - Math.hypot(x, z)) * rnd(), sy = 0.6 + rnd() * 0.4; for (let k = 0; k < a.count; k++) { v.fromBufferAttribute(a, k); P.push(v.x + x, v.y * sy + y, v.z + z); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
function spotAt(p) { for (let i = 0; i < HA.SPOTS; i++) { const c = fieldXZ(i); if (Math.abs(p.x - c.x) < 1.5 && Math.abs(p.z - c.z) < 1.5) return i; } return -1; }

/* ───────── 23 ניסוך ושיר ───────── */
const SIGN_IC = { T: '📯', R: '〰', N: '🏳' };
/** ── tzevet-10 ── the silver cup on the altar's corner and the jug in his hands (it was a grey can, and he poured out of nothing): it tips as the finger drags, the wine runs and rises */
function nesech(A, S) {
  const T = A.T, C = NS3.cups, cup = kliMesh('51-sefel-v3', { h: 0.72, metal: 0.6 }), jug = new T.Group(), j = kliMesh('50-tzlochit-v3', { h: 0.86, metal: 0.6 }), wine = new T.MeshStandardMaterial({ color: '#6E1230', roughness: 0.25 });
  S.cup.visible = false; cup.position.set(C.x, TOP, C.z); A.G.add(cup); j.position.y = -0.36; jug.add(j); A.G.add(jug);
  const lvl = new T.Mesh(new T.CircleGeometry(1, 24), wine), run = new T.Mesh(new T.CylinderGeometry(0.028, 0.016, 1, 8), wine); lvl.rotation.x = -Math.PI / 2; A.G.add(lvl, run);
  const K = S.k; K.position.set(C.x + 1.25, TOP, C.z + 0.55); K.rotation.y = Math.atan2(C.x - K.position.x, C.z - K.position.z); K.userData.own7 = true; K.userData.dmutAct = 'idle';
  const d = new T.Vector3(C.x - K.position.x, 0, C.z - K.position.z).normalize(), side = new T.Vector3(-d.z, 0, d.x), R = new T.Vector3(), L = new T.Vector3(); let k = 0; const ax = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), d);
  K.userData.dmutReach = () => (jug.visible ? { R: R.copy(jug.position).addScaledVector(side, 0.2).addScaledVector(d, -0.06), L: L.copy(jug.position).addScaledVector(side, -0.2).addScaledVector(d, -0.06) } : null);
  S.ns = (D, dt) => { const f = A.has('tilt'), w = D.phase === 'pour' && f ? Math.max(0, Math.min(1, (f.y0 - f.y) / 140)) : 0; k += (w - k) * Math.min(1, dt * 7); jug.position.copy(K.position).addScaledVector(d, 0.74 + 0.1 * k); jug.position.y = TOP + 1.72 + (GOVA1 ? -0.5 : 0.1) * k; jug.quaternion.setFromAxisAngle(ax, 0.1 + 1.45 * k);
    const u = Math.min(1, D.fill || 0), on = k > 0.3 && D.phase === 'pour'; lvl.visible = u > 0.03; lvl.scale.setScalar(0.1 + 0.12 * u); lvl.position.set(C.x, TOP + 0.3 + 0.34 * u, C.z); run.visible = on; if (on) { const y1 = GOVA1 ? jug.position.y + 0.02 : TOP + 1.62, y0 = TOP + 0.34 + 0.3 * u; run.scale.set(0.7 + k, y1 - y0, 0.7 + k); run.position.set(C.x - d.x * 0.04, (y1 + y0) / 2, C.z - d.z * 0.04); } };
}
const NISCAM = { pour: { eye: [-55.5, 29.4, 14.6], aim: [-48.6, 27.3, 9.7] }, song: { eye: [-19.6, 19.1, 7.4], aim: [-10.4, 17.7, -1.2] } };   // ── bamai-2 ──
export const NISUCH_ACT = stationAct({
  k: 'nisuch', walk: 'הניסוך והשיר · הספלים בקרן מערבית־דרומית, הלויים על הדוכן',
  stand: { x: NS3.cups.x + 4, z: NS3.cups.z + 6 }, quiet: { x0: -60, x1: 0, z0: -30, z1: 30 },
  model: (lv, n) => makeNisuch({ lv, n }),
  place: () => ({ x: NS3.cups.x, y: TOP + 1, z: NS3.cups.z }),
  cam: (A, D) => (GOVA1 ? NISCAM[D.phase === 'pour' ? 'pour' : 'song'] : D.phase === 'pour' ? NS3.cam.pour : NS3.cam.song),
  build(A, D, S) {
    S.cup = A.cyl(0.35, 0.5, A.mat('#C8C8D0', { metalness: 0.7 }), A.G, 12); S.cup.position.set(NS3.cups.x, TOP + 0.3, NS3.cups.z);
    S.k = kohenMesh(A); S.k.position.set(NS3.cups.x + 1.6, TOP, NS3.cups.z + 1); if (OR3) nesech(A, S);
    S.lev = []; if (GOVA1 && TNUOT) S.du9 = duchan(A, { tokim: true }); else for (let i = 0; i < 8; i++) {   // ── leviim ── (twelve on the duchan's steps, and the two trumpets on both sides of the cymbal, Tamid 7:3)
      const k = kohenMesh(A, { robe: '#D8D2C0' }); k.position.set(NS3.duchan.x, FL + 0.8, -12 + i * 3.4); k.rotation.y = -Math.PI / 2; S.lev.push(k); }
    if (GOVA1 && TNUOT) { const m = S.mem9 = kohenMesh(A, { id: 'kohen-memune' }); m.position.set(-14, FL, -6.3); m.rotation.y = Math.PI / 2; m.userData.own7 = true; }   // ── bamai-3 ── (the overseer who gives the signs stands before them)
    S.view = 'pour'; S.taps = [];
  },
  frame(dt, A, D, S, X) {
    D.time(dt);
    const v = D.phase === 'pour' ? 'pour' : 'song'; if (v !== S.view) { S.view = v; const c = (GOVA1 ? NISCAM : NS3.cam)[v]; try { X.shot(c.eye, c.aim, 1.0); } catch (e) { /* */ } }
    if (S.ns) S.ns(D, dt);
    if (D.phase === 'pour') { const f = A.has('tilt'); D.tilt(f ? Math.max(0, Math.min(1, (f.y0 - f.y) / 140)) : 0, dt); }
    if (S.mem9) S.mem9.userData.dmutAct = D.phase === 'call' ? 'signal' : 'idle';
    if (D.phase === 'call') { S.callT = (S.callT || 0) + dt; if (S.callT > 0.7 * D.seq().length + 0.6) { S.callT = 0; D.showDone(); } }
    // the three taps = terua: counted over 0.8 s
    if (S.taps.length && A.t - S.taps[0] > 0.8) { const n = S.taps.length; S.taps = []; if (n >= 3) D.sign('R'); }
    if (S.du9) { const b = S.bl9; if (b && (b.t -= dt) <= 0) S.bl9 = null; S.du9.sing(D.phase === 'song' && D.state === 'sing'); S.du9.blow(b && (!b.s || (b.t / 0.22) % 1 > 0.36), b && b.s, !b && D.phase === 'answer', D.phase !== 'pour'); }   // ── leviim ──
    S.lev.forEach((k, i) => { if (TNUOT) { const on = D.phase === 'song' && D.state === 'sing'; k.userData.own7 = true; k.position.y = FL + 0.8; k.rotation.z = on ? 0.045 * Math.sin(A.t * (1.8 + 0.13 * (i % 5)) + i * 1.7) : 0; return; } k.position.y = FL + 0.8 + (D.phase === 'song' && D.state === 'sing' ? 0.1 * Math.sin(A.t * 6 + i) : 0); });
  },
  claim(f, A, D, S) {
    if (D.phase === 'pour') return 'tilt';
    if (D.phase === 'answer' || D.phase === 'song') { f.data = { t: A.t }; return 'sign'; }
    return null;
  },
  up(f, A, D, S) {
    if (f.role === 'tilt') { D.stopPour(); return; }
    if (f.role !== 'sign') return;
    const dy = f.y0 - f.y, held = A.t - f.data.t;
    if (dy > 70) { const r = D.sign('N'); if (r === 'early') A.pop(A.W / 2, 220, 'עוד לא: חכו שהמנסך ישתחווה', '#FFC0A0'); return; }
    if (held > 0.35) { D.sign('T'); return; }
    S.taps.push(A.t);
  },
  on: {
    poured(e, A) { A.snd(e.ok ? 'chime' : 'thud'); },
    overflow(e, A) { A.pop(A.W / 2, 220, 'עלה על גדותיו', '#FFC0A0'); },
    bow(e, A) { A.snd('ui'); A.pop(A.W / 2, 220, 'המנסך שוחה: עכשיו הסודרין!'); },
    answered(e, A, D, S) { if (e.s !== 'N') S.bl9 = { t: e.s === 'R' ? 1.3 : 1.6, s: e.s === 'R' }; A.snd(e.s === 'T' ? 'bell' : e.s === 'R' ? 'xpTick' : 'pop'); },
    wrong(e, A) { A.pop(A.W / 2, 220, 'לא כך: הממונה מראה שוב', '#FFC0A0'); },
    tekia(e, A, D, S, X) { S.bl9 = { t: 2 }; try { X.play('fanfare'); X.sparks(-30, FL + 6, 0, 18); } catch (er) { /* */ } },
    breath(e, A) { A.snd('xpTick'); },
    rest(e, A) { A.snd('bell'); A.buzz(10); },
    nod(e, A) { A.pop(A.W / 2, 220, e.on === 'breath' ? 'זו נשימה: הגל עוד באוויר' : 'באמצע המשפט: החצוצרות שותקות', '#DDE6FF'); },
    fever(e, A, D, S, X) { A.pop(A.W / 2, 180, 'כל העזרה איתך!', '#FFD24A'); try { X.play('starPop'); } catch (er) { /* */ } },
    ninth(e, A, D, S, X) { try { const c = NS3.cam.high; X.shot(c.eye, c.aim, 1.6); X.sparks(0, FL + 8, 0, 60); } catch (er) { /* */ } },
  },
  snapAt: ['poured'],
  hint(D) { return { pour: 'גררו למעלה למזוג יין. עצרו כשמלא עד הקו', call: 'הממונה מראה את הסימנים…', answer: { T: 'תקיעה: החזיקו את האצבע, והרימו', R: 'תרועה: הקישו שלוש פעמים מהר', N: D.bowed ? 'הנפת הסודרין: החליקו למעלה' : 'חכו: המנסך תכף מתכופף' }[D.seq()[D.answer.length]] || '', song: 'הנקודה נחה על הקו? תקיעה: החזיקו. באוויר? חכו' }[D.phase] || ''; },
  draw(A, D, S) {
    const cx = A.W / 2;
    if (D.phase === 'pour') { const R = A.right(); A.text('↑', R.x, R.y, { px: 44 }); A.hand(R.x, R.y); A.rr(40, 170, 24, 160, 10, 'rgba(20,14,8,.6)', '#FFE9A0', 2); A.seg({ x: 36, y: 170 + 160 * (1 - 0.93) }, { x: 68, y: 170 + 160 * (1 - 0.93) }, '#FFD24A', 3); A.rr(43, 170 + 160 * (1 - Math.min(1.05, D.fill) / 1.05), 18, 160 * Math.min(1.05, D.fill) / 1.05, 8, '#7A1A3A'); }
    if (D.phase === 'call' || D.phase === 'answer') {
      const seq = D.seq(), y0 = A.H < 460 ? A.H - 98 : 160, cur = D.phase === 'call' ? Math.floor((S.callT || 0) / 0.7) : D.answer.length; panel(A, cx - 170, y0, 340, 90, D.phase === 'call' ? 'הממונה מראה' : 'עכשיו אתם');
      seq.forEach((s, i) => { const x = cx + (seq.length - 1) * 38 - i * 76, did = D.phase === 'answer' && i < D.answer.length; if (i === cur) A.rr(x - 36, y0 + 27, 72, 60, 12, 'rgba(255,210,74,.3)', '#FFD24A', 3); else if (did) A.rr(x - 36, y0 + 27, 72, 60, 12, 'rgba(120,190,100,.3)', '#9FD08A', 2); A.text(SIGN_IC[s], x, y0 + 50, { px: 30, stroke: false, c: i <= cur ? '#FFF' : 'rgba(255,255,255,.35)' }); A.text(SIGNS[s], x, y0 + 77, { px: 11 }); });   // (27.12, the testers: Hebrew begins at the right)
      if (D.phase === 'answer' && !A.F.size) { const R = A.right(), s = seq[cur], u = A.t % 1.8; if (s === 'T') { A.disc(R.x, R.y, 20 + 14 * Math.min(1, u), 'rgba(255,210,74,.25)', '#FFD24A', 3); A.hand(R.x, R.y); } else if (s === 'R') { if (u < 0.9 && u % 0.3 < 0.15) A.disc(R.x, R.y, 26, 'rgba(255,210,74,.45)', '#FFD24A', 3); A.hand(R.x, R.y); } else if (s === 'N' && D.bowed) guide(A, { x: R.x, y: R.y + 20 }, { x: R.x, y: R.y - 90 }); }
      if (D.phase === 'answer' && D.bowed) A.text('🙇', cx + 200, y0 + 50, { px: 34, stroke: false });
    }
    if (D.phase === 'song') {
      // (rule 67 r1, Gemini: the perek's whole line seen ahead, so the drop is never a surprise; ChatGPT: at C the line paler, the ear
      // leads) the melody of the perek drawn across the screen: each phrase a hill; a BREATH = a shelf that stays up in the air; the
      // END = the line comes down to the duchan's line and rests. A bright dot rides the line with the singing.
      const base = A.H - 150, w = Math.min(600, A.W - 80), x0 = A.W / 2 + w / 2, up = 80, pale = D.lv === 3 ? 0.45 : 1;
      const segs = D.segs, tot = segs.reduce((q, g) => q + g.dur + (g.kind === 'breath' ? NS.BREATH : 0), 0) || 1;
      let el = 0; for (let i = 0; i < D.seg; i++) el += segs[i].dur + (segs[i].kind === 'breath' ? NS.BREATH : 0);
      const cur = segs[D.seg]; el += D.state === 'sing' ? D.t : (cur ? cur.dur : 0) + (D.state === 'breath' ? D.t : 0);
      const pts = []; let t0 = 0;
      for (const g of segs) {
        for (let i = 0; i <= 16; i++) { const u = i / 16, tt = t0 + g.dur * u; const y = g.kind === 'end' && u > 0.6 ? base - up * (1 - (u - 0.6) / 0.4) : base - up - 18 * Math.sin(u * Math.PI * 2); pts.push({ x: x0 - w * tt / tot, y, tt }); }
        t0 += g.dur;
        if (g.kind === 'breath') { pts.push({ x: x0 - w * t0 / tot, y: base - up, tt: t0, shelf: 1 }); t0 += NS.BREATH; pts.push({ x: x0 - w * t0 / tot, y: base - up, tt: t0, shelf: 1 }); }
      }
      A.seg({ x: x0 - w, y: base }, { x: x0, y: base }, '#C9A43A', 3); A.text('קו הדוכן', x0 - w - 8, base, { px: 12, align: 'right' });
      for (let i = 1; i < pts.length; i++) { const done = pts[i].tt <= el; A.seg(pts[i - 1], pts[i], pts[i].shelf ? `rgba(160,200,255,${0.9 * pale})` : done ? (D.fever ? '#FFD24A' : `rgba(221,230,255,${pale})`) : `rgba(221,230,255,${0.3 * pale})`, pts[i].shelf ? 6 : 4); }
      let q = pts[0]; for (const p of pts) if (p.tt <= el) q = p;
      A.disc(q.x, q.y, 9 + (D.state === 'rest' ? 4 * Math.sin(A.t * 6) : 0), D.state === 'rest' ? '#FFD24A' : '#FFFFFF', '#C9A43A', 2);
      A.text(`פרק ${D.pi + 1} מתוך ${D.plan.perakim.length}`, A.W / 2, 160, { px: 15 });
      if (D.state === 'rest') A.text('נח על הקו: תקיעה!', q.x, base + 26, { px: 15, c: '#FFE9A0' });
    }
  },
});
