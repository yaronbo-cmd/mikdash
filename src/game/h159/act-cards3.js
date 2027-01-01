/* ── build 159 ── h159/act-cards3.js — the three work cards of rank 3 in the world (rules and sources: m-cards3.js). The law of each card
 * big on its top (spec §4.1).
 *  · תודה (by Nikanor, BOOK.sB3.card3.scale): the basket's clusters as loaves in a row; drag a whole cluster to its tray (four trays of
 *    ten); C: a tray stays short → "החזירו לבעלים"; the teruma: tap one loaf of each tray; the waving (a swipe forward-back-up-down);
 *    the time strips: drag the right one to the owner's hand.
 *  · אשם: the lens on horns / teeth beside the rule book's two pictures → "איל" / "כבש"; the scale with two sela weights → "שווה" /
 *    "לא"; then drag the owner to the NORTH; two strokes under the line (ne, sw); the meat to the kohanim's bowl in the court.
 *  · קינים: C sort the birds by the lens to their owners; the roles (the ribbon); the melika behind linen; the wall: drag each bird's
 *    blood to its corner and height — chatat LOW at SW (haza'a, then mitzui), olah HIGH at SE (mitzui); the end: olah to the fire,
 *    chatat to the kohanim. */
import { PB } from '../olam/tnu-pb.js'; import { OR } from '../olam/tnu-or.js'; import { linenScreen } from '../olam/tnu-props.js'; import { altarWall } from '../olam/tnu-sade.js';   // ── tzevet-5 ──
import { GOVA1 } from '../dmuyot/gova.js'; import { SCALECAM, KINCAM, todahMen, ashamMen, kinimMan } from './yad159b.js';   // ── bamai-3 ──
import { DAMCAM } from './yad159.js';
import { makeTodah, makeAsham, makeKinim, LECHEM, LK4, AS, KN } from './m-cards3.js';
import { MK } from '../world/mekomot.js';
import { stationAct, S3, FL, TOP, kohenMesh, lambMesh, panel, bigBtn, hitBtn, inRect, lift, either, guide } from './kit159.js';

const K3 = S3.card3;
const LC = { chala: '#D9B878', rakik: '#EAD9A8', revucha: '#E8C070', chametz: '#C89858' };

