// p168 face: close stills of faces (player + nearby Meshy figures), eyes open (__LIFE_BLINK=0) and shut (1) — the blink check
module.exports = async ({ pg, shot, log, wait, unmodal }) => {
  for (let i = 0; i < 40; i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]') || q('.gm-modal button'); if (b) b.click(); try { window.__T.game.base141.ui.closeHome(); } catch (e) {} return 1; }); await wait(500); }
  await pg.evaluate(() => { const h = window.__T.game.h109.X.hero; h.mesh.visible = true; try { h.setPos(150, -96, 0.4); } catch (e) {} return 1; });
  await wait(4000);
  const faces = await pg.evaluate(() => { const T = window.__T, out = []; T.scene.traverse((n) => { if (n.name === 'mixamorigHead') { let p = n, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (vis) out.push(n.uuid); } }); return out; });
  log('heads', faces.length);
  const fs = require('fs'), path = require('path');
  for (let i = 0; i < Math.min(8, faces.length); i++) for (const bl of (process.env.BL || "0,1").split(",").map(Number)) {
    await pg.evaluate((bl) => { globalThis.__LIFE_BLINK = bl; return 1; }, bl); await wait(400);
    const r = await pg.evaluate(([id, bl]) => { const T = window.__T; let hd = null; T.scene.traverse((n) => { if (n.uuid === id) hd = n; });
      const c = T.camera; hd.updateWorldMatrix(true, false); const e = hd.matrixWorld.elements, p = { x: e[12], y: e[13], z: e[14] };
      // the face's forward: the head bone's z axis
      let fx = e[8], fz = e[10]; const L = Math.hypot(fx, fz) || 1; fx /= L; fz /= L;
      let s = 1; { let q = hd; while (q) { s *= q.scale.y; q = q.parent; } }
      const d = Math.max(0.8, s * 0.9 * 1);
      c.position.set(p.x + fx * d, p.y + d * 0.12, p.z + fz * d); c.lookAt(p.x, p.y + d * 0.1, p.z); c.updateMatrixWorld();
      T.renderer.render(T.scene, c); return T.renderer.domElement.toDataURL('image/png'); }, [faces[i], bl]);
    fs.writeFileSync(path.join(process.env.OUTD, `face${i}-${bl}.png`), Buffer.from(r.split(',')[1], 'base64'));
  }
  await pg.evaluate(() => { globalThis.__LIFE_BLINK = null; return 1; });
  log(JSON.stringify(await pg.evaluate(() => ({ hero: globalThis.__HERO_DMUT.state().life, crowd: (globalThis.__CROWD_DMUT || []).length }))));
};
