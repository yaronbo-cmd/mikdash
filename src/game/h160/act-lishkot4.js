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
import { stationAct, S4, FL, kohenMesh, panel, bigBtn, hitBtn } from './kit160.js';
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-8 ──
import { tableMesh } from '../olam/tnu-props.js';

const LC = S4.lechem, BN = S4.benachiya, NL = S4.neilah, MY = S4.mayim;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shelfOf = (X) => { try { return X.M.st.shelf || {}; } catch (e) { return {}; } };

/* ───────── לחם הפנים ───────── */
export const LECHEM_ACT = stationAct({
  k: 'lechem', walk: 'לשכת לחם הפנים · בית גרמו', quiet: false,
  stand: { x: LC.door.x + 3, z: LC.door.z + 4 },
  model: (lv, n) => makeLechem({ lv, n }),
  place: () => ({ x: LC.door.x, y: FL + 2, z: LC.door.z }),
  cam: () => LC.cam,
  build(A, D, S) { S.k = kohenMesh(A, { robe: '#EDE3C8' }); S.k.position.set(LC.door.x + 1.5, FL, LC.door.z + 1.5); if (TNUOT) { const t = tableMesh(A.T, 4, 2, 1.35); t.position.set(LC.door.x - 1, FL, LC.door.z + 2); A.G.add(t); } else A.box(4, 1, 2, A.mat('#8A6A4A'), LC.door.x - 1, FL + 0.5, LC.door.z + 2); },
  frame(dt, A, D) { D.time(dt); for (const [r, s] of [['wl', 0], ['wr', 1]]) { const f = A.has(r); if (f) D.raise(s, f.data.h0 + (f.y0 - f.y) / 220); } for (const [r, s] of [['hl', 0], ['hr', 1]]) { const f = A.has(r); if (f) D.hornUp(s, f.data.h0 + (f.y0 - f.y) / 220); } },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'mold') { const left = f.x < A.W / 2, horn = D.lv === 3 && f.y < A.H / 2; const side = left ? 0 : 1; f.data = { h0: horn ? D.horns[side] : D.wall[side] }; return (horn ? 'h' : 'w') + (left ? 'l' : 'r'); }
    if (D.phase === 'rada') { f.data = { t0: A.t }; return f.x < A.W / 2 ? 'rl' : 'rr'; }
    if (D.phase === 'oven') { const cx = A.W / 2, cy = A.H / 2 + 20; if (D.lv > 1 && Math.abs(f.y - cy - 22) < 40 && Math.abs(f.x - cx) < 140) return 'loaf'; return 'peel'; }
    return null;
  },
  up(f, A, D, S) {
    if (f.role === 'loaf' && Math.abs(f.x - f.x0) > 60) D.swap();
    if (f.role === 'peel' && f.x - f.x0 > 80) D.takeOut();
    if (f.role === 'rl' || f.role === 'rr') { const v = Math.max(0, f.x0 - f.x) / Math.max(0.05, A.t - f.data.t0) / 600; S.rv = S.rv || {}; S.rv[f.role] = v; if (S.rv.rl != null && S.rv.rr != null) { D.rada(S.rv.rl, S.rv.rr); S.rv = null; } else A.pop(A.W / 2, 164, 'שני האגודלים יחד!'); }
  },
  on: { mold(e, A) { A.snd(e.d <= LP.TOL ? 'chime' : 'thud'); }, low(e, A) { A.pop(A.W / 2, 164, 'הקירות נמוכים מדי', '#FFC0A0'); }, swap(e, A) { A.snd('pop'); }, raw(e, A) { A.pop(A.W / 2, 164, 'עוד לא: הלחם עוד לבן'); }, baked(e, A) { A.pop(A.W / 2, 164, e.ok ? 'אפוי שווה' : 'צד אחד שחום מדי', e.ok ? '#FFE9A0' : '#FFC0A0'); }, crack(e, A) { A.snd('crack'); A.buzz(60); A.pop(A.W / 2, 164, 'האגודלים לא יחד: הלחם נסדק', '#FFC0A0'); }, whole(e, A) { A.snd('starPop'); }, table(e, A, D, S, X) { try { X.play('fanfare'); X.sparks(LC.door.x, FL + 2, LC.door.z, 24); } catch (er) { /* */ } } },
  hint(D) { return { mold: D.lv === 3 ? 'שני האגודלים מרימים את דפנות הטפוס (למטה) ואת הקרנות (למעלה), שווה. ואז "אפו"' : 'שני האגודלים מרימים את שתי הדפנות, שווה. ואז "אפו"', oven: D.lv === 1 ? 'הסתכלו בפתח התנור: כששני הלחמים זהובים, החליקו ימינה ורודים' : 'צד אחד של התנור חם יותר: גררו לחם למקום חברו כשצריך. כששניהם זהובים, החליקו ימינה', rada: 'רודים: שני האגודלים מחליקים שמאלה יחד, באותה מהירות' }[D.phase] || ''; },
  draw(A, D, S) {
    S.bt = []; const cx = A.W / 2, cy = A.H / 2 + 20;
    A.text(`זוג ${D.pi + 1} מתוך ${D.pairs}`, cx, 140, { px: 16 });
    if (D.phase === 'mold') { const h = 150; [0, 1].forEach((s) => { const x = cx + (s ? 90 : -110); A.rr(x, cy + 60 - h * D.wall[s], 20, h * D.wall[s], 6, '#C9A23A', '#8A6A2A', 2); if (D.lv === 3) A.rr(x + (s ? 0 : 10), cy + 60 - h * D.wall[s] - 40 * D.horns[s], 10, 40 * D.horns[s], 4, '#E9C46A'); }); A.rr(cx - 90, cy + 40, 180, 20, 8, '#D9B878'); A.seg({ x: cx - 130, y: cy + 60 - h * 0.6 }, { x: cx + 130, y: cy + 60 - h * 0.6 }, 'rgba(255,255,255,.4)', 2, [6, 6]); S.bt = [{ ...bigBtn(A, cx, A.H - 70, '🔥', 'אפו', Math.min(...D.wall) >= 0.6, 36), go: () => D.setMold() }]; }
    if (D.phase === 'oven') {   // (rule 67 r1: no bar and no window: the colour through the oven's mouth; waiting never burns)
      A.rr(cx - 170, cy - 70, 340, 170, 80, '#3A2418', '#8A5A3A', 6); A.rr(cx - 150, cy - 40, 300, 120, 60, `rgba(255,${120 + 40 * Math.sin(A.t * 3) | 0},40,.35)`);
      if (D.lv > 1) A.text('🔥 חם', cx - 90, cy - 54, { px: 13 });
      for (let i = 0; i < 2; i++) { const k = Math.min(1, D.b[i] / 1.1), x = cx + (D.at[i] ? 70 : -70); A.rr(x - 55, cy, 110, 44, 16, `rgb(${235 - 25 * k | 0},${225 - 85 * k | 0},${190 - 140 * k | 0})`, D.gold(i) ? '#FFD24A' : 'rgba(80,50,20,.6)', D.gold(i) ? 4 : 2); }
    }
    if (D.phase === 'rada') { A.text('⟵ 🍞 ⟵', cx, cy, { px: 40, stroke: false }); A.button(A.left().x, A.left().y, 40, '👍'); A.button(A.right().x, A.right().y, 40, '👍'); }
  },
});

