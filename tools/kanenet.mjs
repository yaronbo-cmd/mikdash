/* tools/kanenet.mjs — the wheel of the laver's mukhni, cut out of a model we own (Meshy community "Winch - Realistic Prop", CC0; project files
 * dmuyot/meshy/kehila/kehila-29-kanenet.glb). The model's wheel has spokes at uneven angles and a crank over it; ours has eight, even (BOOK.s12.mukhni),
 * so two clean spokes with their piece of the rim are cut out and each fills 45°: "a" and "b", set in turn round the hub (olam/kanenet.js). The pieces of
 * the picture they use are packed again into one small picture.
 *   node tools/kanenet.mjs in.glb assets/kelim/29-kanenet-galgal.glb */
import { NodeIO, Document } from '@gltf-transform/core';
import { EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization } from '@gltf-transform/extensions';
import { weld, meshopt, prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
const [,, IN, OUT] = process.argv, Z0 = 0.565, Z1 = 0.71, R0 = 0.13, SIZE = 1024, OUTR = 1;
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const src = await io.read(IN), pr = src.getRoot().listMeshes()[0].listPrimitives()[0], I = pr.getIndices().getArray();
const get = (n) => { const a = pr.getAttribute(n), o = []; for (let i = 0; i < a.getCount(); i++) o.push(a.getElement(i, [])); return o; }, P = get('POSITION'), N = get('NORMAL'), U = get('TEXCOORD_0');
// the wheel's centre: the circle through the rim's outermost points
let pts = P.filter((p) => p[2] > 0.58 && p[2] < 0.67 && p[1] > -0.1), c = [0, 0.2], R = 0.38;
for (let k = 0; k < 60; k++) { const bin = {}; for (const p of pts) { const a = Math.atan2(p[1] - c[1], p[0] - c[0]), r = Math.hypot(p[0] - c[0], p[1] - c[1]), b = Math.floor(a / Math.PI * 18); if (!bin[b] || bin[b][0] < r) bin[b] = [r, a]; }
  const q = Object.values(bin).filter((b) => b[0] > 0.3), m = q.reduce((s, b) => s + b[0], 0) / q.length; let dx = 0, dy = 0; for (const [r, a] of q) { dx += (r - m) * Math.cos(a); dy += (r - m) * Math.sin(a); } c = [c[0] + dx / q.length, c[1] + dy / q.length]; R = m; }
const pol = (p) => [Math.hypot(p[0] - c[0], p[1] - c[1]), Math.atan2(p[1] - c[1], p[0] - c[0]) * 180 / Math.PI];
// the spokes: where there is wood half-way out
const h = new Array(360).fill(0); for (let i = 0; i < I.length; i += 3) { const g = [0, 1, 2].map((j) => (P[I[i]][j] + P[I[i + 1]][j] + P[I[i + 2]][j]) / 3); if (g[2] < Z0 || g[2] > 0.67) continue; const [r, a] = pol(g); if (r > 0.2 && r < 0.29) h[(Math.round(a) + 360) % 360]++; }
const run = []; for (let a = 0; a < 360; a++) { const on = [-2, -1, 0, 1, 2].some((d) => h[(a + d + 360) % 360]); if (on) { const l = run[run.length - 1]; if (l && l[1] === a - 1) l[1] = a; else run.push([a, a]); } }
console.log('centre', c.map((x) => x.toFixed(3)), 'R', R.toFixed(3), 'spokes', run.map((r) => r.join('-')).join(' '));
const zs = P.filter((p) => { const [r] = pol(p); return r > 0.3 && r < 0.4 && p[2] > 0.5 && p[2] < 0.75; }).map((p) => p[2]).sort((a, b) => a - b), zm = (zs[Math.floor(zs.length * 0.02)] + zs[Math.floor(zs.length * 0.98)]) / 2; console.log('rim z', zs[0], zs[zs.length - 1], 'mid', zm);
if (!OUT) process.exit();
const PICK = process.env.PICK.split(',').map(Number), W = +(process.env.W || 27), KEEP = 9;   // (the middle angle of the two spokes; half a piece's angle; what is not squeezed)
const clip = (poly, f) => { const o = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], x = f(a), y = f(b); if (x >= 0) o.push(a); if (x * y < 0) { const k = x / (x - y); o.push(a.map((v, j) => v + (b[j] - v) * k)); } }); return o; };
// the picture's islands
const f = P.map((_, i) => i), find = (a) => { while (f[a] !== a) a = f[a] = f[f[a]]; return a; }; for (let i = 0; i < I.length; i += 3) { f[find(I[i + 1])] = find(I[i]); f[find(I[i + 2])] = find(I[i]); }
const tw = pr.getMaterial().getBaseColorTexture().getSize()[0], isl = new Map(), parts = PICK.map((mid) => { const out = [];
  const C = Math.cos(-mid * Math.PI / 180), S = Math.sin(-mid * Math.PI / 180), w = W * Math.PI / 180, vert = (i) => { const x = P[i][0] - c[0], y = P[i][1] - c[1]; return [x * C - y * S, x * S + y * C, P[i][2] - zm, N[i][0] * C - N[i][1] * S, N[i][0] * S + N[i][1] * C, N[i][2], U[i][0], U[i][1]]; };
  for (let i = 0; i < I.length; i += 3) { let q = [vert(I[i]), vert(I[i + 1]), vert(I[i + 2])]; const g = [0, 1, 2].map((j) => (q[0][j] + q[1][j] + q[2][j]) / 3); if (g[2] < Z0 - zm || g[2] > Z1 - zm || g[0] < 0) continue; const r = Math.hypot(g[0], g[1]); if (r < R0 || r > R + 0.04) continue;
    q = clip(q, (v) => Math.sin(w) * v[0] - Math.cos(w) * v[1]); if (q.length > 2) q = clip(q, (v) => Math.sin(w) * v[0] + Math.cos(w) * v[1]); if (q.length < 3) continue;
    const id = find(I[i]), b = isl.get(id) || [1, 1, 0, 0]; for (const v of q) { b[0] = Math.min(b[0], v[6]); b[1] = Math.min(b[1], v[7]); b[2] = Math.max(b[2], v[6]); b[3] = Math.max(b[3], v[7]); } isl.set(id, b);
    out.push([id, q.map((v) => { const r = Math.hypot(v[0], v[1]), a = Math.atan2(v[1], v[0]), s = Math.abs(v[1]), k = KEEP * Math.PI / 180, na = Math.abs(a) <= k || r < 0.3 ? a : Math.sign(a) * (k + (Math.abs(a) - k) * (22.5 * Math.PI / 180 - k) / (w - k)); return [r * Math.cos(na) / R, r * Math.sin(na) / R, v[2] / R, ...v.slice(3)]; })]); }
  return out; });
