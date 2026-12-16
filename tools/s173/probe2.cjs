/* ── s173b ── load a stage-2 link, wait, shoot: node tools/s173/probe2.cjs <hash> <out.png> [waitMs=4000] [w=915] [h=412] [js] */
const { chromium } = require('playwright'); const path = require('path');
const [hash, out, wait = '4000', w = '915', h = '412', js = ''] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: true });
  const logs = []; p.on('console', (m) => logs.push(m.type() + ': ' + m.text())); p.on('pageerror', (e) => logs.push('ERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  await p.goto('file://' + path.resolve('dist/sod.html') + hash);
  await p.waitForFunction(() => globalThis.__S173 && __S173.state().loaded, null, { timeout: 60000 }).catch(() => logs.push('ERR not loaded'));
  await p.evaluate(() => { const c = document.querySelector('.s-card button'); if (c) c.click(); });
  if (js) await p.evaluate(js);
  await p.waitForTimeout(+wait);
  await p.screenshot({ path: out });
  console.log(JSON.stringify(await p.evaluate(() => __S173.state())));
  console.log(logs.filter((l) => /ERR|error/i.test(l)).slice(0, 10).join('\n'));
  await b.close();
})();
