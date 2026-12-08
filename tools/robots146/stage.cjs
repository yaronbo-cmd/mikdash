// the whole stage: the opening (stake, line) by the late fallbacks, then every visit ended by the test hook; the finale; the rest
module.exports = async ({ pg, st, shot, log, wait, unmodal }) => {
  await wait(4000); await unmodal(); await shot('open');
  await wait(9000); const R = await pg.evaluate(() => ({ W: innerWidth, H: innerHeight }));
  await pg.mouse.click(R.W * 0.7, R.H * 0.5); await wait(1500); await shot('stake');
  await wait(15000); await pg.mouse.click(R.W * 0.3, R.H * 0.5); await wait(2500); await shot('line');
  let n = 0, t0 = Date.now(), seen = {};
  while (Date.now() - t0 < 1500000) {
    await unmodal();
    const s = await st(); if (!s) { await wait(1000); continue; }
    if (s.phase === 'act' && s.act && s.act.landed) {
      if (!seen[s.mission.split('@')[0]]) { seen[s.mission.split('@')[0]] = 1; await shot('act-' + s.mission.replace('@', '-')); }
      await pg.evaluate(() => { const H = window.__T.game.h109; H._end({ stars: 3, q: 1, pts: 120, out: {} }); }); n++;
      if (n % 4 === 0) log('visits', n, s.progress, s.mission);
    } else if (s.phase === 'walk' && !s.mission) {
      await pg.evaluate(() => { const H = window.__T.game.h109; const L = H.openList(); if (L[0]) H.goKind(L[0].k); });
    } else if (s.phase === 'walk' && s.mission) { await pg.evaluate(() => { try { const H = window.__T.game.h109, X = H.X, id = H.state().mission, m = { id, k: id.split('@')[0].replace(/\d+$/, ''), place: id.split('@')[1] }, q = X.pack.ACTS[m.k].stand(m, X); X.hero.setPos(q.x, q.z, 0); } catch (e) { console.warn('tp', e.message); } }); }
    if (s.phase === 'end' || s.phase === 'off') { log('phase', s.phase, 'visits', n); if (s.phase === 'end') { await wait(1500); await shot('finale'); } if (s.phase === 'off') break; }
    if (n === 18 && !seen.mid) { seen.mid = 1; await pg.evaluate(() => window.__T.game.h109.overview && window.__T.game.h109.overview(true)); await wait(3000); await shot('mid-ring'); await pg.evaluate(() => window.__T.game.h109.overview(false)); }
    await wait(700);
  }
  await wait(6000); await shot('after');
  log('done', n, JSON.stringify(await pg.evaluate(() => { const g = window.__T.game; return { h146: g.G ? Object.keys(g.G.h146 || {}).length : null }; })));
};
