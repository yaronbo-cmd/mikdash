/* ── s173 (build 173) ── the touch rules of parts 2–3 through REAL touches (CDP Input.dispatchTouchEvent → the browser's own pointer
 * events, as a phone): node tools/s173/touch.cjs [page=dist/sod.html]. Prints PASS/FAIL per check; exit 1 on a failure. */
const { chromium } = require('playwright');
const path = require('path');
const page0 = process.argv[2] || 'dist/sod.html';
const W = 800, H = 360;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const res = []; const ok = (name, c, info = '') => { res.push([name, c]); console.log((c ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); };
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: q[2] != null ? q[2] : i, radiusX: 8, radiusY: 8, force: 1 })) });
  const st = () => p.evaluate(() => __S173.state());
  const load = async (h) => { await p.goto('about:blank'); await p.goto('file://' + path.resolve(page0) + h); await p.waitForFunction(() => globalThis.__S173 && __S173.state().loaded, null, { timeout: 60000 }); await p.evaluate(() => { const c = document.querySelector('#sod-ui .s-card'); if (c) c.remove(); }); await p.waitForTimeout(400); };
  const L = [W * 0.15, H * 0.85, 1], R = [W * 0.85, H * 0.85, 2];

  // 1. the bow: both thumbs held 1.6 s → the peak
  await load('#sod=bow');
  await touch('touchStart', [L]); await p.waitForTimeout(60); await touch('touchStart', [L, R]);
  await p.waitForTimeout(400); ok('bow: both zones → hold', (await st()).bow === 'hold');
  await p.waitForTimeout(600); ok('bow: locked after 0.8 s', (await st()).bow === 'locked');
  await p.waitForTimeout(700); const s1 = await st(); ok('bow: done after 1.5 s → the peak', s1.mode === 'cine' && s1.bowed && s1.lineSeg === 1, JSON.stringify({ mode: s1.mode, bowed: s1.bowed }));
  await touch('touchEnd', []);
  // 2. an early lift cancels; at once again possible
  await load('#sod=bow');
  await touch('touchStart', [L, R]); await p.waitForTimeout(500); await touch('touchEnd', [R].map((q) => [q[0], q[1], 2]).slice(0, 0)); // (lift both)
  await p.waitForTimeout(120); let s2 = await st(); ok('bow: early lift cancels', s2.bow === 'idle' && s2.mode === 'normal' && !s2.bowed);
  await touch('touchStart', [L, R]); await p.waitForTimeout(1700); s2 = await st(); ok('bow: again at once', s2.mode === 'cine'); await touch('touchEnd', []);
  // 3. a drift before the lock (> 2 × the slop) cancels; after the lock it does not
  await load('#sod=bow');
  await touch('touchStart', [L, R]); await p.waitForTimeout(300); await touch('touchMove', [[L[0] + 40, L[1], 1], R]); await p.waitForTimeout(100);
  ok('bow: drift of 40 px before the lock cancels', (await st()).bow === 'idle'); await touch('touchEnd', []);
  await p.waitForTimeout(350);
  await touch('touchStart', [L, R]); await p.waitForTimeout(900); await touch('touchMove', [[L[0] + 60, L[1] - 20, 1], R]); await p.waitForTimeout(800);
  ok('bow: a drift after the lock does not cancel', (await st()).mode === 'cine'); await touch('touchEnd', []);
  // 4. pointercancel (a call, a system gesture) = a lift
  await load('#sod=bow');
  await touch('touchStart', [L, R]); await p.waitForTimeout(500); await touch('touchCancel', []); await p.waitForTimeout(150);
  ok('bow: pointercancel = a lift', (await st()).bow === 'idle');
  // 5. not by the slab → no bow; a known slab is needed
  await load('#sod=slab');
  await touch('touchStart', [L, R]); await p.waitForTimeout(1700); ok('bow: not available away from the known slab', (await st()).mode === 'normal'); await touch('touchEnd', []);
  // 6. the knock: a short touch of the right thumb on the odd slab within 3 amot → deep; twice → known
  await load('#sod=slab');
  await p.evaluate(() => { const S = __S173; S.kid.x = 104.8; S.kid.z = -53.5; S.cam.h = 0; });   // (south-west of the slab, looking north: the slab ahead on the right)
  await p.waitForTimeout(500);
  const scr = await p.evaluate(() => { const S = __S173, v = new S.camera.position.constructor(107 + 0.125, 6.05, -55.5 + 0.125).project(S.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
  const tap = async (x, y) => { await touch('touchStart', [[x, y, 5]]); await p.waitForTimeout(80); await touch('touchEnd', []); };
  if (scr[0] > W / 2) { await tap(scr[0], scr[1]); await touch('touchStart', [[scr[0], scr[1], 6]]); await touch('touchEnd', []); await p.waitForTimeout(150);
    ok('knock: a tap on the odd slab (right half) → 1; a second one at once (< 300 ms) ignored', (await st()).knocks === 1, JSON.stringify(scr.map(Math.round)));
    await p.waitForTimeout(350); await tap(scr[0], scr[1]); await p.waitForTimeout(150); ok('knock: the second knock → known', (await st()).knocks === 2); }
  else ok('knock: the slab on the right half of the screen for the test', false, JSON.stringify(scr));
  // 7. a drag on the right half turns the camera and is no knock
  const before = await p.evaluate(() => __S173.cam.h);
  await touch('touchStart', [[W * 0.7, H * 0.5, 7]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[W * 0.7 + i * 10, H * 0.5, 7]]); await p.waitForTimeout(16); } await touch('touchEnd', []);
  const after = await p.evaluate(() => __S173.cam.h); ok('camera: a right drag turns the look', Math.abs(after - before) > 0.2, (after - before).toFixed(2));
  ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  process.exit(res.every((r) => r[1]) ? 0 : 1);
})();
