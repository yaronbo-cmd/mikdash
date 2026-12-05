// probe156-rec (build 156): the recurring contract in the browser: seal with 🔁 on, poll until the loop marks it, then the orders + BoQ text.
//   INIT='window.__MG_AUTO=true' node tools/probe138.cjs dist/temple3d.html OUT '#stage=6#w156-open#norest155' tools/p156-rec.cjs
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 90; i++) { const ok = await pg.evaluate(() => !!window.__N156); if (ok) break; await wait(1000); }
  pg.on('console', (m) => { if (/n156|n155/.test(m.text())) log('console', m.text()); });
  for (let i = 0; i < 90; i++) { await unmodal(); const ok = await pg.evaluate(() => !!document.querySelector('.n155-dock [data-k="orders"]')); if (ok) break; await wait(1500); }
  await pg.evaluate(() => { window.__N155.W3.n.fund = 30; document.querySelector('.n155-dock [data-k="orders"]').click(); }); await wait(900);
  await pg.evaluate(() => window.__N155.side('letter', 'tzor:big')); await wait(700);
  log('seal?', await pg.evaluate(() => !!document.querySelector('.n155-seal')), await pg.evaluate(() => (document.querySelector('.n155-sealw')||{}).textContent));
  await pg.evaluate(() => document.querySelector('[data-s="rec156"]').click()); await wait(600);
  log('arm', JSON.stringify(await pg.evaluate(() => window.__N156.W4.n.recArm)));
  await pg.evaluate(() => { const b = document.querySelector('.n155-seal'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await wait(2500);
  for (let k = 0; k < 10; k++) { log('poll', k, JSON.stringify(await pg.evaluate(() => ({ rec: window.__N156.W4.n.rec, seen: window.__N155.W3.n.ships.map((x) => x.recSeen) })))); await wait(2000); }
  await pg.evaluate(() => window.__N155.side('orders')); await wait(1500);
  log('orders', await pg.evaluate(() => (document.querySelector('.n155-side') || document.body).innerText.slice(0, 900)));
  await pg.evaluate(() => window.__N155.side('boq')); await wait(1500);
  log('boq', await pg.evaluate(() => (document.querySelector('.n155-side') || document.body).innerText.slice(0, 600)));
};