/* ───────── תודה ───────── */
export const TODAH_ACT = stationAct({
  k: 'todah', walk: 'כרטיס תודה · בעל הקרבן בשער ניקנור עם סל הלחמים',
  stand: { x: K3.scale.x + 3, z: K3.scale.z + 4 }, quiet: { x0: -30, x1: 0, z0: 0, z1: 30 },
  law: 'ארבעים לחמים, ארבעה מינים',
  model: (lv, n) => makeTodah({ lv, n }),
  place: () => ({ x: K3.scale.x, y: FL + 2, z: K3.scale.z }),
  cam: () => (GOVA1 ? SCALECAM(K3.scale) : K3.cam.scale),
  build(A, D, S) { S.owner = kohenMesh(A, { robe: '#8A6A4A' }); S.owner.position.set(K3.scale.x - 2, FL, K3.scale.z + 1); S.lamb = lambMesh(A); S.lamb.position.set(K3.scale.x - 4, FL, K3.scale.z + 2); if (GOVA1) S.men9 = todahMen(A, S, K3.scale); },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); },
  claim(f, A, D, S) {
    if (D.phase === 'sort') { if (hitBtn(f, S.back)) { const r = D.giveBack(); if (r === 'wrong') A.pop(A.W / 2, 220, 'עוד יש לחמים בסל'); return null; } if (S.pick) { const t = trayAt(A, f), q = S.pick; S.pick = null; if (t) { putLoaves(A, D, q, t); return null; } } const q = clusterAt(A, D, f); if (q) { f.data = { id: q.id }; S.drag = { x: f.x, y: f.y - lift(f.y), q }; return 'cluster'; } return null; }
    if (D.phase === 'teruma') { const t = trayAt(A, f); if (t) D.lift(t); return null; }
    if (D.phase === 'wave') return 'wave';
    if (D.phase === 'strip') { const s = stripAt(A, f); if (s) { S.drag = { x: f.x, y: f.y, s }; return 'strip'; } return null; }
    return null;
  },
  move(f, A, D, S) { if (S.drag) { S.drag.x = f.x; S.drag.y = f.y - (f.role === 'cluster' ? lift(f.y) : 0); } if (f.role === 'wave') { S.wv = S.wv || { dirs: [] }; const dx = f.x - f.x0, dy = f.y - f.y0, d = Math.abs(dy) > Math.abs(dx) ? (dy < -50 ? 'up' : dy > 50 ? 'down' : null) : (dx > 50 ? 'fwd' : dx < -50 ? 'back' : null); if (d && S.wv.dirs[S.wv.dirs.length - 1] !== d) { S.wv.dirs.push(d); f.x0 = f.x; f.y0 = f.y; A.snd('ui'); } } },
  up(f, A, D, S) {
    const d = S.drag; S.drag = null;
    if (f.role === 'cluster' && d) { const t = either(f, (p) => trayAt(A, p)); if (t) putLoaves(A, D, d.q, t); else if (Math.hypot(f.x - f.x0, f.y - f.y0) < 14) { S.pick = d.q; A.snd('ui'); } else A.pop(A.W / 2, 200, 'הניחו על אחד המגשים', '#FFC0A0'); }
    if (f.role === 'wave') { const dirs = (S.wv && S.wv.dirs) || []; S.wv = null; if (['fwd', 'back', 'up', 'down'].every((x) => dirs.includes(x))) D.wave(); else A.pop(A.W / 2, 220, 'מוליך ומביא, מעלה ומוריד'); }
    if (f.role === 'strip' && d) { const o = A.scr(K3.scale.x - 2, FL + 2, K3.scale.z + 1); if (Math.hypot(d.x - o.x, d.y - o.y) < 90) { const r = D.giveStrip(d.s); A.snd(r === 'wrong' ? 'thud' : 'chime'); if (r === 'wrong') A.pop(A.W / 2, 220, 'שלמים: שני ימים ולילה. תודה?', '#FFC0A0'); } }
  },
  on: { lock(e, A, D, S, X) { A.snd('starPop'); A.buzz(12); try { X.sparks(K3.scale.x, FL + 2, K3.scale.z, 10); } catch (er) { /* */ } }, gap(e, A) { A.pop(A.W / 2, 200, `במגש ${LECHEM[e.tray].name} חסר לחם`, '#FFC0A0'); }, returned(e, A) { A.pop(A.W / 2, 200, 'הבעלים מביא את החסר'); } },
  hint(D) { return { sort: D.lv === 3 ? 'גררו כל לחם למגש שלו. חסר? החזירו לבעלים' : 'גררו כל לחם למגש שלו, עשרה בכל מגש', teruma: 'לחם אחד מכל מגש לכוהן: הקישו על כל מגש', wave: 'התנופה: גררו קדימה, אחורה, למעלה ולמטה', strip: 'עד מתי נאכלת? גררו את פס הזמן הנכון ליד הבעלים' }[D.phase] || ''; },
  draw(A, D, S) {
    if (D.phase === 'sort' || D.phase === 'teruma') trays(A).forEach((r) => { const k = r.k; panel(A, r.x, r.y, r.w, r.h, LECHEM[k].name, { line: D.locked.includes(k) ? '#9FD08A' : '#E9C46A' }); for (let i = 0; i < 10; i++) { const x = r.x + 14 + (i % 5) * ((r.w - 28) / 5) + 8, y = r.y + 40 + Math.floor(i / 5) * 24; A.disc(x, y, 8, i < D.trays[k] - (D.teruma.includes(k) ? 0 : 0) ? LC[k] : 'rgba(255,255,255,.12)', null); } A.text(LECHEM[k].look, r.x + r.w / 2, r.y + 87, { px: 12, stroke: false, c: '#D8CDB4' }); if (D.phase === 'teruma' && !D.teruma.includes(k)) A.disc(r.x + r.w / 2, r.y + r.h / 2, 26 + 3 * Math.sin(A.t * 6), null, '#FFD24A', 3); });
    if (D.phase === 'sort') { D.left().forEach((q, i) => { if (S.drag && S.drag.q === q) return; const p = clusterPos(A, i); if (S.pick === q) A.rr(p.x - 36, p.y - 22, 72, 58, 14, 'rgba(255,210,74,.28)', '#FFD24A', 3); drawCluster(A, q, p.x, p.y, D.alike); }); { const q = D.left()[0], n = D.clusters.length - D.left().length; if (q && n < 2) { const t = trays(A).find((r) => r.k === q.kind); guide(A, clusterPos(A, 0), { x: t.x + t.w / 2, y: t.y + 40 }); } } if (S.drag) drawCluster(A, S.drag.q, S.drag.x, S.drag.y, D.alike); if (D.lv === 3) S.back = bigBtn(A, A.left().x, A.left().y, '↩', 'החזירו לבעלים', !D.left().length && !D.returned); }
    if (D.phase === 'wave') { const R = A.right(); A.text('✥', R.x, R.y, { px: 50 }); const u = (A.t % 4) / 4 * 8, [dx, dy] = [[-1, 0], [1, 0], [0, -1], [0, 1]][Math.floor(u / 2)], e = Math.sin(Math.PI * (u % 2) / 2); if (!A.F.size) A.hand(R.x + dx * 50 * e, R.y + dy * 50 * e); }
    if (D.phase === 'strip') { strips(A).forEach((s) => { if (S.drag && S.drag.s === s.k) return; drawStrip(A, s.x, s.y, s.k); }); if (S.drag) drawStrip(A, S.drag.x - 110, S.drag.y - 22, S.drag.s); const o = A.scr(K3.scale.x - 2, FL + 2, K3.scale.z + 1); A.disc(o.x, o.y, 40, null, '#FFD24A', 3); A.text('🤲', o.x, o.y, { px: 28, stroke: false }); if (!S.drag) guide(A, { x: 140, y: 240 }, o); }
  },
});
function putLoaves(A, D, q, t) { const r = D.toTray(q.id, t); A.snd(r === 'wrong' ? 'thud' : 'pop'); if (r === 'wrong') A.pop(A.W / 2, 200, `לא כאן. ${LECHEM[t].name}: ${LECHEM[t].look}`, '#FFC0A0'); }
function trays(A) { const w = Math.min(170, (A.W - 100) / 4), y = A.H - (A.H < 460 ? 112 : 150); return LK4.map((k, i) => ({ k, x: A.W / 2 - 2 * (w + 10) + i * (w + 10), y, w, h: 100 })); }
const trayAt = (A, f) => { const t = trays(A).find((r) => inRect(f, r)); return t ? t.k : null; };
function clusterPos(A, i) { if (A.H < 460) return { x: A.W / 2 + 315 - (i % 10) * 70, y: 164 + Math.floor(i / 10) * 48 };   /* (on a phone the second row lay on the trays) */ const per = 8, x = A.W / 2 + 280 - (i % per) * 80, y = 190 + Math.floor(i / per) * 66; return { x, y }; }
function clusterAt(A, D, f) { const L = D.left(); for (let i = 0; i < L.length; i++) { const p = clusterPos(A, i); if (Math.abs(f.x - p.x) < 36 && Math.abs(f.y - p.y) < 28) return L[i]; } return null; }
function drawCluster(A, q, x, y, alike) {
  const shine = q.kind === 'rakik' || q.kind === 'revucha', thick = q.kind === 'chala' ? 13 : q.kind === 'chametz' ? 15 : 9;
  const c = alike && alike.includes(q.kind) ? LC[alike[0]] : LC[q.kind];
  for (let j = 0; j < q.c; j++) { A.disc(x - (q.c - 1) * 7 + j * 14, y, thick, c, q.kind === 'chametz' ? '#8A5A2A' : 'rgba(80,50,20,.6)', 2); if (shine) A.disc(x - (q.c - 1) * 7 + j * 14 - 3, y - 3, 3, 'rgba(255,255,255,.85)'); }
  A.text('×' + q.c, x, y + 24, { px: 11 });
}
function strips(A) { return [{ k: 'shelamim', x: 30, y: 190 }, { k: 'todah', x: 30, y: 250 }].map((s, i) => (A.W < 700 ? { ...s, y: s.y + i * 4 } : s)); }
const stripAt = (A, f) => { const s = strips(A).find((q) => f.x >= q.x && f.x <= q.x + 220 && f.y >= q.y && f.y <= q.y + 44); return s ? s.k : null; };
function drawStrip(A, x, y, k) { A.rr(x, y, 220, 44, 12, 'rgba(240,232,212,.95)', '#8A6A3A', 2); const parts = k === 'shelamim' ? ['☀', '🌙', '☀'] : ['☀', '🌙½']; parts.forEach((p, i) => A.text(p, x + 24 + i * 34, y + 22, { px: 18, stroke: false, c: '#3A2A10' })); A.text(k === 'shelamim' ? 'שני ימים ולילה' : 'יום ולילה עד חצות', x + 164, y + 22, { px: 12, stroke: false, c: '#3A2A10' }); }

