/* ── m168e ── THE BIRDS: the turtledove (21-tor-v3) and the rock pigeon (21b-ben-yona-v3), and a white dove from it (yona-lavan).
 * ירון 14.12: "התור והבן יונה ללא תנועה … להוסיף תנועתיות פלוס תעופה". Meshy rigged them with a Smart Rig (a person's skeleton fitted
 * to a bird: a spine to the head, two legs with toes, a tail; no wing bones) and cannot animate birds, so the motion is code:
 *   · pecking (the neck and the upper body bend down to the ground), a turn of the head, the pigeon's head bob while it walks,
 *   · the legs stepping, a hop, the tail flicking,
 *   · the wings: they have no bones, so a shader opens them (each side turns about a line along the body at its shoulder).
 * makeBird(id, { height }) → { root, ready, set(state), update(dt), destroy() }; state = { wing 0–1, hp (head down, rad), hy (head
 * turn), tail, wk (walking 0–1), ph (the step's phase), hop (amot) }. The old animals (src/animals.js) drive them (herd.js).
 * The flying white doves over the court are yonim.js. ?dmut=0 / ?chayot=0: none (the old birds). */
import * as THREE from 'three';
import { createDmut, DMUT } from './index.js';

/** the bones of each Smart Rig, read from the files (tools/p168: the bones viewer): body, upper body, neck→head, legs, tail */
const RIG = {
  tor: { root: 'Bone_000', spine: 'Bone_003', neck: ['Bone_015', 'Bone_014', 'Bone_013'], legs: ['Bone_006', 'Bone_009'], tail: 'Bone_012' },
  'ben-yona': { root: 'Bone_000', spine: 'Bone_002', neck: ['Bone_015', 'Bone_014', 'Bone_013', 'Bone_012'], legs: ['Bone_005', 'Bone_008'], tail: 'Bone_011' },
};
const NECK_W = [0.45, 0.3, 0.2, 0.12];
const NECK_K = { tor: 0.55, 'ben-yona': 0.3 };   // the pigeon's neck is short and thick: it bends less, its body tips more

const WING_HEAD = `
attribute float aWing;
uniform float uWa; uniform vec3 uPivR; uniform vec3 uPivL; uniform vec3 uAx; uniform mat4 uM; uniform mat4 uMi;
vec3 wRot(vec3 v, vec3 a, float t) { float c = cos(t), s = sin(t); return v * c + cross(a, v) * s + a * dot(a, v) * (1.0 - c); }
vec3 wingP(vec3 p) { if (abs(aWing) < 0.001 || uWa < 0.001) return p; vec3 m = (uM * vec4(p, 1.0)).xyz; vec3 pv = aWing > 0.0 ? uPivR : uPivL;
  m = pv + wRot(m - pv, uAx, sign(aWing) * abs(aWing) * uWa); return (uMi * vec4(m, 1.0)).xyz; }
vec3 wingN(vec3 n) { if (abs(aWing) < 0.001 || uWa < 0.001) return n; return wRot(n, normalize(mat3(uMi) * uAx), sign(aWing) * abs(aWing) * uWa); }
`;
function wingMaterial(m, U) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + WING_HEAD)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = wingN(objectNormal);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = wingP(transformed);');
  };
  const k = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
  m.customProgramCacheKey = () => k() + '|bird-wing';
  m.needsUpdate = true;
}

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3();

