/* ── tzevet-8 ── the stations' small things as they are, in place of grey boxes and brown plates: a table on its legs, a bed of beams the
 * logs lie on, one soft heap of ash that is raked and grows, a charred log, a pan, a mound of flour, a flame with a heart, a vessels' stand. */
import * as THREE from 'three';
import { OR } from './tnu-or.js';
import { lump } from './tnu-even.js';
const cache = new Map();
const rnd = (s) => { const v = Math.sin(s * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v); };
/** boards painted once: grain along x */
function boards(T, tone = 0) {
  const k = 'b' + tone; if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 4; i++) { g.fillStyle = `hsl(${28 + 3 * rnd(i)},${38 - tone * 8}%,${(tone ? 30 : 45) + 6 * rnd(i + 5)}%)`; g.fillRect(0, i * 64, 256, 64); g.strokeStyle = 'rgba(50,28,12,.28)'; for (let j = 0; j < 9; j++) { const y = i * 64 + 4 + j * 6.6; g.lineWidth = 0.6 + rnd(i * 9 + j); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 5 * (rnd(j) - 0.5), 170, y + 5 * (rnd(j + 3) - 0.5), 256, y); g.stroke(); } g.fillStyle = 'rgba(25,12,4,.7)'; g.fillRect(0, i * 64, 256, 2); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; cache.set(k, t); return t;
}
export const woodMat = (T, tone = 0) => new T.MeshStandardMaterial({ map: boards(T, tone), roughness: 0.82 });
const box = (T, m, w, h, d, x, y, z, g) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };

/** a table: its top's upper face at y = h; origin on the floor under its middle */
export function tableMesh(T, w, d, h = 1, stone = false) {
  const g = new T.Group(), m = stone ? new T.MeshStandardMaterial({ color: '#E9E4D8', roughness: 0.35 }) : woodMat(T), n = stone ? m : woodMat(T, 1), l = stone ? 0.34 : 0.26;
  box(T, m, w, 0.18, d, 0, h - 0.09, 0, g); box(T, n, w - 0.5, 0.2, 0.12, 0, h - 0.28, d / 2 - 0.32, g); box(T, n, w - 0.5, 0.2, 0.12, 0, h - 0.28, -d / 2 + 0.32, g); box(T, n, 0.12, 0.2, d - 0.6, w / 2 - 0.32, h - 0.28, 0, g); box(T, n, 0.12, 0.2, d - 0.6, -w / 2 + 0.32, h - 0.28, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(T, n, l, h - 0.18, l, sx * (w / 2 - 0.34), (h - 0.18) / 2, sz * (d / 2 - 0.34), g); return g;
}
/** two bearers the logs lie across, a stop at each end */
export function cradle(T, w, d) { const g = new T.Group(), m = woodMat(T, 1); for (const s of [-1, 1]) { box(T, m, w, 0.2, 0.24, 0, 0.1, s * (d / 2 - 0.25), g); for (const e of [-1, 1]) { const p = box(T, m, 0.16, 0.9, 0.16, e * (w / 2 - 0.08), 0.45, s * (d / 2 - 0.25), g); p.rotation.z = -e * 0.12; } } return g; }
/** a stand of two shelves for vessels, its top at h */
export function stand(T, w, d, h) { const g = new T.Group(), m = woodMat(T), n = woodMat(T, 1); box(T, m, w, 0.12, d, 0, h - 0.06, 0, g); box(T, m, w - 0.12, 0.08, d - 0.12, 0, h * 0.4, 0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(T, n, 0.13, h - 0.12, 0.13, sx * (w / 2 - 0.09), (h - 0.12) / 2, sz * (d / 2 - 0.09), g); return g; }

/** a bowl of silver / gold / bronze / wood, r wide at its rim, h high, open */
export function bowlMesh(T, r, h, c, metal = 0.7) { const P = [[0, 0.02], [0.42, 0], [0.45, 0.07], [0.5, 0.12], [0.78, 0.36], [0.95, 0.74], [1, 1], [0.95, 1], [0.9, 0.76], [0.73, 0.42], [0.42, 0.2], [0, 0.16]].map(([x, y]) => new T.Vector2(x * r, y * h)), m = new T.Mesh(new T.LatheGeometry(P, 32), new T.MeshStandardMaterial({ color: c, metalness: metal, roughness: metal ? 0.34 : 0.8, side: T.DoubleSide })); m.castShadow = true; return m; }
/** a pan with a flat floor, a rim and two ears */
export function panMesh(T, r, h, c = '#6E5340', metal = 0.55) { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: c, metalness: metal, roughness: 0.5, side: T.DoubleSide }), P = [[0, 0], [0.86, 0], [0.97, 0.55], [1.03, 1], [0.97, 1], [0.91, 0.55], [0.82, 0.1], [0, 0.1]].map(([x, y]) => new T.Vector2(x * r, y * h)); const b = new T.Mesh(new T.LatheGeometry(P, 36), m); b.castShadow = true; g.add(b); for (const s of [-1, 1]) { const e = new T.Mesh(new T.TorusGeometry(r * 0.2, r * 0.05, 8, 18, Math.PI), m); e.position.set(s * r * 1.0, h * 0.8, 0); e.rotation.set(Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2); g.add(e); } return g; }
/** a low mound with a rough skin, r wide, h high: flour, ash, dough */
export function mound(T, r, h, c, s = 1, rough = 0.12) { const q = new T.CircleGeometry(r, 48, 0, Math.PI * 2); const g = new T.RingGeometry(0.001, r, 40, 14); g.rotateX(-Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), u = Math.min(1, Math.hypot(x, z) / r); P.setY(i, h * (Math.cos(u * Math.PI) * 0.5 + 0.5) + h * rough * (1 - u) * (Math.sin(x * 9 + s) * Math.cos(z * 11 + s * 2) + 0.6 * Math.sin(x * 23 - z * 19))); } g.computeVertexNormals(); q.dispose(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 1, side: T.DoubleSide })); m.receiveShadow = true; return m; }

/** a charred log, l long, r thick, ash on its back */
export function charred(T, l, r, s = 1) {
  const g = new T.CylinderGeometry(r, r * 0.92, l, 11, 7); g.rotateZ(Math.PI / 2); const P = g.attributes.position, C = new Float32Array(P.count * 3), a = new T.Color('#1D1816'), b = new T.Color('#848D95'), k = new T.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = 0.82 + 0.34 * rnd(Math.round(x * 7) * 3.1 + Math.round(Math.atan2(y, z) * 3) + s); P.setXYZ(i, x, y * n, z * n); k.copy(a).lerp(b, Math.max(0, Math.min(1, (y / r - 0.25) * 1.3 * rnd(i % 17 + s) + 0.1))); C[i * 3] = k.r; C[i * 3 + 1] = k.g; C[i * 3 + 2] = k.b; }
  g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.castShadow = true; return m;
}

