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
import { makeChotamot, makeMalbish, makeAvtinas, SEALS, CH, GARB, GARB_NAME, SIZES, SAM, AV } from './m-lishkot3.js';
import { makeShayara, SY } from './m-shayara.js';
import { stationAct, S3, FL, kohenMesh, panel, bigBtn, hitBtn, inRect, LIFT } from './kit159.js';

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
  build(A, D, S) { A.box(5, 1, 2.2, A.mat('#8A6A4A', { flatShading: true }), CT.x, FL + 0.5, CT.z); S.k = kohenMesh(A, { robe: '#8A7A5A' }); S.k.position.set(CT.x - 3, FL, CT.z + 1.5); },
  frame(dt, A, D, S) { const f = A.has('pour'); if (f && S.v) D.pour(S.v, Math.max(0, Math.min(1, (f.y0 - f.y) / 140)), dt); },
  claim(f, A, D, S) {
    if (D.phase === 'pour') { const v = vesAt(A, f); if (v && !D.portion().graded[v]) { S.v = v; return 'pour'; } return null; }
    if (D.phase === 'table') { if (hitBtn(f, S.hek)) { res(A, D.settle('hekdesh')); return null; } if (hitBtn(f, S.yoc)) { res(A, D.settle('yochanan')); return null; } const s = tableAt(A, D, f, 'seals'); if (s) { S.line = { s, x: f.x, y: f.y }; return 'link'; } return null; }
    return null;
  },
  move(f, A, D, S) { if (S.line) { S.line.x = f.x; S.line.y = f.y; } },
  up(f, A, D, S) {
    if (f.role === 'pour') { const g = D.stop(S.v); S.v = null; if (g) A.snd(g >= 40 ? 'chime' : 'thud'); }
    if (f.role === 'link' && S.line) { const c = tableAt(A, D, f, 'coins'); if (c) { const r = D.link(S.line.s.id, c.id); A.snd(r === 'wrong' ? 'thud' : 'pop'); if (r === 'wrong') A.pop(A.W / 2, 220, 'החותם הזה לא שווה את המטבע הזה', '#FFC0A0'); } S.line = null; }
  },
  on: { spill(e, A) { A.pop(A.W / 2, 220, 'נשפך מעבר לקו', '#FFC0A0'); }, portion(e, A, D, S, X) { A.snd('starPop'); try { X.sparks(CT.x, FL + 2, CT.z, 10); } catch (er) { /* */ } }, evening(e, A) { A.pop(A.W / 2, 200, 'ערב: החשבון מול הקופה'); }, settled(e, A) { A.snd('fanfare'); } },
  hint(D) { if (D.phase === 'pour') { const p = D.portion(); return `חותם ${SEALS[p.seal].name}${SEALS[p.seal].rows > 1 ? ` (מנה ${p.r + 1} מתוך 3)` : ''}: געו בכלי וגררו למעלה. מלאו עד קו האור`; } return D.phase === 'table' ? 'חברו בקו כל חותם למטבע שלו. מה שנשאר בלי זוג — לאן?' : ''; },
  draw(A, D, S) {
    if (D.phase === 'pour') {
      const p = D.portion(), sl = SEALS[p.seal];
      panel(A, 30, 160, 170, 90, 'החותם'); A.text('🔖 ' + sl.name, 115, 205, { px: 22 }); A.text('נסכי ' + sl.of, 115, 232, { px: 12 });
      vessels(A).forEach((r) => { const V = VES[r.v], fill = Math.min(V.top * 1.2, p.fill[r.v]), tgt = D.target(r.v), y = (q) => r.y + r.h - r.h * q / V.top;
        A.rr(r.x, r.y, r.w, r.h, 12, 'rgba(240,236,224,.15)', p.graded[r.v] ? (p.graded[r.v] >= 40 ? '#9FD08A' : '#FFD24A') : '#FFE9A0', 3);
        A.rr(r.x + 4, y(fill), r.w - 8, r.y + r.h - y(fill) - 4, 8, V.c);
        for (let q = 1; q <= V.top; q++) A.seg({ x: r.x, y: y(q) }, { x: r.x + 10, y: y(q) }, 'rgba(255,255,255,.5)', 2);
        A.seg({ x: r.x - 8, y: y(tgt) }, { x: r.x + r.w + 8, y: y(tgt) }, `rgba(255,240,160,${0.65 + 0.35 * Math.sin(A.t * 5)})`, 4);
        A.text(V.name, r.x + r.w / 2, r.y + r.h + 18, { px: 14 }); if (S.v === r.v) A.text('🫗', r.x + r.w / 2, r.y - 26, { px: 28, stroke: false }); });
    }
    if (D.phase === 'table') {
      const T = D.table(); T.seals.forEach((s) => { const p = tPos(A, D, 'seals', s.id); A.rr(p.x - 40, p.y - 26, 80, 52, 12, 'rgba(240,232,212,.95)', D.links[s.id] ? '#9FD08A' : '#8A6A3A', 3); A.text('🔖 ' + SEALS[s.seal].name, p.x, p.y, { px: 15, stroke: false, c: '#3A2A10' }); });
      T.coins.forEach((c) => { const p = tPos(A, D, 'coins', c.id); A.disc(p.x, p.y, 26, '#D8B84A', Object.values(D.links).includes(c.id) ? '#9FD08A' : '#8A6A3A', 3); A.text(c.seal ? SEALS[c.seal].name[0] : '?', p.x, p.y, { px: 16, stroke: false, c: '#3A2A10' }); });
      for (const [sid, cid] of Object.entries(D.links)) A.seg(tPos(A, D, 'seals', sid), tPos(A, D, 'coins', cid), '#9FD08A', 3);
      if (S.line) A.seg(tPos(A, D, 'seals', S.line.s.id), S.line, '#FFD24A', 3);
      S.hek = bigBtn(A, A.W - 90, A.H - 100, '🏛', 'לקופת ההקדש', Object.keys(D.links).length >= Math.min(T.seals.length, T.coins.length));
      S.yoc = bigBtn(A, 90, A.H - 100, '👛', 'יוחנן משלם', Object.keys(D.links).length >= Math.min(T.seals.length, T.coins.length));
    }
  },
});
function res(A, r) { if (r === 'notYet') A.pop(A.W / 2, 220, 'קודם חברו את כל הזוגות'); else if (r === 'wrong') A.pop(A.W / 2, 220, 'מותירות — להקדש; חסרות — יוחנן משלם מביתו', '#FFC0A0'); }
function vessels(A) { const w = 90, h = Math.min(220, A.H - 320), y = A.H - h - 70; return CH.VESSELS.map((v, i) => ({ v, x: A.W / 2 - 160 + i * 130, y, w, h })); }
const vesAt = (A, f) => { const r = vessels(A).find((q) => f.x >= q.x - 20 && f.x <= q.x + q.w + 20 && f.y >= q.y - 40 && f.y <= q.y + q.h + 30); return r ? r.v : null; };
function tPos(A, D, row, id) { const T = D.table(), L = T[row], i = L.findIndex((q) => q.id === id), n = L.length; return { x: A.W / 2 - (n - 1) * 60 + i * 120, y: row === 'seals' ? 190 : A.H / 2 + 40 }; }
function tableAt(A, D, f, row) { for (const q of D.table()[row]) { const p = tPos(A, D, row, q.id); if (Math.hypot(f.x - p.x, f.y - p.y) < 44) return q; } return null; }

