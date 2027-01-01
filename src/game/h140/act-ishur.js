/* ── build 140 ── h140/act-ishur.js — document 4 "לוח האישורים" in the world (spec v5 §3.4, §12.4, §14.5, §15.1, §15.8; the rules:
 * m-ishur.js). Hands on what was planned, in 3D, never a stamp of men:
 *  · LEVEL A at the test rig (BOOK.s00 yard:rig), the camera from the side (§12.4: the stone and the props fill the screen): the stone on
 *    its frame; five snap places under it (1 … 5); two wooden props lying by the base. LEFT drags a prop to a place (it snaps within an
 *    amah) and a tap on a standing prop drives its peg. RIGHT: the weight's slider (bottom-right, 0 … 100 over 160 dp, the target 70 a
 *    gold mark): the weight comes down on its rope, the load line along the stone turns green / yellow / red; in the red the stone
 *    trembles, over its capacity 0.8 s it cracks in dust (a free retry). Held at the target 0.8 s: it holds — a wax stripe of its colour.
 *  · LEVEL B at the sample wall (yard:wall): the gold-smooth half and the drafted half on one turntable. LEFT drags sideways: the wall
 *    turns clockwise (seen from above) 0 … 90°; in the window of grazing light the drafted rows throw moving shadows ("כגלי ים") while
 *    the gold only glares. RIGHT pulls the lime trowel along each half (160 dp): it holds in the drafted hollows, slides off the gold.
 *    Then the elevation leaf comes up with the carving "שבקיה, דהכי שפיר טפי": one tap carves it.
 *  · LEVEL C at the rig: two stones below with a seam, a third on top. LEFT drags the top stone (left / over the seam / right) and taps
 *    the two tie sockets (an amah each side of the seam). RIGHT: the side ram (the first test, pushing across), then the weight offset to
 *    a third of the wall (the second). A crack in either: back to the arrangement, from the first test.
 *  · the kohen out of the picture while his hands work; what holds stays in the world (world0.js: the rig's stone with its stripe, the
 *    wall's carving). */
import { slice1On } from '../h165/slice1-bkia.js';   // ── prusa0 ──
import { makeCrew } from '../h146/slice2.js';   // ── prusa0 ── stage 0 inside the living world: יואב and a crew beside the child (?slice1=0: as 140) ── /prusa0 ──
import { BOOK } from '../world/grid.js';
import { makeIshur, ISHUR } from './m-ishur.js';
import { act3d, DP } from '../h139/act3d.js';

const E0 = (id) => BOOK.s00.entries.find((e) => e.id === id);
const SLOT = (i) => (i - 3) * 1.6;            // level A: the five places under the stone (x from the rig's middle)
const TOPX = { left: -1.9, seam: 0, right: 1.9 };   // level C: the top stone's three places
const COL = { green: '#5BC85B', yellow: '#F2C94C', red: '#E0503A' };

