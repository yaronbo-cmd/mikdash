// p147 gal3 r1 fix — "איפה אני" frozen: a still of the first look of each of the 9 places (both anchors in frame?)
module.exports = async ({ pg, shot, log, wait }) => {
  const ev = (f, a) => pg.evaluate(f, a);
  await pg.waitForFunction(() => globalThis.__MIDRASH, null, { timeout: 60000 }); await wait(1200);
  await ev(() => { globalThis.__M147_ALL = true; globalThis.__MIDRASH.eifo({ mode: 'frozen' }); });
  await pg.waitForSelector('.me-cv', { timeout: 15000 }); await wait(1200);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const id = await ev((i) => { const X = globalThis.__M147W_EIFO; const L = X.allLocs[i]; X.view(L); return L.id; }, i);
    await wait(500); log('still', await shot('frozen-' + id));
  }
};
