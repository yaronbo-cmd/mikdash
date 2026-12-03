// ── u142 ── the chevel robot: "חבל המידה" played for a real round with the MOUSE on levels 1, 5 and 10 (Playwright, Chromium).
// It bundles a small dev page (CHEVEL.run on a full-screen root, ?level=N) into the chevel scratchpad folder, presses the start card's
// button, holds the left-thumb stick down with the mouse and steers it each ~60 ms toward the heading the model's own careful-loop
// player suggests (window.__chevel.M.botAngle(); the mouse is the only input), toggles the zoom with a click on the right side, and
// ends the round by being caught, or after CAP game-seconds through the pause menu's "סיים ושמור". Screenshots (deviceScaleFactor 1)
// at 844×390 and 1280×720.   usage: node tools/p142-chevel-robot.cjs [outDir]   env: CAP=seconds (default 150), SPEED (default 2)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const esbuild = require('esbuild');

const OUT = process.argv[2] || '/tmp/claude-0/-home-user/119e638e-68c6-5d86-866b-53e7bd432552/scratchpad/chevel';
const CAP = +(process.env.CAP || 150), SPEED = +(process.env.SPEED || 2);
const ROOT = path.resolve(__dirname, '..');

function bundle() {
  fs.mkdirSync(OUT, { recursive: true });
  const entry = path.join(OUT, 'entry.js');
  fs.writeFileSync(entry, `import { CHEVEL } from ${JSON.stringify(path.join(ROOT, 'src/game/ulam/chevel/index.js'))};
const q = new URLSearchParams(location.search);
if (q.get('debug') !== '0') { window.__CHEVEL_DEBUG = true; window.__CHEVEL_SPEED = +(q.get('speed') || 1); }
const level = +(q.get('level') || 1), root = document.getElementById('root'), log = [];
window.__sfx = log;
if (q.get('card')) { const el = document.getElementById('card'); el.style.display = 'block'; CHEVEL.card({ el, w: 280, h: 170 }); }
else CHEVEL.run({ root, level: CHEVEL.levels()[level - 1], seed: 1, runId: 'dev-' + Date.now(), sfx: (n) => log.push(n), haptic: () => {} }).then((r) => {
  window.__result = r; window.__rootEmpty = root.childNodes.length === 0;
  const e = document.getElementById('res'); e.textContent = JSON.stringify(r); e.style.display = 'block';
});
`);
  fs.writeFileSync(path.join(OUT, 'dev.html'), `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>chevel dev</title><style>html,body{margin:0;height:100%;background:#111;overflow:hidden}#root{position:fixed;inset:0}
#res{display:none;position:fixed;left:8px;bottom:8px;right:8px;color:#fff;font:12px monospace;direction:ltr;background:#000a;padding:6px;z-index:9}
#card{display:none;position:relative;width:280px;height:170px;margin:20px;border-radius:18px;overflow:hidden}</style></head>
<body><div id="root"></div><div id="card"></div><div id="res"></div><script src="dev.js"></script></body></html>`);
  esbuild.buildSync({ entryPoints: [entry], bundle: true, format: 'iife', target: 'es2020', outfile: path.join(OUT, 'dev.js'), charset: 'utf8', logLevel: 'warning' });
}

