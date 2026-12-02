// phase "prize" (build 143): (1) a game prize of a wave-2 game through the base: kela's lifetime crowns are put at 245 (robot
// preparation, said so in the log), then a real kela run (level 2, the bot, "רגיל" or better pays ≥ 8) crosses 250 → its pin
// 'ulam-pin-kela' is a NEW catalog id of build 143: BASE.grantItem must take it (G.b141.own), not G.ulam.owed; the summary's prize
// row and the base's unlock ceremony. (2) the red dot, the tags, the catalog of 16, the direct links #kela3 · #migdal12 · #daily2.
const L = require('./p143-integ-lib.cjs');
const PL = require('./p143-integ-play.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  const ok = (name, c, d = '') => { o.results.push({ name, ok: !!c }); log(`${name}: ${c ? 'OK' : 'FAIL'} ${d}`); };
  await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, 12));
  await PL.hooks(o);
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
  const prep = await pg.evaluate(() => { const u = window.__ULAM.state(); const was = u.crowns.kela | 0; u.crowns.kela = 245; window.__T.game.save && window.__T.game.save(); return { was, owed: u.owed.length, own: !!(window.__T.game.state.b141 && window.__T.game.state.b141.own['ulam-pin-kela']) }; });
  log(`prize prep: kela crowns ${prep.was} → 245 (robot preparation); pin owned before: ${prep.own}; owed ${prep.owed}`);
  await pg.evaluate(() => { location.hash = '#kela2'; }); await wait(2500);
  await shot('prize-kela-screen');
  await click('.u142 .u-side [data-u=play]', 'play');
  const s0 = await L.snap(pg);
  await PL.kela(o, 'prize-kela-l2', { shots: false });
  // the summary: watch for the prize row and the ceremony
  let prizeRow = '', cer = false;
  for (let i = 0; i < 300; i++) {
    const t = await pg.evaluate(() => { const e = document.querySelector('.b41-sumL'); return e ? e.textContent : ''; });
    if (/סיכת|סיכה|פרס/.test(t) && !prizeRow) prizeRow = (t.match(/[^\n]{0,30}(סיכת|סיכה)[^\n]{0,40}/) || [''])[0].replace(/\s+/g, ' ');
    if (await pg.$('.b41-sumL .b41-cer')) { if (!cer) { cer = true; await wait(500); await shot('prize-base-ceremony'); } }
    if (await pg.$('.b41-sumL .btns button')) break;
    await wait(150);
  }
  const end = await L.waitEnd(pg, wait, shot, 'prize-kela-l2');
  const last = await pg.evaluate(() => window.__ULAM_LAST), s1 = await L.snap(pg);
  const c = L.compare(s0, s1, last.rc, { game: 'kela', level: '2', grade: last.result.grade });
  log(`prize kela l2: grade ${last.result.grade}, crowns 245→${s1.u.crowns.kela}, prizes ${JSON.stringify(((last.rc.crown || {}).prizes || []).map((p) => p.id))}, own ulam-pin-kela ${!!(s1.own && s1.own['ulam-pin-kela'])}, owed ${JSON.stringify(s1.u.owed)}, summary row "${prizeRow}", ceremony ${cer}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
  o.results.push({ name: 'prize kela MODEL (incl. the pin in G.b141.own, not owed)', ok: c.ok });
  ok('prize: ulam-pin-kela handed to the base (own), not owed; the summary names it', !!(s1.own && s1.own['ulam-pin-kela']) && !s1.u.owed.some((x) => x.id === 'ulam-pin-kela') && !!prizeRow, prizeRow);
  await L.answer(pg, wait, 'home'); await wait(1200);
  // the base's collection shows it (its badges tab lists the hall's prizes)
  // (2) tags, red dot, catalog
  await shot('prize-hall-after');
  const tags = await pg.evaluate(() => Object.fromEntries([...document.querySelectorAll('.u142 .u-cards .u-card')].map((c) => [c.dataset.g, { tags: [...c.querySelectorAll('.u-tag')].map((t) => t.textContent.trim()), dot: !!c.querySelector(':scope > .u-dot'), locked: c.classList.contains('locked') }])));
  log('cards:', JSON.stringify(tags));
  const u = await o.U();
  ok('tags: kela without "חדש" (played), daily "חדש היום!" + red dot (today not ★★★)', !tags.kela.tags.includes('חדש') && tags.daily.tags.includes('חדש היום!') && tags.daily.dot && !(u.best.daily || {})['d' + u.day]);
  await click('.u142 [data-u=all]', 'catalog'); await wait(900); await shot('prize-catalog');
  const cat = await pg.evaluate(() => ({ n: document.querySelectorAll('.u142 .u-tile').length, sub: (document.querySelector('.u142 .u-cat small') || {}).textContent, built: [...document.querySelectorAll('.u142 .u-tile')].filter((t) => !/בקרוב/.test(t.textContent)).length }));
  ok('catalog: 16 tiles, 7 built, "7 באולם · 9 בבניות הבאות"', cat.n === 16 && cat.sub === '7 באולם · 9 בבניות הבאות', JSON.stringify(cat));
  await click('.u142 .u-cat [data-u=back]', 'back'); await wait(500);
  await pg.evaluate(() => window.__ULAM.close()); await wait(1500);
  const wdot = await pg.evaluate(() => { const w = document.querySelector('.u142w'); const d = w && w.querySelector('.u-wdot'); return { shown: w && !w.hidden, dot: d && !d.hidden }; });
  ok('the world\'s "משחקים" button carries the red dot (today\'s challenge not ★★★)', !wdot.shown || wdot.dot, JSON.stringify(wdot));
  // the direct links
  for (const [h, sel, want] of [['#kela3', 'g-kela', 'lv-3'], ['#migdal12', 'g-migdal', 'lv-12']]) {
    await pg.evaluate((h) => { location.hash = h; }, h); await wait(2600);
    const r = await pg.evaluate((sel) => ({ scr: !!document.querySelector('.u142 .u-game.' + sel), lv: (document.querySelector('.u142 .u-lv.sel') || {}).dataset?.u }), sel);
    await shot('link-' + h.slice(1));
    ok(`link ${h}: the game's screen with ${want} chosen (opens even when locked)`, r.scr && r.lv === want, JSON.stringify(r));
    await pg.evaluate(() => window.__ULAM.close()); await wait(600);
  }
  await pg.evaluate(() => { location.hash = '#daily2'; }); await wait(2600);
  const dl = await pg.evaluate(() => ({ scr: !!document.querySelector('.u142 .u-game.g-daily .d-scr'), play2: !!document.querySelector('[data-u=daily-play-1]'), focus: !!document.querySelector('.d-step.focus') }));
  await shot('link-daily2');
  ok('link #daily2: today\'s screen, step 2 in focus and playable', dl.scr && dl.play2 && dl.focus, JSON.stringify(dl));
  await pg.evaluate(() => window.__ULAM.close()); await wait(600);
};
