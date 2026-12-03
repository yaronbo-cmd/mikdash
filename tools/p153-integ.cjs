// ── u153 ── tools/p153-integ.cjs — build 153's integration robot (docs/specs/mischakei-beinayim-gal-4-he.md §1, §6.2): the BUILT page
// (dist/temple3d.html) over a local static server, in Playwright's chromium, at 640×360 and 844×390 (deviceScaleFactor 1), a fresh
// browser and a fresh save for each size:
//   · the hall opens by '#stage=1#ulam'; 13 cards in the order of §1.1; arba / maalot locked for a new child ("נפתח ב־700 / 800"),
//     sefer open with its book line ("הספר מלא ב־0%"); the catalog "13 באולם · 3 בבניות הבאות" (16 tiles, 3 "בקרוב");
//   · the road strip names the next game the crowns open (650 crowns → "עוד 50 כתרים: ארבע בנדבך"); the road's 700 / 800 labels;
//   · the direct links #arba #maalot #sefer (and #arba2 #maalot1 #sefer2, after '#stage=1' too) open the game's screen;
//   · one run of each game through the hall's own "שחק" button, played through the game's test hook (root.__arba, root.__maalot with
//     the game's own bot bundled in, root.__sefer), to a result; the hall pays (best / crowns / points) and comes back;
//   · the road's "קלף אוסף" at 500 gives the book a wild card, and the sefer card shows the red dot and "1 מחכים להצבה";
//   · no console error.
// Screens → docs/brainstorm/build-153/screens/, the results → docs/brainstorm/build-153/integ.md.
//   npm ci && LINE=new FILM=1 node build.mjs && node tools/p153-integ.cjs [--only=640x360]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), DIST = path.join(ROOT, 'dist'), OUT = path.join(ROOT, 'docs/brainstorm/build-153/screens');
const MD = path.join(ROOT, 'docs/brainstorm/build-153/integ.md');
fs.mkdirSync(OUT, { recursive: true });
const PAGE = path.join(DIST, 'temple3d.html');
if (!fs.existsSync(PAGE)) { console.error('no dist/temple3d.html: run  LINE=new FILM=1 node build.mjs  first'); process.exit(1); }
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp4': 'video/mp4', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((q, s) => {
  const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(DIST, path.basename(p));
  const file = p.endsWith('/') || !fs.existsSync(f) ? PAGE : f;
  s.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(s);
}).listen(0);
const esbuild = require('esbuild');
const HELPER = esbuild.buildSync({
  stdin: { contents: "import { makeBot } from '../src/game/ulam/maalot/bot.js'; import { cardsOf } from '../src/game/ulam/sefer/cards.js'; window.__P153 = { makeBot, cardsOf: (n) => cardsOf(n).map((c) => c.id) };", resolveDir: __dirname, loader: 'js' },
  bundle: true, format: 'iife', write: false, target: 'es2020', logLevel: 'error', charset: 'utf8',
}).outputFiles[0].text;

const SIZES = [[640, 360], [844, 390]].filter(([w, h]) => { const o = process.argv.find((a) => a.startsWith('--only=')); return !o || o === `--only=${w}x${h}`; });
const report = [];

