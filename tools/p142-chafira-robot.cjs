// ── u142 ── tools/p142-chafira-robot.cjs — "החפירה" played by mouse in a real browser (Playwright), on its own dev page.
//   node tools/p142-chafira-robot.cjs [outDir]
// The dev page (scratchpad/chafira/index.html + dev.js, served here with the repo's ES modules as they are) mounts CHAFIRA.run with
// `?site=`. The robot digs site 1 and site 4 to the ceremony and the end card, and site 7 over TWO entries (the first spends all its
// B strikes on empty cells → "הלוח נשמר" → the saved state goes into a second run, which finishes). Viewports 844×390 and 1280×720.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const REPO = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || process.env.OUT || '/tmp/claude-0/-home-user/119e638e-68c6-5d86-866b-53e7bd432552/scratchpad/chafira/shots');
const DEV = process.env.DEV || '/tmp/claude-0/-home-user/119e638e-68c6-5d86-866b-53e7bd432552/scratchpad/chafira';
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
const server = http.createServer((q, s) => {
  let u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/' || u === '/index.html') u = '/__dev/index.html';
  const f = u.startsWith('/__dev/') ? path.join(DEV, u.slice(7)) : path.join(REPO, u);
  fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); s.end(b); });
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);
const ONLY = process.env.ONLY || '';
const want = (k) => !ONLY || ONLY.split(',').includes(k);
const V = !!process.env.V;

