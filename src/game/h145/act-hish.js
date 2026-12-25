/* ── build 145 ── h145/act-hish.js — the end of stage 03: "שלוש עשרה ההשתחוויות" (spec shlav-03 nusach 15 §3.5; מידות ב, ג: "שלש עשרה
 * פרצות היו שם, שפרצום מלכי יון. חזרו וגדרום, וגזרו כנגדם שלש עשרה השתחויות"; ברטנורא: "כשמגיע כנגד כל פרצה ופרצה, משתחוה"):
 *  · the soreg is whole (the breaches were fenced; nothing is opened again). At thirteen places the child sets a MEMORY MARK: a pale strip
 *    of wood on the sill, over a joint between two sills (ring.js marksOf: four south, four north, three east, two west — שקלים ו, ג;
 *    the places themselves are unknown: an illustration);
 *  · one action a mark: the camera glides with the kohen from mark to mark; RIGHT slides down and holds: the kohen kneels, fixes the strip
 *    with two pins on the way down (tok-tok) and bows. About four seconds a mark. Each one a local gold flash; the marks set stay lit;
 *    the view behind the kohen changes side by side; the thirteenth lights them all together;
 *  · then he climbs the twelve steps he laid (LEFT leads); at their top the full-screen dopamine, and the camera draws back over the ring,
 *    the red pillars and the Chel. */
import { act3d } from '../h139/act3d.js';
import { marksOf, OUT, B3 } from './ring.js';
import { syncWorld3 } from './world3.js';
import { lowEye, floorAt, ringBand } from './cam.js';
import { GOVA1 } from '../dmuyot/gova.js'; import { swapDmut } from '../dmuyot/index.js';   // ── m168o ── (the kohen: Meshy)

