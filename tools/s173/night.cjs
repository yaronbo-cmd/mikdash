/* ── s173 ── "המתליע בלילה" robot: node tools/s173/night.cjs <lv> [outDir] [bot=night|nightwrong] [w] [h] */
const { chromium } = require('playwright'); const path = require('path');
const [lv = '1', out = '/tmp/nt', bot = 'night', w = '915', h = '412'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: true });
  const logs = []; p.on('pageerror', (e) => logs.push('ERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join('|'))); p.on('console', (m) => { if (m.type() === 'error') logs.push('CERR ' + m.text()); });
  await p.goto('file://' + path.resolve('dist/sod.html') + `#sod=night${lv}` + (bot ? `&bot=${bot}` : ''));
  await p.waitForFunction(() => globalThis.__NIGHT, null, { timeout: 30000 });
  const shots = []; let k = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    const s = await p.evaluate(() => __NIGHT.state());
    if (s.phase === 'play' && s.seen && !shots.includes(s.cur)) { shots.push(s.cur); await p.screenshot({ path: `${out}/n${lv}-log${s.cur}.png` }); }
    if (s.phase === 'end' && lv !== '3') break;
    if (s.ending) { await p.waitForTimeout(5000); await p.screenshot({ path: `${out}/n${lv}-seam.png` }); await p.waitForTimeout(3500); break; }
    await p.waitForTimeout(150); k++;
  }
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${out}/n${lv}-end.png` });
  console.log(JSON.stringify(await p.evaluate(() => ({ st: __S173.state(), bot: __NIGHT.bot.log }))));
  console.log(logs.slice(0, 8).join('\n'));
  await b.close();
})();
