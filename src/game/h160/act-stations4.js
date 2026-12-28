/* ── build 160 ── h160/act-stations4.js — the five new stations of rank 4 in the world (rules: m-shaar, m-zahav, m-nerot, m-machta,
 * m-magrefa). Each is kit160's skeleton with its own props, camera and two thumbs:
 *  · 10 השער הגדול (the great gate, BOOK.sB4.shaar): A one straight key, one turn; B–C LEFT pushes the arm down (depth), RIGHT turns;
 *    THREE CHANNELS each enough alone: the GOLD BAR in the keyhole (it fills with the depth, its mark glows on the pin), the BUZZ (denser,
 *    then a stop), the TONE (rising, then a click). Then the bar: one long drag. Then the leaves: each thumb pushes its leaf (drag up =
 *    strength); C the two must meet the wall together → ONE VOICE (the camera to Jericho).
 *  · 11 מזבח הזהב: the scoop button (2–3 scoops into the tani), then the top as a grid: one finger sweeps, the ash gathers BEFORE it;
 *    slow keeps it, fast flies to the floor; lift over the tani (east rim) = in; LEFT toggles wide / narrow (C: also which side the body
 *    shields from the wind). Grit shows: tap it away first.
 *  · 12 הנרות: B–C the plan (tap a lamp, then now / after the ketoret / from the outer altar); three continuous passes over the five
 *    lamps — the finger stays on a lamp until it rings; the oil: leave a lamp at its line; C the two others after the ketoret.
 *  · 17 המחתה: LEFT pushes the outer coals aside, RIGHT scoops (4); the pour: RIGHT drag up tilts, LEFT moves the gold pan under the
 *    stream; the scatter: swipe a coal toward the amah (a coal in a groove: tap it first); C Shabbat: drag the psachter over them once.
 *  · 18 המגרפה: RIGHT pulls back and lets go: three beats (land, slide, stop) over the stones; then the voice and the three reactions
 *    together. */
import { coalPic } from '../olam/tnu-pic.js'; import { GATECAM, gateMen, magrefaMan, ZAHCAM, zahavMan } from './yad160.js';   // ── bamai-2 ──
import { GOVA1 } from '../dmuyot/gova.js';
import { OR } from '../olam/tnu-or.js'; import { flagstone } from '../olam/tnu-pic.js';
import { kliMesh } from '../dmuyot/kelim.js';   // ── tzevet-10 ──
import { machta10 } from '../olam/tnu-machta.js';   // ── tzevet-10 ──
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { BEIT } from '../olam/tnu-beit.js';
import { makeShaar, SH } from './m-shaar.js';
import { makeZahav, ZH, surfaceOf } from './m-zahav.js';
import { makeNerot, NR, markOf } from './m-nerot.js';
import { makeMachta, MC } from './m-machta.js';
import { makeMagrefa, MG } from './m-magrefa.js';
import { stationAct, S4, FL, kohenMesh, panel, bigBtn, hitBtn, inRect, guide, lost } from './kit160.js';

const SR = S4.shaar, ZA = S4.zahav, NE = S4.nerot, MA = S4.machta, MF = S4.magrefa, HF = S4.hfloor;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ───────── 10 השער הגדול ───────── */
export const SHAAR_ACT = stationAct({
  dispose() { globalThis.__DOOR_SOFT = 0; },
  k: 'shaar', walk: 'השער הגדול · עם שני המפתחות מבית המוקד',
  stand: SR.stand, quiet: { x0: -120, x1: -80, z0: -20, z1: 20 }, fire: 0.15,
  model: (lv, n) => makeShaar({ lv, n }),
  place: () => ({ x: SR.gate.x, y: HF + 4, z: 0 }),
  cam: (A, D) => (GOVA1 ? GATECAM(HF) : SR.cam)[D.phase === 'gate' || D.phase === 'end' ? 'gate' : 'key'],
  build(A, D, S, X) {
    const T = X.THREE, gold = A.mat('#C9A23A', { metalness: 0.5, roughness: 0.5 });
    S.piv = [-1, 1].map((sd) => { const g = new T.Group(); g.position.set(SR.gate.x, HF, sd * SR.gate.w / 2); A.G.add(g); A.box(0.4, SR.gate.h, SR.gate.w / 2, gold, 0, SR.gate.h / 2, -sd * SR.gate.w / 4, g); if (BEIT) g.visible = false; return g; });   // ── tzevet-5 ── (the House's own leaves open: tnu-beit.js)
    S.k = kohenMesh(A); S.k.position.set(SR.gate.x - 4, HF, -1.5); S.k.rotation.y = Math.PI / 2;
    S.nb = 0; S.tone = 0; if (GOVA1 && BEIT) S.men9 = gateMen(A, S.k, HF);   // ── bamai-2 ──
  },
  frame(dt, A, D, S, X) {
    globalThis.__DOOR_SOFT = 1; D.time(dt); if (S.men9) S.men9(dt, D.phase, (D.leaves[0].a + D.leaves[1].a) / 2, D.bar);
    for (let i = 0; i < 2; i++) { const v = D.leaves[i].v; S['cr' + i] = (S['cr' + i] || 0) - dt; if (v > 0.05 && S['cr' + i] <= 0) { A.snd('creak'); S['cr' + i] = Math.max(0.18, 0.9 - v * 0.6); } }   // (each hinge creaks faster as its leaf runs: two creaks in one beat = one voice)
    S.piv.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * D.leaves[i].a * 1.35; });
    for (let i = 0; i < 2; i++) { const f = A.has('leaf' + i); if (f) D.push(i, clamp((f.y0 - f.y) / 160, 0, 1), dt); }
    if (D.phase === 'key' && D.lv > 1 && A.has('arm')) {
      const nr = D.near(); S.nb -= dt; S.tone -= dt;
      if (nr > 0 && S.nb <= 0) { if (!D.on()) A.buzz(8 + 12 * nr); S.nb = 0.45 - 0.37 * nr; }   // (the buzz: denser, then it stops ON the pin)
      if (nr > 0 && S.tone <= 0) { A.snd(D.on() ? 'chime' : 'ui'); S.tone = D.on() ? 0.6 : 0.5 - 0.35 * nr; }   // (the tone: faster, a click on it)
    }
  },
  claim(f, A, D, S) {
    if (D.phase === 'key') { if (D.lv === 1) { if (hitBtn(f, S.turn)) { D.turnSimple(); A.snd('chime'); } return null; } if (hitBtn(f, S.turn)) { const r = D.turn(); A.snd(r === 'click' ? 'starPop' : 'thud'); if (r === 'stuck') { A.buzz(60); A.pop(A.W / 2, 220, 'המפתח נתקע. רגע, הוא משתחרר', '#FFC0A0'); } return null; } if (f.x < A.W / 2) { f.data = { d0: D.depth }; return 'arm'; } return null; }
    if (D.phase === 'bar') { f.data = { x: f.x }; return 'bar'; }
    if (D.phase === 'gate') return f.x < A.W / 2 ? 'leaf1' : 'leaf0';
    return null;
  },
  move(f, A, D) {
    if (f.role === 'arm') D.reach(f.data.d0 + (f.y - f.y0) / 260);
    if (f.role === 'bar') { const d = Math.abs(f.x - f.data.x) / 420; f.data.x = f.x; const was = D.bar; D.slide(d); if (Math.floor(was * 6) !== Math.floor(D.bar * 6)) A.snd('ui'); }
  },
  on: {
    click(e, A, D, S, X) { A.buzz(25); try { X.sparks(SR.gate.x, HF + 3.4, -0.6, 8); } catch (er) { /* */ } },
    freed(e, A) { A.snd('pop'); },
    gate(e, A) { A.snd('creak'); A.pop(A.W / 2, 200, 'הבריח הוסט. עכשיו הדלתות: כל אגודל דלת'); },
    wall(e, A) { A.snd(e.slam ? 'crack' : 'thud'); if (e.slam) { A.buzz(80); A.pop(A.W / 2, 220, 'חזק מדי: הדלת נטרקה בקיר', '#FFC0A0'); } },
    voice(e, A, D, S, X) {
      A.snd('fanfare'); A.buzz([30, 40, 60]);
      if (e.one) { try { X.shot(SR.cam.jericho.eye, SR.cam.jericho.aim, 1.4); X.line('קול אחד: מיריחו היו שומעין קול שער הגדול שנפתח (תמיד ג, ח)', 2600); } catch (er) { /* */ } }
      else A.pop(A.W / 2, 200, D.lv === 3 ? 'שני קולות קטנים: הדלתות לא נפגשו יחד' : 'השער פתוח. השוחט שמע ושוחט');
    },
  },
  endMs: (D) => (D.one ? 3600 : 1800),
  snapAt: ['click', 'gate'],
  hint(D) {
    if (D.phase === 'key') return D.lv === 1 ? 'המפתח הפותח כיוון: הקישו "סובבו"' : D.stuck ? 'המפתח תקוע. חפשו את המקום שבו הפס זוהר' : D.on() ? 'מצאתם את הפין! עכשיו סובבו' : `גררו את היד לאט למטה, עד שהפס זוהר (פין ${D.pin + 1} מתוך ${D.pins.length})`;
    if (D.phase === 'bar') return 'גררו ארוך לצד: הנגר זז';
    if (D.phase === 'gate') return D.lv === 3 ? 'אגודל על כל דלת, גררו למעלה. שיגיעו לקיר יחד!' : 'אגודל על כל דלת, וגררו למעלה. לא חזק מדי';
    return '';
  },
  draw(A, D, S) {
    const R = A.right(), L = A.left();
    if (D.phase === 'key') {
      S.turn = bigBtn(A, R.x, R.y, '🗝', 'סובבו', D.lv === 1 || (D.on() && !D.stuck));
      if (D.lv > 1) {
        const x = A.W * (A.H < 460 ? 0.27 : 0.32) - 30, y = A.H < 460 ? 108 : 150, h = Math.min(300, A.H < 460 ? A.H - 150 : A.H - 240), nr = D.near();
        A.rr(x, y, 60, h, 24, 'rgba(10,8,4,.9)', '#8A6A3A', 3);   // (the keyhole, dark)
        A.rr(x + 22, y + 10, 16, (h - 20) * D.depth, 8, `rgba(255,${180 + 60 * nr | 0},60,${0.35 + 0.65 * nr})`);   // (channel 1: the gold bar)
        if (D.on()) A.disc(x + 30, y + 10 + (h - 20) * D.depth, 16, 'rgba(255,230,120,.9)', '#FFF6C0', 3);
        if (D.lit && D.target() != null) A.seg({ x: x + 6, y: y + 10 + (h - 20) * D.target() }, { x: x + 54, y: y + 10 + (h - 20) * D.target() }, '#FFE9A0', 4);   // (the lit pin, first visit)
        D.pins.forEach((p, i) => { if (i < D.pin) A.text('✓', x + 78, y + 10 + (h - 20) * p, { px: 18, c: '#9FD08A' }); });
        A.text('אמת השחי', x + 30, y + h + 16, { px: 12 });
        A.button(L.x, L.y, 44, '💪', { label: 'יד', line: A.has('arm') ? '#FFD24A' : null });
      }
    }
    if (D.phase === 'bar' && S.men9) { A.text('⟵ הנגר ⟶', A.W / 2, A.H - 60, { px: 18 }); guide(A, { x: A.W / 2 - 110, y: A.H - 110 }, { x: A.W / 2 + 110, y: A.H - 110 }); }   // (the bolt itself moves in his hands)
    else if (D.phase === 'bar') { const w = 360, x = A.W / 2 - w / 2, y = A.H / 2; A.rr(x, y - 18, w, 36, 18, 'rgba(60,40,20,.85)', '#E9C46A', 3); A.rr(x + 4, y - 14, (w - 8) * D.bar, 28, 14, '#C9A23A'); A.text('⟵ הנגר ⟶', A.W / 2, y + 40, { px: 16 }); }
    if (D.phase === 'gate') {
      // the gate seen from above, as it moves (rule 67 r1: no meters; the leaves' own swing, the hinges' creak and the meeting at the wall)
      const cx = A.W / 2, cy = A.H - 120, half = 110;
      A.seg({ x: cx - half - 40, y: cy }, { x: cx - half, y: cy }, '#8A7A60', 10); A.seg({ x: cx + half, y: cy }, { x: cx + half + 40, y: cy }, '#8A7A60', 10);
      [0, 1].forEach((i) => { const sd = i ? -1 : 1, hx = cx + sd * half, ang = D.leaves[i].a * Math.PI / 2, ex = hx - sd * half * Math.cos(ang), ey = cy - half * Math.sin(ang); A.seg({ x: hx, y: cy }, { x: ex, y: ey }, D.leaves[i].at != null ? '#FFE27A' : '#C9A23A', 9); });
      [R, L].forEach((p, i) => { const f = A.has('leaf' + i), Lf = D.leaves[i]; A.button(p.x, p.y, 46, Lf.at != null ? '✓' : '🚪', { label: Lf.at != null ? 'בקיר' : D.resting(i) ? 'דחפו שוב' : 'דחפו', line: f ? '#FFD24A' : null }); if (Lf.at == null) guide(A, p, { x: p.x, y: p.y - 110 }); });
    }
  },
});