async function main() {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const browser = await chromium.launch();
  const report = [];
  for (const [VW, VH] of [[844, 390], [1280, 720]]) {
    const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', (e) => errs.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
    const tag = `${VW}x${VH}`;
    const shot = async (name) => { const p = path.join(OUT, `${tag}-${name}.png`); await pg.screenshot({ path: p }); return p; };
    const S = (expr) => pg.evaluate((e) => new Function('B', 'return (' + e + ')')(window.__CF_BOT), expr);
    const click = async (i) => { const p = await S(`B.cell(${i})`); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(40); await pg.mouse.up(); };
    const longPress = async (i) => { const p = await S(`B.cell(${i})`); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(600); await pg.mouse.up(); };
    const idle = async () => { for (let k = 0; k < 60; k++) { if (!(await S('B.locked && B.locked()'))) return; if (await pg.$('.cf-cer')) return; await wait(100); } };
    /* dig until a card (end) shows. waste: strike closed empty cells first (until the entry runs out). shots: names by moment */
    async function digSite(o = {}) {
      let n = 0, cer = 0, firstShot = false;
      for (let guard = 0; guard < 600; guard++) {
        const cb = await pg.$('.cf-cer .cf-txt.on button');
        if (cb) { cer++; if (cer === 1 && o.shotCer) { await wait(600); await shot(o.shotCer + '-text'); } await cb.click().catch(() => {}); await wait(600); continue; }
        if (await pg.$('.cf-cer')) { if (cer === 0 && o.shotCer && !o._brush) { o._brush = 1; await wait(500); await shot(o.shotCer + '-brush'); } await wait(150); continue; }
        if (await pg.$('.cf-ov.on .cf-btn')) return { strikes: n, ceremonies: cer };
        if (await S('B.locked()')) { await wait(120); continue; }
        const st = await S(`(() => { const G = B.game, N = G.site.cols * G.site.rows; const cl = []; for (let i = 0; i < N; i++) if (!G.isOpen(i) && !G.isRock(i) && !G.isFlag(i)) cl.push(i);
          const L = G.layout; const fc = L ? L.flatMap((s) => s.cells).filter((i) => !G.isOpen(i)) : [];
          const em = L ? cl.filter((i) => !fc.includes(i)).sort((a, b) => (G.nums[a] > 0 ? 0 : 1) - (G.nums[b] > 0 ? 0 : 1)) : []; return { status: G.state.status, cl, fc, em, left: G.left(), N, C: G.site.cols, R: G.site.rows, flags: G.state.flags }; })()`);
        let target;
        if (st.status === 'new') target = o.first != null ? o.first : Math.floor(st.R / 2) * st.C + Math.floor(st.C / 2);
        else if (o.waste && st.em.length) target = st.em[0];
        else if (st.flags.length && st.fc.some((i) => st.flags.includes(i))) { const f = st.fc.find((i) => st.flags.includes(i)); await longPress(f); await wait(300); continue; }
        else target = st.fc[0];
        if (target == null) { await wait(200); continue; }
        if (V) log((Date.now() % 100000), 'strike', target, JSON.stringify({ st: st.status, left: st.left, em: st.em.length, fc: st.fc.length }));
        await click(target); n++;
        await wait(o.fast ? 260 : 380); await idle();
        if (!firstShot) { firstShot = true; await wait(700); if (o.shotFirst) await shot(o.shotFirst); if (o.onFirst) await o.onFirst(st); }
        if (o.midShot && n === o.midShot.at) { await wait(500); await shot(o.midShot.name); }
      }
      return { strikes: n, ceremonies: cer, stuck: true };
    }
    const endCard = async (name) => { await wait(500); const p = await shot(name); const txt = await pg.$eval('.cf-ov.on .cf-card', (e) => e.innerText).catch(() => ''); await pg.click('.cf-ov.on .cf-btn'); await wait(500); return { p, txt }; };
    const result = async () => { for (let k = 0; k < 40; k++) { const r = await pg.evaluate(() => window.__cf.last && window.__cf.results.length); if (r) break; await wait(100); } return pg.evaluate(() => ({ r: window.__cf.last, empty: window.__cf.empty, n: window.__cf.results.length })); };
    const open = async (q) => { await pg.goto(`http://localhost:${port}/?${q}`); await pg.waitForFunction(() => window.__CF_BOT && window.__CF_BOT.game); await wait(600); };

    // ── site 1: a straight dig to the ceremony and the end ──
    if (want('1')) {
    await open('site=1');
    await shot('s1-start');
    const d1 = await digSite({ shotFirst: 's1-first-strike', shotCer: 's1-ceremony' });
    const e1 = await endCard('s1-done');
    const r1 = await result();
    report.push({ tag, site: 1, dig: d1, end: e1.txt.replace(/\s+/g, ' '), grade: r1.r.grade, done: r1.r.done, total: r1.r.state.totalStrikes, exposed: r1.r.stats.exposed, rootEmpty: r1.empty });

    }
    // ── site 4: with the seal already owned (the short "עוד אחד כזה"), a flag by long press, the pause menu and "ממצאים שלי" ──
    if (want('4')) {
    await open('site=4&finds=chotam,shekel');
    const d4 = await digSite({
      shotCer: 's4-ceremony', midShot: { at: 3, name: 's4-mid' },
      onFirst: async (st) => {
        const f = await S('B.game.layout.flatMap((s) => s.cells).find((i) => !B.game.isOpen(i))');
        await longPress(f); await wait(500); await shot('s4-flag');
        await pg.click('.cf-btn[aria-label="השהיה"]'); await wait(500); await shot('s4-pause');
        await pg.click('.cf-ov.on .cf-btn:nth-child(2)'); await wait(600); await shot('s4-myfinds');
        await pg.click('.cf-mf .cf-btn'); await wait(500);
      },
    });
    const e4 = await endCard('s4-done');
    const r4 = await result();
    const sfx4 = await pg.evaluate(() => window.__cf.sfxLog.filter((x, i, a) => a.indexOf(x) === i));
    report.push({ tag, site: 4, dig: d4, end: e4.txt.replace(/\s+/g, ' '), grade: r4.r.grade, done: r4.r.done, total: r4.r.state.totalStrikes, exposed: r4.r.stats.exposed, rootEmpty: r4.empty, sfx: sfx4 });

    }
    // ── site 7 over two entries ──
    if (want('7')) {
    await open('site=7');
    const d7a = await digSite({ waste: true, fast: true, first: 6, shotFirst: 's7-first-strike' });
    const e7a = await endCard('s7-out');
    const r7a = await result();
    const st7 = r7a.r.state;
    const pick = await pg.evaluate((s) => window.__cf.needsPick(s, 's7'), st7);
    report.push({ tag, site: '7a', dig: d7a, end: e7a.txt.replace(/\s+/g, ' '), grade: r7a.r.grade, done: r7a.r.done, entry: st7.entryStrikes, total: st7.totalStrikes, needsPick: pick, rootEmpty: r7a.empty });
    await pg.evaluate((s) => { window.__cf.last = null; window.__cf.go('s7', JSON.parse(JSON.stringify(s)), []); }, st7);
    await pg.waitForFunction(() => window.__CF_BOT.game && window.__CF_BOT.game.state.entryStrikes === 0);
    await wait(700); await shot('s7-entry2-start');
    const d7b = await digSite({ shotCer: 's7-ceremony', midShot: { at: 4, name: 's7-entry2-mid' } });
    const e7b = await endCard('s7-done');
    const r7b = await (async () => { for (let k = 0; k < 40; k++) { const r = await pg.evaluate(() => window.__cf.last); if (r) return pg.evaluate(() => ({ r: window.__cf.last, empty: window.__cf.empty })); await wait(100); } return {}; })();
    report.push({ tag, site: '7b', dig: d7b, end: e7b.txt.replace(/\s+/g, ' '), grade: r7b.r.grade, done: r7b.r.done, entry: r7b.r.state.entryStrikes, total: r7b.r.state.totalStrikes, exposed: r7b.r.stats.exposed, rootEmpty: r7b.empty });

    }
    // ── practice and the hall card ──
    await open('site=practice');
    await shot('practice-start');
    await pg.goto(`http://localhost:${port}/?card=1`); await wait(500); await shot('card');
    report.push({ tag, errors: errs.slice(0, 10) });
    await ctx.close();
  }
  await browser.close(); server.close();
  for (const r of report) log(JSON.stringify(r));
  log('shots in', OUT);
}
main().catch((e) => { console.error(e); server.close(); process.exit(1); });
