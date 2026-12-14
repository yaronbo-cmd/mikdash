import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
for (const f of process.argv.slice(2)) { const d = await io.read(f);
  for (const a of d.getRoot().listAnimations()) { if (!/Idle|Walking/.test(a.getName())) continue;
    for (const ch of a.listChannels()) { const n = ch.getTargetNode().getName(); if (!/Hips$/.test(n) || ch.getTargetPath() !== 'rotation') continue;
      const o = ch.getSampler().getOutput(); const ys = []; for (let i = 0; i < o.getCount(); i++) { const [x, y, z, w] = o.getElement(i, []); ys.push(Math.atan2(2 * (w * y + x * z), 1 - 2 * (y * y + x * x)) * 57.3); }
      console.log(f.split('/').pop(), a.getName(), 'hips yaw min/max', Math.min(...ys).toFixed(0), Math.max(...ys).toFixed(0)); } } }
