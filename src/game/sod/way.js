/* ── s173b (build 173, stage 2) ── sod/way.js — parts 4 and 5 and the timeline of part 6 in the grey Mount (spec sod-haaron §9, §10,
 * §11 first lines): the gold line from the slab to the west gate (only 10 amot ahead lit, 30 on the long north side, where the 13
 * lights relight one each 30 amot), the two perspective jumps (pieces = the plane of the eye and two anchors cut by each surface),
 * the passage down (dark; the torch), the arch drag, the climb back with 8 notes, the second peak, and the timeline (Second Temple /
 * summer 1981 / today) in front of the gate. The line ends AT the gate: nothing points into the Mount (§0.3).
 * index.js owns the child, the camera and the touch; this file gets them in ctx and returns, each frame, a camera override or null.
 * ── /s173b ── */
import { owe } from './bridge.js';
import * as THREE from 'three';
import { SOD, groundAt, buildRoute, project, pointAt, capOf, aheadOf, segOf, lightsOf, jumpSegs, eyeOf, anchorsOf, surfacesOf, jumpHeading, CAMR } from './route.js';
import { seeOf, CAL } from './model.js';
import { PLAT } from '../../mount.js';

const PS = SOD.pass;
const GREY = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const MW = { stone: GREY('#b5ae9f'), stoneDark: GREY('#968f80'), step: GREY('#a9a294'), street: GREY('#8e887c'), house: GREY('#c2bbae'), fill: GREY('#7b6f5f'), ashlar: GREY('#cfc8b8'), torch: GREY('#6d5638') };
function box(x0, y0, z0, x1, y1, z1, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m; }
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const ARCH = { x: PS.x0, yc: PS.sill + PS.arch - PS.w / 2, r: PS.w / 2, zc: PS.zc };   // the arch: jambs to y 0, a half circle to y 2
export const GATE_VIEW = { eye: new THREE.Vector3(PS.x0 + 10.5, PS.sill + 3.9, PS.zc - 0.6), aim: new THREE.Vector3(PS.x0, PS.sill + 4.0, PS.zc) };   // (the whole gate, sill to arch, and the child beside it)
export const KID_GATE = { x: PS.x0 + 1.6, z: PS.zc + 1.15 };   // the child stands at the gate's south side: the gate stays seen

