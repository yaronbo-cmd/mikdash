/* ── build 159 ── h159/act-lishkot3.js — the three chambers of rank 3 and the wood caravan (layer 3), in the world (rules and sources:
 * m-lishkot3.js, m-shayara.js). Each chamber's work is at its door in the court [מח]; the caravan is on the map round Jerusalem.
 *  · החותמות: the seal on the table; its three light lines fall on the three measuring vessels; RIGHT touches a vessel and drags UP to
 *    tilt the jug into it (lift = stop at the line); EVENING: drag a line from each seal to its coin; the leftover goes to the hekdesh
 *    box or Yochanan's purse pays.
 *  · המלביש: the kohen stands by the measuring post (his height, his girth); drag a garment of the right size onto him, in order; the
 *    worn ones to the wick basket.
 *  · בית אבטינס: the mortar seen from above; what is on top decides the move: resin = scrape (long drags), bark = pound (taps),
 *    crystals = circle; the memune's "הדק היטב" → a tap in his beat = a double pound.
 *  · שיירת העצים: the map: pick a caravan, draw its road cell by cell, a "חכה כאן" sign on the plaza, "צאו": the beats play back. */
import { OR } from '../olam/tnu-or.js';
import { land, trail } from '../olam/tnu-mapa.js';   // ── tzevet-10 ──
import { man, garb, garbTile, mortar, mortar3, crumb } from '../olam/tnu-beged.js';   // ── tzevet-10 ──
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { tableMesh, bowlMesh, mound } from '../olam/tnu-props.js';
import { bowl } from '../olam/tnu-pic.js';   // ── tzevet-8 ──
import { makeChotamot, makeMalbish, needOf, makeAvtinas, SEALS, CH, GARB, GARB_NAME, SIZES, SAM, AV } from './m-lishkot3.js';
import { makeShayara, SY } from './m-shayara.js';
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-3 ──
import { avtinasMen, malbishMen, chotamotMan } from './yad159b.js';   // ── bamai-3 ──
import { stationAct, S3, FL, kohenMesh, panel, bigBtn, hitBtn, inRect, lift, either, guide } from './kit159.js';

const CT = S3.chotamot, MB = S3.malbish, AT = S3.avtinas;
const VES = { solet: { name: 'סולת', unit: 'עשרון', top: 3, c: '#EDE3C8' }, shemen: { name: 'שמן', unit: 'לוג', top: 6, c: '#C8A43A' }, yayin: { name: 'יין', unit: 'לוג', top: 6, c: '#7A1A3A' } };
const roadsOf = (X) => { try { return X.M.st.roads || []; } catch (e) { return []; } };

