/* ── build 144 ── h144/act-bariach.js — minigame 3 "הבריח והמפתח" in the world (spec nusach 7 §3.3; the rules: m-bariach.js).
 * The gate's two leaves are shut (a leaf may stand a finger open). The beam's axis 0.7 amah off the wall: the bracket west, the pin
 * house on the west leaf, the loop on the east one, the pocket east.
 *  · THE PIN HOUSE: LEFT moves it up and down; the close look is the sight through its passage to the pocket's mouth; RIGHT pegs it.
 *  · THE BEAM: LEFT raises its head up the guide; RIGHT slides it east. An ajar leaf stops it: LEFT presses that leaf's edge.
 *  · THE KEY: LEFT stands the soft plate, RIGHT presses (each pin's shoulder leaves a line); LEFT puts a peg from the tray in a hole
 *    (seen against its black line), RIGHT sets it. The trial: LEFT pushes the key in and up, RIGHT pulls the beam.
 *  · ONE LOCKING, THEN THE GATE OPENS: each step at its place, one at a time.
 *  · LEVEL C (Beit HaMoked): the wicket's lock built from the soot alone, tried by what it does; the slab, the keys on its chain, and the
 *    order of Middot 1:9 / Tamid 1:3. */
import { OR } from '../olam/tnu-or.js';
import { makeBariach, BR } from './m-bariach.js';
import { act4, gateInAct, gateCam, standAt, gateOfWork, onLeaf, isLeft, loupe, loupeAt, rightBtn, leftBtn, near, onGlass, S, FLOOR, frameOf, mats } from './act4.js';
import { W4 } from './world4.js';
import { HERO_K } from '../dmuyot/gova.js';   // ── bamai ──
import { ambientDmut } from '../dmuyot/index.js';

