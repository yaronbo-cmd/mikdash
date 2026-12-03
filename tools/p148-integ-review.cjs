// phase "review" (build 148, rule 67): stills for the external review of each new game, at the robot's viewport (run at 640×360):
// the game's screen in the hall, its "new" card, the start, two moments in play, the game's own end, the hall's "מושלם!" celebration
// and the base's summary. Levels with a "new" card: shir 9, regel 4, shayara 9, each played by the page bot aiming at "מושלם"; when
// that level does not end in "מושלם", level 1 is played too, for the celebration.
const L = require('./p148-integ-lib.cjs');
const G = require('./p148-integ-games.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click, ok } = o;
  await G.hooks(o);
  const spec = { shir: { lv: 9, opts: { verses: 3 } }, regel: { lv: 4, opts: { mode: 'perfect' } }, shayara: { lv: 9, opts: { keep: 3 } } };
  const overOf = (g) => pg.evaluate((g) => { const s = window[{ shir: '__SHB', regel: '__RGB', shayara: '__SYB' }[g]].st(); if (!s) return null; return g === 'shir' ? s.phase === 'end' : g === 'regel' ? !!s.over : !!s.over; }, g);
  let day = 27;
  for (const game of ['shir', 'regel', 'shayara']) {
    for (const lv of [spec[game].lv, 1]) {
      await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, day++));
      if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
      await wait(300);
      await pg.evaluate((h) => { location.hash = h; }, `#${game}${lv}`); await wait(2600);
      if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
      const p = `review-${game}${lv}`;
      await shot(`${p}-1-screen`);
      await click('.u142 .u-side [data-u=play]', 'play'); await wait(1300);
      await shot(`${p}-2-new-card-or-intro`);
      await L.startBot(pg, wait, game, spec[game].opts);
      await wait(1200); await shot(`${p}-3-start`);
      await wait(game === 'regel' ? 12000 : 7000); await shot(`${p}-4-mid-play`);
      await wait(game === 'regel' ? 12000 : 7000); await shot(`${p}-5-mid-play`);
      for (let i = 0; i < 1600 && !(await overOf(game)); i++) { if (await pg.$('.b41-sumL .btns button, .u142 .u-cele')) break; await wait(150); }
      await wait(2400); await shot(`${p}-6-game-end`);   // (── r2 ── the panel settled, not mid-fade)
      await L.leaveFail(pg, wait);
      const end = await L.waitEnd(pg, wait, shot, `${p}-7`);
      const g = (await pg.evaluate(() => window.__ULAM_LAST)).result.grade;
      log(`${game} level ${lv}: ${g}, end ${end.kind}${end.cele ? ' + celebration' : ''}`);
      ok(`review ${game} ${lv}: a result through the base's summary`, end.kind === 'base', g);
      await L.answer(pg, wait, 'home'); await wait(1000);
      if (g === 'perfect') break;
    }
  }
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
};
