// lowers every stone of a crane act: the rope held down, slow near the seat; screenshots on the way
module.exports = async ({ pg, st, shot, log, wait, errs, unmodal }) => {
  for (let i = 0; i < 40; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(1000); }
  await wait(800); await shot('start');
  const R = await pg.evaluate(() => ({ W: innerWidth, H: innerHeight })); const rx = R.W - 104, ry = R.H - 104;
  let down = false, shots = 0, t0 = Date.now();
  while (Date.now() - t0 < 150000) {
    const s = await st(); const a = s && s.act; if (!a || a.finished || s.phase !== 'act') { log('out', s && s.phase); break; }
    const c = a.crane || a; const ph = c.phase, h = c.h;
    if (ph === 'hang' || ph === 'carry') {
      if (!down) { await pg.mouse.move(rx, ry); await pg.mouse.down(); down = true; }
      await pg.mouse.move(rx, ry + (h > 0.7 ? 150 : 34));
      if (h < 1.2 && shots < 2) { shots++; await shot('near' + shots); }
    } else if (down) { await pg.mouse.up(); down = false; }
    await wait(120);
  }
  if (down) await pg.mouse.up();
  await wait(1500); await shot('end');
  log(JSON.stringify((await st())), 'flaws');
};
