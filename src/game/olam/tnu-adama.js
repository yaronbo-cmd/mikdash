/* ── tzevet-10 (24.12.2026) ── olam/tnu-adama.js — the strip of earth where the night's channel is dug (Yoma 37a, the laver's water): real soil on its canvas,
 * an edge that runs out unevenly, half-sunk field stones and a hollow wooden trough in place of flat plates. */
import { soilTex, stoneMesh, woodMat } from './tnu-props.js';
const rnd = (s) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export function soilOver(T, g, w, h) { const im = soilTex(T).image, z = Math.min(w, h) * 0.62; g.save(); g.fillStyle = '#8E6C48'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'multiply'; for (let x = 0; x < w; x += z) for (let y = 0; y < h; y += z) g.drawImage(im, x, y, z + 1, z + 1); g.restore(); }
/** the edge eaten in and out (what is outside becomes the paving) */
export function ragged(g, w, h) {
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const bite = (x, y, i) => { const r = 3 + 9 * rnd(i) ** 2; g.beginPath(); for (let k = 0; k < 9; k++) { const a = k * 0.7, q = r * (0.7 + 0.5 * rnd(i * 3 + k)); g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
  let i = 1; for (let x = 0; x <= w; x += 5) { bite(x + 4 * rnd(i), 0, i++); bite(x + 4 * rnd(i), h, i++); } for (let y = 0; y <= h; y += 5) { bite(0, y + 4 * rnd(i), i++); bite(w, y + 4 * rnd(i), i++); } g.restore();
}
/** b = [x0, z0, x1, z1] filled with sunk field stones */
export function fieldStones(T, root, b, F) {
  const w = b[2] - b[0], d = b[3] - b[1], nx = Math.max(1, Math.round(w / 1.5)), nz = Math.max(1, Math.round(d / 1.2)); let k = Math.round(b[0] * 7 + b[1] * 3);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { k++; const m = stoneMesh(T, w / nx * (0.98 + 0.12 * rnd(k)), 0.42 + 0.26 * rnd(k + 2), d / nz * (0.96 + 0.12 * rnd(k + 5)), k, ['#A89E8C', '#968C7A', '#B4A994', '#8C8374'][Math.floor(rnd(k + 9) * 4)]); m.position.set(b[0] + w * (i + 0.5) / nx, F - 0.12, b[1] + d * (j + 0.5) / nz); m.rotation.y = 0.24 * (rnd(k + 3) - 0.5); root.add(m); }
}
/** a hollowed wooden trough inside b */
export function troughOf(T, root, b, F) {
  const w = b[2] - b[0], d = b[3] - b[1], m = woodMat(T, 1), put = (a, h, c, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(a, h, c), m); o.position.set((b[0] + b[2]) / 2 + x, F + y, (b[1] + b[3]) / 2 + z); o.castShadow = o.receiveShadow = true; root.add(o); };
  put(w, 0.1, d, 0, 0.1, 0); for (const s of [-1, 1]) { put(w, 0.36, 0.09, 0, 0.27, s * (d / 2 - 0.045)); put(0.09, 0.4, d, s * (w / 2 - 0.045), 0.28, 0); put(0.16, 0.12, d * 1.1, s * w * 0.32, 0.03, 0); }
}
