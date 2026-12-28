/* ── build 161 ── h161/act-lishkot5.js — the two chambers and the two layer-3 works of rank 5 in the world (rules and sources:
 * m-lishkot5.js). One continuous act each; the material itself is the interface.
 *  · הפרוכות (the curtain, at the Heichal's west end): RIGHT drags the loose thread out of the tear (too fast: the tear widens a
 *    thread); then a circle drag TWISTS it — the 24 threads, four colours six each, bind back and the thread thickens; the first pass
 *    of the needle ends the twist; the weave: over / under, copying the rows beside it.
 *  · הכרוז (on the duchan's step): tap-and-hold a group = the call; the priests run, the Levites climb, the men stand in rows; B one
 *    missing in each group (tap him: he joins); C the incoming mishmar first, then the outgoing.
 *  · תיקון הדרכים וציון הקברות (the map round Jerusalem): C first which road (the pilgrims' load is seen); tap the living picture — the
 *    grass moves; a sunk grave → tap again: a lime ring; then the pit: pour, tamp with both thumbs, the cart rolls over.
 *  · הצאן: the finger is the shepherd: RIGHT drag = the push, LEFT up / down = the dog holds that side; the bridge, the field, the
 *    junction where the child's own caravan crosses. */
import { clothPatch, woolThread } from '../olam/tnu-pic.js';   // ── bamai-2 ──
import { hangingCurtain } from '../olam/tnu-props.js';   // ── bamai-2 ──
import { GOVA1 } from '../dmuyot/gova.js'; import { nagan } from '../olam/leviim/nagan.js'; import { leviId, mine } from '../olam/leviim/duchan.js';   // ── leviim ──
import { OR } from '../olam/tnu-or.js'; import { land, pothole } from '../olam/tnu-sade.js';   // ── tzevet-10 ──
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { KEVER } from '../olam/simanim.js';   // ── tzevet-4 ── (a heap of stones whitened with lime, not an urn)
import { makeParochet, makeKaroz, makeDrachim, makeTzon, GROUPS, PR } from './m-lishkot5.js';
import { stationAct, S5, FL, kohenMesh, guide, lost, panel, bigBtn, hitBtn } from './kit161.js';

const PC = S5.parochet, KZ = S5.karoz, MP = S5.map, HF = S5.hfloor;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pop = (A, s, bad) => A.pop(A.W / 2, 164, s, bad ? '#FFC0A0' : undefined);
const KINDS4 = ['#3A7BD5', '#8A2A8A', '#D02A2A', '#F2EEE4'];   // (תכלת, ארגמן, תולעת שני, שש)