/** one heap of ash over a field of G × G heights (cell c wide, middle at 0): sync(at) lays its skin over at(x, y) */
export function ashField(T, G, c, k = 0.6) {
  const N = G * 4, W = G * c, g = new T.PlaneGeometry(W, W, N, N); g.rotateX(-Math.PI / 2); const P = g.attributes.position, C = new Float32Array(P.count * 3); g.setAttribute('color', new T.BufferAttribute(C, 3));
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.receiveShadow = m.castShadow = true; let A = null, B = null; const lo = new T.Color('#50575E'), hi = new T.Color('#98A2AB'), q = new T.Color();
  const H = (at, u, v) => { const x = Math.floor(u), y = Math.floor(v), a = u - x, b = v - y, s = (t) => t * t * (3 - 2 * t), h = (i, j) => (i < 0 || j < 0 || i >= G || j >= G ? 0 : at(i, j)); const A0 = s(a), B0 = s(b); return (h(x, y) * (1 - A0) + h(x + 1, y) * A0) * (1 - B0) + (h(x, y + 1) * (1 - A0) + h(x + 1, y + 1) * A0) * B0; };
  const lay = () => { for (let i = 0; i < P.count; i++) P.setY(i, A[i]); P.needsUpdate = true; g.computeVertexNormals(); };
  m.userData.sync = (at) => { B = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), h = H(at, x / c + (G - 1) / 2, z / c + (G - 1) / 2), r = rnd(i % 911); const e9 = Math.max(0, Math.min(1, (W / 2 - Math.max(Math.abs(x), Math.abs(z)) * 0.33 - Math.hypot(x, z) * 0.645 - W * (0.045 * Math.sin(Math.atan2(z, x) * 9 + 1) + 0.03 * Math.sin(Math.atan2(z, x) * 23))) / (W * 0.12)));   /* (the foot of the heap runs out in an uneven line, not in a square) */ B[i] = h < 0.03 || e9 <= 0 ? -0.05 : h * k * e9 + 0.05 * Math.min(1, h) * (Math.sin(x * 6.1 + z * 2.3) * Math.cos(z * 5.3 - x) + (r - 0.5) * 0.8); q.copy(lo).lerp(hi, Math.min(1, 0.25 + h * 0.3 + 0.3 * r)); if (r > 0.985) q.set('#3A332E'); C[i * 3] = q.r; C[i * 3 + 1] = q.g; C[i * 3 + 2] = q.b; } g.attributes.color.needsUpdate = true; if (!A) { A = B; B = null; lay(); } };
  m.userData.tick = (dt) => { if (!A || !B) return; const f = Math.min(1, dt * 7); let d = 0; for (let i = 0; i < A.length; i++) { const e = B[i] - A[i]; A[i] += e * f; d = Math.max(d, Math.abs(e)); } if (d < 0.004) { A = B; B = null; } lay(); };   // (the ash slides to its new shape, it does not jump)
  return m;
}
/** a flame: an outer body and a bright heart, 1 high from its foot */
let FLT = null;
/** ── tzevet-10 ── three tongues of fire painted once: a torn red edge, orange, yellow, a pale heart low down, almost nothing at the very foot */
function flameTex(T) {
  if (FLT) return FLT; const W = 128, H = 256, R = (i) => { const v = Math.sin(i * 57.3 + 4.1) * 43758.5; return v - Math.floor(v); };
  FLT = [0, 1, 2].map((k) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), B = 236;
    const tongue = (x, w, h, lean, col, blur) => { g.filter = `blur(${blur}px)`; g.fillStyle = col; const t = B - h; g.beginPath(); g.moveTo(x, B); g.bezierCurveTo(x - w * 0.95, B - 4, x - w * 0.92, B - h * 0.34, x - w * 0.42 + lean * 0.25, B - h * 0.55); g.bezierCurveTo(x - w * 0.12 + lean * 0.3, B - h * 0.7, x - w * 0.14 + lean * 0.9, B - h * 0.86, x + lean, t); g.bezierCurveTo(x + w * 0.2 + lean * 0.9, B - h * 0.8, x + w * 0.42 + lean * 0.4, B - h * 0.7, x + w * 0.5 + lean * 0.2, B - h * 0.5); g.bezierCurveTo(x + w * 0.95, B - h * 0.3, x + w * 0.9, B - 4, x, B); g.fill(); };
    const q = k - 1; tongue(64, 50, 206, q * 15, 'rgba(226,62,8,.5)', 7); tongue(64 - 17 - 4 * R(k), 24, 128 + 30 * R(k + 3), -9, 'rgba(240,84,12,.55)', 4); tongue(64 + 19, 22, 104 + 44 * R(k + 6), 10, 'rgba(240,84,12,.55)', 4);
    tongue(64, 41, 176, q * 13, 'rgba(255,122,18,.85)', 4); tongue(64 + q * 2, 31, 132, q * 9, 'rgba(255,184,48,.95)', 4); tongue(64, 22, 92, q * 5, 'rgba(255,232,140,1)', 4); tongue(64, 12, 52, 0, 'rgba(255,252,226,1)', 4);
    g.filter = 'none'; g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, H, 0, B - 26); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(0.4, 'rgba(0,0,0,.75)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }); return FLT;
}
let FLN = 0;
export function flameMesh(T, r = 0.24, h = 0.8) {
  if (!OR) return flameOld(T, r, h);
  const g = new T.Group(), n = FLN++, m = new T.SpriteMaterial({ map: flameTex(T)[n % 3], transparent: true, depthWrite: false, toneMapped: false }), o = new T.Sprite(m); o.center.set(0.5, 0.08); o.scale.set(r * 3.1, h * 1.22, 1); o.userData.or = false;
  const p = n * 2.399; o.onBeforeRender = () => { const t = performance.now() / 1000 + p; m.rotation = (g.userData.lean || 0) + 0.05 * Math.sin(t * 5.3) + 0.03 * Math.sin(t * 11.7 + 1); }; g.add(o); return g;
}
function flameOld(T, r = 0.24, h = 0.8) { const g = new T.Group(), P = (a) => [[0, 0], [0.55, 0.06], [0.95, 0.22], [1, 0.36], [0.78, 0.56], [0.42, 0.78], [0.14, 0.93], [0, 1]].map(([x, y]) => new T.Vector2(x * r * a, y * h * a)), o = new T.Mesh(new T.LatheGeometry(P(1), 16), new T.MeshBasicMaterial({ color: '#FF8A2A', transparent: true, opacity: 0.72, depthWrite: false })), i = new T.Mesh(new T.LatheGeometry(P(0.62), 14), new T.MeshBasicMaterial({ color: '#FFF0A8' })); i.position.y = h * 0.04; g.add(i, o); return g; }
/** a linen bundle tied at its head */
export function bundleMesh(T, w, h, d, c) { const g = new T.SphereGeometry(0.5, 26, 18), P = g.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i) * 2, y = P.getY(i) * 2, z = P.getZ(i) * 2; const a = Math.atan2(z, x), f = 1 + 0.07 * Math.sin(a * 9 + y * 3) + 0.04 * Math.sin(a * 17); const e = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.72); x = e(x) * f; z = e(z) * f; y = y < 0 ? Math.max(-0.8, e(y)) : e(y) + 0.28 * Math.max(0, 1 - Math.hypot(x, z) * 2.6); P.setXYZ(i, x * w / 2, y * h / 2, z * d / 2); } g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.95, emissive: '#FFFFFF', emissiveIntensity: 0 })); m.castShadow = true; return m; }
/** lumps of coal in one body, w wide (its foot at 0) */
export function lumps(T, w, s = 1, n = 22, sz = 1) { const N = [], P = [], v = new T.Vector3(); let r = s * 7919 + 13; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const rq = w * (0.1 + R() * 0.1) * sz, q = OR ? lump(rq, 1, 1.5, i * 1.7 + s).toNonIndexed() : new T.IcosahedronGeometry(rq, 0), a = q.attributes.position, x = (R() + R() - 1) * w * 0.5, z = (R() + R() - 1) * w * 0.5, y = w * (0.07 + 0.2 * Math.max(0, 1 - Math.hypot(x, z) * 2 / w) * R()), k = 0.6 + R() * 0.5; for (let j = 0; j < a.count; j++) { v.fromBufferAttribute(a, j); P.push(v.x + x, v.y * k + y, v.z + z); if (OR) { v.fromBufferAttribute(q.attributes.normal, j); N.push(v.x, v.y, v.z); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (OR) g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); return g; }
/** ── tzevet-10 ── coals that glow from inside: char and a breath of ash on their backs, the fire in the cracks between them (one flat orange looked like foam) */
export function coalLook(m) {
  if (OR) m.flatShading = false;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCoal; varying float vUpC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCoal = position; vUpC = normal.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCoal; varying float vUpC;\nfloat coalN(vec3 p) { return 0.5 + 0.25 * sin(p.x * 5.3 + 1.7 * sin(p.z * 4.1)) + 0.25 * sin(p.z * 6.7 + 1.9 * sin(p.x * 3.3 + p.y * 5.0)); }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat cN = coalN(vCoal) * 0.7 + 0.3 * coalN(vCoal * 4.3 + 2.0), cH = clamp(1.05 - vCoal.y * 0.95, 0.0, 1.0);\nfloat cG = smoothstep(0.38, 0.84, cN * 0.62 + cH * 0.34 - 0.26 * vUpC + 0.12);\ntotalEmissiveRadiance *= 0.04 + 1.25 * cG; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.28, 0.27), 0.5 * smoothstep(0.35, 0.95, vUpC) * (1.0 - cG));');
  };
  m.customProgramCacheKey = () => 'coal10'; m.needsUpdate = true; return m;
}
/** a field stone, w × h × d, its foot at 0 */
export function stoneMesh(T, w, h, d, s = 1, c = '#A29378') { const g = new T.BoxGeometry(1, 1, 1, 6, 6, 6), P = g.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const L = Math.hypot(x, y, z), k = 0.5 / L * 0.42 + 0.66, n = 1 + 0.05 * Math.sin(x * 9 + s * 3) * Math.cos(z * 8 + y * 7 + s); P.setXYZ(i, x * k * n * w * 1.08, (y * k * n * 1.08 + 0.5) * h, z * k * n * d * 1.08); } g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.95 })); m.castShadow = m.receiveShadow = true; return m; }

