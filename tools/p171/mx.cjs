// node mx.cjs DISTDIR OUTDIR Q DSF  ; env CAMS json, HASH, PRE (js to eval before shots)
const { chromium } = require('playwright');
(async () => {
  const [dist, out, q = 'high', dsf = '1'] = process.argv.slice(2);
  const cams = JSON.parse(process.env.CAMS);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1200 }, deviceScaleFactor: +dsf });
  p.on('pageerror', e => console.log('ERR', String(e).slice(0, 300)));
  await p.addInitScript(`window.__FORCE_Q=${JSON.stringify(q)};` + (process.env.INIT || ''));
  await p.goto('file://' + dist + '/test.html' + (process.env.HASH || ''));
  await p.waitForFunction('window.__T && window.__T.booted', null, { timeout: 240000 });
  await p.waitForTimeout(3000);
  console.log('keys', await p.evaluate('Object.keys(window.__T).join(",")'));
  console.log('txt', (await p.evaluate('document.body.innerText')).slice(0, 400).replace(/\n+/g, ' | '));
  if (process.env.PRE) console.log('pre', await p.evaluate(process.env.PRE));
  for (const [n, [pp, t]] of Object.entries(cams)) {
    await p.evaluate(([pp, t]) => { const T = window.__T; T.pause && T.pause(true); T.look(pp, t); T.render0(); T.render0(); }, [pp, t]);
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${out}/${n}.jpg`, quality: 88, type: 'jpeg' });
    console.log('shot', n);
  }
  if (process.env.POST) console.log('post', await p.evaluate(process.env.POST));
  await b.close();
})();
