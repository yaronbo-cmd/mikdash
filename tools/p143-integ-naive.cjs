// phase "naive" (build 143, spec gal-2 §6.2 "הילד התמים"): a fresh child, no reading. Kela: the hall → the kela card → level 1 → "שחק",
// the "new" cards closed by their only button, throws by the arc with a child's hand (p143-integ-bot.js __NAIVE); a failed run →
// "נסה שוב". Migdal: level 1 (the link: it is locked at 0 crowns), stones never turned, dropped near the middle. Pass = the first
// success by the third try. Screenshots of each first screen at this viewport.
const L = require('./p143-integ-lib.cjs');
const PL = require('./p143-integ-play.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  const ok = (name, c, d = '') => { o.results.push({ name, ok: !!c }); log(`${name}: ${c ? 'OK' : 'FAIL'} ${d}`); };
  await PL.hooks(o);
  await pg.evaluate(() => window.__NAIVE.seed(+(window.__NAIVE_SEED || 1001)));
  if (!(await pg.$('.u142 .u-hall'))) await pg.evaluate(() => window.__ULAM.open());
  await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(1200);
  if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
  await shot('naive-hall');
  await click('.u142 .u-card.g-kela', 'kela card'); await wait(900); await shot('naive-kela-screen');
  await click('.u142 [data-u="lv-1"]', 'level 1'); await click('.u142 .u-side [data-u=play]', 'play');
  let tries = 0, grade = null;
  for (; tries < 3;) {
    tries++;
    const p = await PL.kela(o, `naive-kela-try${tries}`, { naive: true, shots: tries === 1 });
    await L.waitEnd(pg, wait, shot, `naive-kela-try${tries}`);
    grade = (await pg.evaluate(() => window.__ULAM_LAST)).result.grade;
    log(`naive kela try ${tries}: throws ${p.throws}, cards ${p.cards}, grade ${grade}`);
    if (grade !== 'fail') { await L.answer(pg, wait, 'home'); break; }
    await L.answer(pg, wait, 'again');
  }
  ok(`naive child, kela level 1: first success by the third try`, grade && grade !== 'fail', `(try ${tries}, ${grade})`);
  await wait(800);
  await pg.evaluate(() => { location.hash = '#migdal1'; }); await wait(2500);
  await shot('naive-migdal-screen');
  await click('.u142 .u-side [data-u=play]', 'play');
  let mt = 0, mg = null;
  for (; mt < 3;) {
    mt++;
    const p = await PL.migdal(o, `naive-migdal-try${mt}`, { naive: true, shots: mt === 1 });
    await L.waitEnd(pg, wait, shot, `naive-migdal-try${mt}`);
    mg = (await pg.evaluate(() => window.__ULAM_LAST)).result.grade;
    log(`naive migdal try ${mt}: stones ${p.stones}, cards ${p.cards}, grade ${mg}`);
    if (mg !== 'fail') { await L.answer(pg, wait, 'home'); break; }
    await L.answer(pg, wait, 'again');
  }
  ok(`naive child, migdal level 1: first success by the third try`, mg && mg !== 'fail', `(try ${mt}, ${mg})`);
  await wait(800);
  await shot('naive-hall-after');
  await PL.takeHooks(o);
};
