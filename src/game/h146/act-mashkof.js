/* ── build 146 ── h146/act-mashkof.js — minigame 3 "המשקוף נושא" in the world (spec v5 §3.3; the rules: m-mashkof.js, a port of the
 * spec's tested script).
 *  · WHAT IS SEEN: the camera under the lintel, in the opening (10 wide, 20 high). A timber work platform across the opening a little under
 *    the lintel; on it short props, each on a pair of opposed wedges (a head to each side); the lintel hangs from the crane over them; an
 *    A-frame level (Britannica: the Egyptians' A-frame, a plumb line from its vertex) tied under the lintel: the plumb leaves its mark when
 *    the lintel tilts. Between the lintel and each jamb a strip of light — it narrows as the props go down and shuts when the end lands.
 *  · FIRST (4 s): the right hand lowers the lintel onto the props by the winch rope (pull down), as in minigame 1.
 *  · LEFT: a tap on a prop (anywhere: the nearest) selects its wedge pair and sounds it — a loaded prop creaks low and long (higher with
 *    the load) and trembles, a nearly free one knocks hollow, a stuck pair a short dry creak. No gauge, no floating colour.
 *  · RIGHT: a swipe outward pulls both heads of the selected pair — the prop goes down a step (a short swipe ≤ 60 dp one, a long one two;
 *    level C always one). A tap of the right hand on a selected STUCK pair: the first shakes dust, the second jumps it out two steps.
 *  · a prop cracks: the crane's rope catches the lintel; lift it a little (right up), tap the cracked prop: the kohen sets a new one, every
 *    wedge back to the start; lower again and release anew (that lintel at most 10).
 *  · seated (both ends on the jambs): a deep thump, dust, a gold flash along the supports, the props fall. Then THE LOAD TEST (Poly
 *    Bridge's proof): the course stone comes down on the lintel in slow motion; the lintel stands (a hairline crack stays where damage was).
 *  · THE FINISH (levels A, B): the course stone's two bosses, the inner from the platform, then out through the gate and the outer one
 *    (minigame 2's level-A rules, no score of their own; damage counts).
 *  · LEVEL C (the sparks gate, three props): first two stones of the ascent course by the crane on two of three seats (the choice sets the
 *    load); a 10 s guided demo with no words (the hand taps the three, points at the one that trembles most, eases it a step); the third
 *    stone, after the release, is the load test. No finish: the ascent's bosses stay for stage 4. */
import { chizuk, MNOF } from '../olam/tnu-chizuk.js';   // ── tzevet-10 ──
import { PB } from '../olam/tnu-pb.js';   // ── tzevet-5 ── (batch 2, ?pB=0 = as before)
import { slice1On } from '../h165/slice1-bkia.js';   // ── prusa2 ──
import { CUT012 } from '../olam/tnu-cut012.js';   // ── bitul 0–2 ── ── /bitul ──
import { makeCrew } from './slice2.js';   // ── prusa2 ── a worker at the chosen prop, יואב on the platform, two men on the winch (?slice1=0: as 146) ── /prusa2 ──
import { makeMashkof, MASH } from './m-mashkof.js';
import { makeZizim } from './m-zizim.js';
import { act3d, DP } from '../h139/act3d.js';
import { craneKit, menofCam } from './act-menof.js';
import { bossKit } from './act-zizim.js';
import { gateOf, TH } from './geom2.js';
import { setLive, wave } from './world2.js';
import { TITLES, placeName, gateName } from './site2.js';
import { hebrew, drainDamage } from './kit2.js';

