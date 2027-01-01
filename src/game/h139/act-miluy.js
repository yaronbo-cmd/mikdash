/* ── build 139 ── h139/act-miluy.js — minigame 4 "ממלאים את העמק" in the world (spec v6 §3.4, §12.4; the rules: m-miluy.js).
 * The valley between the wall and the Mount's rock is filled column by column (the south-west: 2 columns of 3 cells, the deep one by the
 * wall; the south: 3 columns, 9 cells). The camera: a cross-section from the side — the wall on the left, the rock on the right.
 * The fill may rise only to the SAFE LINE the wall's courses make (site.js safeOf: courses / needed × the column's depth).
 *  · a dumping point over each column (64 dp): tap it, the ox wagon comes (about 3 s; meanwhile one may work elsewhere).
 *  · RIGHT, dump: hold (with the gauge in the section: < 0.5 not enough, 0.5–0.8 thin, 0.8–1.2 THE GOOD ONE, 1.2–1.5 thick, more = a
 *    soft pocket below).
 *  · the roller (an object): the left hand drags it from end to end of the column (a pass); from level B the right pushes it with a
 *    slider (it moves only while pushed). Level B: a gauge on the wall shows the difference between neighbouring columns.
 *  · when every column is at its line: the oxen's check — a cell with a soft pocket sinks half an amah and stays; fill it again.
 *  · level C, the channel: drag from the start to one of three outlets; tap a segment, set its end depth with the right slider (every
 *    segment one step deeper at least); tap the cloud: 8 s of rain.
 *  · what is filled stays: world3d.js draws the region's fill heights (the site's) where the gold was. */
import { BOOK } from '../world/grid.js';
import { makeMiluy, MIL, channelShape } from './m-miluy.js';
import { MK } from '../world/mekomot.js';
import { act3d, DP } from './act3d.js';