/* ───────── 11 מזבח הזהב ───────── */
const ZCELL = (A) => Math.min(44, (A.H < 460 ? A.H - 158 : A.H - 250) / ZH.N);   // (on a phone the gold top was 110 px high)
const zOrg = (A) => { const c = ZCELL(A); return { x: (GOVA1 ? Math.max(A.W * 0.35, 190 + c * ZH.N / 2) : A.W / 2) - c * ZH.N / 2, y: A.H < 460 ? 108 : 150, c }; };
const zCellAt = (A, f) => { const o = zOrg(A), x = Math.floor((f.x - o.x) / o.c), y = Math.floor((f.y - o.y) / o.c); return x >= 0 && y >= 0 && x < ZH.N && y < ZH.N ? { x, y } : null; };
/** ── tzevet-10 ── the altar's gold top from above (it was one yellow square): beaten gold with its rim and four horns, the ash lying on it in a soft uneven layer */
let ALT10 = null;
function altarTop(A, D, o, N) {
  const g = A.g, W = o.c * N, rnd = (i) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };
  if (!ALT10) { ALT10 = document.createElement('canvas'); ALT10.width = ALT10.height = 512; const q = ALT10.getContext('2d'), b = q.createLinearGradient(0, 0, 512, 512); b.addColorStop(0, '#F6D988'); b.addColorStop(0.35, '#DDAE4A'); b.addColorStop(0.62, '#EBC469'); b.addColorStop(1, '#B9852C'); q.fillStyle = b; q.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 520; i++) { const x = rnd(i) * 512, y = rnd(i + 0.4) * 512, r = 9 + 14 * rnd(i + 0.8), u = q.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); u.addColorStop(0, 'rgba(255,244,196,.20)'); u.addColorStop(0.6, 'rgba(255,236,170,.05)'); u.addColorStop(0.9, 'rgba(120,76,14,.10)'); u.addColorStop(1, 'rgba(120,76,14,0)'); q.fillStyle = u; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } }
  g.save(); g.drawImage(ALT10, o.x, o.y, W, W); g.lineWidth = 9; g.strokeStyle = '#A87722'; g.strokeRect(o.x + 1, o.y + 1, W - 2, W - 2); g.lineWidth = 2; g.strokeStyle = '#FBE7A8'; g.strokeRect(o.x + 6, o.y + 6, W - 12, W - 12);
  const h = o.c * 1.7; for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = o.x + 5 + cx * (W - 10 - h), y = o.y + 5 + cy * (W - 10 - h), u = g.createLinearGradient(x, y, x + h, y + h); u.addColorStop(0, '#FFEFB4'); u.addColorStop(0.5, '#E2B654'); u.addColorStop(1, '#9A6C1E'); g.shadowColor = 'rgba(60,34,4,.6)'; g.shadowBlur = 8; g.shadowOffsetX = 3; g.shadowOffsetY = 4; g.fillStyle = u; g.fillRect(x, y, h, h); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(110,72,16,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + h, y + h); g.moveTo(x + h, y); g.lineTo(x, y + h); g.stroke(); }
  g.beginPath(); g.rect(o.x, o.y, W, W); g.clip();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, a = clamp(D.ash[i] * 3, 0, 1); if (a < 0.03) continue; const px = o.x + (x + 0.5) * o.c, py = o.y + (y + 0.5) * o.c;
    for (let k = 0; k < 3; k++) { const r = o.c * (0.62 + 0.3 * rnd(i * 3 + k)), X = px + (rnd(i * 5 + k) - 0.5) * o.c * 0.7, Y = py + (rnd(i * 7 + k) - 0.5) * o.c * 0.7, v = 96 + 46 * rnd(i * 11 + k) | 0, u = g.createRadialGradient(X, Y, 0, X, Y, r); u.addColorStop(0, `rgba(${v + 8},${v + 3},${v - 4},${0.72 * a})`); u.addColorStop(0.6, `rgba(${v},${v - 4},${v - 10},${0.5 * a})`); u.addColorStop(1, `rgba(${v},${v - 4},${v - 10},0)`); g.fillStyle = u; g.fillRect(X - r, Y - r, r * 2, r * 2); }
    if (rnd(i + 0.6) < 0.4 * a) { g.fillStyle = rnd(i) > 0.5 ? 'rgba(48,42,38,.75)' : 'rgba(214,208,198,.8)'; g.beginPath(); g.ellipse(px + (rnd(i + 2) - 0.5) * o.c, py + (rnd(i + 3) - 0.5) * o.c, 2.2, 1.5, i, 0, 7); g.fill(); }
    if (D.tough[i] > 1 && a > 0.2) { g.fillStyle = 'rgba(52,44,38,.6)'; g.beginPath(); g.ellipse(px, py, o.c * 0.34, o.c * 0.26, i, 0, 7); g.fill(); } }
  g.restore();
}
/** a coal left in the ash: a black lump, red in its cracks */
function emberPic(g, x, y, r, t) {
  g.save(); g.translate(x, y); g.shadowColor = 'rgba(255,110,40,.9)'; g.shadowBlur = 7 + 3 * Math.sin(t * 3); g.fillStyle = '#1B1411'; g.beginPath(); [1, 0.86, 1.05, 0.8, 1, 0.9, 1.08, 0.84].forEach((k, i) => g.lineTo(Math.cos(i * 0.785) * r * k, Math.sin(i * 0.785) * r * k * 0.86)); g.closePath(); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = `rgba(255,${120 + 40 * Math.sin(t * 3) | 0},50,.95)`; g.lineWidth = Math.max(1.5, r * 0.14); g.beginPath(); g.moveTo(-r * 0.7, -r * 0.1); g.lineTo(-r * 0.2, r * 0.12); g.lineTo(r * 0.1, -r * 0.3); g.lineTo(r * 0.65, -r * 0.1); g.moveTo(-r * 0.2, r * 0.12); g.lineTo(0, r * 0.6); g.stroke(); g.fillStyle = 'rgba(214,206,196,.55)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.45, r * 0.3, r * 0.16, -0.5, 0, 7); g.fill(); g.restore();
}
export const ZAHAV_ACT = stationAct({
  k: 'zahav', walk: 'מזבח הזהב · בהיכל, עם הטני',
  stand: ZA.stand, quiet: { x0: -130, x1: -110, z0: -8, z1: 8 }, fire: 0.1,
  model: (lv, n) => makeZahav({ lv, n }),
  place: () => ({ x: ZA.x, y: ZA.y + 0.5, z: ZA.z }),
  cam: () => (GOVA1 && OR ? ZAHCAM(ZA, HF) : ZA.cam),
  build(A, D, S) { S.alt = A.box(1, 0.06, 1, A.mat('#8A8070'), ZA.x, ZA.y + 0.04, ZA.z); S.k = kohenMesh(A); S.k.position.set(ZA.stand.x, HF, ZA.stand.z); S.k.rotation.y = -2.3; if (OR) { S.tani = kliMesh('48-teni-v3', { h: 0.66, metal: 1 }); if (GOVA1) S.tani.position.set(ZA.x + 0.1, HF, ZA.z + 1.5); else S.tani.position.set(ZA.x + 0.95, HF, ZA.z + 0.35); A.G.add(S.tani);   /* (27.12: it stood in his own feet) */ if (GOVA1) S.men9 = zahavMan(A, S, ZA, HF, ZH.N); return; } S.tani = A.cyl(0.3, 0.3, A.mat('#C9A23A', { metalness: 0.5 })); S.tani.position.set(ZA.x + 0.8, ZA.y + 0.15, ZA.z);   /* (Tamid 3:9, 6:1: the golden basket stands on the floor before him, not in the air beside the altar) */ },
  frame(dt, A, D, S) { D.time(dt); if (S.sct != null) { const was = S.sct; S.sct += dt / 1.5; if (was < 0.72 && S.sct >= 0.72) { A.snd('thud'); A.buzz(12); } if (S.sct >= 1) { S.sct = null; D.scoop(); } } if (S.men9) S.men9(dt, D); const q = D.left() / D.total0; S.alt.material.color.setRGB(0.54 + 0.4 * (1 - q), 0.5 + 0.3 * (1 - q), 0.44 - 0.2 * (1 - q)); },
  claim(f, A, D, S) {
    if (D.phase === 'scoop') { if (hitBtn(f, S.sc) && S.sct == null) { if (S.men9) { S.sct = 0; A.snd('ui'); } else { D.scoop(); A.snd('thud'); } } return null; }
    if (D.phase !== 'sweep') return null;
    if (hitBtn(f, S.wd)) { D.setWide(!D.wide); A.snd('ui'); return null; }
    if (hitBtn(f, S.shN)) { D.setShield('n'); A.snd('ui'); return null; }
    if (hitBtn(f, S.shS)) { D.setShield('s'); A.snd('ui'); return null; }
    const c = zCellAt(A, f); if (!c) return null;
    const i = c.y * ZH.N + c.x; if (D.grits.includes(i)) { D.tapGrit(i); A.snd('pop'); return null; }
    f.data = { c, t: A.t, v: 0 }; D.pass(c.x, c.y, 0); if (D.tani > 0) S.did = 1; return 'sweep';
  },
  move(f, A, D) { if (f.role !== 'sweep') return; const c = zCellAt(A, f); if (!c || (c.x === f.data.c.x && c.y === f.data.c.y)) return; const o = f.data.c, dt = Math.max(0.03, A.t - f.data.t), n = Math.max(Math.abs(c.x - o.x), Math.abs(c.y - o.y)), v = f.data.v * 0.6 + 0.4 * Math.hypot(c.x - o.x, c.y - o.y) / dt; f.data = { c, t: A.t, v }; for (let i = 1; i <= n; i++) D.pass(Math.round(o.x + (c.x - o.x) * i / n), Math.round(o.y + (c.y - o.y) * i / n), v); },   // (27.12: the speed is the hand's, not one jump's; and no cell is skipped)
  up(f, A, D) { if (f.role === 'sweep') { const r = D.lift(); if (r === 'tani') A.snd('pop'); } },
  on: {
    fly(e, A) { A.pop(A.W / 2, 164, 'מהר מדי: האפר עף לרצפה', '#FFC0A0'); A.buzz(15); },
    wind(e, A) { A.pop(A.W / 2, 164, 'הרוח מהשער לקחה את האפר', '#FFC0A0'); },
    scratch(e, A) { A.snd('crack'); A.buzz(40); A.pop(A.W / 2, 164, 'גרגר גס: שריטה בזהב', '#FFC0A0'); },
    spill(e, A) { A.pop(A.W / 2, 164, 'הטני מלא מדי: נשפך', '#FFC0A0'); },
    ding(e, A, D, S, X) { A.snd('starPop'); try { X.sparks(ZA.x, ZA.y + 0.4, ZA.z, 12); } catch (er) { /* */ } A.pop(A.W / 2, 164, { open: 'האמצע נקי', pina: 'השוליים נקיים', keren: 'הקרנות נקיות' }[e.s] || ''); },
    sweep(e, A) { A.snd('chime'); },
  },
  snapAt: ['sweep', 'ding'],
  hint(D) { if (D.phase === 'scoop') return 'הקישו "חופנים": האפר לטני'; const w = D.wind(); return w && !D.shield ? `הרוח מ${w === 'n' ? 'צפון' : 'דרום'}: עמדו בצד הזה` : D.grits.length ? 'גררו את האפר ימינה אל הטני. על גחל הקישו' : 'גררו את האפר ימינה אל הטני'; },
  draw(A, D, S) {
    const R = A.right(), L = A.left();
    if (D.phase === 'scoop') { S.sc = bigBtn(A, R.x, R.y, '🤲', `חופנים ${D.scoops + 1}`); return; }
    const o = zOrg(A), N = ZH.N, w = D.wind();
    A.rr(o.x - 8, o.y - 8, o.c * N + 16, o.c * N + 16, 10, '#5A4A20', '#E9C46A', 3);
    if (OR) altarTop(A, D, o, N);
    for (let y = 0; y < N && !OR; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, a = clamp(D.ash[i] * 3, 0, 1), s = surfaceOf(x, y, D.lv);   // (a thin layer already greys the gold: the clean gold is earned)
      A.rr(o.x + x * o.c, o.y + y * o.c, o.c + 0.6, o.c + 0.6, 0, `rgb(${(232 - 130 * a) | 0},${(186 - 100 * a) | 0},${(70 + 10 * a) | 0})`, null);   // (rule 67 r1: one surface, no grid lines)
      if (D.tough[i] > 1 && a > 0.2) A.disc(o.x + x * o.c + o.c / 2, o.y + y * o.c + o.c / 2, o.c * 0.3, 'rgba(70,60,50,.45)');
      if (s === 'keren' && x % 2 === 0 && y % 2 === 0) A.rr(o.x + x * o.c + 3, o.y + y * o.c + 3, o.c * 2 - 6, o.c * 2 - 6, o.c * 0.6, null, 'rgba(255,240,180,.35)', 2);
    }
    { const l = D.lastSpots(); if (l.length > 12) l.length = 0; for (const i of l) A.disc(o.x + (i % N + 0.5) * o.c, o.y + (Math.floor(i / N) + 0.5) * o.c, o.c * 0.28 + 2 * Math.sin(A.t * 8), null, '#FFF6C0', 2); }
    for (const i of D.grits) emberPic(A.g, o.x + (i % N + 0.5) * o.c, o.y + (Math.floor(i / N) + 0.5) * o.c, o.c * 0.42, A.t + i);
    for (const p of D.piles) A.disc(o.x + (p.i % N + 0.5) * o.c, o.y + (Math.floor(p.i / N) + 0.5) * o.c, 6 + 6 * Math.min(2, p.q), '#6A6058', null);
    if (D.at != null && D.carry > 0) A.disc(o.x + (D.at % N + 0.5) * o.c, o.y + (Math.floor(D.at / N) + 0.5) * o.c - 4, 6 + 6 * Math.min(2, D.carry), '#7A7068', '#3A3020', 2);
    A.rr(o.x + N * o.c + 14, o.y + 2 * o.c, 30, (N - 4) * o.c, 12, 'rgba(201,162,58,.5)', '#FFD24A', 3); A.text('טני', o.x + N * o.c + 29, o.y + 2 * o.c - 12, { px: 13 });
    A.rr(o.x + N * o.c + 18, o.y + (N - 2) * o.c - 4 - (N - 4) * o.c * Math.min(1, D.tani / (ZH.CAP * 2)), 22, (N - 4) * o.c * Math.min(1, D.tani / (ZH.CAP * 2)), 8, '#7A7068');
    S.wd = bigBtn(A, L.x, L.y, D.wide ? '▭' : '│', D.wide ? 'רחב' : 'צר', false, 38);
    if (D.lv === 3) { S.shN = bigBtn(A, L.x, L.y - 110, '⬆', 'צפון', w === 'n' && D.shield !== 'n', 30); S.shS = bigBtn(A, L.x + 80, L.y - 50, '⬇', 'דרום', w === 's' && D.shield !== 's', 30); if (w) A.text(w === 'n' ? '🌬 ⬇' : '🌬 ⬆', o.x - 40, o.y + (w === 'n' ? o.c : o.c * (N - 1)), { px: 20 }); }
    A.text('קרנות ' + (D.rang.includes('keren') ? '✓' : '') + '  שוליים ' + (D.rang.includes('pina') ? '✓' : '') + '  אמצע ' + (D.rang.includes('open') ? '✓' : ''), A.W / 2, A.H - (A.H < 460 ? 14 : 30), { px: 14 });
    if (D.ash.reduce((a, b) => a + b, 0) > 0 && !S.did) guide(A, { x: o.x + o.c * 2, y: o.y + o.c * N / 2 }, { x: o.x + o.c * N + 24, y: o.y + o.c * N / 2 });
  },
});

