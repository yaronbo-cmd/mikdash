// build 171 — rule 69 FULL-STAGE robot (after k69-play.cjs). Boots dist/test.html#stage=N headless and plays EVERY mission of the stage
// in order through the director's own hooks: openList() → _goId → _tp → phase 'act' → _end({stars:3}) → the summary passed by DOM
// clicks (ceremony skip, pair pick, next) → the next, until the stage closes (phase 'end'/'off', or a new director takes over).
// Per mission it logs K69.run during the act, which registry rows of the stage stand (shown(id) and the objects placed with place())
// during the act and after the summary, and the page errors so far. At the end the save (localStorage) is written.
//   node tools/p171/k69-stage.cjs <stage> [k0] [maxMissions]
//   env: CLOCK (daytime clock), AUTOFIN=1 (stage 12's finale wheel by itself), REPLAY=kind1,kind2 (after the stage: a return visit, director.replays([kinds]), each kind played once),
//        SHOTAFTER=kind (a shot after that kind's summary, before the next mission), OUT (folder; default /home/user/scratch/k69/replay/)
const { chromium } = require('playwright'); const fs = require('fs');
const [STAGE, K0 = '', MAXM = '80'] = process.argv.slice(2);
const k0 = K0 === 'k0' || K0 === '1';
const OUT = process.env.OUT || '/home/user/scratch/k69/replay/'; fs.mkdirSync(OUT, { recursive: true });
const TAG = `s${String(STAGE).padStart(2, '0')}-${k0 ? 'k0' : 'k1'}${process.env.REPLAY ? '-rep' : ''}`;
const JL = OUT + TAG + '.jsonl'; fs.writeFileSync(JL, '');
const rec = (o) => fs.appendFileSync(JL, JSON.stringify(o) + '\n');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  if (process.env.CLOCK) await pg.clock.install({ time: new Date(process.env.CLOCK) });
  pg.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
  const wait = (ms) => pg.waitForTimeout(ms); const H = (f, a) => pg.evaluate(f, a);
  await pg.goto('file:///home/user/mikdash/dist/test.html' + (k0 ? '?k69=0' : '') + '#stage=' + STAGE);
  await pg.waitForFunction('window.__T && window.__T.booted', null, { timeout: 300000, polling: 500 });
  log('booted', STAGE, k0 ? 'k69=0' : 'k69 on');
  for (let i = 0; i < 90; i++) { if (await H(() => !!(__T.game && __T.game.h109))) break; if (i % 5 === 4) log('waiting for the director', await H(() => [...document.querySelectorAll('button')].filter((e) => e.offsetParent).map((e) => e.innerText.trim().slice(0, 14)).slice(0, 8).join(' | '))); await wait(2000); }
  // (run 5: PACK=h134 — #stage=11 first shows stage 10's director, then the stage-11 page's director takes over: wait for that one)
  if (process.env.PACK) { for (let i = 0; i < 150; i++) { if (await H((P) => { const D = __T.game.h109; return !!(D && D.pack && D.pack.key === P); }, process.env.PACK)) break; await wait(2000); } log('pack', await H(() => __T.game.h109.pack && __T.game.h109.pack.key)); }
  await H(() => { window.__D0 = __T.game.h109; return 1; });
  if (process.env.AUTOFIN) await H(() => { globalThis.__H135_AUTO_FINALE = true; return 1; });   // ── b171 run 8 ── (stage 12's finale: the wheel turns by itself, the robot's taps do not hold it) ── /b171 ──
  await H((n) => { globalThis.__K69NAMES = n; }, (process.env.NAMES || '').split(',').filter(Boolean));
  const probe = () => H((stage) => {
    const K = __K69, rows = Object.entries(K.KELIM).filter(([, it]) => it.stage === +stage);
    const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return !!o.parent; };
    const r = {};
    // ── b171 run 8 ── (shown with the director's own model — condition B rows read the save; {} kept as shownE: the empty model's answer) ── /b171 ──
    const DM = (() => { try { return __T.game.h109.M || {}; } catch (e) { return {}; } })();
    for (const [id] of rows) { const P = K.OBJ[id]; const placed = P ? P.objs.length : null; const seen = P ? P.objs.filter(vis).length : null; let sh; try { sh = K.shown(id, DM); } catch (e) { sh = K.shown(id, {}); } r[id] = { shown: sh, shownE: K.shown(id, {}), placed, seen }; }
    // ── b171 run 8 ── (what the stage's world holds now: stage 5's crews' site and its masons, its gallery ladders' meshes) ── /b171 ──
    const ex = {};
    try { const S5 = window.__H130_SH; if (S5 && +stage === 5) { ex.site = S5.site ? S5.site.all.length : 0; ex.masons = S5.site ? S5.site.men.length : 0; ex.crewFigs = S5.crew && S5.crew.list ? S5.crew.list().length : null; ex.galMeshes = Object.values(S5.gal || {}).filter(Boolean).map((g) => g.all.length).join('/'); } } catch (e) { /* */ }
    const D = __T.game.h109, s = D.state();
    const names = (globalThis.__K69NAMES || []), tools = {};   // (run 5: NAMES=a,b — scene names counted, seen deep)
    if (names.length) { const all = []; __T.scene.traverse((o) => { if (names.includes(o.name)) all.push(o); }); for (const n of names) { const h = all.filter((o) => o.name === n); tools[n] = h.length ? h.filter(vis).length + '/' + h.length : '-'; } }
    return { tools, same: D === window.__D0, ph: s.phase, started: s.started, m: s.mission, i: s.i, n: s.n, prog: s.progress, run: { ...K.K69.run }, on: K.K69.on, rows: r, ex, sum: !!document.querySelector('.b41-sumL'), rep: D.replaying ? D.replaying() : null };
  }, STAGE);
  const save = () => H(() => Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));
  const st = () => H(() => { const D = __T.game.h109, s = D.state(); return { same: D === window.__D0, ph: s.phase, started: s.started, m: s.mission }; });
  const cont = async () => {   // (cards between missions: "המשך" buttons, a ceremony's skip)
    let n = 0;
    for (let i = 0; i < 4; i++) { const c = await H(() => { const b = [...document.querySelectorAll('button')].find((e) => e.offsetParent && /^(המשך|המשיכו|הבא)$/.test(e.innerText.trim())); if (b) { b.click(); return b.innerText.trim(); } const k = document.querySelector('.b41-cer [data-a="skip"]'); if (k) { k.click(); return 'skip'; } return 0; }); if (!c) break; n++; log('card', c); await wait(2000); }
    return n;
  };
  const passSummary = async () => {
    let ok = false;
    for (let i = 0; i < 150; i++) {
      if (await H(() => !!document.querySelector('.b41-sumL button[data-a="next"]'))) { ok = true; break; }
      const sk = await H(() => { const k = document.querySelector('.b41-cer [data-a="skip"]') || document.querySelector('[data-a="pick"]'); if (k) { k.click(); return k.dataset.a; } return 0; }); if (sk) { log('summary', sk); await wait(800); continue; }
      for (const sel of ['.b41-cer [data-a="later"]', '.b41-cer .pk', '.b41-sumL [data-a="p0"]']) { const el = await pg.$(sel); if (el && await el.isVisible()) { try { await el.click({ timeout: 4000, force: true }); } catch (e) { /* */ } break; } }
      const s = await st(); if (!s.same || s.ph === 'end' || s.ph === 'off') { log('no summary: phase', s.ph); return 'stage-closed'; }
      if (i > 8 && s.ph === 'walk' && !(await H(() => !!document.querySelector('.b41-sumL')))) return 'no-summary';
      await wait(1000);
    }
    if (!ok) return 'stuck-summary';
    await H(() => { const k = document.querySelector('.b41-sumL button[data-a="next"]'); if (k) k.click(); });
    for (let i = 0; i < 25; i++) { const s = await st(); if (!s.same || s.ph === 'end' || s.ph === 'off') break; if (s.ph === 'walk' && !(await H(() => !!document.querySelector('.b41-sumL')))) break; await wait(1000); }
    return 'passed';
  };
  const results = []; let end = 'max', last = null, sameFail = 0;
  const playOne = async (label) => {
    // wait for a walk with an open list (films and cards pass by themselves or by "המשך")
    let L = [];
    for (let i = 0; i < 90; i++) {
      const s = await st();
      if (!s.same) return 'new-director';
      if (s.ph === 'end' || s.ph === 'off') return 'stage-end';
      if (s.ph === 'walk') { L = await H(() => __T.game.h109.openList()); if (L.length) break; }
      if (s.ph === 'act' && s.m) { L = await H(() => __T.game.h109.openList()); if (!L.length || L[0].id !== s.m) L.unshift({ id: s.m, k: (L.find((q) => q.id === s.m) || {}).k || String(s.m).replace(/\d+$/, ''), lv: 0 }); L[0].auto = true; break; }   // (a free stage: walking out of the summary at the next stand begins its act by itself)
      await cont(); await wait(2000);
    }
    if (!L.length) return 'no-open';
    const pick = L[0];
    if (last === pick.id) { sameFail++; if (sameFail >= 3) return 'stuck-same:' + pick.id; } else sameFail = 0;
    last = pick.id;
    const go = pick.auto ? 'auto' : await H((id) => __T.game.h109._goId(id), pick.id); if (!pick.auto) { await wait(1500); await H(() => __T.game.h109._tp()); }
    let act = false;
    for (let i = 0; i < 60; i++) { const s = await st(); if (s.ph === 'act') { act = true; break; } if (s.ph === 'end' || s.ph === 'off' || !s.same) return 'stage-end'; await wait(1500); if (i % 5 === 4) { await cont(); await H(() => __T.game.h109._tp()); } }
    if (!act) { rec({ label, id: pick.id, k: pick.k, go, act: false, errs: errs.length }); log('NO ACT', pick.id); return 'no-act:' + pick.id; }
    await wait(2500); const pa = await probe();
    await H(() => { __T.game.h109._end({ stars: 3 }); return 1; });
    await wait(1500); const pe = await probe();
    const sm = await passSummary();
    await wait(2500); const pz = await probe();
    if (process.env.SHOTAFTER && process.env.SHOTAFTER.split(',').includes(pick.k)) {
      await cont(); await wait(3000);
      try { await pg.screenshot({ path: OUT + `shot-${TAG}-${pick.id}.jpg`, type: 'jpeg', quality: 88, timeout: 60000 }); log('shot', pick.id); } catch (e) { log('shot failed'); }
    }
    const r = { label, id: pick.id, k: pick.k, lv: pick.lv, open: L.map((q) => q.id), act: true, runAct: pa.run, rowsAct: pa.rows, runEnd: pe.run, summary: sm, runAfter: pz.run, rowsAfter: pz.rows, phAfter: pz.ph, i: pz.i, n: pz.n, prog: pz.prog, errs: errs.length };
    rec(r); results.push(r);
    const sh = (rows) => Object.entries(rows).map(([k, v]) => `${k}:${v.shown ? 'S' : '-'}${v.placed == null ? '' : v.seen + '/' + v.placed}`).join(' ');
    log(`M ${label} ${pick.id} act run=${JSON.stringify(pa.run)} [${sh(pa.rows)}] | ${sm} | after run=${JSON.stringify(pz.run)} [${sh(pz.rows)}] ph=${pz.ph} prog=${pz.prog} errs=${errs.length} toolsAct=${JSON.stringify(pa.tools)} toolsAfter=${JSON.stringify(pz.tools)} exAct=${JSON.stringify(pa.ex)} exAfter=${JSON.stringify(pz.ex)}`);
    if (sm === 'stuck-summary') return 'stuck-summary:' + pick.id;
    return 'ok';
  };
  for (let i = 0; i < 30; i++) { const s = await st(); if (s.ph === 'walk') break; await cont(); await wait(2000); }
  log('WALK', JSON.stringify(await probe()));
  for (let n = 0; n < +MAXM; n++) { const r = await playOne(n + 1); if (r !== 'ok') { end = r; break; } }
  log('STAGE', end, 'missions', results.length);
  // the end film and its cards: wait until the director is off (or replaced)
  for (let i = 0; i < (process.env.ENDWAIT | 0 || 300); i++) { const s = await st(); if (!s.same || s.ph === 'off') break; if (i % 4 === 3) { try { await pg.mouse.click(640, 300); } catch (e) { /* (a tap skips the end title) */ } } await wait(2000); }
  await wait(3000);
  let fin = await H(() => { const D = window.__D0, s = D.state(); return { ph: s.phase, started: s.started, i: s.i, n: s.n, prog: s.progress }; });
  log('FINAL', JSON.stringify(fin));
  try { const pf = await probe(); log('FINAL rows', JSON.stringify(pf.rows), 'ex', JSON.stringify(pf.ex), 'tools', JSON.stringify(pf.tools)); rec({ finalRows: pf.rows, ex: pf.ex, tools: pf.tools }); } catch (e) { log('final probe failed', String(e).slice(0, 120)); }   // ── b171 run 8 ── ── /b171 ──
  let rep = null;
  if (process.env.REPLAY) {
    await cont();
    const kinds = process.env.REPLAY.split(',');
    // (the player's own route: "ההר שלי" → a built stage's visit button = index.js olamVisit(n, only), here __H151.visit; it disposes this
    //  director and opens the stage's director again in return-visit mode)
    const D = await H(([n, ks]) => { const ok = __H151.visit(+n, ks); const D = __T.game.h109; window.__D0 = D; return { ok, lv: D && D.replayLevels ? D.replayLevels() : null, rep: D && D.replaying ? D.replaying() : null, open: D ? D.openList() : null }; }, [STAGE, kinds]);
    log('REPLAYS', JSON.stringify(D));
    fs.writeFileSync(OUT + `save-${TAG}-before.json`, JSON.stringify(await save(), null, 1));
    rep = []; await wait(4000);
    for (let n = 0; n < kinds.length; n++) { const r = await playOne('rep' + (n + 1)); rep.push(r); if (r !== 'ok') break; }
    log('REPLAY done', JSON.stringify(rep), 'replaying', await H(() => window.__D0.replaying()));
    await wait(5000);
  }
  fs.writeFileSync(OUT + `save-${TAG}.json`, JSON.stringify(await save(), null, 1));
  rec({ end, missions: results.length, fin, rep, errs });
  log('pageerrors', errs.length, errs.slice(0, 5).join(' | '));
  await b.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
