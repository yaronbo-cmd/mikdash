/* ── madregot (1.1.2027) ── h145/manof-kit.js — the treadwheel crane as a machine that is DRIVEN: the world's own crane (olam/menof7.js, model 74) whose four
 * movements are those of an excavator's two sticks:
 *   turn (Vitruvius 10.2.10: some stand "on revolving platforms") · reach (the beams lean when the back ropes are let out, there) · up and down (two men walk in the
 *   wheel, 10.2.7) · the iron tongs open and close (10.2.2).
 * Local frame of the turning part: the middle of the platform at the origin, the load at (0, y, r). */
import * as THREE from 'three';
import { parts, bar, HUB, R, S } from '../olam/menof7.js';

export const HEAD = 14.3, OFF = 1.285, R0 = 10;
const lam = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
export function stoneMat() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#E6DCC6'; g.fillRect(0, 0, 512, 128);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,238' : '120,100,70'},${r() * 0.2})`; g.fillRect(r() * 512, r() * 128, 1 + r() * 7, 1 + r() * 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
}
/** a rope or a rod between two moving points */
function link(r, m, G) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), m), d = V(0, 0, 0); o.castShadow = true; o.frustumCulled = false; G.add(o); o.userData.set = (a, b) => { d.subVectors(b, a); const L = d.length() || 1e-3; o.position.addVectors(a, b).multiplyScalar(0.5); o.scale.set(1, L, 1); o.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); }; return o; }
/** the iron tongs: two bent arms on one pin; k 0 = closed … 1 = open; the origin = the top of the stone they hold */
function tongs(m) {
  const G = new THREE.Group(), A = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.y = 0.95; G.add(g);
    const P = [[0.34 * s, 0.72], [0.12 * s, 0.34], [0, 0], [-0.3 * s, -0.3], [-0.46 * s, -0.72], [-0.36 * s, -1.03]];
    for (let i = 1; i < P.length; i++) bar(g, [s * 0.05, P[i - 1][1], P[i - 1][0]], [s * 0.05, P[i][1], P[i][0]], 0.075, m);
    A.push([g, s]);
  }
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 10).rotateZ(Math.PI / 2), m); pin.position.y = 0.95; G.add(pin);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 16), m); ring.position.y = 2.25; G.add(ring);
  const c = [link(0.03, m, G), link(0.03, m, G)];
  G.userData.open = (k) => { A.forEach(([g, s], i) => { const a = -s * k * 0.42; g.rotation.x = a; const y = 0.72, z = 0.34 * s; c[i].userData.set(V(s * 0.05, 0.95 + y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)), V(0, 2.12, 0)); }); };
  G.userData.open(0); return G;
}
export function makeManof(root, x, y, z) {
  const P = new THREE.Group(); P.position.set(x, y, z); root.add(P); const G = new THREE.Group(); G.position.x = -OFF; P.add(G);
  const WOOD = lam('#9A7046'), WOOD2 = lam('#7A5636'), ROPE = lam('#C9A86A'), IRON = lam('#6B665F', { roughness: 0.45, metalness: 0.35 }), lean = { value: 0 };
  // the turning platform: a round floor of planks under it, on a ring that stays
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.1, 0.1, 40), WOOD2); ring.position.set(0, 0.05, 0); ring.receiveShadow = true; P.add(ring);
  const W = new THREE.Group(); W.position.set(...HUB); G.add(W);
  for (const s of [-2.05, 2.05]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.2, 6, 28), WOOD2); rim.rotation.y = Math.PI / 2; rim.position.x = s; rim.castShadow = true; W.add(rim);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI, c = Math.cos(a) * R, n = Math.sin(a) * R; bar(W, [s, -c, -n], [s, c, n], 0.13, WOOD); }
  }
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, t = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.12, 0.62), WOOD); t.position.set(0, Math.cos(a) * (R - 0.08), Math.sin(a) * (R - 0.08)); t.rotation.x = a; W.add(t); }
  W.add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 6.6, 10).rotateZ(Math.PI / 2), WOOD2));
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.8, 14).rotateZ(Math.PI / 2), ROPE); drum.position.x = 2.65; W.add(drum);
  const up = link(0.06, ROPE, G), down = link(0.07, ROPE, P), T = tongs(IRON); P.add(T);
  parts().then((q) => {   // the model's own frame, whose beams lean out as the back ropes are let out
    const m = q.mat.clone(); m.onBeforeCompile = (sh) => { sh.uniforms.uLean = lean; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLean;').replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed.x += uLean / ${S.toFixed(2)} * clamp((transformed.y + .5) / .95, 0., 1.15) * smoothstep(.05, .75, transformed.x + clamp(transformed.y, 0., .5));`); };
    m.customProgramCacheKey = () => 'manof-lean'; const o = new THREE.Mesh(q.stay, m); o.matrixAutoUpdate = false; o.matrix.copy(q.mx); o.castShadow = true; o.frustumCulled = false; G.add(o); M.ready = true;
  }).catch(() => {});
  const _a = V(0, 0, 0), _b = V(0, 0, 0), _h = V(0, 0, 0), _p = V(0, 0, 0);
  const M = {
    P, T, ready: false, a: 0, r: R0, y: 6, open: 0, turn: 0,
    /** the head's place over the ground for angle a and reach r: the world's x, z */
    over: (a, r) => [x + Math.sin(-Math.PI / 2 + a) * r, z + Math.cos(-Math.PI / 2 + a) * r],
    /** the angle and the reach that bring the hook over a place */
    aim: (wx, wz) => { let a = Math.atan2(wx - x, wz - z) + Math.PI / 2; if (a > Math.PI) a -= 2 * Math.PI; return [a, Math.hypot(wx - x, wz - z)]; },
    /** pose: the tongs' foot stands at the world point (lx, ly, lz) (it may swing off the head's plumb) */
    pose(l) {
      P.rotation.y = -Math.PI / 2 + M.a; lean.value = M.r - R0; P.updateMatrixWorld(true); W.rotation.x = -M.turn;
      _h.set(0, HEAD, M.r); _p.set(l.x, l.y, l.z); P.worldToLocal(_p); T.position.copy(_p); T.rotation.y = l.yaw || 0; T.userData.open(M.open);
      up.userData.set(_a.set(HUB[0] + 2.65, HUB[1] + 0.65, HUB[2]), _b.set(OFF, HEAD + 1, M.r - 0.6)); down.userData.set(_h, _a.copy(_p).setY(_p.y + 2.35));
    },
    /** a place on the machine, in the world */
    at: (lx, ly, lz) => P.localToWorld(V(lx, ly, lz)),
  };
  return M;
}
/** a dressed stone, L long (x), with the two holes of the tongs on its top */
export function stone(mat, L, D = 0.98) {
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(L, 0.5, D), mat), e = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: '#8C7E62' })); b.castShadow = b.receiveShadow = true; g.add(b, e); g.userData.d = D / 2; return g;
}
/** the builder's level: two equal legs, a bar with a mark in its middle, and a weight on a string (it hangs true whatever the legs do) */
export function peles(o = {}) {
  const G = new THREE.Group(), w = lam('#8A5A2E'), H = 1.35, B = 1.15, F = new THREE.Group(); G.add(F);
  for (const s of [-1, 1]) bar(F, [0, H, 0], [s * B, 0, 0], 0.055, w);
  bar(F, [-B * 0.62, H * 0.38, 0], [B * 0.62, H * 0.38, 0], 0.05, w);
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.16, 0.13), new THREE.MeshBasicMaterial({ color: '#C4281E' })); mark.position.set(0, H * 0.38, 0); F.add(mark);
  const str = link(0.016, lam('#F6E6BD'), G), bob = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 12).rotateX(Math.PI), lam('#B98A3A', { metalness: 0.5, roughness: 0.4 })); G.add(bob); void o;
  /** a = how far the bed leans; sw = the weight's swing */
  G.userData.set = (a, sw, gold) => { F.rotation.z = a; const x = -Math.sin(a) * H, y = Math.cos(a) * H, l = H * 0.78; const bx = x + Math.sin(sw) * l, by = y - Math.cos(sw) * l; str.userData.set(V(x, y, 0.1), V(bx, by, 0.1)); bob.position.set(bx, by - 0.08, 0.1); str.material.color.set(gold ? '#FFD84A' : '#F6E6BD'); };
  G.userData.set(0, 0); return G;
}
/** the cubit stick: one amah, six handbreadths marked on it */
export function amah() {
  const G = new THREE.Group(), w = lam('#C08A4C'), d = lam('#3A2210'); const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1, 0.07), w); b.position.y = 0.5; b.castShadow = true; G.add(b);
  for (let i = 0; i <= 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(i % 3 ? 0.08 : 0.135, 0.018, 0.075), d); m.position.set(0, i / 6, 0.002); G.add(m); } return G;
}
export function drop(o) { try { if (o.parent) o.parent.remove(o); o.traverse((q) => { if (q.geometry && !q.userData.kli) q.geometry.dispose(); }); } catch (e) { /* */ } }
/** the builders' height post (the corner walls of Meidum: a red line at every height, a small triangle standing on its point upon it): plastered brick; its foot = the height of nothing.
 *  userData.sign(i, on): the lines — 0 the level, 1 half an amah */
