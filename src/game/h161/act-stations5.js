/* ── build 161 ── h161/act-stations5.js — the five new stations of rank 5 in the world (rules: m-gazit, m-ketoret, m-birkat,
 * m-menorah). Each is the wave's act skeleton (kit161 → kit160) with its own props, camera and two thumbs. Rule 67 r1 of wave 4,
 * kept: "the material itself is the interface" — no meters, no grids drawn as grids, no timing bars.
 *  · 16 הגזית: the circle seen from above; the clue on the memune's tablet; ONE swipe over a group: the right ones step back with a
 *    click, a wrong one stays. Then the lot (tap where the count stops; A shows the count) and the fourth lot round the whole circle.
 *  · 19 צבירת הגחלים: the altar's top from above: TAP where the heap falls; DRAG from a cell to its neighbour (the pan's rim pushes
 *    coal); TAP a lump to break it. The bed's own colour: thick = dark, thin = flicker, even = one orange breathing in one beat. Both
 *    thumbs down together = he bows.
 *  · 20 הקטרת הקטורת: B–C the spoon into the hands (RIGHT up = tilt, LEFT sideways = the gap between the hands); the priests withdraw,
 *    SEEN; "הקטר"; then RIGHT up = the stream, LEFT down = the hands come back from the far side. The smoke is the measure.
 *  · 21 ברכת כהנים: from the people's eyes: drag each vessel into the hand that worked with it today; drag a hidden one aside; both
 *    thumbs up and held.
 *  · 24 המנורה בערב: the flame is the figure: RIGHT carries it along the branch, LEFT is the palm round it (on the leaning side). */
import { TMUNA, man, KOH } from '../dmuyot/tmuna.js';   // ── tzevet-9 ──
import { TNUOT, row } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { PB } from '../olam/tnu-pb.js';   // ── tzevet-5 ──
import { coals, palm } from '../olam/tnu-pic.js';   // ── tzevet-7 ──
import { gazitOpen } from '../h158/kit158.js';
import { makeGazit } from './m-gazit.js';
import { makeTzvira, makeHaktara, KT } from './m-ketoret.js';
import { makeBirkat } from './m-birkat.js';
import { makeMenorah, ORDER } from './m-menorah.js';
import { stationAct, S5, S4, FL, kohenMesh, guide, lost, panel, bigBtn, hitBtn, coalColor, circle } from './kit161.js';
import { TITLES } from './plan161.js';
import { OR } from '../olam/tnu-or.js'; import { flameMesh, bowlMesh } from '../olam/tnu-props.js';
import { lampHand } from '../h160/act-stations4.js'; import { at, hands } from '../h159/yad159.js';   // ── tzevet-10 ──

import { GOVA1 } from '../dmuyot/gova.js'; import { goldMan, GOLDCAM } from './yad161.js';   // ── bamai-3 ──
const GZ = S5.gazit, KE = S5.ketoret, BK = S5.birkat, MR = S5.menorah, HF = S5.hfloor;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const feed = (X) => { try { return X.M.feed(); } catch (e) { return { q: 1, bed: null, morning: null, today: [], zachu: [] }; } };

