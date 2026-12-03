// phase "migdal" (build 143): the tower is locked (300 crowns): the card shakes; the direct links open it anyway — #migdal1 (race),
// #migdal7 (puzzle), #migdal13 (survival). Each level three real runs by the mouse to the base's summary: רגיל (two stones dropped
// off the platform first), "נסה שוב" → טוב (one), "נסה שוב" → מושלם (the look-ahead bot only). 10.12.2026: the race's three runs
// fill the six (kela took three), so the puzzle's three pay nothing (best still moves; "after six"); the survival runs on 11.12.
const L = require('./p143-integ-lib.cjs');
const PL = require('./p143-integ-play.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  const ok = (name, c, d = '') => { o.results.push({ name, ok: !!c }); log(`${name}: ${c ? 'OK' : 'FAIL'} ${d}`); };
  await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, 10));
  await PL.hooks(o);
  if (!(await pg.$('.u142 .u-hall'))) await pg.evaluate(() => window.__ULAM.open());
  await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(1200);
  const lk = await pg.$('.u142 .u-card.g-migdal.locked');
  if (lk) { await pg.evaluate(() => document.querySelector('.u142 .u-card.g-migdal').scrollIntoView({ inline: 'center' })); await wait(500); await shot('migdal-locked-card'); await click('.u142 .u-card.g-migdal', 'locked migdal'); await wait(200); ok('migdal locked: a tap stays in the hall', !!(await pg.$('.u142 .u-hall')) && !(await pg.$('.u142 .u-game'))); }
  async function level(n, mode, day) {
    await pg.evaluate((t) => { window.__U143_NOW = t; }, day);
    await pg.evaluate((n) => { location.hash = '#migdal' + n; }, n); await wait(2500);
    const sel = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-lv.sel'); return e && e.dataset.u; });
    ok(`link #migdal${n} opens the game screen on level ${n}`, !!(await pg.$('.u142 .u-game.g-migdal')) && sel === 'lv-' + n, sel);
    await shot(`migdal-l${n}-screen`);
    await click('.u142 .u-side [data-u=play]', 'play');
    for (const [waste, want, answer] of [[2, 'ok', 'again'], [1, 'good', 'again'], [0, 'perfect', 'home']]) {
      // a race grades by the stones used: waste while the bot would still finish within G (for רגיל) or within P (for טוב)
      const raceOver = mode !== 'race' ? 0 : want === 'ok' ? 'G' : want === 'good' ? 'P' : 0;
      const tag = `migdal-l${n}-${want}`;
      const s0 = await L.snap(pg);
      const p = await PL.migdal(o, tag, { waste: mode === 'race' ? 0 : waste, raceOver });
      const end = await L.waitEnd(pg, wait, shot, tag);
      const last = await pg.evaluate(() => window.__ULAM_LAST), s1 = await L.snap(pg);
      const c = L.compare(s0, s1, last.rc, { game: 'migdal', level: String(n), grade: last.result.grade });
      const h = await PL.takeHooks(o);
      log(`migdal ${tag} (${mode}): stones ${p.stones} (wasted ${p.wasted}, helps ${p.helps}, turns ${p.turns}, cards ${p.cards}), grade ${last.result.grade} (want ${want}), score ${last.result.score}, end ${end.kind}${end.cele ? ' (+celebration)' : ''}, pts ${last.rc.pts}, crowns ${last.rc.crowns}, ×${last.rc.mult}, paidToday ${s0.u.paidToday}→${s1.u.paidToday}${last.rc.afterSix ? ' (after six)' : ''}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
      log(`  hooks: sfx ${JSON.stringify(h.sfx)} haptic ${h.hap}; root children when removed ${JSON.stringify(h.roots)}`);
      o.results.push({ name: `migdal ${tag} MODEL`, ok: c.ok });
      ok(`migdal ${tag}: grade ${want}`, last.result.grade === want && end.kind === 'base' && (want !== 'perfect' || end.cele));
      ok(`migdal ${tag}: root emptied, sounds and haptics`, h.roots.length === 1 && h.roots[0] === 0 && h.sfx.length >= 3 && h.hap > 0);
      await L.answer(pg, wait, answer);
    }
    await wait(900);
    ok(`migdal level ${n}: "חזרה לאולם" → the hall`, !!(await pg.$('.u142 .u-hall')));
  }
  await level(1, 'race', L.dayAt(2026, 12, 10));
  await level(7, 'puzzle', L.dayAt(2026, 12, 10));
  await level(13, 'survival', L.dayAt(2026, 12, 11));
  const u = await o.U();
  ok('migdal: best of 1/7/13 perfect; inner scores kept', u.best.migdal['1'] === 'perfect' && u.best.migdal['7'] === 'perfect' && u.best.migdal['13'] === 'perfect' && u.scores.migdal && u.scores.migdal['13'] > 0, JSON.stringify({ best: u.best.migdal, paid: u.paid.migdal, scores: u.scores.migdal }));
  await shot('migdal-hall-after');
};
