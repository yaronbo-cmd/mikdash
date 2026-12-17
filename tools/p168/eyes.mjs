// ── m168c ── find each Meshy figure's painted eyes in its colour map (for the blink): the head-bone, front-facing
// triangles are drawn in UV space as a mask; inside it the sclera (bright, unsaturated) and iris (dark) pixels are
// grouped; each group's box (padded) is one eye. Writes assets/dmuyot/eyes.json { id: [[u0,v0,u1,v1], …] } + PNG proofs.
import fs from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const DIR = 'assets/dmuyot', OUT = process.argv[2] || '/tmp/eyes';
fs.mkdirSync(OUT, { recursive: true });
const res = {}, skins = {}, eyes3 = {};
const ALL = fs.readdirSync(DIR).filter((x) => x.endsWith('.glb')).sort();
const base = (x) => x.replace(/-v\d+\.glb$/, '.glb'), ver = (x) => +((x.match(/-v(\d+)\.glb$/) || [0, 0])[1]);
// the game's file for each figure is its newest version (files.js imports it): the older ones are skipped
const NEW = ALL.filter((x) => !ALL.some((y) => y !== x && base(y) === base(x) && ver(y) > ver(x)));
for (const f of NEW) {
  const doc = await io.read(DIR + '/' + f); const root = doc.getRoot();
  const skin = root.listSkins()[0]; const joints = skin.listJoints();
  const headJ = joints.findIndex((j) => /Head$/.test(j.getName()) && !/Top/.test(j.getName()));
  const tex = root.listTextures()[0];
  const { data, info } = await sharp(Buffer.from(tex.getImage())).raw().ensureAlpha().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, mask = new Uint8Array(W * H), faceTris = [];
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) {
    const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), UV = p.getAttribute('TEXCOORD_0'), J = p.getAttribute('JOINTS_0'), Wt = p.getAttribute('WEIGHTS_0'), I = p.getIndices();
    if (!UV || !J) continue;
    const n = I ? I.getCount() : P.getCount(), a = [], b = [], c = [], w = [];
    const tri = (k) => (I ? I.getScalar(k) : k);
    for (let t = 0; t < n; t += 3) {
      const vs = [tri(t), tri(t + 1), tri(t + 2)];
      let ok = true;
      for (const v of vs) { J.getElement(v, a); Wt.getElement(v, w); let best = 0; for (let k = 1; k < 4; k++) if (w[k] > w[best]) best = k; if (a[best] !== headJ) ok = false; N.getElement(v, b); if (b[2] < 0.35) ok = false; }
      if (!ok) continue;
      const uv = vs.map((v) => { UV.getElement(v, c); return [c[0] * W, c[1] * H]; });
      faceTris.push({ uv: [(uv[0][0] + uv[1][0] + uv[2][0]) / 3, (uv[0][1] + uv[1][1] + uv[2][1]) / 3], uvs: uv, pos: vs.map((v) => P.getElement(v, [])) });
      const x0 = Math.max(0, Math.floor(Math.min(...uv.map((q) => q[0])))), x1 = Math.min(W - 1, Math.ceil(Math.max(...uv.map((q) => q[0]))));
      const y0 = Math.max(0, Math.floor(Math.min(...uv.map((q) => q[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...uv.map((q) => q[1]))));
      const [A, B, C] = uv, d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
      if (Math.abs(d) < 1e-9) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const l1 = ((B[1] - C[1]) * (x + 0.5 - C[0]) + (C[0] - B[0]) * (y + 0.5 - C[1])) / d, l2 = ((C[1] - A[1]) * (x + 0.5 - C[0]) + (A[0] - C[0]) * (y + 0.5 - C[1])) / d;
        if (l1 >= -0.02 && l2 >= -0.02 && 1 - l1 - l2 >= -0.02) mask[y * W + x] = 1;
      }
    }
  }
  // sclera: bright and unsaturated, inside the face mask
  const scl = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) if (mask[i]) { const r = data[i * 4], g = data[i * 4 + 1], bb = data[i * 4 + 2], mx = Math.max(r, g, bb), mn = Math.min(r, g, bb); if (mx > 175 && (mx - mn) / mx < 0.22) scl[i] = 1; }
  // groups (4-connected), keep those with a dark pixel (iris/pupil) within 6 px
  const seen = new Int32Array(W * H).fill(-1), boxes = [];
  for (let i = 0; i < W * H; i++) if (scl[i] && seen[i] < 0) {
    const q = [i]; seen[i] = boxes.length; let x0 = W, y0 = H, x1 = 0, y1 = 0, cnt = 0;
    while (q.length) { const j = q.pop(), x = j % W, y = (j / W) | 0; cnt++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (const k of [j - 1, j + 1, j - W, j + W]) if (k >= 0 && k < W * H && scl[k] && seen[k] < 0) { seen[k] = boxes.length; q.push(k); } }
    let dark = 0;
    for (let y = Math.max(0, y0 - 6); y <= Math.min(H - 1, y1 + 6); y++) for (let x = Math.max(0, x0 - 6); x <= Math.min(W - 1, x1 + 6); x++) { const k = (y * W + x) * 4; if (data[k] + data[k + 1] + data[k + 2] < 200) dark++; }
    let skin = 0, tot = 0;   // the ring around it should be skin (warm: r > g > b, r − b > 45)
    for (let y = Math.max(0, y0 - 6); y <= Math.min(H - 1, y1 + 6); y++) for (let x = Math.max(0, x0 - 6); x <= Math.min(W - 1, x1 + 6); x++) {
      if (x >= x0 && x <= x1 && y >= y0 && y <= y1) continue; const k = (y * W + x) * 4; tot++;
      if (data[k] > data[k + 1] && data[k + 1] > data[k + 2] && data[k] - data[k + 2] > 45 && data[k] > 120) skin++; }
    boxes.push({ x0, y0, x1, y1, cnt, dark, skin: skin / Math.max(1, tot) });
  }
  let eyes = boxes.filter((e) => e.cnt >= 3 && e.cnt < 160 && e.dark >= 3 && e.skin > 0.3 && (e.x1 - e.x0) < 40 && (e.y1 - e.y0) < 30).sort((p, q) => q.dark * q.skin - p.dark * p.skin).slice(0, 2);
  if (false) eyes = boxes.filter((e) => e.cnt >= 2 && e.cnt < 300 && e.dark >= 1 && e.skin > 0.12 && (e.x1 - e.x0) < 50 && (e.y1 - e.y0) < 40).sort((p, q) => q.dark * q.skin - p.dark * p.skin).slice(0, 2);   // a looser second look
  const id = f.replace(/^\d+[a-z]?-/, '').replace(/-v\d+\.glb$/, '').replace('.glb', '');
  // the skin round the eyes (median of the rings' warm pixels): the lid's colour
  const sk = [[], [], []];
  for (const e of eyes) for (let y = Math.max(0, e.y0 - 8); y <= Math.min(H - 1, e.y1 + 8); y++) for (let x = Math.max(0, e.x0 - 8); x <= Math.min(W - 1, e.x1 + 8); x++) {
    if (x >= e.x0 - 1 && x <= e.x1 + 1 && y >= e.y0 - 1 && y <= e.y1 + 1) continue; const k = (y * W + x) * 4;
    if (data[k] > data[k + 1] && data[k + 1] > data[k + 2] && data[k] - data[k + 2] > 45 && data[k] > 120) for (let c = 0; c < 3; c++) sk[c].push(data[k + c]); }
  const med = (a) => (a.length ? a.sort((p, q) => p - q)[a.length >> 1] : 200);
  skins[id] = [med(sk[0]), med(sk[1]), med(sk[2])];
  // ── the eyes in 3D (bind space of the mesh): the face triangles touching an eye box; split left/right; ellipsoid per eye.
  // The shader works on these, so an eye painted over several UV islands still shuts whole.
  const inBox = (q, e) => q[0] >= e.x0 - 2 && q[0] <= e.x1 + 2 && q[1] >= e.y0 - 2 && q[1] <= e.y1 + 2;
  const pts = [];
  for (const t of faceTris) if (eyes.some((e) => t.uvs.some((q) => inBox(q, e)) || inBox(t.uv, e))) for (const p3 of t.pos) pts.push(p3);
  const e3 = [];
  if (pts.length >= 3) {   // the two eyes mirror each other about x = 0: work on |x|, keep the points near the median, mirror back
    const med = (a) => { const q = [...a].sort((u, v) => u - v); return q[q.length >> 1]; };
    const A = pts.map((p3) => [Math.abs(p3[0]), p3[1], p3[2]]);
    const m = [0, 1, 2].map((k) => med(A.map((p3) => p3[k])));
    const K = A.filter((p3) => Math.abs(p3[1] - m[1]) < 0.06 && Math.abs(p3[0] - m[0]) < 0.07 && Math.abs(p3[2] - m[2]) < 0.07);
    if (K.length >= 3 && m[0] > 0.02) {
      const c = [0, 1, 2].map((k) => med(K.map((p3) => p3[k])));
      const sp = (k) => { const q = K.map((p3) => Math.abs(p3[k] - c[k])).sort((u, v) => u - v); return q[Math.floor(q.length * 0.85)] || 0.03; };
      const r = [Math.min(0.06, Math.max(0.04, sp(0) * 1.3)), Math.min(0.05, Math.max(0.028, sp(1) * 1.3)), 0.04];
      for (const sgn of [-1, 1]) e3.push([+(sgn * c[0]).toFixed(4), +c[1].toFixed(4), +c[2].toFixed(4), ...r.map((v) => +v.toFixed(4))]);
    }
  }
  // checked on the faces (tools/p168/faces17.cjs, BL=2 shows the ellipsoids): one figure's centre sits too far out
  const FIX = { 'naar-zakan-kehuna': { x: 0.084, rx: 0.05 } };
  if (FIX[id] && e3.length === 2) { e3[0][0] = -FIX[id].x; e3[1][0] = FIX[id].x; if (FIX[id].rx) e3[0][3] = e3[1][3] = FIX[id].rx; }
  // the newer, more realistic faces (v4/v5): small eyes the colour test misses (checked with faces17 BL=2): no blink for now
  const NOEYES = new Set(['kohen-gadol-zahav', 'kohen-memune', 'levi-meshorer', 'levi-shoer', 'uman-bniya', 'menahel-avoda', 'socher', 'kohen-gadol-lavan', 'kohen-shura', 'ole-regel', 'olat-regel']);   // ── m168k ── (ירון 15.12: blink for the heroes only)
  if (NOEYES.has(id)) e3.length = 0;
  eyes3[id] = e3;
  res[id] = eyes.map((e) => { const px = Math.max(4, (e.x1 - e.x0) * 0.75), py = Math.max(4, (e.y1 - e.y0) * 0.75);
    return [+((e.x0 - px) / W).toFixed(4), +((e.y0 - py) / H).toFixed(4), +((e.x1 + 1 + px) / W).toFixed(4), +((e.y1 + 1 + py) / H).toFixed(4)]; });
  // proof: texture + mask tint + boxes
  const out = Buffer.from(data);
  for (let i = 0; i < W * H; i++) if (mask[i]) out[i * 4 + 2] = Math.min(255, out[i * 4 + 2] + 60);
  for (const [u0, v0, u1, v1] of res[id]) { const X0 = Math.round(u0 * W), Y0 = Math.round(v0 * H), X1 = Math.round(u1 * W), Y1 = Math.round(v1 * H);
    for (let x = X0; x <= X1; x++) for (const y of [Y0, Y1]) if (x >= 0 && x < W && y >= 0 && y < H) { const k = (y * W + x) * 4; out[k] = 255; out[k + 1] = 0; out[k + 2] = 0; }
    for (let y = Y0; y <= Y1; y++) for (const x of [X0, X1]) if (x >= 0 && x < W && y >= 0 && y < H) { const k = (y * W + x) * 4; out[k] = 255; out[k + 1] = 0; out[k + 2] = 0; } }
  await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toFile(`${OUT}/${id}.png`);
  console.log(id, res[id].length, JSON.stringify(eyes3[id]), eyes.map((e) => e.cnt + '/' + e.dark + '/' + e.skin.toFixed(2)).join(' '));
}
const all = {}; for (const k in res) all[k] = { eyes: res[k], e3: eyes3[k], skin: skins[k] };
fs.writeFileSync('src/game/dmuyot/eyes-data.js', '// generated by tools/p168/eyes.mjs — the Meshy figures\' painted eyes (life.js blink)\nexport default ' + JSON.stringify(all) + ';\n');
