// probe141 (round 2): the tap-tap-boom ceremony alone, and the level-up banner
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  for (let i = 0; i < 60; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk' && await pg.evaluate(() => !!window.__T.game.base141)) break; await pg.mouse.click(450, 200); await wait(1500); }
  await pg.evaluate(() => { const U = window.__T.game.base141.ui; U.openHome(); U.ceremony(['excel-01']); }); await wait(1500); await shot('cer0');
  for (let i = 0; i < 3; i++) { await pg.click('.b41-cer .pk', { force: true }).catch(() => {}); await wait(200); await shot('cer-tap' + (i + 1)); await wait(300); }
  await wait(900); await shot('cer-open');
  await pg.click('.b41-cer [data-a="later"]', { force: true }).catch(() => {}); await wait(800);
  await pg.evaluate(() => window.__T.game.base141.ui.closeHome()); await wait(600);
  pg.evaluate(() => window.__T.game.base141.summary({ game: 'bkia', id: 'bkia2', title: 'מבקעים את הסלע', stars: 2, pts: 900, lv: 2, lvUp: true, wins: 0 }));
  await wait(2300); await shot('lvup');
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed|hero.act/.test(e)).slice(0, 10)));
};
