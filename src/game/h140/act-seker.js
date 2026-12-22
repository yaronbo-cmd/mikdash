/* ── build 140 ── h140/act-seker.js — document 1 "דו"ח 0: מגילת סקר ההר" in the world (spec v5 §3.1, §12.1, §14.6; the rules: m-seker.js).
 * In the region itself, on its survey line (BOOK.s00.points: p1 … p4 thirty amot inside the wall line, d1 … d3 the depth points, the
 * outlets o1 … o3 on the wall line). Everything is a thing: the chorobates (a long levelling table on four legs, its two plumbs, the
 * water channel on its back), the staffs with their pennants, the marked rope and its bob, the jug, the drain's sign, and the SCROLL
 * on its board in the lower-left third of the screen, which draws itself as he measures (a profile line, rock and earth signs, the
 * depth's knots, the water's way) — never a line of text to read.
 *  · LEFT: turn the chorobates toward the staff of the station before (drag sideways anywhere on the left half); level C: drag the
 *    drain's sign to an outlet.
 *  · RIGHT: the leg's slider (bottom-right) levels it; the seal (over it) presses the measurement into the scroll; level B: a tap on
 *    the channel's cover pours the water; the rope pulled down (drag down on the right half) at a depth point; level C: hold the jug.
 *  · the camera behind the chorobates looking along the line to the staff (§12.1), the kohen out of the picture while his hands work.
 *  · what is measured stays: a stake and a pennant at every station, the fill's gold ghost over the depth points (world0.js). */
import { slice1On } from '../h165/slice1-bkia.js';   // ── prusa0 ──
import { makeCrew } from '../h146/slice2.js';   // ── prusa0 ── stage 0 inside the living world: יואב and a crew beside the child (?slice1=0: as 140) ── /prusa0 ──
import { BOOK } from '../world/grid.js';
import { makeSeker, SEKER } from './m-seker.js';
import { act3d, DP } from '../h139/act3d.js';

const D2R = Math.PI / 180;
const P0 = (r, id) => { const P = BOOK.s00.points[r] || BOOK.s00.points.sw; return P[id]; };
/** the knots wanted at a depth point: the level line (the stations' mean ground) less the ground there, in knots of ~2.5 amot (1..8) */
export function knotsFor(ground, region) {
  const P = BOOK.s00.points[region] || BOOK.s00.points.sw, yH = Math.max(...['p1', 'p2', 'p3', 'p4'].map((k) => ground(P[k].x, P[k].z)));
  return ['d1', 'd2', 'd3'].map((k) => Math.max(1, Math.min(8, Math.round((yH - ground(P[k].x, P[k].z)) / 2.5) || 1)));
}
/** the water's way from a point (§15.8.7): from cell to cell (25 amot), the lowest of the eight neighbours (ties: N, NE, E, SE, S, SW,
 *  W, NW), until the wall line or a puddle; the outlet nearest where it ends */
export function waterWay(ground, region, from) {
  const P = BOOK.s00.points[region] || BOOK.s00.points.sw, n = P.inward, c1 = P.c1;
  const inn = (x, z) => (x - c1.x) * n.x + (z - c1.z) * n.z;
  const NB = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
  const way = [{ ...from }]; let p = { ...from };
  for (let k = 0; k < 12; k++) {
    if (inn(p.x, p.z) <= 0) break;
    const h = ground(p.x, p.z); let best = null, bh = h;
    for (const [dx, dz] of NB) { const q = { x: p.x + dx * 25, z: p.z + dz * 25 }, hq = ground(q.x, q.z); if (hq < bh - 1e-6) { bh = hq; best = q; } }
    if (!best) break; p = best; way.push({ ...p });
  }
  const end = way[way.length - 1], outs = ['o1', 'o2', 'o3'].map((id) => ({ id, ...P[id], d: Math.hypot(P[id].x - end.x, P[id].z - end.z), h: ground(P[id].x, P[id].z) }));
  const lo = Math.min(...outs.map((o) => o.h));
  return { way, puddle: inn(end.x, end.z) > 0, ok: outs.filter((o) => o.h <= lo + 1).map((o) => o.id), outs };
}