/* ───────── 12 הנרות ───────── */
/** ── tzevet-10 ── he stands straight on the stone and his hand is at the lamp (he bent over the floor beside it, an arm in the air) */
export function lampHand(A, k, N, at) {
  const R = new A.T.Vector3(); k.userData.own7 = true; k.userData.dmutAct = 'idle';
  k.userData.dmutReach = () => { const i = at(), x = N.x + (3 - i) * 0.4, dx = x - k.position.x, dz = N.z - k.position.z, d = Math.hypot(dx, dz) || 1, m = Math.min(d, 1.45) / d; R.set(k.position.x + dx * m, N.top + 0.12 + 0.05 * Math.sin(A.t * 3.1), k.position.z + dz * m); return { R, L: null }; };
}
const lamp7 = (A, i) => A.scr(NE.x + (3 - i) * 0.4, NE.top + 0.02, NE.z);   // ── tzevet-7 ── (the seven lamps of the real menorah)
const lampX = (A, i) => (TNUOT && A.landed ? lamp7(A, i).x : A.W / 2 + (3 - i) * Math.min(96, (A.W - 120) / 7));   // (index 0 = the eastern lamp, on the right of the screen; RTL)
const LY = (A) => (TNUOT && A.landed ? lamp7(A, 3).y - 44 : A.H / 2 + 10);
/** ── tzevet-10 ── a gold lamp on its cup, cut open for the eye: soot in it, the wick in its lip, the oil rising to the line (was a yellow tile) */
function lampPic(A, x, y, L, act, sel, line, dirty, dir = 1) {   // (dir -1 = a lamp on the right: its lip and wick turn left, to the middle one)
  if (dir < 0) { const g0 = A.g; g0.save(); g0.translate(2 * x, 0); g0.scale(-1, 1); lampPic(A, x, y, L, act, sel, line, dirty); g0.restore(); return; }
  const g = A.g, b = new Path2D(), n = new Path2D(); b.moveTo(x - 25, y + 4); b.bezierCurveTo(x - 25, y + 34, x - 12, y + 40, x, y + 40); b.bezierCurveTo(x + 12, y + 40, x + 20, y + 32, x + 30, y + 2); b.closePath();
  n.moveTo(x - 21, y + 7); n.bezierCurveTo(x - 21, y + 30, x - 10, y + 35, x, y + 35); n.bezierCurveTo(x + 10, y + 35, x + 16, y + 28, x + 24, y + 7); n.closePath();
  g.save(); g.globalAlpha = act ? 1 : 0.6; const q = g.createLinearGradient(x - 25, 0, x + 28, 0); q.addColorStop(0, '#8A5F1C'); q.addColorStop(0.35, '#F2CF74'); q.addColorStop(0.6, '#C99A38'); q.addColorStop(1, '#7E5517'); g.fillStyle = q; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 6; g.fillRect(x - 7, y + 38, 14, 7); g.fill(b); g.shadowColor = 'transparent'; g.fillStyle = '#3A2710'; g.fill(n);
  g.save(); g.clip(n); if (dirty && !L.clean && act) { g.fillStyle = '#15110D'; for (let k = 0; k < 14; k++) { g.beginPath(); g.ellipse(x - 16 + (k * 37 % 34), y + 33 - (k * 13 % 12), 5, 3, k, 0, 7); g.fill(); } }
  const oy = y + 36 - 34 * Math.min(1.3, L.oil) / 1.3; if (L.oil > 0.01) { const o = g.createLinearGradient(0, oy, 0, y + 36); o.addColorStop(0, L.oilDone ? '#FFE27A' : '#E8C348'); o.addColorStop(1, '#A87A18'); g.fillStyle = o; g.fillRect(x - 30, oy, 62, 50); g.fillStyle = 'rgba(255,250,210,.7)'; g.fillRect(x - 30, oy, 62, 1.6); } g.restore();
  if (L.wick) { g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = '#F4EAD2'; g.beginPath(); g.moveTo(x - 4, y + 32); g.quadraticCurveTo(x + 8 + (L.crooked ? -12 : 0), y + 22, x + 25 + (L.crooked ? 7 : 0), y - 3 + (L.crooked ? 7 : 0)); g.stroke(); }
  if (line) { const ly = y + 36 - 34 * NR.LINE / 1.3; g.setLineDash([4, 3]); g.lineWidth = 2; g.strokeStyle = '#FFF'; g.beginPath(); g.moveTo(x - 24, ly); g.lineTo(x + 26, ly); g.stroke(); g.setLineDash([]); }
  if (sel) { g.lineWidth = 3; g.strokeStyle = '#FFF'; g.stroke(b); } g.restore();
}
const lampAt = (A, f) => { if (TNUOT) { let b = -1, bd = 45; for (let i = 0; i < 7; i++) { const d = Math.abs(f.x - lampX(A, i)); if (d < bd && Math.abs(f.y - LY(A)) < 110) { bd = d; b = i; } } return b; } for (let i = 0; i < 7; i++) if (Math.abs(f.x - lampX(A, i)) < 40 && Math.abs(f.y - LY(A)) < 70) return i; return -1; };
/** on a phone the seven lamps lay one on another: the lens comes nearer by `k`, and goes back when the work is over */
const nearLens = (k) => { const z = globalThis.__LENS_IN || 1; globalThis.__LENS_IN = k ? z + (k - z) * 0.12 : 0; };
/** level B–C, the plan: what is right for this lamp, in one line, and why the other answer is not */
const planHint = (D, i) => ({ now: 'אחד מהחמישה: מנקים אותו עכשיו', later: 'אחד מהשניים שמחכים: עד אחרי הקטורת', altar: 'הנר המערבי כבה: מביאים לו אש ממזבח העולה' }[markOf(D.lamps, i)]);
const planWhy = (D, i, m) => { const r = markOf(D.lamps, i); return r === 'now' ? (m === 'altar' ? 'קודם מנקים אותו' : 'הוא לא מחכה: מנקים אותו עכשיו') : r === 'later' ? (m === 'altar' ? 'הנר הזה דולק' : 'הוא מחכה עד אחרי הקטורת') : 'הנר כבה: מדליקים אותו ממזבח העולה'; };
export const NEROT_ACT = stationAct({
  dispose() { nearLens(0); },
  k: 'nerot', walk: 'הטבת הנרות · על האבן שלפני המנורה',
  stand: NE.stand, quiet: { x0: -132, x1: -115, z0: 0, z1: 12 }, fire: 0.1,
  model: (lv, n) => makeNerot({ lv, n }),
  place: () => ({ x: NE.x, y: NE.top, z: NE.z }),
  cam: () => (TNUOT ? NE.front : NE.cam),
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(NE.stone.x + (TNUOT ? 0.95 : 0), HF + (TNUOT ? 0.3 : 0.5), NE.stone.z - (TNUOT ? 0 : 0.6));   /* (27.12: the two flames stood on his hat) */ S.k.rotation.y = TNUOT ? -Math.PI / 2 : Math.PI; S.cur = -1; if (TNUOT) lampHand(A, S.k, NE, () => (S.cur >= 0 ? S.cur : 2));
    if (OR && TNUOT) [['48-teni-v3', 0.62, -126.35, 8.05], ['49-kuz-v3', 0.72, -126.75, 7.2]].forEach(([id, h, x, z]) => { const v = kliMesh(id, { h, metal: 1 }); v.position.set(x, HF, z); A.G.add(v); }); },   // ── tzevet-10 ── (Tamid 3:6, 3:9: the ash basket and the jug, both of gold, before the one who kneels)
  frame(dt, A, D, S) {
    if (TNUOT && A.H < 460) nearLens(1.62);
    const f = A.has('pass'); if (!f) return;
    const i = lampAt(A, f); if (i !== S.cur) { if (S.cur >= 0) { const r = D.leave(S.cur); if (r === 'ok') A.snd('chime'); if (r === 'over') A.snd('thud'); } S.cur = i; }
    if (i >= 0) { const r = D.over(i, dt, Math.abs(f.x - lampX(A, i)) / 40); if (r === 'ring') { A.snd('starPop'); A.buzz(12); } }
  },
  claim(f, A, D, S) {
    if (D.phase === 'plan') { for (const b of S.mk || []) if (hitBtn(f, b)) { if (S.sel >= 0) { const r = D.mark(S.sel, b.m); A.snd(r === 'ok' ? 'chime' : 'thud'); if (r === 'wrong') A.pop(A.W / 2, 164, planWhy(D, S.sel, b.m), '#FFC0A0'); S.sel = -1; } return null; } const i = lampAt(A, f); if (i >= 0 && D.marks[i] == null) { S.sel = i; A.snd('ui'); } return null; }
    S.cur = -1; return 'pass';
  },
  up(f, A, D, S) { if (f.role === 'pass') { D.lift(); S.cur = -1; } },
  on: {
    pass(e, A) { A.pop(A.W / 2, 164, { clean: 'מעבר 1: מנקים', wick: 'מעבר 2: פתילה חדשה', oil: 'מעבר 3: שמן עד הקו' }[e.p] || ''); A.snd('chime'); },
    spill(e, A) { A.pop(A.W / 2, 164, 'נשפך על הזהב', '#FFC0A0'); A.buzz(30); },
    golden(e, A, D, S, X) { try { X.play('fanfare'); X.sparks(NE.x, NE.top + 0.3, NE.z, 30); } catch (er) { /* */ } A.pop(A.W / 2, 164, 'מזיגת זהב: חמשה בלי להרים!', '#FFE9A0'); },
    ketoret(e, A) { A.pop(A.W / 2, 164, 'אחרי הקטורת: שני הנרות האחרים. השמן קר, הוא זורם לאט'); },
    crooked(e, A) { A.pop(A.W / 2, 164, 'הפתילה עקומה: עברו במרכז', '#FFC0A0'); },
    passDone(e, A, D, S, X) { try { X.sparks(NE.x, NE.top, NE.z, 10); } catch (er) { /* */ } },
  },
  snapAt: ['passDone'],
  hint(D, S) { if (D.phase === 'plan') return S.sel >= 0 ? planHint(D, S.sel) : 'חמישה נרות מטיבים עכשיו, והשניים שבקצה מחכים. הקישו על נר'; const p = D.pass(); return { clean: 'גררו לאורך הנרות. חכו על כל נר עד הצלצול', wick: 'עכשיו פתילות: עברו לאט באמצע כל נר', oil: 'עכשיו שמן: עברו לנר הבא כשהשמן בקו' }[p] || ''; },
  draw(A, D, S) {
    const y = LY(A);
    if (!TNUOT) A.seg({ x: lampX(A, 6) - 30, y: y + 50 }, { x: lampX(A, 0) + 30, y: y + 50 }, '#C9A23A', 8);
    for (let i = 0; i < 7; i++) {
      const L = D.lamps[i], x = lampX(A, i), act = D.phase === 'plan' ? true : D.phase === 'late' ? D.late.includes(i) : NR.FIVE.includes(i);
      if (TNUOT) { lampPic(A, x, y, L, act, S.sel === i, D.phase === 'oil' || D.phase === 'late', D.phase !== 'plan', i < 3 ? -1 : 1); if ((L.lit && (D.phase === 'plan' || !act)) || L.oilDone) A.text('🔥', x + (i < 3 ? -26 : 26), y - 16 + 2 * Math.sin(A.t * 9 + i), { px: 34, stroke: false }); if (D.marks[i]) A.text({ now: 'להטיב', later: 'להניח', altar: 'להדליק' }[D.marks[i]], x, y - 48, { px: 12 }); if (i === 1) A.text('מערבי', x, y + 62, { px: 11, c: '#CFE0FF' }); continue; }   // ── tzevet-10 ──
      A.rr(x - 26, y - 10, 52, 60, 14, act ? 'rgba(201,162,58,.95)' : 'rgba(201,162,58,.45)', S.sel === i ? '#FFF' : '#8A6A2A', 3);
      if (!L.clean && act && D.phase !== 'plan') A.disc(x, y + 6, 12, '#4A4038');
      if (L.wick) A.seg({ x, y: y + 10 }, { x: x + (L.crooked ? 9 : 0), y: y - 10 }, '#FFF6E0', 4);
      const oy = y + 44 - 50 * Math.min(1.3, L.oil) / 1.3; A.rr(x - 20, oy, 40, y + 46 - oy, 6, L.oilDone ? '#E9C46A' : '#C8A43A');
      if (D.phase === 'oil' || D.phase === 'late') { const ly = y + 44 - 50 * NR.LINE / 1.3; A.seg({ x: x - 24, y: ly }, { x: x + 24, y: ly }, 'rgba(255,255,255,.8)', 2); }
      if ((L.lit && (D.phase === 'plan' || !act)) || L.oilDone) A.text('🔥', x, y - 30 + 2 * Math.sin(A.t * 9 + i), { px: 22, stroke: false });
      if (D.marks[i]) A.text({ now: 'להטיב', later: 'להניח', altar: 'להדליק' }[D.marks[i]], x, y + 78, { px: 12 });
      if (i === 1) A.text('מערבי', x, y + 96, { px: 11, c: '#CFE0FF' });
    }
    if (D.phase === 'plan') S.mk = [['now', '✋', 'להטיב עכשיו'], ['later', '⏳', 'להניח, אחרי הקטורת'], ['altar', '🔥', 'להדליק ממזבח העולה']].map(([m, ic, lb], j) => ({ ...bigBtn(A, A.W / 2 + (j - 1) * 130, A.H - 70, ic, lb, S.sel >= 0, 36), m }));
    if (D.phase === 'plan' && !A.F.size && Object.keys(D.marks).length < 3) { const i = S.sel >= 0 ? S.sel : [3, 1, 0].find((q) => D.marks[q] == null) ?? 3, b = S.sel >= 0 && S.mk.find((q) => q.m === markOf(D.lamps, i)); if (b) A.hand(b.x, b.y + 6); else A.hand(lampX(A, i), y + 26); }
    if (D.phase !== 'plan') { const L = [0, 1, 2, 3, 4, 5, 6].filter((i) => (D.phase === 'late' ? D.late.includes(i) : NR.FIVE.includes(i))); guide(A, { x: lampX(A, L[0]), y: y + 20 }, { x: lampX(A, L[L.length - 1]), y: y + 20 }); }
  },
});

