/* ── build 161 ── h161/act-cards5.js — the four cards of rank 5 in the world (rules and sources: m-cards5.js). The law big on top.
 *  · נזיר (the Nazirites' chamber, BOOK.sB5.card5.nezirim): drag the three animals and the basket onto their shelves (C: two lambs →
 *    one back); three confirm touches; THE SHAVE on the head seen from above: one long pass across, then three passes following the
 *    curve (right, left, back); drag the hair UNDER THE CAULDRON; the waving: four swipes (out, in, up, down).
 *  · מצורע (Nikanor's gate): rich / poor by what he brought; two wavings; THE LENS: the leper FACES the child — his right ear, thumb and
 *    toe are on the child's LEFT; dip and sprinkle seven times toward the Holy of Holies (swipe up = west); the oil on the same three;
 *    the rest on his head.
 *  · בכור ומעשר: what is it (a red stripe = maaser; an Israelite handing the rope = bechor; C a blemish = out, to the priest); walk to a
 *    wall with a yesod (the SE corner has none) and give ONE gift low; who eats.
 *  · צירופים: drag each thing to its shelf (or back to him), tap the shelves in the source's order, one key touch each. */
import { man } from '../dmuyot/tmuna.js'; import { OR } from '../olam/tnu-or.js';  import { flameMesh } from '../olam/tnu-props.js'; import { headTop, hairLock, cauldronPic } from '../olam/tnu-pic.js';   // ── tzevet-10 ──
import { NASHIM, PB } from '../olam/tnu-pb.js';   // ── tzevet-5 ──
import { makeNazir, makeMetzora, makeBechor, makeTzeruf, CASES } from './m-cards5.js';
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-3 ──
import { nazirMen, NAZCAM, metzoraMen, METCAM, bechorMan, sideCam, tzerufMen, YI } from './yad161.js';   // ── bamai-3 ──
import { guide, stationAct, S5, FL, kohenMesh, lambMesh, panel, bigBtn, hitBtn } from './kit161.js';

const K5 = S5.card5;
const pop = (A, s, bad) => A.pop(A.W / 2, 164, s, bad ? '#FFC0A0' : undefined);
/** a row of drop targets across the bottom half; returns [{x, y, w, h, v}] */
const shelves = (A, list) => { const w = Math.min(150, (A.W - 80) / list.length - 12); return list.map((v, i) => ({ x: A.W / 2 + (i - (list.length - 1) / 2) * (w + 12) - w / 2, y: A.H < 460 ? A.H - 84 : A.H - 190, w, h: 70, v })); };
const inR = (f, r) => f.x >= r.x && f.x <= r.x + r.w && f.y >= r.y && f.y <= r.y + r.h;
const trayPos = (A, n) => Array.from({ length: n }, (_, i) => ({ x: A.W / 2 + (i - (n - 1) / 2) * 92, y: OR ? 184 : 150 }));
function drawShelves(A, R, names, fill) { R.forEach((r) => { A.rr(r.x, r.y, r.w, r.h, 14, 'rgba(240,232,212,.92)', '#8A6A3A', 3); A.text(names[r.v] || r.v, r.x + r.w / 2, r.y + 16, { px: 14, c: '#3A2A10', stroke: false }); if (fill && fill[r.v]) A.text(fill[r.v], r.x + r.w / 2, r.y + 46, { px: 22, stroke: false }); }); }
const swipeDir = (f) => { const dx = f.x - f.x0, dy = f.y - f.y0; if (Math.hypot(dx, dy) < 40) return null; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'out' : 'in') : (dy < 0 ? 'up' : 'down'); };

