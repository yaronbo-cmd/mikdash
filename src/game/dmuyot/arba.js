// ── yaron 25.12.2026 ── the approved lamb "with motions, eating too": its rig came without clips, and its bones are not the older ram's, so its walk,
// its run, its standing and its grazing are made here from the way a sheep goes: a walk of four beats (hind foot, fore foot of the same side, then the
// other side), three feet on the ground, the knee folding while the foot is in the air; grazing: the neck lets down, the muzzle nips and the jaw side chews.
import * as THREE from 'three';
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), S = Math.sin, PI2 = Math.PI * 2;

export function arbaClips(scene) {
  scene.updateMatrixWorld(true); const B = {}; scene.traverse((n) => { if (n.isBone) B[n.name.replace(/[._]/g, '')] = n; }); if (!B.rearUprL || !B.neck1) return null;
  const W = {}, L = {}; for (const k in B) { W[k] = B[k].parent.getWorldQuaternion(new THREE.Quaternion()); L[k] = B[k].quaternion.clone(); }
  const make = (name, dur, n, pose) => {
    const T = [], V = {}, H = []; for (let i = 0; i <= n; i++) {
      const u = i / n, P = pose(u), q = new THREE.Quaternion(), w = new THREE.Quaternion(); T.push(u * dur); H.push(...B.root.position.toArray()); H[H.length - 2] += P.up || 0;
      for (const k in P) { if (!B[k]) continue; const [x, y = 0, z = 0] = [].concat(P[k]); q.setFromAxisAngle(X, x); if (y) q.premultiply(w.setFromAxisAngle(Y, y)); if (z) q.premultiply(w.setFromAxisAngle(Z, z)); const l = W[k].clone().invert().multiply(q).multiply(W[k]).multiply(L[k]); (V[k] || (V[k] = [])).push(l.x, l.y, l.z, l.w); }
    }
    const tr = Object.keys(V).map((k) => new THREE.QuaternionKeyframeTrack(B[k].name + '.quaternion', T, V[k])); tr.push(new THREE.VectorKeyframeTrack(B.root.name + '.position', T, H)); return new THREE.AnimationClip(name, dur, tr);
  };
  // one leg at its moment u of the step: 0…0.62 on the ground going back, then in the air coming forward with the knee folded
  const leg = (P, side, u, amp, fold, rear, g = 0.62) => { u -= Math.floor(u); const on = u < g, s = on ? -1 + 2 * (u / g) : 1 - 2 * THREE.MathUtils.smoothstep((u - g) / (1 - g), 0, 1), f = on ? 0 : S(Math.PI * (u - g) / (1 - g)) * fold, r = rear ? 'rear' : 'front';
    P[r + 'Upr' + side] = amp * s - (rear ? 0.35 : 0.55) * f; P[r + 'Lwr' + side] = (rear ? 0.75 : 1.25) * f; P[r + 'Horselink' + side] = (rear ? -0.7 : 0.7) * f; P[r + 'Toe' + side] = 0.35 * f - amp * s * 0.5; };
  const out = {};
  out.cattle_Fwalk = make('cattle_Fwalk', 1.1, 22, (u) => { const P = { up: -0.006 + 0.006 * S(u * PI2 * 2), neck1: 0.09 + 0.05 * S(u * PI2 * 2 + 0.6), head: -0.06 - 0.04 * S(u * PI2 * 2 + 0.6), spine2: [0, 0.03 * S(u * PI2), 0.02 * S(u * PI2)], tail3: [0.05, 0.18 * S(u * PI2)] }; leg(P, 'L', u, 0.3, 0.85, true); leg(P, 'L', u - 0.25, 0.3, 0.8, false); leg(P, 'R', u - 0.5, 0.3, 0.85, true); leg(P, 'R', u - 0.75, 0.3, 0.8, false); return P; });
  out.cattle_Frun = make('cattle_Frun', 0.56, 16, (u) => { const P = { up: 0.03 * S(u * PI2 + 1), spine2: 0.1 * S(u * PI2), neck1: 0.12 * S(u * PI2 + 2.6), head: -0.08 * S(u * PI2 + 2.6), tail3: [-0.3, 0.1 * S(u * PI2)] }; leg(P, 'L', u, 0.55, 1.1, true, 0.45); leg(P, 'R', u - 0.08, 0.55, 1.1, true, 0.45); leg(P, 'L', u - 0.45, 0.52, 1.1, false, 0.45); leg(P, 'R', u - 0.55, 0.52, 1.1, false, 0.45); return P; });
  out.cattle_idle = make('cattle_idle', 6, 36, (u) => { const a = THREE.MathUtils.smoothstep(S(u * PI2), 0.2, 0.9), b = THREE.MathUtils.smoothstep(-S(u * PI2), 0.3, 0.95); return { up: 0.003 * S(u * PI2 * 3), chest: 0.012 * S(u * PI2 * 3), neck1: [0.05 * b, 0.22 * a - 0.14 * b], neck2: [0, 0.2 * a - 0.12 * b], head: [0.03 * S(u * PI2 * 2), 0.18 * a - 0.1 * b, 0.05 * a], tail3: [0, 0.35 * S(u * PI2 * 9) * Math.max(0, S(u * PI2 * 2 + 1))] }; });
  out.cattle_alert = make('cattle_alert', 4, 20, (u) => ({ chest: -0.02, neck1: [-0.12, 0.1 * S(u * PI2)], head: [0.05, 0.12 * S(u * PI2)], tail3: [-0.15, 0.1 * S(u * PI2 * 2)] }));
  out.cattle_idle01 = make('cattle_idle01', 7, 56, (u) => { const d = THREE.MathUtils.smoothstep(u, 0.02, 0.14) * (1 - THREE.MathUtils.smoothstep(u, 0.8, 0.95)), n = d * S(u * PI2 * 9), up = 1 - d; return { up: -0.045 * d, chest: 0.3 * d, spine3: 0.05 * d, neck1: [0.8 * d + 0.05 * n, 0.12 * d * S(u * PI2)], neck2: [0.32 * d, 0.1 * d * S(u * PI2)], head: [-0.12 * d + 0.1 * n, 0.05 * up * S(u * PI2 * 7), 0.05 * S(u * PI2 * 11)], frontUprL: -0.36 * d, frontUprR: -0.16 * d, frontLwrL: 0.2 * d, frontLwrR: 0.02 * d, frontToeL: -0.08 * d, tail3: [0, 0.25 * S(u * PI2 * 6) * d] }; });
  return out;
}
