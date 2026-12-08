// phase "stills" (build 148, rule-67 round 2): extra stills for the review at the robot's viewport (run at 640×360), after the 24 of
// phase "review": shayara's level card with the round-2 perfect goal (level 3: "בלי לאבד לב, ועם 36 נקודות לפחות, ועם ציד משולש", read
// from shayara/levels.js goalsOf), its "new"/intro card, a moment in play with the green prey ring (with its beam) AND the red danger
// ring both drawn, and the win panel of a perfect run (the noiseless bot holding out for the points + PXP_MARGIN).
const L = require('./p148-integ-lib.cjs');
const G = require('./p148-integ-games.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click, ok } = o;
  const N = 3, SL = await import('../src/game/ulam/shayara/levels.js'), want = SL.goalsOf(SL.LEVELS[N - 1]).perfect;
  await G.hooks(o);
  await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, 30));
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
  await wait(300);
  await pg.evaluate(() => { location.hash = '#shayara3'; }); await wait(2600);
  if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
  await shot(`stills-shayara${N}-level-card`);
  const side = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-side'); return e ? e.textContent.replace(/\s+/g, ' ') : ''; });
  ok(`stills: shayara ${N}'s card names its perfect: "${want}"`, side.includes(want.replace(/\s+/g, ' ')), side.slice(0, 160));   // (r4: the perfect goal is two lines)
  await click('.u142 .u-side [data-u=play]', 'play'); await wait(1300);
  await shot(`stills-shayara${N}-new-card-or-intro`);
  await L.startBot(pg, wait, 'shayara', { keep: 3 });
  // the moment: both rings drawn (the prey's beam when it can be had too)
  let best = null;
  for (let i = 0; i < 900; i++) {
    const f = await pg.evaluate(() => window.__SYB.focus());
    // both rings in the frame (the red one well inside it); the beam too when it can be had
    if (f && f.prey && f.danger && f.dangerOn && f.beam) { best = f; await shot(`stills-shayara${N}-green-beam-and-red-ring`); break; }
    if (f && f.prey && f.danger && f.dangerOn && f.preyOn && !best) { best = f; await shot(`stills-shayara${N}-green-and-red-ring`); }
    const s = await pg.evaluate(() => window.__SYB.st());
    if (!s || s.over || s.wover) break;
    await wait(120);
  }
  log('focus at the shot:', JSON.stringify(best));
  ok('stills: a moment with the green prey ring and the red danger ring both drawn', !!(best && best.prey && best.danger), JSON.stringify(best));
  for (let i = 0; i < 1600; i++) { const s = await pg.evaluate(() => window.__SYB.st()); if (!s || s.over) break; if (await pg.$('.b41-sumL .btns button, .u142 .u-cele')) break; await wait(150); }
  await wait(2400); await shot(`stills-shayara${N}-win-panel`);
  const end = await L.waitEnd(pg, wait, shot, `stills-shayara${N}`);
  const g = (await pg.evaluate(() => window.__ULAM_LAST)).result.grade;
  log(`stills shayara ${N}: ${g}, end ${end.kind}`);
  ok(`stills: shayara ${N} ends perfect through the base's summary`, end.kind === 'base' && g === 'perfect', g);
  await L.answer(pg, wait, 'home'); await wait(800);
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
};
