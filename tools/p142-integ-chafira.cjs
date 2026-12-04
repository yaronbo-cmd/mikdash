// phase "chafira": the card locked (a tap shakes it) → the direct link #chafira1 opens it anyway → site 1 dug by mouse to the end →
// the base's summary; then site 2 over TWO entries: the first wastes its strikes on empty cells (done:false: a pick spent, no result,
// none of the six), the second (a pick again) finishes it.
const L = require('./p142-integ-lib.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  if (!(await pg.$('.u142 .u-hall'))) await pg.evaluate(() => { window.__ULAM.open(); });
  await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(800);
  const lk = await pg.$('.u142 .u-card.g-chafira.locked');
  if (lk) { await pg.evaluate(() => document.querySelector('.u142 .u-card.g-chafira').scrollIntoView({ inline: 'center' })); await wait(400); await click('.u142 .u-card.g-chafira', 'locked chafira'); await wait(150); await shot('chafira-locked-tap'); log('chafira locked; after tap on the hall:', !!(await pg.$('.u142 .u-hall')), 'game screen:', !!(await pg.$('.u142 .u-game'))); }
  const S = (e) => pg.evaluate((x) => new Function('B', 'return (' + x + ')')(window.__CF_BOT), e);
  const cellClick = async (i) => { const p = await S(`B.cell(${i})`); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(40); await pg.mouse.up(); };
  async function dig(waste) {
    await pg.waitForFunction(() => window.__CF_BOT && window.__CF_BOT.game, null, { timeout: 20000 }); await wait(700);
    let n = 0;
    for (let guard = 0; guard < 700; guard++) {
      const cb = await pg.$('.cf-cer .cf-txt.on button'); if (cb) { await cb.click().catch(() => {}); await wait(500); continue; }
      if (await pg.$('.cf-cer')) { await wait(150); continue; }
      const ov = await pg.$('.cf-ov.on .cf-btn'); if (ov) { await wait(400); await shot('chafira-' + (waste ? 'entry-out' : 'site-end')); await ov.click(); await wait(400); return n; }
      if (!(await pg.$('.u142-run'))) return n;
      if (await S('B.locked && B.locked()')) { await wait(120); continue; }
      const st = await S(`(() => { const G = B.game, N = G.site.cols * G.site.rows; const cl = []; for (let i = 0; i < N; i++) if (!G.isOpen(i) && !G.isRock(i) && !G.isFlag(i)) cl.push(i);
        const fc = G.layout ? G.layout.flatMap((s) => s.cells).filter((i) => !G.isOpen(i)) : []; const em = cl.filter((i) => !fc.includes(i)).sort((a, b) => ((G.nums && G.nums[a]) > 0 ? 0 : 1) - ((G.nums && G.nums[b]) > 0 ? 0 : 1));
        return { status: G.state.status, fc, em, C: G.site.cols, R: G.site.rows }; })()`);
      let t = st.status === 'new' ? (waste ? 6 : Math.floor(st.R / 2) * st.C + Math.floor(st.C / 2)) : waste && st.em.length ? st.em[0] : st.fc[0];
      if (t == null) { await wait(200); continue; }
      await cellClick(t); n++; await wait(330);
      if (n === 4) await shot('chafira-' + (waste ? 'waste' : 'dig') + '-mid');
    }
    return n;
  }
  // the direct link opens the locked game (site 1 focused)
  await pg.evaluate(() => { location.hash = '#chafira1'; }); await wait(2000);
  await shot('chafira-direct-screen');
  log('direct #chafira1 → game screen', !!(await pg.$('.u142 .u-game.g-chafira')));
  let s0 = await L.snap(pg);
  await click('.u142 .u-side [data-u=play]', 'play');
  const n1 = await dig(false);
  let end = await L.waitEnd(pg, wait, shot, 'chafira-s1');
  let last = await pg.evaluate(() => window.__ULAM_LAST), s1 = await L.snap(pg);
  let c = L.compare(s0.u, s1.u, last.rc, s1.score - s0.score, { game: 'chafira', level: 's1', grade: last.result.grade, pickSpent: 1 });
  log(`chafira s1: strikes ${n1}, grade ${last.result.grade}, end ${end.kind}, pts ${last.rc.pts}, picks ${s0.u.picks}→${s1.u.picks}, finds ${JSON.stringify(s1.u.finds)}, site ${JSON.stringify({ status: s1.u.sites.s1 && s1.u.sites.s1.status, total: s1.u.sites.s1 && s1.u.sites.s1.totalStrikes })}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
  await L.answer(pg, wait, 'home'); await wait(800);
  // site 7 (a big board; the direct link opens it), entry 1: its strikes wasted on empty cells → done:false
  await pg.evaluate(() => { location.hash = '#chafira7'; }); await wait(2500);
  log('direct #chafira7 → site 7 chosen:', await pg.evaluate(() => { const e = document.querySelector('.u142 .u-lv.sel'); return e && e.getAttribute('data-u'); }));
  const a0 = await L.snap(pg);
  await click('.u142 .u-side [data-u=play]', 'play site 7');
  const nW = await dig(true); await wait(1500);
  const a1 = await L.snap(pg);
  const st2 = a1.u.sites.s7 || {};
  log(`chafira s7 entry 1 (done:false): strikes ${nW}; picks ${a0.u.picks}→${a1.u.picks} (want −1); paidToday ${a0.u.paidToday}→${a1.u.paidToday} (want same); ledger ${a0.u.ledger.length}→${a1.u.ledger.length} (want same); score ${a0.score}→${a1.score}; crowns ${a0.u.crowns.chafira | 0}→${a1.u.crowns.chafira | 0}; finds ${a0.u.finds.length}→${a1.u.finds.length}; site ${JSON.stringify({ status: st2.status, totalStrikes: st2.totalStrikes, entryStrikes: st2.entryStrikes, runs: st2.runs })}`,
    a1.u.picks === a0.u.picks - 1 && a1.u.paidToday === a0.u.paidToday && a1.u.ledger.length === a0.u.ledger.length && a1.score === a0.score ? 'OK' : 'MISMATCH');
  await shot('chafira-after-entry-1');
  // entry 2 (a pick again)
  await click('.u142 .u-side [data-u=play]', 'play again');
  const n2 = await dig(false);
  end = await L.waitEnd(pg, wait, shot, 'chafira-s7');
  last = await pg.evaluate(() => window.__ULAM_LAST); const a2 = await L.snap(pg);
  c = L.compare(a1.u, a2.u, last.rc, a2.score - a1.score, { game: 'chafira', level: 's7', grade: last.result.grade, pickSpent: 1 });
  log(`chafira s7 entry 2: strikes ${n2}, grade ${last.result.grade}, site total strikes ${a2.u.sites.s7 && a2.u.sites.s7.totalStrikes}, picks ${a1.u.picks}→${a2.u.picks}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
  await L.answer(pg, wait, 'home'); await wait(800);
};
