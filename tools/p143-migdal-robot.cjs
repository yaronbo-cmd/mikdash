// ── u143 ── tools/p143-migdal-robot.cjs — the mouse robot of "מגדל הנדבכים" (spec gal-2 §6.2; brief 143: Playwright, 844×390 and
// 1280×720, three levels played to the result with mouse events, screenshots at deviceScaleFactor 1).
// Bundles tools/p143-migdal-dev.js into a dev page (MIGDAL.run on a full-screen root, ?level=), then plays with the real mouse:
// the scripted bot (migdal/bot.js) picks the turn and the place; the robot taps the field to turn, drags the stone with the mouse
// in the field, and presses "הנח" (and "חיזוק" when the bot asks). Levels: 1 (844×390, with the "חדש" card), 14 (1280×720,
// survival with "חיזוק" and slippery stones), 23 (844×390, puzzle with big and locked stones), plus stills at 640×360 (level 22,
// the wind and the edge arrow; then quit from the pause menu) and the hall card.
//   node tools/p143-migdal-robot.cjs <outdir>
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const OUT = process.argv[2] || path.join(require('os').tmpdir(), 'migdal143');
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

async function bundle() {
  const { build } = await import(path.join(__dirname, '..', 'node_modules', 'esbuild', 'lib', 'main.js'));
  const r = await build({ entryPoints: [path.join(__dirname, 'p143-migdal-dev.js')], bundle: true, format: 'iife', write: false, target: 'es2020', logLevel: 'error', charset: 'utf8' });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>מגדל הנדבכים — דף פיתוח</title>
<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;700;900&family=Heebo:wght@400;500;700;800;900&display=swap" rel="stylesheet">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#111}#root{position:fixed;inset:0}
#res{position:fixed;inset:0;display:none;align-items:center;justify-content:center;padding:20px;color:#FFE;font:700 16px monospace;direction:ltr;white-space:pre-wrap;word-break:break-all}
#card{position:fixed;left:20px;top:20px;width:300px;height:200px;display:none;z-index:9;border-radius:16px;overflow:hidden}</style>
</head><body><div id="root"></div><div id="res"></div><div id="card"></div><script>${js}</script></body></html>`;
  const f = path.join(OUT, 'migdal-dev.html'); fs.writeFileSync(f, html); return f;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function play(browser, file, { name, level, vw, vh, seen = '', quitAfter = 0, maxStones = 60, shotEvery = [], legend = false, dsf = 1 }) {
  const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: dsf });
  const legLog = [];   // ── u143 review 2 ── the support legend: seen after the first drag, gone after 3 stones
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push(m.text()); });
  await page.goto('file://' + file + `?level=${level}&bot=3${seen ? '&seen=' + seen : ''}`); await sleep(700);
  const shot = async (tag) => page.screenshot({ path: path.join(OUT, 'shots', `${name}-${tag}.png`) });
  // the "חדש" cards: press their button until the game starts
  let cards = 0;
  for (let k = 0; k < 8; k++) {
    const b = await page.evaluate(() => { const e = document.querySelector('.mg-ov.on .mg-btn'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    if (!b) break;
    if (!cards) await shot('0-card');
    await page.mouse.click(b.x, b.y); cards++; await sleep(350);
  }
  await sleep(400); await shot('1-start');
  const L = await page.evaluate(() => document.getElementById('root').__migdal.layout());
  const sizes = { rot: L.rot, drop: L.drop, help: L.help, pause: L.pause };
  let stones = 0, turns = 0, drags = 0, helps = 0, shotN = 0;
  const log = [];
  while (stones < maxStones) {
    // wait until the tower settles and a stone hangs (or the game ends)
    let st = null;
    for (let k = 0; k < 400; k++) {
      st = await page.evaluate(() => { const z = document.getElementById('root').__migdal; if (!z) return { gone: true }; const g = z.game; return { status: g.status, can: g.canDrop(), over: z.over }; });
      if (st.gone || st.status !== 'play' || st.can) break;
      await sleep(50);
    }
    if (!st || st.gone || st.status !== 'play') break;
    if (quitAfter && stones >= quitAfter) break;
    const m = await page.evaluate(() => window.__pick());
    if (!m) break;
    if (m.reinforce) {
      const hb = await page.evaluate(() => document.getElementById('root').__migdal.layout().help);
      await page.mouse.click(hb.x, hb.y); helps++; await sleep(120);
      log.push('reinforce');
      continue;
    }
    // turn: taps on the field (a short click, no move), until the hanging stone has the bot's turn
    const fieldPt = await page.evaluate(() => { const l = document.getElementById('root').__migdal.layout(); return { x: l.fx0, y: l.H * 0.62 }; });
    for (let k = 0; k < 4; k++) {
      const need = await page.evaluate((rot) => { const h = document.getElementById('root').__migdal.game.hang; if (!h) return false; const same = ['I', 'S', 'Z'].includes(h.key) ? (h.rot % 2) === (rot % 2) : h.key === 'O' || h.rot === rot; return !same; }, m.rot);
      if (!need) break;
      await page.mouse.click(fieldPt.x + 30, fieldPt.y); turns++; await sleep(90);
    }
    // drag: the stone follows the mouse 1:1 in half-cell jumps
    const cur = await page.evaluate(() => { const z = document.getElementById('root').__migdal; return { left: z.game.hang.left, s: z.layout().s }; });
    const dx = (m.left - cur.left) * cur.s;
    if (Math.abs(dx) > 0.5) {
      const x0 = fieldPt.x - dx / 2, y0 = fieldPt.y;
      await page.mouse.move(x0, y0); await page.mouse.down();
      const n = 8; for (let k = 1; k <= n; k++) { await page.mouse.move(x0 + (dx * k) / n, y0); await sleep(14); }
      await page.mouse.up(); drags++;
    }
    const got = await page.evaluate(() => { const h = document.getElementById('root').__migdal.game.hang; return h && { left: h.left, rot: h.rot }; });
    if (!got || got.left !== m.left) errors.push(`stone ${stones + 1}: the drag put it at ${got && got.left}, the bot wanted ${m.left}`);
    if (legend && stones === 0) {
      await sleep(3300); await shot('legend');
      const lg = await page.evaluate(() => document.getElementById('root').__migdal.legend());
      const hb = await page.evaluate(() => { const z = document.getElementById('root').__migdal, g = z.game, h = g.hang, gh = h && g.ghost(h.key, h.rot, h.left, h.cell); const xs = gh && gh.cols && gh.cols.length ? gh.cols.map((c) => c.x0) : [h.left]; return h && { lo: z.screenX(Math.min(h.left, ...xs)), hi: z.screenX(Math.max(...xs) + h.cell / 2), L: z.layout() }; });
      legLog.push({ at: 0, ...lg, hang: hb && { lo: hb.lo, hi: hb.hi }, drop: hb && hb.L.drop, PW: hb && hb.L.PW, RW: hb && hb.L.RW, W: hb && hb.L.W });
      if (!lg || !lg.on || lg.gone || !lg.box) errors.push('legend: not showing after the first drag');
      else {
        const b = lg.box, d = hb.L.drop, over = (x0, x1) => b.x < x1 && b.x + b.w > x0;
        if (over(hb.lo, hb.hi)) errors.push('legend: over the stone/shadow columns');
        if (b.x < hb.L.PW || b.x + b.w > hb.L.W - hb.L.RW) errors.push('legend: outside the field');
        if (b.x < d.x + d.w / 2 && b.x + b.w > d.x - d.w / 2 && b.y < d.y + d.h / 2 && b.y + b.h > d.y - d.h / 2) errors.push('legend: over the drop button');
      }
    }
    if (legend && stones === 3) { const lg = await page.evaluate(() => document.getElementById('root').__migdal.legend()); legLog.push({ at: 3, ...lg }); if (!lg || !lg.gone) errors.push('legend: still there after 3 stones'); }
    if (shotEvery.includes(stones)) { await sleep(60); await shot(`2-aim${shotN++}`); }
    await page.mouse.click(L.drop.x, L.drop.y); stones++;
    log.push(`${m.rot}/${m.left}`);
    if (stones === 2) { await sleep(320); await shot('3-falling'); }
  }
  let result = null;
  if (quitAfter) {
    await sleep(800); await shot('4-mid');
    await page.mouse.click(L.pause.x, L.pause.y); await sleep(350); await shot('5-pause');
    const b = await page.evaluate(() => { const e = document.querySelector('.mg-btn.out').getBoundingClientRect(); return { x: e.x + e.width / 2, y: e.y + e.height / 2 }; });
    await page.mouse.click(b.x, b.y); await sleep(300);
  } else {
    await sleep(1300); await shot('6-finale');
    await sleep(1700); await shot('7-finale2');
  }
  for (let k = 0; k < 80 && !result; k++) { result = await page.evaluate(() => window.__result || null); if (!result) await sleep(150); }
  await shot('8-result');
  const sfx = await page.evaluate(() => [...new Set(window.__sfx)]);
  const rootEmpty = await page.evaluate(() => document.getElementById('root').children.length === 0);
  await page.close();
  if (legend && !(result && result.stats && Array.isArray(result.stats.seen) && result.stats.seen.includes('migdal:support'))) errors.push('legend: migdal:support not in stats.seen');
  return { name, level, legLog: legend ? legLog : undefined, stones, turns, drags, helps, cards, sizes, result: result && { grade: result.grade, quit: result.quit, score: result.score, stats: result.stats }, rootEmpty, sfx, errors };
}

(async () => {
  const file = await bundle();
  const browser = await chromium.launch();
  const runs = [
    { name: 'L01-844', level: 1, vw: 844, vh: 390, shotEvery: [0, 3], legend: true, dsf: 2 },
    { name: 'L01-640', level: 1, vw: 640, vh: 360, shotEvery: [0, 3], legend: true, dsf: 2 },   // ── u143 review 2 ── the legend at 640
    { name: 'L14-1280', level: 14, vw: 1280, vh: 720, seen: 'migdal:survival', shotEvery: [5] },
    { name: 'L23-844', level: 23, vw: 844, vh: 390, seen: 'all', shotEvery: [2, 5] },
    { name: 'L22-640', level: 22, vw: 640, vh: 360, seen: 'all', quitAfter: 6, shotEvery: [1, 4] },
    { name: 'L07-640', level: 7, vw: 640, vh: 360, shotEvery: [1] },
    { name: 'L16-844', level: 16, vw: 844, vh: 390, seen: 'all', shotEvery: [3, 8] },
    { name: 'L24-844', level: 24, vw: 844, vh: 390, seen: 'all', shotEvery: [3, 8] },
    { name: 'L30-1280', level: 30, vw: 1280, vh: 720, seen: 'all', shotEvery: [3, 8] },
  ];
  const only = process.argv[3] ? process.argv[3].split(',') : null;
  const res = [];
  for (const r of runs) { if (only && !only.includes(r.name)) continue; const t = Date.now(); const out = await play(browser, file, r); out.secs = Math.round((Date.now() - t) / 1000); res.push(out); console.log(JSON.stringify(out)); }
  // the hall card
  const page = await browser.newPage({ viewport: { width: 400, height: 260 }, deviceScaleFactor: 1 });
  await page.goto('file://' + file + '?level=1'); await sleep(400); await page.evaluate(() => window.__card()); await sleep(900);
  await page.screenshot({ path: path.join(OUT, 'shots', 'card.png'), clip: { x: 20, y: 20, width: 300, height: 200 } }); await page.close();
  await browser.close();
  const bad = res.filter((r) => r.errors.length || !r.rootEmpty || !r.result);
  console.log(bad.length ? `ROBOT: ${bad.length} run(s) with problems` : `ROBOT OK: ${res.length} runs`);
})();