export const ISHUR_ACT = {
  icon: '⚖️', title: 'לוח האישורים',
  walkLine: (m) => (m && m.lv === 2 ? 'אל קיר הדוגמה: מסובבים לאור ומושכים סיד' : 'אל מתקן הניסוי: מציבים סמכים ומורידים משקל'),
  stand(m) { const e = E0(m && m.lv === 2 ? 'yard:wall' : 'yard:rig'); return { x: e.x, z: e.z + 9, face: [e.x, e.z] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, C = null;
    const T = X.THREE;
    const S = { props: [], pegs: [], drag: null, slide: null, weight: null, rope: null, line: null, stone: null, crack: null, shake: 0, top: null, ties: [], ram: null, wall: null, rows: [], shadows: [], gold: null, lime: { stone: 0, gold: 0 }, limeM: {}, drops: [], carveT: 0, flash: null, turn: null, stripe: null, glare: null };
    const W = (x, y, z) => ({ x: C.x + x, y: C.y + y, z: C.z + z });
    const def = {
      build(A) {
        const lv = A.lv; A.dustScale = 0.35;
        M = makeIshur({ lv }); A.model = M;
        const e = E0(lv === 2 ? 'yard:wall' : 'yard:rig'), g = A.ground(e.x, e.z); C = { x: e.x, y: g, z: e.z }; A.stand = { x: e.x, z: e.z };
        const wood = A.mat('#8A6440', { flatShading: true }), wood2 = A.mat('#5E4128', { flatShading: true }), stone = A.mat('#CFC4AE', { flatShading: true }), stone2 = A.mat('#B9AD95', { flatShading: true }), base = A.mat('#9C8F78', { flatShading: true });
        if (lv === 2) { buildWall(A, stone, stone2, base); X.kohen(false); return; }
        A.box(10, 0.6, 3.4, base, C.x, C.y + 0.3, C.z);   // the base
        for (const dx of [-4.6, 4.6]) A.box(0.4, 8, 0.4, wood2, C.x + dx, C.y + 4, C.z - 1.2);
        A.box(9.6, 0.45, 0.45, wood2, C.x, C.y + 8, C.z - 1.2);   // the weight's frame
        if (lv === 1) {
          S.stone = A.box(8, 1.2, 1.6, stone, C.x, C.y + 2.6, C.z);
          // the five places (small marks on the base)
          for (let i = 1; i <= 5; i++) { const mk = A.box(0.7, 0.05, 1.2, A.mat('#E8D9A8', { transparent: true, opacity: 0.7 }), C.x + SLOT(i), C.y + 0.63, C.z); mk.castShadow = false; }
          for (let i = 0; i < 2; i++) { const p = A.box(0.55, 1.4, 0.55, wood, 0, 0, 0); S.props.push(p); const pg = A.box(0.62, 0.18, 0.62, A.mat('#3A2814'), 0, 0, 0); pg.visible = false; S.pegs.push(pg); }
          // until the props stand, the stone rests on two low blocks at its ends (it does not sit on nothing)
          S.blocks = [-3.8, 3.8].map((dx) => A.box(0.4, 1.4, 1.2, stone2, C.x + dx, C.y + 1.3, C.z + 0.9));
          S.line = A.box(7.9, 0.14, 0.04, A.mat('#5BC85B', { emissive: '#1A3A1A' }), C.x, C.y + 2.75, C.z + 0.82); S.line.castShadow = false;
          S.weightX = 0;
        } else {
          for (const dx of [-1.85, 1.85]) A.box(3.6, 1.2, 1.6, stone, C.x + dx, C.y + 1.2, C.z);
          A.box(0.06, 1.22, 1.62, A.mat('#6A5A40'), C.x, C.y + 1.2, C.z);   // the seam
          S.top = A.box(3.6, 1.2, 1.6, stone2, 0, 0, 0); S.topX = -4.8; S.topWant = -4.8;
          for (const dx of [-1, 1]) { const sk = A.box(0.36, 0.06, 0.36, A.mat('#2E2418'), C.x + dx, C.y + 1.82, C.z + 0.5); sk.castShadow = false; const t = A.box(0.3, 0.5, 0.3, A.mat('#7A5A30'), C.x + dx, C.y + 2.05, C.z + 0.5); t.visible = false; S.ties.push(t); }
          S.line = A.box(3.5, 0.14, 0.04, A.mat('#5BC85B', { emissive: '#1A3A1A' }), 0, 0, 0); S.line.castShadow = false;
          S.ram = new T.Group(); A.G.add(S.ram); A.box(1.6, 0.8, 0.8, wood2, 0, 0, 0, S.ram); A.box(0.3, 1.0, 1.0, A.mat('#4A3A2A'), 0.85, 0, 0, S.ram); S.ram.visible = false;
          S.weightX = -1.2;   // (the offset load: a third of the wall)
        }
        // the weight: a dressed block on its rope from the frame
        S.weight = A.box(1.6, 1.3, 1.3, A.mat('#8E8472', { flatShading: true }), C.x + S.weightX, C.y + 6.6, C.z);
        S.rope = A.box(0.06, 1, 0.06, A.mat('#C8B48A'), C.x + S.weightX, C.y + 7.3, C.z);
        S.crack = new T.Group(); A.G.add(S.crack); S.crack.visible = false;
        const cm = A.mat('#2A2016'); for (let i = 0; i < 4; i++) { const c = A.box(0.08, 0.5, 0.05, cm, (i - 1.5) * 0.18, (i % 2 ? 0.12 : -0.1), 0, S.crack); c.rotation.z = (i % 2 ? 0.6 : -0.5); }
        pose(A); X.kohen(false);
      },
      cam(A) {
        const asp = Math.max(1.3, (A.W || innerWidth) / (A.H || innerHeight)), k = Math.max(1, 2.1 / asp);
        if (A.lv === 2) return { eye: [C.x - 1.5, C.y + 5.4 * k, C.z + 17.5 * k], aim: [C.x + 0.6, C.y + 3.2, C.z] };
        return { eye: [C.x, C.y + 4.4 * k, C.z + 14 * k], aim: [C.x, C.y + 3.4, C.z] };
      },
      ready(A) {
        A.hint = A.lv === 1 ? 'גררו סמך עץ (משמאל) אל אחד מחמשת המקומות מתחת לאבן. אחר כך את השני' : A.lv === 3 ? 'גררו את האבן העליונה למקומה, והקישו על שקעי הקשירה' : 'גררו הצידה (משמאל) כדי לסובב את הקיר אל אור השמש';
        A.bot = {
          prop: (i) => A.scr(propAt(i)), slot: (i) => A.scr(W(SLOT(i), 1.3, 0)), slider: (k) => { const R = sl(A); return { x: R.x, y: R.top + k * DP.slider }; },
          top: () => A.scr(W(S.topX, 2.4, 0)), topAt: (p) => A.scr(W(TOPX[p], 2.4, 0)), socket: (i) => A.scr(W(i ? 1 : -1, 1.85, 0.5)),
          turn: () => ({ x: A.W * 0.3, y: A.H * 0.5 }), lime: (w) => limeScr(A, w), carve: () => carveScr(A),
        };
      },
      claim(f, A) {
        if (!M || M.done) return null;
        const R = sl(A);
        if (A.lv !== 2 && Math.abs(f.x - R.x) < 46 && f.y > R.top - 30 && f.y < R.top + DP.slider + 30) { if (!M.ready()) { A.hint = A.lv === 1 ? 'קודם שני סמכים מתחת לאבן' : 'קודם האבן העליונה במקומה'; return null; } S.slide = true; return 'load'; }
        if (A.lv === 1) {
          if (M.load > 0) return null;
          for (let i = 0; i < 2; i++) { const p = A.scr(propAt(i)); if (A.dist(f, p) < 56) { f.data = { i }; S.drag = { i, x: null }; return 'prop'; } }
          return null;
        }
        if (A.lv === 3) {
          if (M.load > 0) return null;
          for (let i = 0; i < 2; i++) { const p = A.scr(W(i ? 1 : -1, 1.85, 0.5)); if (A.dist(f, p) < 40 && M.top != null) { f.data = { i }; return 'tie'; } }
          const p = A.scr(W(S.topX, 2.4, 0)); if (A.dist(f, p) < 90) { S.drag = { top: true }; return 'top'; }
          return null;
        }
        // level B
        if (M.phase === 'turn' && f.x < A.W * 0.62) { S.turn = { x0: f.x, d0: M.turn }; M.turnStart(); return 'turn'; }
        if (M.phase === 'lime') for (const w of ['gold', 'stone']) { if (M.limed[w]) continue; const a = limeScr(A, w); if (A.dist(f, a.from) < 70) { f.data = { w, a }; S.lime[w] = 0; return 'lime'; } }
        if (M.phase === 'carve') { const c = carveScr(A); if (A.dist(f, c) < 70) return 'carve'; }
        return null;
      },
      move(f, A) {
        if (f.role === 'load') { const R = sl(A); M.setLoad(Math.max(0, Math.min(1, (f.y - R.top) / DP.slider)) * 100); }
        if (f.role === 'prop') { const p = A.onPlane(f.x, f.y, W(0, 1.3, 0), [0, 0, 1]); if (p) S.drag.x = p.x - C.x; }
        if (f.role === 'top') { const p = A.onPlane(f.x, f.y, W(0, 2.4, 0), [0, 0, 1]); if (p) { S.topWant = Math.max(-4.8, Math.min(3.2, p.x - C.x)); } }
        if (f.role === 'turn') M.setTurn(S.turn.d0 + (f.x - S.turn.x0) * 0.35);
        if (f.role === 'lime') { const a = f.data.a, dx = a.to.x - a.from.x, dy = a.to.y - a.from.y, L = Math.hypot(dx, dy) || 1; S.lime[f.data.w] = Math.max(S.lime[f.data.w], ((f.x - a.from.x) * dx + (f.y - a.from.y) * dy) / L / L); }
      },
      up(f, A) {
        if (f.role === 'load') { S.slide = null; return; }
        if (f.role === 'prop') {
          const i = f.data.i, moved = A.dist(f, { x: f.x0, y: f.y0 }) > 14, x = S.drag && S.drag.x; S.drag = null;
          if (!moved) { if (M.props[i] != null) { const e = M.peg(i); if (e) { A.snd('stone'); A.buzz(10); A.hint = e.on ? 'היתד נתקעה. סמך עם יתד מחזיק יותר' : 'היתד הוצאה'; } } return; }
          if (x == null) return;
          let best = null, bd = 1.0; for (let s = 1; s <= 5; s++) { const d = Math.abs(x - SLOT(s)); if (d < bd) { bd = d; best = s; } }
          if (best && M.place(i, best)) { A.snd('stone'); A.buzz(12); A.hint = M.ready() ? 'הקישו על כל סמך כדי לתקוע יתד. אחר כך הורידו את המשקל (מימין) עד הקו הזהוב' : 'יפה. עכשיו הסמך השני'; }
          else A.snd('swoosh');
          return;
        }
        if (f.role === 'tie') { const e = M.tie(f.data.i); if (e) { A.snd('stone'); A.buzz(10); A.hint = 'יתד קשירה ' + (e.on ? 'במקומה' : 'הוצאה') + '. הורידו את הכוח (מימין) עד הקו הזהוב'; } return; }
        if (f.role === 'top') {
          let best = null, bd = 1.2; for (const [k, x] of Object.entries(TOPX)) { const d = Math.abs(S.topWant - x); if (d < bd) { bd = d; best = k; } }
          if (best && M.setTop(best)) { S.topWant = TOPX[best]; A.snd('stone'); A.buzz(14); A.hint = best === 'seam' ? 'האבן מעל התפר. עכשיו יתדות הקשירה, ואז הדחיפה מהצד (מימין)' : 'האבן במקומה. נסו את הדחיפה מהצד (מימין)'; }
          else { S.topWant = M.top ? TOPX[M.top] : -4.8; A.snd('swoosh'); }
          return;
        }
        if (f.role === 'turn') { S.turn = null; return; }
        if (f.role === 'lime') { const w = f.data.w, dp = S.lime[w] * ISHUR.lime; const e = M.lime(w, dp); if (e === true) { if (w === 'gold') dropLime(A); A.snd(w === 'stone' ? 'stone' : 'swoosh'); A.hint = w === 'stone' ? 'הסיד נתפס בשקעים שבין השורות!' : 'החכמים: על הזהב החלק הסיד מחליק ונופל. נסו את החצי השני'; } else { S.lime[w] = 0; A.hint = 'משיכה אחת עד הסוף, לאורך הקיר'; } return; }
        if (f.role === 'carve') { M.carve(); A.snd('tier'); A.buzz([20, 40, 20]); S.flash = { s: 'נחרט בעלה החזית: "כך יפה יותר"', t: 2.2 }; return; }
      },
      frame(dt, A) {
        if (!M) return;
        M.step(dt);
        const out = A.drain(M, () => (A.lv === 2 ? W(0, 3, 0.8) : W(0, 3.4, 0.9)));
        for (const e of out) {
          if (e.k === 'crack') { S.crack.visible = true; S.crackT = 1.6; X.shake(0.25, 0.4); try { X.dust(C.x, C.y + 2.6, C.z + 0.9, 10, 1.2); } catch (er) { /* */ } A.snd('crack'); A.buzz([40, 30, 60]); A.hint = ({ props: 'האבן נסדקה! הסמכים רחוקים מדי זה מזה, או צמודים מדי. ניסיון חוזר, חינם', pegs: 'האבן נסדקה: סמך בלי יתד זז תחת המשקל. תקעו יתדות', seam: 'הסדק נפתח לאורך התפר: האבן העליונה לא מגשרת עליו', ties: 'האבן העליונה החליקה: חסרה יתד קשירה' })[e.cause] || 'האבן נסדקה. ניסיון חוזר, חינם'; if (A.lv === 3 && M.ti > 0) A.hint += '. הדחיפה מהצד כבר עברה ונשמרת'; }
          if (e.k === 'passed') { S.flash = { s: e.color === 'green' ? 'מחזיקה! ירוק' : e.color === 'yellow' ? 'מחזיקה, בצהוב' : 'מחזיקה בקושי, באדום', t: 1.6 }; A.snd(e.color === 'green' ? 'tier' : 'stone'); A.buzz(e.color === 'green' ? [18, 40, 18] : 20); if (e.color === 'green') try { X.sparks(C.x, C.y + 3.4, C.z + 0.9, 14); } catch (er) { /* */ } }
          if (e.k === 'nextTest') A.hint = 'עכשיו העומס המוסט: הורידו את המשקל (מימין) עד הקו הזהוב';
          if (e.k === 'fromFirst') A.hint = 'הסידור השתנה: מתחילים שוב מהדחיפה מהצד';
          if (e.k === 'waves') { A.snd('fanfare'); A.buzz([20, 30, 40]); S.flash = { s: 'כגלי ים!', t: 2 }; A.hint = 'על איזה חצי הסיד ייתפס? משכו את הכף לאורכו'; }
          if (e.k === 'carveNow') A.hint = 'הקישו על עלה החזית כדי לחרוט את ההכרעה';
        }
        if (A.lv !== 2) {
          // the props / the top stone follow the finger, then their places
          if (A.lv === 3) { const want = S.drag && S.drag.top ? S.topWant : M.top ? TOPX[M.top] : S.topWant; S.topX += (want - S.topX) * Math.min(1, dt * 12); }
          // the red trembles; the crack shows a moment, then the stone is whole again (a free retry)
          if (S.crackT > 0) { S.crackT -= dt; if (S.crackT <= 0) S.crack.visible = false; }
        } else {
          for (const w of ['stone', 'gold']) if (S.limeM[w]) S.limeM[w].scale.x = Math.max(0.001, M.limed[w] ? 1 : S.lime[w]);
          for (let i = S.drops.length - 1; i >= 0; i--) { const d = S.drops[i]; d.v += 9.8 * dt; d.m.position.y -= d.v * dt; if (d.m.position.y < C.y + 0.1) { A.G.remove(d.m); S.drops.splice(i, 1); } }
        }
        A.dt = dt; pose(A);
        if (S.flash) { S.flash.t -= dt; if (S.flash.t <= 0) S.flash = null; }
        if (M.done && !A.finished) { const r = M.result(); A.finish(r, { q: r.q, errs: r.errs, colors: r.colors }); }
      },
      draw(g, A) {
        if (!M) return;
        if (A.lv !== 2) {
          const R = sl(A), k = M.load / 100, col = M.load > 0 ? COL[M.color()] : '#FFF0C8', band = { lo: (ISHUR.target - ISHUR.tol) / 100, hi: (ISHUR.target + ISHUR.tol) / 100 };
          A.vslider(R.x, R.top, k, { icon: A.lv === 3 && M.test() === 'side' ? '⇥' : '⬇', label: A.lv === 3 && M.test() === 'side' ? 'דחיפה' : 'משקל', band, bandC: 'rgba(255,210,90,.55)', marks: [[ISHUR.target / 100, '#FFD24A']], knob: col, fill: M.load > 0 ? col + '88' : undefined });
          A.text(`${Math.round(M.load)}`, R.x - 46, R.top + k * DP.slider, { px: 16, c: col });
          if (M.holdT > 0 && !M.done) A.disc(R.x, R.top + k * DP.slider, 24, null, '#FFD24A', 3 + 3 * Math.min(1, M.holdT / ISHUR.hold));
          if (M.load > 0) { const p = A.scr(W(A.lv === 1 ? 0 : TOPX[M.top || 'seam'], A.lv === 1 ? 3.6 : 3.2, 0.9)); A.text(M.color() === 'green' ? 'ירוק' : M.color() === 'yellow' ? 'צהוב' : 'אדום!', p.x, p.y - 18, { px: 18, c: COL[M.color()] }); }
          if (A.lv === 1 && !M.ready() && !A.F.size) { const i = M.props[0] == null ? 0 : 1; const a = A.scr(propAt(i)), b = A.scr(W(SLOT(i ? 4 : 2), 1.3, 0)); A.hand(a.x + (b.x - a.x) * ((A.t * 0.6) % 1), a.y + (b.y - a.y) * ((A.t * 0.6) % 1)); }
          if (A.lv === 1 && M.props.some((p) => p != null)) M.props.forEach((p, i) => { if (p == null) return; const q = A.scr(propAt(i)); A.text(M.pegs[i] ? '📌' : '◯', q.x, q.y + 44, { px: 16, stroke: false }); });
          if (A.lv === 3) { for (let i = 0; i < 2; i++) { const q = A.scr(W(i ? 1 : -1, 1.85, 0.5)); A.disc(q.x, q.y, 16, M.ties[i] ? 'rgba(255,210,74,.6)' : 'rgba(30,20,10,.35)', '#FFD24A', 2); } if (M.top == null && !A.F.size) { const a = A.scr(W(S.topX, 2.4, 0)), b = A.scr(W(0, 2.4, 0)); A.hand(a.x + (b.x - a.x) * ((A.t * 0.6) % 1), a.y); } A.text(M.test() === 'side' ? 'ניסוי 1 מתוך 2: דחיפה מהצד' : M.test() === 'offset' ? 'ניסוי 2 מתוך 2: עומס מוסט' : '', A.W / 2, A.H - 30, { px: 16 }); }
          else if (M.ready() && M.load === 0 && !A.F.size && !M.done) A.hand(R.x, R.top + 20);
        } else {
          if (M.phase === 'turn') { A.text(`${Math.round(M.turn)}°`, A.W * 0.3, A.H * 0.62, { px: 22 }); A.text('⟳', A.W * 0.3, A.H * 0.62 + 30, { px: 26 }); if (!A.F.size && M.moves < 1) A.hand(A.W * 0.3 + 30 * Math.sin(A.t * 2), A.H * 0.52); if (M.lightT > 0) A.disc(A.W * 0.3, A.H * 0.62, 30, null, '#FFD24A', 2 + 4 * Math.min(1, M.lightT / ISHUR.hold)); }
          if (M.phase === 'lime') for (const w of ['gold', 'stone']) { if (M.limed[w]) continue; const a = limeScr(A, w); A.seg(a.from, a.to, 'rgba(255,255,255,.55)', 3, [8, 8]); A.text('🪣', a.from.x, a.from.y, { px: 26, stroke: false }); if (!A.F.size) { const u = (A.t * 0.5) % 1; A.hand(a.from.x + (a.to.x - a.from.x) * u, a.from.y + (a.to.y - a.from.y) * u); } }
          if (M.phase === 'carve' || M.carved) { const c = carveScr(A); A.rr(c.x - 80, c.y - 46, 160, 92, 10, 'rgba(217,199,154,.95)', '#7A5A3A', 3); A.text('עלה החזית', c.x, c.y - 26, { px: 13, c: '#3A2810', stroke: false }); A.text(M.carved ? 'שבקיה, דהכי שפיר טפי' : '✎ הקישו לחרוט', c.x, c.y + 6, { px: 14, c: M.carved ? '#8A5A10' : '#3A2810', stroke: false }); if (!M.carved && !A.F.size) A.hand(c.x, c.y + 10); }
        }
        if (S.flash) A.text(S.flash.s, A.W / 2, A.H * 0.34, { px: 30, c: '#FFE27A' });
      },
      at() { return C ? (A0 && A0.lv === 2 ? W(0, 3, 0.8) : W(0, 3.4, 0.9)) : null; },
      dbg() { return M ? { lv: M.lv, phase: M.phase, props: M.props, pegs: M.pegs, top: M.top, ties: M.ties, test: M.test(), load: M.load, cap: M.cap(), color: M.color(), cracks: M.cracks, results: M.results, turn: M.turn, waves: M.waves, limed: M.limed, pts: M.pts, max: M.max, done: M.done } : {}; },
    };
    let A0 = null;
    // ── the places ──
    function sl(A) { const r = A.right(); return { x: r.x, top: r.y - 80 - 40 }; }
    function propAt(i) {
      if (S.drag && S.drag.i === i && S.drag.x != null) return W(S.drag.x, 1.3, 0);
      const s = M.props[i]; return s != null ? W(SLOT(s), 1.3, 0) : W(-4.6 + i * 0.7, 0.9, 1.6);
    }
    function pose(A) {
      A0 = A;
      if (A.lv === 2) { if (S.wall) { const want = M.phase === 'turn' ? M.turn : 18; S.disp = S.disp == null ? want : S.disp + (want - S.disp) * Math.min(1, (A.dt || 0.016) * 6); S.wall.rotation.y = -S.disp * Math.PI / 180; shade(); } return; }   // (the waves seen: the wall turns back toward the eye for the lime, its shadows kept)
      const lift = M.load / 100, red = M.load > 0 && M.color() === 'red', jit = red ? Math.sin(A.t * 60) * 0.03 : 0;
      if (A.lv === 1) {
        for (let i = 0; i < 2; i++) {
          const p = propAt(i), standing = M.props[i] != null || (S.drag && S.drag.i === i && S.drag.x != null);
          S.props[i].position.set(p.x, standing ? C.y + 1.3 : C.y + 0.9, p.z); S.props[i].rotation.z = standing ? 0 : Math.PI / 2;
          S.pegs[i].visible = !!M.pegs[i]; S.pegs[i].position.set(p.x, C.y + 2.05, p.z);
        }
        const st = M.ready(); for (const b of S.blocks) b.visible = !st;
        // (the review of build 140) the stone shows the load before it cracks: it tilts toward its unsupported end, more as the load rises
        const mid = st ? (M.props[0] + M.props[1]) / 2 - 3 : 0, ratio = M.cap() ? Math.min(1.3, M.load / M.cap()) : 0, tilt = -mid * 0.03 * ratio - (st && Math.abs(M.props[0] - M.props[1]) < 2 ? 0.02 * ratio : 0);
        S.stone.rotation.z = tilt; S.line.rotation.z = tilt;
        S.stone.position.set(C.x + jit, C.y + 2.6 - lift * 0.08, C.z);
        S.line.position.set(C.x + jit, C.y + 2.75 - lift * 0.08, C.z + 0.82);
      } else {
        S.top.position.set(C.x + S.topX + jit, C.y + 2.4, C.z);
        for (let i = 0; i < 2; i++) S.ties[i].visible = !!M.ties[i];
        S.line.position.set(C.x + S.topX + jit, C.y + 2.55, C.z + 0.82);
        const side = M.test() === 'side'; S.ram.visible = side; if (side) S.ram.position.set(C.x - 6.6 + lift * 1.0, C.y + 2.4, C.z);
        S.weight.visible = !side;
      }
      S.line.material.color.set(M.load > 0 ? COL[M.color()] : '#E8D9A8'); S.line.material.emissive.set(M.load > 0 ? COL[M.color()] : '#000000'); S.line.material.emissiveIntensity = 0.25;
      const top = A.lv === 1 ? 3.2 : 3.0, wy = C.y + 6.6 - lift * (6.6 - top - 0.65);
      S.weight.position.set(C.x + S.weightX + jit, wy, C.z); S.rope.scale.y = Math.max(0.1, C.y + 8 - wy - 0.65); S.rope.position.set(C.x + S.weightX, (C.y + 8 + wy + 0.65) / 2, C.z);
      S.crack.position.set(C.x + (A.lv === 1 ? 0 : S.topX), C.y + (A.lv === 1 ? 2.6 : 2.4), C.z + 0.82);
    }
    // ── level B: the sample wall ──
    function buildWall(A, stone, stone2, base) {
      A.box(13, 0.6, 4, base, C.x, C.y + 0.3, C.z);
      const tt = A.cyl(2.8, 0.25, A.mat('#7A6A52'), A.G, 24); tt.position.set(C.x, C.y + 0.72, C.z);
      S.wall = new T.Group(); S.wall.position.set(C.x, C.y + 0.85, C.z); A.G.add(S.wall);
      S.gold = A.mat('#E3B94A', { metalness: 0.85, roughness: 0.18, emissive: '#3A2800', emissiveIntensity: 0.2 });
      A.box(2.4, 5, 0.9, S.gold, -1.25, 2.5, 0, S.wall);
      for (let r = 0; r < 5; r++) { const out = r % 2 === 0; const b = A.box(2.4, 0.96, out ? 1.0 : 0.7, out ? stone : stone2, 1.25, 0.5 + r * 1.0, out ? 0.05 : -0.1, S.wall); S.rows.push(b); if (out) { const sh = A.box(2.38, 0.22, 0.02, A.mat('#2A2016', { transparent: true, opacity: 0 }), 1.25, 0.5 + r * 1.0 - 0.58, 0.41, S.wall); sh.castShadow = false; S.shadows.push(sh); } }
      for (const w of ['stone', 'gold']) { const lm = A.box(2.3, 4.6, 0.04, A.mat('#F4F1E8', { transparent: true, opacity: 0.85 }), 0, 2.5, 0.57, S.wall); lm.castShadow = false; lm.geometry.translate(1.15, 0, 0); lm.position.x = w === 'gold' ? -2.4 : 0.1; lm.scale.x = 0.001; S.limeM[w] = lm; }
      S.glare = A.box(2.3, 4.8, 0.02, A.mat('#FFFFFF', { transparent: true, opacity: 0, emissive: '#FFFFFF', emissiveIntensity: 1 }), -1.25, 2.5, 0.47, S.wall); S.glare.castShadow = false;
      S.sun = A.box(0.9, 0.9, 0.9, A.mat('#FFE9A0', { emissive: '#FFD24A', emissiveIntensity: 1 }), C.x + 7.5, C.y + 7.5, C.z - 2); S.sun.castShadow = false;
    }
    /** the grazing light (§15.8.6): the drafted rows' shadows deepen and move in the window; the gold just glares */
    function shade() {
      const d = Math.abs(M.turn - ISHUR.light.goal), k = Math.max(0, 1 - d / (ISHUR.light.win * 2.2)), wave = M.waves ? 1 : k;
      S.shadows.forEach((s, i) => { s.material.opacity = 0.75 * wave; s.scale.y = 0.6 + 1.6 * wave + (wave > 0.4 ? 0.25 * Math.sin(A0.t * 2.2 + i * 1.3) : 0); });
      S.glare.material.opacity = 0.55 * k;
    }
    function limeScr(A, w) { const x0 = w === 'gold' ? -2.35 : 0.15, x1 = w === 'gold' ? -0.15 : 2.35; const r = (x) => { const a = (S.disp != null ? S.disp : M.turn) * Math.PI / 180; return A.scr(C.x + x * Math.cos(a) - 0.6 * Math.sin(a), C.y + 0.85 + 2.6, C.z + x * Math.sin(a) + 0.6 * Math.cos(a)); }; return { from: r(x0), to: r(x1) }; }
    function carveScr(A) { return { x: A.W * 0.78, y: A.H * 0.42 }; }
    function dropLime(A) { for (let i = 0; i < 12; i++) { const m2 = A.box(0.14, 0.1, 0.1, A.mat('#F4F1E8'), C.x - 2.2 + i * 0.18, C.y + 3 + (i % 3) * 0.6, C.z + 0.8); S.drops.push({ m: m2, v: 0 }); } }
    // ── prusa0 ── (ירון 22.12: stage 0 the same way as stages 1–2) the crew, wrapped around the act's own frame/dispose
    let CW = null;
    { const f0 = def.frame, d0 = def.dispose;
      def.frame = function (dt, A) { const r = f0 ? f0.call(this, dt, A) : undefined; try { if (!CW && slice1On() && M) { CW = makeCrew(A, X); crewMake(A); } if (CW) { crewFrame(dt, A); if (M && M.done && !CW.fin) { CW.fin = 1; CW.cheer(); CW.say('end', END, 3200); } CW.frame(dt); } } catch (e) { /* */ } return r; };
      def.dispose = function (...a) { try { CW && CW.dispose(); } catch (e) { /* */ } return d0 ? d0.apply(this, a) : undefined; }; }
    const g0 = (A, x, z) => ({ x, y: A.ground(x, z), z });
    const every = (k, act, secs) => { const F = CW.men[k]; if (!F) return; F.__t = (F.__t || 0) + 1 / 60; if (F.__t > secs) { F.__t = 0; try { F.play(act, { restart: true, once: true }); } catch (e) { /* */ } } };
    const END = 'עבר את הבדיקה. עכשיו מותר לבנות באמת';
    function crewMake() { CW.man('yoav', 'banai-chason'); CW.man('p1', 'uman-bniya', 'pull'); CW.man('p2', 'naar-avoda', 'pull');
      CW.say('start', 'בודקים פה אם זה מחזיק, לפני שבונים בהר. תוסיף משקל ותסתכל טוב', 4200); }
    function crewFrame(dt, A) {
      CW.put('yoav', { x: C.x + 5.6, y: C.y, z: C.z - 0.8 }, C); CW.put('p1', { x: C.x - 6.2, y: C.y, z: C.z - 1.2 }, C); CW.put('p2', { x: C.x - 7.8, y: C.y, z: C.z - 0.4 }, C);
      if (S.flash !== CW.lf) { CW.lf = S.flash; if (S.flash) CW.cheer(['yoav']); }
      if (S.crackT > 0 && !CW.cr) { CW.cr = 1; CW.say('crack', 'נסדק! טוב שגילינו את זה פה ולא בבית עצמו', 3000); } else if (!(S.crackT > 0)) CW.cr = 0;
    }
    // ── /prusa0 ──
    return act3d(m, X, def);
  },
};