export const SEKER_ACT = {
  icon: '📜', title: 'דו"ח 0: סקר ההר',
  walkLine: (m, X) => { const w = X.M && X.M.stationOf('seker'); const r = w && BOOK.s01.site.regions[w.region]; return `אל תחנות הסקר${r ? ' ב' + r.name : ''}: מודדים את ההר`; },
  stand(m, X) { const w = (X.M && X.M.stationOf('seker')) || { region: 'sw' }, p = P0(w.region, 'p1'), n = BOOK.s00.points[w.region || 'sw'].inward; return { x: p.x + n.x * 8, z: p.z + n.z * 8, face: [p.x, p.z] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, R = 'sw', way = null;
    const S = { kLeg: 0, legOn: false, aimX: null, pullY: null, jugOn: false, sign: null, flow: 0, scroll: [], ghost: [], flash: null, wayShown: 0, camKey: '' };
    const T = X.THREE;
    const pt = (id) => P0(R, id);
    const gy = (p) => X.ground ? Math.max(X.ground(p.x, p.z), 0 - 1e9) : 0;
    const def = {
      build(A) {
        R = A.region && BOOK.s00.points[A.region] ? A.region : 'sw';
        const G = (x, z) => A.ground(x, z);
        const ex = waterWay(G, R, pt('d2'));
        M = makeSeker({ lv: A.lv, region: R, knots: knotsFor(G, R), exits: { ids: ['o1', 'o2', 'o3'], ok: ex.ok } }); A.model = M; way = ex;
        A.stand = pt('p1');
        const wood = A.mat('#8A6440', { flatShading: true }), dark = A.mat('#5A4028', { flatShading: true });
        // the chorobates: the beam (8 amot), four legs, the channel on its back, two plumbs
        S.cho = new T.Group(); A.G.add(S.cho);
        A.box(8, 0.35, 0.7, wood, 0, 3.1, 0, S.cho); for (const [x, z] of [[-3.6, -0.3], [3.6, -0.3], [-3.6, 0.3], [3.6, 0.3]]) A.box(0.22, 3, 0.22, dark, x, 1.5, z, S.cho);
        for (const x of [-3.2, 3.2]) A.box(0.12, 1.6, 0.6, dark, x, 2.1, 0.42, S.cho);   // (the cross pieces where the plumbs hang, Vitruvius 8.5)
        S.chan = A.box(6.6, 0.06, 0.24, A.mat('#3A2A1A'), 0, 3.3, 0, S.cho);
        S.water = A.box(6.4, 0.07, 0.2, A.mat('#6EA8D8', { emissive: '#1A4A7A', emissiveIntensity: 0.4 }), 0, 3.3, 0, S.cho); S.water.visible = false;
        S.plumbs = [-3.2, 3.2].map((x) => { const g = new T.Group(); g.position.set(x, 2.85, 0.55); const l = A.box(0.02, 1.2, 0.02, A.mat('#E8DCC0'), 0, -0.6, 0, g); const b = A.cyl(0.08, 0.2, A.mat('#5A5A5A'), g, 8); b.position.y = -1.25; void l; S.cho.add(g); return g; });
        // the staffs at the stations and the corner (a pole with marks and a pennant)
        S.staffs = {};
        for (const id of ['c1', 'p1', 'p2', 'p3', 'p4']) { const p = pt(id), y = A.ground(p.x, p.z), g = new T.Group(); g.position.set(p.x, y, p.z); A.box(0.18, 6, 0.18, A.mat('#C9A86A'), 0, 3, 0, g); for (let k = 1; k < 6; k++) A.box(0.24, 0.08, 0.24, A.mat('#7A2A1A'), 0, k, 0, g); const f = A.box(1.6, 1, 0.04, A.mat('#C8402E', { side: T.DoubleSide }), 0.8, 5.4, 0, g); f.castShadow = false; A.G.add(g); S.staffs[id] = g; }
        // the rope and its bob (B, C); the fill's ghost over each depth point
        S.rope = A.cyl(0.05, 1, A.mat('#C9A86A'), A.G, 6); S.rope.visible = false;
        S.bob = A.cyl(0.25, 0.5, A.mat('#5A5A5A'), A.G, 8); S.bob.visible = false;
        S.level = A.box(1, 0.08, 0.08, A.mat('#FFD24A', { emissive: '#7A5200', emissiveIntensity: 0.6 })); S.level.visible = false;
        S.ghost = [0, 1, 2].map((j) => { const p = pt('d' + (j + 1)), b = A.box(12, 1, 12, A.mat('#FFD24A', { transparent: true, opacity: 0.2, depthWrite: false }), p.x, A.ground(p.x, p.z), p.z); b.castShadow = false; b.visible = false; return b; });
        // the jug, the drain's sign, the outlets (C)
        S.jug = A.cyl(0.5, 1.1, A.mat('#A0643A', { flatShading: true }), A.G, 8); S.jug.visible = false;
        S.signM = A.box(1.2, 1.6, 0.1, A.mat('#3A6AA8', { emissive: '#102A4A', emissiveIntensity: 0.4 })); S.signM.visible = false;
        S.way = null;
        place(A);
        X.kohen(false);
      },
      cam(A) { return camOf(A); },
      ready(A) {
        A.hint = 'גררו הצידה (משמאל) כדי לכוון את הכורובטס אל המוט עם הדגל';
        A.bot = { left: () => ({ x: A.W * 0.25, y: A.H * 0.55 }), leg: () => A.right(), seal: () => sealBtn(A), cover: () => coverBtn(A), jug: () => jugBtn(A), exit: (id) => exitScr(A, id), sign: () => signScr(A), rope: () => ({ x: A.W * 0.7, y: A.H * 0.4 }), station: (i) => stationScr(A, i) };
      },
      claim(f, A) {
        if (!M || M.done) return null;
        const Rc = A.right();
        if (A.dist(f, sealBtn(A)) <= 36) return 'seal';
        if (M.phase === 'loop' && M.loop.yellow) { for (let i = 0; i < 4; i++) { const q = stationScr(A, i); if (q && A.dist(f, q) <= 48) { f.data = { i }; return 'redo'; } } return null; }
        if (M.phase === 'station') {
          const s = M.cur();
          if (M.lv >= 2 && !M.water && A.dist(f, coverBtn(A)) <= 36) return 'cover';
          if (s && s.aimed && Math.abs(f.x - Rc.x) <= 56 && f.y >= Rc.y - 130 && f.y <= Rc.y + 110) { S.k0 = s.k; return 'leg'; }
          if (s && !s.aimed && f.x < A.W * 0.62) { S.aimX = f.x; return 'aim'; }
          return null;
        }
        if (M.phase === 'depth') { if (f.x > A.W * 0.45) { S.pullY = f.y; return 'pull'; } return null; }
        if (M.phase === 'drain') {
          if (!M.jug.flowed && A.dist(f, jugBtn(A)) <= 40) { S.jugOn = true; return 'jug'; }
          if (M.jug.flowed && !M.jug.sealed) { const q = signScr(A); if (A.dist(f, q) <= 48 || f.x < A.W * 0.5) { S.sign = { x: f.x, y: f.y }; return 'sign'; } }
        }
        return null;
      },
      move(f, A) {
        if (f.role === 'aim' && S.aimX != null) { const e = M.aim((f.x - S.aimX) * 0.35); S.aimX = f.x; if (e && e.k === 'aimed') { A.snd('stone'); A.buzz(14); A.hint = M.lv >= 2 && !M.water ? 'הרוח מנדנדת את האנכים: הקישו על מכסה התעלה (💧) ומזגו מים' : 'משכו את רגל הכורובטס (מימין) עד ששני האנכים על הסימנים'; place(A); } }
        if (f.role === 'leg') { M.leg(Math.max(0, Math.min(1, S.k0 + (f.y - f.y0) / DP.slider))); }
        if (f.role === 'pull' && S.pullY != null) { const e = M.pull(f.y - S.pullY); S.pullY = f.y; void e; }
        if (f.role === 'sign') { S.sign = { x: f.x, y: f.y }; }
      },
      up(f, A) {
        const tap = A.dist(f, { x: f.x0, y: f.y0 }) < 30;
        if (f.role === 'seal') { if (!tap) return; seal(A); return; }
        if (f.role === 'cover') { if (!tap) return; M.pour(); A.snd('water'); A.buzz(10); A.hint = 'המים בתעלה: הם לא מתנדנדים. פלסו לפי קו המים'; return; }
        if (f.role === 'aim') { S.aimX = null; return; }
        if (f.role === 'pull') { S.pullY = null; return; }
        if (f.role === 'jug') { S.jugOn = false; M.jugLet(); return; }
        if (f.role === 'redo') { if (!tap) return; const e = M.remeasure(f.data.i); if (e) { A.hint = e.red ? 'זו התחנה השגויה! פלסו אותה שוב' : 'התחנה הזאת הייתה בסדר. פלסו אותה שוב, או בחרו אחרת אחר כך'; S.camKey = ''; place(A); } return; }
        if (f.role === 'sign') { const best = ['o1', 'o2', 'o3'].map((id) => ({ id, d: A.dist(f, exitScr(A, id)) })).sort((a, b) => a.d - b.d)[0]; S.sign = null; if (best && best.d <= 70) { M.drainTo(best.id); A.snd('stone'); A.hint = 'סימן הניקוז ביציאה. הקישו על החותם כדי לרשום'; } return; }
      },
      frame(dt, A) {
        if (!M) return;
        M.step(dt, !!A.has('leg'));
        if (S.jugOn) M.jugHold(dt);
        const out = A.drain(M, () => worldAt());
        for (const e of out) {
          if (e.k === 'locked') { A.snd('tier'); A.buzz([20, 30, 20]); S.flash = { s: 'מפולס!', t: 1 }; A.hint = 'הכורובטס מפולס. הקישו על חותם המגילה (🔏)'; try { const p = worldAt(); X.sparks(p.x, p.y + 3.5, p.z, 10); } catch (er) { /* */ } }
          if (e.k === 'sealed') { A.snd('rope'); S.scroll.push({ k: 'st', i: e.i }); }
          if (e.k === 'next') { S.camKey = ''; place(A); A.hint = e.phase === 'depth' ? 'נקודת עומק: משכו את החבל למטה (בחצי הימני). עוצרים כשהאנך נוגע בקרקע' : e.phase === 'drain' ? 'החזיקו את הכד (מימין) מעל הנקודה המסומנת: לאן המים זורמים?' : `לתחנה הבאה (${(M.cur() && M.cur().name) || ''}): כוונו אל המוט של התחנה שלפניה`; }
          if (e.k === 'knot') { A.snd(e.touch ? 'stone' : 'rope'); if (e.touch) { A.buzz(30); A.hint = 'האנך נגע בקרקע: החבל התרפה. הקישו על החותם'; } else if (e.past) A.hint = 'החבל מתפתל על הקרקע: יותר מדי. החזירו קצת למעלה'; else if (e.near) { A.buzz([8, 20, 8]); A.hint = 'האנך כמעט בקרקע: עוד קשר אחד, לאט'; } else A.buzz(6); }   // (the review of build 140: a warning knot before the ground)
          if (e.k === 'depthSealed') { S.scroll.push({ k: 'dp', j: e.j, err: e.err }); A.hint = e.err === 0 ? 'עומק מדויק!' : `טעות של ${Math.abs(e.err)} ${Math.abs(e.err) === 1 ? 'קשר' : 'קשרים'}: נשמר בגיליון`; }
          if (e.k === 'flow') { S.wayShown = 3; A.snd('water'); A.buzz(20); A.hint = 'ראו לאן המים זרמו. גררו את סימן הניקוז (משמאל) אל אחת משלוש היציאות'; }
          if (e.k === 'drainSealed') { S.scroll.push({ k: 'drain', ok: e.ok }); A.hint = e.ok ? 'הניקוז במקום הנמוך!' : 'המים לא יגיעו לשם: היציאה הזאת לא הנמוכה'; }
          if (e.k === 'loopOpen') { A.hint = 'המעגל לא נסגר: התחנה האחרונה לא חזרה לגובה הראשונה. הקישו על תחנה כדי למדוד אותה שוב'; S.camKey = ''; place(A, true); }
          if (e.k === 'loopClosed') { S.flash = { s: 'המעגל נסגר!', t: 1.4 }; A.snd('fanfare'); }
        }
        if (S.wayShown > 0) S.wayShown -= dt;
        if (S.flash) { S.flash.t -= dt; if (S.flash.t <= 0) S.flash = null; }
        dyn(A);
        if (M.done && !A.finished) { const r = M.result(); A.finish(r, { q: r.q, errs: r.errs, knots: M.depth.map((d) => (d.sealed ? d.knots : 0)), drain: M.jug.drain || null }); }
      },
      draw(g, A) {
        if (!M) return;
        drawScroll(g, A);
        const Rc = A.right(), s = M.cur();
        // the plumbs against their marks (§12.1): two little gauges over the chorobates' ends
        if (M.phase === 'station' && s) {
          const L = A.scr(choWorld(-3.2, 2.2)), Rr = A.scr(choWorld(3.2, 2.2)), dev = Math.max(-60, Math.min(60, s.dev)), ok = Math.abs(s.dev) <= (s.mark || SEKER.mark);
          const mw = (s.mark || SEKER.mark) * 0.6; for (const q of [L, Rr]) { A.rr(q.x - 40, q.y - 12, 80, 24, 8, 'rgba(25,16,6,.6)'); A.rr(q.x - mw, q.y - 10, 2 * mw, 20, 4, 'rgba(255,210,74,.28)'); A.seg({ x: q.x, y: q.y - 14 }, { x: q.x, y: q.y + 14 }, '#FFD24A', 3); A.disc(q.x + dev * 0.6, q.y, 7, ok ? '#9EF08A' : '#E8DCC0', '#222', 2); }
          A.text(`תחנה ${s.i + 1}: ${s.name || ''}`, A.W / 2, A.H - 24, { px: 16, c: s.ground === 'flat' ? '#FFF6E0' : '#FFD24A' });   // (round 2 of the review: each station its ground)
          if (!s.aimed) { A.text('⟷', A.W * 0.25, A.H * 0.62, { px: 34 }); A.text(`${Math.round(Math.abs(s.yaw))}°`, A.W * 0.25, A.H * 0.62 + 30, { px: 15 }); if (!A.F.size) A.hand(A.W * 0.25 + 30 * Math.sin(A.t * 2), A.H * 0.55); }
          A.vslider(Rc.x, Rc.y - 110, s.k, { icon: '🦵', label: 'רגל', fill: s.aimed ? undefined : 'rgba(100,100,100,.3)' });
          if (s.aimed && !s.touched && !A.F.size) A.hand(Rc.x, Rc.y - 60);
          if (M.lv >= 2 && !M.water) { const c = coverBtn(A); A.button(c.x, c.y, 30, '💧', { label: 'מכסה התעלה', px: 24 }); if (s.aimed && !A.F.size) A.hand(c.x, c.y); }
        }
        if (M.phase === 'depth') { const d = M.cur(); if (d) { A.text(`${d.knots} ${d.knots === 1 ? 'קשר' : 'קשרים'}`, A.W * 0.7, A.H * 0.3, { px: 22 }); if (!A.F.size && !d.knots) A.hand(A.W * 0.7, A.H * 0.4 + 20 * Math.sin(A.t * 3)); } }
        if (M.phase === 'drain') {
          if (!M.jug.flowed) { const j = jugBtn(A); A.button(j.x, j.y, 34, '🏺', { label: 'כד', px: 28 }); A.rr(j.x - 34, j.y + 46, 68, 8, 4, 'rgba(30,20,10,.6)'); A.rr(j.x - 34, j.y + 46, 68 * Math.min(1, M.jug.held / SEKER.jug), 8, 4, '#6EA8D8'); if (!A.F.size) A.hand(j.x, j.y); }
          else { for (const id of ['o1', 'o2', 'o3']) { const q = exitScr(A, id); A.disc(q.x, q.y, 22, M.jug.drain === id ? 'rgba(80,140,220,.7)' : 'rgba(30,20,10,.5)', '#BFE8FF', 3); } const q = S.sign || signScr(A); A.button(q.x, q.y, 28, '⤓', { fill: 'rgba(50,100,170,.85)', label: 'ניקוז', px: 24 }); }
        }
        if (M.phase === 'loop' && M.loop.yellow) for (let i = 0; i < 4; i++) { const q = stationScr(A, i); if (q) A.disc(q.x, q.y, 22 + 3 * Math.sin(A.t * 6), 'rgba(255,210,74,.5)', '#FFD24A', 3); }
        const sb = sealBtn(A), canSeal = (M.phase === 'station' && s && s.locked && !s.sealed) || (M.phase === 'depth' && s && s.knots > 0) || (M.phase === 'drain' && M.jug.drain && !M.jug.sealed);
        A.button(sb.x, sb.y, 32, '🔏', { fill: canSeal ? 'rgba(200,150,40,.9)' : 'rgba(30,20,10,.45)', label: 'חותם המגילה', px: 26 });
        if (canSeal && !A.F.size) A.hand(sb.x, sb.y);
        if (S.flash) A.text(S.flash.s, A.W / 2, A.H * 0.36, { px: 32, c: '#FFE27A' });
      },
      at() { return worldAt(); },
      dbg() { return M ? { phase: M.phase, i: M.i, st: M.st.map((s) => `${s.aimed ? 'A' : '-'}${s.locked ? 'L' : '-'}${s.sealed ? 'S' : '-'}${Math.round(s.dev)}`), water: M.water, depth: M.depth.map((d) => `${d.knots}/${d.target}${d.sealed ? 'S' : ''}`), jug: M.jug, loop: M.loop, pts: M.pts, max: M.max, done: M.done, q: M.quality() } : {}; },
    };
    // ── the places ──
    function curPos() { if (!M) return pt('p1'); if (M.phase === 'station' || M.phase === 'loop') return pt('p' + (M.i + 1)); if (M.phase === 'depth') return pt('d' + (M.i + 1)); return pt('d2'); }
    function aimTo() { const i = M ? M.i : 0; return M && (M.phase === 'station' || M.phase === 'loop') ? (i === 0 ? pt('c1') : pt('p' + i)) : pt('o2'); }
    function worldAt() { const p = curPos(); return { x: p.x, y: (X.ground ? X.ground(p.x, p.z) : 0) + 3.2, z: p.z }; }
    function choWorld(lx, ly) { const p = curPos(), t = aimTo(), a = Math.atan2(t.z - p.z, t.x - p.x) + (M && M.cur() && M.phase === 'station' ? M.cur().yaw * D2R : 0), ux = Math.cos(a), uz = Math.sin(a); const sx = -uz, sz = ux; void ux; return { x: p.x + sx * lx, y: S.cho.position.y + ly, z: p.z + sz * lx }; }
    function place(A, overview) {
      const p = curPos(), y = A.ground(p.x, p.z), t = aimTo();
      S.cho.position.set(p.x, y, p.z); S.cho.visible = M.phase === 'station';
      const yaw = (M.phase === 'station' && M.cur() ? M.cur().yaw : 0) * D2R, a = Math.atan2(t.z - p.z, t.x - p.x) + yaw;
      S.cho.rotation.y = -a - Math.PI / 2;   // (the beam across the line of sight: its length ⟂ the aim)
      const c = overview ? overview0(A) : camOf(A); const key = JSON.stringify(c); if (key !== S.camKey) { S.camKey = key; try { X.shot(c.eye, c.aim, 0.9); } catch (e) { /* */ } }
    }
    function overview0(A) { const a = pt('p1'), b = pt('p4'), m = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, n = BOOK.s00.points[R].inward, y = A.ground(m.x, m.z); return { eye: [m.x + n.x * 120, y + 110, m.z + n.z * 120], aim: [m.x, y, m.z] }; }
    function camOf(A) {
      if (!M) return { eye: [0, 0, 0], aim: [0, 0, 1] };
      const p = curPos(), y = A.ground(p.x, p.z);
      if (M.phase === 'depth') { const n = BOOK.s00.points[R].inward, P = BOOK.s00.points[R], ux = (P.c2.x - P.c1.x) / P.len, uz = (P.c2.z - P.c1.z) / P.len; return { eye: [p.x + n.x * 26 + ux * 10, y + 12, p.z + n.z * 26 + uz * 10], aim: [p.x, y + 3, p.z] }; }
      if (M.phase === 'drain') { const o = pt('o2'), n = BOOK.s00.points[R].inward; return { eye: [p.x + n.x * 70, y + 75, p.z + n.z * 70], aim: [(p.x + o.x) / 2, A.ground(o.x, o.z), (p.z + o.z) / 2] }; }
      const t = aimTo(), a = Math.atan2(t.z - p.z, t.x - p.x), ux = Math.cos(a), uz = Math.sin(a);
      return { eye: [p.x - ux * 16, y + 10, p.z - uz * 16], aim: [p.x + ux * 10, y + 1.8, p.z + uz * 10] };   // (the chorobates and its plumbs whole in the frame, the staff ahead)
    }
    const stationScr = (A, i) => { const p = pt('p' + (i + 1)); return A.scr(p.x, A.ground(p.x, p.z) + 4, p.z); };
    const exitScr = (A, id) => { const p = pt(id); return A.scr(p.x, A.ground(p.x, p.z) + 1, p.z); };
    const signScr = (A) => (M.jug.drain ? exitScr(A, M.jug.drain) : { x: A.left().x, y: A.left().y - 10 });
    const sealBtn = (A) => { const R2 = A.right(); return { x: R2.x - 96, y: R2.y - 40 }; };
    const coverBtn = (A) => { const R2 = A.right(); return { x: R2.x - 96, y: R2.y - 130 }; };
    const jugBtn = (A) => { const R2 = A.right(); return { x: R2.x, y: R2.y - 40 }; };
    function seal(A) { const e = M.seal(); if (!e) { const s = M.cur(); A.hint = M.phase === 'station' && s && !s.locked ? 'עוד לא מפולס: שני האנכים על הסימנים, ומחזיקים רגע' : M.phase === 'depth' ? 'קודם מורידים את החבל' : A.hint; return; } A.buzz(16); }
    function dyn(A) {
      if (M.phase === 'station') { const s = M.cur(), sw = M.swing(); S.water.visible = M.water; for (const [i, pl] of S.plumbs.entries()) { pl.rotation.z = (sw / 60) * (i ? 1 : 1); } if (s) { const p = curPos(), t = aimTo(), a = Math.atan2(t.z - p.z, t.x - p.x) + s.yaw * D2R; S.cho.rotation.y = -a - Math.PI / 2; S.cho.rotation.x = 0; S.cho.rotation.z = (s.k - s.kT) * 0.25; } }
      // the rope (depth): from the level line down by its knots; the bob on the ground at the right knot; the ghost grows
      const dp = M.phase === 'depth' ? M.cur() : null;
      S.rope.visible = S.bob.visible = S.level.visible = !!dp;
      if (dp) {
        const p = curPos(), g = A.ground(p.x, p.z), yH = g + dp.target * 2.5 + 0.5, kl = (yH - g) / dp.target, len = Math.min(yH - g + 0.3, dp.knots * kl + 0.4);
        S.rope.scale.set(1, Math.max(0.1, len), 1); S.rope.position.set(p.x, yH - len / 2, p.z);
        S.bob.position.set(p.x + (dp.knots > dp.target ? 0.6 : 0), Math.max(g + 0.25, yH - len - 0.1), p.z);
        S.level.scale.set(14, 1, 1); S.level.position.set(p.x, yH, p.z);
      }
      M.depth.forEach((d, j) => { const b = S.ghost[j], p = pt('d' + (j + 1)), g = A.ground(p.x, p.z), h = Math.max(0.01, d.knots * 2.5 * 0.9); b.visible = d.knots > 0; b.scale.y = h; b.position.y = g + h / 2; });
      // the jug and the water's way (C)
      S.jug.visible = M.phase === 'drain' && !M.jug.flowed; if (S.jug.visible) { const p = pt('d2'); S.jug.position.set(p.x, A.ground(p.x, p.z) + 3 + (A.has('jug') ? -0.6 : 0), p.z); S.jug.rotation.z = A.has('jug') ? 1.1 : 0; }
      if (M.jug.flowed && !S.way && way) { S.way = new T.Group(); A.G.add(S.way); const mat = A.mat('#4A90D8', { emissive: '#1A4A8A', emissiveIntensity: 0.6 }); for (let i = 0; i + 1 < way.way.length; i++) { const a = way.way[i], b = way.way[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z), ya = A.ground(a.x, a.z), yb = A.ground(b.x, b.z); const s = A.box(0.8, 0.25, L, mat, (a.x + b.x) / 2, (ya + yb) / 2 + 0.4, (a.z + b.z) / 2, S.way); s.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); } }
      if (S.way) S.way.visible = S.wayShown > 0 || M.phase === 'loop' || M.done;
      S.signM.visible = M.phase === 'drain' && !!M.jug.drain; if (S.signM.visible) { const o = pt(M.jug.drain); S.signM.position.set(o.x, A.ground(o.x, o.z) + 1.5, o.z); }
      for (const id of ['p1', 'p2', 'p3', 'p4']) { const i = +id[1] - 1, st = M.st[i], g = S.staffs[id]; if (!g) continue; g.children[g.children.length - 1].material = A.mat(st && st.red ? '#E03020' : M.loop.yellow ? '#FFD24A' : st && st.sealed ? '#6AC05A' : '#C8402E', { side: T.DoubleSide }); }
    }
    /** the scroll: parchment on its board, four bands — heights, rock and earth, the valley's depth, the water — drawn from what is sealed */
    function drawScroll(g, A) {
      const w = Math.min(260, A.W * 0.3), h = Math.min(150, A.H * 0.36), x = 14, y = Math.max(160, A.H * 0.28);
      A.rr(x - 6, y - 10, w + 12, h + 20, 10, '#6E4E30'); A.rr(x, y, w, h, 6, '#E8DCC0', '#8A6A3A', 2);
      for (const yy of [y, y + h]) A.rr(x - 10, yy - 7, w + 20, 14, 7, '#C9B48A', '#7A5A3A', 2);
      const band = h / 4, ic = ['〰', '🪨', '▼', '💧'];
      for (let b = 0; b < 4; b++) { A.seg({ x: x + 4, y: y + band * (b + 1) }, { x: x + w - 4, y: y + band * (b + 1) }, 'rgba(120,90,50,.35)', 1); A.text(ic[b], x + w - 14, y + band * b + band / 2, { px: 12, stroke: false }); }
      // band 1: the profile line through the sealed stations (their legs' settings as heights)
      const pts = M.st.filter((s) => s.sealed).map((s) => ({ x: x + 14 + s.i * (w - 50) / 3, y: y + band * 0.5 + (s.kT - 0.5) * band * 0.9 }));
      for (let i = 0; i + 1 < pts.length; i++) A.seg(pts[i], pts[i + 1], '#5A3A1A', 3);
      for (const p of pts) A.disc(p.x, p.y, 4, '#5A3A1A');
      // band 2: rock and earth at each sealed station
      M.st.forEach((s) => { if (s.sealed) A.text(s.kT > 0.5 ? '▲' : '▒', x + 14 + s.i * (w - 50) / 3, y + band * 1.5, { px: 13, stroke: false, c: '#5A3A1A' }); });
      // band 3: the depth (knots as ticks; a wrong one reddish)
      M.depth.forEach((d, j) => { if (!d.sealed) return; const cx = x + 30 + j * (w - 70) / 2; for (let k = 0; k < d.knots; k++) A.seg({ x: cx - 6, y: y + band * 2 + 6 + k * 3.2 }, { x: cx + 6, y: y + band * 2 + 6 + k * 3.2 }, d.err ? '#B0402A' : '#5A3A1A', 2); });
      // band 4: the water's way and the drain
      if (M.jug.sealed) { A.seg({ x: x + 20, y: y + band * 3.5 }, { x: x + w - 40, y: y + band * 3.5 }, M.jug.ok ? '#3A70B8' : '#B0402A', 3); A.text('⤓', x + w - 34, y + band * 3.5, { px: 14, stroke: false, c: M.jug.ok ? '#3A70B8' : '#B0402A' }); }
    }
    void gy; void SEKER;
    // ── prusa0 ── (ירון 22.12: stage 0 the same way as stages 1–2) the crew, wrapped around the act's own frame/dispose
    let CW = null;
    { const f0 = def.frame, d0 = def.dispose;
      def.frame = function (dt, A) { const r = f0 ? f0.call(this, dt, A) : undefined; try { if (!CW && slice1On() && M) { CW = makeCrew(A, X); crewMake(A); } if (CW) { crewFrame(dt, A); if (M && M.done && !CW.fin) { CW.fin = 1; CW.cheer(); CW.say('end', END, 3200); } CW.frame(dt); } } catch (e) { /* */ } return r; };
      def.dispose = function (...a) { try { CW && CW.dispose(); } catch (e) { /* */ } return d0 ? d0.apply(this, a) : undefined; }; }
    const g0 = (A, x, z) => ({ x, y: A.ground(x, z), z });
    const every = (k, act, secs) => { const F = CW.men[k]; if (!F) return; F.__t = (F.__t || 0) + 1 / 60; if (F.__t > secs) { F.__t = 0; try { F.play(act, { restart: true, once: true }); } catch (e) { /* */ } } };
    const END = 'המדידה רשומה במגילה. ככה יודעים איפה ההר גבוה ואיפה נמוך';
    function crewMake() { CW.man('yoav', 'banai-chason'); CW.man('rod', 'uman-bniya'); CW.man('k', 'naar-avoda', 'kneel');
      CW.say('start', 'הוא מחזיק את המוט שם. תכוון אליו, והמים בתעלה יגידו לך אם זה ישר', 4200); }
    function crewFrame(dt, A) {
      const p = curPos(), t = aimTo(), a = Math.atan2(t.z - p.z, t.x - p.x), ux = Math.cos(a), uz = Math.sin(a), sx = -uz, sz = ux;
      CW.put('yoav', g0(A, p.x + sx * 3.4 - ux * 1.5, p.z + sz * 3.4 - uz * 1.5), p); CW.put('k', g0(A, p.x - sx * 2.3, p.z - sz * 2.3), p);
      CW.put('rod', g0(A, t.x + sx * 0.8, t.z + sz * 0.8), p);
      if (S.flash !== CW.lf) { CW.lf = S.flash; if (S.flash) { CW.cheer(['yoav']); CW.say('lock', 'מפולס! עכשיו חותמים במגילה', 2400); } }
    }
    // ── /prusa0 ──
    return act3d(m, X, def);
  },
};
