// p168 gibor: the player's hero in the real game (player camera, HUD) + a close look at him from the same game frame
// node tools/p168/probe-real.cjs dist/temple3d.html OUT '#stage=1' tools/p168/gibor.cjs   (INIT="localStorage.setItem('mikdash.gibor','yalda-b')")
module.exports = async ({ pg, shot, log, wait, unmodal }) => {
  for (let i = 0; i < 30; i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = [...document.querySelectorAll('button')].find((x) => /יוצאים לעבודה/.test(x.textContent)) || q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]') || q('.gm-modal button'); if (b) b.click(); try { window.__T.game.base141.ui.closeHome(); } catch (e) {} return 1; }); await wait(400); }
  await wait(4000);
  log('hero', JSON.stringify(await pg.evaluate(() => { const s = globalThis.__HERO_DMUT && globalThis.__HERO_DMUT.state(); return s && { id: s.id, loaded: s.loaded, on: s.on }; })));
  log('still', await shot('game'));
  const fs = require('fs'), path = require('path');
  const r = await pg.evaluate(() => { const T = window.__T; let hd = null; T.scene.traverse((n) => { if (n.name === 'hero-dmut' && n.visible) hd = n; }); if (!hd) return null;
    const c = T.camera, p = new (c.position.constructor)(); hd.getWorldPosition(p); const s = new (c.position.constructor)(); hd.getWorldScale(s);
    const h = 4.35 * s.y / (hd.scale.y || 1) * hd.scale.y; const yw = hd.parent.getWorldQuaternion(new (c.quaternion.constructor)()); const f = new (c.position.constructor)(0, 0, 1).applyQuaternion(yw); f.y = 0; f.normalize(); c.position.set(p.x + f.x * h * 1.1 + f.z * h * 0.5, p.y + h * 0.55, p.z + f.z * h * 1.1 - f.x * h * 0.5); c.lookAt(p.x, p.y + h * 0.3, p.z); c.updateMatrixWorld();
    T.renderer.render(T.scene, c); return T.renderer.domElement.toDataURL('image/png'); });
  if (r) fs.writeFileSync(path.join(process.argv[3], 'close.png'), Buffer.from(r.split(',')[1], 'base64'));
};
