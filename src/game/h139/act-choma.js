/* ── build 139 ── h139/act-choma.js — minigame 3 "חומת הענקים" in the world (spec v6 §3.3, §12.3; the rules: m-choma.js).
 * The giant stones are laid on the wall itself: the south-west's western wall over the valley (x −300, BOOK sw:wall), the south's long
 * wall (z 398, s:wall); level B at the south-west corner (sw:corner), face A the western face and face B the southern one, each measured
 * from the corner. A unit is 5 amot; a short stone 2 units, a long one 3; a course 2.6 amot high, a stone one unit deep. The camera in
 * front of the wall at 15°, the whole row always in sight.
 *  · LEFT, the heap (bottom-left: a long stone, a short one, with their counts): tap one, it hangs; drag it along the wall (anywhere on
 *    the screen) — drawn 72 dp over the finger, its shadow on the row. A short stone follows the finger at once; a long one is heavy,
 *    it lags and sways: lead it smoothly and let it calm.
 *  · RIGHT, the lowering slider: pull down; at the bottom the stone lands — straight when its centre is within half a unit (short) or
 *    0.3 (long) of its place and it moves slower than half a unit a second, else crooked: it rises again (the third time scratches).
 *  · a tap on the last laid stone takes it back. Level B: the arrow turns to the other face. Level C: lead at the binding points.
 *  · what is laid stays in the world: world3d.js draws the region's courses (the site's count) in stone where the gold was. */
import { BOOK } from '../world/grid.js';
import { makeChoma, jointsOf, CHOMA } from './m-choma.js';
import { act3d, DP } from './act3d.js';

