/* ── build 140 ── h140/act-gram.js — document 2 "הגרמושקה" in the world (spec v5 §3.2, §12.2, §14.4, §15.2; the rules: m-gram.js).
 * At the drafting table south of the old house (BOOK.s00 table). The three papyrus leaves are things on the table, on their two hinges
 * (the plan nearest him, the elevation beyond it, the view beyond that); each leaf's face is drawn as he works — the gold crosses of
 * what the scroll measured, the lines he locks, a reddish crease where a line did not belong. The pale gold line of every locked plan
 * line appears on the Mount at the same moment (§3.2), and stays (world0.js, from the save).
 *  · LEFT: a tap on a cross sets the anchor (the compass's leg), and it stays; level C: drag sideways to turn the view.
 *  · RIGHT: drag from the anchor to another cross — it locks with a click and a double buzz when the pair belongs; the tab (a big pull
 *    tab at the leaf's free edge) pulled 120 dp folds a leaf, which completes by itself.
 *  · the camera over the table at about 55°, the leaf in work about 70 % of the screen (§12.2); the kohen out of the picture. */
import { slice1On } from '../h165/slice1-bkia.js';   // ── prusa0 ──
import { makeCrew } from '../h146/slice2.js';   // ── prusa0 ── stage 0 inside the living world: יואב and a crew beside the child (?slice1=0: as 140) ── /prusa0 ──
import { BOOK } from '../world/grid.js';
import { makeGram, leafCoords, GRAM } from './m-gram.js';
import { act3d } from '../h139/act3d.js';
import { groundLine, pointOf } from './world0.js';

const E0 = (id) => BOOK.s00.entries.find((e) => e.id === id);
const LW = 8, LH0 = 0.62, LH = LW * LH0, TEX = [1024, Math.round(1024 * LH0)];

