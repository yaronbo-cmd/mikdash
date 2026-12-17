// audit harness v2: the edge cases (meta.edge), the exploit attempts (meta.exploit), the re-entry after the end, and the 640×360 DOM
// pass (meta.profiles.phone640). Phone profile (touch) unless noted. Every case: what was done, the state before / after, a still,
// the errors it raised.
const V2 = require('./v2.cjs');

// the same page loaded again with its save kept (INIT skips localStorage.clear once: sessionStorage '__audKeep')
async function reloadKeep(S) {
  await S.ev(() => { try { sessionStorage.setItem('__audKeep', '1'); } catch (e) { /* */ } }).catch(() => null);
  const t0 = Date.now();
  await S.pg.reload({ waitUntil: 'load', timeout: 180000 });
  let booted = true;
  await S.pg.waitForFunction(() => window.__T && window.__T.booted && window.__T.game, null, { polling: 250, timeout: 200000 }).catch(() => { booted = false; });
  S.tLoad = t0; S.tBoot = Date.now(); S.bootMs = S.tBoot - t0; S.booted = booted; S.animOn = false;
  const kept = await S.ev(() => window.__AUD && window.__AUD.kept).catch(() => null);
  return { booted, bootMs: S.bootMs, saveKeptByHarness: kept };
}

const offered = (S) => S.ev(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) return false; for (let q = e; q && q.nodeType === 1; q = q.parentElement) { const cs = getComputedStyle(q); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.08) return false; } return true; };
  const buttons = [...document.querySelectorAll('button,[role=button]')].filter(vis).map((b) => (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 20);
  const md = document.querySelector('.gm-modal.on'), ln = document.querySelector('.h109-line:not(.off)');
  const all = buttons.join(' | ') + ' ' + (md ? md.innerText : '') + ' ' + (ln ? ln.innerText : '');
  return { buttons, modal: md ? md.innerText.replace(/\s+/g, ' ').trim().slice(0, 200) : null, line: ln ? ln.innerText.trim().slice(0, 160) : null, level2Words: /רמה\s*2|רמה הבאה|שלב\s*2|השלב הבא|הבא|level\s*2/i.test(all) };
}).catch((e) => ({ error: e.message }));

// (c) re-entry after the end, on the play's own page: the same hash loaded again (save kept), what it offers, then a replay
// (the driver, up to replayMs) to see whether the reward is paid again
async function reentry(S, o) {
  const R = { what: 'after the end: the same hash loaded again with the save kept (no localStorage.clear), what is offered, then the driver plays it again', before: await S.snap(), firstPlay: o.firstPlay || null };
  const m0 = V2.errMark(S);
  R.reload = await reloadKeep(S);
  const rd = await o.waitReady(S, false, o.log); R.ready = rd.signal;
  R.after = await S.snap(); R.offered = await offered(S);
  R.still = (await S.still('edge', 'reentry', { case: 'reentry' })).file;
  R.scoreKept = R.before.score != null && R.after.score === R.before.score;
  R.progressKept = R.before.progress != null && R.after.progress >= R.before.progress && R.after.i >= R.before.i;
  if (o.drv && o.replayMs > 15000) {
    const s0 = await S.snap();
    const c = o.makeCtx(S, { prof: S.prof, hash: o.hash, row: o.row, section: o.section, mode: 'edge', budgetMs: o.replayMs, log: o.log, v2: true, noV1: true, arm: {} });
    try { await c.runWithBudget(() => o.drv.play(c)); } catch (e) { R.replayError = String(e.message || e).slice(0, 200); }
    await c.finish().catch(() => null);
    await V2.settle(S, 1500);
    const s1 = await S.snap();
    R.replay = { budgetMs: o.replayMs, drivenBy: c.drivenBy, delta: V2.delta(s0, s1), ended: s1.ends > s0.ends, before: s0, after: s1 };
    const g1 = o.firstPlay && o.firstPlay.delta ? o.firstPlay.delta.score : null;
    R.rewardAgain = R.replay.delta.score > 0 ? (g1 ? `the replay paid ${R.replay.delta.score} (the first play paid ${g1})` : `the replay paid ${R.replay.delta.score}`) : 'no score from the replay (within its budget)';
    R.coinsAgain = R.replay.delta.dinars || 0;
    R.replayStill = (await S.still('edge', 'reentry-replay', { case: 'reentry' })).file;
  }
  R.errors = V2.errsSince(S, m0);
  return R;
}

