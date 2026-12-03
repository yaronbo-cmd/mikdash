// phase "screens" (build 148, spec gal-3 §6.2 "מסך קטן"): at this viewport (run it at 640×360 and at 844×390) — the hall (both ends),
// the catalog, and for each new game: its screen, its "new" card, the game in play (shir 9: the lanes, the strings and the board;
// regel 4: the goal board, the marks over obstacles; shayara 9: the minimap, the tags, the edge arrow), its pause menu; every visible
// button ≥ 44 CSS px and none off screen; out from the pause menu leaves no trace but the "new" cards seen and the prefs (regel's
// buttons mode turned on from its pause menu → G.ulam.prefs.regelButtons, kept on a quit, §1.2).
const L = require('./p148-integ-lib.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click, ok } = o;
  const vp = pg.viewportSize(), tag = `${vp.width}x${vp.height}`;
  const audit = (scope) => pg.evaluate((scope) => {
    const W = innerWidth, H = innerHeight, small = [], off = [];
    for (const b of document.querySelectorAll(scope + ' button')) {
      if (!b.offsetParent || b.disabled) continue; const r = b.getBoundingClientRect(); if (!r.width) continue;
      if (b.closest('.u-cards,.u-lvs,.u-lvgrid,.u-tiles,.u-levels')) { if (r.right < 0 || r.left > W || r.bottom < 0 || r.top > H) continue; }
      if (r.width < 43.5 || r.height < 43.5) small.push(`${b.dataset.u || b.dataset.a || b.className.split(' ')[0]} ${Math.round(r.width)}×${Math.round(r.height)}`);
      if ((r.left < -0.5 || r.right > W + 0.5 || r.top < -0.5 || r.bottom > H + 0.5) && !b.closest('.u-cards,.u-lvs,.u-lvgrid,.u-tiles,.u-levels,[class*=scroll]')) off.push(b.dataset.u || b.dataset.a || b.className.split(' ')[0]);
    }
    return { small, off };
  }, scope);
  const check = async (what, scope = '.u142') => { const a = await audit(scope); ok(`${tag} ${what}: buttons ≥ 44, none off screen`, !a.small.length && !a.off.length, JSON.stringify(a)); };
  await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, 26));
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
  await pg.evaluate(() => { window.__ULAM.open(); }); await pg.waitForSelector('.u142 .u-hall'); await wait(1500);
  if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
  await shot(`screens-${tag}-hall`); await check('hall');
  await pg.evaluate(() => { const r = document.querySelector('.u142 .u-cards'); r.scrollBy({ left: -2000 }); }); await wait(900); await shot(`screens-${tag}-hall-mid`);
  await pg.evaluate(() => { const r = document.querySelector('.u142 .u-cards'); r.scrollBy({ left: -4000 }); }); await wait(900); await shot(`screens-${tag}-hall-end`);
  await click('.u142 [data-u=all]', 'catalog'); await wait(900); await shot(`screens-${tag}-catalog`); await check('catalog');
  await click('.u142 .u-cat [data-u=back]'); await wait(500);
  await pg.evaluate(() => window.__ULAM.close()); await wait(400);
  const spec = { shir: { lv: 9, opts: { verses: 3 } }, regel: { lv: 4, opts: { mode: 'perfect' } }, shayara: { lv: 9, opts: { keep: 3 } } };
  for (const game of ['shir', 'regel', 'shayara']) {
    const { lv, opts } = spec[game];
    const q0 = await L.snap(pg);
    await pg.evaluate((h) => { location.hash = h; }, `#${game}${lv}`); await wait(2600);
    await shot(`screens-${tag}-${game}-screen`); await check(`${game} screen`);
    await click('.u142 .u-side [data-u=play]', 'play'); await wait(1200);
    // the "new" card (regel / shayara in their own overlay; shir's cards in its intro)
    await shot(`screens-${tag}-${game}${lv}-card`);
    await check(`${game} card`, '.u142-run');
    await L.startBot(pg, wait, game, opts);
    await wait(game === 'shir' ? 5000 : 3500); await shot(`screens-${tag}-${game}${lv}-play`);
    await wait(2500); await shot(`screens-${tag}-${game}${lv}-play2`);
    const pz = await pg.evaluate(() => { const b = document.querySelector('.u142-run button[aria-label="השהיה"]'); if (!b || !b.offsetParent) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; });
    ok(`${tag} ${game} pause button ≥ 44`, pz && pz.w >= 44 && pz.h >= 44, pz ? `${Math.round(pz.w)}×${Math.round(pz.h)}` : 'none');
    if (pz) { await pg.mouse.click(pz.x, pz.y); await wait(500); }
    await shot(`screens-${tag}-${game}-pause`); await check(`${game} pause menu`, '.u142-run');
    if (game === 'regel') {   // the buttons mode, from the pause menu (a pref kept even on a quit)
      const b = await pg.$('.u142-run [data-a=buttons]');
      if (b) { await b.click(); await wait(400); await shot(`screens-${tag}-regel-buttons-mode`); }
      if (!(await pg.$('.u142-run [data-a=quit]'))) { const p2 = await pg.$('.u142-run button[aria-label="השהיה"]'); if (p2) { await p2.click(); await wait(400); } }
      await check('regel with buttons (paused)', '.u142-run');
    }
    await pg.evaluate((g) => { const f = { shir: '__SHB', regel: '__RGB', shayara: '__SYB' }[g]; window[f].stop(); }, game);
    const qb = await pg.$('.u142-run [data-a=quit]');
    if (qb) await qb.click();
    await wait(1500);
    const q1 = await L.snap(pg);
    const strip = (u) => { const x = { ...u }; delete x.seen; delete x.prefs; return JSON.stringify(x); };
    ok(`${tag} ${game}: out from the pause menu: back on the game's screen, nothing paid or saved but seen / prefs`, !!(await pg.$(`.u142 .u-game.g-${game}`)) && strip(q0.u) === strip(q1.u) && q0.score === q1.score);
    log(`${game}: seen now ${JSON.stringify(q1.u.seen.filter((x) => x.startsWith(game + ':')))}; prefs ${JSON.stringify(q1.u.prefs)}`);
    if (game === 'regel') ok(`${tag} regel: the buttons mode kept in G.ulam.prefs after a quit`, q1.u.prefs.regelButtons === true, JSON.stringify(q1.u.prefs));
    if (game === 'regel') ok(`${tag} regel 4: the "roll" card seen (regel:roll in G.ulam.seen)`, q1.u.seen.includes('regel:roll'));
    if (game === 'shayara') ok(`${tag} shayara 9: its cards seen (shayara:boost, shayara:H)`, q1.u.seen.includes('shayara:boost') && q1.u.seen.includes('shayara:H'), JSON.stringify(q1.u.seen));
    await pg.evaluate(() => window.__ULAM.close()); await wait(400);
  }
};