/* ───────── אשם ───────── */
const DM3 = S3.dam;
const ashKey = (D) => (D.gifts.includes('ne') ? 'sw' : 'ne');
const ashCorner = (D) => ({ x: DM3[ashKey(D)].x, z: DM3[ashKey(D)].z });
export const ASHAM_ACT = stationAct({
  k: 'asham', walk: 'כרטיס אשם · בעל הקרבן מביא איל לשער ניקנור',
  stand: { x: K3.scale.x + 3, z: K3.scale.z + 4 }, quiet: { x0: -60, x1: 0, z0: -50, z1: 30 },
  law: 'איל בן שתי שנים, בשתי סלעים',
  model: (lv, n) => makeAsham({ lv, n }),
  place: (D) => (D.phase === 'blood' ? { ...ashCorner(D), y: DM3.line } : D.phase === 'eat' ? { x: K3.north.x, y: FL + 2, z: K3.north.z } : { x: K3.scale.x, y: FL + 2, z: K3.scale.z }),
  cam: () => (GOVA1 ? SCALECAM(K3.scale) : K3.cam.scale),
  build(A, D, S) { S.ram = lambMesh(A); S.ram.position.set(K3.scale.x - 3, FL, K3.scale.z + 1); S.ram.scale.setScalar(1.2); S.owner = kohenMesh(A, { robe: '#6A5A8A' }); S.owner.position.set(K3.scale.x - 5, FL, K3.scale.z + 2); S.view = 'scale'; if (GOVA1) S.men9 = ashamMen(A, S, K3.scale); },
  frame(dt, A, D, S, X) {
    if (S.men9) S.men9(dt, D);
    const v = D.phase === 'blood' ? ashKey(D) : D.phase === 'place' || D.phase === 'eat' || D.phase === 'done' ? 'north' : 'scale';   // (27.12, the testers: the gifts were given over a floor of rings; the hand stands before the altar's own corner)
    if (v !== S.view) { S.view = v; const g = DAMCAM[v], c = g ? { eye: g.eye, aim: [g.aim[0], g.aim[1] + 2.6, g.aim[2]] } : K3.cam[v]; S.ram.visible = v === 'scale' || D.phase === 'place'; try { X.shot(c.eye, c.aim, v === 'sw' ? 0.02 : 1.0); } catch (e) { /* */ } }
    S.ram.scale.setScalar(D.ram.age === 2 ? 1.2 : 0.95);
  },
  claim(f, A, D, S) {
    if (D.phase === 'age') { if (hitBtn(f, S.b1)) { verdict(A, D.sayAge('ayil')); return null; } if (hitBtn(f, S.b2)) { verdict(A, D.sayAge('keves')); return null; } return 'lens'; }
    if (D.phase === 'value') { if (hitBtn(f, S.b1)) { verdict(A, D.sayValue('shaveh')); return null; } if (hitBtn(f, S.b2)) { verdict(A, D.sayValue('lo')); return null; } return 'lens'; }
    if (D.phase === 'place') return 'owner';
    if (D.phase === 'blood') return 'gift';
    if (D.phase === 'eat') return 'meat';
    return null;
  },
  up(f, A, D, S) {
    if (f.role === 'owner') { if (Math.hypot(f.x - f.x0, f.y - f.y0) < 20) return; const o = A.scr(K3.north.x, FL, K3.north.z), p = A.onPlane(f.x, f.y, { x: 0, y: FL, z: 0 }), on = either(f, (q) => Math.hypot(q.x - o.x, q.y - o.y) < 80); if (!p && !on) return; const area = on || p.z < -20 ? 'north' : p.z > 5 ? 'south' : 'east'; const r = D.toPlace(area); if (r === 'stop') A.pop(A.W / 2, 220, 'הממונה עוצר: אשם בצפון, כמו עולה', '#FFC0A0'); }
    if (f.role === 'gift') { const c = ashCorner(D), b = A.scr(c.x, FL + 2, c.z), l = A.scr(c.x, DM3.line, c.z), low = either(f, (q) => Math.abs(q.x - b.x) < 150 && q.y > l.y + 4), up = Math.abs(f.x - b.x) < 150; if (!low && !up) { A.pop(A.W / 2, 220, 'אל קרן המזבח', '#FFC0A0'); return; } const r = D.gift(ashKey(D), low ? 0.5 : 1.4); A.snd(r === 'wrong' ? 'crack' : 'chime'); if (r === 'ok') try { A.X.sparks(c.x, DM3.line - 1.5, c.z, 12); } catch (e) { /* */ } if (r === 'wrong') A.pop(A.W / 2, 220, 'מעל החוט: אשם למטה', '#FFC0A0'); }
    if (f.role === 'meat') { if (Math.hypot(f.x - f.x0, f.y - f.y0) < 30) return; const r = D.meatTo(f.x < A.W / 2 ? 'owner' : 'kohanim'); if (r === 'wrong') A.pop(A.W / 2, 220, 'אשם נאכל לזכרי כהונה, בעזרה', '#FFC0A0'); }
  },
  on: { swap(e, A) { A.pop(A.W / 2, 200, 'הבעלים מביא איל אחר'); }, magnify(e, A) { A.snd('ui'); } },
  hint(D) { return { age: 'ספרו את השיניים הרחבות: איל או כבש?', value: 'הכסף שווה שתי סלעים? הסתכלו לאן המאזניים נוטים', place: 'גררו את האיל אל הטבעות, מצפון למזבח', blood: D.gifts.length ? 'ועוד קרן: מערבית־דרומית. שוב מתחת לחוט האדום' : 'קרן מזרחית־צפונית: משכו מתחת לחוט האדום', eat: 'מי אוכל את הבשר? גררו אותו אליו' }[D.phase] || ''; },
  draw(A, D, S) {
    const cx = A.W / 2;
    if (D.phase === 'age') {
      panel(A, 30, 160, 230, 150, 'ספר החוקים · המחשה');
      A.text('בן שנה', 90, 200, { px: 13 }); teethRow(A, 90, 240, 2, 0.7); A.text('2 שיניים רחבות', 90, 280, { px: 11 });
      A.text('בן שתיים', 200, 200, { px: 13 }); teethRow(A, 200, 240, 4, 0.7); A.text('4 שיניים רחבות', 200, 280, { px: 11 });
      const f = A.has('lens'), lx = f ? f.x : cx, ly = f ? f.y - lift(f.y) : A.H / 2;
      A.disc(lx, ly, 56, 'rgba(240,226,200,.95)', '#FFD24A', 4); A.rr(lx - 46, ly - 26, 92, 14, 6, '#B05A5A', null, 0); teethRow(A, lx, ly + 2, D.teeth ? D.teeth() : (D.ram.age === 2 ? 4 : 2), 1, D.lv >= 3); A.text('השיניים הקדמיות', lx, ly + 40, { px: 10 });
      S.b1 = bigBtn(A, A.W - 200, A.H - 110, '🐏', 'איל'); for (const s of [-1, 1]) { A.disc(A.W - 200 + 13 + s * 6, A.H - 112, 5.5, null, '#7A5426', 5); A.disc(A.W - 200 + 13 + s * 6, A.H - 112, 5.5, null, '#D9B36A', 2.5); } S.b2 = bigBtn(A, A.W - 90, A.H - 110, '🐑', 'כבש');
    }
    if (D.phase === 'value') {
      const t = D.tilt(), y = Math.max(A.H / 2, 232), W = A.W, w0 = A.W < 900 ? 80 : 0; A.seg({ x: W / 2 - w0, y: y - 60 }, { x: W / 2 - w0 - t * 20, y: y - 92 }, '#B0202A', 5); const cx = W / 2 - w0;   // (the pointer stood under the title)
      A.seg({ x: cx, y: y - 80 }, { x: cx, y: y + 40 }, '#8A6A3A', 6);
      A.seg({ x: cx - 140, y: y - 60 + t * 30 }, { x: cx + 140, y: y - 60 - t * 30 }, '#C9A43A', 5);
      A.disc(cx - 140, y - 30 + t * 30, 40, 'rgba(200,200,210,.6)', '#FFF', 2); for (const s of [-1, 1]) A.disc(cx - 140 + s * 12, y - 32 + t * 30 - s * 3, 13, '#DDE2EA', '#8A929E', 2); A.text('הכסף', cx - 140, y + 22 + t * 30, { px: 12 });
      A.disc(cx + 140, y - 30 - t * 30, 40, 'rgba(120,120,130,.6)', '#FFF', 2); for (const s of [-1, 1]) A.rr(cx + 140 + s * 14 - 11, y - 42 - t * 30, 22, 20, 5, '#8B8478', '#3E3A34', 2); A.text('שתי סלעים', cx + 140, y + 22 - t * 30, { px: 12 });
      const f = A.has('lens'); if (f) { A.disc(f.x, f.y - lift(f.y), 46, 'rgba(240,226,200,.9)', '#FFD24A', 4); A.seg({ x: f.x - 30, y: f.y - lift(f.y) + t * 18 }, { x: f.x + 30, y: f.y - lift(f.y) - t * 18 }, '#3A2A10', 3); A.seg({ x: f.x, y: f.y - lift(f.y) - 30 }, { x: f.x + t * 22, y: f.y - lift(f.y) + 10 }, '#B0202A', 3); }
      S.b1 = bigBtn(A, A.W - 200, A.H - 110, '✓', 'שווה'); S.b2 = bigBtn(A, A.W - 90, A.H - 110, '✗', 'לא שווה');
    }
    if (D.phase === 'place') { const R = A.right(); const f = A.has('owner'), o = A.scr(K3.north.x, FL, K3.north.z), p = f ? { x: f.x, y: f.y - lift(f.y) } : { x: cx, y: A.H - 50 }; A.disc(o.x, o.y, 44, 'rgba(255,210,74,.16)', '#FFD24A', 3); void R; A.text('🐏', p.x, p.y, { px: 40, stroke: false }); guide(A, p, o); }
    if (D.phase === 'blood') { const c = ashCorner(D), b = A.scr(c.x, FL + 2, c.z), l = A.scr(c.x, DM3.line, c.z), y1 = (l.y + b.y) / 2; A.seg({ x: l.x - 200, y: l.y }, { x: l.x + 200, y: l.y }, '#C0302A', 5); A.text('חוט הסיקרא', l.x + 150, l.y - 16, { px: 13 }); A.text(`מתנה ${D.gifts.length + 1} מתוך 2`, cx, A.H - 24, { px: 15 }); guide(A, { x: b.x - 70, y: y1 }, { x: b.x + 70, y: y1 }); const f = A.has('gift'); if (f) A.seg({ x: f.x0, y: f.y0 }, { x: f.x, y: f.y }, 'rgba(150,20,24,.8)', 9); }
    if (D.phase === 'eat') { panel(A, 40, A.H / 2 - 50, 200, 100, 'לבעלים'); panel(A, A.W - 240, A.H / 2 - 50, 200, 100, 'לכהנים, בעזרה'); { const f = A.has('meat'), p = f ? { x: f.x, y: f.y - lift(f.y) } : { x: cx, y: A.H / 2 }; A.text('🍖', p.x, p.y, { px: 40, stroke: false }); if (!f) A.hand(p.x, p.y); } }
  },
});
function verdict(A, r) { A.snd(r === 'wrong' ? 'thud' : r === 'swap' ? 'chime' : 'starPop'); if (r === 'wrong') A.pop(A.W / 2, 220, 'הסתכלו שוב בעדשה', '#FFC0A0'); }

