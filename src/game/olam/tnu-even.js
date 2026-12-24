/* ── tzevet-10 (24.12.2026) ── olam/tnu-even.js — a stone or a heap of earth that is a lump, not a die of twenty faces (objects 17, 18):
 * a sphere pushed in and out by a few slow waves, smooth, one shape for every instance (each is turned and coloured by its caller). */
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { OR } from './tnu-or.js';
/** r = its middling radius, d = detail (2: 180 faces, 3: 320), k = how uneven, flat = the old body behind ?or=0 */
export function lump(r, d = 2, k = 1, seed = 0) {
  if (!OR) return new THREE.IcosahedronGeometry(r, 0);
  const g = new THREE.IcosahedronGeometry(1, d), P = g.attributes.position, v = new THREE.Vector3(), s = seed;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const { x, y, z } = v; v.multiplyScalar(r * (1 + k * (0.075 * Math.sin(x * 3.6 + y * 2.3 + s) + 0.07 * Math.sin(z * 4.4 - x * 1.9 + 1 + s * 2) + 0.045 * Math.sin(y * 6.3 + z * 4.9 + 2 + s) + 0.022 * Math.sin(x * 12 + z * 9) * Math.sin(y * 10)))); P.setXYZ(i, v.x, v.y, v.z); }
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); const m = mergeVertices(g, 1e-4), Q = m.attributes.position, uv = new Float32Array(Q.count * 2);
  for (let i = 0; i < Q.count; i++) { uv[i * 2] = Math.atan2(Q.getZ(i), Q.getX(i)) / 6.283; uv[i * 2 + 1] = Q.getY(i) / r * 0.5 + 0.5; } m.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); m.computeVertexNormals(); return m;
}
