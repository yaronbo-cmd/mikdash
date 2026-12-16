/* ── g170 (build 170) ── real in-game shots of the prototype (the player's camera, the HUD, the game's own hour — no free camera):
 *   node tools/g170/shots.cjs [page=dist/golshim.html] [outdir=/tmp/g170] [bot=normal] [w=800] [h=360]
 * Plays with the page's own robot hands (&bot=) and shoots: the wave coming, the entry ("תפסת!"), the jump, the landing, the end. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [page0 = 'dist/golshim.html', out = '/tmp/g170', botK = 'normal', w = '800', h = '360', extra = ''] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const logs = []; p.on('console', (m) => logs.push(m.type() + ': ' + m.text())); p.on('pageerror', (e) => logs.push('ERR ' + e.message));
  await p.goto('file://' + path.resolve(page0) + `#golshim=proto&bot=${botK}${process.env.NOFPS ? "" : "&fps"}${extra}`);
  await p.waitForFunction(() => globalThis.__G170 && globalThis.__G170.W, null, { timeout: 60000 });
  const shot = async (n) => { await p.screenshot({ path: `${out}/${n}.png` }); console.log('shot', n); };
  const got = {}; const t0 = Date.now();
  await p.waitForTimeout(1500); await shot('00-open');
  while (Date.now() - t0 < 600000) {
    const s = await p.evaluate(() => { const W = __G170.W, H = W && W.waves; const w = H && H.find((x) => x.state === 'come' && !x.tried); const u = w ? W.z - w.zc : null;
      return { ph: W.phase, t: W.t, ride: !!W.ride, air: !!W.air, airT: W.air ? W.air.t : 0, high: W.air && W.air.high, lands: W.st.landings.length, entries: W.st.entries.length, near: w ? (u - 2 * w.Lf) : null, open: w ? (u <= 2 * w.Lf && u >= 0) : false, s: w && u <= 2 * w.Lf && u >= 0 ? u / (2 * w.Lf) : null, z: W.z }; });
    if (!got.come && s.near != null && s.near < 8 && s.near > 0) { got.come = 1; await shot('01-wave-coming'); }
    if (!got.window && s.open && s.s < 0.75) { got.window = 1; await shot('02-gold-under-raft'); }
    if (!got.enter && s.ride) { got.enter = 1; await shot('03-entry-taafsta'); }
    if (!got.jump && s.air && s.high && s.airT > 0.25) { got.jump = 1; await shot('04-jump'); }
    if (got.jump && !got.land && !s.air && s.lands > 0) { got.land = 1; await shot('05-landing'); }
    if (s.ph === 'end') { await p.waitForTimeout(2500); await shot('06-end'); break; }
    await p.waitForTimeout(40);
  }
  const sum = await p.evaluate(() => ({ sum: __G170.summary(), fr: __G170.frames().length }));
  console.log(JSON.stringify(sum)); console.log(logs.filter((l) => /ERR|error/i.test(l)).slice(0, 10).join('\n'));
  await b.close();
})();