/* ───────── נזיר ───────── */
const NZ_SH = { kivsa: 'כבשה', keves: 'כבש', ayil: 'איל', sal: 'סל', 'ayil*': 'איל' };
const NZ_IC = { kivsa: '🐑♀', keves: '🐑', ayil: '🐏', sal: '🧺', 'ayil*': '🐏' };
const NZ_NM = { chatat: 'חטאת', olah: 'עולה', shelamim: 'שלמים', sal: 'סל המצות', back: '↩ לבעלים' };
export const NAZIR_ACT = stationAct({
  k: 'nazir', walk: 'כרטיס נזיר · בלשכת הנזירים',
  stand: { x: K5.nezirim.pot.x + 2, z: K5.nezirim.pot.z + 2 }, quiet: { x0: 105, x1: 135, z0: 35, z1: 60 },
  law: 'כבשה לחטאת, כבש לעולה, איל לשלמים, והשער תחת הדוד', lawFor: 7,
  model: (lv, n) => makeNazir({ lv, n }),
  place: () => ({ x: K5.nezirim.pot.x, y: NASHIM + 1.5, z: K5.nezirim.pot.z }),
  cam: () => (GOVA1 ? NAZCAM(NASHIM) : K5.cam.nazir),
  build(A, D, S) { S.k = kohenMesh(A, { robe: '#6A5A8A' }); S.k.position.set(K5.nezirim.pot.x + (PB ? 2.2 : 1.2), NASHIM, K5.nezirim.pot.z + 1); S.pot = A.cyl(0.8, 0.9, A.mat('#5A4A3A'), A.G, 12); S.pot.position.set(K5.nezirim.pot.x, NASHIM + 0.9, K5.nezirim.pot.z); S.fire = A.cyl(0.6, 0.3, A.mat('#FF6A20', { emissive: '#FF5A10', emissiveIntensity: 0.7 }), A.G, 8); S.fire.position.set(K5.nezirim.pot.x, NASHIM + 0.15, K5.nezirim.pot.z);
    if (PB) {   // ── tzevet-4 ── (two pots stood there, a small one of the act's on the paving and the chamber's own on its hearth: one, with its fire)
      if (OR) { S.pot.visible = false; S.k.position.set(116.2, NASHIM, 46); S.fire.visible = false; S.fl7 = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.95 * Math.sqrt((i + 0.6) / 9), f = flameMesh(A.T, 0.17, 0.75); f.position.set(121 + Math.cos(a) * d, NASHIM + 1.3, 50 + Math.sin(a) * d); A.G.add(f); S.fl7.push(f); } if (GOVA1) S.men9 = nazirMen(A, S, NASHIM); return; }
      S.pot.visible = false; S.k.position.set(116.2, NASHIM, 46); S.fire.position.set(121, NASHIM + 1.35, 50); S.fire.scale.set(1, 1, 1);
      for (let i = 0; i < 7; i++) { const a = i * 0.9, l = A.cyl(0.2, 2.6, A.mat('#5A3A22', { flatShading: true }), A.G, 6); l.rotation.set(Math.PI / 2, 0, a); l.position.set(121 + Math.cos(a) * 1.9, NASHIM + 1.4, 50 + Math.sin(a) * 1.9); }
    }
  },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); if (S.fl7) S.fl7.forEach((f, i) => f.scale.set(1 + (S.flare || 0) * 0.8, 0.8 + 0.25 * Math.sin(A.t * 7 + i * 2.1) + (S.flare || 0) * 1.6, 1 + (S.flare || 0) * 0.8)); S.fire.scale.set(PB ? 3.4 : 1, 1 + (S.flare || 0) * 2, PB ? 3.4 : 1); S.flare = Math.max(0, (S.flare || 0) - dt * 0.6); },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'sort') { const T = trayPos(A, D.items.length); for (let j = 0; j < T.length; j++) if (!D.placed.includes(j) && Math.hypot(f.x - T[j].x, f.y - T[j].y) < 40) { f.data = { j }; return 'item'; } return null; }
    if (D.phase === 'shave') { f.data = { pts: [{ x: f.x, y: f.y }] }; return 'razor'; }
    if (D.phase === 'fire') { const h = head(A); if (Math.hypot(f.x - h.x, f.y - h.y) < h.r) return 'hair'; return null; }
    if (D.phase === 'wave') return 'wave';
    return null;
  },
  move(f) { if (f.role === 'razor') f.data.pts.push({ x: f.x, y: f.y }); },
  up(f, A, D, S) {
    if (f.role === 'item') { const R = shelves(A, ['chatat', 'olah', 'shelamim', 'sal', 'back']); const r = R.find((q) => inR(f, q)); if (!r) return; const q = D.sort(f.data.j, r.v); A.snd(q === 'ok' ? 'pop' : 'thud'); }
    if (f.role === 'razor') { const z = zoneOf(A, D, f), s = straightOf(A, f.data.pts, z); if (!z) return; const r = D.pass(z, s); if (r === 'first') pop(A, 'קודם מעבר אחד ארוך על כל הראש', 1); if (r === 'tuft') { A.buzz(20); pop(A, 'נשארה ציצת שיער: עוד מעבר לאורך הקימור', 1); } if (r === 'ok') A.snd('ui'); }
    if (f.role === 'hair') { const p = potScr(A); const r = D.hairTo(Math.hypot(f.x - p.x, f.y - p.y) < 70 ? 'fire' : 'azara'); A.snd(r === 'ok' ? 'chime' : 'thud'); }
    if (f.role === 'wave') { const d = swipeDir(f); if (!d) return; const r = D.wave(d); A.snd(r === 'wrong' ? 'thud' : 'ui'); }
  },
  on: {
    swap(e, A) { pop(A, 'שני כבשים ואין איל: כבש אחד חוזר, והבעלים מביא איל'); }, twoLambs(e, A) { pop(A, 'שני כבשים? חסר האיל לשלמים', 1); }, shelf(e, A) { pop(A, 'לא המדף הזה', 1); A.buzz(25); }, keep(e, A) { pop(A, 'זה שייך לקרבן', 1); },
    stop(e, A) { pop(A, { chatat: 'החטאת: על הקרנות, למעלה', olah: 'העולה: למטה', shelamim: 'השלמים: בכל העזרה' }[e.what], 1); A.buzz(30); }, done1(e, A) { A.snd('chime'); },
    clean(e, A) { A.buzz(8); }, flare(e, A, D, S, X) { S.flare = 1; A.snd('starPop'); try { X.sparks(K5.nezirim.pot.x, NASHIM + 1, K5.nezirim.pot.z, 30); } catch (er) { /* */ } pop(A, 'השער תחת הדוד: האש מתלקחת'); }, notThere(e, A) { pop(A, 'את השער משלחים תחת הדוד', 1); },
    again(e, A) { pop(A, 'מוליך ומביא, מעלה ומוריד — מן ההתחלה', 1); }, wine(e, A) { A.snd('fanfare'); pop(A, 'ואחר ישתה הנזיר יין'); },
  },
  snapAt: ['confirm', 'hair'],
  hint(D) { return { sort: D.wrongSet() ? 'גררו כל אחד למדף שלו (משהו חסר ומשהו עודף?)' : 'גררו כל אחד למדף שלו', confirm: `אשרו נגיעה אחת: ${NZ_NM[D.confNow() && D.confNow()[0]] || ''} — היכן?`, shave: D.zones.long ? 'שלושה מעברים לאורך הקימור: ימין, שמאל, אחור' : 'מעבר אחד ארוך על כל הראש', fire: 'גררו את השער אל תחת הדוד', wave: D.lv === 1 ? 'הניפו: ⟶ מוליך, ⟵ מביא, ⇡ מעלה, ⇣ מוריד' : 'התנופה: ארבע תנועות' }[D.phase] || ''; },
  draw(A, D, S) {
    S.bt = [];
    if (D.lv === 1) {   /* (bodkim 16: the hand shows each work once nobody touches) */
      const h = head(A), SH = ['chatat', 'olah', 'shelamim', 'sal', 'back'];
      if (D.phase === 'sort') { const j = D.items.findIndex((q, i) => !D.placed.includes(i)), v = { kivsa: 'chatat', keves: 'olah', sal: 'sal' }[D.items[j]] || 'shelamim', r = shelves(A, SH).find((q) => q.v === v); if (j >= 0) S.gd = [trayPos(A, D.items.length)[j], { x: r.x + r.w / 2, y: r.y + 30 }]; }
      else if (D.phase === 'shave') { const Z = D.zones; S.gd = !Z.long ? [{ x: h.x - h.r * 1.3, y: h.y }, { x: h.x + h.r * 1.3, y: h.y }] : !Z.right ? [{ x: h.x + h.r * 0.45, y: h.y - h.r * 0.6 }, { x: h.x + h.r * 0.72, y: h.y + h.r * 0.2 }] : !Z.left ? [{ x: h.x - h.r * 0.45, y: h.y - h.r * 0.6 }, { x: h.x - h.r * 0.72, y: h.y + h.r * 0.2 }] : [{ x: h.x - h.r * 0.5, y: h.y + h.r * 0.56 }, { x: h.x + h.r * 0.5, y: h.y + h.r * 0.56 }]; }
      else if (D.phase === 'fire') S.gd = [{ x: h.x, y: h.y + h.r * 0.8 }, potScr(A)];
      else if (D.phase === 'wave') { const c = { x: A.W / 2, y: A.H / 2 + 40 }, d = [[1, 0], [-1, 0], [0, -1], [0, 1]][D.waves.length] || [0, 0]; S.gd = [c, { x: c.x + d[0] * 90, y: c.y + d[1] * 90 }]; }
      else S.gd = null;
    }
    if (D.phase === 'sort') { drawShelves(A, shelves(A, ['chatat', 'olah', 'shelamim', 'sal', 'back']), NZ_NM, Object.fromEntries(D.placed.map((j) => [D.items[j] === 'kivsa' ? 'chatat' : D.items[j] === 'keves' ? 'olah' : D.items[j] === 'sal' ? 'sal' : 'shelamim', NZ_IC[D.items[j]]]))); const f = A.has('item'); trayPos(A, D.items.length).forEach((p, j) => { if (D.placed.includes(j)) return; const q = f && f.data && f.data.j === j ? f : p; A.disc(q.x, q.y, 34, 'rgba(250,245,235,.95)', '#8A6A3A', 3); const it = D.items[j]; if (!PB) A.text(NZ_IC[it], q.x, q.y, { px: 22, stroke: false }); else { A.text(NZ_IC[it].replace('♀', ''), q.x, q.y - 6, { px: it.startsWith('ayil') ? 30 : it === 'sal' ? 24 : 21, stroke: false }); A.text(NZ_SH[it], q.x, q.y + 20, { px: 13, stroke: false, c: '#3A2A18' }); } }); }   // (one ram's picture stood for the ewe lamb, the lamb and the ram: now by size and by name)
    if (D.phase === 'confirm') { const L = A.left(), R = A.right(); S.bt = [{ ...bigBtn(A, R.x, R.y, '⬆', 'למעלה, על הקרנות'), go: () => D.confirm('up') }, { ...bigBtn(A, L.x, L.y, '⬇', 'למטה'), go: () => D.confirm('down') }, { ...bigBtn(A, A.W / 2, A.H - 100, '🏛', 'בכל העזרה', true, 38), go: () => D.confirm('azara') }]; A.text(`${NZ_NM[D.confNow() && D.confNow()[0]] || ''}`, A.W / 2, 170, { px: 24 }); }
    if (D.phase === 'shave' || D.phase === 'fire') {
      const h = head(A); if (OR) { A.g.fillStyle = 'rgba(20,12,4,.42)'; A.g.fillRect(0, 0, A.W, A.H); headTop(A, h.x, h.y, h.r, D.zones); } else A.disc(h.x, h.y, h.r, 'rgba(232,200,160,.95)', '#8A6A3A', 3);
      const Z = D.zones; const hair = (cx, cy, on) => { if (!on && !OR) for (let i = 0; i < 6; i++) A.disc(cx + Math.cos(i) * 14, cy + Math.sin(i * 2) * 10, 7, 'rgba(90,60,30,.9)'); };
      hair(h.x, h.y - h.r * 0.4, Z.long); hair(h.x + h.r * 0.6, h.y, Z.right); hair(h.x - h.r * 0.6, h.y, Z.left); hair(h.x, h.y + h.r * 0.55, Z.back);
      const f = A.has('razor'); if (f) for (let i = 1; i < f.data.pts.length; i++) A.seg(f.data.pts[i - 1], f.data.pts[i], 'rgba(255,255,255,.6)', 4);
      if (D.phase === 'fire') { const p = potScr(A), g = A.has('hair'); if (OR) { cauldronPic(A, p.x, p.y, 78, S.flare || 0, A.t); A.text('הדוד', p.x, p.y + 82, { px: 15 }); hairLock(A, g ? g.x : h.x, g ? g.y : h.y + h.r * 1.15, 56); } else { A.disc(p.x, p.y, 60, 'rgba(90,70,50,.85)', '#FF8A30', 4); A.text('🔥 הדוד', p.x, p.y, { px: 16 }); A.text('🧶', g ? g.x : h.x, g ? g.y : h.y, { px: 30, stroke: false }); } }
    }
    if (D.phase === 'wave') { A.text('🍖 🍞 🫓', A.W / 2, A.H / 2, { px: 34, stroke: false }); A.text(['⟶', '⟵', '⇡', '⇣'].slice(0, D.waves.length).join(' ') || '·', A.W / 2, A.H / 2 + 60, { px: 24 }); }
    if (S.gd) guide(A, S.gd[0], S.gd[1]);
  },
});
function head(A) { return { x: A.W / 2 - 60, y: A.H / 2 + 10, r: Math.min(110, A.H / 4) }; }
function potScr(A) { return { x: A.W - 170, y: A.H / 2 + 40 }; }
function zoneOf(A, D, f) {
  const h = head(A), dx = f.x - f.x0;
  if (!D.zones.long) return Math.abs(dx) > h.r * 1.2 ? 'long' : null;
  const sx = f.x0 - h.x, sy = f.y0 - h.y;
  if (sy > h.r * 0.25) return 'back';
  return sx > 0 ? 'right' : 'left';
}
function straightOf(A, pts, z) {
  const h = head(A); if (!z || pts.length < 3) return 0;
  if (z === 'long') { const ys = pts.map((p) => p.y), m = ys.reduce((a, b) => a + b, 0) / ys.length; const d = ys.reduce((a, y) => a + Math.abs(y - m), 0) / ys.length; return Math.max(0, 1 - d / 40); }
  const d = pts.reduce((a, p) => a + Math.abs(Math.hypot(p.x - h.x, p.y - h.y) - h.r * 0.75), 0) / pts.length;   // (following the curve: the head's own arc)
  return Math.max(0, 1 - d / (h.r * 0.4));
}

