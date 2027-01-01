/* ── build 145 ── h145/act-gvul.js — "מעמידים את הגבול" (spec shlav-03 nusach 15 §3.1), every place of it:
 *  · A STRAIGHT PLACE (E, E2, N, S, W; levels A and B): three beams, each the first module of its group. A beam: the direction pole
 *    (a tap), the aim by eye (LEFT, relative, 2.5 dp of thumb per dp; heavy, 150 ms behind, no dead zone; at most 80 dp off), the pin
 *    (RIGHT) — 40 / 20 / 10 by what the eye sees as it locks (m-sorag.beamScore); the frame (LEFT over the sockets, 24 dp; RIGHT
 *    presses); the lattice layer (LEFT brings the far end to the top notch; RIGHT pushes the near end in: "טוק"; pushed by force when
 *    off it bends — light damage, it stays); at level B the second layer, the opposite way, and the PUSH (RIGHT slides forward): one
 *    layer folds to its stop and stays leaning until pulled back; two stand and the head pin goes in. Then the group's WAVE: the first
 *    three modules slow (0.3 s each), the rest within 1.6 s, the last knock low, seen from the WIDE VIEW that carries the camera to the
 *    next beam (north, south, west; a tap after the first three cuts it short). Level A ends with the look along the line and the lean.
 *    The first visit at B opens with the demonstration push before the second layer.
 *  · THE COMPLETION of a level-A place (§2 "ההשלמה", 15 s, no stars): a push (the whole place leans), three second layers, a push.
 *  · A CORNER (level C, four personalities by the order they are visited): two eyes, one per line, 8.78 amot behind the corner; from
 *    each, LEFT shifts the corner sill across that line until its cloth hides behind the corner's pole, RIGHT pins that axis; then one
 *    beam per arm; the meeting with the side already built shows its step. The second corner shows the step close; the third comes
 *    shifted in one axis, the camera over the corner; the south-west one is last, and plants the closing pole.
 *  · THE CLOSING (level C): three beams from where the west side really ended; the third meets the south-west arm at the closing pole:
 *    straight → the pin goes in, "נסגר"; else the step between them; two eyes look along the two arms, the first place where the posts
 *    stop lining up is the beam that went astray: tap it, the pin out, aim it again. Then the WIND TEST over the whole ring.
 *  · THE EVENTS (§3.4) at a place just built: the night (the weakest layer creaks in the wind; tap it) and the overseer (he looks along
 *    the line: straight, a nod; else the worst beam aimed again).
 * The world as built is h145/world3.js; while a place is worked here its standing pieces are hidden and the act draws its own. */
import { swapDmut, GOVA, BAMAI } from '../dmuyot/index.js';   // ── m168d ──
import { act3d, addLabels } from '../h139/act3d.js';
addLabels({ bent: 'התעקם', step: 'לא בקו' });   // ── bodkim ── (the code's English word stood on the child's screen)
import { makeCrew } from '../h146/slice2.js';
import { propMesh } from '../olam/hamon-props.js';
const TNU3 = (() => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } })();
import * as SR from './m-sorag.js';
import { RUNS3, CORNERS, TARGETS, layPlace, layCorner, cornerAxes, meetStep, closingStep, runOf, OUT, SIDE_OF, B3, PLACES, CORNER_IDS, TABLET_IDS, tabletAt } from './ring.js';
import { groupMesh, cornerSill, hide3, rebuild3, mats3, W3, TF } from './world3.js';
import { lowEye, floorAt, ringBand } from './cam.js';
import { MK } from '../world/mekomot.js';
import { NAMES, mastsOf } from './plan3.js';

const DEG = Math.PI / 180;
const rnd = (a, b) => a + Math.random() * (b - a);
const sgn = () => (Math.random() < 0.5 ? -1 : 1);
const FINGER = 1 / 24;   // an amah has 24 fingers: the closing's pin goes in under two (§2 "במפגש של שני חלקים")