/* ───────── המלביש ───────── */
export const MALBISH_ACT = stationAct({
  k: 'malbish', walk: 'המלביש · כהן בבגד קרוע', quiet: false,
  stand: { x: MB.x + 4, z: MB.z + 6 },
  model: (lv, n) => makeMalbish({ lv, n }),
  place: () => ({ x: MB.x, y: FL + 2, z: MB.z }),
  cam: () => MB.cam,
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(MB.x, FL, MB.z); S.post = A.box(0.2, 3.4, 0.2, A.mat('#8A6A3A'), MB.x + 1.4, FL + 1.7, MB.z); },
  frame(dt, A, D, S) { const k = D.cur(); if (k) { S.k.scale.set(0.85 + 0.12 * k.g, 0.85 + 0.12 * k.h, 0.85 + 0.12 * k.g); } },
  claim(f, A, D, S) {
    if (D.phase === 'dress') { const t = tileAt(A, f); if (t) { S.drag = { ...t, x: f.x, y: f.y - LIFT }; return 'garb'; } return null; }
    if (D.phase === 'wicks') { const i = D.kohanim.findIndex((k) => !k.worn); if (i >= 0) { S.drag = { worn: i, x: f.x, y: f.y - LIFT }; return 'worn'; } }
    return null;
  },
  move(f, A, D, S) { if (S.drag) { S.drag.x = f.x; S.drag.y = f.y - LIFT; } },
  up(f, A, D, S) {
    const d = S.drag; S.drag = null; if (!d) return;
    if (f.role === 'garb') { const k = A.scr(MB.x, FL + 2, MB.z); if (Math.hypot(d.x - k.x, d.y - k.y) > 120) return; const r = D.dress(d.item, d.s); A.snd(r === 'ok' ? 'pop' : 'thud'); if (r === 'order') A.pop(A.W / 2, 220, `קודם: ${GARB_NAME[GARB[D.cur().on.length]]}`, '#FFC0A0'); if (r === 'big') A.pop(A.W / 2, 220, 'גדול מדי: נגרר', '#FFC0A0'); if (r === 'small') A.pop(A.W / 2, 220, 'קטן מדי: לא מגיע', '#FFC0A0'); }
    if (f.role === 'worn') { const to = d.x > A.W / 2 ? 'wicks' : 'bin'; const r = D.worn(d.worn, to); A.snd(r === 'wrong' ? 'thud' : 'pop'); if (r === 'wrong') A.pop(A.W / 2, 220, 'מבלאי בגדי כהונה עושים פתילות', '#FFC0A0'); }
  },
  on: { ready(e, A, D, S, X) { A.snd('starPop'); try { X.sparks(MB.x, FL + 2.5, MB.z, 14); } catch (er) { /* */ } } },
  hint(D) { return D.phase === 'dress' ? 'גררו בגד במידה הנכונה אל הכהן, לפי הסדר: מכנסיים, כתונת, אבנט, מגבעת' : D.phase === 'wicks' ? 'הבגד הבלוי: לסל הפתילות (ימין) או לפח (שמאל)?' : ''; },
  draw(A, D, S) {
    const k = D.cur();
    if (k) { const p = A.scr(MB.x + 1.4, FL, MB.z); A.text(`גובה: ${['נמוך', 'בינוני', 'גבוה'][k.h]} · היקף: ${['צר', 'בינוני', 'רחב'][k.g]}`, A.W / 2, 160, { px: 15 }); A.text(`כהן ${D.ki + 1} מתוך ${D.kohanim.length}`, A.W / 2, 184, { px: 13 }); A.text('📏', p.x + 20, p.y - 40, { px: 24, stroke: false }); k.on.forEach((g, i) => A.text('✓ ' + GARB_NAME[g], 90, 220 + i * 22, { px: 13, c: '#CFF0C0' })); }
    if (D.phase === 'dress') tiles(A).forEach((t) => { if (S.drag && S.drag.item === t.item && S.drag.s === t.s) return; A.rr(t.x, t.y, t.w, t.h, 10, 'rgba(240,236,224,.9)', '#8A6A3A', 2); A.text(GARB_NAME[t.item], t.x + t.w / 2, t.y + 14, { px: 11, stroke: false, c: '#3A2A10' }); A.text(SIZES[t.s], t.x + t.w / 2, t.y + 32, { px: 16, stroke: false, c: '#3A2A10' }); });
    if (D.phase === 'wicks') { panel(A, 40, A.H - 170, 200, 110, '🗑 לפח'); panel(A, A.W - 240, A.H - 170, 200, 110, '🪔 סל הפתילות'); }
    if (S.drag) A.text(S.drag.item ? `${GARB_NAME[S.drag.item]} ${SIZES[S.drag.s]}` : '🧺 בגד בלוי', S.drag.x, S.drag.y, { px: 18 });
  },
});
function tiles(A) { const w = 66, h = 42, out = [], x0 = A.W - 4 * (w + 6) - 16, y0 = A.H - 3 * (h + 6) - 14; GARB.forEach((item, i) => SIZES.forEach((_, s) => out.push({ item, s, x: x0 + (3 - i) * (w + 6), y: y0 + s * (h + 6), w, h }))); return out; }   // (the probe: one row of 12 ran off the screen) a 4 × 3 grid at the right: a column per garment, a row per size
const tileAt = (A, f) => tiles(A).find((t) => inRect(f, t)) || null;