export const GRAM_ACT = {
  icon: '📐', title: 'הגרמושקה',
  walkLine: () => 'אל שולחן השרטוט: מעגנים, מקפלים, נועלים',
  stand() { const e = E0('table'); return { x: e.x, z: e.z + 7, face: [e.x, e.z] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, R = 'sw', C = null, LC = null;
    const S = { leaves: {}, tex: {}, piv: {}, open: { elev: 0, view: 0 }, want: { elev: 0, view: 0 }, drag: null, tab: null, turn: null, rise: 0, rises: null, flash: null, dirty: true, camKey: '' };
    const T = X.THREE;
    const def = {
      build(A) {
        R = A.region && BOOK.s00.points[A.region] ? A.region : 'sw';
        const e = E0('table'), g = A.ground(e.x, e.z); C = { x: e.x, y: g + 2.8, z: e.z }; A.stand = { x: e.x, z: e.z };
        const P = BOOK.s00.points[R], pts = { inward: P.inward };
        for (const id of ['c1', 'c2', 'p1', 'p2', 'p3', 'p4', 'd1', 'd2', 'd3']) pts[id] = { x: P[id].x, z: P[id].z, y: A.ground(P[id].x, P[id].z) };
        const top = Math.max(pts.p1.y, pts.p2.y, pts.p3.y, pts.p4.y) + 4; pts.top = top; pts.fillY = top - 1.5;
        LC = leafCoords(pts, LH0); A.dustScale = 0.2;   // (the table's close-up: small puffs)
        M = makeGram({ lv: A.lv, fill: R !== 'n' }); A.model = M;
        const wood = A.mat('#94704A', { flatShading: true }), wood2 = A.mat('#6E4E30', { flatShading: true });
        // the table: long enough for the three leaves opened one beyond the other (north)
        A.box(LW + 2, 0.35, LH * 3 + 2, wood, C.x, C.y - 0.18, C.z - LH);
        for (const [dx, dz] of [[-(LW / 2 + 0.6), 1.5], [LW / 2 + 0.6, 1.5], [-(LW / 2 + 0.6), -LH * 2.6], [LW / 2 + 0.6, -LH * 2.6]]) A.box(0.4, 2.8, 0.4, wood2, C.x + dx, C.y - 1.5, C.z + dz);
        // the leaves: the plan on the table; the elevation's pivot on the plan's far edge, the view's on the elevation's
        const leaf = (k) => { const cv = document.createElement('canvas'); cv.width = TEX[0]; cv.height = TEX[1]; const tx = new T.CanvasTexture(cv); tx.anisotropy = 4; const geo = new T.PlaneGeometry(LW, LH); geo.rotateX(-Math.PI / 2); const mt = new T.MeshStandardMaterial({ map: tx, color: '#C9B58C', roughness: 0.95, side: T.DoubleSide, transparent: k === 'elev' && M.lv === 2, opacity: 1 }); const ms = new T.Mesh(geo, mt); ms.receiveShadow = true; S.tex[k] = { cv, g: cv.getContext('2d'), tx }; S.leaves[k] = ms; return ms; };
        const planM = leaf('plan'); planM.position.set(C.x, C.y + 0.06, C.z); A.G.add(planM);
        const pe = new T.Group(); pe.position.set(C.x, C.y + 0.06, C.z - LH / 2); A.G.add(pe); S.piv.elev = pe;
        const elevM = leaf('elev'); elevM.position.set(0, M.lv === 2 ? -0.025 : 0.025, -LH / 2); pe.add(elevM);   // (closed: under the plan at A and C — the plan is drawn on top; at B folded back onto it)
        const pv = new T.Group(); pv.position.set(0, 0.0, -LH); pe.add(pv); S.piv.view = pv;
        const viewM = leaf('view'); viewM.position.set(0, -0.015, -LH / 2); pv.add(viewM); viewM.visible = M.lv !== 2;   // (level B: no view leaf over the elevation)
        // closed: the elevation on the plan, the view on the elevation (level A, C); level B starts with the elevation open (A done)
        S.open.elev = S.want.elev = M.lv === 2 ? 1 : 0; S.open.view = S.want.view = 0;
        // the hinges' rods
        for (const z of [C.z - LH / 2, C.z - LH * 1.5]) { const r = A.cyl(0.07, LW, A.mat('#3A2A1A'), A.G, 8); r.rotation.z = Math.PI / 2; r.position.set(C.x, C.y + 0.08, z); }
        S.rises = new T.Group(); S.rises.visible = false; A.G.add(S.rises);
        pose(); paint();
        X.kohen(false);
      },
      cam(A) { return camOf(A); },
      ready(A) {
        A.hint = M.lv === 3 ? 'משכו את לשונית העלה (למטה) כדי לפתוח את החזית' : M.lv === 2 ? 'עלה החזית: הקישו על צלב לעיגון, וגררו קו אל צלב אחר. הגבהים מהמגילה' : 'הקישו על צלב זהוב כדי לעגן בו את רגל המחוגה';
        A.bot = { cross: (id) => crossScr(A, M.leaf, id), tab: () => tabScr(A), left: () => ({ x: A.W * 0.25, y: A.H * 0.55 }), world: (id) => crossWorld(M.leaf, id), lc: () => ({ plan: LC.plan, elev: LC.elev, C, LH, LW, LH0 }) };
      },
      claim(f, A) {
        if (!M || M.done) return null;
        if (M.phase === 'fold') { const t = tabScr(A); if (t && A.dist(f, t) <= 70) { S.tab = { x0: f.x, y0: f.y, d: 0 }; return 'tab'; } return null; }
        if (M.phase === 'view') { if (f.x < A.W * 0.66) { S.turn = { x0: f.x, deg0: M.view.deg }; M.turnStart(); return 'turn'; } return null; }
        // the line's end from the anchor (the right hand); a cross: the anchor (the left hand)
        const near = nearest(A, f, 40);
        if (M.anchor) { const a = crossScr(A, M.leaf, M.anchor); if (a && A.dist(f, a) <= 40) { S.drag = { x: f.x, y: f.y }; return 'line'; } }
        if (near) { f.data = { id: near }; S.drag = { x: f.x, y: f.y, from: near }; return 'cross'; }
        return null;
      },
      move(f, A) {
        if (f.role === 'line' || f.role === 'cross') { S.drag.x = f.x; S.drag.y = f.y; if (f.role === 'cross' && A.dist(f, { x: f.x0, y: f.y0 }) > 24 && M.anchor !== f.data.id) { M.setAnchor(f.data.id); A.snd('stone'); } }
        if (f.role === 'tab') { S.tab.d = Math.hypot(f.x - f.x0, f.y - f.y0); }
        if (f.role === 'turn') { const e = M.turn(S.turn.deg0 + (f.x - S.turn.x0) * 0.3); if (e) { const on = viewMatch(A), near = Math.max(0, 1 - Math.abs(M.view.deg - GRAM.viewOk) / 45); A.snd(on > (S.lastOn || 0) ? (on >= 9 ? 'ting' : 'tick') : 'stone'); A.buzz(Math.round(4 + 16 * near)); if (on >= 9 && (S.lastOn || 0) < 9) { S.gold9 = 0.5; A.buzz([20, 30, 20]); } S.lastOn = on; S.dirty = true; } }   // (round 2 of the review: the click sharpens toward the angle, and a point that lands on its mark ticks)
      },
      up(f, A) {
        if (f.role === 'cross' && A.dist(f, { x: f.x0, y: f.y0 }) <= 24) { S.drag = null; const e = M.setAnchor(f.data.id); if (e) { A.snd('rope'); A.buzz(8); A.hint = 'העוגן במקומו. גררו ממנו קו אל צלב אחר'; S.dirty = true; } return; }
        if (f.role === 'line' || f.role === 'cross') {
          const id = nearest(A, f, GRAM.snap); S.drag = null;
          const e = M.drop(id); S.dirty = true;
          if (!e) return;
          if (e.k === 'locked') { A.snd('tier'); A.buzz([18, 40, 18]); onLock(A, e.seg); A.hint = M.phase === 'fold' ? 'כל הקווים נעולים! משכו את הלשונית כדי לקפל' : 'נעול! הקצה הוא העוגן הבא. עוד קו'; }
          else if (e.k === 'crease') { A.snd('scrape'); A.buzz([10, 30, 10]); if (e.why === 'order') A.hint = 'קיר נבנה מלמטה: קודם קו הבסיס, אחר כך שני הגבהים, ראש הקיר, ופני המילוי'; else { A.hint = 'הקו הזה לא שייך לתוכנית: קמט אדמדם. החץ מראה לאן הקו ממשיך'; const nx = M.need.find((q) => !M.locked.includes(q) && q.split('-').includes(M.anchor)); if (nx) { const to = nx.split('-').find((q) => q !== M.anchor); S.dir = { to, t: 1.8 }; } } }   // (the review of build 140: a crease shows the direction, not the end)
          else if (e.k === 'back') A.hint = 'הקו חזר: עוזבים אותו על צלב';
          return;
        }
        if (f.role === 'tab') { const d = S.tab ? S.tab.d : 0; S.tab = null; const e = M.fold(d); if (e) onFold(A); else if (d > 10) { M.foldShort(); A.hint = 'העלה נפל בחזרה: מושכים עוד'; A.snd('swoosh'); } return; }
        if (f.role === 'turn') { S.turn = null; return; }
      },
      frame(dt, A) {
        if (!M) return;
        M.step(dt);
        for (const k of ['elev', 'view']) { const d = S.want[k] - S.open[k]; if (Math.abs(d) > 1e-3) { S.open[k] += Math.sign(d) * Math.min(Math.abs(d), dt * 1.6); pose(); } }
        const out = A.drain(M, () => ({ x: C.x, y: C.y + 0.5, z: C.z - (M.leaf === 'plan' ? 0 : M.leaf === 'elev' ? LH : LH * 2) }));
        for (const e of out) if (e.k === 'rises') { S.rises.visible = true; S.rise = 0.001; A.snd('fanfare'); A.buzz([30, 40, 60]); S.flash = { s: 'הבניין קם מהדף!', t: 2 }; try { X.sparks(C.x, C.y + 1, C.z - LH * 2, 30); } catch (er) { /* */ } buildRise(A); }
        if (S.rise > 0 && S.rise < 1) { S.rise = Math.min(1, S.rise + dt * 0.8); S.rises.scale.y = S.rise; }
        if (S.dirty) { S.dirty = false; paint(); }
        if (S.flash) { S.flash.t -= dt; if (S.flash.t <= 0) S.flash = null; }
        if (S.dir) { S.dir.t -= dt; if (S.dir.t <= 0) S.dir = null; }
        const c = camOf(A), key = JSON.stringify(c); if (key !== S.camKey && A.landed) { S.camKey = key; try { X.shot(c.eye, c.aim, 0.8); } catch (er) { /* */ } }
        if (M.done && !A.finished && (M.lv !== 3 || S.rise >= 1) && Math.abs(S.want.elev - S.open.elev) < 1e-3) { const r = M.result(); A.finish(r, { q: r.q, errs: r.errs, lines: M.lv === 1 ? M.locked.slice() : [] }); }
      },
      draw(g, A) {
        if (!M) return;
        // the crosses brighten as the finger nears (96 dp), the line being dragged
        if (M.phase === 'draw') {
          const f = S.drag; if (f && M.anchor) { const a = crossScr(A, M.leaf, M.anchor); const nb = nearest(A, f, GRAM.snap); A.seg(a, f, nb ? '#FFD24A' : '#5A3A1A', 4); }
          for (const id of M.crosses()) { const q = crossScr(A, M.leaf, id); if (!q) continue; const d = f ? A.dist(f, q) : 999; if (d < 96) A.disc(q.x, q.y, 18, 'rgba(255,210,74,.25)', '#FFD24A', 2); if (id === M.anchor) A.disc(q.x, q.y, 14 + 3 * Math.sin(A.t * 6), null, '#FFF6C0', 3); }
          if (!M.anchor && !A.F.size) { const q = crossScr(A, M.leaf, M.lv === 2 ? 'c1b' : 'c1'); if (q) A.hand(q.x, q.y); }
          else if (M.anchor && !A.F.size && M.locked.length < 1) { const q = crossScr(A, M.leaf, M.anchor); if (q) A.hand(q.x + 30 * Math.sin(A.t * 2), q.y); }
          A.text(`${M.locked.length} / ${M.need.length} קווים`, A.W / 2, A.H - 30, { px: 16 });
          if (S.dir && M.anchor) { const a = crossScr(A, M.leaf, M.anchor), b = crossScr(A, M.leaf, S.dir.to); if (a && b) { const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = { x: (b.x - a.x) / L, y: (b.y - a.y) / L }, e2 = { x: a.x + u.x * 46, y: a.y + u.y * 46 }; A.seg(a, e2, 'rgba(255,226,122,' + Math.min(1, S.dir.t) + ')', 5); A.disc(e2.x, e2.y, 6, '#FFE27A'); } }
        }
        if (M.phase === 'fold') { const t = tabScr(A); if (t) { const dd = S.tab ? Math.min(GRAM.fold, S.tab.d) : 0; A.rr(t.x - 48, t.y - 32 - dd * 0.4, 96, 64, 10, 'rgba(217,199,154,.95)', '#7A5A3A', 3); A.text(`${Math.round(dd / GRAM.fold * 100)}%`, t.x, t.y - dd * 0.4, { px: 15, c: '#3A2810', stroke: false }); if (!A.F.size) { A.hand(t.x, t.y); A.text('⬆', t.x, t.y - 52 - 6 * Math.sin(A.t * 5), { px: 24 }); } } }
        if (S.gold9 > 0) { S.gold9 -= 1 / 60; A.rr(0, 0, A.W, A.H, 0, `rgba(255,210,74,${Math.max(0, S.gold9) * 0.5})`); }   // (round 3 of the review: all nine on their marks — a short gold flash before the hold locks)
        if (M.phase === 'view') { const on = viewMatch(A); A.text(`${on} / 9 נקודות על הסימנים`, A.W / 2, A.H - 30, { px: 16, c: on === 9 ? '#9EF08A' : '#FFF6E0' }); A.text(`${M.view.deg}°`, A.W * 0.25, A.H * 0.62, { px: 22 }); A.text('⟲ ⟳', A.W * 0.25, A.H * 0.62 + 30, { px: 26 }); if (!A.F.size && M.view.moves < 1) A.hand(A.W * 0.25 + 30 * Math.sin(A.t * 2), A.H * 0.55); }
        if (S.flash) A.text(S.flash.s, A.W / 2, A.H * 0.36, { px: 32, c: '#FFE27A' });
      },
      at() { return C ? { x: C.x, y: C.y + 0.5, z: C.z } : null; },
      dbg() { return M ? { phase: M.phase, leaf: M.leaf, anchor: M.anchor, locked: M.locked.length + '/' + M.need.length, creases: M.creases.length, folds: M.foldsDone + '/' + M.folds.length, view: M.view.deg, pts: M.pts, max: M.max, done: M.done, q: M.quality(), open: S.open } : {}; },
    };
    // ── the leaves' places ──
    function pose() { S.piv.elev.rotation.x = -(1 - S.open.elev) * Math.PI; S.piv.view.rotation.x = -(1 - S.open.view) * Math.PI; if (S.leaves.elev && M && M.lv === 2) S.leaves.elev.material.opacity = 0.55 + 0.45 * S.open.elev; }
    const coordsOf = (leaf) => (leaf === 'plan' ? LC.plan : leaf === 'elev' ? LC.elev : LC.view(M.view.deg));
    function crossWorld(leaf, id) { const c = coordsOf(leaf)[id]; if (!c) return null; const ms = S.leaves[leaf]; ms.updateWorldMatrix(true, false); const v = new T.Vector3((c[0] - 0.5) * LW, 0.02, -(c[1] - LH0 / 2) * LW); return ms.localToWorld(v); }
    function crossScr(A, leaf, id) { const w = crossWorld(leaf, id); return w ? A.scr(w.x, w.y, w.z) : null; }
    function nearest(A, f, r) { let best = null, bd = r; for (const id of M.crosses()) { const q = crossScr(A, M.leaf, id); if (!q) continue; const d = A.dist(f, q); if (d <= bd) { bd = d; best = id; } } return best; }
    /** level C: how many of the nine points sit within 12 dp of their marks at the turn now (the review of build 140: the points converge, it is not a number to find) */
    function viewMatch(A) { const now = LC.view(M.view.deg), tg = LC.view(GRAM.viewOk); let n = 0; for (const id of Object.keys(tg)) { const a = leafScr(A, now[id]), b = leafScr(A, tg[id]); if (a && b && A.dist(a, b) <= 12) n++; } return n; }
    function leafScr(A, c) { if (!c) return null; const ms = S.leaves.view; ms.updateWorldMatrix(true, false); const w = ms.localToWorld(new T.Vector3((c[0] - 0.5) * LW, 0.02, -(c[1] - LH0 / 2) * LW)); return A.scr(w.x, w.y, w.z); }
    function tabScr(A) {
      // the tab at the free edge of the leaf to fold: the elevation's far edge when it lies on the plan (closed: its far edge is over the
      // plan's near edge), the view's likewise; level B the elevation's free edge, to fold it back
      if (M.phase !== 'fold') return null;
      const f = M.folds[M.foldsDone]; if (!f) return null;
      if (f === 'view') return A.scr(C.x, C.y + 0.3, C.z - LH / 2 - LH + LH * 0.95);
      if (f === 'back') return A.scr(C.x, C.y + 0.3, C.z - LH * 1.95);
      return A.scr(C.x, C.y + 0.3, C.z + LH * 0.45);
    }
    function camOf(A) {
      if (!C) return { eye: [0, 0, 0], aim: [0, 0, 1] };
      const k = !M ? 0 : M.phase === 'view' || (M.lv === 3 && M.foldsDone >= 2) ? 2 : (M.leaf === 'elev' && M.phase !== 'fold') || (M.lv === 2 && M.phase === 'fold') ? 1 : M.lv === 3 && M.foldsDone === 1 ? 1 : M.lv === 1 && M.foldsDone === 1 ? 0.5 : 0;
      const cz = C.z - LH * k + (M && M.phase === 'fold' && M.lv === 1 ? -LH * 0.25 : 0), asp = Math.max(1.3, (A.W || innerWidth) / (A.H || innerHeight)), s = Math.max(1, 2.1 / asp);
      const dr = (M && M.phase === 'draw' ? 0.8 : 1) * (slice1On() ? 1.3 : 1),   /* (prusa0: a step back, so the crew round the table is in the picture) */ az = M && M.phase === 'draw' ? cz + 0.7 : cz - 0.6;   // (drawing: closer, on the leaf's lower half where the crosses are)
      return { eye: [C.x, C.y + 10.5 * s * dr, az + 8.2 * s * dr], aim: [C.x, C.y, az] };
    }
    // ── the drawing of the leaves (papyrus, crosses, lines, creases) ──
    function paint() {
      for (const leaf of ['plan', 'elev', 'view']) {
        const t = S.tex[leaf]; if (!t) continue; const g = t.g, W = TEX[0], H = TEX[1];
        g.fillStyle = '#D9C79A'; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(120,90,40,.25)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(0, i * H / 26 + 4); g.lineTo(W, i * H / 26 + (i % 3)); g.stroke(); }   // (the papyrus' fibres)
        g.strokeStyle = '#7A5A3A'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
        const P = coordsOf(leaf), px = (c) => ({ x: c[0] * W, y: (1 - c[1] / LH0) * H });
        const ink = (a, b, c, w = 7, dash = null) => { const p = px(P[a]), q = px(P[b]); if (!P[a] || !P[b]) return; g.save(); if (dash) g.setLineDash(dash); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); g.restore(); };
        // what earlier sheets drew (the plan's lines from the save, in ink), the projected base line on an elevation just opened
        const s0 = X.M && X.M.st && X.M.st.s0, old = (s0 && s0.lines && s0.lines[R]) || [];
        if (leaf === 'plan' && !(M.lv === 1)) for (const sg of old) { const [a, b] = sg.split('-'); ink(a, b, '#4A3218', 6); }
        if (leaf === 'elev' && M.lv !== 2) ink('c1b', 'c2b', '#4A3218', 5, [18, 12]);
        if (leaf === 'view') {
          const tgt = LC.view(GRAM.viewOk); g.strokeStyle = 'rgba(255,210,74,.9)'; g.lineWidth = 5;
          for (const id of Object.keys(tgt)) { const p = px(tgt[id]); g.beginPath(); g.arc(p.x, p.y, 16, 0, Math.PI * 2); g.stroke(); }
          for (const sg of ['c1-c2', 'c1-p1', 'c2-p4', 'p1-p2', 'p2-p3', 'p3-p4']) ink(...sg.split('-'), M.view.deg === GRAM.viewOk ? '#C08A1A' : '#4A3218', 5);
          for (const id of Object.keys(P)) { const p = px(P[id]); g.fillStyle = '#4A3218'; g.beginPath(); g.arc(p.x, p.y, 9, 0, Math.PI * 2); g.fill(); }
        }
        if (M.leaf === leaf || (leaf === 'plan' && M.lv === 1) || (leaf === 'elev' && M.lv === 2)) {
          for (const sg of M.locked) { const [a, b] = sg.split('-'); ink(a, b, '#C08A1A', 9); }
          for (const sg of M.creases) { const [a, b] = sg.split('-'); ink(a, b, 'rgba(190,60,40,.55)', 5, [6, 10]); }
        }
        if (leaf !== 'view') for (const id of Object.keys(P)) {
          if (leaf === 'plan' && !M.fill && id[0] === 'd') continue; if (leaf === 'elev' && !M.fill && id[0] === 'f') continue;
          const p = px(P[id]); g.strokeStyle = '#B07A10'; g.lineWidth = 6; g.beginPath(); g.moveTo(p.x - 18, p.y); g.lineTo(p.x + 18, p.y); g.moveTo(p.x, p.y - 18); g.lineTo(p.x, p.y + 18); g.stroke();
          g.beginPath(); g.arc(p.x, p.y, 10, 0, Math.PI * 2); g.stroke();
        }
        t.tx.needsUpdate = true;
      }
    }
    function onLock(A, seg) {
      if (M.leaf !== 'plan' || M.lv !== 1) return;
      const [a, b] = seg.split('-').map((id) => pointOf(R, id)); if (!a || !b) return;
      try { groundLine(X, A.G, A.mat('#FFE9A0', { transparent: true, opacity: 0.6, depthWrite: false }), a, b, 1.4); } catch (e) { /* */ }   // (the pale gold line on the Mount, at once)
      try { const w = crossWorld('plan', seg.split('-')[1]); X.sparks(w.x, w.y + 0.2, w.z, 6); } catch (e) { /* */ }
    }
    function onFold(A) {
      const f = M.folds[M.foldsDone - 1]; A.snd('swoosh'); A.buzz([30, 30]);
      if (f === 'open') { S.want.elev = 1; A.hint = M.lv === 3 ? 'עכשיו פותחים את עלה המבט: משכו את הלשונית' : 'החזית נפתחה, וקו הבסיס שלה כבר מוקרן מהתוכנית'; }
      if (f === 'view') { S.want.view = 1; A.hint = 'סובבו את עלה המבט (גרירה הצידה, משמאל) עד שכל הנקודות יושבות על הסימנים'; }
      if (f === 'back') { S.want.elev = 0; A.hint = 'החזית קופלה על התוכנית: קו הבסיס ושני הקצוות יושבים על התוכנית. ננעל!'; }
      S.dirty = true;
    }
    function buildRise(A) {
      // the building rises from the view's leaf: the wall along its line, a course a level, in gold
      const gold = A.mat('#E8C25A', { metalness: 0.5, roughness: 0.35, emissive: '#5A3A00', emissiveIntensity: 0.35 });
      const cz = C.z - LH * 2;
      A.box(LW * 0.8, 1.4, 0.35, gold, C.x, 0.7, cz + LH * 0.3, S.rises); for (const s of [-1, 1]) A.box(0.35, 1.4, LH * 0.5, gold, C.x + s * LW * 0.4, 0.7, cz + LH * 0.05, S.rises);
      A.box(LW * 0.5, 0.9, LH * 0.25, gold, C.x, 0.45, cz - LH * 0.05, S.rises);
      S.rises.position.y = C.y + 0.08; S.rises.scale.y = 0.001;
    }
    // ── prusa0 ── (ירון 22.12: stage 0 the same way as stages 1–2) the crew, wrapped around the act's own frame/dispose
    let CW = null;
    { const f0 = def.frame, d0 = def.dispose;
      def.frame = function (dt, A) { const r = f0 ? f0.call(this, dt, A) : undefined; try { if (!CW && slice1On() && M) { CW = makeCrew(A, X); crewMake(A); } if (CW) { crewFrame(dt, A); if (M && M.done && !CW.fin) { CW.fin = 1; CW.cheer(); CW.say('end', END, 3200); } CW.frame(dt); } } catch (e) { /* */ } return r; };
      def.dispose = function (...a) { try { CW && CW.dispose(); } catch (e) { /* */ } return d0 ? d0.apply(this, a) : undefined; }; }
    const g0 = (A, x, z) => ({ x, y: A.ground(x, z), z });
    const every = (k, act, secs) => { const F = CW.men[k]; if (!F) return; F.__t = (F.__t || 0) + 1 / 60; if (F.__t > secs) { F.__t = 0; try { F.play(act, { restart: true, once: true }); } catch (e) { /* */ } } };
    const END = 'זאת התוכנית. לפיה הבונים יידעו איפה כל קיר עומד';
    function crewMake() { CW.man('yoav', 'banai-chason'); CW.man('h', 'uman-bniya', 'idle', '30-anach-v4');
      CW.say('start', 'זאת התוכנית של הבית. מתחילים מהרגל, ואז מקפלים: חזית ומבט', 4200); }
    function crewFrame(dt, A) {
      const g = C.y - 2.8;
      CW.put('yoav', { x: C.x - 5.2, y: g, z: C.z - 1.2 }, C); CW.put('h', { x: C.x + 4.8, y: g, z: C.z - 2.4 }, C);
      every('h', 'pickup', 4.5);
    }
    // ── /prusa0 ──
    return act3d(m, X, def);
  },
};
