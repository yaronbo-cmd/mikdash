// ── u164 ── the "חיי המקדש" robot on the BUILT page (dist/temple3d.html, Playwright / Chromium, 800×360 landscape, deviceScaleFactor 1):
//  1. #ulam: the hall, the tab "חיי המקדש" switched by a tap (its two cards), the catalog.
//  2. #shearim1: the game's screen → "שחק" → the start card → the bot pulls the rope lanes with the MOUSE (the rope's end above the
//     finger: window.__u164.shearim.finger(id)), lets the day run (×SPEED), the end card → "המשך" → the hall's end chain; the grade read
//     from window.__ULAM_LAST and the save (G.ulam.best / scores).
//  3. #shomrim1: the same: the bot drags patrol lines post by post as the posts come, taps a dozing post to send איש הר הבית.
//  Screenshots in OUT (default /tmp/u164-shots). Page errors are listed at the end (none expected).
//    node tools/p164-ulam-robot.cjs [dist/temple3d.html] [OUT]     env: SPEED (default 4)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const PAGE = process.argv[2] || path.resolve(__dirname, '../dist/temple3d.html');
const OUT = process.argv[3] || '/tmp/u164-shots';
const SPEED = +(process.env.SPEED || 4);
fs.mkdirSync(OUT, { recursive: true });
const body = fs.readFileSync(PAGE);
const srv = http.createServer((q, s) => { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(body); }).listen(0);

