// p147 — stills of the animal at the gate for each kind of level: start (after the walk-in), turned, a loupe
module.exports = async ({ pg, shot, log, wait }) => {
  await pg.waitForSelector('.mb-scr', { timeout: 60000 }); await wait(4500);
  log('still', await shot('start'));
  const box = await pg.evaluate(() => { const r = document.querySelector('.mb-cv').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  await pg.mouse.move(box[0] + box[2] * 0.7, box[1] + box[3] * 0.5); await pg.mouse.down();
  for (let i = 0; i < 12; i++) { await pg.mouse.move(box[0] + box[2] * (0.7 - i * 0.03), box[1] + box[3] * 0.5); await wait(30); }
  await pg.mouse.up(); await wait(1200);
  log('still', await shot('turned'));
  const first = await pg.evaluate(() => globalThis.__M147_BODEK.cases[0].checks);
  await pg.click(`.mb-ck[data-ck="${first[first.length - 1]}"]`); await wait(1400);
  log('still', await shot('loupe'));
};