/* ───────── בן אחיה ───────── */
export const BENACHIYA_ACT = stationAct({
  k: 'benachiya', walk: 'בן אחיה · היין הנכון', quiet: false,
  stand: { x: BN.door.x + 3, z: BN.door.z + 4 },
  model: (lv, n, X) => makeBenachiya({ lv, n, shelf: shelfOf(X) }),
  place: () => ({ x: BN.door.x, y: FL + 2, z: BN.door.z }),
  cam: () => BN.cam,
  build(A, D, S) { S.k = kohenMesh(A, { robe: '#8A7A5A' }); S.k.position.set(BN.door.x + 1.5, FL, BN.door.z + 1.5); },
  frame(dt, A, D) { if (A.has('pour')) D.pourSample(dt); },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'sort') { if (D.sample < 0.3) return 'pour'; S.last = { x: f.x, y: f.y }; return 'swirl'; }
    if (D.phase === 'serve') { const j = jugAt(A, D, f); if (j >= 0) { S.j = j; return 'cup'; } }
    return null;
  },
  move(f, A, D, S) { if (f.role === 'swirl' && S.last) { const d = Math.hypot(f.x - S.last.x, f.y - S.last.y); S.last = { x: f.x, y: f.y }; D.swirlBy(d / 900); } },
  up(f, A, D, S) { if (f.role === 'cup') { const q = clamp((f.y0 - f.y) / 200, 0, 1); const r = D.serve(S.j, q); if (r === 'bad') A.pop(A.W / 2, 164, 'מהכד הזה לא מוזגים', '#FFC0A0'); else A.snd('pop'); } },
  on: { sign(e, A) { A.snd('chime'); }, sorted(e, A) { A.snd(e.ok ? 'starPop' : 'thud'); if (!e.ok) A.pop(A.W / 2, 164, 'הסימן אמר אחרת', '#FFC0A0'); }, serve(e, A) { A.pop(A.W / 2, 164, 'הכהנים באים: מזגו מכד טוב, עד הקו'); }, cup(e, A) { if (!e.ok) A.pop(A.W / 2, 164, 'לא בקו', '#FFC0A0'); } },
  hint(D) { if (D.phase === 'sort') return D.sample < 0.3 ? 'גררו למעלה: מוזגים מעט לכוס' : D.sign() ? 'הסתכלו ביין: לאיזה מדף?' : 'סובבו את הכוס בעיגולים: השמרים יראו'; return 'גררו מכד טוב למעלה: הכוס מתמלאת עד הקו'; },
  draw(A, D, S) {
    S.bt = []; const cx = A.W / 2, cy = A.H / 2;
    D.jugs.forEach((j, i) => { const p = jugPos(A, D, i), cur = D.phase === 'sort' && i === D.ji; A.rr(p.x - 20, p.y - 30, 40, 60, 12, '#8A5A3A', cur ? '#FFD24A' : j.known ? (j.good ? '#9FD08A' : '#E07A5A') : '#5A3A2A', cur ? 4 : 3); A.text(j.known ? (j.good ? '✓' : '✗') : '?', p.x, p.y, { px: 18 }); });
    A.text('המדף', cx, 140, { px: 14 });
    if (D.phase === 'sort') {
      const s = D.sign(), r = 60 + 0 * cy; A.disc(cx, cy + 40, r, 'rgba(240,230,220,.3)', '#FFE9A0', 3); A.disc(cx, cy + 40 + r * (1 - D.sample) * 0.5, r * Math.sqrt(D.sample) * 0.9, '#7A1A3A');
      if (D.swirl > 0) A.seg({ x: cx + Math.cos(A.t * 8) * 30, y: cy + 40 + Math.sin(A.t * 8) * 30 }, { x: cx + Math.cos(A.t * 8 + 1) * 30, y: cy + 40 + Math.sin(A.t * 8 + 1) * 30 }, 'rgba(255,255,255,.4)', 3);
      if (s) { S.sAt = S.sAt == null ? A.t : S.sAt; const u = Math.min(1, (A.t - S.sAt) / 1.6);   // (rule 67 r1, Gemini: no words; the wine shows it: the lees sink in the good, swirl up in the harmful) [מח]
        if (s === 'clear') { for (let k = 0; k < 10; k++) A.disc(cx - 40 + k * 9, cy + 40 + 10 + 40 * u - (k % 3) * 3 * (1 - u), 3, 'rgba(60,20,20,.9)'); A.disc(cx - 14, cy + 20, 8, 'rgba(255,255,255,.35)'); }
        else { A.disc(cx, cy + 40, 50, 'rgba(190,150,140,.35)'); for (let k = 0; k < 14; k++) A.disc(cx + Math.cos(A.t * 2 + k) * (12 + k * 3), cy + 40 + Math.sin(A.t * 2.4 + k * 1.3) * 30 - 10 * u, 3, 'rgba(90,50,40,.85)'); } }
      else S.sAt = null;
      if (s) S.bt = [{ ...bigBtn(A, A.right().x, A.right().y, '✓', 'למדף הטוב'), go: () => D.sort(true) }, { ...bigBtn(A, A.left().x, A.left().y, '✗', 'למדף המזיק'), go: () => D.sort(false) }];
    }
    if (D.phase === 'serve') { A.text(`כוסות ${D.served}/${D.need}`, cx, cy + 120, { px: 16 }); const f = A.has('cup'); if (f) { const q = clamp((f.y0 - f.y) / 200, 0, 1); A.rr(cx - 30, cy - 20, 60, 90, 10, 'rgba(240,230,220,.3)', '#FFE9A0', 3); A.rr(cx - 26, cy + 66 - 82 * q, 52, 82 * q, 8, '#7A1A3A'); A.seg({ x: cx - 40, y: cy + 66 - 82 * BA.LINE }, { x: cx + 40, y: cy + 66 - 82 * BA.LINE }, '#FFF', 2); } }
  },
});
function jugPos(A, D, i) { const n = D.jugs.length, w = Math.min(70, (A.W - 200) / n); return { x: A.W / 2 + ((n - 1) / 2 - i) * w, y: 190 }; }
function jugAt(A, D, f) { for (let i = 0; i < D.jugs.length; i++) { const p = jugPos(A, D, i); if (Math.abs(f.x - p.x) < 30 && Math.abs(f.y - p.y) < 40) return i; } return -1; }

