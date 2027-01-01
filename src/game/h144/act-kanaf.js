/* ── build 144 ── h144/act-kanaf.js — minigame 1 "הכנף נבנית" in the world (spec nusach 7 §3.1; the rules: m-kanaf.js).
 * At the gate: the two leaves stand in their places in the opening, each a gold blueprint until a joint turns its part to wood.
 *  · THE JOINT: LEFT, up and down = the new plank's height (the close look shows its three tenons against the three mortises, and the
 *    light between the boards); RIGHT, slide toward the fixed part = the push, felt in the motion; then RIGHT along the seam over the
 *    three pegs, one motion (a convex plank: from the middle).
 *  · THE BATTEN (B): LEFT moves the batten (the crescent of the plank's wood across the hole), or LEFT takes a peg from the tray (the
 *    eye and the peg side by side in the close look); RIGHT strikes. A broken peg: RIGHT pulls the stump.
 *  · THE TEST: RIGHT presses the foot lever; a loose joint shows a line of light (A) or creaks at one peg (B: LEFT taps it, RIGHT pulls
 *    it, LEFT a thicker one).
 *  · LEVEL C, the upper storey's floor over שער הניצוץ: three beams, six boards (the height, then the push, then the pegs' sweep), the
 *    walk (LEFT leads the kohen; a board that jumps = its peg; boards that sink together = the beam under them), RIGHT taps the place;
 *    then the guard goes up. */
import { GOVA1, HERO_K } from '../dmuyot/gova.js';   // ── bamai ──
import { MNOF } from '../olam/menof7.js';   // ── tzevet-10 ──
import { ish } from '../olam/tnu-mesi.js';   // ── tzevet-10 ──
import { makeKanaf, KN } from './m-kanaf.js';
import { act4, gateInAct, gateCam, standAt, gateOfWork, onLeaf, isLeft, way, sweepStart, sweepMove, loupe, loupeAt, board, rightBtn, leftBtn, near, onGlass, S, DP, FLOOR, LEAF_H, frameOf, mats } from './act4.js';
import { MK } from '../world/mekomot.js';
import { W4 } from './world4.js';
const TNU4 = (() => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } })();   // ── tnufa ──

