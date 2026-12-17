// build 171 — rule 69, stage 11 probe: opens the goldsmith's work page (#chotem1) and logs the director's state and the corner's row.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 640 } }); const pg = await ctx.newPage(); const errs = [];
  if (process.env.CLOCK) await pg.clock.install({ time: new Date(process.env.CLOCK) });
  pg.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
  await pg.goto('file:///home/user/mikdash/dist/test.html' + (process.env.K0 ? '?k69=0' : '') + (process.env.HASH || '#chotem1'));
  await pg.waitForFunction('window.__T && window.__T.booted', null, { timeout: 300000, polling: 500 });
  const st = () => pg.evaluate(() => { const H = __T.game.h109, s = H.state(); return JSON.stringify({ site: H.site, ph: s.phase, m: s.mission, open: H.openList && H.openList().map((x) => x.id), run: __K69.K69.run, tz: __K69.shown('s11.tzoref', {}), modal: [...document.querySelectorAll('button')].filter((x) => x.offsetParent).map((x) => x.textContent.trim().slice(0, 14)).slice(0, 8) }); });
  const N = +(process.env.N || 20);
  for (let i = 0; i < N; i++) { log(await st()); if (process.env.STEP) await pg.evaluate(process.env.STEP); await pg.waitForTimeout(3000); }
  await pg.screenshot({ path: '/home/user/scratch/k69/s11/probe.jpg', type: 'jpeg', quality: 80 });
  log('errors', errs.length, errs.slice(0, 5).join(' | ')); await b.close();
})();
