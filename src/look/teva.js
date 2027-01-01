/* ── knisa (27.12.2026) ── look/teva.js — THE HILL AS IT IS (ירון 27.12: "המשפחה הרקע נראה מצויר מדי"): olives with their narrow silver leaves and
 * no drawn line round each, soil with stones and dry grass in it, grey limestone that rain has eaten. Every picture here is made once, in code,
 * and only for the far hill of olam/knisa-har.js. No randomness at run time. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const seq = (s) => { let r = s; return () => (r = (r * 16807) % 2147483647) / 2147483647; };
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
/** smooth noise that closes on itself, `p` cells to a side, sampled over S × S */
function noise(S, p, r) { const L = new Float32Array(p * p).map(() => r()), o = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * p, v = y / S * p, a = u | 0, b = v | 0; let f = u - a, g = v - b; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a1 = (a + 1) % p, b1 = (b + 1) % p; const m = L[b * p + a] * (1 - f) + L[b * p + a1] * f, n = L[b1 * p + a] * (1 - f) + L[b1 * p + a1] * f; o[y * S + x] = m * (1 - g) + n * g; } return o; }
function fbm(S, p0, n, r) { const o = new Float32Array(S * S); let k = 1, w = 0; for (let i = 0; i < n; i++) { const q = noise(S, p0 << i, r); for (let j = 0; j < o.length; j++) o[j] += q[j] * k; w += k; k *= 0.55; } for (let j = 0; j < o.length; j++) o[j] /= w; return o; }
/** colour and relief out of a height field: col(h, i) → [r, g, b] 0…255 */
function surface(S, H, col, deep) {
  const [c, g] = canvas(S), [c2, g2] = canvas(S), A = g.createImageData(S, S), B = g2.createImageData(S, S);
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) { const q = col(H[i], i), dx = H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S], dy = H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x], nx = -dx * deep, ny = dy * deep, l = Math.hypot(nx, ny, 1); A.data.set([q[0], q[1], q[2], 255], i * 4); B.data.set([127.5 + 127.5 * nx / l, 127.5 + 127.5 * ny / l, 127.5 + 127.5 / l, 255], i * 4); }
  g.putImageData(A, 0, 0); g2.putImageData(B, 0, 0); const m = tex(c, true), n = tex(c2); for (const t of [m, n]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return [m, n];
}

/* ───────── what is seen from afar: walls that rain has streaked, slopes with scrub on them. REAL = 1 only while the far hill is shown ───────── */
export const REAL = { value: 0 };
export const NOISE = `
float th2(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.31 + p.y * 3.7); }
float tn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(th2(i), th2(i + vec2(1, 0)), f.x), mix(th2(i + vec2(0, 1)), th2(i + vec2(1, 1)), f.x), f.y); }`;
/** adds age to a material of the world: 'wall' or 'earth' */
export function age(m, kind) {
  if (!m || m.userData.age) return; m.userData.age = kind; const old = m.onBeforeCompile, key = m.customProgramCacheKey, k0 = key.call(m);
  m.onBeforeCompile = function (s, r) { if (old) old.call(this, s, r); s.uniforms.uReal = REAL;
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uReal;' + NOISE + '\nvoid main() {').replace('#include <roughnessmap_fragment>', `
    if (uReal > 0.5) { vec3 w = (inverse(viewMatrix) * vec4(-vViewPosition, 1.0)).xyz; vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.3, 0.59, 0.11));
      ${kind === 'wall' ? `
      float h = w.x + w.z, a = tn2(vec2(h * 0.11, w.y * 0.018)) * 0.6 + tn2(vec2(h * 0.42, w.y * 0.05 + 7.0)) * 0.4, b = tn2(vec2(h, w.y * 1.6) * 0.05) * 0.6 + tn2(vec2(h, w.y * 1.7) * 0.23) * 0.4, d = tn2(vec2(h, w.y) * 1.3);
      c = mix(vec3(l) * vec3(1.05, 1.0, 0.90), c, 0.45); c *= (0.62 + 0.55 * a) * (0.74 + 0.5 * b) * (0.88 + 0.24 * d); c = mix(c, c * vec3(0.62, 0.60, 0.56), smoothstep(0.58, 0.8, a) * 0.6);` : `
      float a = tn2(w.xz * 0.012) * 0.6 + tn2(w.xz * 0.045) * 0.4, b = tn2(w.xz * 0.21), d = tn2(w.xz * 0.7), e = tn2(w.xz * 2.1), s0 = smoothstep(0.52, 0.72, b * 0.6 + d * 0.4 + (a - 0.5) * 0.7);
      c = mix(vec3(l) * vec3(1.12, 1.0, 0.80), c, 0.4); c *= (0.66 + 0.62 * a) * (0.72 + 0.56 * d) * (0.8 + 0.4 * e); c = mix(c, vec3(0.085, 0.10, 0.045) * (0.6 + 0.9 * e), s0 * 0.5); c = mix(c, vec3(0.50, 0.46, 0.38), smoothstep(0.80, 0.9, tn2(w.xz * 0.36 + 40.0)) * 0.55);
      #if NUM_DIR_LIGHTS > 0
      c *= 1.0 + vec3(2.4, 1.2, 0.1) * smoothstep(0.25, -0.05, dot(normalize(vNormal), directionalLights[0].direction));   // (the side the sun has not reached is lit by the sky)
      #endif`}
      diffuseColor.rgb = c; }
#include <roughnessmap_fragment>`); };
  m.customProgramCacheKey = () => k0 + '|age-' + kind; m.needsUpdate = true;
}

