// shared robot steps for build 146's acts
exports.enter = async ({ st, wait, unmodal }) => { for (let i = 0; i < 40; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) return s; await wait(1000); } return null; };
exports.dims = (pg) => pg.evaluate(() => ({ W: innerWidth, H: innerHeight }));
/** one crane tick: c = { phase, h }; R dims; S state {down} */
exports.crane = async (pg, c, R, S) => {
  const rx = R.W - 104, ry = R.H - 104;
  if (c && (c.phase === 'hang' || c.phase === 'carry')) {
    if (!S.down) { await pg.mouse.move(rx, ry); await pg.mouse.down(); S.down = true; }
    await pg.mouse.move(rx, ry + (c.h > 0.7 ? 150 : 34));
  } else if (S.down) { await pg.mouse.up(); S.down = false; }
};
/** one boss blow: set the angle (left drag), then tap or hold right; b = { stage, adv, steep } */
exports.blow = async (pg, b, R, lv) => {
  const want = b.adv ? (b.adv.band === 'steep' ? 'steep' : 'flat') : (b.stage === 'f' ? 'flat' : 'steep');
  const deep = b.adv ? b.adv.depth === 'deep' : b.stage !== 'f';
  const lx = 104, ly = R.H - 104;
  if ((want === 'steep') !== !!b.steep) { await pg.mouse.move(lx, ly); await pg.mouse.down(); await pg.mouse.move(lx, ly + (want === 'steep' ? -90 : 90), { steps: 6 }); await pg.mouse.up(); await pg.waitForTimeout(120); }
  const rx = R.W - 104, ry = R.H - 104;
  await pg.mouse.move(rx, ry); await pg.mouse.down(); await pg.waitForTimeout(deep ? 480 : 60); await pg.mouse.up();
};
