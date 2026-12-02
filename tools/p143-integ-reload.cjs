// phase "reload" (build 143): a kela run (level 3 by the link #kela3, the bot) to its end; while the base's summary is up (the
// payment already saved) the page reloads — the summary does not come back, nothing is paid twice, and everything of wave 2 is kept:
// best/paid of kela, migdal and the challenge, scores, seen, daily.tries, crowns, the road, owed, and the base's collection.
const L = require('./p143-integ-lib.cjs');
const PL = require('./p143-integ-play.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  const ok = (name, c, d = '') => { o.results.push({ name, ok: !!c }); log(`${name}: ${c ? 'OK' : 'FAIL'} ${d}`); };
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
  await pg.evaluate(() => { location.hash = '#kela3'; }); await wait(2600);
  await click('.u142 .u-side [data-u=play]', 'play');
  await PL.kela(o, 'reload-kela-l3', { shots: false });
  for (let i = 0; i < 400 && !(await pg.$('.b41-sumL .btns button, .u142 .u-cfoot.on')); i++) await wait(150);
  await wait(400); await shot('reload-summary-up');
  const before = await L.snap(pg);
  const last = await pg.evaluate(() => window.__ULAM_LAST);
  log('summary up; paid', last.rc.pts, 'grade', last.result.grade);
  await pg.reload();
  await pg.waitForFunction(() => window.__ULAM && window.__T && window.__T.game && window.__T.game.score, null, { timeout: 200000 }); await wait(5000);
  const after = await L.snap(pg);
  const chain = await pg.evaluate(() => !!document.querySelector('.b41-sumL, .u142 .u-chain'));
  const keys = ['crowns', 'atara', 'best', 'paid', 'streak', 'ledger', 'picks', 'road', 'owed', 'scores', 'seen', 'daily', 'endless', 'sites', 'finds', 'bniya'];
  const diff = keys.filter((k) => JSON.stringify(before.u[k]) !== JSON.stringify(after.u[k]));
  const ownSame = JSON.stringify(before.own) === JSON.stringify(after.own);
  ok('reload: the summary does not come back; points the same; G.ulam (all wave-2 fields) and the base collection kept', !chain && after.score === before.score && !diff.length && ownSame,
    `diff ${JSON.stringify(diff)}, points ${before.score}→${after.score}, own same ${ownSame}, kela best ${JSON.stringify(after.u.best.kela)}, daily best ${JSON.stringify(after.u.best.daily)}, tries ${JSON.stringify(after.u.daily.tries)}, seen ${after.u.seen.length}`);
  await shot('after-reload');
};