/* ───────── לשכת החותמות ───────── */
export const CHOTAMOT_ACT = stationAct({
  k: 'chotamot', walk: 'לשכת החותמות · בעלי הקרבנות מביאים חותם מיוחנן', quiet: false,
  stand: { x: CT.x + 4, z: CT.z + 6 },
  model: (lv, n) => makeChotamot({ lv, n }),
  place: () => ({ x: CT.x, y: FL + 2, z: CT.z }),
  cam: () => CT.cam,
  build(A, D, S) { if (TNUOT) { const t = tableMesh(A.T, 5, 2.2, 1.35); t.position.set(CT.x, FL, CT.z); A.G.add(t); [['#F4EEDF', 0.55], ['#C8A43A', 0], ['#7A1A3A', 0]].forEach(([c, up], i) => { const b = bowlMesh(A.T, 0.52, 0.62, '#D8DEE6'), q = mound(A.T, 0.44, up ? 0.2 : 0.01, c, i + 1, up ? 0.1 : 0); q.position.y = 0.42; b.add(q); b.position.set(CT.x - 1.35 + i * 1.35, FL + 1.35, CT.z + 0.2); A.G.add(b); }); } else A.box(5, 1, 2.2, A.mat('#8A6A4A', { flatShading: true }), CT.x, FL + 0.5, CT.z); S.k = kohenMesh(A, { robe: '#8A7A5A' }); S.k.position.set(CT.x - 3, FL, CT.z + 1.5); if (GOVA1 && TNUOT) S.men9 = chotamotMan(A, S, { x: CT.x, z: CT.z }); },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); const f = A.has('pour'); if (f && S.v) D.pour(S.v, Math.max(0, Math.min(1, (f.y0 - f.y) / 140)), dt); },
  claim(f, A, D, S) {
    if (D.phase === 'pour') { const v = vesAt(A, f); if (v && !D.portion().graded[v]) { S.v = v; return 'pour'; } return null; }
    if (D.phase === 'table') { if (hitBtn(f, S.hek)) { res(A, D.settle('hekdesh')); return null; } if (hitBtn(f, S.yoc)) { res(A, D.settle('yochanan')); return null; } const c = tableAt(A, D, f, 'coins'); if (c && !Object.values(D.links).includes(c.id)) { S.line = { c, x: f.x, y: f.y }; return 'link'; } const s = tableAt(A, D, f, 'seals'); if (s) { S.line = { s, x: f.x, y: f.y }; return 'link'; } return null; }
    return null;
  },
  move(f, A, D, S) { if (S.line) { S.line.x = f.x; S.line.y = f.y; } },
  up(f, A, D, S) {
    if (f.role === 'pour') { const g = D.stop(S.v); S.v = null; if (g === 'more') A.pop(A.W / 2, 200, 'עוד קצת, עד הקו'); else if (g) A.snd(g >= 40 ? 'chime' : 'thud'); }
    if (f.role === 'link' && S.line) { const own = S.line.c, s = own ? tableAt(A, D, f, 'seals') : S.line.s, c = own || tableAt(A, D, f, 'coins'); if (own && !s && (hitBtn(f, S.hek) || hitBtn(f, S.yoc))) res(A, D.settle(hitBtn(f, S.hek) ? 'hekdesh' : 'yochanan')); else if (s && c) { const r = D.link(s.id, c.id); A.snd(r === 'wrong' ? 'thud' : 'pop'); if (r === 'wrong') A.pop(A.W / 2, 220, 'החותם הזה לא שווה את המטבע הזה', '#FFC0A0'); } S.line = null; }
  },
  on: { spill(e, A) { A.pop(A.W / 2, 220, 'נשפך מעבר לקו', '#FFC0A0'); }, portion(e, A, D, S, X) { A.snd('starPop'); try { X.sparks(CT.x, FL + 2, CT.z, 10); } catch (er) { /* */ } }, evening(e, A) { A.pop(A.W / 2, 200, 'ערב: החשבון מול הקופה'); }, settled(e, A) { A.snd('fanfare'); } },
  hint(D) { if (D.phase === 'pour') { const p = D.portion(); return `חותם ${SEALS[p.seal].name}${SEALS[p.seal].rows > 1 ? ` (מנה ${p.r + 1} מתוך 3)` : ''}: געו בכלי, גררו למעלה, ומלאו עד הקו`; } return D.phase === 'table' ? (Object.keys(D.links).length >= Math.min(D.table().seals.length, D.table().coins.length) ? (D.table().coins.length > D.table().seals.length ? 'נשאר מטבע מיותר. לאן הוא הולך?' : 'חסר מטבע. מי משלם?') : 'גררו כל חותם אל המטבע שלו') : ''; },
  draw(A, D, S) {
    if (D.phase === 'pour') {
      const p = D.portion(), sl = SEALS[p.seal];
      panel(A, 30, 160, 170, 90, 'החותם'); A.text('🔖 ' + sl.name, 115, 205, { px: 22 }); A.text('נסכי ' + sl.of, 115, 232, { px: 12 });
      vessels(A).forEach((r) => { const V = VES[r.v], fill = Math.min(V.top * 1.2, p.fill[r.v]), tgt = D.target(r.v), y = (q) => r.y + r.h - r.h * q / V.top;
        if (TNUOT) { const e = V.top * 1.2, up = r.h * 0.2; bowl(A, r.x + r.w / 2, r.y + (r.h - up) / 2, r.w, r.h + up, Math.max(0, fill / e), V.c); if (p.graded[r.v]) A.disc(r.x + r.w / 2, r.y + r.h + 36, 6, p.graded[r.v] >= 40 ? '#9FD08A' : '#FFD24A'); }   // ── tzevet-10 ── (three silver measures: they were empty frames)
        else { A.rr(r.x, r.y, r.w, r.h, 12, 'rgba(240,236,224,.15)', p.graded[r.v] ? (p.graded[r.v] >= 40 ? '#9FD08A' : '#FFD24A') : '#FFE9A0', 3);
        A.rr(r.x + 4, y(fill), r.w - 8, r.y + r.h - y(fill) - 4, 8, V.c); }
        for (let q = 1; q <= V.top; q++) A.seg({ x: r.x, y: y(q) }, { x: r.x + 10, y: y(q) }, 'rgba(255,255,255,.5)', 2);
        A.seg({ x: r.x - 8, y: y(tgt) }, { x: r.x + r.w + 8, y: y(tgt) }, S.v === r.v ? '#FFF0A0' : 'rgba(255,240,160,.8)', S.v === r.v ? 7 : 4);   // (rule 67 r1, ChatGPT: a steady line, bold on the touched vessel)
        A.text(V.name, r.x + r.w / 2, r.y + r.h + 18, { px: 14 }); if (S.v === r.v) A.text('🫗', r.x + r.w / 2, r.y - 26, { px: 28, stroke: false }); }); { const r = D.pi === 0 && vessels(A).find((q) => !p.graded[q.v]); if (r) guide(A, { x: r.x + r.w / 2, y: r.y + r.h * 0.6 }, { x: r.x + r.w / 2, y: r.y - 70 }); }
    }
    if (D.phase === 'table') {
      const T = D.table(); T.seals.forEach((s) => { const p = tPos(A, D, 'seals', s.id); A.rr(p.x - 40, p.y - 26, 80, 52, 12, 'rgba(240,232,212,.95)', D.links[s.id] ? '#9FD08A' : '#8A6A3A', 3); A.text('🔖 ' + SEALS[s.seal].name, p.x, p.y, { px: 15, stroke: false, c: '#3A2A10' }); });
      T.coins.forEach((c) => { const p = tPos(A, D, 'coins', c.id); A.disc(p.x, p.y, 26, '#D8B84A', Object.values(D.links).includes(c.id) ? '#9FD08A' : '#8A6A3A', 3); A.text(c.seal ? SEALS[c.seal].name[0] : '?', p.x, p.y, { px: 16, stroke: false, c: '#3A2A10' }); });
      for (const [sid, cid] of Object.entries(D.links)) A.seg(tPos(A, D, 'seals', sid), tPos(A, D, 'coins', cid), '#9FD08A', 3);
      if (S.line) A.seg(S.line.c ? tPos(A, D, 'coins', S.line.c.id) : tPos(A, D, 'seals', S.line.s.id), S.line, '#FFD24A', 3); else if (!Object.keys(D.links).length) guide(A, tPos(A, D, 'seals', 's0'), tPos(A, D, 'coins', 'c0'));
      S.hek = bigBtn(A, A.W - 90, A.H - 100, '🏛', 'לקופת ההקדש', Object.keys(D.links).length >= Math.min(T.seals.length, T.coins.length));
      S.yoc = bigBtn(A, 90, A.H - 100, '👛', 'יוחנן משלם', Object.keys(D.links).length >= Math.min(T.seals.length, T.coins.length));
    }
  },
});
function res(A, r) { if (r === 'notYet') A.pop(A.W / 2, 220, 'קודם חברו את כל הזוגות'); else if (r === 'wrong') A.pop(A.W / 2, 220, 'מותירות — להקדש; חסרות — יוחנן משלם מביתו', '#FFC0A0'); }
function vessels(A) { const w = 90, h = Math.min(220, A.H - 320), y = A.H - h - 70; return CH.VESSELS.map((v, i) => ({ v, x: A.W / 2 + 100 - i * 130, y, w, h })); }
const vesAt = (A, f) => { const r = vessels(A).find((q) => f.x >= q.x - 20 && f.x <= q.x + q.w + 20 && f.y >= q.y - 40 && f.y <= q.y + q.h + 30); return r ? r.v : null; };
function tPos(A, D, row, id) { const T = D.table(), L = T[row], i = L.findIndex((q) => q.id === id), n = L.length; return { x: A.W / 2 - (n - 1) * 60 + i * 120, y: row === 'seals' ? (A.H < 460 ? 140 : 190) : A.H < 460 ? 262 : A.H / 2 + 40 }; }
function tableAt(A, D, f, row) { for (const q of D.table()[row]) { const p = tPos(A, D, row, q.id); if (Math.hypot(f.x - p.x, f.y - p.y) < 44) return q; } return null; }

