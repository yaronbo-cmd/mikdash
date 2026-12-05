// probe155 gate (build 155): stage 5's gallery with no cedar → the hint → the gate card → the rafts by hand → back to the gallery → the work
// uses 2 beams → a shipment arrives. Run:
//   INIT='window.__MG_AUTO=true' node tools/probe138.cjs dist/temple3d.html OUT '#stage=5#w155-open#norest155' tools/p155-gate.cjs
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  for (let i = 0; i < 60; i++) { const ok = await pg.evaluate(() => !!window.__N155); if (ok) break; await wait(1000); }
  const endAct = async (stars) => {
    pg.evaluate((s) => window.__T.game.h109._end({ stars: s, q: s / 3 }), stars);
    for (let i = 0; i < 60; i++) { const did = await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-dlg [data-a="pick"]') || q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]'); if (b) { b.click(); return b.dataset.a; } return null; }); if (did === 'home') break; await wait(700); }
    await wait(1500); await pg.evaluate(() => window.__T.game.base141.ui.closeHome()); await wait(1500);
  };
  const walk = async () => { for (let i = 0; i < 30; i++) { await unmodal(); const ph = await pg.evaluate(() => window.__T.game.h109.phase()); if (ph === 'walk') return true; if (ph === 'act') await endAct(2); await wait(1500); } return false; };
  log('walk', await walk()); await wait(2500);
  await pg.evaluate(() => { window.__N155.W3.opening(); const n = window.__T.game.state.n150; n.store.erez.have = 0; n.store.erez.held = {}; window.__N155.W3.n.held = null; });
  await pg.evaluate(() => window.__N155.side('lib')); await wait(800);
  log('hd', await pg.evaluate(() => [...document.querySelectorAll('.n155-side .hd > *')].map((e) => { const r = e.getBoundingClientRect(); return e.tagName + ' ' + Math.round(r.x) + ',' + Math.round(r.y) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + getComputedStyle(e).display + ' ' + getComputedStyle(e).visibility; }).join(' | ')));
  await shot('lib-head');
  await pg.evaluate(() => window.__N155.closeSide()); await wait(500);
  await pg.evaluate(() => window.__N155.openMap()); await wait(1200); await shot('map');
  await pg.evaluate(() => window.__N155.closeMap()); await wait(500);
  await pg.evaluate(() => window.__T.game.h109.goKind('gallery')); await wait(7000);
  await shot('gate-or-hint');
  log('phase', await pg.evaluate(() => window.__T.game.h109.phase()), 'need', await pg.evaluate(() => window.__N155.need()), 'card', await pg.evaluate(() => { const h = document.querySelector('.n150-why h3'); return h ? h.textContent : null; }));
  if (!(await pg.evaluate(() => !!document.querySelector('.n155-gate [data-g="r"]')))) { await pg.evaluate(() => window.__T.game.h109.goKind('gallery')); await wait(6000); await shot('gate-2'); }
  log('card2', await pg.evaluate(() => { const h = document.querySelector('.n150-why h3'); return h ? h.textContent : null; }));
  // (the rafts' autopilot in a test harness waits for its cap: the probe plays it as a ★★★ run instead — the sheet itself is checked in tools/p155-rafts.cjs)
  await pg.evaluate(() => { const real = window.__BH_PARTS.minigames.runMinigame; window.__BH_PARTS.minigames.runMinigame = (k, c) => (k === 'rafts' ? new Promise((r) => { real(k, { ...c, demo: true }); setTimeout(() => { document.querySelectorAll('.fx-mg').forEach((e) => e.remove()); r({ ok: true, quality: 0.95, stars: 3, tier: 3 }); }, 2500); }) : real(k, c)); });
  log('dbg before', JSON.stringify(await pg.evaluate(() => window.__N155.dbg())), 'whys', await pg.evaluate(() => [...document.querySelectorAll('.n150-why')].map((e) => e.className + ':' + (e.querySelector('h3') || {}).textContent).join(' | ')));
  await pg.evaluate(() => { const b = document.querySelector('.n155-gate [data-g="r"]'); b && b.click(); });
  for (let i = 0; i < 6; i++) { await wait(700); log('dbg', JSON.stringify(await pg.evaluate(() => window.__N155.dbg()))); } await wait(1500); await shot('rafts');
  for (let i = 0; i < 25; i++) { const b = await pg.evaluate(() => document.body.classList.contains('n155-busy')); if (!b) break; await wait(1000); }
  await wait(1500); await shot('after-rafts');
  log('cedar', await pg.evaluate(() => window.__N155.W3.status().free), 'rafts', await pg.evaluate(() => window.__N155.W3.n.rafts));
  for (let i = 0; i < 12; i++) { const a = await pg.evaluate(() => { const H = window.__T.game.h109; return H.phase() === 'act' ? (H.state().mission || 'act') : null; }); if (a) { log('act', a); break; } await wait(1500); }
  log('held', JSON.stringify(await pg.evaluate(() => window.__N155.W3.n.held)));
  await shot('act');
  await endAct(2);
  log('after work', JSON.stringify(await pg.evaluate(() => { const s = window.__N155.W3.status(); return { free: s.free, fund: s.fund, works: window.__N155.W3.n.works }; })));
  await walk();
  await pg.evaluate(() => { const W = window.__N155.W3; W.n.fund += 10; W.sign('t1', 'tzidon', 'raft'); for (const s of W.n.ships) s.t -= 16 * 60000; }); await wait(2600); await shot('arrival');
  await wait(2500); await shot('carriers');
  log('after arrival', JSON.stringify(await pg.evaluate(() => { const s = window.__N155.W3.status(); return { free: s.free, way: s.way }; })));
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed|hero.act/.test(e)).slice(0, 12)));
};
