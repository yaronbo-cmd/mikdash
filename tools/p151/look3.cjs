const base = require('./look.cjs');
module.exports = async (o) => {
  await base(o); const { pg, shot, wait, log, st } = o;
  await pg.mouse.move(450, 200);
  for (let i = 0; i < 30; i++) { await pg.mouse.wheel(0, 400); await wait(120); }
  await wait(2500); await shot('zoom');
  log(JSON.stringify((await st()).look), JSON.stringify((await st()).wl));
  await pg.mouse.move(600, 200); await pg.mouse.down(); await pg.mouse.move(300, 200, { steps: 10 }); await pg.mouse.up(); await wait(1500); await shot('zoom-turn');
};
