// phase "reload": a gazit run to its end; while the base's summary is up (the payment already saved) the page reloads — the chain
// does not come back and nothing is paid twice (G.ulam and the points after the reload = what was saved before it)
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  if (!(await pg.$('.u142 .u-hall'))) await pg.evaluate(() => { window.__ULAM.open(); });
  await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(1500);
  if (await pg.$('.u-cere')) { await shot('reload-bniya-ceremony'); await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
  await pg.evaluate(() => { location.hash = '#gazit3'; }); await wait(2500);
  await click('.u142 .u-side [data-u=play]', 'play');
  await pg.waitForFunction(() => { const r = document.querySelector('.u142-run'); return r && r.__gazit; }, null, { timeout: 20000 }); await wait(800);
  for (let i = 0; i < 200; i++) {
    const m = await pg.evaluate(() => { const z = document.querySelector('.u142-run') && document.querySelector('.u142-run').__gazit; if (!z || z.over || z.game.status !== 'play') return null; const p = window.__GZB.pick(z.game); return p && { from: z.grab(p.slot), to: z.dropAt(p.slot, p.r, p.c) }; });
    if (!m) break;
    await pg.mouse.move(m.from.x, m.from.y); await pg.mouse.down(); await pg.mouse.move(m.to.x, m.to.y, { steps: 8 }); await pg.mouse.up(); await wait(250);
  }
  for (let i = 0; i < 400 && !(await pg.$('.b41-sumL .btns button, .u142 .u-cfoot.on')); i++) await wait(150);
  await wait(400); await shot('reload-chain-up');
  const before = await pg.evaluate(() => ({ u: JSON.stringify(window.__ULAM.state()), score: window.__T.game.score.get().total, last: window.__ULAM_LAST }));
  log('chain up; paid', before.last.rc.pts, 'runId', before.last.runId);
  await pg.reload();
  await pg.waitForFunction(() => window.__ULAM && window.__T && window.__T.game && window.__T.game.score, null, { timeout: 200000 }); await wait(4000);
  const after = await pg.evaluate(() => ({ u: JSON.stringify(window.__ULAM.state()), score: window.__T.game.score.get().total, chain: !!document.querySelector('.b41-sumL, .u142 .u-chain') }));
  const ua = JSON.parse(after.u), ub = JSON.parse(before.u);
  const same = ['paidToday', 'crowns', 'paid', 'best', 'streak', 'ledger', 'picks'].every((k) => JSON.stringify(ua[k]) === JSON.stringify(ub[k]));
  log('after reload: chain shown again =', after.chain, '; G.ulam (paidToday, crowns, paid, best, ledger, picks) same as saved =', same, '; points', before.score, '→', after.score, same && !after.chain && after.score === before.score ? 'OK (paid once)' : 'MISMATCH');
  await shot('after-reload');
};
