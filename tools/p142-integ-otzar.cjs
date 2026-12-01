// phase "otzar": the hall → the treasure board's card → its map → "שחק" → the board played by mouse swipes (the pair the board's
// own hint would pulse, its screen position from view.hint) → the end → the base's summary → "נסה שוב" → again → "חזור" → the hall
const L = require('./p142-integ-lib.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  if (!(await pg.$('.u142 .u-hall'))) await pg.evaluate(() => { window.__ULAM.open(); });
  await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(800);
  await click('.u142 .u-card.g-otzar', 'otzar card'); await wait(800); await shot('otzar-map');
  async function board(tag, lv) {
    const s0 = await L.snap(pg);
    await pg.waitForFunction(() => window.__M3_TEST && window.__M3_TEST.s && document.querySelector('.u142-run'), null, { timeout: 30000 }); await wait(1200);
    let n = 0;
    for (let i = 0; i < 160; i++) {
      if (!(await pg.$('.u142-run'))) break;
      const m = await pg.evaluate(() => { const T = window.__M3_TEST; try { const p = T.hint(); if (!p) return null; T.view.hint(p); return window.__UX24_M3; } catch (e) { return null; } });
      if (m && m.length === 2) { await pg.mouse.move(m[0].x, m[0].y); await pg.mouse.down(); await pg.mouse.move((m[0].x + m[1].x) / 2, (m[0].y + m[1].y) / 2, { steps: 3 }); await pg.mouse.move(m[1].x, m[1].y, { steps: 3 }); await pg.mouse.up(); n++; if (n === 3) await shot(tag + '-board'); }
      await wait(700);
    }
    const end = await L.waitEnd(pg, wait, shot, tag);
    const last = await pg.evaluate(() => window.__ULAM_LAST), s1 = await L.snap(pg);
    const c = L.compare(s0.u, s1.u, last.rc, s1.score - s0.score, { game: 'otzar', level: lv, grade: last.result.grade });
    log(`otzar ${tag}: swipes ${n}, grade ${last.result.grade}, end ${end.kind}${end.cele ? ' (+celebration)' : ''}, pts ${last.rc.pts}, crowns ${last.rc.crowns}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
  }
  await click('.u142 .u-otzside [data-u=play]', 'play');
  await board('otzar-q1', 'otzar:quarry:1');
  await L.answer(pg, wait, 'again');
  await board('otzar-q1-again', 'otzar:quarry:1');
  await L.answer(pg, wait, 'home'); await wait(800);
  log('otzar: home → hall', !!(await pg.$('.u142 .u-hall')));
  await shot('otzar-hall-after');
};
