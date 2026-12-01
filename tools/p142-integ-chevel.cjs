// phase "chevel": from the hall (open at 100 crowns), level 1 played with the mouse on the left thumb stick, steered by the model's own
// careful-loop hint (the page runs with window.__CHEVEL_DEBUG), until caught or CAP game seconds → "סיים ושמור" → the base's summary
const L = require('./p142-integ-lib.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click, box } = o;
  const CAP = +(process.env.CHEVEL_CAP || 70);
  const vp = pg.viewportSize();
  if (!(await pg.$('.u142 .u-hall'))) await pg.evaluate(() => { window.__ULAM.open(); });
  await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(800);
  log('chevel card open:', !!(await pg.$('.u142 .u-card.g-chevel.open')), 'chafira card locked:', !!(await pg.$('.u142 .u-card.g-chafira.locked')), 'road', (await L.snap(pg)).u.bniya);
  await click('.u142 .u-card.g-chevel', 'chevel card'); await wait(700); await shot('chevel-screen');
  await click('.u142 [data-u="lv-1"]', 'level 1'); await click('.u142 .u-side [data-u=play]', 'play');
  const s0 = await L.snap(pg);
  await pg.waitForSelector('.u142-run .chv-cta', { timeout: 20000 }); await wait(500); await shot('chevel-card');
  const go = await pg.evaluate(() => { const b = [...document.querySelectorAll('.u142-run .chv-cta')].find((e) => e.textContent.includes('יוצאים')); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await pg.mouse.click(go.x, go.y); await wait(300);
  const base = { x: Math.round(vp.width * 0.2), y: Math.round(vp.height * 0.62) };
  await pg.mouse.move(base.x, base.y); await pg.mouse.down();
  let st = null, shots = 0;
  for (;;) {
    st = await pg.evaluate(() => { const d = window.__chevel; if (!d) return { gone: true }; const M = d.M; return { a: M.botAngle(), t: M.t, over: M.over, peak: M.peak, ended: d.ended }; });
    if (st.gone || st.over || st.ended || st.t >= CAP) break;
    if (st.a != null) await pg.mouse.move(base.x + Math.cos(st.a) * 46, base.y + Math.sin(st.a) * 46, { steps: 1 });
    if (shots === 0 && st.t > 25) { shots++; await shot('chevel-mid'); }
    await wait(50);
  }
  await pg.mouse.up();
  log('chevel round:', JSON.stringify(st));
  if (st.over === 'caught' || st.over === 'full') {
    await wait(1600); await shot('chevel-caught');
    const b = await pg.evaluate(() => { const e = [...document.querySelectorAll('.u142-run .chv-cta')].find((x) => x.textContent.includes('המשך')); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    if (b) await pg.mouse.click(b.x, b.y);
  } else {
    await click('.u142-run .chv-btn', 'pause'); await wait(300); await shot('chevel-pause');
    const sv = await pg.evaluate(() => { const e = [...document.querySelectorAll('.u142-run .chv-sec')].find((x) => x.textContent.includes('סיים ושמור')); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await pg.mouse.click(sv.x, sv.y);
  }
  const end = await L.waitEnd(pg, wait, shot, 'chevel-l1');
  const last = await pg.evaluate(() => window.__ULAM_LAST);
  const s1 = await L.snap(pg);
  const c = L.compare(s0.u, s1.u, last.rc, s1.score - s0.score, { game: 'chevel', level: '1', grade: last.result.grade });
  log(`chevel l1: grade ${last.result.grade}, peak ${last.result.score}, end ${end.kind}${end.cele ? ' (+celebration)' : ''}, pts ${last.rc.pts}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
  await L.answer(pg, wait, 'home'); await wait(800);
  log('chevel: home → hall', !!(await pg.$('.u142 .u-hall')));
};
