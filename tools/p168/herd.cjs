// p168 herd: the old animals (src/animals.js) near the camera drawn by their Meshy models (dmuyot/herd.js): the flock of life.js
// (26 sheep, rams, goats) and the doves of the pens; side still + the herd's count (env KIND = a kind to look at, default lamb)
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 16; i++) { await unmodal(); await wait(500); }
  const fs = require('fs'), path = require('path');
  const info = await pg.evaluate(() => { const A = window.__T.life.animals; const k = {}; for (const h of A.list) k[h.kind] = (k[h.kind] || 0) + 1; return { kinds: k, n: A.list.length }; });
  log(JSON.stringify(info));
  for (const kind of (process.env.KINDS || 'lamb,goat,dove,turtledove,bull').split(',')) {
    const r = await pg.evaluate(async (kind) => {
      const T = window.__T, A = T.life.animals, c = T.camera, h = A.list.find((q) => q.kind === kind && q.vis > 0.5) || A.list.find((q) => q.kind === kind); if (!h) return null;
      const f0 = c.fov, dist = kind === 'dove' || kind === 'turtledove' ? 3 : 9;
      const put = () => { c.fov = 40; c.updateProjectionMatrix(); c.position.set(h.x + dist, h.y + dist * 0.45, h.z + dist * 0.6); c.lookAt(h.x, h.y + 0.3, h.z); c.updateMatrixWorld(); };
      A.setEnabled(true); put(); for (let i = 0; i < 200; i++) { if (i > 20 && h.meshy && (h.meshy.F ? h.meshy.F.loaded : h.meshy.B.loaded)) break; put(); A.update(0.05); await new Promise((r) => setTimeout(r, 60)); }
      put(); A.update(0.05); put(); T.renderer.render(T.scene, c); const u = T.renderer.domElement.toDataURL('image/jpeg', 0.88); c.fov = f0; c.updateProjectionMatrix();
      return { u, at: [h.x, h.y, h.z].map((v) => +v.toFixed(1)), meshy: !!h.meshy, herd: A.herd() };
    }, kind);
    if (!r) { log(kind, 'none'); continue; }
    fs.writeFileSync(path.join(process.env.OUTD, `herd-${kind}.jpg`), Buffer.from(r.u.split(',')[1], 'base64'));
    log(kind, JSON.stringify({ at: r.at, meshy: r.meshy, herd: r.herd }));
  }
};
