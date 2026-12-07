// probe156 (build 156): management wave 4 on stage 6's page (waves 3–4 forced open: #w156-open). Run:
//   INIT='window.__MG_AUTO=true' node tools/probe138.cjs dist/temple3d.html OUT '#stage=6#w156-open#norest155' tools/p156-wave4.cjs
// orders → a cedar letter with the recurring toggle → seal → the raft at Jaffa → the inspection (auto) → the store (kiln, rope-walk) →
// the bill of materials + an addition → the sea messenger's card → the rope gate on Nikanor's sea doors → the rope-walk → back.
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  for (let i = 0; i < 60; i++) { const ok = await pg.evaluate(() => !!window.__N156); if (ok) break; await wait(1000); }
  const endAct = async (stars) => {
    pg.evaluate((s) => window.__T.game.h109._end({ stars: s, q: s / 3 }), stars);
    for (let i = 0; i < 60; i++) { const did = await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-dlg [data-a="pick"]') || q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]'); if (b) { b.click(); return b.dataset.a; } return null; }); if (did === 'home') break; await wait(700); }
    await wait(1500); await pg.evaluate(() => window.__T.game.base141.ui.closeHome()); await wait(1500);
  };
  const walk = async () => { for (let i = 0; i < 30; i++) { await unmodal(); const ph = await pg.evaluate(() => window.__T.game.h109.phase()); if (ph === 'walk') return true; if (ph === 'act') await endAct(2); await wait(1500); } return false; };
  const busyWait = async () => { for (let i = 0; i < 30; i++) { const b = await pg.evaluate(() => document.body.classList.contains('n155-busy')); if (!b) break; await wait(1000); } };
  log('walk', await walk());
  await wait(3000);
  log('open', JSON.stringify(await pg.evaluate(() => window.__N156.W4.open())), 'rope', JSON.stringify(await pg.evaluate(() => window.__N156.W4.status('chevel'))));
  await shot('walk-bars');
  await pg.evaluate(() => { window.__N155.W3.n.fund = 30; document.querySelector('.n155-dock [data-k="orders"]').click(); }); await wait(900); await shot('orders');
  await pg.evaluate(() => window.__N155.side('letter', 'tzor:big')); await wait(700); await shot('letter-rec-off');
  await pg.evaluate(() => document.querySelector('[data-s="rec156"]').click()); await wait(600); await shot('letter-rec-on');
  await pg.evaluate(() => { const b = document.querySelector('.n155-seal'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await wait(1500);
  await wait(1500); log('rec', JSON.stringify(await pg.evaluate(() => ({ rec: window.__N156.W4.n.rec, arm: window.__N156.W4.n.recArm }))));
  await shot('orders-rec');
  // the raft reaches Jaffa
  await pg.evaluate(() => { const s = window.__N155.W3.n.ships.find((x) => !x.in); s.t -= 0.78 * s.min * 60000; window.__N155.side('orders'); }); await wait(1500); await shot('orders-yafo');
  await pg.evaluate(() => window.__N155.closeSide()); await wait(1500); await shot('yafo-chip');
  log('chip', await pg.evaluate(() => window.__N156.chip()));
  await pg.evaluate(() => document.querySelector('.n156-chip').click()); await wait(2500); await shot('yafo-game');
  await busyWait(); await wait(1500); await shot('after-yafo');
  log('yafo', JSON.stringify(await pg.evaluate(() => ({ y: window.__N156.W4.n.yafo, n: window.__N155.W3.n.ships.map((x) => x.n) }))));
  // the store: kiln, rope-walk
  await pg.evaluate(() => { const n = window.__T.game.state.n150; n.store.even.have = Math.max(n.store.even.have, 9); window.__N155.side('store'); }); await wait(900); await shot('store');
  await pg.evaluate(() => { const b = document.querySelector('[data-s="burn156"]'); b && b.click(); }); await wait(900); await shot('store-kiln');
  log('kiln', JSON.stringify(await pg.evaluate(() => window.__N156.W4.n.kiln)));
  // the bill
  await pg.evaluate(() => window.__N155.side('boq')); await wait(800); await shot('boq');
  await pg.evaluate(() => document.querySelector('[data-s="add156"][data-k="chevel"]').click()); await wait(600);
  await pg.evaluate(() => { document.querySelector('[data-s="addn"][data-k="1"]').click(); }); await wait(300);
  await pg.evaluate(() => { document.querySelector('[data-s="addwhy"]').click(); }); await wait(300); await shot('add-form');
  await pg.evaluate(() => document.querySelector('[data-s="addok"]').click()); await wait(1200); await shot('boq-v2');
  log('adds', JSON.stringify(await pg.evaluate(() => window.__N156.W4.n.adds)), 'ver', await pg.evaluate(() => window.__N156.W4.version()));
  // the library: local suppliers
  await pg.evaluate(() => window.__N155.side('lib')); await wait(800); await shot('lib');
  await pg.evaluate(() => window.__N155.side('local', 'chevel')); await wait(700); await shot('local-letter');
  await pg.evaluate(() => window.__N155.closeSide()); await wait(800);
  // the sea messenger
  await pg.evaluate(() => window.__N156.tryMessenger(true)); await wait(4500); await shot('sea-card');
  log('sea', JSON.stringify(await pg.evaluate(() => window.__N156.W4.current() && window.__N156.W4.current().id)));
  await pg.evaluate(() => { const b = document.querySelector('.n154-msg button[data-i="0"]'); b && b.click(); }); await wait(1500); await shot('sea-answered');
  // the rope gate on the sea doors
  await pg.evaluate(() => { const n = window.__T.game.state.n150; n.store.chevel.have = 0; n.store.chevel.held = {}; window.__N156.W4.n.held = null; window.__N156.W4.n.local = []; }); await wait(1500);
  await shot('rope-need-chip');
  await pg.evaluate(() => { try { window.__T.game.h109.goTo(); } catch (e) { /* */ } }); await wait(6000);
  await shot('rope-gate');
  log('gate', await pg.evaluate(() => { const h = document.querySelector('.n156-gate h3'); return h && h.textContent; }));
  await pg.evaluate(() => { const b = document.querySelector('.n156-gate [data-g="rope"]'); b && b.click(); }); await wait(2500); await shot('rope-game');
  await busyWait(); await wait(1500); await shot('after-rope');
  log('rope after', JSON.stringify(await pg.evaluate(() => window.__N156.W4.status('chevel'))));
  await wait(5000);
  log('phase', await pg.evaluate(() => window.__T.game.h109.phase()), JSON.stringify(await st()).slice(0, 160));
  log('errors', errs.filter((e) => !/favicon|WebGL|GPU|Autoplay|AudioContext/.test(e)).slice(0, 12).join(' || '));
};
