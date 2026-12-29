/* ── maavar (29.12.2026) ── look/korot.js — THE FIVE BEAMS OVER THE ULAM'S OPENING (Middot 3:7), carved and painted. ירון 29.12: "הפסים האלה לא מעוטרים."
 * The Rambam on this mishnah: fine forms and shapes were carved in them; the Bartenura: "painted and moulded" (מצוירות ומכוירות). WHICH shapes the sources
 * do not say: here each beam has its own, from the ornament of Jerusalem in those days (the six-petalled rosette, the plait, the vine, the key, the fan
 * of leaves): המחשה. Each is one tile, 4 : 1, drawn twice: as a height (→ the light on the carving) and as paint. ?korot=0 = the old bands.
 *   korahMat(i) → the material of beam i (0 = the lowest); one, shared, never disposed. */
import * as THREE from 'three';
export const KOROT = (() => { try { return !/[?&#]korot=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
const W = 1024, H = 256, O = '#E3AE4C', CR = '#F2E4C2', RED = '#8E2B1C', BLUE = '#1F4E74', GREEN = '#2E6242', TAU = Math.PI * 2;
const LAY = [[RED, 6], [BLUE, 6], [GREEN, 7], [RED, 7], [BLUE, 8]], MATS = [];   // (the ground's colour; how many tiles along the beam: 22 … 30 amot)

/** p(colour, height, path): the shape in the paint and in the height, and again a whole tile to each side, so that the tiles join */
function draw(i, p) {
  const c = H / 2, disc = (x, y, r) => (g) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }, leaf = (x, y, a, l, w) => (g) => { const s = Math.sin(a), k = Math.cos(a), P = (u, v) => [x + k * u - s * v, y + s * u + k * v]; g.moveTo(...P(0, 0)); g.bezierCurveTo(...P(l * 0.3, w), ...P(l * 0.75, w), ...P(l, 0)); g.bezierCurveTo(...P(l * 0.75, -w), ...P(l * 0.3, -w), ...P(0, 0)); };
  // the two mouldings and their row of beads, on every beam
  for (const y of [0, H - 34]) { p(O, 0.55, (g) => g.rect(-2, y + (y ? 24 : 0), W + 4, 10)); for (let k = 0; k < 32; k++) p(k % 4 ? CR : RED, 0.75, (g) => { g.moveTo(k * 32 + 28, y + (y ? 12 : 22)); g.ellipse(k * 32 + 16, y + (y ? 12 : 22), 12, 8, 0, 0, TAU); }); }
  if (i === 0) for (let k = 0; k < 4; k++) { const x = 128 + k * 256;
    p(O, 0.6, (g) => { disc(x, c, 82)(g); disc(x, c, 71)(g); }, 0, 'evenodd'); for (let j = 0; j < 6; j++) { p(CR, 0.95, leaf(x, c, j * TAU / 6 - TAU / 4, 68, 21)); p('#C9722E', 0.5, leaf(x + 26 * Math.cos((j + 0.5) * TAU / 6 - TAU / 4), c + 26 * Math.sin((j + 0.5) * TAU / 6 - TAU / 4), (j + 0.5) * TAU / 6 - TAU / 4, 42, 9)); } p(O, 1, disc(x, c, 13));
    for (const s of [-1, 1]) { p(O, 0.8, leaf(x + 128, c, s * TAU / 4, 74, 22)); p(CR, 0.7, leaf(x + 128, c, s * TAU / 4 + 0.85, 44, 11)); p(CR, 0.7, leaf(x + 128, c, s * TAU / 4 - 0.85, 44, 11)); } p(RED, 1, disc(x + 128, c, 11)); }
  if (i === 1) { const st = (s, x0, x1) => (g) => { for (let x = x0; x <= x1; x += 4) { const y = c + s * 50 * Math.sin(x / W * TAU * 4); x === x0 ? g.moveTo(x, y) : g.lineTo(x, y); } };
    const band = (s, a, b) => { p('#3B1D10', 0.1, st(s, a, b), 50); p(s > 0 ? O : CR, 0.85, st(s, a, b), 38); p(s > 0 ? '#B9772B' : '#CDB98A', 0.6, st(s, a, b), 7); }; band(1, -40, W + 40); band(-1, -40, W + 40); for (let k = 0; k < 8; k += 2) band(1, k * 128 - 42, k * 128 + 42);
    for (let k = 0; k < 8; k++) { const x = 64 + k * 128; p(RED, 0.95, disc(x, c, 15)); p(O, 1, disc(x, c, 7)); for (const s of [-1, 1]) p(CR, 0.7, leaf(x + 64, c + s * 82, -s * TAU / 4, 34, 13)); } }
  if (i === 2) { const y = (x) => c + 34 * Math.sin(x / W * TAU * 2); p('#7A4A1E', 0.6, (g) => { for (let x = -40; x <= W + 40; x += 6) x < -36 ? g.moveTo(x, y(x)) : g.lineTo(x, y(x)); }, 12);
    for (let k = 0; k < 4; k++) { const x = 128 + k * 256, s = k % 2 ? -1 : 1, gx = x, gy = c - s * 22;   // (a bunch in each bend, a leaf over against it)
      if (s > 0) for (const [a, l, w] of [[0, 78, 21], [0.7, 66, 18], [-0.7, 66, 18], [1.45, 46, 14], [-1.45, 46, 14]]) p(O, 0.85, leaf(gx, y(gx) - 12, -TAU / 4 + a, l, w));   // (a bunch hangs; where the stem is low, a great leaf stands)
      else for (let r = 0; r < 5; r++) for (let j = 0; j < 5 - r; j++) p(r % 2 ? '#B65A86' : '#8E3A6C', 1, disc(gx + (j - (4 - r) / 2) * 21, gy - s * (r * 17 - 14), 11.5));
      const lx = x + 128, ly = y(lx) ; for (const d of [-1, 1]) { const yy = ly + d * 30; for (const [a, l, w] of [[0, 52, 15], [0.75, 44, 13], [-0.75, 44, 13], [1.5, 32, 10], [-1.5, 32, 10]]) p(d > 0 ? O : CR, 0.85, leaf(lx, yy - d * 8, d * TAU / 4 + a, l, w)); p('#7A4A1E', 0.9, disc(lx, yy - d * 8, 6)); }
      p(O, 0.6, (g) => { g.moveTo(x + 62, y(x + 62)); g.bezierCurveTo(x + 40, c + s * 70, x + 86, c + s * 92, x + 84, c + s * 62); g.bezierCurveTo(x + 82, c + s * 44, x + 64, c + s * 52, x + 70, c + s * 66); }, 6); } }
  if (i === 3) for (let k = 0; k < 6; k++) { const s = W / 6, x = k * s, a = 46, b = H - 46, q = (b - a) / 6.4; p(O, 0.8, (g) => { g.moveTo(x - 9, b - 9); g.lineTo(x + 16, b - 9); g.lineTo(x + 16, a + 9); g.lineTo(x + s - 30, a + 9); g.lineTo(x + s - 30, b - 9 - q * 1.55); g.lineTo(x + 16 + q * 1.75, b - 9 - q * 1.55); g.lineTo(x + 16 + q * 1.75, a + 9 + q * 1.75); g.lineTo(x + s - 30 - q * 1.7, a + 9 + q * 1.75); }, 15); p(O, 0.8, (g) => { g.moveTo(x + 16, b - 9); g.lineTo(x + s + 9, b - 9); }, 15); p(CR, 0.95, disc(x + s - 7, c - 14, 9)); }
  if (i === 4) for (let k = 0; k < 4; k++) { const x = 128 + k * 256, b = H - 56; p(CR, 0.6, (g) => { g.ellipse(x, b, 94, 132, 0, Math.PI, TAU); }, 10); for (let j = -4; j <= 4; j++) p(j % 2 ? CR : O, 0.9, leaf(x, b, -TAU / 4 + j * 0.34, (126 - Math.abs(j) * 13 - (j % 2 ? 0 : 6)) * 1.24, 15)); p(RED, 1, disc(x, b, 17)); p(O, 1, disc(x, b, 8));
    for (const a of [-0.42, 0, 0.42]) p(a ? '#C8553A' : O, 0.8, leaf(x + 128, b + 14, -TAU / 4 + a, 142, 17)); for (const s of [-1, 1]) { p(O, 0.7, (g) => { g.arc(x + 128 + s * 26, b - 2, 17, 0, TAU * 0.8); }, 7); } p(CR, 0.9, disc(x + 128, b + 8, 10)); }
}
function make(i) {
  const cv = () => { const o = document.createElement('canvas'); o.width = W; o.height = H; return o; }, C = cv(), Z = cv(), g = C.getContext('2d'), z = Z.getContext('2d', { willReadFrequently: true });
  let s = 77 + i; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // the oak itself, and the paint of the ground laid on it thin enough for the grain to show
  g.fillStyle = '#7A4B26'; g.fillRect(0, 0, W, H); z.fillStyle = '#000'; z.fillRect(0, 0, W, H); g.fillStyle = LAY[i][0]; g.globalAlpha = 0.9; g.fillRect(0, 34, W, H - 68); g.globalAlpha = 1;
  draw(i, (col, h, path, lw = 0, rule = 'nonzero') => { for (const dx of [-W, 0, W]) for (const [t, q] of [[g, 0], [z, 1]]) { t.save(); t.translate(dx, 0); t.lineJoin = 'miter'; t.lineCap = 'butt'; t.beginPath(); path(t); const v = Math.round(h * 255); t.fillStyle = t.strokeStyle = q ? `rgb(${v},${v},${v})` : col; if (lw) { t.lineWidth = lw; t.stroke(); } else t.fill(rule); t.restore(); } });
  // the height: the shapes' edges rounded, wide and fine together (the tile's ends joined)
  const zi = z.getImageData(0, 0, W, H).data, soft = (src, r) => { let a = src; for (let pass = 0; pass < 2; pass++) { const b = new Float32Array(W * H), d = new Float32Array(W * H), n = 2 * r + 1; for (let y = 0; y < H; y++) { let q = 0; for (let x = -r; x <= r; x++) q += a[y * W + ((x + W) % W)]; for (let x = 0; x < W; x++) { b[y * W + x] = q / n; q += a[y * W + ((x + r + 1) % W)] - a[y * W + ((x - r + W) % W)]; } }
    for (let x = 0; x < W; x++) { let q = 0; const at = (y) => b[Math.max(0, Math.min(H - 1, y)) * W + x]; for (let y = -r; y <= r; y++) q += at(y); for (let y = 0; y < H; y++) { d[y * W + x] = q / n; q += at(y + r + 1) - at(y - r); } } a = d; } return a; };
  const h0 = new Float32Array(W * H); for (let k = 0; k < W * H; k++) h0[k] = zi[k * 4] / 255; const a = soft(h0, 2), b = soft(h0, 6), hh = new Float32Array(W * H), col = [], row = []; for (let y = 0; y < H; y++) row.push(rnd() - 0.5); for (let x = 0; x < W; x++) col.push(0);
  for (let k = 0; k < W * H; k++) hh[k] = a[k] * 0.45 + b[k] * 0.55;
  // the paint takes the shade of the carving: dark in the cut round a shape, bright on its back, and worn a little along the grain
  const im = g.getImageData(0, 0, W, H), D = im.data, N = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x, q = Math.max(-1, Math.min(1, (h0[k] - b[k]) * 1.5)), gr = 1 + 0.10 * row[(y + Math.round(5 * Math.sin(x / W * TAU * 2 + y * 0.03)) + H) % H] + 0.05 * (rnd() - 0.5), m = (0.80 + 0.34 * Math.max(0, q) - 0.62 * Math.max(0, -q) * 1.2 + 0.12 * hh[k]) * gr; for (let c = 0; c < 3; c++) D[k * 4 + c] *= Math.max(0.16, m);
    const nx = (hh[y * W + ((x + W - 1) % W)] - hh[y * W + ((x + 1) % W)]) * 7, ny = (hh[Math.min(H - 1, y + 1) * W + x] - hh[Math.max(0, y - 1) * W + x]) * 7, l = Math.hypot(nx, ny, 1); N[k * 4] = (nx / l * 0.5 + 0.5) * 255; N[k * 4 + 1] = (ny / l * 0.5 + 0.5) * 255; N[k * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; N[k * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); const tex = (o) => { o.wrapS = THREE.RepeatWrapping; o.repeat.set(LAY[i][1], 1); o.anisotropy = 8; o.generateMipmaps = true; o.minFilter = THREE.LinearMipmapLinearFilter; o.magFilter = THREE.LinearFilter; o.needsUpdate = true; return o; };
  const map = tex(new THREE.CanvasTexture(C)); map.colorSpace = THREE.SRGBColorSpace; const nm = tex(new THREE.DataTexture(N, W, H)); nm.flipY = true;
  const m = new THREE.MeshStandardMaterial({ map, normalMap: nm, roughness: 0.62, metalness: 0 }); m.normalScale.set(1.1, 1.1); m.name = 'korah-' + (i + 1); m.userData.canvas = C; return m;
}
export const korahMat = (i) => MATS[i] || (MATS[i] = make(i));
