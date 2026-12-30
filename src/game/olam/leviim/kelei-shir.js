/* ── leviim (25.12.2026) ── olam/leviim/kelei-shir.js — THE INSTRUMENTS THEMSELVES, in amot, each with its own frame (the hands' places are here with it):
 *   chatzotzra()  a silver trumpet: "a little less than an amah long, a narrow tube a little thicker than a flute, room at the mouth for the breath,
 *                 ending in a bell" (Josephus, Ant. 3:291). Its lips at 0,0,0, the bell away along +z.
 *   shofar(kind)  'yael' = the straight ibex horn of Rosh Hashanah, gold about its mouth end but not where the lips lie (Mishnah RH 3:3; Bavli 27b) ·
 *                 'ayil' = the bent ram's horn of a fast, silver at its mouth (3:4). Lips at 0, away along +z.
 *   kinor()       the lyre: ten strings, struck with a plectrum · nevel() the big one, a body round as a wineskin, twelve strings, the fingers (Ant. 7:306).
 *                 Upright: the sound box's middle at 0,0,0, the strings in the xy plane, their front +z.
 *   metziltayim() a pair of bronze cymbals { a, b }: each a dish whose hollow looks along +z, a leather loop behind · chalil() two reed pipes, lips at 0, along +z.
 * Everything round, nothing bought. Pure geometry, one copy of each kept and cloned. */
