/* ── tzevet-8 ── the stations' small things as they are, in place of grey boxes and brown plates: a table on its legs, a bed of beams the
 * logs lie on, one soft heap of ash that is raked and grows, a charred log, a pan, a mound of flour, a flame with a heart, a vessels' stand. */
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
  m.userData.sync = (at) => { B = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), h = H(at, x / c + (G - 1) / 2, z / c + (G - 1) / 2), r = rnd(i % 911); const e9 = Math.max(0, Math.min(1, (W / 2 - Math.max(Math.abs(x), Math.abs(z)) * 0.3 - Math.hypot(x, z) * 0.6 - W * (0.045 * Math.sin(Math.atan2(z, x) * 9 + 1) + 0.03 * Math.sin(Math.atan2(z, x) * 23))) / (W * 0.09)));   /* (the foot of the heap runs out in an uneven line, not in a square) */ B[i] = h < 0.03 || e9 <= 0 ? -0.05 : h * k * e9 + 0.05 * Math.min(1, h) * (Math.sin(x * 6.1 + z * 2.3) * Math.cos(z * 5.3 - x) + (r - 0.5) * 0.8); q.copy(lo).lerp(hi, Math.min(1, 0.25 + h * 0.3 + 0.3 * r)); if (r > 0.985) q.set('#3A332E'); C[i * 3] = q.r; C[i * 3 + 1] = q.g; C[i * 3 + 2] = q.b; } g.attributes.color.needsUpdate = true; if (!A) { A = B; B = null; lay(); } };
  m.userData.tick = (dt) => { if (!A || !B) return; const f = Math.min(1, dt * 7); let d = 0; for (let i = 0; i < A.length; i++) { const e = B[i] - A[i]; A[i] += e * f; d = Math.max(d, Math.abs(e)); } if (d < 0.004) { A = B; B = null; } lay(); };   // (the ash slides to its new shape, it does not jump)
  return m;
}
/** a flame: an outer body and a bright heart, 1 high from its foot */
export function flameMesh(T, r = 0.24, h = 0.8) { const g = new T.Group(), P = (a) => [[0, 0], [0.55, 0.06], [0.95, 0.22], [1, 0.36], [0.78, 0.56], [0.42, 0.78], [0.14, 0.93], [0, 1]].map(([x, y]) => new T.Vector2(x * r * a, y * h * a)), o = new T.Mesh(new T.LatheGeometry(P(1), 16), new T.MeshBasicMaterial({ color: '#FF8A2A', transparent: true, opacity: 0.72, depthWrite: false })), i = new T.Mesh(new T.LatheGeometry(P(0.62), 14), new T.MeshBasicMaterial({ color: '#FFF0A8' })); i.position.y = h * 0.04; g.add(i, o); return g; }
/** a linen bundle tied at its head */
export function bundleMesh(T, w, h, d, c) { const g = new T.SphereGeometry(0.5, 26, 18), P = g.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i) * 2, y = P.getY(i) * 2, z = P.getZ(i) * 2; const a = Math.atan2(z, x), f = 1 + 0.07 * Math.sin(a * 9 + y * 3) + 0.04 * Math.sin(a * 17); const e = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.72); x = e(x) * f; z = e(z) * f; y = y < 0 ? Math.max(-0.8, e(y)) : e(y) + 0.28 * Math.max(0, 1 - Math.hypot(x, z) * 2.6); P.setXYZ(i, x * w / 2, y * h / 2, z * d / 2); } g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.95, emissive: '#FFFFFF', emissiveIntensity: 0 })); m.castShadow = true; return m; }
/** lumps of coal in one body, w wide (its foot at 0) */
export function lumps(T, w, s = 1, n = 22) { const P = [], v = new T.Vector3(); let r = s * 7919 + 13; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const q = new T.IcosahedronGeometry(w * (0.1 + R() * 0.1), 0), a = q.attributes.position, x = (R() + R() - 1) * w * 0.5, z = (R() + R() - 1) * w * 0.5, y = w * (0.07 + 0.2 * Math.max(0, 1 - Math.hypot(x, z) * 2 / w) * R()), k = 0.6 + R() * 0.5; for (let j = 0; j < a.count; j++) { v.fromBufferAttribute(a, j); P.push(v.x + x, v.y * k + y, v.z + z); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; }
/** ── tzevet-10 ── coals that glow from inside: char and a breath of ash on their backs, the fire in the cracks between them (one flat orange looked like foam) */
export function coalLook(m) {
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
export const earthMat = (T, c, rx = 1, ry = 1, o = {}) => { const t = earthTex(T).clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ color: c, map: t, roughness: 1, ...o }); };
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