const EX = 0.03;   // amot a millimetre: the release's millimetres made visible (15 mm → half an amah)
const PH = 2.7, WH = 0.36;   // a prop's height, a wedge's
export const MASHKOF_ACT = {
  icon: '🚪', title: TITLES.mashkof,
  walkLine: (m) => `${TITLES.mashkof} · ${placeName(m.place)}`,
  stand(m) { const G = gateOf(m.place), p = G.F.at(0, -12); return { x: p.x, z: p.z, face: [G.F.c.x, G.F.c.z] }; },
  prepare() {},
  make(m, X) {
    const place = m.place, lv = m.lv | 0 || 1, C3 = lv === 3, st = X.M.st, G = gateOf(place), F = G.F;
    const M = makeMashkof({ lv, flip: !!st.flip });
    const LY = G.lintel.y;   // the lintel's bed on the jambs
    const sAl = (s) => s - 7;   // the model's 0 … 14 → along the gate's frame
    const yaw = Math.atan2(-F.u.z, F.u.x);   // (a group whose local x is the frame's u: the tilt's sign)
    let SELM = null, A0 = null, L = null, props = [], strips = [], plat = null, course = null, seatMarks = [], seated = [], K = null, Bk = null, Zf = null;
    let W = null, wev = 0, SH7 = null;   // ── prusa2 ── the crew
    let phase = 'lower', hang = 4, lift = 0, sel = -1, demo = null, guide = null, testT = -1, ev = 0, fallT = -1, hairM = null;
    const dref = { ev: 0 }, first = !(st.demoSeen && st.demoSeen.mashkof);
    const u0 = () => (M.st ? M.st.y : MASH.G * MASH.D);
    const uy = (s) => LY + (M.st ? M.st.y + M.st.th * (s - 7) : MASH.G * MASH.D) * EX + hang;
    const platY = () => LY + (MASH.G * MASH.D) * EX - PH - 2 * WH + 0.15;
    const propTop = (i) => (M.R ? LY + M.R.tops[i] * EX : LY + (MASH.G * MASH.D + 4) * EX);
    function build(A) {
      const T = A.T, wood = A.mat('#8B6A44'), woodD = A.mat('#6E5233'), wedge = A.mat('#B8834A', { flatShading: true }), stone = A.mat('#E8DDC4', { flatShading: true });
      // the work platform across the opening, on four posts from the sill
      const py = platY();
      plat = new T.Group(); A.G.add(plat);
      const deck = A.box(G.w - 0.4, 0.35, PB ? 8.4 : TH - 0.6, woodD, 0, 0, 0, plat); const pc = F.at(0, PB ? -1.5 : 0, py - 0.18);   // ── tzevet-5 ── (D2-27: the boards reach under the two men in front of the lintel)
      deck.position.set(pc.x, pc.y, pc.z); deck.rotation.y = F.yaw;
      if (PB) for (const a of [-4.4, 4.4]) { const q = F.at(a, -5.4, 0); let gy = G.y0; try { gy = Math.min(G.y0, A.ground(q.x, q.z)); } catch (e) { /* */ } A.box(0.35, py - gy, 0.35, wood, q.x, (py + gy) / 2, q.z, plat); }   // (the front posts, down to the pavement)
      for (const a of [-4.4, 4.4]) for (const o of [-TH / 2 + 0.6, TH / 2 - 0.6]) { const h = py - G.y0, p = A.box(0.35, h, 0.35, wood, 0, 0, 0, plat), q = F.at(a, o, G.y0 + h / 2); p.position.set(q.x, q.y, q.z); }
      // the lintel (its own group: local x along u, the tilt about the wall's normal)
      L = new T.Group(); L.rotation.order = 'YZX'; A.G.add(L);
      const lb = A.box(14, 2, TH, stone, 0, 1, 0, L); void lb;
      if (MNOF) {   // ── tzevet-10 ── (K1-22: a beam of many tons came down out of the sky) shear-legs on the two jambs, stayed behind, the sling, and the rope down to the two who lower it
        SH7 = new T.Group(); A.G.add(SH7); const Z = chizuk(T, SH7), P = (a, o, y) => { const q = F.at(a, o, y); return [q.x, q.y, q.z]; }, top = LY + 12.5;
        for (const a of [-1, 1]) { Z.rod(P(a * 8.6, 0, LY), P(-a * 0.5, 0, top + 0.8), 0.75, 'dark'); let gy = G.y0; const q = F.at(a * 15, 13, 0); try { gy = A.ground(q.x, q.z); } catch (e) { /* */ } Z.stay(P(0, 0, top), [q.x, gy, q.z], 0.14); }
        Z.rod(P(-4.6, 0, LY + 7), P(4.6, 0, LY + 7), 0.4, 'dark'); Z.pulley(P(0, 0, top - 0.6), 0.7); Z.rod(P(0, 0, top - 0.6), P(-10.3, -6.4, G.y0 + 2.3), 0.14, 'rope');
        SH7.rp = [0, 1, 2].map(() => Z.rod([0, 0, 0], [0, 1, 0], 0.16, 'rope')); SH7.top = P(0, 0, top - 0.8);
        SH7.at = () => { const on = phase === 'lower' || phase === 'recover'; for (const m of SH7.rp) m.visible = on; if (!on) return; const e = [-5, 5].map((x) => L.localToWorld(new T.Vector3(x, 2, 0))), h = [SH7.top[0], Math.min(SH7.top[1] - 0.6, (e[0].y + e[1].y) / 2 + 3.4), SH7.top[2]], up = new T.Vector3(0, 1, 0);
          [[h, SH7.top], [[e[0].x, e[0].y, e[0].z], h], [[e[1].x, e[1].y, e[1].z], h]].forEach(([a, b], i) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length() || 0.01, m = SH7.rp[i]; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.y = l; m.quaternion.setFromUnitVectors(up, d.multiplyScalar(1 / l)); }); };
      }
      // the props and their wedge pairs
      M.props.forEach((s, i) => {
        const g = new T.Group(); A.G.add(g);
        const post = A.box(0.75, PH, 0.9, wood, 0, PH / 2 + 2 * WH, 0, g); post.name = 'h146-prop';
        const cap = A.box(1.6, 0.25, 1.0, woodD, 0, PH / 2 - 0.12, 0, post); void cap;
        const w1 = A.box(1.1, WH, 0.9, wedge, 0, WH * 1.5, 0, g), w2 = A.box(1.1, WH, 0.9, wedge, 0, WH * 0.5, 0, g);
        const crk = A.box(0.06, PH * 0.6, 0.02, A.mat('#2A1E12'), 0.2, PH * 0.6, 0.46, g); crk.visible = false;
        props.push({ g, post, w1, w2, crk, s, fall: 0, gone: false });
      });
      // the strips of light between the lintel and the jambs
      for (const s of [MASH.jambs[0], MASH.jambs[1]]) { const m2 = new T.Mesh(new T.BoxGeometry(1, 1, TH + 0.1), new T.MeshBasicMaterial({ color: '#FFF4C0', transparent: true, opacity: 0.85 })); A.G.add(m2); strips.push({ m: m2, s }); }
      // level C: the three seats on the lintel (gold marks)
      if (C3) for (const [k, s] of MASH.seats.entries()) { const mk = A.box(3.4, 0.08, TH - 0.5, A.mat('#FFD24A', { emissive: '#B07A00', emissiveIntensity: 0.7 }), sAl(s), 2.05, 0, L); mk.userData.seat = k; seatMarks.push(mk); }
      // the course stone over the lintel (the load test), hanging until then
      course = A.box(G.course.L, G.course.h, TH, stone); course.visible = false;
    }
    function place3() {
      // the lintel: its middle at the frame's 0, its underside at u(7), tilted by th (mm per amah → amot per amah at EX)
      const c = F.at(0, 0, uy(7)); L.position.set(c.x, c.y, c.z); L.rotation.set(0, yaw, Math.atan((M.st ? M.st.th : 0) * EX)); if (SH7) { L.updateMatrixWorld(true); SH7.at(); }
      const t = A0 ? A0.t : 0;
      props.forEach((P, i) => {
        if (P.gone) { if (P.fall >= 0 && P.fall < 1) { P.fall = Math.min(1, P.fall + 0.03); P.g.rotation.z = P.fall * 1.4 * (i % 2 ? 1 : -1); P.g.position.y -= 0.05; } return; }
        const n = M.n[i] || 0, top = Math.min(propTop(i), uy(P.s)), k = M.loadK(i), sh = (k > 0.35 ? Math.sin(t * 52 + i * 2) * 0.05 * k * k : 0) + (P.tap > 0 ? Math.sin(t * 70) * 0.09 * Math.max(0.15, k) * P.tap : 0); if (P.tap > 0) P.tap = Math.max(0, P.tap - 1 / 60);   // (rule-67 fix: a tap shakes the post by its load for a second)
        const p = F.at(sAl(P.s) + sh, 0, platY()), wh = Math.max(0.1, top - platY() - PH);   // (the platform stays; the wedge stack thins as the heads come out)
        P.g.position.set(p.x, p.y, p.z); P.g.rotation.y = F.yaw;
        const out = 0.45 + n * 0.22;   // (the heads pulled out, each to its side)
        P.w2.scale.y = P.w1.scale.y = wh / 2 / WH; P.w2.position.set(0, wh * 0.25, -out * 0.5); P.w1.position.set(0, wh * 0.75, out * 0.5);
        P.post.position.y = wh + PH / 2;
        if (sel === i) { P.post.material = SELM || (SELM = A0.mat('#B08A54', { emissive: '#5A3A00', emissiveIntensity: 0.3 })); SELM.emissiveIntensity = 0.25 + 0.2 * Math.sin(t * 8); } else P.post.material = A0.mat('#8B6A44');
        P.crk.visible = M.phase === 'recover' && M.broken === i || k > 0.85;
        // rule-67 fix (PLUMB / bridge builders): the load is read by eye too — a loaded post squeezes a little and drops a puff of wood dust before
        // it shouts, so a child playing without sound still sees which post carries
        const bul = Math.max(0, k - 0.55) / 0.45; P.post.scale.y = 1 - 0.07 * bul; P.post.scale.x = P.post.scale.z = 1 + 0.06 * bul;   // (round 2: a squeeze, not a swelling)
        if (k > 0.8 && !P.puffed) { P.puffed = true; try { const q = P.post.getWorldPosition(new A0.T.Vector3()); X.dust(q.x, q.y, q.z, 6, 2); } catch (er) { /* */ } } else if (k < 0.6) P.puffed = false;
      });
      for (const S of strips) { const top = uy(S.s), gap = Math.max(0, top - LY); S.m.visible = gap > 0.02 && phase !== 'lower'; const p = F.at(sAl(S.s), 0, LY + gap / 2); S.m.position.set(p.x, p.y, p.z); S.m.rotation.y = F.yaw; S.m.scale.set(1.6, Math.max(0.01, gap), 1); }
    }
    function newKit(A, stoneSpec, done) {
      const clv = Math.min(2, st.lv.menof || 1);
      K = craneKit(A, F, [stoneSpec], { lv: clv, from: 'over', T: [2.0],
        cam: () => menofCam(F, stoneSpec),
        onDone: () => { const rec = K.M.stones[0] || { pts: 10 }; const k0 = K; K = null; k0.dispose(); done(rec); } });
      dref.ev = 0;
    }
    function seatStone(A, k, rec) {
      const y = LY + 2, s = A.box(3.6, G.course.h, TH, A.mat('#EEE4CC', { flatShading: true })), p = F.at(sAl(MASH.seats[k]), 0, y + G.course.h / 2);
      s.position.set(p.x, p.y, p.z); s.rotation.y = F.yaw; seated.push(s); void rec;
      for (const sd of [-1, 1]) { const b = A.box(1.1, 0.8, 0.6, A.mat('#CBBE9F', { flatShading: true })), q = F.at(sAl(MASH.seats[k]), sd * (TH / 2 + 0.3), y + 1.6); b.position.set(q.x, q.y, q.z); b.rotation.y = F.yaw; seated.push(b); }
    }
    const camMain = () => { const e = F.at(0, -22, LY - 2), a = F.at(0, 0, LY + 1.2); return { eye: [e.x, e.y, e.z], aim: [a.x, a.y, a.z] }; };
    const look = (c, s = 0.9) => { try { X.shot(c.eye, c.aim, s); } catch (e) { /* */ } };
    function toRelease(A) {
      phase = 'release'; look(camMain());
      if (C3 && !guide) { guide = { t: 0, step: 0 }; A.hint = ''; return; }
      if (first && !C3 && !demo) { demo = { t: 0 }; st.demoSeen = { ...(st.demoSeen || {}), mashkof: 1 }; }
      A.hint = lv === 1 ? 'שמאל: הקישו על תומכת. ימין: החליקו החוצה, צעד לסירוגין בכל צד' : lv === 2 ? 'בדקו בהקשה לפני שמושכים: תומכת גבוהה מיישרים, זוג תקוע משחררים בשתי הקשות ימין' : 'הקישו על שלושתן, ושחררו צעד בתומכת שרועדת הכי חזק';
    }
    function startTest(A) {
      phase = 'test'; sel = -1;
      if (C3) {
        const k = [0, 1, 2].find((q) => !M.seats.includes(q));
        A.hint = 'מבחן העומס: האבן השלישית יורדת למושב שנשאר';
        newKit(A, { along: sAl(MASH.seats[k]), y: LY + 2, L: 3.6, h: G.course.h, D: TH, bosses: true }, (rec) => { seatStone(A, k, rec); M.test(rec.pts | 0); afterTest(A); });
        return;
      }
      course.visible = true; testT = 0; const c = F.at(0, 0, LY + 2 + G.course.h / 2 + 5); course.position.set(c.x, c.y, c.z); course.rotation.y = F.yaw;
      A.hint = 'מבחן העומס: הורידו בחבל את אבן הנדבך שמעל המשקוף';
      look({ eye: (() => { const e = F.at(-6, -16, LY + 3); return [e.x, e.y, e.z]; })(), aim: (() => { const a = F.at(0, 0, LY + 2); return [a.x, a.y, a.z]; })() }, 1.0);
    }
    function afterTest(A) {
      const r = M.result();
      if (r.hair) { hairM = A.box(0.08, 1.7, 0.03, A.mat('#2A1E12'), 1.5, 1, -TH / 2 - 0.02, L); try { X.play('crack'); } catch (e) { /* */ } }
      try { const p = F.at(0, 0, LY + 1); X.dust(p.x, p.y, p.z, 22, 6); X.shake(0.2, 0.3); } catch (e) { /* */ }
      A.snd('settle'); wave(X, F, 0, LY + 2, 14);
      if (C3) { A.hint = 'המשקוף עומד. נדבך העלייה במקומו, והזיזים שלו נשארים לשלב 4'; setTimeout(() => finishAll(A), 1800); return; }
      setTimeout(() => startFinish(A), 1600);
    }
    function startFinish(A) {
      phase = 'finish'; for (const P of props) P.g.visible = false;
      Zf = makeZizim({ lv: 1, kind: 'lintel', scoreless: true }); dref.ev = 0;
      const y = LY + 2 + G.course.h / 2;
      const spots = [{ face: 'in', stone: 0, type: 'reg', p: F.at(0, -TH / 2, y), nrm: { x: -F.n.x, z: -F.n.z }, F, along: 0, L: G.course.L, y: LY + 2 }, { face: 'out', stone: 0, type: 'reg', p: F.at(0, TH / 2, y), nrm: { x: F.n.x, z: F.n.z }, F, along: 0, L: G.course.L, y: LY + 2 }];
      Bk = bossKit(A, Zf, spots, { onDone: () => finishAll(A), kohen: (i) => { try { X.kohen(true); const p = F.at(0, i ? 4 : -4); X.hero.setPos(p.x, p.z, Math.atan2(F.n.x * (i ? -1 : 1), F.n.z * (i ? -1 : 1))); } catch (e) { /* */ } } });
      Bk.start(); A.hint = 'הגימור: שני הזיזים של אבן הנדבך. הפנימי מהבמה, ואחר כך עוברים בשער אל החיצוני';
    }
    function finishAll(A) {
      phase = 'done';
      const r = M.result(), hum = Zf ? Zf.result().humps : [];
      setLive({ place, done: true, noAscent: false });
      A.finish({ ...r, perfect: r.perfect }, { hair: r.hair, seats: M.seats.slice(), humps: hum });
    }
    const def = {
      build(A) {
        A0 = A; hebrew(A); A.stand = F.at(0, -12);
        setLive({ place, open: true }); build(A);
        if (slice1On()) try {   // ── prusa2 ──
          W = makeCrew(A, X); W.man('yoav', 'banai-chason', 'kneel'); W.man('w', 'uman-bniya', 'kneel', '23-patish-v4');   /* (kneeling: under the lintel, and יואב with his ear to the wood) */ W.man('r1', 'naar-avoda', 'pull'); W.man('r2', 'uman-bniya', 'pull');
          W.say('start', 'מורידים לאט על התומכות. אחר כך אני מקשיב לעץ, ואתה מוציא את הטריזים', 4200);
        } catch (e) { W = null; }   // ── /prusa2 ──
        if (C3) phase = 'lower';
        place3();
      },
      cam() { return camMain(); },
      ready(A) { A.hint = 'ימין: מורידים בחבל את המשקוף אל התומכות'; },
      claim(f, A) {
        if (K) return K.claim(f);
        if (Bk && phase === 'finish') { const r = Bk.claim(f); if (r && Bk.down) Bk.down(f); return r; }
        if (phase === 'lower' || phase === 'test') return f.x >= A.W * 0.5 ? 'rope' : null;
        if (phase === 'seat') return 'seat';
        if (phase === 'release' || phase === 'recover') {
          if (guide && guide.step < 5) return null;
          const onProp = nearProp(A, f, 56);
          if (onProp >= 0 || f.x < A.W * 0.5) { const i = onProp >= 0 ? onProp : nearestProp(A, f); if (phase === 'recover') { if (i === M.broken && lift >= 0.6) { M.replace(); props.forEach((P) => { P.gone = false; P.fall = -1; P.g.rotation.z = 0; P.g.visible = true; }); hang = 1.2; phase = 'lower'; A.hint = 'תומכת חדשה. הורידו שוב את המשקוף והתחילו מחדש'; A.snd('settle'); } else if (lift < 0.6) A.hint = 'קודם הרימו מעט בחבל (ימין למעלה)'; return 'sel'; } sel = i; const e = M.select(i); if (e) voice(A, i, e.voice); return 'sel'; }
          return 'pull';
        }
        return null;
      },
      move(f) { if (K) return K.move(f); if (Bk && phase === 'finish') return Bk.move(f); if (f.role === 'pull' && phase === 'recover') lift = Math.max(lift, (f.y0 - f.y) / 50); },
      up(f, A) {
        if (K) return K.up(f); if (Bk && phase === 'finish') return Bk.up(f);
        if (f.role === 'rope' && phase === 'test' && testT >= 0) { if (f.y - f.y0 > 30) testT = Math.max(testT, 0.01); return; }
        if (f.role === 'seat') { const k = nearestSeat(A, f); if (k >= 0 && !M.seats.includes(k)) chooseSeat(A, k); return; }
        if (f.role === 'sel' && phase === 'release' && sel >= 0 && f.x - f.x0 > 24) { M.pull(f.x - f.x0 > 60 ? 2 : 1); return; }   // (a prop grabbed and pulled outward: select and pull in one gesture)
        if (f.role !== 'pull' || phase !== 'release') return;
        const dx = Math.abs(f.x - f.x0), dy = Math.abs(f.y - f.y0), d = Math.max(dx, dy);
        if (d < 14) { const e = M.knock(); if (!e) { A.snd('ui'); if (sel < 0) A.hint = 'קודם שמאל: בחרו תומכת'; } return; }
        if (sel < 0) { A.hint = 'קודם שמאל: בחרו תומכת'; return; }
        M.pull(d > 60 ? 2 : 1);
      },
      frame(dt, A) {
        if (W) try { crewFrame(dt, A); } catch (e) { /* */ }   // ── prusa2 ──
        if (K) { const k0 = K; k0.frame(dt); drainDamage(A, k0.M, dref); place3(); return; }
        if (Bk && phase === 'finish') { Bk.frame(dt); drainDamage(A, Zf, dref); return; }
        if (phase === 'lower') {
          const rf = A.has('rope'); if (rf) hang = Math.max(0, hang - Math.max(0, (rf.y - rf.y0 - 20) / 140) * 1.4 * dt);
          if (hang <= 0) { hang = 0; A.snd('thud'); try { const p = F.at(0, 0, LY); X.dust(p.x, p.y, p.z, 10, 4); } catch (e) { /* */ }
            if (C3 && M.phase === 'seat') { phase = 'seat'; A.hint = 'הקישו על מושב: לשם תרד האבן הראשונה של נדבך העלייה'; look({ eye: (() => { const e = F.at(0, -14, LY + 9); return [e.x, e.y, e.z]; })(), aim: (() => { const a = F.at(0, 0, LY + 2); return [a.x, a.y, a.z]; })() }); }
            else toRelease(A); }
        }
        if (phase === 'recover') { if (lift >= 0.6) { hang = Math.min(0.5, hang + dt * 0.6); A.hint = 'הקישו על התומכת הסדוקה: הכהן מחליף אותה'; } }
        if (phase === 'test' && !C3 && testT >= 0) {
          const rf = A.has('rope'); if (rf && rf.y - rf.y0 > 24) testT = Math.max(testT, 0.01);
          if (testT > 0) { testT += dt / 2; const c = F.at(0, 0, LY + 2 + G.course.h / 2 + 5 * Math.max(0, 1 - testT)); course.position.set(c.x, c.y, c.z); if (testT >= 1) { testT = -1; M.test(40); afterTest(A); } }
        }
        if (guide) runGuide(A, dt);
        if (demo) demo.t += dt;
        // the model's events
        for (; ev < M.events.length; ev++) {
          const e = M.events[ev], P = props[e.i];
          if (e.k === 'step') { A.snd('wedge'); A.buzz(10); if (P) { const p = P.g.position; try { X.dust(p.x, p.y, p.z, 5, 2); } catch (er) { /* */ } } if (demo) demo = null; if (guide && guide.step === 5) { guide = null; A.hint = 'מכאן אתם לבד: לפני כל צעד, הקישו ובחרו'; } }
          if (e.k === 'shout') { A.snd('creak'); try { X.word(propAt(e.i), 'התומכת צועקת!'); X.shake(0.12, 0.2); } catch (er) { /* */ } }
          if (e.k === 'caught') { A.hint = 'החבל תפס את המשקוף. הרימו מעט (ימין למעלה)'; lift = 0; phase = 'recover'; }
          if (e.k === 'land') { A.snd('thud'); A.buzz(24); const p = F.at(sAl(MASH.jambs[e.side]), 0, LY); try { X.dust(p.x, p.y, p.z, 8, 3); } catch (er) { /* */ } }
          if (e.k === 'plumbOut') A.snd('plumb');
          if (e.k === 'closed') { A.hint = 'שני פסי האור סגורים. נשאר הצעד האחרון בכל צד'; A.snd('joint'); }
          if (e.k === 'stuck') { A.snd('grind'); A.hint = 'הזוג תקוע: ימין מקיש עליו פעמיים'; }
          if (e.k === 'dust') { A.snd('strike'); if (P) { const p = P.g.position; try { X.dust(p.x, p.y, p.z, 8, 2); } catch (er) { /* */ } } }
          if (e.k === 'jump') { A.snd('wedge'); A.buzz(20); }
          if (e.k === 'loose') A.snd('strike');
          if (e.k === 'seated') {
            A.snd('thud'); A.buzz([30, 40, 30]); try { const p = F.at(0, 0, LY); X.dust(p.x, p.y, p.z, 24, 6); X.sparks(p.x, p.y + 0.5, p.z, 16); X.shake(0.25, 0.35); } catch (er) { /* */ }
            wave(X, F, 0, LY + 0.05, 14); props.forEach((Q) => { Q.gone = true; Q.fall = 0; }); fallT = 0;
            setTimeout(() => startTest(A), 1400);
          }
        }
        place3();
        A.drain(M, () => A.at());
      },
      draw(g, A) {
        if (K) { K.draw(); A.text(`${TITLES.mashkof} · ${placeName(place)}`, A.W / 2, 150, { px: 14 }); return; }
        if (Bk && phase === 'finish') { Bk.draw(); return; }
        A.text(`${TITLES.mashkof} · ${gateName(place)}`, A.W / 2, 150, { px: 14 });
        const Rt = A.right(), Lf = A.left();
        if (phase === 'lower' || (phase === 'test' && !C3)) {
          const rf = A.has('rope'), k = rf ? Math.max(-1, Math.min(1, (rf.y - rf.y0) / DP.slider)) : 0;
          A.rr(Rt.x - 20, Rt.y - 110, 40, 220, 14, 'rgba(30,20,10,.55)', 'rgba(255,235,190,.5)', 2); A.seg({ x: Rt.x, y: Rt.y - 104 }, { x: Rt.x, y: Rt.y + 104 }, '#C9A86A', 5);
          A.disc(Rt.x, Rt.y + k * 90, 17, '#FFF0C8', 'rgba(60,40,10,.8)', 3); A.text('⬇', Rt.x, Rt.y + 92, { px: 14, stroke: false }); A.text('חבל הכננת', Rt.x, Rt.y + 124, { px: 13 });
          if (!rf) A.hand(Rt.x, Rt.y - 40);
        }
        if (phase === 'recover') { A.rr(Rt.x - 20, Rt.y - 110, 40, 220, 14, 'rgba(30,20,10,.55)', 'rgba(255,235,190,.5)', 2); A.text('⬆', Rt.x, Rt.y - 92, { px: 16, stroke: false }); A.text('הרימו מעט', Rt.x, Rt.y + 124, { px: 13 }); }
        if (phase === 'seat') for (const [k, s] of MASH.seats.entries()) { if (M.seats.includes(k)) continue; const q = A.scr(F.at(sAl(s), 0, LY + 2.2)); A.disc(q.x, q.y, 26, 'rgba(255,210,90,.35)', '#FFD24A', 3); A.text(['מערבי', 'אמצעי', 'מזרחי'][k], q.x, q.y + 40, { px: 13 }); }
        if (phase === 'release' || phase === 'recover') {
          // the A-frame level under the lintel's middle: the plumb and its mark
          const c = A.scr(F.at(0, -TH / 2 - 0.2, uy(7) - 0.1)), mk = 16, off = Math.max(-3, Math.min(3, (M.st ? M.st.tilt : 0) / M.mark())) * mk;
          A.seg({ x: c.x - 34, y: c.y + 62 }, { x: c.x, y: c.y }, '#D9B878', 4); A.seg({ x: c.x + 34, y: c.y + 62 }, { x: c.x, y: c.y }, '#D9B878', 4); A.seg({ x: c.x - 20, y: c.y + 38 }, { x: c.x + 20, y: c.y + 38 }, '#D9B878', 3);
          A.rr(c.x - mk, c.y + 56, mk * 2, 10, 4, Math.abs(off) <= mk ? 'rgba(255,210,90,.9)' : 'rgba(255,210,90,.35)');
          A.seg({ x: c.x, y: c.y }, { x: c.x + off, y: c.y + 52 }, '#3A2A1A', 2); A.disc(c.x + off, c.y + 56, 6, '#5A4A3A', '#FFF0C8', 2);
          // the props' tap targets (≥ 64 dp), the selected one framed; the right hand's swipe zone
          props.forEach((P, i) => { if (P.gone) return; const q = A.scr(P.g.position.x, P.g.position.y + PH * 0.5, P.g.position.z); if (sel === i) A.disc(q.x, q.y, 34, null, '#FFD24A', 3); });
          A.rr(A.W * 0.64, A.H - 120, A.W * 0.36 - 16, 104, 18, 'rgba(255,240,200,.08)', 'rgba(255,235,190,.3)', 2);
          A.text('ימין: החלקה החוצה = צעד', A.W * 0.82 - 8, A.H - 86, { px: 13 }); A.text('הקשה = מכה על זוג תקוע', A.W * 0.82 - 8, A.H - 60, { px: 12 }); A.text('⇢', A.W * 0.82 - 8, A.H - 34, { px: 22, stroke: false });
          A.text('שמאל: הקשה על תומכת', Lf.x + 40, Lf.y + 40, { px: 13 });
          if (demo && demo.t < 3 && props[0]) { const q = A.scr(props[0].g.position.x, props[0].g.position.y + 1, props[0].g.position.z); if (demo.t < 1.4) A.hand(q.x, q.y); else A.hand(A.W * 0.62 + Math.min(1, (demo.t - 1.4) / 1.2) * 120, A.H * 0.72); }
          if (guide && guide.at != null && props[guide.at]) { const P = props[guide.at], q = A.scr(P.g.position.x, P.g.position.y + 1, P.g.position.z); A.hand(q.x, q.y); }
          if (guide && guide.step === 5) A.hand(A.W * 0.62 + ((A.t * 0.8) % 1) * 120, A.H * 0.72);
        }
      },
      at() { return F.at(0, 0, LY + 1); },
      dbg(A) { return { broken: M.broken, ps: props.map((P) => { const q = A.scr(P.g.position.x, P.g.position.y + PH * 0.5, P.g.position.z); return [Math.round(q.x), Math.round(q.y)]; }), zf: Zf ? { stage: Zf.stage(), steep: Zf.steep(), cur: Zf.cur } : null, phase, sel, hang: +hang.toFixed(2), n: M.n.slice(), F: M.st ? M.st.F.map((v) => +v.toFixed(2)) : null, tilt: M.st ? +M.st.tilt.toFixed(1) : 0, mphase: M.phase, seats: M.seats.slice(), pts: M.pts, guide: guide ? guide.step : null, crane: K ? { i: K.M.i, phase: K.M.phase, h: +K.M.h.toFixed(2) } : null, boss: Zf ? Zf.cur : null }; },
      dispose() { setLive(null); try { W && W.dispose(); } catch (e) { /* */ } },
    };
    function propAt(i) { const P = props[i]; return P ? { x: P.g.position.x, y: P.g.position.y + PH, z: P.g.position.z } : def.at(); }
    function nearProp(A, f, r) { const i = nearestProp(A, f); if (i < 0) return -1; const P = props[i], q = A.scr(P.g.position.x, P.g.position.y + PH * 0.5, P.g.position.z); return Math.abs(q.x - f.x) < r && Math.abs(q.y - f.y) < r * 2 ? i : -1; }
    function nearestProp(A, f) { let b = -1, bd = 1e9; props.forEach((P, i) => { if (P.gone) return; const q = A.scr(P.g.position.x, P.g.position.y + PH * 0.5, P.g.position.z), d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; b = i; } }); return b; }
    function nearestSeat(A, f) { let b = -1, bd = 1e9; MASH.seats.forEach((s, k) => { if (M.seats.includes(k)) return; const q = A.scr(F.at(sAl(s), 0, LY + 2.2)), d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; b = k; } }); return bd < 140 ? b : -1; }
    function voice(A, i, v) {
      const k = M.loadK(i); if (props[i]) props[i].tap = 1;
      if (v === 'loaded') { try { X.play('creak', { tension: Math.min(1, k) }); } catch (e) { /* */ } A.buzz(Math.round(8 + k * 20)); const P = props[i]; if (P && k > 0.6) { const p = P.g.position; try { X.dust(p.x, p.y + 0.4, p.z, Math.round(k * 6), 1.5); } catch (e) { /* */ } } }
      else if (v === 'free') A.snd('strike'); else A.snd('grind');
    }
    function chooseSeat(A, k) {
      phase = 'crane'; A.hint = `אבן לנדבך העלייה: מושב ${['מערבי', 'אמצעי', 'מזרחי'][k]}`;
      newKit(A, { along: sAl(MASH.seats[k]), y: LY + 2, L: 3.6, h: G.course.h, D: TH }, (rec) => {
        seatStone(A, k, rec); M.seat(k, rec.pts | 0);
        if (M.phase === 'release') toRelease(A); else { phase = 'seat'; A.hint = 'ועוד אבן: הקישו על מושב'; look({ eye: (() => { const e = F.at(0, -14, LY + 9); return [e.x, e.y, e.z]; })(), aim: (() => { const a = F.at(0, 0, LY + 2); return [a.x, a.y, a.z]; })() }); }
      });
    }
    /** level C's guided demo (10 s, no words): the hand taps the three in turn — three creaks, three trembles — points at the strongest,
     *  and the child eases it one step (the guide ends with his own step) */
    function runGuide(A, dt) {
      guide.t += dt;
      const at = [0.5, 1.7, 2.9];   // (rule-67 fix: the guided demo in about 5 s, was 7.6; the child acts from the moment the hand stops)
      if (guide.step < 3 && guide.t >= at[guide.step]) { const i = guide.step; guide.at = i; sel = i; const e = M.select(i); if (e) voice(A, i, e.voice); guide.step++; }
      if (guide.step === 3 && guide.t >= 4.1) { const F2 = M.st.F, i = F2.indexOf(Math.max(...F2)); guide.at = i; sel = i; M.select(i); guide.step = 4; }
      if (guide.step === 4 && guide.t >= 5.0) { guide.step = 5; guide.at = null; }
    }
    // ── prusa2 ── the crew's places and its answers to the model's events (read on its own cursor, the act's own reading untouched)
    function crewFrame(dt, A) {
      const py = platY(), on = (al, o, y = py) => { const p = F.at(al, o, y); return { x: p.x, y, z: p.z }; };
      const i = sel >= 0 ? sel : Math.max(0, props.findIndex((P) => !P.gone)), P = props[i];
      const pa = P ? sAl(P.s) : 0, side = pa > 0 ? -1 : 1;
      // ── bitul 0–2 ── (the physics eye 23.12: two men on the deck right under the lowering lintel) out of its footprint, in front of
      //  it, reaching in to the prop; ?tnufa=0 = as before ── /bitul ──
      const OUT = CUT012 ? -TH / 2 - 1.1 : null;
      W.put('w', on(pa + side * 1.3, OUT != null ? OUT : -TH / 2 + 0.45), on(pa, 0));   // (on the deck's front edge: his head passes in front of the lintel, not into it)
      W.put('yoav', on(side * -3.4, OUT != null ? OUT - 0.4 : -TH / 2 + 0.5), on(pa, 0));
      const gr = (p) => { if (PB) { const y = A.ground(p.x, p.z); if (Number.isFinite(y)) p.y = y; } return p; };   // ── tzevet-5 ── (the rope men on the ground that is there)
      W.put('r1', gr(on(-10.5, -7, G.y0)), on(-4, 0, G.y0)); W.put('r2', gr(on(-12.5, -6.4, G.y0)), on(-4, 0, G.y0));
      const hauling = phase === 'lower' || phase === 'recover' || phase === 'test' || !!K;
      W.act('r1', hauling ? 'pull' : 'idle'); W.act('r2', hauling ? 'pull' : 'idle');
      for (; wev < M.events.length; wev++) {
        const e = M.events[wev];
        if (e.k === 'step') { try { W.men.w.play('hammer', { restart: true, once: true }); } catch (er) { /* */ } W.say('step1', 'טוב. עוד צעד, ותקשיב מה היא אומרת', 2600); }
        if (e.k === 'shout') W.say('shout', 'שמעת? התומכת הזאת נושאת את כל המשקל. תעזוב אותה ותוציא מאחרת', 3400);
        if (e.k === 'caught') W.say('caught', 'החבל תפס את המשקוף! מרימים טיפה ומחליפים את התומכת', 3200);
        if (e.k === 'closed') W.say('closed', 'פסי האור נסגרו. עוד צעד אחרון בכל צד', 2800);
        if (e.k === 'seated') { W.cheer(); W.say('seated', 'המשקוף יושב על שני הצדדים. השער עומד!', 3200); }
      }
      W.frame(dt);
    }
    // ── /prusa2 ──
    return act3d(m, X, def);
  },
};