import * as THREE from 'three';
import { kliMesh } from '../../dmuyot/kelim.js';   // ── kelim29 ──
import { kelim29 } from '../kelim-olam.js';
const V2 = (P) => P.map(([x, y]) => new THREE.Vector2(x, y)), M = {};
const mat = (k, o) => M[k] || (M[k] = new THREE.MeshStandardMaterial(o));
function grain(k, a, b, n = 34) {   // wood: long fibres, a knot or two
  if (M[k]) return M[k]; let t = null;
  try { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 128, 256); for (let i = 0; i < n * 3; i++) { const x = (i * 37.7) % 128; g.strokeStyle = b; g.globalAlpha = 0.08 + 0.22 * ((i * 7) % 5) / 5; g.lineWidth = 0.6 + (i % 4) * 0.7; g.beginPath(); for (let y = 0; y <= 256; y += 16) g.lineTo(x + 5 * Math.sin(y / 60 + i * 0.13) + 1.5 * Math.sin(y / 17 + i), y); g.stroke(); } t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; } catch (e) { /* node */ }
  return (M[k] = new THREE.MeshStandardMaterial({ map: t, color: t ? '#ffffff' : a, roughness: 0.5, metalness: 0 }));
}
const silver = () => mat('silver', { color: '#D3D3D1', metalness: 0.72, roughness: 0.27, emissive: '#6E6C68', emissiveIntensity: 0.22, side: THREE.DoubleSide });
const gold = () => mat('gold', { color: '#F0BE4E', metalness: 0.62, roughness: 0.28, emissive: '#6A4408', emissiveIntensity: 0.4 });
const bronze = () => mat('bronze', { color: '#D9A14C', metalness: 0.6, roughness: 0.3, emissive: '#5A3608', emissiveIntensity: 0.38, side: THREE.DoubleSide });
const leather = () => mat('leather', { color: '#6B3F22', roughness: 0.85 }), gut = () => mat('gut', { color: '#FFF1CC', roughness: 0.45, emissive: '#8A7A50', emissiveIntensity: 0.35 });
const put = (g, geo, m, p, r) => { const o = new THREE.Mesh(geo, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); o.castShadow = true; g.add(o); return o; };
/** a tube along a curve whose radius (and its rings) the function r(u, a) gives; colours by col(u) if given */
export function sweep(P, r, m, n = 48, k = 18, col = null) {
  const c = P.isCurve ? P : new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))), F = c.computeFrenetFrames(n, false), V = [], I = [], C = [], U = [], q = new THREE.Vector3(), w = new THREE.Color();
  for (let i = 0; i <= n; i++) { const u = i / n; c.getPointAt(u, q); for (let j = 0; j <= k; j++) { const a = j / k * Math.PI * 2, R = r(u, a), x = Math.cos(a) * R, y = Math.sin(a) * R, N = F.normals[i], B = F.binormals[i]; V.push(q.x + N.x * x + B.x * y, q.y + N.y * x + B.y * y, q.z + N.z * x + B.z * y); U.push(j / k, u * 3); if (col) { w.set(col(u, a)); C.push(w.r, w.g, w.b); } if (i && j) { const e = i * (k + 1) + j; I.push(e - k - 2, e - 1, e - k - 1, e - 1, e, e - k - 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const o = new THREE.Mesh(g, m); o.castShadow = true; return o;
}
const MADE = {}; const once = (k, f) => () => { const g = MADE[k] || (MADE[k] = f()); const c = g.clone(true); c.userData = { ...g.userData }; return c; };
export const CHATZ_L = 0.98;
export const chatzotzra = once('chatz', () => {
  const g = new THREE.Group(), L = CHATZ_L;
  put(g, new THREE.LatheGeometry(V2([[0.012, 0.03], [0.018, 0.012], [0.036, 0], [0.043, 0.004], [0.04, 0.014], [0.026, 0.045], [0.024, 0.07], [0.036, 0.078], [0.036, 0.09], [0.025, 0.098], [0.027, 0.36], [0.042, 0.372], [0.046, 0.385], [0.042, 0.398], [0.028, 0.41], [0.031, 0.62], [0.045, 0.632], [0.045, 0.645], [0.033, 0.655], [0.037, 0.74], [0.047, 0.81], [0.066, 0.87], [0.098, 0.925], [0.142, 0.965], [0.176, L], [0.182, L - 0.002], [0.18, L - 0.012]]), 40), silver(), null, [Math.PI / 2, 0, 0]);
  g.userData.hold = [0.24, 0.52]; g.userData.r = 0.03; return g;
});
export const shofar = (kind) => (kind === 'yael' ? yael() : ayil());
const yael = once('yael', () => {   // straight: only the last of it bends up a little; rings like an ibex's all along
  const g = new THREE.Group(), L = 1.32, P = [[0, 0, 0], [0, 0.0, 0.3], [0, 0.01, 0.7], [0, 0.05, 1.05], [0, 0.13, L]];
  const R = (u) => 0.021 + 0.014 * u + 0.062 * Math.pow(u, 1.8); const rg = (u) => (u < 0.2 || u > 0.94 ? 0 : 0.0085 * Math.pow(Math.max(0, Math.sin(u * 62)), 2) * Math.min(1, (u - 0.2) * 5));
  g.add(sweep(P, (u, a) => (R(u) + rg(u)) * (1 + 0.14 * Math.cos(a * 2)), mat('horn', { vertexColors: true, roughness: 0.42, side: THREE.DoubleSide }), 150, 24, (u, a) => { const k = 0.55 + 0.45 * Math.sin(u * 62 - 0.8) * (u > 0.2 ? 1 : 0), q = new THREE.Color('#C79A5E').lerp(new THREE.Color('#5B3A20'), Math.min(1, 0.15 + 0.62 * u + 0.12 * Math.sin(a * 3 + u * 9))); return q.multiplyScalar(0.82 + 0.26 * k); }));
  put(g, new THREE.LatheGeometry(V2([[0.026, 0], [0.034, 0.005], [0.034, 0.02], [0.03, 0.026], [0.032, 0.14], [0.042, 0.15], [0.044, 0.162], [0.04, 0.172], [0.03, 0.175]]), 30), gold(), [0, 0.0005, 0.03], [Math.PI / 2, 0, 0]);   // (from 0.03 on: "not where the mouth lies")
  g.userData.hold = [0.3, 0.72]; g.userData.r = 0.04; g.userData.lift = [0, 0.01]; return g;
});
const ayil = once('ayil', () => {   // a ram's horn, bent
  const g = new THREE.Group(), P = [[0, 0, 0], [0, -0.03, 0.22], [0, -0.045, 0.46], [0, 0.03, 0.68], [0, 0.2, 0.8], [0, 0.38, 0.79]];
  g.add(sweep(P, (u, a) => (0.022 + 0.035 * u + 0.058 * u * u) * (1 + 0.2 * Math.cos(a * 2)) + 0.004 * Math.sin(u * 90) * u, mat('horn', { vertexColors: true, roughness: 0.42, side: THREE.DoubleSide }), 90, 22, (u, a) => new THREE.Color('#E2C48E').lerp(new THREE.Color('#6A4A30'), Math.min(1, Math.max(0, u * 1.05 - 0.12 + 0.18 * Math.sin(a * 2 + u * 14))))));
  put(g, new THREE.LatheGeometry(V2([[0.027, 0], [0.036, 0.005], [0.035, 0.1], [0.044, 0.11], [0.04, 0.125]]), 26), silver(), [0, -0.003, 0.03], [Math.PI / 2 + 0.1, 0, 0]);
  g.userData.hold = [0.22, 0.5]; g.userData.lift = [-0.03, -0.035]; g.userData.r = 0.045; return g;
});
const strings = (g, n, f, r = 0.0055) => { const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(); for (let i = 0; i < n; i++) { const [a, b] = f(i / (n - 1)), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); d.subVectors(B, A); const o = put(g, new THREE.CylinderGeometry(r * (1.15 - 0.5 * i / n), r * (1.15 - 0.5 * i / n), d.length(), 6), gut()); o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(up, d.clone().normalize()); o.castShadow = false; } };
const kinor0 = once('kinor', () => {
  const g = new THREE.Group(), w = grain('cypress', '#B4703A', '#5E3012'), w2 = grain('olivewood', '#7E4A24', '#3A1E0C');
  const s = new THREE.Shape(); s.moveTo(-0.33, 0.13); s.quadraticCurveTo(0, 0.2, 0.33, 0.13); s.bezierCurveTo(0.42, -0.06, 0.3, -0.24, 0, -0.25); s.bezierCurveTo(-0.3, -0.24, -0.42, -0.06, -0.33, 0.13);
  const b = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.032, bevelSegments: 5, curveSegments: 22 }); b.translate(0, 0, -0.045); { const u = b.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * 1.2, u.getX(i) * 1.2); } put(g, b, w);
  put(g, new THREE.TorusGeometry(0.052, 0.009, 8, 28), w2, [0, 0.055, 0.081]); put(g, new THREE.CircleGeometry(0.05, 26), mat('hole', { color: '#1E0F06', roughness: 1 }), [0, 0.055, 0.0808]);
  for (const k of [-1, 1]) g.add(sweep([[k * 0.29, 0.08, 0], [k * 0.4, 0.3, 0.015], [k * 0.36, 0.52, 0.01], [k * 0.3, 0.68, 0], [k * 0.34, 0.86, -0.02]], (u) => (0.044 - 0.016 * u) * (u > 0.985 ? 0.55 : 1), w2, 60, 14)), put(g, new THREE.SphereGeometry(0.026, 12, 9), w2, [k * 0.34, 0.862, -0.02]);
  const y = put(g, new THREE.CylinderGeometry(0.024, 0.024, 0.86, 16), w, [0, 0.74, 0.012], [0, 0, Math.PI / 2 - 0.04]); for (const k of [-1, 1]) put(y, new THREE.SphereGeometry(0.036, 14, 10), w2, [0, k * 0.43, 0]);
  put(g, new THREE.BoxGeometry(0.34, 0.022, 0.03), w2, [0, -0.09, 0.092]); const X = (t, a) => (t - 0.5) * a;
  strings(g, 10, (t) => [[X(t, 0.27), -0.09, 0.106], [X(t, 0.5), 0.74 - X(t, 0.5) * -0.04, 0.038]]); for (let i = 0; i < 10; i++) { const x = X(i / 9, 0.5); put(g, new THREE.TorusGeometry(0.027, 0.009, 6, 14), leather(), [x, 0.74 + x * 0.04, 0.012], [0, Math.PI / 2, 0]); }
  g.userData.top = 0.74; return g;
});
const nevel0 = once('nevel', () => {
  const g = new THREE.Group(), w = grain('algum', '#8A4A2A', '#3E1C0C'), w2 = grain('olivewood', '#7E4A24', '#3A1E0C'), skin = mat('skin', { color: '#D9B27C', roughness: 0.7 });
  const body = put(g, new THREE.SphereGeometry(1, 34, 24), w); body.scale.set(0.4, 0.36, 0.2); put(g, new THREE.CircleGeometry(1, 40).scale(0.355, 0.315, 1), skin, [0, 0, 0.098]); put(g, new THREE.CircleGeometry(0.06, 28), mat('hole', { color: '#1E0F06', roughness: 1 }), [0, 0.1, 0.0995]); put(g, new THREE.TorusGeometry(0.062, 0.009, 8, 30), w2, [0, 0.1, 0.099]); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; put(g, new THREE.SphereGeometry(0.0105, 8, 6), leather(), [0.338 * Math.cos(a), 0.298 * Math.sin(a), 0.1]).castShadow = false; } const rim = put(g, new THREE.TorusGeometry(1, 0.045, 10, 48).scale(0.365, 0.325, 0.5), w2, [0, 0, 0.094]); rim.castShadow = false; body.scale.z = 0.2;
  { const P = body.geometry.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) > 0.46) P.setZ(i, 0.46); body.geometry.computeVertexNormals(); }
  for (const k of [-1, 1]) g.add(sweep([[k * 0.3, 0.16, 0.02], [k * 0.45, 0.45, 0.03], [k * 0.43, 0.75, 0.02], [k * 0.33, 0.98, 0], [k * 0.36, 1.2, -0.05], [k * 0.44, 1.27, -0.07]], (u) => (0.05 - 0.02 * u) * (u > 0.985 ? 0.55 : 1), w2, 70, 14)), put(g, new THREE.SphereGeometry(0.028, 12, 9), w2, [k * 0.442, 1.272, -0.07]);
  const y = put(g, new THREE.CylinderGeometry(0.027, 0.027, 0.94, 16), w, [0, 1.04, 0.012], [0, 0, Math.PI / 2 - 0.06]); for (const k of [-1, 1]) put(y, new THREE.SphereGeometry(0.04, 14, 10), gold(), [0, k * 0.47, 0]);
  put(g, new THREE.BoxGeometry(0.4, 0.026, 0.04), w2, [0, -0.13, 0.115]); const X = (t, a) => (t - 0.5) * a;
  strings(g, 12, (t) => [[X(t, 0.34), -0.13, 0.136], [X(t, 0.58), 1.04 + X(t, 0.58) * 0.06, 0.042]]); for (let i = 0; i < 12; i++) { const x = X(i / 11, 0.58); put(g, new THREE.TorusGeometry(0.031, 0.009, 6, 14), leather(), [x, 1.04 + x * 0.06, 0.012], [0, Math.PI / 2, 0]); }
  g.userData.top = 1.04; return g;
});
function metziltayim0() {
  const one = once('cym', () => { const g = new THREE.Group(), P = [[0, -0.075], [0.045, -0.072], [0.075, -0.052], [0.095, -0.028], [0.13, -0.022], [0.2, -0.014], [0.27, -0.003], [0.285, 0.004]]; put(g, new THREE.LatheGeometry(V2(P), 48), bronze(), null, [Math.PI / 2, 0, 0]); for (const r of [0.15, 0.205, 0.25]) put(g, new THREE.TorusGeometry(r, 0.0035, 6, 44), bronze(), [0, 0, -0.018 + (r - 0.15) * 0.13]); put(g, new THREE.TorusGeometry(0.05, 0.011, 8, 20, Math.PI), leather(), [0, 0, -0.07], [-Math.PI / 2, 0, 0]); return g; });
  return { a: one(), b: one() };
}
const chalil0 = once('chalil', () => {
  const g = new THREE.Group(), reed = mat('reed', { color: '#D9B46C', roughness: 0.5 }), dark = mat('hole', { color: '#1E0F06', roughness: 1 }), th = mat('thread', { color: '#8E3F2E', roughness: 0.9 });
  for (const k of [-1, 1]) { const p = new THREE.Group(); p.rotation.y = k * 0.1; p.position.x = k * 0.012; g.add(p); put(p, new THREE.LatheGeometry(V2([[0.008, 0], [0.012, 0.01], [0.013, 0.09], [0.022, 0.1], [0.024, 0.13], [0.021, 0.15], [0.022, 0.8], [0.03, 0.86], [0.032, 0.88], [0.02, 0.875]]), 20), reed, null, [Math.PI / 2, 0, 0]); for (const z of [0.12, 0.34, 0.6]) put(p, new THREE.TorusGeometry(0.0235, 0.006, 6, 18), th, [0, 0, z]); for (let i = 0; i < 5; i++) put(p, new THREE.CircleGeometry(0.008, 12), dark, [0, 0.0228, 0.4 + i * 0.075], [-Math.PI / 2, 0, 0]); }
  g.userData.hold = [0.44, 0.5]; g.userData.r = 0.025; return g;
});
/** the plectrum in the kinor player's fingers */
export const makash = once('makash', () => { const g = new THREE.Group(); put(g, new THREE.SphereGeometry(1, 14, 10).scale(0.026, 0.07, 0.008), mat('bone', { color: '#F1E4C4', roughness: 0.4 })); return g; });