export const HISH_ACT = {
  icon: '🙇', title: 'שלוש עשרה ההשתחוויות',
  walkLine() { return 'הסורג שלם: שלוש עשרה ההשתחוויות'; },
  stand(m, X) { const st = X && X.M ? X.M.st : { gv: {}, ot: {} }; const k = marksOf(st)[0], o = OUT[k.side]; return { x: k.p[0] + o[0] * 1.4, z: k.p[1] + o[1] * 1.4, face: k.p }; },
  prepare() {},
  make: (m, X) => {
    const T = X.THREE, st = X.M.st, MK = marksOf(st), Sx = B3.steps, zc = (Sx.z0 + Sx.z1) / 2;
    const S = { step: 'intro', i: 0, prog: 0, held: false, pts: 0, timers: [], fov0: X.camera.fov, t: 0, climb: 0 };
    let A0 = null, K = null;
    const later = (ms, fn) => { const t = setTimeout(() => { if (!A0.finished) fn(); }, ms); S.timers.push(t); return t; };
    const sfx = (n, o) => { try { X.play(n, o); } catch (e) { /* */ } };
    const gy = (x, z) => floorAt(X, x, z);
    function lens(f) { X.camera.fov = f; X.camera.updateProjectionMatrix(); }
    function kohen() {
      // ── m168o ── (ירון 16.12: "להעיף לגמרי מהקוד"): the old cylinder kohen is deleted; a Meshy kohen bows (Full_Prostration / bow clip)
      const g = new T.Group(), body = new T.Object3D(), head = new T.Object3D(), hat = new T.Object3D(), belt = new T.Object3D();
      g.add(body, head, hat, belt); g.userData = { body, head, hat, belt }; A0.G.add(g);
      swapDmut(g, 'naar-kehuna', { height: GOVA1 ? 3.5 : 2.3, y: 0, face: '+x' });
      return g;
    }
    /** the kohen's pose: k 0 standing … 1 bowed to the floor */
    function bow(k) {
      const u = K.userData, s = 1 - 0.45 * Math.min(1, k * 1.6);
      u.body.scale.y = s; u.body.position.y = 0.85 * s; u.belt.position.y = 1.0 * s;
      const lean = Math.max(0, k - 0.5) * 2 * 1.0;
      u.head.position.set(lean * 0.55, 1.95 - (1 - s) * 1.7 - lean * 0.85, 0); u.hat.position.set(lean * 0.6, u.head.position.y + 0.2, 0);
      K.userData.dmutAct = k > 0.25 ? 'bow' : null;   // ── m168o ── (the Meshy kohen bows)
    }
    function markGo(i) {
      const k = MK[i], o = OUT[k.side];
      const at = [k.p[0] + o[0] * 1.3, k.p[1] + o[1] * 1.3];
      K.position.set(at[0], gy(at[0], at[1]), at[1]); K.rotation.y = Math.atan2(-(-o[1]), -o[0]); bow(0);
      // (the view behind him changes side by side: the camera from outside and along the side, a little higher at each mark)
      const sd = i % 2 ? -1 : 1, e = [k.p[0] + o[0] * 3.6 + k.dir[0] * 7 * sd, gy(k.p[0], k.p[1]) + 3.2 + (i % 3) * 0.3, k.p[1] + o[1] * 3.6 + k.dir[1] * 7 * sd];
      lens(40); X.shot(e, [k.p[0], gy(k.p[0], k.p[1]) + 0.7, k.p[1]], i ? 1.0 : 1.2);
      S.i = i; S.prog = 0; S.pin = 0; S.step = 'mark';
      A0.hint = `סימן ${i + 1} מתוך 13 · ימין: מחליקים למטה ומחזיקים`;
    }
    function markFrame(dt) {
      if (!S.held) return;
      const p0 = S.prog; S.prog = Math.min(2.4, S.prog + dt);
      bow(Math.min(1, S.prog / 2.0));
      if (p0 < 0.6 && S.prog >= 0.6) { sfx('tap'); A0.buzz(15); }
      if (p0 < 1.0 && S.prog >= 1.0) { sfx('tap'); A0.buzz(15); st.marks = Math.max(st.marks | 0, S.i + 1); try { syncWorld3(X, st); } catch (e) { /* */ } }
      if (p0 < 2.4 && S.prog >= 2.4) markDone();
    }
    function markDone() {
      S.step = 'rise'; S.held = false;
      const k = MK[S.i], y = gy(k.p[0], k.p[1]);
      try { X.sparks(k.p[0], y + 0.6, k.p[1], 26); } catch (e) { /* */ }
      try { X.hit({ x: k.p[0], y: y + 1, z: k.p[1] }, 'gold', { text: '' }); } catch (e) { /* */ }
      sfx('chime', { n: Math.min(8, S.i + 1) }); S.pts += 40;
      later(700, () => {
        bow(0);
        if (S.i < MK.length - 1) { markGo(S.i + 1); return; }
        // the thirteenth lights them all together, and the camera starts to draw back
        st.ended = 1; try { syncWorld3(X, st); } catch (e) { /* */ }
        sfx('fanfare');
        for (const q of MK) { try { X.sparks(q.p[0], gy(q.p[0], q.p[1]) + 0.6, q.p[1], 10); } catch (e) { /* */ } }
        lens(40); X.shot([B3.line.x1 + 70, 90, 0], [-20, 0, 0], 1.6);
        A0.hint = 'שלוש עשרה ההשתחוויות';
        later(2600, climbStart);
      });
    }
    function climbStart() {
      const x0 = Sx.x1 + 1.2; K.position.set(x0, gy(x0, zc), zc); K.rotation.y = Math.PI; bow(0);
      S.climb = 0; S.step = 'climb'; climbPose();
      A0.hint = 'שמאל: עולים בשתים עשרה המעלות שהנחתם';
    }
    function climbPose() {
      const x0 = Sx.x1 + 1.2, x1 = Sx.podium - 0.8, x = x0 + (x1 - x0) * S.climb; K.position.set(x, gy(x, zc), zc);
      X.track([x + 6, K.position.y + 3.2, zc + 5.5], [x - 1.5, K.position.y + 1.2, zc], 3, 0.8);
    }
    function top() {
      S.step = 'top'; sfx('perfect');
      try { X.sparks(K.position.x, K.position.y + 2, K.position.z, 40); } catch (e) { /* */ }
      Promise.resolve().then(() => X.perfectScreen('שלוש עשרה ההשתחוויות · הסורג שלם סביב העזרות', 'השלמנו!')).catch(() => {}).then(() => {
        lens(45); X.shot([Sx.x1 + 60, 120, 140], [-30, 0, 0], 2.2);
        later(3400, () => A0.finish({ stars: 3, share: 1, pts: S.pts, perfect: false }));
      });
    }
    const def = {
      build(A) { A0 = A; S.unlow = lowEye(X, ringBand); const sp = HISH_ACT.stand(m, X); A.stand = { x: sp.x, z: sp.z }; try { X.kohen(false); } catch (e) { /* */ } K = kohen(); },
      cam() { const k = MK[0], o = OUT[k.side]; return { eye: [k.p[0] + o[0] * 8, gy(k.p[0], k.p[1]) + 4, k.p[1] + o[1] * 8], aim: [k.p[0], gy(k.p[0], k.p[1]) + 1, k.p[1]] }; },
      ready() { markGo(0); },
      claim(f, A) {
        if (S.step === 'mark' && f.x >= A.W / 2) { f.data = { y0: f.y, ok: false }; return 'bow'; }
        if (S.step === 'climb' && f.x < A.W / 2) { f.data = { c0: S.climb }; S.climbHeld = true; return 'climb'; }
        return null;
      },
      move(f) {
        if (f.role === 'bow') { if (!f.data.ok && f.y - f.data.y0 > 40) { f.data.ok = true; S.held = true; } }
        if (f.role === 'climb') { S.climb = Math.max(S.climb, Math.min(1, f.data.c0 + Math.hypot(f.x - f.x0, f.y - f.y0) / 520)); climbPose(); if (S.climb >= 1 && S.step === 'climb') top(); }
      },
      up(f) { if (f.role === 'bow') S.held = false; if (f.role === 'climb') S.climbHeld = false; },
      frame(dt) { S.t += dt; if (S.step === 'mark') markFrame(dt); if (S.step === 'climb' && S.climbHeld) { S.climb = Math.min(1, S.climb + dt * 0.14); climbPose(); if (S.climb >= 1) top(); } },   // (the left thumb held: he walks up, a step a little over half a second)
      draw(g, A) {
        if (S.step === 'mark') {
          const x = A.W * 0.78, y = A.H * 0.66;
          A.hand(x, y - 30 + ((S.t * 60) % 60)); A.text('⬇ ומחזיקים', x, y - 70, { px: 16 });
          const w = 160; A.rr(A.W / 2 - w / 2, A.H - 34, w, 10, 5, 'rgba(30,20,10,.5)'); A.rr(A.W / 2 - w / 2, A.H - 34, w * (S.prog / 2.4), 10, 5, '#FFD36A');
        }
        if (S.step === 'climb') { A.hand(A.W * 0.22, A.H * 0.6); A.text('↖ עולים', A.W * 0.22, A.H * 0.6 - 44, { px: 16 }); }
        if (S.step !== 'top' && S.step !== 'intro') A.text(`${Math.min(13, (st.marks | 0))} / 13`, A.W - 60, 158, { px: 18 });
      },
      at() { return K ? { x: K.position.x, y: K.position.y + 2, z: K.position.z } : null; },
      dispose() { try { lens(S.fov0); } catch (e) { /* */ } try { if (S.unlow) S.unlow(); } catch (e) { /* */ } for (const t of S.timers) clearTimeout(t); try { X.kohen(true); } catch (e) { /* */ } },
      dbg: () => ({ step: S.step, i: S.i, prog: +S.prog.toFixed(2), marks: st.marks | 0, climb: +S.climb.toFixed(2), pts: S.pts }),
    };
    const act = act3d(m, X, def);
    act.probe145 = () => ({ S, markGo, markDone, top, MK });
    return act;
  },
};
