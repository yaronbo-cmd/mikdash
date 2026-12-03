// phase "stills" (build 148, rule-67 round 2): extra stills for the review at the robot's viewport (run at 640×360), after the 24 of
// phase "review": shayara's level card with the round-2 perfect goal ("בלי לאבד לב, ועם 84 נקודות לפחות, ועם ציד משולש", level 8),
// its "new"/intro card, a moment in play with the green prey ring (with its beam) AND the red danger ring both drawn, and the win panel.
const L = require('./p148-integ-lib.cjs');
const G = require('./p148-integ-games.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click, ok } = o;
  await G.hooks(o);
  await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, 30));
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
  await wait(300);
  await pg.evaluate(() => { location.hash = '#shayara8'; }); await wait(2600);
  if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
  await shot('stills-shayara8-level-card');
  const side = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-side'); return e ? e.textContent.replace(/\s+/g, ' ') : ''; });
  ok('stills: shayara 8\'s card names its perfect: no heart lost, 84 points, a triple hunt', /בלי לאבד לב, ועם 84 נקודות לפחות, ועם ציד משולש/.test(side), side.slice(0, 160));
  await click('.u142 .u-side [data-u=play]', 'play'); await wait(1300);
  await shot('stills-shayara8-new-card-or-intro');
  await L.startBot(pg, wait, 'shayara', { keep: 3 });
  // the moment: both rings drawn (the prey's beam when it can be had too)
  let best = null;
  for (let i = 0; i < 900; i++) {
    const f = await pg.evaluate(() => window.__SYB.focus());
    if (f && f.prey && f.danger && f.beam) { best = f; await shot('stills-shayara8-green-beam-and-red-ring'); break; }
    if (f && f.prey && f.danger && !best) { best = f; await shot('stills-shayara8-green-and-red-ring'); }
    const s = await pg.evaluate(() => window.__SYB.st());
    if (!s || s.over || s.wover) break;
    await wait(120);
  }
  log('focus at the shot:', JSON.stringify(best));
  ok('stills: a moment with the green prey ring and the red danger ring both drawn', !!(best && best.prey && best.danger), JSON.stringify(best));
  for (let i = 0; i < 1600; i++) { const s = await pg.evaluate(() => window.__SYB.st()); if (!s || s.over) break; if (await pg.$('.b41-sumL .btns button, .u142 .u-cele')) break; await wait(150); }
  await wait(2400); await shot('stills-shayara8-win-panel');
  const end = await L.waitEnd(pg, wait, shot, 'stills-shayara8');
  const g = (await pg.evaluate(() => window.__ULAM_LAST)).result.grade;
  log(`stills shayara 8: ${g}, end ${end.kind}`);
  ok('stills: shayara 8 ends through the base\'s summary', end.kind === 'base', g);
  await L.answer(pg, wait, 'home'); await wait(800);
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
};
