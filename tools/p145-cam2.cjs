// build 145: camera check of proto1's eye and side shots
module.exports = async ({ pg, st, shot, log, wait }) => {
  for (let i = 0; i < 80; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(500); }
  const P = (f, a) => pg.evaluate(f, a); const W = await P(() => innerWidth), H = await P(() => innerHeight);
  const dbg = () => P(() => window.__T.game.h109.act().dbg());
  const click = async (x, y) => { await pg.mouse.move(x, y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); };
  await click(60, 158); await wait(2500); log('pole', JSON.stringify(await dbg()));
  await click(W - 92, H - 92); await wait(2000); log('aim', JSON.stringify(await dbg())); await shot('aim');
  await click(W - 92, H - 92); await wait(2500); log('frame', JSON.stringify(await dbg())); await shot('frame');
};
