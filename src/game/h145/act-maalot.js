/* ── build 145 ── h145/act-maalot.js — "שתים עשרה המעלות" (spec shlav-03 nusach 15 §3.3; מידות ב, ג: "ושתים עשרה מעלות היו שם, רום
 * מעלה חצי אמה ושלחה חצי אמה"): six short layings of a pair, about 15 s each, no stars and no screen between; not a minigame.
 *  · the seats are ready (a stepped bed, like a scaffold: world3.js); each stone comes out of the flight, a little to one side;
 *  · LEFT slides it across until its edge meets the shadow line of the step below (20 dp); RIGHT pushes it into its seat until it
 *    touches the seat's back (missed: a knock, it stays out; align and push again);
 *  · the second goes onto the seat above and closes against it: the gap a dark line until it shuts;
 *  · 20 a stone; 40 for one aligned and in with one push. No crane.
 *  · after the pair the camera draws back for a second: the steps rise toward the Chel. */
import { HERO_K } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { stepGeo } from '../olam/tnu-melacha.js';
import { act3d } from '../h139/act3d.js';
import { stepOf, mats3 } from './world3.js';
import { B3 } from './ring.js';
import { makeCrew } from '../h146/slice2.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-10 ──
import { zmanHold } from '../olam/tnu-zman.js';   // (30.12: the steps are laid in the morning too; on the real night nothing was seen)
import { lowEye, floorAt, ringBand } from './cam.js';

