/* ── knisa (27.12.2026) ── dmuyot/shma.js — THE HAND OVER THE EYES at "שמע ישראל" (ירון 27.12: "צריך מגע של היד על הפנים שמסתיר את העין. של כל
 * הדמויות"). The hand used to stop at a place in the air before a man's face, the same for all of them. Here each one's own eyes are known (read off
 * his model from the front, as pe.js), and the right palm is laid on them: it goes with the head when the head turns, the fingers lie across the
 * brow and the elbow hangs before the chest. Berakhot 13b tells of Rabbi, who passed his hands over his face as he said it; that all did so already in the days of the House: המחשה. */
import * as THREE from 'three';
import { curl } from './yad.js';

/** in the model's own bind space: how high the eyes are, and how far out the bridge of the nose (and, where the hand is of another cut, from the wrist to the middle of the palm) */
const EYE = { 'ole-regel': [0.843, 0.146], 'ole-regel-kehe': [0.866, 0.147, 0.078], 'ole-regel-zaken': [0.855, 0.135], 'isha-ola-regel': [0.856, 0.126, 0.1], yeled: [0.809, 0.108, 0.052], 'yeled-kehe': [0.794, 0.12], 'yalda-a': [0.82, 0.124], 'banai-zaken': [0.85, 0.14] };
const PALM = 0.085, OFF = 0.004;   // (from the wrist to the middle of the palm; how far the middle of the hand lies off the nose's bridge: the flesh touches)
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), B = new THREE.Matrix4(), Q = new THREE.Quaternion(), BOW = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.12);

/** an old man's cloak was sewn to his forearm, and tore when the arm went up: what hangs far from the arm's bones goes with the back */
function freeCloak(skin, far) {
  const g = skin.geometry; if (g.userData.cloak) { skin.geometry = g.userData.cloak; return; }
  const S = skin.skeleton, at = (n) => { const i = S.bones.findIndex((b) => b.name === 'mixamorig' + n); return [i, new THREE.Vector3().setFromMatrixPosition(S.boneInverses[i].clone().invert())]; };
  const [a, A] = at('RightArm'), [f, F] = at('RightForeArm'), [h, H] = at('RightHand'), [, T] = at('RightHandMiddle3'), [sp] = at('Spine2'), P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, v = new THREE.Vector3(), q = new THREE.Vector3(), L = [new THREE.Line3(A, F), new THREE.Line3(F, H), new THREE.Line3(H, T.lerpVectors(H, T, 1.25))];
  const n = P.count, K = new Uint16Array(n * 4), V = new Float32Array(n * 4), own = new Set([a, f, h]); S.bones.forEach((b, i) => { if (/RightHand/.test(b.name)) own.add(i); });
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(P, i); const d = Math.min(...L.map((l) => l.closestPointToPoint(v, true, q).distanceTo(v))), k = THREE.MathUtils.smoothstep(d, far, far + 0.05); let w = 0;
    for (let j = 0; j < 4; j++) { const b = I.getComponent(i, j); let x = W.getComponent(i, j); if (own.has(b)) { w += x * k; x *= 1 - k; } K[i * 4 + j] = b; V[i * 4 + j] = x; }
    if (w > 0) { let j = 0; for (let m = 0; m < 4; m++) if (K[i * 4 + m] === sp) { j = m; break; } else if (V[i * 4 + m] < V[i * 4 + j]) j = m; if (K[i * 4 + j] !== sp) { K[i * 4 + j] = sp; V[i * 4 + j] = 0; } V[i * 4 + j] += w; const t = V[i * 4] + V[i * 4 + 1] + V[i * 4 + 2] + V[i * 4 + 3]; for (let m = 0; m < 4; m++) V[i * 4 + m] /= t; }
  }
  // (a geometry of its own: when the numbers of one already drawn are changed right after a frame with shadows, three.js never sends them, and he stands stiff)
  const f2 = new THREE.BufferGeometry(); for (const k of Object.keys(g.attributes)) f2.setAttribute(k, g.attributes[k]); f2.setIndex(g.index); f2.morphAttributes = g.morphAttributes; f2.morphTargetsRelative = g.morphTargetsRelative; for (const q of g.groups) f2.addGroup(q.start, q.count, q.materialIndex); f2.boundingBox = g.boundingBox; f2.boundingSphere = g.boundingSphere;
  f2.setAttribute('skinIndex', new THREE.BufferAttribute(K, 4)); f2.setAttribute('skinWeight', new THREE.BufferAttribute(V, 4)); g.userData.cloak = f2; f2.userData.cloak = f2; skin.geometry = f2;
}