/** ── tzevet-10 ── (object 102: a white board stood in the air) a screen of linen: two posts on their feet, a rod, the cloth on its loops in soft folds to a hand above the floor; (0,0,0) = the floor under its middle */
export function linenScreen(T, w = 4, h = 3) {
  const g = new T.Group(), m = woodMat(T, 1), add = (geo, x, y, z, mat = m) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  for (const s of [-1, 1]) { const x = s * w / 2; add(new T.CylinderGeometry(0.06, 0.08, h + 0.2, 12), x, (h + 0.2) / 2, 0); add(new T.SphereGeometry(0.1, 12, 8), x, h + 0.24, 0); add(new T.BoxGeometry(0.14, 0.12, 1.1), x, 0.06, 0); }
  const rod = add(new T.CylinderGeometry(0.045, 0.045, w + 0.3, 10), 0, h, 0); rod.rotation.z = Math.PI / 2;
  const W = w - 0.22, y0 = 0.14, y1 = h - 0.16, c = new T.PlaneGeometry(W, y1 - y0, 96, 14), P = c.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), v = (P.getY(i) + (y1 - y0) / 2) / (y1 - y0), a = 0.05 + 0.075 * (1 - v); P.setZ(i, a * Math.sin(x * 9.5 + 0.7 * Math.sin(x * 2.3)) + 0.03 * (1 - v) * Math.sin(x * 21 + 2)); P.setY(i, P.getY(i) - 0.05 * v * v * v * Math.abs(Math.sin((x / W + 0.5) * Math.PI * 9))); }
  c.computeVertexNormals(); const lin = new T.MeshStandardMaterial({ color: '#F1EADB', roughness: 0.96, side: T.DoubleSide }); add(c, 0, (y0 + y1) / 2, 0, lin);
  for (let i = 0; i <= 9; i++) { const l = add(new T.TorusGeometry(0.085, 0.018, 6, 14), -W / 2 + W * i / 9, h - 0.05, 0, lin); l.rotation.y = Math.PI / 2; l.scale.y = 1.35; }
  return g;
}
/** woven stuff painted once: linen threads (kind 'linen') or a basket's wicker (kind 'wicker'); white to grey, the material's own colour tints it */
export function weaveTex(T, kind = 'linen') {
  const k = 'w' + kind; if (cache.has(k)) return cache.get(k);
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = kind === 'linen' ? '#F4F1EA' : '#3A2A1C'; g.fillRect(0, 0, S, S);
  if (kind === 'linen') { const n = 32, q = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 214 + 34 * rnd(i * 31 + ((i + j) % 2 ? 0 : j * 7)); g.fillStyle = `rgb(${v | 0},${(v - 4) | 0},${(v - 12) | 0})`; if ((i + j) % 2) g.fillRect(i * q, j * q + 0.5, q, q - 1); else g.fillRect(i * q + 0.5, j * q, q - 1, q); } }
  else { const n = 8, q = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 170 + 70 * rnd(i * 13 + j * 5), w = q * 1.9, x = (i * 2 + (j % 2)) * q - q; g.fillStyle = `rgb(${v | 0},${(v * 0.92) | 0},${(v * 0.8) | 0})`; g.beginPath(); g.ellipse(x + q, j * q + q / 2, w / 2, q * 0.44, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + q * 0.4, j * q + q * 0.25, q * 1.2, 2); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; cache.set(k, t); return t;
}
export const linenMat = (T, c, rep = 5) => { const t = weaveTex(T).clone(); t.needsUpdate = true; t.repeat.set(rep, rep); return new T.MeshStandardMaterial({ color: c, map: t, roughness: 1, side: T.DoubleSide }); };
/** a garment lying on a board: soft ripples, its edges not ruled (w along x, d along z; it lies on y 0) */
export function lyingCloth(T, w, d, mat) {
  const g = new T.PlaneGeometry(w, d, 60, 44), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), u = x / w * 2, v = y / d * 2, e = Math.max(Math.abs(u), Math.abs(v)), k = Math.min(1, (1 - e) * 5);
    const r = 0.5 + 0.5 * Math.sin(x * 9 + 2.2 * Math.sin(y * 4.1) + 1), q = 0.5 + 0.5 * Math.sin(y * 13 - x * 5 + 1.7 * Math.sin(x * 6)); P.setZ(i, 0.004 + (0.028 * r * r + 0.016 * q * q) * (0.25 + 0.75 * k)); if (v > -0.98) P.setX(i, x + 0.02 * u * Math.sin(y * 11)); if (e > 0.9 && v > 0) P.setY(i, y + 0.016 * Math.sin(x * 14)); }
  g.rotateX(-Math.PI / 2); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.receiveShadow = m.castShadow = true; return m;
}
/** garments folded one on another, each a rounded soft slab */
export function foldedPile(T, w, h, d, mat, n = 3) {
  const g = new T.Group(), q = h / n;
  for (let i = 0; i < n; i++) for (const s of [0, 1]) { const b = new T.SphereGeometry(0.5, 28, 14), P = b.attributes.position, e = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.32); for (let j = 0; j < P.count; j++) { const x = e(P.getX(j) * 2), y = P.getY(j) * 2, z = e(P.getZ(j) * 2); P.setXYZ(j, x * w / 2 * (1 - 0.05 * rnd(i * 3 + s)), y * q * 0.3 + 0.006 * Math.sin(x * 5 + z * 4 + i), z * d / 2 * (1 - 0.05 * rnd(i + s * 5))); } b.computeVertexNormals(); const m = new T.Mesh(b, mat); m.position.set(0.01 * (rnd(i + 2) - 0.5), q * (i + 0.27 + s * 0.46), 0); m.rotation.y = 0.12 * (rnd(i * 5) - 0.5); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
/** a wicker basket on its foot (y 0), a braided rim and two ears */
export function wickerBasket(T, r, h, c = '#B98A4E') {
  const g = new T.Group(), t = weaveTex(T, 'wicker').clone(); t.needsUpdate = true; t.repeat.set(5, 1.6); const m = new T.MeshStandardMaterial({ color: c, map: t, roughness: 0.95, side: T.DoubleSide }), p = new T.MeshStandardMaterial({ color: '#8A6134', roughness: 0.95 });
  const b = new T.Mesh(new T.LatheGeometry([[0, 0.012], [0.74, 0], [0.86, 0.25], [0.95, 0.6], [1, 1]].map(([x, y]) => new T.Vector2(x * r, y * h)), 30), m); b.castShadow = true; g.add(b);
  { const f = new T.Mesh(new T.CircleGeometry(r * 0.78, 28), new T.MeshStandardMaterial({ color: '#A57A44', roughness: 1 })); f.rotation.x = -Math.PI / 2; f.position.y = h * 0.05; g.add(f); for (let i = 1; i < 7; i++) { const q = new T.Mesh(new T.TorusGeometry(r * 0.115 * i, r * 0.045, 6, 32), i % 2 ? p : m); q.rotation.x = Math.PI / 2; q.position.y = h * 0.055; g.add(q); } }
  for (const s of [0, 1]) { const q = new T.Mesh(new T.TorusGeometry(r * 1.0, r * 0.05, 8, 36), p); q.rotation.x = Math.PI / 2; q.position.y = h - s * r * 0.08; g.add(q); }
  for (const s of [-1, 1]) { const q = new T.Mesh(new T.TorusGeometry(r * 0.26, r * 0.045, 8, 16, Math.PI), p); q.position.set(s * r, h, 0); q.rotation.y = Math.PI / 2; g.add(q); }
  return g;
}
/** dug earth painted once: clods, small stones and roots' ends, grey-white so that the material's colour tints it */
export function earthTex(T) {
  if (cache.has('earth')) return cache.get('earth'); const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#D8D2C8'; g.fillRect(0, 0, S, S);
  const dot = (x, y, r, f, e = 0.7) => { g.fillStyle = f; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { if (x + dx < -r || x + dx > S + r || y + dy < -r || y + dy > S + r) continue; g.beginPath(); g.ellipse(x + dx, y + dy, r, r * e, x, 0, 7); g.fill(); } };
  for (let i = 0; i < 900; i++) { const v = rnd(i) * 90; dot(rnd(i + 0.3) * S, rnd(i + 0.6) * S, 2 + 9 * rnd(i + 0.8), v > 45 ? `rgba(255,250,240,${0.05 + 0.1 * rnd(i + 1.4)})` : `rgba(70,55,40,${0.05 + 0.12 * rnd(i + 1.7)})`); }
  for (let i = 0; i < 90; i++) { const x = rnd(i + 3.1) * S, y = rnd(i + 5.2) * S, r = 1.5 + 4 * rnd(i + 7.7); dot(x + 1, y + 1.4, r, 'rgba(50,38,26,.45)'); dot(x, y, r * 0.9, `rgb(${200 + 50 * rnd(i) | 0},${192 + 48 * rnd(i) | 0},${175 + 45 * rnd(i) | 0})`); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; cache.set('earth', t); return t;
}
export const earthMat = (T, c, rx = 1, ry = 1, o = {}) => { const t = soilTex(T).clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ color: c, map: t, roughness: 1, ...o }); };
/** a round pit's wall as it is dug: uneven, leaning a little out, the dark upper earth ending in a wavy line over the pale soil below; a lip of trodden earth covers the edge */
export function pitWall(T, R, depth, dark, cTop, cLow) {
  const n = 128, m = 22, P = [], C = [], U = [], I = [], a = new T.Color(cTop), b = new T.Color(cLow), q = new T.Color();
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const t = i / n * Math.PI * 2, y = j === 0 ? 0.035 : -depth * (j - 1) / (m - 1), ed = -dark + 0.16 * Math.sin(t * 5 + 1) + 0.1 * Math.sin(t * 13), k = Math.max(0, Math.min(1, (ed - y) / 0.22 + 0.5));
    const bump = 0.10 * Math.sin(t * 17 + y * 3.1) + 0.07 * Math.sin(t * 41 - y * 7) + 0.06 * Math.sin(y * 11 + t * 9), r = j === 0 ? R + 0.55 + 0.12 * Math.sin(t * 23) : j === 1 ? R - 0.05 : R - 0.12 - 0.1 * (-y / depth) + bump * (y < -depth + 0.1 ? 0 : 1) * 0.8;
    P.push(Math.cos(t) * r, y + (j === 1 ? 0.03 : 0), Math.sin(t) * r); U.push(i / n * Math.round(R * 1.6), y / 4); q.copy(a).lerp(b, k); const s = 0.92 + 0.1 * Math.sin(t * 7 + y * 5); C.push(q.r * s, q.g * s, q.b * s);
    if (i < n && j < m) { const o = j * (n + 1) + i; I.push(o, o + n + 1, o + 1, o + 1, o + n + 1, o + n + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const w = new T.Mesh(g, earthMat(T, '#FFFFFF', 1, 1, { vertexColors: true, side: T.DoubleSide })); w.receiveShadow = true; return w;
}
/** ── tzevet-10 ── the gilder's things, standing in the wall's own frame (x right, y up, z out; about 0.34 amah tall, middle at 0): 0 a soft round brush, 1 the wide thin hair brush that lifts a leaf, 2 a polishing stone on a handle. Each group's .material is its handle's (it glows when its turn comes) */
export function gildTool(T, j) {
  const g = new T.Group(), H = new T.MeshStandardMaterial({ color: ['#B98A52', '#8E5F34', '#6E4526'][j], roughness: 0.6 }), M = (c, me = 0, r = 0.7) => new T.MeshStandardMaterial({ color: c, metalness: me, roughness: r }), add = (geo, m, x, y, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }, L = (p, n = 16) => new T.LatheGeometry(p.map(([a, b]) => new T.Vector2(a, b)), n);
  H.userData.or = false; g.material = H;
  if (j === 0) { add(L([[0, -0.17], [0.014, -0.165], [0.018, -0.1], [0.012, -0.02], [0.02, 0.03], [0, 0.035]]), H, 0, 0); add(L([[0.021, 0.02], [0.026, 0.05], [0.024, 0.06]]), M('#B08040', 0.8, 0.35), 0, 0); add(L([[0.022, 0.055], [0.04, 0.09], [0.043, 0.13], [0.026, 0.17], [0, 0.185]]), M('#D9C29A', 0, 1), 0, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, h = add(new T.CylinderGeometry(0.0012, 0.0012, 0.11, 4), M('#8E6E44', 0, 1), Math.cos(a) * 0.036, 0.115, Math.sin(a) * 0.036); h.rotation.set(Math.sin(a) * -0.1, 0, Math.cos(a) * 0.1); } }
  else if (j === 1) { add(L([[0, -0.17], [0.012, -0.165], [0.016, -0.08], [0.01, 0.0], [0, 0.0]]), H, 0, 0); add(new T.BoxGeometry(0.15, 0.06, 0.018), H, 0, 0.02); add(new T.BoxGeometry(0.152, 0.012, 0.022), M('#C9A86A', 0, 1), 0, 0.044); for (let i = 0; i < 26; i++) { const u = i / 25 - 0.5, h = add(new T.CylinderGeometry(0.0022, 0.001, 0.12, 4), M(i % 3 ? '#7A5636' : '#A8835A', 0, 1), u * 0.146, 0.108); h.rotation.z = -u * 0.12; } }
  else { add(L([[0, -0.17], [0.016, -0.165], [0.022, -0.09], [0.013, 0.0], [0.018, 0.05], [0, 0.05]]), H, 0, 0); add(L([[0.019, 0.035], [0.022, 0.07], [0.018, 0.09]]), M('#B08040', 0.85, 0.3), 0, 0); const c = new T.CatmullRomCurve3([new T.Vector3(0, 0.08, 0), new T.Vector3(0.004, 0.12, 0), new T.Vector3(0.03, 0.155, 0), new T.Vector3(0.062, 0.15, 0)]); const t = new T.TubeGeometry(c, 18, 0.017, 12); const P = t.attributes.position; add(t, M('#A8907E', 0, 0.12), 0, 0); add(new T.SphereGeometry(0.017, 12, 8), M('#A8907E', 0, 0.12), 0.062, 0.15); void P; }
  return g;
}
/** the gilder's cushion: a leather pad on its board, sewn round, and a little ledge of wood under it and the tools (w = the ledge's width; its left end under the cushion) */
export function gildCushion(T) {
  const g = new T.Group(), le = new T.MeshStandardMaterial({ color: '#8A5A3A', roughness: 0.85 }), wd = new T.MeshStandardMaterial({ color: '#7A5230', roughness: 0.8 }); le.userData.or = false;
  const b = new T.Mesh(new T.BoxGeometry(0.52, 0.38, 0.04), wd); b.position.z = -0.03; g.add(b);
  const s = new T.SphereGeometry(0.5, 36, 24), P = s.attributes.position, e = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.3); for (let i = 0; i < P.count; i++) P.setXYZ(i, e(P.getX(i) * 2) * 0.245, e(P.getY(i) * 2) * 0.175, P.getZ(i) * 0.1); s.computeVertexNormals(); const p = new T.Mesh(s, le); p.castShadow = true; g.add(p);
  const st = new T.MeshStandardMaterial({ color: '#D8B98A', roughness: 1 }), n = new T.BoxGeometry(0.014, 0.004, 0.004); for (let i = 0; i < 44; i++) { const u = i / 44 * 4, k = Math.floor(u), f = (u % 1) * 2 - 1, x = k === 0 ? f * 0.21 : k === 1 ? 0.225 : k === 2 ? -f * 0.21 : -0.225, y = k === 0 ? 0.155 : k === 1 ? -f * 0.14 : k === 2 ? -0.155 : f * 0.14, q = new T.Mesh(n, st); q.position.set(x, y, 0.03); if (k % 2) q.rotation.z = Math.PI / 2; g.add(q); }
  return g;
}
/** trodden soil seen from near: grains, clods and grit of many sizes (it tiles; pale, the material's colour tints it) */
export function soilTex(T) {
  if (cache.has('soil')) return cache.get('soil'); const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data, F = new Float32Array(S * S), F3 = new Float32Array(S * S);
  for (const [n, a, k] of [[6, 0.5, 1], [17, 0.42, 2], [40, 0.36, 3], [97, 0.2, 4], [233, 0.16, 5]]) { if (k === 4) F3.set(F);   // (the light is read from the clods alone: from the finest grain it drew hairs)
    const L = new Float32Array(n * n); for (let i = 0; i < n * n; i++) L[i] = rnd(i * 1.13 + k * 77) - 0.5; for (let y = 0; y < S; y++) { const v = y / S * n, j = v | 0, f = v - j, fy = f * f * (3 - 2 * f), j1 = (j + 1) % n; for (let x = 0; x < S; x++) { const u = x / S * n, i = u | 0, e = u - i, fx = e * e * (3 - 2 * e), i1 = (i + 1) % n; F[y * S + x] += a * ((L[j * n + i] * (1 - fx) + L[j * n + i1] * fx) * (1 - fy) + (L[j1 * n + i] * (1 - fx) + L[j1 * n + i1] * fx) * fy); } } }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = y * S + x, li = (F3[o] - F3[((y + S - 4) % S) * S + (x + S - 3) % S]) * 62, v = 196 + F[o] * 72 + li; d[o * 4] = v * 1.03; d[o * 4 + 1] = v; d[o * 4 + 2] = v * 0.95; d[o * 4 + 3] = 255; } g.putImageData(im, 0, 0);
  for (let i = 0; i < 900; i++) { const x = rnd(i + 0.31) * S, y = rnd(i + 0.77) * S, q = 0.7 + 3.2 * rnd(i + 0.13) ** 4; g.fillStyle = 'rgba(60,44,26,.5)'; g.beginPath(); g.ellipse(x + 1, y + 1.2, q * 1.2, q * 0.9, i, 0, 7); g.fill(); g.fillStyle = `rgb(${214 + 34 * rnd(i) | 0},${204 + 34 * rnd(i) | 0},${184 + 34 * rnd(i) | 0})`; g.beginPath(); g.ellipse(x, y, q * 1.1, q * 0.8, i, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; cache.set('soil', t); return t;
}
/** a round of real earth under a near work: soil, little stones and dry tufts, its edge fading into the wide ground. at(x, z) = the ground's height there (world), c = the ground's colour */
export function earthPatch(T, X0, Z0, R, at, c = '#C9A878') {
  const g = new T.Group(), n = 40, m = 12, P = [], U = [], C = [], I = [], q = new T.Color('#FFFFFF');
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const r = R * j / m, a = i / n * 6.283, x = X0 + Math.cos(a) * r, z = Z0 + Math.sin(a) * r, s = 0.9 + 0.12 * Math.sin(x * 1.3 + 2 * Math.sin(z * 0.9)); P.push(x, at(x, z) + 0.02, z); U.push(x / 6, z / 6); C.push(q.r * s, q.g * s, q.b * s, j > m - 5 ? (m - j) / 5 : 1); if (i < n && j < m) { const o = j * (n + 1) + i; I.push(o, o + 1, o + n + 1, o + 1, o + n + 2, o + n + 1); } }
  const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(P, 3)); e.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); e.setAttribute('color', new T.Float32BufferAttribute(C, 4)); e.setIndex(I); e.computeVertexNormals();
  const M = new T.MeshStandardMaterial({ color: c, map: soilTex(T), roughness: 1, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: T.DoubleSide }); M.userData.or = false; const w = new T.Mesh(e, M); w.receiveShadow = true; g.add(w);
  const st = new T.InstancedMesh(lump(1, 2, 1.8, 3), new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1, flatShading: !OR }), 70), o = new T.Object3D(); st.castShadow = st.receiveShadow = true;
  for (let i = 0; i < 70; i++) { const a = rnd(i + 0.7) * 6.283, r = R * 0.8 * Math.sqrt(rnd(i + 11.3)), s = 0.03 + 0.11 * Math.pow(rnd(i + 5.9), 3), x = X0 + Math.cos(a) * r, z = Z0 + Math.sin(a) * r; o.position.set(x, at(x, z) + s * 0.25, z); o.rotation.set(rnd(i) * 3, rnd(i + 2) * 6, 0); o.scale.set(s * 1.3, s * 0.7, s); o.updateMatrix(); st.setMatrixAt(i, o.matrix); st.setColorAt(i, q.set(['#C9B898', '#B3A07E', '#DACDB2'][i % 3])); } g.add(st);
  const bl = new T.InstancedMesh(new T.ConeGeometry(0.012, 0.26, 3), new T.MeshStandardMaterial({ color: '#8C8444', roughness: 1 }), 130); for (let i = 0; i < 130; i++) { const k = i / 13 | 0, a = rnd(k + 0.4) * 6.283, r = R * (0.35 + 0.42 * rnd(k + 8.8)), x = X0 + Math.cos(a) * r + (rnd(i + 0.1) - 0.5) * 0.22, z = Z0 + Math.sin(a) * r + (rnd(i + 0.2) - 0.5) * 0.22; o.position.set(x, at(x, z) + 0.1, z); o.rotation.set((rnd(i + 1) - 0.5) * 1.1, 0, (rnd(i + 3) - 0.5) * 1.1); o.scale.setScalar(0.7 + 0.6 * rnd(i + 4)); o.updateMatrix(); bl.setMatrixAt(i, o.matrix); } g.add(bl);
  return g;
}
/** the gilder's red clay as a brush lays it: long strokes over each other, thin at places so the pale ground breathes through (it tiles along the band) */
export function boleTex(T) {
  if (cache.has('bole')) return cache.get('bole'); const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#EFE3DC'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) { const y = rnd(i + 0.2) * H, x = rnd(i + 0.5) * W, l = 60 + 190 * rnd(i + 0.9), h = 1 + 9 * rnd(i + 1.3) ** 2, v = rnd(i + 2.1); g.fillStyle = v > 0.55 ? `rgba(120,46,30,${0.05 + 0.1 * rnd(i + 3)})` : `rgba(255,232,214,${0.06 + 0.13 * rnd(i + 4)})`; for (const d of [-W, 0, W]) { g.beginPath(); g.ellipse(x + d, y, l / 2, h, (rnd(i + 6) - 0.5) * 0.05, 0, 7); g.fill(); } }
  for (let i = 0; i < 260; i++) { const y = rnd(i + 20.2) * H, x = rnd(i + 20.5) * W, l = 30 + 120 * rnd(i + 20.9); g.strokeStyle = `rgba(90,30,18,${0.06 + 0.12 * rnd(i + 23)})`; g.lineWidth = 0.8; for (const d of [-W, 0, W]) { g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + d + l, y + (rnd(i + 25) - 0.5) * 5); g.stroke(); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; cache.set('bole', t); return t;
}
/** a high window seen from inside: the wall's thickness splays toward us, a stone lattice at its far end and the sky behind it. A panel w × h facing +z, with a hewn frame that stands a little out of the wall */
export function wallWindow(T, w, h, frame = '#C9B896') {
  const g = new T.Group(), k = 'win' + Math.round(w / h * 20); let t = cache.get(k);
  if (!t) {
    const H = 512, W = Math.max(64, Math.round(H * w / h)), c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), a = W * 0.22, b = W * 0.26, e = W * 0.4;   // side, top and sill reveals
    const quad = (p, f) => { q.fillStyle = f; q.beginPath(); p.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.closePath(); q.fill(); };
    const L = (x0, y0, x1, y1, A, B) => { const r = q.createLinearGradient(x0, y0, x1, y1); r.addColorStop(0, A); r.addColorStop(1, B); return r; };
    quad([[0, 0], [a, b], [a, H - e], [0, H]], L(0, 0, a, 0, '#8E7F66', '#D9C9A6')); quad([[W, 0], [W - a, b], [W - a, H - e], [W, H]], L(W, 0, W - a, 0, '#7A6C56', '#B8A888')); quad([[0, 0], [W, 0], [W - a, b], [a, b]], L(0, 0, 0, b, '#5E5342', '#9C8C6E')); quad([[0, H], [W, H], [W - a, H - e], [a, H - e]], L(0, H, 0, H - e, '#B7A684', '#FFF3D2'));
    q.fillStyle = L(0, b, 0, H - e, '#8FC0E8', '#E4F2FA'); q.fillRect(a, b, W - 2 * a, H - e - b);
    const nx = 3, ny = Math.max(4, Math.round((H - e - b) / ((W - 2 * a) / nx))), cw = (W - 2 * a) / nx, ch = (H - e - b) / ny; q.strokeStyle = '#A8987A'; q.lineWidth = cw * 0.24; q.lineCap = 'butt'; for (let i = 0; i <= nx; i++) { q.beginPath(); q.moveTo(a + i * cw, b); q.lineTo(a + i * cw, H - e); q.stroke(); } for (let j = 0; j <= ny; j++) { q.beginPath(); q.moveTo(a, b + j * ch); q.lineTo(W - a, b + j * ch); q.stroke(); }
    q.strokeStyle = 'rgba(255,248,226,.55)'; q.lineWidth = cw * 0.05; for (let i = 0; i <= nx; i++) { q.beginPath(); q.moveTo(a + i * cw - cw * 0.1, b); q.lineTo(a + i * cw - cw * 0.1, H - e); q.stroke(); }
    q.strokeStyle = 'rgba(60,48,32,.35)'; q.lineWidth = 2; for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) { q.beginPath(); q.moveTo(x, y); q.lineTo(x ? W - a : a, y ? H - e : b); q.stroke(); }
    t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; cache.set(k, t);
  }
  const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t })); p.position.z = 0.03; g.add(p);
  const m = new T.MeshStandardMaterial({ color: frame, roughness: 0.95 }), f = 0.45; for (const [bw, bh, x, y] of [[w + 2 * f, f, 0, h / 2 + f / 2], [w + 2 * f + 0.3, f, 0, -h / 2 - f / 2], [f, h, -w / 2 - f / 2, 0], [f, h, w / 2 + f / 2, 0]]) { const o = new T.Mesh(new T.BoxGeometry(bw, bh, 0.3), m); o.position.set(x, y, 0.12); o.castShadow = o.receiveShadow = true; g.add(o); }
  return g;
}

