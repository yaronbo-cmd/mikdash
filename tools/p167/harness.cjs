// p167 harness: node harness.cjs PAGE OUT QUERY HASH script.cjs
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [PAGE, OUT, QUERY = '', HASH = '#stage=15', SCRIPT] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const body = fs.readFileSync(PAGE);
const srv = http.createServer((q, s) => { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(body); }).listen(0);
(async () => {
  const port = srv.address().port, url = `http://localhost:${port}/mikdash/v/167/${QUERY}${HASH}`;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: +(process.env.W || 900), height: +(process.env.H || 420) }, deviceScaleFactor: 1, locale: 'he-IL' });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message.slice(0, 300)));
  pg.on('console', (m) => { const t = m.text(); if (m.type() === 'error') errs.push(t.slice(0, 300)); });
  await pg.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await pg.addInitScript(() => { window.__FORCE_TIME = 'noon'; try { if (!sessionStorage.getItem('p167')) { localStorage.clear(); sessionStorage.setItem('p167', '1'); } } catch (e) {} });
  const T0 = Date.now();
  await pg.goto(url);
  await pg.waitForFunction(() => window.__T && window.__T.booted && window.__T.game, null, { polling: 250, timeout: 240000 });
  const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(1)}s]`, ...a);
  log('booted', url);
  let n = 0; const shot = async (name) => { const p = path.join(OUT, `${String(++n).padStart(2, '0')}-${name}.png`); await pg.screenshot({ path: p }); return p; };
  const wait = (ms) => pg.waitForTimeout(ms);
  const unmodal = () => pg.evaluate(() => { const m = document.querySelector('.gm-modal button'); if (m) { m.click(); return true; } return false; });
  const fn = require(path.resolve(SCRIPT)); await fn({ pg, shot, log, wait, errs, unmodal });
  log(`page errors: ${errs.length}`, errs.filter((e) => !/toNonIndexed|GPU stall/.test(e)).slice(0, 10).join(' | '));
  await b.close(); srv.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
