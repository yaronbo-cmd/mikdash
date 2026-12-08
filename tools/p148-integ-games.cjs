// ── u148 ── one wave-3 game through the real hall with the base: the direct link (#shir1 — the game is still locked for this child),
// "שחק", then the runs in a row, each to the base's summary: נכשל ("שוב"), רגיל ("שוב"), טוב ("שוב"), מושלם ("לשלב הבא" or home).
// Each run: the page bot of tools/p148-integ-bot.js plays it through the game's own test hook; "MODEL OK" from the rules
// (p148-integ-lib.cjs); the root left empty; the inner best score kept in G.ulam.scores; the "new" cards seen kept in G.ulam.seen.
const L = require('./p148-integ-lib.cjs');
const OPTS = {
  shir: { fail: { verses: 0 }, ok: { verses: 1 }, good: { verses: 2 }, perfect: { verses: 3 } },
  regel: { fail: { mode: 'fail' }, ok: { mode: 'ok' }, good: { mode: 'good' }, perfect: { mode: 'perfect' } },
  shayara: { fail: { keep: 0 }, ok: { keep: 1 }, good: { keep: 2 }, perfect: { keep: 3 } },
};
async function hooks(o) {
  await o.pg.evaluate(() => {
    if (window.__H148) return;
    const H = window.__H148 = { sfx: [], roots: [] };
    try { const s = window.__T.game.sfx; if (s && s.play) { const p = s.play.bind(s); s.play = (n, x) => { H.sfx.push(n); return p(n, x); }; } } catch (e) { /* */ }
    const rm = Element.prototype.remove;
    Element.prototype.remove = function () { if (this.classList && this.classList.contains('u142-run')) H.roots.push(this.children.length); return rm.call(this); };
  });
}
const takeHooks = (o) => o.pg.evaluate(() => { const H = window.__H148; const r = { sfx: [...new Set(H.sfx)], roots: H.roots.slice() }; H.sfx = []; H.roots = []; return r; });

/** one run already on screen (the game's root is up or coming): the bot, the end, the check, the answer */
async function oneRun(o, game, level, want, answer, extra = {}) {
  const { pg, wait, shot, log } = o;
  const tag = `${game}-${level}-${want}${extra.tag || ''}`;
  const s0 = await L.snap(pg);
  await L.startBot(pg, wait, game, { ...OPTS[game][want], ...(extra.opts || {}) });
  if (extra.midShot) { await wait(extra.midShot); await shot(tag + '-play'); }
  if ((want === 'fail' && game !== 'shayara') || extra.leave) await L.leaveFail(pg, wait);
  const end = await L.waitEnd(pg, wait, shot, tag);
  const last = await pg.evaluate(() => window.__ULAM_LAST), s1 = await L.snap(pg);
  const endless = String(level) === 'endless';
  const c = L.compare(s0, s1, last.rc, { game, level: String(level), grade: last.result.grade, endless, score: last.result.score });
  const h = await takeHooks(o);
  log(`${tag}: grade ${last.result.grade} (want ${want}), score ${last.result.score}, end ${end.kind}${end.cele ? ' (+celebration)' : ''}, pts ${last.rc.pts}, crowns ${last.rc.crowns}, ×${last.rc.mult}, paidToday ${s1.u.paidToday}, picks ${s0.u.picks}→${s1.u.picks}${endless ? `, record ${(s1.u.endless[game] || {}).record}, dayPaid ${(s1.u.endless[game] || {}).dayPaid}` : ''}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
  log(`  hooks: sfx ${JSON.stringify(h.sfx)}; root children when removed ${JSON.stringify(h.roots)}`);
  o.results.push({ name: `${tag} MODEL`, ok: c.ok });
  const gradeOk = extra.anyGrade ? last.result.grade !== 'fail' : last.result.grade === want;
  o.ok(`${tag}: grade ${want}, the base's summary${want === 'perfect' && !endless ? ' after the celebration' : ''}`, gradeOk && end.kind === 'base' && (want !== 'perfect' || endless || end.cele), `got ${last.result.grade}`);
  o.ok(`${tag}: root emptied`, h.roots.length >= 1 && h.roots.every((n) => n === 0), JSON.stringify(h.roots));
  if (answer) await L.answer(pg, wait, answer);
  return { s0, s1, last, end, c };
}

async function playLevels(o, game, day) {
  const { pg, shot, log, wait, click } = o;
  await pg.evaluate((t) => { window.__U143_NOW = t; }, day);
  await hooks(o);
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
  await wait(300);
  await pg.evaluate((g) => { location.hash = '#' + g + '1'; }, game); await wait(2600);
  if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); }
  await shot(`${game}-screen`);
  const side = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-side'); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; });
  log(`${game} screen side:`, side.slice(0, 260));
  await click('.u142 .u-side [data-u=play]', 'play');
  const runs = [['fail', 'again'], ['ok', 'again'], ['good', 'again'], ['perfect', 'home']];
  for (const [want, answer] of runs) await oneRun(o, game, 1, want, answer, { midShot: want === 'perfect' ? 2500 : 0 });
  await wait(1200);
  const u = await o.U();
  o.ok(`${game}: best[1] perfect, paid[1] perfect, crowns 12`, (u.best[game] || {})['1'] === 'perfect' && (u.paid[game] || {})['1'] === 'perfect' && (u.crowns[game] | 0) === 12, JSON.stringify({ best: u.best[game], crowns: u.crowns[game] }));
  o.ok(`${game}: the inner best score kept (G.ulam.scores.${game}[1])`, u.scores[game] && u.scores[game]['1'] > 0, JSON.stringify(u.scores[game]));
  log(`${game}: seen ${JSON.stringify(u.seen.filter((x) => x.startsWith(game + ':')))}; prefs ${JSON.stringify(u.prefs)}`);
  await shot(`${game}-hall-after`);
  if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close());
}
module.exports = { playLevels, oneRun, hooks, takeHooks, OPTS };