/** the Mount's floor with the passage's hole, the passage, the west wall with its gate, the street outside (all "המחשה") */
export function buildPassage(scene, colliders) {
  const g = new THREE.Group(); g.name = 'sod:passage'; scene.add(g);
  const M = new THREE.MeshLambertMaterial({ color: '#a29d93', flatShading: true });
  // the platform: the prototype's one slab, with a hole over the passage (x −300 … −283, z −22 … −18)
  g.add(box(PS.x1, -2, PLAT.Z0, PLAT.X1, 0, PLAT.Z1, M), box(PS.x0, -2, PLAT.Z0, PS.x1, 0, PS.wallN - 1, M), box(PS.x0, -2, PS.wallS + 1, PS.x1, 0, PLAT.Z1, M));
  // the passage's walls (1 thick, down to the steps) and its roof (from 5 amot past the mouth to the gate)
  const roofX = PS.x1 - PS.open, top = ARCH.yc + ARCH.r + 0.4;
  for (const [z0, z1] of [[PS.wallN - 1, PS.wallN], [PS.wallS, PS.wallS + 1]]) { g.add(box(PS.x0, PS.sill - 0.6, z0, PS.x1, 0, z0 + 1, MW.stone)); g.add(box(PS.x0, 0, z0, roofX, top, z0 + 1, MW.stone)); }
  g.add(box(PS.x0, top - 0.01, PS.wallN - 1, roofX, top + 0.6, PS.wallS + 1, MW.stoneDark));
  // the roof's east face above the steps (so the hole's west edge is a wall, not a fall)
  g.add(box(roofX - 0.6, ARCH.yc + ARCH.r, PS.wallN, roofX, top, PS.wallS, MW.stone));
  // the 12 steps and the landing
  for (let i = 0; i < PS.steps; i++) { const xa = PS.x1 - PS.tread * (i + 1), xb = PS.x1 - PS.tread * i; g.add(box(xa, PS.sill - 0.6, PS.wallN, xb, -PS.rise * (i + 1), PS.wallS, MW.step)); }
  g.add(box(PS.x0 - 0.01, PS.sill - 0.6, PS.wallN, PS.x1 - PS.tread * PS.steps, PS.sill, PS.wallS, MW.step));
  // the parapet round the mouth: north, south, and the east side's two stubs (⚑ build 173: BOOK's E side left open in its middle —
  // the stairs' head; a closed E side would close the way in)
  const P = PS.parapet, t = P.t / 2;
  const par = [[roofX, P.N - t, PS.x1 + 0.5, P.N + t], [roofX, P.S - t, PS.x1 + 0.5, P.S + t], [P.E - t, P.N - t, P.E + t, PS.wallN + 0.75], [P.E - t, PS.wallS - 0.75, P.E + t, P.S + t]];
  for (const [x0, z0, x1, z1] of par) g.add(box(x0, 0, z0, x1, P.h, z1, MW.stoneDark));
  colliders.push({ r: [PS.x0, PS.wallN - 1, P.E + t, PS.wallN], top: 3, y0: -7 }, { r: [PS.x0, PS.wallS, P.E + t, PS.wallS + 1], top: 3, y0: -7 });
  colliders.push({ r: [P.E - t, PS.wallN - 1, P.E + t, PS.wallN + 0.75], top: 1, y0: 0, low: true }, { r: [P.E - t, PS.wallS - 0.75, P.E + t, PS.wallS + 1], top: 1, y0: 0, low: true });
  // the Mount's west wall (x −304 … −300), with the gate: an opening of 4 with a half-circle arch, its top 8 over the sill
  const WT = 8, W0 = -304, zA = PS.wallN, zB = PS.wallS;
  g.add(box(W0, -9, PLAT.Z0, PS.x0, WT, zA, MW.stone), box(W0, -9, zB, PS.x0, WT, PLAT.Z1, MW.stone), box(W0, ARCH.yc + ARCH.r, zA, PS.x0, WT, zB, MW.stone));
  const sh = new THREE.Shape(); sh.moveTo(-ARCH.r, 0); sh.lineTo(-ARCH.r, ARCH.r); sh.lineTo(ARCH.r, ARCH.r); sh.lineTo(ARCH.r, 0); sh.absarc(0, 0, ARCH.r, 0, Math.PI, false);
  const spandrel = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false }), MW.stone);
  spandrel.rotation.y = Math.PI / 2; spandrel.position.set(W0, ARCH.yc, ARCH.zc); g.add(spandrel);
  colliders.push({ r: [W0, PLAT.Z0, PS.x0, zA], top: WT, y0: -9 }, { r: [W0, zB, PS.x0, PLAT.Z1], top: WT, y0: -9 });
  // the street outside (a short stretch, houses each side: illustration)
  g.add(box(-344, PS.sill - 1, -70, W0, PS.sill, 30, MW.street));
  for (const [x0, z0, x1, z1, h] of [[-344, -70, -326, -36, 9], [-344, -6, -326, 30, 11], [-322, -70, -309, -40, 7], [-322, 0, -309, 30, 8]]) g.add(box(x0, PS.sill, z0, x1, PS.sill + h, z1, MW.house));
  colliders.push({ r: [-330, -40, W0 - 0.5, -26], top: 20, y0: -9 }, { r: [-330, -14, W0 - 0.5, 0], top: 20, y0: -9 }, { r: [-334, -26, -330, -14], top: 20, y0: -9 });
  // the three looks of the gate (the timeline, §11): open (Second Temple) / earth with a lit opening (1981) / sealed ashlar (today)
  const looks = { open: new THREE.Group(), y1981: new THREE.Group(), today: new THREE.Group() };
  const plug = (mat, inset) => { const s2 = new THREE.Shape(); s2.moveTo(-ARCH.r, -PS.arch + ARCH.r); s2.lineTo(ARCH.r, -PS.arch + ARCH.r); s2.lineTo(ARCH.r, 0); s2.absarc(0, 0, ARCH.r, 0, Math.PI, false); s2.lineTo(-ARCH.r, -PS.arch + ARCH.r);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s2, { depth: 1.2, bevelEnabled: false }), mat); m.rotation.y = Math.PI / 2; m.position.set(PS.x0 - 1.2 + inset, ARCH.yc, ARCH.zc); return m; };
  looks.y1981.add(plug(MW.fill, 0.3));
  const glowM = new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.95 });
  const door81 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.3), glowM); door81.rotation.y = Math.PI / 2; door81.position.set(PS.x0 + 0.33, PS.sill + 1.15, ARCH.zc); looks.y1981.add(door81);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.6), new THREE.MeshBasicMaterial({ color: '#ffcf80', transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending })); halo.rotation.y = Math.PI / 2; halo.position.set(PS.x0 + 0.36, PS.sill + 1.3, ARCH.zc); looks.y1981.add(halo);
  looks.today.add(plug(MW.ashlar, 0.05));
  const lines = new THREE.Group(); const lm = new THREE.MeshBasicMaterial({ color: '#9f9888' });
  for (let k = 1; k < 8; k++) { const y = PS.sill + k * 1.0; const ln = new THREE.Mesh(new THREE.PlaneGeometry(PS.w, 0.05), lm); ln.rotation.y = Math.PI / 2; ln.position.set(PS.x0 + 0.07, y, ARCH.zc); if (y < ARCH.yc + ARCH.r - 0.2) lines.add(ln); }
  looks.today.add(lines);
  for (const k in looks) { looks[k].visible = k === 'open'; g.add(looks[k]); }
  // the torch on the passage's north wall, a few steps down, under the roof
  const torch = new THREE.Group(); const tx = roofX - 1.5, ty = groundAt(tx, PS.zc) + 2.1;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.9, 6), MW.torch); stick.rotation.z = 0.35; torch.add(stick);
  const flameM = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), flameM); flame.position.set(-0.16, 0.5, 0); flame.scale.y = 1.6; torch.add(flame);
  torch.position.set(tx, ty, PS.wallN + 0.25); g.add(torch);
  return { group: g, looks, door81, halo, torch, flame, torchAt: new THREE.Vector3(tx, ty, PS.wallN + 0.25), roofX };
}

