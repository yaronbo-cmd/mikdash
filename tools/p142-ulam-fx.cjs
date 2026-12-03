// probe142 script — the hall's big moments, forced: an old save's building crowns (one ceremony), three perfects in a row (the
// full-screen "מושלם!", the streak ×1.5 / ×2, the picks, a rank up), the crown road's prize collected. The game's run is replaced
// by a stub that returns the wanted grade (the chain and the payment are the real ones).
//   node tools/probe138.cjs dist/temple3d.html OUT '#' tools/p142-ulam-fx.cjs
module.exports = async ({ pg, shot, log, wait, errs }) => {
  const click = async (sel, what) => { const b = await pg.$(sel); if (!b) throw new Error('no ' + (what || sel)); const r = await b.boundingBox(); await pg.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(350); };
  await pg.waitForFunction(() => window.__ULAM && window.__T && window.__T.game && window.__T.game.state, null, { timeout: 120000 });
  await wait(1500);
  // an old save: stage 01 finished, three of stage 08's minigames done; 190 crowns of otzar already (a rank up comes at 200)
  await pg.evaluate(() => {
    const G = window.__T.game.state; G.st = G.st || {}; G.st.har = Object.assign(G.st.har || {}, { done: true });
    G.h109 = G.h109 || {}; G.h109.done = ['pit1', 'pit2', 'frame1'];
    const u = window.__ULAM.state(); u.crowns.otzar = 190;
    window.__ULAM.reg.otzar.run = async (o) => { await new Promise((r) => setTimeout(r, 200)); return { grade: window.__FX_GRADE || 'perfect', done: true, quit: false, level: o.level, runId: o.runId, score: 30000, stats: {}, state: null }; };
  });
  await click('.u142w .u-worldbtn', 'games button');
  await pg.waitForSelector('.u-cere', { timeout: 10000 }); await wait(700); await shot('ceremony');
  log('ceremony', await pg.evaluate(() => document.querySelector('.u-cere').textContent.replace(/\s+/g, ' ')));
  await click('.u-cere [data-u=collect]'); await wait(500); await shot('hall');
  await click('.u-card.g-otzar'); await wait(700);
  await click('.u-otzside [data-u=play]');
  for (let k = 1; k <= 3; k++) {
    await pg.waitForSelector('.u-chain', { timeout: 20000 });
    await wait(450); await shot('perfect' + k + '-flash');
    await pg.waitForSelector('.u-cfoot.on', { timeout: 20000 }); await wait(250); await shot('perfect' + k + '-end');
    const L = await pg.evaluate(() => window.__ULAM_LAST);
    log('perfect', k, JSON.stringify({ pts: L.rc.pts, mult: L.rc.mult, crowns: L.rc.crowns, pick: L.rc.pick, rank: L.rc.crown && [L.rc.crown.rankFrom, L.rc.crown.rankTo], paid: L.rc.paid }));
    if (k < 3) await click('.u-cfoot [data-u=next]', 'next');
  }
  await click('.u-cfoot [data-u=home]'); await wait(600); await shot('hall-after');
  await click('.u-roadbar'); await wait(500); await shot('road');
  const ready = await pg.$('.u-rnode.ready .u-prize');
  if (ready) { const r = await ready.boundingBox(); await pg.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(900); await shot('road-claimed'); }
  const u = await pg.evaluate(() => JSON.parse(JSON.stringify(window.__ULAM.state())));
  log('state', JSON.stringify({ crowns: u.crowns, bniya: u.bniya, picks: u.picks, picksDay: u.picksDay, streak: u.streak, paidToday: u.paidToday, claimed: u.road.claimed }));
  await click('.u-roadscr [data-u=back]'); await wait(500); await shot('hall-chevel-open');
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 8)));
};
