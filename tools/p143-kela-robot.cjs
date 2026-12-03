// ── u143 ── tools/p143-kela-robot.cjs — the mouse robot of "קלע המחצבה" (spec gal-2 §6.2; brief 143).
// Bundles tools/p143-kela-dev.js into a dev page (KELA.run on a full-screen root, ?level=), then plays whole levels with real mouse
// events: a press off the buttons, a drag by the bot's pull (CSS px), the release; a click in the air for an ability when the bot's
// plan says so. Runs: level 1 (844×390), level 9 (1280×720, the "new" card of the heavy stone), level 18 (844×390, the weak plank
// and the "new" cards), level 13 (640×360) and level 25 (640×360, Goliath), level 21 at 1280×720 with the pause menu and its exit.
// Screenshots (deviceScaleFactor 1) into <outdir>/shots.
//   node tools/p143-kela-robot.cjs <outdir>
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const OUT = process.argv[2] || path.join(require('os').tmpdir(), 'kela143');
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function bundle() {
  const { build } = await import(path.join(__dirname, '..', 'node_modules', 'esbuild', 'lib', 'main.js'));
  const r = await build({ entryPoints: [path.join(__dirname, 'p143-kela-dev.js')], bundle: true, format: 'iife', write: false, target: 'es2020', logLevel: 'error', charset: 'utf8' });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>קלע המחצבה — דף פיתוח</title>
<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;700;900&family=Heebo:wght@400;500;700;800;900&display=swap" rel="stylesheet">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#111}#root{position:fixed;inset:0}
#res{position:fixed;inset:0;display:none;align-items:center;justify-content:center;padding:20px;color:#FFE;font:700 15px monospace;direction:ltr;white-space:pre-wrap;word-break:break-all}
#card{position:fixed;left:20px;top:20px;width:300px;height:170px;display:none;z-index:9;border-radius:14px;overflow:hidden}</style>
</head><body><div id="root"></div><div id="res"></div><div id="card"></div><script>${js}</script></body></html>`;
  const f = path.join(OUT, 'kela-dev.html'); fs.writeFileSync(f, html); return f;
}
const st = (page) => page.evaluate(() => { const z = document.getElementById('root').__kela; if (!z) return null; const W = z.W; return { over: z.over, ready: z.ready, canTap: z.canTap, card: z.cardOpen, thrown: W.thrown, N: W.ammo.length, down: W.down, targets: W.targets.length, result: W.result, curX: W.cur && !W.cur.plugin.gone ? W.cur.position.x : null }; });

async function play(browser, file, { name, level, vw, vh, bot = 1, seen = '', pauseQuit = false, shots = {}, wrongShot = false, highFirst = false }) {
  const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push(m.text()); });
  await page.goto(`file://${file}?level=${level}&bot=${bot}&seen=${seen}`); await sleep(700);
  const shot = async (tag) => page.screenshot({ path: path.join(OUT, 'shots', `${name}-${tag}.png`) });
  let s0 = await st(page), cards = 0;
  while (s0 && s0.card) {   // the "new" cards: look, then press "הבנתי!"
    await shot(`0-card${cards}`); cards++;
    const b = await page.evaluate(() => { const e = [...document.querySelectorAll('.kl-ov.on .kl-btn')].pop(); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; });
    if (b.h < 44) errors.push(`card button ${b.h}px high`);
    await page.mouse.click(b.x, b.y); await sleep(350); s0 = await st(page);
  }
  await sleep(300); await shot('1-intro'); await sleep(2400);
  const lay = await page.evaluate(() => document.getElementById('root').__kela.layout());
  if (lay.pause.width < 44 || lay.pause.height < 44) errors.push('pause under 44 px');
  // a press point off every button: low in the middle of the sky-free half (the pull is relative to it)
  const press = { x: Math.round(vw * 0.62), y: Math.round(vh * 0.55) };
  let throws = 0, taps = 0, guard = 0;
  // one cancelled short pull first (16 px rule): nothing may leave
  await page.mouse.move(press.x, press.y); await page.mouse.down(); await page.mouse.move(press.x + 6, press.y + 5); await page.mouse.up(); await sleep(150);
  if ((await st(page)).thrown !== 0) errors.push('a short pull threw a stone');
  // a pull toward the structures (to the left): no stone, and the message "משוך ימינה, הרחק מהמבנים"
  await page.mouse.move(press.x, press.y); await page.mouse.down(); for (let k = 1; k <= 6; k++) { await page.mouse.move(press.x - 12 * k, press.y + 2 * k); await sleep(14); } await page.mouse.up(); await sleep(200);
  if (wrongShot) await shot('1b-wrongway');
  if ((await st(page)).thrown !== 0) errors.push('a pull to the left threw a stone');
  if (highFirst) {   // a very high lob: the edge arrow ("↑ N") over the stone while it is above the screen
    await page.mouse.move(press.x, press.y); await page.mouse.down(); for (let k = 1; k <= 8; k++) { await page.mouse.move(press.x + (22 * k) / 8, press.y + (108 * k) / 8); await sleep(14); } await page.mouse.up();
    let seenArrow = false, minY = 1e9, top = 0, th = 0;
    for (let k = 0; k < 160 && !seenArrow; k++) { const y = await page.evaluate(() => { const z = document.getElementById('root').__kela; const c = z.W.cur; return { th: z.W.thrown, y: c && !c.plugin.gone ? c.position.y : null, top: -z.layout().oy / z.layout().s }; }); th = y.th; top = y.top; if (y.y != null) { minY = Math.min(minY, y.y); if (y.y < y.top - 4) { await sleep(30); await shot('1c-edge-arrow'); seenArrow = true; } } await sleep(10); }
    if (!seenArrow) errors.push(`the high lob never left the top of the screen (thrown ${th}, apex y ${minY.toFixed(1)}, top ${top.toFixed(1)})`);
    throws++;
  }
  while (guard++ < 4000) {
    const s = await st(page); if (!s || s.over) break;
    if (pauseQuit && throws === 2) break;
    if (s.ready) {
      const plan = await page.evaluate(() => window.__plan());
      if (!plan) break;
      await page.mouse.move(press.x, press.y); await page.mouse.down();
      for (let k = 1; k <= 8; k++) { await page.mouse.move(press.x + (plan.pull.x * k) / 8, press.y + (plan.pull.y * k) / 8); await sleep(14); }
      if (throws === 0 && shots.aim !== false) { await sleep(120); await shot('2-aim'); }
      await page.mouse.up(); throws++;
      if (throws === 1) { await sleep(160); await shot('3-whirl'); }
      // the ability: a click in the air when the stone passes the plan's tap point
      if (plan.tapX != null) {
        for (let k = 0; k < 200; k++) { const q = await st(page); if (q.canTap && q.curX != null && q.curX <= plan.tapX) { await page.mouse.click(press.x - 40, press.y - 60); taps++; await sleep(60); if (taps === 1) await shot('4-ability'); break; } if (q.over || (q.curX == null && k > 30)) break; await sleep(8); }
      }
      if (throws === 1) { await sleep(700); await shot('5-flight'); }
      if (throws === 2) { await sleep(500); await shot('6-impact'); }
    }
    await sleep(40);
  }
  let result = null;
  if (pauseQuit) {
    await sleep(600); await shot('7-mid');
    await page.mouse.click(lay.pause.x + 24, lay.pause.y + 24); await sleep(400); await shot('8-pause');
    const bs = await page.evaluate(() => [...document.querySelectorAll('.kl-ov.on .kl-btn')].map((e) => { const r = e.getBoundingClientRect(); return { a: e.dataset.a, x: r.x + r.width / 2, y: r.y + r.height / 2, h: r.height }; }));
    for (const b of bs) if (b.h < 44) errors.push(`menu button ${b.a} ${b.h}px high`);
    const q = bs.find((b) => b.a === 'quit'); await page.mouse.click(q.x, q.y); await sleep(300);
  } else {
    await sleep(450); await shot('7-finale'); await sleep(1300); await shot('8-finale2');
  }
  for (let k = 0; k < 80 && !result; k++) { result = await page.evaluate(() => window.__result || null); if (!result) await sleep(150); }
  await shot('9-result');
  const sfx = await page.evaluate(() => [...new Set(window.__sfx)]);
  const rootEmpty = await page.evaluate(() => document.getElementById('root').children.length === 0);
  await page.close();
  return { name, level, viewport: `${vw}x${vh}`, throws, taps, cards, result: result && { grade: result.grade, quit: result.quit, score: result.score, stats: result.stats }, rootEmpty, sfx, errors };
}

