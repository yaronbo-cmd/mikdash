// p147 gal3 r2 fix — "איפה אני": בית המטבחיים is an area; a pin inside it is right, the area is drawn on the result
module.exports = async ({ pg, shot, log, wait, errs }) => {
  const ev = (f, a) => pg.evaluate(f, a);
  await pg.waitForFunction(() => globalThis.__MIDRASH, null, { timeout: 60000 }); await wait(1200);
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    await ev((s) => { globalThis.__M147_ALL = true; globalThis.__MIDRASH.eifo({ mode: 'look', seed: s }); }, seed);
    await pg.waitForSelector('.me-wrap'); await wait(900);
    const i = await ev(() => globalThis.__M147W_EIFO.locs.findIndex((L) => L.id === 'mitbach'));
    if (i !== 0) { await ev(() => globalThis.__MIDRASH.close()); await wait(200); continue; }
    log('seed', seed); log('still', await shot('zone-q'));
    await ev(() => globalThis.__M147W_EIFO.guess(-58, -30)); await ev(() => globalThis.__M147W_EIFO.go()); await wait(700);
    log('still', await shot('zone-right'));
    break;
  }
  log('errors', JSON.stringify(errs.slice(0, 8)));
};
