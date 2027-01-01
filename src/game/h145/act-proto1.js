/* ── build 145 ── h145/act-proto1.js — PROTOTYPE 1 of stage 03 (spec shlav-03 nusach 15 §12.1), in the real world on the north side:
 *  1 "קורה וגל"     — N:1 then N:2 at level B: the direction pole driven in, the beam aimed by eye (left, relative, 2.5 dp of thumb per dp
 *                     on the screen, heavy: 150 ms lag, no dead zone) until the red cloth hides behind the pole, the pin (right); the
 *                     frame (left over the sockets, right presses); two lattice layers (left raises the far end to the top notch,
 *                     right pushes the near end in: "טוק"); the push (2 s; one layer folds, two stand); then the group's WAVE (the first
 *                     three modules slow, 0.3 s each, the rest within 1.6 s, the last knock low) seen from the WIDE VIEW that carries
 *                     the camera over to the next beam (a tap after the first three cuts it short).
 *  2 "מבחן העין"    — 20 placements from the N:2 eye: 10 where the cloth hides, 10 where it peeks (no helper lines); the child says what he
 *                     sees, the page counts.
 *  3 "שני מודולים"  — two modules side by side, small (one layer / two layers), each pushed; then one module 480 dp wide, as in the game.
 *  4 "ארבע עיניים"  — the eyes of N:1, N:2, S:1, S:2 with the inscription pillars already standing in the way: the cloth over them.
 * Numbers (spec §3.1): the eye one tefach after the beam's start, two amot high; the target mast four amot, the cloth in its top amah;
 * the direction pole three amot; on the long sides the cloth 12 dp and the pole 28 dp (dark, a 2 dp light edge); the narrow lens gives
 * ≈ 400 dp per amah at the pole (80 dp ≈ 0.2 amah). Scores 40 / 20 / 10 by m-sorag.beamScore. */
import { act3d } from '../h139/act3d.js';
import * as SR from './m-sorag.js';
import { MK } from '../world/mekomot.js';
import { lowEye, floorAt } from './cam.js';

const TF = 1 / 6;   // a tefach in amot
const DEG = Math.PI / 180;
const rnd = (a, b) => a + Math.random() * (b - a);

/** the lattice layer's texture: diagonal strips (2 fingers wide, one every two tefachim, 45°), two rails; transparent holes */
function latticeTex(T, len, flip) {
  const pxT = 24, W = Math.round(len * 6 * pxT), H = 8 * pxT, cv = document.createElement('canvas'); cv.width = Math.min(2048, W); cv.height = H;
  const g = cv.getContext('2d'), k = cv.width / W; g.scale(k, 1);
  g.strokeStyle = '#9A6B3E'; g.lineWidth = pxT * 0.5; g.lineCap = 'butt';
  for (let s = -8; s < len * 6 + 8; s += 2) { const x0 = s * pxT, x1 = (s + 8) * pxT; g.beginPath(); if (!flip) { g.moveTo(x0, H); g.lineTo(x1, 0); } else { g.moveTo(x1, H); g.lineTo(x0, 0); } g.stroke(); }
  g.strokeStyle = '#3A2614'; g.lineWidth = 2; for (let s = -8; s < len * 6 + 8; s += 2) { const x0 = s * pxT, x1 = (s + 8) * pxT; g.beginPath(); if (!flip) { g.moveTo(x0 + pxT * 0.25, H); g.lineTo(x1 + pxT * 0.25, 0); } else { g.moveTo(x1 + pxT * 0.25, H); g.lineTo(x0 + pxT * 0.25, 0); } g.stroke(); }
  g.fillStyle = '#7A5230'; g.fillRect(0, H - pxT * 0.75, W, pxT * 0.25); g.fillRect(0, pxT * 0.5, W, pxT * 0.25);
  const tx = new T.CanvasTexture(cv); tx.anisotropy = 4; return tx;
}