/* ───────── קינים ───────── */
export const KINIM_ACT = stationAct({
  k: 'kinim', walk: 'כרטיס קינים · זוג תורים או בני יונה',
  stand: GOVA1 ? { ...MK.cards3[1] } : { ...MK.cards3[0] }, quiet: { x0: -60, x1: -15, z0: 0, z1: 30 },
  law: 'מליקה, ופינה אחרת',
  model: (lv, n) => makeKinim({ lv, n }),
  place: (D) => ({ x: GOVA1 ? -50 : -38, y: KN.LINE + FL + 3, z: 10 }),
  cam: () => (GOVA1 ? KINCAM : K3.cam.birds),
  build(A, D, S) { S.screen = A.box(4, 2.6, 0.08, A.mat('#F2EEE2', { transparent: true, opacity: 0.92 }), GOVA1 ? -50.4 : -38, (PB && !GOVA1 ? A.ground(-38, 14) : FL) + 1.3, 14); if (OR) { const g = linenScreen(A.T, 4.2, 3.4), y0 = S.screen.position.y - 1.3; S.screen.parent.add(g); S.screen.parent.remove(S.screen); S.screen = g; g.position.set(GOVA1 ? -50.4 : -38, y0, 14.6); } S.screen.visible = false; S.k = kohenMesh(A); S.k.position.set(GOVA1 ? -49.4 : -36, FL, 16); if (GOVA1) S.men9 = kinimMan(A, S); },
  frame(dt, A, D, S) { S.screen.visible = D.phase === 'melika'; if (S.men9) S.men9(dt, D); else if (OR) { const m = D.phase === 'melika'; if (m !== S.mel7) { S.mel7 = m; S.k.position.set(m ? -38 : -36, S.k.position.y, m ? 12.6 : 16); if (PB) S.k.position.y = A.ground(S.k.position.x, S.k.position.z); } }   /* (he does it behind the linen, not before it) */ if (D.phase === 'melika') { S.mt = (S.mt || 0) + dt; if (S.mt > 2.2) D.melikaDone(); } },
  claim(f, A, D, S) {
    const b = birdAt(A, D, f);
    if (D.phase === 'sortOwners') { if (b) { D.lens(b.id); S.drag = { b, x: f.x, y: f.y }; return 'bird'; } return null; }
    if (D.phase === 'name') { if (b) { const r = D.setRole(b.id, 'chatat'); A.snd(r === 'wrong' ? 'thud' : 'ui'); if (r === 'wrong') A.pop(A.W / 2, 220, 'הבעלים כבר קרא לה שם', '#FFC0A0'); } return null; }
    if (D.phase === 'blood' || D.phase === 'end') { if (b && !b.bloodDone === (D.phase === 'blood')) { S.drag = { b, x: f.x, y: f.y, act: f.x < 0 ? null : null }; return 'bird'; } return null; }
    return null;
  },
  move(f, A, D, S) { if (S.drag) { S.drag.x = f.x; S.drag.y = f.y - lift(f.y); } },
  up(f, A, D, S) {
    const d = S.drag; S.drag = null; if (!d) return;
    if (D.phase === 'sortOwners') { const o = d.x < A.W / 2 ? 0 : 1; const r = D.toOwner(d.b.id, o); A.snd(r === 'wrong' ? 'thud' : 'pop'); if (r === 'wrong') A.pop(A.W / 2, 220, 'הסימן של הבעלים בעדשה', '#FFC0A0'); return; }
    if (D.phase === 'blood') {
      if (Math.hypot(f.x - f.x0, f.y - f.y0) < 20) return;
      const W = wall(A), corner = d.x < A.W / 2 ? 'sw' : 'se', high = d.b.role === 'olah', h = either(f, (p) => { const q = Math.max(0, (W.base - p.y) / (W.base - W.line)); return (q >= KN.LINE) === high ? q + 0.001 : null; }) || (high ? 0.5 : 1.5);
      if (high && D.birds.some((b) => b.owner === d.b.owner && b.role === 'chatat' && !b.bloodDone)) { A.pop(A.W / 2, 220, 'החטאת קודמת לעולה'); return; }   // (Zevachim 10:4)
      const act = d.b.role === 'chatat' && d.b.blood.length === 0 ? 'haza' : 'mitzui';
      const r = D.blood(d.b.id, corner, h, act); A.snd(r === 'wrong' ? 'crack' : 'chime');
      if (r === 'wrong') A.pop(A.W / 2, 220, d.b.role === 'chatat' ? 'חטאת העוף: למטה, בקרן מערבית־דרומית' : 'עולת העוף: למעלה, בקרן מזרחית־דרומית', '#FFC0A0');
      return;
    }
    if (D.phase === 'end') { if (Math.hypot(f.x - f.x0, f.y - f.y0) < 20) return; const r = D.send(d.b.id, f.x < A.W / 2 ? 'altar' : 'kohen'); A.snd(r === 'wrong' ? 'thud' : 'pop'); if (r === 'wrong') A.pop(A.W / 2, 220, 'העולה עולה לאש; החטאת לכהנים', '#FFC0A0'); }
  },
  on: { melika(e, A) { A.pop(A.W / 2, 200, 'המליקה מאחורי מסך הפשתן'); }, bloodOn(e, A) { A.buzz(10); } },
  hint(D) { return { sortOwners: 'הרימו ציפור, ראו את הסימן, וגררו לבעלים שלה', name: D.lv === 1 ? 'הסרט האדום אומר: זו החטאת. הקישו עליה' : 'אתם קובעים: הקישו על הציפור שתהיה חטאת', melika: '…', blood: (() => { const b = nextBird(D); return !b ? '' : b.role === 'olah' ? 'העולה: בקרן השנייה, מעל החוט האדום' : b.blood.length ? 'עוד פעם אחת: אותה חטאת, אותו מקום' : 'החטאת: בקרן מערבית־דרומית, מתחת לחוט האדום'; })(), end: 'העולה לאש, והחטאת לכוהנים' }[D.phase] || ''; },
  draw(A, D, S) {
    if (D.phase === 'sortOwners') { panel(A, 30, A.H - 150, 220, 120, 'הבעלים הראשון'); panel(A, A.W - 250, A.H - 150, 220, 120, 'הבעלים השני'); A.text('●', 140, A.H - 80, { px: 40, c: '#FFE9A0' }); A.text('◆', A.W - 140, A.H - 80, { px: 40, c: '#FFE9A0' }); if (!D.birds.some((b) => b.sorted)) A.hand(birdPos(A, D, 0).x, birdPos(A, D, 0).y); }
    if (D.phase === 'name' && !A.F.size) { const i = D.birds.findIndex((b) => b.named === 'chatat' && !b.role); if (i >= 0) A.hand(birdPos(A, D, i).x, birdPos(A, D, i).y); }
    if (D.phase === 'end') { panel(A, 40, A.H - 160, 220, 120, 'אל האש'); A.text('🔥', 150, A.H - 90, { px: 44, stroke: false }); panel(A, A.W - 260, A.H - 160, 220, 120, 'לכוהנים'); A.text('🤲', A.W - 150, A.H - 90, { px: 40, stroke: false }); const i = D.birds.findIndex((b) => !b.gone); if (i >= 0 && !A.F.size) A.hand(birdPos(A, D, i).x, birdPos(A, D, i).y); }
    if (D.phase === 'blood') { const W = wall(A); if (OR) altarWall(A, 60, W.top, A.W - 120, W.base, W.line); else A.rr(60, W.top, A.W - 120, W.base - W.top, 12, 'rgba(200,190,170,.25)', 'rgba(255,255,255,.4)', 2); if (!OR) A.seg({ x: 60, y: W.line }, { x: A.W - 60, y: W.line }, '#C0302A', 5); A.text('קרן מערבית־דרומית', A.W * 0.25, W.base + 16, { px: 13 }); A.text('קרן מזרחית־דרומית', A.W * 0.75, W.base + 16, { px: 13 }); const b = nextBird(D), i = D.birds.indexOf(b); if (b && D.lv < 3) { const o = b.role === 'olah' ? { x: A.W * 0.75, y: (W.top + W.line) / 2 + 6 } : { x: A.W * 0.25, y: (W.line + W.base) / 2 }; A.disc(o.x, o.y, 24, 'rgba(255,210,74,.2)', '#FFD24A', 3); guide(A, birdPos(A, D, i), o); } }
    if (!(OR && D.phase === 'melika')) D.birds.forEach((b, i) => { if (S.drag && S.drag.b === b) return; if (b.gone) return; const p = birdPos(A, D, i); drawBird(A, D, b, p.x, p.y); });
    if (S.drag) drawBird(A, D, S.drag.b, S.drag.x, S.drag.y, true);
  },
});
const nextBird = (D) => D.birds.find((b) => b.role === 'chatat' && !b.bloodDone) || D.birds.find((b) => !b.bloodDone);
function wall(A) { const top = 170, base = A.H - 80; return { top, base, line: base - (base - top) * 0.45 }; }
function birdPos(A, D, i) { const n = D.birds.length; if (D.phase === 'sortOwners' || D.phase === 'name') return { x: A.W / 2 - (n - 1) * 60 + i * 120, y: A.H / 2 }; return { x: A.W / 2 - (n - 1) * 40 + i * 80, y: 150 + (A.H > 500 ? 40 : 0) }; }
function birdAt(A, D, f) { for (let i = 0; i < D.birds.length; i++) { const b = D.birds[i]; if (b.gone) continue; const p = birdPos(A, D, i); if (Math.hypot(f.x - p.x, f.y - p.y) < 40) return b; } return null; }
// incisors: n big permanent teeth in the middle; milk = small pale pair on each side (level 3: harder to count)
function teethRow(A, x, y, n, k, milk) {
  const w = 12 * k, h = 22 * k, gap = 2 * k, tot = n * w + (n - 1) * gap;
  for (let i = 0; i < n; i++) A.rr(x - tot / 2 + i * (w + gap), y - h / 2, w, h, 3 * k, '#F4EEDC', '#6A5A3A', 1.5);
  const sw = 7 * k, sh = 13 * k, pairs = milk ? 2 : 1;
  for (let j = 0; j < pairs; j++) for (const sd of [-1, 1]) { const ox = sd < 0 ? x - tot / 2 - gap - (j + 1) * (sw + gap) : x + tot / 2 + gap + j * (sw + gap); A.rr(ox, y - h / 2, sw, sh, 2 * k, '#E6E0D0', '#9A8A6A', 1); }
}

function drawBird(A, D, b, x, y, lens) {
  A.text(D.kind === 'tor' ? '🐦' : '🕊', x, y, { px: 40, stroke: false });
  if (b.named === 'chatat' || b.role === 'chatat') A.seg({ x: x - 16, y: y + 22 }, { x: x + 16, y: y + 22 }, '#B0202A', 5);
  if (b.role) A.text(b.role === 'chatat' ? 'חטאת' : 'עולה', x, y + 38, { px: 12 });
  if (lens && D.phase === 'sortOwners') { A.disc(x + 44, y - 40, 24, 'rgba(240,226,200,.95)', '#FFD24A', 3); A.text(b.owner ? '◆' : '●', x + 44, y - 40, { px: 18, c: '#3A2A10', stroke: false }); }
  if (D.phase === 'blood') for (let i = 0, n = b.role === 'chatat' ? 2 : 1; i < n; i++) A.disc(x + 34, y - 8 + i * 17, 6.5, i < b.blood.length ? '#B0202A' : 'rgba(20,14,8,.45)', '#FFE9A0', 2);   // (how many times this bird is brought to the wall: the drops hid under the hint)
}