/** the gold ribbon along route samples, drawn up to an index (setDrawRange) */
function ribbon(R, width, mat) {
  const P = R.pts, n = P.length, pos = new Float32Array(n * 2 * 3), idx = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let dx = b.x - a.x, dz = b.z - a.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    const px = -dz * width / 2, pz = dx * width / 2;
    pos.set([P[i].x + px, P[i].y, P[i].z + pz, P[i].x - px, P[i].y, P[i].z - pz], i * 6);
    if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.setDrawRange(0, 0);
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 2; return m;
}
function idxAt(R, s) { const P = R.pts; let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].s <= s) lo = m; else hi = m; } return lo; }
/** a gold strip on a surface from a to b (3D arrays), width w, lifted along the surface's normal nrm */
function strip(a, b, w, nrm, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), N = new THREE.Vector3(...nrm), p = d.clone().cross(N).normalize().multiplyScalar(w / 2);
  const off = N.clone().multiplyScalar(0.05), v = [A.clone().add(p).add(off), A.clone().sub(p).add(off), B.clone().add(p).add(off), B.clone().sub(p).add(off)];
  const geo = new THREE.BufferGeometry().setFromPoints(v); geo.setIndex([0, 1, 2, 1, 3, 2]);
  const m = new THREE.Mesh(geo, mat); m.renderOrder = 3; return m;
}

/**
 * ctx: { scene, camera, kid, cam, st, snd, buzz, save, lights, hemi, sun, ui: { big, quote, flash, pop, say }, colliders, W, H,
 *        getMode, setMode, heroAct, hero, O, camFwd, camDrag }
 */