const LENS = [3, 4, 5, 6, 7];
const TL_LBL = { cover: 'סוגרים את המכסה', keyUp: 'המפתח פנימה ולמעלה', boltIn: 'הנגר פנימה', keyOut: 'המפתח החוצה', pull: 'מושכים: נעול' };
const OP_LBL = { keyUp: 'המפתח פנימה ולמעלה', boltOut: 'הנגר יוצא', leafA: 'דוחפים את הכנף המערבית', leafB: 'דוחפים את המזרחית', hook: 'המפתח על הוו' };
const SQ_LBL = { ring: 'מגביהים בטבעת', take: 'נוטלים את המפתח', wopen: 'פותחים את הפשפש', wlock: 'נועלים אותו', back: 'המפתח לשלשלת', down: 'הטבלה למקומה' };
export const BARIACH_ACT = {
  icon: '🔑', title: 'הבריח והמפתח',
  walkLine: (m) => (m && m.lv === 3 ? 'אל בית המוקד: המנעול של הפשפש, והטבלה' : 'אל השער: נגר, מנעול ומפתח'),
  stand(m, X) { const gk = gateOfWork(m, X); return standAt(gk, 9, -3); },
  prepare() {},
  make: (m, X) => {
    let M = null, Q = null, gk = 'korban', F = null, hole = 0, keyK = 0;
    const V = {};
    const st = X.M && X.M.st, seed = ((st && st.seed) | 0) + ((st && st.visits.bariach) | 0) * 29 + 5;
    const def = {
      kohen: HERO_K < 1 && m.lv !== 3,   // ── bamai-2 ── (he is seen: his hands do the work)
      build(A) {
        gk = gateOfWork(m, X); F = frameOf(gk);
        const R0 = (seed * 9301 + 49297) % 233280 / 233280;
        M = makeBariach({ lv: A.lv, seed, ajar: A.lv === 3 ? [false, false] : [R0 < 0.5, R0 >= 0.5 && A.lv === 2], keys: 6 }); A.model = M;
        Q = gateInAct(A, gk, { ghost: false });
        const Ms = mats(A.T);
        for (const L of Q.leaves) { for (const r of L.pegs) for (const p of r) p.visible = true; if (L.loop) L.loop.visible = true; }
        if (A.lv === 3) Q.leaves[1].wicket.visible = true;
        if (OR) {
          // (each end of the beam rests on a stone bracket out of the wall, held by iron straps: the passage of the beam is seen, not a blank cube)
          const iron = new A.T.MeshStandardMaterial({ color: '#3A3632', roughness: 0.55, metalness: 0.5 }), dark = new A.T.MeshStandardMaterial({ color: '#2A2018', roughness: 1 });
          const y = FLOOR + 3, zw = F.zb - F.k * 0.42;   // the wall's side
          const holder = (x, lid) => {
            const b = A.box(1.5, 0.5, 1.1, Ms.stone, x, y - 0.56, F.zb);
            A.box(1.1, 0.35, 0.7, Ms.stone, x, y - 0.95, F.zb - F.k * 0.2);
            A.box(1.5, 0.66, 0.2, dark, x, y, zw);
            if (lid) A.box(1.5, 0.4, 1.1, Ms.stone, x, y + 0.52, F.zb);
            for (const d of [-0.42, 0.42]) { A.box(0.16, lid ? 1.5 : 1.0, 0.07, iron, x + d, y - (lid ? 0.02 : 0.27), F.zb + F.k * 0.58); if (!lid) A.box(0.16, 0.07, 1.0, iron, x + d, y - 0.3, F.zb + F.k * 0.08); }
            return b;
          };
          V.bracket = holder(F.c - 6, false); V.pocket = holder(F.c + 6, true);
        } else {
          V.bracket = A.box(1.4, 1.8, 1.1, Ms.stone, F.c - 6, FLOOR + 3, F.zb);
          V.pocket = A.box(1.6, 1.8, 1.1, Ms.stone, F.c + 6, FLOOR + 3, F.zb);
        }
        V.beam = A.box(13, 0.55, 0.55, Ms.cedarD, 0, 0, 0);
        V.slab = A.box(2.4, 0.3, 2.4, Ms.marble, W4.slab[0], FLOOR + 0.15, W4.slab[1]); V.slab.visible = false;
        // ── bamai-2 ── (one man on each leaf, both palms on it: they hold the gate shut while the boy bolts it)
        if (HERO_K < 1 && A.lv !== 3) for (const [i, id] of [[0, 'banai-chason'], [1, 'uman-bniya']]) {
          const sd = i ? 1 : -1, x = F.c + sd * 4.1, g = new A.T.Group(), v = (dx, y) => new A.T.Vector3(x + dx, y, F.zb - F.k * 0.38), R = v(-0.42 * -F.k, FLOOR + 2.15), L = v(0.42 * -F.k, FLOOR + 2.15 + 0.1 * i), H = { R, L, palm: true };
          g.position.set(x, FLOOR, F.zb + F.k * 0.9); g.rotation.y = Math.atan2(0, -F.k); g.userData.own7 = true; g.userData.dmutAct = 'idle'; g.userData.dmutReach = () => (M.part === 'open' || M.done ? null : H); A.G.add(g); ambientDmut(g, id, 3.5);
        }
        A.stand = { x: F.c, z: F.inn(9) };
      },
      cam(A) { return gateCam(gk, HERO_K < 1 ? { d: 17, up: 6, ty: FLOOR + 3.4 } : { d: 22, up: 7, ty: FLOOR + 4 }); },
      ready(A) { A.bot = { right: () => actPt(A), left: () => (M.part === 'soot' ? housePt(A) : leftBtn(A)), edge: (i) => edgePt(A, i), lens: (L) => lenPt(A, L), hole: (i) => holePt(A, i), step: () => stepPt(A), seq: (w) => seqPt(A, w) }; },
      claim(f, A) {
        if (!M || M.done) return null;
        const p = M.part, R = rightBtn(A), Lb = leftBtn(A);
        if (p === 'box') { if (near(f, housePt(A), 44)) { M.boxPeg(); A.snd('wedge'); return 'tap'; } if (isLeft(f, A)) { f.data = { y0: M.box.y }; return 'boxy'; } return null; }
        if (p === 'head') { if (isLeft(f, A)) return 'head'; if (near(f, housePt(A), 44) && M.box.rub) { M.boxAgain(); return 'tap'; } return null; }
        if (p === 'slide') { for (const i of [0, 1]) if (M.ajar[i] && near(f, edgePt(A, i), 70)) { M.press(i); A.snd('wood'); return 'tap'; } f.data = { last: 0 }; return 'slide'; }   // (either hand: a drag begun on the beam's west end did nothing)
        if (p === 'soot') { if (!M.plate && near(f, housePt(A), 48)) { M.plateIn(); A.snd('stone'); return 'tap'; } if (M.plate && near(f, housePt(A), 48)) { M.pressPlate(); A.snd('thud'); return 'tap'; } return null; }
        if (p === 'key' || (p === 'trial' && !A.has('key'))) {
          // (a hole touched in the trial takes that peg out again: back to the key's board; the tray only while the board is open)
          for (let i = 0; i < M.n; i++) if (near(f, holePt(A, i), 30)) { if (p === 'key' && i === hole && M.pegs[i] != null && !M.set[i]) { M.setPeg(i); A.snd('wedge'); const nx = M.set.findIndex((s, k) => !s && M.pegs[k] == null); if (nx >= 0) hole = nx; return 'tap'; } hole = i; if (p === 'trial') M.place(i, M.pegs[i]); A.snd('tap'); return 'tap'; }
          if (p === 'key') { const L = LENS.reduce((b, q) => (Math.hypot(f.x - lenPt(A, q).x, f.y - lenPt(A, q).y) < Math.hypot(f.x - lenPt(A, b).x, f.y - lenPt(A, b).y) ? q : b), LENS[0]); if (near(f, { x: lenPt(A, L).x, y: lenPt(A, L).y - 8 }, 34)) { M.place(hole, L); A.snd('wood'); return 'tap'; } }
          if (p === 'trial') {
            if (A.lv === 3 && near(f, housePt(A), 48)) { M.wtry(); A.snd('tap'); return 'tap'; }
            if (A.lv !== 3 && near(f, beamPt(A), 40)) { M.pullBolt(); A.snd('wood'); return 'tap'; }
            f.data = { k0: keyK }; return 'key';   // (the key is lifted from anywhere: only the left half answered, and nobody knew)
          }
          return null;
        }
        if (p === 'trial') { if (near(f, beamPt(A), 44)) { M.pullBolt(); A.snd('wood'); return 'tap'; } return null; }
        if (p === 'tlock' || p === 'open' || p === 'seq') { if (near(f, stepPt(A), 56)) return 'step'; if (p === 'seq') for (const w of Object.keys(SQ_LBL)) if (near(f, seqPt(A, w), 30)) { M.order(w); A.snd('tap'); return 'tap'; } return null; }
        if (p === 'slab') { if (near(f, slabPt(A), 44)) { M.slabDown(); A.snd('stone'); return 'tap'; } if (isLeft(f, A)) { f.data = { x0: M.slab.x }; return 'slabx'; } return null; }
        if (p === 'hang') { if (near(f, chainPt(A), 44)) { M.hangKey(); A.snd('tap'); return 'tap'; } return null; }
        return null;
      },
      move(f, A) {
        if (f.role === 'boxy') M.boxY(f.data.y0 + (f.y - f.y0));
        else if (f.role === 'head') M.headUp((f.y0 - f.y) / 120);
        else if (f.role === 'slide') { const dp = Math.max(0, f.x - f.x0) * (F.k > 0 ? 1 : 1); const d = dp - f.data.last; if (d > 0) M.slide(d); f.data.last = Math.max(f.data.last, dp); }
        else if (f.role === 'key') { keyK = Math.max(0, Math.min(1, (f.data.k0 || 0) + (f.y0 - f.y) / 70)); M.keyIn(keyK); }
        else if (f.role === 'slabx') M.slabX(f.data.x0 + (f.x - f.x0));
      },
      up(f, A) {
        if (f.role === 'slide') M.slideEnd();
        else if (f.role === 'key' && M.part !== 'trial') keyK = 0;
        else if (f.role === 'step') {
          if (M.part === 'tlock') { M.tlock(M.tlockStep()); A.snd('wood'); }
          else if (M.part === 'open') { M.open(M.openStep()); A.snd('wood'); }
        }
      },
      frame(dt, A) {
        if (!M) return;
        if (flagT > 0) flagT -= dt;
        if (redo9) { if (redo9.t > 0 && (redo9.t -= dt) <= 0 && M.part === 'trial') { hole = redo9.i; keyK = 0; M.place(hole, M.pegs[hole]); } if (redo9.t <= 0 && M.pegs[redo9.i] !== redo9.L) redo9 = null; }
        if (tip9.t > 0) tip9.t -= dt; for (const e of A.drain(M)) onEvent(e, A);
        // the leaves: shut, a finger open where ajar; opened at the end
        const op = M.part === 'open' ? M.seq : M.done && A.lv !== 3 ? 5 : 0;
        for (const i of [0, 1]) { const L = Q.leaves[i], tgt = (op >= 3 && i === 0) || (op >= 4 && i === 1) ? 1.45 : M.ajar[i] ? 0.06 : 0; L.th0 = (L.th0 || 0) + (tgt - (L.th0 || 0)) * Math.min(1, dt * 2.5); L.setTheta(L.th0); if (L.house) { L.house.visible = true; L.house.position.y = 3 + (M.box.set ? 0 : -M.box.y * 0.02); } }
        // the beam: lying on the guide, its head up, sliding east through the stations
        const B = M.bolt, out = M.part === 'open' && M.seq >= 2;
        const x = F.c - 6 - 6.5 + 13 * B.x * (out ? 0 : 1) + (B.head < 1 && B.x === 0 ? -1 : 0), y = FLOOR + (B.head >= 1 && !out ? 3 : 0.3 + 2.7 * B.head);
        V.beam.position.set(x + (B.x > 0 && !out ? 0 : 0), y, F.zb + (B.head >= 1 && !out ? 0 : F.k * 0.3)); V.beam.rotation.z = B.head > 0 && B.head < 1 ? 0.2 * B.head : 0;
        // ── bamai-2 ── (the bolt slid home by itself behind a man with hanging arms: now he pushes it, and walks after it)
        if (HERO_K < 1 && A.X && A.X.hands && A.lv !== 3) {
          if (!A.hands7) { A.hands7 = 1; const b = V.beam.position, P = { x: 0, z: 0, yaw: 0 }, q = { R: { x: 0, y: 0, z: 0 }, L: { x: 0, y: 0, z: 0 }, axis: { x: 1, y: 0, z: 0 }, feet: P };
            A.X.hands(() => {
              if (M.done || !b) return null; const p = M.part, on = p === 'slide' || p === 'head' || p === 'tlock' || p === 'open' || p === 'trial';
              if (!on) {   // (the pin house and its key: he stands beside it, his hands under it, not before it)
                const h = Q && Q.leaves[0] && Q.leaves[0].house; if (!h || !h.visible) return null; h.updateWorldMatrix(true, false); const e = h.matrixWorld.elements, hx = e[12], hy = e[13], hz = e[14] + F.k * 0.3;
                q.R.x = hx - 0.15 + 0.4 * F.k; q.L.x = hx - 0.15 - 0.4 * F.k; q.R.y = q.L.y = hy - 0.62; q.R.z = q.L.z = hz; P.x = hx - 1.5; P.z = F.zb + F.k * 1.35; P.yaw = Math.atan2(1.15, -F.k * 0.9); return q;
              }
              const xt = p === 'head' ? b.x - 1.2 : b.x - 5.2, side = F.zb + F.k * 0.3; q.R.x = xt + 0.45 * F.k; q.L.x = xt - 0.45 * F.k; q.R.y = q.L.y = b.y + (p === 'head' ? -0.1 : 0.2); q.R.z = q.L.z = side;
              P.x = xt - 0.35; P.z = F.zb + F.k * 1.15; P.yaw = Math.atan2(0.5, -F.k); return q; });
          }
        }
        if (A.lv === 3) { V.beam.visible = false; V.slab.visible = M.slab.set || M.part === 'slab'; V.slab.position.x = W4.slab[0] + (M.slab.set ? 0 : M.slab.x * 0.03); V.slab.position.y = FLOOR + 0.15 + (M.slab.set ? 0 : 0.6); }
        if (M.done && !A.sent) { A.sent = true; A.say(A.lv === 3 ? 'המפתחות בשלשלת, והטבלה במקומה' : 'השער נפתח במפתח שבניתם', 2600); A.snd('tier'); A.finish(M.result(), M.out()); }
        hintOf(A);
      },
      draw(g, A) {
        if (!M || M.done) return;
        const p = M.part, R = rightBtn(A), Lb = leftBtn(A), P = lpB(A);
        if (p === 'box') { drawSight(A, P); const h = housePt(A); A.disc(h.x, h.y, 24 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.text('🔨', h.x, h.y - 36, { px: 20, stroke: false }); }
        if (p === 'head') { const h = S(A, V.beam.position); A.disc(h.x - 40, h.y, 18 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.text('⬆', Lb.x, Lb.y, { px: 36, stroke: false }); if (M.box.rub) { const q = housePt(A); A.disc(q.x, q.y, 20, 'rgba(30,20,10,.6)', 'rgba(255,235,190,.8)', 2); A.text('↺', q.x, q.y, { px: 18, stroke: false }); } }
        if (p === 'slide') { const b = beamPt(A); A.text('➡', b.x + 40, b.y - 26, { px: 30, stroke: false }); if (!A.has('slide') && M.bolt.stuck == null) A.hand(b.x + 90 * ((A.t * 0.7) % 1), b.y); for (const i of [0, 1]) if (M.ajar[i] && M.bolt.stuck === i) { const e = edgePt(A, i); A.disc(e.x, e.y, 26 + 3 * Math.sin(A.t * 6), null, '#FFD24A', 3); A.hand(e.x, e.y); } }
        if (p === 'soot') { const h = housePt(A); A.disc(h.x, h.y, 24 + 3 * Math.sin(A.t * 5), M.plate ? 'rgba(60,50,40,.6)' : null, '#FFD24A', 3); A.text(M.plate ? '✋' : '▭', h.x, h.y - 36, { px: 20, stroke: false }); A.hand(h.x, h.y); }
        if (p === 'key' || p === 'trial') drawKey(A, P);
        if (p === 'tlock' || p === 'open') { const s = stepPt(A), w = p === 'tlock' ? TL_LBL[M.tlockStep()] : OP_LBL[M.openStep()]; A.disc(s.x, s.y, 24 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.hand(s.x, s.y); A.text(w || '', s.x, s.y - 38, { px: 14 }); }
        if (p === 'slab') { const q = slabPt(A); A.disc(q.x, q.y, 26 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.text('⬇', q.x, q.y - 36, { px: 20, stroke: false }); A.text('↔', Lb.x, Lb.y, { px: 36, stroke: false }); }
        if (p === 'hang') { const q = chainPt(A), sp = slabPt(A); A.seg(q, sp, 'rgba(200,190,170,.8)', 2); A.disc(q.x, q.y, 22 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.text('🗝 ' + Math.max(0, M.keys + 1 - M.hung), q.x, q.y - 34, { px: 16 }); }
        if (p === 'seq') for (const w of Object.keys(SQ_LBL)) { const q = seqPt(A, w); A.button(q.x, q.y, 26, '•', { label: SQ_LBL[w], px: 18 }); }
      },
      at() { return Q ? onLeaf(A0.T, Q.leaves[0], 3.5, 3, 0) : null; },
      dbg() { return M ? { part: M.part, pts: M.pts, x: +M.bolt.x.toFixed(3), ajar: M.ajar.slice(), sh: M.sh.slice(), pegs: M.pegs.slice(), seq: M.seq, done: M.done } : {}; },
    };
    let A0 = null; const b0 = def.build; def.build = (A) => { A0 = A; b0(A); };
    const edgePt = (A, i) => onGlass(A, S(A, onLeaf(A.T, Q.leaves[i], 4.6, 6, 0)), 196);   // ── bodkim ── (it lay under the goal's bar)
    const lenPt = (A, L) => { const Lb = leftBtn(A); return { x: Lb.x - 50 + LENS.indexOf(L) * 34, y: Lb.y + 20 }; };
    const holePt = (A, i) => { const P = lpB(A); return { x: P.x - 30 + i * 30 - (M.n - 1) * 15 + 30, y: P.y + P.R + 30 }; };
    /** THE PARTS THE HANDS TOUCH (spec §0: "נוגעים בחלק שרואים"): the pin house on the west leaf (its pegs, the soft plate,
     *  the key's hole), the beam (pulled, pushed in and out), the leaves' edges, the marble slab and its chain */
    /** the loupe on the side away from the pin house (the house is what the hand touches) */
    const lpB = (A) => (Q ? loupeAt(A, housePt(A).x > A.W / 2 ? -1 : 1) : loupeAt(A, 0));
    const housePt = (A) => { const L = Q.leaves[0]; if (L.house) { const v = new A.T.Vector3(); L.house.getWorldPosition(v); return onGlass(A, S(A, v), 168); } return S(A, onLeaf(A.T, L, 3.5, 3, 0)); };
    const beamPt = (A) => onGlass(A, S(A, V.beam.position)); const keyUp9 = () => M.key.in && M.key.res && M.key.lift >= M.key.res.lift * 0.98;   // ── bodkim ──
    const slabPt = (A) => S(A, V.slab.position);
    const chainPt = (A) => { const q = slabPt(A); return { x: q.x, y: q.y - 70 }; };
    const STEP_AT = { cover: 'house', keyUp: 'house', keyOut: 'house', hook: 'house', boltIn: 'beam', boltOut: 'beam', pull: 'beam', leafA: 'e0', leafB: 'e1' };
    const stepPt = (A) => { const w = STEP_AT[M.part === 'tlock' ? M.tlockStep() : M.openStep()]; return w === 'beam' ? beamPt(A) : w === 'e0' ? edgePt(A, 0) : w === 'e1' ? edgePt(A, 1) : housePt(A); };
    function actPt(A) {
      const p = M.part;
      if (p === 'box' || p === 'head' || p === 'soot') return housePt(A);
      if (p === 'key') return holePt(A, hole);
      if (p === 'trial') return A.lv === 3 ? housePt(A) : beamPt(A);
      if (p === 'tlock' || p === 'open') return stepPt(A);
      if (p === 'slab') return slabPt(A);
      if (p === 'hang') return chainPt(A);
      return rightBtn(A);
    }
    const seqPt = (A, w) => { const i = Object.keys(SQ_LBL).indexOf(w), n = 6; return { x: A.W / 2 + (i - (n - 1) / 2) * Math.min(96, A.W / 7), y: A.H - 70 }; };
    const redo = (w) => { const i = w.findIndex(Boolean); if (i >= 0) redo9 = { i, L: M.pegs[i], t: 1.1 }; };
    let flag = null, flagT = 0;
    let redo9 = null;   // ── bodkim ── { i, L, t }: a wrong peg opens the tray again by itself (it had to be guessed that its hole is touched)
    // ── bodkim ── (25.12: what went wrong was written over within the same frame by the step's standing line, and the testers never read why)
    const tip9 = { t: 0, s: '', p: null };
    function onEvent(e, A) { const h0 = A.hint; A.hint = null; onEvent0(e, A); if (A.hint) { tip9.t = 2.8; tip9.s = A.hint; tip9.p = M.part; } else A.hint = h0; }
    function hintOf(A) { if (tip9.t > 0 && tip9.p === M.part) { A.hint = tip9.s; return; } hintOf0(A); }
    function onEvent0(e, A) {
      const k = e.k;
      if (k === 'keyLong' && e.which) { flag = e.which; flagT = 2.5; redo(e.which); try { X.shake(0.1, 0.15); } catch (er) { /* */ } }
      if (k === 'stillLocked' && e.short) { flag = e.short; flagT = 2.5; redo(e.short); }
      if (k === 'clicks' && e.out) { A.buzz(30); try { X.hit(A.at(), 'good', { text: '' }); } catch (er) { /* */ } }
      if (k === 'boxSet') { if (e.pts < 20) A.hint = 'הפתח לא נראה כולו: הנגר יעבור בחיכוך'; }
      else if (k === 'onBracket') A.snd('wood');
      else if (k === 'stammer') { A.snd('thud'); A.hint = 'הנגר נעצר: הכנף פתוחה כאצבע. לוחצים על שפתה'; }
      else if (k === 'inPocket') { A.snd('wood'); A.buzz(25); }
      else if (k === 'armed') { for (let i = 0; i < e.pins; i++) setTimeout(() => A.snd('tap'), 180 * i); }
      else if (k === 'marks') A.say('כל כתף השאירה קו של פיח', 1800);
      else if (k === 'keyLong') { A.snd('thud'); A.hint = 'המפתח לא נכנס עד הסוף: יתד ארוך מדי'; }
      else if (k === 'clicks') { for (let i = 0; i < e.n; i++) setTimeout(() => A.snd('tap'), 150 * i); }
      else if (k === 'stillLocked') { A.snd('thud'); A.hint = 'נעול: פין אחד לא עלה. יתד קצר מדי'; }
      else if (k === 'noKey') { A.snd('tap'); A.hint = 'קודם מרימים את המפתח'; }
      else if (k === 'freed') { A.snd('settle'); A.say('הנגר השתחרר', 1600); }
      else if (k === 'held') { A.snd('thud'); A.say('הנגר לא זז: נעול', 1800); }
      else if (k === 'notYet') { A.snd('tap'); A.hint = 'לא עכשיו: ' + SQ_LBL[e.want]; }
      else if (k === 'slabOff') A.hint = 'הטבלה לא מעל מקומה';
    }
    function hintOf0(A) {
      const p = M.part;
      if (p === 'box') A.hint = 'גוררים את תיבת הנעילה עד שכל הפתח נראה, ואז הפטיש';
      else if (p === 'head') A.hint = 'ראש הנגר על המוביל';
      else if (p === 'slide' && M.bolt.stuck == null) A.hint = 'מחליקים את הנגר מזרחה';
      else if (p === 'soot') A.hint = M.plate ? 'לוחצים על הלוח' : 'הלוח הרך לבית הפינים';
      else if (p === 'key') A.hint = redo9 && redo9.i === hole ? (M.pegs[hole] > M.sh[hole] ? 'היתד ארוכה מדי: בוחרים קצרה יותר' : 'היתד קצרה מדי: בוחרים ארוכה יותר') : M.pegs[hole] == null ? 'בוחרים יתד בגובה הקו השחור' : 'הגובה נכון? מקישים על הפטיש. לא נכון? יתד אחרת';
      else if (p === 'trial') A.hint = A.lv === 3 ? 'מנסים את המפתח' : keyUp9() ? 'המפתח למעלה. עכשיו נוגעים בנגר ומושכים' : 'גוררים את המפתח למעלה';
      else if (p === 'tlock') A.hint = 'נעילת ניסיון: ' + TL_LBL[M.tlockStep()];
      else if (p === 'open') A.hint = OP_LBL[M.openStep()] ? 'השער נפתח: ' + OP_LBL[M.openStep()] : 'השער פתוח';   // ── tzevet-5 ── (R21: "undefined")
      else if (p === 'slab') A.hint = 'הטבלה מעל מקומה, ומורידים';
      else if (p === 'hang') A.hint = 'המפתחות על השלשלת';
      else if (p === 'seq') A.hint = 'הסדר: הטבלה, המפתח, הפשפש, ובחזרה';
    }
    function drawSight(A, P) {
      loupe(A, P.x, P.y, P.R, (g) => {
        g.fillStyle = '#5C3B1E'; g.fillRect(-P.R, -P.R, 2 * P.R, 2 * P.R);
        g.fillStyle = '#FFF2C0'; g.fillRect(-P.R, -26, 2 * P.R, 52);   // the passage (light through it)
        const o = M.box.y; g.fillStyle = '#B7A684'; g.fillRect(-P.R, -26, 2 * P.R, Math.max(0, o)); g.fillRect(-P.R, 26 + Math.min(0, o), 2 * P.R, Math.max(0, -o));
        g.beginPath(); g.arc(0, o * 0.0, 20, 0, Math.PI * 2); g.fillStyle = 'rgba(20,14,8,.85)'; g.fill();   // the pocket's mouth, far
      });
    }
    function drawKey(A, P) {
      const R = rightBtn(A);
      loupe(A, P.x, P.y, P.R, (g) => {
        g.fillStyle = '#CDBE98'; g.fillRect(-P.R, -P.R, 2 * P.R, 2 * P.R);
        const n = M.n, w = 32, x0 = -(n - 1) * w / 2, u = 9;   // (9 dp per finger)
        const bad = flagT > 0 ? flag : null;   // (round 1: which peg was wrong, seen on the peg itself: long red over the line, short red under it)
        for (let i = 0; i < n; i++) {
          const x = x0 + i * w;
          if (M.marks || A.lv === 3) { g.fillStyle = '#1E1A16'; g.fillRect(x - 13, 50 - M.sh[i] * u - 1, 26, 5); }   // the soot line of each shoulder
          const L = M.pegs[i]; if (L != null) { const wrong = bad && bad[i]; g.fillStyle = wrong ? '#D8452A' : M.set[i] ? '#8A5A2E' : '#C8955A'; g.fillRect(x - 6, 50 - L * u - (M.key.lift || 0) * u, 12, L * u); if (M.part === 'trial' || wrong) { const top = 50 - L * u - (M.key.lift || 0) * u; g.fillStyle = wrong ? '#FF8A6A' : '#D9B25A'; g.fillRect(x - 6, top - 16, 12, 14); } }   // (the brass pin riding on the peg)
          if (i === hole) { g.strokeStyle = '#FFD24A'; g.lineWidth = 2; g.strokeRect(x - 12, -P.R + 4, 24, 2 * P.R - 8); }
        }
        g.fillStyle = '#7C5230'; g.fillRect(-P.R, 50 - (M.key.lift || 0) * u, 2 * P.R, 10);   // the key's board
      });
      for (let i = 0; i < M.n; i++) { const q = holePt(A, i); A.disc(q.x, q.y, 13, i === hole ? '#E8B060' : 'rgba(30,20,10,.6)', 'rgba(255,235,190,.8)', 2); }
      if (M.part === 'key') for (const L of LENS) { const q = lenPt(A, L); A.rr(q.x - 6, q.y - L * 4, 12, L * 4, 3, '#C8955A', '#3A2410', 2); }
      if (M.part === 'key' && (M.pegs[hole] == null || (redo9 && redo9.i === hole))) { const C9 = redo9 && M.pegs[hole] != null ? LENS.filter((L) => (M.pegs[hole] > M.sh[hole] ? L < M.pegs[hole] : L > M.pegs[hole])) : LENS, q = lenPt(A, C9[Math.floor(A.t * 0.8) % C9.length]); A.hand(q.x, q.y); }   // ── bodkim ──
      if (M.part === 'key') { if (!(redo9 && redo9.i === hole) && M.pegs[hole] != null && !M.set[hole]) { const q = holePt(A, hole); A.disc(q.x, q.y, 20 + 3 * Math.sin(A.t * 6), null, '#FFD24A', 3); A.text('🔨', q.x, q.y + 30, { px: 16, stroke: false }); } }
      else { const up9 = A.lv === 3 || keyUp9(), h9 = housePt(A); if (!up9) { const k9 = (A.t * 0.8) % 1; A.disc(h9.x, h9.y, 24 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.text('⬆', h9.x, h9.y - 40, { px: 26, stroke: false }); A.hand(h9.x, h9.y + 26 - 60 * k9); return; } if (A.lv !== 3) A.hand(beamPt(A).x, beamPt(A).y); const q = A.lv === 3 ? housePt(A) : beamPt(A); A.disc(q.x, q.y, 24 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.text(A.lv === 3 ? '🔑' : '⬅', q.x, q.y - 34, { px: 20, stroke: false }); }
    }
    void BR;
    return act4(m, X, def);
  },
};