/* ───────── 17 המחתה ───────── */
const mcOrg = (A) => { const low = A.H < 460, c = Math.min(60, (A.W - 200) / (MC.GW + 1), low ? (A.H - 150) / MC.GH : 60); return { x: A.W / 2 - c * (MC.GW + 1) / 2, y: low ? 124 : 130, c }; };   // (27.12: its two lowest rows were below the edge of a phone)
const coalAt = (A, D, f) => { const o = mcOrg(A); return D.coals.findIndex((q) => !q.in && Math.hypot(f.x - (A.W - (o.x + (q.x + 0.5) * o.c)), f.y - (o.y + (q.y + 0.5) * o.c)) < o.c * 0.5); };
export const MACHTA_ACT = stationAct({
  k: 'machta', walk: 'המחתה · מראש המזבח לרגלי הכבש',
  stand: MA.stand, quiet: { x0: -60, x1: -30, z0: 0, z1: 25 },
  model: (lv, n) => makeMachta({ lv, n }),
  place: () => ({ x: MA.pour.x, y: FL + 1.5, z: MA.pour.z }),
  cam: (A, D, S) => (S.m10 || OR ? (D.phase === 'take' ? A.H < 460 ? { eye: [MA.pyre.x - 1.8, 30.2, MA.pyre.z + 9.2], aim: [MA.pyre.x + 1.1, 27.3, MA.pyre.z] } : { eye: [MA.pyre.x - 1.6, 29.6, MA.pyre.z + 7.4], aim: [MA.pyre.x + 1.1, 25.9, MA.pyre.z] } : { eye: [MA.pour.x + 2.9, FL + 4.2, MA.pour.z + 6.6], aim: [MA.pour.x - 0.5, FL + 1.75, MA.pour.z - 0.8] }) : MA.cam),
  build(A, D, S) { if (OR) { S.k = kohenMesh(A); S.g = kohenMesh(A); S.m10 = machta10(A, { pyre: MA.pyre, pour: MA.pour, FL }); S.m10.grip(S.k, S.m10.sil); S.m10.grip(S.g, S.m10.gold); if (D.phase !== 'take') S.m10.scoop(); return; } S.k = kohenMesh(A); S.k.position.set(MA.pour.x + 1.4, FL, MA.pour.z + 1.2); S.k.rotation.y = -2.4; S.sil = A.cyl(0.45, 0.12, A.mat('#C8CCD2', { metalness: 0.6 })); S.sil.position.set(MA.pour.x, FL + 1.6, MA.pour.z); S.gold = A.cyl(0.4, 0.12, A.mat('#C9A23A', { metalness: 0.6 })); S.gold.position.set(MA.pour.x - 0.3, FL + 1.0, MA.pour.z); },
  frame(dt, A, D, S) {
    const f = A.has('tilt'); if (f) { const r = D.pour(clamp((f.y0 - f.y) / 180, 0, 1), dt); if (r === 'spill' && (S.sp = (S.sp || 0) - dt) <= 0) { A.buzz(10); S.sp = 0.2; } }
    if (S.m10) { if (S.m10.frame(dt, D, f ? clamp((f.y0 - f.y) / 180, 0, 1) : 0, S.k, S.g) === 'foot') A.X.shot([MA.pour.x + 2.9, FL + 4.2, MA.pour.z + 6.6], [MA.pour.x - 0.5, FL + 1.75, MA.pour.z - 0.8], 1.3); return; }
    S.sil.rotation.z = f ? clamp((f.y0 - f.y) / 180, 0, 1) * 1.1 : 0; S.gold.position.z = MA.pour.z + D.aim * 0.6;
  },
  claim(f, A, D, S) {
    if (D.phase === 'take') { if (hitBtn(f, S.as)) { D.pushAside(); A.snd('ui'); } else if (hitBtn(f, S.sc)) { if (GOVA1 && D.outer < (D.lv === 1 ? 1 : 2)) { A.snd('thud'); A.buzz(25); if (S.m10) S.m10.stick(); A.pop(A.W / 2, 164, 'הכף נתקעה בגחלים הכבויות: פנו אותן', '#FFC0A0'); } else { const r = D.scoop(); A.snd(r === 'inner' ? 'pop' : 'thud'); if (r === 'outer') A.pop(A.W / 2, 160, 'גחלים כבויות מבחוץ: קודם הזיזו אותן', '#FFC0A0'); } }   /* (bodkim 14: a tap too early skipped the first work) */ return null; }
    if (D.phase === 'pour') return f.x < A.W / 2 ? 'aim' : 'tilt';
    if (D.phase === 'sweep') { const i = coalAt(A, D, f); if (i < 0) return null; f.data = { i }; return 'coal'; }
    if (D.phase === 'psachter') return 'cover';
    return null;
  },
  move(f, A, D) { if (f.role === 'aim') D.setAim((f.x - A.left().x) / 120); },
  up(f, A, D) {
    if (f.role === 'coal') { const dx = f.x - f.x0, dy = f.y - f.y0; if (Math.hypot(dx, dy) < 16) { if (D.tap(f.data.i)) A.snd('pop'); return; } const H9 = Math.abs(dx) > Math.abs(dy), n9 = GOVA1 ? Math.max(1, Math.round((H9 ? Math.abs(dx) : Math.abs(dy)) / mcOrg(A).c)) : 1; let r = null; for (let k = 0; k < n9; k++) { const q = H9 ? D.push(f.data.i, -Math.sign(dx), 0) : D.push(f.data.i, 0, Math.sign(dy)); if (!k || q === 'in') r = q; if (q !== 'ok') break; }   /* (bodkim 14: the coal goes as far as the finger) */ if (r === 'stuck') A.pop(A.W / 2, 164, 'הגחלת תקועה בחריץ: הקישו עליה', '#FFC0A0'); }
    if (f.role === 'cover') { const o = mcOrg(A); D.psachter((A.W - f.x - o.x) / o.c - 0.5, (f.y - o.y) / o.c - 0.5); }
  },
  on: { aside(e, A, D, S) { if (S.m10) S.m10.aside(e.n); }, scoop(e, A, D, S) { if (S.m10) S.m10.scoop(); }, pour(e, A) { A.pop(A.W / 2, 164, 'לרגלי הכבש: מערים מהכסף לזהב'); }, sweep(e, A) { A.pop(A.W / 2, 164, 'קב גחלים התפזר: מכבדים לאמה'); }, psachter(e, A) { A.pop(A.W / 2, 164, 'שבת: כופים עליהן פסכתר, בהנחה אחת'); }, hiss(e, A) { A.snd('chime'); }, roll(e, A) { A.snd('ui'); }, cover(e, A) { A.snd(e.out ? 'thud' : 'starPop'); } },
  snapAt: ['sweep'],
  hint(D) { return { take: D.outer < (D.lv === 1 ? 1 : 2) ? 'קודם מזיזים הצידה את הגחלים הכבויות' : 'עכשיו חותים מהגחלים הזוהרות שבפנים', pour: 'ימין: גררו למעלה והטו. שמאל: כוונו את הזהב', sweep: 'החליקו כל גחלת שמאלה, אל המים. תקועה? הקישו', psachter: 'גררו את הסיר מעל כל הגחלים, ושחררו' }[D.phase] || ''; },
  draw(A, D, S) {
    const R = A.right(), L = A.left();
    if (D.phase === 'take') { S.as = bigBtn(A, L.x, L.y, '↔', `אילך ואילך ${D.outer}/2`, D.outer < 2); S.sc = bigBtn(A, R.x, R.y, '🔥', 'חותים מהפנימיות', D.outer >= (lost(A, D) ? 1 : 2)); if (!A.F.size) { const q = D.outer < (D.lv === 1 ? 1 : 2) ? L : R; A.hand(q.x, q.y + 8); } return; }
    if (D.phase === 'pour' && S.m10) { if (S.m10.at !== 'foot') return; const f = A.has('tilt'); A.text(`כסף ${D.silver.toFixed(1)} קב · זהב ${D.gold.toFixed(1)}/3`, A.W / 2, 150, { px: 15 }); A.button(L.x, L.y, 40, '↔', { label: 'זהב' }); A.button(R.x, R.y, 40, '⤴', { label: 'הטו' }); if (!A.F.size && D.silver > 0.05) A.hand(R.x, R.y - 60); return; }
    if (D.phase === 'pour') {
      const cx = A.W / 2, cy = A.H / 2 - 20, f = A.has('tilt'), t = f ? clamp((f.y0 - f.y) / 180, 0, 1) : 0, sx = cx + D.drift * 140, gx = cx + D.aim * 140;
      A.rr(cx - 80, cy - 90, 160, 28, 12, '#C8CCD2', '#8A8E94', 3); A.text(`כסף ${D.silver.toFixed(1)} קב`, cx, cy - 76, { px: 13, c: '#222', stroke: false });
      if (t > 0.05 && D.silver > 0) for (let k = 0; k < 6; k++) A.disc(sx + Math.sin(A.t * 20 + k) * 4, cy - 50 + k * 16, 5, k % 2 ? '#FF7A2A' : '#FFB040');
      A.rr(gx - 70, cy + 60, 140, 30, 12, '#C9A23A', '#FFE9A0', 3); A.text(`זהב ${D.gold.toFixed(1)}/3`, gx, cy + 75, { px: 13, c: '#3A2A10', stroke: false });
      A.rr(gx - 140 * MC.CATCH[D.lv - 1], cy + 50, 280 * MC.CATCH[D.lv - 1], 6, 3, 'rgba(255,240,160,.6)');
      A.button(L.x, L.y, 40, '↔', { label: 'זהב' }); A.button(R.x, R.y, 40, '⤴', { label: 'הטו' });
      return;
    }
    const o = mcOrg(A);
    for (let y = 0; y < MC.GH; y++) for (let x = 0; x <= MC.GW; x++) { const sx = A.W - (o.x + (x + 1) * o.c), amah = x >= MC.AMAH; A.rr(sx + 1, o.y + y * o.c + 1, o.c - 2, o.c - 2, 6, amah ? (GOVA1 ? 'rgba(80,140,200,.38)' : 'rgba(80,140,200,.7)') : (GOVA1 ? 'rgba(200,190,170,.14)' : 'rgba(200,190,170,.55)'), null); }
    A.text('האמה', A.W - (o.x + (MC.AMAH + 0.5) * o.c), o.y - 16, { px: 14, c: '#CFE6FF' });
    for (const g of D.grooves) if (g.stuck) A.rr(A.W - (o.x + (g.x + 1) * o.c) + 6, o.y + (g.y + 0.5) * o.c - 4, o.c - 12, 8, 4, 'rgba(60,40,20,.8)');
    D.coals.forEach((q) => { if (q.in) return; if (GOVA1 && A.g) { coalPic(A.g, A.W - (o.x + (q.x + 0.5) * o.c), o.y + (q.y + 0.5) * o.c, o.c * 0.36, q.x * 7 + q.y * 3 + 1, A.t); return; } A.disc(A.W - (o.x + (q.x + 0.5) * o.c), o.y + (q.y + 0.5) * o.c, o.c * 0.3, '#FF6A1A', '#FFD24A', 2); });
    if (D.phase === 'psachter') { const f = A.has('cover'); const p = f || { x: A.W / 2, y: A.H - 90 }; A.disc(p.x, p.y, o.c * MC.COVER, 'rgba(150,150,160,.55)', '#E0E0E8', 3); A.text('פסכתר', p.x, p.y, { px: 14 }); }
    if (D.phase === 'sweep') { A.text(GOVA1 ? ((q) => (q === 1 ? 'נשארה גחלת אחת' : `נשארו ${q} גחלים`))(D.coals.filter((c) => !c.in).length) : `דחיפות ${D.pushes} · יעד ${D.par}`, A.W / 2, A.H - (A.H < 460 ? 14 : 30), { px: 14 }); const q = D.coals.find((c) => !c.in && c.y >= 1) || D.coals.find((c) => !c.in); if (q && D.pushes < 3) { const p = { x: A.W - (o.x + (q.x + 0.5) * o.c), y: o.y + (q.y + 0.5) * o.c }; guide(A, p, { x: p.x - o.c * 2.2, y: p.y }); } }
  },
});
// (the sweep grid is drawn mirrored — x grows to the LEFT, toward the amah — so a swipe left pushes a coal toward it)