const ST = (id) => BOOK.s01.site.entries.find((e) => e.id === id);
export const UNIT = 5, COURSE_H = 2.6;
/** the faces of one visit in the world: origin (unit 0), dir (along the row), n (outward, toward the camera) */
export function facesOf(lv, region, len) {
  if (lv === 2) { const c = ST('sw:corner'); return { A: { o: { x: c.x, z: c.z }, dir: { x: 0, z: -1 }, n: { x: -1, z: 0 } }, B: { o: { x: c.x, z: c.z }, dir: { x: 1, z: 0 }, n: { x: 0, z: 1 } } }; }
  if (region === 'e') { const e = ST('e:wall'); return { A: { o: { x: e.x + 2, z: e.z - (len * UNIT) / 2 }, dir: { x: 0, z: 1 }, n: { x: 1, z: 0 } } }; }
  if (region === 's') { const e = ST('s:wall'); return { A: { o: { x: e.x - (len * UNIT) / 2, z: e.z + 2 }, dir: { x: 1, z: 0 }, n: { x: 0, z: 1 } } }; }
  const e = ST('sw:wall'); return { A: { o: { x: e.x - 4, z: e.z - (len * UNIT) / 2 }, dir: { x: 0, z: 1 }, n: { x: -1, z: 0 } } };
}
export const CHOMA_ACT = {
  icon: '🧱', title: 'חומת הענקים',
  walkLine: () => 'אל החומה: מניחים נדבך של אבני ענק',
  stand(m, X) { const w = X.M.stationOf('choma') || { station: 'sw:wall' }, e = ST(w.station) || ST('sw:wall'); const dx = e.x < -250 ? 10 : e.x > 250 ? -10 : 0, dz = Math.abs(e.x) > 250 ? 0 : -10; return { x: e.x + dx, z: e.z + dz, face: [e.x, e.z] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, FC = null, base = 0, foot = 0;
    const S = { held: null, k: 0, needUp: false, lastKey: '', meshes: [], turn: null, leadK: 0, msg: 0 };
    const def = {
      build(A) {
        M = makeChoma({ lv: A.lv, region: A.region === 's' ? 's' : 'sw' }); A.model = M;
        const len0 = M.plan.face.A.len[0];
        FC = facesOf(A.lv, A.region, A.lv === 2 ? 8 : len0);
        const R = X.M.st.regions[A.region]; base = A.lv === 2 ? 0 : (R ? R.courses | 0 : 0);
        const f = FC.A, mid = { x: f.o.x + f.dir.x * len0 * UNIT / 2, z: f.o.z + f.dir.z * len0 * UNIT / 2 };
        foot = A.ground(mid.x, mid.z); A.stand = mid;
        // the plinth under this visit's courses (the courses laid before stand in the world: world3d.js)
        for (const k of M.plan.faces) { const F = FC[k], L = (A.lv === 2 ? 8 : len0) * UNIT, cx = F.o.x + F.dir.x * L / 2, cz = F.o.z + F.dir.z * L / 2; if (A.lv === 2 || base === 0) A.box(Math.abs(F.dir.x) * L + Math.abs(F.dir.z) * UNIT + 0.01, 0.6, Math.abs(F.dir.z) * L + Math.abs(F.dir.x) * UNIT + 0.01, A.mat('#8C7E66'), cx - F.n.x * UNIT / 2, foot + 0.3, cz - F.n.z * UNIT / 2); }
        // (the rule-67 review of build 139: the wall opens on a footing that is there and on the row to fill, never on bare ground)
        A.rowGhost = A.box(1, 1, 1, A.mat('#FFD24A', { transparent: true, opacity: 0.2, depthWrite: false })); A.rowGhost.visible = false;
        A.held = A.box(1, COURSE_H - 0.12, 1, A.mat('#E2D6BA', { flatShading: true })); A.held.visible = false;
        A.ghost = A.box(1, 0.1, UNIT, A.mat('#000000', { transparent: true, opacity: 0.25 })); A.ghost.visible = false;
      },
      cam(A) { return camOf(A); },
      ready(A) { A.bot = { heap: () => heapBtns(A), right: () => A.right(), at: (u) => stoneScr(A, M.face, M.course, u), turn: () => turnBtn(A), lead: (i) => leadScr(A, M.leadPts[i]) }; A.hint = 'הקישו על אבן בערימה (משמאל): ארוכה או קצרה'; },
      claim(f, A) {
        if (!M || M.done) return null;
        const Lc = A.left(), Rc = A.right();
        // the lead (C): a point, then the right slider
        if (M.lead) {
          if (M.lead.i < 0) { for (let i = 0; i < M.leadPts.length; i++) { const P = M.leadPts[i]; if (P.done) continue; if (A.dist(f, leadScr(A, P)) <= DP.target / 2 + 6) { f.data = { i }; return 'leadPick'; } } return null; }
          if (Math.abs(f.x - Rc.x) <= 56 && f.y >= Rc.y - 130) return 'leadRate';
          return null;
        }
        // the heap
        if (!M.held) {
          for (const [len, p] of heapBtns(A)) if (A.dist(f, p) <= 34) { f.data = { len }; return 'heap'; }
          if (M.plan.faces.length > 1 && A.dist(f, turnBtn(A)) <= 34) return 'turn';
          // the last laid stone: back to the heap
          const r = M.row(); if (r.length) { const s = r[r.length - 1], q = stoneScr(A, M.face, M.course, s.x + s.len / 2); if (A.dist(f, q) <= 44) return 'undo'; }
          return null;
        }
        // the lowering slider (right corner)
        if (Math.abs(f.x - Rc.x) <= 56 && f.y >= Rc.y - 130) { if (S.needUp) S.needUp = false; return 'lower'; }
        // a held stone: any other finger leads it (§12.0: the objects are touched anywhere)
        if (f.x < Rc.x - 70) { f.data = { dx: 0 }; return 'lead'; }
        return null;
      },
      move(f, A) {
        if (f.role === 'lower') S.k = Math.max(0, Math.min(1, (f.y - f.y0) / DP.slider));
        if (f.role === 'leadRate') { S.leadK = Math.max(0, Math.min(1, (f.y - f.y0) / DP.slider)); M.leadRate(S.leadK); }
      },
      up(f, A) {
        if (f.role === 'heap') { if (A.dist(f, { x: f.x0, y: f.y0 }) > 30) return; const e = M.pick(f.data.len); if (e && e.k === 'pick') { const F = FC[M.face]; S.held = { u: M.from() + M.len() + 1, v: 0, sway: 0 }; S.k = 0; A.snd('rope'); A.hint = 'גררו את האבן לאורך החומה אל מקומה, ומשכו את מחוון ההורדה (מימין)'; void F; } else if (e && e.k === 'none') A.hint = f.data.len === 3 ? 'אין ארוכות בערימה לנדבך הזה' : 'אין קצרות בערימה לנדבך הזה'; return; }
        if (f.role === 'turn') { const e = M.switchFace(); if (e) { S.turn = { t: 0 }; A.snd('swoosh'); const c = camOf(A); X.shot(c.eye, c.aim, 0.4); } return; }
        if (f.role === 'undo') { if (A.dist(f, { x: f.x0, y: f.y0 }) > 30) return; const e = M.undo(); if (e) { A.snd('stone'); A.hint = 'האבן חזרה לערימה'; } return; }
        if (f.role === 'lower') { if (!S.landing) S.k = 0; return; }
        if (f.role === 'leadPick') { const e = M.leadPick(f.data.i); if (e) A.hint = 'משכו את מחוון היציקה: הוא קובע את הקצב. החזירו לאפס בין 90% ל-100%'; return; }
        if (f.role === 'leadRate') { S.leadK = 0; M.leadRate(0); const e = M.leadStop(); A.drain(M, () => A.at()); if (e && e.k === 'leadMore') A.hint = 'עוד לא 90%: ממשיכים לצקת'; return; }
      },
      frame(dt, A) {
        if (!M) return;
        // the held stone follows the leading finger: a short one at once, a long one lags and sways (lead it smoothly, let it calm)
        if (M.held && S.held) {
          const lf = A.has('lead'); const H = S.held;
          if (lf) { const u = uOf(A, lf.x, lf.y - DP.lift); if (u != null) H.want = u - M.held.len / 2 * 0; }
          if (H.want != null) {
            if (M.held.len === 2) { H.v = (H.want - H.u) / Math.max(dt, 1e-3); H.u = H.want; }
            else { const a = (H.want - H.u) * 14 - H.v * 5.2; H.v += a * dt; H.u += H.v * dt; H.sway = Math.max(-0.35, Math.min(0.35, -H.v * 0.12)); }
            if (M.held.len === 2 && !lf) H.v = 0;
          }
          // lowering: at the bottom it lands
          if (A.has('lower') && !S.needUp && S.k >= 0.999) {
            const off = H.u - (M.cursor() + M.held.len / 2), e = M.land(off, Math.abs(H.v || 0));
            S.needUp = true; S.k = 0;
            if (e) {
              if (e.k === 'crooked') { A.snd('scrape'); A.hint = e.n >= 2 ? 'שוב עקום. עוד נחיתה עקומה אחת: שריטה' : 'נחתה עקום ועלתה בחזרה: מדייקים, ומחכים שתירגע'; }
              else if (e.k === 'nofit') { A.hint = 'האבן לא נכנסת בסוף השורה. החזירו אותה (הקישו על האבן האחרונה) או בחרו אחרת'; M.putBack(); S.held = null; }
              else { A.snd('stone'); A.buzz(20); try { const p = stoneWorld(A, M.face, M.course, (e.x != null ? e.x : 0) + (e.len || 2) / 2); X.dust(p.x, p.y - 1.2, p.z, 10, 3); } catch (er) { /* */ } S.held = null; }
            }
          }
        }
        if (!M.held) S.held = null;
        if (M.lead) M.leadStep(dt);
        const out = A.drain(M, (e) => (e.at != null ? stoneWorld(A, M.face, M.course, e.at) : null));
        for (const e of out) {
          // build 152 (rule-67 ד3): a bound joint LOCKS — a gold ring, a clunk and a ring, a buzz
          if (e.k === 'score' && e.why === 'bound') { S.locks = S.locks || []; S.locks.push({ face: M.face, c: M.course, at: e.at, t: 0 }); A.snd('chomaLock'); A.buzz(18); const q = stoneScr(A, M.face, M.course, e.at); A.pop(q.x, q.y - 44, 'ננעל!', '#FFE07A'); }
          // build 152 (ד7): a closed row turns into wall — a gold wave runs along it and the camera leans in for a moment
          if (e.k === 'row') { S.sweep = { face: e.face, c: e.course, t: 0, clean: e.clean }; try { const c = camOf(A), k = 0.38, eye = c.eye.map((v, i) => v + (c.aim[i] - v) * k); X.shot(eye, c.aim, 0.5); setTimeout(() => { try { if (!A.finished) { const c2 = camOf(A); X.shot(c2.eye, c2.aim, 0.7); } } catch (er) { /* */ } }, 1300); } catch (er) { /* */ } }
          // build 152 (ד6): the lead that stopped in its band sets — a silver flash and a seal
          if (e.k === 'leadDone') { const P = M.leadPts.find((q) => q.done && !q.set); if (P) { P.set = true; S.leadSet = { at: P.at, c: M.course, t: 0 }; } A.snd('seal'); A.buzz(12); }
          if (e.k === 'open') S.flash = { face: M.face, c: M.course, at: e.at, t: 2.2 };
          if (e.k === 'open') A.hint = 'תפר פתוח: מתחתיו תפר קרוב. בשורה הבאה מסיטים את התפר';
          if (e.k === 'slip') A.hint = 'שלושה תפרים פתוחים זה מעל זה: הנדבך גלש. מניחים אותו מחדש';
          if (e.k === 'row') A.hint = e.clean ? 'שורה שלמה, כל התפרים קשורים!' : 'השורה נסגרה';
          if (e.k === 'otherFace') A.hint = 'הפן הזה גמור. החץ מעביר לפן השני';
          if (e.k === 'course') { A.hint = 'נדבך חדש: האבנים שנשארו עוברות אליו'; A.snd('tier'); }
          if (e.k === 'leadNow') A.hint = 'עופרת: הקישו על נקודת חיבור';
          if (e.k === 'overflow') A.hint = 'העופרת גלשה: שריטה';
        }
        if (S.flash) { S.flash.t -= dt; if (S.flash.t <= 0) S.flash = null; }
        for (const L of S.locks || []) L.t += dt; if (S.locks) S.locks = S.locks.filter((L) => L.t < 1.0);
        if (S.sweep) { S.sweep.t += dt; if (S.sweep.t > 1.4) S.sweep = null; }
        if (S.leadSet) { S.leadSet.t += dt; if (S.leadSet.t > 0.9) S.leadSet = null; }
        sync(A);
        if (M.done && !A.finished) { A.finish(M.result(), { courses: M.plan.courses }); }
      },
      draw(g, A) {
        if (!M) return;
        const Lc = A.left(), Rc = A.right();
        // the joints of the course in work and the one below: bound gold, open red
        for (let c = Math.max(0, M.course - 1); c <= M.course; c++) {
          const r = M.row(M.face, c); for (const s of r) if (s.joint) { const a = stoneScr(A, M.face, c, s.joint.at, -0.5), b = stoneScr(A, M.face, c, s.joint.at, 0.5); A.seg(a, b, s.joint.bound ? '#FFD24A' : '#FF5A4A', 4); }
        }
        // the joint that sat over a joint: it flashes, with the one under it (the reason for the flaw is seen at once)
        if (S.flash) { const fl = S.flash, k = 0.5 + 0.5 * Math.sin(A.t * 14), a = stoneScr(A, fl.face, fl.c, fl.at, 0.5), b = stoneScr(A, fl.face, fl.c, fl.at, -1.5), m = stoneScr(A, fl.face, fl.c, fl.at, -0.5);
          A.seg(a, b, `rgba(255,70,50,${0.55 + 0.45 * k})`, 7); const g2 = g; g2.save(); g2.beginPath(); g2.arc(m.x, m.y, 20 + 8 * k, 0, Math.PI * 2); g2.lineWidth = 4; g2.strokeStyle = `rgba(255,70,50,${0.6 + 0.4 * k})`; g2.stroke(); g2.restore();
          A.text('תפר מעל תפר', m.x, m.y - 40, { px: 15, c: '#FFB0A0' }); }
        // build 152: the locks' gold rings (ד3), the row's gold wave (ד7), the lead setting (ד6), the corner stone's place (ד5)
        for (const L of S.locks || []) { const m = stoneScr(A, L.face, L.c, L.at), k = L.t / 1.0; g.save(); g.globalAlpha = 1 - k; g.beginPath(); g.arc(m.x, m.y, 14 + 40 * k, 0, Math.PI * 2); g.lineWidth = 6 * (1 - k) + 2; g.strokeStyle = '#FFD24A'; g.stroke(); g.restore(); A.text('🔒', m.x, m.y, { px: 18, stroke: false }); }
        if (S.sweep) { const sw = S.sweep, F0 = FC[sw.face] ? sw.face : M.face, len = M.plan.face[F0].len[sw.c] || M.len(), from = M.plan.face[F0].from ? M.plan.face[F0].from[sw.c] : 0, k = Math.min(1, sw.t / 0.9), u = from + len * k;
          const a = stoneScr(A, F0, sw.c, from, 0.5), b = stoneScr(A, F0, sw.c, u, 0.5), a2 = stoneScr(A, F0, sw.c, from, -0.5), b2 = stoneScr(A, F0, sw.c, u, -0.5);
          g.save(); g.globalAlpha = sw.t < 0.9 ? 0.55 : Math.max(0, 0.55 * (1 - (sw.t - 0.9) / 0.5)); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(b2.x, b2.y); g.lineTo(a2.x, a2.y); g.closePath(); g.fillStyle = sw.clean ? '#FFD24A' : '#E8D8B0'; g.fill(); g.restore();
          if (sw.t > 0.5) { const m = stoneScr(A, F0, sw.c, from + len / 2, 0.9); A.text(sw.clean ? 'הנדבך נעשה חומה!' : 'הנדבך נסגר', m.x, m.y - 10, { px: 20, c: sw.clean ? '#FFE07A' : '#FFF6E0' }); } }
        if (S.leadSet) { const q = leadScr(A, { at: S.leadSet.at }), k = S.leadSet.t / 0.9; A.disc(q.x, q.y, 20 + 24 * k, `rgba(220,225,235,${0.6 * (1 - k)})`, `rgba(255,255,255,${1 - k})`, 3); A.text('ננעל', q.x, q.y - 36, { px: 14, c: '#E8ECF4' }); }
        if (M.plan.faces.length > 1 && !M.lead && !M.done) { const fr = M.from(), cu = M.cursor(); if (cu <= fr + 0.01) { const q = stoneScr(A, M.face, M.course, fr === 0 ? 0.0 : fr, 0); A.disc(q.x, q.y, 14, 'rgba(255,214,90,.25)', '#FFD24A', 2); A.text(fr === 0 ? 'אבן הפינה: נכנסת לשני הפנים' : 'כאן הפינה של הפן השני', q.x, q.y - 34, { px: 13, c: '#FFE9A0' }); } }
        // what is left of the row, in units (a long stone is 3, a short one 2): the choice of the next stone is a choice of the next joint
        if (!M.lead && !M.done) { const u0 = M.cursor(), u1 = M.from() + M.len(), left = Math.round((u1 - u0) * 10) / 10; if (left > 0) { const a = stoneScr(A, M.face, M.course, u0, 0.72), b = stoneScr(A, M.face, M.course, u1, 0.72), a2 = stoneScr(A, M.face, M.course, u0, 0.55), b2 = stoneScr(A, M.face, M.course, u1, 0.55); A.seg(a, b, 'rgba(255,233,160,.9)', 2); A.seg(a, a2, 'rgba(255,233,160,.9)', 2); A.seg(b, b2, 'rgba(255,233,160,.9)', 2); A.text(`נשארו ${left}`, (a.x + b.x) / 2, (a.y + b.y) / 2 + 16, { px: 15, c: '#FFE9A0' }); } }
        // build 152 (Gemini, rule 67 round 1): while a stone hangs, the joint it WILL make is shown before it lands — gold "קשור" over solid
        // stone, red "תפר מעל תפר" over a joint below, and "לא נכנסת" past the row's end (the decision is read before the placing)
        if (M.held && !M.lead) { const end = M.cursor() + M.held.len, rowEnd = M.from() + M.len(), a = stoneScr(A, M.face, M.course, Math.min(end, rowEnd + 0.4), -0.5), b = stoneScr(A, M.face, M.course, Math.min(end, rowEnd + 0.4), 0.5);
          if (end > rowEnd + 1e-6) { A.seg(a, b, '#FF5A4A', 4, [6, 5]); A.text('לא נכנסת', b.x, b.y - 16, { px: 14, c: '#FFB0A0' }); }
          else if (end < rowEnd - 1e-6) { const bound = !M.below() || M.below().every((y) => Math.abs(end - y) >= 1 - 1e-9); A.seg(a, b, bound ? 'rgba(255,214,90,.95)' : 'rgba(255,90,74,.95)', 4, [6, 5]); A.text(bound ? 'קשור' : 'תפר מעל תפר', b.x, b.y - 16, { px: 14, c: bound ? '#FFE9A0' : '#FFB0A0' }); }
          else { A.seg(a, b, 'rgba(160,240,140,.95)', 4, [6, 5]); A.text('סוגרת את השורה', b.x, b.y - 16, { px: 14, c: '#C8F5B8' }); } }
        // the cursor (the next stone's start) and, while one hangs, its shadow on the row
        if (!M.lead) { const q0 = stoneScr(A, M.face, M.course, M.cursor(), -0.5), q1 = stoneScr(A, M.face, M.course, M.cursor(), 0.5); A.seg(q0, q1, 'rgba(255,255,255,.6)', 2, [4, 4]); }
        if (M.held && S.held) { const u = Math.round(S.held.u * 2) / 2, a = stoneScr(A, M.face, M.course, u - M.held.len / 2, -0.45), b = stoneScr(A, M.face, M.course, u + M.held.len / 2, -0.45); A.seg(a, b, 'rgba(0,0,0,.4)', 8); }
        // the heap (left) and the turn arrow (B)
        if (!M.lead) {
          const h = M.heap[M.face];
          for (const [len, p] of heapBtns(A)) { const n = len === 3 ? h.l : h.s; A.button(p.x, p.y, 32, '', { fill: M.held ? 'rgba(30,20,10,.3)' : 'rgba(30,20,10,.6)', badge: n, label: len === 3 ? 'ארוכה · 3' : 'קצרה · 2' }); A.rr(p.x - (len === 3 ? 22 : 15), p.y - 8, len === 3 ? 44 : 30, 16, 3, n ? '#E2D6BA' : 'rgba(200,190,170,.35)', '#5A4A30', 2); }
          if (!M.held && !M.row().length && M.course === 0) A.hand(heapBtns(A)[0][1].x + 30, heapBtns(A)[0][1].y - 20);
          if (M.plan.faces.length > 1 && !M.held) { const t = turnBtn(A); A.button(t.x, t.y, 30, '↻', { label: M.face === 'A' ? 'לפן ב' : 'לפן א', px: 28 }); }
          A.vslider(Rc.x, Rc.y - 80, M.held ? (A.has('lower') && !S.needUp ? S.k : 0) : 0, { icon: '⬇', label: 'הורדה' });
          if (M.held && !A.has('lower') && !A.has('lead')) A.hand(A.W * 0.45, A.H * 0.5);
        } else {
          for (const P of M.leadPts) { const q = leadScr(A, P); A.disc(q.x, q.y, 26, P.done ? 'rgba(120,120,130,.6)' : 'rgba(60,60,70,.5)', M.leadPts[M.lead.i] === P ? '#FFD24A' : '#CCC', 3); A.rr(q.x + 30, q.y - 24, 10, 48, 3, 'rgba(30,20,10,.6)'); const k = Math.min(1.1, P.fill); A.rr(q.x + 30, q.y + 24 - 48 * k / 1.1, 10, 48 * k / 1.1, 3, P.over ? '#E2584A' : k >= 0.9 ? '#FFD24A' : '#B8B8C8'); A.seg({ x: q.x + 26, y: q.y + 24 - 48 * 0.9 / 1.1 }, { x: q.x + 44, y: q.y + 24 - 48 * 0.9 / 1.1 }, '#FFD24A', 2); }
          A.vslider(Rc.x, Rc.y - 80, M.lead.i >= 0 ? S.leadK : 0, { icon: '🫗', label: 'קצב יציקה' });
        }
        A.text(`נדבך ${M.course + 1} מתוך ${M.plan.courses}${M.plan.faces.length > 1 ? ` · פן ${M.face === 'A' ? 'א' : 'ב'}` : ''}`, A.W / 2, 150, { px: 15 });
      },
      at(A) { return M ? stoneWorld(A, M.face, M.course, M.cursor()) : null; },
      dbg() { return M ? { course: M.course, face: M.face, cursor: M.cursor(), held: M.held && M.held.len, u: S.held && +S.held.u.toFixed(2), heap: M.heap[M.face], pts: M.pts, max: M.max, lead: !!M.lead } : {}; },
    };
    const yOf = (c) => foot + 0.6 + (base + c) * COURSE_H;
    /** a point on a face: u units along the row, at course c's middle (dy: courses up from the middle) */
    function stoneWorld(A, face, c, u, dy = 0) { const F = FC[face]; return { x: F.o.x + F.dir.x * u * UNIT + F.n.x * 0.1, y: yOf(c) + COURSE_H / 2 + dy * COURSE_H, z: F.o.z + F.dir.z * u * UNIT + F.n.z * 0.1 }; }
    function stoneScr(A, face, c, u, dy = 0) { return A.scr(stoneWorld(A, face, c, u, dy)); }
    function uOf(A, sx, sy) { const F = FC[M.face], p0 = stoneWorld(A, M.face, M.course, 0); const p = A.onPlane(sx, sy, p0, [F.n.x, 0, F.n.z]); if (!p) return null; return ((p.x - F.o.x) * F.dir.x + (p.z - F.o.z) * F.dir.z) / UNIT; }
    function leadScr(A, P) { return stoneScr(A, M.face, M.course, P.at, 0.55); }
    const heapBtns = (A) => { const L = A.left(); return [[3, { x: L.x - 36, y: L.y + 20 }], [2, { x: L.x + 50, y: L.y + 20 }]]; };
    const turnBtn = (A) => ({ x: A.W / 2, y: A.H - 50 });
    function camOf(A) {
      const F = FC[M ? M.face : 'A'], len = M ? M.len() : 12, mid = { x: F.o.x + F.dir.x * (M ? M.from() + len / 2 : 6) * UNIT, z: F.o.z + F.dir.z * (M ? M.from() + len / 2 : 6) * UNIT };
      const y = yOf(M ? M.course : 0) + COURSE_H, Lw = (len + 2) * UNIT, aspect = Math.max(1.2, (A.W || innerWidth) / (A.H || innerHeight)), fov = (X.camera.fov || 32) * Math.PI / 180;
      const D = Math.max(30, (Lw / 2) / (Math.tan(fov / 2) * aspect) * 0.9), el = 24 * Math.PI / 180;   // (higher: the course line mid-screen, clear of the thumbs' controls)   /* build 152: 0.62 → 0.9: at 0.62 a 12-unit row ran past a phone screen, its ends and "נשארו N" cut off */
      return { eye: [mid.x + F.n.x * D * Math.cos(el), y + D * Math.sin(el), mid.z + F.n.z * D * Math.cos(el)], aim: [mid.x, y - 0.5, mid.z] };
    }
    /** the meshes of this visit's laid stones, and the held one */
    function sync(A) {
      const key = JSON.stringify(M.laid) + M.course;
      if (key !== S.lastKey) {
        S.lastKey = key; for (const ms of S.meshes) { A.G.remove(ms); ms.geometry.dispose(); } S.meshes = [];
        for (const f of M.plan.faces) M.laid[f].forEach((row, c) => row.forEach((s) => {
          const F = FC[f], p = stoneWorld(A, f, c, s.x + s.len / 2), w = s.len * UNIT - 0.14;
          const b = A.box(Math.abs(F.dir.x) * w + Math.abs(F.n.x) * (UNIT - 0.1), COURSE_H - 0.1, Math.abs(F.dir.z) * w + Math.abs(F.n.z) * (UNIT - 0.1), A.mat(s.scratched ? '#C9B89A' : (s.x + c) % 2 ? '#E2D6BA' : '#D8CBAE', { flatShading: true }), p.x - F.n.x * (UNIT / 2 - 0.05), p.y, p.z - F.n.z * (UNIT / 2 - 0.05));
          S.meshes.push(b);
        }));
      }
      // the row in work, in gold: from the cursor to the row's end
      { const F = FC[M.face], u0 = M.cursor(), u1 = M.from() + M.len(), n = u1 - u0;
        if (!M.done && !M.lead && n > 0.01) { const p = stoneWorld(A, M.face, M.course, (u0 + u1) / 2), w = n * UNIT; A.rowGhost.visible = true; A.rowGhost.scale.set(Math.abs(F.dir.x) * w + Math.abs(F.n.x) * UNIT, COURSE_H, Math.abs(F.dir.z) * w + Math.abs(F.n.z) * UNIT); A.rowGhost.position.set(p.x - F.n.x * (UNIT / 2 - 0.05), p.y, p.z - F.n.z * (UNIT / 2 - 0.05)); }
        else A.rowGhost.visible = false; }
      // the held stone over the row (lowered by the slider), with its sway
      if (M.held && S.held) {
        const F = FC[M.face], w = M.held.len * UNIT - 0.14, p = stoneWorld(A, M.face, M.course, S.held.u), k = A.has('lower') && !S.needUp ? S.k : 0;
        A.held.visible = true; A.held.scale.set(Math.abs(F.dir.x) * w + Math.abs(F.n.x) * (UNIT - 0.1), 1, Math.abs(F.dir.z) * w + Math.abs(F.n.z) * (UNIT - 0.1));
        A.held.position.set(p.x - F.n.x * (UNIT / 2 - 0.05), p.y + (1 - k) * COURSE_H * 2.2, p.z - F.n.z * (UNIT / 2 - 0.05));
        A.held.rotation.set(F.dir.z * S.held.sway, 0, -F.dir.x * S.held.sway);
      } else A.held.visible = false;
    }
    void jointsOf; void CHOMA;
    return act3d(m, X, def);
  },
};