/* ───────── הפרוכות ───────── */
export const PAROCHET_ACT = stationAct({
  k: 'parochet', walk: 'לשכת הפרוכות · הפרוכת נקרעה',
  stand: { x: PC.x + 4, z: PC.z + 2 }, quiet: { x0: -140, x1: -110, z0: -10, z1: 10 }, fire: 0.05,
  model: (lv, n) => makeParochet({ lv, n }),
  place: () => ({ x: PC.x, y: HF + 4, z: PC.z }),
  cam: () => PC.cam,
  build(A, D, S) { S.k = kohenMesh(A, GOVA1 ? { id: 'naar-kehuna' } : { robe: '#6A5A8A' }); S.k.position.set(PC.x + 3, HF, PC.z + 1.5); S.c = A.box(0.2, 8, 9, A.mat('#5A3A8A'), PC.x, HF + 4, PC.z); if (GOVA1) { S.c.visible = false; const h = hangingCurtain(A.T, 9, 7.4); h.position.set(PC.x, HF + 3.95, PC.z); A.G.add(h); } /* bamai-2: it was one flat purple box */ },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'pull') { f.data = { y: f.y, t: A.t }; return 'pull'; }
    if (D.phase === 'twist') { const c = { x: A.W / 2, y: A.H / 2 + 20 }; f.data = { c, a: Math.atan2(f.y - c.y, f.x - c.x) }; return 'twist'; }
    return null;
  },
  move(f, A, D) {
    if (f.role === 'pull') { const dy = f.y - f.data.y; if (dy <= 0) return; const dt = Math.max(0.016, A.t - f.data.t), d = dy / 320; f.data = { y: f.y, t: A.t }; const r = D.pull(d, d / dt); if (r === 'rip') { A.buzz(40); A.snd('crack'); } }
    if (f.role === 'twist') { const a = Math.atan2(f.y - f.data.c.y, f.x - f.data.c.x); let da = a - f.data.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; f.data.a = a; if (da > 0) { const was = D.strands; D.twist(da / (2 * Math.PI)); if (D.strands !== was) A.buzz(4); } }
  },
  on: { rip(e, A) { pop(A, 'מהר מדי: הקרע התרחב בחוט', 1); }, twist(e, A) { pop(A, 'החוט בחוץ. סובבו אותו: עשרים וארבעה חוטין נקשרים בחזרה'); }, kink(e, A) { pop(A, 'מספיק: החוט מתפתל', 1); }, needle(e, A) { pop(A, e.slack ? 'החוט רפוי מעט: יהיה גל קטן באריג' : 'החוט עבה ומלא. עכשיו אורגים: מעל, מתחת — לפי הדוגמה', e.slack); }, jump(e, A, D, S) { A.buzz(25); A.snd('thud'); S.bad = A.t; pop(A, D.want() === 'o' ? 'החוט קפץ חזרה. כאן הוא עובר מעל' : 'החוט קפץ חזרה. כאן הוא עובר מתחת', 1); }, taut(e, A) { A.snd('ui'); }, row(e, A) { A.snd('chime'); }, whole(e, A, D, S, X) { A.snd('fanfare'); try { X.sparks(PC.x + 0.4, HF + 4, PC.z, 26); } catch (er) { /* */ } pop(A, 'הקרע נסגר. לא רואים איפה היה'); } },
  snapAt: ['twist', 'row'],
  hint(D) { return { pull: 'גררו למטה, לאט: החוט הרופף יוצא מן הקרע', twist: 'סובבו במעגל: החוט מתעבה. ואז "השחילו"', weave: D.lv === 1 ? 'מעל, מתחת, לסירוגין' : 'הדוגמה מתחילה בצבע חלש. המשיכו אותה: מעל / מתחת' }[D.phase] || ''; },
  draw(A, D, S) {
    S.bt = []; const cx = A.W / 2, cy = A.H / 2 + 20;
    // the curtain's piece: rows of the weave in four colours; the tear in the middle
    const cw = Math.min(460, A.W - 260), ch = Math.min(280, A.H - 220), x0 = cx - cw / 2, y0 = cy - ch / 2;
    const W2 = GOVA1 && A.g; if (W2) clothPatch(A.g, x0, y0, cw, ch, D.phase !== 'pull' && D.phase !== 'twist' && D.phase !== 'thread' ? Math.max(0, 1 - D.r / D.rows.length) : 0.75 + 0.4 * D.tear, A.t); else A.rr(x0, y0, cw, ch, 10, 'rgba(70,40,110,.92)', '#E9C46A', 3);   // ── bamai-2 ──
    if (!W2) for (let r = 0; r < 12; r++) A.seg({ x: x0 + 6, y: y0 + 12 + r * (ch - 24) / 11 }, { x: x0 + cw - 6, y: y0 + 12 + r * (ch - 24) / 11 }, KINDS4[r % 4], 3);
    if (D.phase === 'pull') { const len = D.pulled / D.target(); if (W2) { const q = 8 * Math.sin(A.t * 3); woolThread(A.g, [[cx - 6, cy - 6], [cx + 5, cy + 16], [cx - q * 0.5, cy + 40 + len * 90], [cx + q, cy + 46 + len * 180]], 6); } else { A.rr(cx - 30 - 8 * D.tear, cy - 40, 60 + 16 * D.tear, 80, 20, 'rgba(20,10,30,.95)'); A.seg({ x: cx, y: cy }, { x: cx + 8 * Math.sin(A.t * 3), y: cy + 40 + len * 180 }, '#C8B8E8', 4); } }
    if (D.phase === 'twist') { if (!W2) A.rr(cx - 30, cy - 40, 60, 80, 20, 'rgba(20,10,30,.95)'); const n = D.strands; if (W2) { woolThread(A.g, [[cx, cy], [cx + 3 * Math.sin(A.t * 4), cy + 60], [cx, cy + 112]], 3 + n * 0.36); for (let i = n; i < 24; i++) { const a = (i / 24) * 6.2832 + D.turns * 2; woolThread(A.g, [[cx, cy + 112], [cx + 22 * Math.cos(a + 0.5), cy + 118 + 18 * Math.sin(a + 0.5)], [cx + 50 * Math.cos(a), cy + 124 + 40 * Math.sin(a)]], 2, [KINDS4[i % 4]]); } } else for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 + D.turns * 2, rr = i < n ? 10 + (24 - n) * 0.3 : 46; A.seg({ x: cx, y: cy }, { x: cx + rr * Math.cos(a), y: cy + 120 + rr * Math.sin(a) }, KINDS4[i % 4], i < n ? 3 : 1.5); } S.bt = [{ ...bigBtn(A, A.right().x, A.right().y, '🪡', 'השחילו', n >= 18), go: () => D.startWeave() }]; }
    if (lost(A, D) && D.phase === 'pull') guide(A, { x: cx + 30, y: cy - 10 }, { x: cx + 30, y: cy + 110 });
    if (lost(A, D) && D.phase === 'twist' && !A.F.size) { if (D.strands >= 18) guide(A, { x: A.right().x - 30, y: A.right().y + 40 }, A.right()); else { const a = A.t * 2.2; A.hand(cx + 70 * Math.cos(a), cy + 70 * Math.sin(a)); } }
    if (D.phase === 'weave') {
      /* (bodkim 17: the row beside is moved by one step, so a child who copied it was wrong: the start of each row is shown pale) */
      const pale = (r, c) => D.lv === 1 || (r === D.r && (c < 3 || (D.lv === 3 && (c < 4 || (r === 1 && c < 8))))), sh = S.bad && A.t - S.bad < 0.45 ? 5 * Math.sin((A.t - S.bad) * 50) : 0;
      const rows = D.rows, cs = Math.min(36, (cw - 40) / rows[0].length);
      rows.forEach((row, r) => row.forEach((ou, c) => { const x = x0 + 20 + c * cs + (r === D.r && c === D.c ? sh : 0), y = cy - 50 + r * 44; const done = r < D.r || (r === D.r && c < D.c); const ref = D.lv > 1 && r !== D.r; if (W2) { const g = A.g, on = ou === 'o' && (done || ref || pale(r, c)); g.save(); g.fillStyle = 'rgba(14,8,20,.55)'; g.fillRect(x - 2, y - 7, cs, 44); const V = () => { g.fillStyle = '#5C2A6E'; g.beginPath(); g.roundRect(x + cs * 0.28, y - 7, cs * 0.4, 44, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + cs * 0.36, y - 7, 3, 44); }, H = (al) => { g.globalAlpha = al; g.fillStyle = KINDS4[(r + 3) % 4]; g.beginPath(); g.roundRect(x - 2, y + 5, cs, 19, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.4; for (let k = 3; k < cs; k += 7) { g.beginPath(); g.moveTo(x + k - 5, y + 23); g.lineTo(x + k, y + 6); g.stroke(); } g.globalAlpha = 1; }; if (on) { V(); H(done || ref ? 1 : 0.5); } else { if (done || ref || pale(r, c)) H(done || ref ? 0.9 : 0.35); V(); } if (r === D.r && c === D.c) { g.strokeStyle = sh ? '#FF5A4A' : '#FFD24A'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 3, y - 9, cs + 2, 48, 8); g.stroke(); } g.restore(); return; } A.rr(x, y, cs - 4, 30, 6, ou === 'o' && (done || ref || pale(r, c)) ? '#E9D8A8' : 'rgba(30,20,40,.8)', r === D.r && c === D.c ? '#FFD24A' : '#5A4A6A', r === D.r && c === D.c ? 3 : 1); }));
      S.bt = [{ ...bigBtn(A, A.right().x, A.right().y, '⬆', 'מעל'), go: () => D.pass('o') }, { ...bigBtn(A, A.left().x, A.left().y, '⬇', 'מתחת'), go: () => D.pass('u') }]; if (lost(A, D) && (D.lv > 1 || D.c < 3)) { const b = D.want() === 'o' ? A.right() : A.left(); guide(A, { x: b.x - 26, y: b.y + 40 }, b); }
    }
  },
});

