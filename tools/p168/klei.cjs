// p168 klei: the hero's tools in the game frame — each tool forced into his hand (__HERO_TOOL), a close camera from his front-right
// at the hand. node tools/p168/probe-real.cjs dist/temple3d.html OUT '#stage=1' tools/p168/klei.cjs   (?klei=0 in INIT for the old)
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 25; i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]') || q('.gm-modal button'); if (b) b.click(); try { window.__T.game.base141.ui.closeHome(); } catch (e) {} return 1; }); await wait(400); }
  await wait(4000);
  log('klei', JSON.stringify(await pg.evaluate(() => globalThis.__HERO_KLEI && globalThis.__HERO_KLEI.state())), JSON.stringify(await pg.evaluate(() => { const s = globalThis.__HERO_DMUT.state(); return [s.oldTris, s.keptTris]; })));
  const fs = require('fs'), path = require('path');
  for (const t of (process.env.TOOLS || 'mallet,hammer,sledge,pick,plumb').split(',')) {
    await pg.evaluate((t) => { globalThis.__HERO_TOOL = t; return 1; }, t); await wait(1500);
    const r = await pg.evaluate(() => { const T = window.__T; let H = null, hd = null; T.scene.traverse((n) => { if (n.name === 'hero-dmut') H = n; }); H.traverse((m) => { if (m.name === 'mixamorigRightHand') hd = m; });
      const c = T.camera, V = c.position.constructor, p = new V(); (hd || H).getWorldPosition(p); const ws = new V(); H.getWorldScale(ws); const h = 4.35 * ws.y / H.scale.y;
      const q = H.parent.getWorldQuaternion(new (c.quaternion.constructor)()); const f = new V(0, 0, 1).applyQuaternion(q); f.y = 0; f.normalize(); const rt = new V(-f.z, 0, f.x);
      const n0 = c.near; c.near = 0.05; c.updateProjectionMatrix(); c.position.copy(p).addScaledVector(f, h * 0.55).addScaledVector(rt, -h * 0.35); c.position.y += h * 0.12; c.lookAt(p); c.updateMatrixWorld();
      T.renderer.render(T.scene, c); c.near = n0; c.updateProjectionMatrix(); return T.renderer.domElement.toDataURL('image/png'); });
    fs.writeFileSync(path.join(process.argv[3], `tool-${t}.png`), Buffer.from(r.split(',')[1], 'base64'));
  }
  log('done');
};