const L = [...isl].map(([id, b]) => ({ id, x: Math.floor(b[0] * tw) - 3, y: Math.floor(b[1] * tw) - 3, w: Math.ceil((b[2] - b[0]) * tw) + 8, h: Math.ceil((b[3] - b[1]) * tw) + 8 })).sort((a, b) => b.h - a.h);
let X = 0, Y = 0, H = 0; for (const q of L) { if (X + q.w > SIZE) { X = 0; Y += H; H = 0; } q.X = X; q.Y = Y; X += q.w; H = Math.max(H, q.h); } const TH = Y + H; console.log('islands', L.length, 'picture', SIZE, 'x', TH, 'tris', parts.map((p) => p.length)); const PH = Math.ceil(TH / 256) * 256, by = new Map(L.map((q) => [q.id, q]));
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene(); doc.createExtension(EXTTextureWebP).setRequired(true);
const M0 = pr.getMaterial(), pic = async (t, s, q) => { const raw = Buffer.from(t.getImage()), W0 = tw, img = await sharp(raw).resize(W0, W0).png().toBuffer(), comp = []; for (const k of L) { const x = Math.max(0, k.x), y = Math.max(0, k.y), w = Math.min(W0 - x, k.w), hh = Math.min(W0 - y, k.h); comp.push({ input: await sharp(img).extract({ left: x, top: y, width: w, height: hh }).png().toBuffer(), left: k.X + x - k.x, top: k.Y + y - k.y }); }
  const full = await sharp({ create: { width: SIZE, height: PH, channels: 3, background: '#7a6242' } }).composite(comp).png().toBuffer(); const o = await sharp(full).resize(Math.round(SIZE * s), Math.round(PH * s)).webp({ quality: q, effort: 6 }).toBuffer(); return doc.createTexture().setImage(new Uint8Array(o)).setMimeType('image/webp'); };
const mt = doc.createMaterial('kanenet').setBaseColorTexture(await pic(M0.getBaseColorTexture(), 1, 84)).setMetallicRoughnessTexture(await pic(M0.getMetallicRoughnessTexture(), 0.5, 74));
const A = (a, t) => doc.createAccessor().setArray(new Float32Array(a)).setType(t).setBuffer(buf);
parts.forEach((ps, i) => { const p = [], n = [], u = []; for (const [id, q] of ps) { const k = by.get(id); for (let j = 1; j < q.length - 1; j++) for (const v of [q[0], q[j], q[j + 1]]) { p.push(v[0], v[1], v[2]); n.push(v[3], v[4], v[5]); u.push((v[6] * tw - k.x + k.X) / SIZE, (v[7] * tw - k.y + k.Y) / PH); } }
  scene.addChild(doc.createNode('ab'[i]).setMesh(doc.createMesh('ab'[i]).addPrimitive(doc.createPrimitive().setAttribute('POSITION', A(p, 'VEC3')).setAttribute('NORMAL', A(n, 'VEC3')).setAttribute('TEXCOORD_0', A(u, 'VEC2')).setMaterial(mt)))); });
await doc.transform(prune(), weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }));
await io.write(OUT, doc);