/* ───────── 18 המגרפה ───────── */
const STONE = { whole: ['#D8D0C0'], wet: ['#7E98AC'], salt: ['#F2F0E6'], crack: ['#B8AC98'] };
const mgOrg = (A) => { if (OR && GOVA1 && A.H < 460) { const c = Math.min(A.W * 0.36 / MG.COLS, (A.H - 160) / MG.ROWS); return { x: 44, y: 128, c }; }   /* (27.12: ten pixels a stone on a phone) */ if (OR && GOVA1) { const c = Math.min(A.W * 0.4 / MG.COLS, (A.H - 330) / MG.ROWS, 100); return { x: 60, y: 172, c }; } if (OR) { const c = Math.min((A.W - 260) / MG.COLS, (A.H - 330) / MG.ROWS, 118); return { x: A.W / 2 - c * MG.COLS / 2, y: 172, c }; } const c = Math.min(70, (A.W - 240) / MG.COLS); return { x: A.W / 2 - c * MG.COLS / 2, y: 110, c }; };
/** the stone's own look (rule 67 r1, Gemini: no names): wet = a sky streak, salt = white crystals, cracked = a dark crack, whole = smooth */
function stoneLook(A, s, p, c) {
  if (s === 'wet') { A.seg({ x: p.x - c * 0.3, y: p.y - c * 0.2 }, { x: p.x + c * 0.15, y: p.y - c * 0.32 }, 'rgba(220,240,255,.85)', 4); A.seg({ x: p.x - c * 0.1, y: p.y + c * 0.12 }, { x: p.x + c * 0.28, y: p.y }, 'rgba(220,240,255,.5)', 3); }
  if (s === 'salt') for (let k = 0; k < 7; k++) A.disc(p.x + Math.cos(k * 2.4) * c * 0.3, p.y + Math.sin(k * 1.7) * c * 0.3, 2.5, '#FFFFFF', 'rgba(160,150,130,.6)', 1);
  if (s === 'crack') { A.seg({ x: p.x - c * 0.38, y: p.y - c * 0.1 }, { x: p.x - c * 0.05, y: p.y + c * 0.08 }, '#3A3020', 3); A.seg({ x: p.x - c * 0.05, y: p.y + c * 0.08 }, { x: p.x + c * 0.36, y: p.y - c * 0.16 }, '#3A3020', 3); }
}
const mgXY = (A, i) => { const o = mgOrg(A); return { x: o.x + (i % MG.COLS + 0.5) * o.c, y: o.y + (MG.ROWS - 1 - Math.floor(i / MG.COLS) + 0.5) * o.c }; };
export const MAGREFA_ACT = stationAct({
  k: 'magrefa', walk: 'המגרפה · בין האולם ולמזבח',
  stand: MF.stand, quiet: { x0: -80, x1: -50, z0: -12, z1: 12 },
  model: (lv, n) => makeMagrefa({ lv, n }),
  place: () => ({ x: -66, y: FL + 1, z: 0 }),
  cam: () => (GOVA1 ? { eye: [-52.9, FL + 4.7, 9.6], aim: innerHeight < 460 ? [-60.4, FL + 3.1, 0.4] : [-60, FL + 1.9, -0.6] } : MF.cam),   /* (the eye stood inside the altar and was pushed to where his head was cut) */
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(MF.from.x, FL, MF.from.z + 1); S.k.rotation.y = -Math.PI / 2; S.show = null; if (GOVA1) S.men9 = magrefaMan(A, S, MF); },
  frame(dt, A, D, S, X) {
    if (S.men9) S.men9(dt, D); if (!S.show) return; S.show.t += dt; const t = S.show.t;
    if (!S.show.b2 && t > 0.7) { S.show.b2 = 1; A.snd('ui'); A.buzz(10); }
    if (!S.show.b3 && t > 1.4) { S.show.b3 = 1; A.snd('thud'); A.buzz(30); if (GOVA1) { const go9 = D.lv === 1 ? null : D.lv === 2 ? D.lit : D.target, at9 = D.lv === 2 ? D.land : D.stop, ok = go9 == null ? D.power >= 0.4 : at9 === go9; A.pop(A.W / 2, 164, go9 == null ? (ok ? 'זריקה רחוקה!' : 'זריקה קצרה. משכו חזק יותר') : ok ? 'בול על האבן המוארת!' : 'קרוב. האבן המוארת הייתה ליד', ok ? '#FFE9A0' : '#FFC0A0'); } }
    if (!S.show.v && t > 1.8) { S.show.v = 1; const loud = D.power; A.snd('fanfare'); A.buzz([40, 30, 60]); try { const h = MF.high, k = 0.45 + 0.55 * loud; X.shot([MF.from.x + (h.eye[0] - MF.from.x) * k, FL + (h.eye[1] - FL) * k, (h.eye[2]) * k], h.aim, 1.2); } catch (e) { /* */ } }
    if (!S.show.end && t > 4.6) { S.show.end = 1; D.after(); }
  },
  claim(f, A, D) { if (D.phase !== 'throw') return null; const R = A.right(); if (Math.hypot(f.x - R.x, f.y - R.y) > (A.H < 460 ? 190 : 140)) return null; return 'pull'; },
  up(f, A, D, S) { if (f.role !== 'pull') return; const dx = f.x - f.x0, dy = f.y - f.y0, p = clamp(dy / (A.H < 460 ? 170 : 240), 0, 1); if (p < 0.08) return; D.throw(p, clamp(dx / 160, -1, 1)); S.show = { t: 0 }; A.snd('pop'); },
  on: {},
  hint(D) { return D.phase === 'throw' ? (D.lv === 1 ? 'משכו את המגרפה למטה, ושחררו: זריקה אחת!' : D.lv === 2 ? 'כוונו אל האבן המוארת. אבן רטובה מחליקה' : 'עצרו על האבן המוארת. רטובה מחליקה, מלוחה עוצרת') : ''; },
  draw(A, D, S) {
    const o = mgOrg(A), M9 = GOVA1 && OR; if (M9 && S.show && S.show.t < 2 && D.phase !== 'throw') { if (S.show.t > 0.72) A.text('1 נחיתה', 80, 160, { px: 15 }); if (S.show.t > 1.0) A.text('2 החלקה', 80, 186, { px: 15 }); if (S.show.t > 1.42) A.text('3 עצירה', 80, 212, { px: 15 }); return; }   // ── bamai-2 ── (the throw itself is seen, nothing over it)
    if (M9 && S.show && D.phase !== 'throw') { const y0 = A.H - 118; panel(A, A.W / 2 - 230, y0, 460, 104, 'קול המגרפה'); A.text('🏃 הכהנים רצים להשתחוות', A.W / 2, y0 + 40, { px: 15 }); A.text('🎵 הלויים נכנסים לדבר בשיר', A.W / 2, y0 + 62, { px: 15 }); A.text('🚪 ראש המעמד מעמיד את הטמאים בשער המזרח', A.W / 2, y0 + 84, { px: 15 }); return; }   // (27.12: the board of stones stayed over the view)
    if (OR) { A.g.save(); A.g.shadowColor = 'rgba(0,0,0,.55)'; A.g.shadowBlur = 18; A.g.shadowOffsetY = 8; A.g.fillStyle = '#5B4F3D'; A.g.fillRect(o.x, o.y, o.c * MG.COLS, o.c * MG.ROWS); A.g.restore(); } A.text('האולם', o.x + o.c * MG.COLS / 2, o.y - 18, { px: 14 }); A.text('המזבח', o.x + o.c * MG.COLS / 2, o.y + MG.ROWS * o.c + 18, { px: 14 });
    D.stones.forEach((s, i) => { const p = mgXY(A, i), lit = i === D.lit || i === D.target; if (OR) { flagstone(A, p.x, p.y, o.c, s, lit ? '#FFD24A' : D.marks.includes(i) ? 'rgba(255,240,160,.8)' : null, lit ? 5 + Math.sin(A.t * 6) : 3, i + 1); return; } A.rr(p.x - o.c / 2 + 2, p.y - o.c / 2 + 2, o.c - 4, o.c - 4, 8, STONE[s][0], lit ? '#FFD24A' : D.marks.includes(i) ? 'rgba(255,240,160,.6)' : 'rgba(0,0,0,.25)', lit ? 4 + Math.sin(A.t * 6) : 2); stoneLook(A, s, p, o.c); });
    if (D.phase === 'throw') {
      const R = A.right(), f = A.has('pull');
      if (f) { const p = clamp((f.y - f.y0) / (A.H < 460 ? 170 : 240), 0, 1), L = D.landOf(p, clamp((f.x - f.x0) / 160, -1, 1)); const q = mgXY(A, L.r * MG.COLS + L.c); A.rr(q.x - o.c * 1.4, q.y - o.c * 0.9, o.c * 2.8, o.c * 1.8, o.c * 0.9, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.35)', 2); A.seg(R, f, '#FFD24A', 4); }   // (rule 67 r1: a wide zone, not the spot)
      A.button(R.x, R.y - (A.H < 460 ? 60 : 0), 44, '⛏', { label: 'משכו ושחררו', line: f ? '#FFD24A' : null }); guide(A, { x: R.x, y: R.y - (A.H < 460 ? 60 : 0) }, { x: R.x, y: R.y + 80 });
    } else if (S.show) {
      const t = S.show.t, path = D.path; let pos;
      if (t < 0.7) { const q = mgXY(A, D.land), u = t / 0.7; pos = { x: A.W / 2 + (q.x - A.W / 2) * u, y: A.H - 40 + (q.y - A.H + 40) * u - 120 * Math.sin(u * Math.PI) }; }
      else { const u = clamp((t - 0.7) / 0.7, 0, 1) * (path.length - 1), a = Math.floor(u), b = Math.min(path.length - 1, a + 1), pa = mgXY(A, path[a]), pb = mgXY(A, path[b]); pos = { x: pa.x + (pb.x - pa.x) * (u - a), y: pa.y + (pb.y - pa.y) * (u - a) }; }
      A.text('⛏', pos.x, pos.y, { px: 34, stroke: false });
      if (t > 0.7) A.text('1 נחיתה', 80, 160, { px: 15 }); if (t > 1.0) A.text('2 החלקה', 80, 186, { px: 15 }); if (t > 1.4) A.text('3 עצירה', 80, 212, { px: 15 });
      if (t > 1.8) { const y0 = A.H - 150; panel(A, A.W / 2 - 260, y0, 520, 116, 'קול המגרפה'); A.text('🏃 הכהנים רצים להשתחוות', A.W / 2, y0 + 44, { px: 16 }); A.text('🎵 הלויים נכנסים לדבר בשיר', A.W / 2, y0 + 68, { px: 16 }); A.text('🚪 ראש המעמד מעמיד את הטמאים בשער המזרח', A.W / 2, y0 + 92, { px: 16 }); }
    }
  },
});