async function runSize(W, H) {
  const tag = `${W}x${H}`, results = [], errs = [], shots = [];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: false, locale: 'he-IL' });
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => errs.push('pageerror ' + e.message.slice(0, 300)));
  pg.on('console', (m) => { if (m.type() === 'error') errs.push('console.error ' + m.text().slice(0, 300)); });
  await pg.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await pg.addInitScript(() => { window.__FORCE_TIME = 'noon'; window.__U142_TEST = 1; try { if (!sessionStorage.getItem('p153')) { localStorage.clear(); sessionStorage.setItem('p153', '1'); } } catch (e) { /* */ } });
  const T0 = Date.now();
  const log = (...a) => console.log(`[${tag} ${((Date.now() - T0) / 1000).toFixed(1)}s]`, ...a);
  const wait = (ms) => pg.waitForTimeout(ms);
  let n = 0;
  const shot = async (name) => { const f = `${tag}-${String(++n).padStart(2, '0')}-${name}.png`; await pg.screenshot({ path: path.join(OUT, f) }); shots.push(f); return f; };
  const ok = (name, c, d = '') => { results.push({ name, ok: !!c, d: String(d).slice(0, 220) }); log(`${name}: ${c ? 'OK' : 'FAIL'} ${d}`); };
  const U = () => pg.evaluate(() => JSON.parse(JSON.stringify(window.__ULAM.state())));
  const save = () => pg.evaluate(() => { try { window.__T.game.save && window.__T.game.save(); } catch (e) { /* */ } });
  const center = (sel) => pg.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'center' }); const r = e.getBoundingClientRect(); return r.width > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, sel);
  const click = async (sel, what) => { let p = null; for (let i = 0; i < 40 && !p; i++) { p = await center(sel); if (!p) await wait(250); } if (!p) throw new Error('no ' + (what || sel)); await pg.mouse.click(p.x, p.y); await wait(400); };
  const collect = async () => { for (let i = 0; i < 4; i++) { if (await pg.$('.u142 .u-cere [data-u=collect]')) { await click('.u142 .u-cere [data-u=collect]', 'collect'); await wait(800); } else break; } };
  const closeHall = async () => { if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close()); await wait(400); };
  const openHall = async () => { await closeHall(); await pg.evaluate(() => window.__ULAM.open()); await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(1200); await collect(); };
  const viaHash = async (h, sel) => { await closeHall(); await pg.evaluate((x) => { location.hash = x; }, h); for (let i = 0; i < 40; i++) { if (await pg.$(sel)) break; await wait(250); } await wait(900); await collect(); return !!(await pg.$(sel)); };
  const cards = () => pg.evaluate(() => [...document.querySelectorAll('.u142 .u-cards .u-card')].map((c) => ({ g: c.dataset.g, open: c.classList.contains('open'), locked: c.classList.contains('locked'), soon: c.classList.contains('soon'), dot: !!c.querySelector('.u-dot'), txt: c.textContent.replace(/\s+/g, ' ').trim() })));
  const runRoot = () => pg.evaluate(() => { const r = document.querySelector('.u142-run'); return r ? { arba: !!r.__arba, maalot: !!r.__maalot, sefer: !!r.__sefer } : null; });
  /** the end of a run: the hall's chain (its own, or the base's summary) → "home"; → { kind, last } */
  const endRun = async (name) => {
    let kind = 'timeout';
    let cer = 0;
    for (let i = 0; i < 300; i++) {
      // the base's own moments inside its summary (answered as a child does): an unlock ceremony (tap the lock / "דלג", then "אחר כך"),
      // the milestone pair
      const m = await pg.evaluate(() => {
        const vis = (e) => e && e.offsetParent && getComputedStyle(e).visibility !== 'hidden';
        const c = [...document.querySelectorAll('.b41-cer')].pop();
        if (c) { for (const a of ['later', 'skip', 'hit']) { const b = c.querySelector(`[data-a=${a}]`); if (vis(b)) { b.click(); return 'cer-' + a; } } return 'cer'; }
        const d = document.querySelector('.b41-dlg [data-a=pick]'); if (vis(d)) { d.click(); return 'pair'; }
        return null;
      });
      if (m) { if (!cer++) await shot(name + '-base-ceremony'); await wait(500); continue; }
      if (await pg.$('.b41-sumL .btns button')) { kind = 'base'; break; }
      if (await pg.$('.u142 .u-cfoot.on')) { kind = 'own'; break; }
      await wait(200);
    }
    await shot(name + '-chain');
    const last = await pg.evaluate(() => JSON.parse(JSON.stringify(window.__ULAM_LAST || null)));
    const sel = kind === 'base' ? '.b41-sumL [data-a=home]' : '.u142 .u-cfoot [data-u=home]';
    if (kind !== 'timeout') { const p = await center(sel); if (p) await pg.mouse.click(p.x, p.y); }
    for (let i = 0; i < 40 && !(await pg.$('.u142 .u-hall')); i++) await wait(250);
    await wait(900);
    return { kind, last, hall: !!(await pg.$('.u142 .u-hall')) };
  };
  const points = () => pg.evaluate(() => { try { return window.__T.game.score.get().total | 0; } catch (e) { return null; } });

  try {
    await pg.goto(`http://localhost:${srv.address().port}/mikdash/#stage=1#ulam`);
    await pg.waitForFunction(() => window.__T && window.__T.booted && window.__ULAM, null, { polling: 250, timeout: 240000 });
    log('booted');
    let hallUp = false;
    for (let i = 0; i < 120 && !hallUp; i++) { hallUp = !!(await pg.$('.u142 .u-hall')); if (!hallUp) await wait(500); }
    ok('#stage=1#ulam opens the hall', hallUp);
    if (!hallUp) { await pg.evaluate(() => { location.hash = '#stage=1#ulam'; }); await wait(3000); }
    await pg.evaluate(() => window.__ULAM.ready);
    await pg.evaluate(HELPER);
    await wait(1200); await collect();
    await shot('hall');
    // the cards
    let cs = await cards();
    ok('13 cards in the order of §1.1', cs.map((c) => c.g).join() === 'daily,otzar,kela,gazit,chevel,shir,migdal,regel,shayara,arba,maalot,chafira,sefer', cs.map((c) => c.g).join());
    const k = Object.fromEntries(cs.map((c) => [c.g, c]));
    ok('arba locked "נפתח ב־700", maalot locked "נפתח ב־800" (a fresh save)', k.arba && k.arba.locked && /700/.test(k.arba.txt) && k.maalot && k.maalot.locked && /800/.test(k.maalot.txt), `${k.arba && k.arba.txt} | ${k.maalot && k.maalot.txt}`);
    ok('sefer open, "הספר מלא ב־0%", no red dot', k.sefer && k.sefer.open && /הספר מלא ב־0%/.test(k.sefer.txt) && !k.sefer.dot, k.sefer && k.sefer.txt);
    await pg.evaluate(() => { const r = document.querySelector('.u142 .u-cards'); if (r) r.scrollBy({ left: -4000 }); }); await wait(900); await shot('hall-end');
    const strip0 = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-roadbar small'); return e ? e.textContent : ''; });
    ok('road strip (0 crowns): the next game is חבל המידה', /חבל המידה/.test(strip0), strip0);
    // the catalog
    await click('.u142 [data-u=all]', 'catalog'); await wait(900); await shot('catalog');
    const cat = await pg.evaluate(() => { const s = document.querySelector('.u142 .u-shead small'); return { head: s ? s.textContent : '', tiles: document.querySelectorAll('.u142 .u-tile').length, soon: [...document.querySelectorAll('.u142 .u-tile.soon b')].map((x) => x.textContent) }; });
    ok('catalog: "13 באולם · 3 בבניות הבאות", 16 tiles, 3 soon', cat.head === '13 באולם · 3 בבניות הבאות' && cat.tiles === 16 && cat.soon.join('|') === 'Wordle של המקדש|שותפים|אתגרי צוות', JSON.stringify(cat));
    await closeHall();
    // the direct links on a fresh save (the games still locked: a link always opens)
    for (const [h, g] of [['#arba', 'arba'], ['#maalot', 'maalot'], ['#sefer', 'sefer'], ['#stage=1#arba2', 'arba'], ['#stage=1#maalot1', 'maalot'], ['#sefer2', 'sefer']]) {
      const up = await viaHash(h, `.u142 .u-game.g-${g}`);
      const side = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-side'); return e ? e.textContent.replace(/\s+/g, ' ').trim().slice(0, 100) : ''; });
      await shot('link-' + h.replace(/[#=]/g, ''));
      ok(`link ${h}: the ${g} screen`, up, side);
    }
    await closeHall();
    // crowns: 650 → the strip names arba; the road's 700 / 800 labels
    await pg.evaluate(() => { const u = window.__ULAM.state(), t = window.__ULAM.model.roadTotal(u); u.crowns.gazit = (u.crowns.gazit | 0) + 650 - t; }); await save();   // (the road's total = 650, whatever the building already gave)
    await openHall();
    const strip1 = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-roadbar small'); return e ? e.textContent.replace(/\s+/g, ' ') : ''; });
    await shot('hall-650');
    ok('road strip (650 crowns): "עוד 50 כתרים: ארבע בנדבך"', /עוד 50 כתרים: ארבע בנדבך/.test(strip1), strip1);
    await click('.u142 [data-u=road]', 'road'); await wait(1000);
    const road = await pg.evaluate(() => document.querySelector('.u142').textContent.replace(/\s+/g, ' '));
    await pg.evaluate(() => { const n = document.querySelectorAll('.u142 .u-rnode')[6]; if (n) n.scrollIntoView({ inline: 'center', block: 'nearest' }); }); await wait(700);
    await shot('road-700');
    ok('road: "נפתח: ארבע בנדבך" (700) and "נפתח: מרוץ המעלות" (800)', /נפתח: ארבע בנדבך/.test(road) && /נפתח: מרוץ המעלות/.test(road));
    // the road's "קלף אוסף" at 500 → a wild card in the book (claimed by its button, as a child does)
    const before500 = await U();
    await pg.evaluate(() => { const n = document.querySelectorAll('.u142 .u-rnode')[4]; if (n) n.scrollIntoView({ inline: 'center', block: 'nearest' }); }); await wait(600);
    await click('.u142 .u-rnode:nth-of-type(5) .u-prize', 'road 500');
    let after500 = await U();
    if (!after500.road.claimed.includes('r:500')) { await pg.evaluate(() => { const e = [...document.querySelectorAll('.u142 .u-rnode')][4]; e && e.querySelector('.u-prize').click(); }); await wait(1500); after500 = await U(); }
    await wait(800); await shot('road-500-claimed');
    ok('road 500 claimed → the book has a wild card', after500.road.claimed.includes('r:500') && after500.sefer && after500.sefer.wild === ((before500.sefer && before500.sefer.wild) | 0) + 1, JSON.stringify({ claimed: after500.road.claimed, wild: after500.sefer && after500.sefer.wild }));
    await openHall();
    cs = await cards(); const sf = cs.find((c) => c.g === 'sefer');
    await pg.evaluate(() => { const c = document.querySelector('.u142 .u-card[data-g=sefer]'); if (c) c.scrollIntoView({ inline: 'center', block: 'nearest' }); }); await wait(700);
    await shot('hall-sefer-dot');
    const pend = after500.sefer ? after500.sefer.wild + Object.values(after500.sefer.got || {}).filter((v) => v === 'wait').length : 0;
    ok(`sefer card: the red dot and "${pend} מחכים להצבה" (the wild card + the cards the crowns earned)`, sf && sf.dot && after500.sefer.wild >= 1 && new RegExp(`· ${pend} מחכים להצבה`).test(sf.txt), sf && sf.txt);
    // open arba and maalot: crowns past 800
    await pg.evaluate(() => { const u = window.__ULAM.state(), t = window.__ULAM.model.roadTotal(u); u.crowns.gazit = (u.crowns.gazit | 0) + Math.max(0, 820 - t); }); await save();
    await openHall();
    cs = await cards();
    ok('820 crowns: arba and maalot open', cs.find((c) => c.g === 'arba').open && cs.find((c) => c.g === 'maalot').open);
    await shot('hall-820');

    // ── arba: station 2 (a puzzle, one move) through the hall's "שחק"
    {
      const s0 = await U(), p0 = await points();
      await viaHash('#arba2', '.u142 .u-game.g-arba'); await shot('arba-screen');
      await click('.u142 .u-side [data-u=play]', 'play');
      for (let i = 0; i < 60 && !((await runRoot()) || {}).arba; i++) await wait(200);
      let st = null;
      for (let i = 0; i < 40; i++) {
        st = await pg.evaluate(() => document.querySelector('.u142-run').__arba.state);
        if (st.card && st.card !== 'win') { await pg.evaluate((b) => document.querySelector('.u142-run').__arba.press(b.includes('ok') ? 'ok' : b[0]), st.cardButtons); await wait(500); continue; }
        if (!st.card && st.puzzleLeft != null && st.turn === 0 && st.phase !== 'cards') break;
        await wait(300);
      }
      await shot('arba-puzzle');
      const took = await pg.evaluate(() => document.querySelector('.u142-run').__arba.play(4));
      for (let i = 0; i < 40; i++) { st = await pg.evaluate(() => { const r = document.querySelector('.u142-run'); return r && r.__arba ? r.__arba.state : null; }); if (!st || st.card === 'win') break; await wait(250); }
      await shot('arba-win');
      if (st && st.card === 'win') await pg.evaluate(() => document.querySelector('.u142-run').__arba.press('go'));
      const e = await endRun('arba');
      const s1 = await U(), p1 = await points();
      ok('arba 2: a result through root.__arba (the move taken, grade perfect)', took && e.last && e.last.result.grade === 'perfect', JSON.stringify(e.last && e.last.result));
      ok('arba 2: the hall paid (best perfect, 12 crowns, points) and came back', (s1.best.arba || {})['2'] === 'perfect' && (s1.crowns.arba | 0) === 12 && (p1 - p0) > 0 && e.hall, `end ${e.kind}, points +${p1 - p0}, crowns ${s1.crowns.arba}`);
      ok('arba 2: G.ulam.arba kept (next station 3) and the inner score', s1.arba && s1.arba.st === 3 && s1.scores.arba && s1.scores.arba['2'] > 0, JSON.stringify({ arba: s1.arba, scores: s1.scores.arba }));
      void s0;
      await shot('arba-hall-after');
    }
    // ── maalot: level 1, the game's own bot (bot.js, 'exact') steering through root.__maalot
    {
      const p0 = await points();
      await viaHash('#maalot1', '.u142 .u-game.g-maalot'); await shot('maalot-screen');
      await click('.u142 .u-side [data-u=play]', 'play');
      for (let i = 0; i < 60 && !((await runRoot()) || {}).maalot; i++) await wait(200);
      for (let i = 0; i < 10; i++) { const b = await pg.$('.u142-run .ml-card [data-a=ok]'); if (!b) break; await b.click({ force: true }).catch(() => {}); await wait(400); }
      await wait(1500);
      await pg.evaluate(() => { const h = document.querySelector('.u142-run').__maalot; window.__MBOT = window.__P153.makeBot(h.W, 'exact', 1); });
      let over = null, shotMid = false;
      for (let i = 0; i < 400 && !over; i++) {
        over = await pg.evaluate(() => { const r = document.querySelector('.u142-run'); const h = r && r.__maalot; if (!h) return 'gone'; for (let k = 0; k < 30 && !h.over; k++) { if (h.cardOpen) { const b = r.querySelector('.ml-card [data-a=ok]'); if (b) b.click(); return null; } window.__MBOT.tick(); h.step(1); } return h.over || null; });
        if (!shotMid && i === 20) { shotMid = true; await shot('maalot-play'); }
        await wait(30);
      }
      await wait(600); await shot('maalot-finale');
      const e = await endRun('maalot');
      const s1 = await U(), p1 = await points();
      ok('maalot 1: a result through root.__maalot (the bot)', e.last && ['ok', 'good', 'perfect', 'fail'].includes(e.last.result.grade) && e.last.runId && /^maalot/.test(e.last.runId), `world over: ${over}; result ${JSON.stringify(e.last && e.last.result)}`);
      const g = e.last && e.last.result.grade;
      ok('maalot 1: the hall paid and came back', e.hall && (g === 'fail' ? true : ((s1.best.maalot || {})['1'] === g && (s1.crowns.maalot | 0) > 0 && p1 > p0)), `end ${e.kind}, grade ${g}, best ${JSON.stringify(s1.best.maalot)}, crowns ${s1.crowns.maalot}, points +${p1 - p0}`);
      await shot('maalot-hall-after');
    }
    // ── sefer: page 2's cards placed (as if earned and placed), then its challenge through root.__sefer, every answer right
    {
      const p0 = await points();
      await pg.evaluate(() => { const u = window.__ULAM.state(); u.sefer = u.sefer || { got: {}, wild: 0, gold: {}, seen: {}, runs: {}, from: {} }; for (const id of window.__P153.cardsOf(2)) { u.sefer.got[id] = 'placed'; u.sefer.from[id] = 'robot'; } }); await save();
      await viaHash('#sefer2', '.u142 .u-game.g-sefer'); await shot('sefer-screen');
      await click('.u142 .u-side [data-u=play]', 'play');
      for (let i = 0; i < 60 && !((await runRoot()) || {}).sefer; i++) await wait(200);
      await wait(800); await shot('sefer-challenge');
      await pg.evaluate(() => document.querySelector('.u142-run').__sefer.start()); await wait(600);
      let res = null, k = 0;
      for (let i = 0; i < 200 && !res; i++) {
        res = await pg.evaluate(() => { const h = document.querySelector('.u142-run').__sefer; return h.result; });
        if (res) break;
        const a = await pg.evaluate(() => document.querySelector('.u142-run').__sefer.answer(true));
        if (a) { k++; if (k === 3) await shot('sefer-answering'); }
        await wait(a ? 700 : 300);
      }
      await wait(800); await shot('sefer-result');
      await pg.evaluate(() => document.querySelector('.u142-run').__sefer.end());
      const e = await endRun('sefer');
      const s1 = await U(), p1 = await points();
      ok('sefer page 2: a result through root.__sefer (perfect, 0 mistakes)', res && res.grade === 'perfect' && e.last && e.last.result.grade === 'perfect', JSON.stringify(res));
      ok('sefer page 2: the hall paid (best["2"] perfect, crowns, points), the page gilded, and came back', (s1.best.sefer || {})['2'] === 'perfect' && (s1.crowns.sefer | 0) > 0 && p1 > p0 && s1.sefer.gold['2'] === true && e.hall, `end ${e.kind}, points +${p1 - p0}, crowns ${s1.crowns.sefer}`);
      await shot('sefer-hall-after');
    }
  } catch (e) {
    ok('robot ran to the end', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' ') : e);
    await shot('error').catch(() => {});
  }
  const real = errs.filter((x) => !/GPU stall|toNonIndexed|fonts\.g|Failed to load resource/.test(x));
  ok('no console errors', real.length === 0, real.slice(0, 6).join(' | '));
  log(`SUMMARY: ${results.filter((r) => r.ok).length}/${results.length} OK`);
  await b.close();
  report.push({ tag, results, shots, errs: real });
}

(async () => {
  for (const [w, h] of SIZES) await runSize(w, h);
  srv.close();
  const lines = ['# בנייה 153: רובוט השילוב (tools/p153-integ.cjs)', '',
    `נוצר אוטומטית ע״י \`node tools/p153-integ.cjs\` (${new Date().toISOString().slice(0, 10)}) על \`dist/temple3d.html\` (\`LINE=new FILM=1 node build.mjs\`), Playwright chromium, deviceScaleFactor 1, שמירה חדשה לכל גודל. צילומים: \`docs/brainstorm/build-153/screens/\`.`, ''];
  for (const r of report) {
    lines.push(`## ${r.tag}: ${r.results.filter((x) => x.ok).length}/${r.results.length} עוברים`, '', '| בדיקה | תוצאה | פרט |', '|---|---|---|');
    for (const x of r.results) lines.push(`| ${x.name} | ${x.ok ? 'OK' : '**FAIL**'} | ${x.d.replace(/\|/g, '/')} |`);
    lines.push('', `שגיאות קונסולה: ${r.errs.length}${r.errs.length ? ' — ' + r.errs.slice(0, 6).join(' / ') : ''}`, '', `צילומים: ${r.shots.map((s) => '`' + s + '`').join(', ')}`, '');
  }
  fs.writeFileSync(MD, lines.join('\n'));
  console.log('written', MD);
  const bad = report.flatMap((r) => r.results.filter((x) => !x.ok).map((x) => r.tag + ': ' + x.name));
  console.log(bad.length ? 'FAILED: ' + bad.join(' | ') : 'ALL OK');
  process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error('FAIL', e); srv.close(); process.exit(1); });