export function amud() {
  const G = new THREE.Group(), w = lam('#CDB187'), r = new THREE.MeshBasicMaterial({ color: '#B3201A' }), b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.3, 0.5), w); b.position.y = 0.65; b.castShadow = b.receiveShadow = true; G.add(b);
  const T = new THREE.Shape(); T.moveTo(0, 0); T.lineTo(0.06, 0.1); T.lineTo(-0.06, 0.1); T.closePath(); const S = [0.012, 0.5].map((y) => { const g = new THREE.Group(), l = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.024, 0.515), r), t = new THREE.Mesh(new THREE.ShapeGeometry(T), r); t.rotation.y = Math.PI / 2; t.position.set(0.126, 0.014, 0); g.add(l, t); g.position.y = y; g.visible = false; G.add(g); return g; });
  G.userData.sign = (i, on) => { S[i].visible = on; }; return G;
}
/** a cord between two points, hanging by sag at its middle */
export function hut(G) {
  const m = new THREE.MeshBasicMaterial({ color: '#C4281E' }), N = 10, L = Array.from({ length: N }, () => link(0.022, m, G)), at = (a, b, s, u) => V(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - s * 4 * u * (1 - u), a.z + (b.z - a.z) * u);
  return { set: (a, b, s) => L.forEach((q, i) => { q.visible = true; q.userData.set(at(a, b, s, i / N), at(a, b, s, (i + 1) / N)); }), hide: () => L.forEach((q) => { q.visible = false; }), gold: (on) => m.color.set(on ? '#FFD84A' : '#C4281E') };
}
