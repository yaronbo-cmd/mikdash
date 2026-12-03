// phase "screens" (build 143): every new screen at this viewport, for the eye and two checks — every visible button ≥ 44 CSS px,
// nothing outside the viewport: the hall (scrolled to each end), the catalog, the kela / migdal / daily screens, a kela level in play
// (25, Goliath) and a migdal level in play (22, wind), then out by the pause menu (no trace).
const PL = require('./p143-integ-play.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  const ok = (name, c, d = '') => { o.results.push({ name, ok: !!c }); log(`${name}: ${c ? 'OK' : 'FAIL'} ${d}`); };
  const vp = pg.viewportSize(), tag = `${vp.width}x${vp.height}`;
  const audit = (scope) => pg.evaluate((scope) => {
    const W = innerWidth, H = innerHeight, small = [], off = [];
    for (const b of document.querySelectorAll(scope + ' button')) {
      if (!b.offsetParent || b.disabled) continue; const r = b.getBoundingClientRect(); if (!r.width) continue;
      if (b.closest('.u-cards,.u-lvs,.u-lvgrid,.u-tiles')) { if (r.right < 0 || r.left > W) continue; }   // (scrolled lists)
      if (r.width < 43.5 || r.height < 43.5) small.push(`${b.dataset.u || b.className.split(' ')[0]} ${Math.round(r.width)}×${Math.round(r.height)}`);
      if ((r.left < -0.5 || r.right > W + 0.5 || r.top < -0.5 || r.bottom > H + 0.5) && !b.closest('.u-cards,.u-lvs,.u-lvgrid,.u-tiles,[class*=scroll]')) off.push(b.dataset.u || b.className.split(' ')[0]);
    }
    return { small, off };
  }, scope);
  const check = async (what, scope = '.u142') => { const a = await audit(scope); ok(`${tag} ${what}: buttons ≥ 44, none off screen`, !a.small.length && !a.off.length, JSON.stringify(a)); };
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
  await pg.evaluate(() => window.__ULAM.open()); await pg.waitForSelector('.u142 .u-hall'); await wait(1500);
  if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
  await shot(`screens-${tag}-hall`); await check('hall');
  await pg.evaluate(() => { const r = document.querySelector('.u142 .u-cards'); r.scrollBy({ left: -3000 }); }); await wait(900); await shot(`screens-${tag}-hall-end`);
  await click('.u142 [data-u=all]', 'catalog'); await wait(900); await shot(`screens-${tag}-catalog`); await check('catalog');
  await click('.u142 .u-cat [data-u=back]'); await wait(500);
  for (const g of ['kela', 'migdal', 'daily']) {
    await pg.evaluate((g) => { location.hash = '#' + g; }, g); await wait(2400);
    await shot(`screens-${tag}-${g}-screen`); await check(g + ' screen');
  }
  await pg.evaluate(() => window.__ULAM.close()); await wait(400);
  // kela 25 in play: the aim, then out
  await pg.evaluate(() => { location.hash = '#kela25'; }); await wait(2400);
  await click('.u142 .u-side [data-u=play]', 'play');
  for (let i = 0; i < 60; i++) { const s = await pg.evaluate(() => window.__KB.st()); if (s && s.card) { const b = await pg.$('.kl-ov.on .kl-btn'); if (b) await b.click(); } else if (s && s.ready) break; await wait(200); }
  await wait(3000);
  const s = await pg.evaluate(() => window.__KB.st());
  ok(`${tag} kela pause button ≥ 44`, s.pause.width >= 44 && s.pause.height >= 44, `${s.pause.width}×${s.pause.height}`);
  await pg.mouse.click(s.pause.x + s.pause.width / 2, s.pause.y + s.pause.height / 2); await wait(400); await shot(`screens-${tag}-kela-pause`);
  await check('kela pause menu', '.u142-run'); await click('.kl-ov.on .kl-btn[data-a=go]', 'go'); await wait(600);
  const plan = await pg.evaluate(() => window.__KB.plan());
  const press = { x: s.root.w * 0.62, y: s.root.h * 0.55 };
  await pg.mouse.move(press.x, press.y); await pg.mouse.down(); for (let k = 1; k <= 8; k++) { await pg.mouse.move(press.x + plan.pull.x * k / 8, press.y + plan.pull.y * k / 8); await wait(14); }
  await wait(200); await shot(`screens-${tag}-kela25-aim`); await pg.mouse.up(); await wait(900); await shot(`screens-${tag}-kela25-flight`);
  { const q = await pg.evaluate(() => window.__KB.st()); if (q && !q.over) await PL.kela(o, `screens-${tag}-kela25-rest`, { shots: false }); }
  await require('./p143-integ-lib.cjs').waitEnd(pg, wait, shot, `screens-${tag}-kela25`);
  await require('./p143-integ-lib.cjs').answer(pg, wait, 'home'); await wait(800);
  await pg.evaluate(() => window.__ULAM.close()); await wait(400);
  // migdal 22 in play: wind, a few stones, then out
  await pg.evaluate(() => { location.hash = '#migdal22'; }); await wait(2400);
  await click('.u142 .u-side [data-u=play]', 'play');
  await PL.migdal(o, `screens-${tag}-migdal22`, { maxStones: 6 });
  await wait(700); await shot(`screens-${tag}-migdal22-6stones`);
  const m = await pg.evaluate(() => window.__MB.st());
  const btns = await pg.evaluate(() => [...document.querySelectorAll('.u142-run button')].filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return [b.className.split(' ')[0], Math.round(r.width), Math.round(r.height)]; }));
  ok(`${tag} migdal buttons ≥ 44`, btns.every(([, w, h]) => w >= 44 && h >= 44), JSON.stringify(btns));
  await pg.mouse.click(m.L.pause.x, m.L.pause.y); await wait(400); await shot(`screens-${tag}-migdal-pause`);
  await click('.u142-run .mg-btn.out', 'out'); await wait(1200);
  await pg.evaluate(() => window.__ULAM.close()); await wait(400);
};
