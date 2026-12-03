// p138-finale — the finale's pages: #hatzafa (the wave alone, 3 stars) and #neshima (the last breath: one real touch sends the wave,
// then the two catches are taken by the probe's hook, the fingers lifted; the silence, the wave). Shots along the 6.5 s.
module.exports = async ({ pg, shot, log, wait, unmodal }) => {
  for (let i = 0; i < 60; i++) { await unmodal(); const on = await pg.evaluate(() => !!(globalThis.__H138_FIN_S || globalThis.__H138_EYE)); if (on) break; await wait(1000); }
  log('finale on');
  if (await pg.evaluate(() => !!globalThis.__H138_FIN_S)) {
    await wait(1500); await shot('neshima-in');
    await pg.mouse.move(548, 262); await pg.mouse.down(); await wait(600);
    log('wave', JSON.stringify(await pg.evaluate(() => { const S = globalThis.__H138_FIN_S(); return { tries: S.finale.tries, n: S.pulses.length }; })));
    await shot('neshima-wave');
    await pg.evaluate(() => { globalThis.__H138_FIN_FORCE = 1; }); await wait(800); await shot('silence'); await pg.mouse.up();
  }
  for (const ms of [700, 700, 700, 700, 700, 900, 1200]) { await wait(ms); await shot('wave'); }
  for (let i = 0; i < 20; i++) { const d = await pg.evaluate(() => globalThis.__H138_FIN_DONE || null); if (d) { log('done', JSON.stringify(d)); break; } await wait(1000); }
  await wait(3000); await shot('after');
};