let MARB = null;
/** dressed white marble: soft clouds and thin grey veins that wander and fork; it repeats without a seam */
export function marbleTex(T) {
  if (MARB) return MARB; const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); let r = 77; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#FBFAF7'; g.fillRect(0, 0, N, N); const wrap = (f) => { for (const x of [-N, 0, N]) for (const y of [-N, 0, N]) { g.save(); g.translate(x, y); f(); g.restore(); } };
  for (let i = 0; i < 60; i++) { const x = R() * N, y = R() * N, q = 30 + 90 * R(), k = i % 3 ? '214,210,204' : '255,255,255', a = 0.16 + 0.14 * R(); wrap(() => { const u = g.createRadialGradient(x, y, 0, x, y, q); u.addColorStop(0, `rgba(${k},${a})`); u.addColorStop(1, `rgba(${k},0)`); g.fillStyle = u; g.fillRect(x - q, y - q, q * 2, q * 2); }); }
  const vein = (x, y, a, n, w, o) => { const P = [[x, y]], F = []; for (let i = 0; i < n; i++) { a += (R() - 0.5) * 0.34; x += Math.cos(a) * 11; y += Math.sin(a) * 11; P.push([x, y]); if (w > 1 && R() < 0.05) F.push([x, y, a + (R() < 0.5 ? 0.45 : -0.45)]); } wrap(() => { for (const [e, k] of [[w * 7, o * 0.16], [w * 3, o * 0.3], [w, o * 0.6]]) { g.strokeStyle = `rgba(126,124,128,${k})`; g.lineWidth = e; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach(([p, q], i) => g[i ? 'lineTo' : 'moveTo'](p, q)); g.stroke(); } }); for (const [p, q, b] of F) vein(p, q, b, 4 + 7 * R() | 0, w * 0.55, o * 0.8); };
  for (let i = 0; i < 7; i++) vein(R() * N, R() * N, 0.6 + (R() - 0.5) * 0.5, 26 + 26 * R() | 0, 1.1 + 1.1 * R(), 0.1 + 0.06 * R());
  MARB = new T.CanvasTexture(c); MARB.colorSpace = T.SRGBColorSpace; MARB.wrapS = MARB.wrapT = T.RepeatWrapping; MARB.anisotropy = 8; return MARB;
}

