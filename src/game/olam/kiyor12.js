/* ── maavar ── olam/kiyor12.js — the good laver in the game itself (ירון 29.12: "ברור. להחליף את הכיור הישן."): the film's (Meshy 70-v3, twelve spouts, Yoma 3:10), light
 * for phones (tools/kiyor12k.mjs). The bowl and the spout come apart: in stage 12 the bare bowl stands with the spigots the child set himself; once the stage is behind
 * him it is the finished laver, twelve spouts all round. Off (the turned copper pot of before): ?kiyor=yashan.
 *   kiyor12(cb) → { bowl, spout } or null (cb when it has come) · wallR(h) the outer wall's radius at a height · innerR(h) · finished() → a group, its foot at 0 */
import * as THREE from 'three';
import { loadKli } from '../dmuyot/kelim.js';

export const OLD = (() => { try { return /[?&]kiyor=yashan\b/.test(location.search); } catch (e) { return false; } })();
const WALL = [1.706, 1.704, 1.677, 1.567, 1.5, 1.398, 1.266, 1.091, 1.047, 0.95, 0.869, 0.811, 0.765, 0.726, 0.701, 0.676, 0.66, 0.692, 0.854, 0.857, 1.219, 1.462, 1.633, 1.766, 1.848, 1.961, 2.017, 2.078, 2.125, 2.152, 2.193, 2.222, 2.247, 2.264, 2.273, 2.279, 2.294, 2.308, 2.465, 2.461, 2.446];
const INNER = [0.4, 0.95, 1.2, 1.43, 1.58, 1.7, 1.8, 1.89, 1.95, 2, 2.05, 2.09, 2.12, 2.15, 2.17, 2.185, 2.185, 2.18, 2.18, 2.2, 2.2];
const at = (A, x) => { x = Math.max(0, Math.min(A.length - 1.001, x)); const i = Math.floor(x); return A[i] + (A[i + 1] - A[i]) * (x - i); };
export const wallR = (h) => at(WALL, h * 10), innerR = (h) => at(INNER, h * 10 - 20);
export const RIM = 2.4, SPOUT = { r: 2.148, y: 2.886, tip: 0.322 };

let P = null, wait = null; const cbs = [];
/** the cast copper: the sculptor's picture is greenish and dark, a new vessel is warm (the same as in the film) */
function copper(m) {
  m = m.clone(); m.envMapIntensity = 1.5; m.roughness = 0.8; m.color.setRGB(1.75, 1.5, 1.2);
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.50, .235, .085) * (.55 + 1.1 * smoothstep(0., .5, diffuseColor.g)), .55);'); };
  m.customProgramCacheKey = () => 'kiyor-12'; for (const q of [m.map, m.normalMap, m.roughnessMap]) if (q) q.anisotropy = 4; return m;
}
export function kiyor12(cb) {
  if (OLD) return null; if (P) return P;
  if (cb && !cbs.includes(cb)) cbs.push(cb);
  if (!wait) wait = loadKli('kiyor-12k').then((s) => {
    s.updateMatrixWorld(true); const q = {}; let m = null;
    s.traverse((o) => { if (!o.isMesh) return; m = m || copper(o.material); const n = /spout/.test(o.name + (o.parent && o.parent.name)) ? 'spout' : 'bowl'; o.geometry.userData.shared = true; q[n] = { g: o.geometry, m: o.matrixWorld.clone() }; });
    P = { bowl: () => part(q.bowl, m), spout: () => part(q.spout, m), mat: m }; for (const f of cbs.splice(0)) try { f(P); } catch (e) { /* */ }
  }).catch(() => { /* (without the model: the pot of before) */ });
  return P;
}
function part(q, m) { const o = new THREE.Mesh(q.g, m); q.m.decompose(o.position, o.quaternion, o.scale); o.castShadow = o.receiveShadow = true; const g = new THREE.Group(); g.add(o); return g; }
export const spoutBear = (k) => 15 + 30 * k;
export function finished(p) {
  const g = new THREE.Group(); g.add(p.bowl());
  for (let k = 0; k < 12; k++) { const a = spoutBear(k) * Math.PI / 180, s = p.spout(); s.position.set(Math.cos(a) * SPOUT.r, SPOUT.y, Math.sin(a) * SPOUT.r); s.rotation.y = -a; g.add(s); }
  return g;
}
/** the round stone it stands on, as in the film (ירון 29.12: "התחתית של הכיור עומדת באוויר?!"); המחשה */
export function stone(h, r = 1.86) { const g = new THREE.LatheGeometry([[r + 0.14, 0], [r + 0.14, 0.24], [r + 0.1, 0.3], [r, 0.33], [r, h - 0.06], [r - 0.02, h - 0.02], [r - 0.06, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y)), 56), o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#B8AD98', roughness: 0.8 })); o.castShadow = o.receiveShadow = true; return o; }