export function createWay(ctx) {
  const { scene, camera, kid, cam, st, snd, buzz, save, ui } = ctx;
  const R = buildRoute(0.07), PZ = buildPassage(scene, ctx.colliders);
  const goldM = new THREE.MeshBasicMaterial({ color: '#ffcf4a', transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide });
  const glowM = new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const line = ribbon(R, 0.3, goldM), glow = ribbon(R, 1.3, glowM); scene.add(line, glow);
  // the second peak's wide light along the whole way (seen from the air: the thin line alone is lost at 400 amot)
  const wideM = new THREE.MeshBasicMaterial({ color: '#ffcf4a', transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const wide = ribbon(R, 7, wideM); wide.geometry.setDrawRange(0, Infinity); wide.renderOrder = 4; scene.add(wide);
  const W = { s: 0, lit: 0, torch: false, a1: 0, a2: 0, snapJ: null, helpT: { 1: 0, 2: 0 }, climb: -1, peak: null, zman: null, station: 0, done81: false, ret: null };
  // the jumps' pieces, broken gold stripes until solved (§9)
  const jM = { 1: goldM.clone(), 2: goldM.clone() };
  const jumps = {};
  for (const n of [1, 2]) {
    const segs = jumpSegs(n), surf = surfacesOf(n), grp = new THREE.Group(); grp.visible = false; scene.add(grp);
    segs.forEach((sg, i) => { if (!sg) return; const S = surf[i]; const nrm = S.kind === 'floor' ? [0, 1, 0] : [0, 0, -1]; grp.add(strip(sg.a, sg.b, n === 1 && S.kind === 'face' ? 0.7 : n === 2 ? 0.6 : 0.32, nrm, jM[n])); });
    const J = SOD.jumps[n], A = anchorsOf(n), eye = new THREE.Vector3(...eyeOf(J)), mids = segs.filter(Boolean).map((q) => new THREE.Vector3((q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2, (q.a[2] + q.b[2]) / 2));
    const aim = mids.reduce((p, q) => p.add(q), new THREE.Vector3()).multiplyScalar(1 / mids.length);
    // ⚑ review round 1 (both tools: every piece ≥ 24 px): jump 2's pieces are 30+ amot from the eye, the parapet's a 1-amah stub —
    // as the look nears the angle the lens closes in (Viewfinder's way), to 0.52 of the view at the lock: parapet 12 → 25 px at 915×412
    jumps[n] = { grp, eye, aim, segs, stand: J.stand, target: { x: A.far[0], z: A.far[2] }, heading: jumpHeading(J), pts: J.pts, zoom: n === 2 ? 0.48 : 0 };
  }
  // help dust over a jump's stand (§9: after 45 s without progress within 20 amot)
  const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g2 = c.getContext('2d'); const r = g2.createRadialGradient(16, 16, 1, 16, 16, 15); r.addColorStop(0, '#fff'); r.addColorStop(0.5, '#ffe7a0aa'); r.addColorStop(1, '#fff0'); g2.fillStyle = r; g2.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const NH = 40, hp = new Float32Array(NH * 3), hl = new Float32Array(NH); for (let i = 0; i < NH; i++) hp[i * 3 + 1] = -999;
  const hgeo = new THREE.BufferGeometry(); hgeo.setAttribute('position', new THREE.BufferAttribute(hp, 3).setUsage(THREE.DynamicDrawUsage));
  const help = new THREE.Points(hgeo, new THREE.PointsMaterial({ color: '#ffd76a', size: 0.4, map: dotTex, transparent: true, depthWrite: false })); help.frustumCulled = false; scene.add(help);
  // the torch's light (carried) and the arch's light strip
  const tLight = new THREE.PointLight('#ffb15a', 0, 16, 1.3); scene.add(tLight);
  const arcPts = []; for (let i = 0; i <= 64; i++) { const th = Math.PI - (Math.PI * i) / 64; arcPts.push(new THREE.Vector3(ARCH.x + 0.12, ARCH.yc + ARCH.r * Math.sin(th), ARCH.zc + ARCH.r * Math.cos(th))); }
  const arcCurve = new THREE.CatmullRomCurve3(arcPts);
  const arcDim = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 96, 0.035, 5), new THREE.MeshBasicMaterial({ color: '#ffe7a6', transparent: true, opacity: 0, depthWrite: false }));
  const arcLit = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 96, 0.08, 6), new THREE.MeshBasicMaterial({ color: '#ffc93a', transparent: true, opacity: 0.95, depthWrite: false }));
  arcLit.geometry.setDrawRange(0, 0);
  const arcHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, depthWrite: false })); scene.add(arcDim, arcLit, arcHead);
  const arc = { on: false, dir: 0, drag: null };

  /* ── the line's progress ── */
  function updateLine(dt) {
    if (!st.bowed) { line.geometry.setDrawRange(0, 0); return; }
    const pr = project(R, kid.x, kid.z, idxAt(R, W.s) - 160, idxAt(R, W.s) + 120);
    if (pr.d < 6) W.s = Math.max(W.s, pr.s);
    const cap = capOf(R, st, W.torch);
    const want = st.arcDone ? R.len : Math.min(cap, Math.max(W.s + aheadOf(R, W.s), R.at[1] + 2));
    W.lit = Math.max(W.lit, Math.min(want, W.lit + dt * 24));
    if (st.arcDone && W.climb >= 0 && glowM.opacity > 0) W.lit = R.len;
    line.geometry.setDrawRange(0, idxAt(R, W.lit) * 6);
    const seg = segOf(R, W.lit); if (seg > (st.lineSeg || 0)) { st.lineSeg = seg; save(); }
    // the 13 lights relight on the long north side, one each 30 amot, in the Mishnah's order, each with its note
    const want13 = lightsOf(R, W.lit);
    while ((st.lineLights || 0) < want13) { const k = st.lineLights || 0; const L = ctx.lights[k]; if (L) { L.relit = 0; L.fade = 0; } snd.note(k); buzz(CAL.tick); st.lineLights = k + 1; save(); }
    for (const L of ctx.lights) if (L.relit != null) { L.relit += dt; const k = Math.min(1, L.relit / 0.3); L.s.material.opacity = Math.max(L.s.material.opacity, k * 0.95); L.s.scale.setScalar(34 + 30 * Math.max(0, 1 - L.relit / 0.3)); L.line.material.opacity = 0; }
    jumps[1].grp.visible = W.lit >= R.at[4] - 2; jumps[2].grp.visible = W.lit >= R.at[7] - 2;
  }

  /* ── a jump: the see rule of part 1, the plane's pieces align from the eye only (§9) ── */
  let camOut = null;
  function jumpStep(dt, n) {
    const J = jumps[n], key = 'jump' + n; if (st[key] || ctx.getMode() !== 'normal') return 0;
    if (!J.grp.visible) return 0;
    const f = ctx.camFwd(), see = seeOf(kid.x, kid.z, f.x, f.z, J.stand, J.target);
    // the help dust
    const near = Math.hypot(kid.x - J.stand.x, kid.z - J.stand.z) <= 20;
    W.helpT[n] = near ? W.helpT[n] + dt : 0;
    if (W.helpT[n] >= (ctx.O.hint ? 2 : 45)) for (let i = 0; i < NH; i++) if (hl[i] <= 0 && Math.random() < dt * 4) { const a = Math.random() * 6.283, r = Math.random() * J.stand.r; hl[i] = 2 + Math.random(); hp[i * 3] = J.stand.x + Math.cos(a) * r; hp[i * 3 + 1] = groundAt(J.stand.x, J.stand.z) + 0.1; hp[i * 3 + 2] = J.stand.z + Math.sin(a) * r; }
    if (see.snap && !W.snapJ) { W.snapJ = { n, t: 0, from: camera.position.clone(), aimFrom: ctx.camLook.clone() }; }
    return see.a;
  }
  function lockJump(n) {
    const J = jumps[n], firstJ = !st['jump' + n]; st['jump' + n] = true; if (firstJ) owe(st, J.pts, 'jump' + n); save();
    snd.lock(); buzz(CAL.click); ui.pop(firstJ ? '+' + J.pts : ''); jM[n].color.set('#fff1b0');
    setTimeout(() => jM[n].color.set('#ffcf4a'), 600);
    // after the lock the camera is the child's again, looking along the line
    cam.h = J.heading; cam.ph = CAMR.ph;
  }

  /* ── the passage: dark under the roof; the torch ── */
  function inPass() { return kid.z > PS.wallN && kid.z < PS.wallS && kid.x <= PS.x1; }
  function darkK() { if (!inPass()) return 0; return ease((PZ.roofX + 0.5 - kid.x) / 3); }
  function tapTorch(px, py) {
    if (W.torch || !inPass()) return false;
    if (kid.position3 && kid.position3.distanceTo(PZ.torchAt) > 4.5) return false;
    if (Math.hypot(kid.x - PZ.torchAt.x, kid.z - PZ.torchAt.z) > 4.5) return false;
    const v = PZ.torchAt.clone().project(camera), sx = (v.x + 1) / 2 * ctx.W(), sy = (1 - v.y) / 2 * ctx.H();
    if (Math.hypot(px - sx, py - sy) > 90) return false;
    takeTorch(); return true;
  }
  function takeTorch() { W.torch = true; PZ.torch.visible = false; snd.torch(); buzz(CAL.click); ctx.heroAct('pickup', { speed: 1.8, restart: true, then: 'idle' }); }

  /* ── the arch (§10): a thin light strip; the right thumb drags it end to end; leaving the 48 px corridor keeps the progress ── */
  function arcScreen() { return arcPts.map((p) => { const v = p.clone().project(camera); return { x: (v.x + 1) / 2 * ctx.W(), y: (1 - v.y) / 2 * ctx.H() }; }); }
  function arcU(px, py) { const S = arcScreen(); let best = { u: 0, d: Infinity }; S.forEach((q, i) => { const d = Math.hypot(q.x - px, q.y - py); if (d < best.d) best = { u: i / 64, d }; }); return best; }
  function headU() { return arc.dir >= 0 ? st.arcProgress : 1 - st.arcProgress; }
  function arcDown(f) {
    if (!arc.on) return false;
    const b = arcU(f.x, f.y); if (b.d > 48) return false;
    if (!st.arcProgress) { arc.dir = b.u < 0.5 ? 1 : -1; if (Math.abs(b.u - (arc.dir > 0 ? 0 : 1)) > 0.2) return false; }
    else if (Math.abs(b.u - headU()) > 0.12) return false;
    arc.drag = f.id; return true;
  }
  function arcMove(f) {
    if (arc.drag !== f.id) return;
    const b = arcU(f.x, f.y); if (b.d > 48) return;   // out of the corridor: nothing lost, nothing gained
    const p = arc.dir >= 0 ? b.u : 1 - b.u;
    if (p > st.arcProgress && p - st.arcProgress < 0.15) { st.arcProgress = p; if (Math.random() < 0.3) buzz(4); }
    if (st.arcProgress >= 0.985) arcDone();
  }
  function arcUp(f) { if (arc.drag === f.id) { arc.drag = null; save(); } }
  function arcDone() {
    st.arcProgress = 1; st.arcDone = true; arc.on = false; arc.drag = null; save();
    ctx.setMode('normal'); W.climb = 0;
    // ⚑ review round 1 (ChatGPT): not all in one frame: the arch completes, then the resonance, the buzz, then the whole line lights
    setTimeout(() => snd.resonance(), 250); setTimeout(() => buzz(CAL.long), 450); setTimeout(() => { glowM.opacity = 0.55; W.lit = R.len; }, 750);
  }

  /* ── the second peak (§10): at the passage's head the camera turns, the whole way as one line, the flash, all the music ── */
  const AERIAL2 = { eye: new THREE.Vector3(-420, 300, 170), aim: new THREE.Vector3(-60, 0, -55) };
  function startPeak2() {
    ctx.setMode('cine'); W.peak = { t: 0, from: { eye: camera.position.clone(), aim: ctx.camLook.clone(), fov: camera.fov }, flashed: false, quoted: false };
    for (const L of ctx.lights) { L.relit = 0.3; L.s.material.opacity = 0.95; }
  }
  function peak2Step(dt) {
    const P = W.peak; P.t += dt; const rise = 2.0, hold = 7.2;
    const back = P.t > rise + hold;
    if (!back) { const k = ease(P.t / rise); camera.position.lerpVectors(P.from.eye, AERIAL2.eye, k); ctx.camLook.lerpVectors(P.from.aim, AERIAL2.aim, k); camera.fov = P.from.fov + (42 - P.from.fov) * k; }
    else { const k = ease((P.t - rise - hold) / 1.6); camera.position.lerpVectors(AERIAL2.eye, GATE_VIEW.eye, k); ctx.camLook.lerpVectors(AERIAL2.aim, GATE_VIEW.aim, k); camera.fov = 42 + (55 - 42) * k; if (k >= 1) { W.peak = null; endPeak2(); return; } }
    camera.updateProjectionMatrix();
    glowM.opacity = 0.55 + 0.25 * Math.sin(P.t * 3);
    // the light runs along the way from the slab to the gate in 1.6 s, then stays and breathes; gone as the camera comes back
    { const run = ease((P.t - rise + 0.2) / 1.6); wide.geometry.setDrawRange(0, Math.floor((R.pts.length - 1) * run) * 6); wideM.opacity = back ? 0.7 * (1 - ease((P.t - rise - hold) / 1.0)) : 0.55 + 0.15 * Math.sin(P.t * 2.4); }
    if (!P.flashed && P.t >= rise + 0.4) { P.flashed = true; ui.flash(); buzz(CAL.long); snd.peak(); snd.layers(); const first = !st.wayPaid; st.wayPaid = true; if (first) owe(st, 40, 'arc'); save(); ui.big('הולך בעקבות הקו', first ? 40 : 0); }
    if (!P.quoted && P.t >= rise + 3.4) { P.quoted = true; ui.big(null); ui.quote('כאן, אלפיים שנה אחר כך, חיפשו.'); }
    if (P.quoted && P.t >= rise + hold - 0.3) ui.quote(null);
  }
  function endPeak2() {
    // the timeline in front of the gate: the child on the landing, the same camera for the three times
    kid.x = KID_GATE.x; kid.z = KID_GATE.z; kid.h = -Math.PI / 2; W.climb = -1; wideM.opacity = 0;
    openZman(0);
  }

  /* ── the timeline (§11): three stops; the same camera; in 1981 a lit opening the child goes into ── */
  const zEl = document.createElement('div'); zEl.className = 's-zman';
  zEl.innerHTML = '<div class="s-zbar"><i></i></div><b data-k="0">ימי הבית השני</b><b data-k="1">קיץ 1981</b><b data-k="2">היום</b><span class="s-zk"></span>';
  ui.root.appendChild(zEl);
  const zKnob = zEl.querySelector('.s-zk');
  const style = document.createElement('style'); style.textContent = `#sod-ui .s-zman{position:absolute;right:4%;width:38%;bottom:3%;height:74px;display:none;pointer-events:none}
#sod-ui .s-zman.on{display:block}
#sod-ui .s-zbar{position:absolute;left:0;right:0;top:46px;height:6px;border-radius:3px;background:#ffffff55}
#sod-ui .s-zman b{position:absolute;top:8px;transform:translateX(50%);font-size:clamp(13px,3.2vh,17px);text-shadow:0 1px 6px #000;white-space:nowrap;opacity:.75}
#sod-ui .s-zman b.on{opacity:1;color:#ffe39a}
#sod-ui .s-zman b[data-k="0"]{right:0;transform:none}#sod-ui .s-zman b[data-k="1"]{right:50%}#sod-ui .s-zman b[data-k="2"]{right:100%;transform:translateX(100%)}
#sod-ui .s-zk{position:absolute;top:31px;width:36px;height:36px;margin-right:-18px;border-radius:18px;background:#ffd76a;box-shadow:0 2px 10px #000a}`;
  ui.root.appendChild(style);
  const Z = { on: false, pos: 0, drag: null, stop: 0 };
  function zX(k) { const r = zEl.getBoundingClientRect(); return r.right - (r.width * k) / 2; }
  /** ⚑ review round 1 (ChatGPT): a change of period takes 0.7 s (a soft dim in and out, the camera and the gate's outline still) */
  const veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .35s'; ui.root.appendChild(veil);
  let veilT = 0;
  function setStationSoft(k) { if (k === W.station) return; clearTimeout(veilT); veil.style.opacity = 0.55; veilT = setTimeout(() => { setStation(k); veil.style.opacity = 0; }, 350); W.station = k; zEl.querySelectorAll('b').forEach((b) => b.classList.toggle('on', +b.dataset.k === k)); }
  function setStation(k) {
    W.station = k; if (Z.drag == null) Z.pos = k; PZ.looks.open.visible = k === 0; PZ.looks.y1981.visible = k === 1; PZ.looks.today.visible = k === 2;
    zEl.querySelectorAll('b').forEach((b) => b.classList.toggle('on', +b.dataset.k === k));
  }
  function openZman(k) { Z.on = true; Z.pos = k; zEl.classList.add('on'); setStation(k); ctx.setMode('zman'); }
  function closeZman() { Z.on = false; zEl.classList.remove('on'); setStation(0); if (ctx.getMode() === 'zman') ctx.setMode('normal'); }
  function zDown(f) {
    if (!Z.on) return false;
    const r = zEl.getBoundingClientRect(); if (f.y < r.top - 20 || f.y > r.bottom + 20 || f.x < r.left - 30 || f.x > r.right + 30) return false;
    Z.drag = f.id; zMove(f); return true;
  }
  function zMove(f) { if (Z.drag !== f.id) return; const r = zEl.getBoundingClientRect(); Z.pos = Math.max(0, Math.min(2, ((r.right - f.x) / r.width) * 2)); const k = Math.round(Z.pos); if (k !== W.station) { setStationSoft(k); buzz(CAL.tick); snd.note(k * 3); } }
  function zUp(f) { if (Z.drag !== f.id) return; Z.drag = null; Z.pos = Math.round(Z.pos); }
  function tapDoor81(px, py) {
    if (!Z.on || W.station !== 1) return false;
    const v = PZ.door81.position.clone().project(camera), sx = (v.x + 1) / 2 * ctx.W(), sy = (1 - v.y) / 2 * ctx.H();
    if (Math.hypot(px - sx, py - sy) > 110) return false;
    enter81(); return true;
  }
  function enter81() { closeZman(); ctx.enter81(); }

  /* ── the frame ── */
  function update(dt, now) {
    updateLine(dt);
    // the jumps
    let a = 0;
    if (!W.snapJ) { a = Math.max(jumpStep(dt, 1), jumpStep(dt, 2)); }
    for (let i = 0; i < NH; i++) if (hl[i] > 0) { hl[i] -= dt; hp[i * 3 + 1] += 0.7 * dt; if (hl[i] <= 0) hp[i * 3 + 1] = -999; }
    hgeo.attributes.position.needsUpdate = true;
    W.a = W.a == null ? 0 : W.a + (a - W.a) * Math.min(1, dt * 6);
    camOut = null;
    if (W.snapJ) {
      const S = W.snapJ, J = jumps[S.n]; S.t += dt; const k = ease(S.t / CAL.snapT);
      camOut = { eye: S.from.clone().lerp(J.eye, k), aim: S.aimFrom.clone().lerp(J.aim, k), hold: true, zoom: J.zoom };
      if (S.t >= CAL.snapT && !S.locked) { S.locked = true; lockJump(S.n); }
      if (S.t >= CAL.snapT + 1.4) W.snapJ = null;
    } else if (W.a > 0.01) {
      // as the look nears the angle the camera's eye nears the jump's eye (the pieces close in)
      const n = st.jump1 ? 2 : 1, J = jumps[n];
      camOut = { blend: W.a, eye: J.eye, aim: null, zoom: J.zoom * W.a };
    }
    // the passage: dark under the roof, the torch carried
    const dk = darkK();
    ctx.hemi.intensity = 0.95 * (1 - 0.88 * dk); ctx.sun.intensity = 1.4 * (1 - 0.92 * dk);
    PZ.flame.scale.set(1 + 0.15 * Math.sin(now / 70), 1.6 + 0.25 * Math.sin(now / 53), 1);
    if (W.torch) { tLight.position.set(kid.x + 0.3, groundAt(kid.x, kid.z) + 2.4, kid.z); tLight.intensity = 2.6 * (0.9 + 0.1 * Math.sin(now / 60)); } else tLight.intensity = 0;
    // the arch: on the landing, facing the gate, with the torch
    const onLanding = inPass() && kid.x <= PS.x0 + PS.landing + 0.3;
    if (!st.arcDone && W.torch && onLanding && ctx.getMode() === 'normal') { arc.on = true; ctx.setMode('arc'); }
    if (arc.on && !onLanding) { arc.on = false; if (ctx.getMode() === 'arc') ctx.setMode('normal'); }
    arcDim.material.opacity = arc.on ? 0.35 + 0.15 * Math.sin(now / 300) : st.arcDone ? 0 : 0;
    arcLit.material.opacity = st.arcDone ? 0.9 : 0.95; arcLit.visible = arc.on || st.arcDone;
    arcLit.geometry.setDrawRange(0, Math.floor(arcLit.geometry.index.count * (st.arcDone ? 1 : st.arcProgress || 0) / 3) * 3);
    // (dragged from the far end: the same tube mirrored about the arch's middle, so its drawn range still starts where the thumb did)
    if (arc.dir < 0) { arcLit.scale.set(1, 1, -1); arcLit.position.z = 2 * ARCH.zc; } else { arcLit.scale.set(1, 1, 1); arcLit.position.z = 0; }
    { const hp3 = arcCurve.getPoint(Math.max(0, Math.min(1, headU()))); arcHead.position.copy(hp3); arcHead.material.opacity = arc.on ? 0.8 + 0.2 * Math.sin(now / 150) : 0; }
    if (arc.on) camOut = { eye: GATE_VIEW.eye, aim: GATE_VIEW.aim, hold: true, ease: 4 };
    // the climb back: each eighth of the passage one more note of the 8-note scale
    if (W.climb >= 0 && inPass()) { const k = Math.floor(((kid.x - PS.x0) / (PS.x1 - PS.x0)) * 8); if (k > W.climb - 1 && k <= 7 && k >= W.climb) { snd.scale8(k); W.climb = k + 1; } }
    if (W.climb >= 0 && !inPass() && st.arcDone && !W.peak && ctx.getMode() === 'normal' && kid.x > PS.x1) startPeak2();
    if (W.peak) peak2Step(dt);
    // the timeline: the camera of the gate; walking away closes it, coming back opens it again
    if (Z.on) { camOut = { eye: GATE_VIEW.eye, aim: GATE_VIEW.aim, hold: true, ease: 3 }; zKnob.style.right = (Z.pos / 2) * 100 + '%';
      if (!onLanding) closeZman(); else if (W.station === 1 && kid.x < PS.x0 + 0.35) enter81();
      PZ.halo.material.opacity = 0.2 + 0.12 * Math.sin(now / 260); }
    else if (st.arcDone && !W.peak && onLanding && ctx.getMode() === 'normal' && st.wayPaid) openZman(W.station);
    return camOut;
  }

  /** back from 1981 (§11 "הסוף"): the today stop, the three lines, then the Second Temple stop and the normal control */
  function today(onCard) {
    kid.x = KID_GATE.x; kid.z = KID_GATE.z; kid.h = -Math.PI / 2;
    openZman(2); Z.lockUntil = performance.now() + 7000;
    const seq = [[600, () => ui.quote('החפירה נעצרה. הפתח נאטם. הארון לא נמצא.')], [3800, () => ui.quote('והסוד נשאר סוד.')], [6600, () => ui.quote(null)],
      [7200, () => { Z.pos = 0; setStation(0); }], [8600, () => onCard && onCard()]];
    for (const [t, fn] of seq) setTimeout(fn, t);
  }

  return {
    update, R, PZ, W, jumps, arc, Z,
    tap(px, py) { return tapTorch(px, py) || tapDoor81(px, py); },
    down(f) { return arcDown(f) || zDown(f); },
    move(f) { arcMove(f); zMove(f); },
    up(f) { arcUp(f); zUp(f); },
    takeTorch, today, openZman, closeZman, startPeak2, arcDone, setStation, arcScreen, door81Screen() { const v = PZ.door81.position.clone().project(camera); return { x: (v.x + 1) / 2 * ctx.W(), y: (1 - v.y) / 2 * ctx.H() }; },
    get dark() { return darkK(); },
    state: () => ({ s: +W.s.toFixed(1), lit: +W.lit.toFixed(1), seg: st.lineSeg, lights: st.lineLights, jump1: st.jump1, jump2: st.jump2, torch: W.torch, arc: +(st.arcProgress || 0).toFixed(2), arcDone: st.arcDone, zman: Z.on, station: W.station, peak: !!W.peak }),
  };
}
