/* ── build 158 ── h158/act-tapuach.js — station 6 "האפר לתפוח" on the altar's top (rules: m-tapuach.js).
 *  · PART 1: the black remains (cube-shapes, ash-covered) lie on the top; the strip of the SIDES is drawn as cells on the west edge.
 *    RIGHT drags a remain (drawn 72 dp up, its shadow cells where it would land: gold = fits, red = not); LEFT taps the turn button
 *    (90°). "לסובב" sends the remain the long way (fewer points).
 *  · PART 2: the ash as a field of columns that rise and fall; a SWIPE (one or two fingers) pushes a wave along it; a long stroke moves
 *    much, a short one little (level B: a long stroke onto a side at its angle slides down — From Dust). The two pyres' places glow
 *    as gold stones and must stay clean. The cone settles, glowing powder rises from its head. Level C: "נוי למזבח" — the camera pulls
 *    back over the whole court when the tall cone stands. */
import { GOVA1 } from '../dmuyot/gova.js'; import { ashRake } from '../olam/tnu-props.js';   // ── bamai-2 ──
import { makeTapuach, TAP, SPOTS } from './m-tapuach.js';
import { act3d } from '../h139/act3d.js';
import { S2, kohenMesh, TOP, visitOf, midSave, midGet, finishAct, quiet, lift, guide } from './kit158.js';
import { TITLES } from './plan158.js';
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-8 ──
import { MK } from '../world/mekomot.js';
import { ashField, charred } from '../olam/tnu-props.js';