(async () => {
  const port = srv.address().port, base = `http://localhost:${port}/mikdash/v/164/`;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 800, height: 360 }, deviceScaleFactor: 1, locale: 'he-IL' });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', (e) => errs.push('pageerror ' + e.message.slice(0, 300)));
  pg.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 300)); });
  await pg.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await pg.addInitScript(() => { try { if (!sessionStorage.getItem('p164')) { localStorage.clear(); sessionStorage.setItem('p164', '1'); } } catch (e) { /* */ } });
  const T0 = Date.now(), log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(1)}s]`, ...a);
  const wait = (ms) => pg.waitForTimeout(ms);
  let n = 0; const shot = async (name) => { const p = path.join(OUT, `${String(++n).padStart(2, '0')}-${name}.png`); await pg.screenshot({ path: p }); log('shot', p); return p; };
  const click = async (sel) => { const e = await pg.waitForSelector(sel, { timeout: 30000 }); const r = await e.boundingBox(); await pg.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(300); return r; };
  // the end screen is the hall's chain (.u-chain), or the base's summary when the base runs (.b41-sumL): back to the hall
  const toHall = async () => {
    for (let i = 0; i < 60; i++) {
      const h = await pg.$('.u-chain .u-cfoot.on [data-u=home]') || await pg.$('.b41-sumL [data-a=home]');
      if (h && await h.isVisible()) { const r = await h.boundingBox(); await pg.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(900); return true; }
      await wait(500);
    }
    return false;
  };
  const hash = async (h) => { await pg.evaluate((h) => { location.hash = h; }, h); await wait(600); };

  await pg.goto(base + '#ulam');
  await pg.waitForSelector('.u142 .u-hall', { timeout: 200000 });
  await wait(1500);
  if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]'); await wait(600); }
  log('hall up'); await shot('hall-tab1');
  const tb = await click('[data-u=tab-hayei]');
  log('tab size', JSON.stringify(tb)); await wait(700); await shot('hall-tab-hayei');
  const cards = await pg.$$eval('.u-cards .u-card', (cs) => cs.map((c) => c.dataset.g + (c.classList.contains('open') ? ':open' : ':closed')));
  log('cards on the tab', cards.join(' '));
  await click('.u-all'); await wait(500); await shot('catalog'); await click('.u-cat [data-u=back]');

  // ── שערי עולי הרגל ──
  await hash('#shearim1');
  await pg.waitForSelector('.u-game.g-shearim', { timeout: 30000 }); await wait(500); await shot('shearim-screen');
  await click('.u-game [data-u=play]');
  await pg.waitForFunction(() => window.__u164 && window.__u164.shearim, null, { timeout: 20000 });
  await wait(500); await shot('shearim-start');
  await pg.evaluate((s) => { window.__U164_SPEED = s; }, SPEED);
  await click('.hy-cta');
  const pull = async (ids) => {
    const st = await pg.evaluate((id) => window.__u164.shearim.toS(id), ids[0]);
    await pg.mouse.move(st.x, st.y); await pg.mouse.down();
    let a = { x: st.x + 14, y: st.y }; await pg.mouse.move(a.x, a.y);
    for (let i = 1; i < ids.length; i++) { const c = await pg.evaluate((id) => window.__u164.shearim.finger(id), ids[i]); for (let k = 1; k <= 6; k++) { await pg.mouse.move(a.x + (c.x - a.x) * k / 6, a.y + (c.y - a.y) * k / 6); await wait(10); } a = c; }
    await pg.mouse.up(); await wait(60);
  };
  for (const p of [['cw', 'p86_96', 'p100_96', 'p114_96', 'p128_96', 'ws', 'oil'], ['ws', 'nazir'], ['ws', 'wc', 'nik', 'court']]) await pull(p);
  log('lanes', await pg.evaluate(() => [...window.__u164.shearim.M.built].length), 'ropes left', await pg.evaluate(() => window.__u164.shearim.M.ropes));
  let shotMid = false;
  for (let i = 0; i < 400; i++) {
    const s = await pg.evaluate(() => { const S = window.__u164.shearim; return S ? { ended: S.ended, t: S.M.t, groups: S.M.groups.length } : null; });
    if (!s || s.ended) break;
    if (!shotMid && s.groups >= 3) { shotMid = true; await shot('shearim-play'); }
    await wait(250);
  }
  await wait(1200); await shot('shearim-end');
  while (await pg.$('.hy-full')) { await click('.hy-full .hy-cta'); await wait(400); }
  await shot('shearim-endcard');
  await click('.hy-card .hy-cta');
  await pg.waitForSelector('.u-chain, .b41-sumL', { timeout: 30000 }); await wait(2500); await shot('shearim-chain');
  const r1 = await pg.evaluate(() => ({ last: window.__ULAM_LAST && window.__ULAM_LAST.result, best: window.__ULAM.state().best.shearim, scores: window.__ULAM.state().scores.shearim, crowns: window.__ULAM.state().crowns.shearim }));
  log('SHEARIM result', JSON.stringify(r1));
  await toHall();
  log('back in the hall on tab', await pg.evaluate(() => (document.querySelector('.u-tab.on') || {}).dataset ? document.querySelector('.u-tab.on').dataset.tab : '?'));

  // ── משמרות השומרים ──
  await hash('#shomrim1');
  await pg.waitForSelector('.u-game.g-shomrim', { timeout: 30000 }); await wait(500); await shot('shomrim-screen');
  await click('.u-game [data-u=play]');
  await pg.waitForFunction(() => window.__u164 && window.__u164.shomrim, null, { timeout: 20000 });
  await wait(400); await shot('shomrim-start');
  await pg.evaluate((s) => { window.__U164_SPEED = s; }, SPEED);
  await click('.hy-cta');
  const drag = async (ids) => {
    const st = await pg.evaluate((id) => window.__u164.shomrim.toS(id), ids[0]);
    await pg.mouse.move(st.x, st.y); await pg.mouse.down();
    let a = { x: st.x, y: st.y + 14 }; await pg.mouse.move(a.x, a.y);
    for (let i = 1; i < ids.length; i++) { const c = await pg.evaluate((id) => window.__u164.shomrim.finger(id), ids[i]); for (let k = 1; k <= 8; k++) { await pg.mouse.move(a.x + (c.x - a.x) * k / 8, a.y + (c.y - a.y) * k / 8); await wait(10); } a = c; }
    await pg.mouse.up(); await wait(60);
  };
  const tap = async (id) => { const p = await pg.evaluate((id) => window.__u164.shomrim.toS(id), id); await pg.mouse.click(p.x, p.y); };
  await drag(['kiponos', 'chuldaW', 'chuldaE']);
  await drag(['tadi', 'kiponos']);
  // as the posts come: extend the lines from their ends; the man to the sleepiest post off the lines
  const plan = { shushan: ['chuldaE', 'shushan'], aS1: ['kiponos', 'aS1'], aN1: ['tadi', 'aN1'], nikanor: ['shushan', 'nikanor'] };
  const done = new Set(); let shotMid2 = false, lastSend = 0;
  for (let i = 0; i < 600; i++) {
    const s = await pg.evaluate(() => { const S = window.__u164.shomrim; if (!S) return null; const M = S.M; return { ended: S.ended, phase: M.phase, t: M.t, on: Object.values(M.posts).filter((p) => p.on).map((p) => [p.id, p.a]), lines: M.lines.map((l) => l.posts), scene: S.scene }; });
    if (!s || s.ended) break;
    if (await pg.$('.hy-pick')) { await shot('shomrim-watch'); await click('.hy-pick'); continue; }
    if (s.scene) { await wait(200); continue; }
    for (const [id] of s.on) if (plan[id] && !done.has(id)) { done.add(id); await drag(plan[id]); }
    const onLine = new Set(s.lines.flat());
    const low = s.on.filter(([id]) => !onLine.has(id)).sort((a, b) => a[1] - b[1])[0];
    if (low && low[1] < 0.6 && s.t - lastSend > 6) { lastSend = s.t; await tap(low[0]); }
    if (!shotMid2 && s.t > 40) { shotMid2 = true; await shot('shomrim-play'); }
    await wait(200);
  }
  await wait(2600); await shot('shomrim-end');
  while (await pg.$('.hy-full')) { await click('.hy-full .hy-cta'); await wait(400); }
  await shot('shomrim-endcard');
  await click('.hy-card .hy-cta');
  await pg.waitForSelector('.u-chain, .b41-sumL', { timeout: 30000 }); await wait(2500); await shot('shomrim-chain');
  const r2 = await pg.evaluate(() => ({ last: window.__ULAM_LAST && window.__ULAM_LAST.result, best: window.__ULAM.state().best.shomrim, scores: window.__ULAM.state().scores.shomrim, crowns: window.__ULAM.state().crowns.shomrim }));
  log('SHOMRIM result', JSON.stringify(r2));
  const bad = errs.filter((e) => !/toNonIndexed|GPU stall|favicon|net::ERR/.test(e));
  log(`page errors: ${bad.length}`, bad.slice(0, 12).join(' | '));
  await b.close(); srv.close();
  const ok = r1.last && r1.last.grade && r2.last && r2.last.grade && !bad.length;
  log(ok ? 'ROBOT OK' : 'ROBOT FAILED');
  process.exit(ok ? 0 : 1);
})().catch((e) => { console.error('FAIL', e); srv.close(); process.exit(1); });