/* ───────── הכרוז ───────── */
const G_NM = { kohanim: 'כהנים לעבודתכם', leviim: 'לויים לדוכנכם', israel: 'ישראל למעמדכם', yotzim: 'המשמרת היוצאת' };
const G_IC = { kohanim: '👨‍🦲', leviim: '🎶', israel: '🧔', yotzim: '🚶' };
// ── tzevet-9 ── the court itself answers him: six of each, standing about at first, and at their call each walks to his own post (they were faces in boxes)
const KZ7 = { cam: GOVA1 ? { eye: [-20.8, FL + 7.4, 16.5], aim: [-9.8, FL + 1.7, -2.5] } : { eye: [-20.5, FL + 11.5, 25], aim: [-9.5, FL + 1, -3] },
  kohanim: { from: [-17, -7], to: (i) => [-20.6, -2 - i * 2.2, -Math.PI / 2], id: (i) => ['kohen-shura', 'naar-zakan-kehuna', 'kohen-tzair-kehe'][i % 3] },
  leviim: { from: [-13, -16], to: (i) => (GOVA1 ? [i % 2 ? -10.34 : -10.62, -23 + i * 2.1, -Math.PI / 2] : [-8.6, -23 + i * 2.3, -Math.PI / 2]), id: (i) => (GOVA1 ? leviId(i) : ['levi-meshorer', 'levi-shoer'][i % 2]) },
  israel: { from: [-6, 9], to: (i) => [-3.2 - (i % 2) * 2, 8.4 + i * 1.7, -Math.PI / 2], id: (i) => ['ole-regel', 'ole-regel-kehe', 'ole-regel-zaken'][i % 3] },
  yotzim: { from: [-14, 5], to: (i) => [2 + i * 1.8, i % 2 ? 1.1 : -1.1, Math.PI / 2], id: (i) => ['naar-zakan-kehuna', 'kohen-shura'][i % 2] } };
