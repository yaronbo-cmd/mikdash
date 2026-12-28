/* ── m168e ── THE WHITE DOVES OVER THE COURT (ירון 14.12: "צריך להוסיף גם כמה יונים לבנות שמתעופפות ברחבה, לא רק כקרבן. אז להוסיף
 * תנועתיות פלוס תעופה"). A flock of white doves circles the court (BOOK.yonim, grid.js): it wheels round an ellipse that slowly
 * drifts and breathes, climbs and sinks, and now and then glides together on still wings before it beats on. Each dove keeps its own
 * place in the flock (it drifts inside it), banks into the turn, and beats its wings at its own moment.
 * The Meshy doves (tziporim.js) sit folded: their wings are a closed slab, no flight shape. A flying dove seen from the court is a
 * white bird 40–90 amot up, so these are built for it: a body, a head, a fanned tail and two long wings of two joints (the hand bends
 * after the arm), all in one instanced mesh (one draw for the whole flock), the beat in the vertex shader.
 * startYonim(scene) once; ?yonim=0: none. The loop is its own (requestAnimationFrame), it stops when the flock leaves the scene. */
import * as THREE from 'three';
import { BOOK } from '../world/grid.js';
import { flock } from '../olam/yona-karov.js';   // ── maavar ── ירון 28.12 ("כן. תחליף"): the feathered doves of the film fly over the court too; ?yonim=yashan = the old ones

export function yonimOn() { try { return new URLSearchParams(location.search).get('yonim') !== '0'; } catch (e) { return true; } }

/** one dove, its front +z, its wings along x: attribute aW = the wing's coordinate (0 at the body, ±1 at the tips) */
function doveGeo() {
  const P = [], C = [], W = [], I = [];
  const add = (g, col, w = 0) => { const p = g.attributes.position, b = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); C.push(...col); W.push(w); }
    const ix = g.index ? g.index.array : [...Array(p.count).keys()]; for (const k of ix) I.push(b + k); };
  const white = [0.97, 0.96, 0.93], shade = [0.86, 0.86, 0.85], beak = [0.75, 0.55, 0.5];
  add(new THREE.SphereGeometry(1, 10, 7).scale(0.12, 0.11, 0.3), white);
  add(new THREE.SphereGeometry(1, 8, 6).scale(0.08, 0.08, 0.09).translate(0, 0.07, 0.29), white);
  add(new THREE.ConeGeometry(0.025, 0.08, 5).rotateX(Math.PI / 2).translate(0, 0.06, 0.4), beak);
  // the tail: a fan behind
  { const v = [0, 0.01, -0.2]; for (let k = 0; k <= 6; k++) { const a = (k / 6 - 0.5) * 0.9; v.push(Math.sin(a) * 0.3, 0, -0.2 - Math.cos(a) * 0.3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex([...Array(6).keys()].flatMap((k) => [0, k + 1, k + 2])); add(g, white); }
  // the wings: a broad arm, a long swept hand with a rounded tip (6 stations root → tip), a little camber; light grey at the tips
  for (const s of [1, -1]) {
    const X = [0.08, 0.2, 0.32, 0.44, 0.55, 0.62], Zf = [0.13, 0.13, 0.11, 0.07, 0.02, -0.03], Zb = [-0.15, -0.19, -0.2, -0.18, -0.13, -0.07];
    const pos = [], col = [], w = [];
    for (let i = 0; i < X.length; i++) { const zm = (Zf[i] + Zb[i]) / 2; pos.push(s * X[i], 0, Zf[i], s * X[i], 0.018, zm, s * X[i], 0, Zb[i]); const c = i >= 4 ? shade : white; col.push(...c, ...c, ...c); const ww = s * X[i] / 0.62; w.push(ww, ww, ww); }
    const ix = []; for (let i = 0; i < X.length - 1; i++) { const a0 = 3 * i, b0 = 3 * i + 3; ix.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0, a0 + 1, a0 + 2, b0 + 1, a0 + 2, b0 + 2, b0 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
    const p = g.attributes.position, b = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); C.push(...col.slice(3 * i, 3 * i + 3)); W.push(w[i]); }
    for (const k of g.index.array) I.push(b + k);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(W, 1));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}

