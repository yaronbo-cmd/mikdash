// p168 gibor-blink: the hero's face in the game frame (close camera at the head bone), eyes open / shut / the ellipsoid (BL=0,1,2)
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 30; i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = [...document.querySelectorAll('button')].find((x) => /יוצאים לעבודה/.test(x.textContent)) || q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]') || q('.gm-modal button'); if (b) b.click(); try { window.__T.game.base141.ui.closeHome(); } catch (e) {} return 1; }); await wait(400); }
  await wait(5000);
  log('hero', JSON.stringify(await pg.evaluate(() => globalThis.__HERO_DMUT.state().id)));
  const fs = require('fs'), path = require('path');
  for (const bl of [0, 1, 2]) {
    await pg.evaluate((bl) => { globalThis.__LIFE_BLINK = bl; return 1; }, bl); await wait(500);
    const r = await pg.evaluate(() => { const T = window.__T; let hd = null; T.scene.traverse((n) => { if (n.name === 'hero-dmut') n.traverse((m) => { if (m.name === 'mixamorigHead') hd = m; }); });
      if (!hd) return null; const c = T.camera; hd.updateWorldMatrix(true, false); const e = hd.matrixWorld.elements, p = { x: e[12], y: e[13], z: e[14] };
      let fx = e[8], fz = e[10]; const L = Math.hypot(fx, fz) || 1; fx /= L; fz /= L; let H = null; T.scene.traverse((n) => { if (n.name === 'hero-dmut') H = n; }); const ws = new (c.position.constructor)(); H.getWorldScale(ws); const h = 4.35 * ws.y / H.scale.y; const d = h * 0.32;
      const n0 = c.near; c.near = 0.05; c.updateProjectionMatrix(); c.position.set(p.x + fx * d, p.y + h * 0.07, p.z + fz * d); c.lookAt(p.x, p.y + h * 0.06, p.z); c.updateMatrixWorld(); T.renderer.render(T.scene, c); c.near = n0; c.updateProjectionMatrix(); return T.renderer.domElement.toDataURL('image/png'); });
    if (r) fs.writeFileSync(path.join(process.argv[3], `blink${bl}.png`), Buffer.from(r.split(',')[1], 'base64'));
  }
};
