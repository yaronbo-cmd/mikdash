// A DOM screen played by a child's taps (management screens, the base's screens, hubs): the screen as it opens, one real decision
// (what changed), a confirmation if one comes, a tab, a scroll, a disabled button tried, and the way out. Measures for meta:
// interactive elements, a clear primary action, tables (columns, fit at the viewport without a sideways scroll), clipped text.
const D = require('./dom.cjs');

const PRIMARY_RE = /yellow|primary|cta|main|\bgo\b|big|gold|u-play|-go\b|confirm/i;
const CONFIRM_RE = /הבנתי|אישור|אשר|כן|בטוח|קנה|קנייה|שלם|הזמן|שלח|בחר|confirm|ok\b|yes|buy/i;
const TAB_RE = /data-a=tab|data-u=tab|[\s.-]tab\b|role=tab|-tab/;

async function measure(ctx, scope) {
  const S = ctx.S;
  const L = await D.list(S, scope); const top = await D.top(S);
  const tables = await D.ev(S, (s) => window.__CD.tables(s || undefined), scope || null);
  const scr = await D.ev(S, (s) => window.__CD.scrollers(s || undefined), scope || null);
  const ovf = await D.ev(S, (s) => window.__CD.overflow(s || undefined), scope || null);
  const docX = await D.ev(S, () => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  const arr = Array.isArray(L) ? L : [];
  const areas = arr.map((b) => b.box[2] * b.box[3]).sort((a, b) => a - b); const med = areas.length ? areas[Math.floor(areas.length / 2)] : 0;
  const prim = arr.filter((b) => !TAB_RE.test(b.data + ' ' + b.cls) && !D.CLOSE_RE.test([b.text, b.data, b.cls].join(' ')) && (PRIMARY_RE.test(b.cls) || (b.bg === 'grad' && b.box[2] * b.box[3] >= med * 1.8)));
  const small = arr.filter((b) => b.box[2] < 44 || b.box[3] < 44).length;
  const smallFont = arr.filter((b) => b.font && b.font < 12).length;
  return {
    top, interactive: arr.length, small44: small, smallFont12: smallFont,
    primary: prim.length ? prim.slice(0, 3).map(D.short) : null, clearPrimary: prim.length === 1 || (prim.length > 1 && prim.length <= 2),
    tabs: arr.filter((b) => TAB_RE.test(b.data + ' ' + b.cls)).map((b) => b.text.slice(0, 20)),
    tables: Array.isArray(tables) ? tables : [], tableCols: Array.isArray(tables) && tables.length ? Math.max(...tables.map((t) => t.cols)) : 0,
    tablesFit: Array.isArray(tables) && tables.length ? tables.every((t) => t.fits) : null,
    scrollers: Array.isArray(scr) ? scr.map((s) => ({ cls: s.cls, v: s.v, h: s.h, sh: s.sh, ch: s.ch, sw: s.sw, cw: s.cw })) : [],
    sidewaysScroll: (Array.isArray(scr) && scr.some((s) => s.h)) || (docX && docX.sw > docX.cw + 2),
    clippedText: Array.isArray(ovf) ? ovf : [],
    buttons: arr.slice(0, 40).map((b) => `${D.short(b)} ${b.box[2]}x${b.box[3]}`),
    _list: arr, _scr: Array.isArray(scr) ? scr : [],
  };
}
const strip = (m) => { const o = { ...m }; delete o._list; delete o._scr; return o; };

// a change between two text signatures, in words
function diff(a, b) {
  if (a === b) return 'no visible text change';
  const A = new Set(String(a).split(' ')), B = String(b).split(' ');
  const added = B.filter((w) => !A.has(w)); return `text changed (${String(a).length}→${String(b).length} chars); new words: ${added.slice(0, 14).join(' ')}`;
}

async function waitScreen(ctx, o = {}) {
  const S = ctx.S, t = Date.now(); let last = null, lastT = 0;
  while (Date.now() - t < (o.ms || 30000)) {
    if (o.sel) { const ok = await D.ev(S, (s) => { const e = document.querySelector(s); return !!(e && window.__CD.vis(e)); }, o.sel); if (ok === true) return true; }
    else {
      const L = await D.list(S, o.scope); const top = await D.top(S);
      const okTop = top && !(o.notTop || /^div\.gm(\.|$)|^canvas/).test(top) && Array.isArray(L) && L.length >= 2;
      // stable: the same top layer twice, 1.2 s apart (a screen opened by a link comes after the home screen)
      if (okTop) { if (last === top && Date.now() - lastT > 1200) return true; if (last !== top) { last = top; lastT = Date.now(); } } else last = null;
    }
    await ctx.unmodal().catch(() => null);
    await ctx.wait(500);
  }
  return false;
}

// leave: the close / back button of the top layer; returns what it was and what is on screen after
async function leave(ctx, scope) {
  const S = ctx.S; const L = await D.list(S, scope); const arr = Array.isArray(L) ? L : [];
  const c = arr.find((b) => D.CLOSE_RE.test([b.text, b.data, b.cls].join(' ')));
  if (!c) return { how: null };
  await D.press(S, c); await ctx.wait(1200);
  return { how: D.short(c), after: await D.top(S) };
}

async function explore(ctx, o = {}) {
  const S = ctx.S; const scope = o.scope || null; const R = (ctx.notes.screen = {});
  ctx.notes.screenType = 'dom';
  ctx.notes.plan = o.plan || 'DOM screen by tap: open → one decision → confirmation if any → a tab → a scroll → a disabled button → leave';
  const up = await waitScreen(ctx, { sel: o.sel, scope, ms: o.waitMs || 30000 });
  R.opened = up; if (!up) { ctx.notes.why = 'the screen did not open (' + (o.sel || 'top layer') + ')'; await ctx.still('play', 'no-screen'); return R; }
  await ctx.wait(o.settle || 1200);
  const m0 = await measure(ctx, scope); R.open = strip(m0);
  await ctx.still('play', 'screen-open', { event: `top ${m0.top}, ${m0.interactive} interactive` });
  const sig0 = await D.sig(S, scope);
  const arr = m0._list.filter((b) => !b.disabled && !D.CLOSE_RE.test([b.text, b.data, b.cls].join(' ')) && !(o.avoid && o.avoid.test([b.text, b.data, b.cls].join(' '))));
  const tabs = arr.filter((b) => TAB_RE.test(b.data + ' ' + b.cls));
  const nonTab = arr.filter((b) => !tabs.includes(b));
  // 1 · the decision: the preferred button, else the primary action, else the first other button, else a tab
  let pick = (o.prefer && nonTab.find((b) => o.prefer.test([b.text, b.data, b.cls].join(' ')))) || nonTab.find((b) => PRIMARY_RE.test(b.cls)) || nonTab[0] || tabs[1] || tabs[0];
  if (pick) {
    await D.press(S, pick); ctx.drivenBy = 'pointer'; await ctx.wait(1300);
    const sig1 = await D.sig(S, scope); const top1 = await D.top(S);
    R.decision = { pressed: D.short(pick), change: diff(sig0, sig1), topAfter: top1 };
    ctx.done.hit = 1; await ctx.still('play', 'hit', { event: 'decision: ' + D.short(pick) + ' → ' + R.decision.change.slice(0, 120) });
    // a confirmation that came up: press it, and see
    const L1 = await D.list(S, null); const conf = Array.isArray(L1) ? L1.find((b) => !b.disabled && CONFIRM_RE.test(b.text) && !m0._list.some((x) => x.text === b.text && x.cls === b.cls)) : null;
    if (conf) {
      await D.press(S, conf); await ctx.wait(1200); const sig2 = await D.sig(S, null);
      R.confirm = { pressed: D.short(conf), change: diff(sig1, sig2) };
      await ctx.shot('confirm');
      // an answer to the confirmation (a "not enough" card, a receipt): acknowledged by its own button
      for (let k = 0; k < 3; k++) { const ack = await D.tapMatch(S, /^(הבנתי|אישור|סגור|המשך|ok|יופי)/i, null); if (!ack) break; (R.acks = R.acks || []).push(D.short(ack)); await ctx.wait(900); }
    }
    // back to the screen if the decision opened another layer
    if (top1 !== m0.top) { const lv = await leave(ctx, null); R.decision.back = lv; }
  } else R.decision = { none: 'no button to press but close' };
  // 2 · a tab (another than the first)
  if (tabs.length > 1 && pick !== tabs[1]) { await D.press(S, tabs[1]); await ctx.wait(1000); R.tab = { pressed: D.short(tabs[1]), m: strip(await measure(ctx, scope)) }; await ctx.shot('tab'); }
  // 3 · a scroll in the biggest scrolling box (by the player's own drag / wheel)
  const m1 = await measure(ctx, scope); const sv = m1._scr.find((s) => s.v); const sh = m1._scr.find((s) => s.h);
  if (sv) {
    const before = await D.ev(S, (i) => window.__CD.scrollPos(i), sv.i);
    await D.scrollBox(S, sv.box, 260); await ctx.wait(900);
    const after = await D.ev(S, (i) => window.__CD.scrollPos(i), sv.i);
    R.scroll = { box: sv.cls, sh: sv.sh, ch: sv.ch, before, after, moved: JSON.stringify(before) !== JSON.stringify(after) };
    await ctx.shot('scrolled');
  } else R.scroll = { none: 'nothing scrolls on this screen' };
  if (sh) { const before = await D.ev(S, (i) => window.__CD.scrollPos(i), sh.i); await D.scrollBoxX(S, sh.box, 240); await ctx.wait(700); const after = await D.ev(S, (i) => window.__CD.scrollPos(i), sh.i); R.scrollX = { box: sh.cls, sw: sh.sw, cw: sh.cw, before, after }; }
  // 4 · a disabled / locked button: does it say why?
  const dis = m1._list.find((b) => b.disabled && !D.CLOSE_RE.test(b.text));
  if (dis && !ctx.dead) {
    const s0 = await D.sig(S, null); await D.press(S, dis); await ctx.wait(1000); const s1 = await D.sig(S, null);
    R.disabled = { pressed: D.short(dis), change: diff(s0, s1) };
    ctx.done.miss = 1; await ctx.still('play', 'miss', { event: 'a disabled / locked button: ' + D.short(dis) + ' → ' + R.disabled.change.slice(0, 100) });
    const t2 = await D.top(S); if (t2 !== m1.top) await leave(ctx, null);
  }
  if (o.extra) { try { await o.extra(ctx, R); } catch (e) { R.extraErr = e.message; } }
  // 5 · the way out
  const lv = await leave(ctx, scope); R.leave = lv;
  ctx.done.end = 1; ctx.ended = true;
  await ctx.still('play', 'end', { event: 'leave: ' + (lv.how || 'no close / back button found') + (lv.after ? ' → ' + lv.after : '') });
  ctx.notes.metrics = { interactive: R.open.interactive, clearPrimary: R.open.clearPrimary, primary: R.open.primary, tableCols: R.open.tableCols, tablesFit: R.open.tablesFit, sidewaysScroll: R.open.sidewaysScroll, scrolls: !!(R.scroll && R.scroll.moved), howToLeave: lv.how, small44: R.open.small44 };
  return R;
}

module.exports = { explore, measure, leave, waitScreen, diff, strip };
