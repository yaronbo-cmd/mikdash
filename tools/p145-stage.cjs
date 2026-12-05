// build 145: #stage=3 — the opening film, then the free walk's stakes
module.exports = async ({ pg, st, shot, log, wait }) => {
  for (let i = 0; i < 14; i++) { await wait(2500); const s = await st(); log('s', JSON.stringify(s && { phase: s.phase, mission: s.mission, open: s.open }).slice(0, 200)); await shot('t' + i); }
  log('open', await pg.evaluate(() => JSON.stringify(window.__T.game.h109.openList && window.__T.game.h109.openList())));
};