/* ───────── המלביש ───────── */
/** ── tzevet-10 ── the dresser's rail with the linen hung on it and his bench of folded garments (a bare post stood there) */
function wardrobe(A, x, z) {
  const T = A.T, wood = new T.MeshStandardMaterial({ color: '#7A5532', roughness: 0.85 }), linen = new T.MeshStandardMaterial({ color: '#F1EAD8', roughness: 1, side: T.DoubleSide }), sash = new T.MeshStandardMaterial({ color: '#5B4596', roughness: 1, side: T.DoubleSide });
  const cyl = (r, l, px, py, pz, rx = 0) => { const m = new T.Mesh(new T.CylinderGeometry(r, r * 1.1, l, 10), wood); m.position.set(px, py, pz); m.rotation.x = rx; m.castShadow = true; A.G.add(m); };
  for (const s of [-1, 1]) { cyl(0.09, 3.3, x, FL + 1.65, z + s * 2.6); cyl(0.07, 1.2, x, FL + 0.08, z + s * 2.6, 0); } cyl(0.06, 5.6, x, FL + 3.2, z, Math.PI / 2);
  for (let i = 0; i < 6; i++) { const belt = i === 2 || i === 5, w = belt ? 0.22 : 0.72, h = belt ? 2.3 : 2.2 - (i % 2) * 0.35, g = new T.PlaneGeometry(w, h, 10, 8), P = g.attributes.position; for (let k = 0; k < P.count; k++) { const u = P.getX(k), v = 0.5 - P.getY(k) / h; P.setX(k, u * (0.8 + 0.35 * v)); P.setZ(k, (0.05 + 0.1 * v) * Math.sin(u * 14 + i * 2) + 0.05); } g.computeVertexNormals(); const m = new T.Mesh(g, belt ? sash : linen); m.rotation.y = Math.PI / 2; m.position.set(x, FL + 3.22 - h / 2, z - 2.1 + i * 0.84); m.castShadow = true; A.G.add(m); }
  const t = tableMesh(T, 2.4, 0.9, 0.95); t.position.set(x + 0.4, FL, z - 4.1); t.rotation.y = 0.2; A.G.add(t);
  for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.BoxGeometry(0.56, 0.1, 0.5, 3, 1, 3), i % 4 === 3 ? sash : linen); m.position.set(x - 0.35 + Math.floor(i / 3) * 0.75, FL + 1.0 + (i % 3) * 0.105, z - 4.1 - (Math.floor(i / 3) - 1) * 0.15); m.rotation.y = 0.2 + 0.07 * Math.sin(i * 5); m.castShadow = true; A.G.add(m); }
}
export const MALBISH_ACT = stationAct({
  k: 'malbish', walk: 'המלביש · כהן בבגד קרוע', quiet: false,
  stand: { x: MB.x + 4, z: MB.z + 6 },
  model: (lv, n) => makeMalbish({ lv, n }),
  place: () => ({ x: MB.x, y: FL + 2, z: MB.z }),
  cam: () => MB.cam,
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(MB.x, FL, MB.z); if (TNUOT) { wardrobe(A, MB.x - 1.8, MB.z); if (GOVA1) { S.men9 = malbishMen(A, S, { x: MB.x, z: MB.z }); return; } S.k.rotation.y = 1.5; return; } S.post = A.box(0.2, 3.4, 0.2, A.mat('#8A6A3A'), MB.x + 1.4, FL + 1.7, MB.z); },
  frame(dt, A, D, S) { if (S.men9) { S.men9(dt, D); return; } const k = D.cur(); if (k && TNUOT) { S.k.scale.setScalar(0.88 + 0.12 * k.h); } else if (k) { S.k.scale.set(0.85 + 0.12 * k.g, 0.85 + 0.12 * k.h, 0.85 + 0.12 * k.g); } },
  claim(f, A, D, S) {
    if (D.phase === 'dress') { const t = tileAt(A, f); if (t) { S.drag = { ...t, x: f.x, y: f.y - lift(f.y) }; return 'garb'; } return null; }
    if (D.phase === 'wicks') { const i = D.kohanim.findIndex((k) => !k.worn); if (i >= 0) { S.drag = { worn: i, x: f.x, y: f.y - lift(f.y) }; return 'worn'; } }
    return null;
  },
  move(f, A, D, S) { if (S.drag) { S.drag.x = f.x; S.drag.y = f.y - lift(f.y); } },
  up(f, A, D, S) {
    const d = S.drag; S.drag = null; if (!d) return;
    if (f.role === 'garb') { const F = figBox(A); if (!either(f, (p) => p.x > F.x - 60 && p.x < F.x + 60 + F.w && p.y > F.y - 40 && p.y < F.y + F.h + 40)) { A.pop(A.W / 2, 200, 'גררו את הבגד אל הכוהן שמשמאל', '#FFC0A0'); return; } const r = D.dress(d.item, d.s); A.snd(r === 'ok' ? 'pop' : 'thud'); if (r === 'order') A.pop(A.W / 2, 220, `קודם: ${GARB_NAME[GARB[D.cur().on.length]]}`, '#FFC0A0'); if (r === 'big') A.pop(A.W / 2, 220, 'גדול מדי: נגרר', '#FFC0A0'); if (r === 'small') A.pop(A.W / 2, 220, 'קטן מדי: לא מגיע', '#FFC0A0'); }
    if (f.role === 'worn') { const to = d.x > A.W / 2 ? 'wicks' : 'bin'; const r = D.worn(d.worn, to); A.snd(r === 'wrong' ? 'thud' : 'pop'); if (r === 'wrong') A.pop(A.W / 2, 220, 'מבלאי בגדי כהונה עושים פתילות', '#FFC0A0'); }
  },
  on: { ready(e, A, D, S, X) { A.snd('starPop'); try { X.sparks(MB.x, FL + 2.5, MB.z, 14); } catch (er) { /* */ } } },
  hint(D) { return D.phase === 'dress' ? `${GARB_NAME[GARB[(D.cur() || { on: [] }).on.length]] || 'הבגד'}: גררו את המידה שמתאימה לקווים` : D.phase === 'wicks' ? 'המכנסיים האלה בלויים: לפח, או לפתילות?' : ''; },
  draw(A, D, S) {
    const k = D.cur();
    if (k) { A.text(`כהן ${D.ki + 1} מתוך ${D.kohanim.length}`, 145, 160, { px: 13 }); figure(A, k, D.phase === 'dress' ? GARB[k.on.length] : null); }   // (rule 67 r1) no size text: the kohen's silhouette with dotted guides, the garments as shapes
    if (D.phase === 'dress') tiles(A).forEach((t) => { if (S.drag && S.drag.item === t.item && S.drag.s === t.s) return; A.rr(t.x, t.y, t.w, t.h, 10, 'rgba(240,236,224,.9)', '#8A6A3A', 2); garbFit(A, k, t.item, t.s, t.x + t.w / 2, t.y + t.h / 2, 0.62); });
    if (D.phase === 'wicks') { panel(A, 40, A.H - 170, 200, 110, '🗑 לפח'); panel(A, A.W - 240, A.H - 170, 200, 110, '🪔 סל הפתילות'); }
    if (D.phase === 'dress' && k && !D.ki) { const it = GARB[k.on.length], t = tiles(A).find((q) => q.item === it && q.s === needOf(k, it)), F = figBox(A); guide(A, { x: t.x + t.w / 2, y: t.y + t.h / 2 }, { x: F.x + F.w / 2, y: F.y + F.h / 2 }); }
    if (D.phase === 'wicks' && !A.F.size) { const w = S.wornAt ? A.scr(S.wornAt.x, S.wornAt.y, S.wornAt.z) : { x: A.W / 2, y: A.H / 2 }; A.disc(w.x, w.y, 44 + 4 * Math.sin(A.t * 4), null, '#FFD24A', 3); A.hand(w.x, w.y + 14); }
    if (S.drag) { if (S.drag.item) garbFit(A, k, S.drag.item, S.drag.s, S.drag.x, S.drag.y, 1); else if (TNUOT) wornPic(A, S.drag.x, S.drag.y); else A.text('🧺 בגד בלוי', S.drag.x, S.drag.y, { px: 18 }); }
  },
});
// the kohen's 2D silhouette, left of centre: height h and girth g (0..2) scale it; dotted guides show where the NEXT garment must reach
function figBox(A) { if (TNUOT) { const h = Math.max(150, Math.min(470, A.H - 260)); return { x: 60, y: 185, w: Math.max(170, h * 0.52), h }; } return { x: 60, y: 175, w: 170, h: Math.max(150, Math.min(320, A.H - 215)) }; }
const figDims = (F, k) => { const sc = 0.78 + 0.11 * k.h, bw = F.h * (0.17 + 0.05 * k.g); return { cx: F.x + F.w / 2, top: F.y + F.h * (1 - sc), bot: F.y + F.h, bw, H: F.h * sc }; };
function dotted(A, a, b, c) { const n = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 9)); for (let i = 0; i < n; i += 2) A.seg({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }, { x: a.x + (b.x - a.x) * (i + 1) / n, y: a.y + (b.y - a.y) * (i + 1) / n }, c, 3); }
function figure(A, k, next) {
  const F = figBox(A), d = figDims(F, k), C = TNUOT ? '#D9C6A0' : 'rgba(30,24,20,.75)', SK = TNUOT ? '#C99A6E' : C;   // ── tzevet-9 ── (a man in his linen, not the sign on a door)
  A.rr(F.x - 8, F.y - 8, F.w + 16, F.h + 16, 12, 'rgba(240,236,224,.12)', '#E9C46A', 2);
  if (TNUOT) man(A.g, d); else {
  A.disc(d.cx, d.top + d.H * 0.08, d.H * 0.075, SK, TNUOT ? '#5A3A22' : undefined, 3); if (TNUOT) { A.rr(d.cx - d.bw / 2 - 16, d.top + d.H * 0.18, 13, d.H * 0.38, 6, SK); A.rr(d.cx + d.bw / 2 + 3, d.top + d.H * 0.18, 13, d.H * 0.38, 6, SK); A.rr(d.cx - d.H * 0.055, d.top + d.H * 0.1, d.H * 0.11, d.H * 0.07, 6, '#5A3A22'); for (const e of [-1, 1]) A.disc(d.cx + e * d.H * 0.027, d.top + d.H * 0.07, 2.4, '#2A1A0E'); } A.rr(d.cx - d.bw / 2, d.top + d.H * 0.17, d.bw, d.H * 0.45, 10, C); A.rr(d.cx - d.bw / 2 + 2, d.top + d.H * 0.6, d.bw / 2 - 4, d.H * 0.4, 6, SK); A.rr(d.cx + 2, d.top + d.H * 0.6, d.bw / 2 - 4, d.H * 0.4, 6, SK); }
  for (let q = 0; q <= 4; q++) A.seg({ x: F.x + F.w + 2, y: F.bot - F.h * q / 4 }, { x: F.x + F.w + 10, y: F.bot - F.h * q / 4 }, '#C9A43A', 2);
  for (const g of k.on) garbOn(A, g, d, k);
  if (next) { const G = '#FFD24A'; const ex = garbExt(next, d, next === 'avnet' ? k.g : next === 'migbaat' ? 1 : k.h, k);
    dotted(A, { x: ex.x0, y: ex.y0 }, { x: ex.x1, y: ex.y0 }, G); dotted(A, { x: ex.x0, y: ex.y1 }, { x: ex.x1, y: ex.y1 }, G); dotted(A, { x: ex.x0, y: ex.y0 }, { x: ex.x0, y: ex.y1 }, G); dotted(A, { x: ex.x1, y: ex.y0 }, { x: ex.x1, y: ex.y1 }, G); }
}
// where a garment of size s sits on figure d (the right size matches the guides exactly; smaller is short, bigger drags)
function garbExt(item, d, s, k) {
  const fit = (want) => 1 + 0.16 * (s - want), H = d.H, cx = d.cx;
  if (item === 'michnasayim') { const h = H * 0.3 * fit(k.h); return { x0: cx - d.bw / 2 - 2, x1: cx + d.bw / 2 + 2, y0: d.top + H * 0.55, y1: d.top + H * 0.55 + h }; }
  if (item === 'ketonet') { const h = H * 0.72 * fit(k.h); return { x0: cx - d.bw / 2 - 6, x1: cx + d.bw / 2 + 6, y0: d.top + H * 0.17, y1: d.top + H * 0.17 + h }; }
  if (item === 'avnet') { const w = (d.bw + 12) * fit(k.g); return { x0: cx - w / 2, x1: cx + w / 2, y0: d.top + H * 0.4, y1: d.top + H * 0.46 }; }
  const w = H * 0.17 * fit(1); return { x0: cx - w / 2, x1: cx + w / 2, y0: d.top - H * 0.04, y1: d.top + H * 0.08 };
}
const GC = { michnasayim: '#F4EEDC', ketonet: '#FBF7EA', avnet: '#7A5AA8', migbaat: '#FFFDF2' };
function garbOn(A, item, d, k) { const e = garbExt(item, d, item === 'avnet' ? k.g : item === 'migbaat' ? 1 : k.h, k); if (TNUOT) { garb(A.g, item, e); return; } A.rr(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0, item === 'migbaat' ? 10 : 6, GC[item], '#6A5A3A'); }
/** (27.12: the shelf had its own scale, and the size that looked right was called too big) the garment as it will sit on this very man, `sc` = how much smaller */
function garbFit(A, k, item, s, x, y, sc) {
  if (!TNUOT || !k) { garbShape(A, item, s, x, y, sc < 1 ? 0.48 : 1); return; }
  const e = garbExt(item, figDims(figBox(A), k), s, k), w = (e.x1 - e.x0) / 2 * sc, h = (e.y1 - e.y0) / 2 * sc; garb(A.g, item, { x0: x - w, x1: x + w, y0: y - h, y1: y + h });
}
/** the worn trousers under the finger: grey, torn at the knee, threads hanging */
function wornPic(A, x, y) {
  const g = A.g; garb(g, 'michnasayim', { x0: x - 30, x1: x + 30, y0: y - 36, y1: y + 36 });
  g.save(); g.fillStyle = 'rgba(96,84,66,.55)'; for (const [a, b, r] of [[-16, 6, 9], [15, -8, 7], [18, 20, 8], [-8, -24, 6]]) { g.beginPath(); g.ellipse(x + a, y + b, r, r * 0.7, a, 0, 7); g.fill(); } g.fillStyle = '#2A2018'; for (const [a, b] of [[-16, 8], [17, 19]]) { g.beginPath(); g.ellipse(x + a, y + b, 5, 3, 0.4, 0, 7); g.fill(); } g.strokeStyle = '#D8CBAA'; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const a = x - 26 + i * 8.5; g.beginPath(); g.moveTo(a, y + 34); g.lineTo(a + (i % 3 - 1) * 3, y + 40 + (i * 5) % 7); g.stroke(); } g.restore();
}
function garbShape(A, item, s, x, y, sc) {   // a garment as a shape: its length or width grows with the size
  if (TNUOT) { garbTile(A.g, item, s, x, y, sc * 1.35); return; }
  const L = (1 + 0.28 * s) * sc, c = GC[item], o = '#6A5A3A';
  if (item === 'michnasayim') { A.rr(x - 22 * sc, y - 22 * L, 20 * sc, 44 * L, 5, c, o); A.rr(x + 2 * sc, y - 22 * L, 20 * sc, 44 * L, 5, c, o); }
  else if (item === 'ketonet') { A.rr(x - 18 * sc, y - 34 * L, 36 * sc, 68 * L, 8, c, o); A.rr(x - 34 * sc, y - 34 * L, 16 * sc, 26 * sc, 5, c, o); A.rr(x + 18 * sc, y - 34 * L, 16 * sc, 26 * sc, 5, c, o); }
  else if (item === 'avnet') A.rr(x - 32 * L, y - 6 * sc, 64 * L, 12 * sc, 5, c, o);
  else { A.disc(x, y, 18 * L, c, o, 2); A.rr(x - 20 * L, y + 4 * sc, 40 * L, 8 * sc, 4, c, o); }
}