export function makeBird(id, o = {}) {
  const R = DMUT[id] || {}, rig = RIG[R.file || id];
  const root = new THREE.Group(); root.name = 'tzipor:' + id;
  const F = createDmut(id, { height: o.height || 0.6, visible: true, blob: o.blob, life: false });
  root.add(F.root);
  const S = { ok: false, bones: {}, lat: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0), U: null, t: Math.random() * 10 };
  const st = { wing: 0, hp: 0, hy: 0, tail: 0, wk: 0, ph: 0, hop: 0 };
  const ready = F.ready.then((ok) => {
    if (!ok || !rig) return false;
    const model = F.model; model.updateMatrixWorld(true);
    const mInv = new THREE.Matrix4().copy(model.matrixWorld).invert(), mq = new THREE.Quaternion(); model.getWorldQuaternion(mq); mq.invert();
    const B = {}; model.traverse((n) => { if (n.isBone) B[n.name] = n; });
    const pos = (b) => b.getWorldPosition(new THREE.Vector3()).applyMatrix4(mInv);
    // the bird's front: away from the tail's tip
    let tip = B[rig.tail]; while (tip && tip.children.find((c) => c.isBone)) tip = tip.children.find((c) => c.isBone);
    const r0 = pos(B[rig.root]), fr = r0.clone().sub(pos(tip)); fr.y = 0; fr.normalize();
    const yawF = Math.atan2(fr.x, fr.z); F.root.rotation.y = -yawF;   // its front to the group's +z
    S.front = fr; S.lat.set(Math.cos(yawF), 0, -Math.sin(yawF));
    const keep = (name) => { const b = B[name]; if (!b) return; const pq = new THREE.Quaternion(); if (b.parent) { b.parent.getWorldQuaternion(pq); pq.premultiply(mq); }
      S.bones[name] = { b, q0: b.quaternion.clone(), pq, pqi: pq.clone().invert() }; };
    [rig.root, rig.spine, ...rig.neck, ...rig.legs, rig.tail].forEach(keep);
    // the wings: a weight per vertex (the sides of the body between the legs' top and the shoulder), turned by the shader
    const mesh = []; model.traverse((n) => { if (n.isSkinnedMesh) mesh.push(n); });
    let H = 0; const P = []; const vv = new THREE.Vector3();
    for (const m of mesh) { const Mm = new THREE.Matrix4().multiplyMatrices(mInv, m.matrixWorld), p = m.geometry.attributes.position; const L = [];
      for (let i = 0; i < p.count; i++) { vv.fromBufferAttribute(p, i).applyMatrix4(Mm); L.push(vv.x, vv.y, vv.z); if (vv.y > H) H = vv.y; } P.push([m, Mm, L]); }
    // the half width of the body at each height (the wings are the outer surface of its sides; the breast and the back are narrow)
    const NB = 16, hwB = new Float32Array(NB), bin = (y) => Math.max(0, Math.min(NB - 1, Math.floor(y / H * NB)));
    for (const [, , L] of P) for (let i = 0; i < L.length; i += 3) { const u = Math.abs((L[i] - r0.x) * S.lat.x + (L[i + 2] - r0.z) * S.lat.z), b = bin(L[i + 1]); if (u > hwB[b]) hwB[b] = u; }
    let hw = 0; for (let b = Math.floor(NB * 0.3); b < Math.floor(NB * 0.7); b++) hw = Math.max(hw, hwB[b]);
    const sh = { y: 0.7 * H };
    for (const [m, Mm, L] of P) {
      const n = L.length / 3, a = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = L[3 * i] - r0.x, y = L[3 * i + 1], z = L[3 * i + 2] - r0.z, u = x * S.lat.x + z * S.lat.z, f = x * fr.x + z * fr.z;
        const w = sm(0.55, 0.8, Math.abs(u) / Math.max(1e-4, hwB[bin(y)])) * sm(0.2 * H, 0.32 * H, y) * (1 - sm(0.7 * H, 0.78 * H, y)) * (1 - sm(0.12 * H, 0.22 * H, f));
        a[i] = u >= 0 ? w : -w; }
      if (!m.geometry.attributes.aWing) m.geometry.setAttribute('aWing', new THREE.BufferAttribute(a, 1));
      const piv = (s) => new THREE.Vector3().copy(r0).addScaledVector(S.lat, s * 0.55 * hw).setY(sh.y);
      const U = { uWa: { value: 0 }, uPivR: { value: piv(1) }, uPivL: { value: piv(-1) }, uAx: { value: fr.clone() }, uM: { value: Mm.clone() }, uMi: { value: Mm.clone().invert() } };
      wingMaterial(m.material, U); S.U = S.U || []; S.U.push(U);
    }
    S.ok = true; return true;
  });
  /** a turn of `bone` by `ang` about the model-space axis `ax`, on top of the bind pose (or of `acc`, a turn already given) */
  function turn(name, ax, ang, acc) {
    const K = S.bones[name]; if (!K) return;
    _q.setFromAxisAngle(ax, ang); _q2.copy(K.pqi).multiply(_q).multiply(K.pq);   // the model-space turn in the parent's frame
    if (acc) K.b.quaternion.premultiply(_q2); else K.b.quaternion.copy(_q2).multiply(K.q0);
  }
  function apply(dt) {
    if (!S.ok) return;
    S.t += dt;
    const lat = S.lat, up = S.up, breath = Math.sin(S.t * 3.1) * 0.02;
    const bob = Math.sin(st.ph * 2) * st.wk;   // a pigeon pushes its head forward on each step
    // pecking = the whole body tips forward over its feet (the legs turn back the same, so they stay standing), the neck reaches
    // forward and down, the head only follows (a bend in the neck alone folds the head into the breast)
    const tip = Math.min(1.2, st.hp) * 0.62;
    turn(rig.root, lat, tip);
    turn(rig.spine, lat, st.hp * 0.12 + breath);
    rig.neck.forEach((n, i) => { turn(n, lat, st.hp * NECK_W[i] * (NECK_K[R.file || id] || 0.5) + (i === 0 ? bob * 0.22 : i === 1 ? -bob * 0.12 : 0)); });
    turn(rig.neck[rig.neck.length - 1], up, st.hy, true);
    rig.legs.forEach((n, i) => turn(n, lat, -tip * 0.85 + (i ? 1 : -1) * Math.sin(st.ph) * 0.5 * st.wk));
    turn(rig.tail, lat, -st.tail);
    if (S.U) for (const U of S.U) U.uWa.value = st.wing * 1.5;
    F.root.position.y = st.hop;
  }
  return {
    id, root, F, ready,
    set(s) { Object.assign(st, s); return this; },
    update(dt) { F.update(dt); apply(dt); },
    get loaded() { return S.ok; },
    state: () => ({ id, ok: S.ok, ...st }),
    destroy() { F.destroy(); if (root.parent) root.parent.remove(root); },
  };
}
globalThis.__TZIPOR = { makeBird };
