// DOM screens of the management layer (items.json section `c`: team and weekly goal, rankings, bill of quantities, "why is it
// stuck?", crews, messenger, quarry, orders, suppliers, wax contract, shipping map, warehouse, Jaffa port, sea messenger, ropes, lime,
// extended BoQ) and of the base (section `base`: home, shop, collection, missions, profile). Played by a child's taps through
// _c/explore.cjs: the screen as it opens, one real decision and what changed, a confirmation, a tab, a scroll, a disabled button,
// the way out; for the home screen every top-level button's destination (tap, still, back). notes.screenType = 'dom'.
const D = require('./_c/dom.cjs');
const X = require('./_c/explore.cjs');

// where each row's screen lives (a selector that is up when it is open) and what to prefer as "the decision"
const ROWS = [
  [/team150/, { prefer: /tab|give|תן|חלק|צוות|chest|tier/ }],
  [/rank150/, { prefer: /tab/ }],
  [/kamut150/, {}],
  [/why150/, { prefer: /data-a=go|רד לעבודה/ }],
  [/crews154/, { prefer: /assign|שבץ|crew|צוות|\+/ }],
  [/msg154/, { prefer: /msg|שליח|שלח|בחר|go/ }],
  [/need154/, { prefer: /quarry|מחצבה|go|שלח/ }],
  [/orders155/, { prefer: /order|הזמן|ארז|\+/ }],
  [/lib155/, { prefer: /sup|ספק|בחר|חוזה/ }],
  [/letter155/, { prefer: /sign|חתום|אשר|go/ }],
  [/map155/, { prefer: /ship|שלח|route|ספינה|go/ }],
  [/store155/, { prefer: /buy|קנה|sell|מכור|\+/ }],
  [/yafo156/, { prefer: /ship|go|פרוק|קנה/ }],
  [/sea156/, { prefer: /send|שלח|go/ }],
  [/rope156/, { prefer: /buy|קנה|order|הזמן|\+/ }],
  [/lime156/, { prefer: /buy|קנה|order|הזמן|\+|כבשן/ }],
  [/boq156/, {}],
  [/#shop$/, { prefer: /item|card|b41-it|buy|קנה/ }],
  [/#osef$/, { prefer: /item|card|b41-it/ }],
  [/#missions$/, { prefer: /claim|אסוף|mission|משימה/ }],
  [/#profile$/, { prefer: /tab|name|שם|edit/ }],
];

// the home screen: every top-level button → its destination (a still), then back
async function homeTour(ctx) {
  const S = ctx.S; ctx.notes.screenType = 'dom';
  ctx.notes.plan = 'the home screen: every top-level button tapped, a still of where it leads, back by the screen\'s own close / back (else the link again)';
  const ok = await X.waitScreen(ctx, { ms: 30000 }); if (!ok) { ctx.notes.why = 'no home screen'; await ctx.still('play', 'no-screen'); return; }
  await ctx.wait(1500);
  const m0 = await X.measure(ctx); ctx.notes.open = X.strip(m0);
  await ctx.still('play', 'screen-open', { event: `top ${m0.top}, ${m0.interactive} interactive` });
  const homeTop = m0.top;
  const buttons = m0._list.filter((b) => !b.disabled).slice(0, 16);
  const dest = (ctx.notes.destinations = []);
  let n = 0;
  for (const b0 of buttons) {
    if (ctx.dead) break;
    // the button again on the (re-built) home screen, by its text / data
    const L = await D.list(S); const b = Array.isArray(L) ? L.find((x) => x.text === b0.text && x.data === b0.data && x.cls === b0.cls) : null;
    if (!b) { dest.push({ button: D.short(b0), skipped: 'not on screen now' }); continue; }
    const s0 = await D.sig(S); await D.press(S, b); ctx.drivenBy = 'pointer'; await ctx.wait(1500);
    const top1 = await D.top(S); const s1 = await D.sig(S);
    const head = await D.ev(S, () => { const t = window.__CD.top(); const h = t && t.querySelector('h1,h2,h3,[class*=title],[class*=head]'); return h ? h.innerText.replace(/\s+/g, ' ').trim().slice(0, 60) : null; });
    const rec = { button: D.short(b), top: top1, head, change: X.diff(s0, s1).slice(0, 120) };
    n++;
    await ctx.still('play', 'dest-' + n, { event: `${D.short(b)} → ${top1 || 'world'}${head ? ' "' + head + '"' : ''}` });
    if (n === 1) ctx.done.hit = 1;
    // back: a close / back on the new layer, else the browser's back, else the link again
    const onHome = async () => { const L2 = await D.list(S); return Array.isArray(L2) && L2.some((x) => x.text === b0.text && x.data === b0.data); };
    if (top1 !== homeTop || s1 !== s0) {
      const lv = await X.leave(ctx); rec.back = lv.how;
      if (!(await onHome())) { const ok = await D.tapMatch(S, /הבנתי|סגור|אישור|המשך|ok\b/i); if (ok) { await ctx.wait(1000); rec.back = (rec.back ? rec.back + ' + ' : '') + D.short(ok); } }
      if (!(await onHome())) { await S.tap(6, S.H - 6); await ctx.wait(900); if (await onHome()) rec.back = (rec.back ? rec.back + ' + ' : '') + 'a tap outside the card'; }
      if (!(await onHome())) { await S.pg.evaluate((h) => { location.hash = ''; location.hash = h; }, ctx.hash.replace(/^#stage=\d+/, '')).catch(() => null); await ctx.wait(2500); rec.back = (rec.back ? rec.back + ' + ' : '') + 'the link again (no way back found by tap)'; }
      rec.backHome = await onHome();
    }
    dest.push(rec);
  }
  const lv = await X.leave(ctx); ctx.done.end = 1; ctx.ended = true;
  await ctx.still('play', 'end', { event: 'leave home: ' + (lv.how || 'no close button') + (lv.after ? ' → ' + lv.after : '') });
  ctx.notes.metrics = { interactive: m0.interactive, clearPrimary: m0.clearPrimary, primary: m0.primary, destinations: dest.length, howToLeave: lv.how };
}

// the screens a link opens by a timer 3–4 s after boot: at that moment a stage's opening film is on, and the wave's 1 s loop closes a
// side panel / a card whenever the phase is not 'walk' — so the link's panel is gone before a child could see it (notes.linkClosed).
// Then the driver waits for the walk and opens the same screen through the wave's robot hook (the same call the link makes).
const OPENERS = [
  [/orders155/, () => window.__N155.side('orders')], [/lib155/, () => window.__N155.side('lib')], [/letter155/, () => window.__N155.side('letter', 'tzidon:raft')],
  [/map155/, () => window.__N155.openMap()], [/store155/, () => window.__N155.side('store')], [/boq156/, () => window.__N155.side('boq')],
  [/yafo156/, () => window.__N156.goYafo(null)], [/rope156/, () => window.__N156.goRope(null)], [/lime156/, () => window.__N155.side('store')],
  [/sea156/, () => window.__N156.tryMessenger(true)], [/msg154/, () => window.__N154.tryMessenger(true)],
];
async function viaHook(ctx) {
  const S = ctx.S; const op = OPENERS.find(([re]) => re.test(ctx.hash)); if (!op) return false;
  // the link's own try first (15 s)
  const t0 = Date.now(); let ok = await X.waitScreen(ctx, { ms: 15000 }); if (ok) return true;
  ctx.notes.linkClosed = 'the link opened nothing that stayed (its timer fires ~3.5 s after boot, during the opening film; the wave closes panels outside the walk)';
  // the walk: the director's phase
  const t = Date.now(); let ph = null;
  while (Date.now() - t < 70000) { const s = await S.st(); ph = s && s.phase; if (ph === 'walk') break; await ctx.unmodal(); await ctx.wait(1000); }
  ctx.notes.phaseBeforeOpen = ph; ctx.notes.walkAfterMs = Date.now() - t0;
  const r = await S.pg.evaluate(op[1]).then(() => 'ok', (e) => 'ERR ' + e.message);
  ctx.internal = true; ctx.notes.opener = 'internal: ' + String(op[1]).replace(/^\(\) => /, '') + ' (' + r + ') once the walk was on';
  // the wave's side window is a narrow panel beside the world (few buttons): measure it by its own element
  await ctx.wait(1500);
  const side = await S.pg.evaluate(() => { const e = document.querySelector('.n155-side'); return !!(e && e.offsetWidth > 0); }).catch(() => false);
  return side ? '.n155-side' : true;
}

module.exports = {
  name: 'screens',
  match(row, section) { return section.id === 'c' || section.id === 'base'; },
  async play(ctx) {
    const S = ctx.S; await D.inject(S);
    if (/#home$/.test(ctx.hash)) return homeTour(ctx);
    const o = (ROWS.find(([re]) => re.test(ctx.hash)) || [null, {}])[1];
    let via = null;
    if (OPENERS.some(([re]) => re.test(ctx.hash))) via = await viaHook(ctx);
    if (/need154/.test(ctx.hash)) {
      // the gate's missing stone comes when an act begins: follow the game's hand (taps where it points) until a card shows
      ctx.notes.plan0 = 'the stage opening by the hand hint (taps where it points) until the gate card of the missing stone shows';
      const t = Date.now(); let taps = 0;
      while (Date.now() - t < 80000 && !ctx.dead) {
        const L = await D.list(S); const top = await D.top(S);
        if (top && !/^div\.gm(\.|$)|^canvas/.test(top) && Array.isArray(L) && L.length >= 1) break;
        await ctx.unmodal();
        const h = await S.pg.evaluate(() => (window.__audHint ? window.__audHint() : null)).catch(() => null);
        if (h && h.at && h.at[0] > 0 && h.at[1] > 0 && h.at[0] < S.W && h.at[1] < S.H) { await S.tap(h.at[0], h.at[1]); taps++; ctx.drivenBy = 'pointer'; }
        await ctx.wait(1500);
      }
      ctx.notes.hintTaps = taps;
    }
    if (typeof via === 'string') return X.explore(ctx, { ...o, sel: via, scope: via, waitMs: 45000 });
    return X.explore(ctx, { ...o, waitMs: 45000 });
  },
};
