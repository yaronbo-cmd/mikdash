// p147 — build 147 robot: בודק המומים on the built page. Plays a full round at the level in the hash, right answers except
// (WRONG=1) a wrong first submission on triple 1; takes stills. node tools/probe138.cjs dist/temple3d.html OUT '#stage=1#bodek3' tools/p147-bodek.cjs
module.exports = async ({ pg, shot, log, wait, errs }) => {
  await pg.waitForSelector('.mb-scr', { timeout: 60000 });
  await wait(2500);
  log('still', await shot('bodek-start'));
  const wrongOnce = process.env.WRONG === '1';
  for (let t = 0; t < 3; t++) {
    for (let j = 0; j < 3; j++) {
      // inspect every check through the check chips (the hotspots are covered by the stills)
      const checks = await pg.evaluate(() => { const B = globalThis.__M147_BODEK; return B.cases[B.tri * 3 + B.cur].checks; });
      for (const k of checks) { await pg.click(`.mb-ck[data-ck="${k}"]`); await wait(120); }
      if (t === 0 && j === 0) { await wait(600); log('still', await shot('bodek-loupe')); }
      const plan = await pg.evaluate(([wrong]) => { const B = globalThis.__M147_BODEK, c = B.cases[B.tri * 3 + B.cur]; const P = B.R.contradictions(c, B.lv); if (wrong && B.tri === 0 && B.cur === 0) return P.length ? { kasher: true } : { pair: ['n:korban', 'b:minim'] }; return P.length ? { pair: P[0] } : { kasher: true }; }, [wrongOnce]);
      await pg.evaluate(() => document.querySelector('.mb-loupe .mb-lx')?.click());
      if (plan.kasher) { await pg.click('.mb-kasher'); }
      else {
        await pg.click('.mb-mark');
        if (t === 0 && !globalThis.__markShot) { globalThis.__markShot = 1; await wait(300); log('still', await shot('bodek-mark-book')); }
        for (const tok of plan.pair) await pg.click(`[data-tok="${tok}"]`);
      }
      await wait(1100);
      log('animal', t, j, JSON.stringify(plan));
      if (t === 0 && j === 0) log('still', await shot('bodek-stamp'));
    }
    await pg.waitForSelector('.mb-submit', { timeout: 5000 });
    if (t === 0) log('still', await shot('bodek-submit'));
    await pg.click('.mb-submit');
    await wait(400);
    if (wrongOnce && t === 0) {
      log('still', await shot('bodek-wrong'));
      // redo triple 1 right
      for (let j = 0; j < 3; j++) {
        const plan = await pg.evaluate(() => { const B = globalThis.__M147_BODEK, c = B.cases[B.tri * 3 + B.cur]; const P = B.R.contradictions(c, B.lv); return { pair: P[0], kasher: !P.length, checks: c.checks }; });
        for (const k of plan.checks) { await pg.click(`.mb-ck[data-ck="${k}"]`); await wait(60); }
        await pg.evaluate(() => document.querySelector('.mb-loupe .mb-lx')?.click());
        if (plan.kasher) await pg.click('.mb-kasher'); else { await pg.click('.mb-mark'); for (const tok of plan.pair) await pg.click(`[data-tok="${tok}"]`); }
        await wait(1100);
      }
      await pg.click('.mb-submit'); await wait(400);
    }
    await pg.waitForSelector('.mb-pgo', { timeout: 6000 }); await wait(300);
    if (t === 0) log('still', await shot('bodek-proof'));
    await pg.click('.mb-pgo');
    await wait(1300);
  }
  await wait(1500);
  log('still', await shot('bodek-summary'));
  await wait(1500);
  log('hint', await pg.evaluate(() => { const h = document.querySelector('.hint'); if (!h) return 'none'; const r = h.getBoundingClientRect(); return h.textContent + ' @' + Math.round(r.top) + '-' + Math.round(r.bottom) + ' vis=' + getComputedStyle(h).visibility; }));
  for (let i = 0; i < 4; i++) { await pg.evaluate(() => document.querySelector('.pk')?.click()); await wait(450); }
  await wait(1500);
  log('still', await shot('bodek-summary-opened'));
  const m = await pg.evaluate(() => JSON.stringify(window.__MIDRASH.state()));
  log('state', m.slice(0, 600));
  const sum = await pg.evaluate(() => document.querySelector('.b41-sumL')?.innerText?.slice(0, 400) || 'no base summary');
  log('summary', sum.replace(/\n/g, ' | '));
};
