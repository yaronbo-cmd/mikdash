/* ── s0v2 (23.12) ── s0v2/act-medida.js — "מדידת ההר" (the brainstorm's action 1; docs/brainstorm/shlav-00-havana/11-sikum-he.md).
 * THE QUESTION: where is the Mount too high and where too low? THE TOOL: the chorobates (Vitruvius 8.5: a beam on legs with plumbs, and a
 * water channel on its back for windy days). יואב shows it with water first: tilted, the water runs to one end; level, it lies even.
 * Then the child measures: at each station the chorobates stands between the reference stake and the station; its water line is
 * carried as a gold beam to the rod the worker holds there; the child slides the rod's ring (right slider) onto the beam and drives the
 * stake (the stake button). The stake is RED (cut: the ground there is higher than the reference) or BLUE (fill: lower), and the
 * diggers walk to it and start, right there. A wrong reading: the worker's string between the stakes is not straight, he points and
 * waits; the child measures that station again, free.
 *  · levels: A two stations; B three; C four, the last back on the reference stake: the circle must close at zero.
 *  · where am I: the act opens from high over the Mount and comes down to the station by itself.
 *  · the victory: the child's own figure kneels, drives the last stake with the hammer, gets up and cheers; the diggers dig.
 * The place: BOOK.s00.points[region] (p1 the reference, p2 … p4 the stations). ── /s0v2 ── */
import { OR } from '../olam/tnu-or.js';   // ── tzevet-10 ── (water, not a lamp)
import { MNOF } from '../olam/tnu-chizuk.js';   // ── tzevet-10 ── (what holds it up; ?mnof=0 = as before)
import { BOOK } from '../world/grid.js';
import { act3d, DP } from '../h139/act3d.js';
import { makeCrew } from '../h146/slice2.js';
import { twin, seq, tick, walk } from './kit.js';
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (tools and machines, 01-kelim.md; ?kelim=0 = as before)

const H0 = 3.1;                 // the chorobates' top over its feet
const ROD = 12;                 // the rod's marks, amot
const TOL = { 1: 0.6, 2: 0.4, 3: 0.3 };
const ORDER = { 1: ['p2', 'p3'], 2: ['p2', 'p3', 'p4'], 3: ['p2', 'p3', 'p4', 'p1'] };

