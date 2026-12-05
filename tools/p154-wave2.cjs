// probe154 (build 154): management wave 2 on stage 3's page (stages 1–2 built by the crews, so the wave is open). Run:
//   node tools/probe138.cjs dist/temple3d.html OUT '#stage=3' tools/p154-wave2.cjs
// the crews screen → fund 4 workers at the quarry → the pill and the workers in the world → a messenger → an answer → a finished work:
// the shift's stones land in the hill's store and the crew goes home.
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  const endAct = async (stars) => {
    pg.evaluate((s) => window.__T.game.h109._end({ stars: s, q: s / 3 }), stars);
    for (let i = 0; i < 60; i++) { const did = await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-dlg [data-a="pick"]') || q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]'); if (b) { b.click(); return b.dataset.a; } return null; }); if (did === 'home') break; await wait(700); }
    await wait(1500); await pg.evaluate(() => window.__T.game.base141.ui.closeHome()); await wait(1500);
  };
  const toAct = async () => { for (let i = 0; i < 40; i++) { await unmodal(); const r = await pg.evaluate(() => { const H = window.__T.game.h109; if (!H) return false; if (H.act()) return true; if (H.phase() === 'walk') { try { H.goTo(); } catch (e) { /* */ } } return false; }); if (r) return true; await wait(2000); } return false; };
  log('act1', await toAct());
  log('open', JSON.stringify(await pg.evaluate(() => window.__N154.W.open())));
  await endAct(3);
  log('works', await pg.evaluate(() => window.__N154.W.n.works), 'phase', (await st()).phase);
  await pg.evaluate(() => { const g = window.__T.game; g.state.b141.grants = (g.state.b141.grants | 0) + 30; });
  for (let i = 0; i < 6; i++) { await pg.evaluate(() => { const b = document.querySelector('[data-a="pick"]'); b && b.click(); const c = document.querySelector('.b41-cer [data-a="skip"]'); c && c.click(); }); await wait(800); }
  await pg.evaluate(() => window.__T.game.base141.openHome()); await wait(5000); await shot('home-crews-button');
  await pg.evaluate(() => window.__T.game.base141.ui.screen('crews')); await wait(1200); await shot('crews-screen');
  await pg.evaluate(() => document.querySelector('.b41-scr [data-a="size"][data-k="4"]').click()); await wait(500);
  await pg.evaluate(() => document.querySelector('.b41-scr [data-a="fund"]').click()); await wait(1200); await shot('crews-funded');
  log('shift', JSON.stringify(await pg.evaluate(() => window.__N154.W.n.shift)), 'help', await pg.evaluate(() => window.__N154.W.n.help));
  await pg.evaluate(() => window.__T.game.base141.ui.closeHome()); await wait(2500); await shot('walk-pill');
  await pg.evaluate(() => window.__T.game.h109._hold([75, -14, -395], [59, -22, -425])); await wait(3500); await shot('crew-at-quarry');
  await pg.evaluate(() => window.__T.game.h109._hold(null)); await wait(1500);
  for (let i = 0; i < 20; i++) { const ph = await pg.evaluate(() => window.__T.game.h109.phase()); if (ph === 'walk') break; if (ph === 'act') await endAct(2); await wait(1500); }
  await pg.evaluate(() => { const W = window.__N154.W; W.n.lastWork = -1; window.__N154.tryMessenger(true); }); await wait(4200); await shot('messenger-card');
  log('event', await pg.evaluate(() => { const c = window.__N154.W.current(); return c ? c.id + ' ' + c.kind : 'none'; }));
  await pg.evaluate(() => { const b = document.querySelector('.n154-msg button[data-i="0"]'); b && b.click(); }); await wait(700); await shot('answer-toast');
  log('stones after answer', await pg.evaluate(() => window.__N154.stones()));
  log('act2', await toAct());
  await endAct(2); await wait(4500); await shot('after-work-landed');
  log('stones after work', await pg.evaluate(() => window.__N154.stones()), 'shift', JSON.stringify(await pg.evaluate(() => window.__N154.W.n.shift)));
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed|hero.act/.test(e)).slice(0, 12)));
};
