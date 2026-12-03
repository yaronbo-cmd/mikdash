module.exports = async ({ pg, st, log, wait }) => {
  for (let i = 0; i < 80; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(500); }
  log(JSON.stringify(await pg.evaluate(() => { const A = window.__T.game.h109.act().probe(); const S0 = A.X.stages; let r = {}; try { r.har = S0.siteInfo('har'); r.wall = S0.siteInfo('wall'); r.sorag = S0.siteInfo('sorag'); } catch (e) { r.e = e.message; } r.keys = Object.keys(S0).slice(0, 80); return r; })).slice(0, 1800));
};