/* ───────── 16 לשכת הגזית ───────── */
const BELT_C = { 'תכלת': '#3A7BD5', 'ארגמן': '#8A2A8A', 'שני': '#D02A2A', 'לבן': '#F2EEE4' };
const HAND = { zahav: '✨', deshen: '🌫', nerot: '💧', dam: '🩸', kiyor: '💦' };
function clueText(q) {
  if (!q) return '';
  if (q.t === 'belt' || q.t === 'belt2') return `בעלי הסימן ⚱ ${q.v} כבר הקטירו פעם`;   // (rule 67 r1 ChatGPT: the sign itself says "already offered")
  if (q.t === 'did') return `בעלי הסימן ${HAND[q.v] || ''} כבר הקטירו פעם`;   // (bodkim 15, the rabbi: a work done today does not mean that he burned incense; the sign says it)
  if (q.t === 'not') return `החדשים כולם מבית ${q.v}: כל השאר — הצידה`;
  if (q.t === 'side') return 'מן הנותרים: הצד הצפוני כבר הקטיר';
  if (q.t === 'mishmar') return 'שבת: המשמרת היוצאת אינה מפיסה לקטורת';
  return '';
}
const gzW = (n, i, out) => { const a = (i / n) * Math.PI * 2, R = GZ.r * (n > 12 ? 1.25 : 1) + (out ? 2.6 : 0); return { x: GZ.x + Math.cos(a) * R, z: GZ.z + Math.sin(a) * R, a }; };   // ── tzevet-9 ── (man i of the ring; who is told "aside" steps back)
const gzPos = (A, D) => { const n = D.P.length; if (TNUOT && A.scr) return D.P.map((p, i) => { const w = gzW(n, i, p.out && D.phase !== 'fourth'), q = A.scr(w.x, FL + 4.3, w.z); return { x: q.x, y: q.y }; }); const rx = Math.min(A.W / 2 - 90, n > 12 ? 300 : 240), ry = Math.min(A.H / 2 - 110, n > 12 ? 170 : 150); return circle(A, n, A.W / 2, A.H / 2 + 34, rx, ry); };
const gzR = (D) => (D.P.length > 12 ? 22 : TNUOT ? 26 : 30);
const gzAt = (A, D, f) => { const P = gzPos(A, D), r = gzR(D) + 6; for (let i = 0; i < P.length; i++) if (Math.hypot(f.x - P[i].x, f.y - P[i].y) < r) return i; return -1; };
export const GAZIT_ACT = stationAct({
  k: 'gazit', walk: 'לשכת הגזית · הפייס השלישי',
  stand: GZ.stand, quiet: { x0: -95, x1: -65, z0: 55, z1: 85 },
  model: (lv, n, X) => { const f = feed(X); return makeGazit({ lv, n, today: f.today, zachu: f.zachu }); },
  place: () => ({ x: GZ.x, y: FL + 2, z: GZ.z }),
  cam: () => (TNUOT ? { eye: [GZ.x, FL + (innerHeight < 460 ? 31 : 28.5), GZ.z - 17], aim: [GZ.x, FL, GZ.z + (innerHeight < 460 ? 5.6 : -3.4)] } : GZ.cam),
  frame(dt, A, D, S) { if (TNUOT) S.ring.forEach((k, i) => { const w = gzW(D.P.length, i, D.P[i].out && D.phase !== 'fourth'), e = Math.min(1, dt * 2.4); k.position.x += (w.x - k.position.x) * e; k.position.z += (w.z - k.position.z) * e; }); },
  dispose(A, D, S) { if (S.unroof) S.unroof(); },   // ── tzevet-5 ── (the chamber's roof back)
  build(A, D, S) { if (PB) S.unroof = gazitOpen(); S.ring = []; const n = TNUOT ? D.P.length : Math.min(D.P.length, 12); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = kohenMesh(A); const w = gzW(n, i); k.position.set(TNUOT ? w.x : GZ.x + Math.cos(a) * GZ.r, FL, TNUOT ? w.z : GZ.z + Math.sin(a) * GZ.r); k.rotation.y = -a - Math.PI / 2; S.ring.push(k); } S.mem = kohenMesh(A, { robe: '#6A5A8A' }); S.mem.position.set(GZ.x, FL, GZ.z); },
  claim(f, A, D, S) {
    if (D.phase === 'read') { if (hitBtn(f, S.go)) { D.skipRead(); A.snd('ui'); } return null; }
    if (D.phase === 'filter') { S.swept = new Set(); const i0 = gzAt(A, D, f); if (i0 >= 0) { S.swept.add(i0); const r = D.touch(i0); if (r === 'out') A.snd('pop'); } return 'swipe'; }
    const i = gzAt(A, D, f); if (i < 0) return null;
    if (D.phase === 'lot') { const r = D.lot(i); A.snd(r === 'ok' ? 'starPop' : 'thud'); if (r === 'wrong') { A.buzz(40); A.pop(A.W / 2, 164, `סופרים שוב מן הראשון: ${D.num}`, '#FFC0A0'); } }
    else if (D.phase === 'fourth') { const r = D.fourthLot(i); A.snd(r === 'wrong' ? 'thud' : 'starPop'); if (r === 'wrong') { A.buzz(40); A.pop(A.W / 2, 164, `סופרים שוב, כל המעגל: ${D.num}`, '#FFC0A0'); } }
    return null;
  },
  move(f, A, D, S) { if (f.role !== 'swipe') return; const i = gzAt(A, D, f); if (i < 0 || S.swept.has(i)) return; S.swept.add(i); const r = D.touch(i); if (r === 'out') A.snd('pop'); if (r === 'stay') A.buzz(15); },
  on: {
    clue(e, A) { A.snd('ui'); },
    new(e, A) { A.snd('chime'); A.pop(A.W / 2, 164, 'נשארו החדשים לקטורת. המונה אומר מספר: מונים מן הראשון'); },
    won(e, A, D, S, X) { const k9 = S.ring[e.i]; if (k9) { k9.userData.own7 = true; k9.userData.dmutAct = 'cheer'; setTimeout(() => { k9.userData.dmutAct = 'idle'; }, 5000); } A.snd('fanfare'); A.buzz([20, 30]); try { X.sparks(GZ.x, FL + 2.5, GZ.z, 24); } catch (er) { /* */ } A.pop(A.W / 2, 164, `${e.name} זכה בקטורת!`); },
    fourth(e, A) { A.pop(A.W / 2, 200, 'פייס רביעי: חדשים עם ישנים, כל המעגל'); },
    limbs(e, A) { A.pop(A.W / 2, 164, 'והוא מעלה את האברים מן הכבש למזבח'); },
  },
  snapAt: ['new', 'won'],
  hint(D) { return { read: 'מחפשים מי עוד לא הקטיר. קראו את הסימן', filter: 'העבירו אצבע על מי שמתאים לסימן', lot: `מונים ${D.num} מן 👑: היכן נעצרים?`, fourth: `כל המעגל: מונים ${D.num} מן 👑` }[D.phase] || ''; },
  draw(A, D, S) {
    A.hintY = D.phase === 'read' || D.phase === 'filter' ? 90 : 52;   // (bodkim 15: the line lay on the clue)
    const P = gzPos(A, D), r = gzR(D), head = D.phase === 'lot' ? D.left()[0] : D.phase === 'fourth' ? D.P[0] : null;
    A.disc(A.W / 2, A.H / 2 + 34, 40, 'rgba(120,110,90,.6)', '#E9C46A', 2); A.text(TMUNA ? '☝' : '🎲', A.W / 2, A.H / 2 + 34, { px: 26 });   // ── tzevet-9 ── (fingers are counted, no dice: Yoma 2:1)
    D.P.forEach((p, i) => {
      const q = P[i], gone = p.out && D.phase !== 'fourth';
      if (!gone && !TNUOT) man(A, KOH[i % 3], D.phase === 'read' ? 'idle' : 'give', q.x, q.y + r * 0.5, r * 2.9, { ph: i, yaw: 0.15 });   // ── tzevet-9 ── (a kohen behind his plate)
      A.disc(q.x, q.y, r, gone ? 'rgba(60,50,40,.35)' : 'rgba(250,245,235,.95)', BELT_C[p.belt] || '#888', gone ? 2 : 6);
      if (!gone && D.clues.some((c) => (c.t === 'belt' || c.t === 'belt2') && c.v === p.belt)) { A.disc(q.x - r * 0.75, q.y - r * 0.75, 10, BELT_C[p.belt], '#3A2A10', 2); A.text('⚱', q.x - r * 0.75, q.y - r * 0.75, { px: 12, stroke: false }); }   // (the censer mark: he already offered)
      if (!gone) { A.text(p.house, q.x, q.y - 2, { px: r > 24 ? 18 : 13, stroke: false }); if (p.did) A.text(HAND[p.did] || '', q.x + r * 0.75, q.y - r * 0.75, { px: 14, stroke: false }); if (p.mishmar === 'out' && D.lv === 3) A.text('⇠', q.x - r * 0.8, q.y - r * 0.8, { px: 14, c: '#FFD24A' }); }
      A.text(p.name, q.x, q.y + r + 11, { px: r > 24 ? 12 : 10, c: gone ? 'rgba(255,240,210,.4)' : '#FFF6E0' });
      if (head && p === head) { A.disc(q.x, q.y, r + 6 + 2 * Math.sin(A.t * 5), null, '#FFD24A', 4); A.text('👑', q.x, q.y - r + 1, { px: 22 }); }   // (bodkim 15: it hung between two men)
    });
    if (D.lv === 1 && (D.phase === 'lot' ? D.lotErr : D.phase === 'fourth' ? D.fourthErr : 0)) {   /* (bodkim 15: the numbers beside everybody left nothing to count; they come after a mistake) */ const L = D.phase === 'lot' ? D.left() : D.P; L.forEach((p, j) => { const q = P[p.i]; A.text(String(j + 1), q.x + r + 6, q.y + r - 4, { px: 12, c: '#FFE9A0' }); }); }
    if (D.phase === 'read' || D.phase === 'filter') { const w = Math.min(A.W - 60, 560); A.rr(A.W / 2 - w / 2, 46, w, 40, 20, 'rgba(120,80,10,.88)', '#FFD24A', 3); A.text(`📜 ${clueText(D.clue())}`, A.W / 2, 66, { px: 17, c: '#FFF6E0' }); }   // (the clue sits where a card's law sits)
    if (D.phase === 'read') S.go = bigBtn(A, A.right().x, A.right().y, '📜', 'קראתי');
    if (D.phase === 'lot' || D.phase === 'fourth') { A.rr(A.W - 130, 96, 100, 56, 16, 'rgba(120,80,10,.9)', '#FFD24A', 3); A.text(String(D.num), A.W - 80, 124, { px: 30, c: '#FFF6E0' }); }
    const f = A.has('swipe'); if (f) A.disc(f.x, f.y, 14, 'rgba(255,230,140,.5)');
  },
});

