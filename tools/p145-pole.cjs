// build 145: where the direction pole stands and where it lands on the screen
module.exports = async ({ pg, st, shot, log, wait }) => {
  for (let i = 0; i < 80; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(500); }
  const P = (f, a) => pg.evaluate(f, a); const W = await P(() => innerWidth), H = await P(() => innerHeight);
  const click = async (x, y) => { await pg.mouse.move(x, y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); };
  await click(60, 158); await wait(2500); await click(W - 92, H - 92); await wait(2000);
  log('pole', JSON.stringify(await P(() => {
    const a = window.__T.game.h109.act(), S = a.probe145().S, B = S.cur.B, A = a.probe(), X = window.__T;
    const v = new X.Vector3(); B.pole.getWorldPosition(v); const top = v.clone(); top.y += 3;
    const g = (x, z) => { try { return [X.stages ? 's' : '-', window.__T.game && 0]; } catch (e) { return e.message; } };
    return { pole: v.toArray().map((q) => +q.toFixed(2)), vis: B.pole.visible, par: B.G.parent && B.G.parent.name, gpos: B.G.position.toArray(), scr0: A.scr(v.x, v.y, v.z), scr1: A.scr(top.x, top.y, top.z), near: X.camera.near, far: X.camera.far, mats: B.pole.children.map((c) => [c.material.type, c.material.visible, c.geometry.parameters]) , g: g() };
  })));

  await shot('as-is');
  await P(() => { const S = window.__T.game.h109.act().probe145().S; for (const c of S.cur.B.pole.children) { c.material = c.material.clone(); c.material.color.set('#00FF00'); c.material.transparent = true; c.material.opacity = 0.99; } });
  await wait(600); await shot('green-nodepth');
  log('chain', JSON.stringify(await P(() => { const S = window.__T.game.h109.act().probe145().S; let o = S.cur.B.pole, out = []; while (o) { out.push([o.name || o.type, o.visible, o.layers.mask, o.matrixAutoUpdate]); o = o.parent; } const m = S.cur.B.pole.children[0]; return { out, gold: S.mN && S.mN.G.parent && S.mN.G.parent.name, fc: m.frustumCulled, mw: m.matrixWorld.elements.map((v) => +v.toFixed(2)) }; })));
  await P(() => { const X = window.__T, S = X.game.h109.act().probe145().S; const Bx = S.cur.B; const T = Bx.pole.children[0]; const geo = T.geometry.clone(); const mt = T.material.clone(); mt.color.set('#FF00FF'); const m = new T.constructor(geo, mt); m.position.set(111, 2, -91.5); m.scale.set(1, 1, 3); X.scene.add(m); });
  await wait(600); await shot('magenta-in-scene');
  await P(() => { const X = window.__T, S = X.game.h109.act().probe145().S; const T = S.cur.B.pole.children[0]; const m = new T.constructor(new (T.geometry.constructor)(1, 1, 1), T.material.clone()); m.material.color.set('#FF00FF'); m.position.set(114, 2, -91.5); X.scene.add(m); X.__mag = m; });
  await wait(400); await P(() => window.__T.frameNow()); await shot('cube-5-frameNow');
  log('info', JSON.stringify(await P(() => { const r = window.__T.renderer; return { calls: r.info.render.calls, frame: r.info.render.frame, tri: r.info.render.triangles, auto: r.info.autoReset }; })));
  await wait(1000);
  log('info2', JSON.stringify(await P(() => { const r = window.__T.renderer; return { calls: r.info.render.calls, frame: r.info.render.frame }; })));
  log('atRender', JSON.stringify(await P(() => new Promise((res) => { const c = window.__T.camera; window.__T.afterFrame(() => { const d = new window.__T.Vector3(); c.getWorldDirection(d); res({ p: c.position.toArray().map((v) => +v.toFixed(2)), d: d.toArray().map((v) => +v.toFixed(3)), parent: c.parent && c.parent.type, fov: c.fov }); }); }))));
  log('proj', JSON.stringify(await P(() => { const c = window.__T.camera, m = c.projectionMatrix.elements; const passes = (window.__T.composer && window.__T.composer.passes || []).map((p) => [p.constructor.name, p.camera ? [p.camera === c, p.camera.near, p.camera.fov] : null, p.enabled]); return { near: c.near, nearFromMat: m[14] / (m[10] - 1), fovFromMat: 2 * Math.atan(1 / m[5]) * 180 / Math.PI, fov: c.fov, passes }; })));
};
