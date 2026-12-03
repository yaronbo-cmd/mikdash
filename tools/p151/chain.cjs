module.exports = async ({ pg, st, log, wait, unmodal, errs }) => {
  const walk = async (n = 60) => { for (let i = 0; i < n; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk' && s.started) return s; await wait(1000); } return await st(); };
  let s = await walk(); log('start', s && s.site, s && s.phase);
  for (const n of [1, 2, 3, 4]) {
    // seed the stage's own save finished (as if played), then its end
    await pg.evaluate((n) => { const H = globalThis.__H151; H.seedNew(n + 1); return H.done(n); }, n);
    s = await walk(90);
    const grp = await pg.evaluate(() => { const sc = window.__T.scene; return ['h139-site', 'h146-ring', 'h145-world', 'h144-world'].map((k) => k + ':' + (sc.getObjectByName(k) ? 1 : 0)).join(' '); });
    log('after', n, '→ site', s && s.site, s && s.phase, s && s.mission, '|', grp, '| sum', !!(globalThis && 1));
  }
  log('ERRS', errs.filter((e) => !/GPU stall|toNonIndexed|GL Driver/.test(e)).slice(0, 10).join('\n'));
};
