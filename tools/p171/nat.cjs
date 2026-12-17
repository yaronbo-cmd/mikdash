const { chromium } = require('playwright');
(async () => {
  const [hash, tag] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERR', String(e).slice(0, 200)));
  await p.addInitScript(`window.__FORCE_Q="high";${process.env.OFF?"window.__LOOK_OFF=true;":""}`);
  await p.goto('file:///home/user/mikdash/dist/test.html' + hash);
  await p.waitForFunction('window.__T && window.__T.booted', null, { timeout: 240000 });
  for (let i = 0; i < 5; i++) {
    await p.waitForTimeout(6000);
    await p.screenshot({ path: `nat/${tag}-${i}.jpg`, quality: 80, type: 'jpeg' });
    const btn = await p.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.offsetParent && e.getBoundingClientRect().width > 60).map(e => e.innerText.trim().slice(0, 30)).slice(0, 12).join(' | '));
    console.log(i, btn);
    // tap the first big "go" style button if any
    await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(e => e.offsetParent && /יאללה|לעבודה|התחל|המשך|קדימה|בוא/.test(e.innerText)); if (bs[0]) bs[0].click(); });
  }
  await b.close();
})();