/** ── tzevet-10 ── (the bare cube at the champion's place, stages 10–12) a turned stone pillar's foot, 1.4 high, that the seal lies on */
export function sealFoot(T, x, y, z) {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#E3D9C2', roughness: 0.72, map: marbleTex(T) }); const b = stoneMesh(T, 1.3, 0.26, 1.3, 3, '#D3C7AC'); g.add(b);
  const c = new T.Mesh(new T.LatheGeometry([[0, 0.2], [0.58, 0.2], [0.63, 0.27], [0.6, 0.35], [0.5, 0.38], [0.47, 0.45], [0.53, 0.5], [0.53, 0.55], [0.42, 0.6], [0.4, 1.1], [0.45, 1.16], [0.44, 1.2], [0.52, 1.24], [0.57, 1.3], [0.57, 1.38], [0.54, 1.4], [0, 1.4]].map((p) => new T.Vector2(...p)), 40), m); c.castShadow = c.receiveShadow = true; g.add(c); g.position.set(x, y, z); return g;
}

/* ── bamai-2 ── A CURTAIN THAT HANGS: woven of the four kinds (Shekalim 8:5: tchelet, argaman, tola'at shani, shesh; 24 threads each), in
 * soft folds that deepen downward, on a wooden bar with rings. Its face looks to +x; w along z; the middle of the cloth at 0. */