/* ───────── leaves ───────── */
/** a spray of an olive: twigs, and on them pairs of narrow leaves, green above and silver below. `n` twigs, leaves L long */
export function spray(S, n, L, seed) {
  const [c, g] = canvas(S), [c2, g2] = canvas(S), r = seq(seed); g.fillStyle = '#5C6642'; g.fillRect(0, 0, S, S); g2.fillStyle = '#000'; g2.fillRect(0, 0, S, S); g2.fillStyle = g2.strokeStyle = '#fff';
  const leaf = (x, y, a, l) => {
    const w = l * (0.15 + 0.06 * r()), under = r() < 0.3, k = 0.72 + 0.5 * r(), b = under ? [158, 164, 136] : [94 + 22 * r(), 106 + 14 * r(), 62 + 16 * r()], lin = g.createLinearGradient(0, -w, 0, w); lin.addColorStop(0, `rgb(${b.map((v) => Math.round(Math.min(255, v * k * 1.12))).join()})`); lin.addColorStop(1, `rgb(${b.map((v) => Math.round(v * k * 0.8)).join()})`);
    for (const q of [g, g2]) { q.save(); q.translate(x, y); q.rotate(a); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(l * 0.4, -w, l, 0); q.quadraticCurveTo(l * 0.4, w, 0, 0); if (q === g) q.fillStyle = lin; q.fill(); q.restore(); }
  };
  for (let i = 0; i < n; i++) {
    let a = i * 2.399 + r() * 0.5, x = S / 2 + Math.cos(a) * S * 0.05, y = S / 2 + Math.sin(a) * S * 0.05; const end = S * (0.26 + 0.2 * r()); let d = 0, k = 0;
    while (d < end) { const s = L * 0.3; const x1 = x + Math.cos(a) * s, y1 = y + Math.sin(a) * s; for (const q of [g, g2]) { q.lineWidth = Math.max(1, S / 230); if (q === g) q.strokeStyle = '#6A5F4A'; q.beginPath(); q.moveTo(x, y); q.lineTo(x1, y1); q.stroke(); } x = x1; y = y1; d += s; a += (r() - 0.5) * 0.35; const l = L * (0.75 + 0.45 * r()) * (1 - 0.35 * d / end); leaf(x, y, a + 0.55 + 0.4 * r(), l); leaf(x, y, a - 0.55 - 0.4 * r(), l); k++; }
    leaf(x, y, a, L * 0.8);
  }
  return [tex(c, true), tex(c2)];
}
export function leaves([map, alphaMap], key) {
  const m = new THREE.MeshStandardMaterial({ map, alphaMap, alphaTest: 0.34, side: THREE.DoubleSide, vertexColors: true, roughness: 0.75 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
    .replace('#include <opaque_fragment>', `
    #if NUM_DIR_LIGHTS > 0
    { float th = max(0.0, dot(normalize(-vViewPosition), directionalLights[0].direction)); outgoingLight += diffuseColor.rgb * vec3(1.15, 1.0, 0.45) * directionalLights[0].color * ${key === 'esev' ? '0.07' : '0.16'} * (0.15 + pow(th, 2.0)); }   // (the sun through a leaf)
    #endif
#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'teva-' + key; return m;
}
/** a crown of boughs, each a loose ball of sprays with air between them; radius about 1 */
export function crown(seed, boughs, per, size) {
  const r = seq(seed), G = [], v = new THREE.Vector3(), e = new THREE.Euler(), M = new THREE.Matrix4(), c = new THREE.Vector3();
  for (let i = 0; i < boughs; i++) {
    const y = 1 - 1.55 * (i + 0.5) / boughs, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4 + r() * 0.5, R = 0.4 + 0.66 * r() * r() + 0.1 * r(); c.set(Math.cos(a) * q * R, y * 0.6 + 0.16 * (r() - 0.5), Math.sin(a) * q * R); const br = 0.2 + 0.2 * r();
    for (let j = 0; j < per; j++) {
      const s = size * (0.8 + 0.5 * r()), g = new THREE.PlaneGeometry(s, s); e.set((r() - 0.5) * 2.6, r() * 6.28, r() * 6.28); M.makeRotationFromEuler(e); g.applyMatrix4(M); v.set(r() - 0.5, (r() - 0.5) * 0.8, r() - 0.5).normalize().multiplyScalar(br * Math.cbrt(r())); g.translate(c.x + v.x, c.y + v.y, c.z + v.z);
      const P = g.attributes.position, N = g.attributes.normal, C = new Float32Array(12); for (let k = 0; k < 4; k++) { const px = P.getX(k), py = P.getY(k), pz = P.getZ(k); v.set((px - c.x) * 1.7 + px * 0.7, (py - c.y) * 1.7 + py * 0.7 + 0.12, (pz - c.z) * 1.7 + pz * 0.7); const inn = Math.min(1, v.length() / 1.15); v.normalize(); N.setXYZ(k, v.x, v.y, v.z); C[k * 3] = C[k * 3 + 1] = C[k * 3 + 2] = (0.34 + 0.66 * inn) * (0.72 + 0.28 * (py * 1.2 + 0.5)); }
      g.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.push(g);
    }
  }
  return mergeGeometries(G);
}

/* ───────── the soil, the stones, the grass ───────── */
export function soil() {
  const S = 512, r = seq(4177), H = fbm(S, 4, 6, r), F = noise(S, 128, r), Q = new Float32Array(S * S), T = new Float32Array(S * S);
  for (let k = 0; k < 620; k++) { const R = 1.6 + 8 * Math.pow(r(), 5), x = r() * S, y = r() * S, a = r() * 3.14, e = 0.6 + 0.4 * r(), t = r(), ca = Math.cos(a), sa = Math.sin(a), n = Math.ceil(R * 1.2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const u = (i * ca + j * sa) / R, w = (j * ca - i * sa) / (R * e), d = Math.sqrt(u * u + w * w) * (1 + 0.16 * Math.sin(Math.atan2(w, u) * 5 + k)); if (d > 1) continue; const o = ((y + j + S) % S | 0) * S + ((x + i + S) % S | 0); Q[o] = Math.max(Q[o], Math.min(1, (1 - d) * 2.4)); T[o] = t; } }
  const h = H.map((v, i) => v * 0.75 + F[i] * 0.1 + Q[i] * 0.13);
  return surface(S, h, (v, i) => { const k = 0.62 + 0.75 * (H[i] - 0.22) + 0.2 * (F[i] - 0.5), q = Math.min(1, Q[i] * 1.5), t = T[i], s = [160 * k, 150 * k, 130 * k], p = [172 + 36 * t, 160 + 34 * t, 138 + 32 * t].map((a) => a * (0.82 + 0.3 * F[i])); return s.map((a, j) => a * (1 - q) + p[j] * q); }, 5.5);
}
export function limestone() {
  const S = 256, r = seq(991), H = fbm(S, 4, 5, r), L = fbm(S, 8, 3, r), F = noise(S, 128, r), h = H.map((v, i) => Math.min(v, 0.52) + 0.12 * F[i] - 0.5 * Math.pow(Math.max(0, L[i] - 0.56), 1) * 2);
  return surface(S, h, (v, i) => { const k = 0.7 + 0.55 * (H[i] - 0.2), pit = Math.min(1, Math.max(0, L[i] - 0.55) * 7), g = k * (1 - 0.45 * pit) * (0.9 + 0.2 * F[i]); return [196 * g, 186 * g, 168 * g]; }, 4);
}
export function rockGeo() { const g = new THREE.IcosahedronGeometry(1, 5), P = g.attributes.position, v = new THREE.Vector3(), q = (x, y, z) => Math.sin(x * 2.3 + 1.7 * Math.sin(y * 1.9 + z)) * Math.sin(z * 2.7 + 1.3 * Math.sin(x * 2.1)) * 0.5 + 0.5; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const k = 0.74 + 0.26 * q(v.x, v.y, v.z) + 0.1 * q(v.x * 2.7 + 5, v.y * 3.1, v.z * 2.9) + 0.035 * q(v.x * 8, v.y * 9 + 2, v.z * 8.4); v.multiplyScalar(k); v.y = Math.min(v.y, 0.66 + 0.1 * (v.y - 0.66)); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
/** a tuft of grass: three crossed cards, blades dry at the head and green at the foot */
export function tuft() {
  const S = 256, [c, g] = canvas(S), [c2, g2] = canvas(S), r = seq(613); g.fillStyle = '#8E8250'; g.fillRect(0, 0, S, S); g2.fillStyle = '#000'; g2.fillRect(0, 0, S, S); g2.fillStyle = '#fff';
  for (let i = 0; i < 120; i++) { const x = S * (0.2 + 0.6 * r()), h = S * (0.25 + 0.7 * r() * r() + 0.05), b = (r() - 0.5) * S * 0.5, w = S * 0.004 + r() * S * 0.005, k = 0.7 + 0.5 * r(), q = g.createLinearGradient(0, S, 0, S - h); q.addColorStop(0, `rgb(${98 * k | 0},${100 * k | 0},${54 * k | 0})`); q.addColorStop(1, `rgb(${186 * k | 0},${174 * k | 0},${128 * k | 0})`); g.fillStyle = q;
    for (const p of [g, g2]) { p.beginPath(); p.moveTo(x - w, S); p.quadraticCurveTo(x + b * 0.15 - w, S - h * 0.6, x + b, S - h); p.quadraticCurveTo(x + b * 0.15 + w, S - h * 0.6, x + w, S); p.fill(); } }
  const G = []; for (let i = 0; i < 3; i++) { const q = new THREE.PlaneGeometry(1.7, 1).translate(0, 0.47, 0); q.rotateY(i * 1.047); const N = q.attributes.normal, C = new Float32Array(12); for (let k = 0; k < 4; k++) { N.setXYZ(k, 0, 1, 0); const t = q.attributes.position.getY(k) > 0.3 ? 1 : 0.55; C.set([t, t, t], k * 3); } q.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.push(q); }
  return [mergeGeometries(G), [tex(c, true), tex(c2)]];
}
/** the ground round a place, a hand's breadth over the drawn one and melting into it at its edges. at(x, z) = the ground's height */
export function patch(x0, x1, z0, z1, at) {
  const nx = Math.round(x1 - x0), nz = Math.round(z1 - z0), P = [], C = [], V = [], I = [], sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i, z = z0 + j, e = Math.min(i, nx - i, j, nz - j), a = sm(e / 11), w = 0.5 + 0.25 * Math.sin(x * 0.31 + 1.3 * Math.sin(z * 0.17)) + 0.25 * Math.sin(z * 0.27 + 1.1 * Math.sin(x * 0.13 + 2)), u = 0.03 * Math.sin(x * 1.7 + z * 0.6) * Math.sin(z * 1.3); P.push(x, at(x, z) + 0.04 + u * a, z); V.push(x / 6.4, -z / 6.4); C.push(0.82 + 0.3 * w, 0.86 + 0.2 * w, 0.8 + 0.12 * w, a); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals();
  const [map, normalMap] = soil(), m = new THREE.MeshStandardMaterial({ map, normalMap, normalScale: new THREE.Vector2(1.3, 1.3), vertexColors: true, transparent: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  // (the same picture twice, the second larger and turned, so that no eye finds where it repeats)
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '{ vec2 q = mat2(0.8, 0.6, -0.6, 0.8) * vMapUv; vec3 a = texture2D(map, vMapUv).rgb, b = texture2D(map, q * 0.31).rgb, c = texture2D(map, q * 0.07 + 0.3).rgb; diffuseColor.rgb *= a * mix(vec3(1.0), b / 0.23, 0.45) * mix(vec3(1.0), c / 0.23, 0.35) * 1.25; }'); }; m.customProgramCacheKey = () => 'teva-soil';
  const o = new THREE.Mesh(g, m); o.renderOrder = 1; return o;
}
