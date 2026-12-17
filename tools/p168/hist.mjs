// p168: y-histogram of a packed prop's vertices (to find a table's top, an altar's roof under its horns)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { dequantize } from '@gltf-transform/functions';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const d = await io.read(process.argv[2]); await d.transform(dequantize());
const ys = [], xs = [];
for (const n of d.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const M = n.getWorldMatrix();
  for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION'); const v = [0, 0, 0];
    for (let i = 0; i < a.getCount(); i++) { a.getElement(i, v); const x = M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12], y = M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13]; ys.push(y); xs.push(x); } } }
const lo = Math.min(...ys), hi = Math.max(...ys), N = 40, h = new Array(N).fill(0);
for (const y of ys) h[Math.min(N - 1, Math.floor((y - lo) / (hi - lo) * N))]++;
h.forEach((c, i) => console.log((lo + (i + 0.5) * (hi - lo) / N).toFixed(3), '#'.repeat(Math.round(c / Math.max(...h) * 60))));
if (process.argv[3]) { const top = ys.map((y, i) => [y, xs[i]]).filter(([y]) => y > hi - (hi - lo) * +process.argv[3]); console.log('top x range', Math.min(...top.map((t) => t[1])).toFixed(3), Math.max(...top.map((t) => t[1])).toFixed(3)); }
