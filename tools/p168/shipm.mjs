import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const root = (await io.read('assets/kelim/93-oniyat-nikanor-v1.glb')).getRoot(); const V = [];
for (const n of root.listNodes()) { const m = n.getMesh(); if (!m) continue; const M = n.getWorldMatrix(); for (const p of m.listPrimitives()) { const P = p.getAttribute('POSITION'); for (let i = 0; i < P.getCount(); i++) { const v = P.getElement(i, []); const x = M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12], y = M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13], z = M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14]; V.push([x,y,z]); } } }
console.log('n', V.length);
for (const x0 of [-0.8,-0.6,-0.4,-0.2,0,0.2,0.4,0.6,0.8]) { const s = V.filter(v => Math.abs(v[0]-x0) < 0.05 && v[1] < -0.1);
  const zmax = Math.max(...s.map(v=>Math.abs(v[2]))); const ytop = Math.max(...s.map(v=>v[1])); const ybot = Math.min(...s.map(v=>v[1]));
  const inner = s.filter(v=>Math.abs(v[2])<zmax*0.5); const yin = inner.length? Math.max(...inner.map(v=>v[1])):NaN;
  console.log(x0, 'halfbeam', zmax.toFixed(3), 'top', ytop.toFixed(3), 'bot', ybot.toFixed(3), 'innerTop', yin.toFixed(3)); }
