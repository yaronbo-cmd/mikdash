// build 145: prototype 1 robot (run through tools/probe138.cjs PAGE OUT '#proto1' tools/p145-proto1.cjs)
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  for (let i = 0; i < 80; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(500); }
  log('act', JSON.stringify(await st()).slice(0, 300));
  const P = (f, a) => pg.evaluate(f, a);
  const W = await P(() => innerWidth), H = await P(() => innerHeight);
  const dbg = () => P(() => window.__T.game.h109.act().dbg());
  const click = async (x, y) => { await pg.mouse.move(x, y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); };
  await shot('menu');
  const beam = async (tag) => {
    await wait(1400); await shot(tag + '-pole');
    await click(W - 92, H - 92); await wait(1500);
    log(tag, 'aim', JSON.stringify(await dbg()).slice(0, 200)); await shot(tag + '-aim-off');
    // the left thumb: a relative drag to bring the pole over the cloth (2.5 dp of thumb per dp)
    let d = (await dbg()).dev; await pg.mouse.move(150, H / 2); await pg.mouse.down();
    for (let k = 1; k <= 10; k++) { await pg.mouse.move(150 + (-d * 2.5) * k / 10, H / 2); await wait(40); }
    await pg.mouse.up(); await wait(700);
    log(tag, 'after drag', JSON.stringify(await dbg()).slice(0, 200)); await shot(tag + '-aimed');
    await click(W - 92, H - 92); await wait(1600); await shot(tag + '-frame');
    await P(() => { const S = window.__T.game.h109.act().probe145().S; S.cur.md.frameOff = 0; });
    await click(W - 92, H - 92); await wait(700); await shot(tag + '-layer1');
    for (let L = 0; L < 2; L++) {
      await P((L) => { const S = window.__T.game.h109.act().probe145().S; const ly = S.cur.md.lay[L]; ly.h = 0; }, L); await wait(450);
      await click(W - 92, H - 92); await wait(200); if (tag === 'N2' && L === 1) { await click(W - 92, H - 92); await wait(200); }
      await wait(500);
    }
    await shot(tag + '-layers'); log(tag, JSON.stringify(await dbg()).slice(0, 160));
    await pg.mouse.move(W * 0.7, H * 0.6); await pg.mouse.down(); await pg.mouse.move(W * 0.55, H * 0.6, { steps: 6 }); await pg.mouse.up();
    await wait(1200); await shot(tag + '-pushed');
    await wait(900); await shot(tag + '-wave1'); await wait(1000); await shot(tag + '-wave2'); await wait(1600);
    log(tag, JSON.stringify(await dbg()).slice(0, 260));
  };
  await click(60, 158); await beam('N1'); await beam('N2');
  await wait(1500); await shot('flow-end'); log('end', JSON.stringify(await dbg()));
  await click(60, 200); await wait(1500); await shot('test');
  for (let i = 0; i < 20; i++) { await click(W - 92, H - 92); await wait(80); }
  log('test', JSON.stringify(await dbg()));
  await click(60, 242); await wait(1500); await shot('two');
  await click(W * 0.3, H * 0.5); await click(W * 0.7, H * 0.5); await wait(1500); await shot('two-pushed');
  await click(W - 92, H - 92); await wait(1300); await click(W * 0.5, H * 0.5); await wait(1300); await shot('big-pushed');
  await click(60, 284); await wait(1800); await shot('eye1');
  for (let k = 0; k < 3; k++) { await click(W - 92, H - 92); await wait(300); await click(W - 92, H - 92); await wait(1600); await shot('eye' + (k + 2)); }
};
