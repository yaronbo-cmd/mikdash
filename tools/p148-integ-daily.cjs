// phase "daily" (build 148, spec gal-3 §1.4, §6.2): "אתגר היום" with nine games, through the real hall with the base, today 10.12.2026
// (window.__U143_NOW). SWITCH3 = 3.12.2026.
//  A. before SWITCH3: the archive day 2.12 shows build 143's three steps (חבל המידה 1 · החפירה 3 · מגדל הנדבכים 23), 1.12 too
//     (נדבכי גזית 3 · קלע המחצבה 7 · החפירה 1); from SWITCH3 the nine-game formula: 3.12 = נדבכי גזית 3 · חבל המידה 4 · החפירה 1.
//  B. after SWITCH3, a step of every new game, played in the challenge (step 1 of its date; the game is still locked for this child:
//     a "טעימה"): 4.12 שיר הלויים 2 רגיל, 7.12 עולה הרגל 1 רגיל, 10.12 (today) שיירת הגמלים 1 רגיל. Each: MODEL OK (a challenge run),
//     the inner game's own best untouched.
//  C. the share text of 10.12 names the new game with its symbol (∿).
const L = require('./p148-integ-lib.cjs');
const G = require('./p148-integ-games.cjs');
module.exports = async (o) => {
  const { pg, shot, log, wait, click, ok } = o;
  await G.hooks(o);
  await pg.evaluate((t) => { window.__U143_NOW = t; }, L.dayAt(2026, 12, 10));
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
  await wait(300);
  await pg.evaluate(() => { location.hash = '#daily'; }); await wait(2800);
  if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
  await pg.waitForSelector('.u142 .u-game.g-daily .d-scr', { timeout: 15000 }); await wait(800);
  await shot('daily-screen-10.12');
  const stepsOf = () => pg.evaluate(() => [...document.querySelectorAll('.d-step')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  const day = async (key) => {
    // the strip shows a week: "שבוע קודם" / "שבוע הבא" until the date is on it
    for (let k = 0; k < 6 && !(await pg.$(`[data-u=daily-day-${key}]`)); k++) {
      const shown = await pg.evaluate(() => [...document.querySelectorAll('.d-day')].map((d) => +d.dataset.u.slice(-8)).filter((x) => x > 0));
      await click(Math.min(...shown) > key ? '[data-u=daily-older]' : '[data-u=daily-newer]', 'week'); await wait(500);
    }
    await click(`[data-u=daily-day-${key}]`, String(key)); await wait(700); return stepsOf();
  };
  const today = await stepsOf();
  log('10.12 steps:', today.join(' | '));
  // ── u148 review 1 ── "היום: 0/3" at the top, the tasting step's gold "טעימה: שיירת הגמלים"
  const top0 = await pg.evaluate(() => { const e = document.querySelector('.d-dtitle .d-ctoday'); return e ? e.textContent : ''; });
  ok('review 1: the screen says "היום: 0/3" at the top; step 1 is "טעימה: שיירת הגמלים"', top0 === 'היום: 0/3' && /טעימה: שיירת הגמלים/.test(today[0]), top0);
  ok('10.12 (after SWITCH3): שיירת הגמלים 1 · נדבכי גזית 8 · קלע המחצבה 15', /שיירת הגמלים/.test(today[0]) && /נדבכי גזית/.test(today[1]) && /קלע המחצבה/.test(today[2]), today.join(' | '));
  /* ── A ── */
  for (const [key, re, what] of [
    [20261202, [/חבל המידה/, /החפירה/, /מגדל הנדבכים/], 'build 143\'s 2.12'],
    [20261201, [/נדבכי גזית/, /קלע המחצבה/, /החפירה/], 'build 143\'s 1.12'],
    [20261203, [/נדבכי גזית/, /חבל המידה/, /החפירה/], 'SWITCH3 3.12: the nine-game formula, j = 0'],
  ]) {
    const st = await day(key); await shot(`daily-archive-${key}`);
    ok(`A ${key}: ${what}`, st.length === 3 && re.every((r, i) => r.test(st[i])), st.join(' | '));
  }
  /* ── B ── */
  async function playStep(key, game, opts, want) {
    await day(key);
    const st = await stepsOf();
    await shot(`daily-${key}-before`);
    await click('[data-u=daily-play-0]', `play ${key} step 1`);
    const s0 = await L.snap(pg);
    await L.startBot(pg, wait, game, opts);
    await pg.waitForSelector('.d-res .d-rgo', { timeout: 240000 }); await wait(900);
    const v = await pg.evaluate(() => document.querySelector('.d-res h2').textContent);
    const tb = await pg.evaluate(() => { const e = document.querySelector('.d-res .d-rtaste'); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; });
    const need = { shir: 400, regel: 500, shayara: 600 }[game], name = { shir: 'שיר הלויים', regel: 'עולה הרגל', shayara: 'שיירת הגמלים' }[game];
    ok(`review 1: ${key} the tasting result shows "עוד N כתרים לפתיחת ${name}" and its bar`, new RegExp(`עוד \\d+ כתרים לפתיחת ${name}`).test(tb) && tb.includes(`/ ${need}`), tb);
    await shot(`daily-${key}-${game}-verdict`);
    await click('.d-res [data-u=daily-continue]', 'המשך');
    const end = await L.waitEnd(pg, wait, shot, `daily-${key}`);
    const last = await pg.evaluate(() => window.__ULAM_LAST), s1 = await L.snap(pg);
    const c = L.compare(s0, s1, last.rc, { game: 'daily', level: 'd' + key, grade: last.result.grade, kind: 'daily' });
    const same = JSON.stringify(s0.u.best[game] || null) === JSON.stringify(s1.u.best[game] || null) && JSON.stringify(s0.u.crowns[game] || 0) === JSON.stringify(s1.u.crowns[game] || 0);
    const h = await G.takeHooks(o);
    log(`daily ${key} (${st[0]}): verdict "${v}", grade ${last.result.grade}, end ${end.kind}, pts ${last.rc.pts}, crowns ${last.rc.crowns}, streak ${s0.u.streak}→${s1.u.streak}, tries ${JSON.stringify(s1.u.daily.tries['d' + key])}, the inner game's best and crowns untouched ${same}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
    o.results.push({ name: `daily ${key} ${game} MODEL`, ok: c.ok && same });
    ok(`daily ${key}: step 1 (${game}) won: ${want}, 100 points · 8 crowns, root emptied`, /הושלם/.test(v) && last.result.grade === 'ok' && last.rc.pts === 100 && last.rc.crowns === 8 && h.roots.every((n) => n === 0), JSON.stringify(h.roots));
    await L.answer(pg, wait, 'home'); await wait(1200);
    if (await pg.$('.u142 .u-hall') && !(await pg.$('.u142 .u-game.g-daily'))) { await click('.u142 .u-card.g-daily', 'daily card'); await pg.waitForSelector('.u142 .u-game.g-daily .d-scr', { timeout: 10000 }); await wait(800); }
  }
  await playStep(20261204, 'shir', { verses: 1 }, 'שיר הלויים 2 רגיל');
  await playStep(20261207, 'regel', { mode: 'ok' }, 'עולה הרגל 1 רגיל');
  await playStep(20261210, 'shayara', { keep: 3 }, 'שיירת הגמלים 1 רגיל');
  /* ── C ── */
  await day(20261210);
  await pg.evaluate(() => { window.__U143_NOSHARE = 1; }); await click('[data-u=daily-share]', 'share'); await wait(400); await shot('daily-share-10.12');
  const share = await pg.evaluate(() => window.__U143_LASTSHARE);
  log('share:\n' + share);
  ok('C: the share text names שיירת הגמלים with ∿', /^אתגר היום · 10\.12\.2026\n★☆☆\n1 ∿ שיירת הגמלים ✓ 1\n2 ▦ נדבכי גזית ·\n3 ➶ קלע המחצבה ·$/.test(share || ''), JSON.stringify(share));
  // ── u148 review 1 ── the hall's daily card: "היום: 1/3 ✓" at the top
  await pg.evaluate(() => window.__ULAM.close()); await wait(300);
  await pg.evaluate(() => { window.__ULAM.open(); }); await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(1500);
  await shot('daily-hall-card');
  const cardTop = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-card.g-daily .d-ctoday'); return e ? e.textContent : ''; });
  ok('review 1: the hall\'s daily card says "היום: 1/3 ✓"', cardTop === 'היום: 1/3 ✓', cardTop);
  const u = await o.U();
  ok('B: three dates paid from today\'s six (paidToday 3)', u.paidToday === 3 && ['d20261204', 'd20261207', 'd20261210'].every((k) => (u.best.daily || {})[k] === 'ok'), JSON.stringify(u.best.daily));
  await pg.evaluate(() => window.__ULAM.close());
};