export const MEDIDA_ACT = {
  icon: '📏', title: 'מדידת ההר',
  walkLine: () => 'אל תחנות המדידה בדרום־מערב: איפה ההר גבוה ואיפה נמוך?',
  stand(m, X) { const w = (X.M && X.M.stationOf('seker')) || { region: 'sw' }, P = BOOK.s00.points[w.region] || BOOK.s00.points.sw, p = P.p1, n = P.inward; return { x: p.x + n.x * 8, z: p.z + n.z * 8, face: [p.x, p.z] }; },
  prepare() {},
  make: (m, X) => {
    const T = X.THREE, lv = Math.max(1, Math.min(3, m.lv | 0 || 1));
    let RG = 'sw', P = null, CW = null;
    const M = { events: [], pts: 0, max: 0, errs: 0, done: false };
    const S = { phase: 'open', t: 0, i: 0, ring: 0.5, k0: 0, stakes: [], demo: 0, flash: null, said: {}, check: 0, win: 0 };
    const pt = (id) => P[id];
    const ref = () => pt('p1');
    const order = ORDER[lv];
    const cur = () => pt(order[S.i]);
    let gy = (x, z) => 0;
    /** the reading wanted at a station: the reference's water line over the station's ground (clamped to the rod) */
    const want = (p) => Math.max(0.6, Math.min(ROD - 0.6, gy(ref().x, ref().z) + H0 - gy(p.x, p.z)));
    const kind = (p) => (gy(p.x, p.z) > gy(ref().x, ref().z) + 0.15 ? 'cut' : gy(p.x, p.z) < gy(ref().x, ref().z) - 0.15 ? 'fill' : 'flat');
    const def = {
      build(A) {
        RG = A.region && BOOK.s00.points[A.region] ? A.region : 'sw'; P = BOOK.s00.points[RG]; gy = (x, z) => A.ground(x, z);
        A.stand = ref();
        const wood = A.mat('#8A6440', { flatShading: true }), dark = A.mat('#5A4028', { flatShading: true });
        // the chorobates: beam, four legs, the two plumbs, the channel with its water
        S.cho = new T.Group(); A.G.add(S.cho);
        A.box(8, 0.35, 0.7, wood, 0, H0, 0, S.cho); for (const [x, z] of [[-3.6, -0.3], [3.6, -0.3], [-3.6, 0.3], [3.6, 0.3]]) (S.legs || (S.legs = [])).push(A.box(0.22, H0, 0.22, dark, x, H0 / 2, z, S.cho));
        for (const x of [-3.2, 3.2]) A.box(0.12, 1.6, 0.6, dark, x, H0 - 1, 0.42, S.cho);
        S.plumbs = [-3.2, 3.2].map((x) => { const g = new T.Group(); g.position.set(x, H0 - 0.25, 0.6); A.box(0.03, 1.2, 0.03, A.mat('#E8DCC0'), 0, -0.6, 0, g); const b = A.cyl(0.1, 0.24, A.mat('#5A5A5A'), g, 8); b.position.y = -1.25; S.cho.add(g); return g; });
        A.box(6.8, 0.08, 0.3, A.mat('#3A2A1A'), 0, H0 + 0.2, 0, S.cho);
        S.water = A.box(6.4, 0.1, 0.24, OR ? A.mat('#8FBCC6', { roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.82 }) : A.mat('#5EA0E0', { emissive: '#1A4A8A', emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }), 0, H0 + 0.27, 0, S.cho);
        // the reference stake (white, a gold cap) and the rod at the station (marks every amah, numbers drawn on the canvas)
        const r = ref(); S.refStake = A.box(0.35, 4.2, 0.35, A.mat('#F2EAD6'), r.x, gy(r.x, r.z) + 2.1, r.z); A.box(0.6, 0.3, 0.6, A.mat('#FFD24A', { emissive: '#7A5200', emissiveIntensity: 0.5 }), 0, 2.2, 0, S.refStake);
        S.rod = new T.Group(); A.G.add(S.rod); A.box(0.22, ROD, 0.22, A.mat('#E8D6A8'), 0, ROD / 2, 0, S.rod);
        for (let k = 1; k < ROD; k++) A.box(0.34, 0.07, 0.34, A.mat(k % 2 ? '#7A2A1A' : '#2A2A2A'), 0, k, 0, S.rod);
        S.ringM = A.cyl(0.62, 0.3, A.mat('#FFE27A', { emissive: '#8A6A00', emissiveIntensity: 0.7 }), S.rod, 16);
        // the water line carried to the rod (a gold beam)
        S.beam = A.box(1, 0.12, 0.12, A.mat('#FFD24A', { emissive: '#B08000', emissiveIntensity: 0.9, transparent: true, opacity: 0.85 })); S.beam.castShadow = false;
        // the string the worker stretches between the stakes when he checks (made on demand)
        place(A, true);
        X.kohen(false);
      },
      cam(A) { return camOf(A, true); },
      ready(A) {
        // where am I: from high over the Mount, down to the station by itself
        const r = ref(), y = gy(r.x, r.z);
        try { X.shot([r.x + 160, y + 190, r.z + 150], [r.x + 60, y, r.z - 60], 0.01); } catch (e) { /* */ }
        S.phase = 'open'; S.t = 0;
        A.hint = '';
        A.bot = { ring: () => A.right(), stake: () => stakeBtn(A) };
      },
      claim(f, A) {
        if (S.phase !== 'read') return null;
        const Rc = A.right();
        if (A.dist(f, stakeBtn(A)) <= 40) return 'stake';
        if (Math.abs(f.x - Rc.x) <= 60 && f.y >= Rc.y - 140 - 40 && f.y <= Rc.y + 60) { S.k0 = S.ring; return 'ring'; }
        return null;
      },
      move(f, A) { if (f.role === 'ring') S.ring = Math.max(0, Math.min(1, S.k0 - (f.y - f.y0) / DP.slider)); },
      up(f, A) { if (f.role === 'stake' && A.dist(f, { x: f.x0, y: f.y0 }) < 30) drive(A); },
      frame(dt, A) {
        S.t += dt;
        if (!CW) { try { CW = makeCrew(A, X); crew(A); } catch (e) { CW = null; } }
        if (S.phase === 'open' && S.t > 1.6) { S.phase = 'demo'; S.t = 0; S.demo = 0; place(A); say('demo', 'המים מראים לנו קו ישר', 3600); }
        if (S.phase === 'demo') {   // tilted: the water lies level while the beam does not; then the beam is set level
          const tilt = S.t < 2.2 ? 0.12 * Math.min(1, S.t / 0.6) : Math.max(0, 0.12 * (1 - (S.t - 2.2) / 0.8));
          S.cho.rotation.z = tilt; S.water.rotation.z = -tilt; S.water.scale.x = 1 - Math.min(0.55, tilt * 4);
          S.water.position.x = -tilt * 14;
          if (S.t > 3.4) { S.water.rotation.z = 0; S.water.scale.x = 1; S.water.position.x = 0; S.phase = 'read'; S.t = 0; S.ring = 0.15; place(A); A.hint = 'הזיזו את הטבעת על המוט (מימין) עד קו הזהב, ותקעו יתד'; say('read', 'השווה את הטבעת לקו המים', 3000); }
        }
        if (S.phase === 'check') {   // the worker checks with his string
          S.check -= dt;
          if (S.check <= 0) {
            const s = S.stakes[S.stakes.length - 1];
            if (s.ok) next(A);
            else { S.stakes.pop(); s.mesh.parent && s.mesh.parent.remove(s.mesh); S.phase = 'read'; A.hint = 'החוט לא ישר: מדדו את התחנה הזאת שוב'; S.said.again = 0; say('again', 'החוט לא ישר. מודדים שוב, בלי לחץ', 2800); }
          }
        }
        if (S.phase === 'win') {
          S.win -= dt;
          if (S.win <= 0 && !M.done) { M.done = true; const r = result(); A.finish(r, { q: r.q, errs: M.errs }); }
        }
        dyn(A, dt);
        A.drain(M, () => worldAt(A));
        if (S.flash) { S.flash.t -= dt; if (S.flash.t <= 0) S.flash = null; }
        if (CW) { try { crewFrame(A); tick(CW, dt); CW.frame(dt); } catch (e) { /* */ } }
      },
      draw(g, A) {
        if (S.phase === 'read' || S.phase === 'check') {
          const Rc = A.right(), p = cur();
          A.vslider(Rc.x, Rc.y - 140, 1 - S.ring, { icon: '⭕', label: 'הטבעת' });
          // the rod's numbers beside it in the world, and the reading
          for (let k = 2; k < ROD; k += 2) { const q = A.scr(p.x + 0.6, gy(p.x, p.z) + k, p.z); if (q.on !== false) A.text(String(k), q.x + 14, q.y, { px: 12 }); }
          const b = stakeBtn(A); A.button(b.x, b.y, 34, '📍', { label: 'תוקעים יתד', px: 26, fill: S.phase === 'read' ? 'rgba(200,150,40,.9)' : 'rgba(30,20,10,.45)' });
          A.text(`תחנה ${S.i + 1} מתוך ${order.length}`, A.W / 2, A.H - 24, { px: 16 });
          if (!A.F.size && S.phase === 'read' && S.i === 0 && S.t < 6) A.hand(Rc.x, Rc.y - 70 + 20 * Math.sin(A.t * 3));
        }
        if (S.phase === 'demo' && S.t < 3.2) { const q = A.scr(S.cho.position.x, S.cho.position.y + H0 + 1.4, S.cho.position.z); A.text('כורובטס', q.x, q.y, { px: 22, c: '#FFE27A' }); }
        for (const s of S.stakes) { const q = A.scr(s.p.x, gy(s.p.x, s.p.z) + 5.2, s.p.z); if (q.on !== false) A.text(s.kind === 'cut' ? 'לחצוב' : s.kind === 'fill' ? 'למלא' : 'ישר', q.x, q.y, { px: 15, c: s.kind === 'cut' ? '#FF9A80' : s.kind === 'fill' ? '#9AD0FF' : '#FFF6E0' }); }
        if (S.flash) A.text(S.flash.s, A.W / 2, A.H * 0.2, { px: 30, c: '#FFE27A' });
      },
      at(A) { return worldAt(A); },
      dispose() { try { CW && CW.dispose(); } catch (e) { /* */ } },
      dbg() { return { phase: S.phase, i: S.i, ring: +(S.ring * ROD).toFixed(2), want: cur() ? +want(cur()).toFixed(2) : null, stakes: S.stakes.map((s) => s.kind + (s.ok ? '' : '!')), errs: M.errs, pts: M.pts, done: M.done }; },
    };
    function worldAt(A) { const p = cur() || ref(); return { x: p.x, y: gy(p.x, p.z) + 3, z: p.z }; }
    function chorAt() { const r = ref(), p = cur() || r; return { x: r.x + (p.x - r.x) * 0.35, z: r.z + (p.z - r.z) * 0.35 }; }
    function place(A, first) {
      const p = cur() || ref(), r = ref(), c = chorAt(), a = Math.atan2(p.z - r.z, p.x - r.x);
      S.cho.position.set(c.x, gy(r.x, r.z), c.z); S.cho.rotation.set(0, -a, 0); if (MNOF) for (const l of S.legs) { const lx = c.x + l.position.x * Math.cos(a) - l.position.z * Math.sin(a), lz = c.z + l.position.x * Math.sin(a) + l.position.z * Math.cos(a), g0 = gy(lx, lz) - gy(r.x, r.z), h = Math.max(0.6, H0 - g0 + 0.1); l.scale.y = h / H0; l.position.y = H0 - h / 2; }   /* ── tzevet-10 ── (K1-86: each foot reaches the hill under it) */    // (its length along the sight line; the plumbs on its side)
      S.rod.position.set(p.x, gy(p.x, p.z), p.z);
      if (!first) { const k = camOf(A); try { X.shot(k.eye, k.aim, S.phase === 'demo' ? 1.6 : 1.0); } catch (e) { /* */ } }
    }
    function camOf(A, wide) {
      const r = ref(), p = cur() || r, a = Math.atan2(p.z - r.z, p.x - r.x), ux = Math.cos(a), uz = Math.sin(a), sx = -uz, sz = ux, y = gy(r.x, r.z);
      if (wide) return { eye: [r.x + 160, y + 190, r.z + 150], aim: [r.x + 60, y, r.z - 60] };
      if (S.phase === 'demo') { const c = chorAt(); return { eye: [c.x + sx * 9 - ux * 3, y + 6, c.z + sz * 9 - uz * 3], aim: [c.x, y + H0, c.z] }; }
      // behind the chorobates, a little to its side: the beam, the gold line, the rod and the worker all in the frame
      return { eye: [r.x - ux * 12 + sx * 7, y + 9, r.z - uz * 12 + sz * 7], aim: [(r.x + p.x) / 2, (y + gy(p.x, p.z)) / 2 + 3, (r.z + p.z) / 2] };
    }
    const stakeBtn = (A) => { const R2 = A.right(); return { x: R2.x - 110, y: R2.y - 30 }; };
    function dyn(A) {
      const p = cur(); if (!p) return;
      const rY = gy(p.x, p.z), c = chorAt(), lineY = gy(ref().x, ref().z) + H0, w = want(p), yb = rY + w;
      S.ringM.position.y = S.ring * ROD;
      const show = S.phase === 'read' || S.phase === 'check';
      S.beam.visible = show; S.rod.visible = S.phase !== 'open';
      if (show) { const L = Math.hypot(p.x - c.x, p.z - c.z); S.beam.scale.set(L, 1, 1); S.beam.position.set((p.x + c.x) / 2, Math.min(yb, lineY + 40), (p.z + c.z) / 2); S.beam.rotation.y = -Math.atan2(p.z - c.z, p.x - c.x); }
      for (const pl of S.plumbs) pl.rotation.z = S.phase === 'demo' ? -S.cho.rotation.z : 0.02 * Math.sin(A.t * 2);
    }
    function drive(A) {
      if (S.phase !== 'read') return;
      const p = cur(), w = want(p), got = S.ring * ROD, err = Math.abs(got - w), ok = err <= TOL[lv];
      const kd = order[S.i] === 'p1' ? 'flat' : kind(p);
      const col = kd === 'cut' ? '#D0402A' : kd === 'fill' ? '#2A70C8' : '#F2EAD6';
      const r0 = ref(), a0 = Math.atan2(p.z - r0.z, p.x - r0.x), qx = p.x - Math.sin(a0) * 1.3, qz = p.z + Math.cos(a0) * 1.3;   // ── tzevet-1 ── (K1-87: on the other side of the rod: the man stands at −1.1)
      const mesh = KELIM ? A.box(0.32, 3.2, 0.32, A.mat(col), qx, gy(qx, qz) + 1.6, qz) : A.box(0.5, 5, 0.5, A.mat(col), p.x + 1.2, gy(p.x, p.z) + 2.5, p.z); A.box(1.4, 0.9, 0.08, A.mat(col), 0.7, KELIM ? 1.1 : 2.0, 0, mesh);
      S.stakes.push({ p, kind: kd, ok, mesh, err });
      A.snd('stone'); A.buzz(ok ? [18, 30, 18] : 40);
      M.max += 40;
      if (ok) { const grade = err <= TOL[lv] / 2 ? 'gold' : 'good'; M.pts += grade === 'gold' ? 40 : 20; M.events.push({ k: 'score', grade }); S.flash = { s: kd === 'cut' ? 'כאן חוצבים!' : kd === 'fill' ? 'כאן ממלאים!' : 'המעגל נסגר!', t: 1.2 }; }
      else { M.errs++; M.events.push({ k: 'damage', level: 'light', why: 'החוט לא ישר' }); }
      S.phase = 'check'; S.check = ok ? 1.6 : 2.2;
      if (CW) { try { const a = CW.men.rod; if (a) a.play(ok ? 'kneel' : 'idle', { restart: true, once: ok }); } catch (e) { /* */ } }
      if (ok && CW) digTo(A, S.stakes[S.stakes.length - 1]);
    }
    function next(A) {
      S.i++;
      if (S.i >= order.length) {
        S.phase = 'win'; S.win = 4.2; A.hint = '';
        if (CW) { seq(CW, 'me', [['kneel', 0.9], ['hammer', 1.3], ['cheer', 2.2], ['idle', 9]]); try { CW.cheer(['yoav', 'rod']); } catch (e) { /* */ } }
        say('end', 'עכשיו יודעים: פה חוצבים, ושם ממלאים', 3600);
        A.snd('fanfare'); try { const q = ref(); X.sparks(q.x, gy(q.x, q.z) + 4, q.z, 16); } catch (e) { /* */ }
        try { const me = CW && CW.men.me ? CW.men.me.root.position : ref(), r = ref(); X.shot([me.x + (me.x - r.x) * 0.2 + 7, gy(me.x, me.z) + 5, me.z + 8], [me.x, gy(me.x, me.z) + 1.6, me.z], 1.4); } catch (e) { /* */ }
        return;
      }
      S.phase = 'read'; S.ring = 0.15; place(A); A.hint = 'לתחנה הבאה: הטבעת אל קו הזהב, ויתד';
      if (order[S.i] === 'p1') { A.hint = 'חוזרים ליתד הראשונה: כאן הקריאה חייבת להיות כמו בהתחלה'; say('loop', 'סוגרים את המעגל: חוזרים להתחלה', 3000); }
    }
    function result() {
      const share = M.max ? Math.min(1, M.pts / M.max) : 0, stars = M.errs === 0 && share >= 0.8 ? 3 : M.errs <= 1 ? 2 : 1;
      return { stars, share, pts: M.pts, max: M.max, dmg: { light: M.errs, medium: 0, severe: 0 }, perfect: stars === 3 && M.pts >= M.max, q: M.errs === 0 ? 'exact' : M.errs <= 1 ? 'partial' : 'wrong' };
    }
    // ── the crew: יואב, the rod's worker, two diggers; the child's own figure ──
    const say = (k, s, ms) => { try { if (CW) { if (k && S.said[k]) return; S.said[k] = 1; CW.say(null, s, ms); } } catch (e) { /* */ } };
    function crew(A) {
      CW.man('yoav', 'banai-chason'); CW.man('rod', 'uman-bniya'); twin(CW);
      CW.man('d1', 'naar-avoda', 'idle', '24-makevet-v4'); CW.man('d2', 'naar-zakan-avoda', 'idle', '23-patish-v4');
      const r = ref(), n = P.inward;
      for (const [k, dx] of [['d1', -3], ['d2', 3]]) CW.put(k, { x: r.x + n.x * 14 + dx, y: gy(r.x + n.x * 14 + dx, r.z + n.z * 14), z: r.z + n.z * 14 }, r);
      say('start', 'איפה ההר גבוה ואיפה נמוך? הכורובטס יגיד לנו', 3400);
    }
    function crewFrame(A) {
      const r = ref(), p = cur() || r, c = chorAt(), a = Math.atan2(p.z - r.z, p.x - r.x), ux = Math.cos(a), uz = Math.sin(a), sx = -uz, sz = ux;
      const at = (x, z) => ({ x, y: gy(x, z), z });
      CW.put('yoav', at(c.x + sx * 3 - ux * 1, c.z + sz * 3 - uz * 1), c);
      CW.put('me', at(c.x - sx * 2.6 - ux * 1.4, c.z - sz * 2.6 - uz * 1.4), p);
      CW.put('rod', at(p.x - sx * 1.1, p.z - sz * 1.1), c);
    }
    function digTo(A, s) {
      const key = s.kind === 'fill' ? 'd2' : 'd1', p = s.p, n = P.inward;
      walk(CW, key, { x: p.x + 2.2, y: gy(p.x + 2.2, p.z), z: p.z + 1.5 }, s.kind === 'fill' ? 'pickup' : 'hammer', p, 9, gy);
      void n;
    }
    return act3d(m, X, def);
  },
};