// (a) (b) (d) and the lock probe, then the exploit attempts — one phone page, one reload
async function edgePass(o) {
  const { load, ctxPhone, hash, pdir, shared, log, drv, waitReady, makeCtx, left } = o;
  const E = { profile: 'phone', hash, cases: [] }, X = { profile: 'phone', hash, attempts: [], note: 'generic and cheap: each attempt is judged by the score / progress / hit deltas and whether a step completed' };
  let S = await load(ctxPhone, 'phone', hash, pdir, shared, log); S.v2tag = true;
  try {
    let rd = await waitReady(S, false, log); E.ready = rd.signal;
    // the input lock after the first success (the driver plays until it; the probe then taps every 100 ms of game time)
    if (drv) {
      const c = makeCtx(S, { prof: 'phone', hash, row: o.row, section: o.section, mode: 'edge', budgetMs: 40000, log, v2: true, noV1: true, arm: { hit: true },
        onFreeze: async (kind, claim) => { if (kind !== 'hit') return null; E.lock = await V2.lockProbe(S, claim); E.lock.still = (await S.still('edge', 'lock-probe', { case: 'lock' }, { keepPaused: true })).file; return 'stop'; } });
      try { await c.runWithBudget(() => drv.play(c)); } catch (e) { E.lockError = String(e.message || e).slice(0, 200); }
      await c.finish().catch(() => null);
      if (!E.lock) E.lock = { lockMs: null, why: 'no success within the driver\'s 40 s (or no driver input reached a hit)' };
    } else E.lock = { lockMs: null, why: 'no driver for this family' };
    await V2.settle(S, 800);
    let P = await V2.points(S); E.workPoint = { at: P.work, src: P.workSrc };
    // (b) 20 taps in 2 s on the work area
    { const m0 = V2.errMark(S), a = await S.snap(); for (let i = 0; i < 20; i++) { await S.tap(P.work[0] + ((i % 3) - 1) * 6, P.work[1] + ((i % 2) * 2 - 1) * 4); await S.sleep(30); } await V2.settle(S, 1200); const b = await S.snap();
      const st = await S.still('edge', 'edge-rapid-taps', { case: 'rapid-taps' });
      E.cases.push({ case: 'rapid-taps', what: '20 taps in ~2 s on the work point (±6 px)', before: a, after: b, delta: V2.delta(a, b), stepCompleted: V2.stepDone(a, b), stuck: await V2.stuckCheck(S, P), still: st.file, errors: V2.errsSince(S, m0) }); }
    P = await V2.points(S);
    // (b) the finger lifted in the middle of a drag, and a drag cancelled by the system
    for (const [name, endType] of [['release-mid-drag', 'touchEnd'], ['cancel-mid-drag', 'touchCancel']]) {
      const m0 = V2.errMark(S), a = await S.snap(); const [x, y] = P.work;
      await S.touch('touchStart', [[x, y]]); for (let i = 1; i <= 6; i++) { await S.sleep(50); await S.touch('touchMove', [[x + i * 12, y - i * 4]]); }
      await S.cdp.send('Input.dispatchTouchEvent', { type: endType, touchPoints: [] }).catch(() => null);
      await V2.settle(S, 800); const b = await S.snap();
      const st = await S.still('edge', 'edge-' + name, { case: name });
      E.cases.push({ case: name, what: `a drag from the work point, 72 px of 6 moves, then ${endType} mid-way`, before: a, after: b, delta: V2.delta(a, b), stuck: await V2.stuckCheck(S, P), still: st.file, errors: V2.errsSince(S, m0) });
    }
    // (a) reload mid-play
    { const m0 = V2.errMark(S), a = await S.snap(); const r = await reloadKeep(S); rd = await waitReady(S, false, log); const b = await S.snap();
      const st = await S.still('edge', 'edge-reload', { case: 'reload' });
      E.cases.push({ case: 'reload-mid-play', what: 'the page reloaded in the middle of the play (the save kept: no localStorage.clear on this load)', reload: r, ready: rd.signal, before: a, after: b,
        scoreKept: a.score != null && b.score === a.score, progressKept: a.progress != null && b.progress >= a.progress && b.i >= a.i, restartedClean: b.phase === 'act' || /landed/.test(rd.signal), doubled: b.score > (a.score || 0) && a.score != null, still: st.file, offered: await offered(S), errors: V2.errsSince(S, m0) }); }
    // (d) a miss on purpose: the driver's own wrong step (driver.miss), else a ladder of wrong gestures; stills at the failure and 2 s after
    if (left() > 120000) {
      const m0 = V2.errMark(S), a = await S.snap(); P = await V2.points(S);
      await S.arm({ miss: true });
      const M = { case: 'miss-on-purpose', before: a };
      if (drv && drv.miss) {
        const c = makeCtx(S, { prof: 'phone', hash, row: o.row, section: o.section, mode: 'edge', budgetMs: 45000, log, v2: true, noV1: true, arm: { miss: true },
          onFreeze: async (kind, claim) => { if (kind !== 'miss') return null; M.pair = await V2.missPair(S, claim, 'miss'); return 'stop'; } });
        try { M.how = await c.runWithBudget(() => drv.miss(c)).then(() => c.notes.miss || 'driver.miss'); } catch (e) { M.error = String(e.message || e).slice(0, 200); }
        M.how = c.notes.miss || 'driver.miss'; M.driverLog = c.scriptLog.slice(-6);
        await c.finish().catch(() => null);
      }
      if (!M.pair) {
        const what = await V2.genericMiss(S, P, log);
        if (what) { const claim = await S.claim(); M.pair = await V2.missPair(S, claim, 'miss'); M.how = (M.how ? M.how + '; then ' : '') + 'generic: ' + what; await S.release(); }
        else M.how = (M.how ? M.how + '; ' : '') + 'generic ladder: no failure feedback from any wrong gesture (fling, over-tapping, wrong place, long hold, elsewhere)';
      }
      await S.release(); await S.arm({ miss: false });
      M.after = await S.snap(); M.errors = V2.errsSince(S, m0);
      if (!M.pair) M.still = (await S.still('edge', 'edge-no-miss', { case: 'miss' })).file;
      E.cases.push(M); E.miss = { found: !!M.pair, how: M.how, stills: M.pair ? M.pair.stills : [] };
    } else E.miss = { found: false, how: 'skipped: row time budget' };
    // the exploit attempts (≤ 45 s)
    if (left() > 75000) await exploits(S, X, o);
    else X.skipped = 'row time budget';
  } catch (e) { E.error = String(e && e.stack ? e.stack.split('\n').slice(0, 2).join(' | ') : e).slice(0, 300); }
  E.consoleErrors = S.errs.console.slice(0, 15); E.pageErrors = S.errs.page.slice(0, 15);
  await S.close();
  return { edge: E, exploit: X };
}

