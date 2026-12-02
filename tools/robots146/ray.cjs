module.exports = async ({ pg, st, log, wait, unmodal }) => {
  for (let i = 0; i < 40; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(1000); }
  await wait(1500);
  const r = await pg.evaluate(() => { const X = window.__T.game.h109.X, T = X.THREE, rc = new T.Raycaster(); const out = [];
    for (const [sx, sy] of [[700, 300], [650, 250], [800, 350]]) { rc.setFromCamera(new T.Vector2(sx / innerWidth * 2 - 1, -sy / innerHeight * 2 + 1), X.camera); const h = rc.intersectObjects(X.scene.children, true).filter((q) => { let o = q.object; if (!o.isMesh || (o.material && o.material.transparent)) return false; while (o) { if (!o.visible) return false; o = o.parent; } return true; })[0]; if (!h) { out.push(null); continue; } const names = []; let o = h.object; while (o && names.length < 6) { names.push(o.name || o.type); o = o.parent; } out.push({ d: +h.distance.toFixed(1), p: [h.point.x, h.point.y, h.point.z].map((v) => +v.toFixed(1)), names }); }
    const gs = []; X.scene.traverse((o) => { if (o.name === "stage-wall") gs.push([o.visible, o.parent && o.parent.name, o.children.length]); }); return { gs, sw: !!window.__H146_SW, old: window.__H146_SW && window.__H146_SW.old && window.__H146_SW.old.visible, cam: X.camera.position.toArray().map((v) => +v.toFixed(1)), out }; });
  log(JSON.stringify(r));
};
