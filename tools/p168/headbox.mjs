import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
for (const f of process.argv.slice(2)) { const root = (await io.read(f)).getRoot(); const J = root.listSkins()[0].listJoints(); const h = J.findIndex((j) => /Head$/.test(j.getName()));
 const mn = [9,9,9], mx = [-9,-9,-9]; const all=[];
 for (const m of root.listMeshes()) for (const p of m.listPrimitives()) { const P = p.getAttribute('POSITION'), Jo = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'); const a=[],w=[],v=[];
  for (let i = 0; i < P.getCount(); i++) { Jo.getElement(i,a); W.getElement(i,w); let b=0; for(let k=1;k<4;k++) if(w[k]>w[b]) b=k; if (a[b]!==h) continue; P.getElement(i,v); all.push([...v]); for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],v[k]);mx[k]=Math.max(mx[k],v[k]);} } }
 // front-most z at eye height band
 const H = mx[1]-mn[1], ey = mx[1]-0.5*H; const band = all.filter(p=>Math.abs(p[1]-ey)<0.04*H && Math.abs(p[0])<0.35*(mx[0]-mn[0]) && Math.abs(p[0])>0.12*(mx[0]-mn[0])); const zf = Math.max(...band.map(p=>p[2]));
 console.log(f.split('/').pop(), 'min', mn.map(x=>x.toFixed(3)).join(','), 'max', mx.map(x=>x.toFixed(3)).join(','), 'zf', zf.toFixed(3)); }
