// phase "endless" (build 148, spec gal-3 §6.2): the endless modes of shir ("לילה של שירה", 23.12.2026) and regel (24.12.2026), each
// four runs the same day: רגיל, טוב, מושלם (each pays the delta over the day's dayPaid), then מושלם again (pays nothing: the dayPaid
// rule of wave 1 §2.1). The target of a new child (rank ארד) is ENDLESS_TARGETS[game][0]: shir 160 tiles (build 148 r2), regel 1400 m (build 148 r1); the bars are
// 60% / 100% / 130%. shir: the bot hits the first N tiles, then stops (the strings break); regel: the bot runs to M metres, then
// stops acting (the first obstacle ends the run).
const G = require('./p148-integ-games.cjs'), L = require('./p148-integ-lib.cjs');
module.exports = async (o) => {
  const { pg, wait, shot, log, ok } = o;
  await G.hooks(o);
  const plan = {
    shir: { day: L.dayAt(2026, 12, 23), runs: [['ok', { notes: 110 }], ['good', { notes: 170 }], ['perfect', { notes: 218 }], ['perfect', { notes: 224 }]] },
    regel: { day: L.dayAt(2026, 12, 24), runs: [['ok', { metres: 1000, fast: 5 }], ['good', { metres: 1480, fast: 5 }], ['perfect', { metres: 1950, fast: 5 }], ['perfect', { metres: 2010, fast: 5 }]] },
  };
  for (const game of ['shir', 'regel']) {
    const P = plan[game];
    await pg.evaluate((t) => { window.__U143_NOW = t; }, P.day);
    if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
    await wait(300);
    await pg.evaluate((g) => { location.hash = '#' + g; }, game); await wait(2600);
    if (await pg.$('.u-cere')) { await o.click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
    // the endless chip on the game's screen: its goals in the game's own unit
    await o.click('.u142 [data-u="lv-endless"]', 'endless chip'); await wait(500); await shot(`${game}-endless-screen`);
    const side = await pg.evaluate(() => (document.querySelector('.u142 .u-side') || {}).textContent || '');
    const unit = game === 'shir' ? 'תווים' : /מטר|מ׳|מ'/;
    ok(`${game} endless screen: the goals in its unit, the day's target`, (typeof unit === 'string' ? side.includes(unit) : unit.test(side)) && /יעד היום/.test(side) && !/נדבכים/.test(side), side.replace(/\s+/g, ' ').slice(0, 200));
    await o.click('.u142 .u-side [data-u=play]', 'play');
    const tgt = await pg.evaluate((g) => window.__ULAM.model.endlessTarget(window.__ULAM.state(), g), game);
    log(`${game} endless: the day's target ${tgt}`);
    let k = 0;
    for (const [want, opts] of P.runs) {
      k++;
      const r = await G.oneRun(o, game, 'endless', want, k < P.runs.length ? 'again' : 'home', { opts, tag: `-run${k}`, midShot: k === 3 ? 3000 : 0, leave: game === 'regel' });
      if (k === 4) ok(`${game} endless run 4 (perfect again the same day): pays nothing, no crowns`, r.last.rc.pts === 0 && r.last.rc.crowns === 0 && (r.s1.u.endless[game] || {}).dayPaid === 'perfect');
    }
    await wait(1000);
    const u = await o.U();
    ok(`${game} endless: dayPaid perfect, crowns 12, paidToday 3`, (u.endless[game] || {}).dayPaid === 'perfect' && (u.crowns[game] | 0) === 12 && u.paidToday === 3, JSON.stringify({ e: u.endless[game], crowns: u.crowns[game], paidToday: u.paidToday }));
    if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
    await wait(500);
  }
};