/* ───────── 19 צבירת הגחלים ───────── */
const tzOrg = (A) => { const c = Math.min(52, (A.H - 230) / KT.N), w = c * KT.N; return { x: A.W / 2 - w / 2, y: 128, c, w }; };
// ── tzevet-7 ── the coals lie ON the golden altar's own top (they were a sheet of squares hung in the air above it): the grid's corner → the world → the screen
const TZ = 0.8 / KT.N, tzAt = (A) => (x, y) => A.scr(KE.x + (y - KT.N / 2) * TZ, KE.y + 0.05, KE.z - (x - KT.N / 2) * TZ);
const KNEAR = { eye: [KE.x + 1.05, KE.y + 2.05, KE.z], aim: [KE.x + 0.06, KE.y, KE.z] };
const tzCell = (A, f) => { if (TNUOT) { const p = A.onPlane(f.x, f.y, { x: KE.x, y: KE.y + 0.05, z: KE.z }); if (!p) return { x: -1, y: -1, in: false }; const x = Math.floor((KE.z - p.z) / TZ + KT.N / 2), y = Math.floor((p.x - KE.x) / TZ + KT.N / 2); return { x, y, in: x >= 0 && y >= 0 && x < KT.N && y < KT.N }; } const o = tzOrg(A), x = Math.floor((f.x - o.x) / o.c), y = Math.floor((f.y - o.y) / o.c); return { x, y, in: x >= 0 && y >= 0 && x < KT.N && y < KT.N }; };
/** flat enough to bow: no lump, and the bed is nearly even (bodkim 15: the bow won before any work) */
const tzFlat = (D) => D.breath() > 0.6 && !D.lumps.some((l) => l.hp > 0);
export const TZVIRA_ACT = stationAct({
  k: 'tzvira', walk: 'צבירת הגחלים · על מזבח הזהב',
  stand: KE.stand, quiet: { x0: -130, x1: -110, z0: -8, z1: 8 }, fire: 0.1,
  model: (lv, n, X) => makeTzvira({ lv, n, q: feed(X).q }),
  place: () => ({ x: KE.x, y: KE.y + 0.4, z: KE.z }),
  cam: () => (GOVA1 ? GOLDCAM(KE) : TNUOT ? KNEAR : KE.cam),
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(KE.stand.x, HF, KE.stand.z); S.k.rotation.y = -2.3; S.bed = A.box(0.9, 0.04, 0.9, A.mat('#FF6A20', { emissive: '#FF5A10', emissiveIntensity: 0.6 }), KE.x, KE.y + 0.06, KE.z); S.bed.visible = false; if (GOVA1) S.men9 = goldMan(A, S, KE, HF, KT.N, 'tzvira'); },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); S.bed.visible = D.phase !== 'pour' && !TNUOT; if (S.bed.visible) S.bed.material.emissiveIntensity = 0.4 + 0.4 * D.breath() * (0.5 + 0.5 * Math.sin(A.t * 4)); },
  claim(f, A, D, S) {
    if (D.phase === 'spread' && hitBtn(f, S.br)) { if (GOVA1 && !tzFlat(D)) { A.snd('thud'); A.pop(A.W / 2, 164, D.lumps.some((l) => l.hp > 0) ? 'עוד לא: נשאר גוש שלם' : 'עוד לא: הערמה עוד גבוהה', '#FFC0A0'); return null; } D.bow(); return null; }   // (rule 67 r1 ChatGPT: one tap, not a two-thumb test)
    const c = tzCell(A, f);
    if (D.phase === 'pour') { if (c.in) { D.pourAt(c.x, c.y); A.snd('thud'); } return null; }
    if (D.phase !== 'spread') return null;
    if (c.in) { const j = D.lumpAt(c.x, c.y); if (j >= 0) { const r = D.tapLump(j); A.snd(r === 'break' ? 'crack' : 'pop'); A.buzz(15); return null; } }
    f.data = { c }; return 'rake';
  },
  move(f, A, D) {
    if (f.role !== 'rake') return;
    const c = tzCell(A, f), p = f.data.c; if (c.x === p.x && c.y === p.y) return;
    const dx = Math.sign(c.x - p.x), dy = dx ? 0 : Math.sign(c.y - p.y);
    if (p.x >= 0 && p.y >= 0 && p.x < KT.N && p.y < KT.N) { const r = D.rake(p.x, p.y, dx, dy); if (r === 'moved') A.snd('ui'); if (r === 'lump') A.buzz(20); }
    f.data = { c: { x: p.x + dx, y: p.y + dy } };
  },
  on: {
    heap(e, A, D, S, X) { try { X.sparks(KE.x, KE.y + 0.3, KE.z, 16); } catch (er) { /* */ } },
    break(e, A, D, S, X) { try { X.sparks(KE.x, KE.y + 0.3, KE.z, 8); } catch (er) { /* */ } },
    zer(e, A) { A.snd('crack'); A.pop(A.W / 2, 164, 'הגחלת נדחפה אל הזר: פיח על הזהב', '#FFC0A0'); },
    bow(e, A) { A.snd('chime'); },
  },
  snapAt: ['heap'], endMs: 4200,
  hint(D) { if (D.phase === 'pour') return 'הקישו על המזבח: לשם נופלות הגחלים'; if (tzFlat(D)) return 'הגחלים שטוחות ויפות. הקישו השתחוו'; if (D.lumps.some((l) => l.hp > 0)) return 'יש גוש גדול: הקישו עליו, והוא נשבר'; return D.lv === 3 ? 'גררו גחלים לפיזור. הלוהטות לפס האמצעי' : 'גררו גחלים מן הערמה אל המקום הריק'; },
  draw(A, D, S) {
    const o = tzOrg(A), m = D.mean() || 1, br = D.breath();
    if (TNUOT) {
      const at = tzAt(A), R = Math.abs(at(1, 0).x - at(0, 0).x);
      if (D.zer) for (let i = 0; i < Math.min(8, D.zer); i++) { const p = at((i * 1.7) % KT.N, -0.35); A.disc(p.x, p.y, R * 0.16, 'rgba(30,20,10,.85)'); }
      coals(A, KT.N, at, (x, y) => { const i = y * KT.N + x; return D.h[i] < 0.02 && D.phase === 'pour' ? null : D.phase === 'pour' ? 'rgb(74,60,52)' : coalColor(D.h[i] / m, D.heat[i], A.t, br); }, KT.N, GOVA1 && D.phase !== 'pour' ? (x, y) => D.h[y * KT.N + x] / m : null);
      if (D.phase === 'pour') { const f = [0, 0, KT.N, 0, KT.N, KT.N, 0, KT.N], g = A.g; g.save(); g.setLineDash([8, 8]); g.lineWidth = 2; g.strokeStyle = 'rgba(255,226,122,.8)'; g.beginPath(); for (let i = 0; i < 8; i += 2) { const p = at(f[i], f[i + 1]); g[i ? 'lineTo' : 'moveTo'](p.x, p.y); } g.closePath(); g.stroke(); g.restore(); }
      for (let y = 0; y < KT.N; y++) for (let x = 0; x < KT.N; x++) if (D.lumpAt(x, y) >= 0) { const p = at(x + 0.5, y + 0.5); A.disc(p.x, p.y + R * 0.08, R * 0.46, 'rgba(20,8,4,.6)'); A.disc(p.x, p.y, R * 0.42, 'rgb(66,34,20)', '#FF8A30', 2); A.disc(p.x - R * 0.12, p.y - R * 0.12, R * 0.14, 'rgba(255,170,90,.55)'); }
      if (D.phase === 'spread') { const ok = tzFlat(D), R9 = A.right(), pr = ok ? 1 : Math.min(0.95, D.breath() / 0.6 * (D.lumps.some((l) => l.hp > 0) ? 0.8 : 1)); S.br = bigBtn(A, R9.x, R9.y, '🙇', ok ? 'השתחוו' : 'מיישרים', ok, 40); A.g.save(); A.g.lineWidth = 6; A.g.lineCap = 'round'; A.g.strokeStyle = ok ? '#7CE08A' : '#FFB040'; A.g.beginPath(); A.g.arc(R9.x, R9.y, 50, -1.571, -1.571 + 6.283 * Math.max(0.02, pr)); A.g.stroke(); A.g.restore(); }
      if (D.phase === 'pour') { if (!A.F.size) { const p = at(KT.N / 2, KT.N / 2); A.hand(p.x, p.y); } }
      else if (D.phase === 'spread') { if (tzFlat(D)) { if (!A.F.size) A.hand(A.right().x, A.right().y + 8); } else { const l = D.lumps.find((q) => q.hp > 0), c = (i) => at(i % KT.N + 0.5, Math.floor(i / KT.N) + 0.5); if (l) { if (!A.F.size) { const p = at(l.x + 0.5, l.y + 0.5); A.hand(p.x, p.y); } } else { let hi = 0; for (let i = 1; i < D.h.length; i++) if (D.h[i] > D.h[hi]) hi = i; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => ({ x: hi % KT.N + x, y: Math.floor(hi / KT.N) + y })).filter((q) => q.x >= 0 && q.y >= 0 && q.x < KT.N && q.y < KT.N).map((q) => q.y * KT.N + q.x).sort((a, b) => D.h[a] - D.h[b])[0]; guide(A, c(hi), c(nb)); } } }   // (bodkim 15: a hand shows each step)
      return;
    }
    A.rr(o.x - 14, o.y - 14, o.w + 28, o.w + 28, 18, D.lv >= 2 ? 'rgba(201,162,58,.9)' : 'rgba(150,140,120,.8)', '#FFE27A', 4);   // (the zer: the gold rim)
    if (D.zer) for (let i = 0; i < Math.min(8, D.zer); i++) A.disc(o.x + ((i * 53) % o.w), o.y - 7, 6, 'rgba(30,20,10,.8)');
    for (let y = 0; y < KT.N; y++) for (let x = 0; x < KT.N; x++) {
      const i = y * KT.N + x, h = D.h[i] / m;
      A.rr(o.x + x * o.c + 1, o.y + y * o.c + 1, o.c - 2, o.c - 2, o.c / 3, D.phase === 'pour' ? 'rgba(70,60,50,.8)' : coalColor(h, D.heat[i], A.t, br));
      if (D.lumpAt(x, y) >= 0) A.disc(o.x + (x + 0.5) * o.c, o.y + (y + 0.5) * o.c, o.c * 0.32, 'rgba(60,25,10,.95)', '#FF8A30', 2);
    }
    if (D.phase === 'spread') { S.br = bigBtn(A, A.right().x, A.right().y, '🙇', 'השתחוו', D.breath() > 0.75, 40); }
  },
});

