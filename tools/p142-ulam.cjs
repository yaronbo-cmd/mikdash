// probe142 script — the hall (#ulam): the hall, the crown road, the catalog, the otzar card → its map → one board to the end chain;
// the save checked against the model; a second run with the same result pays nothing.
//   INIT='window.__U142_TEST=1;window.__U142_GOALSCALE=0.3' node tools/probe138.cjs dist/temple3d.html OUT '#ulam' tools/p142-ulam.cjs
module.exports = async ({ pg, shot, log, wait, errs }) => {
  const st = () => pg.evaluate(() => { const u = window.__ULAM && window.__ULAM.state(); return u && JSON.parse(JSON.stringify(u)); });
  const click = async (sel, what) => { const b = await pg.$(sel); if (!b) throw new Error('no ' + (what || sel)); const r = await b.boundingBox(); await pg.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(350); };
  await pg.waitForSelector('.u142 .u-hall', { timeout: 120000 });
  await wait(1200);
  log('hall up'); await shot('hall');
  // a ceremony for the building's crowns may come first (an old save)
  if (await pg.$('.u-cere')) { await shot('ceremony'); await click('.u-cere [data-u=collect]'); }
  await click('.u-roadbar', 'road'); await wait(400); await shot('road'); await click('.u-roadscr [data-u=back]');
  await click('.u-all', 'catalog'); await wait(400); await shot('catalog'); await click('.u-cat [data-u=back]');
  // a locked card shakes
  const lk = await pg.$('.u-card.locked'); if (lk) { await click('.u-card.locked'); log('locked card tapped'); await shot('locked-tap'); }
  const u0 = await st();
  async function board(tag) {
    await pg.waitForFunction(() => window.__M3_TEST && window.__M3_TEST.s, null, { timeout: 30000 });
    await wait(800); await shot(tag + '-board');
    for (let i = 0; i < 200; i++) {
      if (await pg.$('.u-chain')) break;
      await pg.evaluate(() => { const T = window.__M3_TEST; try { const m = T.hint(); if (m) T.move(m[0], m[1]); } catch (e) { /* */ } });
      await wait(700);
    }
    await pg.waitForSelector('.u-chain', { timeout: 60000 });
    await wait(700); await shot(tag + '-chain-stamp');
    await pg.waitForSelector('.u-cfoot.on', { timeout: 20000 });
    await wait(300); await shot(tag + '-chain-end');
    return pg.evaluate(() => window.__ULAM_LAST);
  }
  await click('.u-card.g-otzar', 'otzar card'); await wait(600); await shot('otzar-map');
  await click('.u-otzside [data-u=play]', 'play');
  const L1 = await board('run1');
  const u1 = await st();
  const C = { fail: 0, ok: 8, good: 10, perfect: 12 }, P = { fail: 0, ok: 100, good: 200, perfect: 400 };
  const g1 = L1.result.grade;
  const ok1 = L1.rc.pts === P[g1] && (u1.crowns.otzar | 0) === (u0.crowns.otzar | 0) + C[g1] && u1.paidToday === (u0.paidToday | 0) + (g1 === 'fail' ? 0 : 1) && u1.ledger.length === u0.ledger.length + 1 && u1.paid.otzar['otzar:quarry:1'] === g1;
  log('run 1', g1, JSON.stringify({ pts: L1.rc.pts, crowns: L1.rc.crowns, paidToday: u1.paidToday, otzarCrowns: u1.crowns.otzar, paid: u1.paid.otzar }), ok1 ? 'MODEL OK' : 'MODEL MISMATCH');
  // again on the same level, until a result no better than what is paid: it must pay nothing (at most 3 tries)
  const gi = (g) => ['fail', 'ok', 'good', 'perfect'].indexOf(g);
  let paidG = g1;
  for (let k = 2; k <= 4; k++) {
    await click('.u-cfoot [data-u=again]', 'again');
    const Lk = await board('run' + k), uk = await st(), gk = Lk.result.grade;
    const want = gi(gk) > gi(paidG) ? Math.round((P[gk] - P[paidG]) * Lk.rc.mult) : 0;
    log('run ' + k, gk, JSON.stringify({ pts: Lk.rc.pts, mult: Lk.rc.mult, paid: Lk.rc.paid, paidToday: uk.paidToday }), Lk.rc.pts === want ? (want ? 'DELTA OK' : 'SAME RESULT PAID NOTHING: OK') : 'MISMATCH want ' + want);
    if (gi(gk) <= gi(paidG)) break;
    paidG = gk;
  }
  // the next level from the chain
  if (await pg.$('.u-cfoot [data-u=next]')) { await click('.u-cfoot [data-u=next]', 'next'); const Ln = await board('next'); log('next level', Ln.result.grade, JSON.stringify({ pts: Ln.rc.pts, level: Ln.runId })); }
  // the same runId twice never pays
  const dup = await pg.evaluate(() => { const u = window.__ULAM.state(), id = u.ledger[u.ledger.length - 1]; return window.__ULAM.model.settle(u, { game: 'otzar', level: 'otzar:quarry:2', grade: 'perfect', runId: id, now: Date.now() }); });
  log('repeated runId', JSON.stringify(dup), dup.dup && dup.pts === 0 ? 'OK' : 'MISMATCH');
  await click('.u-cfoot [data-u=home]', 'home'); await wait(600); await shot('hall-after');
  const saved = await pg.evaluate(() => { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), v = localStorage.getItem(k); if (v && v.includes('"ulam"')) return JSON.parse(v).ulam.paidToday; } } catch (e) { return 'err ' + e.message; } return 'no save with ulam'; });
  log('persisted paidToday in localStorage:', saved);
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 8)));
};