function tiles(A) { const w = 66, h = 62, out = [], x0 = A.W - 4 * (w + 6) - 16, y0 = A.H - 3 * (h + 6) - 14; GARB.forEach((item, i) => SIZES.forEach((_, s) => out.push({ item, s, x: x0 + (3 - i) * (w + 6), y: y0 + s * (h + 6), w, h }))); return out; }   // (the probe: one row of 12 ran off the screen) a 4 × 3 grid at the right: a column per garment, a row per size
const tileAt = (A, f) => tiles(A).find((t) => inRect(f, t)) || null;

/* ───────── בית אבטינס ───────── */
const SAMC = { resin: '#C8962A', bark: '#7A4A2A', crystal: '#E8E0D0' };
export const AVTINAS_ACT = stationAct({
  k: 'avtinas', walk: 'בית אבטינס · פיטום הקטורת', quiet: false,
  stand: { x: AT.door.x + 3, z: AT.door.z + 5 },
  model: (lv, n) => makeAvtinas({ lv, n }),
  place: () => ({ x: AT.door.x, y: FL + 2, z: AT.door.z }),
  // ── tzevet-10 ── (the mortar hung over the crew like a picture on a wall: the eye comes over the real one, and they stand round it)
  cam: () => (GOVA1 ? { eye: [AT.door.x - 0.8, FL + 6.2, AT.door.z - 9.4], aim: [AT.door.x + 0.5, FL + 1.75, AT.door.z - 1.9] } : TNUOT ? { eye: [AT.door.x, FL + 7.2, AT.door.z - 4.7], aim: [AT.door.x, FL + 1.05, AT.door.z - 2] } : AT.cam),
  build(A, D, S, X) {
    S.k = kohenMesh(A);
    if (TNUOT) { S.m = mortar3(A.T); A.G.add(S.m); S.m.position.set(AT.door.x, FL, AT.door.z - 2); S.k.position.set(AT.door.x + 2.1, FL, AT.door.z - 1.6); S.k.rotation.y = -Math.PI / 2 - 0.2; S.k.userData.dmutAct = 'bent work'; if (GOVA1) S.men9 = avtinasMen(A, S, { x: AT.door.x, z: AT.door.z - 2 }); }
    else { S.m = A.cyl(0.7, 0.8, A.mat('#7A7A80', { flatShading: true }), A.G, 12); S.m.position.set(AT.door.x, FL + 0.4, AT.door.z + 1); S.k.position.set(AT.door.x + 1.6, FL, AT.door.z + 1.6); } try { S.jar = X.M.st.stock | 0; } catch (e) { S.jar = 0; } },
  frame(dt, A, D, S) { D.tick(dt); if (S.men9) S.men9(dt, D); },
  claim(f, A, D, S) { if (D.phase !== 'grind') return null; f.data = { t: A.t, ang: Math.atan2(f.y - A.H / 2, f.x - A.W / 2), sw: 0, len: 0, lx: f.x, ly: f.y }; return 'pestle'; },
  move(f, A, D) {
    const c = { x: A.W / 2, y: A.H / 2 + 20 }, a = Math.atan2(f.y - c.y, f.x - c.x), d = f.data; let da = a - d.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; d.ang = a; d.sw += Math.abs(da);
    d.len += Math.hypot(f.x - d.lx, f.y - d.ly); d.lx = f.x; d.ly = f.y;
    const want = D.phase === 'grind' ? SAM[D.top()].move : '';   // (27.12: a long straight pull that passed by the middle was taken for a circle: the bar hardly moved)
    if (want === 'circle') { if (d.sw >= 1.8) { d.sw = 0; d.len = 0; D.stroke('circle'); A.snd('xpTick'); } else if (d.len >= 420 && d.sw < 0.8) { d.len = 0; D.stroke('scrape'); } }
    else if (d.len >= (want === 'scrape' ? 120 : 260)) { d.len = 0; d.sw = 0; D.stroke('scrape'); A.snd('ui'); }
  },
  up(f, A, D, S) { if (Math.hypot(f.x - f.x0, f.y - f.y0) < 14) { if (S.pound9) S.pound9(); D.stroke('pound'); A.snd('thud'); A.buzz(8); } },
  on: { call(e, A) { A.snd('bell'); }, turn(e, A) { A.snd('chime'); A.buzz(12); }, echo(e, A) { A.pop(A.W / 2, 180, '"היטב הדק!" — הולם כפול', '#FFD24A'); A.buzz(20); }, powder(e, A, D, S, X) { try { X.dust(AT.door.x, FL + 1.4, AT.door.z + 1, 20, 1.2); X.play('chime'); } catch (er) { /* */ } } },
  hint(D) { if (D.phase !== 'grind') return ''; const m = D.top(); if (!D.answered) return `${SAM[m].name}: "הדק היטב!" הלמו בהקשות`; return `${SAM[m].name} למעלה: ${{ scrape: 'גרדו במשיכה ארוכה', pound: 'הלמו בהקשות', circle: 'טחנו בסיבוב' }[SAM[m].move]}`; },
  draw(A, D, S) {
    const c = { x: A.W / 2, y: A.H / 2 + 20 }, m = D.phase === 'grind' ? D.top() : null;
    if (S.men9) { /* (the real mortar, the real spices) */ } else if (TNUOT) mortar(A.g, c.x, c.y, 150); else A.disc(c.x, c.y, 150, 'rgba(90,90,96,.92)', '#C9C9D0', 6);
    if (!S.men9) for (const q of D.pool) { const f = Math.min(1, D.fine[q]), n = Math.round(14 * (1 - f)) + 3; for (let i = 0; i < n; i++) { const a = i * 2.4 + q.length, r = (q === 'crystal' ? 120 : q === 'resin' ? 135 : 60) - (q === m ? 0 : 20) - i * (q === 'bark' ? 3 : 1); if (TNUOT) { crumb(A.g, q, c.x + Math.cos(a) * r * 0.8, c.y + Math.sin(a) * r * 0.8, (q === 'bark' ? 11 : 8.5) * (1 - f * 0.6), i + q.length, q === m); continue; } A.disc(c.x + Math.cos(a) * r * 0.8, c.y + Math.sin(a) * r * 0.8, (q === 'bark' ? 7 : 5) * (1 - f * 0.6), SAMC[q], q === m ? '#FFF' : null, 1); } }
    D.pool.forEach((q, i) => { const x = A.W / 2 - (D.pool.length - 1) * 80 + i * 160, f = Math.min(1, D.fine[q]); A.text(SAM[q].name, x, A.H - 70, { px: 14, c: q === m ? '#FFD24A' : '#FFF6E0' }); A.rr(x - 50, A.H - 54, 100, 10, 5, 'rgba(255,255,255,.15)'); A.rr(x - 50, A.H - 54, 100 * f, 10, 5, f >= 0.95 ? '#9FD08A' : '#FFD24A'); });
    A.rr(A.W - 80, 170, 40, 120, 10, 'rgba(240,236,224,.15)', '#FFE9A0', 2); A.rr(A.W - 76, 170 + 116 * (1 - Math.min(12, S.jar) / 12), 32, 116 * Math.min(12, S.jar) / 12, 8, '#C8962A'); A.text('המלאי', A.W - 60, 304, { px: 12 });
    A.rr(A.W / 2 - 100, 150, 200, 8, 4, 'rgba(255,255,255,.15)'); A.rr(A.W / 2 - 100, 150, 200 * Math.min(1, D.share()), 8, 4, '#C8962A');
    if (m && !A.F.size) { const mv = SAM[m].move, u = A.t * 3; if (mv === 'pound') { if (A.t % 0.8 < 0.25) A.disc(c.x, c.y + 20, 30, 'rgba(255,210,74,.35)', '#FFD24A', 3); A.hand(c.x, c.y + 20); } else if (mv === 'circle') A.hand(c.x + 60 * Math.cos(u), c.y + 10 + 34 * Math.sin(u)); else guide(A, { x: c.x - 80, y: c.y + 20 }, { x: c.x + 80, y: c.y + 20 }); }
  },
});

