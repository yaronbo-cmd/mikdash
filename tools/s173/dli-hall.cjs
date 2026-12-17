/* ── s173 ── the bucket chain in the games hall: hidden before the 1981 chapter, shown after; a robot run of level 1 settles points.
 *  node tools/s173/dli-hall.cjs [outDir] */
const { chromium } = require('playwright'); const path = require('path');
const [out = '/tmp/dl'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, hasTouch: true });
  const logs = []; p.on('pageerror', (e) => logs.push('ERR ' + e.message));
  const url = 'file://' + path.resolve('dist/play.html');
  await p.goto(url + '#ulam');
  await p.waitForFunction(() => globalThis.__ULAM && document.querySelector('.u142, .u-hall, [class*="u-"]'), null, { timeout: 120000 });
  await p.waitForTimeout(2000);
  const r = {};
  const tabHas = () => p.evaluate(async () => { const t = [...document.querySelectorAll('button')].find((x) => /חיי המקדש/.test(x.textContent)); if (t) t.click(); await new Promise((r) => setTimeout(r, 700)); return [...document.querySelectorAll('[class*="g-"]')].map((e) => e.className).filter((c) => /g-(dli|shearim|shomrim)\b/.test(c)).map((c) => c.match(/g-(\w+)/)[1]); });
  r.before = await tabHas();
  await p.evaluate(() => { localStorage.setItem('mikdash.sod.v1', JSON.stringify({ v: 1, at: Date.now() + 1e6, sod: { bowed: true, ch81: 4 } })); });
  await p.evaluate(() => { __ULAM.close && __ULAM.close(); }); await p.waitForTimeout(300);
  await p.evaluate(() => __ULAM.open()); await p.waitForTimeout(1500);
  r.after = await tabHas();
  await p.screenshot({ path: out + '/h0-tab.png' });
  r.pts0 = await p.evaluate(() => __ULAM.state && JSON.stringify(__ULAM.state()).slice(0, 0));
  // a run of level 1 by the robot's hands
  const runP = p.evaluate(() => __ULAM.play('dli', 1).then((x) => ({ grade: x && x.grade, score: x && x.score, stats: x && x.stats })));
  await p.waitForFunction(() => globalThis.__DLI && __DLI.ch && __DLI.ch.chain, null, { timeout: 30000 });
  let shot = false;
  const iv = setInterval(async () => { try { await p.evaluate(() => { const c = __DLI.ch, ch = c.chain; if (!ch) return; c.botFill = ch.fill < 0.8 && !ch.waiting; if (ch.fill >= 0.78 && ch.hand.phase === 'open' && ch.telling <= 0) c.swipe(0.5); }); if (!shot) { shot = true; setTimeout(() => p.screenshot({ path: out + '/h1-run.png' }).catch(() => {}), 2500); } } catch (e) { /* */ } }, 60);
  // the chain card: home after
  const res = await Promise.race([runP, new Promise((r) => setTimeout(() => r('timeout'), 120000))]).catch((e) => 'ERR ' + e.message);
  clearInterval(iv);
  r.run = res;
  await p.waitForTimeout(500); await p.screenshot({ path: out + '/h2-end.png' });
  r.last = await p.evaluate(() => window.__ULAM_LAST && { pts: window.__ULAM_LAST.rc && window.__ULAM_LAST.rc.pts, grade: window.__ULAM_LAST.result });
  r.hall = await p.evaluate(() => JSON.parse(localStorage.getItem('mikdash.sod.v1')).sod.hall);
  console.log(JSON.stringify(r, null, 1)); console.log(logs.slice(0, 6).join('\n'));
  await b.close();
})();
