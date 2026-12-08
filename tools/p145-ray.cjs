// build 145: what stands on the eye's line from the N:1 eye to the target mast
module.exports = async ({ pg, st, shot, log, wait }) => {
  for (let i = 0; i < 80; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(500); }
  const r = await pg.evaluate(() => {
    const T = window.__T, out = [];
    for (const [o, d] of [[[119.83, 2, -91.5], [-1, 0, 0]], [[119.83, 2, -91.5], [-1, 0, 0.0001]], [[119.83, 6, -91.5], [0, -1, 0]], [[0, 30, -91.5], [0, -1, 0]], [[119.83, 2, -91.5], [0, 0, 1]], [[119.83, 2, -91.5], [0, 0, -1]]]) {
      const rc = new T.Raycaster(new T.Vector3(...o), new T.Vector3(...d).normalize(), 0.1, 800);
      rc.camera = T.camera; const all = []; T.scene.traverseVisible((ob) => { if (!ob.isMesh) return; try { ob.raycast(rc, all); } catch (e) { /* */ } }); all.sort((a, b) => a.distance - b.distance); const hits = all.filter((h) => h.object.visible).slice(0, 4).map((h) => { let n = [], p = h.object; while (p && n.length < 4) { n.push(p.name || p.type); p = p.parent; } return h.distance.toFixed(1) + ':' + n.join('<') + '@' + h.point.toArray().map((v) => v.toFixed(1)).join(','); });
      out.push(o.join(',') + ' dir ' + d.join(',') + ' → ' + hits.join(' | '));
    }
    return out;
  });
  for (const l of r) log('ray', l);
  await pg.evaluate(() => window.__T.look([60, 120, -10], [60, 0, -91.5])); await wait(500); await pg.evaluate(() => window.__T.render()); await shot('top');
};
