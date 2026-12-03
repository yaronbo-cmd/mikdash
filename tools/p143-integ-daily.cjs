// phase "daily" (build 143): "אתגר היום" through the real hall with the base, the clock set by window.__U143_NOW.
//  A. 3.12.2026 (day 2: קלע המחצבה 2 רגיל · מגדל הנדבכים 6 טוב · לוח האוצר מחצבה 9 מושלם — the only kind of day with both wave-2
//     games): step 1 first failed on purpose (every stone wasted: "עוד לא הפעם", "נסה שוב"), then won; "לשלב הבא" → step 2 (the
//     tower, locked for this child: a "טעימה"); "לשלב הבא" → step 3 (the treasure board, the board's own hint swiped, retried while
//     under ★★★). Every run: MODEL OK from the rules (a challenge run never breaks the streak; the inner games' best untouched).
//  B. a missed day: 4.12 skipped, the morning of 5.12 — nothing moved; the card says "חדש היום!" with the red dot; the strip.
//  C. the archive: 1.12 (a week back), its step 1 (נדבכי גזית 3 רגיל) pays like today, from today's six.
//  D. the share text of 3.12.
const L = require('./p143-integ-lib.cjs');
const PL = require('./p143-integ-play.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click } = o;
  const ok = (name, c, d = '') => { o.results.push({ name, ok: !!c }); log(`${name}: ${c ? 'OK' : 'FAIL'} ${d}`); };
  await PL.hooks(o);
  const reopen = async () => { await pg.evaluate(() => window.__ULAM.close()); await wait(300); await pg.evaluate(() => window.__ULAM.open()); await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(1200); if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); } };
  const openDaily = async () => { await click('.u142 .u-card.g-daily', 'daily card'); await pg.waitForSelector('.u142 .u-game.g-daily .d-scr', { timeout: 10000 }); await wait(800); };
  async function verdict(tag) {
    await pg.waitForSelector('.d-res .d-rgo', { timeout: 240000 }); await wait(900);
    const v = await pg.evaluate(() => document.querySelector('.d-res h2').textContent);
    await shot(tag + '-verdict');
    await click('.d-res [data-u=daily-continue]', 'המשך');
    return v;
  }
  /** one step's run: play (by `how`), the verdict, the base's summary, the check; answer */
  async function step(tag, key, how, answer) {
    const s0 = await L.snap(pg);
    await how();
    const v = await verdict(tag);
    const end = await L.waitEnd(pg, wait, shot, tag);
    const last = await pg.evaluate(() => window.__ULAM_LAST), s1 = await L.snap(pg);
    const c = L.compare(s0, s1, last.rc, { game: 'daily', level: 'd' + key, grade: last.result.grade, kind: 'daily' });
    const h = await PL.takeHooks(o);
    const inner = { gazit: s1.u.best.gazit, kela: s1.u.best.kela, migdal: s1.u.best.migdal, otzar: s1.u.best.otzar };
    const same = JSON.stringify({ gazit: s0.u.best.gazit, kela: s0.u.best.kela, migdal: s0.u.best.migdal, otzar: s0.u.best.otzar }) === JSON.stringify(inner);
    log(`daily ${tag}: verdict "${v}", grade ${last.result.grade}, end ${end.kind}${end.cele ? ' (+celebration)' : ''}, pts ${last.rc.pts}, crowns ${last.rc.crowns}, ×${last.rc.mult}, streak ${s0.u.streak}→${s1.u.streak}, tries ${JSON.stringify(s1.u.daily.tries['d' + key])}, inner games' best unchanged ${same}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
    log(`  hooks: sfx ${JSON.stringify(h.sfx)} haptic ${h.hap}; root children when removed ${JSON.stringify(h.roots)}`);
    o.results.push({ name: `daily ${tag} MODEL`, ok: c.ok && same });
    ok(`daily ${tag}: root emptied, sounds, haptics`, h.roots.length === 1 && h.roots[0] === 0 && h.sfx.length >= 3 && h.hap > 0);
    const hasNext = !!(await pg.$('.b41-sumL [data-a=next]'));
    if (answer) await L.answer(pg, wait, answer);
    return { v, last, s0, s1, end, hasNext };
  }
  async function otzarBoard(tag) {
    await pg.waitForFunction(() => window.__M3_TEST && window.__M3_TEST.s && document.querySelector('.u142-run'), null, { timeout: 30000 }); await wait(1500);
    let n = 0;
    for (let i = 0; i < 200; i++) {
      if (await pg.$('.d-res')) break;
      if (!(await pg.$('.u142-run'))) break;
      const m = await pg.evaluate(() => { const T = window.__M3_TEST; try { const p = window.__M3B.pick() || T.hint(); if (!p) return null; T.view.hint(p); return window.__UX24_M3; } catch (e) { return null; } });
      if (m && m.length === 2) { await pg.mouse.move(m[0].x, m[0].y); await pg.mouse.down(); await pg.mouse.move((m[0].x + m[1].x) / 2, (m[0].y + m[1].y) / 2, { steps: 3 }); await pg.mouse.move(m[1].x, m[1].y, { steps: 3 }); await pg.mouse.up(); n++; if (n === 3) await shot(tag + '-board'); }
      await wait(700);
    }
    return n;
  }
  async function gazitBoard(tag) {
    await pg.waitForFunction(() => window.__GZ && window.__GZ(), null, { timeout: 20000 }); await wait(1300);
    for (let k = 0; k < 300; k++) {
      const m = await pg.evaluate(() => { const z = window.__GZ(); if (!z || z.over || z.game.status !== 'play') return null; const p = window.__GZB.pick(z.game); return p && { from: z.grab(p.slot), to: z.dropAt(p.slot, p.r, p.c) }; });
      if (!m) break;
      await pg.mouse.move(m.from.x, m.from.y); await pg.mouse.down();
      for (let s = 1; s <= 8; s++) { await pg.mouse.move(m.from.x + (m.to.x - m.from.x) * s / 8, m.from.y + (m.to.y - m.from.y) * s / 8); await wait(12); }
      await pg.mouse.up(); await wait(260);
      if (k === 5) await shot(tag + '-gazit');
    }
  }

  /* ── A: 3.12.2026 ── */
  await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, 3));
  await reopen();
  const card = await pg.evaluate(() => { const c = document.querySelector('.u142 .u-card.g-daily'); return { tag: [...c.querySelectorAll('.u-tag')].map((t) => t.textContent).join(), dot: !!c.querySelector('.u-dot'), rows: [...c.querySelectorAll('.d-crows li')].map((l) => l.textContent.trim().replace(/\s+/g, ' ')) }; });
  log('daily card 3.12:', JSON.stringify(card));
  await shot('daily-hall-3.12');
  await openDaily(); await shot('daily-screen-3.12');
  const steps = await pg.evaluate(() => [...document.querySelectorAll('.d-step')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  log('3.12 steps:', steps.join(' | '));
  ok('3.12: the steps are kela 2 · migdal 6 · otzar quarry 9', /קלע המחצבה/.test(steps[0]) && /מגדל הנדבכים/.test(steps[1]) && /לוח האוצר/.test(steps[2]) && card.tag === 'חדש היום!' && card.dot, steps.join(' | '));
  await click('[data-u=daily-play-0]', 'play step 1'); await wait(500); await shot('daily-3.12-step1-intro');
  const a1 = await step('A1-fail', 20261203, () => PL.kela(o, 'daily-A1-fail', { waste: 3, shots: false }), 'again');
  ok('A step 1 failed on purpose: "עוד לא", nothing paid, the streak kept, "נסה שוב" offered', /עוד לא/.test(a1.v) && a1.last.result.grade === 'fail' && a1.last.rc.pts === 0 && a1.s1.u.streak === a1.s0.u.streak);
  const a1b = await step('A1', 20261203, () => PL.kela(o, 'daily-A1', { waste: 0 }), 'next');
  ok('A step 1 won: ok (100 · 8)', /הושלם/.test(a1b.v) && a1b.last.result.grade === 'ok' && a1b.last.rc.pts === 100 && a1b.last.rc.crowns === 8 && a1b.hasNext);
  const a2 = await step('A2', 20261203, () => PL.migdal(o, 'daily-A2', {}), 'next');
  ok('A step 2 (the tower, a taste for this child) won: good (+100 · +2)', /הושלם/.test(a2.v) && a2.last.result.grade === 'good' && a2.last.rc.pts === 100 && a2.last.rc.crowns === 2 && a2.hasNext);
  let a3 = null;
  for (let k = 0; k < 3; k++) {
    a3 = await step('A3' + (k ? '-retry' + k : ''), 20261203, () => otzarBoard('daily-A3-' + k), null);
    if (a3.last.result.grade === 'perfect' || k === 2) { await L.answer(pg, wait, 'home'); break; }
    await L.answer(pg, wait, 'again');
  }
  ok('A step 3 (the treasure board, ★★★): perfect (+200 · +2), the celebration, no "next"', a3.last.result.grade === 'perfect' && a3.last.rc.crowns === 2 && a3.end.cele && !a3.hasNext, `tries ${JSON.stringify(a3.s1.u.daily.tries.d20261203)}`);
  await wait(1200); await shot('daily-hall-after-3.12');
  const cardA = await pg.evaluate(() => { const c = document.querySelector('.u142 .u-card.g-daily'); return { tag: !!c.querySelector('.u-tag'), dot: !!c.querySelector('.u-dot'), stars: c.querySelectorAll('.d-cfoot .d-stars em.on').length }; });
  ok('A: the card after ★★★ (no tag, no dot, 3 stars)', !cardA.tag && !cardA.dot && cardA.stars === 3, JSON.stringify(cardA));

  /* ── D: the share text ── */
  await openDaily(); await pg.evaluate(() => { window.__U143_NOSHARE = 1; }); await click('[data-u=daily-share]', 'share'); await wait(400); await shot('daily-share-3.12');
  const share = await pg.evaluate(() => window.__U143_LASTSHARE);
  log('share:\n' + share);
  ok('D: the share text (date, ★★★, three lines with tries, no name)', /^אתגר היום · 3\.12\.2026\n★★★\n1 ➶ קלע המחצבה ✓ 2\n2 ▥ מגדל הנדבכים ✓ 1\n3 ◆ לוח האוצר ✓ \d+$/.test(share) && !/הכהן שלי/.test(share));

  /* ── B: a missed day (4.12); the morning of 5.12 ── */
  const before = await o.U();
  await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, 5, 9));
  await reopen(); await shot('daily-hall-5.12');
  const after = await o.U();
  const strip = (u) => { const x = { ...u }; delete x.day; delete x.paidToday; delete x.picksDay; return JSON.stringify(x); };
  const cardB = await pg.evaluate(() => { const c = document.querySelector('.u142 .u-card.g-daily'); return { tag: [...c.querySelectorAll('.u-tag')].map((t) => t.textContent).join(), dot: !!c.querySelector('.u-dot') }; });
  ok('B: the missed day changed no field; the card "חדש היום!" with the red dot', strip(before) === strip(after) && !(after.best.daily || {}).d20261204 && after.paidToday === 0 && cardB.tag === 'חדש היום!' && cardB.dot, JSON.stringify(cardB));
  await openDaily(); await shot('daily-screen-5.12');
  const stripB = await pg.evaluate(() => [...document.querySelectorAll('.d-day')].map((d) => `${d.dataset.u.slice(-2)}:${d.querySelectorAll('.d-stars em.on').length}${d.classList.contains('today') ? 'T' : ''}`));
  ok('B: the strip (5.12 today, 4.12 empty, 3.12 ★★★)', stripB[0] === '05:0T' && stripB[1] === '04:0' && stripB[2] === '03:3', stripB.join(' '));

  /* ── C: the archive: 1.12, step 1 ── */
  await click('[data-u=daily-day-20261201]', '1.12'); await wait(600); await shot('daily-archive-1.12');
  await click('[data-u=daily-play-0]', 'play 1.12 step 1');
  let c1 = null;
  for (let k = 0; k < 4; k++) { c1 = await step('C1' + (k ? '-retry' + k : ''), 20261201, () => gazitBoard('daily-C1-' + k), null); if (/הושלם/.test(c1.v) || k === 3) { await L.answer(pg, wait, 'home'); break; } await L.answer(pg, wait, 'again'); }
  ok('C: an archive date pays like today (ok, 100), from today\'s six', /הושלם/.test(c1.v) && c1.last.rc.pts === 100 && c1.s1.u.paidToday === c1.s0.u.paidToday + 1 && c1.s1.u.day === 20261205 && c1.s1.u.paid.daily.d20261201 === 'ok');
  await wait(800);
  await pg.evaluate(() => window.__ULAM.close());
};
