/* ── s173 ── the full game pays what the secret owes and hands in its titles: node tools/s173/bridge-game.cjs */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1 });
  const logs = []; p.on('pageerror', (e) => logs.push('ERR ' + e.message));
  const url = 'file://' + path.resolve('dist/play.html');
  await p.goto(url); await p.evaluate(() => localStorage.setItem('mikdash.sod.v1', JSON.stringify({ v: 1, at: Date.now() + 9e9, sod: { bowed: true, wayPaid: true, arcDone: true, owed: 130 } })));
  await p.goto(url + '#midrash'); await p.reload();
  await p.waitForFunction(() => globalThis.__MIDRASH && document.querySelector('.m147'), null, { timeout: 120000 });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('mikdash.sod.v1')).sod; const B = globalThis.__BASE141; return { owed: s.owed, granted: s.granted, owns: B && B.owns ? ['sod-title-yodea', 'sod-title-kav', 'sod-seal-gold'].map((id) => B.owns(id)) : 'no base api', purse: B && B.purse ? B.purse() : null }; });
  console.log(JSON.stringify(r)); console.log(logs.slice(0, 5).join('\n'));
  await b.close();
})();
