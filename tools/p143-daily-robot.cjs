// ── u143 ── tools/p143-daily-robot.cjs — the mouse robot of "אתגר היום" (docs/specs/mischakei-beinayim-gal-2-he.md §6.2):
// one day's three steps (7.12.2026: נדבכי גזית 6 רגיל · קלע המחצבה 10 טוב · החפירה s2 מושלם), with a failed try and "שוב" on the way;
// then a missed day (8.12) and the next morning (9.12): nothing moved; the archive (a week back, 1.12, its first step pays from
// today's six); the six-per-day cap (a challenge step after six paid results pays nothing, best still moves); 640×360 and 1280×720
// screens; the share text. The clock is window.__U143_NOW. Every step is checked against expectations computed here from the spec's
// rules (not from model.js): "MODEL OK" / "MODEL MISMATCH".
// kela / migdal: their modules are being written in parallel — this robot's bundle (scratchpad only) uses a stand-in with five
// buttons (STUB in the log). gazit and chafira are the real games, played by their bots through the mouse.
//   node tools/p143-daily-robot.cjs <outdir>
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const OUT = process.argv[2] || path.join(require('os').tmpdir(), 'daily143');
const STUB = process.env.STUB || path.join(OUT, 'stub-wave2.js');
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function bundle() {
  const { build } = await import(path.join(__dirname, '..', 'node_modules', 'esbuild', 'lib', 'main.js'));
  const stubPlugin = { name: 'stub-wave2', setup(b) { b.onResolve({ filter: /^\.\/(kela|migdal)\/index\.js$/ }, () => ({ path: STUB })); } };
  const r = await build({ entryPoints: [path.join(__dirname, 'p143-daily-dev.js')], bundle: true, format: 'iife', write: false, target: 'es2020', logLevel: 'error', charset: 'utf8', plugins: [stubPlugin], loader: { '.glb': 'dataurl' } });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>אתגר היום — דף פיתוח</title>
<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;700;900&family=Heebo:wght@400;500;700;800;900&display=swap" rel="stylesheet">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#2A1B4A;font-family:Heebo,sans-serif}</style>
</head><body><script>${js}</script></body></html>`;
  const f = path.join(OUT, 'daily-dev.html'); fs.writeFileSync(f, html); return f;
}

(async () => {
  const file = await bundle();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { window.__U143_NOW = new Date(2026, 11, 7, 12, 0).getTime(); window.__CF_BOT = {}; window.__U143_NOSHARE = 1;
    window.__CELE = 0; new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && ((n.classList.contains('u-cele') && n.classList.contains('perfect')) || (n.classList.contains('u-stamp') && n.classList.contains('perf')))) window.__CELE++; /* (base summary: celebrate(); the dev host has none: ownChain's "מושלם!" stamp) */ }).observe(document, { childList: true, subtree: true }); });
  const pg = await ctx.newPage();
  const errors = []; pg.on('pageerror', (e) => errors.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push(m.text()); });
  const log = (...a) => console.log(...a);
  const results = [];
  const check = (name, ok, detail) => { results.push({ name, ok }); log(`${name}: ${ok ? 'MODEL OK' : 'MODEL MISMATCH'} ${detail || ''}`); };
  let shotN = 0;
  const shot = async (tag) => { const f = path.join(OUT, 'shots', `${String(++shotN).padStart(2, '0')}-${tag}.png`); await pg.screenshot({ path: f }); return f; };
  const box = (sel) => pg.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, sel);
  const click = async (sel, what) => { for (let i = 0; i < 60; i++) { const b = await box(sel); if (b && b.w > 0) { await pg.mouse.click(b.x, b.y); await sleep(260); return b; } await sleep(150); } throw new Error('no ' + (what || sel)); };
  const waitFor = async (fn, ms = 20000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { if (await pg.evaluate(fn).catch(() => false)) return true; await sleep(120); } throw new Error('timeout ' + what); };
  const U = () => pg.evaluate(() => JSON.parse(JSON.stringify(window.__ULAM.state())));
  const score = () => pg.evaluate(() => window.__T.G.score);
  const setNow = (y, m, d, h = 12) => pg.evaluate(([y, m, d, h]) => { window.__U143_NOW = new Date(y, m - 1, d, h, 0).getTime(); }, [y, m, d, h]);
  const reopen = async () => { await pg.evaluate(() => { window.__ULAM.close(); }); await sleep(200); await pg.evaluate(() => window.__ULAM.open()); await waitFor(() => !!document.querySelector('.u142 .u-hall'), 8000, 'hall'); await sleep(900); };
  const openDaily = async () => { await click('.u142 .u-card.g-daily', 'daily card'); await waitFor(() => !!document.querySelector('.u142 .u-game.g-daily .d-scr'), 8000, 'daily screen'); await sleep(700); };

  /** the end of a step: the verdict card ("המשך"), then the hall's chain → answer */
  async function finishStep(tag, answer, shots = true) {
    await waitFor(() => !!document.querySelector('.d-res .d-rgo'), 60000, 'verdict');
    await sleep(700); const verdict = await pg.evaluate(() => document.querySelector('.d-res h2').textContent);
    if (shots) await shot(tag + '-verdict');
    const c0 = await pg.evaluate(() => window.__CELE);
    await click('.d-res [data-u=daily-continue]', 'המשך');
    for (let i = 0; i < 300; i++) {
      if (await pg.$('.u142 .u-cfoot.on')) break;
      const sk = await pg.$('.u142 .u-skip'); if (sk && i > 12) { await sk.click().catch(() => {}); }
      await sleep(150);
    }
    const cele = (await pg.evaluate(() => window.__CELE)) > c0;
    await sleep(350); if (shots) await shot(tag + '-chain');
    const chainTxt = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-chain'); return e ? e.textContent.replace(/\s+/g, ' ') : ''; });
    const hasNext = !!(await pg.$('.u142 .u-cfoot [data-u=next]'));
    if (typeof answer === 'function') answer = answer(verdict);
    await click(`.u142 .u-cfoot [data-u=${answer}]`, answer); await sleep(500);
    return { verdict, cele, chainTxt, hasNext };
  }
  /** the gazit step: the real game, its greedy bot's moves dragged with the mouse */
  async function playGazit(tag) {
    await waitFor(() => !!window.__gzState(), 15000, 'gazit');
    await sleep(1200); await shot(tag + '-gazit-start');
    for (let k = 0; k < 200; k++) {
      const m = await pg.evaluate(() => window.__gzPick());
      if (!m || m.over || !m.from) break;
      await pg.mouse.move(m.from.x, m.from.y); await pg.mouse.down();
      for (let s = 1; s <= 8; s++) { await pg.mouse.move(m.from.x + (m.to.x - m.from.x) * s / 8, m.from.y + (m.to.y - m.from.y) * s / 8); await sleep(14); }
      await pg.mouse.up(); await sleep(260);
      const st = await pg.evaluate(() => window.__gzState());
      if (!st || st.over || st.status !== 'play') break;
    }
    const st = await pg.evaluate(() => window.__gzState());
    return st;
  }
  /** the dig step: the real dig; the bot strikes the find cells only (from the board the shared first strike built) */
  async function playChafira(tag) {
    await waitFor(() => window.__CF_BOT && window.__CF_BOT.game, 20000, 'dig');
    await sleep(900); await shot(tag + '-dig-caption');
    const S = (e) => pg.evaluate((x) => new Function('B', 'return (' + x + ')')(window.__CF_BOT), e);
    let n = 0;
    for (let g = 0; g < 400; g++) {
      if (await pg.$('.d-res')) break;
      const cb = await pg.$('.cf-cer .cf-txt.on button'); if (cb) { if (!n || g < 3) await shot(tag + '-find-ceremony'); await cb.click().catch(() => {}); await sleep(450); continue; }
      if (await pg.$('.cf-cer')) { await sleep(150); continue; }
      const ov = await pg.$('.cf-ov.on .cf-btn'); if (ov) { await shot(tag + '-dig-end'); await ov.click(); await sleep(400); continue; }
      if (await S('B.locked && B.locked()')) { await sleep(120); continue; }
      const t = await S('(() => { const G = B.game; const fc = G.layout ? G.layout.flatMap((s) => s.cells).filter((i) => !G.isOpen(i)) : []; return fc[0]; })()');
      if (t == null) { await sleep(200); continue; }
      const p = await S(`B.cell(${t})`); await pg.mouse.click(p.x, p.y); n++; await sleep(320);
    }
    return n;
  }
  const stubPress = async (g) => { await waitFor(() => !!document.querySelector('[data-stub]'), 15000, 'stub'); await sleep(300); await click(`[data-stub=${g}]`, 'stub ' + g); };

  try {
    await pg.goto('file://' + file + '#ulam');
    await waitFor(() => !!document.querySelector('.u142 .u-hall'), 15000, 'hall');
    await pg.evaluate(() => window.__ULAM.ready); await reopen();
    await shot('A-hall-844');
    const order = await pg.evaluate(() => [...document.querySelectorAll('.u142 .u-cards .u-card')].map((c) => c.dataset.g));
    const cardInfo = await pg.evaluate(() => { const c = document.querySelector('.u142 .u-card.g-daily'); return { tag: c.querySelector('.u-tag') && c.querySelector('.u-tag').textContent, dot: !!c.querySelector('.u-dot'), rows: [...c.querySelectorAll('.d-crows li')].map((l) => l.className + ':' + l.textContent.trim()) }; });
    log('cards in order:', order.join(' · '), '| daily card:', JSON.stringify(cardInfo));
    check('hall order + live card', order.join() === 'daily,otzar,kela,gazit,chevel,migdal,chafira' && cardInfo.tag === 'חדש היום!' && cardInfo.dot && cardInfo.rows.length === 3 && /is-next/.test(cardInfo.rows[0]));
    // the catalog
    await click('.u142 [data-u=all]', 'catalog'); await sleep(900); await shot('A-catalog-844');
    const cat = await pg.evaluate(() => ({ n: document.querySelectorAll('.u142 .u-tile').length, sub: document.querySelector('.u142 .u-cat small').textContent }));
    check('catalog 16 tiles, "7 באולם · 9 בבניות הבאות"', cat.n === 16 && cat.sub === '7 באולם · 9 בבניות הבאות', JSON.stringify(cat));
    await click('.u142 .u-cat [data-u=back]'); await sleep(500);

    /* ── A: one day's three steps (7.12.2026) ── */
    const u0 = await U(), s0 = await score();
    await openDaily(); await shot('A-daily-screen-844');
    const steps = await pg.evaluate(() => [...document.querySelectorAll('.d-step')].map((e) => e.querySelector('.d-sline').textContent.trim()));
    log('7.12 steps:', steps.join(' | '));
    // step 1: gazit 6, רגיל (the real game; retried while the bot fails)
    let gzTries = 0, r1 = null;
    for (let k = 0; k < 5; k++) {
      if (k === 0) await click('[data-u=daily-play-0]', 'play step 1');
      gzTries++;
      const st = await playGazit('A1' + (k ? '-retry' + k : ''));
      r1 = await finishStep('A1' + (k ? '-retry' + k : ''), 'next', k === 0);
      log(`step 1 try ${gzTries}: gazit ${JSON.stringify(st)} → verdict "${r1.verdict}"`);
      if (/הושלם/.test(r1.verdict)) break;
    }
    // step 2: kela 10 טוב (STUB): first a "רגיל" (not enough → נכשל), then "שוב" and "טוב"
    await stubPress('ok');
    const r2a = await finishStep('A2-fail', 'again');
    log(`step 2 try 1 (STUB רגיל, need טוב): verdict "${r2a.verdict}"`);
    await stubPress('good');
    const r2b = await finishStep('A2', 'next');
    log(`step 2 try 2 (STUB טוב): verdict "${r2b.verdict}", next offered ${r2b.hasNext}`);
    // step 3: chafira s2, מושלם — the real dig from the shared first strike
    const strikes = await playChafira('A3');
    const r3 = await finishStep('A3', 'home');
    log(`step 3: dig strikes by the bot ${strikes} (+1 shared), verdict "${r3.verdict}", perfect celebration ${r3.cele}, next offered ${r3.hasNext}`);
    await sleep(800); await shot('A-hall-after-844');
    const u1 = await U(), s1 = await score();
    // expectations from the rules: ok 100/8, good +100/+2, perfect +200/+2; ×1 (the streak was 0); one pick; three of the six;
    // tries [gazit tries, 2, 1]; the inner games untouched (no gazit best, no site, no find)
    const E = { pts: 400, crowns: 12, paidToday: 3, best: 'perfect', paid: 'perfect', tries: [gzTries, 2, 1], picks: u0.picks + 1 };
    const got = { pts: s1 - s0, crowns: u1.crowns.daily | 0, paidToday: u1.paidToday, best: u1.best.daily && u1.best.daily.d20261207, paid: u1.paid.daily && u1.paid.daily.d20261207, tries: u1.daily.tries.d20261207, picks: u1.picks };
    const inner = { gazitBest: u1.best.gazit || null, sites: Object.keys(u1.sites), finds: u1.finds.length, kelaBest: u1.best.kela || null };
    check('A: three steps of 7.12', JSON.stringify(E) === JSON.stringify(got) && !inner.gazitBest && !inner.sites.length && !inner.finds && !inner.kelaBest && /הושלם/.test(r1.verdict) && /עוד לא/.test(r2a.verdict) && r2a.hasNext && !r3.hasNext && r3.cele, `want ${JSON.stringify(E)} got ${JSON.stringify(got)} inner ${JSON.stringify(inner)}`);
    const cardAfter = await pg.evaluate(() => { const c = document.querySelector('.u142 .u-card.g-daily'); return { tag: !!c.querySelector('.u-tag'), dot: !!c.querySelector('.u-dot'), stars: c.querySelectorAll('.d-cfoot .d-stars em.on').length }; });
    check('A: the card after ★★★ (no tag, no dot)', !cardAfter.tag && !cardAfter.dot && cardAfter.stars === 3, JSON.stringify(cardAfter));

    /* ── B: a missed day (8.12) — the morning of 9.12 ── */
    const before = await U();
    await setNow(2026, 12, 9); await pg.setViewportSize({ width: 1280, height: 720 }); await reopen();
    await shot('B-hall-9.12-1280');
    const after = await U();
    const strip = (u) => { const x = { ...u }; delete x.day; delete x.paidToday; delete x.picksDay; return JSON.stringify(x); };
    const dotB = await pg.evaluate(() => { const c = document.querySelector('.u142 .u-card.g-daily'); return { tag: c.querySelector('.u-tag') && c.querySelector('.u-tag').textContent, dot: !!c.querySelector('.u-dot') }; });
    check('B: the missed day changed no field', strip(before) === strip(after) && !(after.best.daily || {}).d20261208 && !after.daily.tries.d20261208 && after.paidToday === 0 && dotB.tag === 'חדש היום!' && dotB.dot, JSON.stringify(dotB));
    await openDaily(); await shot('B-daily-screen-1280');
    const stripB = await pg.evaluate(() => [...document.querySelectorAll('.d-day')].map((d) => `${d.dataset.u.slice(-2)}:${d.querySelectorAll('.d-stars em.on').length}${d.classList.contains('today') ? 'T' : ''}${d.disabled ? 'x' : ''}`));
    log('strip 9.12:', stripB.join(' '));
    check('B: the strip (9.12 today, 8.12 empty, 7.12 ★★★)', stripB[0] === '09:0T' && stripB[1] === '08:0' && stripB[2] === '07:3', stripB.join(' '));

    /* ── C: the archive — a week back, 1.12, its first step (gazit 3 רגיל) pays from today's six ── */
    await click('[data-u=daily-older]', 'older'); await sleep(400); await shot('C-archive-week-1280');
    await click('[data-u=daily-day-20261201]', '1.12'); await sleep(500); await shot('C-archive-1.12-1280');
    const c0 = await U(), cs0 = await score();
    await click('[data-u=daily-play-0]', 'play 1.12 step 1');
    let rc = null, cTries = 0;
    for (let k = 0; k < 5; k++) { cTries++; await playGazit('C1'); rc = await finishStep('C1', (v) => (/הושלם/.test(v) ? 'home' : 'again'), k === 0); if (/הושלם/.test(rc.verdict)) break; }
    await sleep(600);
    const c1 = await U(), cs1 = await score();
    check('C: an archive date pays like today, from today\'s six', c1.best.daily.d20261201 && M_gi(c1.best.daily.d20261201) >= 1 && c1.paid.daily.d20261201 === 'ok' && cs1 - cs0 === 100 && c1.paidToday === c0.paidToday + 1 && c1.day === 20261209,
      JSON.stringify({ best: c1.best.daily.d20261201, paid: c1.paid.daily.d20261201, pts: cs1 - cs0, paidToday: c1.paidToday, tries: c1.daily.tries.d20261201 }));

    /* ── D: the six-per-day cap ── */
    for (let lv = 1; lv <= 5; lv++) {
      await pg.evaluate((lv) => { window.__ULAM.play('kela', lv); }, lv);
      await stubPress('ok'); await waitFor(() => !!document.querySelector('.u142 .u-cfoot.on') || !!document.querySelector('.u142 .u-skip'), 20000, 'chain');
      for (let i = 0; i < 80 && !(await pg.$('.u142 .u-cfoot.on')); i++) { const sk = await pg.$('.u142 .u-skip'); if (sk) await sk.click().catch(() => {}); await sleep(120); }
      await click('.u142 .u-cfoot [data-u=home]', 'home'); await sleep(300);
    }
    const d0 = await U(), ds0 = await score();
    log('six paid today:', d0.paidToday);
    await reopen(); await openDaily();
    await click('[data-u=daily-older]'); await sleep(300); await click('[data-u=daily-day-20261201]'); await sleep(400);
    await click('[data-u=daily-play-1]', 'play 1.12 step 2');
    await stubPress('good');
    const rd = await finishStep('D-after-six', 'home');
    const d1 = await U(), ds1 = await score();
    check('D: after six, a challenge step pays nothing; best moves, paid stays', d0.paidToday === 6 && d1.paidToday === 6 && ds1 === ds0 && d1.best.daily.d20261201 === 'good' && d1.paid.daily.d20261201 === 'ok' && /כל הפרסים של היום/.test(rd.chainTxt),
      JSON.stringify({ paidToday: d1.paidToday, pts: ds1 - ds0, best: d1.best.daily.d20261201, paid: d1.paid.daily.d20261201 }));

    /* ── E: 640×360 — the hall, the challenge screen, a step (kela 9.12, STUB), the verdict, the share text ── */
    await pg.setViewportSize({ width: 640, height: 360 }); await reopen(); await shot('E-hall-640');
    await click('.u142 [data-u=all]'); await sleep(800); await shot('E-catalog-640'); await click('.u142 .u-cat [data-u=back]'); await sleep(400);
    await openDaily(); await shot('E-daily-screen-640');
    const sizes = await pg.evaluate(() => [...document.querySelectorAll('.u142 .u-game button')].filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return [b.dataset.u, Math.round(r.width), Math.round(r.height)]; }));
    const small = sizes.filter(([, w, h]) => w < 44 || h < 44);
    const over = await pg.evaluate(() => { const s = document.querySelector('.d-scr').getBoundingClientRect(); return [...document.querySelectorAll('.d-step,.d-day,.d-share,.d-arrow')].some((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.left < -0.5; }); });
    check('E: every button ≥ 44 px, nothing off screen at 640×360', !small.length && !over, small.length ? JSON.stringify(small) : '');
    await click('[data-u=daily-play-0]'); await sleep(900); await shot('E-step-intro-640');
    await stubPress('ok'); const re = await finishStep('E', 'home');
    await openDaily(); await click('[data-u=daily-share]'); await sleep(300); await shot('E-share-640');
    const share = await pg.evaluate(() => window.__U143_LASTSHARE);
    log('share text:\n' + share);
    check('E: the share text', /^אתגר היום · 9\.12\.2026\n★☆☆\n1 ➶ קלע המחצבה ✓ 1\n2 ▥ מגדל הנדבכים ·\n3 ◆ לוח האוצר ·$/.test(share) && !/יואב/.test(share), re.verdict);
    // the direct link #daily2 opens today's screen with step 2 (locked for the child) playable
    await pg.evaluate(() => { window.__ULAM.close(); location.hash = '#daily2'; }); await sleep(1800);
    const dl = await pg.evaluate(() => ({ scr: !!document.querySelector('.u142 .u-game.g-daily .d-scr'), play2: !!document.querySelector('[data-u=daily-play-1]'), focus: !!document.querySelector('.d-step.focus') }));
    check('the link #daily2', dl.scr && dl.play2 && dl.focus, JSON.stringify(dl));
    await pg.setViewportSize({ width: 1280, height: 720 }); await sleep(500); await shot('F-daily2-link-1280');
  } catch (e) {
    errors.push('ROBOT: ' + (e && e.stack || e));
    await shot('ERROR').catch(() => {});
  }
  await browser.close();
  log('page errors:', errors.length ? errors.join('\n') : 'none');
  const bad = results.filter((r) => !r.ok);
  log(bad.length || errors.length ? `ROBOT: ${bad.length} mismatches, ${errors.length} errors` : `ROBOT: all ${results.length} checks MODEL OK, no page errors`);
  process.exitCode = bad.length || errors.length ? 1 : 0;
})();
function M_gi(g) { return Math.max(0, ['fail', 'ok', 'good', 'perfect'].indexOf(g)); }