(async () => {
  const file = await bundle();
  const browser = await chromium.launch();
  const runs = [
    { name: 'L01-844', level: 1, vw: 844, vh: 390, bot: 1, wrongShot: true, highFirst: true },
    { name: 'L09-1280', level: 9, vw: 1280, vh: 720, bot: 2, seen: 'Q' },
    { name: 'L18-844', level: 18, vw: 844, vh: 390, bot: 3 },
    { name: 'L13-640', level: 13, vw: 640, vh: 360, bot: 4, seen: 'Q,H' },
    { name: 'L25-640', level: 25, vw: 640, vh: 360, bot: 5, seen: 'Q,H,F,weak' },
    { name: 'L21-1280', level: 21, vw: 1280, vh: 720, bot: 6, seen: 'Q,H,F,weak', pauseQuit: true },
    { name: 'L05-640', level: 5, vw: 640, vh: 360, bot: 7, wrongShot: true },
    { name: 'L24-844', level: 24, vw: 844, vh: 390, bot: 8, seen: 'Q,H,F,weak' },
  ];
  const only = process.argv.slice(3);
  const out = [];
  for (const r of runs) { if (only.length && !only.includes(r.name)) continue; const x = await play(browser, file, r); out.push(x); console.log(JSON.stringify(x)); }
  // the hall card
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  await page.goto('file://' + file + '?level=1'); await sleep(400);
  await page.evaluate(() => { document.getElementById('root').style.display = 'none'; window.__card(230, 132); }); await sleep(1700);
  await page.screenshot({ path: path.join(OUT, 'shots', 'card.png'), clip: { x: 0, y: 0, width: 300, height: 200 } });
  await browser.close();
  const bad = out.filter((x) => x.errors.length || !x.result || !x.rootEmpty || (!x.result.quit && !x.result.grade));
  console.log(bad.length ? 'ROBOT: PROBLEMS in ' + bad.map((x) => x.name).join(', ') : 'ROBOT: all runs reached a result, root left empty, no page errors');
  process.exitCode = bad.length ? 1 : 0;
})();
