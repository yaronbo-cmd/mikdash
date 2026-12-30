// which end of a long model is heavy: vertex count and y/z spans on each half along its longest axis
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
for (const f of process.argv.slice(2)) { const d = await io.read(f); const P = []; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION'); const n = a.getCount(), e = [0,0,0]; for (let i = 0; i < n; i++) { a.getElement(i, e); P.push([...e]); } }
  const ax = [0,1,2].map((k) => Math.max(...P.map((p) => p[k])) - Math.min(...P.map((p) => p[k]))); const k = ax.indexOf(Math.max(...ax));
  const half = (s) => { const Q = P.filter((p) => s * p[k] > 0.4); const sp = [0,1,2].map((j) => j === k ? 0 : +(Math.max(...Q.map((p) => p[j])) - Math.min(...Q.map((p) => p[j]))).toFixed(2)); return Q.length + ' v, spans ' + sp.join('/'); };
  console.log(f.split('/').pop(), 'long axis', 'xyz'[k], '| +end:', half(1), '| -end:', half(-1)); }