export function hangingCurtain(T, w, h) {
  const g = new T.Group(), c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), K = ['#2B4C9B', '#6A2C78', '#A3272E', '#E9DFC8'];
  x.fillStyle = '#4A2A70'; x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 64; r++) for (let q = 0; q < 64; q++) { const up = (r + q) % 2; x.globalAlpha = 0.75 + 0.25 * (((r * 7 + q * 13) % 5) / 4); x.fillStyle = up ? K[(q >> 2) % 4] : K[((q >> 3) + 1) % 3]; x.fillRect(q * 4, r * 4, 3.6, 3.6); }
  x.globalAlpha = 1; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w / 0.9, h / 0.9); t.anisotropy = 8;
  const geo = new T.PlaneGeometry(w, h, 120, 24), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getY(i), d = 0.5 - v / h, f = Math.sin(u * 4.1 + Math.sin(u * 0.9) * 1.7); P.setXYZ(i, u * (0.97 + 0.03 * d), v + 0.05 * Math.cos(u * 4.1) * (1 - d), f * (0.12 + 0.2 * d) + 0.1 * Math.sin(u * 1.3 + d * 2)); }
  geo.computeVertexNormals(); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, roughness: 0.92, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; g.add(m);
  const hem = new T.MeshStandardMaterial({ color: '#D8A63C', metalness: 0.8, roughness: 0.4, side: T.DoubleSide });
  for (const [y0, hh] of [[-h / 2 + 0.3, 0.16], [-h / 2 + 0.62, 0.06]]) { const b = new T.PlaneGeometry(w, hh, 120, 1), Q = b.attributes.position, d = 0.5 - y0 / h; for (let i = 0; i < Q.count; i++) { const u = Q.getX(i); Q.setXYZ(i, u * (0.97 + 0.03 * d), Q.getY(i) + y0, Math.sin(u * 4.1 + Math.sin(u * 0.9) * 1.7) * (0.12 + 0.2 * d) + 0.1 * Math.sin(u * 1.3 + d * 2) + 0.025); } b.computeVertexNormals(); const q = new T.Mesh(b, hem); g.add(q); }
  const bar = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, w + 1.4, 12), new T.MeshStandardMaterial({ color: '#6A4A2C', roughness: 0.8 })); bar.rotation.z = Math.PI / 2; bar.position.y = h / 2 + 0.3; bar.castShadow = true; g.add(bar);
  for (let i = 0; i < Math.round(w * 1.4); i++) { const r = new T.Mesh(new T.TorusGeometry(0.2, 0.03, 6, 16), hem); r.position.set(-w / 2 + 0.3 + i * (w - 0.6) / (Math.round(w * 1.4) - 1), h / 2 + 0.2, 0); r.rotation.y = Math.PI / 2; g.add(r); }
  g.rotation.y = Math.PI / 2; return g;
}

