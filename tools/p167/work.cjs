module.exports = async ({ pg, shot, log, wait, unmodal }) => {
  const ph = () => pg.evaluate(() => { try { return window.__T.game.h109.state().phase; } catch (e) { return 'err'; } });
  for (let i = 0; i < 120; i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]') || q('.gm-modal button'); if (b) b.click(); try { window.__T.game.base141.ui.closeHome(); } catch (e) {} return 1; }); if (await ph() === 'walk') break; await wait(1000); }
  await wait(1500);
  log('tp', await pg.evaluate(() => { const r = window.__T.game.h109._tp(); return String(r); }));
  await wait(3000); log('phase after tp', await ph());
  if (await ph() === 'walk') { await pg.evaluate(() => { setTimeout(() => { try { window.__T.game.h109.goTo(); } catch (e) {} }, 0); return 1; }); await wait(4000); log('phase after goTo', await ph()); }
  for (let i = 0; i < 20 && (await ph()) !== 'act'; i++) { await unmodal(); await wait(1000); }
  log('phase', await ph());
  const cshot = async (name) => { const d = await pg.evaluate(() => { const T = window.__T; T.frameNow(); return T.renderer.domElement.toDataURL('image/png'); }); require('fs').writeFileSync(require('path').join(process.env.OUTD, name + '-c.png'), Buffer.from(d.split(',')[1], 'base64')); };
  const info = () => pg.evaluate(() => { const T = window.__T, h = T.game.h109.X.hero.position, c = T.camera.position; return { d: +Math.hypot(c.x - h.x, c.y - h.y, c.z - h.z).toFixed(1), fov: T.camera.fov }; });
  await wait(2500); log('act1', JSON.stringify(await info())); await cshot('act1'); await shot('act1');
  await wait(4000); log('act2', JSON.stringify(await info())); await cshot('act2'); await shot('act2');
};