/* ───────── בית אבטינס ───────── */
const SAMC = { resin: '#C8962A', bark: '#7A4A2A', crystal: '#E8E0D0' };
export const AVTINAS_ACT = stationAct({
  k: 'avtinas', walk: 'בית אבטינס · פיטום הקטורת', quiet: false,
  stand: { x: AT.door.x + 3, z: AT.door.z + 5 },
  model: (lv, n) => makeAvtinas({ lv, n }),
  place: () => ({ x: AT.door.x, y: FL + 2, z: AT.door.z }),
  cam: () => AT.cam,
  build(A, D, S, X) { S.m = A.cyl(0.7, 0.8, A.mat('#7A7A80', { flatShading: true }), A.G, 12); S.m.position.set(AT.door.x, FL + 0.4, AT.door.z + 1); S.k = kohenMesh(A); S.k.position.set(AT.door.x + 1.6, FL, AT.door.z + 1.6); try { S.jar = X.M.st.stock | 0; } catch (e) { S.jar = 0; } },
  frame(dt, A, D) { D.tick(dt); },
  claim(f, A, D, S) { if (D.phase !== 'grind') return null; f.data = { t: A.t, ang: Math.atan2(f.y - A.H / 2, f.x - A.W / 2), sw: 0, len: 0, lx: f.x, ly: f.y }; return 'pestle'; },
  move(f, A, D) {
    const c = { x: A.W / 2, y: A.H / 2 + 20 }, a = Math.atan2(f.y - c.y, f.x - c.x), d = f.data; let da = a - d.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; d.ang = a; d.sw += Math.abs(da);
    d.len += Math.hypot(f.x - d.lx, f.y - d.ly); d.lx = f.x; d.ly = f.y;
    if (d.sw >= 1.2) { d.sw = 0; d.len = 0; D.stroke('circle'); A.snd('xpTick'); }
    else if (d.len >= 70 && d.sw < 0.5) { d.len = 0; d.sw = 0; D.stroke('scrape'); A.snd('ui'); }
  },
  up(f, A, D) { if (Math.hypot(f.x - f.x0, f.y - f.y0) < 14) { D.stroke('pound'); A.snd('thud'); A.buzz(8); } },
  on: { call(e, A) { A.snd('bell'); }, echo(e, A) { A.pop(A.W / 2, 180, '"היטב הדק!" — הולם כפול', '#FFD24A'); A.buzz(20); }, powder(e, A, D, S, X) { try { X.dust(AT.door.x, FL + 1.4, AT.door.z + 1, 20, 1.2); X.play('chime'); } catch (er) { /* */ } } },
  hint(D) { if (D.phase !== 'grind') return ''; const m = D.top(); return `${SAM[m].name} למעלה: ${{ scrape: 'גרדו במשיכה ארוכה', pound: 'הלמו בהקשות', circle: 'אספו בסיבוב' }[SAM[m].move]}`; },
  draw(A, D, S) {
    const c = { x: A.W / 2, y: A.H / 2 + 20 }, m = D.phase === 'grind' ? D.top() : null;
    A.disc(c.x, c.y, 150, 'rgba(90,90,96,.92)', '#C9C9D0', 6);
    for (const q of D.pool) { const f = Math.min(1, D.fine[q]), n = Math.round(14 * (1 - f)) + 3; for (let i = 0; i < n; i++) { const a = i * 2.4 + q.length, r = (q === 'crystal' ? 120 : q === 'resin' ? 135 : 60) - (q === m ? 0 : 20) - i * (q === 'bark' ? 3 : 1); A.disc(c.x + Math.cos(a) * r * 0.8, c.y + Math.sin(a) * r * 0.8, (q === 'bark' ? 7 : 5) * (1 - f * 0.6), SAMC[q], q === m ? '#FFF' : null, 1); } }
    D.pool.forEach((q, i) => { const x = A.W / 2 - (D.pool.length - 1) * 80 + i * 160, f = Math.min(1, D.fine[q]); A.text(SAM[q].name, x, A.H - 70, { px: 14, c: q === m ? '#FFD24A' : '#FFF6E0' }); A.rr(x - 50, A.H - 54, 100, 10, 5, 'rgba(255,255,255,.15)'); A.rr(x - 50, A.H - 54, 100 * f, 10, 5, f >= 0.95 ? '#9FD08A' : '#FFD24A'); });
    if (D.phase === 'grind' && D.t - D.lastCall < AV.WIN + 0.3 && D.calls) A.text(D.answered ? '"היטב הדק"' : '"הדק היטב…"', c.x, c.y - 180, { px: 22, c: '#FFE9A0' });
    A.rr(A.W - 80, 170, 40, 120, 10, 'rgba(240,236,224,.15)', '#FFE9A0', 2); A.rr(A.W - 76, 170 + 116 * (1 - Math.min(12, S.jar) / 12), 32, 116 * Math.min(12, S.jar) / 12, 8, '#C8962A'); A.text('המלאי', A.W - 60, 304, { px: 12 });
    A.rr(A.W / 2 - 100, 150, 200, 8, 4, 'rgba(255,255,255,.15)'); A.rr(A.W / 2 - 100, 150, 200 * Math.min(1, D.t / AV.T), 8, 4, '#C8962A');
  },
});

