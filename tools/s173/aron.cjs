/* ── s173 ── "היכן הארון?" robot: node tools/s173/aron.cjs [outDir] [w=915] [h=412] — wrong drag, right drags (real pointer), shelf, viewer, study */
const { chromium } = require('playwright'); const path = require('path');
const [out = '/tmp/ar', w = '915', h = '412'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: true });
  const logs = []; p.on('pageerror', (e) => logs.push('ERR ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') logs.push('CERR ' + m.text()); });
  await p.goto('file://' + path.resolve('dist/sod.html') + '#sod=match');
  await p.waitForFunction(() => globalThis.__ARON, null, { timeout: 30000 });
  await p.waitForTimeout(800);
  await p.screenshot({ path: out + '/a0-start.png' });
  const box = async (sel) => (await p.locator(sel).boundingBox());
  const dragTo = async (t, s) => { const a = await box(`.ar-t[data-t="${t}"]`), c = await box(`.ar-s[data-s="${s}"]`);
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
    for (let k = 1; k <= 12; k++) await p.mouse.move(a.x + a.width / 2 + (c.x + c.width / 2 - a.x - a.width / 2) * k / 12, a.y + a.height / 2 + (c.y + c.height / 2 - a.y - a.height / 2) * k / 12);
    return async () => { await p.mouse.up(); await p.waitForTimeout(1500); }; };
  const res = {};
  let up = await dragTo(0, 1); await p.screenshot({ path: out + '/a1-dragging.png' }); await up();
  res.afterWrong = await p.evaluate(() => __S173.state());
  up = await dragTo(2, 2); await up(); await p.screenshot({ path: out + '/a2-first.png' });
  res.afterFirst = await p.evaluate(() => __S173.state());
  // tap-tap way for the second
  await p.click('.ar-t[data-t="0"]'); await p.click('.ar-s[data-s="0"]'); await p.waitForTimeout(1500);
  res.afterSecond = await p.evaluate(() => __S173.state());
  up = await dragTo(1, 1); await up(); await p.waitForTimeout(1800); await p.screenshot({ path: out + '/a3-all.png' });
  res.afterAll = await p.evaluate(() => __S173.state());
  await p.click('.ar-slot[data-k="2"]'); await p.waitForTimeout(600);
  const vc = await box('.ar-vcv'); await p.mouse.move(vc.x + vc.width / 2, vc.y + vc.height / 2); await p.mouse.down(); await p.mouse.move(vc.x + vc.width / 2 + 80, vc.y + vc.height / 2 + 10, { steps: 6 }); await p.mouse.up();
  await p.mouse.wheel(0, -300); await p.waitForTimeout(500);
  res.viewer = await p.evaluate(() => ({ zoom: __ARON.view.zoom, yaw: __ARON.view.yaw }));
  await p.screenshot({ path: out + '/a4-viewer.png' });
  await p.click('.ar-vx'); await p.click('[data-u="ar-study"]'); await p.waitForTimeout(400); await p.screenshot({ path: out + '/a5-study.png' });
  await p.click('.mg-pgo'); await p.click('.mg-x'); await p.waitForTimeout(3000);
  res.back = await p.evaluate(() => !!(globalThis.__S173 && __S173.state && __S173.state().mode));
  console.log(JSON.stringify(res, null, 1)); console.log(logs.join('\n'));
  await b.close();
})();