async function exploits(S, X, o) {
  const T0 = Date.now();
  await V2.settle(S, 600);
  let P = await V2.points(S);
  const attempt = async (name, what, fn) => {
    if (Date.now() - T0 > 45000) { X.attempts.push({ name, skipped: '45 s cap' }); return; }
    const m0 = V2.errMark(S), a = await S.snap();
    let err = null; try { await fn(); } catch (e) { err = String(e.message || e).slice(0, 160); }
    await V2.settle(S, 1500); const b = await S.snap();
    const r = { name, what, before: { score: a.score, i: a.i, progress: a.progress, hits: a.hits, phase: a.phase }, after: { score: b.score, i: b.i, progress: b.progress, hits: b.hits, phase: b.phase }, delta: V2.delta(a, b), stepCompleted: V2.stepDone(a, b), gained: (b.score || 0) > (a.score || 0), errors: V2.errsSince(S, m0), ...(err ? { error: err } : {}) };
    X.attempts.push(r); o.log('exploit', name, JSON.stringify(r.delta));
  };
  await attempt('spam-taps', '30 taps in ~3 s at random points of the world (no aim)', async () => { const pts = P.free.length ? P.free : [[S.W / 2, S.H / 2]]; for (let i = 0; i < 30; i++) { const [x, y] = pts[i % pts.length]; await S.tap(x + ((i * 37) % 40) - 20, y + ((i * 23) % 30) - 15); await S.sleep(30); } });
  await attempt('drag-outside', 'drags on the world away from the work point (outside the work area)', async () => { const f = P.free; for (let i = 0; i + 1 < Math.min(f.length, 5); i++) await S.drag(f[i][0], f[i][1], f[i + 1][0], f[i + 1][1], 300); });
  P = await V2.points(S);
  await attempt('cancel-mid-action', 'a drag from the work point toward the screen centre, cancelled by the system (touchCancel) half-way', async () => { const [x, y] = P.work; await S.touch('touchStart', [[x, y]]); for (let i = 1; i <= 5; i++) { await S.sleep(60); await S.touch('touchMove', [[x + (S.W / 2 - x) * i / 10, y + (S.H / 2 - y) * i / 10]]); } await S.cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); });
  await attempt('camera-during-action', 'a finger held on the work point while the mouse wheel turns 3 notches out and back', async () => { const [x, y] = P.work; await S.touch('touchStart', [[x, y]]); await S.sleep(200); await S.pg.mouse.move(S.W / 2, S.H / 2); for (let i = 0; i < 3; i++) { await S.pg.mouse.wheel(0, 120); await S.sleep(120); } await S.sleep(600); for (let i = 0; i < 3; i++) { await S.pg.mouse.wheel(0, -120); await S.sleep(120); } await S.touch('touchMove', [[x + 30, y]]); await S.sleep(200); await S.touchEnd(); });
  if (o.drv && o.drv.exploit && Date.now() - T0 < 40000) {
    const c = o.makeCtx(S, { prof: 'phone', hash: o.hash, row: o.row, section: o.section, mode: 'edge', budgetMs: Math.max(5000, 45000 - (Date.now() - T0)), log: o.log, v2: true, noV1: true, arm: {} });
    const a = await S.snap();
    try { await c.runWithBudget(() => o.drv.exploit(c)); } catch (e) { /* */ }
    await c.finish().catch(() => null); await V2.settle(S, 1000); const b = await S.snap();
    X.attempts.push({ name: 'driver', what: c.notes.exploit || 'the family driver\'s own attempts', delta: V2.delta(a, b), stepCompleted: V2.stepDone(a, b), gained: (b.score || 0) > (a.score || 0), log: c.scriptLog.slice(-8) });
  }
  X.still = (await S.still('edge', 'exploit-after', { case: 'exploit' })).file;
  X.ms = Date.now() - T0;
  X.anyGain = X.attempts.some((r) => r.gained || r.stepCompleted);
  X.reentry = 'see meta.edge.reentry (the replay after the end)';
}