/* ───────── מצורע ───────── */
const LP = (A) => { const ph = GOVA1 && OR && A.H < 460, cx = GOVA1 ? A.W * (ph ? 0.68 : 0.72) : A.W / 2, s = ph ? (A.H - 104) / 346 : Math.min(OR ? 1.5 : 1, (A.H - 200) / 360), cy = ph ? A.H - 12 - 172 * s : A.H / 2 + 10, /* (bodkim 16: on a phone he was a thumb high, half behind the bars) */ eX = OR ? Math.max(24 * s, 20) : 46 * s, tX = (OR ? 68 : 92) * s; return { cx, cy, s, ear: { L: { x: cx + eX, y: cy - 130 * s }, R: { x: cx - eX, y: cy - 130 * s } }, thumb: { L: { x: cx + tX, y: cy + 20 * s }, R: { x: cx - tX, y: cy + 20 * s } }, toe: { L: { x: cx + 30 * s, y: cy + 160 * s }, R: { x: cx - 30 * s, y: cy + 160 * s } }, head: { x: cx, y: cy - 150 * s } }; };   // (he FACES the child: his right is on the child's left)
export const METZORA_ACT = stationAct({
  k: 'metzora', walk: 'כרטיס מצורע · בשער ניקנור, היום השמיני',
  stand: { x: K5.nikanor.x - 3, z: K5.nikanor.z + 3 }, quiet: { x0: -20, x1: 30, z0: -55, z1: 12 },
  law: 'תנוך אוזן ימנית, בוהן יד ימנית, בוהן רגל ימנית', lawFor: 7,
  model: (lv, n) => makeMetzora({ lv, n }),
  place: () => ({ x: K5.nikanor.x, y: FL + 2, z: K5.nikanor.z }),
  cam: () => (GOVA1 ? METCAM(K5.nikanor) : K5.cam.gate),
  build(A, D, S) { S.m = kohenMesh(A, GOVA1 ? { id: 'ole-regel' } : { robe: '#B0A890' }); S.m.position.set(K5.nikanor.x + 1.5, FL, K5.nikanor.z); S.m.rotation.y = -Math.PI / 2; S.m.userData.own7 = true; if (GOVA1) S.men9 = metzoraMen(A, S, K5.nikanor); },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); },
  claim(f, A, D, S) {
    if (D.phase === 'sprinkle') return 'drop';   // (the palm too: a stroke starts there)
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'wave') return 'wave';
    if (D.phase === 'blood' || D.phase === 'oil') { const P = LP(A); for (const part of ['ear', 'thumb', 'toe']) for (const sd of f.x > P.cx ? ['L', 'R'] : ['R', 'L']) if (Math.hypot(f.x - P[part][sd].x, f.y - P[part][sd].y) < 30) { const r = D.touch(part, sd); A.snd(r === 'ok' ? 'chime' : 'thud'); return null; } return null; }
    if (D.phase === 'sprinkle') return 'drop';
    if (D.phase === 'head') { const P = LP(A); if (Math.hypot(f.x - P.head.x, f.y - P.head.y) < 50) D.headOil(); return null; }
    return null;
  },
  up(f, A, D, S) { if (f.role === 'wave') { if (Math.hypot(f.x - f.x0, f.y - f.y0) > 50) { D.wave(); A.snd('ui'); } } if (f.role === 'drop') { const d = swipeDir(f), B = (S.bt || [])[0], fromPalm = B && Math.hypot(f.x0 - B.x, f.y0 - B.y) < 80; if (fromPalm && !D.dipped) { D.dip(); A.snd('pop'); } if (!d) return;   /* (one stroke from the palm: the dip, then the sprinkle — a dip for each, Negaim 14:10) */ const r = D.sprinkle(d === 'up' ? 'west' : d); A.snd(r === 'ok' ? 'pop' : 'thud'); } },
  on: { look(e, A) { pop(A, 'הסתכלו שוב במה שהביא', 1); A.buzz(25); }, lens(e, A) { pop(A, 'הוא עומד מולכם: ימינו — משמאלכם'); }, leftSide(e, A) { pop(A, 'זה צד שמאל שלו. הוא עומד מולכם', 1); A.buzz(40); }, order(e, A) { pop(A, 'אוזן, יד, רגל — לפי הסדר', 1); }, palm(e, A) { pop(A, 'השמן לכף השמאלית. מן הכף למעלה: טבילה לכל הזאה, שבע פעמים'); }, dipFirst(e, A) { pop(A, 'קודם טבלו את האצבע בשמן', 1); }, west(e, A) { pop(A, 'כלפי קודש הקדשים: מערבה (למעלה)', 1); }, drop(e, A) { A.buzz(8); }, oilOn(e, A) { pop(A, 'עכשיו השמן — על אותן שלוש נקודות, על מקום הדם'); }, head(e, A) { pop(A, 'הנותר בכף — על ראשו'); }, pure(e, A, D, S, X) { A.snd('fanfare'); try { X.sparks(K5.nikanor.x, FL + 3, K5.nikanor.z, 24); } catch (er) { /* */ } pop(A, 'טהור: נכנס לעזרה'); } },
  snapAt: ['lens', 'palm', 'oilOn'],
  hint(D) { return { id: 'עשיר או עני? לפי מה שהביא', wave: 'האשם והלוג: הניפו (החליקו) פעמיים', blood: 'הדם: אוזן, בוהן יד, בוהן רגל — הימניות שלו', sprinkle: 'מן הכף, החליקו למעלה: טבילה והזאה', oil: 'השמן: אוזן, יד, רגל — על מקום הדם', head: 'הקישו על ראשו' }[D.phase] || ''; },
  draw(A, D, S) {
    S.bt = [];
    if (D.phase === 'id') { panel(A, A.W / 2 - 160, 130, 320, 90, 'הביא'); A.text(D.rich ? '🐑 🐑 🐑 · 🫙 לוג שמן' : '🐑 · 🕊 🕊 · 🫙 לוג שמן', A.W / 2, 180, { px: 22 }); S.bt = [{ ...bigBtn(A, A.right().x, A.right().y, '💰', 'עשיר'), go: () => D.say('rich') }, { ...bigBtn(A, A.left().x, A.left().y, '🤲', 'עני'), go: () => D.say('poor') }]; }
    if (D.lv === 1 && D.phase === 'wave') guide(A, { x: A.W * 0.62, y: A.H - 40 }, { x: A.W * 0.62, y: A.H - 150 });
    if (D.phase === 'wave') A.text(`🐑 🫙  ⇡⇣  ${D.waves}/2`, A.W / 2, A.H / 2 + (OR ? 110 : 0), { px: OR ? 46 : 28 });
    if (['blood', 'sprinkle', 'oil', 'head'].includes(D.phase)) {
      const P = LP(A), s = P.s;
      // ── tzevet-10 ── the man himself, facing us, and a small ring at each place to touch (a round head and a white board stood for him)
      const him = OR && man(A, 'ole-regel', 'idle', P.cx, P.cy + 172 * s, 346 * s, { yaw: 0 });
      if (him) { for (const part of ['ear', 'thumb', 'toe']) for (const sd of ['L', 'R']) { const q = P[part][sd], b = sd === 'R' && D.blood.includes(part), o = sd === 'R' && D.oil.includes(part); if (b) A.disc(q.x, q.y, 6, 'rgba(150,16,24,.92)'); if (o) { A.disc(q.x + 1, q.y - 1, 7, 'rgba(226,196,90,.75)'); A.disc(q.x - 1, q.y - 3, 2.2, 'rgba(255,250,220,.9)'); } if (!o && (D.phase === 'blood' ? !b : D.phase === 'oil')) A.disc(q.x, q.y, 15 + 1.5 * Math.sin(A.t * 4), null, 'rgba(255,214,90,.9)', 2.5); } if (D.phase === 'head') A.disc(P.head.x, P.head.y, 34 * s + 2 * Math.sin(A.t * 4), null, 'rgba(255,214,90,.9)', 3); }
      else {
      A.disc(P.head.x, P.head.y, 40 * s, 'rgba(232,200,160,.95)', '#8A6A3A', 3); A.rr(P.cx - 60 * s, P.cy - 100 * s, 120 * s, 220 * s, 30 * s, 'rgba(240,236,224,.9)', '#B0A080', 2);
      for (const part of ['ear', 'thumb', 'toe']) for (const sd of ['L', 'R']) { const q = P[part][sd], done = sd === 'R' && (D.blood.includes(part) || D.oil.includes(part)); A.disc(q.x, q.y, 16, done ? (D.oil.includes(part) ? 'rgba(220,190,80,.95)' : 'rgba(160,20,30,.9)') : 'rgba(232,200,160,.9)', '#8A6A3A', 2); } }
      if (D.lv === 1 && (D.phase === 'blood' || D.phase === 'oil')) { A.text('ימינו', P.cx - 150 * s, P.cy - 60 * s, { px: 16 }); const m = ['ear', 'thumb', 'toe'].find((q) => !D[D.phase].includes(q)); if (m) { const q = P[m].R; guide(A, { x: q.x - 34, y: q.y + 26 }, q); } }
      if (D.phase === 'sprinkle') { S.bt = [{ ...bigBtn(A, A.left().x, A.left().y, '🫙', 'מן הכף ⇡', true), go: () => {} }]; A.text(`${'💧'.repeat(D.sprinkles)}${'·'.repeat(7 - D.sprinkles)}`, A.W / 2 - 40, A.H - 30, { px: 24 }); if (D.sprinkles < 2) guide(A, A.left(), { x: A.left().x + 20, y: A.left().y - 130 }); A.text('⇡ קודש הקדשים', A.W - 110, 200, { px: 14 }); const fd = A.has('drop'), B0 = S.bt[0]; if (fd && B0 && Math.hypot(fd.x0 - B0.x, fd.y0 - B0.y) < 80) { A.seg({ x: B0.x, y: B0.y }, fd, 'rgba(230,200,90,.5)', 4); A.disc(fd.x, fd.y, 9, 'rgba(240,205,80,.95)', '#FFF3B0', 2); }   /* (rule 67 r2 ChatGPT: the finger visibly dipped in the palm's oil for each sprinkle) */ }
    }
  },
});

