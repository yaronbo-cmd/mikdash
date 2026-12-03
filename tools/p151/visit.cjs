module.exports = async ({ pg, st, log, wait, unmodal, errs, shot }) => {
  const walk = async (n = 60) => { for (let i = 0; i < n; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk' && s.started) return s; await wait(1000); } return await st(); };
  await walk();
  for (let i = 0; i < 3; i++) { const q = await st(); if (q && q.phase === 'act') { await pg.evaluate(() => window.__T.game.h109._end({ stars: 3, q: 1 })); await walk(); } }
  if (process.env.OLD) log('seedOld', JSON.stringify(await pg.evaluate(() => globalThis.__H151.seedOld())));
  const L = (process.env.STAGES || '1,2,3,4,5').split(',').map(Number);
  for (const n of L) {
    const ok = await pg.evaluate((n) => globalThis.__H151.visit(n), n);
    await wait(1500); let s = await st();
    log('LOG', JSON.stringify((globalThis.__H109_LOG||[]).slice(-1)), JSON.stringify(await pg.evaluate(() => (globalThis.__H109_LOG || []).filter((x) => /replay/.test(x)).slice(-6)))); log('visit', n, ok, s && s.site, s && s.phase, 'mission', s && s.mission, 'open', JSON.stringify(s && s.open), 'list', JSON.stringify(await pg.evaluate(() => window.__T.game.h109.openList())));
    if (!ok) continue;
    // play every open kind once: go, wait for the act, end it with 3 stars
    const ids = (await pg.evaluate(() => window.__T.game.h109.openList())).map((q) => q.id);
    for (const id of ids.slice(0, +(process.env.NK || 9))) {
      const g = await pg.evaluate((id) => { const D = window.__T.game.h109; return D.goKind(id.replace(/\d.*$/, '')); }, id);
      let ph = null; for (let i = 0; i < 40; i++) { await wait(700); const q = await st(); ph = q && q.phase; if (ph === 'act') break; }
      if (ph === 'act') { await wait(1500); await shot(`v${n}-${id}`); await pg.evaluate(() => window.__T.game.h109._end({ stars: 3, q: 1 })); }
      for (let i = 0; i < 40; i++) { await unmodal(); await pg.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /המשך|הבא|לעבודה/.test(x.textContent) && x.offsetParent); return 0; }); const q = await st(); if (q && q.phase === 'walk' && !q.mission) break; await wait(800); }
      const q = await st(); log('  ', id, 'go', g, 'act', ph, '→', q && q.phase, 'open', JSON.stringify(q && q.open), 'lv', JSON.stringify(await pg.evaluate(() => globalThis.__H151.G().ramot)));
    }
  }
  const b = await pg.evaluate(() => globalThis.__H151.back()); await wait(2000); const s = await st();
  log('back', b, s && s.site, s && s.phase);
  log('ERRS', errs.filter((e) => !/GPU stall|toNonIndexed|GL Driver/.test(e)).slice(0, 12).join('\n'));
};