const PW = (5 - 0.25) / 6;
const BAT_Y = [3, 10.15, 17.3], PEG_U = [0.9, 2.5, 4.1];
const TRAY = [8, 10, 12];
export const KANAF_ACT = {
  icon: '🪚', title: 'הכנף נבנית',
  walkLine: (m) => (m && m.lv === 3 ? 'אל העלייה של שער הניצוץ: רצפה שאפשר ללכת עליה' : 'אל השער: בונים את הכנפיים במקומן'),
  stand(m, X) { const gk = gateOfWork(m, X); return m.lv === 3 ? standAt('nitzotz', 8, 9) : standAt(gk, 9, -2); },
  prepare() {},
  make: (m, X) => {
    let M = null, Q = null, gk = 'korban', F = null, lift = 0, testT = 0, creak = -1;
    const V = {};
    const seed = (((X.M && X.M.st && X.M.st.seed) | 0) + ((X.M && X.M.st && X.M.st.visits.kanaf) | 0) * 131 + (m.lv | 0) * 7) | 0;
    const halfOf = (lv, j) => (lv === 1 ? [[0, 1, 2], [3, 4, 5]][j] : [0, 1, 2, 3, 4, 5]);
    const seamX = (lv, j) => (lv === 1 && j === 1 ? 0.25 + 3 * PW : 0.25);
    /** the seam's three peg points (top, middle, foot) on the screen, of leaf i, joint j */
    const seamPts = (A, i, j) => { const L = Q.leaves[i]; return [17.3, 10.15, 3].map((y) => S(A, onLeaf(A.T, L, seamX(m.lv, j), y, 0))); };
    /** the push's direction on the screen: from the new plank toward the part that stands */
    /** (round 2) the seam pull sticks to the seam: a thumb up to 70 dp off the line counts at its nearest point on it, so a small wobble never breaks the one motion */
    const snapSeam = (f, P) => { let best = null, bd = 1e9; for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1], vx = b.x - a.x, vy = b.y - a.y, L2 = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((f.x - a.x) * vx + (f.y - a.y) * vy) / L2)), q = { x: a.x + vx * t, y: a.y + vy * t }, d = Math.hypot(f.x - q.x, f.y - q.y); if (d < bd) { bd = d; best = q; } } return bd <= 70 && best ? { x: best.x, y: best.y, data: f.data } : f; };
    const pushVec = (A) => { const pts = seamPts(A, M.leaf, M.j), mid = S(A, onLeaf(A.T, Q.leaves[M.leaf], seamX(m.lv, M.j) + 1.2, 10.15, 0)); const dx = pts[1].x - mid.x, dy = pts[1].y - mid.y, n = Math.hypot(dx, dy) || 1; return { x: dx / n, y: dy / n }; };
    /** THE PART THE RIGHT HAND TOUCHES (spec §0: "נוגעים בחלק שרואים"): the peg on the batten, the foot lever at the leaf's free
     *  corner, the beam's end, the board, the guard's stair — never a button in a corner */
    function actPt(A) {
      if (A.lv === 3) { const Fd = M.floor; if (M.part === 'beam') return beamEnd(A, Fd.b); if (M.part === 'board') return boardPts(A, Fd.b)[1]; return S(A, { x: Fn.c + 6.6, y: FY + 1.2, z: MK.kanaf.seat }); }
      const L = M.cur(), P = battenPts(A, M.leaf);
      if (M.part === 'batten') return P[L.batten.i] || P[0];
      if (M.part === 'fix' && L.fixing != null) return P[L.fixing];
      return onGlass(A, S(A, onLeaf(A.T, Q.leaves[M.leaf], 4.4, 0.5, Q.leaves[M.leaf].k * 0.9)));
    }
    const battenPts = (A, i) => { const L = Q.leaves[i]; return PEG_U.map((u) => S(A, onLeaf(A.T, L, u, BAT_Y[1], L.k * 0.5))); };
    // ── bamai-2 ── (a board eleven amot tall slid to its place alone: he stands at its free edge, both palms on it, and walks in after it; at the
    // batten and the trial he stands by the foot lever, his hands on its end)
    const man9 = { R: { x: 0, y: 0, z: 0 }, L: { x: 0, y: 0, z: 0 }, axis: { x: 0, y: 1, z: 0 }, feet: { x: 0, z: 0, yaw: 0 } };
    function hands9(A) {
      if (!M || M.done || !Q) return null; const L = Q.leaves[M.leaf], q = man9, F9 = q.feet, on = (x, y, z) => onLeaf(A.T, L, x, y, z * L.k); let a, b, c;
      if (M.part === 'join' || M.part === 'sweep') { const set = halfOf(m.lv, M.j), p = L.planks[set[set.length - 1]], e = p.position.x * L.dir + PW / 2; a = on(e + 0.02, 2.75, 0.3); b = on(e + 0.02, 2.2, 0.16); c = on(e + 0.75, 0, 1.0); }
      else if (M.part === 'test' || M.part === 'fix') { a = on(5.3, 0.95, 0.75); b = on(5.3, 0.95, 1.1); c = on(6.3, 0, 1.2); q.axis.y = 0; q.axis.z = 1; } else { a = on(3.4, 2.7, 0.4); b = on(2.6, 2.7, 0.4); c = on(3, 0, 1.35); }
      F9.x = c.x; F9.z = c.z; const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; F9.yaw = Math.atan2(mx - c.x, mz - c.z); const rx = -(mz - c.z), rz = mx - c.x, r = (a.x - b.x) * rx + (a.z - b.z) * rz >= 0; Object.assign(q.R, r ? a : b); Object.assign(q.L, r ? b : a); return q;
    }
    const def = {
      kohen: HERO_K < 1 && m.lv !== 3,
      build(A) {
        if (HERO_K < 1 && m.lv !== 3 && X.hands) X.hands(() => hands9(A));
        M = makeKanaf({ lv: A.lv, seed }); A.model = M;
        if (A.lv === 3) return buildFloor(A);
        gk = gateOfWork(m, X); F = frameOf(gk); Q = gateInAct(A, gk);
        for (const L of Q.leaves) { for (const p of L.planks) p.visible = false; for (const b of L.battens) b.visible = false; for (const r of L.pegs) for (const p of r) p.visible = false; }
        for (const Gh of Q.ghosts) { for (const b of Gh.battens) b.visible = true; }
        // the temporary frame round the leaves (two posts and a head beam) and the trestles
        const Ms = mats(A.T);
        for (const s of [-1, 1]) A.box(0.5, 22, 0.5, Ms.cedarL, F.c + s * 5.6, FLOOR + 11, F.inn(1.2));
        A.box(12, 0.5, 0.5, Ms.cedarL, F.c, FLOOR + 22, F.inn(1.2));
        for (const x of [-3.8, -1.2, 1.2, 3.8]) A.box(0.9, 0.5, 1.6, Ms.cedarL, F.c + x, FLOOR + 0.25, F.zp);
        A.lever = A.box(2.2, 0.25, 0.35, Ms.cedarD, 0, FLOOR + 0.3, 0);
        A.light = A.box(0.08, LEAF_H, 0.5, Ms.light, 0, FLOOR + LEAF_H / 2, F.zp); A.light.visible = false;
        A.stand = { x: F.c, z: F.inn(9) };
      },
      cam(A) { if (A.lv === 3) { const Fn = frameOf('nitzotz'); return { eye: [Fn.c - 2, W4.floorY + 13, Fn.f + 15], aim: [Fn.c, W4.floorY, -70.4] }; } return gateCam(gk, GOVA1 ? { d: 42, up: 10, ty: FLOOR + 8 } : TNU4 ? { d: 62, up: 14 } : { d: 40, up: 12 }); },
      ready(A) {
        A.bot = { beamEnd: (i) => beamEnd(A, i), boardPts: (b) => boardPts(A, b), push: () => pushVec(A), seam: () => seamPts(A, M.leaf, M.j), batten: () => battenPts(A, M.leaf), right: () => actPt(A), tray: (t) => trayPt(A, t), left: () => leftBtn(A) };
        A.hint = A.lv === 3 ? 'הקורה אל הגומה שבאבן' : 'הלוח מול השקעים, ודוחפים';
      },
      claim(f, A) {
        if (!M || M.done) return null;
        if (A.lv === 3) return claimFloor(f, A);
        const part = M.part, R = actPt(A);
        if (part === 'join') { if (isLeft(f, A)) { f.data = { y0: M.join().y }; return 'height'; } const pts = seamPts(A, M.leaf, M.j), top = pts[0].y - (pts[2].y - pts[0].y) * 0.3, foot = pts[2].y + (pts[2].y - pts[0].y) * 0.15; M.pushStart(Math.max(0, Math.min(1, (f.y - top) / Math.max(1, foot - top)))); f.data = { last: 0 }; return 'push'; }
        if (part === 'sweep') { sweepStart(f); return 'sweep'; }
        if (part === 'batten') {
          const p = M.peg && M.peg(), b = M.cur().batten;
          if (A.lv === 1) { sweepStart(f); return 'bsweep'; }
          if (b.stump) return near(f, R, 60) ? 'pull' : null;
          if (near(f, R, 60)) return 'strike';
          if (p && p.kind === 'off' && isLeft(f, A)) { f.data = { o0: p.off }; return 'offset'; }
          if (p && p.kind === 'eye') { for (const t of TRAY) if (near(f, trayPt(A, t), 34)) { M.choose(t); A.snd('wood'); return 'tap'; } }
          return null;
        }
        if (part === 'test') return near(f, R, 60) ? 'test' : null;
        if (part === 'fix') {
          const L = M.cur();
          if (A.lv === 1) { sweepStart(f); f.data.i = L.loose[0]; return 'resweep'; }
          if (L.fixing == null) { const P = battenPts(A, M.leaf); for (let i = 0; i < 3; i++) if (near(f, P[i], 40)) { const ok = M.fixPick(i); A.snd(ok ? 'wood' : 'tap'); if (!ok) A.hint = 'זה מחזיק. הקשיבו שוב לחריקה'; return 'tap'; } return near(f, R, 60) ? 'test' : null; }
          if (!L.fixOut) return near(f, R, 60) ? 'fixout' : null;
          for (const t of TRAY) if (near(f, trayPt(A, t), 34)) { const g = M.fixPeg(t); A.snd(g === 'crack' ? 'crack' : 'wood'); return 'tap'; }
          return null;
        }
        return null;
      },
      move(f, A) {
        if (A.lv === 3) return moveFloor(f, A);
        if (f.role === 'height') { M.height(f.data.y0 + (f.y0 - f.y) * KN.mmPerDp); }
        else if (f.role === 'push') {
          const dp = Math.max(0, way(f, pushVec(A)));
          if (dp < f.data.last - 1) M.pushBack(dp); M.pushTo(dp); f.data.last = dp;
        } else if (f.role === 'sweep' || f.role === 'resweep') { const before = f.data.order.length; sweepMove(snapSeam(f, seamPts(A, M.leaf, f.role === 'resweep' ? f.data.i : M.j)), seamPts(A, M.leaf, f.role === 'resweep' ? f.data.i : M.j), 46); if (f.data.order.length > before) { A.snd('tap'); A.buzz(8); } }
        else if (f.role === 'bsweep') { const before = f.data.order.length; sweepMove(f, battenPts(A, M.leaf)); if (f.data.order.length > before) { A.snd('tap'); A.buzz(8); } }
        else if (f.role === 'offset') { M.offset(f.data.o0 + (f.x - f.x0) / KN.mmDp); }
      },
      up(f, A) {
        if (A.lv === 3) return upFloor(f, A);
        if (f.role === 'push') M.pushEnd();
        else if (f.role === 'sweep') { const r = M.sweep(f.data.order); if (r === false) A.hint = 'הלוח קמור: מתחילים מהאמצע, ואז למעלה ולמטה'; }
        else if (f.role === 'resweep') M.reSweep(f.data.i, f.data.order);
        else if (f.role === 'bsweep') M.battenSweep(f.data.order);
        else if (f.role === 'strike') { M.strike(); A.snd('wedge'); A.buzz(20); }
        else if (f.role === 'pull') { M.pull(); A.snd('scrape'); }
        else if (f.role === 'test') { testT = 1.3; lift = 0; A.snd('wood'); M.test(); }
        else if (f.role === 'fixout') { M.fixOut(); A.snd('scrape'); }
      },
      frame(dt, A) {
        if (!M) return;
        if (A.lv === 3) return frameFloor(dt, A);
        if (testT > 0) { testT -= dt; lift = Math.sin(Math.min(1, (1.3 - testT) / 1.3) * Math.PI) * 0.12; }   // (round 1: the lift is the moment: the leaf tips up on the lever, seen)
        if (tip9.t > 0) tip9.t -= dt; for (const e of A.drain(M)) onEvent(e, A);
        // the leaves: what is in is wood, the plank in work moves with the hands, the rest is the gold blueprint
        for (let i = 0; i < 2; i++) {
          const L = Q.leaves[i], Gh = Q.ghosts[i], Lf = M.leaves[i];
          L.g.rotation.z = i === M.leaf ? lift * (i ? -1 : 1) : 0;
          Lf.joins.forEach((J, j) => {
            const set = halfOf(m.lv, j), active = i === M.leaf && j === M.j && M.part === 'join';
            const shown = J.in || J.swept || J.open || active || (i === M.leaf && j === M.j);
            for (const p of set) {
              const P = L.planks[p], x0 = 0.25 + PW * (p + 0.5);
              P.visible = shown; Gh.planks[p].visible = !(J.in || J.swept);
              const along = J.in || J.swept ? (J.open ? 0.12 : 0) : ((KN.depth - Math.max(-KN.gap, J.depth)) / (KN.depth + KN.gap)) * 1.4;
              const up = J.in || J.swept ? 0 : (J.y + J.h) * 0.03;
              P.position.set(L.dir * (x0 + along), LEAF_H / 2 + up, 0);
            }
          });
          const bOn = i < M.leaf || (i === M.leaf && (M.part === 'test' || M.part === 'fix' || (M.part === 'batten' && m.lv === 2))) || M.done;
          for (const b of L.battens) b.visible = bOn; for (const b of Gh.battens) b.visible = !bOn;
          L.pegs.forEach((row, r) => row.forEach((p, k) => { const pg = Lf.batten.pegs ? Lf.batten.pegs[k] : null; p.visible = bOn && (m.lv === 1 ? true : r === 1 ? !!(pg && pg.grade) : true); p.position.x = L.dir * PEG_U[k] + (i === M.leaf && r === 1 && k === creak && testT > 0 ? Math.sin(A.t * 60) * 0.05 : 0); }));
        }
        { const p = onLeaf(A.T, Q.leaves[M.leaf], 4.4, 0.3, Q.leaves[M.leaf].k * 0.9); A.lever.position.set(p.x, p.y, p.z); A.lever.visible = M.part === 'test' || M.part === 'fix'; }
        // a line of light where a joint stays open (level A's test)
        const Lf = M.cur(); A.light.visible = false;
        if (Lf && (M.part === 'fix' || testT > 0) && m.lv === 1 && Lf.loose.length) { const p = onLeaf(A.T, Q.leaves[M.leaf], seamX(1, Lf.loose[0]), LEAF_H / 2, 0); A.light.position.set(p.x, p.y, p.z); A.light.visible = true; }
        if (M.done && !A.sent) { A.sent = true; A.say('הכנפיים עומדות בפתח: עץ במקום הזהב', 2600); A.snd('tier'); A.finish(M.result(), M.out()); }
        if (TNU4 && m.lv !== 3) closeCam(A);   // ── havana ──
        hintOf(A);
      },
      draw(g, A) {
        if (!M || M.done) return;
        if (A.lv === 3) return drawFloor(g, A);
        const R = actPt(A), part = M.part;
        if (part === 'join') drawJoint(A);
        if (part === 'sweep' || (part === 'fix' && m.lv === 1)) { const P = seamPts(A, M.leaf, part === 'fix' ? M.cur().loose[0] : M.j); P.forEach((p, i) => A.disc(p.x, p.y, 14 + 3 * Math.sin(A.t * 5 + i), null, '#FFD24A', 3)); A.hand(P[M.join() && M.join().ch === 'convex' ? 1 : 0].x, P[M.join() && M.join().ch === 'convex' ? 1 : 0].y); }
        if (part === 'batten') {
          const P = battenPts(A, M.leaf);
          if (m.lv === 1) { P.forEach((p, i) => A.disc(p.x, p.y, 14 + 3 * Math.sin(A.t * 5 + i), null, '#FFD24A', 3)); A.hand(P[0].x, P[0].y); }
          else drawPeg(A, P);
        }
        if (part === 'test' || (part === 'fix' && m.lv === 2 && M.cur().fixing == null)) A.button(R.x, R.y, 28, '🦶', { label: 'מנוף הרגל' });
        if (part === 'fix' && m.lv === 2) {
          const L = M.cur(), P = battenPts(A, M.leaf);
          if (L.fixing == null) P.forEach((p) => A.disc(p.x, p.y, 16, null, 'rgba(255,235,190,.7)', 2));
          else if (!L.fixOut) A.button(R.x, R.y, 28, '🗜', { label: 'שולפים' });
          else drawTray(A);
        }
      },
      at() { if (A0 && Q) { const p = onLeaf(A0.T, Q.leaves[M ? M.leaf : 0], 2.5, 10, 0); return p; } if (V.floorAt) return V.floorAt; return null; },
      dbg() { return M ? { part: M.part, leaf: M.leaf, j: M.j, pts: M.pts, max: M.max, err: M.part === 'join' ? M.err() : null, done: M.done } : {}; },
    };
    let A0 = null;
    // ── havana ── (ירון 23.12, "הבנה מתוך העולם": the work on the door itself, not in circles on the screen: the camera comes close
    //  to the part the hands work (the seam of the plank in work, then the batten), on the court's side; the close look is a small aid)
    let camKey = '';
    function closeCam(A) {
      const k = M.leaf + ':' + (M.part === 'join' || M.part === 'sweep' ? 'j' + M.j : M.part === 'test' ? 't' : M.part === 'fix' ? 'f' : 'b'); if (k === camKey) return; camKey = k;
      const L = Q.leaves[M.leaf], seam = k.indexOf(':j') > 0;
      const foot = k.endsWith(':t'), fix = k.endsWith(':f');   // ── bodkim ── (the lever stands at the leaf's foot: from the batten's shot it was under the picture, and all four testers stopped there)
      const ax = seam ? seamX(m.lv, M.j) : foot ? 4.2 : PEG_U[1], ay = seam ? 10.15 : foot ? 5.2 : fix ? 9 : BAT_Y[1], far = fix ? 40 : foot ? 21 : 24;
      const aim = onLeaf(A.T, L, ax, ay, 0), ref = gateCam(gk, { d: 62, up: 14 }).eye;
      const e1 = onLeaf(A.T, L, ax, ay + (foot ? 3 : 5), far), e2 = onLeaf(A.T, L, ax, ay + (foot ? 3 : 5), -far), d = (e) => (e.x - ref[0]) ** 2 + (e.z - ref[2]) ** 2, eye = d(e1) < d(e2) ? e1 : e2;
      try { X.shot([eye.x, eye.y, eye.z], [aim.x, aim.y, aim.z], 0.9); } catch (e) { /* */ }
    }
    // ── /havana ──
    const b0 = def.build; def.build = (A) => { A0 = A; b0(A); };
    /** (round 1 of the review: the loupe hid the gate) a smaller loupe, on the side away from the part being worked */
    function lpK(A, at) { const P = loupeAt(A, at && at.x > A.W / 2 ? -1 : 1); return { x: P.x, y: P.y, R: Math.round(P.R * (TNU4 ? 0.55 : 0.82)) }; }   // ── havana ── (TNU4: the door is close in the world now; the look only a small aid)
    function trayPt(A, t) { const L = leftBtn(A); return { x: L.x - 40 + TRAY.indexOf(t) * 52, y: L.y + 10 }; }
    function drawTray(A) { for (const t of TRAY) { const p = trayPt(A, t); A.disc(p.x, p.y, 24, 'rgba(30,20,10,.6)', 'rgba(255,235,190,.7)', 2); A.disc(p.x, p.y, t * 1.3, '#8A5A2E', '#3A2410', 2); } }
    // ── bodkim ── (25.12: what went wrong was written over within the same frame by the step's standing line, and the testers never read why)
    const tip9 = { t: 0, s: '', p: null };
    function onEvent(e, A) { const h0 = A.hint; A.hint = null; onEvent0(e, A); if (A.hint) { tip9.t = 2.8; tip9.s = A.hint; tip9.p = M.part; } else A.hint = h0; }
    function hintOf(A) { if (tip9.t > 0 && tip9.p === M.part) { A.hint = tip9.s; return; } hintOf0(A); }
    function onEvent0(e, A) {
      const k = e.k;
      if (k === 'tenon') { A.snd('tap'); A.buzz(10); }
      else if (k === 'seated') { A.snd('wood'); A.buzz(35); try { const p = A.at(); X.dust(p.x, p.y, p.z, 8, 2); X.hit(p, 'good', { text: '' }); X.shake(0.08, 0.15); } catch (er) { /* */ } A.hint = 'לאורך התפר, בתנועה אחת'; }
      else if (k === 'blocked') { A.snd('thud'); A.hint = e.high ? 'השגמים פוגעים מעל השקעים: מורידים מעט ודוחפים שוב' : 'השגמים פוגעים מתחת לשקעים: מרימים מעט ודוחפים שוב'; }
      else if (k === 'stuck') { A.snd('thud'); A.hint = 'השגם עבה: דחיפה קצרה, משיכה קטנה, ושוב'; }
      else if (k === 'pulse') A.snd('tap');
      else if (k === 'convexEnd') { A.snd('grind'); A.hint = 'הקצה השני נפתח: דוחפים באמצע הלוח'; }
      else if (k === 'joined') { A.snd('wood'); try { const p = A.at(); X.sparks(p.x, p.y, p.z, 8); } catch (er) { /* */ } }
      else if (k === 'pegIn') { A.snd('wedge'); A.buzz(30); try { const p = A.at(); X.sparks(p.x, p.y, p.z, 10); X.shake(0.1, 0.12); } catch (er) { /* */ } }
      else if (k === 'pegBreak') { A.snd('crack'); A.hint = 'היתד נשבר: שולפים את הגדם בצבת'; }
      else if (k === 'tight') { A.snd('settle'); A.buzz(40); testT = 1.3; try { const p = A.at(); X.hit(p, 'gold', { text: '' }); X.dust(p.x, FLOOR + 0.3, p.z, 10, 3); X.shake(0.12, 0.25); } catch (er) { /* */ } A.say('הכנף עולה כגוף אחד', 2000); }
      else if (k === 'loose') { A.snd('grind'); creak = m.lv === 2 ? e.which[0] : -1; testT = 1.3; }
      else if (k === 'plankCrack') { A.snd('crack'); A.hint = 'עבה מדי: הלוח נסדק. לוח חלופי נכנס; בוחרים יתד אחר'; }
      else if (k === 'nextLeaf') { A.say('הכנף הראשונה עומדת. עכשיו השנייה', 2200); }
    }
    function hintOf0(A) {
      if (M.part === 'test') A.hint = 'לוחצים על מנוף הרגל';
      else if (M.part === 'batten' && m.lv === 1) A.hint = 'לאורך הבריח, על היתדות';
      else if (M.part === 'batten') { const p = M.peg(); if (M.cur().batten.stump) A.hint = 'שולפים את הגדם'; else if (p && p.kind === 'off') A.hint = 'סהר עץ קטן בחור, ומכים'; else if (p) A.hint = 'יתד מעט רחב מהעין'; }
      else if (M.part === 'fix' && m.lv === 2) { const L = M.cur(); A.hint = L.fixing == null ? 'נוגעים ביתד שחורק' : !L.fixOut ? 'שולפים אותו' : 'יתד עבה ממנו'; }
      else if (M.part === 'fix') A.hint = 'פס אור: עוברים שוב';
    }
    /** the close look at the joint: the fixed part's three mortises, the new plank's three tenons, the light between them */
    function drawJoint(A) {
      const J = M.join(); if (!J) return;
      const L = Q.leaves[M.leaf], pts = seamPts(A, M.leaf, M.j), mid = S(A, onLeaf(A.T, L, seamX(m.lv, M.j) + 1.2, 10.15, 0)), sg = Math.sign(mid.x - pts[1].x) || 1;
      const P = lpK(A, pts[1]), err = J.y + J.h;
      loupe(A, P.x, P.y, P.R, (g) => {
        g.fillStyle = '#FFF2C0'; g.fillRect(-P.R, -P.R, 2 * P.R, 2 * P.R);   // (the light behind the boards)
        board(g, sg > 0 ? -P.R : 0, -P.R, P.R, 2 * P.R, '#A06A34');
        g.fillStyle = '#2A1A0C'; for (const y of [-48, 0, 48]) g.fillRect(sg > 0 ? -36 : 0, y - 9, 36, 18);   // the mortises
        const d = Math.max(-KN.gap, J.depth), edge = sg * (KN.depth - d), off = -err * 2, bulge = J.ch === 'convex' && !J.in ? 7 : 0, th = J.ch === 'thick' ? 9 : 6;
        g.save(); g.translate(0, off);
        g.beginPath(); g.moveTo(edge + sg * bulge, -P.R - 20); g.quadraticCurveTo(edge - sg * bulge, 0, edge + sg * bulge, P.R + 20); g.lineTo(sg * (P.R + 30), P.R + 20); g.lineTo(sg * (P.R + 30), -P.R - 20); g.closePath(); g.fillStyle = '#C08A4E'; g.fill();
        g.fillStyle = J.ch === 'thick' ? '#8A5A2A' : '#C89660'; for (const y of [-48, 0, 48]) g.fillRect(sg > 0 ? edge - 36 : edge, y - th, 36, 2 * th);
        g.restore();
      }, { from: pts[1] });
    }
    function drawPeg(A, P) {
      const p = M.peg(), L = lpK(A, battenPts(A, M.leaf)[1]), b = M.cur().batten; if (!p) return;
      A.disc(P[b.i].x, P[b.i].y, 16 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3);
      loupe(A, L.x, L.y, L.R, (g) => {
        board(g, -L.R, -L.R, 2 * L.R, 2 * L.R, '#8C5A2C');   // the batten
        if (p.kind === 'off') {
          const o = p.off * 12;   // (the plank's hole behind, offset: the crescent of the plank's wood across the batten's hole)
          g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.fillStyle = '#C08A4E'; g.fill();
          g.save(); g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.clip(); g.beginPath(); g.arc(-o, 0, 34, 0, Math.PI * 2); g.fillStyle = '#1A120A'; g.fill(); g.restore();
        } else {
          g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.fillStyle = '#C08A4E'; g.fill();
          g.beginPath(); g.arc(0, 0, p.eye * 2.6, 0, Math.PI * 2); g.fillStyle = '#1A120A'; g.fill();
          if (p.t) { g.beginPath(); g.arc(0, 0, p.t * 2.6, 0, Math.PI * 2); g.fillStyle = 'rgba(110,70,30,.55)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#E0B070'; g.stroke(); }
        }
      }, { from: P[b.i] });
      const R = actPt(A);
      if (b.stump) A.button(R.x, R.y, 28, '🗜', { label: 'שולפים' });
      else { A.button(R.x, R.y, 28, '🔨', { label: 'מכים' }); if (p.kind === 'eye') drawTray(A); }
    }

    /* ── level C: the upper storey's floor ── */
    const Fl = { beams: [], boards: [], kohen: null, u: 0.5, w: 0.5, guardT: -1 };
    const Fn = frameOf('nitzotz'), FY = W4.floorY + 0.7;   // (the boards' plane: the beams lie on the ascent stones)
    const beamX = (i) => Fn.c - 4 + i * 4, boardZ = (b) => -73.1 + b * 1.0;
    function buildFloor(A) {
      const Ms = mats(A.T);
      for (let i = 0; i < 3; i++) Fl.beams.push(A.box(0.7, 0.7, 6.2, Ms.cedarD, beamX(i), FY - 0.35, -70.5));
      for (let b = 0; b < 6; b++) Fl.boards.push(A.box(12, 0.3, 0.96, Ms.cedar, Fn.c, FY + 0.15, boardZ(b)));
      Fl.ghost = A.box(12, 0.3, 6, Ms.gold, Fn.c, FY + 0.15, -70.5);
      Fl.kohen = A.cyl(0.45, 2.6, Ms.cedarL); Fl.kohen.visible = false;
      V.floorAt = { x: Fn.c, y: FY + 1, z: MK.kanaf.wall }; A.stand = { x: Fn.c, z: MK.kanaf.stand };
    }
    const beamEnd = (A, i) => S(A, { x: beamX(i), y: FY - 0.3, z: MK.kanaf.beam });
    const boardPts = (A, b) => [-4, 0, 4].map((dx) => S(A, { x: Fn.c + dx, y: FY + 0.3, z: boardZ(b) }));
    function claimFloor(f, A) {
      const F = M.floor, R = actPt(A);
      if (M.part === 'beam' || M.part === 'board') {
        const it = M.part === 'beam' ? M.beam() : M.board();
        if (M.part === 'board' && it.in) { sweepStart(f); return 'bpeg'; }
        if (near(f, R, 44)) return 'fin';
        if (isLeft(f, A)) { f.data = { y0: it.y }; return 'fy'; }
        return null;
      }
      if (M.part === 'walk') {
        if (near(f, R, 60)) return 'guard';
        if (isLeft(f, A)) { f.data = { u0: Fl.u, w0: Fl.w }; return 'walk'; }
        for (let i = 0; i < 3; i++) if (near(f, beamEnd(A, i), 36)) { M.floorTap('wedge', i); A.snd('wedge'); return 'tap'; }
        for (let b = 0; b < 6; b++) if (near(f, boardPts(A, b)[1], 30)) { M.floorTap('peg', b); A.snd('wedge'); return 'tap'; }
        return null;
      }
      void F; return null;
    }
    function moveFloor(f, A) {
      if (f.role === 'fy') { if (M.part === 'beam') M.beamY(f.data.y0 + (f.y0 - f.y) * KN.mmPerDp); else M.boardY(f.data.y0 + (f.y0 - f.y) * KN.mmPerDp); }
      else if (f.role === 'bpeg') { const n = f.data.order.length; sweepMove(f, boardPts(A, M.floor.b)); if (f.data.order.length > n) A.snd('tap'); }
      else if (f.role === 'walk') { Fl.u = Math.max(0, Math.min(1, f.data.u0 + (f.x - f.x0) / 220)); Fl.w = Math.max(0, Math.min(1, f.data.w0 - (f.y - f.y0) / 160)); }
    }
    function upFloor(f, A) {
      if (f.role === 'fin') { if (M.part === 'beam') M.beamIn(); else M.boardIn(); A.snd('wood'); }
      else if (f.role === 'bpeg') M.boardPeg(f.data.order);
      else if (f.role === 'guard') { M.guard(); Fl.guardT = 0; A.snd('stone'); }
    }
    function frameFloor(dt, A) {
      for (const e of A.drain(M)) {
        if (e.k === 'blocked') { A.snd('thud'); A.hint = e.high ? 'גבוה מדי: מורידים מעט' : 'נמוך מדי: מרימים מעט'; }
        else if (e.k === 'beamIn' || e.k === 'boardDone') { A.snd('wood'); A.buzz(20); }
        else if (e.k === 'boardIn') { A.snd('wood'); A.hint = 'לאורך הקרש, על היתדות'; }
        else if (e.k === 'walk') { A.say('הרצפה מונחת. עכשיו הולכים עליה ומקשיבים', 2600); Fl.kohen.visible = true; }
        else if (e.k === 'floorFix') { A.snd('settle'); A.say(e.kind === 'peg' ? 'יתד עבה: הקרש שקט' : 'טריז מתחת לקורה: הרצפה שקטה', 2000); }
        else if (e.k === 'floorMiss') A.snd('tap');
        else if (e.k === 'bonusQuiet') { try { X.bonus(40, 'h144-quiet', 'רצפה שעברה את המבחן בלי תיקון'); } catch (er) { /* */ } }
      }
      const Fd = M.floor;
      Fl.ghost.visible = M.part !== 'walk' && !M.done;
      Fl.beams.forEach((b, i) => { const B = Fd.beams[i]; b.visible = B.in || (M.part === 'beam' && Fd.b === i); b.position.y = FY - 0.35 + (B.in ? 0 : (B.y + B.e0) * 0.02); b.position.z = -70.5 + (B.in ? 0 : 1.2); });
      Fl.boards.forEach((b, i) => { const B = Fd.boards[i]; b.visible = B.in || (M.part === 'board' && Fd.b === i); b.position.y = FY + 0.15 + (B.in ? 0 : (B.y + B.h) * 0.02); b.position.x = Fn.c + (B.in ? 0 : 1.5); });
      if (M.part === 'walk' || Fl.guardT >= 0) {
        const x = Fn.c - 5.5 + Fl.u * 11, row = Math.round(Fl.w * 5), z = boardZ(row);
        if (Fl.guardT >= 0) { Fl.guardT += dt; }
        Fl.kohen.position.set(x, FY + 1.6, z);
        if (MNOF) {   // ── tzevet-10 ── (T3-91: a bare post went over the boards; now the guard walks them, and stamps where a board gives)
          Fl.kohen.visible = false; if (!Fl.man7) { Fl.man7 = ish(A.X, 'levi-shoer'); (A.onEnd || (A.onEnd = [])).push(() => Fl.man7.stop()); Fl.p7 = { x, z, yaw: Math.PI / 2, t: 9 }; }
          const p7 = Fl.p7, dx = x - p7.x, dz = z - p7.z, d = Math.hypot(dx, dz), k = d > 0.02 ? Math.min(1, 6 * dt / d) : 0; p7.x += dx * k; p7.z += dz * k; p7.t = d > 0.05 ? 0 : p7.t + dt; if (d > 0.05) p7.yaw = Math.atan2(dx, dz);
          const f7 = Fd.faults || {}, bad = p7.t > 0.4 && f7.board === row && !Fd.fixed.peg; Fl.man7.at(p7.x, FY + 0.3, p7.z, p7.yaw, p7.t < 0.2 ? null : bad ? 'bent' : 'idle');
        }
        const fa = Fd.faults || {}, q = Fd.faults && Fd.faults.quiet;
        const jump = !q && fa.board === row && !Fd.fixed.peg, sink = !q && fa.beam != null && !Fd.fixed.beam && Math.abs(x - beamX(fa.beam)) < 2.2;
        Fl.boards.forEach((b, i) => { b.position.y = FY + 0.15 - (sink ? 0.12 : 0) + (jump && i === row ? Math.abs(Math.sin(A.t * 14)) * 0.12 : 0); });
        if ((jump || sink) && ((A.t * 2) | 0) !== V.cr) { V.cr = (A.t * 2) | 0; A.snd('grind'); A.buzz(12); }
      }
      if (M.done && !A.sent) { A.sent = true; A.say('השומר עלה ועבר: הרצפה מחזיקה', 2600); A.snd('tier'); A.finish(M.result(), M.out()); }
      A.hint = M.part === 'beam' ? 'הקורה אל הגומה שבאבן' : M.part === 'board' ? (M.board() && M.board().in ? 'לאורך הקרש, על היתדות' : 'הקרש בגובה, ודוחפים') : M.part === 'walk' ? 'נוגעים במקום שזז' : '';
    }
    function drawFloor(g, A) {
      const R = actPt(A), Fd = M.floor;
      if (M.part === 'beam' || M.part === 'board') {
        const it = M.part === 'beam' ? M.beam() : M.board(), e = M.part === 'beam' ? it.y + it.e0 : it.y + it.h;
        if (!(M.part === 'board' && it.in)) {
          const P = loupeAt(A, 0), at = M.part === 'beam' ? beamEnd(A, Fd.b) : boardPts(A, Fd.b)[2];
          loupe(A, P.x, P.y, P.R, (gg) => {
            gg.fillStyle = '#FFF2C0'; gg.fillRect(-P.R, -P.R, 2 * P.R, 2 * P.R);
            if (M.part === 'beam') { gg.fillStyle = '#CDBE98'; gg.fillRect(-P.R, -P.R, P.R + 4, 2 * P.R); gg.fillStyle = '#2A1A0C'; gg.fillRect(-26, -20, 30, 40); board(gg, 4, -18 - e * 2, P.R, 36, '#8A5A2C'); }
            else { board(gg, -P.R, -10, P.R - 2, 20, '#B07A40'); board(gg, 2, -10 - e * 2, P.R, 20, '#C08A4E'); }
          }, { from: at });
          A.button(R.x, R.y, 28, '➡', { label: 'דוחפים' });
        } else boardPts(A, Fd.b).forEach((p, i) => A.disc(p.x, p.y, 13 + 3 * Math.sin(A.t * 5 + i), null, '#FFD24A', 3));
      }
      if (M.part === 'walk') A.button(R.x, R.y, 28, '🛡', { label: 'השומר עולה' });
    }
    return act4(m, X, def);
  },
};
void DP;
