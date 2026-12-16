/* ── s173b ── stage 2 played by the page's robot (&bot=way): real in-game shots at each beat + the run's times.
 * node tools/s173/run2.cjs [hash=#sod=line&bot=way] [out=/tmp/s173b] [w=915] [h=412] [maxS=480] */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [hash = '#sod=line&bot=way', out = '/tmp/s173b', w = '915', h = '412', maxS = '480'] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: true });
  const logs = []; p.on('console', (m) => logs.push(m.type() + ': ' + m.text())); p.on('pageerror', (e) => logs.push('ERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  await p.goto('file://' + path.resolve('dist/sod.html') + hash);
  await p.waitForFunction(() => globalThis.__S173 && __S173.state().loaded, null, { timeout: 60000 });
  const shot = async (n) => { await p.screenshot({ path: `${out}/${n}.png` }); const s = await p.evaluate(() => __S173.state()); console.log('shot', n, JSON.stringify({ mode: s.mode, kid: s.kid, way: s.way, c81: s.c81, log: s.log.slice(-3) })); };
  const got = {}; const t0 = Date.now(); let lastS = -1, stuck = 0;
  while (Date.now() - t0 < +maxS * 1000) {
    const s = await p.evaluate(() => __S173.state()); const W = s.way || {}, C = s.c81;
    const once = async (k, cond, n) => { if (!got[k] && cond) { got[k] = 1; await shot(n); } };
    await once('a', W.lit > 40, '11-line-door');
    await once('b', W.s > 90, '12-line-out-east');
    await once('c', s.log.some((l) => l.startsWith('jump1-arrive')), '13-jump1-stand');
    await once('d', W.jump1, '14-jump1-locked');
    await once('e', W.lights >= 4, '15-north-lights');
    await once('f', s.log.some((l) => l.startsWith('jump2-arrive')), '16-jump2-stand');
    await once('g', W.jump2, '17-jump2-locked');
    await once('h', s.log.some((l) => l.startsWith('pass')), '18-passage-head');
    await once('i', W.torch, '19-torch');
    await once('j', s.mode === 'arc' && W.arc > 0.4, '20-arch-drag');
    await once('k', W.arcDone, '21-arch-done');
    await once('l', W.peak, '22-peak2-start');
    if (W.peak && !got.l2) { await p.waitForTimeout(4200); got.l2 = 1; await shot('23-peak2'); }
    await once('m', W.zman, '24-zman-0');
    await once('n', W.zman && W.station === 1, '25-zman-1981');
    await once('o', C && C.s > 3, '26-81-walk');
    await once('p', C && C.found && C.found[0], '27-81-disc1');
    await once('q', C && C.mode === 'buckets' && C.fill > 0.5, '28-81-buckets');
    await once('r', C && C.mode === 'buckets' && C.level === 3, '29-81-buckets-3');
    await once('s', C && C.s > 40, '30-81-mud');
    await once('t', C && C.mode === 'listen', '31-81-listen');
    await once('u', C && C.listen && C.listen.seq > 2.5, '32-81-echo');
    await once('v', !C && got.t && W.zman && W.station === 2, '33-today');
    if (s.log.includes('card')) { await p.waitForTimeout(600); await shot('34-card'); break; }
    const pos = s.kid.x * 1000 + s.kid.z; if (Math.abs(pos - lastS) < 0.01 && s.mode === 'normal' && !C) { if (++stuck > 150) { await shot('99-stuck'); console.log('STUCK'); break; } } else stuck = 0; lastS = pos;
    await p.waitForTimeout(80);
  }
  const s = await p.evaluate(() => __S173.state());
  console.log('FINAL', JSON.stringify(s));
  console.log(logs.filter((l) => /ERR|error/i.test(l)).slice(0, 12).join('\n'));
  await b.close();
})();
