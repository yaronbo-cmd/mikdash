// p147 wave 1 — the 3D viewer: each vessel's tour (first point open), then the altar apart and assembled by dragging every part home.
module.exports = async ({ pg, shot, log, wait }) => {
  await pg.waitForFunction(() => globalThis.__MIDRASH, null, { timeout: 60000 }); await wait(1500);
  await pg.evaluate(() => { globalThis.__M147_ALL = true; globalThis.__MIDRASH.tsofe('altar'); });
  await pg.waitForSelector('.mv-scr'); await wait(1500);
  log('still', await shot('altar'));
  for (const id of ['altar', 'menorah', 'kiyor', 'zahav', 'table']) {
    await pg.click(`[data-u="v-${id}"]`); await wait(1200);
    await pg.evaluate(() => document.querySelector('[data-u="dot0"]').click()); await wait(1300);
    log('still', await shot('tour-' + id));
    if (id === 'menorah') { await pg.evaluate(() => document.querySelector('[data-u="next"]').click()); await wait(1300); log('still', await shot('tour-menorah-2')); }
  }
  await pg.click('[data-u="v-altar"]'); await wait(800);
  await pg.click('[data-u="m-apart"]'); await wait(1800);
  log('still', await shot('altar-apart'));
  // drag each part from its apart spot to its home spot on screen
  const n = await pg.evaluate(() => globalThis.__M147W_TSOFE.parts.length);
  const box = await pg.evaluate(() => { const r = document.querySelector('.mv-cv').getBoundingClientRect(); return [r.x, r.y]; });
  for (let i = 0; i < n; i++) {
    const pl = await pg.evaluate((i) => globalThis.__M147W_TSOFE.parts[i].placed, i); if (pl) continue;
    const a = await pg.evaluate((i) => globalThis.__M147W_TSOFE.screenOf(i, 1), i), h = await pg.evaluate((i) => globalThis.__M147W_TSOFE.screenOf(i, 0), i);
    await pg.mouse.move(box[0] + a[0], box[1] + a[1]); await pg.mouse.down();
    for (let k = 1; k <= 12; k++) { await pg.mouse.move(box[0] + a[0] + (h[0] - a[0]) * k / 12, box[1] + a[1] + (h[1] - a[1]) * k / 12); await wait(25); }
    await pg.mouse.up(); await wait(350);
    if (i === 3) log('still', await shot('altar-assembling'));
  }
  await wait(800); log('still', await shot('altar-done'));
  log('placed', await pg.evaluate(() => globalThis.__M147W_TSOFE.parts.map((P) => P.p.id + ':' + (P.placed ? 1 : 0) + ':' + P.off.toFixed(2)).join(' ')));
};