function feet7(A, x, z) { try { const y = A.ground(x, z); if (Number.isFinite(y) && Math.abs(y - FL) < 7) return y; } catch (e) { /* */ } return FL; }
const kzBox = (A, D) => { const L = D.lv === 3 ? [...GROUPS, 'yotzim'] : GROUPS; if (TNUOT) { const w7 = Math.min(170, (A.W - 60) / L.length - 12); return L.map((g, i) => ({ g, x: A.W / 2 + (i - (L.length - 1) / 2) * (w7 + 12) - w7 / 2, y: A.H - 92, w: w7, h: 62 })); } const w = Math.min(190, (A.W - 80) / L.length - 14); return L.map((g, i) => ({ g, x: A.W / 2 + (i - (L.length - 1) / 2) * (w + 14) - w / 2, y: A.H / 2 - 40, w, h: 150 })); };
export const KAROZ_ACT = stationAct({
  k: 'karoz', walk: 'הכרוז · על מעלת הדוכן',
  stand: { x: KZ.at.x, z: KZ.at.z }, quiet: { x0: -45, x1: 5, z0: -25, z1: 25 },
  model: (lv, n) => makeKaroz({ lv, n }),
  place: () => ({ x: KZ.at.x, y: KZ.at.y + 2, z: KZ.at.z }),
  cam: () => (TNUOT ? KZ7.cam : KZ.cam),
  build(A, D, S) {
    S.k = kohenMesh(A, { robe: '#3A6A8A', id: TNUOT ? 'levi-shoer' : undefined }); S.k.position.set(KZ.at.x, FL, KZ.at.z); S.ans = {}; if (!TNUOT) return;
    S.k.rotation.y = -Math.PI / 2; S.k.position.y = feet7(A, KZ.at.x, KZ.at.z); S.men = []; if (GOVA1) mine('duchan', A.G);   // ── leviim ── (the platform is empty until he calls them)
   
    for (const g of D.lv === 3 ? [...GROUPS, 'yotzim'] : GROUPS) for (let i = 0; i < 6; i++) { const G = KZ7[g], a = i * 1.047 + 0.4, k = kohenMesh(A, { id: G.id(i) }), x = G.from[0] + 2 * Math.cos(a) * (0.75 + 0.25 * (i % 2)), z = G.from[1] + 2.3 * Math.sin(a); k.position.set(x, feet7(A, x, z), z); k.rotation.y = Math.atan2(G.from[0] - x, G.from[1] - z); k.userData.own7 = true; k.userData.dmutAct = i % 3 ? 'idle' : 'greet'; S.men.push({ k, g, i, wait: 0.15 + 0.22 * ((i * 5) % 6), v: 3 + 0.35 * ((i * 7) % 4) }); }
  },
  frame(dt, A, D, S) {
    if (S.men) { const c = A.has('call'); S.k.userData.own7 = true; S.k.userData.dmutAct = c && !GOVA1 ? 'signal' : 'idle';
      if (GOVA1) {   /* (both hands round his mouth, a breath and the chest goes back before the call) */
        if (!S.H9) { S.H9 = { R: S.k.position.clone(), L: S.k.position.clone() }; S.u9 = 0; S.k.userData.dmutReach = () => (S.u9 > 0.05 ? S.H9 : null); }
        S.u9 += ((c ? 1 : 0) - S.u9) * Math.min(1, dt * 7); const p9 = S.k.position, q9 = S.k.rotation.y, s9 = Math.sin(q9), c9 = Math.cos(q9), f9 = 0.42 + 0.03 * Math.sin(A.t * 11) * S.u9, h9 = 1.6 + 1.2 * S.u9;
        S.H9.R.set(p9.x + s9 * f9 - c9 * 0.24, p9.y + h9, p9.z + c9 * f9 + s9 * 0.24); S.H9.L.set(p9.x + s9 * f9 + c9 * 0.24, p9.y + h9, p9.z + c9 * f9 - s9 * 0.24);
      }
      for (const m of S.men) { const gone = D.calls.indexOf(m.g) >= 0 && D.calls.indexOf(m.g) < D.ci; if (!gone) continue; if ((m.wait -= dt) > 0) continue; const [tx, tz, ty] = KZ7[m.g].to(m.i), p = m.k.position, dx = tx - p.x, dz = tz - p.z, L = Math.hypot(dx, dz); if (L > 0.12) { const s = Math.min(L, m.v * dt); p.x += dx / L * s; p.z += dz / L * s; p.y = feet7(A, p.x, p.z); m.k.rotation.y = Math.atan2(dx, dz); m.k.userData.dmutAct = null; } else { m.k.rotation.y += (ty - m.k.rotation.y) * Math.min(1, dt * 5); if (GOVA1 && m.g === 'leviim') { if (!m.q9) m.q9 = nagan(m.k, ['kinor', 'shir', 'nevel', 'kinor', 'metziltayim', 'shir'][m.i], { seed: m.i + 9 }); if (m.q9) m.q9.song = true; } else m.k.userData.dmutAct = m.g === 'leviim' ? (m.i % 2 ? 'bless' : 'idle') : m.i % 3 === 1 ? 'greet' : 'idle'; } } }
    const f = A.has('call'); if (f && f.data) { f.data.h += dt; if (f.data.h > 0.45 && !f.data.sent) { f.data.sent = 1; const r = D.call(f.data.g); A.snd(r === 'wrong' ? 'thud' : 'bell'); } } for (const g of Object.keys(S.ans)) S.ans[g] = Math.min(1, S.ans[g] + dt * 0.8); },
  claim(f, A, D, S) {
    const B = kzBox(A, D);
    for (const b of B) { if (D.missing[b.g] != null && Math.hypot(f.x - (b.x + b.w + 6), f.y - (TNUOT ? b.y - 26 : b.y + b.h + 20)) < 30) { D.fetch(b.g); A.snd('pop'); return null; } }
    const b = B.find((q) => f.x >= q.x && f.x <= q.x + q.w && f.y >= q.y && f.y <= q.y + q.h); if (!b) return null; f.data = { g: b.g, h: 0 }; return 'call';
  },
  on: { order(e, A) { pop(A, `קודם: ${G_NM[e.want]}`, 1); A.buzz(30); }, part(e, A, D, S) { S.ans[e.g] = 0; pop(A, 'רק חלק זז: מישהו חסר בקבוצה', 1); }, answer(e, A, D, S) { S.ans[e.g] = 0; A.buzz(15); }, join(e, A) { A.snd('ui'); }, fever(e, A, D, S, X) { A.snd('fanfare'); try { X.sparks(-20, FL + 4, 0, 40); } catch (er) { /* */ } pop(A, 'שלוש קריאות — וכל העזרה מסתדרת!'); } },
  hint(D) { return `החזיקו על: ${G_NM[D.now()] || ''}${D.lv >= 2 ? ' · חסר מישהו? הקישו עליו' : ''}`; },
  draw(A, D, S) {
    if (lost(A, D) && D.now() && !A.F.size) { const b = kzBox(A, D).find((q) => q.g === D.now()); if (b && D.missing[b.g] != null) guide(A, { x: b.x + b.w - 30, y: b.y + 14 }, { x: b.x + b.w + 6, y: b.y - 22 }); else if (b) guide(A, { x: b.x + b.w / 2 - 24, y: b.y + b.h }, { x: b.x + b.w / 2, y: b.y + b.h - 14 }); }
    kzBox(A, D).forEach((b) => {
      const done = D.calls.indexOf(b.g) < D.ci, a = S.ans[b.g] == null ? 0 : S.ans[b.g], hold = A.has('call');
      A.rr(b.x, b.y, b.w, b.h, 16, done ? 'rgba(60,90,60,.75)' : 'rgba(40,30,60,.75)', hold && hold.data && hold.data.g === b.g ? '#FFD24A' : '#8A7A9A', 3);
      if (TNUOT) { A.text(G_NM[b.g], b.x + b.w / 2, b.y + b.h / 2, { px: 15 }); if (D.missing[b.g] != null) A.text(G_IC[b.g], b.x + b.w + 6, b.y - 26 + 3 * Math.sin(A.t * 3), { px: 30, stroke: false }); return; }
      A.text(G_NM[b.g], b.x + b.w / 2, b.y + 18, { px: 13 });
      for (let i = 0; i < 6; i++) { let x = b.x + 22 + (i % 3) * (b.w - 44) / 2, y = b.y + 60 + Math.floor(i / 3) * 44; if (done && a > 0) { if (b.g === 'kohanim') x += (i % 2 ? 1 : -1) * 40 * a; if (b.g === 'leviim') y -= 30 * a; if (b.g === 'israel') { x = b.x + 22 + (i % 3) * (b.w - 44) / 2; y = b.y + 60 + Math.floor(i / 3) * 34; } if (b.g === 'yotzim') x += 60 * a; } A.text(G_IC[b.g], x, y, { px: 22, stroke: false }); }
      if (D.missing[b.g] != null) A.text(G_IC[b.g], b.x + b.w + 6, b.y + b.h + 20 + 3 * Math.sin(A.t * 3), { px: 22, stroke: false });
    });
  },
});

