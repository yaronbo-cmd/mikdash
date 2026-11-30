// probe141 script: the base's screens over the stage page: the home, each screen, a minigame's end → the summary and its ceremony
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  const B = () => pg.evaluate(() => !!(window.__T.game.base141));
  for (let i = 0; i < 60; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk' && await B()) break; if (i % 6 === 0) log('state', JSON.stringify(s && { phase: s.phase, mission: s.mission })); await pg.evaluate(() => { try { window.__T.game.h109 && window.__T.game.h109.X && 0; } catch (e) {} }); await pg.mouse.click(450, 200); await wait(1500); }
  await shot('walk-homebtn');
  // give some progress so the screens have content
  await pg.evaluate(() => { const g = window.__T.game; const S = g.score; S.add(3400, 'probe'); const M = g.base141.model; M.evaluate({ lv: { bkia: 2, choma: 3, seker: 2 }, s1: 0.3 }); });
  await pg.evaluate(() => window.__T.game.base141.openHome()); await wait(2500); await shot('home');
  for (const k of ['profile', 'osef', 'shop', 'missions', 'kamut', 'menu', 'team']) { await pg.evaluate((k) => window.__T.game.base141.ui.screen(k), k); await wait(1400); await shot('scr-' + k); }
  await pg.evaluate(() => window.__T.game.base141.ui.screen('osef', { tab: 'tool' })); await wait(1000);
  await pg.click('.b41-it >> nth=0'); await wait(1200); await shot('osef-tool-pick');
  await pg.evaluate(() => window.__T.game.base141.ui.closeHome()); await wait(800);
  // a minigame's end → the summary
  const p = pg.evaluate(() => window.__T.game.base141.summary({ game: 'choma', id: 'choma2', title: 'חומת הענקים', stars: 3, pts: 1460, lv: 3, lvUp: true, wins: 0, rows: [{ label: 'נדבכים שהונחו', value: '6' }] }));
  await wait(900); await shot('sum-a'); await wait(1600); await shot('sum-b'); await wait(1600); await shot('sum-c'); await wait(2500); await shot('sum-d');
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 10)));
};
