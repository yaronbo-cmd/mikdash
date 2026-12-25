/* ── the hands of "together" (25.12) ── h163/yad163.js — the keys pass from hand to hand, the marble slab is lifted by a man:
 *   chilufaMen   the leaving watch's head holds the keys out, the entering one takes them (they stood 18 amot apart, out of the picture)
 *   tavlaMan     he kneels by the slab of the House of the Hearth, both hands on its ring; then the keys are in his hands (Middot 1:9)
 *   ?gova=0: as before ── */
import { FL, kohenMesh } from '../h161/kit161.js';
import { hands, at, go } from '../h159/yad159.js';
import { kliMesh } from '../dmuyot/kelim.js';

export const CHELKICAM = (Z) => ({ eye: [Z.x, FL + 9.4, Z.z - 9.8], aim: [Z.x, FL + 1, Z.z + 1.5] });
export const CHILCAM = (C) => ({ eye: [C.out.x + 8.4, FL + 11, 3.2], aim: [C.out.x, FL + 8.4, 0] });
export function chilufaMen(A, S, C, gy) {
  const T = A.T, a = S.out, b = S.in, x = C.out.x, H = hands(T, a), I = hands(T, b), key = kliMesh('45-mafteach-v3', { len: 0.8, metal: 1 }), v = new T.Vector3(); A.G.add(key);
  a.position.set(x, gy(x, 1.35), 1.35); b.position.set(x, gy(x, -1.35), -1.35); a.rotation.y = Math.PI; b.rotation.y = 0; let t = 0, u = 0;
  return (dt, D) => {
    t += dt; a.userData.dmutAct = b.userData.dmutAct = 'idle'; u += ((D.phase === 'catch' ? 0 : 1) - u) * Math.min(1, dt * 3); const s = 0.12 * Math.sin(t * 1.6) * (1 - u);
    at(a, H.R, 0.85 - 0.3 * u, 0.12 + s, 2.15 - 0.3 * u); at(a, H.L, 0.55, -0.3, 1.75 + (D.phase === 'bless' ? 0.9 : 0)); if (D.phase === 'bless') at(a, H.R, 0.55, 0.3, 2.65);
    at(b, I.R, 0.85 - 0.2 * u, 0.2, 1.9); at(b, I.L, 0.85 - 0.2 * u, -0.2, 1.9 + s); at(a, v, 1.0, 0.12 + s, 2.1); key.position.copy(v); at(b, v, 0.72, 0, 1.98); key.position.lerp(v, u); key.rotation.set(0.25 * (1 - u), Math.PI / 2 * u, 0);
  };
}

export const TAVCAM = (V, g) => ({ eye: [V.x + 5.2, g + 4.6, V.z + 5.2], aim: [V.x - 0.5, g + 1.9, V.z - 0.2] });
export function tavlaMan(A, S, V, g) {
  const T = A.T, k = kohenMesh(A), H = hands(T, k), key = kliMesh('45-mafteach-v3', { len: 0.7, metal: 1 }), X0 = V.x - 1.5; k.position.set(X0, g, V.z); k.rotation.y = Math.PI / 2; A.G.add(key); key.visible = false; let t = 0;
  return (dt, D) => {
    t += dt; const up = D.phase === 'lift'; go(k, X0, V.z, Math.PI / 2, dt, up ? 'kneel' : 'idle'); k.position.y = g; H.on = true; key.visible = !up;
    if (up) { const y = S.slab.position.y + 0.2; H.R.set(V.x - 0.42, y, V.z + 0.3); H.L.set(V.x - 0.42, y, V.z - 0.3); return; }
    at(k, H.R, 0.62, 0.16, 2.0 + 0.03 * Math.sin(t * 1.7)); at(k, H.L, 0.6, -0.2, 1.85); at(k, key.position, 0.66, 0, 1.98); key.rotation.set(0, 0, 0.4 * Math.sin(t * 1.3));
  };
}
