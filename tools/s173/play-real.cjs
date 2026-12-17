/* ── s173 ── the real entry #sod=play: the player's save, the candle by the door when stage 5's wood3 is done, the night level writes
 * the real save, the points owed.  node tools/s173/play-real.cjs [out] */
const { chromium } = require('playwright'); const path = require('path');
const [out = '/tmp/pr'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, hasTouch: true });
  const logs = []; p.on('pageerror', (e) => logs.push('ERR ' + e.message));
  const url = 'file://' + path.resolve('dist/sod.html');
  await p.goto(url + '#sod=slab'); await p.waitForFunction(() => globalThis.__S173 && __S173.state && __S173.state().loaded, null, { timeout: 60000 });
  const r = {};
  r.testLinkCandle = await p.evaluate(() => !!__S173.candle);
  r.testLinkWrote = await p.evaluate(() => localStorage.getItem('mikdash.sod.v1'));
  await p.evaluate(() => { localStorage.setItem('bh_beta2', JSON.stringify({ v: 6, h130: { done: ['wood1', 'wood2', 'wood3'] } })); localStorage.setItem('mikdash.sod.v1', JSON.stringify({ v: 1, at: Date.now(), sod: { slabKnocks: 2, bowed: true, lineSeg: 1, owed: 0 } })); });
  await p.goto(url + '#sod=play'); await p.reload(); await p.waitForFunction(() => globalThis.__S173 && __S173.state && __S173.state().loaded, null, { timeout: 60000 });
  await p.evaluate(() => { const c = document.querySelector('.s-card button'); if (c) c.click(); });
  r.real = await p.evaluate(() => ({ real: __S173.real, bowed: __S173.st.bowed, candle: !!__S173.candle }));
  await p.waitForTimeout(1500); await p.screenshot({ path: out + '/p0-door.png' });
  await p.evaluate(() => __S173.enterNight()); await p.waitForFunction(() => globalThis.__NIGHT, null, { timeout: 10000 });
  await p.evaluate(() => document.querySelector('.n-wick').click()); await p.waitForTimeout(1500);
  // play level 1 right by the robot's hand: decide each log by the truth
  for (let i = 0; i < 3; i++) { await p.waitForFunction(() => __NIGHT.state().phase === 'play', null, { timeout: 10000 }); await p.evaluate(() => { const N = __NIGHT; N.decide(N.R && N.state().cur >= 0 ? (['n1a', 'n1c'].includes(['n1a', 'n1b', 'n1c'][N.state().cur]) ? 'out' : 'clean') : 'out'); }); await p.waitForTimeout(1600); }
  await p.waitForTimeout(800);
  r.night = await p.evaluate(() => __NIGHT.state());
  r.save = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('mikdash.sod.v1')).sod; return { nightLevel: s.nightLevel, nightBest: s.nightBest, owed: s.owed }; });
  console.log(JSON.stringify(r, null, 1)); console.log(logs.slice(0, 6).join('\n'));
  await b.close();
})();
