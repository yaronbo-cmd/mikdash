// phase "base": the world button, the base's home and its "משחקים" slot → the hall; the purse bar is the base's
module.exports = async ({ pg, shot, log, wait, box, click, U }) => {
  log('world button', JSON.stringify(await box('.u142w .u-worldbtn')), 'hidden:', await pg.evaluate(() => document.querySelector('.u142w').hidden));
  await shot('walk-world-buttons');
  await pg.evaluate(() => window.__T.game.base141.openHome()); await wait(3500);
  await shot('base-home');
  await click('.b41-homeL [data-a=slot][data-k=games]', 'games slot');
  await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(1500);
  const r = await pg.evaluate(() => ({ basePurse: !!document.querySelector('.u142 .u-purse .b41-pb, .u142 .u-purse [class*=b41]'), ownPurse: !!document.querySelector('.u142 .u-purse .u-pline'), homeOpen: window.__BASE141.isHomeOpen() }));
  log('hall from the home slot', JSON.stringify(r));
  await shot('hall-with-base');
  if (await pg.$('.u-cere')) { await shot('bniya-ceremony'); await click('.u-cere [data-u=collect]', 'collect'); await wait(800); log('building crowns', JSON.stringify(await pg.evaluate(() => { const u = window.__ULAM.state(); return { bniya: u.bniya, picks: u.picks }; }))); }
  await shot('hall-with-base-2');
};
