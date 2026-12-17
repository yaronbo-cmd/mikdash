// p168 olam: the community props in the world — their state, and lab stills over the market, the camp, the road and the Kidron
// (NOT game shots: a free camera; the real in-game shots are taken with harness-real)
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 16; i++) { await unmodal(); await wait(400); }
  for (let i = 0; i < 60; i++) { const ok = await pg.evaluate(() => globalThis.__OLAM && globalThis.__OLAM.state().length && globalThis.__OLAM.state().every((s) => s.loaded || s.err)); if (ok) break; await wait(500); }
  await pg.evaluate(() => { globalThis.__OLAM_ALL = true; }); await wait(6000);
  const st = await pg.evaluate(() => globalThis.__OLAM ? globalThis.__OLAM.state() : null);
  log('olam', st ? st.length : 'none', JSON.stringify((st || []).filter((s) => s.err)));
  const fs = require('fs'), path = require('path');
  for (const a of (process.env.AREAS || 'shuk:-18,-520,14,16,22;camp:-280,-297,12,14,18;derech:215,-235,20,30,30;kidron:305,10,26,36,30').split(';')) {
    const [name, rest] = a.split(':'); const [x, z, ty, h, d] = rest.split(',').map(Number);
    const u = await pg.evaluate(async ([x, z, ty, h, d]) => { const T = window.__T, c = T.camera, f0 = c.fov; const y = globalThis.__OLAM.floor(x, z);
      const put = () => { c.fov = 50; c.updateProjectionMatrix(); c.position.set(x + d * 0.6, y + h, z + d * 0.8); c.lookAt(x, y + ty * 0.3, z); c.updateMatrixWorld(); };
      for (let i = 0; i < 12; i++) { put(); await new Promise((r) => setTimeout(r, 120)); }
      put(); T.renderer.render(T.scene, c); const u = T.renderer.domElement.toDataURL('image/jpeg', 0.86); c.fov = f0; c.updateProjectionMatrix(); return u; }, [x, z, ty, h, d]);
    fs.writeFileSync(path.join(process.env.OUTD, `olam-${name}.jpg`), Buffer.from(u.split(',')[1], 'base64')); log('shot', name);
  }
};