/* ───────── הנעילה ───────── */
export const NEILAH_ACT = stationAct({
  k: 'neilah', walk: 'הנעילה · שבעה שערים בלילה', quiet: false,
  stand: { x: NL.moked.x + 4, z: NL.moked.z + 4 },
  model: (lv, n) => makeNeilah({ lv, n }),
  place: (D) => { const g = D.cur && NL.gates.find((q) => q.k === D.cur); return g ? { x: g.x, y: FL + 3, z: g.z } : { x: NL.moked.x, y: FL + 3, z: NL.moked.z }; },
  cam: () => NL.cam.night,
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(NL.moked.x + 2, FL, NL.moked.z + 2); },
  frame(dt, A, D, S) { if (D.phase === 'tablet') { if (A.has('tl') && A.has('tr')) { S.lift = (S.lift || 0) + dt; if (S.lift > 0.7) D.lift(); } else S.lift = 0; } },
  claim(f, A, D, S) {
    if (D.phase === 'tablet') return f.x < A.W / 2 ? 'tl' : 'tr';   // (the marble tablet: both thumbs lift it by its ring)
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'gates' && !D.cur) { for (const g of NL.gates) { if (!D.gates.includes(g.k) || D.locked.includes(g.k)) continue; const p = A.scr(g.x, FL + 3, g.z); if (Math.hypot(f.x - p.x, f.y - p.y) < 50) { D.pick(g.k); A.snd('ui'); return null; } } }
    if (D.phase === 'gates' && D.cur && D.step !== 'key') return 'swipe';
    return null;
  },
  up(f, A, D) { if (f.role !== 'swipe') return; if (Math.abs(f.x - f.x0) < 60) { A.pop(A.W / 2, 164, D.step === 'close' ? 'החליקו: סוגרים את הדלתות' : 'גררו את הנגר לרוחב'); return; } if (D.step === 'close') D.close(); else D.bar(); },
  on: { boom(e, A) { A.snd('thud'); A.buzz(40); }, bar(e, A) { A.snd('creak'); }, jam(e, A) { A.snd('thud'); A.buzz(60); A.pop(A.W / 2, 164, 'המפתח לא נכנס: צורה אחרת', '#FFC0A0'); }, locked(e, A, D, S, X) { A.snd('chime'); const g = NL.gates.find((q) => q.k === e.g); try { X.sparks(g.x, FL + 3, g.z, 10); } catch (er) { /* */ } }, chain(e, A) { A.pop(A.W / 2, 164, 'כל השערים נעולים. תלו את המפתחות בשלשלת'); }, hung(e, A) { A.snd('fanfare'); } },
  hint(D) { if (D.phase === 'tablet') return 'שני האגודלים: הרימו את טבלת השיש בטבעת. המפתחות תחתיה'; if (D.phase === 'chain') return 'הקישו: המפתחות חוזרים לשלשלת'; if (!D.cur) return D.lv === 3 ? 'הקישו על שער במפה. הסבב נגמר בבית המוקד' : 'הקישו על שער במפה'; return `${GATE_NAMES[D.cur]}: ${{ close: 'החליקו: סוגרים', bar: 'גררו את הנגר', key: 'איזה מפתח מתאים לחור? הסתכלו על השיניים' }[D.step]}`; },
  draw(A, D, S) {
    S.bt = [];
    for (const g of NL.gates) { if (!D.gates.includes(g.k)) continue; const p = A.scr(g.x, FL + 3, g.z), dn = D.locked.includes(g.k); A.disc(p.x, p.y, 26, dn ? 'rgba(120,200,120,.6)' : 'rgba(255,210,90,.25)', D.cur === g.k ? '#FFF' : '#FFD24A', 3); A.text(dn ? '🔒' : D.lv === 1 ? D.keyOf(g.k) : '🚪', p.x, p.y, { px: 18 }); A.text(GATE_NAMES[g.k].replace('שער ', ''), p.x, p.y + 38, { px: 12 }); }
    if (D.phase === 'tablet') { const u = Math.min(1, (S.lift || 0) / 0.7); A.rr(A.W / 2 - 120, A.H - 130 - 30 * u, 240, 70, 10, '#E8E2D4', '#8A7A60', 3); A.disc(A.W / 2, A.H - 95 - 30 * u, 12, null, '#6A5A40', 4); A.button(A.left().x, A.left().y, 40, '👍', { line: A.has('tl') ? '#FFD24A' : null }); A.button(A.right().x, A.right().y, 40, '👍', { line: A.has('tr') ? '#FFD24A' : null }); }
    if (D.phase === 'chain') S.bt = [{ ...bigBtn(A, A.W / 2, A.H - 80, '⛓', 'תלו'), go: () => D.hang() }];
    if (D.cur && D.step === 'key') { keyhole(A, A.W / 2, A.H - 200, D.teeth(D.keyOf(D.cur))); S.bt = D.choices(D.cur).map((k, i) => { const x = A.W / 2 + (i - 1) * 140, y = A.H - 70; keyShape(A, x, y, D.teeth(k), D.lv === 1 ? k : ''); return { x, y, r: 50, go: () => D.key(k) }; }); }
    if (D.cur && D.step !== 'key') A.text(D.step === 'close' ? '⟵ 🚪 ⟶' : '⟵ ▬ ⟶', A.W / 2, A.H - 90, { px: 34 });
  },
});