/* ───────── 20 הקטרת הקטורת ───────── */
export const HAKTARA_ACT = stationAct({
  k: 'haktara', walk: 'הקטרת הקטורת · בהיכל',
  stand: KE.stand, quiet: { x0: -130, x1: -60, z0: -10, z1: 10 }, fire: 0.05,
  model: (lv, n, X) => makeHaktara({ lv, n, bed: feed(X).bed }),
  place: () => ({ x: KE.x, y: KE.y + 1, z: KE.z }),
  cam: (A, D) => (D.phase === 'withdraw' ? (TNUOT ? { eye: [-49, FL + 9.5, -27], aim: [-72, FL + 4.5, -3] } : KE.out) : TNUOT && (D.phase === 'wait' || D.phase === 'pour') ? (GOVA1 ? GOLDCAM(KE) : KNEAR) : KE.cam),
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(KE.stand.x, HF, KE.stand.z); S.k.rotation.y = -2.3; S.out = [0, 1, 2].map((j) => { const k = kohenMesh(A); k.position.set(KE.x + 3 + j, HF, KE.z + 2 - j * 2); if (TNUOT) { k.position.set(-74 - j * 1.7, HF, 3.4 - j * 3.1); k.rotation.y = Math.PI / 2; } return k; });   // ── tzevet-7 ── (they come out of the Ulam and go down its steps, as the eye outside sees them)
    S.wt = 0; S.gap = 0.6; S.tilt = 0; S.pos = 1; S.smoke = []; if (GOVA1) S.men9 = goldMan(A, S, KE, HF, KT.N, 'haktara'); },
  frame(dt, A, D, S) {
    if (S.men9) S.men9(dt, D);
    if (D.phase === 'spoon') { const r = A.has('tilt'), l = A.has('gap'); S.tilt = r ? clamp((r.y0 - r.y) / 150, 0, 1) : 0; if (l) S.gap = clamp(S.gap0 + (l.x - l.x0) / 220, 0, 1); const q = D.spoon(S.tilt, S.gap, dt); if (q === 'scatter' && Math.random() < 0.2) A.buzz(6); }
    if (D.phase === 'withdraw') { S.wt += dt; S.out.forEach((k, j) => { if (TNUOT) { k.userData.own7 = true; if (S.wt < 0.5 + 0.4 * j) { k.userData.dmutAct = 'greet'; return; } k.userData.dmutAct = null; k.position.x = Math.min(-46 - j, k.position.x + dt * (4 + 0.35 * j)); const q = k.position.x; k.position.y = q < -76 ? HF : q > -55 ? FL : HF - (HF - FL) * (q + 76) / 21; k.rotation.y = Math.PI / 2; return; } k.position.x = Math.min(KE.withdraw.x, k.position.x + dt * (8 + j)); k.rotation.y = Math.PI / 2; }); if (S.wt > 2.4) D.withdrawn(); }
    if (D.phase === 'wait') { S.wt += dt; const r = A.has('tilt'); if (r && (r.y0 - r.y) / 150 > 0.2) { if (!S.early) { S.early = 1; D.pour(1, dt); } } else S.early = 0; if (S.wt > 3.8) D.haktar(); }
    if (D.phase === 'pour') {
      const r = A.has('tilt'), l = A.has('pos');
      if (l) D.setPos(clamp(1 - (l.y - l.y0) / 260, 0, 1));
      S.tilt = r ? clamp((r.y0 - r.y) / 150, 0, 1) : 0;
      if (S.tilt > 0.05) { const q = D.pour(S.tilt, dt); if (q === 'smoke' || q === 'cold') { S.smoke.push({ p: D.pos, r: S.tilt, hot: q === 'smoke', t: A.t }); S.cov = S.cov || Array(KT.N).fill(0); const j = clamp(Math.floor((1 - D.pos) * KT.N), 0, KT.N - 1); S.cov[j] = Math.min(1, S.cov[j] + S.tilt * dt * 1.6); } if (q === 'burn') { S.burn = 1; A.buzz(60); } }
    }
    S.burn = Math.max(0, (S.burn || 0) - dt);
    if (S.smoke.length > 220) S.smoke.splice(0, S.smoke.length - 220);
  },
  claim(f, A, D, S) {
    if (D.phase === 'spoon') { if (f.x > A.W / 2) return 'tilt'; S.gap0 = S.gap; return 'gap'; }
    if (D.phase === 'wait' || D.phase === 'pour') return f.x > A.W / 2 ? 'tilt' : 'pos';
    return null;
  },
  on: {
    scatter(e, A) { A.pop(A.W / 2, 164, 'הידיים פתוחות מדי: הקטורת מתפזרת לבזך', '#FFC0A0'); },
    hands(e, A, D, S, X) { if (TNUOT) try { X.shot([-49, FL + 9.5, -27], [-72, FL + 4.5, -3], 1.2); } catch (er) { /* */ } A.snd('chime'); A.pop(A.W / 2, 164, 'הקטורת בחופניים'); },
    alone(e, A, D, S, X) { if (TNUOT && GOVA1) { const c = GOLDCAM(KE); try { X.shot(c.eye, c.aim, 1.3); } catch (er) { /* */ } }   /* (bodkim 15: the eye stayed outside, and the incense was poured unseen) */ A.pop(A.W / 2, 164, 'פרשו העם. רק אתם ליד המזבח. מחכים לממונה'); },
    notYet(e, A) { A.snd('thud'); A.buzz(40); A.pop(A.W / 2, 164, 'לא מקטירים עד שהממונה אומר "הקטר"', '#FFC0A0'); },
    haktar(e, A) { A.snd('bell'); A.pop(A.W / 2, 164, 'הממונה: "הקטר"'); },
    burn(e, A) { A.snd('crack'); A.pop(A.W / 2, 164, 'הוי זהיר שמא תתחיל לפניך: מתחילים מן הצד הרחוק', '#FFC0A0'); },
    column(e, A, D, S, X) { A.snd(e.straight ? 'fanfare' : 'chime'); try { X.sparks(KE.x, KE.y + 3, KE.z, e.straight ? 30 : 12); } catch (er) { /* */ } if (e.straight) A.pop(A.W / 2, 164, 'עמוד אחד ישר עולה — ונכנס הענן'); },
  },
  endMs: 4200,
  hint(D) { return { spoon: 'שמאל: קרבו את הידיים. ימין למעלה: הכף נוטה', withdraw: 'הכהנים פורשים', wait: 'מחכים: לא מקטירים עד "הקטר"', pour: 'ימין למעלה: הקטורת נשפכת. שמאל למטה: מרחוק אליכם' }[D.phase] || ''; },
  draw(A, D, S) {
    const cx = A.W / 2, by = A.H - 150, w = Math.min(420, A.W - 300);
    if (S.burn > 0) A.rr(0, 0, A.W, A.H, 0, `rgba(255,60,20,${0.25 * S.burn})`);
    if (D.done) {   /* (bodkim 15: the smoke went out at the moment of the victory; now it fills the house) */
      S.end9 = S.end9 == null ? A.t : S.end9; const u = Math.min(1, (A.t - S.end9) / 3), g9 = A.g, bx = TNUOT ? tzAt(A)(KT.N / 2, KT.N / 2) : { x: cx, y: by }; g9.save(); for (let i = 0; i < 46; i++) { const a = i / 46, h = (a + A.t * 0.22) % 1, y0 = bx.y - h * (bx.y + 40) * Math.min(1, u * 2), sp = D.column ? 8 + 26 * h : 14 + 90 * h, top = Math.max(0, u - 0.35) * A.W * 0.62 * Math.max(0, h - 0.72) * 3.4, x0 = bx.x + Math.sin(i * 2.4 + A.t) * sp + (((i * 0.618) % 1) - 0.5) * 2 * top, r = 16 + 40 * h + 30 * u; const q = g9.createRadialGradient(x0, y0, 0, x0, y0, r); q.addColorStop(0, `rgba(244,242,248,${0.34 * (0.4 + u)})`); q.addColorStop(1, 'rgba(240,238,246,0)'); g9.fillStyle = q; g9.beginPath(); g9.arc(x0, y0, r, 0, 7); g9.fill(); } g9.restore(); }
    if (D.phase === 'spoon') {
      const g = 40 + S.gap * 160; if (TNUOT) { palm(A, cx - g / 2 - 4, by, 40, -1, { turn: 0.25 }); palm(A, cx + g / 2 + 4, by, 40, 1, { turn: -0.25 }); } else A.disc(cx - g / 2, by, 48, 'rgba(230,190,150,.95)', '#8A6A3A', 3); if (!TNUOT) A.disc(cx + g / 2, by, 48, 'rgba(230,190,150,.95)', '#8A6A3A', 3);
      if (!TNUOT) A.disc(cx, by - 120, 34, 'rgba(201,162,58,.95)', '#FFE27A', 3); A.text('🥄', cx, by - 120, { px: TNUOT ? 78 : 26, stroke: false });
      if (S.tilt > 0.05) A.seg({ x: cx, y: by - 92 }, { x: cx + (S.gap > KT.GAP ? 18 * Math.sin(A.t * 20) : 0), y: by - 30 }, '#B08040', 2 + 6 * S.tilt);
      A.rr(cx - 26, by - 26 + 30 * (1 - D.inHands), 52, 10 + 30 * D.inHands, 10, 'rgba(176,128,64,.9)');
    }
    if (D.phase === 'spoon') { const R = A.right(), L = A.left(); if (S.gap > KT.GAP) guide(A, { x: L.x + 90, y: L.y }, { x: L.x - 20, y: L.y }); else guide(A, { x: R.x, y: R.y + 20 }, { x: R.x, y: R.y - 90 }); }
    if (D.phase === 'pour') { const R = A.right(), L = A.left(); A.button(R.x, R.y, 36, '⤴', { label: 'שפכו' }); A.button(L.x, L.y - 40, 36, '⤵', { label: 'אליכם' }); if (D.left > 0.98) guide(A, { x: R.x, y: R.y + 20 }, { x: R.x, y: R.y - 70 }); else guide(A, { x: L.x, y: L.y - 60 }, { x: L.x, y: L.y + 40 }); }
    if (D.phase === 'wait' || D.phase === 'pour') {
      // the bed (from 19), far = top of the strip, near = the bottom; the hands over it
      const line = (D.bed && D.bed.line) || [1, 1, 1, 1, 1, 1], top = 168, bot = by;
      const TT = TNUOT ? tzAt(A) : null, tm = TT && TT(KT.N / 2, 0), bm = TT && TT(KT.N / 2, KT.N), Y = (p) => (TT ? bm.y + (tm.y - bm.y) * p : top + (bot - top) * (1 - p));
      if (TT) coals(A, KT.N, TT, (x, y) => coalColor(1, (D.lv === 3 ? line[line.length - 1 - y] ?? 1 : 1) * (0.85 + 0.15 * Math.sin(x * 3 + y)), A.t, 1)); else line.forEach((h, j) => { const y0 = top + (bot - top) * (1 - (j + 1) / line.length); A.rr(cx - w / 2, y0, w, (bot - top) / line.length - 3, 10, coalColor(1, D.lv === 3 ? h : 1, A.t, 1)); });
      if (TT && S.cov) for (let j = 0; j < KT.N; j++) for (let i = 0; i < 46 * S.cov[j]; i++) { const p = TT(((i * 0.618) % 1) * KT.N, j + ((i * 0.383) % 1)); A.disc(p.x, p.y, 1.6 + 1.6 * ((i * 0.27) % 1), ['#B07A3C', '#8E5A28', '#C99A58'][i % 3]); }   // (bodkim 15: what was poured stays on the coals, row after row)
      if (D.phase === 'pour') { const w9 = 150, x9 = A.W / 2 - w9 / 2, y9 = A.H - 26; A.rr(x9 - 4, y9 - 4, w9 + 8, 20, 10, 'rgba(20,14,8,.6)', '#FFD24A', 2); A.rr(x9 + w9 * (1 - D.left), y9, Math.max(4, w9 * D.left), 12, 6, '#B07A3C'); A.text('קטורת בידיים', A.W / 2, y9 - 16, { px: 13 }); }
      const hy = Y(D.pos);
      for (const s of S.smoke.slice(-120)) { const y = Y(s.p), age = A.t - s.t, j = D.jitter(); if (!s.hot) continue; A.disc(cx + Math.sin(age * 3 + s.r * 9) * j * 300, y - age * 60, 4 + age * 5, `rgba(235,235,240,${Math.max(0, 0.5 - age * 0.12)})`); }
      if (S.men9) { /* (his own hands) */ } else if (TNUOT) { palm(A, cx - 34, hy + 26, 30, -1, { turn: 0.35 }); palm(A, cx + 34, hy + 26, 30, 1, { turn: -0.35 }); } else { A.disc(cx - 26, hy, 26, 'rgba(230,190,150,.95)', '#8A6A3A', 3); A.disc(cx + 26, hy, 26, 'rgba(230,190,150,.95)', '#8A6A3A', 3); }
      if (!S.men9 && S.tilt > 0.05 && D.phase === 'pour') A.seg({ x: cx, y: hy + 20 }, { x: cx, y: hy + 50 }, '#B08040', 2 + 6 * S.tilt);
    }
  },
});

