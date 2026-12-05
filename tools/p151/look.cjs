module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  for (let i = 0; i < 30; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk') break; await wait(1000); }
  log('rest', await pg.evaluate(() => globalThis.__H151_REST), JSON.stringify(await st()).slice(0, 300));
  log('saves', await pg.evaluate(() => { const G = globalThis.__H151.G(); return ['h139', 'h146', 'h145', 'h144'].map((k) => k + ':' + !!G[k]).join(' '); }));
  await shot('walk');
  // the camera high over the courts
  await pg.evaluate(() => { try { const W = window.__T.world || window.__T.game.world; } catch (e) {} });
  const keys = await pg.evaluate(() => Object.keys(window.__T).join(','));
  log('T keys', keys);
};
module.exports.over = true;
