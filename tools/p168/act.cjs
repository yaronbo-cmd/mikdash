// p168: stage 1 to the first act; stills of the player's kohen in his Meshy body (wide + close), its state, the errors
module.exports = async ({ pg, shot, log, wait, unmodal }) => {
  const ph = () => pg.evaluate(() => { try { return window.__T.game.h109.state().phase; } catch (e) { return 'err'; } });
  for (let i = 0; i < 120; i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]') || q('.gm-modal button'); if (b) b.click(); try { window.__T.game.base141.ui.closeHome(); } catch (e) {} return 1; }); if (await ph() === 'walk') break; await wait(1000); }
  log('phase', await ph(), JSON.stringify(await pg.evaluate(() => globalThis.__HERO_DMUT && globalThis.__HERO_DMUT.state())));
  await wait(1500); await shot('walk');
  const close = async (name, d = 9, el = 0.25, az = 0.6) => {
    const r = await pg.evaluate(([d, el, az]) => { const T = window.__T, h = T.game.h109.X.hero, p = h.position, c = T.camera; const y = h.yaw || 0;
      c.position.set(p.x + Math.sin(y + az) * d * Math.cos(el), p.y + 4 + d * Math.sin(el), p.z + Math.cos(y + az) * d * Math.cos(el)); c.lookAt(p.x, p.y + 3.5, p.z); T.frameNow && T.frameNow();
      return T.renderer.domElement.toDataURL('image/png'); }, [d, el, az]);
    require('fs').writeFileSync(require('path').join(process.env.OUTD, name + '-c.png'), Buffer.from(r.split(',')[1], 'base64'));
  };
  await close('walk-close', 12);
  log('tp', await pg.evaluate(() => { const r = window.__T.game.h109._tp(); return String(r); }));
  await wait(3000);
  if (await ph() === 'walk') { await pg.evaluate(() => { setTimeout(() => { try { window.__T.game.h109.goTo(); } catch (e) {} }, 0); return 1; }); await wait(4000); }
  for (let i = 0; i < 20 && (await ph()) !== 'act'; i++) { await unmodal(); await wait(1000); }
  log('phase', await ph());
  for (const [n, t] of [['act1', 1500], ['act2', 3000], ['act3', 4000]]) { await wait(t); log(n, JSON.stringify(await pg.evaluate(() => globalThis.__HERO_DMUT && globalThis.__HERO_DMUT.state()))); await shot(n); }
};
