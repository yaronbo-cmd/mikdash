module.exports = async ({ pg, st, shot, log, wait }) => {
  for (let i = 0; i < 80; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(500); }
  const W = await pg.evaluate(() => innerWidth), H = await pg.evaluate(() => innerHeight);
  const click = async (x, y) => { await pg.mouse.move(x, y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); };
  await click(66, 30); await wait(2000); await click(W - 92, H - 92); await wait(1500);
  log(JSON.stringify(await pg.evaluate(() => {
    const T = window.__T, c = T.game.h109; const Q = c.act().probe145(); const S = Q.S; const cam = window.__T.camera || null;
    const X = S.cur && S.cur.B; const A0scr = (p) => { const A = c.act().probe(); const q = A.scr(p.x, p.y + 1, p.z); return [Math.round(q.x), Math.round(q.y)]; }; const v = {}; try { c.act(); } catch (e) {}
    const cm = { p: window.__T.camera.position.toArray().map(v=>+v.toFixed(2)), t: window.__T.controls.target.toArray().map(v=>+v.toFixed(2)), fov: window.__T.camera.fov };
    const B = S.cur.B; const wp = new window.__T.Vector3(); B.pole.getWorldPosition(wp); let vis = true, o = B.pole; while (o) { if (!o.visible) vis = false; o = o.parent; }
    return { pole: wp.toArray().map(v=>+v.toFixed(2)), vis, inScene: !!B.G.parent && !!B.G.parent.parent, scr: A0scr(wp), near: window.__T.camera.near, cm, mN: { x: S.mN.x, y: S.mN.y, z: S.mN.z }, row: X && X.row.start, k: X && X.k, gy: S.mN.y, st: c.state().fov };
  })));
  await shot('cam');
};
