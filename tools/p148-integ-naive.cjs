// phase "naive" (build 148, spec gal-3 §6.2 "הילד התמים"): a fresh child, no reading: level 1 of each new game from its link, "שחק",
// the "new" cards closed by their button; the play is the game's own noisy bot standing in for a child's hand (shir: the beginner
// profile's timing noise and misses; regel: a reaction delay of 11–19 steps on the noiseless choice; shayara: the 'begin' profile —
// 18 steps late, ±0.30 rad, distracted). A failed run → "שוב" (the hall's summary). Pass = the first success by the third try.
const L = require('./p148-integ-lib.cjs');
const G = require('./p148-integ-games.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click, ok } = o;
  await G.hooks(o);
  await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, 25));
  for (const game of ['shir', 'regel', 'shayara']) {
    if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
    await wait(300);
    await pg.evaluate((g) => { location.hash = '#' + g + '1'; }, game); await wait(2600);
    if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
    await shot(`naive-${game}-screen`);
    await click('.u142 .u-side [data-u=play]', 'play');
    let tries = 0, grade = null;
    for (; tries < 3;) {
      tries++;
      await L.startBot(pg, wait, game, { naive: true, seed: 100 + tries, mode: 'perfect', keep: 3 });
      if (tries === 1) { await wait(2500); await shot(`naive-${game}-try1-play`); }
      // a fail: the game's own fail screen (shir / regel) → out to the hall's summary
      for (let i = 0; i < 1600; i++) {
        if (await pg.$('.b41-sumL .btns button, .u142 .u-cele')) break;
        const f = await pg.$('.u142-run [data-a=out], .u142-run .sh-ov.on [data-a=fail]');
        if (f) { await L.leaveFail(pg, wait); break; }
        await wait(150);
      }
      await L.waitEnd(pg, wait, shot, `naive-${game}-try${tries}`);
      grade = (await pg.evaluate(() => window.__ULAM_LAST)).result.grade;
      log(`naive ${game} try ${tries}: grade ${grade}`);
      if (grade !== 'fail') { await L.answer(pg, wait, 'home'); break; }
      await L.answer(pg, wait, 'again');
    }
    ok(`naive child, ${game} level 1: first success by the third try`, grade && grade !== 'fail', `(try ${tries}, ${grade})`);
    await wait(800);
  }
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
};
