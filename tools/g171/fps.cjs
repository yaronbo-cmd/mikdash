/* ── speed addendum ── measures frames per second of the golshim page for some hash variants (swiftshader, 800×360):
 *   node tools/g171/fps.cjs [page] "&tier=0" "&mehirut=0" ... */
const { chromium } = require('playwright'); const path = require('path');
const [page0 = 'dist/golshim.html', ...vars] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const v of vars.length ? vars : ['']) {
    const p = await b.newPage({ viewport: { width: 800, height: 360 }, deviceScaleFactor: 1 });
    const dbg = (v.match(/dbg=([a-z,]+)/) || [])[1] || ''; await p.addInitScript((d) => { globalThis.__SPDBG = d; if (d.includes('nosea')) globalThis.__SPDBG_NOSEA = 1; }, dbg);
    await p.goto('file://' + path.resolve(page0) + `#golshim=proto&bot=perfect&pr=1${v}`);
    await p.waitForFunction(() => globalThis.__G170 && globalThis.__G170.W && globalThis.__G170.W.phase === 'play', null, { timeout: 60000 });
    await p.waitForTimeout(20000);
    const r = await p.evaluate(() => { const f = __G170.frames(); const s = f.reduce((a, b) => a + b, 0); return { n: f.length, fps: +(f.length / s).toFixed(1), t: +__G170.W.t.toFixed(1) }; });
    console.log(v || '(default)', JSON.stringify(r));
    await p.close();
  }
  await b.close();
})();