/** a keyhole's silhouette (the teeth it takes) and a key with its teeth — matched by eye (rule 67 r1 self-check: The Room) */
function keyhole(A, x, y, t) { A.rr(x - 70, y - 34, 140, 68, 12, '#2A2018', '#8A7A60', 3); for (let i = 0; i < 3; i++) A.rr(x - 40 + i * 30, y - 6 - t[i] * 7, 16, 12 + t[i] * 7, 3, '#0A0806'); }
function keyShape(A, x, y, t, mark) { A.disc(x - 38, y, 14, null, '#C9A23A', 5); A.rr(x - 24, y - 4, 64, 8, 4, '#C9A23A'); for (let i = 0; i < 3; i++) A.rr(x - 2 + i * 14, y + 3, 9, t[i] * 6, 2, '#C9A23A'); if (mark) A.text(mark, x - 38, y, { px: 12 }); }

/* ───────── השיחין ───────── */
const SCELL = (A) => Math.min(56, (A.W - 160) / SC.W, (A.H - 230) / SC.H);
const scOrg = (A) => { const c = SCELL(A); return { x: A.W / 2 - c * SC.W / 2, y: 130, c }; };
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
  hint(D) { return `גררו לחפור תעלה מלמעלה (משם הגשם). לחיצה ארוכה = בור (${D.pits.length}/${D.nPits}). ${D.lv >= 2 ? (D.read ? 'בסוף השרברובין יש מעיין: בור שם מתמלא גם מהסלע. ' : 'הקישו על סלע: נחוניא ידע לקרוא את השרברובין. ') : ''}ואז "גשם"`; },
  draw(A, D, S) {
    const o = scOrg(A), w = D.rains ? D.wet() : null;
    A.text('☁ הגשם בא מכאן ☁', A.W / 2, o.y - 16, { px: 13 });
    for (let y = 0; y < SC.H; y++) for (let x = 0; x < SC.W; x++) {
      const i = y * SC.W + x, c = D.field[i], sx = o.x + (SC.W - 1 - x) * o.c, sy = o.y + y * o.c;
      A.rr(sx + 1, sy + 1, o.c - 2, o.c - 2, 5, CELLC[c], null);
      if (c === 'r' && D.read) A.seg({ x: sx + 6, y: sy + o.c / 2 }, { x: sx + o.c - 6, y: sy + o.c / 2 + 4 }, 'rgba(120,180,230,.7)', 2);
      if (c === 'v' && D.read) { A.seg({ x: sx + 4, y: sy + 6 }, { x: sx + o.c / 2, y: sy + o.c / 2 }, 'rgba(120,200,255,.9)', 3); A.disc(sx + o.c / 2, sy + o.c / 2, 5 + Math.sin(A.t * 5), 'rgba(140,210,255,.9)'); }
      if (c === 'd') A.text('👣', sx + o.c / 2, sy + o.c / 2, { px: 12, stroke: false });
      if (D.dug.includes(i)) A.rr(sx + o.c * 0.3, sy + 2, o.c * 0.4, o.c - 4, 4, w && w.has(i) ? '#5AA8E8' : '#5A4028');
      if (D.pits.includes(i)) A.disc(sx + o.c / 2, sy + o.c / 2, o.c * 0.36, D.full.includes(i) ? '#5AA8E8' : '#3A2818', '#E9C46A', 2);
    }
    S.bt = [{ ...bigBtn(A, A.right().x, A.right().y, '🌧', `גשם (${D.rains})`, D.pits.length > 0), go: () => D.rain() }];
  },
});

