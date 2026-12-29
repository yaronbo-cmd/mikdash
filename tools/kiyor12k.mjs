/* tools/kiyor12k.mjs — the good laver for the GAME (ירון 29.12: "ברור. להחליף את הכיור הישן."): from assets/kelim/70-kiyor-12.glb (the film's), in amot (4 high,
 * its foot on 0), in two parts and with light pictures (1024) for phones: 'bowl' = the whole vessel with a bare wall (the clean strip between two spouts, set
 * round twenty-four times, every other one mirrored, so that no seam shows); 'spout' = one spout, its root on the wall at the origin, its mouth to +x.
 *   node tools/kiyor12k.mjs → assets/kelim/70-kiyor-12k.glb, and prints the wall's radius by height (olam/kiyor12.js WALL) */
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization } from '@gltf-transform/extensions';
import { weld, meshopt, prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; const D = Math.PI / 180, B0 = 0.03, B1 = 0.5, H = 4;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read('assets/kelim/70-kiyor-12.glb'), root = doc.getRoot(), node = root.listNodes().find((n) => n.getMesh()), M = node.getWorldMatrix(), pr = node.getMesh().listPrimitives()[0];
const [P, N, U] = ['POSITION', 'NORMAL', 'TEXCOORD_0'].map((k) => pr.getAttribute(k)), I = pr.getIndices().getArray(), V = [], a = [], b = [], c = [];
for (let i = 0; i < P.getCount(); i++) { P.getElement(i, a); N.getElement(i, b); U.getElement(i, c); const l = Math.hypot(...b.slice(0, 3)) || 1; V.push([a[0] * M[0] + M[12], a[1] * M[5] + M[13], a[2] * M[10] + M[14], b[0] / l, b[1] / l, b[2] / l, c[0], c[1]]); }
let y0 = 9, y1 = -9; for (const v of V) { y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); } const S = H / (y1 - y0), up = (v) => [v[0] * S, (v[1] - y0) * S, v[2] * S, v[3], v[4], v[5], v[6], v[7]];
const clip = (poly, f) => { const o = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], x = f(p), y = f(q); if (x >= 0) o.push(p); if (x * y < 0) { const k = x / (x - y); o.push(p.map((e, j) => e + (q[j] - e) * k)); } }); return o; };
const bag = () => ({ p: [], n: [], u: [] }), put = (g, poly) => { for (let i = 1; i < poly.length - 1; i++) for (const v of [poly[0], poly[i], poly[i + 1]]) { g.p.push(v[0], v[1], v[2]); g.n.push(v[3], v[4], v[5]); g.u.push(v[6], v[7]); } };
const side = (ang, s) => { const C = Math.cos(ang * D), Z = Math.sin(ang * D); return (v) => s * (v[2] * C - v[0] * Z); }, front = (ang) => { const C = Math.cos(ang * D), Z = Math.sin(ang * D); return (q) => q.every((v) => v[0] * C + v[2] * Z > 0.02); };
const bowl = bag(), spout = bag(), strip = [], zone = [];
for (let i = 0; i < I.length; i += 3) { const t = [V[I[i]], V[I[i + 1]], V[I[i + 2]]]; let q = clip(t, (v) => B0 - v[1]); if (q.length > 2) put(bowl, q.map(up)); q = clip(t, (v) => v[1] - B1); if (q.length > 2) put(bowl, q.map(up)); q = clip(t, (v) => v[1] - B0); if (q.length > 2) q = clip(q, (v) => B1 - v[1]); if (q.length < 3) continue;
  let s = clip(q, side(22.5, 1)); if (s.length > 2) s = clip(s, side(37.5, -1)); if (s.length > 2 && front(30)(s)) strip.push(s); let z = clip(q, side(6.5, 1)); if (z.length > 2) z = clip(z, side(23.5, -1)); if (z.length > 2 && front(15)(z)) zone.push(z); }
