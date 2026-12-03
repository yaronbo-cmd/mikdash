// ── u142 ── the integration robot's checks: a run's change of G.ulam computed here from the spec's rules (§2.1–2.3), independently of
// model.js, and compared with what the page saved; the purse's points moved by exactly the receipt's points.
const GR = ['fail', 'ok', 'good', 'perfect'], gi = (g) => Math.max(0, GR.indexOf(g));
const P = { fail: 0, ok: 100, good: 200, perfect: 400 }, C = { fail: 0, ok: 8, good: 10, perfect: 12 };
function expect(u0, { game, level, grade, endless, pickSpent = 0 }) {
  const lv = String(level);
  const prev = endless ? ((u0.endless[game] && u0.endless[game].dayPaid) || 'fail') : ((u0.paid[game] && u0.paid[game][lv]) || 'fail');
  const room = u0.paidToday < 6, pays = room && gi(grade) > gi(prev);
  const streak = grade === 'perfect' ? u0.streak + 1 : 0, mult = streak >= 3 ? 2 : streak === 2 ? 1.5 : 1;
  const b0 = u0.best[game] && u0.best[game][lv];
  const pick = grade === 'perfect' && ['otzar', 'gazit', 'chevel'].includes(game) && u0.picksDay < 2 ? 1 : 0;
  return {
    pts: pays ? Math.round((P[grade] - P[prev]) * mult) : 0, crowns: pays ? C[grade] - C[prev] : 0, paidToday: u0.paidToday + (pays ? 1 : 0),
    gameCrowns: (u0.crowns[game] | 0) + (pays ? C[grade] - C[prev] : 0), paid: pays ? grade : (endless ? prev : (u0.paid[game] || {})[lv]),
    best: b0 == null || gi(grade) > gi(b0) ? grade : b0, picks: u0.picks - pickSpent + pick, streak, ledger: Math.min(50, u0.ledger.length + 1),
  };
}
function compare(u0, u1, rc, scoreDelta, a) {
  const e = expect(u0, a), lv = String(a.level), bad = [];
  const got = {
    pts: rc.pts, crowns: rc.crowns, paidToday: u1.paidToday, gameCrowns: u1.crowns[a.game] | 0,
    paid: a.endless ? (u1.endless[a.game] || {}).dayPaid : (u1.paid[a.game] || {})[lv], best: (u1.best[a.game] || {})[lv], picks: u1.picks, streak: u1.streak, ledger: u1.ledger.length,
  };
  for (const k of Object.keys(e)) if (String(e[k]) !== String(got[k])) bad.push(`${k}: want ${e[k]} got ${got[k]}`);
  if (scoreDelta !== e.pts) bad.push(`purse points moved ${scoreDelta}, want ${e.pts}`);
  return { ok: !bad.length, bad, want: e, got };
}
/** the state the robot compares around a run */
async function snap(pg) {
  return pg.evaluate(() => ({ u: JSON.parse(JSON.stringify(window.__ULAM.state())), score: window.__T.game.score.get().total, purse: window.__BASE141 && window.__BASE141.ready ? window.__T.game.base141.model.purse() : null }));
}
/** after a run's end: the "מושלם!" (if any), then the base's summary (or the hall's own chain); returns { kind, celebrate } */
async function waitEnd(pg, wait, shot, tag) {
  let cele = false; const o = {};
  for (let i = 0; i < 400; i++) {
    if (await pg.$('.u142 .u-cele')) { if (!cele) { cele = true; await wait(450); await shot(tag + '-perfect-celebration'); } }
    // the base's own moments inside its summary: the milestone pair, an unlock ceremony (answered like a child would)
    const dlg = await pg.$('.b41-sumL .b41-dlg [data-a=pick]'); if (dlg) { await shot(tag + '-base-pair'); await dlg.click({ force: true }).catch(() => {}); await wait(400); continue; }
    const cer = await pg.$('.b41-sumL .b41-cer [data-a=later], .b41-sumL .b41-cer [data-a=skip]'); if (cer) { if (!o.cer) { o.cer = 1; await shot(tag + '-base-ceremony'); } await cer.click({ force: true }).catch(() => {}); await wait(400); continue; }
    if (i && i % 130 === 0) await shot(tag + '-waiting-' + i);
    if (await pg.$('.b41-sumL .btns button')) {
      await wait(300); await shot(tag + '-base-summary');
      // ── u142 (base 1afca5a) ── a hall run is no building work (o.noWork): no apprentice allowance, no seal-run row; "חזרה לאולם"
      const t = await pg.evaluate(() => { const e = document.querySelector('.b41-sumL'); const h = e && e.querySelector('[data-a=home]'); return { all: e ? e.textContent : '', home: h ? h.textContent.trim() : '' }; });
      const nw = { allowance: /קצבת מתלמד/.test(t.all), sealRow: /רצף מופת|חותם מופת|חותמים היום|כבר תרמה/.test(t.all), home: t.home };
      console.log(`[noWork] ${tag}: allowance row ${nw.allowance}, seal row ${nw.sealRow}, home button "${nw.home}"`, !nw.allowance && !nw.sealRow && /חזרה לאולם/.test(nw.home) ? 'NOWORK OK' : 'NOWORK BAD');
      return { kind: 'base', cele, nw };
    }
    if (await pg.$('.u142 .u-cfoot.on')) { await wait(300); await shot(tag + '-own-chain'); return { kind: 'own', cele }; }
    if (!(await pg.$('.u142-run')) && !(await pg.$('.u142 .u-chain')) && !(await pg.$('.b41-sumL')) && i > 20) return { kind: 'none', cele };
    await wait(150);
  }
  return { kind: 'timeout', cele };
}
/** press one of the end's three answers: 'again' | 'next' | 'home' */
async function answer(pg, wait, which) {
  const sel = (await pg.$('.b41-sumL .btns button')) ? `.b41-sumL [data-a=${which}]` : `.u142 .u-cfoot [data-u=${which}]`;
  const b = await pg.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  if (!b) return false;
  await pg.mouse.click(b.x, b.y); await wait(500); return true;
}
module.exports = { expect, compare, snap, waitEnd, answer, gi };
