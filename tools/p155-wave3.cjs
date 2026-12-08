// probe155 (build 155): management wave 3 on stage 5's page (the wave forced open: #w155-open). Run:
//   INIT='window.__MG_AUTO=true' node tools/probe138.cjs dist/temple3d.html OUT '#stage=5#w155-open#norest155' tools/p155-wave3.cjs
// the four icons → the orders scroll → the suppliers' library → a letter → the wax seal (long press) → the shipments map → the store and
// the merchant → the cedar gate on the gallery (no beams) → the rafts by hand → back to the work → a shipment arrives (its clock moved).
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  for (let i = 0; i < 60; i++) { const ok = await pg.evaluate(() => !!window.__N155); if (ok) break; await wait(1000); }
  const endAct = async (stars) => {
    pg.evaluate((s) => window.__T.game.h109._end({ stars: s, q: s / 3 }), stars);
    for (let i = 0; i < 60; i++) { const did = await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-dlg [data-a="pick"]') || q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]'); if (b) { b.click(); return b.dataset.a; } return null; }); if (did === 'home') break; await wait(700); }
    await wait(1500); await pg.evaluate(() => window.__T.game.base141.ui.closeHome()); await wait(1500);
  };
  const walk = async () => { for (let i = 0; i < 30; i++) { await unmodal(); const ph = await pg.evaluate(() => window.__T.game.h109.phase()); if (ph === 'walk') return true; if (ph === 'act') await endAct(2); await wait(1500); } return false; };
  log('walk', await walk());
  await wait(2500);
  log('open', JSON.stringify(await pg.evaluate(() => window.__N155.W3.open())), 'status', JSON.stringify(await pg.evaluate(() => { const s = window.__N155.W3.status(); return { fund: s.fund, free: s.free, way: s.way }; })));
  log('dock', await pg.evaluate(() => window.__N155.dock()));
  await shot('walk-dock');
  await pg.evaluate(() => document.querySelector('.n155-dock [data-k="orders"]').click()); await wait(900); await shot('orders');
  await pg.evaluate(() => document.querySelector('.n155-side h2[data-s="lib"]').click()); await wait(700); await shot('library');
  await pg.evaluate(() => document.querySelector('.n155-side [data-s="letter"]').click()); await wait(700); await shot('letter');
  await pg.evaluate(() => { const b = document.querySelector('.n155-seal'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await wait(500); await shot('seal-holding');
  await wait(900); await shot('seal-signed');
  log('signed', JSON.stringify(await pg.evaluate(() => { const s = window.__N155.W3.status(); return { fund: s.fund, ships: s.ships.length, way: s.way }; })));
  await wait(1500); await shot('orders-ship');
  await pg.evaluate(() => window.__N155.openMap()); await wait(1200); await shot('map');
  await pg.evaluate(() => { const p = document.querySelector('.n155-map [data-p="yafo"] circle'); p.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await wait(700); await shot('map-yafo');
  await pg.evaluate(() => window.__N155.closeMap()); await wait(600);
  await pg.evaluate(() => { const n = window.__T.game.state.n150; n.store.even.have = Math.max(n.store.even.have, 7); window.__N155.side('store'); }); await wait(900); await shot('store-merchant');
  await pg.evaluate(() => { const b = document.querySelector('.n155-side [data-s="sell"][data-k="1"]'); b && b.click(); }); await wait(900); await shot('store-sold');
  log('fund after sale', await pg.evaluate(() => window.__N155.W3.status().fund));
  await pg.evaluate(() => window.__N155.closeSide()); await wait(800);
  // the cedar gate: no beams in the store
  await pg.evaluate(() => { const n = window.__T.game.state.n150; n.store.erez.have = 0; n.store.erez.held = {}; window.__N155.W3.n.held = null; }); await wait(1200);
  await shot('need-hint');
  log('need hint', await pg.evaluate(() => window.__N155.need()));
  await pg.evaluate(() => { try { window.__T.game.h109.goTo(); } catch (e) { /* */ } }); await wait(6000);
  await shot('gate-card');
  log('gate card', await pg.evaluate(() => !!document.querySelector('.n150-why h3') && document.querySelector('.n150-why h3').textContent));
  await pg.evaluate(() => { const b = document.querySelector('.n150-why [data-g="r"]'); b && b.click(); }); await wait(2500); await shot('rafts');
  for (let i = 0; i < 20; i++) { const b = await pg.evaluate(() => document.body.classList.contains('n155-busy')); if (!b) break; await wait(1000); }
  await wait(1200); await shot('after-rafts');
  log('cedar after rafts', await pg.evaluate(() => window.__N155.W3.status().free), 'rafts', await pg.evaluate(() => window.__N155.W3.n.rafts));
  await wait(4000);
  log('phase after back', await pg.evaluate(() => window.__T.game.h109.phase()), JSON.stringify(await st()).slice(0, 200));
  for (let i = 0; i < 10; i++) { const a = await pg.evaluate(() => !!window.__T.game.h109.act()); if (a) break; await pg.evaluate(() => { try { window.__T.game.h109.goTo(); } catch (e) { /* */ } }); await wait(2500); }
  log('held', JSON.stringify(await pg.evaluate(() => window.__N155.W3.n.held)));
  await shot('act-gallery');
  await endAct(2);
  log('after work', JSON.stringify(await pg.evaluate(() => { const s = window.__N155.W3.status(); return { free: s.free, fund: s.fund, works: window.__N155.W3.n.works }; })));
  // a shipment's clock done
  await walk();
  await pg.evaluate(() => { for (const s of window.__N155.W3.n.ships) s.t -= 16 * 60000; }); await wait(2500); await shot('arrival');
  log('after arrival', JSON.stringify(await pg.evaluate(() => { const s = window.__N155.W3.status(); return { free: s.free, way: s.way, ships: s.ships.length }; })));
  await wait(3000); await shot('carriers');
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed|hero.act/.test(e)).slice(0, 12)));
};
