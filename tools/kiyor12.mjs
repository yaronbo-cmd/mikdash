/* tools/kiyor12.mjs — the good laver (Meshy mikdash-70-kiyor-v3, branch claude/project-thread-dfaug1) with TWELVE spouts instead of the model's sixteen
 * ("ben Katin made twelve spouts for the laver", Yoma 3:10). The bowl is round, so one slice of it with one whole spout (the one at 90°, between its
 * neighbours at 71° and 110°) is cut out and set twelve times round; the foot stays as it was. Colour and bumps are kept at 2048 for close pictures.
 *   node tools/kiyor12.mjs in.glb assets/kelim/70-kiyor-12.glb */
import { NodeIO, Document } from '@gltf-transform/core';
import { EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization } from '@gltf-transform/extensions';
import { weld, reorder, quantize, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
const [,, IN, OUT] = process.argv, D = Math.PI / 180, CUT = 0.03, TOP = 0.5, A0 = 76.5, A1 = 103.8;
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(IN), pr = doc.getRoot().listMeshes()[0].listPrimitives()[0], P = pr.getAttribute('POSITION').getArray(), N = pr.getAttribute('NORMAL').getArray(), U = pr.getAttribute('TEXCOORD_0').getArray(), I = pr.getIndices().getArray();
const vert = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], U[i * 2], U[i * 2 + 1]];
const clip = (poly, f) => { const o = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], x = f(a), y = f(b); if (x >= 0) o.push(a); if (x * y < 0) { const k = x / (x - y); o.push(a.map((v, j) => v + (b[j] - v) * k)); } }); return o; };
const pos = [], nor = [], uv = [], put = (poly) => { for (let i = 1; i < poly.length - 1; i++) for (const v of [poly[0], poly[i], poly[i + 1]]) { pos.push(v[0], v[1], v[2]); nor.push(v[3], v[4], v[5]); uv.push(v[6], v[7]); } };
const s0 = Math.sin(A0 * D), c0 = Math.cos(A0 * D), s1 = Math.sin(A1 * D), c1 = Math.cos(A1 * D), wedge = [];
for (let i = 0; i < I.length; i += 3) { const t = [vert(I[i]), vert(I[i + 1]), vert(I[i + 2])];
  const low = clip(t, (v) => CUT - v[1]); if (low.length > 2) put(low); const top = clip(t, (v) => v[1] - TOP); if (top.length > 2) put(top);   // (the foot and the rim have no spouts: they stay whole)
  let q = clip(t, (v) => v[1] - CUT); if (q.length > 2) q = clip(q, (v) => TOP - v[1]); if (q.length > 2) q = clip(q, (v) => c0 * v[2] - s0 * v[0]); if (q.length > 2) q = clip(q, (v) => s1 * v[0] - c1 * v[2]); if (q.length > 2 && q.every((v) => v[2] > -0.02)) wedge.push(q); }
const K = 30 / (A1 - A0), mid = (A0 + A1) / 2, W2 = (A1 - A0) / 2;
for (let k = 0; k < 12; k++) for (const q of wedge) put(q.map((v) => { const r = Math.hypot(v[0], v[2]), a = Math.atan2(v[2], v[0]) / D - mid, e = Math.max(0, Math.abs(a) - 7) / (W2 - 7), n = Math.sign(a) * (Math.min(Math.abs(a), 7) + e * 8.12), w = (n + 15 + k * 30) * D, d = (n + 15 + k * 30 - a - mid) * D, c = Math.cos(d), s = Math.sin(d); return [r * Math.cos(w), v[1], r * Math.sin(w), v[3] * c - v[5] * s, v[4], v[3] * s + v[5] * c, v[6], v[7]]; }));   // (the spout itself keeps its shape; only the bare wall beside it is stretched to a full twelfth)
const acc = (a, t, n) => doc.createAccessor().setArray(a).setType(t).setBuffer(doc.getRoot().listBuffers()[0]);
pr.setAttribute('POSITION', acc(new Float32Array(pos), 'VEC3')).setAttribute('NORMAL', acc(new Float32Array(nor), 'VEC3')).setAttribute('TEXCOORD_0', acc(new Float32Array(uv), 'VEC2')).setAttribute('TANGENT', null).setIndices(null);
const mt = pr.getMaterial(), tex = async (t, s, q) => { const b = await sharp(Buffer.from(t.getImage())).resize(s, s).webp({ quality: q, effort: 6 }).toBuffer(); t.setImage(new Uint8Array(b)).setMimeType('image/webp'); return b.length; };
doc.createExtension(EXTTextureWebP).setRequired(true); console.log(await tex(mt.getBaseColorTexture(), 2048, 82), await tex(mt.getNormalTexture(), 2048, 84), await tex(mt.getMetallicRoughnessTexture(), 1024, 78));
await doc.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }));
for (const a of doc.getRoot().listAccessors()) if (!a.listParents().some((p) => p.propertyType === 'Primitive')) a.dispose();
await io.write(OUT, doc); console.log('verts', pr.getAttribute('POSITION').getCount(), 'tris', pr.getIndices().getCount() / 3);