export const GVUL_ACT = {
  icon: '▦', title: 'מעמידים את הגבול',
  walkLine(m) { if (!m) return ''; if (m.kind === 'ev') return m.ev === 'world' ? 'ממונה הבנייה בא לבדוק את הקו' : 'הלילה: סופה מעל הסורג'; if (m.kind === 'hash') return `השלמה: ${NAMES[m.place]}`; return NAMES[m.place] || 'הסורג'; },
  stand(m) {
    if (!m) return null;
    const p = m.place;
    if (m.kind === 'corner') { const c = CORNERS[p].c, o = OUT[CORNERS[p].arms[0].side], o2 = OUT[CORNERS[p].arms[1].side]; return { x: c[0] + (o[0] + o2[0]) * 3, z: c[1] + (o[1] + o2[1]) * 3, face: c }; }
    if (p === 'C') return { ...MK.gvulC };
    const R = RUNS3[p]; if (!R) return null;
    const o = OUT[SIDE_OF[p]], s = R.start, t = TARGETS[R.target], L = Math.hypot(t[0] - s[0], t[1] - s[1]), d = [(t[0] - s[0]) / L, (t[1] - s[1]) / L];
    return { x: s[0] + o[0] * 2.4 + d[0] * 0.6, z: s[1] + o[1] * 2.4 + d[1] * 0.6, face: [s[0] + d[0] * 4, s[1] + d[1] * 4] };
  },
  prepare() {},
  make: (m, X) => {
    const T = X.THREE, M = X.M, st = M.st, lv = m.lv || M.levelOf(m);
    const S = { step: 'intro', t: 0, cur: null, score: [], dmg: 0, base: 0, pts: 0, own: {}, log: [], busy: 0, bonus: [], fov0: X.camera.fov, wave: null, storm: 0, msg: '' };
    let A0 = null;
    const place = m.place, side = SIDE_OF[place] || (CORNERS[place] ? null : 'W');
    const sight = (sd) => SR.sightOf(sd);
    const gy = (x, z) => floorAt(X, x, z);
    const sfx = (n) => A0.snd(n);
    const later = (ms, fn) => { const id = setTimeout(() => { if (!A0.finished) fn(); }, ms); S.timers = S.timers || []; S.timers.push(id); return id; };
    // ───── the lens: a fixed angle per dp (the narrow eye) or a normal one ─────
    function lens(f) { X.camera.fov = f; X.camera.updateProjectionMatrix(); S.lens = f; }
    const eyeFov = () => (A0.H * SR.DP_RAD) / DEG;
    // ───── the act's own pieces ─────
    const MT = {};
    function mats() {
      const W = mats3(X); Object.assign(MT, W);
      MT.wood = A0.mat('#8A5E36', { flatShading: true }); MT.wood2 = A0.mat('#6E4A2A', { flatShading: true }); MT.sill = A0.mat('#5E3F22', { flatShading: true });
      MT.dark = new T.MeshBasicMaterial({ color: '#1E140C' }); MT.edge = new T.MeshBasicMaterial({ color: '#F2E6CC' });
      MT.robe = A0.mat('#5B4A8A'); MT.skin = A0.mat('#C89B74');
    }
    const add = (o, parent) => { (parent || A0.G).add(o); return o; };
    /** a mast of the act (the world's are W3.masts): driven in here at the first visit that aims at it */
    function mastOf(key) { return W3.masts[key] || S.masts && S.masts[key] || null; }
    function ensureMast(key) {
      if (mastOf(key)) return mastOf(key);
      const [x, z] = TARGETS[key], y = gy(x, z), G = new T.Group(); G.position.set(x, y, z);
      const p = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 4, 8), MT.mast); p.position.y = 2; G.add(p);
      const c = new T.Mesh(new T.PlaneGeometry(1, 1), MT.red); c.position.set(0, 3.5, 0); c.rotation.y = key === 'E' || key === 'NE' || key === 'W' || key === 'Wn' ? 0 : Math.PI / 2; G.add(c);
      add(G); S.masts = S.masts || {}; S.masts[key] = { G, cloth: c, x, z, y }; return S.masts[key];
    }
    const mastY = (Mst) => Mst.y + 3.5;
    function clothFor(eye, Mst, sd) { const d = Math.hypot(Mst.x - eye[0], Mst.z - eye[1]); Mst.cloth.scale.set(sd.cloth * SR.DP_RAD * d, 1, 1); }
    // ───── a module of the child's (the frame, its layers; the push) — as in the first prototype ─────
    function latticeTex(len, flip) {
      const pxT = 24, W = Math.round(len * 6 * pxT), H = 8 * pxT, cv = document.createElement('canvas'); cv.width = Math.min(2048, W); cv.height = H;
      const g = cv.getContext('2d'), k = cv.width / W; g.scale(k, 1);
      g.strokeStyle = '#9A6B3E'; g.lineWidth = pxT * 0.5;
      for (let s = -8; s < len * 6 + 8; s += 2) { const x0 = s * pxT, x1 = (s + 8) * pxT; g.beginPath(); if (!flip) { g.moveTo(x0, H); g.lineTo(x1, 0); } else { g.moveTo(x1, H); g.lineTo(x0, 0); } g.stroke(); }
      g.fillStyle = '#7A5230'; g.fillRect(0, H - pxT * 0.75, W, pxT * 0.25); g.fillRect(0, pxT * 0.5, W, pxT * 0.25);
      const tx = new T.CanvasTexture(cv); tx.anisotropy = 4; return tx;
    }
    function module(L, o = {}) {
      const G = new T.Group();
      const posts = SR.postsOf(L).map((s) => { const P = new T.Group(); P.position.set(s, TF, 0); const b = new T.Mesh(new T.BoxGeometry(TF, 8 * TF, TF), MT.wood); b.position.y = 4 * TF; b.castShadow = true; P.add(b); G.add(P); return P; });
      if (o.trans) { const P = new T.Group(); P.position.set(L, TF, 0); const b = new T.Mesh(new T.BoxGeometry(TF, 8 * TF, TF), MT.wood2); b.position.y = 4 * TF; P.add(b); G.add(P); posts.push(P); }
      const head = new T.Mesh(new T.BoxGeometry(L, TF, TF), MT.wood); head.position.set(L / 2, 9.5 * TF, 0); G.add(head);
      const lay = [0, 1].map((k) => {
        const mat = new T.MeshStandardMaterial({ map: latticeTex(L, k === 1), transparent: true, alphaTest: 0.4, side: T.DoubleSide, roughness: 0.9 });
        const pl = new T.Mesh(new T.PlaneGeometry(L, 8 * TF), mat); pl.geometry.translate(L / 2, 4 * TF, 0);
        const holder = new T.Group(); holder.position.set(0, TF, (k === 0 ? 1 : -1) * (o.outZ || 1) * TF * 0.62); holder.add(pl); holder.visible = false; G.add(holder);
        return { holder, pl, mat, seated: false, bent: false, off: 0, h: 0 };
      });
      return { G, L, posts, head, lay, frame: [...posts, head], th: 0, thWant: 0 };
    }
    function pose(md) {
      const th = md.th, LA = SR.layerAt(Math.min(th, SR.FOLD_MAX));
      for (const P of md.posts) P.rotation.z = -th;
      md.head.position.set(md.L / 2 + LA.headFwd * TF, (9.5 - LA.headDown) * TF, 0);
      md.lay.forEach((ly, k) => {
        if (!ly.holder.visible) return;
        let sh = 0, sy = 1, dx = 0;
        if (k === 0 || ly.seated) { sh = LA.d / 8; sy = (LA.y - 1) / 8; } else { const Lo = SR.looseAt(Math.min(th, SR.FOLD_MAX)); dx = Lo.slide * TF; sh = (Lo.d - Lo.slide) / 8; sy = (Lo.y - 1) / 8; }
        if (k === 1 && ly.seated && th === 0) { sh = 0; sy = 1; }
        ly.pl.matrixAutoUpdate = false; ly.pl.matrix.set(1, sh, 0, dx + (ly.bent ? 0.02 : 0), 0, sy, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
      });
    }
    const outZOf = (dir, sd) => { const a = Math.atan2(-dir[1], dir[0]), lz = [Math.sin(a), Math.cos(a)], o = OUT[sd]; return lz[0] * o[0] + lz[1] * o[1] >= 0 ? 1 : -1; };
    function placeAt(G, start, dir) { G.position.set(start[0], gy(start[0], start[1]), start[1]); G.rotation.y = Math.atan2(-dir[1], dir[0]); }
    // ───── a beam being aimed: its sill and the direction pole at its far end ─────
    function poleMesh(sd, dist) {
      const w = sd.pole * SR.DP_RAD * dist, wd = (sd.pole - 4) * SR.DP_RAD * dist, pole = new T.Group();
      const ed = new T.Mesh(new T.BoxGeometry(w * 0.6, SR.POLE_H, w), MT.edge); ed.position.y = SR.POLE_H / 2; pole.add(ed);
      const dk = new T.Mesh(new T.BoxGeometry(w * 0.6, SR.POLE_H - 0.05, wd), MT.dark); dk.position.set(-0.03, SR.POLE_H / 2, 0); pole.add(dk);
      return pole;
    }
    function makeBeam(row, sd, o = {}) {
      const G = new T.Group(); placeAt(G, row.start, row.nom); add(G);
      const sill = new T.Mesh(new T.BoxGeometry(SR.BEAM, TF, 2 * TF), MT.sill); sill.position.set(SR.BEAM / 2, TF / 2, 0); sill.castShadow = true; G.add(sill);
      const pole = poleMesh(sd, SR.BEAM - SR.EYE_AHEAD); pole.position.set(SR.BEAM, 0, 0); G.add(pole); pole.visible = false;
      const pin = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.5, 8), MT.wood2); pin.position.set(0.3, 0.25, 0); G.add(pin);
      return { G, sill, pole, pin, e: o.e || 0, eT: o.e || 0, k: 400, sgn: 1, locked: false, row, sd };
    }
    const breakDir = (nom, e) => { const a = SR.breakOf(e), c = Math.cos(a), s = Math.sin(a); return [nom[0] * c - nom[1] * s, nom[0] * s + nom[1] * c]; };
    const beamDir = (B) => breakDir(B.row.nom, B.e);
    function poseBeam(B) { const d = beamDir(B); B.G.rotation.y = Math.atan2(-d[1], d[0]); }
    const eyeOf = (row) => [row.start[0] + row.nom[0] * SR.EYE_AHEAD, row.start[1] + row.nom[1] * SR.EYE_AHEAD];
    function eyeShot(row, Mst, sd, dur = 0.9) {
      const e = eyeOf(row); lens(eyeFov()); clothFor(e, Mst, sd);
      clearLine(e, [Mst.x, Mst.z]);
      X.shot([e[0], gy(e[0], e[1]) + SR.EYE_H, e[1]], [Mst.x, mastY(Mst), Mst.z], dur);
    }
    // ── bodkim ── (the corner's second arm: the first arm's beam cart stood on the second eye, the whole picture was brown logs and nobody of the
    //  four could aim.) A cart that stands on the eye or on the line of sight leaves while he aims.
    function clearLine(e, m) {
      const L = Math.hypot(m[0] - e[0], m[1] - e[1]) || 1, u = [(m[0] - e[0]) / L, (m[1] - e[1]) / L];
      for (const q of Object.values(S.dep || {})) { if (!q.G) continue; const dx = q.x - e[0], dz = q.z - e[1], a = dx * u[0] + dz * u[1], b = Math.abs(dx * u[1] - dz * u[0]); q.G.visible = !(a > -7 && a < L && b < 5.5); }
    }
    /** the screen offset (dp) between a point (the pole's top half) and the cloth, as the eye sees it now */
    function devAt(px, pz, Mst) { const p = A0.scr(px, gy(px, pz) + 2.1, pz), c = A0.scr(Mst.x, mastY(Mst), Mst.z); return p.x - c.x; }
    const devOf = (B, Mst) => { const d = beamDir(B); return devAt(B.row.start[0] + d[0] * SR.BEAM, B.row.start[1] + d[1] * SR.BEAM, Mst); };
    function kAt(px, pz, across) { const y = gy(px, pz) + 2, a = A0.scr(px, y, pz), b = A0.scr(px + across[0] * 0.1, y, pz + across[1] * 0.1); return { k: Math.abs(b.x - a.x) / 0.1 || 400, sgn: Math.sign(b.x - a.x) || 1 }; }
    function kOf(B) { const n = B.row.nom, r = kAt(B.row.start[0] + n[0] * SR.BEAM, B.row.start[1] + n[1] * SR.BEAM, [-n[1], n[0]]); B.k = r.k; B.sgn = r.sgn; return r.k; }
    const gradeOf = (sc) => (sc === 40 ? 'gold' : sc === 20 ? 'good' : 'ok');
    const at3 = (p, y = 1) => ({ x: p[0], y: gy(p[0], p[1]) + y, z: p[1] });
    /** the side camera on a module: it fills `fill` dp of the screen's width, from the Mount's side */
    function sideShot(origin, dir, L, sd, dur = 1.0, fill = 480) {
      lens(40); const hf = 2 * Math.atan(Math.tan(20 * DEG) * (A0.W / A0.H)), D = (L * A0.W) / (fill * 2 * Math.tan(hf / 2));
      const mid = [origin[0] + dir[0] * L / 2, origin[1] + dir[1] * L / 2], o = OUT[sd], y = gy(mid[0], mid[1]);
      X.shot([mid[0] + o[0] * D, y + 1.2, mid[1] + o[1] * D], [mid[0], y + 0.8, mid[1]], dur);
    }
    const dpPerAmah = (start, dir) => { const y = gy(start[0], start[1]) + 1, a = A0.scr(start[0], y, start[1]), b = A0.scr(start[0] + dir[0], y, start[1] + dir[1]); return Math.hypot(b.x - a.x, b.y - a.y) || 50; };

    /* ═════════ the beam cycle (§3.1 "מחזור לקורה") — used by the straight places, the corners' arms, the closing, the overseer ═════════ */
    // C: { row, sd, Mst, gi, B, md, step, lv, two (layers), onLocked(sc), onDone(), longLayer, demo, keepFrame }
    // ── tnufa (23.12, Gemini stage 3: "the material comes from a cart beside the work", not out of nothing) a beam cart stands beside
    //  each place's start, out from the ring; every beam is carried from it by two men (1.4 s) to its sill line, then the child works it
    //  ── ?tnufa=0: the beam appears in place as before
    function depotOf(row) {
      const o = [row.nom[1], -row.nom[0]], s = 1;
      const x = row.start[0] - row.nom[0] * 6 + o[0] * 7 * s, z = row.start[1] - row.nom[1] * 6 + o[1] * 7 * s;
      S.dep = S.dep || {}; const key = Math.round(x) + ':' + Math.round(z);
      if (!S.dep[key]) { let G9 = null; try { const Cg = propMesh('beams'); Cg.G.position.set(x, gy(x, z), z); Cg.G.rotation.y = Math.atan2(row.nom[0], row.nom[1]) + Math.PI / 2; add(Cg.G); G9 = Cg.G; } catch (e) { /* */ } S.dep[key] = { x, z, G: G9 }; }
      return S.dep[key];
    }
    function crewIn() { if (!S.crew) { try { S.crew = makeCrew(A0, X); S.crew.man('c0', 'uman-bniya', 'pull'); S.crew.man('c1', 'naar-avoda', 'pull'); } catch (e) { S.crew = null; } } return S.crew; }
    function carryIn(C) {
      if (!TNU3 || !A0) return;
      crewIn();
      const d = depotOf(C.row); S.carry = { C, from: [d.x, d.z], to: [C.row.start[0], C.row.start[1]], t: 0, T: 1.4 };
      C.B.G.position.set(d.x, gy(d.x, d.z) + 1.2, d.z);
    }
    function carryFrame(dt) {
      if (S.crew) try { S.crew.frame(dt); } catch (e) { /* */ }
      const K = S.carry; if (!K) return; K.t += dt; const u = Math.min(1, K.t / K.T), e = u * u * (3 - 2 * u);
      const x = K.from[0] + (K.to[0] - K.from[0]) * e, z = K.from[1] + (K.to[1] - K.from[1]) * e, G = K.C.B && K.C.B.G; if (!G) { S.carry = null; return; }
      G.position.set(x, gy(x, z) + 1.2 * (1 - u), z);
      const n = K.C.row.nom, mid = SR.BEAM / 2;
      if (S.crew) [0, 1].forEach((i) => { const a = i ? SR.BEAM - 0.6 : 0.6, px = x + n[0] * a + n[1] * 0.9, pz = z + n[1] * a - n[0] * 0.9; S.crew.put('c' + i, { x: px, y: gy(px, pz), z: pz }, { x: x + n[0] * (mid + 20), y: 0, z: z + n[1] * (mid + 20) }); S.crew.act('c' + i, 'pull'); });
      if (u >= 1) {
        placeAt(G, K.C.row.start, K.C.row.nom); poseBeam(K.C.B); S.carry = null;
        // (they step off the sighting line, one each side, by the beam's far half, and hold it while the child aims: never before the eye)
        const st = K.C.row.start; if (S.crew) [0, 1].forEach((i) => { const a = SR.BEAM * 0.7, sd = i ? 3.2 : -3.2, px = st[0] + n[0] * a + n[1] * sd, pz = st[1] + n[1] * a - n[0] * sd; S.crew.put('c' + i, { x: px, y: gy(px, pz), z: pz }, { x: st[0] + n[0] * a, y: 0, z: st[1] + n[1] * a }); S.crew.act('c' + i, i ? 'hammer' : 'kneel'); });
      }
    }
    function beamStart(C) {
      S.cur = C; C.B = makeBeam(C.row, C.sd); C.layersDone = 0; S.step = 'beam';   // (the wave handed the camera over: a tap is the beam's again)
      carryIn(C);
      eyeShot(C.row, C.Mst, C.sd);
      C.step = 'pole'; A0.hint = 'נועצים את מוט הכיוון בקצה הקורה: נגיעה בכפתור';
    }
    function aimStart(C) {
      const B = C.B; B.pole.visible = true; sfx('wood'); C.step = 'aimWait';
      later(1100, () => { kOf(B); const off = (C.offDp || rnd(30, 60)) * sgn(); B.e = B.eT = off / B.k * B.sgn * (C.flipOff ? -1 : 1); poseBeam(B); C.step = 'aim'; A0.hint = 'שמאל: הזיזו את הקורה עד שהבד האדום נעלם מאחורי המוט · ימין: הפין'; });
    }
    function lock(C) {
      const B = C.B, dev = devOf(B, C.Mst), sc = SR.beamScore(dev, C.sd);
      B.locked = true; sfx('joint'); A0.buzz(20); C.score = sc; C.dev = dev; C.ang = SR.breakOf(B.e);
      A0.pop(A0.W / 2, A0.H * 0.4, sc === 40 ? '+40 · הבד נעלם' : sc === 20 ? '+20 · מציץ' : '+10 · השבר נשאר', sc === 40 ? '#FFE27A' : '#FFF');
      S.log.push(`${C.row.id}: ${Math.abs(dev).toFixed(1)} dp → ${sc}`);
      try { X.hit(at3(C.row.start, 1), gradeOf(sc), { text: '' }); } catch (e) { /* */ }
      if (C.onLocked) C.onLocked(sc, dev);
      if (C.onlyAim) { later(700, () => C.onDone && C.onDone()); return; }
      later(900, () => frameStart(C));
    }
    function frameStart(C) {
      const B = C.B; B.pole.visible = false;
      const d = beamDir(B), one = C.row.mods.length === 1;
      const md = module(SR.BEAM, { trans: one, outZ: outZOf(d, C.sd.side) }); C.md = md; md.G.position.copy(B.G.position); md.G.rotation.copy(B.G.rotation); add(md.G);
      md.frameOff = rnd(50, 90) * sgn(); md.frameUp = 1; for (const f of md.frame) { f.userData.x0 = f.position.x; f.userData.y0 = f.position.y; }
      sideShot(C.row.start, d, SR.BEAM, C.sd.side);
      C.step = 'frame'; A0.hint = 'שמאל: הביאו את המסגרת מעל השקעים · ימין: לחצו אותה פנימה';
    }
    function frameShow(C) { const md = C.md, k = dpPerAmah(C.row.start, beamDir(C.B)); for (const f of md.frame) { f.position.x = f.userData.x0 + md.frameOff / k; f.position.y = f.userData.y0 + md.frameUp * 0.5; } }
    function pressFrame(C) {
      const md = C.md;
      if (Math.abs(md.frameOff) <= 24) {
        md.frameOff = 0; md.frameUp = 0; frameShow(C);
        md.posts.forEach((_, i) => later(i * 160, () => sfx('thud')));
        try { X.dust(C.row.start[0] + beamDir(C.B)[0] * 4.5, gy(C.row.start[0], C.row.start[1]) + 0.2, C.row.start[1] + beamDir(C.B)[1] * 4.5, 8, 3); } catch (e) { /* */ }
        layerStart(C, 0);
      } else { sfx('soft'); md.frameUp = 0.3; A0.pop(A0.W / 2, A0.H * 0.5, 'העמודים לא מול השקעים'); later(300, () => { if (md.frameUp) md.frameUp = 1; }); }
    }
    function layerStart(C, k) {
      const ly = C.md.lay[k]; ly.holder.visible = true; ly.h = rnd(40, 70) * sgn(); C.step = 'layer'; C.layerK = k; pose(C.md);
      A0.hint = k === 0 ? 'שכבת הסריג · שמאל: הקצה הרחוק אל המגרעת העליונה · ימין: דחפו פנימה' : 'השכבה השנייה, באלכסון הנגדי: אותה פעולה';
    }
    function layerShow(C) { const md = C.md, k = dpPerAmah(C.row.start, beamDir(C.B)); for (const ly of md.lay) if (ly.holder.visible && !ly.seated) { ly.holder.rotation.z = Math.atan2(ly.h / k, md.L); ly.holder.position.x = 0.25; } }
    function pressLayer(C, force) {
      const md = C.md, k = C.layerK, ly = md.lay[k];
      if (Math.abs(ly.h) <= 24 || force) {
        if (C.longLayer && k === 1 && !ly.extra) { ly.extra = 1; sfx('soft'); A0.pop(A0.W / 2, A0.H * 0.5, 'הקצה בולט ליד המגרעת: עוד הקשה'); return; }
        ly.bent = !!force && Math.abs(ly.h) > 24; ly.seated = true; ly.h = 0; ly.holder.rotation.z = 0; ly.holder.position.x = 0; sfx('joint'); A0.buzz(14);
        if (ly.bent) { A0.damage('light', 'bent', at3(C.row.start)); A0.pop(A0.W / 2, A0.H * 0.5, 'השכבה נדחפה בכוח: מקושתת'); S.dmg = Math.max(S.dmg, 1); C.bent = true; }
        pose(md); C.layersDone = k + 1;
        if (k === 0 && C.demo) { later(450, () => { C.step = 'push'; C.demoPush = true; A0.hint = 'ימין: החליקו קדימה ודחפו את ראש העמוד. מה יקרה עם שכבה אחת?'; }); return; }
        if (k === 0 && C.two) { later(400, () => layerStart(C, 1)); return; }
        if (C.two) { C.step = 'push'; A0.hint = 'הדחיפה · ימין: החליקו קדימה ודחפו את ראש העמוד'; return; }
        later(500, () => headPin(C));
      } else { sfx('soft'); A0.pop(A0.W / 2, A0.H * 0.5, 'יש רווח ליד המגרעת · החזיקו כדי לדחוף בכוח'); }
    }
    function push(C) {
      const md = C.md, r = SR.pushResult(md.lay.filter((l) => l.holder.visible).map((l) => ({ seated: l.seated, bent: l.bent })));
      md.thWant = r.th; sfx(r.word === 'fold' ? 'creak' : 'wood'); C.step = 'pushing';
      later(800, () => {
        if (r.word === 'fold') { C.step = 'pull'; A0.hint = C.demoPush ? 'המודול התקפל ונשאר נטוי. ימין: מושכים אותו חזרה' : 'המודול התקפל: הקישו על הקצה הרפוי כדי למשוך אותו חזרה'; return; }
        if (r.word === 'loose') { A0.pop(A0.W / 2, A0.H * 0.45, 'עומד, אבל רפוי'); md.thWant = 0; }
        later(400, () => headPin(C));
      });
    }
    function pull(C) {
      const md = C.md; md.thWant = 0; sfx('wood'); C.step = 'pulling';
      if (C.demoPush) { C.demoPush = false; C.demo = false; later(700, () => layerStart(C, 1)); return; }
      const l2 = md.lay[1]; l2.seated = false; later(650, () => { l2.seated = true; sfx('joint'); pose(md); C.step = 'push'; A0.hint = 'הקצה נכנס למגרעת · דחפו שוב'; });
    }
    function headPin(C) {
      sfx('joint'); A0.buzz(12); A0.pop(A0.W / 2, A0.H * 0.42, 'פין הראש: טוק');
      C.layers = C.two ? 2 : 1; C.step = 'done';
      later(500, () => C.onDone && C.onDone());
    }

    /* ═════════ a place's own groups in the act (its standing pieces hidden), and the wave ═════════ */
    function ownBuild(id) {
      for (const h of S.own[id] || []) h.dispose(); S.own[id] = [];
      const s = st.gv[id]; if (!s || !(s.built | 0)) return S.own[id];
      const corner = CORNER_IDS.includes(id), rows = corner ? layCorner(id, st) : layPlace(id, st);
      rows.forEach((row, gi) => {
        if (gi >= (s.built | 0)) return;
        const sd = corner ? CORNERS[id].arms[gi].side : SIDE_OF[id];
        const anchorPost = !corner && (gi === 0 ? id !== 'C' : !!rows[gi - 1].pillar);
        const weak = (s.weak || []).filter((w) => w.gi === gi).map((w) => ({ mi: 0, k: w.k }));
        const h = groupMesh(X, row, { side: sd, layers: (s.layers && s.layers[gi]) || 1, weak, anchorPost }); add(h.g); h.gi = gi; h.place = id; S.own[id].push(h);
      });
      if (corner) { const cs = cornerSill(X, id, s.off || [0, 0]); add(cs.g); cs.gi = -1; S.own[id].push(cs); }
      return S.own[id];
    }
    function takeOver(id) { hide3(id, true); S.took = S.took || new Set(); S.took.add(id); ownBuild(id); }
    /** the group gi of `id` just finished: its wave. o.wide: the wide view carrying the camera over to `o.nextRow`'s eye */
    // (tnufa 23.12: the wide view looked from OUTSIDE the line, into the porticos' wall; now from inside the open court) ?tnufa=0 = old
    const inward = (oo) => (TNU3 && oo ? [-oo[0], -oo[1]] : oo);
    function wave(id, gi, o = {}) {
      const s = M.gv(id); const corner = CORNER_IDS.includes(id), rows = corner ? layCorner(id, st) : layPlace(id, st), row = rows[gi];
      ownBuild(id); const h = (S.own[id] || []).find((q) => q.gi === gi); if (!h) { o.after && o.after(); return; }
      if (S.curMd) { A0.G.remove(S.curMd.G); S.curMd = null; }
      h.reveal(1);
      const n = h.n, times = SR.waveTimes(Math.max(0, n - 1));
      S.wave = { h, n, times, t: 0, i: 1, cut: false, row, o, id, gi };
      if (row.pillar && !(st.ot[row.pillar.id.replace('tablet:', '')] || {}).built) S.wave.seat = row.pillar;   // (the pillar's seat waits there)
      const d = row.dir, y0 = gy(row.start[0], row.start[1]);
      if (o.wide && n > 1) {
        lens(45); const H = Math.max(14, row.len * 0.35), oo = inward(OUT[o.sd || SIDE_OF[id]]);
        X.shot([row.start[0] + oo[0] * H * 0.6, y0 + H, row.start[1] + oo[1] * H * 0.6], [row.start[0] + d[0] * 6, y0, row.start[1] + d[1] * 6], 0.4);
        later(420, () => X.shot([row.end[0] + oo[0] * H * 0.6 - d[0] * H * 0.3, y0 + H * 0.7, row.end[1] + oo[1] * H * 0.6 - d[1] * H * 0.3], [row.end[0], y0, row.end[1]], 2.1));
      } else if (n > 1) {
        lens(45); const oo = inward(OUT[o.sd || SIDE_OF[id]]), H = Math.max(8, row.len * 0.5);
        X.shot([row.start[0] + oo[0] * H + d[0] * row.len * 0.2, y0 + H * 0.55, row.start[1] + oo[1] * H + d[1] * row.len * 0.2], [row.start[0] + d[0] * row.len * 0.55, y0, row.start[1] + d[1] * row.len * 0.55], 0.6);
      }
      S.step = 'wave'; A0.hint = '';
    }
    function waveFrame(dt) {
      const W = S.wave; if (!W) return; W.t += dt;
      while (W.i < W.n && (W.t >= W.times[W.i - 1] || (W.cut && W.i >= 4))) {
        W.i += 1; W.h.reveal(W.i); const last = W.i === W.n;
        if (!W.cut || W.i <= 4 || last) sfx(last ? 'thud' : W.i <= 4 ? 'wood' : 'tap');
      }
      if (W.i >= W.n && W.t > (W.times[W.times.length - 1] || 0) + 0.6) { S.wave = null; W.h.reveal(W.n); if (W.o.after) W.o.after(); }
    }

    /* ═════════ a STRAIGHT PLACE (levels A and B) ═════════ */
    function segRun() {
      takeOver(place);
      const R = RUNS3[place], sd = sight(side); sd.side = side;
      const s = M.gv(place); s.ang = s.ang || []; s.layers = s.layers || []; s.weak = s.weak || []; s.scores = []; s.lv = lv; s.built = 0;
      const demo = lv === 2 && !st.demo, longGi = lv === 2 ? 1 : -1;
      const Mst = ensureMast(R.target);
      const go = (gi) => {
        const row = layPlace(place, st)[gi];
        beamStart({ row, sd, Mst, gi, two: lv >= 2, demo: demo && gi === 0, longLayer: gi === longGi,
          onLocked(sc) { s.ang[gi] = this.ang; S.score.push(sc); s.scores[gi] = sc; },
          onDone() {
            s.built = gi + 1; s.layers[gi] = this.layers; if (this.bent) s.weak.push({ gi, k: 'bent' }); S.curMd = this.md; A0.G.remove(this.B.G);
            const next = gi < 2 ? layPlace(place, st)[gi + 1] : null;
            wave(place, gi, { wide: place === 'N' || place === 'S' || place === 'W', sd: side, after: () => { if (next) go(gi + 1); else segEnd(); } });
          } });
      };
      plantThen([R.target], () => go(0));
    }
    function segEnd() {
      if (lv === 1) { lineLook(place, () => finishSeg()); return; }
      finishSeg();
    }
    function finishSeg() {
      const base = 120, pts = S.score.reduce((a, b) => a + b, 0);
      if (lv >= 2 && !st.demo) st.demo = 1;
      sideBonus();
      end(pts / base, S.score.every((v) => v === 40) && !S.dmg);
    }
    /** level A's look along the line (not scored): the first eye, low, the masts away; then his hand leans the whole place a little */
    function lineLook(id, after) {
      const rows = layPlace(id, st), r0 = rows[0], e = eyeOf(r0), far = rows[rows.length - 1].end;
      for (const k of Object.keys(S.masts || {})) S.masts[k].G.visible = false;
      lens(10); X.shot([e[0], gy(e[0], e[1]) + SR.EYE_LOW, e[1]], [far[0], gy(far[0], far[1]) + 0.9, far[1]], 1.0);
      A0.hint = 'מבט לאורך הקו: בקו ישר רואים עמוד אחד';
      S.step = 'look';
      later(3200, () => { S.lean = { t: 0, id }; sfx('creak'); A0.hint = 'הכהן נשען על העמוד האחרון: כל העמודים נוטים יחד'; });
      later(5600, () => { S.lean = null; leanSet(id, 0); sfx('wood'); for (const k of Object.keys(S.masts || {})) S.masts[k].G.visible = true; after(); });
    }
    function leanSet(id, k) {
      for (const h of S.own[id] || []) {
        if (!h.wood) continue;
        const sh = new T.Matrix4().set(1, k, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
        for (const o of [h.wood, h.lat]) { o.matrixAutoUpdate = false; o.matrix.copy(sh); o.matrixWorldNeedsUpdate = true; }
      }
    }
    /** a mast not yet in: its mark on the floor, a push of the right hand drives it in (§1, §3.1) */
    function plantThen(keys, after) {
      const need = keys.filter((k) => !st.masts[k]);
      if (!need.length) { after(); return; }
      const k = need[0], [x, z] = TARGETS[k], y = gy(x, z), Mst = ensureMast(k);
      Mst.G.position.y = y + 3; lens(45);
      const o = (() => { let best = [1, 0]; for (const v of Object.values(OUT)) { const p = [x + v[0] * 8, z + v[1] * 8]; if (Math.abs(p[1]) > Math.abs(z) || Math.abs(p[0] - 0) > Math.abs(x)) best = v; } return best; })();
      X.shot([x + o[0] * 9 + 3, y + 5, z + o[1] * 9 + 3], [x, y + 2, z], 1.0);
      if (TNU3 && A0 && crewIn()) {   // ── tzevet-10 ── (the pole hung in the air three amot up with nobody near: two men hold it upright over its mark)
        Mst.G.position.y = y + 0.8; const sx = -o[1], sz = o[0];
        [0, 1].forEach((i) => { const q = i ? -1 : 1, px = x + sx * 0.82 * q - o[0] * 0.12, pz = z + sz * 0.82 * q - o[1] * 0.12; S.crew.put('c' + i, { x: px, y: gy(px, pz), z: pz }, { x, y: 0, z }); S.crew.act('c' + i, BAMAI ? 'idle' : 'pull');
          if (BAMAI && S.crew.hold) S.crew.hold('c' + i, () => { const b = Mst.G.position, u = i ? 0.34 : 0; return S.step === 'mast' && S.mastK === k ? { palm: true, R: { x: b.x, y: b.y + 1.55 + u, z: b.z }, L: { x: b.x, y: b.y + 2.25 + u, z: b.z } } : null; }); });   // ── bamai-2 ── (four fists on the pole, one over the other)
      }
      S.step = 'mast'; S.mastK = k; S.mastAfter = () => { st.masts[k] = 1; Mst.G.position.y = y; sfx('thud'); A0.buzz(18); try { X.dust(x, y + 0.2, z, 10, 3); } catch (e) { /* */ } later(700, () => plantThen(keys, after)); };
      A0.hint = 'מוט המטרה, עם הבד האדום: ימין נועץ אותו בסימן שעל הרצפה';
    }
    function sideBonus() {
      const sides = { E: ['E', 'E2', 'NE', 'SE'], N: ['N', 'NE', 'NW'], S: ['S', 'SE', 'SW'], W: ['W', 'NW', 'SW', 'C'] };
      for (const [k, L] of Object.entries(sides)) {
        if (!L.includes(place)) continue;
        if (L.every((p) => p === place || (st.gv[p] && st.gv[p].done)) && !(st.sideB || (st.sideB = {}))[k]) { st.sideB[k] = 1; try { X.bonus(100, 'h145-side', `צלע הושלמה: ${{ E: 'המזרח', N: 'הצפון', S: 'הדרום', W: 'המערב' }[k]}`); } catch (e) { /* */ } }
      }
    }

    /* ═════════ the COMPLETION of a level-A place (§2: a push, three second layers, a push; 20 a seated layer; no stars) ═════════ */
    function hashRun() {
      takeOver(place);
      const rows = layPlace(place, st), r0 = rows[0], sd = sight(side); sd.side = side;
      sideShot(r0.start, r0.dir, Math.min(30, r0.len), side, 1.0, 560);
      S.step = 'hpush'; S.hi = 0; A0.hint = 'ימין: דחפו את ראש העמוד. המקטע עומד בשכבה אחת';
    }
    function hashLean() {
      S.step = 'hleaning'; S.lean = { t: 0, id: place, hold: true }; sfx('creak');
      later(1300, () => { A0.hint = 'כל העמודים נוטים יחד. ימין: מושכים חזרה'; S.step = 'hpull'; });
    }
    function hashLayer(gi) {
      const rows = layPlace(place, st), row = rows[gi], sd = sight(side); sd.side = side;
      sideShot(row.start, row.dir, SR.BEAM, side, 0.8);
      const md = module(SR.BEAM, { outZ: outZOf(row.dir, side) }); placeAt(md.G, row.start, row.dir); md.posts.forEach((p) => (p.visible = false)); md.head.visible = false; add(md.G);
      S.hmd = md; S.hgi = gi; const ly = md.lay[1]; ly.holder.visible = true; ly.h = rnd(40, 70) * sgn(); pose(md);
      S.step = 'hlayer'; A0.hint = `שכבה שנייה ${gi + 1} מתוך 3 · שמאל: הקצה אל המגרעת · ימין: דחפו`;
    }
    function hashPress(force) {
      const md = S.hmd, ly = md.lay[1];
      if (Math.abs(ly.h) <= 24 || force) {
        const bent = !!force && Math.abs(ly.h) > 24; ly.seated = true; ly.h = 0; ly.holder.rotation.z = 0; ly.holder.position.x = 0; pose(md); sfx('joint');
        const s = M.gv(place); s.layers = s.layers || []; s.layers[S.hgi] = 2; if (bent) { (s.weak = s.weak || []).push({ gi: S.hgi, k: 'bent' }); A0.damage('light', 'bent', at3(layPlace(place, st)[S.hgi].start)); S.dmg = 1; }
        const sc = bent ? 10 : 20; S.score.push(sc); try { X.hit(at3(layPlace(place, st)[S.hgi].start), bent ? 'ok' : 'good', { text: '' }); } catch (e) { /* */ }
        A0.G.remove(md.G); S.hmd = null; ownBuild(place);
        if (S.hgi < 2) later(500, () => hashLayer(S.hgi + 1));
        else { const r0 = layPlace(place, st)[0]; sideShot(r0.start, r0.dir, Math.min(30, r0.len), side, 0.9, 560); S.step = 'hpush2'; A0.hint = 'ימין: דחפו שוב'; }
      } else { sfx('soft'); A0.pop(A0.W / 2, A0.H * 0.5, 'יש רווח ליד המגרעת'); }
    }
    function hashEnd() { sfx('joint'); A0.pop(A0.W / 2, A0.H * 0.42, 'עומד · המקטע נעול'); M.gv(place).hashed = 1; later(900, () => end(null, false, { noStars: true })); }

    /* ═════════ a CORNER (level C) ═════════ */
    function cornerRun() {
      const C = CORNERS[place], idx = place === 'SW' ? 3 : Math.min(2, st.corners | 0);
      S.cn = { idx, C, axes: cornerAxes(place), locked: [false, false], eye: idx === 2 ? -1 : 0, scores: [null, null] };
      takeOver(place);
      const s = M.gv(place); s.off = s.off || [0, 0]; s.ang = []; s.layers = []; s.weak = s.weak || []; s.built = 0;
      // the sill comes shifted (§3.1 the four personalities): in both axes, or (the third) in one only
      const sh = S.cn.axes.map(() => rnd(30, 60) * sgn());
      if (idx === 2) sh[Math.random() < 0.5 ? 0 : 1] = 0;
      S.cn.shDp = sh;
      const sill = cornerSill(X, place, [0, 0]); add(sill.g); S.cn.sill = sill;
      const pole = poleMesh(sight('E'), SR.BEAM - SR.EYE_AHEAD); sill.g.add(pole); S.cn.pole = pole;
      plantThen(C.arms.map((a) => a.target), () => {
        // the offsets in amot from the dp each eye will see (k at the corner point, from that eye)
        S.cn.off = [0, 0]; S.cn.kk = S.cn.axes.map(() => null);
        if (idx === 2) { lens(45); const c = C.c, y = gy(c[0], c[1]); X.shot([c[0] + 10, y + 16, c[1] + (c[1] > 0 ? 14 : -14)], [c[0], y, c[1]], 1.0); S.step = 'eyes'; A0.hint = 'שתי עיניים: בחרו עין (הכפתורים למטה)'; later(1100, () => cornerPrime()); }
        else { cornerEye(0, () => cornerPrime()); }
      });
    }
    function cornerEyePos(i) { const a = S.cn.axes[i]; return a.eye; }
    function cornerMast(i) { return ensureMast(S.cn.axes[i].target); }
    function cornerEye(i, after) {
      const e = cornerEyePos(i), Mst = cornerMast(i), sd = sight(S.cn.axes[i].side);
      S.cn.eye = i; lens(eyeFov()); clothFor(e, Mst, sd); clearLine(e, [Mst.x, Mst.z]);
      X.shot([e[0], gy(e[0], e[1]) + SR.EYE_H, e[1]], [Mst.x, mastY(Mst), Mst.z], 0.8);
      S.step = 'cwait'; later(1000, () => { S.step = 'caim'; A0.hint = S.cn.locked[i] ? 'הציר הזה נעול. בחרו את העין השנייה' : 'שמאל: הזיזו את אדן הפינה לרוחב עד שהבד נעלם · ימין: הפין של הציר'; if (after) after(); });
    }
    /** the shifted sill once the first eye's k is known: the off in amot from the dp shifts */
    function cornerPrime() {
      const cn = S.cn, c = cn.C.c; cn.off = [0, 0];
      cn.axes.forEach((a, i) => { const e = a.eye, d = Math.hypot(c[0] - e[0], c[1] - e[1]), amPerDp = SR.DP_RAD * d; cn.off[0] += a.across[0] * cn.shDp[i] * amPerDp; cn.off[1] += a.across[1] * cn.shDp[i] * amPerDp; });
      cn.offT = cn.off.slice(); cornerPose();
    }
    function cornerPose() { const cn = S.cn, c = cn.C.c; cn.sill.g.position.set(c[0] + cn.off[0], gy(c[0], c[1]), c[1] + cn.off[1]); }
    function cornerDev(i) { const cn = S.cn, c = cn.C.c, Mst = cornerMast(i); return devAt(c[0] + cn.off[0], c[1] + cn.off[1], Mst); }
    function cornerLock() {
      const cn = S.cn, i = cn.eye; if (i < 0 || cn.locked[i]) return;
      const sd = sight(cn.axes[i].side), dev = cornerDev(i), sc = SR.beamScore(dev, sd);
      cn.locked[i] = true; cn.scores[i] = sc; S.score.push(sc); sfx('joint'); A0.buzz(20);
      A0.pop(A0.W / 2, A0.H * 0.4, sc === 40 ? '+40 · הבד נעלם' : sc === 20 ? '+20 · מציץ' : '+10', sc === 40 ? '#FFE27A' : '#FFF');
      try { X.hit(at3(cn.C.c, 1), gradeOf(sc), { text: '' }); } catch (e) { /* */ }
      S.log.push(`${place} axis ${i}: ${Math.abs(dev).toFixed(1)} dp → ${sc}`);
      if (cn.locked.every(Boolean)) {
        M.gv(place).off = cn.off.slice();
        if (cn.idx === 0) { later(700, () => { A0.hint = 'חוזרים לעין הראשונה: הבד עדיין נעלם?'; cornerEye(0); later(2600, () => cornerArms()); }); }
        else later(900, () => cornerArms());
      } else if (cn.idx !== 2) later(700, () => cornerEye(1 - i));
      else A0.hint = 'עכשיו העין השנייה';
    }
    function cornerArms() {
      const cn = S.cn; A0.G.remove(cn.sill.g); M.gv(place).built = 0; ownBuild(place);
      const s = M.gv(place);
      const go = (ai) => {
        const row = layCorner(place, st)[ai], a = cn.C.arms[ai], sd = sight(a.side); sd.side = a.side;
        beamStart({ row, sd, Mst: ensureMast(a.target), gi: ai, two: true,
          onLocked(sc) { s.ang[ai] = this.ang; S.score.push(sc); },
          onDone() {
            s.built = ai + 1; s.layers[ai] = 2; if (this.bent) s.weak.push({ gi: ai, k: 'bent' }); S.curMd = this.md; A0.G.remove(this.B.G);
            wave(place, ai, { sd: a.side, after: () => {
              const after = () => { if (ai === 0) go(1); else cornerEnd(); };
              const ms = meetStep(a.id, { ...st, gv: { ...st.gv, [place]: { ...s, done: 1 } } });
              if (ms != null && (cn.idx === 1 || Math.abs(ms) > 2 * FINGER)) { meetShow(a.id, ms, after); return; }
              if (place === 'SW' && a.id === 'SW:w') { poleClosing(after); return; }
              after();
            } });
          } });
      };
      go(0);
    }
    function meetShow(armId, step, after) {
      const row = layCorner(place, st)[armId.endsWith(':e') || armId.endsWith(':n') && place === 'NE' ? 0 : armId === CORNERS[place].arms[0].id ? 0 : 1], p = row.end, y = gy(p[0], p[1]), o = OUT[SIDE_OF[place] === 'E' ? 'E' : CORNERS[place].arms[0].side];
      lens(40); X.shot([p[0] + o[0] * 3.5 - row.dir[0] * 3, y + 3.2, p[1] + o[1] * 3.5 - row.dir[1] * 3], [p[0], y + 0.8, p[1]], 0.9);
      const f = Math.abs(step) / FINGER;
      A0.hint = f < 2 ? 'המפגש עם המקטע השכן: הקצוות נפגשים' : `המפגש עם המקטע השכן: מדרגה של ${f.toFixed(0)} אצבעות`;
      if (f >= 2) A0.damage('light', 'step', at3(p));
      later(2400, () => { if (place === 'SW' && armId === 'SW:w') poleClosing(after); else after(); });
    }
    function poleClosing(after) {
      const [x, z] = B3.poleClosing, y = gy(x, z); lens(40); X.shot([x - 6, y + 3, z - 4], [x, y + 0.5, z], 0.9);
      S.step = 'cpole'; A0.hint = 'מוט הסגירה, עם סרט לבן: ימין נועץ אותו ליד קצה הזרוע';
      S.poleAfter = () => {
        M.gv('SW').poleC = 1; sfx('thud'); rebuild3(X, st, null);
        lens(45); X.shot([-140, 140, 150], [-211, 0, 55], 1.4); A0.hint = 'הטבעת כולה, והפער האחרון שנשאר בה: 27 אמות';
        later(2800, after);
      };
    }
    function cornerEnd() {
      const base = 160, pts = S.score.reduce((a, b) => a + b, 0);
      sideBonus();
      end(pts / base, S.score.every((v) => v === 40) && !S.dmg);
    }

    /* ═════════ the CLOSING (level C) ═════════ */
    function closeRun() {
      for (const id of ['W', 'SW', 'C']) takeOver(id);
      const s = M.gv('C'); s.ang = []; s.layers = []; s.weak = s.weak || []; s.built = 0;
      const sd = sight('W'); sd.side = 'W'; const Mst = ensureMast('W');
      const go = (gi) => {
        const row = layPlace('C', st)[gi];
        beamStart({ row, sd, Mst, gi, two: true,
          onLocked(sc) { s.ang[gi] = this.ang; S.score.push(sc); },
          onDone() { s.built = gi + 1; s.layers[gi] = 2; if (this.bent) s.weak.push({ gi, k: 'bent' }); S.curMd = this.md; A0.G.remove(this.B.G); wave('C', gi, { sd: 'W', after: () => (gi < 2 ? go(gi + 1) : closeMeet()) }); } });
      };
      go(0);
    }
    function closeMeet() {
      const step = closingStep(st), f = Math.abs(step) / FINGER, p = layPlace('C', st)[2].end, y = gy(p[0], p[1]);
      lens(40); X.shot([p[0] - 4, y + 3, p[1] - 3.5], [p[0], y + 0.8, p[1]], 0.9);
      if (f < 2) { later(900, () => closed()); A0.hint = 'הקצוות נפגשים'; return; }
      S.step = 'cfind'; S.cfEye = 0; A0.hint = `מדרגה של ${f.toFixed(0)} אצבעות בין הקצוות. בחרו עין, ומצאו איפה העמודים מפסיקים להתלכד`;
      S.closeStep0 = step;
      later(2200, () => closeEye(0));
    }
    function closeEye(i) {
      S.cfEye = i; const e = i === 0 ? B3.eyesW.n : B3.eyesW.s, to = i === 0 ? [-211, 93.5] : [-211, -93.5];
      lens(10); X.shot([e[0], gy(e[0], e[1]) + SR.EYE_LOW, e[1]], [to[0], gy(to[0], to[1]) + 0.9, to[1]], 0.8);
      S.step = 'cfind'; A0.hint = i === 0 ? 'העין הצפונית: לאורך המערב והסגירה. הקישו על הקורה שממנה העמודים מציצים' : 'העין הדרומית: לאורך הזרוע של הפינה. הקישו על הקורה שממנה העמודים מציצים';
    }
    /** the beams a closing tap can take: W:1…W:3 and C:1…C:3 from the north eye; the south-west corner's west arm from the south */
    function closeBeams() {
      if (S.cfEye === 0) return [...layPlace('W', st).map((r, gi) => ({ id: 'W', gi, row: r })), ...layPlace('C', st).map((r, gi) => ({ id: 'C', gi, row: r }))];
      return [{ id: 'SW', gi: 1, row: layCorner('SW', st)[1] }];
    }
    function closeTap(f) {
      let best = null, bd = 70;
      for (const b of closeBeams()) { const p = b.row.start, q = A0.scr(p[0], gy(p[0], p[1]) + 1.2, p[1]); if (!q.on && q.on !== undefined) continue; const d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; best = b; } }
      if (!best) return false;
      // the pin out, the beam aimed again from its own eye
      const sd = sight('W'); sd.side = 'W';
      const tKey = best.id === 'SW' ? 'Wn' : 'W', Mst = ensureMast(tKey);
      const g = M.gv(best.id); const old = (g.ang || [])[best.gi] || 0;
      sfx('wood'); A0.pop(A0.W / 2, A0.H * 0.4, 'הפין נשלף');
      const row0 = best.id === 'SW' ? layCorner('SW', st)[1] : layPlace(best.id, st)[best.gi];
      const nomRow = { ...row0, nom: row0.nom };
      const C = { row: nomRow, sd, Mst, gi: best.gi, onlyAim: true, offDp: null,
        onLocked(sc) { g.ang[best.gi] = this.ang; S.fixes = (S.fixes | 0) + 1; },
        onDone() { A0.G.remove(this.B.G); for (const id of ['W', 'SW', 'C']) ownBuild(id); closeMeetAgain(); } };
      S.cur = C; S.step = 'beam'; C.B = makeBeam(nomRow, sd, { e: Math.tan(old) * SR.BEAM }); poseBeam(C.B); C.B.pole.visible = true;
      eyeShot(nomRow, Mst, sd, 0.8); C.step = 'aimWait'; later(1000, () => { kOf(C.B); C.step = 'aim'; A0.hint = 'כוונו את הקורה בעין · ימין: הפין'; });
      return true;
    }
    function closeMeetAgain() {
      const step = closingStep(st), f = Math.abs(step) / FINGER;
      const p = layPlace('C', st)[2].end, y = gy(p[0], p[1]); lens(40); X.shot([p[0] - 4, y + 3, p[1] - 3.5], [p[0], y + 0.8, p[1]], 0.8);
      if (f < 2) { A0.hint = 'המדרגה נסגרה'; later(900, () => closed()); return; }
      A0.hint = Math.abs(step) < Math.abs(S.closeStep0) - 1e-4 ? `המדרגה קטנה: ${f.toFixed(0)} אצבעות` : `המדרגה לא השתנתה: ${f.toFixed(0)} אצבעות. אולי קורה אחרת?`;
      S.closeStep0 = step; later(1800, () => closeEye(S.cfEye));
    }
    function closed() {
      sfx('joint'); A0.buzz([20, 30, 40]); const first = !S.fixes;
      A0.pop(A0.W / 2, A0.H * 0.38, 'נסגר!', '#FFE27A'); try { X.bonus(40, 'h145-closed', 'נסגר'); } catch (e) { /* */ }
      S.closedOk = first; later(1200, () => windTest());
    }
    /** the wind test of the whole ring (§3.1): the module whose layer sits worst creaks; the child finds it and seats it */
    function windTest() {
      const weak = [];
      for (const id of [...PLACES, 'C', ...CORNER_IDS]) for (const w of ((st.gv[id] && st.gv[id].weak) || [])) weak.push({ id, ...w });
      lens(45); X.shot([-20, 210, 230], [-20, 0, 0], 1.6); sfx('wind');
      S.step = 'wind'; S.storm = 0.5;
      if (!weak.length) { A0.hint = 'משב עובר לאורך כל הסורג. הכול עומד'; later(3200, () => { S.storm = 0; try { X.bonus(40, 'h145-wind', 'עומד ברוח'); } catch (e) { /* */ } goldRing(); }); return; }
      const w = weak[0], rows = CORNER_IDS.includes(w.id) ? layCorner(w.id, st) : layPlace(w.id, st), row = rows[w.gi];
      S.windAt = { w, p: [row.start[0] + row.dir[0] * 4, row.start[1] + row.dir[1] * 4], near: false };
      A0.hint = 'משב עובר לאורך הסורג. משהו חורק. הקישו במקום שממנו בא הקול';
    }
    function windTap(f) {
      const W = S.windAt; if (!W) return false;
      const y = gy(W.p[0], W.p[1]), q = A0.scr(W.p[0], y + 1, W.p[1]);
      if (!W.near) {
        if (Math.hypot(q.x - f.x, q.y - f.y) < 120 || S.t - (W.t0 || (W.t0 = S.t)) > 25) { W.near = true; const o = OUT[SIDE_OF[W.w.id] || 'W'] || [1, 0]; lens(40); X.shot([W.p[0] + o[0] * 6, y + 2.5, W.p[1] + o[1] * 6], [W.p[0], y + 0.9, W.p[1]], 1.2); sfx('tap'); A0.hint = 'הקצה הרפוי מתנדנד ומכה בחריץ. הקישו עליו'; }
        else sfx('soft');
        return true;
      }
      if (Math.hypot(q.x - f.x, q.y - f.y) < 110) {
        const g = M.gv(W.w.id); g.weak = (g.weak || []).filter((x) => !(x.gi === W.w.gi)); sfx('joint'); A0.pop(A0.W / 2, A0.H * 0.4, 'יושבת. שקט', '#FFE27A');
        try { X.hit(at3(W.p, 1), 'good', { text: '' }); } catch (e) { /* */ }
        S.windAt = null; S.storm = 0; for (const id of ['W', 'SW', 'C']) ownBuild(id); rebuild3(X, st, W.w.id); later(900, () => goldRing());
      }
      return true;
    }
    function goldRing() {
      lens(45); X.shot([-20, 300, 320], [-20, 0, 0], 2.0); A0.hint = '';
      const pts = [[165, -91.5], [-211, -91.5], [-211, 91.5], [165, 91.5]];
      pts.forEach((p, i) => later(i * 450, () => { try { X.sparks(p[0], gy(p[0], p[1]) + 2, p[1], 24); } catch (e) { /* */ } sfx('chime'); }));
      later(2200, async () => {
        try { await X.perfectScreen('הטבעת נסגרה סביב העזרות', 'נסגר!'); } catch (e) { /* */ }
        const base = 120, pts2 = S.score.reduce((a, b) => a + b, 0);
        sideBonus(); end(pts2 / base, S.score.every((v) => v === 40) && !S.dmg && S.closedOk);
      });
    }

    /* ═════════ the EVENTS (§3.4) ═════════ */
    function evRun() {
      const id = place, isCorner = CORNER_IDS.includes(id);
      if (!st.gv[id]) { end(null, false, { noStars: true }); return; }
      takeOver(id);
      const rows = isCorner ? layCorner(id, st) : layPlace(id, st), sd0 = isCorner ? CORNERS[id].arms[0].side : SIDE_OF[id];
      if (m.ev === 'night') {
        S.storm = 1; sfx('wind'); const r0 = rows[0]; sideShot(r0.start, r0.dir, Math.min(30, r0.len), sd0, 1.2, 520);
        const w = (st.gv[id].weak || [])[0];
        if (!w) { A0.hint = 'סופת גשם ורוח. הסורג עומד'; later(4000, () => { S.storm = 0; try { X.bonus(40, 'h145-dry', 'יבש'); } catch (e) { /* */ } end(null, false, { noStars: true }); }); return; }
        const row = rows[w.gi], p = [row.start[0] + row.dir[0] * 4, row.start[1] + row.dir[1] * 4];
        sideShot(row.start, row.dir, SR.BEAM, isCorner ? CORNERS[id].arms[w.gi].side : sd0, 1.2, 480);
        S.windAt = { w: { id, ...w }, p, near: true }; S.step = 'wind'; S.evWind = true; A0.hint = 'הרוח מטה את המודול שהשכבה שלו רפויה. הקישו עליו';
        return;
      }
      // the overseer: he kneels at the first eye and looks along the line
      const s = st.gv[id], sc = s.scores || [], r0 = rows[0], e = eyeOf(r0);
      const fig = figure(); fig.position.set(e[0] + OUT[sd0][0] * 6, gy(e[0], e[1]), e[1] + OUT[sd0][1] * 6); S.fig = { g: fig, from: [fig.position.x, fig.position.z], to: [e[0] - r0.nom[0] * 0.6, e[1] - r0.nom[1] * 0.6], t: 0, phase: 'in' };
      lens(40); X.shot([e[0] + OUT[sd0][0] * 7 - r0.nom[0] * 4, gy(e[0], e[1]) + 3.4, e[1] + OUT[sd0][1] * 7 - r0.nom[1] * 4], [e[0], gy(e[0], e[1]) + 1, e[1]], 1.0);
      A0.hint = 'ממונה הבנייה כורע ליד העין ומביט לאורך הקו';
      const worst = sc.reduce((b, v, i) => (v < sc[b] ? i : b), 0);
      later(3600, () => {
        if (sc.every((v) => v === 40) || !sc.length || isCorner) { S.fig.nod = 1; A0.hint = 'קו ישר. הוא מהנהן והולך'; later(1800, () => { S.fig.phase = 'out'; try { X.bonus(40, 'h145-straight', 'ישר'); } catch (er) { /* */ } later(1600, () => end(null, false, { noStars: true })); }); return; }
        A0.hint = `הוא מצביע על הקורה ה${['ראשונה', 'שנייה', 'שלישית'][worst]}: מיישרים אותה`;
        const R = RUNS3[id], sd = sight(sd0); sd.side = sd0; const Mst = ensureMast(R.target), row = layPlace(id, st)[worst];
        later(1500, () => {
          const C = { row, sd, Mst, gi: worst, onlyAim: true,
            onLocked(sc2) { const g = M.gv(id); g.ang[worst] = this.ang; if (sc2 > (g.scores[worst] | 0)) { g.scores[worst] = sc2; } },
            onDone() { A0.G.remove(this.B.G); ownBuild(id); A0.hint = 'הממונה מביט שוב'; S.fig.nod = 1; later(1800, () => { S.fig.phase = 'out'; try { X.bonus(20, 'h145-fix', 'תיקון'); } catch (er) { /* */ } later(1500, () => end(null, false, { noStars: true })); }); } };
          S.cur = C; S.step = 'beam'; C.B = makeBeam(row, sd, { e: Math.tan((s.ang || [])[worst] || 0) * SR.BEAM }); poseBeam(C.B); C.B.pole.visible = true; eyeShot(row, Mst, sd, 0.8);
          C.step = 'aimWait'; later(1000, () => { kOf(C.B); C.step = 'aim'; A0.hint = 'שמאל: כוונו את הקורה · ימין: הפין'; });
        });
      });
    }
    function figure() {
      const g = new T.Group(); const body = new T.Object3D(); body.position.y = 0.85; g.add(body);   // ── m168o ── (old cylinder body deleted: only the pivots the act moves; the Meshy person below)
      const head = new T.Object3D(); head.position.y = 1.95; g.add(head); g.userData.head = head; g.userData.body = body; add(g); swapDmut(g, FIG_IDS[(FN++) % FIG_IDS.length], { height: GOVA.adam, y: 0 }); return g;   // ── m168d ── a Meshy person
    }

    /* ═════════ the end of the act ═════════ */
    function end(share, perfect, o = {}) {
      if (S.ended) return; S.ended = true;
      for (const id of S.took || []) { hide3(id, false); rebuild3(X, st, id); }
      const stars = o.noStars ? 0 : share >= 0.8 && S.dmg < 2 ? 3 : share >= 0.5 ? 2 : 1;
      S.out = { scores: S.score.slice(), log: S.log.slice() };
      A0.finish({ stars, share: share == null ? 1 : share, pts: S.score.reduce((a, b) => a + b, 0), perfect: !!perfect && stars >= 3 });
    }

    /* ═════════ the screen's controls ═════════ */
    const BTN = () => ({ r: { x: A0.W - 92, y: A0.H - 92, r: 46 }, e0: { x: A0.W - 230, y: A0.H - 64, r: 34 }, e1: { x: A0.W - 150, y: A0.H - 64, r: 34 } });
    const onBtn = (f, b) => Math.hypot(f.x - b.x, f.y - b.y) < b.r + 10;
    const def = {
      build(A) {
        A0 = A; S.unlow = lowEye(X, ringBand); mats();
        const sp = GVUL_ACT.stand(m); A.stand = sp ? { x: sp.x, z: sp.z } : { x: 0, z: 0 };
      },
      cam(A) { const sp = GVUL_ACT.stand(m) || { x: 0, z: 0, face: [0, 0] }, y = gy(sp.x, sp.z); return { eye: [sp.x + (sp.x - sp.face[0]) * 2, y + 12, sp.z + (sp.z - sp.face[1]) * 2 + 6], aim: [sp.face[0], y, sp.face[1]] }; },
      ready() {
        if (m.kind === 'ev') return evRun();
        if (m.kind === 'seg') return segRun();
        if (m.kind === 'hash') return hashRun();
        if (m.kind === 'corner') return cornerRun();
        if (m.kind === 'close') return closeRun();
        end(1, false);
      },
      claim(f, A) {
        const B = BTN(), onR = onBtn(f, B.r), C = S.cur;
        if (S.step === 'mast') { if (onR || f.x >= A.W / 2) { S.step = 'mastDone'; S.mastAfter(); return 'btn'; } return null; }
        if (S.step === 'cpole') { if (onR || f.x >= A.W / 2) { S.step = 'cpoleDone'; S.poleAfter(); return 'btn'; } return null; }
        if (S.step === 'wind') { if (f.x >= A.W * 0.3 || onR) { windTap(f); return 'tap'; } return null; }
        if (S.step === 'wave') { if (S.wave && S.wave.i >= 4 && S.wave.o.wide !== false) S.wave.cut = true; return 'tap'; }
        if (S.step === 'hpush' || S.step === 'hpush2') { if (f.x >= A.W / 2) { f.data = { x0: f.x }; return 'hpush'; } return null; }
        if (S.step === 'hpull') { if (f.x >= A.W / 2) { f.data = { x0: f.x }; return 'hpull'; } return null; }
        if (S.step === 'hlayer') { if (onR) { f.data = { t0: A.t }; return 'hpress'; } if (f.x < A.W / 2) { f.data = { h0: S.hmd.lay[1].h }; return 'hlay'; } return null; }
        if (S.step === 'eyes' || S.step === 'caim' || S.step === 'cwait') {
          if (S.cn && onBtn(f, B.e0)) { cornerEye(0); return 'btn'; }
          if (S.cn && onBtn(f, B.e1)) { cornerEye(1); return 'btn'; }
          if (S.step !== 'caim') return null;
          if (onR) { cornerLock(); return 'btn'; }
          if (f.x < A.W / 2 && !S.cn.locked[S.cn.eye]) { f.data = { o0: S.cn.offT.slice() }; return 'caim'; }
          return null;
        }
        if (S.step === 'cfind') {
          if (onBtn(f, B.e0)) { closeEye(0); return 'btn'; } if (onBtn(f, B.e1)) { closeEye(1); return 'btn'; }
          if (closeTap(f)) return 'tap'; sfx('soft'); return 'tap';
        }
        if (!C) return null;
        if (C.step === 'pole' && (onR || f.x >= A.W / 2)) { aimStart(C); return 'btn'; }
        if (C.step === 'aim') { if (onR) { lock(C); return 'btn'; } if (f.x < A.W / 2) { f.data = { e0: C.B.eT }; return 'aim'; } return null; }
        if (C.step === 'frame') { if (onR) { pressFrame(C); return 'btn'; } if (f.x < A.W / 2) { f.data = { o0: C.md.frameOff }; return 'frame'; } return null; }
        if (C.step === 'layer') { const ly = C.md.lay[C.layerK]; if (onR) { f.data = { t0: A.t }; return 'press'; } if (f.x < A.W / 2) { f.data = { h0: ly.h }; return 'layer'; } return null; }
        if (C.step === 'push') { if (f.x >= A.W / 2) { f.data = { x0: f.x }; return 'push'; } return null; }
        if (C.step === 'pull') { if (onR || f.x >= A.W / 2) { pull(C); return 'btn'; } return null; }
        return null;
      },
      move(f, A) {
        const C = S.cur;
        if (f.role === 'aim' && C) { const dx = (f.x - f.x0) / SR.INPUT_RATIO, lim = SR.MAX_DEV_DP / C.B.k; C.B.eT = Math.max(-lim, Math.min(lim, f.data.e0 + (dx / C.B.k) * (C.B.sgn || 1))); }
        if (f.role === 'frame' && C) C.md.frameOff = f.data.o0 + (f.x - f.x0) * 0.6;
        if (f.role === 'layer' && C) { const ly = C.md.lay[C.layerK]; if (ly) ly.h = f.data.h0 + (f.y0 - f.y) * 0.6 /* ── bodkim ── the lattice goes with the finger */; }
        if (f.role === 'hlay' && S.hmd) S.hmd.lay[1].h = f.data.h0 + (f.y0 - f.y) * 0.6 /* ── bodkim ── the lattice goes with the finger */;
        if (f.role === 'caim') {
          const cn = S.cn, i = cn.eye, a = cn.axes[i], c = cn.C.c, e = a.eye, d = Math.hypot(c[0] - e[0], c[1] - e[1]);
          const kk = kAt(c[0] + cn.off[0], c[1] + cn.off[1], a.across), dx = (f.x - f.x0) / SR.INPUT_RATIO, lim = SR.MAX_DEV_DP / kk.k;
          const base = f.data.o0, along = (base[0] * a.across[0] + base[1] * a.across[1]);
          const want = Math.max(-lim * 3, Math.min(lim * 3, along + (dx / kk.k) * kk.sgn));
          cn.offT = [base[0] + a.across[0] * (want - along), base[1] + a.across[1] * (want - along)]; void d;
        }
      },
      up(f, A) {
        const C = S.cur;
        if (f.role === 'press' && C) pressLayer(C, A.t - f.data.t0 > 0.8);
        if (f.role === 'hpress') hashPress(A.t - f.data.t0 > 0.8);
        if (f.role === 'push' && C) { if (Math.abs(f.x - f.data.x0) > 30 || Math.abs(f.y - f.y0) > 30 || A.t - f.t0 < 0.4) push(C); }
        if (f.role === 'hpush') { if (S.step === 'hpush') hashLean(); else hashEnd(); }
        if (f.role === 'hpull') { S.lean = null; leanSet(place, 0); sfx('wood'); later(500, () => hashLayer(0)); }
      },
      frame(dt, A) {
        S.t += dt; carryFrame(dt);
        const C = S.cur;
        if (C && C.B && !C.B.locked && C.step === 'aim') { const k = 1 - Math.exp(-dt / 0.15); C.B.e += (C.B.eT - C.B.e) * k; poseBeam(C.B); }
        if (C && C.md) { if (C.step === 'frame') frameShow(C); if (C.step === 'layer') layerShow(C); const md = C.md; if (Math.abs(md.th - md.thWant) > 1e-4) { md.th += (md.thWant - md.th) * (1 - Math.exp(-dt * 5)); pose(md); } }
        if (S.hmd && S.step === 'hlayer') { const md = S.hmd, k = dpPerAmah([md.G.position.x, md.G.position.z], [Math.cos(md.G.rotation.y), -Math.sin(md.G.rotation.y)]), ly = md.lay[1]; ly.holder.rotation.z = Math.atan2(ly.h / k, md.L); }
        if (S.cn && S.cn.offT && S.cn.off) { const k = 1 - Math.exp(-dt / 0.15); S.cn.off[0] += (S.cn.offT[0] - S.cn.off[0]) * k; S.cn.off[1] += (S.cn.offT[1] - S.cn.off[1]) * k; cornerPose(); }
        if (S.wave) waveFrame(dt);
        if (S.lean) { S.lean.t += dt; const k = S.lean.hold ? Math.min(1, S.lean.t / 0.8) * 0.07 : Math.sin(Math.min(1, S.lean.t / 1.2) * Math.PI) * 0.05; leanSet(S.lean.id, k); }
        if (S.windAt) { const W = S.windAt, h = (S.own[W.w.id] || []).find((q) => q.gi === W.w.gi); if (h && h.lat) { const k = Math.sin(S.t * 9) * 0.03; h.lat.position.x = k; } if (Math.floor(S.t * 2) !== Math.floor((S.t - dt) * 2)) sfx(W.near ? 'tap' : 'creak'); }
        if (S.fig) {
          const F = S.fig; F.t += dt; const g = F.g;
          if (F.phase === 'in') { const u = Math.min(1, F.t / 2.2); g.position.x = F.from[0] + (F.to[0] - F.from[0]) * u; g.position.z = F.from[1] + (F.to[1] - F.from[1]) * u; if (u >= 1) { F.phase = 'kneel'; F.t = 0; } }
          if (F.phase === 'kneel') { g.userData.body.scale.y = Math.max(0.62, 1 - F.t); g.userData.body.position.y = 0.85 * g.userData.body.scale.y; g.userData.head.position.y = 1.95 - (1 - g.userData.body.scale.y) * 1.7; if (F.nod) g.userData.head.position.y += Math.sin(S.t * 8) * 0.04; }
          if (F.phase === 'out') { F.t2 = (F.t2 || 0) + dt; g.userData.body.scale.y = 1; g.userData.body.position.y = 0.85; g.userData.head.position.y = 1.95; const u = Math.min(1, F.t2 / 1.6); g.position.x = F.to[0] + (F.from[0] - F.to[0]) * u; g.position.z = F.to[1] + (F.from[1] - F.to[1]) * u; if (u >= 1) g.visible = false; }
        }
        // the heat over the long sides and the west's wind: the cloth trembles round its mean place (the score is the mean's)
        if (S.masts) for (const [k, Mm] of Object.entries(S.masts)) { const amp = k === 'W' || k === 'Wn' ? 0.006 : k === 'N' || k === 'S' ? 0.004 : 0; Mm.cloth.position.z = Math.sin(S.t * 7.3) * amp * Mm.cloth.scale.x; }
      },
      draw(g, A) {
        if (S.storm > 0) { A.rr(0, 0, A.W, A.H, 0, `rgba(10,14,30,${0.42 * S.storm})`); g.save(); g.strokeStyle = 'rgba(200,215,240,.45)'; g.lineWidth = 1.5; for (let i = 0; i < 70; i++) { const x = ((i * 97 + S.t * 420) % (A.W + 80)) - 40, y = ((i * 53 + S.t * 900) % (A.H + 60)) - 30; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 22); g.stroke(); } g.restore(); }
        const B = BTN(), C = S.cur;
        if (S.step === 'mast') { A.button(B.r.x, B.r.y, B.r.r, '⚑', { label: 'נועצים' }); return; }
        if (S.step === 'cpole') { A.button(B.r.x, B.r.y, B.r.r, '│', { label: 'מוט הסגירה' }); return; }
        if (S.step === 'hpush' || S.step === 'hpush2') { A.hand(A.W * 0.72, A.H * 0.55); A.text('➜ דחיפה', A.W * 0.72, A.H * 0.45, { px: 18 }); return; }
        if (S.step === 'hpull') { A.hand(A.W * 0.72, A.H * 0.55); A.text('↺ מושכים', A.W * 0.72, A.H * 0.45, { px: 18 }); return; }
        if (S.step === 'hlayer') { A.button(B.r.x, B.r.y, B.r.r, '◀', { label: 'דוחפים' }); return; }
        if (S.cn && (S.step === 'eyes' || S.step === 'caim' || S.step === 'cwait')) {
          A.button(B.e0.x, B.e0.y, B.e0.r, S.cn.locked[0] ? '✓' : '👁', { label: 'עין 1' }); A.button(B.e1.x, B.e1.y, B.e1.r, S.cn.locked[1] ? '✓' : '👁', { label: 'עין 2' });
          if (S.step === 'caim' && !S.cn.locked[S.cn.eye]) A.button(B.r.x, B.r.y, B.r.r, '📍', { label: 'פין' });
          return;
        }
        if (S.step === 'cfind') { A.button(B.e0.x, B.e0.y, B.e0.r, '👁', { label: 'צפון' }); A.button(B.e1.x, B.e1.y, B.e1.r, '👁', { label: 'דרום' }); return; }
        if (!C) return;
        if (C.step === 'pole') A.button(B.r.x, B.r.y, B.r.r, '│', { label: 'מוט הכיוון' });
        if (C.step === 'aim') A.button(B.r.x, B.r.y, B.r.r, '📍', { label: 'פין' });
        if (C.step === 'frame') A.button(B.r.x, B.r.y, B.r.r, '⬇', { label: 'מושיבים' });
        if (C.step === 'layer') A.button(B.r.x, B.r.y, B.r.r, '◀', { label: 'דוחפים' });
        if (C.step === 'push') { A.hand(A.W * 0.72, A.H * 0.55); A.text('➜ דחיפה', A.W * 0.72, A.H * 0.45, { px: 18 }); }
        if (C.step === 'pull') A.button(B.r.x, B.r.y, B.r.r, '↺', { label: 'מושכים חזרה' });
      },
      at() { const sp = GVUL_ACT.stand(m) || { x: 0, z: 0 }; return { x: sp.x, y: gy(sp.x, sp.z) + 2, z: sp.z }; },
      dispose() {
        try { S.crew && S.crew.dispose(); } catch (e) { /* */ }
        try { lens(S.fov0); } catch (e) { /* */ } try { if (S.unlow) S.unlow(); } catch (e) { /* */ }
        for (const id of S.timers || []) clearTimeout(id);
        for (const id of S.took || []) { hide3(id, false); try { rebuild3(X, st, id); } catch (e) { /* */ } }
      },
      dbg: () => ({ step: S.step, cur: S.cur ? S.cur.step : null, gi: S.cur ? S.cur.gi : null, e: S.cur && S.cur.B ? +S.cur.B.e.toFixed(4) : null, dev: S.cur && S.cur.B && S.cur.Mst && A0 ? +devOf(S.cur.B, S.cur.Mst).toFixed(2) : null, score: S.score.slice(), log: S.log.slice(-6), wave: S.wave ? S.wave.i : null, cn: S.cn ? { eye: S.cn.eye, locked: S.cn.locked, dev: S.cn.eye >= 0 ? +cornerDev(S.cn.eye).toFixed(2) : null } : null, close: m.kind === 'close' ? +closingStep(st).toFixed(4) : null, lens: S.lens }),
    };
    const act = act3d(m, X, def);
    act.probe145 = () => ({ S, devOf, cornerDev, closeTap, windTap, kOf, place, end, wave });
    return act;
  },
};
void TABLET_IDS; void tabletAt; void runOf; void mastsOf;
const FIG_IDS = ['ole-regel', 'naar-zakan-avoda', 'olat-regel', 'uman-bniya'];   // ── m168d ──
let FN = 0;
