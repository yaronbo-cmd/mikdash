/* ── build 144 ── h144/act-tliya.js — minigame 2 "הכנף נתלית ושטה" in the world (spec nusach 7 §3.2; the rules: m-tliya.js,
 * the leaf: m-swing.js). One leaf after the other (west, then east), one task at each moment:
 *  · THE SOOT: the close look shows the socket stone's cup from above. LEFT "בדיקה" (the pattern down, a quarter turn, up) blackens where
 *    it touches; a touch on a black place rubs it down; then the rocking test: LEFT presses the rim on one side, then the other.
 *  · THE HANGING: LEFT slides the stone in its groove (the dome's shadow over the cup); RIGHT taps the wedge. RIGHT drags the lever's
 *    end down (it is caught); RIGHT takes the two trestles out and the peg; RIGHT drags UP: the leaf comes down exactly as far as the
 *    thumb went (a thumb that stops holds it). The collar: LEFT brings its half, RIGHT shuts it; a touch on the latch frees the leaf.
 *  · AFLOAT: the leaf is a body on its pivot (m-swing.js). LEFT holds its edge and lets go: it drifts toward its tilt. The close look at
 *    the collar shows its three wedges: LEFT picks one, RIGHT pulls the hammer back and lets go (a longer pull, a longer travel).
 *    THE PUSH: RIGHT pulls back (0 … 160 dp) and lets go: the kohen walks with the leaf and it goes on by itself to the stop.
 *  · LEVEL B: the meeting's band in the close look (top against foot); the wedges of either leaf; a touch on the band: done.
 *  · LEVEL C (Beit HaMoked's wicket): stand the wicket in its hole, lift it onto its pins, even the light round it by its pins, one
 *    wedge for the collar that settled, and the test with the wicket open. */
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai ──
import { socketStone } from '../olam/tnu-melacha.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-10 ──
import { makeTliya, TL } from './m-tliya.js';
import { SW, mag } from './m-swing.js';
import { act4, gateInAct, gateCam, standAt, gateOfWork, onLeaf, isLeft, way, loupe, loupeAt, rightBtn, leftBtn, near, onGlass, S, DP, FLOOR, LEAF_H, LEAF_W, frameOf, pivotOf, mats } from './act4.js';
const TNU4 = (() => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } })();   // ── tnufa ──