const turn = (v, d, m) => { let [x, y, z, n, o, w] = v; if (m) { const k = (t, r) => { const A = 60 * D, C = Math.cos(A), Z = Math.sin(A); return [t * C + r * Z, t * Z - r * C]; }; [x, z] = k(x, z); [n, w] = k(n, w); } const C = Math.cos(d * D), Z = Math.sin(d * D); return [x * C - z * Z, y, x * Z + z * C, n * C - w * Z, o, n * Z + w * C, v[6], v[7]]; };   // (mirrored about 30°, the strip's middle, then turned)
for (let j = 0; j < 24; j++) for (const q of strip) { const r = q.map((v) => up(turn(v, j * 15, j % 2))); put(bowl, j % 2 ? r.reverse() : r); }
// the outer wall's radius by height, measured on the bare strip and on the foot
const prof = {}; const see = (v) => { const k = Math.round((v[1] - y0) * S / 0.1); prof[k] = Math.max(prof[k] || 0, Math.hypot(v[0], v[2]) * S); }; for (const q of strip) q.forEach(see); for (const v of V) if (v[1] < B0 || v[1] > B1) see(v);
const wall = []; for (let k = 0; k <= 40; k++) { let i = k, j = k; while (i > 0 && !prof[i]) i--; while (j < 40 && !prof[j]) j++; const p = prof[i] || prof[j], q = prof[j] || prof[i]; wall.push(+(i === j ? p : p + (q - p) * (k - i) / (j - i)).toFixed(3)); }
const wr = (h) => { const x = Math.max(0, Math.min(39.999, h / 0.1)), i = Math.floor(x); return wall[i] + (wall[i + 1] - wall[i]) * (x - i); };
let lo = 9, hi = -9; const cut = []; for (const q of zone) { const r = q.map((v) => up(turn(v, -15))); const s = clip(r, (v) => Math.hypot(v[0], v[2]) - wr(v[1]) - 0.012); if (s.length > 2) { cut.push(s); for (const v of s) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); } } }
const ys = cut.flat().filter((v) => v[0] < wr(v[1]) + 0.06).map((v) => v[1]), mid = (Math.min(...ys) + Math.max(...ys)) / 2, X0 = wr(mid); for (const q of cut) put(spout, q.map((v) => [v[0] - X0, v[1] - mid, v[2], ...v.slice(3)]));
let tip = [0, 0]; for (const v of cut.flat()) if (v[0] - X0 > tip[0]) tip = [v[0] - X0, v[1] - mid]; console.log('scale', S.toFixed(4), 'spout y', mid.toFixed(3), 'root r', X0.toFixed(3), 'span', lo.toFixed(2), hi.toFixed(2), 'tip', tip.map((x) => x.toFixed(3)), 'low', Math.min(...cut.flat().map((v) => v[1] - mid)).toFixed(3)); console.log('WALL', JSON.stringify(wall));
const mt = pr.getMaterial(), buf = root.listBuffers()[0], mesh = (g, name) => { const A = (x, t, n) => doc.createAccessor().setArray(new Float32Array(x)).setType(t).setBuffer(buf), q = doc.createPrimitive().setAttribute('POSITION', A(g.p, 'VEC3')).setAttribute('NORMAL', A(g.n, 'VEC3')).setAttribute('TEXCOORD_0', A(g.u, 'VEC2')).setMaterial(mt); return doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(q)); };
const scene = root.listScenes()[0]; for (const n of scene.listChildren()) scene.removeChild(n); node.dispose(); scene.addChild(mesh(bowl, 'bowl')).addChild(mesh(spout, 'spout'));
for (const [t, s, q] of [[mt.getBaseColorTexture(), 1024, 80], [mt.getNormalTexture(), 1024, 80], [mt.getMetallicRoughnessTexture(), 512, 72]]) t.setImage(new Uint8Array(await sharp(Buffer.from(t.getImage())).resize(s, s).webp({ quality: q, effort: 6 }).toBuffer()));
await doc.transform(prune(), weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 })); await io.write('assets/kelim/70-kiyor-12k.glb', doc);
