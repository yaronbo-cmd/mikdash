module.exports = async ({ pg, st, log, wait, unmodal }) => {
  for (let i = 0; i < 30; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk') break; await wait(1000); }
  await wait(4000);
  log('rest', await pg.evaluate(() => globalThis.__H151_REST), 'site', (await st() || {}).site);
  log(await pg.evaluate(() => { const sc = window.__T.scene, out = {}; for (const n of ['h139-site', 'h146-ring', 'h144-world', 'h145-ring', 'h145-world', 'stage-wall']) { const g = sc.getObjectByName(n); if (!g) { out[n] = 'none'; continue; } let c = 0, v = 0; g.traverse((o) => { if (o.isMesh) { c++; let vis = true, p = o; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; } if (vis) v++; } }); out[n] = c + '/' + v + (g.visible ? '' : ' hidden'); } return JSON.stringify(out); }));
};
