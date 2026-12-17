// ── m168 (build 168) ── tools/meshy-pack.mjs — the Meshy figures (assets/dmuyot/meshy/*.glb on branch claude/project-thread-dfaug1,
// ~13 MB each: 10K triangles, three 2048² PNG maps, 9 clips at 30 fps on a 52-joint mixamo rig) made small enough to ride inside the
// one-file page on a child's Android phone, without lowering the look on that screen:
//   · the colour map only (the normal and metal/rough maps add nothing at a figure's ~80 px), resized to TEX² and written as WebP;
//   · the mesh simplified to RATIO of its triangles with a small error bound (the silhouette kept), then quantized;
//   · the clips: constant channels and every scale channel dropped, keys resampled (a key the curve does not need goes);
//     the fingers' channels dropped (FINGERS=1 keeps them: at a figure's size a hand reads as a fist), and every translation but the
//     hips' (a bone's length never changes in these clips);
//   · the whole meshopt-compressed (the game's GLTFLoader already has MeshoptDecoder).
// The original files are never changed. Run (from the repo root):
//   node tools/meshy-pack.mjs <src dir> <out dir> [TEX=512] [RATIO=0.5]
// Writes <out dir>/<id>.glb for every mikdash-NN-*.glb in <src dir> (the id = the file name without the "mikdash-" prefix) and
// prints a size table. ── /m168 ──
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, resample, quantize, meshopt, simplify, weld, textureCompress, compactPrimitive } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { readdirSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';

const [SRC, OUT, TEXs = '512', RATIOs = '0.5'] = process.argv.slice(2);
if (!SRC || !OUT) { console.error('usage: node tools/meshy-pack.mjs <src dir> <out dir> [TEX] [RATIO]'); process.exit(1); }
const TEX = +TEXs, RATIO = +RATIOs, FINGERS = +(process.env.FINGERS || 0), STEP = +(process.env.STEP || 2), TOL = +(process.env.TOL || 0);
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
mkdirSync(OUT, { recursive: true });
const rows = [];
for (const f of readdirSync(SRC).filter((n) => /^mikdash-k?\d+.*\.glb$/.test(n)).sort()) {
  if (ONLY && !ONLY.test(f)) continue;
  const doc = await io.read(join(SRC, f)); const root = doc.getRoot();
  const isFigure = root.listSkins().length > 0;
  // 1. the maps: colour only, roughness/metal as constants
  for (const m of root.listMaterials()) {
    const n = m.getNormalTexture(); if (n) m.setNormalTexture(null);
    const mr = m.getMetallicRoughnessTexture(); if (mr) m.setMetallicRoughnessTexture(null);
    const oc = m.getOcclusionTexture(); if (oc) m.setOcclusionTexture(null);
    m.setMetallicFactor(0).setRoughnessFactor(0.85).setDoubleSided(false);
  }
  // 2. clips: drop scale and constant channels
  let chDrop = 0;
  for (const a of root.listAnimations()) for (const ch of a.listChannels()) {
    const smp = ch.getSampler(), out = smp && smp.getOutput();
    const tn = ch.getTargetNode() && ch.getTargetNode().getName() || '';
    let drop = ch.getTargetPath() === 'scale' || (FINGERS === 0 && /Hand(Thumb|Index|Middle|Ring|Pinky)/.test(tn)) || (ch.getTargetPath() === 'translation' && !/Hips$/.test(tn));
    if (!drop && out) { const k = out.getElementSize(), n = out.getCount(), arr = out.getArray(); drop = true;
      for (let i = 1; i < n && drop; i++) for (let j = 0; j < k; j++) if (Math.abs(arr[i * k + j] - arr[j]) > 1e-5) { drop = false; break; } }
    if (drop) { ch.dispose(); if (smp) smp.dispose(); chDrop++; }
  }
  // (every STEP-th key of the 30 fps clips, the last one kept: the curves are smooth, and every channel of a clip keeps the SAME
  //  times, so dedup leaves one time accessor per clip — resample() would give each channel its own times, which cost more than it saves)
  if (STEP > 1) {
    const cache = new Map();
    for (const a of root.listAnimations()) for (const smp of a.listSamplers()) {
      const inp = smp.getInput(), out = smp.getOutput(); if (!inp || !out) continue;
      const n = inp.getCount(), k = out.getElementSize(); if (n < 3) continue;
      const keep = []; for (let i = 0; i < n; i += STEP) keep.push(i); if (keep[keep.length - 1] !== n - 1) keep.push(n - 1);
      if (!cache.has(inp)) { const src = inp.getArray(); cache.set(inp, doc.createAccessor().setType('SCALAR').setArray(new Float32Array(keep.map((i) => src[i]))).setBuffer(inp.getBuffer())); }
      const src = out.getArray(), dst = new Float32Array(keep.length * k); keep.forEach((i, j) => { for (let c = 0; c < k; c++) dst[j * k + c] = src[i * k + c]; });
      smp.setInput(cache.get(inp)); smp.setOutput(doc.createAccessor().setType(out.getType()).setArray(dst).setBuffer(out.getBuffer()));
    }
  }
  // SLOPPY=1 (world props from the Meshy community: their meshes are cut into many UV islands, so the ordinary simplifier cannot
  // collapse across the seams and leaves them almost whole): meshopt's attribute simplifier in Permissive mode (collapses across the
  // seams, the UV and normal kept as weighted attributes), on a welded copy of the primitive, to RATIO of its triangles
  if (process.env.SLOPPY) for (const m of root.listMeshes()) for (const prim of m.listPrimitives()) {
    const pa = prim.getAttribute('POSITION'), ia = prim.getIndices(), ua = prim.getAttribute('TEXCOORD_0'), na = prim.getAttribute('NORMAL');
    if (!pa || !ia || prim.getMode() !== 4) continue;
    const n = pa.getCount(), pos = new Float32Array(n * 3), att = new Float32Array(n * 5), e = [0, 0, 0];
    for (let i = 0; i < n; i++) { pa.getElement(i, e); pos.set(e, i * 3);
      if (ua) { ua.getElement(i, e); att[i * 5] = e[0]; att[i * 5 + 1] = e[1]; } if (na) { na.getElement(i, e); att[i * 5 + 2] = e[0]; att[i * 5 + 3] = e[1]; att[i * 5 + 4] = e[2]; } }
    const idx = Uint32Array.from(ia.getArray());
    const target = Math.min(idx.length, Math.max(300, Math.floor(idx.length * RATIO / 3) * 3));
    const [out] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, att, 5, [3, 3, 0.3, 0.3, 0.3], null, target, +(process.env.ERR || 0.02), ['Permissive']);
    prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(n > 65535 ? new Uint32Array(out) : new Uint16Array(out)).setBuffer(ia.getBuffer()));
    compactPrimitive(prim);
  }
  await doc.transform(
    prune(), dedup(),
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: RATIO, error: +(process.env.ERR || 0.002), lockBorder: !process.env.ERR }),
    ...(TOL > 0 ? [resample({ tolerance: TOL })] : []),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [TEX, TEX], quality: 82 }),
    prune(),
    quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12, quantizeWeight: 8 }),
    meshopt({ encoder: MeshoptEncoder, level: 'high' }),
  );
  const id = basename(f, '.glb').replace(/^mikdash-/, '');
  const glb = await io.writeBinary(doc); writeFileSync(join(OUT, id + '.glb'), glb);
  const tris = root.listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((t, p) => t + (p.getIndices() ? p.getIndices().getCount() / 3 : 0), 0), 0);
  rows.push({ id, figure: isFigure, srcMB: +(statSync(join(SRC, f)).size / 1048576).toFixed(1), outKB: Math.round(glb.byteLength / 1024), tris, clips: root.listAnimations().map((a) => a.getName()).join(','), chDrop });
}
console.table(rows);
console.log('total KB', rows.reduce((s, r) => s + r.outKB, 0));
