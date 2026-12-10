// the scene: the act ended, the home closed, the kohen walked to the Ulam steps and to the altar; measure + stills
module.exports = async ({ pg, shot, log, wait, unmodal }) => {
  for (let i = 0; i < 120; i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]') || q('.gm-modal button'); if (b) b.click(); try { window.__T.game.base141.ui.closeHome(); } catch (e) {} return 1; });
    const ph = await pg.evaluate(() => { try { return window.__T.game.h109.state().phase; } catch (e) { return 'err'; } }); if (i % 5 === 0) log('phase', ph); if (ph === 'walk') break; await wait(1000); }
  await wait(2000); await shot('00-walk'); log('walk reached', JSON.stringify(await pg.evaluate(() => { const T = window.__T, h = T.game.h109.X.hero, p = h.position, c = T.camera.position; return { hero: [p.x, p.y, p.z].map((v) => +v.toFixed(1)), cam: [c.x, c.y, c.z].map((v) => +v.toFixed(1)) }; })));
  const meas = () => pg.evaluate(() => {
    const T = window.__T, X = T.game.h109.X, h = X.hero, cam = T.camera, V = T.Vector3;
    const box = new (window.__T.Raycaster ? Object.getPrototypeOf(cam.position).constructor : V)();
    const m = h.mesh; let top = -1e9, bot = 1e9;
    try { m.updateMatrixWorld(true); const B = new (Object.getPrototypeOf(m.geometry.boundingBox || {}).constructor || Object)(); } catch (e) {}
    // height from the skinned mesh's bound box in world space
    let H = null; try { const g = m.geometry; g.computeBoundingBox(); const bb = g.boundingBox; H = { min: bb.min.y, max: bb.max.y, s: m.scale.y, wy: m.getWorldScale ? m.getWorldScale(new V()).y : null }; } catch (e) { H = String(e); }
    const p = (x, y, z) => { const v = new V(x, y, z).project(cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; };
    const pos = h.position || { x: h.x, y: h.y, z: h.z };
    return { pos: [+(pos.x).toFixed(1), +(pos.y).toFixed(1), +(pos.z).toFixed(1)], H, feet: p(pos.x, pos.y, pos.z) };
  });
  const place = async (name, x, z, yaw, refs) => {
    await pg.evaluate(([x, z, yaw]) => { setTimeout(() => window.__T.game.h109.X.hero.setPos(x, z, yaw), 0); return 1; }, [x, z, yaw]); await wait(5000);
    const m = await meas();
    const pr = await pg.evaluate(([refs, hh]) => new Promise((res) => window.__T.afterFrame(() => res((() => { const T = window.__T, cam = T.camera, V = T.Vector3, h = T.game.h109.X.hero, pos = h.position;
      const p = (x, y, z) => { const v = new V(x, y, z).project(cam); return +((1 - v.y) / 2 * innerHeight).toFixed(1); };
      const c = cam.position; const out = { camD: +Math.hypot(c.x - pos.x, c.y - pos.y, c.z - pos.z).toFixed(1), kohen: +(p(pos.x, pos.y, pos.z) - p(pos.x, pos.y + hh, pos.z)).toFixed(1) };
      for (const r of refs) out[r.k] = +(p(r.x, r.y0, r.z) - p(r.x, r.y1, r.z)).toFixed(1);
      return out; })()))), [refs, globalThis.__HH]);
    log(name, JSON.stringify(m), 'px', JSON.stringify(pr));
    await shot(name);
  };
  globalThis.__HH = +(process.env.HH || 6.6);
  const cshot = async (name) => { const d = await pg.evaluate(() => { const T = window.__T; T.frameNow(); return T.renderer.domElement.toDataURL('image/png'); }); require('fs').writeFileSync(require('path').join(process.env.OUTD, name + '-c.png'), Buffer.from(d.split(',')[1], 'base64')); };
  const reveal = async (name, refs, co, fov) => {
    await pg.evaluate(([co, fov]) => { globalThis.__TW167.camOver = co; const c = window.__T.camera; globalThis.__fov0 = c.fov; c.fov = fov; c.updateProjectionMatrix(); return 1; }, [co, fov]); await wait(3500);
    const pr = await pg.evaluate(([refs, hh]) => new Promise((res) => window.__T.afterFrame(() => res((() => { const T = window.__T, cam = T.camera, V = T.Vector3, h = T.game.h109.X.hero, pos = h.position;
      const p = (x, y, z) => { const v = new V(x, y, z).project(cam); return +((1 - v.y) / 2 * innerHeight).toFixed(1); };
      const c = cam.position; const out = { camD: +Math.hypot(c.x - pos.x, c.y - pos.y, c.z - pos.z).toFixed(1), kohen: +(p(pos.x, pos.y, pos.z) - p(pos.x, pos.y + hh, pos.z)).toFixed(1) };
      for (const r of refs) out[r.k] = +(p(r.x, r.y0, r.z) - p(r.x, r.y1, r.z)).toFixed(1);
      return out; })()))), [refs, globalThis.__HH]);
    log(name, 'px', JSON.stringify(pr), 'ratio', refs.map((r) => (pr[r.k] / pr.kohen).toFixed(2)).join(','));
    await cshot(name);
    await pg.evaluate(() => { globalThis.__TW167.camOver = null; const c = window.__T.camera; c.fov = globalThis.__fov0; c.updateProjectionMatrix(); return 1; }); await wait(2500);
  };
  const ULAM = [{ k: 'ulamDoor', x: -81, y0: 22, y1: 62, z: 0 }];
  await place('ulam-follow', -64, 0, -Math.PI / 2, ULAM); await cshot('ulam-follow');
  await reveal('ulam-reveal', ULAM, { el: 0.33, d: 52, az: 0.05, ox: -6, oz: -2, oy: 22 }, 62);
  const ALT = [{ k: 'altar', x: -22, y0: 16, y1: 25, z: 0 }];
  await place('altar-follow', -6, 22, Math.PI, ALT); await cshot('altar-follow');
  await reveal('altar-reveal', ALT, { el: 0.12, d: 30, az: 1.45, ox: -7, oz: -10, oy: 7 }, 58);
};