/* ───────── בכור ומעשר ───────── */
const BC_IC = GOVA1 ? { bechor: '🐑 + 🧑‍🌾', maaser: '🐑 ▬', mum: '🐑 מום' } : { bechor: '🐂 + 🧑‍🌾', maaser: '🐑 ▬', mum: '🐂 מום' };   // (the animal that stands there is a lamb: a firstborn may be of the flock)
const SIDE_NM = { n: 'צפון', w: 'מערב', s: 'דרום', se: 'קרן דרומית מזרחית' };
const altarBox = (A) => { const s = Math.min(GOVA1 ? 150 : 220, A.H - 260); return GOVA1 ? { x: 92, y: A.H - s - 96, s } : { x: A.W / 2 - s / 2, y: 140, s }; };
const sideAt = (A, f) => { const b = altarBox(A), cx = b.x + b.s / 2, cy = b.y + b.s / 2, dx = f.x - cx, dy = f.y - cy; if (Math.max(Math.abs(dx), Math.abs(dy)) < b.s / 2 - 10 || Math.max(Math.abs(dx), Math.abs(dy)) > b.s / 2 + 60) return null; if (dx > b.s / 3 && dy > b.s / 3) return 'se'; if (Math.abs(dy) > Math.abs(dx)) return dy < 0 ? 'n' : 's'; return dx < 0 ? 'w' : 'e'; };
export const BECHOR_ACT = stationAct({
  k: 'bechor', walk: 'כרטיס בכור ומעשר · ליד המזבח',
  stand: { x: K5.yesodSE.x + 2, z: K5.yesodSE.z + 2 }, quiet: { x0: -60, x1: -15, z0: -25, z1: 18 },
  law: 'מתן אחת, ובלבד שיתן כנגד היסוד', lawFor: 7,
  model: (lv, n) => makeBechor({ lv, n }),
  place: () => ({ x: -38, y: K5.sovev, z: -3.5 }),
  cam: (A, D) => (D.phase === 'id' ? K5.cam.gate : GOVA1 ? sideCam(D.at) : K5.cam.yesod),
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(PB ? -21 : K5.yesodSE.x, FL, PB ? 13 : K5.yesodSE.z); S.a = lambMesh(A); S.a.position.set(K5.nikanor.x - 3, FL, 2); if (GOVA1) S.men9 = bechorMan(A, S); },
  frame(dt, A, D, S, X) { if (S.men9) S.men9(dt, D, X); },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'blood') { const s = sideAt(A, f); if (s && s !== 'e') { D.moveTo(s); A.snd('ui'); } }
    return null;
  },
  on: { look(e, A) { pop(A, e.h === 'mum' ? 'יש בו מום: אינו קרב' : 'הסתכלו שוב: פס אדום = מעשר. ישראל מוסר חבל לכהן = בכור', 1); A.buzz(25); }, blemish(e, A) { A.snd('chime'); pop(A, 'בכור בעל מום: הולך עם הכהן, נאכל במומו'); }, wall(e, A) { pop(A, 'מתן אחת, למטה — כנגד היסוד'); }, noYesod(e, A, D, S) { A.buzz(40); A.snd('thud'); S.shake = A.t; }   /* (rule 67 r1: no words — the blood runs down the bare wall and the bare corner flashes) */, gift(e, A, D, S, X) { A.snd('chime'); try { X.sparks(K5.yesodW.x, FL + 1, K5.yesodW.z, 10); } catch (er) { /* */ } }, notHim(e, A) { pop(A, 'מי אוכל? בכור — לכהנים; מעשר — לבעלים', 1); }, feast(e, A) { A.snd('fanfare'); } },
  hint(D) { return { id: 'מה הובא?', blood: D.at === 'se' ? 'כאן אין יסוד: הקישו על צד אחר' : `ב${SIDE_NM[D.at] || ''}: מתן אחת למטה`, eat: 'מי אוכל?' }[D.phase] || ''; },
  draw(A, D, S) {
    const L = A.left(), R = A.right(); S.bt = [];
    if (D.phase === 'id') { panel(A, A.W / 2 - 150, 140, 300, 90, `${D.hi + 1}/${D.herd.length}`); A.text(BC_IC[D.now()], A.W / 2, 194, { px: 28 }); S.bt = [{ ...bigBtn(A, R.x, R.y, GOVA1 ? '🐑' : '🐂', 'בכור'), go: () => D.say('bechor') }, { ...bigBtn(A, L.x, L.y, '🔟', 'מעשר'), go: () => D.say('maaser') }]; if (D.lv === 3) S.bt.push({ ...bigBtn(A, A.W / 2, A.H - 80, '↩', 'לכהן במומו', true, 36), go: () => D.say('out') }); }
    if (D.phase === 'blood') {
      const b = altarBox(A); A.rr(b.x, b.y, b.s, b.s, 10, 'rgba(180,170,150,.7)', '#E9C46A', 3);
      A.rr(b.x - 14, b.y - 14, b.s + 28, b.s * 0.0 + 14, 4, 'rgba(120,100,80,.85)'); A.rr(b.x - 14, b.y - 14, 14, b.s + 28, 4, 'rgba(120,100,80,.85)'); A.rr(b.x - 14, b.y + b.s, b.s * 0.7, 14, 4, 'rgba(120,100,80,.85)');   // (the yesod: north, west, and the west part of the south; none at the SE)
      A.text('יסוד', b.x - 30, b.y + b.s / 2, { px: 12 }); A.text('צפון', b.x + b.s / 2, b.y - 34, { px: 12 });
      { const fl = S.shake != null && A.t - S.shake < 0.8; A.rr(b.x + b.s * 0.7, b.y + b.s, b.s * 0.3 + 14, 14, 4, fl ? 'rgba(200,40,40,.85)' : 'rgba(30,20,15,.85)'); A.rr(b.x + b.s, b.y + b.s * 0.6, 14, b.s * 0.4 + 14, 4, fl ? 'rgba(200,40,40,.85)' : 'rgba(30,20,15,.85)'); if (fl) A.seg({ x: b.x + b.s + 6, y: b.y + b.s * 0.75 }, { x: b.x + b.s + 6, y: b.y + b.s + 40 * (A.t - S.shake) }, '#A01020', 5); }   // (the SE corner: the wall goes down to the floor with no step under it)
      const at = { n: { x: b.x + b.s / 2, y: b.y - 40 }, w: { x: b.x - 44, y: b.y + b.s / 2 }, s: { x: b.x + b.s * 0.35, y: b.y + b.s + 40 }, se: { x: b.x + b.s + 30, y: b.y + b.s + 30 } }[D.at] || { x: 0, y: 0 };
      A.text('🧍', at.x + (S.shake != null && A.t - S.shake < 0.4 ? 6 * Math.sin(A.t * 60) : 0), at.y, { px: 30, stroke: false });
      S.bt = [{ ...bigBtn(A, R.x, R.y, '🩸', 'מתן אחת'), go: () => { if (S.give9) S.give9(); const r = D.give(); A.snd(r === 'ok' ? 'chime' : 'thud'); } }];
    }
    if (D.phase === 'eat') S.bt = [{ ...bigBtn(A, R.x, R.y, '👨‍🦲', 'הכהנים'), go: () => D.eatBy('kohen') }, { ...bigBtn(A, L.x, L.y, '👪', 'הבעלים'), go: () => D.eatBy('owner') }];
  },
});

