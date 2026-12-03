// probe141 (round 2): the summary's level-up banner, the seal stones, the tap-tap-boom ceremony, the shop's try-on
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  const B = () => pg.evaluate(() => !!(window.__T.game.base141));
  for (let i = 0; i < 60; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk' && await B()) break; await pg.mouse.click(450, 200); await wait(1500); }
  await pg.evaluate(() => { const g = window.__T.game; g.score.add(52400, 'probe'); const M = g.base141.model; M.evaluate({ lv: { bkia: 2, choma: 2, seker: 2 }, s1: 0.3 }); M.b.fresh = []; M.b.run = ['bkia1', 'hovala1']; });
  const p = pg.evaluate(() => window.__T.game.base141.summary({ game: 'choma', id: 'choma3', title: 'חומת הענקים', stars: 3, pts: 1460, lv: 3, lvUp: true, wins: 0, rows: [{ label: 'נדבכים שהונחו', value: '6' }] }));
  await wait(1700); await shot('sum-lvup'); await wait(4500); await shot('sum-cer0');
  for (let i = 0; i < 3; i++) { const ok = await pg.$('.b41-cer .pk'); if (!ok) break; await pg.click('.b41-cer .pk', { force: true }); await wait(250); await shot('cer-tap' + (i + 1)); }
  await wait(1200); await shot('cer-open');
  const y = await pg.$('.b41-cer [data-a="later"]'); if (y) await pg.click('.b41-cer [data-a="later"]', { force: true });
  await wait(2500); await shot('sum-end');
  const nb = await pg.$('.b41-sum [data-a="home"]'); if (nb) await pg.click('.b41-sum [data-a="home"]', { force: true });
  await wait(2500);
  await pg.evaluate(() => window.__T.game.base141.ui.screen('shop')); await wait(2500); await shot('shop');
  const f = await pg.$('.b41-shop [data-a="fin"]'); if (f) { await pg.click('.b41-shop [data-a="fin"] >> nth=0', { force: true }); await wait(1500); await shot('shop-try'); }
  await pg.click('.b41-dlg [data-a="yes"]', { force: true }).catch(() => {}); await wait(1500); await shot('shop-bought');
  await pg.click('.b41-res[data-r="s"] >> nth=0', { force: true }).catch(() => {}); await wait(800); await shot('seal-explain');
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 10)));
};
