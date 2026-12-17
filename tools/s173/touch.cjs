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
  // ── stage 2 (parts 4–6) ──
  const load2 = async (h) => { await p.goto('about:blank'); await p.goto('file://' + path.resolve(page0) + h); await p.waitForFunction(() => globalThis.__S173 && __S173.state().loaded, null, { timeout: 60000 }); await p.evaluate(() => { const b = document.querySelector('#sod-ui .s-card button'); if (b) b.click(); }); await p.waitForTimeout(400); };
  // 5. the arch: a real thumb drag from one end to the other; leaving the 48 px corridor keeps the progress
  await load2('#sod=arc'); await p.waitForTimeout(2600);
  let S = await p.evaluate(() => __S173.way.arcScreen().map((q) => [Math.round(q.x), Math.round(q.y)]));
  ok('arch: mode arc on the landing with the torch', (await st()).mode === 'arc');
  await touch('touchStart', [[S[0][0], S[0][1], 7]]);
  for (let k = 1; k <= 30; k++) { await touch('touchMove', [[S[k][0], S[k][1], 7]]); await p.waitForTimeout(16); }
  const a1 = (await st()).way.arc;
  await touch('touchMove', [[S[30][0], S[30][1] + 120, 7]]); await p.waitForTimeout(60); await touch('touchEnd', []);
  const a2 = (await st()).way.arc; ok('arch: half drag kept after leaving the corridor', a1 > 0.35 && Math.abs(a2 - a1) < 0.02, a1 + ' → ' + a2);
  S = await p.evaluate(() => __S173.way.arcScreen().map((q) => [Math.round(q.x), Math.round(q.y)]));
  await touch('touchStart', [[S[30][0], S[30][1], 8]]);
  for (let k = 31; k <= 64; k++) { await touch('touchMove', [[S[k][0], S[k][1], 8]]); await p.waitForTimeout(16); }
  await touch('touchEnd', []); await p.waitForTimeout(100);
  ok('arch: picked up from the head and finished', (await st()).way.arcDone === true);
  // 6. the timeline: a drag on the bar moves the stop; a tap on the lit opening at 1981 goes in
  await load2('#sod=zman'); await p.waitForTimeout(2800);
  const bar = await p.evaluate(() => { const r = document.querySelector('#sod-ui .s-zman').getBoundingClientRect(); return [r.left, r.right, r.top + 49]; });
  await touch('touchStart', [[bar[1] - 4, bar[2], 9]]); for (let k = 1; k <= 12; k++) { await touch('touchMove', [[bar[1] - 4 - (k * (bar[1] - bar[0]) / 2) / 12, bar[2], 9]]); await p.waitForTimeout(16); } await touch('touchEnd', []);
  await p.waitForTimeout(150); ok('timeline: drag to the middle → 1981', (await st()).way.station === 1);
  const d81 = await p.evaluate(() => __S173.way.door81Screen()); await touch('touchStart', [[d81.x, d81.y, 10]]); await p.waitForTimeout(60); await touch('touchEnd', []);
  await p.waitForTimeout(400); ok('timeline: a tap on the lit opening → 1981', !!(await st()).c81, JSON.stringify(d81));
  // 7. 1981: the left thumb walks; the buckets: the right thumb holds the water, a left swipe hands over
  await p.waitForTimeout(3200); const s0 = (await st()).c81.s;
  await touch('touchStart', [[W * 0.2, H * 0.6, 11]]); await touch('touchMove', [[W * 0.2, H * 0.6 - 60, 11]]); await p.waitForTimeout(1200); await touch('touchEnd', []);
  ok('1981: the left thumb walks in', (await st()).c81.s > s0 + 1.5, s0 + ' → ' + (await st()).c81.s);
  await load2('#sod=buckets'); await p.waitForTimeout(2500);
  ok('buckets: the chain is on', (await st()).c81 && (await st()).c81.mode === 'buckets');
  let got = 0;
  for (let n = 0; n < 2; n++) {
    await touch('touchStart', [[W * 0.8, H * 0.5, 12]]);
    await p.waitForTimeout(1540);   // (level 1 fills to the line in 1.6 s: a thumb that lets go just under it)
    await touch('touchEnd', []);
    for (let t = 0; t < 60; t++) { const c = (await st()).c81; if (c.hand === 'open') break; await p.waitForTimeout(40); }
    await touch('touchStart', [[W * 0.35, H * 0.6, 13]]); await touch('touchMove', [[W * 0.35 - 25, H * 0.6, 13]]); await p.waitForTimeout(16); await touch('touchMove', [[W * 0.35 - 60, H * 0.6, 13]]); await touch('touchEnd', []);
    await p.waitForTimeout(n ? 2000 : 400); got = (await st()).c81.grades.length;   // (a late hand-over waits for the next open hand)
  }
  ok('buckets: fill by holding, hand over by a left swipe (2 buckets)', got >= 2, JSON.stringify((await st()).c81.grades));
  ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  process.exit(res.every((r) => r[1]) ? 0 : 1);
})();
