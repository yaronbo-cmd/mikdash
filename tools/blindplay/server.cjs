// Blind-player harness: a browser the agent drives ONLY from screenshots (no hash, spec, or code shown to it).
// usage: node server.cjs <hash> <port> <outdir> [pc|phone]
// HTTP: GET /shot -> {file}; /click?x=&y=; /rclick?x=&y=; /drag?x1=&y1=&x2=&y2=&ms=; /hold?x=&y=&ms=; /key?k=; /wait?ms=; /size
const http = require('http'), fs = require('fs'), path = require('path');
const { launch, newContext, load } = require('../audit/lib/session.cjs');
const [hash, port, out, prof = 'pc'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await launch(); const ctx = await newContext(browser, prof);
  const shared = { n: 0, stills: [] };
  const S = await load(ctx, prof, hash, out, shared, () => {});
  const pg = S.pg; let n = 0; const log = [];
  const shot = async () => { const f = path.join(out, `view-${String(++n).padStart(3, '0')}.jpg`); await S.cssRate(0).catch(() => {}); await pg.screenshot({ path: f, type: 'jpeg', quality: 80, timeout: 120000 }); await S.cssRate(1).catch(() => {}); return f; };
  // draw one frame while the world is paused (software renderer): use the harness still, then rename
  const still = async () => { await S.still(0, 'v'); const f = shared.stills[shared.stills.length - 1]; const g = path.join(out, `view-${String(++n).padStart(3, '0')}.jpg`); const src = f && (f.file ? path.join(out, f.file) : null); if (src && fs.existsSync(src)) fs.renameSync(src, g); else return await shot(); return g; };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  await sleep(1500);
  http.createServer(async (rq, rs) => {
    const u = new URL(rq.url, 'http://x'); const q = Object.fromEntries(u.searchParams); const num = (k) => Number(q[k]);
    let res = { ok: true };
    try {
      const m = pg.mouse;
      if (u.pathname === '/shot') { res.file = await still(); }
      else if (u.pathname === '/click') { await m.move(num('x'), num('y')); await m.down(); await sleep(60); await m.up(); log.push('click'); res.file = await still(); }
      else if (u.pathname === '/rclick') { await m.move(num('x'), num('y')); await m.down({ button: 'right' }); await sleep(60); await m.up({ button: 'right' }); res.file = await still(); }
      else if (u.pathname === '/drag') { const ms = num('ms') || 600, st = 12; await m.move(num('x1'), num('y1')); await m.down(); for (let i = 1; i <= st; i++) { await m.move(num('x1') + (num('x2') - num('x1')) * i / st, num('y1') + (num('y2') - num('y1')) * i / st); await sleep(ms / st); } await m.up(); res.file = await still(); }
      else if (u.pathname === '/hold') { await m.move(num('x'), num('y')); await m.down(); await sleep(num('ms') || 1000); await m.up(); res.file = await still(); }
      else if (u.pathname === '/key') { await pg.keyboard.press(q.k); res.file = await still(); }
      else if (u.pathname === '/wait') { await sleep(num('ms') || 1000); res.file = await still(); }
      else if (u.pathname === '/size') { res.w = S.W; res.h = S.H; }
      else if (u.pathname === '/quit') { res.bye = 1; rs.end(JSON.stringify(res)); await browser.close(); process.exit(0); }
    } catch (e) { res = { ok: false, err: String(e.message).slice(0, 200) }; }
    rs.end(JSON.stringify(res));
  }).listen(Number(port), () => console.log('ready', port));
})();
