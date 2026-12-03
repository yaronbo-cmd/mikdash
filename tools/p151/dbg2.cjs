module.exports = async ({ pg, st, log, wait, unmodal }) => {
  for (let i = 0; i < 60; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk' && s.started) break; await wait(1000); }
  log(await pg.evaluate(() => { const G = globalThis.__H151.G(); return JSON.stringify({ h111: !!G.h111, h111d: G.h111 && G.h111.done && G.h111.done.length, h146: !!G.h146 }); }));
  const ok = await pg.evaluate(() => globalThis.__H151.visit(2)); await wait(1500);
  log(ok, await pg.evaluate(() => { const D = window.__T.game.h109; return JSON.stringify({ site: D.site, key: D.pack.key, rep: D.replaying && D.replaying(), log: (globalThis.__H109_LOG || []).slice(-8) }); }));
};
