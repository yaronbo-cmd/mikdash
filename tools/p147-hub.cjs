// p147 — the hub (#midrash) and the base's home screen with the "בית המדרש" button
module.exports = async ({ pg, shot, log, wait }) => {
  await pg.waitForSelector('.mh', { timeout: 60000 }); await wait(800);
  log('still', await shot('hub'));
  await pg.click('.mh-x'); await wait(500);
  await pg.evaluate(() => window.__BASE141 && window.__BASE141.openHome()); await wait(2500);
  log('still', await shot('home'));
  const ok = await pg.evaluate(() => !![...document.querySelectorAll('*')].find((e) => e.children.length < 3 && /בית המדרש/.test(e.textContent || '') && e.offsetParent));
  log('home slot visible', ok);
};
