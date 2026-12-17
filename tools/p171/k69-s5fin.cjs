// build 171 run 8 — rule 69 stage-5 finish check (node tools/p171/k69-s5fin.cjs [k0]): stage 5 page, the save's stage marked built IN MEMORY (st.crews = 1, never saved by this script) → the site, its
// masons and the ladders go; a gallery/light act's layer brings the ladders back; ?k69=0 (arg k0): nothing goes
const { chromium } = require('playwright');
const k0 = process.argv[2] === 'k0';
(async () => {
  const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1280, height: 640 } })).newPage(); const errs = [];
  await pg.clock.install({ time: new Date('2026-12-16T08:00:00Z') });
  pg.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  const H = (f, a) => pg.evaluate(f, a); const wait = (ms) => pg.waitForTimeout(ms);
  await pg.goto('file:///home/user/mikdash/dist/test.html' + (k0 ? '?k69=0' : '') + '#stage=5');
  await pg.waitForFunction('window.__T && window.__T.booted', null, { timeout: 300000, polling: 500 });
  for (let i = 0; i < 90; i++) { if (await H(() => !!(__T.game && __T.game.h109 && window.__H130_SH && __H130_SH.X))) break; await wait(2000); }
  await wait(8000);
  const probe = () => H(() => { const S = __H130_SH, n = (nm) => { let c = 0, v = 0; __T.scene.traverse((o) => { if (o.name === nm) { c++; let s = true; for (let q = o; q; q = q.parent) if (!q.visible) s = false; if (s) v++; } }); return v + '/' + c; };
    return { finished: __T.game.h109.M.finished(), site: S.site ? S.site.all.length : 0, masons: S.site ? S.site.men.length : 0, masonsAlive: (window.__M5 || []).map((a) => !!a.alive).join(','), ladder: n('h130-ladder'), scaff: n('h130-scaff'), pile: n('h130-site-pile'), run: { ...__K69.K69.run } }; });
  await H(() => { window.__M5 = __H130_SH.site ? __H130_SH.site.men.map((w) => w.a) : []; return 1; });
  console.log(k0 ? 'k0' : 'k1', 'start  ', JSON.stringify(await probe()));
  await H(() => { __T.game.h109.M.st.crews = 1; return 1; });
  await wait(15000);
  console.log(k0 ? 'k0' : 'k1', 'built  ', JSON.stringify(await probe()));
  await H(() => { __K69.actOn('h130', 'light'); return 1; }); await wait(8000);
  console.log(k0 ? 'k0' : 'k1', 'light  ', JSON.stringify(await probe()));
  await H(() => { __K69.actOff('h130'); return 1; }); await wait(8000);
  console.log(k0 ? 'k0' : 'k1', 'off    ', JSON.stringify(await probe()));
  console.log('pageerrors', errs.length, errs.slice(0, 3).join(' | '));
  await b.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
