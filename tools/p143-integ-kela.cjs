// phase "kela" (build 143): the hall (7 cards) → the kela card → level 1 → three real runs by the mouse, each to the base's summary:
// רגיל (two wasted throws, then the bot), "נסה שוב" → טוב (one wasted), "נסה שוב" → מושלם (the bot's first throw) → "לשלב הבא"
// (level 2 opens) → out from its pause menu (no trace) → the hall. Each run: "MODEL OK" from the rules (lib), the sounds and haptic
// hooks, the root left empty. The day is set with __U143_NOW (10.12.2026) so the six are fresh.
const L = require('./p143-integ-lib.cjs');
const PL = require('./p143-integ-play.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  const ok = (name, c, d = '') => { o.results.push({ name, ok: !!c }); log(`${name}: ${c ? 'OK' : 'FAIL'} ${d}`); };
  await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, 10));
  await PL.hooks(o);
  if (await pg.$('.u142 .u-hall')) await pg.evaluate(() => window.__ULAM.close());
  await pg.evaluate(() => window.__ULAM.open()); await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(1500);
  if (await pg.$('.u-cere')) { await shot('kela-bniya-ceremony'); await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
  await shot('kela-hall');
  const order = await pg.evaluate(() => [...document.querySelectorAll('.u142 .u-cards .u-card')].map((c) => c.dataset.g + (c.classList.contains('locked') ? '(locked)' : '')));
  ok('hall: 7 cards in the spec order', order.map((x) => x.replace('(locked)', '')).join() === 'daily,otzar,kela,gazit,chevel,migdal,chafira', order.join(' · '));
  const tagK = await pg.evaluate(() => { const c = document.querySelector('.u142 .u-card.g-kela'); return [...c.querySelectorAll('.u-tag')].map((t) => t.textContent); });
  ok('kela card: "חדש" before the first run', tagK.includes('חדש'), JSON.stringify(tagK));
  await click('.u142 .u-card.g-kela', 'kela card'); await wait(900); await shot('kela-screen');
  const goals = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-side'); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; });
  log('kela screen side:', goals.slice(0, 300));
  await click('.u142 [data-u="lv-1"]', 'level 1'); await click('.u142 .u-side [data-u=play]', 'play');
  async function run(tag, waste, want, answer) {
    const s0 = await L.snap(pg);
    const p = await PL.kela(o, tag, { waste });
    const end = await L.waitEnd(pg, wait, shot, tag);
    const last = await pg.evaluate(() => window.__ULAM_LAST), s1 = await L.snap(pg);
    const c = L.compare(s0, s1, last.rc, { game: 'kela', level: '1', grade: last.result.grade });
    const h = await PL.takeHooks(o);
    log(`kela ${tag}: throws ${p.throws} (wasted ${p.wasted}, taps ${p.taps}, cards ${p.cards}), grade ${last.result.grade} (want ${want}), score ${last.result.score}, end ${end.kind}${end.cele ? ' (+celebration)' : ''}, pts ${last.rc.pts}, crowns ${last.rc.crowns}, ×${last.rc.mult}, paidToday ${s1.u.paidToday}, picks ${s0.u.picks}→${s1.u.picks}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
    log(`  hooks: sfx ${JSON.stringify(h.sfx)} haptic ${h.hap}; root children when removed ${JSON.stringify(h.roots)}`);
    o.results.push({ name: `kela ${tag} MODEL`, ok: c.ok });
    ok(`kela ${tag}: grade ${want}`, last.result.grade === want && end.kind === 'base' && (want !== 'perfect' || end.cele));
    ok(`kela ${tag}: root emptied, sounds and haptics`, h.roots.length === 1 && h.roots[0] === 0 && h.sfx.length >= 3 && h.hap > 0);
    if (answer) await L.answer(pg, wait, answer);
    return { s0, s1, last };
  }
  await run('kela-l1-ok', 2, 'ok', 'again');
  await run('kela-l1-good', 1, 'good', 'again');
  await run('kela-l1-perfect', 0, 'perfect', 'next');
  // level 2 opened by "next": out from the pause menu leaves no trace
  const q0 = await L.snap(pg);
  for (let i = 0; i < 60 && !(await pg.evaluate(() => window.__KB.st() && window.__KB.st().ready)); i++) { const b = await pg.$('.kl-ov.on .kl-btn'); if (b) await b.click(); await wait(200); }
  const lv2 = await pg.evaluate(() => { const h = document.querySelector('.u142-run'); return h && h.__kela ? h.__kela.L.n : null; });
  const pz = await pg.evaluate(() => window.__KB.st().pause);
  await pg.mouse.click(pz.x + pz.width / 2, pz.y + pz.height / 2); await wait(450); await shot('kela-l2-pause');
  await click('.kl-ov.on .kl-btn[data-a=quit]', 'quit'); await wait(1200);
  const q1 = await L.snap(pg);
  ok('kela: "next" opened level 2; out from pause leaves no trace, back on the kela screen', lv2 === 2 && JSON.stringify(q0.u) === JSON.stringify(q1.u) && q0.score === q1.score && !!(await pg.$('.u142 .u-game.g-kela')), `level ${lv2}`);
  await PL.takeHooks(o);
  await shot('kela-screen-after');
  const k1 = await pg.evaluate(() => [...document.querySelectorAll('.u142 [data-u^="lv-"]')].slice(0, 3).map((b) => b.dataset.u + (b.classList.contains('locked') ? ':locked' : '') + (b.classList.contains('done') ? ':done' : '')));
  ok('kela screen: level 1 done (★★★), level 2 open, 3 locked', /lv-1:done/.test(k1[0]) && k1[1] === 'lv-2' && /locked/.test(k1[2]), k1.join(' '));
  const sc = await pg.evaluate(() => JSON.parse(JSON.stringify(window.__ULAM.state().scores)));
  ok('kela: inner best score saved (G.ulam.scores.kela[1])', sc.kela && sc.kela['1'] > 0, JSON.stringify(sc));
  await pg.evaluate(() => window.__ULAM.close()); await wait(500);
};
