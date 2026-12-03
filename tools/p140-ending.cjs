// probe140 script: the ending (#stage=0): at the first act, the other three south-west sheets are recorded (exact) and the act ends —
// then the board's three slots (drag), the three pulls of the plan's tab, the dive to the south-west, stage 01 after it.
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  for (let i = 0; i < 90; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(1500); }
  await pg.evaluate(() => { const A = window.__T.game.h109.act().probe(); const S = A.X.M.S0; for (const d of ['gram', 'kamut', 'ishur']) S.finish(d, 1, 'sw', { q: 'exact', stars: 3 }); A.finish({ stars: 3, share: 1, pts: 160, perfect: false, dmg: {} }, { q: 'exact', knots: [1, 1, 1] }); });
  log('finished the act');
  for (let i = 0; i < 60; i++) {
    await unmodal(); await wait(1500);
    const tabs = await pg.evaluate(() => ({ slot: !!document.querySelector('canvas.h140-slots, .h140-slots'), tab: !!document.querySelector('canvas.h140-tab'), line: (document.querySelector('.h109-line') || {}).textContent || '' }));
    if (i % 3 === 0) { log('t', i, JSON.stringify(tabs)); await shot('e' + i); }
    if (tabs.slot) { await pg.mouse.click(450, 200); }
    if (tabs.tab) { for (let k = 0; k < 3; k++) { await wait(1500); const x = 450, y = 420 - 90; await pg.mouse.move(x, y); await pg.mouse.down(); for (let j = 1; j <= 6; j++) { await pg.mouse.move(x, y - 25 * j); await wait(40); } await pg.mouse.up(); await wait(800); await shot('pull' + k); } }
    const s = await st(); if (i > 3 && s && s.phase === 'act') { log('act', JSON.stringify(s.act).slice(0, 200)); break; }
    if (await pg.evaluate(() => !!globalThis.__H140_UNFOLDED)) { log('unfolded'); await wait(6000); await shot('after-unfold'); for (let k = 0; k < 20; k++) { await unmodal(); await wait(1500); const s2 = await st(); if (k % 4 === 0) await shot('s1-' + k); if (s2 && s2.phase === 'act') { log('stage1 act', JSON.stringify(s2.act).slice(0, 200)); break; } } break; }
  }
  await shot('end'); log('state', JSON.stringify(await pg.evaluate(() => { const M = window.__T.game.h109; const s = M.state(); return { phase: s.phase, mission: s.mission }; })));
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 8)));
};
