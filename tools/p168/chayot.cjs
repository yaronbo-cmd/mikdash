// p168 chayot: the four animals (v3 rig), standing (idle) and walking, side stills
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 16; i++) { await unmodal(); await wait(500); }
  const ids = ['keves', 'par', 'sair', 'shor-masa'];
  log(JSON.stringify(await pg.evaluate(async (ids) => { const D = globalThis.__DMUT, T = window.__T; globalThis.__A = [];
    const hp = new (T.camera.position.constructor)(); globalThis.__HERO_DMUT.holder.getWorldPosition(hp);
    ids.forEach((id, i) => { const F = D.createDmut(id, { scene: T.scene, height: id === 'keves' || id === 'sair' ? 1.7 : 2.6 }); F.root.position.set(hp.x + i * 4, hp.y + 40, hp.z + 30); F.root.rotation.y = Math.PI / 2; globalThis.__A.push(F); });
    await Promise.all(globalThis.__A.map((F) => F.ready)); return globalThis.__A.map((F) => [F.id, F.err, F.clips.join('|')]); }, ids)));
  const fs = require('fs'), path = require('path');
  for (const act of ['idle', 'walk', 'graze']) {
    await pg.evaluate((act) => { globalThis.__A.forEach((F) => { F.play(act); F.update(0.4); }); return 1; }, act);
    const r = await pg.evaluate(() => { const T = window.__T, A = globalThis.__A, c = T.camera, f0 = c.fov; const a = A[0].root.position, b = A[3].root.position;
      c.fov = 6; c.updateProjectionMatrix(); c.position.set((a.x + b.x) / 2, a.y + 2.5, a.z + 60); c.lookAt((a.x + b.x) / 2, a.y + 1.2, a.z); c.updateMatrixWorld();
      T.renderer.render(T.scene, c); const u = T.renderer.domElement.toDataURL('image/jpeg', 0.85); c.fov = f0; c.updateProjectionMatrix(); return u; });
    fs.writeFileSync(path.join(process.env.OUTD, `chayot-${act}.jpg`), Buffer.from(r.split(',')[1], 'base64'));
  }
};
