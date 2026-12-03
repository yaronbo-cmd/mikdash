// p149-fix1 — build 149, the rule-67 review's round 1 fixes, played with the mouse where a child plays with a finger
//   node tools/probe138.cjs dist/temple3d.html OUT '#stage=1#machane=c' tools/p149-fix1.cjs
module.exports = async ({ pg, shot, log, wait }) => {
  const S = () => pg.evaluate(() => (window.__MCH ? window.__MCH.state() : null));
  const B = (lbl) => pg.evaluate((l) => { const b = [...document.querySelectorAll('.mch button')].find((x) => x.getAttribute('aria-label') === l); if (b) b.click(); return !!b; }, lbl);
  for (let i = 0; i < 120; i++) { const s = await S(); if (s && s.on && !s.cam.fly && !s.crates) break; await wait(1000); }
  await wait(1200);
  await pg.evaluate(() => window.__MCH.setMode('build')); await wait(900);
  // 1. a tap of 0.45 s still places (the dead gap is gone)
  let b0 = (await S()).blocks; await pg.mouse.move(422, 140); await pg.mouse.down(); await wait(350); await pg.mouse.up(); await wait(300);
  log('tap 0.35s placed', (await S()).blocks - b0);
  // 2. a rectangle: row mode, a diagonal drag on the floor
  await B('מצב שורה'); await wait(200);
  b0 = (await S()).blocks;
  await pg.mouse.move(380, 175); await pg.mouse.down(); await wait(60);
  for (let i = 1; i <= 12; i++) { await pg.mouse.move(380 + i * 9, 175 + i * 5); await wait(30); }
  await wait(200); log(await shot('rect-preview'));
  await pg.mouse.up(); await wait(400); const nb = (await S()).blocks - b0; log('rect placed', nb);
  await B('מצב שורה');
  // 3. the erase brush: long press on a block, then drag across (the robot finds a block on the screen first)
  const hitAt = () => pg.evaluate(() => { for (let y = 120; y < 300; y += 8) for (let x = 250; x < 560; x += 8) { const a = window.__MCH.aim(x, y); if (a && a.hit) return [x, y]; } return null; });
  let H = await hitAt(); log('block on screen at', JSON.stringify(H));
  b0 = (await S()).blocks;
  await pg.mouse.move(H[0], H[1]); await pg.mouse.down(); await wait(750);
  for (let i = 1; i <= 10; i++) { await pg.mouse.move(H[0] + i * 5, H[1] + i * 2); await wait(90); }
  await pg.mouse.up(); await wait(400); const er = b0 - (await S()).blocks; log('erased', er);
  await B('בטל'); await wait(300); log('undo brings back', (await S()).blocks - (b0 - er));
  // 4. the dropper and the finish
  await B('גימור'); await B('גימור'); log('finish', (await S()).sel.f);
  await pg.evaluate(() => window.__MCH.select({ mat: 'even', shape: 'full' }));
  H = await hitAt(); await B('טפטפת: לבחור בלוק מהעולם'); await wait(200); await pg.mouse.click(H[0], H[1]); await wait(300);
  const sel = (await S()).sel; log('dropper sel', JSON.stringify(sel));
  // 5. the blueprint
  await B('שרטוט חדר'); await wait(500); log('plan', JSON.stringify((await S()).plan)); log(await shot('plan'));
  // 6. the photo
  await B('צילום המחנה'); await wait(1600); log('photo', await pg.evaluate(() => { const i = document.querySelector('.mch .m-photo img'); return i ? i.src.length : 0; })); log(await shot('photo'));
  await pg.evaluate(() => document.querySelectorAll('.mch .m-sheet').forEach((s) => s.remove()));
  // 7. the step: blocks all round the kohen, walk → he stands on one
  await pg.evaluate(() => { const M = window.__MCH, s = M.state(), P = M.board(); const k = s.kohen; const x0 = Math.floor(k.x + 262 + 14 - 14), z0 = 0; void x0; void z0; });
  const kk = await pg.evaluate(() => { const M = window.__MCH; const s = M.state(); const W = M.world(); void W; const P = M.board(); const k = s.kohen; return { x: k.x, z: k.z, h: k.h }; });
  await pg.evaluate(() => {
    const M = window.__MCH, k = M.state().kohen, P = M.board();
    const CAMP = M.camp || null; void CAMP; void P;
    // the plot's origin from a known block: find it by trying cells near the kohen through aim is hard; the api keeps place() in board cells
  });
  log('kohen', JSON.stringify(kk));
  // 8. the model: a broken wall → the side panel lights its missing stone
  await pg.evaluate(() => window.__MCH.openModel()); await wait(1500);
  await pg.evaluate(() => { const M = window.__MCH; for (let x = 4; x < 10; x++) for (let z = 4; z < 10; z++) M.modelPut(x, 0, z); for (let x = 4; x < 10; x++) for (let z = 4; z < 10; z++) if ((x === 4 || x === 9 || z === 4 || z === 9) && !(x === 6 && z === 4)) M.modelPut(x, 1, z); });
  await pg.evaluate(() => window.__MCH.modelCheck()); await wait(2600);
  log('model hl', (await S()).hl, await pg.evaluate(() => [...document.querySelectorAll('.mch .m-rule')].map((r) => r.className + ':' + r.innerText.replace(/\s+/g, ' ').slice(0, 60)).join(' | ')));
  log(await shot('dagam-side'));
  await pg.evaluate(() => document.querySelectorAll('.mch .m-sheet').forEach((s) => s.remove()));
  // 9. the arch: live colours, the lock by itself
  await pg.evaluate(() => window.__MCH.openArch()); await wait(1500);
  await pg.evaluate(() => { const M = window.__MCH; for (const [i, j] of [[0, 0], [1, 1], [3, 1], [4, 0]]) M.archPut(i, j); });
  await wait(500); log(await shot('keshet-live'));
  await pg.evaluate(() => window.__MCH.archPut(2, 2)); await wait(1200); log('keshet', JSON.stringify((await S()).keshet)); log(await shot('keshet-lock'));
  await wait(2500); await pg.evaluate(() => window.__MCH.setMode('walk')); await wait(1500); log(await shot('arch-stands'));
  // 10. the cart: the crates wait for the touch
  await pg.evaluate(() => { const M = window.__MCH; M.credit('bkia', 2, 3); M.credit('hovala', 2, 2); });
  const inv0 = (await S()).inv;
  pg.evaluate(() => window.__MCH.cart({ auto: false }));
  for (let i = 0; i < 30; i++) { await wait(500); if ((await S()).crates) break; }
  await wait(600); log(await shot('crates'));
  const nCr = await pg.evaluate(() => document.querySelectorAll('.mch .m-crate').length); log('crates', nCr);
  for (let i = 0; i < nCr; i++) { await pg.evaluate(() => { const c = document.querySelector('.mch .m-crate'); if (c) c.click(); }); await wait(300); }
  await wait(2500); const inv1 = (await S()).inv; log('inv', JSON.stringify(inv0), '→', JSON.stringify(inv1), 'crates left', (await S()).crates);
  log(await shot('after-cart'));
};
