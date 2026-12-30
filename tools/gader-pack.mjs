// tools/gader-pack.mjs (30.12.2026) — the fence's things from Meshy, made small: the two hewn woods (CC0, a few hundred triangles, one 512 colour map)
// and a file of clips only (the three motions made for the fence on the young builder's skeleton: no mesh, no maps).
//   node tools/gader-pack.mjs <amud.glb> <kora.glb> <builder with the motions.glb> assets/gader
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, weld, simplify, quantize, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp'; import { writeFileSync } from 'node:fs';
const [A, K, B, OUT] = process.argv.slice(2); await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
for (const [f, id] of [[A, 'amud-etz'], [K, 'kora-etz']]) {
  const doc = await io.read(f), root = doc.getRoot();
  for (const m of root.listMaterials()) m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null).setMetallicFactor(0).setRoughnessFactor(0.85);
  for (const m of root.listMeshes()) for (const p of m.listPrimitives()) { const T = p.getAttribute('TANGENT'); if (T) p.setAttribute('TANGENT', null); }
  const n = root.listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((t, p) => t + p.getIndices().getCount() / 3, 0), 0);
  await doc.transform(prune(), dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 700 / n, error: 0.03 }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 84 }), prune(), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  const g = await io.writeBinary(doc); writeFileSync(`${OUT}/${id}.glb`, g); console.log(id, n, '->', root.listMeshes()[0].listPrimitives()[0].getIndices().getCount() / 3, 'tris', Math.round(g.byteLength / 1024) + ' KB');
}
{ const doc = await io.read(B), root = doc.getRoot(), WANT = /Kneel_Chisel|Push_Standing|Place_Slat|^Walking$/;
  console.log(root.listAnimations().map((a) => a.getName() + ' ' + Math.max(...a.listSamplers().map((s) => s.getInput().getMax([])[0])).toFixed(2)).join(' | '));
  for (const a of root.listAnimations()) if (!WANT.test(a.getName())) a.dispose();
  for (const n of root.listNodes()) { n.setMesh(null); n.setSkin(null); }
  for (const x of [...root.listMeshes(), ...root.listSkins(), ...root.listMaterials(), ...root.listTextures()]) x.dispose();
  for (const a of root.listAnimations()) for (const ch of a.listChannels()) { const t = ch.getTargetNode() ? ch.getTargetNode().getName() : ''; if (ch.getTargetPath() === 'scale' || /Hand(Thumb|Index|Middle|Ring|Pinky)/.test(t) || (ch.getTargetPath() === 'translation' && !/Hips$/.test(t))) ch.dispose(); }
  const cache = new Map();
  for (const a of root.listAnimations()) for (const s of a.listSamplers()) { const i = s.getInput(), o = s.getOutput(); if (!i || !o) continue; const n = i.getCount(), k = o.getElementSize(), keep = []; for (let q = 0; q < n; q += 2) keep.push(q); if (keep[keep.length - 1] !== n - 1) keep.push(n - 1);
    if (!cache.has(i)) cache.set(i, doc.createAccessor().setType('SCALAR').setArray(new Float32Array(keep.map((q) => i.getArray()[q]))).setBuffer(i.getBuffer()));
    const d = new Float32Array(keep.length * k), src = o.getArray(); keep.forEach((q, j) => { for (let c = 0; c < k; c++) d[j * k + c] = src[q * k + c]; }); s.setInput(cache.get(i)); s.setOutput(doc.createAccessor().setType(o.getType()).setArray(d).setBuffer(o.getBuffer())); }
  await doc.transform(prune({ keepLeaves: true }), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'high' })); const g = await io.writeBinary(doc); writeFileSync(`${OUT}/tnuot-gader.glb`, g); console.log('clips', root.listAnimations().map((a) => a.getName()), Math.round(g.byteLength / 1024) + ' KB'); }
