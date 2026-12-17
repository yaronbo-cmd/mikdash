// p168: a page's view after load — stills + the Meshy figures' state (hero35, crowd)
module.exports = async ({ pg, shot, log, wait, unmodal }) => {
  for (let i = 0; i < +(process.env.WAITS || 30); i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.gm-modal button') || [...document.querySelectorAll('button')].find((x) => /יוצאים|מתחילים|המשך|הבא/.test(x.textContent) && x.offsetParent); if (b) b.click(); return 1; }); await wait(1000); if (i % 10 === 9) await shot('t' + i); }
  log(JSON.stringify(await pg.evaluate(() => ({ h35: globalThis.__HERO35 && globalThis.__HERO35.state(), crowd: (globalThis.__CROWD_DMUT || []).map((c) => c.state()), hero: globalThis.__HERO_DMUT && globalThis.__HERO_DMUT.state(), amb: globalThis.__DMUT && globalThis.__DMUT.ambient && globalThis.__DMUT.ambient() }))));
  await shot('end');
};
