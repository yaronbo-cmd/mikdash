// p168: the Heichal's vessels (Meshy menorah/shulchan/golden altar vs the old ones with ?kelim=0): enter the Heichal, then our own
// camera at each vessel's focus pose (sanctuary FOCUS, FLOOR 22), rendered right after a frame
module.exports = async ({ pg, shot, log, wait }) => {
  await wait(4000);
  const E = (f, a) => Promise.race([pg.evaluate(f, a), wait(60000).then(() => 'timeout')]);
  log('enter', JSON.stringify(await E(() => { const s = window.__T.stages.sanctuary; return Promise.resolve(s.enter('heichal', { ms: 0 })).then((r) => String(r)); })));
  await wait(4000);
  const F = 22, poses = { menorah: [[-119.2, F + 3.2, 3.2], [-125, F + 1.9, 7.5]], 'menorah-near': [[-121.5, F + 2.6, 4.6], [-125, F + 2.0, 7.5]], shulchan: [[-119.2, F + 3.4, -3.2], [-125, F + 2, -7.5]], 'gold-altar': [[-116.5, F + 3.3, 0.6], [-121, F + 1.5, 0]] };
  for (const [id, [p, t]] of Object.entries(poses)) {
    const r = await E(([p, t]) => { const T = window.__T, c = new T.camera.constructor(55, T.camera.aspect, 0.05, 500); c.position.set(...p); c.lookAt(...t); c.updateMatrixWorld();
      T.renderer.render(T.scene, c); return T.renderer.domElement.toDataURL('image/png'); }, [p, t]);
    if (typeof r === 'string' && r.startsWith('data:')) require('fs').writeFileSync(require('path').join(process.env.OUTD || '/tmp', id + '.png'), Buffer.from(r.split(',')[1], 'base64')); else log(id, r);
  }
  log(JSON.stringify(await pg.evaluate(() => globalThis.__KELIM && globalThis.__KELIM.state())));
};
