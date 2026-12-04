// ── u142 ── tools/p142-gazit-robot.cjs — the mouse robot of "נדבכי גזית" (spec v4 §8).
// Bundles tools/p142-gazit-dev.js into a dev page (GAZIT.run on a full-screen root, ?level=), then plays with real mouse drags:
// level 1 (844×390), level 8 (1280×720), level 17 (844×390), a short endless run (1280×720), and level 23 (640×360, the next
// tray shown; quit from the pause menu). Screenshots into OUT (default: the scratchpad folder given as argv[2]).
//   node tools/p142-gazit-robot.cjs <outdir>
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const OUT = process.argv[2] || path.join(require('os').tmpdir(), 'gazit142');
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

async function bundle() {
  const { build } = await import(path.join(__dirname, '..', 'node_modules', 'esbuild', 'lib', 'main.js'));
  const r = await build({ entryPoints: [path.join(__dirname, 'p142-gazit-dev.js')], bundle: true, format: 'iife', write: false, target: 'es2020', logLevel: 'error', charset: 'utf8' });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>נדבכי גזית — דף פיתוח</title>
<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;700;900&family=Heebo:wght@400;500;700;800;900&display=swap" rel="stylesheet">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#111}#root{position:fixed;inset:0}
#res{position:fixed;inset:0;display:none;align-items:center;justify-content:center;padding:20px;color:#FFE;font:700 16px monospace;direction:ltr;white-space:pre-wrap;word-break:break-all}
#card{position:fixed;left:20px;top:20px;width:300px;height:200px;display:none;z-index:9;border-radius:16px;overflow:hidden}</style>
</head><body><div id="root"></div><div id="res"></div><div id="card"></div><script>${js}</script></body></html>`;
  const f = path.join(OUT, 'gazit-dev.html'); fs.writeFileSync(f, html); return f;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function drag(page, from, to, hold) {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  const n = 8; for (let k = 1; k <= n; k++) { await page.mouse.move(from.x + ((to.x - from.x) * k) / n, from.y + ((to.y - from.y) * k) / n); await sleep(16); }
  if (hold) await hold();
  await page.mouse.up();
}

async function play(browser, file, { name, query, vw, vh, mode = 'bot', maxMoves = 400, quitAfter = 0 }) {
  const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + file + '?' + query); await sleep(900);
  const shot = async (tag) => page.screenshot({ path: path.join(OUT, 'shots', `${name}-${tag}.png`) });
  await shot('0-start');
  let moves = 0, shotsDrag = 0, shotsClear = 0;
  while (moves < maxMoves) {
    const st = await page.evaluate(() => { const z = document.getElementById('root').__gazit; return z ? { over: z.over, status: z.game.status } : null; });
    if (!st || st.over || st.status !== 'play') break;
    if (quitAfter && moves >= quitAfter) break;
    const m = await page.evaluate((mode) => {
      const z = document.getElementById('root').__gazit;
      let p;
      if (mode === 'dumb') {   // the short endless run: fill the board without looking (it ends soon)
        const g = z.game, tray = g.tray, used = g.used;
        for (let s = 0; s < 3 && !p; s++) if (!used[s]) for (let r = 0; r < 8 && !p; r++) for (let c = 0; c < 8 && !p; c++) if (g.fits(s, r, c)) { const pv = g.preview(s, r, c); if (!pv.rows.length && !pv.cols.length) p = { slot: s, r, c }; }
        if (!p) p = window.__pick();
      } else p = window.__pick();
      if (!p) return null;
      return { ...p, from: z.grab(p.slot), to: z.dropAt(p.slot, p.r, p.c), lines: z.game.preview(p.slot, p.r, p.c) };
    }, mode);
    if (!m) break;
    const before = await page.evaluate(() => document.getElementById('root').__gazit.game.stones);
    const willClear = m.lines.rows.length + m.lines.cols.length;
    await drag(page, m.from, m.to, (shotsDrag < 1 && willClear) || (moves === 1 && !shotsDrag) ? async () => { await sleep(160); await shot('1-drag' + (willClear ? '-preflash' : '')); shotsDrag++; } : null);
    if (willClear && shotsClear < 2) { await sleep(willClear >= 2 ? 330 : 180); await shot(`2-clear${shotsClear}${willClear >= 2 ? '-combo' : ''}`); shotsClear++; }
    await sleep(willClear ? 520 : 170);
    const after = await page.evaluate(() => { const z = document.getElementById('root').__gazit; return z ? z.game.stones : -1; });
    if (after !== -1 && after !== before + 1) { errors.push(`drop at ${m.r},${m.c} slot ${m.slot} did not land`); break; }
    moves++;
  }
  let result = null;
  if (quitAfter) {
    await shot('3-mid');
    await page.mouse.click(10 + 24, 10 + 24); await sleep(300); await shot('4-pause');
    const b = await page.evaluate(() => { const e = document.querySelector('.gz-btn.out').getBoundingClientRect(); return { x: e.x + e.width / 2, y: e.y + e.height / 2, h: e.height }; });
    await page.mouse.click(b.x, b.y); await sleep(300);
  } else {
    await sleep(900); await shot('3-finale'); await sleep(1600);
  }
  for (let k = 0; k < 40 && !result; k++) { result = await page.evaluate(() => window.__result || null); if (!result) await sleep(150); }
  await shot('5-result');
  const sfx = await page.evaluate(() => [...new Set(window.__sfx)]);
  const rootEmpty = await page.evaluate(() => document.getElementById('root').children.length === 0);
  await page.close();
  return { name, moves, result: result && { grade: result.grade, quit: result.quit, score: result.score, stats: result.stats }, rootEmpty, sfx, errors };
}

(async () => {
  const file = await bundle();
  const browser = await chromium.launch();
  const runs = [
    { name: 'L01-844', query: 'level=1&bot=1', vw: 844, vh: 390 },
    { name: 'L08-1280', query: 'level=8&bot=2', vw: 1280, vh: 720 },
    { name: 'L17-844', query: 'level=17&bot=5', vw: 844, vh: 390 },
    { name: 'END-1280', query: 'level=endless&rank=1&seed=20261201', vw: 1280, vh: 720, mode: 'dumb' },
    { name: 'L23-640', query: 'level=23&bot=4', vw: 640, vh: 360, quitAfter: 6 },
  ];
  const out = [];
  for (const r of runs) { const x = await play(browser, file, r); out.push(x); console.log(JSON.stringify(x)); }
  // the hall card
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  await page.goto('file://' + file + '?level=1'); await sleep(400);
  await page.evaluate(() => window.__card()); await sleep(1500);
  await page.screenshot({ path: path.join(OUT, 'shots', 'card.png'), clip: { x: 0, y: 0, width: 340, height: 240 } });
  await browser.close();
  const bad = out.filter((x) => x.errors.length || !x.result || !x.rootEmpty);
  console.log(bad.length ? 'ROBOT: PROBLEMS in ' + bad.map((x) => x.name).join(', ') : 'ROBOT: all runs reached a result, root left empty, no page errors');
  process.exitCode = bad.length ? 1 : 0;
})();
