// probe150 (build 150): the management layer over the stage page. Run:
//   node tools/probe138.cjs dist/temple3d.html OUT '#stage=1' tools/p150-screens.cjs
// the first act is ended (stars 3), its summary → home → closed: the walk; then the flags, "למה זה תקוע?" → "רד לעבודה", the home's
// bottom-left, the weekly chest, הצוות, כתב הכמויות, דירוגים, the four materials' card
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  for (let i = 0; i < 40; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'act' && await pg.evaluate(() => !!window.__N150)) break; await pg.mouse.click(450, 200); await wait(1500); }
  pg.evaluate(() => window.__T.game.h109._end({ stars: 3, q: 1 }));
  for (let i = 0; i < 60; i++) { const did = await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]'); if (b) { b.click(); return b.dataset.a; } return null; }); if (did === 'home') break; await wait(700); }
  await wait(1500); await pg.evaluate(() => window.__T.game.base141.ui.closeHome()); await wait(2000);
  log('flags', JSON.stringify(await pg.evaluate(() => window.__N150.flags.list.filter((f) => f.show).map((f) => f.id + ':' + f.state))));
  await pg.evaluate(() => window.__N150.flags.domino(new Map(window.__N150.flags.list.map((f) => [f.id, f.state === 'ready' ? 'free' : f.state])))); await wait(900); await shot('domino');
  log('domino', await pg.evaluate(() => [...document.querySelectorAll('.n150-dom div')].map((d) => d.textContent).join(' | ')));
  await pg.evaluate(() => window.__T.game.h109.X.hero.setPos(-240, 296, 0)); await wait(3500); await shot('walk-edge-chips');
  await pg.evaluate(() => window.__T.game.h109._hold([-262, -22, 306], [-291, -40, 334])); await wait(2500); await shot('flags-sw');
  await pg.evaluate(() => window.__T.game.h109._hold([66, -20, -410], [59, -30, -430])); await wait(2500); await shot('flag-quarry-ready');
  await pg.evaluate(() => window.__T.game.h109._hold(null)); await wait(800);
  await pg.evaluate(() => window.__N150.flags.openWhy('sw:wall')); await wait(900); await shot('why-swwall');
  await pg.evaluate(() => document.querySelector('.n150-why [data-a="go"]').click()); await wait(1500);
  for (let i = 0; i < 20; i++) { const s = await st(); if (s && (s.phase === 'act' || s.phase === 'film')) { log('go →', s.phase, s.mission); break; } await wait(700); }
  await wait(3000); await shot('after-go');
  // progress so the screens have content
  await pg.evaluate(() => { const g = window.__T.game, M = g.h109.M; g.score.add(3400, 'probe'); M.st.quarried += 4; M.st.blocks += 2; M.st.delivered += 2; M.st.regions.sw.rock = 1; M.st.opened = 1; M.st.regions.sw.pile = 1; M.st.regions.sw.courses = 2; });
  await wait(2500);
  if ((await st()).phase === 'act') { pg.evaluate(() => window.__T.game.h109._end({ stars: 2, q: 0.6 })); for (let i = 0; i < 60; i++) { const did = await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]'); if (b) { b.click(); return b.dataset.a; } return null; }); if (did === 'home') break; await wait(700); } }
  await pg.evaluate(() => window.__T.game.base141.openHome()); await wait(7000); await shot('home');
  await pg.evaluate(() => { const b = document.querySelector('.b41-purse [data-r="m-even"]'); b && b.click(); }); await wait(800); await shot('mats-card');
  await pg.evaluate(() => { const d = document.querySelector('.b41-dlg'); d && d.remove(); });
  await pg.evaluate(() => window.__T.game.base141.ui.screen('team')); await wait(1400); await shot('team');
  await pg.evaluate(() => document.querySelector('[data-a="tier"][data-k="0"]').click()); await wait(700); await shot('chest');
  for (let i = 0; i < 3; i++) { await pg.evaluate(() => { const b = document.querySelector('.n150-open .box'); b && b.click(); }); await wait(300); }
  await wait(400); await shot('chest-open'); await wait(2200); await shot('team-after');
  await pg.evaluate(() => document.querySelector('[data-a="tab"][data-k="give"]').click()); await wait(700); await shot('team-give');
  await pg.evaluate(() => window.__T.game.base141.ui.screen('kamut')); await wait(1200); await shot('kamut');
  await pg.evaluate(() => window.__T.game.base141.ui.screen('menu')); await wait(900);
  await pg.evaluate(() => document.querySelector('[data-a="tab"][data-k="rank"]').click()); await wait(800); await shot('menu-rank');
  await pg.evaluate(() => document.querySelector('.b41-scr [data-a="tab"][data-k="nat"]').click()); await wait(700); await shot('rank-nat');
  await pg.evaluate(() => document.querySelector('.b41-scr [data-a="tab"][data-k="rec"]').click()); await wait(700); await shot('rank-rec');
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed|hero.act/.test(e)).slice(0, 12)));
};