const P = S2.tapuach, C = P.cell;
export const TAPUACH_ACT = {
  icon: '⛰', title: TITLES.tapuach,
  walkLine: () => `${TITLES.tapuach} · עולים לראש המזבח: שרידי אמש והאפר`,
  stand() { return { ...MK.ramp, face: [P.x, P.z] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1;
    const D = makeTapuach({ lv, n: visitOf(X, 'tapuach') });
    { const d = midGet({ X }, 'tapuach'); if (d) D.restore(d); }
    const G = D.G, half = (G - 1) / 2;
    let ev = 0, cols = [], pieces = [], sideCells = [], hold = null, drag = null, sel = 0, pulled = false, glow = 0, ash = null, raker = null, bounces = 0, tool9 = null, THREE9 = null; const goal = { x: 0, z: 0, set: false };
    const cellXZ = (x, y) => ({ x: P.x + (x - half) * C, z: P.z + (y - half) * C });
    const sideXZ = (x, y) => ({ x: P.sides.x + (y - (D.SH - 1) / 2) * 1.2, z: P.sides.z + (x - (D.SW - 1) / 2) * 1.2 });
    const def = {
      build(A) { A.hintY = 52;
        A.model = D; THREE9 = A.T;
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const p = cellXZ(x, y), b = A.box(C * 0.96, 1, C * 0.96, A.mat('#CFC8BC', { flatShading: true }), p.x, TOP, p.z); cols.push(b); if (TNUOT) A.G.remove(b); }
        if (TNUOT) { ash = ashField(A.T, G, C); ash.position.set(P.x, TOP + 0.02, P.z); A.G.add(ash); raker = kohenMesh(A); raker.userData.own7 = true; raker.position.set(P.x - 4, TOP, P.z - half * C - 1.6); A.G.add(raker); }   // ── tzevet-8 ── (one soft heap that is raked and grows: they were grey cubes)
        { const l = new A.T.PointLight('#FFC890', 70, 28, 1.6); l.position.set(P.x, TOP + 8, P.z); A.G.add(l); }   // the great pyre's light on the ash field
        for (const [x, y] of SPOTS) { const p = cellXZ(x, y); if (TNUOT) { const r = new A.T.Mesh(new A.T.RingGeometry(C * 0.36, C * 0.43, 36), new A.T.MeshBasicMaterial({ color: '#FFCF5A', transparent: true, opacity: 0.8 })); r.rotation.x = -Math.PI / 2; r.position.set(p.x, TOP + 0.1, p.z); A.G.add(r); } else A.box(C * 0.9, 0.08, C * 0.9, A.mat('#E9C46A', { emissive: '#C08A1A', emissiveIntensity: 0.5 }), p.x, TOP + 0.04, p.z); }
        for (let y = 0; y < D.SH; y++) for (let x = 0; x < D.SW; x++) { const p = sideXZ(x, y), b = A.box(1.1, 0.06, 1.1, A.mat('#6E655A', { transparent: true, opacity: 0.8 }), p.x, TOP + 0.03, p.z); sideCells.push(b); if (TNUOT) { b.visible = false; const l = new A.T.LineSegments(new A.T.EdgesGeometry(new A.T.PlaneGeometry(1.06, 1.06)), new A.T.LineBasicMaterial({ color: '#8A7A5C', transparent: true, opacity: 0.7 })); l.rotation.x = -Math.PI / 2; l.position.set(p.x, TOP + 0.04, p.z); A.G.add(l); const fl = new A.T.Mesh(new A.T.PlaneGeometry(1.0, 1.0), new A.T.MeshBasicMaterial({ color: '#FFCF5A', transparent: true, opacity: 0.4 })); fl.rotation.x = -Math.PI / 2; l.add(fl); fl.rotation.set(0, 0, 0); (A.side8 = A.side8 || []).push(l); } }
        D.pieces.forEach((pc, i) => { const g = new A.T.Group(); A.G.add(g); pieces.push(g); shapePiece(A, i); home(i); });
        A.stand = { x: P.x, z: P.z };
        syncCols();
        quiet(true, { x0: -60, x1: -15, z0: -25, z1: 30 }, 0.15);
      },
      cam() { return P.cam; },
      ready(A) { A.hint = D.phase === 'pack' ? 'גררו כל שריד אל המקום המסומן בצד המזבח. לא נכנס? סובבו אותו' : hintCone(); },
      claim(f, A) {
        if (D.done) return null;
        if (D.phase === 'pack') {
          const b = btns(A);
          if (Math.hypot(f.x - b.turn.x, f.y - b.turn.y) < 44) { if (D.turn(sel) != null) { shapePiece(A, sel); A.snd('ui'); } return null; }
          if (sovevOk() && Math.hypot(f.x - b.sovev.x, f.y - b.sovev.y) < 44) { const r = D.sovev(sel); if (r) { pieces[sel].visible = false; A.snd('thud'); nextSel(); } return null; }
          const i = pieceAt(A, f.x, f.y); if (i < 0) return null; sel = i; hold = i; drag = { x: f.x, y: f.y - lift(f.y) }; return 'piece';
        }
        if (D.phase === 'cone') { f.data = { pts: [[f.x, f.y]] }; return 'swipe'; }
        return null;
      },
      move(f, A) { if (f.role === 'piece') drag = { x: f.x, y: f.y - lift(f.y) }; if (f.role === 'swipe') f.data.pts.push([f.x, f.y]); },
      up(f, A) {
        if (f.role === 'piece') {
          const at = drop(A); drag = null; const i = hold; hold = null; if (!at) { home(i); return; }
          const r = D.put(i, at.ax, at.ay);
          if (r === 'bounce') { bounces++; home(i); A.pop(f.x, f.y - 90, 'לא נכנס כך: סובבו או נסו מקום אחר', '#DDE6FF'); A.buzz(20); }
          else { placePiece(i); A.snd('thud'); A.buzz(12); try { const q = sideXZ(at.ax, at.ay); X.dust(q.x, TOP + 0.4, q.z, 8, 1); } catch (e) { /* */ } nextSel(); }
        }
        if (f.role === 'swipe') {
          const pts = f.data.pts; const a = pts[0], b = pts[pts.length - 1];
          const pa = A.onPlane(a[0], a[1], { x: 0, y: TOP + 0.5, z: 0 }), pb = A.onPlane(b[0], b[1], { x: 0, y: TOP + 0.5, z: 0 }); if (!pa || !pb) return;
          const dx = pb.x - pa.x, dz = pb.z - pa.z, L = Math.hypot(dx, dz); if (L < C * 0.6) return;
          const dir = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)];
          const path = []; for (const [sx, sy] of pts) { const p = A.onPlane(sx, sy, { x: 0, y: TOP + 0.5, z: 0 }); if (!p) continue; const cx = Math.round((p.x - P.x) / C + half), cy = Math.round((p.z - P.z) / C + half); path.push([cx, cy]); if (dir[0]) { path.push([cx, cy - 1], [cx, cy + 1]); } else { path.push([cx - 1, cy], [cx + 1, cy]); } }
          const k = Math.max(0.25, Math.min(0.8, L / (C * 6)));
          goal.to = Math.atan2(pa.z - P.z, pa.x - P.x);
          let r = D.swipe(path, dir[0], dir[1], k); { const a2 = Math.abs(dx), b2 = Math.abs(dz); if (D.sweep && !D.done && Math.min(a2, b2) > 0.45 * Math.max(a2, b2)) r = D.swipe(path, dir[0] ? 0 : Math.sign(dx), dir[0] ? Math.sign(dz) : 0, k) || r; }   // (a slanted stroke of a first-level child: both ways of it)
          A.snd(r === 'avalanche' ? 'crack' : 'whoosh'); A.buzz(r === 'avalanche' ? 26 : 8);
          if (r === 'avalanche') A.pop(A.W / 2, 220, 'הצד היה תלול: האפר החליק. דחיפות קצרות ליד הראש', '#FFC0A0');
          syncCols(); midSave(A, 'tapuach', D.snapshot());
        }
      },
      frame(dt, A) {
        if (drag && hold != null) { const p = A.onPlane(drag.x, drag.y, { x: 0, y: TOP + 1.2, z: 0 }); if (p) { const g = pieces[hold].position, c = mid9(hold); g.set(p.x - (c.x - g.x), TOP + 1.2, p.z - (c.z - g.z)); } }   // (the remain itself goes with the finger: it was a black square)
        glow = Math.max(0, glow - dt); if (ash) ash.userData.tick(dt); if (raker) rake(dt);
        for (; ev < D.events.length; ev++) {
          const e = D.events[ev];
          if (e.k === 'packDone') { A.hint = hintCone(); for (const b of sideCells) b.material = A.mat('#3A332C'); for (const l of A.side8 || []) l.visible = false; midSave(A, 'tapuach', D.snapshot()); }
          if (e.k === 'spill') { try { const q = cellXZ(Math.max(0, Math.min(G - 1, e.x | 0)), Math.max(0, Math.min(G - 1, e.y | 0))); X.dust(q.x, TOP + 0.3, q.z, 6, 1.4); } catch (er) { /* */ } }
          if (e.k === 'dirty') A.pop(A.W / 2, 250, 'אפר נגע במקום המערכה: הדפו אותו משם', '#FFC0A0');
          if (e.k === 'cone') { glow = 3; A.snd('chime'); try { X.sparks(P.x, TOP + e.h * 0.6 + 1, P.z, 30); } catch (er) { /* */ } if (lv === 3 && !pulled) { pulled = true; try { X.shot([10, 70, 60], [P.x, TOP, P.z], 2.2); } catch (er) { /* */ } } }
          if (e.k === 'done') { const r = D.result(); setTimeout(() => finishAct(A, r, r.out, lv === 3 ? 'נוי למזבח' : 'התפוח עומד'), lv === 3 ? 2400 : 900); }
        }
        if (glow > 0) for (let i = 0; i < 2; i++) { try { X.dust(P.x, TOP + D.centre() * 0.6 + 0.6, P.z, 1, 0.6); } catch (e) { /* */ } }
        A.drain(D, () => A.at());
      },
      draw(g, A) {
        if (D.phase === 'pack') {
          const b = btns(A);
          A.button(b.turn.x, b.turn.y, 40, '⟳', { label: 'סיבוב' }); if (sovevOk()) A.button(b.sovev.x, b.sovev.y, 36, '↷', { label: 'לסובב' });
          if (!D.pieces.some((p) => p.at) && pieces[sel]) { const p = sideXZ((D.SW - 1) / 2, 0); guide(A, A.scr(mid9(sel).x, TOP + 0.5, mid9(sel).z), A.scr(p.x, TOP + 0.1, p.z)); }
          if (drag && hold != null) { const at = drop(A); const pc = D.pieces[hold]; const cells = D.cellsOf(pc); const ok = at && D.canPut(hold, at.ax, at.ay); if (at) for (const [x, y] of cells) { const p = sideXZ(x + at.ax, y + at.ay); const q = A.scr(p.x, TOP + 0.1, p.z); A.disc(q.x, q.y, 12, ok ? 'rgba(255,210,90,.7)' : 'rgba(230,70,50,.6)'); } }
          const w9 = pieces[sel] && mid9(sel), q = w9 && A.scr(w9.x, TOP + 0.6, w9.z); if (q && !drag) A.disc(q.x, q.y, 44, null, '#FFD24A', 3);
          A.text(`בצדדים: ${D.pieces.filter((p) => p.at).length} · לסובב: ${D.pieces.filter((p) => p.sovev).length}`, A.W / 2, 106, { px: 15 });
        }
        if (D.phase === 'cone') {
          const f = A.has('swipe'); if (f && f.data.pts.length > 1) { const a = f.data.pts[0], b = f.data.pts[f.data.pts.length - 1]; A.seg({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }, 'rgba(230,225,215,.75)', 10); }
          aim(A); A.text(lv === 3 ? 'תפוח גבוה ויפה — נוי למזבח' : 'ערמו את האפר אל העיגול. מקומות האש נשארים נקיים', A.W / 2, 106, { px: 15 });
          if (D.waves < 2) { const e = D.edge(), a = cellXZ(e[0], e[1]); guide(A, A.scr(a.x, TOP + 0.3, a.z), A.scr(P.x, TOP + 0.5, P.z)); }
        }
      },
      at() { return { x: P.x, y: TOP + 2, z: P.z }; },
      dbg() { return { phase: D.phase, pts: D.pts, centre: +D.centre().toFixed(2), share: +D.coneShare().toFixed(2), dirty: D.isDirty(), done: D.done }; },
      dispose() { quiet(false); },
    };
    /* the kohen with the rake: he walks round the heap to where the ash is pushed from, and rakes toward its middle */
    function rake(dt) {
      const p = raker.position, u = raker.userData; if (!goal.set) { goal.set = true; goal.a = Math.atan2(p.z - P.z, p.x - P.x); goal.r = Math.hypot(p.x - P.x, p.z - P.z); goal.to = goal.a; }
      let d = goal.to - goal.a; d = Math.atan2(Math.sin(d), Math.cos(d)); const go = Math.abs(d) > 0.04; if (go) goal.a += Math.sign(d) * Math.min(Math.abs(d), dt * 0.5);
      p.set(P.x + Math.cos(goal.a) * goal.r, TOP, P.z + Math.sin(goal.a) * goal.r); raker.rotation.y = go ? Math.atan2(-Math.sin(goal.a) * Math.sign(d), Math.cos(goal.a) * Math.sign(d)) : Math.atan2(P.x - p.x, P.z - p.z); u.dmutAct = go ? null : D.done ? 'cheer' : GOVA1 ? 'idle' : 'sweep';
      if (GOVA1) {   // ── bamai-2 ── (he swept with empty hands: the rake lies in the ash before him, both hands on its shaft, long slow draws toward the middle)
        const T = raker.position.constructor, K = tool9 || (tool9 = { g: ashRake(THREE9), a: new T(), c: new T(), R: new T(), L: new T(), t: 0 }); if (!K.g.parent) raker.parent.add(K.g); if (!u.dmutReach) u.dmutReach = () => (D.done ? null : K);
        K.t += dt; const f = raker.rotation.y, sx = Math.sin(f), sz = Math.cos(f), o = go ? 0.9 : 1.9 + 0.55 * Math.sin(K.t * 1.7), lift = go ? 0.5 : Math.max(0, -Math.cos(K.t * 1.7)) * 0.22; K.g.visible = !D.done;
        K.a.set(p.x + sx * o, TOP + 0.55 + lift, p.z + sz * o); K.c.set(p.x + sx * 0.42 + sz * 0.1, TOP + 2.35, p.z + sz * 0.42 - sx * 0.1); K.g.userData.set(K.a, K.c); const L0 = K.a.distanceTo(K.c) / 3.4; K.g.userData.at(Math.min(0.97, L0 + 0.02), K.L); K.g.userData.at(Math.max(0.3, L0 - 0.24), K.R);
      }
    }
    /* the sovev is the way out only when a remain has no place in the sides, or after three tries (27.12: three taps on it skipped the work) */
    function sovevOk() { if (bounces >= 3) return true; const p = D.pieces[sel]; if (!p || p.at || p.sovev) return false; const r0 = p.r; let ok = false; for (let r = 0; r < 4 && !ok; r++) { p.r = r; for (let y = -1; y <= D.SH && !ok; y++) for (let x = -1; x <= D.SW && !ok; x++) ok = D.canPut(sel, x, y); } p.r = r0; return !ok; }
    /* the middle, ringed on the ash itself, and how much of the apple stands (27.12: 71 strokes and nobody knew where to and when it ends) */
    function aim(A) {
      const k = D.progress(), pts = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; pts.push(A.scr(P.x + Math.cos(a) * C * 1.9, TOP + 0.25, P.z + Math.sin(a) * C * 1.9)); }
      for (let i = 0; i < 28; i++) A.seg(pts[i], pts[i + 1], i / 28 < k ? '#FFD24A' : 'rgba(255,240,200,.55)', i / 28 < k ? 6 : 3);
      const q = A.scr(P.x, TOP + 0.2, P.z - C * 1.9); A.text(`התפוח ${Math.round(k * 100)}%`, q.x, Math.max(136, q.y - 14), { px: 16, c: '#FFE9A0' });
    }
    function hintCone() { return lv >= 2 ? 'החליקו מן השוליים פנימה: גל אפר. ליד הראש — דחיפות קצרות, אחרת הוא מחליק' : 'החליקו מן השוליים אל האמצע: כל החלקה דוחפת גל אפר'; }
    function btns(A) { const L = A.left(); void L; return { turn: { x: A.W * 0.325, y: A.H - 66 }, sovev: { x: A.W * 0.325, y: A.H - 160 } }; }
    function shapePiece(A, i) { const g = pieces[i]; while (g.children.length) g.remove(g.children[0]); if (TNUOT) { D.cellsOf(D.pieces[i]).forEach(([x, y], j) => { for (let n = 0; n < 2; n++) { const b = charred(A.T, 1.24, 0.27 + 0.05 * ((i + j + n) % 2), i * 9 + j * 3 + n); b.position.set(y * 1.2 + (n - 0.5) * 0.5, -0.02 + 0.05 * ((j + n) % 2), x * 1.2); b.rotation.y = Math.PI / 2 + 0.09 * Math.sin(i * 3 + j * 5 + n); g.add(b); } }); return; } for (const [x, y] of D.cellsOf(D.pieces[i])) { const b = new A.T.Mesh(new A.T.BoxGeometry(1.0, 0.55, 1.0), A.mat('#262220', { flatShading: true })); b.position.set(y * 1.2, 0, x * 1.2); b.castShadow = true; g.add(b); const a = new A.T.Mesh(new A.T.BoxGeometry(1.02, 0.1, 1.02), A.mat('#9C948A')); a.position.set(y * 1.2, 0.3, x * 1.2); g.add(a); } }
    function home(i) { pieces[i].position.set(P.x + 0.6 + (i % 2) * 2.6, TOP + 0.7, P.z - 4 + i * 2.8); }
    function mid9(i) { const c = D.cellsOf(D.pieces[i]), g = pieces[i].position; let x = 0, z = 0; for (const [a, b] of c) { x += b * 1.2; z += a * 1.2; } return { x: g.x + x / c.length, z: g.z + z / c.length }; }   // (its middle: the group's own point is its corner)
    function placePiece(i) { const pc = D.pieces[i], g = pieces[i]; const p = sideXZ(pc.at[0], pc.at[1]); g.position.set(p.x, TOP + 0.3, p.z); }
    function nextSel() { const j = D.pieces.findIndex((p) => !p.at && !p.sovev); if (j >= 0) sel = j; }
    function pieceAt(A, x, y) { let best = -1, bd = 60; pieces.forEach((g, i) => { const pc = D.pieces[i]; if (pc.at || pc.sovev) return; const w = mid9(i), q = A.scr(w.x, TOP + 0.5, w.z), d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = i; } }); return best; }
    /* where the dragged remain would lie: the finger holds its middle, and it slides to the nearest free place (27.12: it was held by its corner cell and a hair's breadth away "did not fit") */
    function drop(A) {
      if (!drag || hold == null) return null; const p = A.onPlane(drag.x, drag.y, { x: 0, y: TOP, z: 0 }); if (!p) return null;
      const c = D.cellsOf(D.pieces[hold]), mx = c.reduce((s, q) => s + q[0], 0) / c.length, my = c.reduce((s, q) => s + q[1], 0) / c.length, fx = (p.z - P.sides.z) / 1.2 + (D.SW - 1) / 2 - mx, fy = (p.x - P.sides.x) / 1.2 + (D.SH - 1) / 2 - my;
      if (fx < -3 || fx > D.SW + 2 || fy < -2.5 || fy > D.SH + 1.5) return null;
      let best = null, bd = lv === 1 ? 2.6 : 1.2; for (let ax = 0; ax < D.SW; ax++) for (let ay = 0; ay < D.SH; ay++) { const d = Math.hypot(ax - fx, ay - fy); if (d < bd && D.canPut(hold, ax, ay)) { bd = d; best = { ax, ay }; } }
      return best || { ax: Math.round(fx), ay: Math.round(fy) };
    }
    function syncCols() { if (ash) { ash.userData.sync((x, y) => D.at(x, y)); return; } for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const h = D.at(x, y), b = cols[y * G + x]; b.visible = h > 0.03; b.scale.y = Math.max(0.05, h * 0.6); b.position.y = TOP + b.scale.y / 2; } }
    const act = act3d(m, X, def);
    act.bot = () => ({ D, sync: syncCols });
    return act;
  },
};
