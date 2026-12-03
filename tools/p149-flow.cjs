// p149-flow — build 149: the real way in: four first stars in stage 1 → the home tile "המחנה שלי" → the flight → the cart
//   node tools/probe138.cjs dist/temple3d.html OUT '#stage=1' tools/p149-flow.cjs
module.exports = async ({ pg, shot, log, wait }) => {
  for (let i = 0; i < 60; i++) { if (await pg.evaluate(() => !!(window.__BASE141 && window.__BASE141.ready && window.__MCH))) break; await wait(1000); }
  log('locked', JSON.stringify(await pg.evaluate(() => window.__MCH.state().open)));
  for (const [k, n] of [['bkia', 'מבקעים את הסלע'], ['hovala', 'מהמחצבה לאתר'], ['choma', 'חומת הענקים'], ['miluy', 'ממלאים את העמק']]) {
    await pg.evaluate(([k, n]) => { window.__P = window.__BASE141.summary({ game: k, title: n, stars: k === 'choma' ? 3 : 1, pts: 500, lv: 1 }); }, [k, n]);
    for (let i = 0; i < 20 && !(await pg.evaluate(() => !!document.querySelector('.b41-sum [data-a="home"]'))); i++) await wait(500);
    const rows = await pg.evaluate(() => [...document.querySelectorAll('.b41-sum .lines span')].map((e) => e.textContent));
    log(k, JSON.stringify(rows.filter((r) => /למחנה/.test(r))));
    if (k === 'miluy') log(await shot('summary-row'));
    await pg.evaluate(() => { const b = document.querySelector('.b41-sum [data-a="home"]') || document.querySelector('.b41-sum [data-a="next"]'); if (b) b.click(); });
    await wait(1200);
  }
  log('open', JSON.stringify(await pg.evaluate(() => ({ open: window.__MCH.state().open, cart: window.__MCH.state().cart }))));
  await wait(2000);
  await pg.evaluate(() => window.__BASE141.openHome()); await wait(2000);
  log(await shot('home'));
  const t = await pg.evaluate(() => { const b = document.querySelector('.b41 [data-a="slot"][data-k="camp"]'); if (b) b.click(); return !!b; });
  log('tile', t);
  for (let i = 0; i < 40; i++) { const s = await pg.evaluate(() => window.__MCH.state()); if (i % 4 === 0) log('t', JSON.stringify({ on: s.on, fly: s.cam.fly, cb: s.cartBusy, cam: s.camAt, v: s.viewAt, arr: s.arrivals })); if (s.on && !s.cam.fly && s.arrivals > 0) break; await wait(500); }
  await wait(1500); log(await shot('after-cart'));
  log('in', JSON.stringify(await pg.evaluate(() => { const s = window.__MCH.state(); return { inv: s.inv, cart: s.cart, arrivals: s.arrivals, mode: s.mode }; })));
};