/* ───────── צירופים ───────── */
const TZ_IC = { keves: '🐑', tor: '🕊', seira: '🐐', ayil: '🐏', log2: '🫙' };
const TZ_NM = { asham: 'אשם', chatat: 'חטאת', olah: 'עולה', back: '↩ לבעלים' };
export const TZERUF_ACT = stationAct({
  k: 'tzeruf', walk: 'כרטיס צירופים · שולחן הסדר',
  stand: { x: K5.nikanor.x - 3, z: K5.nikanor.z + 4 }, quiet: { x0: -20, x1: 10, z0: -12, z1: 12 },
  law: 'חטאת קודמת לעולה', lawFor: 7,
  model: (lv, n) => makeTzeruf({ lv, n }),
  place: () => ({ x: K5.nikanor.x, y: (GOVA1 ? YI : FL) + 2, z: K5.nikanor.z }),
  cam: () => (GOVA1 ? { eye: [K5.nikanor.x - 3.4, YI + 4.9, K5.nikanor.z + 7.2], aim: [K5.nikanor.x + 1.3, YI + 3.0, K5.nikanor.z - 0.3] } : K5.cam.gate),
  build(A, D, S) { if (GOVA1) S.men9 = tzerufMen(A, S, K5.nikanor); },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'sort') { const T = trayPos(A, D.items.length); for (let j = 0; j < T.length; j++) if (!D.placed[j] && !D.back.includes(j) && Math.hypot(f.x - T[j].x, f.y - T[j].y) < 40) { f.data = { j }; return 'item'; } return null; }
    if (D.phase === 'order') { const R = shelves(A, ['asham', 'chatat', 'olah'].filter((s) => D.shelves().includes(s))); const r = R.find((q) => inR(f, q)); if (r) { const q = D.next(r.v); A.snd(q === 'ok' ? 'pop' : 'thud'); } return null; }
    return null;
  },
  up(f, A, D) { if (f.role !== 'item') return; const R = shelves(A, [...['asham', 'chatat', 'olah'].filter((s) => D.C.as.includes(s)), 'back']); const r = R.find((q) => inR(f, q)); if (!r) return; const q = D.sort(f.data.j, r.v); A.snd(q === 'ok' ? 'pop' : 'thud'); },
  on: { keep(e, A) { pop(A, 'זה שייך לקרבנות שלו', 1); }, shelf(e, A) { pop(A, 'לא המדף הזה', 1); A.buzz(25); }, returned(e, A) { pop(A, 'זה לא מן הקרבנות: חוזר לבעלים'); }, before(e, A) { pop(A, `קודם: ${TZ_NM[e.want]}`, 1); A.buzz(30); }, act(e, A) { pop(A, 'עכשיו נגיעה אחת לכל קרבן, לפי הסדר'); }, stop(e, A) { pop(A, 'חטאת — למעלה; עולה ואשם — למטה', 1); }, did(e, A) { A.snd('chime'); }, reader(e, A) { A.snd('fanfare'); } },
  hint(D) { return { sort: `${D.C.who}: כל דבר למדף שלו`, order: 'הקישו על המדפים לפי הסדר שבמקור', act: `${TZ_NM[D.actNow()] || ''}: היכן?` }[D.phase] || ''; },
  draw(A, D, S) {
    S.bt = []; if (A.H >= 460) A.text(`${D.C.who} · ${D.lv === 1 ? D.C.src : ''}`, A.W / 2, 104, { px: 15 });   /* (on a phone it lay behind the bar, which says who he is) */
    if (D.lv === 1 && D.phase === 'sort') { const j = D.items.findIndex((q, i) => !D.placed[i] && !D.back.includes(i)), R = shelves(A, [...['asham', 'chatat', 'olah'].filter((s) => D.C.as.includes(s)), 'back']), r = j >= 0 && R.find((q) => q.v === D.items[j].as); if (r) guide(A, trayPos(A, D.items.length)[j], { x: r.x + r.w / 2, y: r.y + 30 }); }
    if (D.phase === 'sort') { const R = shelves(A, [...['asham', 'chatat', 'olah'].filter((s) => D.C.as.includes(s)), 'back']); const fill = {}; for (const [j, s] of Object.entries(D.placed)) fill[s] = (fill[s] || '') + TZ_IC[D.items[j].it]; drawShelves(A, R, TZ_NM, fill); const f = A.has('item'); trayPos(A, D.items.length).forEach((p, j) => { if (D.placed[j] || D.back.includes(j)) return; const q = f && f.data && f.data.j === j ? f : p; A.disc(q.x, q.y, 34, 'rgba(250,245,235,.95)', '#8A6A3A', 3); A.text(TZ_IC[D.items[j].it], q.x, q.y, { px: 24, stroke: false }); }); }
    if (D.phase === 'order') { const R = shelves(A, ['asham', 'chatat', 'olah'].filter((s) => D.shelves().includes(s))); drawShelves(A, R, TZ_NM); A.text(D.row.map((s) => TZ_NM[s]).join(' ← ') || '…', A.W / 2, 170, { px: 22 }); }
    if (D.phase === 'act') { A.text(`${TZ_NM[D.actNow()] || ''}`, A.W / 2, 170, { px: 28 }); S.bt = [{ ...bigBtn(A, A.right().x, A.right().y, '⬆', 'למעלה'), go: () => D.act('up') }, { ...bigBtn(A, A.left().x, A.left().y, '⬇', 'למטה'), go: () => D.act('down') }]; }
  },
});
export { CASES };