/* ───────── 21 ברכת כהנים ───────── */
const VT = (A, v, x, y, o) => A.text(VIC[v], x, y, o);   // ── tzevet-9 ── (tmuna.js draws our own five vessels for these signs)
const VIC = { tani: '🧺', kuz: '🏺', machta: '🍳', bazach: '🥄', kaf: '🥣' };   // (bodkim 16, the rabbi: the covered one is the kaf, Tamid 5:4)
const SIGN = { tani: '🌫', kuz: '🪔', machta: '🔥', bazach: '✨', kaf: '💨' };
const VNAME = { tani: 'הטני', kuz: 'הכוז', machta: 'המחתה', bazach: 'הבזך', kaf: 'הכף וכיסויה' };
/* ── tzevet-9 ── the five are real kohanim on the Ulam's step: the hand works on them, not on pictures; ?tnuot=0 = the pictures */
const bkZ = (D, i) => { const h = D.phase !== 'vessels' && D.hide.find((q) => q.who === i && !q.fixed); return h ? { x: BK.row[i].x - 1.5, z: BK.row[i + 1 < D.vs.length ? i + 1 : i - 1].z + (i + 1 < D.vs.length ? -0.9 : 0.9) } : BK.row[i]; };
const bkRow = (A, D) => (TNUOT && A.scr ? D.vs.map((v, i) => { const p = bkZ(D, i), q = A.scr(p.x, HF + 2, p.z); return { x: q.x, y: q.y }; }) : bkRow2(A, D));
const bkRow2 = (A, D) => D.vs.map((v, i) => ({ x: A.W / 2 + (i - (D.vs.length - 1) / 2) * Math.min(130, (A.W - 120) / D.vs.length), y: A.H / 2 + 60 }));
const bkTray = (A, D) => D.vs.map((v, i) => ({ x: A.W / 2 + (i - (D.vs.length - 1) / 2) * 96, y: TNUOT && A.H < 460 ? A.H - 64 : 172 }));   // (on a phone the vessels lay over the kohanim's heads)
const V3 = { set(x, y, z) { return { x, y, z }; } };
export const BIRKAT_ACT = stationAct({
  k: 'birkat', walk: 'ברכת כהנים · על מעלות האולם',
  stand: { x: BK.row[0].x + 1, z: BK.row[0].z - 2 }, quiet: { x0: -80, x1: -30, z0: -15, z1: 15 },
  model: (lv, n) => makeBirkat({ lv, n }),
  place: () => ({ x: BK.row[2].x, y: HF + 2, z: 0 }),
  cam: (A, D) => (TNUOT ? BK.near : D.phase === 'bless' ? BK.sun : BK.cam),
  build(A, D, S) { S.k = BK.row.slice(0, D.vs.length).map((p) => { const k = kohenMesh(A); k.position.set(p.x, HF, p.z); k.rotation.y = Math.PI / 2; return k; });
    if (TNUOT) S.h9 = S.k.map((k) => hands(A.T, k));
    if (OR) S.k5 = BK.row.slice(D.vs.length).map((p) => { const k = kohenMesh(A); k.position.set(p.x, HF, p.z); k.rotation.y = Math.PI / 2; return k; }); },   // ── tzevet-10 ── (Tamid 7:2: five stood in the row; the first levels left it half empty)
  frame(dt, A, D, S) { if (S.h9) S.h9.forEach((h, i) => { h.on = D.phase !== 'bless' && Object.values(D.given).includes(i); at(S.k[i], h.R, 0.62, 0.24, 1.8); at(S.k[i], h.L, 0.62, -0.24, 1.8); }); if (S.k5 && D.phase === 'bless') row(A, S.k5, A.has('upL') && A.has('upR') ? 'bless' : null); if (TNUOT) S.k.forEach((k, i) => { const p = bkZ(D, i), e = Math.min(1, dt * 3); k.position.x += (p.x - k.position.x) * e; k.position.z += (p.z - k.position.z) * e; }); if (D.phase === 'bless') { const both = !!(A.has('upL') && A.has('upR')); D.hold(both, dt); if (TNUOT) row(A, S.k, both ? 'bless' : null); else S.k.forEach((k) => { k.scale.y = both ? 1.04 : 1; }); } },
  claim(f, A, D, S) {
    if (D.phase === 'vessels') { const T = bkTray(A, D); for (let i = 0; i < D.vs.length; i++) if (D.given[D.vs[i]] == null && Math.hypot(f.x - T[i].x, f.y - T[i].y) < 40) { f.data = { v: D.vs[i] }; return 'vessel'; } return null; }
    if (D.phase === 'stand') { const R = bkRow(A, D); for (let i = 0; i < R.length; i++) if (Math.hypot(f.x - R[i].x, f.y - R[i].y) < 54) { f.data = { p: i }; return 'aside'; } return null; }
    if (D.phase === 'bless') return f.x < A.W / 2 ? 'upL' : 'upR';
    return null;
  },
  up(f, A, D, S) {
    if (f.role === 'vessel') { const R = bkRow(A, D); let p = -1; R.forEach((q, i) => { if (Math.hypot(f.x - q.x, f.y - q.y) < 60) p = i; }); if (p < 0) return; const r = D.give(f.data.v, p); A.snd(r === 'ok' ? 'pop' : 'thud'); if (r === 'wrong') { A.buzz(25); S.bounce = { v: f.data.v, p, t: A.t }; } }   // (rule 67 r1: the hand pushes the vessel softly back — no words)
    if (f.role === 'aside') { if (Math.abs(f.x - f.x0) < 30) return; const r = D.step(f.data.p); A.snd(r === 'ok' ? 'chime' : 'ui'); if (r !== 'ok') A.pop(A.W / 2, 164, 'הוא לא מסתיר איש', '#FFC0A0'); }
  },
  on: { lock(e, A) { A.buzz(12); }, seen(e, A) { A.pop(A.W / 2, 164, 'עכשיו העם רואה את כולם'); }, bless() { /* (the line above says it; two texts lay on one another) */ }, light(e, A, D, S, X) { A.snd('fanfare'); try { X.sparks(BK.row[2].x, HF + 4, 0, 40); } catch (er) { /* */ } } },
  endMs: 2600,
  hint(D) { return { vessels: 'גררו כל כלי אל מי שעבד בו היום: אותו סימן', stand: 'מישהו מוסתר: גררו את המסתיר הצידה', bless: 'שני האגודלים למעלה, והחזיקו' }[D.phase] || ''; },
  draw(A, D, S) {
    const R = bkRow(A, D), T = bkTray(A, D);
    if (!TNUOT) A.rr(40, A.H / 2 + 120, A.W - 80, 30, 8, 'rgba(200,190,170,.5)');   // (the steps)
    R.forEach((q, i) => {
      const hidden = D.hide.find((h) => h.who === i && !h.fixed) && D.phase !== 'vessels';
      if (hidden && TNUOT) { A.disc(q.x, q.y, 40 + 3 * Math.sin(A.t * 4), 'rgba(255,220,120,.12)', '#FFD24A', 3); return; }
      if (hidden) { A.rr(q.x + 26, q.y - 40, 16, 50, 8, 'rgba(240,236,224,.7)'); return; }
      const up9 = D.phase === 'bless' && A.has('upL') && A.has('upR');   // ── tzevet-9 ── (our own kohanim, one after the other)
      if (!TNUOT && !man(A, KOH[i % 3], up9 ? 'bless' : 'idle', q.x, q.y + 134, 210, { ph: i * 1.7, yaw: 0 })) { A.disc(q.x, q.y - 50, 22, '#E8C8A0', '#8A6A3A', 2); A.rr(q.x - 28, q.y - 28, 56, 90, 18, 'rgba(246,242,230,.95)', '#B0A080', 2); }
      const v = Object.keys(D.given).find((x) => D.given[x] === i); if (v && S.h9) { const w = at(S.k[i], V3, D.phase === 'bless' ? 0.9 : 0.66, D.phase === 'bless' ? 0.75 : 0, D.phase === 'bless' ? 0.35 : 1.98), z = A.scr(w.x, w.y, w.z); VT(A, v, z.x, z.y, { px: 30, stroke: false }); } else if (v) VT(A, v, q.x, q.y + (TNUOT ? 4 : 10), { px: 28, stroke: false });   /* (in his two hands; at the blessing it stands at his feet) */
      const mine = D.vs.find((x) => D.owner[x] === i); if (mine && D.phase === 'vessels') A.text(SIGN[mine], q.x + (TNUOT ? 0 : 30), q.y - (TNUOT ? 88 : 68), { px: 18, stroke: false });
      if (!TNUOT && D.phase === 'bless' && A.has('upL') && A.has('upR')) A.seg({ x: q.x, y: q.y - 80 }, { x: q.x, y: q.y - 140 - 10 * Math.sin(A.t * 5 + i) }, 'rgba(255,240,180,.7)', 6);
    });
    if (D.phase === 'vessels') D.vs.forEach((v, i) => { if (D.given[v] != null) return; const q = T[i], f = A.has('vessel'), drag = f && f.data && f.data.v === v, B = S.bounce, age = B && B.v === v ? (A.t - B.t) / 0.45 : 9; const p = drag ? f : age < 1 ? { x: R[B.p].x + (q.x - R[B.p].x) * age, y: R[B.p].y - 40 + (q.y - R[B.p].y + 40) * age - 30 * Math.sin(age * Math.PI) } : q; A.disc(p.x, p.y, 34, OR ? 'rgba(44,30,18,.82)' : 'rgba(201,162,58,.95)', '#FFE27A', 3); VT(A, v, p.x, p.y, { px: OR ? 40 : 26, stroke: false }); if (D.lv < 3 && !drag) { A.text(SIGN[v], p.x + 24, p.y - 24, { px: 14, stroke: false }); A.text(VNAME[v], p.x, p.y + 46, { px: 12 }); } });
    if (lost(A, D) && D.phase === 'vessels') { const v = D.vs.find((x) => D.given[x] == null); if (v) guide(A, T[D.vs.indexOf(v)], R[D.owner[v]]); }
    if (D.phase === 'stand') { const h = D.hide.find((q) => !q.fixed); if (h && R[h.who]) guide(A, R[h.who], { x: R[h.who].x + (R[h.who].x > A.W / 2 ? -80 : 80), y: R[h.who].y }); }
    if (D.phase === 'bless') { if (!TNUOT || !A.has('upL')) bigBtn(A, A.left().x, A.left().y, '🙌', 'למעלה', !A.has('upL')); if (!TNUOT || !A.has('upR')) bigBtn(A, A.right().x, A.right().y, '🙌', 'למעלה', !A.has('upR')); if (TNUOT && D.held > 0) { const x = A.W / 2, y = A.H - 34; A.disc(x, y, 20, 'rgba(30,20,10,.5)'); A.g.save(); A.g.lineWidth = 6; A.g.strokeStyle = '#FFE27A'; A.g.beginPath(); A.g.arc(x, y, 20, -1.571, -1.571 + 6.283 * Math.min(1, D.held / 3)); A.g.stroke(); A.g.restore(); } }
  },
});

