// p168 olam-probe: lab stills (overhead and oblique) of world areas, for choosing where props go (NOT game shots)
// env AREAS = "name:x,z,h;..." (look-at point and camera height)
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 16; i++) { await unmodal(); await wait(400); }
  const fs = require('fs'), path = require('path');
  for (const a of (process.env.AREAS || 'pens:85,-520,120').split(';')) {
    const [name, rest] = a.split(':'); const [x, z, h, ox = 0, oz = 0] = rest.split(',').map(Number);
    const u = await pg.evaluate(async ([x, z, h, ox, oz]) => { const T = window.__T, c = T.camera, f0 = c.fov;
      const y = T.terrainH ? T.terrainH(x, z) : 0; c.fov = 50; c.updateProjectionMatrix();
      c.position.set(x + ox, y + h, z + oz + 0.01); c.lookAt(x, y, z); c.updateMatrixWorld();
      for (let i = 0; i < 30; i++) { await new Promise((r) => setTimeout(r, 100)); c.position.set(x + ox, y + h, z + oz + 0.01); c.lookAt(x, y, z); c.updateMatrixWorld(); }
      T.renderer.render(T.scene, c); const u = T.renderer.domElement.toDataURL('image/jpeg', 0.85); c.fov = f0; c.updateProjectionMatrix(); return u; }, [x, z, h, ox, oz]);
    fs.writeFileSync(path.join(process.env.OUTD, `probe-${name}.jpg`), Buffer.from(u.split(',')[1], 'base64')); log('shot', name);
  }
};