/** ── bamai-2 ── a tall willow branch for the altar's side (Sukkah 4:5: eleven amot, its top bent one amah over the altar): its foot at y 0,
 *  it leans toward +x and bends at the top; the seed makes each one its own */
export function willowBranch(T, h, seed = 0) {
  // (yaron 25.12.2026: "the willow is huge". Its height is the Mishnah's, eleven amot (Sukkah 4:5); its leaves were half an arm long. A willow's leaf is a finger's length: a third of an amah here, very many, on thin hanging shoots.)
  const g = new T.Group(), R = (i) => { const v = Math.sin((i + seed * 17) * 91.7) * 43758.5; return v - Math.floor(v); }, S = (R(1) - 0.5) * 0.5, V = (...q) => new T.Vector3(...q);
  const C = new T.CatmullRomCurve3([V(0, 0, 0), V(0.01 * h, h * 0.35, S * 0.3), V(0.02 * h, h * 0.7, S), V(0.05 * h, h * 0.93, S * 0.8), V(0.05 * h + 1, h * 0.98, S * 0.6), V(0.05 * h + 1.6, h * 0.91, S * 0.5)]);
  const bark = new T.MeshStandardMaterial({ color: '#7E4A32', roughness: 0.85 }), shoot = new T.MeshStandardMaterial({ color: '#9A8A3E', roughness: 0.8 }), tube = (c, n, r, m) => { const b = new T.Mesh(new T.TubeGeometry(c, n, r, 6), m); b.castShadow = true; g.add(b); };
  tube(C, 28, 0.055, bark); const runs = [[C, 0.5, 1, 150]];
  for (let k = 0; k < 15; k++) { const u = 0.36 + 0.6 * (k / 15), p = C.getPoint(u), a = R(k + 200) * 6.283, l = 0.8 + 0.9 * R(k + 220), dx = Math.cos(a) * l * 0.5, dz = Math.sin(a) * l * 0.5, c = new T.CatmullRomCurve3([p, V(p.x + dx * 0.6, p.y + l * 0.42, p.z + dz * 0.6), V(p.x + dx, p.y + l * 0.5, p.z + dz), V(p.x + dx * 1.35, p.y + l * 0.12, p.z + dz * 1.35)]); tube(c, 9, 0.018, shoot); runs.push([c, 0.1, 1, 34]); }
  const lf = new T.PlaneGeometry(0.075, 0.36, 2, 3); lf.translate(0, -0.18, 0); { const P = lf.attributes.position; for (let i = 0; i < P.count; i++) { const v = -P.getY(i) / 0.36; P.setX(i, P.getX(i) * Math.sin(Math.PI * (0.1 + 0.88 * v)) * 1.1); P.setZ(i, 0.05 * v * v); } lf.computeVertexNormals(); }
  const n = runs.reduce((q, r) => q + r[3], 0), L = new T.InstancedMesh(lf, new T.MeshStandardMaterial({ color: '#7FA24A', roughness: 0.75, side: T.DoubleSide }), n), o = new T.Object3D(), c = new T.Color(); let i = 0;
  for (const [cv, a, b, m] of runs) for (let q = 0; q < m; q++, i++) { o.position.copy(cv.getPoint(a + (b - a) * (q / m))); o.rotation.set((R(i + 5) - 0.5) * 1.6, R(i + 60) * 6.283, (R(i + 9) - 0.5) * 1.6); o.scale.setScalar(0.75 + 0.5 * R(i + 33)); o.updateMatrix(); L.setMatrixAt(i, o.matrix); L.setColorAt(i, c.setHSL(0.21 + 0.05 * R(i + 71), 0.34 + 0.14 * R(i + 3), 0.5 + 0.35 * R(i + 13))); }
  L.castShadow = true; g.add(L); return g;
}

