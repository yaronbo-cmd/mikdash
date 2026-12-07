// ── u143 ── the build-143 integration robot's checks: a run's change of G.ulam computed HERE from the specs' rules (wave 1 §2.1–2.3,
// wave 2 §1.3 and §4.3), independently of model.js, and compared with what the page saved; the purse's points moved by exactly the
// receipt's points; a game prize (250/500/750/1,000 lifetime crowns of that game) handed to the base's collection (G.b141.own), not
// owed. The end-of-run helpers (waitEnd, answer) are build 142's.
const L142 = require('./p142-integ-lib.cjs');
const GR = ['fail', 'ok', 'good', 'perfect'], gi = (g) => Math.max(0, GR.indexOf(g));
const P = { fail: 0, ok: 100, good: 200, perfect: 400 }, C = { fail: 0, ok: 8, good: 10, perfect: 12 };
const PICK_GAMES = ['otzar', 'gazit', 'chevel', 'kela', 'migdal', 'daily'];
const PRIZE_AT = [[250, 'pin'], [500, 'frame'], [750, 'color'], [1000, 'title']];
function expect(u0, { game, level, grade, endless, pickSpent = 0, kind }) {
  const lv = String(level), daily = kind === 'daily' || game === 'daily';
  const prev = endless ? ((u0.endless[game] && u0.endless[game].dayPaid) || 'fail') : ((u0.paid[game] && u0.paid[game][lv]) || 'fail');
  const room = u0.paidToday < 6, pays = room && gi(grade) > gi(prev);
  // the streak: a perfect lengthens it; anything else ends it — except a challenge run, which never breaks it (wave 2 §1.3)
  const streak = grade === 'perfect' ? u0.streak + 1 : daily ? u0.streak : 0;
  const mult = daily && grade !== 'perfect' ? 1 : streak >= 3 ? 2 : streak === 2 ? 1.5 : 1;
  const b0 = u0.best[game] && u0.best[game][lv];
  const pick = grade === 'perfect' && PICK_GAMES.includes(game) && u0.picksDay < 2 ? 1 : 0;
  const gain = pays ? C[grade] - C[prev] : 0;
  const life0 = ((u0.atara[game] | 0) * 1000) + (u0.crowns[game] | 0), life1 = life0 + gain;
  const prizes = PRIZE_AT.filter(([at]) => life0 < at && life1 >= at && !(u0.road.claimed || []).includes(`g:${game}:${at}`)).map(([, k]) => `ulam-${k}-${game}`);
  return {
    pts: pays ? Math.round((P[grade] - P[prev]) * mult) : 0, crowns: gain, paidToday: u0.paidToday + (pays ? 1 : 0),
    gameCrowns: ((u0.crowns[game] | 0) + gain) % 1000, paid: pays ? grade : (endless ? prev : (u0.paid[game] || {})[lv]),
    best: b0 == null || gi(grade) > gi(b0) ? grade : b0, picks: u0.picks - pickSpent + pick, streak, ledger: Math.min(50, u0.ledger.length + 1),
    prizes: prizes.join(','),
  };
}
function compare(s0, s1, rc, a) {
  const u0 = s0.u, u1 = s1.u, e = expect(u0, a), lv = String(a.level), bad = [];
  const got = {
    pts: rc.pts, crowns: rc.crowns, paidToday: u1.paidToday, gameCrowns: u1.crowns[a.game] | 0,
    paid: a.endless ? (u1.endless[a.game] || {}).dayPaid : (u1.paid[a.game] || {})[lv], best: (u1.best[a.game] || {})[lv], picks: u1.picks, streak: u1.streak, ledger: u1.ledger.length,
    prizes: ((rc.crown && rc.crown.prizes) || []).map((p) => p.id).join(','),
  };
  for (const k of Object.keys(e)) if (String(e[k]) !== String(got[k])) bad.push(`${k}: want ${e[k]} got ${got[k]}`);
  if (s1.score - s0.score !== e.pts) bad.push(`purse points moved ${s1.score - s0.score}, want ${e.pts}`);
  // a prize: in the base's collection now (G.b141.own), not owed
  for (const id of e.prizes ? e.prizes.split(',') : []) {
    if (!s1.own || !s1.own[id]) bad.push(`prize ${id} not in the base's collection`);
    if ((u1.owed || []).some((o) => o.id === id)) bad.push(`prize ${id} owed (not handed)`);
  }
  return { ok: !bad.length, bad, want: e, got };
}
/** the state the robot compares around a run (+ the base's collection) */
async function snap(pg) {
  return pg.evaluate(() => {
    const g = window.__T.game, G = g.state || {};
    return { u: JSON.parse(JSON.stringify(window.__ULAM.state())), score: g.score.get().total, own: G.b141 ? JSON.parse(JSON.stringify(G.b141.own || {})) : null, fresh: G.b141 ? (G.b141.fresh || []).slice() : [] };
  });
}
const dayAt = (y, m, d, h = 12) => new Date(y, m - 1, d, h, 0).getTime();
module.exports = { expect, compare, snap, waitEnd: L142.waitEnd, answer: L142.answer, gi, dayAt };