/** for an ambient figure F of kind `id`: a function that gives, each frame, where his right hand is while it covers his eyes (dmutReach) */
export function overEyes(F, id) {
  const [ey, ez, palm = PALM] = EYE[id] || [0.84, 0.14], M = new THREE.Matrix4(), R = new THREE.Vector3(), qR = new THREE.Quaternion(), pole = new THREE.Vector3(), o = { R, L: null, qR, pole, lean: false }; const q0 = new THREE.Quaternion(), qH = new THREE.Quaternion(), hb = new THREE.Quaternion(); let k = 0, last = -1e9, skin = null, inv = null;
  // the hand's frame: y = the fingers, x = the thumb, z = the palm. The fingers go to his left and a little up, the palm to the face
  Y.set(0.93, 0.34, 0.04).normalize(); Z.set(0, 0, -1); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y).normalize(); B.makeBasis(X, Y, Z); const qT = new THREE.Quaternion().setFromRotationMatrix(B), w0 = new THREE.Vector3(0, ey, ez + OFF).addScaledVector(Y, -palm);
  return () => {
    if (!skin) { if (!F.loaded) return null; F.model.traverse((n) => { if (n.isSkinnedMesh && !skin) skin = n; }); const h = F.bone('head'), i = skin ? skin.skeleton.bones.indexOf(h) : -1; if (i < 0) { skin = null; return null; } inv = skin.skeleton.boneInverses[i]; if (id === 'ole-regel-zaken') freeCloak(skin, 0.062);
      // where this model's palm looks: from its own finger bones (the makers turned each hand another way)
      const S = skin.skeleton, hm = S.boneInverses[S.bones.indexOf(F.bone('handR'))], p = (n, v) => { const j = S.bones.findIndex((b) => b.name === 'mixamorigRightHand' + n); return v.setFromMatrixPosition(M.copy(S.boneInverses[j]).invert()).applyMatrix4(hm); };
      if (!F.bone('mixamorigRightHandIndex1')) q0.copy(qT); else { p('Index1', X).sub(p('Pinky1', Z)); p('Middle1', Y).normalize(); Z.crossVectors(X, Y).normalize(); X.crossVectors(Y, Z); q0.setFromRotationMatrix(B.makeBasis(X, Y, Z)).invert().premultiply(qT); } }
    // his head comes round to the front and bows a little, so that the hand hides the eyes from every side
    { const t = performance.now(), h = F.bone('head'); k = t - last > 400 ? 0 : Math.min(1, k + (t - last) / 700); last = t; F.model.updateMatrixWorld(true); F.model.getWorldQuaternion(Q); qH.copy(Q).multiply(BOW).multiply(hb.setFromRotationMatrix(M.extractRotation(M.copy(inv).invert()))); h.parent.getWorldQuaternion(Q); h.quaternion.slerp(Q.invert().multiply(qH), k * k * (3 - 2 * k)); }
    F.model.updateMatrixWorld(true); M.multiplyMatrices(F.bone('head').matrixWorld, inv); R.copy(w0).applyMatrix4(M); M.decompose(X, Q, Z); qR.copy(Q).multiply(q0);
    F.root.getWorldQuaternion(Q); pole.set(-0.45, -1, 0.35).applyQuaternion(Q); curl(F, 'R', 0.36); return o;
  };
}
if (typeof globalThis !== 'undefined') globalThis.__SHMA = { overEyes, EYE };