export const PROTO1_ACT = {
  icon: '▦', title: 'אבטיפוס 1 · מעמידים את הגבול',
  walkLine: () => 'אל הצלע הצפונית: מוט המטרה כבר עומד בקצה',
  stand() { return { ...MK.proto1, face: [-213, -91.5] }; },
  prepare() {},
  make: (m, X) => {
    const T = X.THREE;
    const S = { st: 'menu', sub: null, fov0: X.camera.fov, lens: null, beams: {}, mods: [], wave: null, test: null, msg: '', t: 0, log: [], cloth: null, sight: SR.sightOf('N'), keyBusy: false };
    let A0 = null;
    const groundY = (x, z) => floorAt(X, x, z);
    // ───── the lens: a fixed angle per dp (the narrow eye) or a normal one (the side views) ─────
    function lens(fovDeg) { X.camera.fov = fovDeg; X.camera.updateProjectionMatrix(); S.lens = fovDeg; }
    const eyeFov = () => (A0.H * SR.DP_RAD) / DEG;
    // ───── the world's things ─────
    const M = {};
    function mats(A) {
      M.wood = A.mat('#8A5E36', { flatShading: true }); M.wood2 = A.mat('#6E4A2A', { flatShading: true }); M.sill = A.mat('#5E3F22', { flatShading: true });
      M.stone = A.mat('#D9CBB0', { flatShading: true }); M.dark = new T.MeshBasicMaterial({ color: '#1E140C' }); M.edge = new T.MeshBasicMaterial({ color: '#F2E6CC' });
      M.red = new T.MeshBasicMaterial({ color: '#E0141C', side: T.DoubleSide }); M.gold = new T.MeshBasicMaterial({ color: '#E8B84A', transparent: true, opacity: 0.85 });
      M.mast = A.mat('#4A3222'); M.white = new T.MeshBasicMaterial({ color: '#FFFFFF', side: T.DoubleSide });
    }
    const add = (mesh, parent) => { (parent || A0.G).add(mesh); return mesh; };
    /** the drawn line of a side (gold, flat on the floor) */
    function goldLine(x0, x1, z) { const L = Math.abs(x1 - x0), b = new T.Mesh(new T.BoxGeometry(L, 0.03, 0.12), M.gold); b.position.set((x0 + x1) / 2, groundY((x0 + x1) / 2, z) + 0.03, z); add(b); }
    /** a target mast with its cloth (the cloth's width set later for the eye that looks at it) */
    function mast(x, z) {
      const G = new T.Group(), y = groundY(x, z); G.position.set(x, y, z);
      const p = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, SR.MAST_H, 8), M.mast); p.position.y = SR.MAST_H / 2; G.add(p);
      const c = new T.Mesh(new T.PlaneGeometry(1, 1), M.red); c.position.set(0, SR.CLOTH_Y0 + 0.5, 0); c.rotation.y = Math.PI / 2; G.add(c);
      add(G); return { G, cloth: c, x, z, y };
    }
    /** an inscription pillar: a stone block 11 tefachim along the line, an amah across, two amot high with its capital */
    function pillar(c, dir) {
      const G = new T.Group(), y = groundY(c[0], c[1]); G.position.set(c[0], y, c[1]); G.rotation.y = Math.atan2(-dir[1], dir[0]);
      const b = new T.Mesh(new T.BoxGeometry(11 * TF, 1.75, 1), M.stone); b.position.y = 0.875; b.castShadow = true; G.add(b);
      const cap = new T.Mesh(new T.BoxGeometry(12 * TF, 0.25, 1.15), M.stone); cap.position.y = 1.875; G.add(cap);
      add(G); return G;
    }
    /** one module along a group (local x = along the line, from its start): sill, posts, head, layers; returns its handles */
    function module(L, o = {}) {
      const G = new T.Group();
      const sill = new T.Mesh(new T.BoxGeometry(L, TF, 2 * TF), M.sill); sill.position.set(L / 2, TF / 2, 0); G.add(sill);
      const posts = SR.postsOf(L).map((s) => { const P = new T.Group(); P.position.set(s, TF, 0); const b = new T.Mesh(new T.BoxGeometry(TF, 8 * TF, TF), M.wood); b.position.y = 4 * TF; b.castShadow = true; P.add(b); G.add(P); return P; });
      if (o.trans) { const P = new T.Group(); P.position.set(L, TF, 0); const b = new T.Mesh(new T.BoxGeometry(TF, 8 * TF, TF), M.wood2); b.position.y = 4 * TF; P.add(b); G.add(P); posts.push(P); }
      const head = new T.Mesh(new T.BoxGeometry(L, TF, TF), M.wood); head.position.set(L / 2, 9.5 * TF, 0); G.add(head);
      const lay = [0, 1].map((k) => {
        const tx = latticeTex(T, L, k === 1), mat = new T.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: 0.4, side: T.DoubleSide, roughness: 0.9 });
        const pl = new T.Mesh(new T.PlaneGeometry(L, 8 * TF), mat); pl.geometry.translate(L / 2, 4 * TF, 0);
        const holder = new T.Group(); holder.position.set(0, TF, k === 0 ? -2.5 * TF / 4 : 2.5 * TF / 4); holder.add(pl); holder.visible = false; G.add(holder);
        return { holder, pl, mat, seated: false, bent: false, off: 0 };
      });
      const frame = [...posts, head];
      return { G, L, sill, posts, head, lay, frame, th: 0, thWant: 0 };
    }
    /** pose a module at the posts' tilt θ (rad): posts rotate round their feet, the head rides on them, layer 1 shears with them */
    function pose(md) {
      const th = md.th, LA = SR.layerAt(Math.min(th, SR.FOLD_MAX));
      for (const P of md.posts) P.rotation.z = -th;
      md.head.position.set(md.L / 2 + LA.headFwd * TF, (9.5 - LA.headDown) * TF, 0);
      md.lay.forEach((ly, k) => {
        const h = ly.holder; if (!h.visible) return;
        let sh = 0, sy = 1, dx = 0;
        if (k === 0 || ly.seated) { sh = (LA.d * TF) / (8 * TF); sy = (LA.y - 1) / 8; }
        else { const Lo = SR.looseAt(Math.min(th, SR.FOLD_MAX)); dx = Lo.slide * TF; sh = ((Lo.d - Lo.slide) * TF) / (8 * TF); sy = (Lo.y - 1) / 8; }
        if (k === 1 && ly.seated && th === 0) { sh = 0; sy = 1; }
        const m4 = new T.Matrix4().set(1, sh, 0, dx + (ly.bent ? 0.02 : 0), 0, sy, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
        ly.pl.matrixAutoUpdate = false; ly.pl.matrix.copy(m4);
        ly.pl.position.set(0, 0, 0);
        h.position.x = ly.seated || k === 0 ? 0 : ly.off;
      });
    }
    // ───── a run's group: its child module (the beam) and the wave of the others ─────
    function groupOf(run, gi, angle) {
      const lay = SR.layRun(run, S.beams[run.place] ? S.beams[run.place].ang : [])[gi];
      return lay;
    }
    function placeGroup(G, start, dir) { G.position.set(start[0], groundY(start[0], start[1]), start[1]); G.rotation.y = Math.atan2(-dir[1], dir[0]); }
    const sfx = (n) => A0.snd(n);
    const at3 = (p, y = 1) => ({ x: p[0], y: groundY(p[0], p[1]) + y, z: p[1] });
    // ───── the eye's shot for a beam ─────
    function eyeOf(row) { const e = [row.start[0] + row.nom[0] * SR.EYE_AHEAD, row.start[1] + row.nom[1] * SR.EYE_AHEAD]; return e; }
    function clothFor(eye, Mst) {
      const d = Math.hypot(Mst.x - eye[0], Mst.z - eye[1]), w = S.sight.cloth * SR.DP_RAD * d;
      Mst.cloth.scale.set(w, 1, 1);
    }
    function eyeShot(row, Mst, dur = 0.9) {
      const e = eyeOf(row); lens(eyeFov()); clothFor(e, Mst);
      X.shot([e[0], groundY(e[0], e[1]) + SR.EYE_H, e[1]], [Mst.x, Mst.y + SR.CLOTH_Y0 + 0.5, Mst.z], dur);
    }
    // ───── the beam being aimed: the sill, the direction pole at its far end ─────
    function makeBeam(row) {
      const G = new T.Group(); placeGroup(G, row.start, row.nom); add(G);
      const sill = new T.Mesh(new T.BoxGeometry(SR.BEAM, TF, 2 * TF), M.sill); sill.position.set(SR.BEAM / 2, TF / 2, 0); G.add(sill);
      const dist = SR.BEAM - SR.EYE_AHEAD, w = S.sight.pole * SR.DP_RAD * dist, wd = (S.sight.pole - 4) * SR.DP_RAD * dist;
      const pole = new T.Group(); pole.position.set(SR.BEAM, 0, 0); G.add(pole);
      const ed = new T.Mesh(new T.BoxGeometry(w * 0.6, SR.POLE_H, w), M.edge); ed.position.y = SR.POLE_H / 2; pole.add(ed);
      const dk = new T.Mesh(new T.BoxGeometry(w * 0.6, SR.POLE_H - 0.05, wd), M.dark); dk.position.set(-0.03, SR.POLE_H / 2, 0); pole.add(dk);   // (the dark face toward the eye; the light edge shows only round it)
      const pin = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.5, 8), M.wood2); pin.position.set(0.3, 0.25, 0); G.add(pin);
      pole.visible = false;
      return { G, sill, pole, pin, e: 0, eT: 0, k: 400, locked: false, row };
    }
    function beamDir(B) { const a = SR.breakOf(B.e), c = Math.cos(a), s = Math.sin(a); return [B.row.nom[0] * c - B.row.nom[1] * s, B.row.nom[0] * s + B.row.nom[1] * c]; }
    function poseBeam(B) { const d = beamDir(B); B.G.rotation.y = Math.atan2(-d[1], d[0]); }
    /** the screen offset (dp) between the pole and the cloth as the eye sees it now */
    function devOf(B, Mst) {
      const d = beamDir(B), px = B.row.start[0] + d[0] * SR.BEAM, pz = B.row.start[1] + d[1] * SR.BEAM;
      const yb = groundY(px, pz) + 2.1, p = A0.scr(px, yb, pz), c = A0.scr(Mst.x, Mst.y + SR.CLOTH_Y0 + 0.5, Mst.z);
      return p.x - c.x;
    }
    function kOf(B) {   // dp of screen per amah of the beam's end, sideways, at the pole
      const n = B.row.nom, side = [-n[1], n[0]], px = B.row.start[0] + n[0] * SR.BEAM, pz = B.row.start[1] + n[1] * SR.BEAM, y = groundY(px, pz) + 2;
      const a = A0.scr(px, y, pz), b = A0.scr(px + side[0] * 0.1, y, pz + side[1] * 0.1); B.sgn = Math.sign(b.x - a.x) || 1; return Math.abs(b.x - a.x) / 0.1 || 400;
    }
    // ───── the whole station 1 flow: a small state machine per beam ─────
    const run = SR.RUNS.N;
    function newBeam(gi) {
      const pl = S.beams.N || (S.beams.N = { ang: [] });
      const row = SR.layRun(run, pl.ang)[gi];
      const B = makeBeam(row); S.cur = { gi, B, row, step: 'pole', md: null, score: null, layersDone: 0, longLayer: gi === 1 };
      eyeShot(row, S.mN);
      A0.hint = 'נעצו את מוט הכיוון בקצה הקורה (נגיעה בכפתור הימני)';
      return S.cur;
    }
    function startAim() {
      const C = S.cur, B = C.B; B.pole.visible = true; sfx('wood');
      setTimeout(() => { B.k = kOf(B); const off = rnd(30, 60) * (Math.random() < 0.5 ? -1 : 1); B.e = B.eT = off / B.k; poseBeam(B); }, 1100);   // (after the eye's shot has settled: k is of the camera that will stay)
      C.step = 'aim'; A0.hint = 'שמאל: הזיזו את הקורה עד שהבד האדום נעלם מאחורי המוט · ימין: הפין';
    }
    function lockBeam() {
      const C = S.cur, B = C.B, dev = devOf(B, S.mN), sc = SR.beamScore(dev, S.sight);
      C.score = sc; C.dev = dev; B.locked = true; sfx('joint'); A0.buzz(20);
      S.beams.N.ang[C.gi] = SR.breakOf(B.e);
      const p = A0.scr(B.row.start[0], groundY(B.row.start[0], B.row.start[1]) + 2, B.row.start[1]);
      A0.pop(A0.W / 2, A0.H * 0.4, sc === 40 ? '+40 · הבד נעלם' : sc === 20 ? '+20 · מציץ' : '+10 · השבר נשאר', sc === 40 ? '#FFE27A' : '#FFF');
      S.log.push(`${C.row.id}: ${Math.abs(dev).toFixed(1)} dp → ${sc}`); void p;
      try { X.hit(at3(B.row.start, 1), sc === 40 ? 'gold' : sc === 20 ? 'good' : 'ok', { text: '' }); } catch (e) { /* */ }
      setTimeout(() => startFrame(), 900);
    }
    /** the side camera on the child's module: the module fills 480 dp of the screen's width */
    function sideShot(origin, dir, L, dur = 1.0, fill = 480) {
      lens(40); const hf = 2 * Math.atan(Math.tan(20 * DEG) * (A0.W / A0.H)), D = (L * A0.W) / (fill * 2 * Math.tan(hf / 2));
      const mid = [origin[0] + dir[0] * L / 2, origin[1] + dir[1] * L / 2], out = [dir[1], -dir[0]];   // (outside the ring: toward the Mount)
      const side = run.place === 'N' ? 1 : -1, y = groundY(mid[0], mid[1]);
      X.shot([mid[0] + out[0] * D * side, y + 1.2, mid[1] + out[1] * D * side], [mid[0], y + 0.8, mid[1]], dur);
    }
    function startFrame() {
      const C = S.cur, B = C.B; B.pole.visible = false;
      const md = module(SR.BEAM, { trans: C.row.mods.length === 1 }); C.md = md; md.G.position.copy(B.G.position); md.G.rotation.copy(B.G.rotation); add(md.G);
      md.sill.visible = false;   // (the beam's own sill is there)
      md.frameOff = rnd(50, 90) * (Math.random() < 0.5 ? -1 : 1); md.frameUp = 1; for (const f of md.frame) f.userData.y0 = f.position.y;
      const d = beamDir(B); sideShot(B.row.start, d, SR.BEAM);
      C.step = 'frame'; A0.hint = 'שמאל: הביאו את המסגרת מעל שלושת השקעים · ימין: לחצו אותה פנימה';
    }
    const dpPerAmah = () => { const C = S.cur; const d = beamDir(C.B), p0 = C.row.start, y = groundY(p0[0], p0[1]) + 1; const a = A0.scr(p0[0], y, p0[1]), b = A0.scr(p0[0] + d[0], y, p0[1] + d[1]); return Math.hypot(b.x - a.x, b.y - a.y) || 50; };
    function frameShow() { const md = S.cur.md, k = dpPerAmah(); for (const f of md.frame) { f.position.x = (f.userData.x0 != null ? f.userData.x0 : (f.userData.x0 = f.position.x)) + md.frameOff / k; f.position.y = f.userData.y0 + md.frameUp * 0.5; } }
    function pressFrame() {
      const C = S.cur, md = C.md;
      if (Math.abs(md.frameOff) <= 24) {
        md.frameOff = 0; md.frameUp = 0; frameShow(); for (const f of md.frame) { f.position.x = f.userData.x0; f.position.y = f.userData.y0; }
        const n = md.posts.length; for (let i = 0; i < n; i++) setTimeout(() => sfx('thud'), i * 160);
        C.step = 'layer'; md.lay[0].holder.visible = true; md.lay[0].off = 0; md.lay[0].h = rnd(40, 70) * (Math.random() < 0.5 ? -1 : 1); md.lay[0].press = 0;
        A0.hint = 'שכבה ראשונה · שמאל: הקצה הרחוק אל המגרעת העליונה · ימין: דחפו את הקצה הקרוב פנימה'; pose(md);
      } else { sfx('soft'); md.frameUp = 0.3; A0.pop(A0.W / 2, A0.H * 0.5, 'העמודים לא מול השקעים'); setTimeout(() => { if (md.frameUp) md.frameUp = 1; }, 300); }
    }
    function layerShow() { const C = S.cur, md = C.md, k = dpPerAmah(); for (const ly of md.lay) if (ly.holder.visible && !ly.seated && ly.h != null) { ly.holder.rotation.z = Math.atan2(ly.h / k, C.md.L) ; ly.holder.position.x = 0.25; } }
    function pressLayer(force) {
      const C = S.cur, md = C.md, k = C.layersDone, ly = md.lay[k];
      if (Math.abs(ly.h) <= 24 || force) {
        if (C.longLayer && k === 1 && !ly.extra) { ly.extra = 1; sfx('soft'); A0.pop(A0.W / 2, A0.H * 0.5, 'הקצה בולט: עוד הקשה'); return; }
        ly.seated = true; ly.bent = !!force && Math.abs(ly.h) > 24; ly.h = 0; ly.holder.rotation.z = 0; ly.holder.position.x = 0; sfx('joint'); A0.buzz(14);
        if (ly.bent) A0.pop(A0.W / 2, A0.H * 0.5, 'השכבה נדחפה בכוח: מקושתת');
        C.layersDone += 1; pose(md);
        if (C.layersDone === 1) { setTimeout(() => { const l2 = md.lay[1]; l2.holder.visible = true; l2.h = rnd(40, 70) * (Math.random() < 0.5 ? -1 : 1); A0.hint = 'שכבה שנייה, באלכסון הנגדי: אותה פעולה'; pose(md); }, 400); }
        else { C.step = 'push'; A0.hint = 'הדחיפה · ימין: החליקו קדימה (אל כיוון ההליכה) ודחפו'; }
      } else { ly.miss = (ly.miss | 0) + 1; sfx('soft'); A0.pop(A0.W / 2, A0.H * 0.5, 'יש רווח ליד המגרעת · החזיקו כדי לדחוף בכוח'); }
    }
    function doPush(md, after) {
      const r = SR.pushResult(md.lay.filter((l) => l.holder.visible).map((l) => ({ seated: l.seated, bent: l.bent })));
      md.thWant = r.th; md.pushWord = r.word; sfx(r.word === 'fold' ? 'creak' : 'wood');
      setTimeout(() => after && after(r), 700);
      return r;
    }
    function pushCur() {
      const C = S.cur, md = C.md;
      doPush(md, (r) => {
        if (r.word === 'fold') { C.step = 'pull'; A0.hint = 'המודול התקפל: הקישו על הקצה הרפוי כדי למשוך אותו חזרה'; }
        else { sfx('joint'); A0.pop(A0.W / 2, A0.H * 0.45, r.word === 'loose' ? 'עומד, אבל רפוי' : 'עומד · פין הראש: טוק'); md.thWant = 0; setTimeout(() => startWave(), 900); }
      });
    }
    // ───── the wave and the wide view ─────
    function startWave() {
      const C = S.cur, row = SR.layRun(run, S.beams.N.ang)[C.gi], ms = SR.modsOf(row), d = row.dir;
      const G = new T.Group(); placeGroup(G, row.start, d); add(G);
      const list = ms.slice(1).map((mm, i) => { const md = module(mm.L, { trans: i === ms.length - 2 }); md.G.position.x = mm.s0; md.G.visible = false; md.lay[0].holder.visible = md.lay[1].holder.visible = true; md.lay[0].seated = md.lay[1].seated = true; pose(md); G.add(md.G); return md; });
      const times = SR.waveTimes(list.length);
      // the wide view: up 0.4 s, over the line to the end of the group (and the next beam), down at the end
      const y0 = groundY(row.start[0], row.start[1]), H = Math.max(14, row.len * 0.35);
      lens(45);
      X.shot([row.start[0] + d[1] * H * 0.6, y0 + H, row.start[1] - d[0] * H * 0.6 * (run.place === 'N' ? 1 : -1)], [row.start[0] + d[0] * 6, y0, row.start[1] + d[1] * 6], 0.4);
      setTimeout(() => X.shot([row.end[0] + d[1] * H * 0.6 - d[0] * H * 0.3, y0 + H * 0.7, row.end[1] - d[0] * H * 0.6 - d[1] * H * 0.3], [row.end[0], y0, row.end[1]], 2.1), 420);
      S.wave = { list, times, t: 0, i: 0, cut: false, row, G };
      C.step = 'wave'; A0.hint = '';
      if (row.pillar) pillar(row.pillar.c, d);
    }
    function waveFrame(dt) {
      const W = S.wave; if (!W) return; W.t += dt;
      while (W.i < W.list.length && (W.t >= W.times[W.i] || (W.cut && W.i >= 3))) {
        W.list[W.i].G.visible = true; const last = W.i === W.list.length - 1;
        if (!W.cut || W.i < 3 || last) sfx(last ? 'thud' : W.i < 3 ? 'wood' : 'tap');
        W.i += 1;
      }
      if (W.i >= W.list.length && W.t > (W.times[W.times.length - 1] || 0) + 0.6) {
        S.wave = null;
        if (S.cur.gi === 0) { S.cur = null; setTimeout(() => newBeam(1), 300); }
        else endFlow();
      }
    }
    function endFlow() {
      S.cur = null; lens(45);
      X.shot([60, groundY(0, -91.5) + 70, -150], [-30, groundY(0, -91.5), -91.5], 1.6);
      S.st = 'menu'; A0.hint = 'הצפון: N:1 ו־N:2 עומדים · ' + S.log.join(' · ');
    }
    // ───── station 2: the eye test (10 hidden, 10 peeking, in a random order) ─────
    function startTest() {
      clearStation();
      const row = SR.layRun(run, [])[1]; const B = makeBeam(row); B.pole.visible = true; eyeShot(row, S.mN, 0.8);
      const seq = [...Array(10).fill('hidden'), ...Array(10).fill('peek')].sort(() => Math.random() - 0.5);
      S.test = { B, seq, i: 0, right: 0, ans: [] }; S.st = 'test';
      setTimeout(() => { B.k = kOf(B); nextTest(); }, 1100);
    }
    function nextTest() {
      const Q = S.test; if (Q.i >= Q.seq.length) { A0.hint = `מבחן העין: ${Q.right} מתוך 20 נכונים`; S.log.push(`מבחן העין ${Q.right}/20`); S.st = 'menu'; return; }
      const th = SR.thresholds(S.sight), want = Q.seq[Q.i];
      const dp = want === 'hidden' ? rnd(0, th.hidden - 1) : rnd(th.hidden + 2, th.seen - 2);
      Q.B.e = (dp * (Math.random() < 0.5 ? -1 : 1)) / Q.B.k; poseBeam(Q.B); Q.want = want;
      A0.hint = `הצבה ${Q.i + 1} מתוך 20: הבד נעלם כולו, או מציץ?`;
    }
    function answer(a) {
      const Q = S.test; if (!Q || S.st !== 'test') return; const real = SR.sightWord(devOf(Q.B, S.mN), S.sight);
      const ok = (a === 'hidden') === (real === 'hidden'); if (ok) { Q.right++; sfx('good'); } else sfx('soft');
      Q.ans.push({ want: Q.want, real, a }); Q.i++; nextTest();
    }
    // ───── station 3: two modules side by side, then one at 480 dp ─────
    function startTwo() {
      clearStation(); S.st = 'two';
      const o = [70, -91.5], d = [-1, 0], G = new T.Group(); placeGroup(G, o, d); add(G);
      const a = module(SR.BEAM), b = module(SR.BEAM); a.lay[0].holder.visible = true; a.lay[0].seated = true;
      for (const ly of b.lay) { ly.holder.visible = true; ly.seated = true; }
      b.G.position.x = SR.BEAM + 2; G.add(a.G); G.add(b.G); pose(a); pose(b);
      S.two = { a, b, G, o, d, big: false }; sideShot(o, d, SR.BEAM * 2 + 2, 0.9, Math.min(A0.W - 40, 600));
      A0.hint = 'שמאל: שכבה אחת · ימין: שתי שכבות. הקישו על מודול כדי לדחוף אותו';
    }
    function twoBig() {
      const T2 = S.two; T2.big = true; T2.b.G.visible = false; T2.a.th = T2.a.thWant = 0; pose(T2.a);
      sideShot(T2.o, T2.d, SR.BEAM, 0.9, 480); A0.hint = 'מודול אחד ברוחב 480 dp, כמו במשחק. הקישו: דחיפה · הקישו שוב: הוסיפו שכבה שנייה';
    }
    // ───── station 4: the four eyes over the pillars ─────
    function startEyes() {
      clearStation(); S.st = 'eyes';
      const rows = [...SR.layRun(SR.RUNS.N, []).slice(0, 2), ...SR.layRun(SR.RUNS.S, []).slice(0, 2)];
      for (const r of [SR.layRun(SR.RUNS.N, []), SR.layRun(SR.RUNS.S, [])]) for (const g of r) if (g.pillar) S.extra.push(pillar(g.pillar.c, g.dir));
      S.eyes = { rows, i: 0 }; showEye();
    }
    function showEye() {
      const E = S.eyes, row = E.rows[E.i], Mst = row.id[0] === 'N' ? S.mN : S.mS;
      if (E.B) { A0.G.remove(E.B.G); }
      const B = makeBeam(row); B.pole.visible = true; E.B = B; S.cur = { B, row, step: 'aim', gi: -1, eyes: true }; eyeShot(row, Mst, 0.8);
      setTimeout(() => { B.k = kOf(B); const off = rnd(30, 60) * (Math.random() < 0.5 ? -1 : 1); B.e = B.eT = off / B.k; poseBeam(B); }, 1100);
      A0.hint = `העין של ${row.id}: הבד נראה מעל עמודי הכתובת? כוונו ונעלו · ימין: הבא`;
    }
    function clearStation() {
      for (const o of S.extra) A0.G.remove(o); S.extra = [];
      if (S.test && S.test.B) A0.G.remove(S.test.B.G); S.test = null;
      if (S.two) A0.G.remove(S.two.G); S.two = null;
      if (S.eyes && S.eyes.B) A0.G.remove(S.eyes.B.G); S.eyes = null;
      S.cur = null; S.wave = null;
    }
    S.extra = [];
    // ───── the screen's controls ─────
    const BTN = () => ({ r: { x: A0.W - 92, y: A0.H - 92, r: 46 }, r2: { x: A0.W - 200, y: A0.H - 72, r: 34 } });
    const MENU = [['1', 'קורה וגל'], ['2', 'מבחן העין'], ['3', 'שני מודולים'], ['4', 'ארבע עיניים'], ['✓', 'סיום']];
    const menuRect = (i) => ({ x: 8, y: 140 + i * 42, w: 108, h: 36 });   // (a column on the left: the director's HUD holds the top)
    function menuHit(f) { for (let i = 0; i < MENU.length; i++) { const r = menuRect(i); if (f.x >= r.x && f.x <= r.x + r.w && f.y >= r.y && f.y <= r.y + r.h) return i; } return -1; }
    function choose(i) {
      if (i === 0) { clearStation(); S.beams = {}; S.log = []; S.st = 'flow'; newBeam(0); }
      if (i === 1) startTest();
      if (i === 2) startTwo();
      if (i === 3) startEyes();
      if (i === 4) { clearStation(); lens(S.fov0); A0.finish({ stars: 2, share: 1, pts: 0 }); }
    }
    const def = {
      build(A) {
        A0 = A; S.unlow = lowEye(X); mats(A); A.stand = { ...MK.proto1 };
        goldLine(-211, 165, -91.5); goldLine(-211, 165, 91.5);
        S.mN = mast(-213, -91.5); S.mS = mast(-213, 91.5);
        S.mN.cloth.scale.set(1, 1, 1); S.mS.cloth.scale.set(1, 1, 1);
      },
      cam(A) { const y = floorAt(X, 80, -91.5); return { eye: [150, y + 40, -150], aim: [20, y, -91.5] }; },
      ready(A) { A.hint = 'אבטיפוס 1: בחרו תחנה למעלה (1 עד 4)'; },
      claim(f, A) {
        const mi = menuHit(f); if (mi >= 0) { choose(mi); return 'menu'; }
        const B = BTN(), onR = Math.hypot(f.x - B.r.x, f.y - B.r.y) < B.r.r + 10, onR2 = Math.hypot(f.x - B.r2.x, f.y - B.r2.y) < B.r2.r + 10;
        if (S.st === 'test') { if (onR) { answer('peek'); return 'btn'; } if (onR2) { answer('hidden'); return 'btn'; } return null; }
        if (S.st === 'two') {
          const T2 = S.two; if (!T2) return null;
          if (onR) { if (!T2.big) twoBig(); else { T2.a.lay[1].holder.visible = true; T2.a.lay[1].seated = true; T2.a.th = T2.a.thWant = 0; pose(T2.a); sfx('joint'); } return 'btn'; }
          if (!T2.big) { const md = f.x < A.W / 2 ? T2.a : T2.b; if (md.th > 0.01) { md.thWant = 0; sfx('wood'); } else doPush(md); return 'tap'; }
          if (T2.a.th > 0.01) { T2.a.thWant = 0; sfx('wood'); } else doPush(T2.a); return 'tap';
        }
        const C = S.cur; if (!C) return null;
        if (C.eyes) {
          if (onR) { if (!C.B.locked) { const dev = devOf(C.B, C.row.id[0] === 'N' ? S.mN : S.mS); C.B.locked = true; sfx('joint'); A0.pop(A0.W / 2, A0.H * 0.4, `${SR.beamScore(dev, S.sight)} נקודות · ${Math.abs(dev).toFixed(0)} dp`); } else { S.eyes.i = (S.eyes.i + 1) % 4; showEye(); } return 'btn'; }
          if (f.x < A.W / 2 && !C.B.locked) { f.data = { e0: C.B.eT }; return 'aim'; }
          return null;
        }
        if (C.step === 'pole' && onR) { startAim(); return 'btn'; }
        if (C.step === 'aim') { if (onR) { lockBeam(); return 'btn'; } if (f.x < A.W / 2) { f.data = { e0: C.B.eT }; return 'aim'; } return null; }
        if (C.step === 'frame') { if (onR) { pressFrame(); return 'btn'; } if (f.x < A.W / 2) { f.data = { o0: C.md.frameOff }; return 'frame'; } return null; }
        if (C.step === 'layer') { const ly = C.md.lay[C.layersDone]; if (onR) { f.data = { t0: A.t }; return 'press'; } if (f.x < A.W / 2) { f.data = { h0: ly.h }; return 'layer'; } return null; }
        if (C.step === 'push') { if (f.x >= A.W / 2) { f.data = { x0: f.x }; return 'push'; } return null; }
        if (C.step === 'pull') { if (onR || f.x >= A.W / 2) { C.md.thWant = 0; C.md.lay[1].seated = false; sfx('wood'); C.step = 'layer2again'; setTimeout(() => { C.md.lay[1].seated = true; C.md.lay[1].h = 0; sfx('joint'); pose(C.md); C.step = 'push'; A0.hint = 'הקצה נכנס למגרעת · דחפו שוב'; }, 600); return 'btn'; } return null; }
        if (C.step === 'wave') { if (S.wave && S.wave.i >= 3) S.wave.cut = true; return 'tap'; }
        return null;
      },
      move(f, A) {
        const C = S.cur; if (!C) return;
        if (f.role === 'aim') { const dx = (f.x - f.x0) / SR.INPUT_RATIO, lim = SR.MAX_DEV_DP / C.B.k; C.B.eT = Math.max(-lim, Math.min(lim, f.data.e0 + (dx / C.B.k) * (C.B.sgn || 1))); }   // (the pole moves with the thumb, ⅖ of its way)
        if (f.role === 'frame') { C.md.frameOff = f.data.o0 + (f.x - f.x0) * 0.6; }
        if (f.role === 'layer') { const ly = C.md.lay[C.layersDone]; if (ly) ly.h = f.data.h0 + (f.y - f.y0) * 0.6; }
      },
      up(f, A) {
        const C = S.cur; if (!C) return;
        if (f.role === 'press') pressLayer(A.t - f.data.t0 > 0.8);
        if (f.role === 'push') { if (Math.abs(f.x - f.data.x0) > 30 || Math.abs(f.y - f.y0) > 30 || A.t - f.t0 < 0.4) pushCur(); }
      },
      frame(dt, A) {
        S.t += dt;
        const C = S.cur;
        if (C && C.B && !C.B.locked && (C.step === 'aim' || C.eyes)) { const k = 1 - Math.exp(-dt / 0.15); C.B.e += (C.B.eT - C.B.e) * k; poseBeam(C.B); }
        if (C && C.md) { if (C.step === 'frame') frameShow(); if (C.step === 'layer') layerShow(); const md = C.md; if (Math.abs(md.th - md.thWant) > 1e-4) { md.th += (md.thWant - md.th) * (1 - Math.exp(-dt * 5)); pose(md); } }
        if (S.two) for (const md of [S.two.a, S.two.b]) if (Math.abs(md.th - md.thWant) > 1e-4) { md.th += (md.thWant - md.th) * (1 - Math.exp(-dt * 5)); pose(md); }
        if (S.wave) waveFrame(dt);
        // the heat shimmer on the long side: the cloth trembles a little round its mean place (the score is the mean's)
        if (S.mN) S.mN.cloth.position.z = Math.sin(S.t * 7.3) * 0.004 * (S.mN.cloth.scale.x / 1.1);
      },
      draw(g, A) {
        for (let i = 0; i < MENU.length; i++) { const r = menuRect(i); A.rr(r.x, r.y, r.w, r.h, 12, 'rgba(30,20,10,.62)', 'rgba(255,235,190,.6)', 2); A.text(MENU[i][0] + ' ' + MENU[i][1], r.x + r.w / 2, r.y + r.h / 2 + 1, { px: 14, stroke: false }); }
        const B = BTN(), C = S.cur;
        if (S.st === 'test') { A.button(B.r.x, B.r.y, B.r.r, '◐', { label: 'מציץ' }); A.button(B.r2.x, B.r2.y, B.r2.r, '●', { label: 'נעלם' }); return; }
        if (S.st === 'two' && S.two) { A.button(B.r.x, B.r.y, B.r.r, S.two.big ? '＋' : '⤢', { label: S.two.big ? 'שכבה שנייה' : 'מודול גדול' }); return; }
        if (!C) return;
        if (C.eyes) { A.button(B.r.x, B.r.y, B.r.r, C.B.locked ? '→' : '📍', { label: C.B.locked ? 'העין הבאה' : 'פין' }); return; }
        if (C.step === 'pole') A.button(B.r.x, B.r.y, B.r.r, '│', { label: 'מוט הכיוון' });
        if (C.step === 'aim') A.button(B.r.x, B.r.y, B.r.r, '📍', { label: 'פין' });
        if (C.step === 'frame') A.button(B.r.x, B.r.y, B.r.r, '⬇', { label: 'מושיבים' });
        if (C.step === 'layer') A.button(B.r.x, B.r.y, B.r.r, '◀', { label: 'דוחפים' });
        if (C.step === 'pull') A.button(B.r.x, B.r.y, B.r.r, '↺', { label: 'מושכים חזרה' });
      },
      at(A) { return { x: 100, y: floorAt(X, 100, -91.5) + 2, z: -91.5 }; },
      dispose(A) { try { lens(S.fov0); } catch (e) { /* */ } try { if (S.unlow) S.unlow(); } catch (e) { /* */ } },
      dbg: () => ({ st: S.st, step: S.cur && S.cur.step, e: S.cur && S.cur.B ? +S.cur.B.e.toFixed(4) : null, dev: S.cur && S.cur.B && A0 ? +devOf(S.cur.B, S.mN).toFixed(2) : null, log: S.log.slice(), test: S.test ? { i: S.test.i, right: S.test.right } : null, wave: S.wave ? S.wave.i : null, cam: [X.camera.position.x, X.camera.position.y, X.camera.position.z].map((v) => +v.toFixed(2)), fov: +X.camera.fov.toFixed(2), lens: S.lens }),
    };
    const act = act3d(m, X, def);
    act.probe145 = () => ({ S, choose, answer, devOf: () => (S.cur && S.cur.B ? devOf(S.cur.B, S.mN) : null) });
    return act;
  },
};
