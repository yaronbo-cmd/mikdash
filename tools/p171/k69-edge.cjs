// build 171 — rule 69 EDGE robot (run 5). One headless browser; read-only probes plus the director's own hooks (as k69-play/k69-stage).
//   node tools/p171/k69-edge.cjs reload <stage> <kind> [k0]
//       boot #stage=N, enter <kind>'s act, wait in it, RELOAD the page (the stage's __H1xx_KEEP set so the page keeps the save), wait
//       for the walk: K69.run, the stage's rows (shown with the real model), named tools, the director's progress, page errors
//   node tools/p171/k69-edge.cjs carry <stage> <kind|->
//       boot ?k69=0#stage=N, play <kind> to its summary's close ('-': none; then the whole stage with ALLM=1), snapshot localStorage;
//       then in the SAME context load test.html#stage=N WITHOUT the flag (KEEP set), snapshot again: the save's diff (timestamps aside),
//       the rows and tools after the load
//   env: PACK=h134 (wait for that pack's director: #stage=11 first shows stage 10's), CLOCK, NAMES=a,b (scene names to probe)
const { chromium } = require('playwright'); const fs = require('fs');
const [MODE, STAGE, KIND = '-', K0 = ''] = process.argv.slice(2);
const k0 = K0 === 'k0';
const OUT = '/home/user/scratch/k69/edge/'; fs.mkdirSync(OUT, { recursive: true });
const KEEP = { 8: '__H131_KEEP', 9: '__H132_KEEP', 10: '__H133_KEEP', 11: '__H134_KEEP', 12: '__H135_KEEP', 13: '__H136_KEEP', 14: '__H137_KEEP' }[+STAGE];
const PACKOF = { 8: 'h131', 9: 'h132', 10: 'h133', 11: 'h134', 12: 'h135', 13: 'h136', 14: 'h137' };
const PACK = process.env.PACK || PACKOF[+STAGE];
const NAMES = (process.env.NAMES || '').split(',').filter(Boolean);
const TAG = `${MODE}-s${STAGE}-${KIND}-${k0 ? 'k0' : 'k1'}`;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  if (process.env.CLOCK) await pg.clock.install({ time: new Date(process.env.CLOCK) });
  pg.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
  const wait = (ms) => pg.waitForTimeout(ms); const H = (f, a) => pg.evaluate(f, a);
  const boot = async (url) => {
    await pg.goto(url);
    await pg.waitForFunction('window.__T && window.__T.booted', null, { timeout: 400000, polling: 1000 });
    for (let i = 0; i < 150; i++) { const ok = await H((P) => { const D = window.__T && __T.game && __T.game.h109; return !!(D && D.pack && D.pack.key === P); }, PACK); if (ok) break; await wait(2000); }
    log('booted', url, 'pack', await H(() => __T.game.h109 && __T.game.h109.pack && __T.game.h109.pack.key));
  };
  const phase = () => H(() => __T.game.h109.state().phase);
  const probe = () => H(([stage, names]) => {
    const K = __K69, D = __T.game.h109, M = D.M, s = D.state();
    const rows = {}; for (const [id, it] of Object.entries(K.KELIM)) if (it.stage === +stage) rows[id] = K.shown(id, M);
    const seen = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    const all = []; __T.scene.traverse((o) => { if (o.name && names.includes(o.name)) all.push(o); });
    const tools = {}; for (const n of names) { const h = all.filter((o) => o.name === n); tools[n] = h.length ? `${h.filter(seen).length}/${h.length}` : 'absent'; }
    return { pack: D.pack && D.pack.key, ph: s.phase, m: s.mission, i: s.i, n: s.n, prog: s.progress, done: M && M.st && M.st.done ? M.st.done.slice() : null, cur: M && M.st ? M.st.cur : null, run: { ...K.K69.run }, on: K.K69.on, rows, tools };
  }, [STAGE, NAMES]);
  const save = () => H(() => Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));
  const waitWalk = async () => { for (let i = 0; i < 120; i++) { const p = await phase(); if (p === 'walk') return true; await H(() => { const b = [...document.querySelectorAll('button')].find((e) => e.offsetParent && /^(המשך|המשיכו|הבא)$/.test(e.innerText.trim())); if (b) b.click(); }); await wait(2000); } return false; };
  const enter = async (kind) => {
    const id = await H((k) => { const q = __T.game.h109.openList().find((x) => x.k === k); return q && q.id; }, kind);
    log('open', JSON.stringify(await H(() => __T.game.h109.openList())), '→', id); if (!id) return false;
    await H((id) => __T.game.h109._goId(id), id); await wait(1500); await H(() => __T.game.h109._tp());
    for (let i = 0; i < 60; i++) { if ((await phase()) === 'act') return true; await wait(1500); if (i % 5 === 4) await H(() => __T.game.h109._tp()); }
    return false;
  };
  const finish = async () => {
    await H(() => { __T.game.h109._end({ stars: 3 }); return 1; });
    for (let i = 0; i < 150; i++) {
      if (await H(() => !!document.querySelector('.b41-sumL button[data-a="next"]'))) break;
      await H(() => { const k = document.querySelector('.b41-cer [data-a="skip"]') || document.querySelector('[data-a="pick"]'); if (k) k.click(); });
      for (const sel of ['.b41-cer [data-a="later"]', '.b41-cer .pk', '.b41-sumL [data-a="p0"]']) { const el = await pg.$(sel); if (el && await el.isVisible()) { try { await el.click({ timeout: 4000, force: true }); } catch (e) { /* */ } break; } }
      await wait(1000);
    }
    await H(() => { const k = document.querySelector('.b41-sumL button[data-a="next"]'); if (k) k.click(); });
    await wait(4000);
  };
  const res = { mode: MODE, stage: STAGE, kind: KIND, k0 };
  if (MODE === 'reload') {
    await boot('file:///home/user/mikdash/dist/test.html' + (k0 ? '?k69=0' : '') + '#stage=' + STAGE);
    await waitWalk(); res.walk = await probe(); log('WALK', JSON.stringify(res.walk));
    res.entered = await enter(KIND); await wait(6000); res.act = await probe(); log('ACT', JSON.stringify(res.act));
    res.saveBefore = await save();
    await pg.addInitScript((k) => { window[k] = true; }, KEEP);
    log('RELOAD'); await pg.reload(); await pg.waitForFunction('window.__T && window.__T.booted', null, { timeout: 400000, polling: 1000 });
    for (let i = 0; i < 150; i++) { const ok = await H((P) => { const D = window.__T && __T.game && __T.game.h109; return !!(D && D.pack && D.pack.key === P); }, PACK); if (ok) break; await wait(2000); }
    res.walkOk = await waitWalk(); await wait(5000); res.after = await probe(); log('AFTER RELOAD', JSON.stringify(res.after));
    res.saveAfter = await save();
  } else if (MODE === 'carry') {
    await boot('file:///home/user/mikdash/dist/test.html?k69=0#stage=' + STAGE);
    await waitWalk();
    if (KIND !== '-') { res.entered = await enter(KIND); await wait(3000); await finish(); await waitWalk(); }
    await wait(5000); res.k0 = await probe(); log('K0', JSON.stringify(res.k0));
    const A = await save();
    await pg.addInitScript((k) => { window[k] = true; }, KEEP);
    await boot('file:///home/user/mikdash/dist/test.html#stage=' + STAGE);
    await waitWalk(); await wait(8000);
    res.k1 = await probe(); log('K1', JSON.stringify(res.k1));
    const B = await save();
    // the diff, timestamps aside
    const TS = /(^|\.)(t|ts|time|at|when|last|lastT|saved|stamp|date|day|dayKey|now|seen|visit)([A-Z_].*)?$/i;
    const diffs = []; const walk = (a, b, p) => {
      if (JSON.stringify(a) === JSON.stringify(b)) return;
      if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], p + '.' + k); return; }
      diffs.push({ p, ts: TS.test(p.split('.').pop()), a: JSON.stringify(a === undefined ? null : a).slice(0, 120), b: JSON.stringify(b === undefined ? null : b).slice(0, 120) });
    };
    const P = (s) => { try { return JSON.parse(s); } catch (e) { return s; } };
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) walk(P(A[k]), P(B[k]), k);
    res.diffs = diffs; res.diffsNoTs = diffs.filter((d) => !d.ts);
    log('SAVE DIFF', diffs.length, 'without timestamps', res.diffsNoTs.length, JSON.stringify(res.diffsNoTs.slice(0, 15)));
  }
  res.errs = errs; log('pageerrors', errs.length, errs.slice(0, 4).join(' | '));
  const slim = { ...res }; delete slim.saveBefore; delete slim.saveAfter;
  fs.writeFileSync(OUT + TAG + '.json', JSON.stringify(res, null, 1)); fs.writeFileSync(OUT + TAG + '.slim.json', JSON.stringify(slim, null, 1));
  await b.close();
})();
