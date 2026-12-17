// build 171 — rule 69 play robot. Boots dist/test.html in headless chromium, enters a minigame through the director's own hooks
// (_goId, _tp), finishes it (_end), waits for the summary card and clicks its own button, and probes the tool each step.
//   node tools/p171/k69-play.cjs <stage> <kind> <names,comma> <rows,comma> [mode] [k0]
//   mode: full (enter, finish, close; enter again, finish, close) | exit (enter, then the act's own exit control) | once
//   KNOWN LIMIT (run 4): the summary's new-item ceremony ("הקישו על המנעול", base141/ui.js ceremony) was not passed by this robot:
//   DOM clicks on skip and Playwright clicks on the lock (4 s timeout at SwiftShader's ~2 fps) both left it open, so 'next' never came.
//   k0: 1 = ?k69=0. Writes the final save to /home/user/scratch/k69/play/save-<stage>-<kind>-<mode>-<k1|k0>.json
const { chromium } = require('playwright'); const fs = require('fs');
const [STAGE, KIND, NAMES = '', ROWS = '', MODE = 'full', K0 = ''] = process.argv.slice(2);
const OUT = '/home/user/scratch/k69/play/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  if (process.env.CLOCK) await pg.clock.install({ time: new Date(process.env.CLOCK) });   // (the game follows the real hour: a daytime visit)
  pg.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
  const wait = (ms) => pg.waitForTimeout(ms); const H = (f, a) => pg.evaluate(f, a);
  await pg.goto('file:///home/user/mikdash/dist/test.html' + (K0 ? '?k69=0' : '') + (process.env.HASH || ('#stage=' + STAGE)));
  await pg.waitForFunction('window.__T && window.__T.booted', null, { timeout: 300000, polling: 500 });
  log('booted', STAGE, KIND, MODE, K0 ? 'k69=0' : 'k69 on');
  const probe = () => H(([names, rows]) => {
    const sc = __T.scene, out = {};
    for (const n of names) { const all = []; sc.traverse((o) => { if (o.name === n) all.push(o); }); let vis = 0, mv = 0, ms = 0;
      for (const o of all) { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (v) vis++; o.traverse((m) => { if (m.isMesh) { ms++; let w = true; for (let q = m; q; q = q.parent) if (!q.visible) w = false; if (w) mv++; } }); }
      out[n] = `${vis}/${all.length} groups, ${mv}/${ms} meshes seen`; }
    const s = __T.game.h109.state();
    return JSON.stringify({ ph: s.phase, m: s.mission, run: __K69.K69.run, on: __K69.K69.on, rows: Object.fromEntries(rows.map((r) => [r, __K69.shown(r, {})])), tools: out, sum: !!document.querySelector('.b41-sumL') });
  }, [NAMES.split(',').filter(Boolean), ROWS.split(',').filter(Boolean)]);
  const save = () => H(() => Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));
  const phase = () => H(() => __T.game.h109.state().phase);
  for (let i = 0; i < 120; i++) { if ((await phase()) === 'walk') break; await wait(2000); }
  log('WALK', await probe());
  const enter = async () => {
    let id = await H((k) => { const q = __T.game.h109.openList().find((x) => x.k === k); return q && q.id; }, KIND);
    log('open', await H(() => JSON.stringify(__T.game.h109.openList())), '→', id);
    if (!id && !process.env.FORCE) return false;
    if (!id) { id = KIND + '1'; log('forced id', id); }
    await H((id) => __T.game.h109._goId(id), id); await wait(1500); await H(() => __T.game.h109._tp());
    for (let i = 0; i < 60; i++) { if ((await phase()) === 'act') break; await wait(1500); if (i % 5 === 4) await H(() => __T.game.h109._tp()); }
    await wait(3000); log('ACT', await probe()); return true;
  };
  const finish = async () => {
    await H(() => { __T.game.h109._end({ stars: 3 }); return 1; });
    for (let i = 0; i < 6; i++) { await wait(1500); log('END+' + i, await probe()); }
    let ok = false;
    // (the summary may hold on a tap: a new collection item's ceremony (data-a hit / skip), the pair choice; a pointerdown hurries it)
    for (let i = 0; i < 150; i++) {
      if (await H(() => !!document.querySelector('.b41-sumL button[data-a="next"]'))) { ok = true; break; }
      // (real mouse taps, as a player: the lock of a new item until it opens, then 'later' when it offers to wear it)
      let t = null;
      const sk = await H(() => { const k = document.querySelector('.b41-cer [data-a="skip"]') || document.querySelector('[data-a="pick"]'); if (k) { k.click(); return k.dataset.a; } return 0; }); if (sk) { t = sk; log('summary', sk); await wait(800); continue; }
      for (const sel of ['.b41-cer [data-a="later"]', '.b41-cer .pk', '.b41-sumL [data-a="p0"]']) {
        const el = await pg.$(sel); if (el && await el.isVisible()) { try { await el.click({ timeout: 4000, force: true }); t = 'tap ' + sel; } catch (e) { t = 'tap failed ' + sel; } break; }
      }
      if (t && i % 5 === 0) log('summary', t);
      await wait(1000); if (i % 15 === 14) log('waiting summary', await probe());
    }
    log('SUMMARY', ok, await probe());
    if (process.env.SHOT) await pg.screenshot({ path: OUT + `sum-${STAGE}-${KIND}.jpg`, type: 'jpeg', quality: 80 });
    log('next', await H(() => { const k = document.querySelector('.b41-sumL button[data-a="next"]'); if (k) { k.click(); return 'clicked'; } return 'no button'; }));
    for (let i = 0; i < 3; i++) { await wait(700); log('CLOSED+' + i, await probe()); }
    for (let i = 0; i < 20; i++) { if ((await phase()) === 'walk' && !(await H(() => !!document.querySelector('.b41-sumL')))) break; await wait(1000); }
    await wait(2000); log('AFTER', await probe());
    for (let i = 0; i < 4; i++) { const c = await H(() => { const b = [...document.querySelectorAll('button')].find((e) => e.offsetParent && e.innerText.trim() === 'המשך'); if (b) { b.click(); return 1; } return 0; }); if (!c) break; await wait(2500); }
    await wait(2500);
    try { await pg.screenshot({ path: OUT + `after-${STAGE}-${KIND}-${K0 ? 'k0' : 'k1'}.jpg`, type: 'jpeg', quality: 85, timeout: 60000 }); } catch (e) { log('shot failed'); }
  };
  if (await enter()) {
    if (MODE === 'exit') {
      log('buttons', await H(() => JSON.stringify([...document.querySelectorAll('button')].filter((e) => e.offsetParent).map((e) => [e.className, e.getAttribute('data-a'), e.getAttribute('aria-label'), e.innerText.trim().slice(0, 16)]).slice(0, 14))));
      const how = await H(() => { const x = [...document.querySelectorAll('button')].find((e) => e.offsetParent && (/(^|\s)(h109-x|gm-exit|act-x)/.test(e.className) || /יציאה|צא|עזוב|חזרה להר|לצאת/.test((e.getAttribute('aria-label') || '') + e.innerText))); if (x) { x.click(); return 'click ' + x.className + ' ' + (x.getAttribute('aria-label') || x.innerText); } return null; });
      log('EXIT', how);
      for (let i = 0; i < 10; i++) { await wait(1500); log('EXIT+' + i, await probe()); }
    } else {
      await finish();
      if (MODE === 'full') { if (await enter()) await finish(); }
    }
  }
  const s = await save(); fs.writeFileSync(OUT + `save-${STAGE}-${KIND}-${MODE}-${K0 ? 'k0' : 'k1'}.json`, JSON.stringify(s, null, 1));
  log('pageerrors', errs.length, errs.slice(0, 5).join(' | '));
  await b.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