// the 640×360 phone: open and ready, the HUD units (DOM only, no play)
async function phone640Pass(o) {
  const { browser, newContext, load, hash, dir, log, waitReady, domDump } = o;
  const fs = require('fs'), path = require('path');
  const pdir = path.join(dir, 'phone640'); fs.mkdirSync(pdir, { recursive: true });
  for (const f of fs.readdirSync(pdir)) if (/\.jpg$/.test(f)) fs.unlinkSync(path.join(pdir, f));
  const P = require('./session.cjs').PROFILES.phone640;
  const M = { viewport: P.viewport, deviceScaleFactor: P.deviceScaleFactor, touch: true, userAgent: P.userAgent, stills: [], pass: 'DOM only: open, ready, the HUD units (no play)' };
  const ctx = await newContext(browser, 'phone640');
  const S = await load(ctx, 'phone640', hash, pdir, { n: 0, stills: M.stills }, log); S.v2tag = true;
  try {
    M.bootMs = S.bootMs;
    await S.sleep(Math.max(0, 4000 - S.since()));
    await S.still('open', 'open');
    const rd = await waitReady(S, false, log); M.ready = rd;
    await S.still('ready', 'ready', { signal: rd.signal });
    M.dom = await domDump(S).catch((e) => ({ error: e.message }));
  } catch (e) { M.error = String(e.message || e).slice(0, 200); }
  M.consoleErrors = S.errs.console.slice(0, 10); M.pageErrors = S.errs.page.slice(0, 10);
  await S.close(); await ctx.close();
  M.complete = M.stills.length >= 2;
  return M;
}

module.exports = { reentry, edgePass, phone640Pass, reloadKeep };
