// phase "gazit": from the hall, level 1 by mouse drags to its end → the base's summary → "נסה שוב" (the same level again) → its end →
// "לעבודה הבאה"/"לשלב הבא" → level 2 → quit from the pause menu (no trace) → the endless mode for a short run → "חזור" → the hall
const L = require('./p142-integ-lib.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  const hall = async () => { if (!(await pg.$('.u142 .u-hall'))) { await pg.evaluate(() => { window.__ULAM.open(); }); } await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(700); };
  async function playOne(tag, { dumb = false, quitAfter = 0, max = 400 } = {}) {
    await pg.waitForFunction(() => { const r = document.querySelector('.u142-run'); return r && r.__gazit; }, null, { timeout: 20000 });
    await wait(900);
    let moves = 0;
    for (; moves < max; moves++) {
      const m = await pg.evaluate((dumb) => {
        const z = document.querySelector('.u142-run') && document.querySelector('.u142-run').__gazit; if (!z || z.over || z.game.status !== 'play') return null;
        const g = z.game; let p = null;
        if (dumb) { for (let s = 0; s < 3 && !p; s++) if (!g.used[s]) for (let r = 0; r < 8 && !p; r++) for (let c = 0; c < 8 && !p; c++) if (g.fits(s, r, c)) { const pv = g.preview(s, r, c); if (!pv.rows.length && !pv.cols.length) p = { slot: s, r, c }; } }
        if (!p) p = window.__GZB.pick(g);
        return p && { from: z.grab(p.slot), to: z.dropAt(p.slot, p.r, p.c) };
      }, dumb);
      if (!m) break;
      if (quitAfter && moves >= quitAfter) break;
      await pg.mouse.move(m.from.x, m.from.y); await pg.mouse.down();
      for (let k = 1; k <= 8; k++) { await pg.mouse.move(m.from.x + (m.to.x - m.from.x) * k / 8, m.from.y + (m.to.y - m.from.y) * k / 8); await wait(12); }
      await pg.mouse.up(); await wait(260);
      if (moves === 6) await shot(tag + '-mid');
    }
    return moves;
  }
  async function level(tag, lvKey, how) {
    const s0 = await L.snap(pg);
    const moves = await playOne(tag, how);
    const end = await L.waitEnd(pg, wait, shot, tag);
    const last = await pg.evaluate(() => window.__ULAM_LAST);
    const s1 = await L.snap(pg);
    const c = L.compare(s0.u, s1.u, last.rc, s1.score - s0.score, { game: 'gazit', level: lvKey, grade: last.result.grade, endless: lvKey === 'endless' });
    log(`gazit ${tag}: moves ${moves}, grade ${last.result.grade}, score ${last.result.score}, end ${end.kind}${end.cele ? ' (after the full-screen celebration)' : ''}, pts ${last.rc.pts}, dinars ${s0.purse && s0.purse.dinars}→${s1.purse && s1.purse.dinars}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
    return { last, s1 };
  }
  await hall();
  await click('.u142 .u-card.g-gazit', 'gazit card'); await wait(700); await shot('gazit-screen');
  await click('.u142 [data-u="lv-1"]', 'level 1'); await click('.u142 .u-side [data-u=play]', 'play');
  await level('gazit-l1', '1');
  // "נסה שוב" → the same level
  await L.answer(pg, wait, 'again'); log('gazit: again pressed; run root:', !!(await pg.$('.u142-run')));
  await level('gazit-l1-again', '1');
  await L.answer(pg, wait, 'next'); log('gazit: next pressed; run root:', !!(await pg.$('.u142-run')));
  // level 2: quit in the middle (pause → out) leaves no trace
  const q0 = await L.snap(pg);
  await playOne('gazit-l2', { quitAfter: 3 });
  const lay = await pg.evaluate(() => document.querySelector('.u142-run').__gazit.layout());
  await pg.mouse.click(34, 34); await wait(400); await shot('gazit-l2-pause');
  await click('.u142-run .gz-btn.out', 'out'); await wait(1200);
  const q1 = await L.snap(pg);
  log('gazit quit: run root gone', !(await pg.$('.u142-run')), 'G.ulam unchanged', JSON.stringify(q0.u) === JSON.stringify(q1.u), 'score unchanged', q0.score === q1.score, 'back on screen', !!(await pg.$('.u142 .u-game.g-gazit')));
  // a short endless run
  await click('.u142 [data-u="lv-endless"]', 'endless'); await wait(300); await shot('gazit-endless-screen'); await click('.u142 .u-side [data-u=play]', 'play');
  await level('gazit-endless', 'endless', { dumb: true });
  await L.answer(pg, wait, 'home'); await wait(800);
  log('gazit: home → hall', !!(await pg.$('.u142 .u-hall')));
  await shot('gazit-hall-after');
};
