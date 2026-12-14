// p168 faces17: every Meshy figure made here (createDmut), its face close, eyes open (0) and shut (1)
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 16; i++) { await unmodal(); await wait(500); }
  const ids = await pg.evaluate(async () => { const D = globalThis.__DMUT, T = window.__T, ids = Object.keys(D.DMUT).filter((k) => !D.DMUT[k].animal && (!globalThis.__ONLY || globalThis.__ONLY.includes(k))); globalThis.__F17 = [];
    const hp = new (T.camera.position.constructor)(); globalThis.__HERO_DMUT.holder.getWorldPosition(hp);
    ids.forEach((id, i) => { const F = D.createDmut(id, { scene: T.scene, height: 3.9 }); F.root.position.set(hp.x + 8 + i * 5, hp.y + 40, hp.z + 30); globalThis.__F17.push(F); });
    await Promise.all(globalThis.__F17.map((F) => F.ready)); return ids; });
  log('ids', ids.join(','));
  let last = performance.now();
  const fs = require('fs'), path = require('path');
  for (const bl of (process.env.BL || '0,1').split(',').map(Number)) {
    await pg.evaluate((bl) => { globalThis.__LIFE_BLINK = bl; globalThis.__F17.forEach((F) => F.update(0.05)); return 1; }, bl);
    for (let i = 0; i < ids.length; i++) {
      const r = await pg.evaluate((i) => { const T = window.__T, F = globalThis.__F17[i]; F.update(0.016); F.root.updateMatrixWorld(true); const b = new (T.camera.position.constructor)(); const box = new (globalThis.__BOX3 || Object)();
        const p = F.root.position.clone(); const hd = F.bone('head'); const hp = hd.getWorldPosition(b); globalThis.__DBG = (globalThis.__DBG || []).concat([[F.id, +(hp.y - p.y).toFixed(2), +(hp.x - p.x).toFixed(2), +(hp.z - p.z).toFixed(2)]]); p.copy(hp); p.y += 0.42; const c = T.camera; const f0 = c.fov; c.fov = 9; c.updateProjectionMatrix(); c.position.set(p.x, p.y + 0.3, p.z + 7); c.lookAt(p.x, p.y, p.z); c.updateMatrixWorld();
        T.renderer.render(T.scene, c); const u = T.renderer.domElement.toDataURL('image/jpeg', 0.8); c.fov = f0; c.updateProjectionMatrix(); return u; }, i);
      fs.writeFileSync(path.join(process.env.OUTD, `f${String(i).padStart(2, '0')}-${bl}.jpg`), Buffer.from(r.split(',')[1], 'base64'));
    }
  }
  log(JSON.stringify(await pg.evaluate(() => globalThis.__DBG.slice(0, 17))));
};