/* ───────── 24 המנורה בערב ───────── */
const mnBase = (A) => A.H - 60;
const mnPos = (A) => { if (TNUOT && A.landed) return Array.from({ length: 7 }, (_, i) => { const q = A.scr(MR.x + (3 - i) * 0.4, MR.top + 0.03, MR.z); return { x: q.x, y: q.y }; }); const cx = A.W / 2, by = mnBase(A), s = Math.min(70, (A.W - 260) / 7); return Array.from({ length: 7 }, (_, i) => ({ x: cx + (3 - i) * s, y: by - 180 - (Math.abs(3 - i) === 0 ? 10 : 0) })); };
export const MENORAH_ACT = stationAct({
  k: 'menorah', walk: 'המנורה בערב · בין הערביים',
  stand: MR.stand, quiet: { x0: -130, x1: -110, z0: -2, z1: 12 }, fire: 0.1,
  model: (lv, n, X) => makeMenorah({ lv, n, morning: feed(X).morning }),
  place: () => ({ x: MR.x, y: MR.top, z: MR.z }),
  cam: () => (TNUOT ? MR.front : MR.cam),
  build(A, D, S) { A.dustScale = 0; /* (the lamps are an arm from the eye) */ S.k = kohenMesh(A); if (TNUOT) { S.k.position.set(MR.stone.x, HF + 0.5, MR.stone.z); S.k.rotation.y = -Math.PI / 2; lampHand(A, S.k, MR, () => { const i = D.target && D.target(); return i >= 0 ? i : 1; }); S.h9 = new A.T.Vector3(); S.k.userData.dmutReach = () => ({ R: S.h9.set(S.k.position.x - 0.85, MR.top + 0.62 + 0.03 * Math.sin(A.t * 2), MR.z - 0.45), L: null }); }   /* (bodkim 16: he leaned with his head and arm into the lamps, and the light hung in the air: now he stands upright and holds it on a long rod) */ else { S.k.position.set(MR.stand.x, HF, MR.stand.z); S.k.rotation.y = Math.PI; } S.fl = []; for (let i = 0; i < 7; i++) { if (OR && TNUOT) { const b = bowlMesh(A.T, 0.13, 0.12, '#D9A93E', 0.85); b.position.set(MR.x + (3 - i) * 0.4, MR.top + 0.01, MR.z); A.G.add(b); const oil = new A.T.Mesh(new A.T.CircleGeometry(0.105, 18), new A.T.MeshStandardMaterial({ color: '#A8821E', roughness: 0.15 })); oil.rotation.x = -Math.PI / 2; oil.position.y = 0.088; b.add(oil); }   /* (a gold lamp with oil; it burned like a wax candle) */
    const f = OR && TNUOT ? flameMesh(A.T, 0.075, 0.26) : A.cyl(0.04, 0.16, A.mat('#FFB040', { emissive: '#FF9020', emissiveIntensity: 1 })); if (OR && TNUOT) A.G.add(f); f.userData.lean = Math.sign(3 - i) * 0.38; f.position.set(MR.x + (3 - i) * (TNUOT ? 0.4 : 0.32), MR.top + 0.1, MR.z); f.visible = !!D.lamps[i].lit; S.fl.push(f); } S.vx = 0; },
  frame(dt, A, D, S) {
    const r = A.has('carry'), l = A.has('palm');
    let v = 0;
    if (r && !D.done) { const dx = r.x - (S.lx == null ? r.x : S.lx); S.lx = r.x; v = clamp(dx / (dt * 600 || 1), -1, 1); S.vx = v; const ds = Math.abs(dx) / (D.phase === 'fetch' ? 260 : 150); if (ds > 0) D.walk(ds); if (D.phase === 'light' && D.s > 0.72 && D.s < 1) D.walk(dt * 0.9); if (D.phase === 'light' && D.s >= 1) D.touch(dt); } else { S.lx = null; S.vx = 0; }
    const palm = l ? clamp((l.x - l.x0) / 90, -1, 1) : 0; S.palm = palm;
    if (D.burning && !D.done) D.step(dt, v, palm);
    D.lamps.forEach((L, i) => { if (S.fl[i]) { S.fl[i].visible = !!L.lit; S.fl[i].scale.y = 1 + 0.2 * Math.sin(A.t * 12 + i); } });
  },
  claim(f, A, D, S) { if (!D.burning) { if (hitBtn(f, S.re)) { D.relight(); A.snd('pop'); } return null; } return f.x > A.W / 2 ? 'carry' : 'palm'; },
  on: { out(e, A) { A.snd('thud'); A.buzz(30); A.pop(A.W / 2, 164, 'הלהבה כבתה בחוט עשן. חוזרים לנר האחרון שדלק', '#FFC0A0'); }, lit(e, A, D, S, X) { A.snd('chime'); A.buzz(10); S.lit9 = { i: e.i, t: A.t }; if (!TNUOT) try { X.sparks(MR.x + (3 - e.i) * 0.32, MR.top + 0.15, MR.z, 6); } catch (er) { /* */ } }, western(e, A) { A.snd('starPop'); A.pop(A.W / 2, 164, 'הנר המערבי דולק מאש המזבח'); }, seven(e, A) { A.snd('fanfare'); } },
  endMs: 2600,
  hint(D) { if (!D.burning) return 'הקישו: מדליקים שוב מן הנר האחרון'; if (D.phase === 'fetch') return 'הנר המערבי כבה: אש ממזבח העולה · שמאל: כף היד בצד הנטייה'; const L = D.lamps[D.target()]; if (L && L.soot && D.s >= 1) return 'פתילה מפויחת: החזיקו עליה'; if (D.lv === 1) return D.k ? '' : 'גררו את האש אל הנר המסומן'; return D.k > 1 && Math.abs(D.lean) < 0.45 ? '' : 'יש רוח! אגודל שמאל: היד מגינה על האש'; },   // (bodkim 16: the bar lay on their turbans all the way)
  draw(A, D, S) {
    const P = mnPos(A), cx = A.W / 2, base = mnBase(A) - 60;
    if (D.phase === 'fetch') {
      const x0 = 120, x1 = A.W - 120, y = A.H / 2 + 50, half = (x1 - x0) / 2;
      A.seg({ x: x0, y }, { x: x1, y }, 'rgba(200,190,170,.6)', 10);
      A.text('היכל', x0, y + 30, { px: 13 }); A.text('אולם', x0 + half * 0.35, y + 30, { px: 13 }); A.text('המזבח', x0 + half, y + 30, { px: 13 });
      A.rr(x0 + (x1 - x0) * 0.25, y - 60, (x1 - x0) * 0.5, 14, 6, 'rgba(160,150,130,.7)'); A.text('החומה שבניתם', cx, y - 74, { px: 12 });
      const fx = D.way <= 0.5 ? x0 + (x1 - x0) * D.way * 2 : x1 - (x1 - x0) * (D.way - 0.5) * 2;
      S.flame = { x: fx, y: y - 28 };
    } else {
      if (!TNUOT) A.seg({ x: cx, y: base + 60 }, { x: cx, y: P[3].y }, '#C9A23A', 8);
      for (let i = 0; !TNUOT && i < 3; i++) { const a = P[i], b = P[6 - i]; A.seg({ x: a.x, y: a.y }, { x: a.x, y: base - 20 + i * 10 }, '#C9A23A', 6); A.seg({ x: b.x, y: b.y }, { x: b.x, y: base - 20 + i * 10 }, '#C9A23A', 6); A.seg({ x: a.x, y: base - 20 + i * 10 }, { x: b.x, y: base - 20 + i * 10 }, '#C9A23A', 6); }
      if (D.lv > 1 && Math.abs(D.lean) > 0.4 && !A.has('palm')) A.hand(130 + Math.sign(D.lean) * 50 * ((A.t * 1.2) % 1), A.H - 70);
      if (lost(A, D)) guide(A, { x: A.W * 0.62, y: A.H - 70 }, { x: A.W * 0.62 + 130, y: A.H - 70 });
      P.forEach((p, i) => { const L = D.lamps[i]; if (TNUOT) { if (i === D.target()) { A.disc(p.x, p.y - 6, 20 + 2 * Math.sin(A.t * 5), null, 'rgba(255,226,122,.55)', 3); const g = A.g; g.save(); g.lineWidth = 5; g.strokeStyle = '#FFE27A'; g.beginPath(); g.arc(p.x, p.y - 6, 21, -1.571, -1.571 + 6.283 * D.s); g.stroke(); g.restore(); } return; } A.disc(p.x, p.y, 14, L.soot && !L.lit ? '#3A2A20' : '#C9A23A', i === D.target() ? '#FFE27A' : '#8A6A3A', i === D.target() ? 4 : 2); if (L.lit) A.disc(p.x, p.y - 20 + 2 * Math.sin(A.t * 11 + i), 8, 'rgba(255,180,60,.95)'); });
      const from = D.k === 0 ? P[1] : P[ORDER[D.k - 1]], to = P[D.target()] || from;
      S.flame = { x: from.x + (to.x - from.x) * D.s, y: from.y - 26 + (to.y - from.y) * D.s };
    }
    if (S.lit9 && A.t - S.lit9.t < 0.8 && D.phase !== 'fetch') { const u = (A.t - S.lit9.t) / 0.8, p = P[S.lit9.i]; for (let i = 0; i < 9; i++) { const q = i * 0.7, r = 10 + 34 * u; A.disc(p.x + Math.cos(q) * r, p.y - 14 + Math.sin(q) * r * 0.8 - 10 * u, 2.6 * (1 - u) + 0.6, 'rgba(255,220,130,.95)'); } }   /* (bodkim 16: the world's sparks, so near the eye, were one white cloud) */
    if (D.burning && S.flame) { const f = S.flame, a = D.lean * 0.9; if (TNUOT && A.g) { const g = A.g; g.save(); const hp = S.h9 && D.phase !== 'fetch' && A.scr(S.h9.x, S.h9.y, S.h9.z); if (hp) { for (const [w, c] of [[7, '#4E331A'], [4, '#A9794A']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(hp.x + (hp.x - f.x) * 0.12, hp.y + (hp.y - f.y - 14) * 0.12); g.lineTo(f.x, f.y + 14); g.stroke(); } } g.translate(f.x, f.y + 14); if (!hp) { g.strokeStyle = '#7A5230'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 2); g.lineTo(34, 46); g.stroke(); } g.rotate(a); g.scale(1, 1 + 0.12 * Math.sin(A.t * 13)); A.text('🔥', 0, -22, { px: 52, stroke: false }); g.restore(); } else { A.seg({ x: f.x, y: f.y + 12 }, { x: f.x + 26 * Math.sin(a), y: f.y - 24 * Math.cos(a) }, 'rgba(255,170,50,.95)', 12); A.disc(f.x, f.y + 6, 7, '#FFE9A0'); } if (Math.abs(S.palm || 0) > 0.3) { if (TNUOT) A.text('✋', f.x + (S.palm > 0 ? 34 : -34), f.y - 12, { px: 40, stroke: false }); else A.rr(f.x + (S.palm > 0 ? 18 : -34), f.y - 30, 16, 44, 8, 'rgba(230,190,150,.85)'); } }
    if (!D.burning) { if (S.flame) { if (TNUOT) A.text('💨', S.flame.x + 4 * Math.sin(A.t * 3), S.flame.y - 34, { px: 64, stroke: false }); else A.seg({ x: S.flame.x, y: S.flame.y }, { x: S.flame.x + 10 * Math.sin(A.t * 3), y: S.flame.y - 60 }, 'rgba(200,200,200,.5)', 3); } S.re = bigBtn(A, A.right().x, A.right().y, '🔥', 'מדליקים שוב'); }
  },
});