/* ───────── שיירת העצים ───────── */
const VC = { a: '#E9A04A', b: '#6FB8E8', c: '#9FD08A' };
export const SHAYARA_ACT = stationAct({
  k: 'shayara', walk: 'שיירת עצי המערכה · עוטף ירושלים', quiet: false, endMs: 2400,
  stand: { x: 0, z: 40 },
  model: (lv, n, X) => makeShayara({ lv, n, roads: roadsOf(X) }),
  place: () => ({ x: 0, y: FL + 2, z: 0 }),
  cam: () => S3.shayara.cam,
  build(A, D, S) { S.sel = D.villages[0].id; S.play = null; },
  frame(dt, A, D, S) { if (S.play) { S.play.t += dt * 4; if (S.play.t >= S.play.R.log.length + 2) { S.play = null; D.go(); } } },   // (27.12: the answer comes when the donkeys are there, not when they set out)
  claim(f, A, D, S) {
    if (S.play || D.done) return null;
    if (hitBtn(f, S.goB)) { if (!D.ready()) { D.go(); A.pop(A.W / 2, 220, 'כל שיירה צריכה דרך עד שער ההר'); } else { S.play = { R: D.look(), t: 0 }; A.snd('pop'); } return null; }
    for (const v of D.villages) if (hitBtn(f, S['v' + v.id])) { S.sel = v.id; A.snd('ui'); return null; }
    const G = mapG(A), pz = D.map.plaza.find((p) => { const q = cellC(G, p); return Math.hypot(f.x - q.x, f.y - q.y) < Math.max(40, G.s * 0.75); });   // (rule 67 r1) a 64dp+ target round the plaza
    const c = pz ? pz.slice() : cellOf(A, f); if (!c) return null;
    const eq = (q) => q[0] === c[0] && q[1] === c[1], home = D.villages.find((v) => eq(v.at));
    if (home) { S.sel = home.id; D.clear(home.id); A.snd('ui'); f.data = { last: home.at.slice() }; return 'draw'; }   // (27.12: the donkey under the finger is the one that gets the road, and it begins again)
    if (!pz) { const own = [S.sel, ...D.villages.map((v) => v.id)].find((id) => D.paths[id].some(eq)); if (own) { S.sel = own; D.cut(own, c); } }
    const P = D.paths[S.sel], last = P[P.length - 1];
    if (pz && P.some((q) => q[0] === c[0] && q[1] === c[1]) && !(last[0] === c[0] && last[1] === c[1])) { D.wait(S.sel, c); A.snd('ui'); return null; }
    f.data = { last: last.slice() }; return 'draw';
  },
  move(f, A, D, S) {   // (rule 67 r1) snap to cell centres and fill the cells a fast finger skipped, one orthogonal step at a time
    const c = cellOf(A, f); if (!c) return;
    for (let g = 0; g < 20; g++) { const P = D.paths[S.sel], L = P[P.length - 1]; if (L[0] === c[0] && L[1] === c[1]) break;
      const dx = c[0] - L[0], dy = c[1] - L[1], nx = Math.abs(dx) >= Math.abs(dy) ? [L[0] + Math.sign(dx), L[1]] : [L[0], L[1] + Math.sign(dy)];
      const back = P.length > 1 && P[P.length - 2][0] === c[0] && P[P.length - 2][1] === c[1];
      const r = D.draw(S.sel, back ? c : nx); if (r === 'ok' || r === 'gate' || r === 'back') A.snd('xpTick'); else break; }
  },
  on: { stuck(e, A) { A.buzz(40); A.snd('crack'); A.pop(A.W / 2, 200, 'נפגשו במעבר הצר! שלחו אחד לחכות ברחבה', '#FFC0A0'); }, arrived(e, A) { A.snd('fanfare'); } },
  hint(D, S) { return S.play ? 'החמורים בדרך אל ההר' : D.phase === 'plan' ? D.ready() ? 'הדרכים מוכנות. הקישו "צאו"' : 'גררו מן החמור עד שער ההר. נגיעה בחמור מתחילה מחדש' : ''; },
  draw(A, D, S) {
    const G = mapG(A), M = D.map, k = (x, y) => x + ',' + y;
    if (OR) land(A, G, { W: SY.W, H: SY.H, rocks: M.rocks, up: M.up, narrow: M.narrow, plaza: M.plaza, gate: M.gate, roads: D.roads, homes: D.villages.map((v) => v.at) }); else {
    A.rr(G.x - 10, G.y - 10, G.s * SY.W + 20, G.s * SY.H + 20, 14, 'rgba(60,70,40,.92)', '#C9A43A', 3);
    for (let y = 0; y < SY.H; y++) for (let x = 0; x < SY.W; x++) {
      const px = G.x + x * G.s, py = G.y + y * G.s, kk = k(x, y);
      if (M.rocks.has(kk)) { A.rr(px + 2, py + 2, G.s - 4, G.s - 4, 6, '#6A5A4A'); continue; }
      A.rr(px + 2, py + 2, G.s - 4, G.s - 4, 6, D.roads.has(kk) ? 'rgba(220,200,150,.45)' : M.up.has(kk) ? 'rgba(140,120,80,.55)' : 'rgba(120,140,80,.45)');
      if (M.up.has(kk)) A.text('⛰', px + G.s / 2, py + G.s / 2, { px: 12, stroke: false });
    }
    for (const n of M.narrow) { const px = G.x + n[0] * G.s, py = G.y + n[1] * G.s; A.rr(px + 2, py + 2, G.s - 4, G.s - 4, 6, 'rgba(180,90,40,.7)', '#FFD24A', 2); A.text('🌉', px + G.s / 2, py + G.s / 2, { px: 16, stroke: false }); }
    for (const p of M.plaza) { const px = G.x + p[0] * G.s, py = G.y + p[1] * G.s; A.rr(px + 4, py + 4, G.s - 8, G.s - 8, 10, null, '#FFF6E0', 2); }
    }
    const gp = cellC(G, M.gate); if (!OR) A.text('⛩', gp.x, gp.y, { px: 22, stroke: false }); else for (const p of M.plaza) { const q = cellC(G, p); A.disc(q.x, q.y, G.s * 0.46, null, `rgba(255,246,224,${0.45 + 0.3 * Math.sin(A.t * 3)})`, 2); } A.text('שער ההר', gp.x, gp.y + G.s / 2 + 6, { px: 11 });
    for (const v of D.villages) {
      const P = D.paths[v.id]; if (OR) trail(A, P.map((c) => cellC(G, c)), VC[v.id], v.id === S.sel); else for (let i = 1; i < P.length; i++) A.seg(cellC(G, P[i - 1]), cellC(G, P[i]), VC[v.id], v.id === S.sel ? 6 : 4);
      const vp = cellC(G, v.at); if (!OR) A.text('🏘', vp.x, vp.y, { px: 20, stroke: false });
      for (const w of D.waits) if (w.startsWith(v.id + '@')) { const [x, y] = w.split('@')[1].split(',').map(Number); const q = cellC(G, [x, y]); A.text('✋', q.x, q.y, { px: 18, stroke: false }); }
    }
    // the caravans: at their start, or played back beat by beat
    D.villages.forEach((v, j) => { const P = D.paths[v.id]; let i = 0; if (S.play) { const L = S.play.R.log, b = Math.min(L.length - 1, Math.floor(S.play.t)); i = (L[b] || [])[j] || 0; } else if (D.done) i = P.length - 1; const q = cellC(G, P[Math.min(i, P.length - 1)]); if (OR) { const go = S.play && !D.done, b = go ? 2 * Math.abs(Math.sin(A.t * 9 + j)) : 0; const home9 = (D.done || S.play) && i === P.length - 1; if (home9) for (let w = 0; w < 6; w++) { A.g.fillStyle = w % 2 ? '#8A5E34' : '#A87848'; A.g.beginPath(); A.g.roundRect(gp.x + G.s * (0.3 + 0.1 * j), gp.y - G.s * (0.5 + 0.62 * j) + w * G.s * 0.09, G.s * 0.5, G.s * 0.08, 2); A.g.fill(); }
      A.disc(q.x, q.y + G.s * 0.24, G.s * 0.36, 'rgba(255,250,232,.7)', VC[v.id], 3); A.text('🫏', q.x, q.y - b, { px: G.s * 0.72, stroke: false }); A.g.save(); A.g.translate(q.x - 1, q.y - G.s * 0.12 - b); for (let w = 0; w < (home9 ? 0 : 5); w++) { A.g.fillStyle = w % 2 ? '#8A5E34' : '#A87848'; A.g.beginPath(); A.g.roundRect(-G.s * 0.17, -w * 2.6 * G.s / 52, G.s * 0.34, 3 * G.s / 52, 1.4); A.g.fill(); } A.g.restore(); } else { A.disc(q.x, q.y, G.s * 0.32, VC[v.id], '#FFF', 2); A.text('🫏', q.x, q.y, { px: 14, stroke: false }); } });
    if (S.play && !S.play.R.ok && S.play.R.stuck && S.play.t > S.play.R.log.length - 1) { const q = cellC(G, S.play.R.stuck.cell); A.disc(q.x, q.y, G.s * 0.5, null, '#FF3A2A', 4); }
    const R = A.right(); const low = A.H < 460, three = low && D.villages.length > 2, dy = three ? 73 : 100, br = three ? 20 : 34, y0 = three ? 128 : low ? 142 : 190; D.villages.forEach((v, i) => { S['v' + v.id] = bigBtn(A, 70, y0 + i * dy, '🫏', v.name, v.id === S.sel, br); A.disc(70, y0 + i * dy, br + 6, null, VC[v.id], 3); });   // (27.12: the third one was below the edge of a phone)
    if (!D.done && !S.play && !D.ready() && (D.paths[S.sel] || []).length < 2) guide(A, cellC(G, D.villages.find((v) => v.id === S.sel).at), gp);
    S.goB = bigBtn(A, R.x, R.y, '▶', 'צאו', D.ready() && !S.play);
  },
});
function mapG(A) { const s = Math.min((A.W - 300) / SY.W, (A.H - 190) / SY.H); return { s, x: A.W / 2 - (s * SY.W) / 2, y: 145 }; }
const cellC = (G, c) => ({ x: G.x + c[0] * G.s + G.s / 2, y: G.y + c[1] * G.s + G.s / 2 });
function cellOf(A, f) { const G = mapG(A), x = Math.floor((f.x - G.x) / G.s), y = Math.floor((f.y - G.y) / G.s); return x >= 0 && y >= 0 && x < SY.W && y < SY.H ? [x, y] : null; }
