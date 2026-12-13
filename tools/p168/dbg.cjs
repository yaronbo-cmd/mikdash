module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 30; i++) { await unmodal(); await pg.evaluate(() => { const q = (s) => document.querySelector(s); const b = q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]') || q('.gm-modal button'); if (b) b.click(); try { window.__T.game.base141.ui.closeHome(); } catch (e) {} return 1; }); await wait(400); }
  await pg.evaluate(() => { const X = window.__T.game.h109.X, h = X.hero; h.setPos(150, -96, 0.4); h.workpiece('rough', { x: 150, z: -96, face: [150, -90] }); return 1; });
  await wait(1000);
  await pg.evaluate(() => { window.__T.game.h109.X.hero.act('dress', null); return 1; });
  for (let i = 0; i < 6; i++) { await wait(400); log(JSON.stringify(await pg.evaluate(() => { const H = globalThis.__HERO_DMUT, h = window.__T.game.h109.X.hero, m = h.mesh;
    const ob = m.skeleton.bones.find((b) => b.name === 'hero-uArmR'); const mb = []; H.holder.traverse((n) => { if (n.name === 'mixamorig:RightArm') mb.push(n); });
    const sk = []; H.holder.traverse((n) => { if (n.isSkinnedMesh) sk.push(n.skeleton.bones.length + ':' + (n.skeleton.bones.includes(mb[0]))); });
    return { st: H.state(), stroke: h.stroke, old: ob.quaternion.toArray().map((v) => +v.toFixed(2)), meshy: mb.map((b) => b.quaternion.toArray().map((v) => +v.toFixed(2))), sk, vis: m.visible }; }))); }
};
