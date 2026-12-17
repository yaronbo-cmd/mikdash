// build 171 — rule 69: SEE THE REMOVAL (run 5). Boots #stage=13 (CLOCK for daylight), plays the lintels' act (maltra) to its summary,
// clicks the summary's own "next", and at once takes a burst of screenshots (/home/user/scratch/k69/fade/f-N.jpg), logging per shot the
// fades running (__K69.FX.fades), the stand-in copies in the scene (name 'k69-fade') and the measured distance camera → crane (FX.last).
//   CLOCK=2026-12-16T08:00:00Z node tools/p171/k69-fade.cjs [n=8]
const { chromium } = require('playwright'); const fs = require('fs');
const N = +(process.argv[2] || 8);
const OUT = '/home/user/scratch/k69/fade/'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  if (process.env.CLOCK) await pg.clock.install({ time: new Date(process.env.CLOCK) });
  pg.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
  const wait = (ms) => pg.waitForTimeout(ms); const H = (f, a) => pg.evaluate(f, a);
  await pg.goto('file:///home/user/mikdash/dist/test.html#stage=13');
  await pg.waitForFunction('window.__T && window.__T.booted', null, { timeout: 400000, polling: 1000 });
  for (let i = 0; i < 150; i++) { if (await H(() => !!(__T.game.h109 && __T.game.h109.pack && __T.game.h109.pack.key === 'h136' && __T.game.h109.state().phase === 'walk'))) break; await wait(2000); }
  log('walk');
  const id = await H(() => { const q = __T.game.h109.openList().find((x) => x.k === 'maltra'); return q && q.id; });
  await H((id) => __T.game.h109._goId(id), id); await wait(1500); await H(() => __T.game.h109._tp());
  for (let i = 0; i < 60; i++) { if ((await H(() => __T.game.h109.state().phase)) === 'act') break; await wait(1500); if (i % 5 === 4) await H(() => __T.game.h109._tp()); }
  log('act', id); await wait(4000);
  await H(() => { __T.game.h109._end({ stars: 3 }); return 1; });
  for (let i = 0; i < 150; i++) {
    if (await H(() => !!document.querySelector('.b41-sumL button[data-a="next"]'))) break;
    await H(() => { const k = document.querySelector('.b41-cer [data-a="skip"]') || document.querySelector('[data-a="pick"]'); if (k) k.click(); });
    for (const sel of ['.b41-cer [data-a="later"]', '.b41-cer .pk', '.b41-sumL [data-a="p0"]']) { const el = await pg.$(sel); if (el && await el.isVisible()) { try { await el.click({ timeout: 4000, force: true }); } catch (e) { /* */ } break; } }
    await wait(1000);
  }
  log('summary up');
  const pre = await H(() => { const c = __T.camera || (__T.view && __T.view.camera); const p = c ? c.position : null; const P = __K69.OBJ['s13.crane']; return { cam: p && [p.x, p.y, p.z].map((v) => +v.toFixed(1)), placed: P ? P.objs.length : null }; });
  log('before click', JSON.stringify(pre));
  const t0 = Date.now();
  const k = await H(() => { const k = document.querySelector('.b41-sumL button[data-a="next"]'); if (!k) return 0; k.click(); const F = __K69.FX; return { last: F.last, fades: F.fades }; });
  log('clicked', JSON.stringify(k));
  const rows = [];
  for (let i = 1; i <= N; i++) {
    const s = await H(() => { let n = 0; __T.scene.children.forEach((o) => { if (o.name === 'k69-fade') n++; }); let op = null; const c = __T.scene.children.find((o) => o.name === 'k69-fade'); if (c) c.traverse((q) => { if (q.isMesh && op == null) op = +(Array.isArray(q.material) ? q.material[0] : q.material).opacity.toFixed(2); }); return { fades: __K69.FX.fades, copies: n, op, last: __K69.FX.last, sum: !!document.querySelector('.b41-sumL') }; });
    try { await pg.screenshot({ path: OUT + `f-${i}.jpg`, type: 'jpeg', quality: 85, timeout: 30000 }); } catch (e) { s.shot = 'failed'; }
    s.ms = Date.now() - t0; rows.push(s); log('shot', i, JSON.stringify(s));
  }
  fs.writeFileSync(OUT + 'fade.json', JSON.stringify({ pre, click: k, rows, errs }, null, 1));
  log('pageerrors', errs.length, errs.slice(0, 3).join(' | '));
  await b.close();
})();