/* ───────── שיירת העצים ───────── */
const VC = { a: '#E9A04A', b: '#6FB8E8', c: '#9FD08A' };
export const SHAYARA_ACT = stationAct({
  k: 'shayara', walk: 'שיירת עצי המערכה · עוטף ירושלים', quiet: false, endMs: (D) => (D.last && D.last.log ? D.last.log.length * 250 + 1400 : 1800),
  stand: { x: 0, z: 40 },
  model: (lv, n, X) => makeShayara({ lv, n, roads: roadsOf(X) }),
  place: () => ({ x: 0, y: FL + 2, z: 0 }),
  cam: () => S3.shayara.cam,
  build(A, D, S) { S.sel = D.villages[0].id; S.play = null; },
  frame(dt, A, D, S) { if (S.play) { S.play.t += dt * 4; if (S.play.t >= S.play.R.log.length + 2) S.play = null; } },
  claim(f, A, D, S) {
    if (S.play || D.done) return null;
    if (hitBtn(f, S.goB)) { const r = D.go(); if (r === 'notReady') A.pop(A.W / 2, 220, 'כל שיירה צריכה דרך עד שער ההר'); else S.play = { R: D.last, t: 0 }; return null; }
    for (const v of D.villages) if (hitBtn(f, S['v' + v.id])) { S.sel = v.id; A.snd('ui'); return null; }
    const c = cellOf(A, f); if (!c) return null;
    const P = D.paths[S.sel], last = P[P.length - 1];
    if (D.map.plaza.some((p) => p[0] === c[0] && p[1] === c[1]) && P.some((q) => q[0] === c[0] && q[1] === c[1]) && !(last[0] === c[0] && last[1] === c[1])) { D.wait(S.sel, c); A.snd('ui'); return null; }
    f.data = { last: last.slice() }; return 'draw';
  },
  move(f, A, D, S) { const c = cellOf(A, f); if (!c) return; const r = D.draw(S.sel, c); if (r === 'ok' || r === 'gate' || r === 'back') A.snd('xpTick'); },
  on: { stuck(e, A) { A.buzz(40); A.snd('crack'); setTimeout(() => A.pop(A.W / 2, 200, 'נפגשו במעבר הצר: החמורים נוערים. חזרו לתכנון', '#FFC0A0'), 1500); }, arrived(e, A) { A.snd('fanfare'); } },
  hint(D, S) { return D.phase === 'plan' ? 'בחרו שיירה וציירו את דרכה עד שער ההר. במעבר הצר רק אחת בכל פעם: "חכה כאן" ברחבה' : ''; },
  draw(A, D, S) {
    const G = mapG(A), M = D.map, k = (x, y) => x + ',' + y;
    A.rr(G.x - 10, G.y - 10, G.s * SY.W + 20, G.s * SY.H + 20, 14, 'rgba(60,70,40,.92)', '#C9A43A', 3);
    for (let y = 0; y < SY.H; y++) for (let x = 0; x < SY.W; x++) {
      const px = G.x + x * G.s, py = G.y + y * G.s, kk = k(x, y);
      if (M.rocks.has(kk)) { A.rr(px + 2, py + 2, G.s - 4, G.s - 4, 6, '#6A5A4A'); continue; }
      A.rr(px + 2, py + 2, G.s - 4, G.s - 4, 6, D.roads.has(kk) ? 'rgba(220,200,150,.45)' : M.up.has(kk) ? 'rgba(140,120,80,.55)' : 'rgba(120,140,80,.45)');
      if (M.up.has(kk)) A.text('⛰', px + G.s / 2, py + G.s / 2, { px: 12, stroke: false });
    }
    for (const n of M.narrow) { const px = G.x + n[0] * G.s, py = G.y + n[1] * G.s; A.rr(px + 2, py + 2, G.s - 4, G.s - 4, 6, 'rgba(180,90,40,.7)', '#FFD24A', 2); A.text('🌉', px + G.s / 2, py + G.s / 2, { px: 16, stroke: false }); }
    for (const p of M.plaza) { const px = G.x + p[0] * G.s, py = G.y + p[1] * G.s; A.rr(px + 4, py + 4, G.s - 8, G.s - 8, 10, null, '#FFF6E0', 2); }
    const gp = cellC(G, M.gate); A.text('⛩', gp.x, gp.y, { px: 22, stroke: false }); A.text('שער ההר', gp.x, gp.y + G.s / 2 + 6, { px: 11 });
    for (const v of D.villages) {
      const P = D.paths[v.id]; for (let i = 1; i < P.length; i++) A.seg(cellC(G, P[i - 1]), cellC(G, P[i]), VC[v.id], v.id === S.sel ? 6 : 4);
      const vp = cellC(G, v.at); A.text('🏘', vp.x, vp.y, { px: 20, stroke: false });
      for (const w of D.waits) if (w.startsWith(v.id + '@')) { const [x, y] = w.split('@')[1].split(',').map(Number); const q = cellC(G, [x, y]); A.text('✋', q.x, q.y, { px: 18, stroke: false }); }
    }
    // the caravans: at their start, or played back beat by beat
    D.villages.forEach((v, j) => { const P = D.paths[v.id]; let i = 0; if (S.play) { const L = S.play.R.log, b = Math.min(L.length - 1, Math.floor(S.play.t)); i = (L[b] || [])[j] || 0; } else if (D.done) i = P.length - 1; const q = cellC(G, P[Math.min(i, P.length - 1)]); A.disc(q.x, q.y, G.s * 0.32, VC[v.id], '#FFF', 2); A.text('🫏', q.x, q.y, { px: 14, stroke: false }); });
    if (S.play && !S.play.R.ok && S.play.R.stuck && S.play.t > S.play.R.log.length - 1) { const q = cellC(G, S.play.R.stuck.cell); A.disc(q.x, q.y, G.s * 0.5, null, '#FF3A2A', 4); }
    const R = A.right(); D.villages.forEach((v, i) => { S['v' + v.id] = bigBtn(A, 70, 190 + i * 100, '🫏', v.name, v.id === S.sel, 34); A.disc(70, 190 + i * 100, 40, null, VC[v.id], 3); });
    S.goB = bigBtn(A, R.x, R.y, '▶', 'צאו', D.ready() && !S.play);
  },
});
function mapG(A) { const s = Math.min((A.W - 300) / SY.W, (A.H - 230) / SY.H); return { s, x: A.W / 2 - (s * SY.W) / 2, y: 160 }; }
const cellC = (G, c) => ({ x: G.x + c[0] * G.s + G.s / 2, y: G.y + c[1] * G.s + G.s / 2 });
function cellOf(A, f) { const G = mapG(A), x = Math.floor((f.x - G.x) / G.s), y = Math.floor((f.y - G.y) / G.s); return x >= 0 && y >= 0 && x < SY.W && y < SY.H ? [x, y] : null; }
