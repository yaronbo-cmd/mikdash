/* ── s173 ── "היכן הארון?" inside the real game: the midrash hub tile appears only after the bow; #aron opens it; points into the purse.
 *  node tools/s173/aron-game.cjs [outDir] */
const { chromium } = require('playwright'); const path = require('path');
const [out = '/tmp/ar'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, hasTouch: true });
  const logs = []; p.on('pageerror', (e) => logs.push('ERR ' + e.message));
  const url = 'file://' + path.resolve('dist/play.html');
  await p.goto(url + '#midrash');
  await p.waitForFunction(() => globalThis.__MIDRASH && document.querySelector('.m147'), null, { timeout: 120000 });
  await p.waitForTimeout(1500);
  const r = {};
  r.tileBefore = await p.evaluate(() => !!document.querySelector('[data-u="aron"]'));
  // the bow happened (the light page or the game wrote the save)
  await p.evaluate(() => { localStorage.setItem('mikdash.sod.v1', JSON.stringify({ v: 1, at: Date.now(), sod: { slabKnocks: 2, bowed: true, lineSeg: 1, match: [false, false, false] } })); __MIDRASH.close(); __MIDRASH.open(); });
  await p.waitForTimeout(800);
  r.tileAfter = await p.evaluate(() => !!document.querySelector('[data-u="aron"]'));
  await p.screenshot({ path: out + '/g0-hub.png' });
  const pts0 = await p.evaluate(() => { const g = __MIDRASH.state; return null; });
  await p.click('[data-u="aron"]'); await p.waitForFunction(() => globalThis.__ARON, null, { timeout: 20000 }); await p.waitForTimeout(800);
  r.purse0 = await p.evaluate(() => document.querySelector('.mg-purse') && document.querySelector('.mg-purse').innerText);
  for (const i of [0, 1, 2]) { await p.evaluate((i) => __ARON.attempt(i, i), i); await p.waitForTimeout(i === 2 ? 2400 : 1400); }
  r.purse1 = await p.evaluate(() => document.querySelector('.mg-purse') && document.querySelector('.mg-purse').innerText);
  await p.screenshot({ path: out + '/g1-done.png' });
  r.save = await p.evaluate(() => JSON.parse(localStorage.getItem('mikdash.sod.v1')).sod.match);
  await p.click('.mg-x'); await p.waitForTimeout(800);
  r.tileText = await p.evaluate(() => document.querySelector('[data-u="aron"]') && document.querySelector('[data-u="aron"]').innerText);
  // replay pays nothing
  await p.click('[data-u="aron"]'); await p.waitForTimeout(800);
  r.replayDone = await p.evaluate(() => __ARON.done);
  console.log(JSON.stringify(r, null, 1)); console.log(logs.slice(0, 8).join('\n'));
  await b.close();
})();