const TOL = HERO_K < 1 ? 14 : 20;   // (bamai-2: the eye stands farther, the men are whole; the same slack in the world)
export const MAALOT_ACT = {
  icon: '▤', title: 'המעלות',
  walkLine(m) { const k = ((m && m.pair) | 0) * 2 + 1; return `מעלות ${k}–${k + 1} מתוך 12`; },
  stand() { const S = B3.steps; return { x: S.x1 + 3.2, z: (S.z0 + S.z1) / 2 + 5.5, face: [S.x1 - 2, (S.z0 + S.z1) / 2] }; },
  prepare() {},
  make: (m, X) => {
    const T = X.THREE, Sx = B3.steps, zc = (Sx.z0 + Sx.z1) / 2, Wd = Sx.z1 - Sx.z0, base = floorAt(X, Sx.x1 + 1, zc);
    const ks = [m.pair * 2 + 1, m.pair * 2 + 2];
    const S = { step: 'intro', i: 0, cur: null, pts: 0, log: [], timers: [], fov0: X.camera.fov };
    let A0 = null;
    const later = (ms, fn) => { const t = setTimeout(() => { if (!A0.finished) fn(); }, ms); S.timers.push(t); return t; };
    const sfx = (n) => { try { X.play(n); } catch (e) { /* */ } };
    const scr = (p) => A0.scr(p[0], p[1], p[2]);
    function lens(f) { X.camera.fov = f; X.camera.updateProjectionMatrix(); }
    function stoneStart() {
      const k = ks[S.i], s = stepOf(k), M3 = mats3(X);
      const g = new T.Mesh(OR ? stepGeo(T, s.D, 0.5, Wd - 0.06, 0) : new T.BoxGeometry(s.D, 0.5, Wd - 0.06), M3.step); g.castShadow = true; A0.G.add(g);
      const C = S.cur = { k, s, g, z: (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.3), x: 1.6, xT: 1.6, misses: 0 };
      // the shadow line: the edge of the step below (the first: the floor's edge of the flight)
      if (!S.line) { S.line = new T.Mesh(new T.BoxGeometry(1.6, 0.03, 0.04), new T.MeshBasicMaterial({ color: '#2A1E10' })); A0.G.add(S.line); }
      S.line.position.set(s.face - s.D / 2, base + s.top - 0.5 + 0.02, zc + Wd / 2 - 0.02);
      pose();
      lens(40);
      if (HERO_K < 1) X.shot([s.face + 8.6, base + s.top + 4.4, zc + Wd / 2 + 6.4], [s.face + 0.2, base + s.top + 0.5, zc + 1.2], 0.8); else {
      const e = [s.face + 4.2, base + s.top + 2.6, zc + Wd / 2 + 5.2], a = [s.face - 0.3, base + s.top - 0.3, zc + Wd / 2 - 0.5]; X.shot(e, a, 0.8); }
      S.step = 'align'; A0.hint = S.i ? 'השנייה: אל המושב שמעליה · שמאל מיישר, ימין דוחף' : 'שמאל: מיישרים לקו הצל של המעלה שמתחת · ימין: דוחפים למושב';
    }
    function pose() { const C = S.cur, s = C.s; C.g.position.set(s.face - s.D / 2 + C.x, base + s.top - 0.25, zc + C.z); }
    /** the edge of the stone against the shadow line, as the eye sees it (dp) */
    function gap() { const C = S.cur, s = C.s, y = base + s.top - 0.5, a = scr([s.face - s.D / 2, y, zc + Wd / 2]), b = scr([s.face - s.D / 2, y, zc + Wd / 2 + C.z]); return Math.hypot(b.x - a.x, b.y - a.y); }
    function push() {
      const C = S.cur;
      if (gap() > TOL) { C.misses++; sfx('thud'); A0.buzz(30); A0.hint = 'לא מיושרת: האבן נוקשת בשפת המושב. מיישרים ודוחפים שוב'; S.log.push('miss'); return; }
      C.z = 0; C.xT = 0; S.step = 'in'; sfx('grind');
      later(550, () => {
        sfx('settle'); A0.buzz(20);
        const sc = C.misses ? 20 : 40; S.pts += sc;
        const p = [C.s.face - C.s.D / 2, base + C.s.top + 0.2, zc];
        try { X.hit({ x: p[0], y: p[1], z: p[2] }, sc === 40 ? 'gold' : 'good', { text: '' }); } catch (e) { /* */ }
        try { X.dust(p[0], p[1], p[2], 8, 3); } catch (e) { /* */ }
        try { X.M.st.steps.n = Math.max(X.M.st.steps.n | 0, C.k); } catch (e) { /* */ }
        S.i++;
        if (S.i < 2) { later(450, stoneStart); return; }
        // the pair is in: the camera draws back, the flight up to the Chel
        S.step = 'look'; if (S.crew) S.crew.cheer(); A0.hint = ''; lens(40);
        X.shot([Sx.x1 + 18, base + 9, zc + 16], [Sx.podium, base + 3, zc], 0.9);
        later(1600, () => A0.finish({ stars: 0, share: S.pts / 80, pts: S.pts, perfect: false }));
      });
    }
    // ── tzevet-10 ── (K1-25: a step ten amot long glided to its seat alone) three men behind it lean on it with the player's finger
    const MEN = HERO_K < 1 ? [['m0', 'uman-bniya', -2.9], ['m1', 'naar-avoda', -5.3], ['m2', 'uman-bniya', -7.9]] : [['m0', 'uman-bniya', -4.4], ['m1', 'naar-avoda', -6.5], ['m2', 'uman-bniya', -8.5]];
    function crewOn() {
      if (!OR || S.crew !== undefined) return; try { S.crew = makeCrew(A0, X); for (const [k, id] of MEN) S.crew.man(k, id, 'idle');
        // ── bamai-2 ── (their palms lie on the stone's own edge, and go with it to its seat)
        if (HERO_K < 1) MEN.forEach(([k, , dz]) => { const R = new T.Vector3(), L = new T.Vector3(), q = { R, L, palm: true }; S.crew.hold(k, () => { const C = S.cur; if (!C || S.step === 'look') return null; const z = zc + Wd / 2 + dz + C.z * 0.5, y = base + C.s.top - 0.06, x = C.s.face + C.x + 0.03; R.set(x, y, z - 0.42); L.set(x, y, z + 0.42); return q; }); });
      } catch (e) { S.crew = null; }
    }
    function crewFrame(dt) {
      const C = S.cur; if (!C || !OR) return; crewOn(); const s = C.s, near = zc + Wd / 2, face = s.face + C.x, mv = S.step === 'in' && C.x > 0.05;
      if (!S.crew) return;
      MEN.forEach(([k, , dz], i) => { const z = near + dz + C.z * 0.5, x = face + 0.95 + (i % 2) * 0.12, h = Math.max(0, s.top - 0.5 * Math.ceil((x - s.face) / 0.5)); if (z < zc - Wd / 2 + 0.6) return; S.crew.put(k, { x, y: base + h, z }, { x: x - 3, z }); S.crew.act(k, HERO_K < 1 && S.step !== 'look' ? 'kneel' : 'bent')   /* (the step is knee-high: they bend with their hands on it, at rest and in the push) */; });
      S.aligned = Math.max(0, (S.aligned || 0) - dt); S.crew.frame(dt);
    }
    const BTN = () => ({ x: A0.W - 92, y: A0.H - 92, r: 46 });
    const def = {
      build(A) { A0 = A; zmanHold('boker'); S.unlow = lowEye(X, ringBand); const sp = MAALOT_ACT.stand(); A.stand = { x: sp.x, z: sp.z }; },
      cam() { const sp = MAALOT_ACT.stand(); return { eye: [sp.x + 6, base + 6, sp.z + 6], aim: [Sx.x1 - 3, base + 1, zc] }; },
      ready() { stoneStart(); },
      claim(f, A) {
        if (S.step !== 'align') return null;
        const B = BTN();
        if (f.x < A.W / 2 && Math.hypot(f.x - B.x, f.y - B.y) > B.r + 10) { f.data = { z0: S.cur.z }; return 'align'; }
        if (f.x < A.W / 2 || Math.hypot(f.x - B.x, f.y - B.y) > B.r + 70) return null;   // ── bodkim ── (a tap on a card, or anywhere at the right, pushed the stone and counted as a miss)
        push(); return 'btn';
      },
      move(f) {
        if (f.role !== 'align' || !S.cur) return;
        const C = S.cur, s = C.s, y = base + s.top, a = scr([s.face, y, zc]), b = scr([s.face, y, zc + 1]), k = Math.hypot(b.x - a.x, b.y - a.y) || 60, sg = Math.sign(b.x - a.x) || 1;
        S.aligned = 0.5; C.z = Math.max(-0.9, Math.min(0.9, f.data.z0 + ((f.x - f.x0) / 2.5 / k) * sg)); pose();
      },
      up() {},
      frame(dt) { crewFrame(dt); const C = S.cur; if (C && Math.abs(C.x - C.xT) > 1e-4) { C.x += (C.xT - C.x) * (1 - Math.exp(-dt / 0.1)); pose(); } },
      draw(g, A) {
        if (S.step !== 'align' || !S.cur) return;
        const B = BTN(); A.button(B.x, B.y, B.r, '◀', { label: 'דוחפים' });
        const C = S.cur, s = C.s, y = base + s.top - 0.5, w = scr([s.face - (HERO_K < 1 ? 0 : s.D / 2) + (HERO_K < 1 ? C.x : 0), y, zc + Wd / 2]), ok = gap() <= TOL;   // ── bodkim ── (the line stood at the seat, not at the stone's own corner: a stone right on it was refused)
        A.seg({ x: w.x, y: w.y - 24 }, { x: w.x, y: w.y + 24 }, ok ? '#7CFF8A' : '#FFE27A', 3);
      },
      at() { const s = stepOf(ks[Math.min(1, S.i)]); return { x: s.face, y: base + s.top + 0.5, z: zc }; },
      dispose() { zmanHold(null); try { if (S.crew) S.crew.dispose(); } catch (e) { /* */ } try { lens(S.fov0); } catch (e) { /* */ } try { if (S.unlow) S.unlow(); } catch (e) { /* */ } for (const t of S.timers) clearTimeout(t); },
      dbg: () => ({ step: S.step, i: S.i, pts: S.pts, gap: S.cur && S.step === 'align' ? +gap().toFixed(1) : null, log: S.log.slice(-4) }),
    };
    const act = act3d(m, X, def);
    act.probe145 = () => ({ S, push, gap });
    return act;
  },
};
