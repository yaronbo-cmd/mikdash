// build 165 — the haul act played by touch at 640×360: "צאו!", then the right hand's drags set the wraps by the road ahead (the robot
// reads the model's ground and speed, as a child reads the road and the rope), level B steers and stops in the bays, level C the beam.
module.exports = async ({ pg, st, shot, log, wait }) => {
  const A = () => pg.evaluate(() => { const a = window.__T.game.h109.act(); const P = a && a.probe && a.probe(); if (!P || !P.model || !P.bot) return null; const M = P.model; const i = M.sec(); return { lv: M.lv, s: M.s, v: M.v, want: M.want, wraps: M.wraps, g: M.groundAt(M.s), nx: M.road()[i + 1] || null, toB: (i + 1) * 10 - M.s, L: M.L(), done: M.done, inBay: M.inBay(), y: M.y, tilt: M.tiltAt(M.s), beam: M.beam, go: P.bot.go(), post: P.bot.post(), flowing: M.flowing, n: M.road().length, landed: P.landed }; });
  let s = null; for (let i = 0; i < 40; i++) { s = await A(); if (s && s.landed) break; await wait(500); }
  if (!s) { log('no act'); return; }
  await shot('start');
  await shot("fly"); await pg.mouse.click(320, 180); await wait(300);   // the first tap skips the road flight
  await pg.mouse.click(s.go.x, s.go.y); await wait(200);
  const K = { s: 0.30, p: 0.15, g: -0.05, t: 0, e: 0.5, b: -0.6 }, WR = [0, -0.1, -0.25, -0.45];
  let shots = 0;
  for (let it = 0; it < 900; it++) {
    s = await A(); if (!s || s.done) break;
    let g2 = s.g; if (s.nx && s.toB <= 3) g2 = s.nx;
    const aim = s.g === 't' || (s.nx === 't' && s.toB <= 4) ? 0.68 : 0.95;
    let n = 0, best = 9; for (let c = 0; c <= 3; c++) { const e = Math.abs(s.v + (K[g2] + WR[c]) * 0.6 - aim); if (e < best) { best = e; n = c; } }
    if (s.v > 1.25) n = 3; if (s.v < 0.58) n = 0;
    if (s.L - s.s < 8) { const d = s.L - s.s; n = 0; for (let c = 0; c <= 3; c++) if (s.v + (K.b + WR[c]) * d / 10 >= 0.22) n = c; }
    let dx = 0; if (s.lv === 3 && s.tilt !== s.beam) dx = (s.tilt - s.beam) * 64;
    if (n !== s.want || dx) { const dy = (n - s.want) * 44; await pg.mouse.move(500, 180); await pg.mouse.down(); for (let k = 1; k <= 4; k++) { await pg.mouse.move(500 + dx * k / 4, 180 + dy * k / 4); } await pg.mouse.up(); }
    if (s.lv === 2) { const steer = Math.max(-1, Math.min(1, 2 * s.y)); if (Math.abs(steer) > 0.15) { await pg.mouse.move(140, 250); await pg.mouse.down(); await pg.mouse.move(140 + steer * 40, 250); await pg.mouse.up(); } }
    if (it % 60 === 30 && shots < 3) { shots++; await shot('run'); }
    await wait(60);
  }
  s = await A(); log('end', JSON.stringify(s && { s: s.s.toFixed(1), flowing: s.flowing, n: s.n, done: s.done }));
  for (let i = 0; i < 20; i++) { const q = await st(); if (!q.act) break; await wait(500); }
  const site = await pg.evaluate(() => { const g = window.__T.game; const s7 = (g.G || g.state || {}).h165 || {}; return { v7: s7.v7, regions: s7.regions, res: s7.res }; });
  log('site', JSON.stringify(site).slice(0, 700));
};