/* ── kelim29 (29.12.2026) ── ירון: "צריך להחליף את כל הכלים הישנים". The lyre, the harp, the cymbals and the pipes are drawn by the models we
 * own (assets/kelim/60–63, packed by tools/meshy-pack.mjs), each laid into the very frame of the drawn one above, so that nagan.js puts it at the
 * same lips and hands: the lyre and the harp fill the drawn one's box (its longest side, its floor, its middle); a cymbal's hollow looks along +z
 * with its loop behind; the aulos is two of our pipes, the mouth at 0, away along +z, as the drawn pair. A model is a fresh copy each call (an
 * empty group must not be cloned before its model is parsed). ?kelim29=0 or ?kelim=0 = the drawn ones. */
const BOX29 = {};
function inBox(id, proc, key) {
  const g0 = proc(); if (!kelim29()) return g0;
  let B = BOX29[key]; if (!B) { const b = new THREE.Box3().setFromObject(g0), z = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); B = BOX29[key] = { len: Math.max(z.x, z.y, z.z), x: c.x, y: b.min.y, z: c.z }; }
  const g = new THREE.Group(), k = kliMesh(id, { len: B.len }); k.position.set(B.x, B.y, B.z); g.add(k); g.userData = { ...g0.userData, kelim29: id };
  return g;
}
export const kinor = () => inBox('60-kinor-v3', kinor0, 'kinor');
export const nevel = () => inBox('61-nevel-v3', nevel0, 'nevel');
function cym29() { const g = new THREE.Group(), r = new THREE.Group(); r.rotation.x = -Math.PI / 2; g.add(r); r.add(kliMesh('62-metziltayim-v3', { len: 0.57, metal: 0.8 })); return g; }   // (the drawn one: 0.285 round, its rim at z 0)
export function metziltayim() { return kelim29() ? { a: cym29(), b: cym29() } : metziltayim0(); }
export function chalil() {
  const g0 = chalil0(); if (!kelim29()) return g0;
  const g = new THREE.Group();
  for (const k of [-1, 1]) { const p = new THREE.Group(); p.rotation.y = k * 0.1; p.position.x = k * 0.012; g.add(p); const q = kliMesh('63-chalil-v3', { len: 0.88, yaw: Math.PI / 2 }); q.position.set(0, -0.026, 0.44); p.add(q); }   // (its mouthpiece end, +x of the model, turned to the lips; 0.88 long as the drawn reeds)
  g.userData = { ...g0.userData, kelim29: '63-chalil-v3' }; return g;
}