const WEDGE_DEG = [0, 120, 240];
export const TLIYA_ACT = {
  icon: '🚪', title: 'הכנף נתלית ושטה',
  walkLine: (m) => (m && m.lv === 3 ? 'אל בית המוקד: הפשפש שבכנף' : 'אל השער: תולים את הכנפיים על ציריהן'),
  stand(m, X) { const gk = gateOfWork(m, X); return standAt(gk, 10, 0); },
  prepare() {},
  make: (m, X) => {
    let M = null, Q = null, gk = 'korban', F = null, wSel = 0, bandLeaf = 0, collarHalf = false, lowBase = 0;
    const V = { trestles: [], peg: null, lever: null, wick: null };
    const st = X.M && X.M.st, seed = ((st && st.seed) | 0) + ((st && st.visits.tliya) | 0) * 17 + 3;
    const visit = X.M && X.M.visitNo ? X.M.visitNo('tliya') : 1;
    const LF = () => (M ? M.cur() : null);
    const pivotScr = (A, i) => { const P = pivotOf(gk, i); return S(A, { x: P.x, y: FLOOR + 0.2, z: P.z }); };
    /** the loupe: in the middle; while the leaf swings, on the side away from its free edge (the edge is what the left hand holds) */
    const HOLD_DP = 110;   // dp of thumb travel per radian of the leaf held by its edge
    const lp = (A) => { const p = M && M.part; if (Q && (p === 'swing' || p === 'wtune' || p === 'wtest' || p === 'wicket' || p === 'band')) { const e = edgeScr(A, M.leaf); return loupeAt(A, e.x > A.W / 2 ? -1 : 1); } return loupeAt(A, GOVA1 ? -1 : 0); };
    const edgeScr = (A, i) => S(A, onLeaf(A.T, Q.leaves[i], LEAF_W - 0.4, 9, 0));
    const def = {
      kohen: GOVA1 && m.lv !== 3,   // ── bamai-2 ── (he is seen: his hands do the work)
      build(A) {
        gk = gateOfWork(m, X); F = frameOf(gk);
        M = makeTliya({ lv: A.lv, visit, seed }); A.model = M;
        Q = gateInAct(A, gk, { ghost: false });
        const Ms = mats(A.T);
        for (const L of Q.leaves) for (const r of L.pegs) for (const p of r) p.visible = true;
        // the socket stones in their grooves, the collars' housings, the stop; the trestles, the lever and the brake post
        V.stones = [0, 1].map((i) => { const P = pivotOf(gk, i); if (OR) { const k = socketStone(A.T, 1.4, 0.36, Ms.stoneD, new A.T.MeshStandardMaterial({ color: '#8E8272', roughness: 0.22, metalness: 0.1 })); k.position.set(P.x, FLOOR - 0.08, P.z); k.rotation.y = i; A.G.add(k); return k; } return A.box(1.3, 0.35, 1.3, Ms.stoneD, P.x, FLOOR - 0.1, P.z); });
        V.rings = [0, 1].map((i) => { const P = pivotOf(gk, i), r = new A.T.Mesh(new A.T.TorusGeometry(0.42, 0.12, 6, 14), Ms.bronze); r.rotation.x = Math.PI / 2; r.position.set(P.x, FLOOR + LEAF_H + 0.15, P.z); A.G.add(r); r.visible = false; return r; });
        A.box(10, 0.22, 0.35, Ms.stoneD, F.c, FLOOR + 0.11, F.f + F.k * 0.12);
        A.box(10, 0.35, 0.3, Ms.stoneD, F.c, FLOOR + LEAF_H - 0.15, F.f + F.k * 0.1);
        V.trestles = [0, 1].map((i) => [-1, 1].map((s) => A.box(0.9, 0.5, 1.6, Ms.cedarL, F.c + (i ? 1 : -1) * (2.5 + s * 1.3), FLOOR + 0.25, F.zp)));
        V.lever = A.box(6, 0.35, 0.35, Ms.cedarD, F.c, FLOOR + 0.6, F.inn(2.4));
        V.post = A.box(0.45, 2.4, 0.45, Ms.cedarD, F.c - 3.5, FLOOR + 1.2, F.inn(4.4));
        V.peg = A.box(0.7, 0.18, 0.18, Ms.iron, F.c - 3.5, FLOOR + 1.6, F.inn(4.15));
        if (A.lv === 3) {
          for (const t of V.trestles.flat()) t.visible = false; V.lever.visible = V.post.visible = V.peg.visible = false;
          Q.leaves[1].wicket.visible = true; V.wick = A.box(1.9, 3.9, 0.3, Ms.cedarL, 0, 0, 0); V.wick.visible = false;
          M.leaves[0].latch = true;
        }
        A.stand = { x: F.c, z: F.inn(10) };
        // ── bamai-2 ── (the leaf was tried and swung with nobody at it: his two hands are on its free edge, and he walks with it)
        if (GOVA1 && X.hands) {
          const feet = { x: 0, z: 0, yaw: 0 }, q = { R: { x: 0, y: 0, z: 0 }, L: { x: 0, y: 0, z: 0 }, axis: { x: 0, y: 1, z: 0 }, feet };
          X.hands(() => {
            const L = Q && Q.leaves[M.leaf | 0]; if (!L || !L.g.visible || A.lv === 3 || M.done) return null; const kk = F.k;
            const a = onLeaf(A.T, L, LEAF_W - 0.35, 2.7, 0.3 * kk), b = onLeaf(A.T, L, LEAF_W - 1.15, 2.7, 0.3 * kk), c = onLeaf(A.T, L, LEAF_W - 0.7, 0, 1.35 * kk); if (Math.abs(c.y - FLOOR) > 1.2) return null;
            const n0 = (a.x - b.x) * -(c.z - a.z) + (a.z - b.z) * (c.x - a.x) > 0; Object.assign(q.R, n0 ? a : b); Object.assign(q.L, n0 ? b : a); feet.x = c.x; feet.z = c.z; feet.yaw = Math.atan2((a.x + b.x) / 2 - c.x, (a.z + b.z) / 2 - c.z); return q;
          });
        }
      },
      cam(A) { return gateCam(gk, GOVA1 ? { d: 42, up: 10, ty: FLOOR + 8 } : TNU4 ? { d: 62, up: 14 } : { d: 40, up: 12 }); },   // ── tnufa ── (Gemini: a 20-amah gate looked like a house door; the child must be seen at its foot)
      ready(A) {
        A.bot = { hole: () => S(A, onLeaf(A.T, Q.leaves[1], 2.5, 2.3, 0)), pin: (i) => { const P = lp(A); return { x: P.x + P.R * 0.55, y: P.y + (i ? 1 : -1) * P.R * 0.55 }; }, right: () => actPt(A), left: () => leftPt(A), again: () => againPt(A), loupe: () => lp(A), edge: (i) => edgeScr(A, i), trestle: (i) => trestlePt(A, i), peg: () => S(A, V.peg.position), latch: () => latchPt(A), wedge: (w) => wedgePt(A, w), band: (leaf, w) => bandPt(A, leaf, w), edgeAt: (th) => { const P = pivotOf(gk, M.leaf), r = LEAF_W - 0.4; return S(A, { x: P.x + Math.cos(th) * r * (M.leaf ? -1 : 1), y: FLOOR + 9, z: P.z + Math.sin(th) * r * F.k }); } };
        A.hint = A.lv === 3 ? 'נוגעים בחור שבכנף' : 'נוגעים בציר: בדיקה';
      },
      claim(f, A) {
        if (!M || M.done) return null;
        const part = M.part, R = rightBtn(A), Lb = leftBtn(A), P = lp(A), f0 = LF();
        if (part === 'soot') {
          if (near(f, cupPt(A), 24)) { M.check(); A.snd('scrape'); V.rockT = 0.3; return 'tap'; }
          for (const s of [0, 1]) if (near(f, { x: P.x + (s ? 1 : -1) * (P.R - 12), y: P.y }, 16)) { M.rock(s); A.snd('stone'); V.rockT = 0.6; V.rockS = s; return 'tap'; }
          const dx = f.x - P.x, dy = f.y - P.y, r = Math.hypot(dx, dy);
          if (r < P.R - 30 && r > 26) { const s = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8; if (f0.black) { M.rub(s); A.snd('grind'); A.buzz(10); try { const Pv = pivotOf(gk, M.leaf); X.dust(Pv.x, FLOOR + 0.2, Pv.z, 5, 1.5); } catch (er) { /* */ } } else A.hint = 'קודם "בדיקה": הפיח יראה איפה לשפשף'; return 'tap'; }
          return null;
        }
        if (part === 'stone') { if (near(f, stoneWedgePt(A), 34)) { M.lockStone(); A.snd('wedge'); return 'tap'; } if (isLeft(f, A)) { f.data = { s0: f0.stone }; return 'slide'; } return null; }
        if (part === 'lift') return isLeft(f, A) ? null : 'lift';
        if (part === 'trestle') { for (let i = 0; i < 2; i++) { const p = trestlePt(A, i); if (near(f, p, 44) && V.trestles[M.leaf][i].visible) { V.trestles[M.leaf][i].visible = false; M.trestle(); A.snd('wood'); return 'tap'; } } return null; }
        if (part === 'peg') { if (near(f, S(A, V.peg.position), 44)) { M.pegOut(); A.snd('rope'); return 'tap'; } return null; }
        if (part === 'lower') { if (isLeft(f, A)) return null; f.data = { base: lowBase }; return 'lower'; }
        if (part === 'collar') {
          if (!f0.collar) {
            if (near(f, againPt(A), 24)) { M.again(); lowBase = 0; A.snd('rope'); return 'tap'; }
            if (near(f, collarPt(A), 44)) { if (!collarHalf) { collarHalf = true; A.snd('stone'); } else { M.collar(); A.snd('wedge'); } return 'tap'; }
            return null;
          }
          if (near(f, latchPt(A), 48)) { M.latch(); A.snd('wood'); return 'tap'; }
          return null;
        }
        if (part === 'swing' || part === 'wtune' || part === 'wtest') return claimSwing(f, A);
        if (part === 'band') {
          for (const leaf of [0, 1]) for (let w = 0; w < 3; w++) if (near(f, bandPt(A, leaf, w), 22)) { bandLeaf = leaf; wSel = w; A.snd('tap'); return 'tap'; }
          if (near(f, { x: P.x, y: P.y }, P.R - 10)) { M.bandDone(); A.snd('settle'); return 'tap'; }
          if (!isLeft(f, A)) return 'hammer';
          return null;
        }
        if (part === 'wicket') {
          const W = M.wicket, wp = S(A, onLeaf(A.T, Q.leaves[1], 2.5, 2.3, 0));
          if (!W.stood) { if (near(f, wp, 60)) { M.wStand(); A.snd('wood'); return 'tap'; } return null; }
          if (!W.up) { if (near(f, wickPt(A), 50)) { M.wLift(); A.snd('wood'); return 'tap'; } return null; }
          for (const i of [0, 1]) if (near(f, { x: P.x + P.R * 0.55, y: P.y + (i ? 1 : -1) * P.R * 0.55 }, 26)) { M.wPin(i); A.snd('tap'); return 'tap'; }
          return null;
        }
        return null;
      },
      move(f, A) {
        if (f.role === 'slide') M.slide(f.data.s0 + (f.x - f.x0) * TL.mmPerDp);
        else if (f.role === 'lift') M.lift(Math.max(0, f.y - f.y0));
        else if (f.role === 'lower') { const k = f.data.base + Math.max(0, f.y0 - f.y); if (k > lowBase) { lowBase = k; M.lower(lowBase); } }
        else if (f.role === 'hold') M.hold(Math.max(0, Math.min(SW.MAX, f.data.th0 + (f.y - f.y0) / HOLD_DP)));   // (the leaf comes toward the camera: the thumb pulls it down the screen)
      },
      up(f, A) {
        if (f.role === 'lift') { if (M.part === 'lift') { M.liftLet(); A.hint = 'מושכים עד שנתפס'; } }
        else if (f.role === 'hold') { const S0 = M.sw(), dp = Math.min(DP.slider, Math.max(0, way(f))); M.release(); if (dp > 24 && S0 && S0.stands() && (M.cur().short ? S0.th > 0.002 : S0.th > 0.12 && f.data.th0 > 0.05)) { M.push(dp); A.snd('swoosh'); } }   // ── bodkim ── (pulled back by its edge and let go: the leaf itself goes; the push had a place of its own on bare glass)
        else if (f.role === 'push') { const dp = Math.min(DP.slider, Math.max(0, way(f))); if (dp > 6) { M.push(dp); A.snd('swoosh'); } }
        else if (f.role === 'hammer') {
          const dp = Math.min(96, Math.max(0, f.y - f.y0)); if (dp < 12) return;
          if (M.part === 'band') M.bandWedge(bandLeaf, wSel, dp); else M.wedge(wSel, dp);
          A.snd('wedge'); A.buzz(18);
        }
      },
      frame(dt, A) {
        if (!M) return;
        M.step(dt);
        if (tip9.t > 0) tip9.t -= dt; for (const e of A.drain(M)) onEvent(e, A);
        // the leaves: hung ones stand on their stones and turn by the model; the one in work hangs by the lever
        for (let i = 0; i < 2; i++) {
          const L = Q.leaves[i], Lf = M.leaves[i];
          let y = 0;
          if (!Lf.latch) { y = 0.12; if (i === M.leaf) { if (M.part === 'lift' || M.part === 'trestle' || M.part === 'peg') y = 0.12 + 0.35 * Lf.lift; if (M.part === 'lower') y = 0.12 + 0.35 * (1 - Lf.low) * (Lf.liftCaught ? 1 : 0); if (M.part === 'collar') y = 0; } }
          L.g.position.y = FLOOR + y;
          L.setTheta(Lf.swing ? Lf.swing.th : 0);
          V.rings[i].visible = !!Lf.collar;
          V.stones[i].position.x = pivotOf(gk, i).x + (Lf.locked || Lf.latch ? 0 : Lf.stone * 0.006) * (i ? -1 : 1);
        }
        if (V.rockT > 0) { V.rockT -= dt; }
        const f0 = LF();
        V.lever.rotation.z = M.part === 'lift' ? -0.2 * f0.lift : M.part === 'lower' ? -0.2 * (1 - f0.low) : 0;
        V.peg.visible = !(f0.peg === false) || A.lv === 3 ? A.lv !== 3 : false;
        if (A.lv === 3 && V.wick) { const W = M.wicket; V.wick.visible = W.stood; if (W.stood) { const p = onLeaf(A.T, Q.leaves[1], 2.5, W.up ? 2.3 : 2.1, 0.05 * Q.leaves[1].k); V.wick.position.set(p.x, p.y, p.z); V.wick.rotation.y = Q.leaves[1].g.rotation.y; } }
        if (M.done && !A.sent) { A.sent = true; A.say(A.lv === 3 ? 'הפשפש נפתח, והכנף עומדת במקומה' : 'הכנפיים שטות ונעצרות במקום', 2600); A.snd('tier'); A.finish(M.result(), M.out()); }
        hintOf(A);
      },
      draw(g, A) {
        if (!M || M.done) return;
        const part = M.part, R = rightBtn(A), Lb = leftBtn(A), P = lp(A), f0 = LF();
        if (part === 'soot') { drawCup(A, P); const c = cupPt(A); A.disc(c.x, c.y, 22 + 2 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.text('בדיקה', c.x, c.y + P.R - 6, { px: 13 }); }
        if (part === 'stone') { drawStone(A, P); const w = stoneWedgePt(A); A.disc(w.x, w.y, 26 + 2 * Math.sin(A.t * 5), 'rgba(110,70,30,.85)', '#FFD24A', 3); A.text('◤', w.x, w.y, { px: 22, stroke: false }); }
        if (part === 'lift' || part === 'lower') { const p = S(A, V.lever.position); A.disc(p.x, p.y, 18 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); const h = A.has(part === 'lift' ? 'lift' : 'lower'); if (h) A.seg(p, h, 'rgba(255,235,190,.6)', 4); else A.text(part === 'lift' ? '⬇' : '⬆', R.x, R.y, { px: 40, stroke: false }); }
        if (part === 'trestle') for (let i = 0; i < 2; i++) if (V.trestles[M.leaf][i].visible) { const p = trestlePt(A, i); A.disc(p.x, p.y, 20 + 3 * Math.sin(A.t * 5 + i), null, '#FFD24A', 3); }
        if (part === 'peg') { const p = S(A, V.peg.position); A.disc(p.x, p.y, 20 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.hand(p.x, p.y); }
        if (part === 'collar') {
          if (!f0.collar) { const c = collarPt(A), g0 = againPt(A); drawCollar(A, P); A.disc(c.x, c.y, P.R * 0.5 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.hand(c.x, c.y); A.disc(g0.x, g0.y, 15, 'rgba(30,20,10,.6)', 'rgba(255,235,190,.8)', 2); A.text('↺', g0.x, g0.y, { px: 16, stroke: false }); }
          else { const p = latchPt(A); A.disc(p.x, p.y, 22 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.hand(p.x, p.y); }
        }
        if (part === 'swing' || part === 'wtune' || part === 'wtest') drawSwing(A, P);
        if (part === 'band') drawBand(A, P);
        if (part === 'wicket') drawWicket(A, P);
      },
      at() { if (!Q || !M) return null; return onLeaf(A0.T, Q.leaves[M.leaf], 2.5, 10, 0); },
      dbg() { return M ? { part: M.part, leaf: M.leaf, pts: M.pts, max: M.max, th: M.sw() ? +M.sw().th.toFixed(3) : null, L: LF() ? LF().L.map((v) => +v.toFixed(2)) : null, done: M.done } : {}; },
    };
    let A0 = null; const b0 = def.build; def.build = (A) => { A0 = A; b0(A); };
    const trestlePt = (A, i) => S(A, V.trestles[M.leaf][i].position);
    /** THE PARTS THE HANDS TOUCH (spec §0: "נוגעים בחלק שרואים"): the template's pivot in the cup (the check), the wedge by
     *  the stone, the collar on the axis' head, the wicket itself — no button in a corner */
    const cupPt = (A) => { const P = lp(A); return { x: P.x, y: P.y }; };
    const stoneWedgePt = (A) => { const P = lp(A); return { x: P.x + P.R * 0.6, y: P.y + P.R * 0.62 }; };
    // (the collar is at the leaf's top, under the screen's bar: it is worked in the loupe, the post's head seen close)
    const collarPt = (A) => { const P = lp(A); return { x: P.x, y: P.y }; };
    const againPt = (A) => { const P = lp(A); return { x: P.x - P.R * 0.72, y: P.y + P.R * 0.72 }; };
    const wickPt = (A) => (V.wick && V.wick.visible ? S(A, V.wick.position) : S(A, onLeaf(A.T, Q.leaves[1], 2.5, 2.3, 0)));
    function actPt(A) {
      const p = M.part;
      if (p === 'stone') return stoneWedgePt(A);
      if (p === 'collar') return LF().collar ? latchPt(A) : collarPt(A);
      if (p === 'wtune' || p === 'wicket') return wickPt(A);
      if (p === 'peg') return S(A, V.peg.position);
      return rightBtn(A);   // (a gesture on the right half: the lever's pull, the push's pull-back, the hammer)
    }
    function leftPt(A) { const p = M.part; if (p === 'soot') return cupPt(A); if (p === 'collar') return collarPt(A); return leftBtn(A); }
    const latchPt = (A) => S(A, { x: F.c + (M.leaf ? 5.6 : -5.6), y: FLOOR + 11, z: F.inn(1.2) });
    const wedgePt = (A, w) => { const P = lp(A), a = (WEDGE_DEG[w] * Math.PI) / 180; return { x: P.x + Math.cos(a) * P.R * 0.62 * (M.leaf ? -1 : 1), y: P.y - Math.sin(a) * P.R * 0.62 }; };
    const bandPt = (A, leaf, w) => { const L = leftBtn(A); return { x: L.x - 36 + w * 36 + (leaf ? 0 : 0), y: L.y - 70 + leaf * 58 }; };
    /** the leaf's angle under the left thumb: the thumb on the floor's plane at the edge's height, its angle round the pivot */
    function thetaAt(A, f) {
      const P = pivotOf(gk, M.leaf), q = A.onPlane(f.x, f.y, { x: P.x, y: FLOOR + 9, z: P.z }); if (!q) return null;
      const dx = (q.x - P.x) * (M.leaf ? -1 : 1), dz = (q.z - P.z) * F.k; return Math.max(0, Math.min(SW.MAX, Math.atan2(dz, dx)));
    }
    function claimSwing(f, A) {
      const P = lp(A), R = rightBtn(A);
      if (M.part === 'wtune' && near(f, wickPt(A), 44) && !A.has('hammer')) { M.wTuned(); A.snd('wood'); return 'tap'; }
      for (let w = 0; w < 3; w++) if (near(f, wedgePt(A, w), 28)) { wSel = w; if (M.part === 'wtest') { A.snd('tap'); return 'tap'; } M.wedge(w, 54); A.snd('wedge'); A.buzz(18); return 'tap'; }   // ── bodkim ── (a touch on a wedge is a blow on it: choosing it and then pulling a hammer elsewhere was never found)
      if (near(f, edgeScr(A, M.leaf), 70)) { const S0 = M.sw(); f.data = { th0: S0 ? S0.th : 0 }; M.hold(f.data.th0); return 'hold'; }
      if (Math.hypot(f.x - P.x, f.y - P.y) < P.R + 40 && M.part !== 'wtest') return 'hammer';
      if (isLeft(f, A)) return null;
      return M.part === 'wtune' ? 'hammer' : 'push';
    }
    // ── bodkim ── (25.12: what went wrong was written over within the same frame by the step's standing line, and the testers never read why)
    const tip9 = { t: 0, s: '', p: null };
    function onEvent(e, A) { const h0 = A.hint; A.hint = null; onEvent0(e, A); if (A.hint) { tip9.t = 2.8; tip9.s = A.hint; tip9.p = M.part; } else A.hint = h0; }
    function hintOf(A) { if (tip9.t > 0 && tip9.p === M.part) { A.hint = tip9.s; return; } hintOf0(A); }
    function onEvent0(e, A) {
      const k = e.k;
      if (k === 'check') A.snd('scrape');
      else if (k === 'pit') { A.hint = 'זה לא היה שחור: נשארה גומה באבן'; }
      else if (k === 'fitted') { A.snd('settle'); A.say('הכיפה יושבת בגומה בלי לנדנד', 1800); }
      else if (k === 'caught') { A.snd('rope'); A.buzz(20); }
      else if (k === 'dome') { A.snd('thud'); A.buzz(30); try { const P = pivotOf(gk, M.leaf); X.dust(P.x, FLOOR + 0.3, P.z, 10, 3); } catch (er) { /* */ } }
      else if (k === 'slideIn') A.snd('grind');
      else if (k === 'chip') { A.snd('crack'); }
      else if (k === 'free') { A.say('הכנף חופשית על צירה: עזבו אותה וראו לאן היא הולכת', 2600); }
      else if (k === 'wedge') A.snd('wedge');
      else if (k === 'met') { A.snd(e.grade === 'soft' ? 'wood' : e.grade === 'knock' ? 'thud' : 'crack'); A.buzz(e.grade === 'soft' ? 15 : 40); if (e.grade === 'slam') { try { X.shake(0.2, 0.3); } catch (er) { /* */ } } }
      else if (k === 'short') A.hint = 'הכנף נעצרה בדרך: דוחפים שוב';
      else if (k === 'nextLeaf') { A.say('הכנף הראשונה שטה. עכשיו השנייה', 2200); collarHalf = false; lowBase = 0; wSel = 0; }
      else if (k === 'band') A.say('שתי הכנפיים סגורות: הביטו בפס האור שביניהן', 2600);
      else if (k === 'settled') A.say('החבק שקע מעט: טריז אחד, ודחיפה', 2400);
    }
    function hintOf0(A) {
      const f0 = LF(), p = M.part;
      if (p === 'soot') A.hint = f0.black ? (f0.black.every(Boolean) ? 'לוחצים על השפה, צד וצד' : 'משפשפים את השחור') : 'נוגעים בציר: בדיקה';
      else if (p === 'stone') A.hint = 'הצל באמצע הגומה, ואז הטריז';
      else if (p === 'lift') A.hint = 'מושכים את המנוף למטה';
      else if (p === 'trestle') A.hint = 'מוציאים את החמורים';
      else if (p === 'peg') A.hint = 'מוציאים את היתד';
      else if (p === 'lower') A.hint = 'מעלים לאט, הכנף יורדת';
      else if (p === 'collar') A.hint = f0.collar ? 'נוגעים בתפס המסגרת' : 'חצי חבק, ונגיעה סוגרת';
      else if (p === 'swing' && M.sw() && M.sw().th < 0.05) A.hint = 'פותחים אותה בשפתה';
      else if (p === 'swing') { const S0 = M.sw(); A.hint = S0 && S0.stands() && !S0.held && Math.abs(S0.w) > 0.03 ? 'הכנף נסגרת לאט. מחכים' : S0 && S0.stands() ? 'מושכים את שפת הכנף אחורה ועוזבים' : 'הכנף נסחפת: מקישים על הטריז המסומן'; }
      else if (p === 'band') A.hint = 'טריזים עד שהפס ישר';
      else if (p === 'wicket') { const W = M.wicket; A.hint = !W.stood ? 'נוגעים בחור שבכנף' : !W.up ? 'מרימים על הפינים' : 'הפין שבצד הרחב'; }
      else if (p === 'wtune') A.hint = 'טריז, ואז נוגעים בפשפש';
      else if (p === 'wtest') A.hint = 'דחיפה אחת אל המעצור';
    }
    function drawCup(A, P) {
      const f0 = LF();
      loupe(A, P.x, P.y, P.R, (g) => {
        g.fillStyle = '#CDBE98'; g.fillRect(-P.R, -P.R, 2 * P.R, 2 * P.R);
        for (let s = 0; s < 8; s++) {
          const a0 = ((s - 0.5) * Math.PI) / 4, a1 = ((s + 0.5) * Math.PI) / 4, black = f0.black && f0.black[s], pit = f0.pits.includes(s);
          g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, P.R - 24, a0, a1); g.closePath(); g.fillStyle = black ? '#1E1A16' : pit ? '#8C7A5A' : '#B9A880'; g.fill(); g.strokeStyle = 'rgba(80,60,30,.3)'; g.lineWidth = 1; g.stroke();
        }
        g.beginPath(); g.arc(0, 0, 18, 0, Math.PI * 2); g.fillStyle = '#9A8A68'; g.fill();
        if (V.rockT > 0) { g.rotate(Math.sin(A.t * 30) * 0.03); }
      });
      for (const s of [0, 1]) { const p = { x: P.x + (s ? 1 : -1) * (P.R - 12), y: P.y }; A.disc(p.x, p.y, 12, f0.rock && f0.rock[s] ? (f0.rock[s] === 'still' ? 'rgba(120,200,120,.5)' : 'rgba(220,120,60,.5)') : null, '#FFD24A', 2); }
    }
    function drawCollar(A, P) {
      loupe(A, P.x, P.y, P.R, (g) => {
        g.fillStyle = '#6E5A40'; g.fillRect(-P.R, -P.R, 2 * P.R, 2 * P.R);   // the head beam's underside
        g.beginPath(); g.arc(0, 0, P.R * 0.3, 0, Math.PI * 2); g.fillStyle = '#9A6B2F'; g.fill();   // the post's head
        g.lineWidth = 12; g.strokeStyle = '#B87333';   // the bronze collar: one half placed, then closed
        if (collarHalf) { g.beginPath(); g.arc(0, 0, P.R * 0.42, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); }
        else { g.setLineDash([6, 6]); g.strokeStyle = 'rgba(255,210,74,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, P.R * 0.42, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
      });
    }
    function drawStone(A, P) {
      const f0 = LF();
      loupe(A, P.x, P.y, P.R, (g) => {
        g.fillStyle = '#B7A684'; g.fillRect(-P.R, -P.R, 2 * P.R, 2 * P.R);
        g.fillStyle = '#8C7E66'; g.fillRect(-P.R, -22, 2 * P.R, 44);   // the groove
        const x = f0.stone * 1.5; g.beginPath(); g.arc(x, 0, 30, 0, Math.PI * 2); g.fillStyle = '#D8C9A6'; g.fill(); g.beginPath(); g.arc(x, 0, 14, 0, Math.PI * 2); g.fillStyle = '#6A5A40'; g.fill();
        g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();   // the dome's shadow
      });
    }
    function drawSwing(A, P) {
      const S0 = M.sw(), R = rightBtn(A); if (!S0) return;
      loupe(A, P.x, P.y, P.R, (g) => {
        g.fillStyle = '#7A6A50'; g.fillRect(-P.R, -P.R, 2 * P.R, 2 * P.R);
        g.beginPath(); g.arc(0, 0, P.R * 0.48, 0, Math.PI * 2); g.fillStyle = '#9A6B2F'; g.fill();
        // the axis' head inside the collar: where the tilt carried it (the material: the gap round it)
        // (round 1 of the review: the head's offset must be read at a glance: a wide gap, an arrow from the middle, and a green
        //  ring when the tilt is under the standing friction: "the leaf stands" is the dead zone the child aims for)
        const L = S0.L, mm = Math.hypot(L[0], L[1]), k = Math.min(P.R * 0.045, (P.R * 0.2) / Math.max(1, mm)), hx = L[0] * k * (M.leaf ? -1 : 1), hy = -L[1] * k, ok = S0.stands();
        g.beginPath(); g.arc(0, 0, P.R * 0.42, 0, Math.PI * 2); g.fillStyle = '#1A140C'; g.fill();
        g.beginPath(); g.arc(0, 0, P.R * 0.42 * (2 / 6), 0, Math.PI * 2); g.strokeStyle = ok ? 'rgba(120,220,120,.9)' : 'rgba(120,220,120,.35)'; g.lineWidth = 2; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
        g.beginPath(); g.arc(hx, hy, P.R * 0.22, 0, Math.PI * 2); g.fillStyle = '#5C3B1E'; g.fill();
        if (!ok) { g.strokeStyle = '#FF9A3A'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(hx * 1.6, hy * 1.6); g.stroke(); }
        else { g.strokeStyle = 'rgba(120,220,120,.95)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, P.R * 0.46, 0, Math.PI * 2); g.stroke(); }
        for (let w = 0; w < 3; w++) { const a = (WEDGE_DEG[w] * Math.PI) / 180; g.save(); g.translate(Math.cos(a) * P.R * 0.62 * (M.leaf ? -1 : 1), -Math.sin(a) * P.R * 0.62); g.rotate(-a); g.fillStyle = w === wSel ? '#E8B060' : '#8A5A2E'; g.fillRect(-10, -8, 20, 16); g.restore(); }
      });
      const e = edgeScr(A, M.leaf); A.disc(e.x, e.y, 22 + 2 * Math.sin(A.t * 4), null, 'rgba(255,235,190,.7)', 2);
      if (M.part !== 'wtest' && !S0.stands()) { let b9 = 0, m9 = 1e9; for (let w = 0; w < 3; w++) { const a9 = ((SW.WEDGES[w] + 180) * Math.PI) / 180, m1 = Math.hypot(S0.L[0] + Math.cos(a9) * 2, S0.L[1] + Math.sin(a9) * 2); if (m1 < m9) { m9 = m1; b9 = w; } } const p9 = wedgePt(A, b9); A.disc(p9.x, p9.y, 19 + 3 * Math.sin(A.t * 6), null, '#FFD24A', 3); A.hand(p9.x, p9.y); } else if (!A.has('hold') && !A.has('push') && M.part !== 'wtune' && Math.abs(S0.w) < 0.03) { const k9 = (A.t * 0.7) % 1; A.text('⬇', e.x, e.y + 40, { px: 26, stroke: false }); A.hand(e.x, e.y + 60 * k9); }   // ── bodkim ──
      const h = A.has('push'); if (h) { A.seg({ x: h.x0, y: h.y0 }, h, 'rgba(255,235,190,.8)', 5); A.disc(h.x0, h.y0, 10, '#FFD24A'); }
      const hm = A.has('hammer'); if (hm) A.text('🔨', hm.x, hm.y - DP.lift * 0.5, { px: 34, stroke: false });
      if (M.part === 'wtune') { const w = wickPt(A); A.disc(w.x, w.y, 24 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.text('✓', w.x, w.y - 34, { px: 18 }); }
    }
    function drawBand(A, P) {
      const d = M.bandNow();
      loupe(A, P.x, P.y, P.R, (g) => {
        g.fillStyle = '#FFF2C0'; g.fillRect(-P.R, -P.R, 2 * P.R, 2 * P.R);
        const top = 6 + d * 4, foot = 6 - d * 4;   // (8 dp per mm across the band: half to each side)
        g.fillStyle = '#A8743E'; g.beginPath(); g.moveTo(-P.R, -P.R); g.lineTo(-top, -P.R); g.lineTo(-foot, P.R); g.lineTo(-P.R, P.R); g.fill();
        g.beginPath(); g.moveTo(P.R, -P.R); g.lineTo(top, -P.R); g.lineTo(foot, P.R); g.lineTo(P.R, P.R); g.fill();
      });
      for (const leaf of [0, 1]) for (let w = 0; w < 3; w++) { const p = bandPt(A, leaf, w); A.disc(p.x, p.y, 15, leaf === bandLeaf && w === wSel ? '#E8B060' : 'rgba(30,20,10,.6)', 'rgba(255,235,190,.8)', 2); }
      A.text('מערבית', bandPt(A, 0, 1).x, bandPt(A, 0, 1).y - 24, { px: 12 }); A.text('מזרחית', bandPt(A, 1, 1).x, bandPt(A, 1, 1).y - 24, { px: 12 });
    }
    function drawWicket(A, P) {
      const W = M.wicket, R = rightBtn(A);
      if (!W.stood) { const p = S(A, onLeaf(A.T, Q.leaves[1], 2.5, 2.3, 0)); A.disc(p.x, p.y, 26 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.hand(p.x, p.y); return; }
      if (!W.up) { const w = wickPt(A); A.disc(w.x, w.y, 26 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.text('⬆', w.x, w.y - 36, { px: 20 }); A.hand(w.x, w.y); return; }
      const L = M.wLine();
      loupe(A, P.x, P.y, P.R, (g) => {
        g.fillStyle = '#A8743E'; g.fillRect(-P.R, -P.R, 2 * P.R, 2 * P.R);
        g.fillStyle = '#FFF2C0'; const a = 3 + Math.max(0, L.top) * 2.5, b = 3 + Math.max(0, -L.top) * 2.5, c = 3 + Math.max(0, L.foot) * 2.5, d = 3 + Math.max(0, -L.foot) * 2.5;
        g.beginPath(); g.moveTo(-40 - b, -60 - a); g.lineTo(40 + a, -60 - a); g.lineTo(40 + c, 60 + d); g.lineTo(-40 - d, 60 + d); g.closePath(); g.fill();
        g.fillStyle = '#C8955A'; g.fillRect(-40, -60, 80, 120);
      });
      for (const i of [0, 1]) A.disc(P.x + P.R * 0.55, P.y + (i ? 1 : -1) * P.R * 0.55, 13, 'rgba(70,60,50,.8)', '#FFD24A', 2);
    }
    void mag; void FLOOR;
    def.tnuDelivery = true;   // ── tnufa ── (Gemini stage 4: the wing comes from the carpenters' yard on rollers, then is hung)
    return act4(m, X, def);
  },
};
