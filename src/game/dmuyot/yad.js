/* ── tzevet-7 (24.12.2026) ── dmuyot/yad.js — THE HAND: a closed fist and the tool that goes through it (agent 2, D2-70: no hand in the
 * game was ever closed, and every tool lay across the open palm or flew beside the wrist). One helper for every place that puts a
 * tool in a hand. No clip writes a finger bone, so a finger turned here stays turned.
 *   curl(F, side, k)     0 = the open hand of the model · 0.35 = a hand at rest · 1 = a fist
 *   gripTool(F, id)      the tool (assets/kelim) in the right fist; gripTool(F, null) = out of it
 * ?yad=0 = as before. */
import * as THREE from 'three';
import { kliMesh, kelimOn } from './kelim.js';

export const YAD = (() => { try { return !/[?&#]yad=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
const D = Math.PI / 180, FING = ['Index', 'Middle', 'Ring', 'Pinky'], TURN = [60, 75, 50];
const _q = new THREE.Quaternion(), _x = new THREE.Vector3(1, 0, 0);
export function curl(F, side, k) {
  if (!YAD || !F || !F.loaded) return;
  const C = F.curl || (F.curl = {}); if (C[side] === k) return; C[side] = k;
  const pre = side === 'L' ? 'mixamorigLeftHand' : 'mixamorigRightHand';
  for (const f of FING) for (let j = 0; j < 3; j++) {
    const b = F.bone(pre + f + (j + 1)); if (!b) continue;
    if (!b.userData.q0) b.userData.q0 = b.quaternion.clone();
    b.quaternion.copy(b.userData.q0).multiply(_q.setFromAxisAngle(_x, TURN[j] * D * k));
  }
}
/* the grip, in amot, in the frame of the hand's bone (y = the fingers, x = the thumb, z = the palm): [height, position, turn] */
const GRIP = {
  '23-patish-v4': [0.8, [-0.2, 0.2, 0.08], [0, 0, -Math.PI / 2]], '26-makosh-v4': [1.5, [-0.5, 0.2, 0.08], [0, 0, -Math.PI / 2]],
  '24-makevet-v4': [0.55, [0.25, -0.075, 0.08], [0, 0, 0]], '28-garzen-v4': [0.85, [0.3, -0.2, 0.08], [0, 0, 0]],
};
/* ── tzevet-10 ── tools drawn here, for work that no bought tool fits (they stirred lime and rammed the paving with a pickaxe): 'x-maroch' = a long
 * mixing rake, a board across its end; 'x-mekosh' = a paver's wooden rammer. The handle runs along y, its head at the top. */
const OWN = {};
function ownTool(id) {
  let g = OWN[id]; if (!g) { g = OWN[id] = new THREE.Group(); const w = new THREE.MeshStandardMaterial({ color: '#9A6B3C', roughness: 0.85 }), d = new THREE.MeshStandardMaterial({ color: '#6E4A2A', roughness: 0.9 }), add = (q, m, y, z = 0) => { const o = new THREE.Mesh(q, m); o.position.set(0, y, z); o.castShadow = true; g.add(o); };
    add(new THREE.CylinderGeometry(0.045, 0.055, 2.3, 9), w, 1.15); if (id === 'x-maroch') { add(new THREE.BoxGeometry(0.62, 0.3, 0.07), d, 2.28, 0.06); add(new THREE.CylinderGeometry(0.065, 0.065, 0.14, 9), d, 2.2); } else { add(new THREE.CylinderGeometry(0.19, 0.24, 0.52, 12), d, 2.34); add(new THREE.TorusGeometry(0.215, 0.022, 6, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4A4038', roughness: 0.6, metalness: 0.4 }), 2.42); } }
  return g.clone();
}
export function gripTool(F, id, hOld = 1.1) {
  if (F.tool) { if (F.tool.parent) F.tool.parent.remove(F.tool); F.tool = null; }
  F.toolId = id || null;
  const b = id && kelimOn() && F.bone('handR'); if (!b) return null;
  const G = YAD && GRIP[id], sc = new THREE.Vector3(); b.updateWorldMatrix(true, false); b.getWorldScale(sc); const s = 1 / Math.max(1e-3, sc.y);
  if (id.startsWith('x-')) { const o = ownTool(id); o.scale.setScalar(s); o.position.set(-0.95 * s, 0.2 * s, 0.08 * s); o.rotation.set(0, 0, -Math.PI / 2); if (YAD) curl(F, 'R', 1); b.add(o); F.tool = o; return o; }
  const k = kliMesh(id, { h: G ? G[0] : hOld }); k.scale.setScalar(s);
  if (G) { k.position.set(G[1][0] * s, G[1][1] * s, G[1][2] * s); k.rotation.set(...G[2]); curl(F, 'R', 1); }
  else { k.rotation.set(Math.PI / 2, 0, 0); k.position.set(0, 0.08 * s, 0); }
  b.add(k); F.tool = k; return k;
}
