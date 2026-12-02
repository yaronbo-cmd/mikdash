// probe141 flow: walk → the home (its kohen) → "לעבודה!" → the act → its end → the summary → "נסה שוב" → the same work again
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  for (let i = 0; i < 60; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk' && await pg.evaluate(() => !!window.__T.game.base141)) break; await pg.mouse.click(450, 200); await wait(1500); }
  await pg.evaluate(() => window.__T.game.base141.openHome()); await wait(9000); await shot('home');
  await pg.click('.b41-work', { force: true }); log('work tapped');
  for (let i = 0; i < 40; i++) { const s = await st(); if (s && s.phase === 'act') { log('act', s.mission); break; } await wait(1000); }
  await wait(2500); await shot('act');
  pg.evaluate(() => window.__T.game.h109._end({ stars: 3, q: 1 }));
  for (let i = 0; i < 40; i++) { if (await pg.$('.b41-sum .btns button')) break; await pg.mouse.click(450, 200).catch(() => {}); await wait(1000); }
  await shot('summary');
  const cer = await pg.$('.b41-cer [data-a="later"]'); if (cer) await cer.click();
  await pg.click('.b41-sum [data-a="again"]', { force: true }); log('again');
  for (let i = 0; i < 40; i++) { const s = await st(); if (s && s.phase === 'act') { log('act again', s.mission); break; } await wait(1000); }
  await wait(1500); await shot('again');
  log('purse', JSON.stringify(await pg.evaluate(() => window.__T.game.base141.model.purse())));
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 10)));
};