/** ── bamai-2 ── a closed hand on a thing (the palm at 0, the fingers over the top, toward +z; the wrist and a linen sleeve go down −y): side 1 right, −1 left */
export function gripHand(T, side = 1, s = 1, skin = '#B9835C') {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: skin, roughness: 0.75 }), n = new T.MeshStandardMaterial({ color: '#EFE8D8', roughness: 1, side: T.DoubleSide });
  const add = (q, k, x = 0, y = 0, z = 0) => { const o = new T.Mesh(q, k); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  { const p = new T.SphereGeometry(0.1, 18, 14); p.scale(1, 0.95, 0.55); add(p, m, 0, -0.02, -0.055); }
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.045, r = [0.021, 0.024, 0.023, 0.019][i], C = new T.CatmullRomCurve3([[x, 0.03, -0.075], [x, 0.09, -0.03], [x, 0.085, 0.045], [x * 0.95, 0.03, 0.07], [x * 0.9, -0.01, 0.045]].map((v) => new T.Vector3(...v))); add(new T.TubeGeometry(C, 14, r, 8), m); add(new T.SphereGeometry(r, 8, 6), m, x * 0.9, -0.01, 0.045); }
  { const C = new T.CatmullRomCurve3([[-side * 0.085, -0.04, -0.06], [-side * 0.12, 0, 0], [-side * 0.07, 0.01, 0.075], [-side * 0.02, 0.01, 0.085]].map((v) => new T.Vector3(...v))); add(new T.TubeGeometry(C, 12, 0.026, 8), m); add(new T.SphereGeometry(0.026, 8, 6), m, -side * 0.02, 0.01, 0.085); }
  { const w = new T.CylinderGeometry(0.055, 0.07, 0.2, 14); add(w, m, 0, -0.17, -0.06); const v = new T.CylinderGeometry(0.095, 0.15, 0.36, 18, 2, true); add(v, n, 0, -0.4, -0.07); }
  g.scale.setScalar(s); return g;
}
/** a raven, its beak toward +x, 1.1 long; its wings turn on g.userData.w1 / w-1 (rotation.x) */
export function ravenMesh(T) {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#15161C', roughness: 0.45, metalness: 0.15, side: T.DoubleSide }), add = (q, p = g) => { const o = new T.Mesh(q, m); o.castShadow = true; p.add(o); return o; };
  const L = new T.LatheGeometry([[0, -0.36], [0.06, -0.3], [0.13, -0.12], [0.145, 0.04], [0.11, 0.2], [0.075, 0.29], [0.088, 0.36], [0.07, 0.43], [0.028, 0.47], [0.018, 0.55], [0, 0.6]].map((p) => new T.Vector2(...p)), 16); L.rotateZ(-Math.PI / 2); add(L);
  const F = (P) => { const s = new T.Shape(); P.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); const q = new T.ShapeGeometry(s); q.rotateX(Math.PI / 2); return q; };
  add(F([[-0.28, -0.05], [-0.62, -0.13], [-0.7, 0], [-0.62, 0.13], [-0.28, 0.05]]));
  for (const s of [-1, 1]) { const w = new T.Group(); w.position.set(0.05, 0.05, s * 0.09); g.add(w); add(F([[0.17, 0], [0.2, s * 0.32], [0.1, s * 0.66], [-0.06, s * 0.88], [-0.09, s * 0.78], [-0.17, s * 0.8], [-0.18, s * 0.68], [-0.26, s * 0.66], [-0.24, s * 0.5], [-0.26, s * 0.2], [-0.2, 0]]), w); g.userData['w' + s] = w; }
  return g;
}
/** ── bamai-2 ── a rake for the ash: a shaft worn by hands, a bronze head with six teeth. set(head, grip): the head lies there, the shaft goes up
 *  through the grip; at(k, out) = a place on the shaft, k 0 (head) … 1 (its end) */
export function ashRake(T, L = 3.4) {
  const g = new T.Group(), w = new T.MeshStandardMaterial({ color: '#8E6A42', roughness: 0.8 }), b = new T.MeshStandardMaterial({ color: '#9A6B3A', roughness: 0.4, metalness: 0.8 });
  const C = new T.CatmullRomCurve3([[0, 0.05, 0], [0.03, L * 0.35, 0.02], [-0.02, L * 0.7, -0.02], [0, L, 0]].map((p) => new T.Vector3(...p))), s = new T.Mesh(new T.TubeGeometry(C, 20, 0.05, 8), w); g.add(s);
  const h = new T.Group(); g.add(h); const bar = new T.Mesh(new T.CapsuleGeometry(0.06, 1.0, 4, 10).rotateZ(Math.PI / 2), b); h.add(bar); for (let i = 0; i < 6; i++) { const t = new T.Mesh(new T.ConeGeometry(0.045, 0.32, 7), b); t.position.set((i - 2.5) * 0.19, -0.02, 0.15); t.rotation.x = Math.PI * 0.62; h.add(t); }
  g.traverse((o) => { o.castShadow = true; }); const d = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  g.userData.set = (a, c) => { g.position.copy(a); d.copy(c).sub(a).normalize(); g.quaternion.setFromUnitVectors(up, d); g.updateMatrixWorld(true); };
  g.userData.at = (k, out) => g.localToWorld(out.set(0, L * k, 0)); return g;
}

/** ── bamai-3 ── a wicker basket, h high: willow rods woven over and under, a plaited lip, open above; birds: two doves look over it */
let WICK = null;
function wickTex() {
  if (WICK) return WICK; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#4E361C'; g.fillRect(0, 0, 128, 128);
  for (let r = 0; r < 8; r++) for (let q = 0; q < 4; q++) { const x = q * 32 + (r % 2 ? 16 : 0), y = r * 16, a = g.createLinearGradient(0, y, 0, y + 15); a.addColorStop(0, '#8C6A3C'); a.addColorStop(0.4, '#C9A468'); a.addColorStop(1, '#6E4F29'); g.fillStyle = a; for (const d of [0, -128]) { g.beginPath(); g.ellipse(x + 16 + d, y + 7.5, 17, 6.6, 0, 0, 7); g.fill(); } }
  WICK = new THREE.CanvasTexture(c); WICK.wrapS = WICK.wrapT = THREE.RepeatWrapping; WICK.repeat.set(7, 1.6); WICK.colorSpace = THREE.SRGBColorSpace; return WICK;
}
export function wicker(h = 0.6, birds = false) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: wickTex(), bumpMap: wickTex(), bumpScale: 1.5, roughness: 0.95, side: THREE.DoubleSide }), rim = new THREE.MeshStandardMaterial({ color: '#A9824A', roughness: 0.95 }), P = [[0, 0.01], [0.52, 0], [0.62, 0.3], [0.7, 0.7], [0.74, 1]].map(([x, y]) => new THREE.Vector2(x * h, y * h));
  const b = new THREE.Mesh(new THREE.LatheGeometry(P, 28), m); b.castShadow = b.receiveShadow = true; g.add(b); for (const s of [0, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.74 * h, 0.045 * h, 7, 30), rim); t.rotation.x = Math.PI / 2 + (s ? 0.05 : -0.05); t.position.y = h; g.add(t); }
  if (birds) for (const s of [-1, 1]) {
    const q = new THREE.Group(), f = new THREE.MeshStandardMaterial({ color: s < 0 ? '#EDEAE4' : '#B9AFA8', roughness: 0.85 }), dk = new THREE.MeshStandardMaterial({ color: '#2A211C', roughness: 0.5 }), be = new THREE.MeshStandardMaterial({ color: '#B4745C', roughness: 0.6 }), o = (geo, mt, x, y, z) => { const e = new THREE.Mesh(geo, mt); e.position.set(x, y, z); e.castShadow = true; q.add(e); return e; };
    o(new THREE.SphereGeometry(0.17, 14, 10).scale(0.85, 0.85, 1.35), f, 0, 0, 0); o(new THREE.CylinderGeometry(0.055, 0.1, 0.2, 10), f, 0, 0.14, 0.15).rotation.x = 0.25; o(new THREE.SphereGeometry(0.078, 12, 9), f, 0, 0.26, 0.19); o(new THREE.ConeGeometry(0.022, 0.08, 6), be, 0, 0.25, 0.28).rotation.x = Math.PI / 2; for (const e of [-1, 1]) o(new THREE.SphereGeometry(0.014, 6, 5), dk, e * 0.068, 0.275, 0.215);
    q.position.set(s * 0.19 * h / 0.6, h * 0.86, 0); q.rotation.y = s * 0.5; q.name = 'dove'; g.add(q);
  }
  return g;
}
