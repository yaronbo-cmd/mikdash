// The testers' phone: one phone-sized browser that a tester plays with fingers, one command at a time. The game's clock stands still while
// the tester thinks and runs by the game's own ticks (50 ms) while he acts or waits, so a slow machine does not make a game harder or easier.
//   node tools/bodkim/sachkan.cjs PORT outdir      (AUDIT_BASE = the page, default http://localhost:8168/play.html)
//   curl -s localhost:PORT -d '{"do":"open","hash":"#bkia1"}'       opens a game as a new player, answers with a picture
//   {"do":"tap","x":400,"y":180}   {"do":"wait","ms":2000}   {"do":"hold","x":..,"y":..,"ms":900}
//   {"do":"drag","path":[[x,y],[x,y],...],"ms":600,"then":300}     {"do":"two","a":[[x,y],...],"b":[[x,y],...],"ms":900}   two fingers together
//   {"do":"film","ms":3000,"n":4}   n pictures while time passes;   every answer: {pic, t (game ms), text on the screen, state, errors}
const path = require('path'), fs = require('fs'), http = require('http');
const { launch, newContext, load } = require('../audit/lib/session.cjs');
const PORT = +process.argv[2], OUT = process.argv[3]; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await launch(); let S = null, ctx = null, shared = null, name = 'x';
  const shot = async (n) => { const r = await S.still(0, n, null, { keepPaused: true }); return path.join(OUT, path.basename(r.file)); };
  const run = async (ms) => { if (ms > 0) await S.step(Math.max(1, Math.round(ms / 50))); };
  const info = async () => {
    const o = await S.snap(); const text = await S.ev(() => { const out = []; for (const e of document.querySelectorAll('body *')) { if (e.children.length && ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim(); if (!t || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue; let q = e, op = 1; while (q && q !== document.body) { const c = getComputedStyle(q); if (c.display === 'none' || c.visibility === 'hidden') { op = 0; break; } op *= +c.opacity; q = q.parentElement; } if (op < 0.15) continue; out.push([t.slice(0, 120), Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]); if (out.length > 45) break; } return out; }).catch(() => []);
    return { t: o.tGame, act: o.act, phase: o.phase, mission: o.mission, score: o.score, hits: o.hits, misses: o.misses, ends: o.ends, line: o.line, modal: o.modal, text, errors: S.errs.page.slice(-3) };
  };
  const at = (P, u) => { if (P.length < 2) return P[0]; const L = []; let T = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) || 0.001; L.push(d); T += d; } let w = u * T; for (let i = 0; i < L.length; i++) { if (w <= L[i] || i === L.length - 1) { const k = Math.min(1, w / L[i]); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; } w -= L[i]; } };
  const act = async (c) => {
    if (c.do === 'open') {
      if (ctx) await ctx.close().catch(() => null); ctx = await newContext(b, 'phone'); await ctx.addInitScript(() => { const R = Date, t = new R(), g = new R(t); g.setUTCHours(8, 0, 0, 0); while (g.getUTCDay() > 4) g.setTime(g.getTime() - 864e5); const off = g - t; class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } } window.Date = D; });   // a weekday morning: the game is closed on Shabbat
      name = String(c.hash).replace(/[^a-z0-9]+/gi, ''); shared = { n: 0, stills: [] }; OUTD(); S = await load(ctx, 'phone', c.hash, DIR, shared, () => {}); await S.sleep(1500); await S.freezeNow('hit').catch(() => null); await run(c.ms || 1500); return shot('open');
    }
    if (!S) throw new Error('open a game first');
    if (c.do === 'ev' && process.env.SACHKAN_EV) { const v = await S.ev((x) => { try { return JSON.stringify((0, eval)(x)); } catch (e) { return 'ERR ' + e.message; } }, c.x); console.log(v); await run(c.then || 0); return shot('ev'); }   // (the builder's own check of a fix, never a tester's)
    if (c.do === 'tap') { await S.touch('touchStart', [[c.x, c.y]]); await run(80); await S.touchEnd(); await run(c.then == null ? 500 : c.then); return shot('tap'); }
    if (c.do === 'wait') { await run(c.ms || 1000); return shot('wait'); }
    if (c.do === 'hold') { await S.touch('touchStart', [[c.x, c.y]]); await run(c.ms || 800); const p = c.mid ? await shot('mid') : null; await S.touchEnd(); await run(c.then == null ? 400 : c.then); const q = await shot('hold'); return p ? [p, q] : q; }
    if (c.do === 'drag' || c.do === 'two') {
      const A = c.path || c.a, B = c.b, ms = c.ms || 600, k = Math.max(2, Math.round(ms / 50)); await S.touch('touchStart', B ? [A[0], B[0]] : [A[0]]); await run(50);
      for (let i = 1; i <= k; i++) { await S.touch('touchMove', B ? [at(A, i / k), at(B, i / k)] : [at(A, i / k)]); await run(50); }
      const p = c.mid ? await shot('mid') : null; await S.touchEnd(); await run(c.then == null ? 400 : c.then); const q = await shot(c.do); return p ? [p, q] : q;
    }
    if (c.do === 'film') { const P = []; for (let i = 0; i < (c.n || 4); i++) { await run((c.ms || 2000) / (c.n || 4)); P.push(await shot('film')); } return P; }
    throw new Error('unknown ' + c.do);
  };
  let DIR = OUT; const OUTD = () => { DIR = path.join(OUT, name); let i = 1; while (fs.existsSync(DIR)) DIR = path.join(OUT, name + '-' + (++i)); fs.mkdirSync(DIR, { recursive: true }); };
  const fix = (p) => (Array.isArray(p) ? p.map(fix) : path.join(DIR, path.basename(p)));
  let q = Promise.resolve();
  http.createServer((rq, rs) => { let s = ''; rq.on('data', (d) => { s += d; }); rq.on('end', () => { q = q.then(async () => { const t0 = Date.now(); let r; try { const p = await act(JSON.parse(s)); r = { pic: fix(p), ...(await info()), ms: Date.now() - t0 }; } catch (e) { r = { error: String(e && e.message || e).slice(0, 300) }; } rs.setHeader('content-type', 'application/json; charset=utf-8'); rs.end(JSON.stringify(r) + '\n'); }); }); }).listen(PORT, '127.0.0.1', () => console.log('ready', PORT));
})();
