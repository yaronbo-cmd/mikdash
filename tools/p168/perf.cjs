// p168: renderer cost on a page after load (draw calls, triangles, geometries, textures, JS heap) — Meshy on vs ?dmut=0
module.exports = async ({ pg, log, wait, unmodal }) => {
  for (let i = 0; i < 12; i++) { await unmodal(); await wait(1000); }
  const r = await pg.evaluate(() => { const T = window.__T, R = T.renderer; R.info.autoReset = false; const sm = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = false; R.info.reset(); try { T.render ? T.render() : R.render(T.scene, T.camera); } catch (e) { R.render(T.scene, T.camera); }
    R.shadowMap.autoUpdate = sm; const i = R.info; return { calls: i.render.calls, tris: i.render.triangles, geo: i.memory.geometries, tex: i.memory.textures, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(0) : null, crowd: (globalThis.__CROWD_DMUT || []).map((c) => c.state().shown) }; });
  log('perf', JSON.stringify(r));
};