const FLAP = `
attribute float aW; attribute float iPh; attribute float iFl;
vec2 dvArm(float d, float th, float th2) { if (d <= 0.22) return vec2(cos(th), sin(th)) * d; return vec2(cos(th), sin(th)) * 0.22 + vec2(cos(th + th2), sin(th + th2)) * (d - 0.22); }
float dvTh() { return iFl * 0.95 * sin(iPh) + 0.1; }
float dvTh2() { return iFl * 0.55 * sin(iPh - 0.7); }
`;
function flockMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + FLAP)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        if (abs(aW) > 0.01) { float th = dvTh() + (abs(aW) > 0.5 ? dvTh2() : 0.0); float s = sign(aW); objectNormal = vec3(-s * sin(th) * objectNormal.y, cos(th) * objectNormal.y, objectNormal.z); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (abs(aW) > 0.01) { float s = sign(aW); vec2 q = dvArm(abs(transformed.x) - 0.08, dvTh(), dvTh2()); transformed.x = s * (0.08 + q.x); transformed.y += q.y; }
        transformed.y -= iFl * 0.03 * sin(iPh);`);
  };
  m.customProgramCacheKey = () => 'yonim-flap';
  return m;
}

let STARTED = null;
export function startYonim(scene, o = {}) {
  if (!yonimOn() || !scene || STARTED) return STARTED;
  const Y = BOOK.yonim, N = o.n || 22, S = o.size || 1.1;   // a dove ≈ ½ amah long, its span ≈ 1¼ amot
  let yashan = false; try { yashan = new URLSearchParams(location.search).get('yonim') === 'yashan'; } catch (e) { /* */ }
  const F = yashan ? null : flock(N);
  const geo = F ? null : doveGeo(), mat = F ? null : flockMaterial();
  const mesh = F ? F.mesh : new THREE.InstancedMesh(geo, mat, N); mesh.name = 'yonim'; mesh.frustumCulled = false; mesh.castShadow = false;
  const iPh = new THREE.InstancedBufferAttribute(new Float32Array(N), 1), iFl = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
  iPh.setUsage(THREE.DynamicDrawUsage); iFl.setUsage(THREE.DynamicDrawUsage);
  if (geo) { geo.setAttribute('iPh', iPh); geo.setAttribute('iFl', iFl); }
  scene.add(mesh);
  const D = [...Array(N)].map((_, i) => ({ o: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 14), ph: Math.random() * 6.28, f: 4.6 + Math.random() * 1.4, lag: Math.random() * 0.8, sd: Math.random() * 100,
    p: new THREE.Vector3(), prev: new THREE.Vector3(), yaw: 0, roll: 0, pitch: 0, fl: 1, first: true }));
  const centre = (t, out) => {   // the flock's way: an ellipse that drifts and breathes, a slow climb and fall
    const a = t * 0.16 + 0.6 * Math.sin(t * 0.031), rx = Y.rx * (0.85 + 0.15 * Math.sin(t * 0.05)), rz = Y.rz * (0.85 + 0.15 * Math.cos(t * 0.043));
    return out.set(Y.x + rx * Math.cos(a) + 5 * Math.sin(t * 0.07), Y.y0 + (Y.y1 - Y.y0) * (0.5 + 0.5 * Math.sin(t * 0.06)), Y.z + rz * Math.sin(a));
  };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), V = new THREE.Vector3(), Sc = new THREE.Vector3(S, S, S), c = new THREE.Vector3();
  let t = Math.random() * 100, last = 0;
  const api = { mesh, n: N, get t() { return t; }, state: () => ({ n: N, on: !!mesh.parent, glide: +glideNow(t).toFixed(2), at: D[0].p.toArray().map((v) => +v.toFixed(1)) }) };
  const glideNow = (tt) => { const g = Math.sin(tt * 0.21) * 0.6 + Math.sin(tt * 0.077) * 0.4; return Math.max(0, Math.min(1, (g - 0.45) * 4)); };
  function step(now) {
    if (!mesh.parent) { STARTED = null; return; }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; t += dt;
    const glide = glideNow(t);
    for (let i = 0; i < N; i++) {
      const d = D[i];
      d.o.x += Math.sin(t * 0.3 + d.sd) * dt * 0.8; d.o.y += Math.sin(t * 0.23 + d.sd * 2) * dt * 0.4; d.o.z += Math.cos(t * 0.27 + d.sd) * dt * 0.8;
      d.o.clampLength(0, 8);
      centre(t - d.lag, c); d.prev.copy(d.p); d.p.copy(c).add(d.o);
      if (d.first) { d.first = false; centre(t - d.lag - 0.05, V); d.prev.copy(V).add(d.o); }
      V.copy(d.p).sub(d.prev); const hz = Math.hypot(V.x, V.z);
      if (hz > 1e-4) { const yaw = Math.atan2(V.x, V.z); let dy = yaw - d.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); d.yaw += dy; d.roll += (Math.max(-0.7, Math.min(0.7, -dy / Math.max(dt, 1e-3) * 1.6)) - d.roll) * Math.min(1, dt * 3); d.pitch = -Math.atan2(V.y, hz) * 0.8; }
      // the wings: a strong beat climbing, a glide together now and then, each at its own moment
      const want = Math.max(0.06, 1 - glide * 0.94 + (V.y > 0.02 ? 0.2 : 0));
      d.fl += (Math.min(1, want) - d.fl) * Math.min(1, dt * 2.5);
      d.ph += dt * d.f * Math.PI * 2 * (0.4 + 0.6 * d.fl);
      if (F) { F.set(i, { p: d.p, yaw: d.yaw, pitch: -d.pitch + 0.08, roll: d.roll, ph: d.ph, beat: d.fl, grey: i % 5 === 2, tail: 0.2 + 0.5 * Math.min(1, Math.abs(d.roll) * 2), size: S }); continue; }
      E.set(d.pitch, d.yaw, d.roll); Q.setFromEuler(E); M.compose(d.p, Q, Sc); mesh.setMatrixAt(i, M);
      iPh.array[i] = d.ph; iFl.array[i] = d.fl;
    }
    if (F) { F.done(); requestAnimationFrame(step); return; }
    mesh.instanceMatrix.needsUpdate = true; iPh.needsUpdate = true; iFl.needsUpdate = true;
    requestAnimationFrame(step);
  }
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(step);
  STARTED = api; globalThis.__YONIM = api;
  return api;
}
