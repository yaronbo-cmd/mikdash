// ── u148 ── the build-148 integration robot's checks: build 143's (tools/p143-integ-lib.cjs: a run's change of G.ulam computed HERE from
// the specs' rules, independently of model.js), with wave 3's PICK_GAMES (gal-3 §1.3: + shir, regel, shayara). The end helpers are
// build 142's (waitEnd, answer), and play(o, game, tag, how) runs one game through the hall's flow to the end of its chain.
const L142 = require('./p142-integ-lib.cjs');
const GR = ['fail', 'ok', 'good', 'perfect'], gi = (g) => Math.max(0, GR.indexOf(g));
const P = { fail: 0, ok: 100, good: 200, perfect: 400 }, C = { fail: 0, ok: 8, good: 10, perfect: 12 };
const PICK_GAMES = ['otzar', 'gazit', 'chevel', 'kela', 'migdal', 'daily', 'shir', 'regel', 'shayara'];
const PRIZE_AT = [[250, 'pin'], [500, 'frame'], [750, 'color'], [1000, 'title']];
function expect(u0, { game, level, grade, endless, kind, score }) {
  const lv = String(level), daily = kind === 'daily' || game === 'daily';
  const prev = endless ? ((u0.endless[game] && u0.endless[game].dayPaid) || 'fail') : ((u0.paid[game] && u0.paid[game][lv]) || 'fail');
  const room = u0.paidToday < 6, pays = room && gi(grade) > gi(prev);
  const streak = grade === 'perfect' ? u0.streak + 1 : daily ? u0.streak : 0;
  const mult = daily && grade !== 'perfect' ? 1 : streak >= 3 ? 2 : streak === 2 ? 1.5 : 1;
  const b0 = u0.best[game] && u0.best[game][lv];
  const pick = grade === 'perfect' && PICK_GAMES.includes(game) && u0.picksDay < 2 ? 1 : 0;
  const gain = pays ? C[grade] - C[prev] : 0;
  const life0 = ((u0.atara[game] | 0) * 1000) + (u0.crowns[game] | 0), life1 = life0 + gain;
  const prizes = PRIZE_AT.filter(([at]) => life0 < at && life1 >= at).map(([, k]) => `ulam-${k}-${game}`);
  const e = {
    pts: pays ? Math.round((P[grade] - P[prev]) * mult) : 0, crowns: gain, paidToday: u0.paidToday + (pays ? 1 : 0),
    gameCrowns: ((u0.crowns[game] | 0) + gain) % 1000, paid: pays ? grade : (endless ? prev : (u0.paid[game] || {})[lv]),
    best: b0 == null || gi(grade) > gi(b0) ? grade : b0, picks: u0.picks + pick, streak, ledger: Math.min(50, u0.ledger.length + 1),
    prizes: prizes.join(','),
  };
  if (endless) { delete e.best; e.record = Math.max((u0.endless[game] && u0.endless[game].record) | 0, Math.floor(+score || 0)); }
  return e;
}
function compare(s0, s1, rc, a) {
  const u0 = s0.u, u1 = s1.u, e = expect(u0, a), lv = String(a.level), bad = [];
  const got = {
    pts: rc.pts, crowns: rc.crowns, paidToday: u1.paidToday, gameCrowns: u1.crowns[a.game] | 0,
    paid: a.endless ? (u1.endless[a.game] || {}).dayPaid : (u1.paid[a.game] || {})[lv], best: (u1.best[a.game] || {})[lv], picks: u1.picks, streak: u1.streak, ledger: u1.ledger.length,
    prizes: ((rc.crown && rc.crown.prizes) || []).map((p) => p.id).join(','),
    record: a.endless ? (u1.endless[a.game] || {}).record : undefined,
  };
  for (const k of Object.keys(e)) if (String(e[k]) !== String(got[k])) bad.push(`${k}: want ${e[k]} got ${got[k]}`);
  if (s1.score - s0.score !== e.pts) bad.push(`purse points moved ${s1.score - s0.score}, want ${e.pts}`);
  for (const id of e.prizes ? e.prizes.split(',') : []) {
    if (!s1.own || !s1.own[id]) bad.push(`prize ${id} not in the base's collection`);
    if ((u1.owed || []).some((o) => o.id === id)) bad.push(`prize ${id} owed (not handed)`);
  }
  return { ok: !bad.length, bad, want: e, got };
}
async function snap(pg) {
  return pg.evaluate(() => {
    const g = window.__T.game, G = g.state || {};
    return { u: JSON.parse(JSON.stringify(window.__ULAM.state())), score: g.score.get().total, own: G.b141 ? JSON.parse(JSON.stringify(G.b141.own || {})) : null };
  });
}
const dayAt = (y, m, d, h = 12) => new Date(y, m - 1, d, h, 0).getTime();
/** start the page bot of a game once its run is on screen: shir | regel | shayara with the bot's options */
async function startBot(pg, wait, game, opts) {
  const fn = { shir: '__SHB', regel: '__RGB', shayara: '__SYB' }[game];
  // ── r2 ── wait until a NEW run is live (not the last one's root lingering after "again"): its state is there and not over
  for (let i = 0; i < 160; i++) {
    const up = await pg.evaluate((f) => { const s = window[f].st(); if (!s) return false; return f === '__SHB' ? true : !(s.over || s.wover); }, fn);
    if (up) break;
    await wait(150);
  }
  // the "new" cards (regel / shayara draw them in the game's own overlay): answered by their button, as a child does
  for (let i = 0; i < 12; i++) {
    const b = await pg.evaluate(() => { const e = [...document.querySelectorAll('.u142-run .rg-ov.on button, .u142-run .sy-cards.on button, .u142-run .sy-ov.on .sy-btn, .u142-run .rg-ov.on .rg-btn, .u142-run .sy-card button')].filter((x) => x.offsetParent).pop(); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, t: e.textContent }; });
    if (!b) break;
    await pg.mouse.click(b.x, b.y); await wait(350);
  }
  await pg.evaluate(([f, o]) => window[f].start(o), [fn, opts]);
  // ── r2 ── regel: the bot has attached when the run moves past its start; else start it again (up to 3 times)
  if (game === 'regel') {
    for (let k = 0; k < 3; k++) {
      let moved = false;
      for (let i = 0; i < 40 && !moved; i++) { await wait(150); moved = await pg.evaluate(() => { const s = window.__RGB.st(), n = window.__RGB.info(); return !!(s && (s.over || (s.step > 20 && s.state === 'run' && n && n.acts >= 0))); }); }
      if (moved) break;
      await pg.evaluate(([f, o]) => window[f].start(o), [fn, opts]);
    }
  }
}
/** the game's own fail screen (regel: "שוב" / "יציאה"; shir: "שוב" / "לאולם"): leave to the hall's chain */
async function leaveFail(pg, wait) {
  for (let i = 0; i < 400; i++) {
    const b = await pg.evaluate(() => { const e = document.querySelector('.u142-run [data-a=out], .u142-run .sh-ov.on [data-a=fail]'); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    if (b) { await pg.mouse.click(b.x, b.y); return true; }
    if (await pg.$('.b41-sumL .btns button, .u142 .u-cele, .u142 .u-chain')) return false;
    await wait(150);
  }
  return false;
}
module.exports = { expect, compare, snap, waitEnd: L142.waitEnd, answer: L142.answer, gi, dayAt, startBot, leaveFail, PICK_GAMES };
