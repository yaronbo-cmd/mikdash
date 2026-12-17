// p168 tzipor: the goat's four colours (sair, -lavan, -chum, -menumar) side stills; the birds (tor, ben-yona, yona-lavan) standing,
// pecking, wings open; the white flock over the court (env ACT = which part: goats | birds | flock | all)
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 16; i++) { await unmodal(); await wait(500); }
  const fs = require('fs'), path = require('path'), ACT = process.env.ACT || 'all';
  const snap = async (name, fn, arg) => { const r = await pg.evaluate(fn, arg); fs.writeFileSync(path.join(process.env.OUTD, name + '.jpg'), Buffer.from(r.split(',')[1], 'base64')); };
  const cam = ({ a, b, up, dist, fov, look }) => { const T = window.__T, c = T.camera, f0 = c.fov; c.fov = fov; c.updateProjectionMatrix(); c.position.set((a[0] + b[0]) / 2, a[1] + up, a[2] + dist); c.lookAt((a[0] + b[0]) / 2, a[1] + look, a[2]); c.updateMatrixWorld();
    T.renderer.render(T.scene, c); const u = T.renderer.domElement.toDataURL('image/jpeg', 0.88); c.fov = f0; c.updateProjectionMatrix(); return u; };
  if (ACT === 'all' || ACT === 'goats') {
    log(JSON.stringify(await pg.evaluate(async () => { const D = globalThis.__DMUT, T = window.__T; globalThis.__G = [];
      const hp = new (T.camera.position.constructor)(); globalThis.__HERO_DMUT.holder.getWorldPosition(hp); globalThis.__HP = [hp.x, hp.y, hp.z];
      ['sair', 'sair-lavan', 'sair-chum', 'sair-menumar'].forEach((id, i) => { const F = D.createDmut(id, { scene: T.scene, height: 1.7, vary: false }); F.root.position.set(hp.x + i * 2.6, hp.y + 40, hp.z + 30); F.root.rotation.y = Math.PI / 2; globalThis.__G.push(F); });
      await Promise.all(globalThis.__G.map((F) => F.ready)); globalThis.__G.forEach((F) => { F.play('idle'); F.update(0.5); }); return globalThis.__G.map((F) => [F.id, F.err]); })));
    await wait(300);
    await snap('goats', (cam) => { const A = globalThis.__G; const a = A[0].root.position.toArray(), b = A[3].root.position.toArray(); return eval(cam)({ a, b, up: 1.6, dist: 60, fov: 9, look: 0.9 }); }, '(' + cam + ')');
    await pg.evaluate(() => globalThis.__G.forEach((F) => { F.root.rotation.y = -Math.PI / 4; F.update(0.01); }));
    await snap('goats-b', (cam) => { const A = globalThis.__G; const a = A[0].root.position.toArray(), b = A[3].root.position.toArray(); return eval(cam)({ a, b, up: 1.6, dist: 60, fov: 9, look: 0.9 }); }, '(' + cam + ')');
  }
  if (ACT === 'all' || ACT === 'birds') {
    log(JSON.stringify(await pg.evaluate(async () => { const T = window.__T, Z = globalThis.__TZIPOR; globalThis.__B = [];
      const hp = new (T.camera.position.constructor)(); globalThis.__HERO_DMUT.holder.getWorldPosition(hp);
      (globalThis.__BIDS || ['tor', 'ben-yona', 'yona-lavan']).forEach((id, i) => { for (let k = 0; k < 3; k++) { const B = Z.makeBird(id, { height: 0.6 }); T.scene.add(B.root); B.root.position.set(hp.x + k * 1.1, hp.y + 40 + i * 0.9, hp.z + 80); B.root.rotation.y = Math.PI / 2; B.pose = k; globalThis.__B.push(B); } });
      await Promise.all(globalThis.__B.map((B) => B.ready));
      globalThis.__B.forEach((B) => { B.set(B.pose === 0 ? { hy: 0.4 } : B.pose === 1 ? { hp: +(globalThis.__HPV || 1.4) } : { wing: 1, hop: 0.05 }); B.update(0.02); });
      return globalThis.__B.map((B) => B.state()); })));
    await wait(300);
    await snap('birds', (cam) => { const A = globalThis.__B; const a = A[0].root.position.toArray(), b = A[2].root.position.toArray(); a[1] += 0.9; return eval(cam)({ a, b, up: 0.5, dist: 30, fov: 5, look: 0.2 }); }, '(' + cam + ')');
    await pg.evaluate(() => globalThis.__B.forEach((B) => { B.root.rotation.y = 0; B.update(0.01); }));
    await snap('birds-front', (cam) => { const A = globalThis.__B; const a = A[0].root.position.toArray(), b = A[2].root.position.toArray(); a[1] += 0.9; return eval(cam)({ a, b, up: 0.5, dist: 30, fov: 5, look: 0.2 }); }, '(' + cam + ')');
  }
  if (ACT === 'all' || ACT === 'flock') {
    log(JSON.stringify(await pg.evaluate(() => globalThis.__YONIM ? globalThis.__YONIM.state() : 'no flock')));
    await wait(1500);
    await snap('flock', () => { const T = window.__T, c = T.camera, Y = globalThis.__YONIM, f0 = c.fov; const p = new (c.position.constructor)(); Y.mesh.getMatrixAt ? 0 : 0;
      const m = new (T.camera.matrix.constructor)(); Y.mesh.getMatrixAt(0, m); p.setFromMatrixPosition(m);
      c.fov = 40; c.updateProjectionMatrix(); c.position.set(p.x + 30, p.y - 25, p.z + 30); c.lookAt(p.x, p.y, p.z); c.updateMatrixWorld(); T.renderer.render(T.scene, c); const u = T.renderer.domElement.toDataURL('image/jpeg', 0.88); c.fov = f0; c.updateProjectionMatrix(); return u; });
    await snap('flock-close', () => { const T = window.__T, c = T.camera, Y = globalThis.__YONIM, f0 = c.fov; const p = new (c.position.constructor)();
      const m = new (T.camera.matrix.constructor)(); Y.mesh.getMatrixAt(3, m); p.setFromMatrixPosition(m);
      c.fov = 12; c.updateProjectionMatrix(); c.position.set(p.x + 6, p.y - 4, p.z + 6); c.lookAt(p.x, p.y, p.z); c.updateMatrixWorld(); T.renderer.render(T.scene, c); const u = T.renderer.domElement.toDataURL('image/jpeg', 0.88); c.fov = f0; c.updateProjectionMatrix(); return u; });
  }
};
