/* ── s173 (build 173) ── real in-game shots of the grey prototype (the player's camera, the HUD; no free camera), played by the page's
 * own robot hands: node tools/s173/shots.cjs [page=dist/sod.html] [out=/tmp/s173] [bot=all] [w=800] [h=360] [extra=&debug] */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [page0 = 'dist/sod.html', out = '/tmp/s173', botK = 'all', w = '800', h = '360', extra = '&debug'] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: true });
  const logs = []; p.on('console', (m) => logs.push(m.type() + ': ' + m.text())); p.on('pageerror', (e) => logs.push('ERR ' + e.message));
  await p.goto('file://' + path.resolve(page0) + `#sod=${botK === 'bow' ? 'bow' : 'slab'}&bot=${botK}${extra}`);
  await p.waitForFunction(() => globalThis.__S173 && __S173.state().loaded, null, { timeout: 60000 });
  const shot = async (n) => { await p.screenshot({ path: `${out}/${n}.png` }); const s = await p.evaluate(() => __S173.state()); console.log('shot', n, JSON.stringify(s)); };
  await p.waitForTimeout(800); await shot('00-open');
  const got = {}; const t0 = Date.now();
  while (Date.now() - t0 < 240000) {
    const s = await p.evaluate(() => __S173.state());
    if (!got.stand && s.see.d < 2.5 && s.see.dev < 40 && s.see.dev > 16) { got.stand = 1; await shot('01-stand-not-aligned'); }
    if (!got.half && s.see.a > 0.45 && s.see.a < 0.75) { got.half = 1; await shot('02-aligning'); }
    if (!got.seen && s.seen) { got.seen = 1; await p.waitForTimeout(150); await shot('03-seen'); }
    if (!got.k1 && s.knocks === 1) { got.k1 = 1; await p.waitForTimeout(250); await shot('04-knock-odd'); }
    if (!got.k2 && s.knocks === 2) { got.k2 = 1; await p.waitForTimeout(250); await shot('05-known-gold'); }
    if (!got.bow && s.bow === 'locked') { got.bow = 1; await shot('06-bow-locked'); }
    if (!got.l6 && s.cine && s.cine.lit >= 6) { got.l6 = 1; await shot('07-lights-6'); }
    if (!got.fl && s.cine && s.cine.lit >= 13 && s.cine.t > 5.6) { got.fl = 1; await shot('08-peak'); }
    if (!got.q && s.cine && s.cine.t > 8.2) { got.q = 1; await shot('09-quote'); }
    if (s.cine && s.cine.done) { await p.waitForTimeout(1600); await shot('10-back-gold-line'); break; }
    if (botK === 'see' && got.seen) break;
    if (botK === 'knock' && got.k2) break;
    await p.waitForTimeout(40);
  }
  console.log(JSON.stringify(await p.evaluate(() => __S173.state())));
  console.log(logs.filter((l) => /ERR|error|warn/i.test(l)).slice(0, 12).join('\n'));
  await b.close();
})();
