// ── u143 ── tools/p143-review.cjs — the review set of build 143 (outside reviewers, rule 67): screenshots at 844×390, deviceScaleFactor 2,
// of the built page without the base ('?h109=0#ulam', the hall's own top bar and chain). Candidates go to <out>/cand/ (several moments
// of each scene); the chosen ones are copied by hand to <out>/NN-name.png. The daily strip's stars and the crowns on the cards are a
// robot's preparation of the save (written into G.ulam before the hall opens), said so here: they are not play.
//   LINE=new node build.mjs && node tools/p143-review.cjs dist/temple3d.html <out>
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [PAGE, OUT] = process.argv.slice(2);
const C = path.join(OUT, 'cand'); fs.mkdirSync(C, { recursive: true });
const body = fs.readFileSync(PAGE);
const srv = http.createServer((q, s) => { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(body); }).listen(0);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const esbuild = require('esbuild');
  const bot = esbuild.buildSync({ entryPoints: [path.join(__dirname, 'p143-integ-bot.js')], bundle: true, format: 'iife', write: false, target: 'es2020', logLevel: 'error', charset: 'utf8' }).outputFiles[0].text;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, locale: 'he-IL' });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.continue());
  await pg.addInitScript(() => { window.__U143_NOW = new Date(2026, 11, 9, 12).getTime(); window.__U143_NOSHARE = 1; });
  await pg.goto(`http://localhost:${srv.address().port}/v/143/?h109=0#ulam`);
  await pg.waitForFunction(() => window.__ULAM && document.querySelector('.u142 .u-hall'), null, { timeout: 200000 });
  await pg.evaluate(bot); await pg.evaluate(() => window.__ULAM.ready);
  let n = 0; const shot = async (name) => { await pg.screenshot({ path: path.join(C, `${String(++n).padStart(2, '0')}-${name}.png`) }); };
  // preparation: some crowns and a week of the challenge (stars on the strip)
  await pg.evaluate(() => {
    const u = window.__ULAM.state();
    // ── u143 review 1 ── 290 crowns (was 490): migdal (300) still locked, so the road strip shows what opens next (H3)
    Object.assign(u.crowns, { otzar: 64, gazit: 110, chevel: 40, kela: 40, migdal: 0, daily: 36 });
    u.best.daily = { d20261202: 'perfect', d20261203: 'good', d20261205: 'perfect', d20261206: 'ok', d20261207: 'perfect', d20261208: 'perfect' };
    u.paid.daily = { ...u.best.daily };
    u.daily.tries = { d20261208: [1, 2, 3], d20261207: [1, 1, 2] };
    u.best.kela = { 1: 'perfect', 2: 'good' };
    window.__ULAM.close(); window.__ULAM.open();
  });
  await sleep(2500); await shot('hall');
  await pg.evaluate(() => { const r = document.querySelector('.u142 .u-cards'); if (r) r.scrollBy({ left: -2000 }); }); await sleep(900); await shot('hall-scrolled');
  await pg.click('.u142 [data-u=all]'); await sleep(1200); await shot('catalog');
  await pg.evaluate(() => window.__ULAM.close());
  // the daily
  await pg.evaluate(() => window.__ULAM.open()); await sleep(1200);
  await pg.click('.u142 .u-card.g-daily'); await sleep(1500); await shot('daily-screen');
  await pg.click('[data-u=daily-share]'); await sleep(250); await shot('daily-share');
  await sleep(1500);
  await pg.click('[data-u=daily-day-20261205]'); await sleep(900); await shot('daily-archive-day');
  const older = await pg.$('[data-u=daily-older]'); if (older) { await older.click(); await sleep(900); await shot('daily-calendar-older'); }
  await pg.evaluate(() => window.__ULAM.close());
  // kela
  async function kela(lv, tag, { aim = true, hits = [300, 600, 900, 1300], fin = true, ring = false } = {}) {
    await pg.evaluate(() => window.__ULAM.open()); await sleep(600);
    pg.evaluate((lv) => window.__ULAM.play('kela', lv), lv);
    for (let i = 0; i < 60; i++) { const s = await pg.evaluate(() => window.__KB.st()); if (s && s.card) { const bb = await pg.$('.kl-ov.on .kl-btn'); if (bb) await bb.click(); } else if (s && s.ready) break; await sleep(200); }
    await sleep(3000);
    const s = await pg.evaluate(() => window.__KB.st());
    const press = { x: Math.round(s.root.w * 0.62), y: Math.round(s.root.h * 0.55) };
    for (let t = 0; t < 8; t++) {
      const q = await pg.evaluate(() => window.__KB.st()); if (!q || q.over) break;
      if (!q.ready) { await sleep(80); t--; continue; }
      const plan = await pg.evaluate(() => window.__KB.plan());
      await pg.mouse.move(press.x, press.y); await pg.mouse.down();
      for (let k = 1; k <= 8; k++) { await pg.mouse.move(press.x + plan.pull.x * k / 8, press.y + plan.pull.y * k / 8); await sleep(14); }
      if (t === 0 && aim) { await sleep(200); await shot(`${tag}-aim`); }
      const d0 = (await pg.evaluate(() => window.__KB.st())).down;
      await pg.mouse.up();
      // ── u143 review 1 ── (K1) the hit-stop: a shot the moment a target falls (the ring and the zoom, before the dust)
      if (ring && t === 0) { for (let k = 0; k < 300; k++) { const z = await pg.evaluate(() => window.__KB.st()); if (z.down > d0) { await sleep(40); await shot(`${tag}-ring`); await sleep(60); await shot(`${tag}-ring2`); break; } await sleep(10); } }
      let last = 0;
      for (const h of hits) { if (plan.tapX != null && h === hits[0]) { for (let k = 0; k < 200; k++) { const z = await pg.evaluate(() => window.__KB.st()); if (z.canTap && z.curX != null && z.curX <= plan.tapX) { await pg.mouse.click(press.x - 40, press.y - 60); break; } await sleep(8); } } await sleep(h - last); last = h; await shot(`${tag}-t${t}-${h}`); }
    }
    if (fin) for (const h of [200, 700, 1400, 2200]) { await sleep(h === 200 ? 200 : 500); await shot(`${tag}-finale-${h}`); }
    for (let i = 0; i < 100 && !(await pg.$('.u142 .u-cfoot.on')); i++) { const sk = await pg.$('.u142 .u-skip'); if (sk) await sk.click().catch(() => {}); await sleep(150); }
    await shot(`${tag}-chain`);
    const h = await pg.$('.u142 .u-cfoot [data-u=home]'); if (h) await h.click(); await sleep(600);
    await pg.evaluate(() => window.__ULAM.close());
  }
  await kela(3, 'kela3', { ring: true });
  await kela(9, 'kela9');
  await kela(25, 'kela25');
  // migdal
  async function migdal(lv, tag, { every = [], waste = 0, settle = [] } = {}) {
    await pg.evaluate(() => window.__ULAM.open()); await sleep(600);
    pg.evaluate((lv) => window.__ULAM.play('migdal', lv), lv);
    for (let k = 0; k < 40; k++) { const bb = await pg.$('.mg-ov.on .mg-btn'); if (bb) { await bb.click(); await sleep(400); continue; } const s = await pg.evaluate(() => window.__MB.st()); if (s && s.can) break; await sleep(200); }
    await sleep(800);
    let stones = 0;
    for (;;) {
      let s; for (let k = 0; k < 600; k++) { s = await pg.evaluate(() => window.__MB.st()); if (!s || s.status !== 'play' || s.can) break; await sleep(50); }
      if (!s || s.status !== 'play') break;
      let m = stones < waste ? await pg.evaluate(() => window.__MB.waste()) : null; if (!m) m = await pg.evaluate(() => window.__MB.pick());
      if (!m) break;
      if (m.reinforce) { await pg.mouse.click(s.L.help.x, s.L.help.y); await sleep(200); continue; }
      const field = { x: s.L.fx0, y: s.L.H * 0.62 };
      for (let k = 0; k < 4; k++) { const need = await pg.evaluate((rot) => { const h = window.__MB.st().hang; if (!h) return false; const same = ['I', 'S', 'Z'].includes(h.key) ? (h.rot % 2) === (rot % 2) : h.key === 'O' || h.rot === rot; return !same; }, m.rot); if (!need) break; await pg.mouse.click(field.x + 30, field.y); await sleep(90); }
      const cur = (await pg.evaluate(() => window.__MB.st())).hang, dx = (m.left - cur.left) * s.L.s;
      if (Math.abs(dx) > 0.5) { const x0 = field.x - dx / 2; await pg.mouse.move(x0, field.y); await pg.mouse.down(); for (let k = 1; k <= 8; k++) { await pg.mouse.move(x0 + dx * k / 8, field.y); await sleep(14); } await pg.mouse.up(); }
      if (every.includes(stones)) { await sleep(150); await shot(`${tag}-s${stones}`); }
      await pg.mouse.click(s.L.drop.x, s.L.drop.y); stones++;
      if (every.includes(-stones)) { await sleep(500); await shot(`${tag}-fall${stones}`); }
      if (settle.includes(stones)) { for (let k = 0; k < 40; k++) { const z = await pg.evaluate(() => { const s2 = window.__MB.st(); return s2 && !s2.can && s2.hang; }); if (z) break; await sleep(25); } await sleep(160); await shot(`${tag}-settling${stones}`); }
    }
    for (const h of [300, 900, 1600]) { await sleep(h === 300 ? 300 : 600); await shot(`${tag}-finale-${h}`); }
    for (let i = 0; i < 100 && !(await pg.$('.u142 .u-cfoot.on')); i++) { const sk = await pg.$('.u142 .u-skip'); if (sk) await sk.click().catch(() => {}); await sleep(150); }
    await shot(`${tag}-chain`);
    const h = await pg.$('.u142 .u-cfoot [data-u=home]'); if (h) await h.click(); await sleep(600);
    await pg.evaluate(() => window.__ULAM.close());
  }
  await migdal(1, 'migdal1', { every: [0, 1, 2] });
  await migdal(6, 'migdal6', { every: [2, 3, 4], settle: [3, 4] });
  await migdal(14, 'migdal14', { every: [1, 4, 5, 9], settle: [5] });
  await migdal(7, 'migdal7', { every: [1, 3, 4] });
  await migdal(22, 'migdal22', { every: [4, 7, 10, 12, 14] });
  // ── u143 review 1 ── (D3) the progress moment: the screen is seen with a step of today done, then a second step is done (the
  // robot writes it into the save, as the preparation above) and the screen is opened again; (D2) an archive day's step over the game
  await pg.evaluate(() => { const u = window.__ULAM.state(); u.best.daily.d20261209 = 'ok'; u.paid.daily.d20261209 = 'ok'; window.__ULAM.close(); window.__ULAM.open(); });
  await sleep(900); await pg.click('.u142 .u-card.g-daily'); await sleep(1500); await shot('daily-before');
  await pg.evaluate(() => { window.__ULAM.close(); const u = window.__ULAM.state(); u.best.daily.d20261209 = 'good'; u.paid.daily.d20261209 = 'good'; window.__ULAM.open(); });
  await sleep(900); await pg.click('.u142 .u-card.g-daily'); await sleep(700); await shot('daily-moment-a'); await sleep(500); await shot('daily-moment-b'); await sleep(900); await shot('daily-moment-c');
  await pg.click('[data-u=daily-day-20261206]'); await sleep(900); await shot('daily-archive-6');
  const pl = await pg.$('[data-u=daily-play-1]'); if (pl) { await pl.evaluate((e) => e.click()); await sleep(2200); await shot('daily-archive-ingame'); }
  console.log('shots', n, 'errors', errs.length ? errs.join(' | ') : 'none');
  await b.close(); srv.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
