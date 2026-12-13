// p168: hand close-ups while he holds the tool up (armed) — the grip
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 30; i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]') || q('.gm-modal button'); if (b) b.click(); try { window.__T.game.base141.ui.closeHome(); } catch (e) {} return 1; }); await wait(400); }
  await pg.evaluate(() => { const h = window.__T.game.h109.X.hero; h.setPos(150, -96, 0.4); h.workpiece('rough', { x: 150, z: -96, face: [150, -90] }); return 1; });
  await wait(800);
  log('arm', await pg.evaluate(() => window.__T.game.h109.X.hero.arm('dress', null)));
  await wait(3000);
  for (const [n, az, d] of [['h1', 1.3, 6], ['h2', -0.3, 6], ['h3', 0.6, 10]]) {
    const r = await pg.evaluate(([az, d]) => { const T = window.__T, h = T.game.h109.X.hero, H = globalThis.__HERO_DMUT; let hb; H.holder.traverse((x) => { if (x.name === 'mixamorigRightHand') hb = x; }); const p = hb.getWorldPosition(new T.Vector3()); const c = T.camera, y = h.yaw;
      c.position.set(p.x + Math.sin(y + az) * d, p.y + 1, p.z + Math.cos(y + az) * d); c.lookAt(p); c.updateMatrixWorld(); T.renderer.render(T.scene, c); return T.renderer.domElement.toDataURL('image/png'); }, [az, d]);
    require('fs').writeFileSync(require('path').join(process.env.OUTD, n + '.png'), Buffer.from(r.split(',')[1], 'base64'));
  }
  log(JSON.stringify(await pg.evaluate(() => globalThis.__HERO_DMUT.state())));
};