async function play(browser, level, vp, tag) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', (e) => errs.push(String(e)));
  pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.join(OUT, 'dev.html') + `?level=${level}&speed=${SPEED}`);
  await pg.waitForTimeout(600);
  const shot = async (name) => { const f = path.join(OUT, `p142-chevel-${tag}-${name}.png`); await pg.screenshot({ path: f }); return f; };
  const center = (sel, text) => pg.evaluate(([s, t]) => {
    const b = [...document.querySelectorAll(s)].find((e) => !t || e.textContent.includes(t));
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }, [sel, text]);
  const click = async (p) => { await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.waitForTimeout(50); await pg.mouse.up(); };
  await shot('start');
  const go = await center('.chv-cta', 'יוצאים');
  if (!go) throw new Error('no start button');
  const small = [];
  for (const b of await pg.evaluate(() => [...document.querySelectorAll('button')].map((e) => { const r = e.getBoundingClientRect(); return [e.textContent, r.width, r.height]; }))) if (b[1] < 44 || b[2] < 44) small.push(b);
  await click(go);
  await pg.waitForTimeout(300);
  const base = { x: Math.round(vp.width * 0.2), y: Math.round(vp.height * 0.62) };
  await pg.mouse.move(base.x, base.y); await pg.mouse.down();
  let shots = 0, zoomed = false, lastClose = 0, t0 = Date.now();
  let st = null;
  for (;;) {
    st = await pg.evaluate(() => {
      const d = window.__chevel; if (!d) return { gone: true };
      const M = d.M;
      return { a: M.botAngle(), t: M.t, over: M.over, pct: M.pct, peak: M.peak, closings: M.closings, trail: M.player.trail.length, ended: d.ended };
    });
    if (st.gone || st.over || st.ended) break;
    if (st.a != null) await pg.mouse.move(base.x + Math.cos(st.a) * 46, base.y + Math.sin(st.a) * 46, { steps: 1 });
    if (st.closings > lastClose) {
      lastClose = st.closings;
      if (lastClose === 1 || lastClose === 4) { await pg.waitForTimeout(120); await shot(`close${lastClose}`); shots++; }
    }
    if (!zoomed && st.t > 20) {
      // the right side's tap: zoom out (the stick lifts for a moment), a shot, and back in later
      zoomed = true;
      await pg.mouse.up(); await click({ x: vp.width * 0.8, y: vp.height * 0.55 }); await pg.waitForTimeout(500); await shot('zoom-far');
      await pg.mouse.move(base.x, base.y); await pg.mouse.down();
    }
    if (zoomed === true && st.t > 40) { zoomed = 2; await pg.mouse.up(); await click({ x: vp.width * 0.8, y: vp.height * 0.55 }); await pg.mouse.move(base.x, base.y); await pg.mouse.down(); }
    if (st.t > 30 && shots < 3 && st.trail > 6) { await shot('rope'); shots = 3; }
    if (st.t >= CAP) break;
    if (Date.now() - t0 > (CAP / SPEED + 120) * 1000) break;
    await pg.waitForTimeout(60);
  }
  await pg.mouse.up();
  let how;
  if (st && (st.over === 'caught' || st.over === 'full')) {
    how = st.over;
    await pg.waitForTimeout(400); await shot('caught-moment');
    await pg.waitForTimeout(1200); await shot('end-card');
    const b = await center('.chv-cta', 'המשך');
    if (b) await click(b);
  } else {
    how = 'saved';
    const pb = await center('.chv-btn');
    await click(pb); await pg.waitForTimeout(400); await shot('pause');
    const sv = await center('.chv-sec', 'סיים ושמור');
    await click(sv);
  }
  await pg.waitForTimeout(500);
  const res = await pg.evaluate(() => ({ r: window.__result, empty: window.__rootEmpty, sfx: [...new Set(window.__sfx)] }));
  await shot('after');
  await ctx.close();
  return { level, tag, how, gameSeconds: st && st.t, peak: st && st.peak, result: res.r, rootEmpty: res.empty, sfx: res.sfx, small, errs };
}

(async () => {
  bundle();
  const browser = await chromium.launch();
  const out = [];
  // the hall's card
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 220 }, deviceScaleFactor: 1 });
    const pg = await ctx.newPage();
    await pg.goto('file://' + path.join(OUT, 'dev.html') + '?card=1');
    await pg.waitForTimeout(400);
    await pg.screenshot({ path: path.join(OUT, 'p142-chevel-card.png') });
    await ctx.close();
  }
  for (const [level, vp, tag] of [[1, { width: 844, height: 390 }, 'l1-844'], [5, { width: 1280, height: 720 }, 'l5-1280'], [10, { width: 844, height: 390 }, 'l10-844']]) {
    try { const r = await play(browser, level, vp, tag); out.push(r); console.log(JSON.stringify(r)); } catch (e) { console.log('FAIL', level, e.message); out.push({ level, error: e.message }); }
  }
  // the 100% screen ("כל הרחבה שלך!"): level 2, every free cell handed to the player through the model's test hook, then one frame
  {
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
    const pg = await ctx.newPage();
    await pg.goto('file://' + path.join(OUT, 'dev.html') + '?level=2');
    await pg.waitForTimeout(500);
    await pg.evaluate(() => window.__chevel.start());
    await pg.waitForTimeout(800);
    await pg.evaluate(() => { const M = window.__chevel.M; for (let c = 0; c < 96 * 96; c++) if (M.map.free[c]) M.test.setOwner(c, 0); });
    await pg.waitForTimeout(1500);
    await pg.screenshot({ path: path.join(OUT, 'p142-chevel-full.png') });
    const b = await pg.evaluate(() => { const e = document.querySelector('.chv-full .chv-cta'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    if (b) { await pg.mouse.click(b.x, b.y); await pg.waitForTimeout(400); }
    const r = await pg.evaluate(() => ({ r: window.__result, empty: window.__rootEmpty }));
    console.log(JSON.stringify({ full: r }));
    out.push({ full: r });
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'robot.json'), JSON.stringify(out, null, 1));
})();