/* ───────── תיקון הדרכים וציון הקברות ───────── */
const drSpots = (A, D) => D.spots.map((s, i) => ({ x: A.W / 2 + (i - (D.spots.length - 1) / 2) * Math.min(150, (A.W - 120) / D.spots.length), y: A.H / 2 + (i % 2 ? 30 : -20) }));
/** the pilgrims' cart comes from the right and passes over the mended place (bodkim 17: it was told and never seen); a patch that is not level throws it a little */
function cartOver(A, y, t, level) {
  const g = A.g, x = A.W + 90 - t * (A.W + 260) / 2.6, over = Math.max(0, 1 - Math.abs(x - A.W / 2) / 90), b = -Math.abs(level) * 90 * over - (Math.abs(level) > 0.06 ? 5 * over * Math.abs(Math.sin(t * 22)) : 0), r = 20;
  g.save(); g.translate(x, y + b); g.rotate(level > 0.06 ? 0.08 * Math.sin(t * 9) * over : 0);
  g.lineWidth = 5; g.strokeStyle = '#6B4524'; g.beginPath(); g.moveTo(-46, -26); g.lineTo(-96, -34); g.stroke();
  g.fillStyle = '#9A6B3C'; g.fillRect(-48, -44, 104, 18); g.fillStyle = '#7A5029'; for (let i = 0; i < 6; i++) g.fillRect(-46 + i * 19, -62, 6, 20); g.fillRect(-48, -64, 104, 6);
  g.fillStyle = '#D9B56A'; g.beginPath(); g.ellipse(-20, -58, 20, 13, 0, 0, 7); g.fill(); g.fillStyle = '#B85A3A'; g.beginPath(); g.ellipse(24, -58, 18, 14, 0, 0, 7); g.fill();
  for (const wx of [-26, 34]) { g.save(); g.translate(wx, -r); g.rotate(-t * 9); g.lineWidth = 6; g.strokeStyle = '#4A2F18'; g.beginPath(); g.arc(0, 0, r - 3, 0, 7); g.stroke(); g.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(0, 0); g.lineTo((r - 4) * Math.cos(a), (r - 4) * Math.sin(a)); g.stroke(); } g.restore(); }
  g.restore(); facing(A, '🫏', x - 128, y - 32 + 2 * Math.sin(t * 14), 76); A.text('🧔', x + 100, y - 34 + 2 * Math.sin(t * 9), { px: 64, stroke: false });
}
/** a beast's picture looks to the right; this one walks to the left */
function facing(A, k, x, y, px) { const g = A.g; g.save(); g.translate(x, 0); g.scale(-1, 1); A.text(k, 0, y, { px, stroke: false }); g.restore(); }
export const DRACHIM_ACT = stationAct({
  k: 'drachim', walk: 'תיקון הדרכים · חמישה עשר באדר',
  stand: { x: 40, z: 40 }, quiet: false,
  model: (lv, n) => makeDrachim({ lv, n }),
  place: () => ({ x: 0, y: FL, z: 0 }),
  cam: () => MP.cam,
  frame(dt, A, D, S) { if (S.cart && A.t - S.cart > 2.5 && D.phase === 'pit' && !D.done) D.cart(); },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'choose') { [0, 1, 2].forEach((i) => { const y = 150 + i * 70; if (f.y > y - 26 && f.y < y + 26) { D.choose(i); A.snd('ui'); } }); return null; }
    if (D.phase === 'graves') { const P = drSpots(A, D); P.forEach((p, i) => { if (Math.hypot(f.x - p.x, f.y - p.y) < 48) { const s = D.spots[i]; if (!s.seen) D.look(i); else if (!s.lime) { const r = D.mark(i); A.snd(r === 'ok' ? 'chime' : 'thud'); } } }); return null; }
    return null;
  },
  on: { busy(e, A) { pop(A, 'זו הדרך שעולי הרגל באמת הולכים בה'); }, quiet(e, A) { pop(A, 'בדרך הזו כמעט אין עולים', 1); }, grass(e, A) { A.snd('ui'); }, ring(e, A) { A.buzz(10); }, stones(e, A) { pop(A, 'ערימת אבנים: לא קבר. הסיד הלך לחינם', 1); }, noLime(e, A) { pop(A, 'נגמר הסיד', 1); }, moreLime(e, A) { pop(A, 'הביאו עוד סיד: יש עוד קבר בלי סימן'); }, pit(e, A) { pop(A, 'עכשיו הבור בדרך: שפכו חצץ והדקו בשני האגודלים'); }, thump(e, A) { A.buzz(12); }, smooth(e, A) { A.snd('fanfare'); pop(A, 'העגלה עוברת חלק'); }, bump(e, A) { pop(A, 'העגלה קופצת', 1); } },
  hint(D) { return { choose: 'איזו דרך קודם? מספר העולים נראה במפה', graves: 'הקישו: העשב זז · קבר — הקישו שוב: סיד', pit: D.fit() ? 'הבור ישר. הקישו על העגלה' : D.level < 0 ? 'ימין: שפכו חצץ עד שהבור מלא' : 'שמאל: הדקו עד שהדרך ישרה' }[D.phase] || ''; },
  draw(A, D, S) {
    S.bt = [];
    if (OR && D.phase === 'choose') land(A, 'dr3', (h) => { h.meadow(3); for (let i = 0; i < 3; i++) { const y = 150 + i * 70; h.road([[-20, y + 6], [A.W * 0.25, y - 5], [A.W * 0.5, y + 5], [A.W * 0.75, y - 5], [A.W + 20, y + 4]], 42, i * 40); } });
    if (D.phase === 'choose') D.loads.forEach((l, i) => { const y = 150 + i * 70; if (!OR) A.rr(120, y - 20, A.W - 240, 40, 20, 'rgba(180,160,120,.8)', '#8A6A3A', 2); for (let j = 0; j < l; j++) A.text('🚶', 150 + ((j * 47 + A.t * 30) % (A.W - 300)), y, { px: 16, stroke: false }); });
    if (D.phase === 'graves') { if (OR) land(A, 'dr4', (h) => { h.meadow(8); h.road([[-20, A.H * 0.84], [A.W * 0.3, A.H * 0.8], [A.W * 0.6, A.H * 0.86], [A.W + 20, A.H * 0.8]], 74, 5); }); else A.rr(60, 150, A.W - 120, A.H - 300, 20, 'rgba(90,130,70,.55)', '#6A8A4A', 2); drSpots(A, D).forEach((p, i) => { const s = D.spots[i]; A.text(s.g ? (s.seen ? KEVER : '🌿') : (s.seen ? '🪨' : '🌿'), p.x + (s.seen ? 0 : 3 * Math.sin(A.t * 2 + i)), p.y, { px: 34, stroke: false }); if (s.seen) A.text(s.sign, p.x, p.y + 40, { px: 12 }); if (s.lime) A.disc(p.x, p.y, 40, 'rgba(0,0,0,0)', '#FFFFFF', 5); }); if (lost(A, D)) { const i = D.unmarked(), p = drSpots(A, D)[i]; if (p) guide(A, { x: p.x - 30, y: p.y + 44 }, p); } A.text(`סיד: ${'⚪'.repeat(D.lime)}`, A.W - 140, 130, { px: 14 }); S.bt = [{ ...bigBtn(A, A.W / 2, A.H - 80, '✔', 'סיימתי', true, 34), go: () => { if (D.unmarked() < 0) D.closeGraves(); else { A.buzz(25); S.lost9 = A.t; pop(A, 'עוד לא: יש קבר בלי סיד. חפשו היכן העשב זז', 1); } } }]; }
    if (D.phase === 'pit') {
      const y = A.H / 2; if (OR) land(A, 'dr5', (h) => h.cut(y - 10)); else A.rr(80, y - 10, A.W - 160, 20, 6, 'rgba(160,140,110,.9)'); const dep = Math.abs(D.level) * 60 + 2;
      if (OR) pothole(A, A.W / 2, y - 6, 190, D.level); else if (D.level < 0) A.rr(A.W / 2 - 80, y - 10, 160, dep + 10, 6, 'rgba(40,30,20,.9)'); else A.rr(A.W / 2 - 80, y - 10 - dep, 160, dep + 10, 6, 'rgba(150,130,100,.95)');
      if (lost(A, D)) { const b = Math.abs(D.level) < 0.08 ? { x: A.W / 2 + 130, y: A.H - 80 } : D.level < 0 ? A.right() : A.left(); guide(A, { x: b.x - 26, y: b.y + 40 }, b); }
      S.bt = [{ ...bigBtn(A, A.right().x, A.right().y, '🪨', 'חצץ'), go: () => D.pour(0.12) }, { ...bigBtn(A, A.left().x, A.left().y, '👊', 'הדקו'), go: () => D.tamp() }, { ...bigBtn(A, A.W / 2 + 130, A.H - 80, '🛒', 'העגלה', D.fit(), 34), go: () => { if (D.fit()) { S.cart = A.t; A.snd('swoosh'); } else { A.buzz(25); pop(A, D.level < 0 ? 'העגלה תיפול: הבור עוד לא מלא' : 'יש כאן גבעה: הדקו עוד', 1); } } }];
      if (S.cart) { S.bt = []; cartOver(A, y - 14, A.t - S.cart, D.level); }
    }
  },
});