const ST = (id) => BOOK.s01.site.entries.find((e) => e.id === id);
export const COLW = 8, CELL = 6;
/** the section's frame: o at the wall's foot line, a inward from the wall, b along the wall (the camera on +b) */
export function sectionOf(region) {
  if (region === 'e') { const e = ST('e:fill'); return { o: { x: MK.miluy.e, z: e.z }, a: { x: -1, z: 0 }, b: { x: 0, z: 1 } }; }
  if (region === 's') { const e = ST('s:fill'); return { o: { x: e.x, z: MK.miluy.s }, a: { x: 0, z: -1 }, b: { x: 1, z: 0 } }; }
  const e = ST('sw:fill'); return { o: { x: MK.miluy.sw, z: e.z }, a: { x: 1, z: 0 }, b: { x: 0, z: 1 } };
}
export const MILUY_ACT = {
  icon: '🐂', title: 'ממלאים את העמק',
  walkLine: () => 'אל העמק: ממלאים עד הקו הבטוח',
  stand(m, X) { const w = X.M.stationOf('miluy') || { region: 'sw' }, F = sectionOf(w.region), n = X.M.st.regions[w.region] ? X.M.st.regions[w.region].cols.length : 2; return { x: F.o.x + F.a.x * n * COLW / 2 + F.b.x * 16, z: F.o.z + F.a.z * n * COLW / 2 + F.b.z * 16, face: [F.o.x + F.a.x * 6, F.o.z + F.a.z * 6] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, F = null, yTop = 0, bot = [];
    const S = { hist: [[], [], []], cut: null, reached: {}, roll: null, push: 0, oxenT: -1, sank: [], cells: [], wagon: null, sel: -1, depthK: 0, drag: null, rainT: -1, key: '' };
    const W = (a, b, y) => ({ x: F.o.x + F.a.x * a + F.b.x * b, y, z: F.o.z + F.a.z * a + F.b.z * b });
    const def = {
      build(A) {
        const R = X.M.st.regions[A.region] || X.M.st.regions.sw, need = (X.M.safeOf ? null : null);
        void need;
        F = sectionOf(A.region);
        const safe = X.M.safeOf(A.region);
        M = makeMiluy({ lv: A.lv, region: ['s', 'e'].includes(A.region) ? A.region : 'sw' }); A.model = M;
        // the visit starts from the site's fill; the cap of each column is the wall's safe line (or the target, the lower)
        M.cols.forEach((C, c) => { const h0 = Math.min(R.cols[c] || 0, C.need); C.cap = Math.min(C.need, safe[c]); for (const cell of C.cells) cell.h = h0; });
        M.safe = Infinity; M.cols.forEach((C) => { C.need0 = C.need; C.need = C.cap; });
        // ── h140 ── the account of stage 0 (spec shlav-00 §14.12, §15.6): a depth measured short leaves a hollow in this region's fill — the
        // deepest column's earth sank by the knots' wagons (1–3 layers), paid once, only where there is earth to sink ── /h140 ──
        try { const C0 = M.cols[0], h0 = C0 ? M.heightOf(0) : 0, n = X.M.debtTake ? X.M.debtTake(A.region, 'carts', h0) : 0; if (n > 0) { for (const cell of C0.cells) cell.h = Math.max(0, cell.h - n); S.hollow = n; } } catch (e) { /* */ }
        // ── /h140 ──
        if (A.lv < 3) M.max = M.cols.reduce((a, C) => a + Math.max(0, Math.ceil((C.need - M.heightOf(C.c)) / MIL.layer - 1e-6)) * (MIL.pts.thick + MIL.pts.pressed), 0) + MIL.pts.oxen;
        const n = M.nCol, dMax = Math.max(...M.cols.map((C) => C.need0));
        yTop = A.ground(F.o.x + F.a.x * n * COLW / 2, F.o.z + F.a.z * n * COLW / 2) + dMax + 0.6;
        bot = M.cols.map((C) => yTop - C.need0);
        A.stand = W(n * COLW / 2, 0, yTop);
        // the wall (left) and the Mount's rock (right), the floor of each column
        const wall = A.box(2, dMax + 3, 3 * CELL + 2, A.mat('#CDBFA2', { flatShading: true })); placeBox(wall, -1, 0, yTop - dMax - 0.2 + (dMax + 3) / 2, 2, 3 * CELL + 2);
        const rock = A.box(6, dMax + 1, 3 * CELL + 2, A.mat('#A89676', { flatShading: true })); placeBox(rock, n * COLW + 3, 0, yTop - dMax + (dMax + 1) / 2 - 0.4, 6, 3 * CELL + 2);
        M.cols.forEach((C, c) => { const h = bot[c] - (yTop - dMax - 0.2); if (h > 0.05) { const fl = A.box(1, 1, 1, A.mat('#9A8668', { flatShading: true })); placeBox(fl, c * COLW + COLW / 2, 0, yTop - dMax - 0.2 + h / 2, COLW, 3 * CELL, h); } });
        // the cells: a box per cell, its height the fill (the loose layer on top lighter)
        S.cells = M.cols.map((C, c) => C.cells.map((cell, j) => { const b = A.box(1, 1, 1, A.mat('#8A6A44')); const top = A.box(1, 1, 1, A.mat('#B89262')); return { b, top, c, j }; }));
        // the wagon and the roller
        A.wagon = new A.T.Group(); A.G.add(A.wagon); A.box(3, 1.4, 2.2, A.mat('#7A5530'), 0, 1.3, 0, A.wagon); A.box(1.2, 1.1, 2.4, A.mat('#6A5A48'), 0, 0.9, 2.6, A.wagon); A.wagon.visible = false;
        A.roller = A.cyl(0.9, COLW - 1.2, A.mat('#B0A488', { flatShading: true }), A.G, 10); A.roller.visible = false;
        A.oxen = A.box(1.3, 1.2, 2.6, A.mat('#6A5A48')); A.oxen.visible = false;
        syncCells(A);
      },
      cam(A) { const n = M.nCol, c = W(n * COLW / 2, 0, yTop); return { eye: [c.x + F.b.x * 36, yTop + 15, c.z + F.b.z * 36], aim: [c.x, yTop + 0.5, c.z] }; },
      ready(A) { A.bot = { point: (c) => pointScr(A, c), dump: () => dumpBtn(A), roller: () => (S.roll ? rollerScr(A) : null), along: (c, b) => A.scr(W(c * COLW + COLW / 2, b, topY(c) + 0.9)), right: () => A.right(), start: () => chanScr(A, 0), exit: (i) => exitScr(A, i), seg: (i) => chanMid(A, i), cloud: () => cloudBtn(A) }; A.hint = M.lv === 3 ? 'גררו מנקודת ההתחלה אל אחת משלוש היציאות: שם תעבור התעלה' : 'הקישו על נקודת שפיכה מעל טור: העגלה יוצאת'; if (S.hollow) A.hint = `שקע במילוי: העומק נמדד קצר בדו"ח 0. ${S.hollow === 1 ? 'עוד עגלה אחת' : 'עוד ' + S.hollow + ' עגלות'} לטור העמוק`; },   // ── h140 ── ── /h140 ──
      claim(f, A) {
        if (!M || M.done) return null;
        const Rc = A.right();
        if (M.lv === 3) {
          if (M.phase === 'path') { const s = chanScr(A, 0); if (A.dist(f, s) <= 40) { S.drag = { x: f.x, y: f.y }; return 'path'; } return null; }
          if (M.phase === 'dig') {
            if (A.dist(f, cloudBtn(A)) <= 36) return 'cloud';
            { let bi = -1, bd = 30; for (let i = 0; i < MIL.seg; i++) { const d = A.dist(f, chanMid(A, i)); if (d <= bd) { bd = d; bi = i; } } if (bi >= 0) { f.data = { i: bi }; return 'segment'; } }   // (build 152: the NEAREST segment — on a phone they stand ~25 dp apart, and the first within reach was often the one before)
            if (S.sel >= 0 && Math.abs(f.x - Rc.x) <= 56 && f.y >= Rc.y - 130) return 'depth';
            if (A.dist(f, chanScr(A, MIL.seg)) <= 36) return 'repath';
          }
          return null;
        }
        // the roller (an object) — after a dump
        if (S.roll) { const p = rollerScr(A); if (A.dist(f, p) <= 48) return 'roll'; if (M.lv >= 2 && Math.abs(f.x - Rc.x) <= 56 && f.y >= Rc.y - 130) return 'push'; return null; }
        // the dump (right, hold)
        if (M.ready() && A.dist(f, dumpBtn(A)) <= 44) { if (M.hold(true)) { A.snd('pour'); return 'dump'; } }
        // the dumping points
        if (!M.wagon || M.ready()) for (let c = 0; c < M.nCol; c++) { const p = pointScr(A, c); if (A.dist(f, p) <= DP.target / 2 + 6) { f.data = { c }; return 'send'; } }
        return null;
      },
      move(f, A) {
        if (f.role === 'path') { S.drag.x = f.x; S.drag.y = f.y; }
        if (f.role === 'push') S.push = Math.max(0, Math.min(1, (f.y - f.y0) / DP.slider));
        if (f.role === 'depth') { S.depthK = Math.max(0, Math.min(1, (f.y - f.y0) / DP.slider)); const e = M.setDepth(S.sel, S.depthK); if (e && e.rock) { A.buzz(8); S.rockT = 0.3; } }
      },
      up(f, A) {
        if (f.role === 'send') { if (A.dist(f, { x: f.x0, y: f.y0 }) > 30) return; if (M.full(f.data.c)) { A.hint = M.cols[f.data.c].cap < M.cols[f.data.c].need0 ? 'הטור הגיע לקו הבטוח: צריך עוד נדבכים בחומה' : 'הטור הזה מלא'; return; } const e = M.send(f.data.c); if (e) { A.snd('cart'); S.wagon = { c: f.data.c, t: 0 }; A.hint = 'העגלה בדרך. כשתגיע: החזיקו את כפתור השפיכה (מימין)'; } return; }
        if (f.role === 'dump') { M.hold(false); const c = M.wagon ? M.wagon.c : 0; if (M.cols[c].layer > 0) { S.roll = { c, b: -CELL * 1.5 + 0.8, from: null, passes: 0 }; M.wagon = null; S.wagon = null; A.hint = M.lv >= 2 ? 'גררו את המכבש מקצה לקצה, ודחפו במחוון (מימין)' : 'גררו את המכבש מקצה לקצה של הטור'; } return; }
        if (f.role === 'push') { S.push = 0; return; }
        if (f.role === 'path') {
          const p = { x: f.x, y: f.y }; let best = null, bd = 64; M.exits.forEach((x, i) => { const q = exitScr(A, i), d = A.dist(p, q); if (d < bd) { bd = d; best = x; } });
          S.drag = null; if (best) { M.choose(best.id); A.snd('dig'); A.hint = 'הקישו על מקטע, וקבעו את עומק סופו במחוון. כל מקטע יורד לפחות צעד'; S.sel = 0; } return;
        }
        if (f.role === 'segment') { S.sel = f.data.i; return; }
        if (f.role === 'depth') { S.depthK = 0; if (S.sel >= 0 && S.sel < MIL.seg - 1 && M.depths[S.sel] != null) S.sel++; return; }
        if (f.role === 'repath') { M.repath(); return; }
        if (f.role === 'cloud') { const e = M.rainNow(); if (e) { S.rainT = 0; A.snd('rain'); A.hint = 'גשם…'; } else A.hint = 'קודם קובעים עומק לכל 8 המקטעים'; return; }
      },
      frame(dt, A) {
        if (!M) return;
        if (S.rockT > 0) S.rockT -= dt;
        M.step(dt);
        if (S.wagon) S.wagon.t += dt;
        // the roller: led by the left hand (and pushed by the right from level B)
        if (S.roll) {
          const lf = A.has('roll'); const canMove = M.lv < 2 || S.push > 0.15;
          if (lf && canMove) { const p0 = W(S.roll.c * COLW + COLW / 2, 0, yTop); const p = A.onPlane(lf.x, lf.y, { x: p0.x, y: topY(S.roll.c) + 0.8, z: p0.z }); if (p) { const b = (p.x - F.o.x) * F.b.x + (p.z - F.o.z) * F.b.z; const lim = CELL * 1.5 - 0.8, nb = Math.max(-lim, Math.min(lim, b)); const step = M.lv >= 2 ? Math.sign(nb - S.roll.b) * Math.min(Math.abs(nb - S.roll.b), dt * 10 * S.push) : nb - S.roll.b; S.roll.b += step; } }
          const lim = CELL * 1.5 - 0.9;
          if (S.roll.from == null && Math.abs(S.roll.b) >= lim) S.roll.from = Math.sign(S.roll.b);
          if (S.roll.from != null && Math.sign(S.roll.b) === -S.roll.from && Math.abs(S.roll.b) >= lim) {
            const e = M.pass(S.roll.c); S.roll.from = Math.sign(S.roll.b); A.snd('grind');
            try { const p = W(S.roll.c * COLW + COLW / 2, S.roll.b, topY(S.roll.c)); X.dust(p.x, p.y, p.z, 8, 2.5); } catch (er) { /* */ }
            if (e && e.k === 'pressed') { S.hist[e.c] = S.hist[e.c] || []; S.hist[e.c].push(e.g); S.cut = { c: e.c, g: e.g, t: 0 }; if (e.g === 'pocket') A.snd('miluyBad'); else if (e.g !== 'good') A.snd('thud'); S.roll = null; A.hint = e.g === 'good' ? 'שכבה טובה, מהודקת!' : e.g === 'thin' ? 'שכבה דקה: הודקה, בלי נקודות' : e.g === 'thick' ? 'שכבה עבה: שני מעברים' : e.g === 'pocket' ? 'עבה מדי: נשאר כיס רך מתחת' : A.hint; }
            else if (e && e.k === 'passMore') A.hint = 'שכבה עבה: עוד מעבר אחד';
            else if (e && e.k === 'tooLittle') { S.roll = null; A.hint = 'אין מספיק עפר: שולחים עוד עגלה לאותו טור'; }
          }
        }
        const out = A.drain(M, (e) => (e.c != null ? W(e.c * COLW + COLW / 2, 0, topY(e.c) + 1) : null));
        for (const e of out) {
          if (e.k === 'arrived') { A.snd('cart'); A.hint = 'העגלה כאן: החזיקו את כפתור השפיכה'; }
          if (e.k === 'full') { M.hold(false); A.hint = e.safe ? 'הקו הבטוח! מעליו המילוי ידחוף את החומה' : 'הטור מלא'; }
          if (e.k === 'leanWarn') A.hint = 'החומה נוטה: ההפרש בין הטורים גדול. מאזנים';
          if (e.k === 'sank') { S.oxenRun = (S.oxenRun | 0) + 1; S.oxenT = 0; S.sank = e.cells; A.hint = 'השוורים שקעו! ממלאים, מהדקים, ובודקים שוב את אותו תא'; }
          if (e.k === 'oxenOk') { S.oxenRun = (S.oxenRun | 0) + 1; S.oxenT = 0; S.sank = []; A.hint = 'השוורים עברו בלי לשקוע: העמק יציב'; }
          if (e.k === 'rain') { S.rainT = 0; }
        }
        if (S.oxenT >= 0) S.oxenT += dt;
        if (S.cut) { S.cut.t += dt; if (S.cut.t > 3.2) S.cut = null; }
        // build 152 (rule-67 ה3): the oxen reach each cell in turn — a soft cell gives way under the hoof right then (dust, a thump, a buzz)
        if (S.oxenT >= 0 && S.oxenT < 3) for (let c = 0; c < M.nCol; c++) for (let j = 0; j < 3; j++) {
          const key = c + ':' + j; if (S.reached[key] != null && S.reached[key] === S.oxenRun) continue;
          if (S.oxenT >= reachT(c, j)) { S.reached[key] = S.oxenRun; const soft = S.sank.some(([a, b]) => a === c && b === j), p = W(c * COLW + COLW / 2, (j - 1) * CELL, topY(c));
            A.snd(soft ? 'miluyBad' : 'hoof'); if (soft) { A.buzz(30); try { X.dust(p.x, p.y + 0.3, p.z, 16, 3); X.shake(0.25, 0.35); } catch (er) { /* */ } const q = A.scr(p); A.pop(q.x, q.y - 30, 'שקע!', '#FF9A7A'); } }
        }
        if (S.rainT >= 0) S.rainT += dt;
        syncCells(A);
        const over = (M.lv === 3 && M.rain && M.rain.over) || (M.lv < 3 && M.done && S.oxenT > 3);
        if (over && !A.finished) { const r = M.result(); A.finish(r, { cols: M.cols.map((C, c) => M.heightOf(c)), stable: !!M.stable && M.cols.every((C) => C.need >= C.need0 - 1e-6), drain: M.lv === 3 && M.rain && M.rain.result === 'good' ? 1 : 0 }); }
        if (M.lv < 3 && !M.done && M.cols.every((C, i) => M.full(i)) && !M.cols.some((C) => C.layer > 0) && !S.roll && S.oxenT < 0) { /* (the oxen run in pass()) */ }
      },
      draw(g, A) {
        if (!M) return;
        const Rc = A.right();
        if (M.lv < 3) {
          // the safe line on the wall, the target, the dumping points
          M.cols.forEach((C, c) => {
            const a = A.scr(W(c * COLW, CELL * 1.5, bot[c] + C.cap)), b = A.scr(W((c + 1) * COLW, CELL * 1.5, bot[c] + C.cap));
            A.seg(a, b, C.cap < C.need0 ? '#FFD24A' : 'rgba(255,255,255,.7)', 3, [10, 6]);
            const p = pointScr(A, c), busy = M.wagon && M.wagon.c === c;
            if (!M.full(c)) { A.disc(p.x, p.y, 30, busy ? 'rgba(255,214,90,.35)' : 'rgba(30,20,10,.55)', '#FFE6A8', 3); A.text('⬇', p.x, p.y + 1, { px: 22, stroke: false }); }
            else A.text('✓', p.x, p.y, { px: 22, c: '#9EF08A' });
            // the gauge of the layer in work: the bands
            if (C.layer > 0 || (M.wagon && M.wagon.c === c && M.ready())) {
              const gx = p.x + 44, gy = p.y - 10, H = 110, k = (t) => gy + H - (Math.min(1.8, t) / 1.8) * H;
              A.rr(gx - 8, gy, 16, H, 5, 'rgba(30,20,10,.6)');
              for (const [t0, t1, col] of [[0, 0.5, 'rgba(200,200,200,.5)'], [0.5, 0.8, 'rgba(220,220,160,.7)'], [0.8, 1.2, 'rgba(120,220,120,.9)'], [1.2, 1.5, 'rgba(255,190,60,.9)'], [1.5, 1.8, 'rgba(230,70,50,.9)']]) A.rr(gx - 6, k(t1), 12, k(t0) - k(t1), 2, col);
              A.seg({ x: gx - 14, y: k(C.layer) }, { x: gx + 14, y: k(C.layer) }, '#FFF', 4);
            }
          });
          if (M.ready() && !S.roll) A.button(dumpBtn(A).x, dumpBtn(A).y, 42, '🪣', { label: 'החזיקו לשפיכה', fill: A.has('dump') ? 'rgba(160,110,40,.8)' : 'rgba(30,20,10,.6)' });
          if (S.roll) { const p = rollerScr(A); if (!A.has('roll')) A.hand(p.x, p.y);
            { const C = M.cols[S.roll.c], gname = M.grade(C.layer), need = gname === 'thick' ? 2 : 1; A.text(`מעבר ${Math.min(need, C.passes + 1)} מתוך ${need}`, p.x, p.y - 36, { px: 15, c: need > 1 ? '#FFD080' : '#FFF6E0' }); }   /* (build 152, Gemini: how many passes are left) */ if (M.lv >= 2) A.vslider(Rc.x, Rc.y - 80, A.has('push') ? S.push : 0, { icon: '💪', label: 'דחיפה' }); }
          if (M.lv === 2) { const L = A.left(), lim = MIL.lean[M.region] || MIL.lean.s, k = Math.min(1, M.lean / lim[1]); A.disc(L.x, L.y, 60, 'rgba(30,20,10,.5)', 'rgba(255,235,190,.7)', 2); const ang = -Math.PI / 2 + (k - 0.0) * 1.2 + (M.leanLevel !== 'ok' ? Math.sin(A.t * 30) * 0.06 : 0); A.seg(L, { x: L.x + Math.cos(ang) * 50, y: L.y + Math.sin(ang) * 50 }, M.leanLevel === 'crack' ? '#E2584A' : M.leanLevel === 'warn' ? '#FFB040' : '#9EF08A', 5); A.text('נטיית החומה', L.x, L.y + 76, { px: 13 }); }
          if (S.cut) drawCut(A, g);
          // build 152 (Gemini): the oxen's path ahead of them, cell by cell — every cell they will step on, the ones done ticked
          if (S.oxenT >= 0 && S.oxenT < 3) for (let c = 0; c < M.nCol; c++) for (let j = 0; j < 3; j++) { const q = A.scr(W(c * COLW + COLW / 2, (j - 1) * CELL, topY(c))), done = S.oxenT >= reachT(c, j); if (!done) A.disc(q.x, q.y, 7, 'rgba(255,246,224,.55)', 'rgba(60,40,10,.6)', 2); }
          if (S.oxenT >= 0 && S.oxenT < 3) for (const [c, j] of S.sank) if (S.oxenT >= reachT(c, j)) { const p = A.scr(W(c * COLW + COLW / 2, (j - 1) * CELL, topY(c))); A.disc(p.x, p.y, 16 + 6 * Math.sin(A.t * 8), 'rgba(120,60,20,.5)', '#FF7A5A', 3); }
        } else {
          // the channel: the start, the three outlets; the section along it; the cloud
          const s0 = chanScr(A, 0); A.disc(s0.x, s0.y, 16, '#E8CF8A', '#5A3A10', 3);
          M.exits.forEach((x, i) => { const q = exitScr(A, i); A.disc(q.x, q.y, 26, M.exit && M.exit.id === x.id ? 'rgba(255,214,90,.4)' : 'rgba(30,20,10,.5)', '#FFE6A8', 3); A.text(x.name, q.x, q.y + 38, { px: 12 }); });
          if (M.phase === 'path') { if (S.drag) A.seg(s0, S.drag, '#E8CF8A', 6); else A.hand(s0.x + 20, s0.y); }
          if (M.exit) {
            const shape = M.shape();
            for (let i = 0; i < MIL.seg; i++) { const a = chanScr(A, i), b = chanScr(A, i + 1), sh = shape[i]; A.seg(a, b, M.depths[i] == null ? 'rgba(255,255,255,.5)' : sh === 'down' ? '#7AC8FF' : '#E2584A', i === S.sel ? 9 : 6); const p = chanMid(A, i); A.text(M.depths[i] == null ? '·' : sh === 'down' ? '↘' : sh === 'flat' ? '→' : '↗', p.x, p.y - 18, { px: 18 }); }
            // the section along the channel (a panel at the top): the depth at each segment's end
            const px = 16, py = 150, w = 220, h = 70;   /* build 152: the section's panel to the left — in the middle it covered the channel itself on a phone */ A.rr(px - 10, py - 10, w + 20, h + 26, 12, 'rgba(25,16,6,.66)');
            const yOf = (d) => py + (d / MIL.dMax) * h; let prev = { x: px, y: yOf(MIL.d0) };
            for (let i = 0; i < MIL.seg; i++) { const d = M.depths[i]; const q = { x: px + ((i + 1) / MIL.seg) * w, y: yOf(d == null ? (i ? (M.depths[i - 1] || MIL.d0) : MIL.d0) : d) }; A.seg(prev, q, d == null ? 'rgba(255,255,255,.4)' : shape[i] === 'down' ? '#7AC8FF' : '#E2584A', 4); if (i === S.sel) A.disc(q.x, q.y, 7, '#FFD24A'); prev = q; }
            if (M.region === 'e' && M.exit.rock) for (const k of [3, 6]) { const x = px + (k / MIL.seg) * w; A.rr(x - 6, yOf(MIL.rock[k]), 12, py + h - yOf(MIL.rock[k]) + 4, 2, 'rgba(150,140,120,.9)'); }
            A.text('חתך לאורך התעלה', px + w / 2, py + h + 10, { px: 12 });
            if (M.phase === 'dig') { const c = cloudBtn(A); A.button(c.x, c.y, 32, '☁', { label: 'גשם', px: 28, fill: M.dug() ? 'rgba(60,80,110,.8)' : 'rgba(30,20,10,.4)' }); if (S.sel >= 0) A.vslider(Rc.x, Rc.y - 80, A.has('depth') ? S.depthK : 0, { icon: '⛏', label: `עומק מקטע ${S.sel + 1}`, knob: S.rockT > 0 ? '#E2584A' : undefined }); }
          }
          if (S.rainT >= 0) drawWater(A, g);
          if (S.rainT >= 0 && S.rainT < MIL.rainSecs) { g.save(); g.strokeStyle = 'rgba(170,200,255,.6)'; g.lineWidth = 2; for (let i = 0; i < 80; i++) { const x = (i * 97 + S.rainT * 400) % A.W, y = (i * 53 + S.rainT * 700) % A.H; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 16); g.stroke(); } g.restore(); }
        }
      },
      at(A) { if (!M) return null; const c = S.roll ? S.roll.c : M.wagon ? M.wagon.c : 0; return W(c * COLW + COLW / 2, 0, topY(c) + 1); },
      dbg() { return M ? { cols: M.cols.map((C, c) => +M.heightOf(c).toFixed(2) + '/' + C.need), layer: M.cols.map((C) => +C.layer.toFixed(2)), wagon: M.wagon && M.wagon.c, roll: S.roll && +S.roll.b.toFixed(1), pts: M.pts, max: M.max, done: M.done, phase: M.phase } : {}; },
    };
    function placeBox(mesh, a, b, y, wa, wb, h) {
      const p = W(a, b, y); mesh.position.set(p.x, y, p.z);
      if (h != null) mesh.scale.set(1, 1, 1);
      const sa = wa, sb = wb; const sx = Math.abs(F.a.x) * sa + Math.abs(F.b.x) * sb, sz = Math.abs(F.a.z) * sa + Math.abs(F.b.z) * sb;
      const g = mesh.geometry.parameters; if (g) mesh.scale.set(sx / g.width, h != null ? h / g.height : 1, sz / g.depth);
    }
    const topY = (c) => bot[c] + Math.max(...M.cols[c].cells.map((x) => x.h));
    function syncCells(A) {
      M.cols.forEach((C, c) => C.cells.forEach((cell, j) => {
        const waiting = S.oxenT >= 0 && S.oxenT < 3 && S.oxenT < reachT(c, j) && S.sank.some(([a, b]) => a === c && b === j);   // (build 152, ה3: it sinks when the ox steps on it)
        const E = S.cells[c][j], pressed = Math.max(0.02, cell.h - C.layer + (waiting ? MIL.sink : 0)), loose = C.layer;
        const sx = Math.abs(F.a.x) * (COLW - 0.1) + Math.abs(F.b.x) * (CELL - 0.1), sz = Math.abs(F.a.z) * (COLW - 0.1) + Math.abs(F.b.z) * (CELL - 0.1);
        const p = W(c * COLW + COLW / 2, (j - 1) * CELL, 0);
        E.b.scale.set(sx, pressed, sz); E.b.position.set(p.x, bot[c] + pressed / 2, p.z);
        E.top.visible = loose > 0.01; E.top.scale.set(sx, Math.max(0.01, loose), sz); E.top.position.set(p.x, bot[c] + pressed + loose / 2, p.z);
      }));
      // the wagon on its way (it comes from behind the section), the roller, the oxen
      if (M.wagon) { const c = M.wagon.c, k = Math.max(0, Math.min(1, 1 - M.wagon.eta / MIL.wagonSecs)), p = W(c * COLW + COLW / 2, -CELL * 1.5 - 4 - (1 - k) * 22, 0); A.wagon.visible = true; A.wagon.position.set(p.x, Math.max(A.ground(p.x, p.z), topY(c)), p.z); A.wagon.rotation.y = Math.atan2(F.b.x, F.b.z); }
      else A.wagon.visible = false;
      if (S.roll) { const p = W(S.roll.c * COLW + COLW / 2, S.roll.b, topY(S.roll.c) + 0.9); A.roller.visible = true; A.roller.position.set(p.x, p.y, p.z); A.roller.rotation.set(0, 0, 0); if (Math.abs(F.a.x) > 0.5) A.roller.rotation.z = Math.PI / 2; else A.roller.rotation.x = Math.PI / 2; }
      else A.roller.visible = false;
      if (S.oxenT >= 0 && S.oxenT < 3) { const k = S.oxenT / 3, c = Math.min(M.nCol - 1, Math.floor(k * M.nCol)), b = ((k * M.nCol) % 1) * 3 * CELL - 1.5 * CELL; const p = W(c * COLW + COLW / 2, (c % 2 ? -b : b), topY(c) + 0.6); A.oxen.visible = true; A.oxen.position.set(p.x, p.y, p.z); } else A.oxen.visible = false;
    }
    /** build 152 (ה3): when the oxen's zigzag reaches cell (c, j): the same path syncCells walks them on */
    function reachT(c, j) { const n = M.nCol, bb = (j - 1) * CELL, b = c % 2 ? -bb : bb, frac = (b + 1.5 * CELL) / (3 * CELL); return 3 * (c + frac) / n; }
    /** build 152 (rule-67 ה2): the section after the roller — this visit's layers of the column, the newest settling; firm or soft at a glance */
    function drawCut(A, g) {
      const cut = S.cut, H = S.hist[cut.c] || [], x0 = 18, y0 = 150, w = 156, hh = 96, n = Math.max(4, H.length + 1), lh = (hh - 26) / n;
      A.rr(x0 - 8, y0 - 26, w + 16, hh + 52, 12, 'rgba(25,16,6,.72)'); A.text(`חתך בטור ${cut.c + 1}`, x0 + w / 2, y0 - 12, { px: 13 });
      A.rr(x0, y0 + hh - 22, w, 22, 3, '#6E5A40'); A.text('המילוי שמתחת', x0 + w / 2, y0 + hh - 11, { px: 11, stroke: false, c: '#EADBC0' });
      const COL = { good: '#8A6A3E', thin: '#A88A5E', thick: '#7A5C38', pocket: '#8A6A3E', little: '#A88A5E' };
      H.forEach((gname, i) => {
        const last = i === H.length - 1, settle = last ? Math.max(0, 1 - cut.t / 0.6) : 0, y = y0 + hh - 22 - (i + 1) * lh - settle * lh * 0.5;
        A.rr(x0, y, w, lh - 2 + settle * lh * 0.5, 3, COL[gname] || '#8A6A3E', last ? '#FFE9A0' : null, 2);
        if (gname === 'pocket') { const k = last ? 0.6 + 0.4 * Math.sin(A.t * 8) : 0.6; g.save(); g.globalAlpha = k; A.disc(x0 + w * 0.55, y + lh * 0.75, lh * 0.45, '#C8AE84', '#FF7A5A', 2); g.restore(); }
        if (last) A.text(gname === 'good' ? '✓' : gname === 'pocket' ? '✗' : '·', x0 + w - 14, y + lh / 2, { px: 16, c: gname === 'good' ? '#9EF08A' : gname === 'pocket' ? '#FF8A6A' : '#FFF6E0' });
      });
      const msg = { good: 'מהודק ויציב', thin: 'דק: יציב, בלי נקודות', thick: 'עבה: הודק בשני מעברים', pocket: 'כיס רך! ישקע תחת השוורים', little: 'דק' }[cut.g] || '';
      A.text(msg, x0 + w / 2, y0 + hh + 14, { px: 13, c: cut.g === 'pocket' ? '#FFB0A0' : cut.g === 'good' ? '#C8F5B8' : '#FFF6E0' });
    }
    /** build 152 (rule-67 ה5): the rain's water runs down the channel segment after segment; a flat or rising one stops it and a puddle
     *  grows there; at the outlet it falls into the pit, spreads in the fill's middle, or beats on the wall's foot */
    function drawWater(A, g) {
      const R = M.rain; if (!R) return; const t = S.rainT, stop = R.bad.length ? R.bad[0] : MIL.seg, head = Math.min(stop, t * 1.7);
      for (let i = 0; i < Math.ceil(head); i++) { const a = chanScr(A, i), b0 = chanScr(A, i + 1), k = Math.min(1, head - i), b = { x: a.x + (b0.x - a.x) * k, y: a.y + (b0.y - a.y) * k }; A.seg(a, b, 'rgba(90,170,255,.95)', 5); for (let d = 0; d < 3; d++) { const f = ((t * 2.2 + d / 3) % 1) * k; A.disc(a.x + (b0.x - a.x) * f, a.y + (b0.y - a.y) * f, 3, '#DFF0FF'); } }
      if (head >= stop - 1e-6 && t * 1.7 > stop) {
        const over = t * 1.7 - stop;
        if (stop < MIL.seg) { const q = chanMid(A, stop), r = Math.min(30, 8 + over * 10); A.disc(q.x, q.y, r, 'rgba(90,150,220,.55)', '#7AC8FF', 2); A.text('שלולית', q.x, q.y - r - 12, { px: 13, c: '#CDE8FF' }); }
        else { const q = chanScr(A, MIL.seg), r = 10 + Math.min(1, over) * 26;
          if (R.result === 'good') { A.disc(q.x, q.y, r, 'rgba(90,170,255,.35)', '#7AC8FF', 3); if (over > 0.4) A.text('המים יורדים לבור', q.x, q.y - 40, { px: 14, c: '#CDE8FF' }); }
          else if (R.result === 'wall') { const k = 0.5 + 0.5 * Math.sin(A.t * 12); A.disc(q.x, q.y, r, `rgba(230,70,50,${0.3 + 0.3 * k})`, '#FF5A4A', 4); if (over > 0.4) A.text('המים מכים ברגל החומה', q.x, q.y - 40, { px: 14, c: '#FFB0A0' }); }
          else { A.disc(q.x, q.y, r * 1.6, 'rgba(90,150,220,.45)', '#7AC8FF', 2); if (over > 0.4) A.text('המים נאספים באמצע המילוי', q.x, q.y - 50, { px: 14, c: '#CDE8FF' }); } }
      }
    }
    const pointScr = (A, c) => A.scr(W(c * COLW + COLW / 2, -CELL * 1.5 + 1, yTop + 1.2));
    const rollerScr = (A) => A.scr(W(S.roll.c * COLW + COLW / 2, S.roll.b, topY(S.roll.c) + 0.9));
    const dumpBtn = (A) => { const R = A.right(); return { x: R.x, y: R.y - 10 }; };
    const cloudBtn = (A) => ({ x: A.W - 70, y: 150 });
    // the channel over the fill's face: from the start (by the rock, at the back) toward the chosen outlet, 8 segments
    const n = () => M.nCol;
    const exitAB = (i) => { const x = M.exits[i]; if (M.region === 'e') return i === 0 ? [n() * COLW + 3, CELL * 1.5] : i === 1 ? [0.6, -CELL * 1.2] : [0.6, CELL * 1.2]; return x.id === 'pit' ? [n() * COLW + 3, CELL * 1.5] : x.id === 'wall' ? [0.6, CELL * 1.5] : [n() * COLW / 2, CELL * 0.3]; };
    const startAB = () => [n() * COLW * 0.55, -CELL * 1.5 + 0.5];
    const exitScr = (A, i) => { const [a, b] = exitAB(i); return A.scr(W(a, b, yTop + 0.3)); };
    function chanAB(i) { const s = startAB(), e = M.exit ? exitAB(M.exits.indexOf(M.exit)) : s, k = i / MIL.seg; return [s[0] + (e[0] - s[0]) * k, s[1] + (e[1] - s[1]) * k]; }
    const chanScr = (A, i) => { const [a, b] = chanAB(i); return A.scr(W(a, b, yTop + 0.3)); };
    const chanMid = (A, i) => { const [a0, b0] = chanAB(i), [a1, b1] = chanAB(i + 1); return A.scr(W((a0 + a1) / 2, (b0 + b1) / 2, yTop + 0.3)); };
    void channelShape;
    return act3d(m, X, def);
  },
};