/* ───────── אמת המים ───────── */
const shaftX = (A, D, i) => A.W - 120 - i * ((A.W - 240) / Math.max(1, D.shafts - 1));
export const AMA_ACT = stationAct({
  k: 'ama', walk: 'אמת המים · מעיטם אל העזרה', quiet: false,
  stand: { x: 0, z: 40 },
  place: () => ({ x: 0, y: FL + 2, z: 0 }),
  model: (lv, n) => makeAma({ lv, n }),
  cam: () => MY.cam,
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'fix') { S.hold = A.t; return 'fix'; }
    if (D.phase === 'find') { const y = A.H / 2; for (let i = 0; i < D.shafts; i++) if (Math.abs(f.x - shaftX(A, D, i)) < 30 && Math.abs(f.y - (y - 50)) < 50) { const r = D.open(i); if (r) A.snd(r === 'flow' ? 'chime' : 'thud'); return null; } for (let i = 0; i < D.shafts; i++) { const mx = i + 1 < D.shafts ? (shaftX(A, D, i) + shaftX(A, D, i + 1)) / 2 : shaftX(A, D, i) - 50; if (Math.abs(f.x - mx) < 26 && Math.abs(f.y - (y + 60)) < 30) { const r = D.mark(i); if (r === 'wrong') A.pop(A.W / 2, 164, 'לא כאן', '#FFC0A0'); return null; } } }
    return null;
  },
  frame(dt, A, D, S) { if (D.phase === 'fix' && S.hold && A.t - S.hold > 0.9) { S.hold = null; const r = D.fix('seal'); A.snd(r === 'wrong' ? 'thud' : 'pop'); } },
  move(f, A, D, S) { if (f.role === 'fix' && Math.abs(f.x - f.x0) > 30) S.hold = null; },
  up(f, A, D, S) { if (f.role !== 'fix') return; S.hold = null; if (Math.abs(f.x - f.x0) > 60) { S.sw = (S.sw | 0) + 1; A.snd('ui'); if (S.sw >= 3) { S.sw = 0; D.fix('sweep'); } } },
  on: { found(e, A) { A.snd('starPop'); A.pop(A.W / 2, 164, 'נמצא! עכשיו מתקנים בידיים'); }, flows(e, A) { A.snd('fanfare'); A.buzz([30, 30, 60]); }, stillBad(e, A) { A.pop(A.W / 2, 164, 'לא זה התיקון', '#FFC0A0'); } },
  hint(D) { return D.phase === 'find' ? `הקישו על פיר: מים = התקלה הלאה; יבש = לפני. כמה שפחות פתיחות (יעד ${D.par}). ואז הקישו על המקום ⬇ בין הפירים` : 'סתימה: גרפו בשלוש החלקות. דליפה: לחיצה ארוכה סותמת בסיד'; },
  draw(A, D, S) {
    S.bt = []; const y = A.H / 2;
    A.rr(80, y - 10, A.W - 160, 20, 10, 'rgba(120,110,90,.8)', '#5A4A30', 2); A.text('עיטם ⟵', A.W - 60, y - 30, { px: 13 }); A.text('⟵ העזרה', 80, y - 30, { px: 13 });
    if (D.kind === 'leak' && D.wetPatch() != null) { const x = shaftX(A, D, Math.min(D.shafts - 1, D.wetPatch())); A.disc(x + 20, y - 26, 16, 'rgba(80,140,200,.35)'); }
    for (let i = 0; i < D.shafts; i++) { const x = shaftX(A, D, i), o = D.opened[i]; A.rr(x - 16, y - 90, 32, 80, 8, o ? 'rgba(40,30,20,.9)' : 'rgba(160,150,130,.9)', '#E9C46A', 2); A.text(o === 'flow' ? '💧' : o === 'dry' ? '—' : String(i + 1), x, y - 50, { px: 18 }); if (D.phase === 'find' && i < D.shafts) { const mx = i + 1 < D.shafts ? (x + shaftX(A, D, i + 1)) / 2 : x - 50; A.text('⬇', mx, y + 60, { px: 18, c: '#FFE9A0' }); } }
    A.text(`פתיחות ${D.opens}`, A.W / 2, y + 110, { px: 14 });
    if (D.phase === 'fix') {   // (the fix by hand: the blockage swept in three swipes, the leak sealed by a long press with lime)
      const sp = shaftX(A, D, Math.min(D.shafts - 1, Math.floor(D.fault))) - 40; A.disc(sp, y, 30 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3);
      A.text(`🧹 החלקות ${S.sw | 0}/3   ·   🧱 לחיצה ארוכה`, A.W / 2, y + 150, { px: 15 }); if (S.hold) A.disc(sp, y, 34 * Math.min(1, (A.t - S.hold) / 0.9), 'rgba(230,230,220,.6)'); }
  },
});
