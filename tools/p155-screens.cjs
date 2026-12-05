// probe155 screens (build 155, rule-67 round 1): the orders scroll with its forecast, the comparison, the short letter, the map's stations.
//   node tools/probe138.cjs dist/temple3d.html OUT '#stage=5#w155-open#norest155' tools/p155-screens.cjs
module.exports = async ({ pg, shot, log, wait, errs }) => {
  for (let i = 0; i < 60; i++) { const ok = await pg.evaluate(() => !!window.__N155 && window.__T.game.h109.phase() === 'walk'); if (ok) break; await wait(1000); }
  await wait(2000);
  await pg.evaluate(() => { const W = window.__N155.W3; W.opening(); const n = window.__T.game.state.n150; n.store.erez.have = 0; });
  await pg.evaluate(() => window.__N155.side('orders')); await wait(900); await shot('orders-dry');
  await pg.evaluate(() => window.__N155.side('lib')); await wait(700); await shot('lib-compare');
  await pg.evaluate(() => window.__N155.side('letter', 'tzor:big')); await wait(700); await shot('letter-short');
  await pg.evaluate(() => document.querySelector('.n155-side [data-s="full"]').click()); await wait(700); await shot('letter-full');
  await pg.evaluate(() => { const W = window.__N155.W3; W.n.fund += 20; W.sign('a', 'tzidon', 'raft'); W.sign('b', 'tzor', 'big'); W.n.ships[0].t -= 4 * 60000; W.n.ships[1].t -= 25 * 60000; });
  await pg.evaluate(() => window.__N155.side('orders')); await wait(900); await shot('orders-ships');
  await pg.evaluate(() => window.__N155.openMap()); await wait(1500); await shot('map-ships');
  await pg.evaluate(() => { window.__N155.closeMap(); window.__N155.side('store'); }); await wait(800); await shot('store-merchant');
  log('dock', await pg.evaluate(() => document.querySelector('.n155-dock') && document.querySelector('.n155-dock').innerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')));
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed|hero.act/.test(e)).slice(0, 12)));
};
