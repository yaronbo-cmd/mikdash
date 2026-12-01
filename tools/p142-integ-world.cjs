// phase "world": the hall closed; the world's "משחקים" button shows while he walks and hides while a building work minigame runs
module.exports = async (o) => {
  const { pg, st, shot, log, wait } = o;
  await pg.evaluate(() => { window.__ULAM.close(); try { window.__BASE141.closeHome(); } catch (e) { /* */ } }); await wait(1500);
  log('walk: world button hidden?', await pg.evaluate(() => document.querySelector('.u142w').hidden));
  await pg.evaluate(() => window.__T.game.base141.openHome()); await wait(2500);
  await pg.click('.b41-work', { force: true });
  for (let i = 0; i < 40; i++) { const s = await st(); if (s && s.phase === 'act') break; await wait(1000); }
  await wait(2500);
  const hid = await pg.evaluate(() => document.querySelector('.u142w').hidden);
  log('inside a work minigame (phase act): world button hidden =', hid, hid ? 'OK' : 'MISMATCH');
  await shot('work-minigame-no-games-button');
  pg.evaluate(() => window.__T.game.h109._end({ stars: 3, q: 1 })).catch(() => {});   // ── u143 ── (not awaited: a later reload must not crash the robot)
  for (let i = 0; i < 40; i++) { if (await pg.$('.b41-sum .btns button')) break; await wait(1000); }
  const cer = await pg.$('.b41-cer [data-a="later"]'); if (cer) await cer.click();
  await pg.click('.b41-sum [data-a="home"]', { force: true }).catch(() => {}); await wait(3000);
  await pg.evaluate(() => { try { window.__BASE141.closeHome(); } catch (e) { /* */ } }); await wait(2500);
  log('back walking: world button hidden =', await pg.evaluate(() => document.querySelector('.u142w').hidden), 'phase', (await st() || {}).phase);
  await shot('walk-games-button-back');
};
