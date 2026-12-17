// p168 lab: the player's kohen in his Meshy body, posed by the old acts (dress strokes, carry, pull, measure), close stills
module.exports = async ({ pg, shot, log, wait, unmodal }) => {
  for (let i = 0; i < 40; i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]') || q('.gm-modal button'); if (b) b.click(); try { window.__T.game.base141.ui.closeHome(); } catch (e) {} return 1; }); await wait(500); }
  log('keys', await pg.evaluate(() => Object.keys(window.__T).join(',')));
  const snap = async (name, d = 13, az = 0.7, el = 0.18, ty = 3.2) => {
    const r = await pg.evaluate(([d, az, el, ty]) => { const T = window.__T, X = T.game.h109.X, h = X.hero, p = h.position, c = T.camera, y = h.yaw || 0;
      c.position.set(p.x + Math.sin(y + az) * d * Math.cos(el), p.y + ty + d * Math.sin(el), p.z + Math.cos(y + az) * d * Math.cos(el)); c.lookAt(p.x, p.y + ty, p.z); c.updateMatrixWorld();
      T.renderer.render(T.scene, c); return T.renderer.domElement.toDataURL('image/png'); }, [d, az, el, ty]);
    require('fs').writeFileSync(require('path').join(process.env.OUTD, name + '.png'), Buffer.from(r.split(',')[1], 'base64'));
  };
  // freeze the game's own camera moves: we render ourselves right after a frame
  const setup = await pg.evaluate(() => { const T = window.__T, X = T.game.h109.X, h = X.hero; h.mesh.visible = true; try { h.setPos(150, -96, 0.4); } catch (e) { return 'setPos ' + e.message; } try { h.workpiece('rough', { x: 150, z: -96, face: [150, -90] }); } catch (e) { return 'wp ' + e.message; } return 'ok ' + JSON.stringify(globalThis.__HERO_DMUT.state()); });
  log('setup', setup);
  await wait(1500);
  await snap('00-stand'); await snap('00-stand-front', 11, 0.1, 0.1);
  for (const kind of ['dress', 'pick', 'carry', 'pull', 'measure']) {
    const r = await pg.evaluate((k) => { const X = window.__T.game.h109.X; X.hero.act(k, null).then((v) => { globalThis.__ACTR = v; }); return 1; }, kind);
    for (let j = 0; j < 4; j++) { await wait(260); await snap(`${kind}-${j}`); }
    await snap(`${kind}-hand`, 7, 1.1, 0.15, 3.4);
    log(kind, JSON.stringify(await pg.evaluate(() => [globalThis.__HERO_DMUT.state(), window.__T.game.h109.X.hero.stroke])));
    await wait(1500);
  }
  await pg.evaluate(() => { const X = window.__T.game.h109.X; X.hero.walkTo ? 0 : 0; return 1; });
};