/* ───────── הצאן ───────── */
export const TZON_ACT = stationAct({
  k: 'tzon', walk: 'הצאן · מן השדה לשער הצאן',
  stand: { x: MP.sheepGate.x, z: MP.sheepGate.z }, quiet: false,
  model: (lv, n) => makeTzon({ lv, n }),
  place: () => ({ x: MP.sheepGate.x, y: FL, z: MP.sheepGate.z }),
  cam: () => MP.cam,
  frame(dt, A, D, S) { const r = A.has('push'), l = A.has('dog'); S.push = r ? clamp((r.x0 - r.x) / (A.W * 0.3), 0, 1) : 0; S.dog = l ? (l.y < l.y0 - 30 ? 1 : l.y > l.y0 + 30 ? -1 : 0) : 0; const q = D.step(dt, S.push, S.dog); if (q === 'jam') A.buzz(30); },
  claim(f, A) { return f.x > A.W / 2 ? 'push' : 'dog'; },
  on: { bolt(e, A) { A.snd('thud'); A.buzz(40); pop(A, 'מהר מדי: העדר התפזר. הכלב מחזיר את הטלה', 1); }, grain(e, A) { pop(A, 'הטלאים אוכלים מן השדה: הכלב — לצד הזה', 1); }, jam(e, A) { pop(A, 'על הגשר בשניים: העדר צריך להיות צפוף', 1); }, caravan(e, A) { A.snd('bell'); pop(A, 'השיירה שלכם חוצה את הצומת: חכו'); }, passed(e, A) { pop(A, 'השיירה עברה'); }, gate(e, A, D, S, X) { A.snd('fanfare'); pop(A, `${e.n} טלאים בשער הצאן`); } },
  hint(D) { const z = D.zone(); return z === 'field' ? 'שדה תבואה: שמאל למעלה — הכלב לצד הזה' : z === 'bridge' ? 'הגשר: לאט, והעדר צפוף' : D.caravan === 'crossing' ? 'השיירה חוצה: עצרו' : 'ימין גורר שמאלה: דוחפים. לאט = כולם יחד'; },
  draw(A, D, S) {
    const x0 = A.W - (OR ? 190 : 100), x1 = 100, y = A.H / 2 + 20, X = (u) => x0 + (x1 - x0) * u;
    if (OR) land(A, 'tz' + D.lv, (h) => { h.meadow(12); if (D.lv >= 2) h.wadi((X(0.55) + X(0.65)) / 2, Math.abs(X(0.65) - X(0.55)) * 0.62); if (D.lv === 3) h.roadV(X(0.76), -20, A.H + 20, 50); h.road([[-20, y + 3], [A.W * 0.3, y - 3], [A.W * 0.6, y + 3], [A.W + 20, y]], 128, 3); h.terrace(A.W * 0.14, y - 180, A.W * 0.35, y - 190, 8, 1); h.terrace(A.W * 0.48, y - 176, A.W * 0.7, y - 190, 8, 3); h.terrace(A.W * 0.52, y + 168, A.W + 10, y + 150, 8, 5); const OL = [[0.24, -210, 30], [0.34, -236, 34], [0.5, -226, 30], [0.62, 232, 34], [0.76, 214, 30], [0.9, 240, 36], [0.32, 236, 32], [0.2, 170, 27], [0.86, -196, 33], [0.97, -236, 30], [0.72, -250, 31], [0.5, 290, 33]]; h.trees = () => OL.map(([u, d, q], k) => [u * A.W, y + d, q * 1.4, k]).filter(([a, b]) => b > 0 && b < A.H + 60).sort((p, q) => p[1] - q[1]).forEach((o) => h.olive(...o)); if (D.lv >= 2) { h.wheat(Math.min(X(0.3), X(0.45)), y - 150, Math.abs(X(0.45) - X(0.3)), 96); h.bridge(Math.min(X(0.55), X(0.65)), y - 68, Math.abs(X(0.65) - X(0.55)), 136); } h.trees(); h.cityGate(66, y, 128); });
    else A.seg({ x: x0, y }, { x: x1, y }, 'rgba(190,170,130,.9)', 60);
    if (D.lv >= 2 && OR) A.text('גשר', (X(0.55) + X(0.65)) / 2, y + 64, { px: 12 });
    if (D.lv >= 2 && !OR) { A.rr(X(0.3), y - 110, X(0.45) - X(0.3), 70, 10, 'rgba(220,190,80,.7)'); A.text('🌾', (X(0.3) + X(0.45)) / 2, y - 76, { px: 24, stroke: false }); A.rr(X(0.55), y - 32, X(0.65) - X(0.55), 64, 6, 'rgba(120,90,60,.95)', '#5A4030', 2); A.text('גשר', (X(0.55) + X(0.65)) / 2, y + 48, { px: 12 }); }
    if (D.lv === 3) { if (!OR) A.seg({ x: X(0.76), y: y - 140 }, { x: X(0.76), y: y + 140 }, 'rgba(170,150,110,.9)', 40); if (D.caravan === 'crossing' || D.caravan === 'coming') { const cy = D.caravan === 'crossing' ? y - 140 + 280 * Math.min(1, D.cross / 3) : y - 150; A.text('🫏🪵', X(0.76), cy, { px: 24, stroke: false }); } }
    if (lost(A, D) && D.at < 0.25) guide(A, { x: A.W - 90, y: A.H - 40 }, { x: A.W - 190, y: A.H - 40 });
    if (OR) A.text('שער הצאן', x1 + 26, y - 160, { px: 15 }); else A.text('🚪 שער הצאן', x1, y - 50, { px: 14 });
    const cx = X(D.at), sp = 18 + 50 * D.spread;
    if (OR) {   // ── tzevet-10 ── (a flock the size of an ant on a bare green sheet)
      const L = [], q = 34 + 52 * D.spread, mv = S.push > 0.05 ? 1 : 0, dog = S.dog === 1 ? -q - 46 : S.dog === -1 ? q + 46 : q + 40;
      for (let i = 0; i < D.left; i++) { const a = i * 2.4, w = q * Math.sqrt((i + 1) / D.left); L.push([y + w * Math.sin(a) * 0.62 + mv * 2.2 * Math.sin(A.t * 9 + i * 1.9), cx + 14 + w * Math.cos(a) * 1.15, '🐑', 38]); }
      L.push([y + 4 + mv * 1.6 * Math.sin(A.t * 7), cx + q * 1.15 + 62, '🧑‍🌾', 66], [y + dog + mv * 2 * Math.sin(A.t * 11), cx + 8, '🐕', 40]);
      for (const [b, a, k, px] of L.sort((u, v) => u[0] - v[0])) { A.g.fillStyle = 'rgba(40,28,10,.28)'; A.g.beginPath(); A.g.ellipse(a + 4, b + px * 0.42, px * 0.44, px * 0.13, 0, 0, 7); A.g.fill(); if (k === '🧑‍🌾') A.text(k, a, b, { px, stroke: false }); else facing(A, k, a, b, px); }
      return;
    }
    for (let i = 0; i < D.left; i++) { const a = i * 2.4, r = sp * Math.sqrt((i + 1) / D.left); A.text('🐑', cx + 10 + r * Math.cos(a) * 0.8, y + r * Math.sin(a) * 0.6, { px: 16, stroke: false }); }
    A.text('🧑‍🌾', cx + sp + 40, y, { px: 24, stroke: false }); A.text('🐕', cx, y + (S.dog === 1 ? -sp - 30 : S.dog === -1 ? sp + 30 : sp + 30), { px: 20, stroke: false });
  },
});
export { PR };
