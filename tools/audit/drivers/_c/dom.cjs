// shared DOM helpers of the screen drivers (ulam / midrash / screens / machane): an in-page helper (window.__CD) that lists what a
// child can tap on the top layer, and node-side pointer actions (S.tap / S.drag: CDP touch on the phone, the mouse on the pc).
// Not a driver (this folder is not read by drivers/index.cjs).

/* eslint-disable no-undef */
const PAGE = () => {
  if (window.__CD) return true;
  const vis = (e) => {
    if (!e || !e.getBoundingClientRect) return false;
    const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3 || r.bottom <= 0 || r.right <= 0 || r.left >= innerWidth || r.top >= innerHeight) return false;
    for (let p = e; p && p.nodeType === 1; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.08) return false; if (p.hidden) return false; }
    return true;
  };
  // the point to press: the centre, clipped to the viewport; ok when that point hits the element (or inside it)
  const hitPt = (e) => {
    const r = e.getBoundingClientRect();
    const x0 = Math.max(r.left + 2, 1), x1 = Math.min(r.right - 2, innerWidth - 2), y0 = Math.max(r.top + 2, 1), y1 = Math.min(r.bottom - 2, innerHeight - 2);
    const pts = [[(x0 + x1) / 2, (y0 + y1) / 2], [x0 + (x1 - x0) * 0.25, (y0 + y1) / 2], [x0 + (x1 - x0) * 0.75, (y0 + y1) / 2], [(x0 + x1) / 2, y0 + (y1 - y0) * 0.3], [(x0 + x1) / 2, y0 + (y1 - y0) * 0.7]];
    for (const [x, y] of pts) { const h = document.elementFromPoint(x, y); if (h && (h === e || e.contains(h) || h.contains(e))) return { x: Math.round(x), y: Math.round(y), ok: true }; }
    const h = document.elementFromPoint(pts[0][0], pts[0][1]);
    return { x: Math.round(pts[0][0]), y: Math.round(pts[0][1]), ok: false, by: h ? h.tagName.toLowerCase() + '.' + String(h.className).slice(0, 30) : null };
  };
  const SEL = 'button,[role=button],a[href],[data-a],[data-u],input,select,textarea,summary,[onclick],[tabindex="0"]';
  const txt = (e) => ((e.innerText || e.value || e.getAttribute('aria-label') || e.getAttribute('title') || '') + '').replace(/\s+/g, ' ').trim();
  const CD = (window.__CD = {
    els: [],
    vis, hitPt, txt,
    // the top layer: the element at the screen's centre (and its quarter points), walked up to the biggest fixed / absolute box
    top() {
      const cands = new Map();
      for (const [fx, fy] of [[0.5, 0.5], [0.3, 0.4], [0.7, 0.6], [0.5, 0.25], [0.5, 0.8]]) {
        let e = document.elementFromPoint(innerWidth * fx, innerHeight * fy); let best = null;
        for (; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
          const cs = getComputedStyle(e), r = e.getBoundingClientRect();
          if ((cs.position === 'fixed' || cs.position === 'absolute') && r.width * r.height > innerWidth * innerHeight * 0.2 && e.tagName !== 'CANVAS') best = e;
        }
        if (best) cands.set(best, (cands.get(best) || 0) + 1);
      }
      let b = null, n = 0; for (const [e, k] of cands) if (k > n) { b = e; n = k; }
      return b;
    },
    topName() { const t = CD.top(); return t ? t.tagName.toLowerCase() + '.' + String(t.className).replace(/\s+/g, '.').slice(0, 60) : null; },
    // what a child can tap on the top layer (or in scope): visible and not covered at its press point
    list(scope, all) {
      const root = typeof scope === 'string' ? document.querySelector(scope) : scope || CD.top() || document.body;
      if (!root) return [];
      const seen = new Set(), out = [];
      for (const e of root.querySelectorAll(SEL)) {
        if (seen.has(e) || !vis(e)) continue;
        // (an inner element of a button already listed)
        let inner = false; for (let p = e.parentElement; p && p !== root; p = p.parentElement) if (seen.has(p)) { inner = true; break; } if (inner) continue;
        seen.add(e);
        const p = hitPt(e); if (!p.ok && !all) continue;
        const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
        out.push({ i: CD.els.push(e) - 1, tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 60), data: Object.entries(e.dataset).map(([k, v]) => k + '=' + v).join(','), text: txt(e).slice(0, 60), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], at: [p.x, p.y], ok: p.ok, by: p.by, disabled: !!(e.disabled || e.getAttribute('aria-disabled') === 'true' || /\b(off|dis|disabled|locked)\b/.test(e.className)), font: parseFloat(cs.fontSize), bg: cs.backgroundImage !== 'none' ? 'grad' : cs.backgroundColor });
      }
      return out;
    },
    at(i) { const e = CD.els[i]; if (!e || !e.isConnected || !vis(e)) return null; const p = hitPt(e); return p; },
    // the text of the top layer, for a before/after diff
    sig(scope) { const r = (typeof scope === 'string' ? document.querySelector(scope) : null) || CD.top() || document.body; return (r.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 4000); },
    // scrollable boxes in the top layer
    scrollers(scope) {
      const root = (typeof scope === 'string' ? document.querySelector(scope) : null) || CD.top() || document.body; const out = [];
      for (const e of [root, ...root.querySelectorAll('*')]) {
        if (!vis(e)) continue; const cs = getComputedStyle(e);
        const v = e.scrollHeight > e.clientHeight + 16 && /(auto|scroll)/.test(cs.overflowY), h = e.scrollWidth > e.clientWidth + 16 && /(auto|scroll)/.test(cs.overflowX);
        if (v || h) { const r = e.getBoundingClientRect(); out.push({ i: CD.els.push(e) - 1, cls: String(e.className).slice(0, 50), v, h, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], sh: e.scrollHeight, ch: e.clientHeight, sw: e.scrollWidth, cw: e.clientWidth, st: Math.round(e.scrollTop), sl: Math.round(e.scrollLeft) }); }
      }
      return out.sort((a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3]).slice(0, 6);
    },
    scrollPos(i) { const e = CD.els[i]; return e ? [Math.round(e.scrollTop), Math.round(e.scrollLeft)] : null; },
    // tables: <table> and CSS grids with 3+ columns; their column count and whether they fit the viewport without a sideways scroll
    tables(scope) {
      const root = (typeof scope === 'string' ? document.querySelector(scope) : null) || CD.top() || document.body; const out = [];
      for (const t of root.querySelectorAll('table')) {
        if (!vis(t)) continue; const r = t.getBoundingClientRect();
        const cols = Math.max(0, ...[...t.rows].map((row) => [...row.cells].reduce((n, c) => n + (c.colSpan || 1), 0)));
        let sc = t.parentElement; while (sc && sc !== root && !(sc.scrollWidth > sc.clientWidth + 2)) sc = sc.parentElement;
        out.push({ kind: 'table', cls: String(t.className).slice(0, 40), cols, rows: t.rows.length, w: Math.round(r.width), left: Math.round(r.left), right: Math.round(r.right), fits: r.left >= -1 && r.right <= innerWidth + 1 && !(sc && sc.scrollWidth > sc.clientWidth + 2) });
      }
      for (const g of root.querySelectorAll('*')) {
        if (out.length > 8) break; const cs = getComputedStyle(g); if (cs.display !== 'grid' || !vis(g)) continue;
        const n = cs.gridTemplateColumns.split(' ').filter(Boolean).length; if (n < 3 || g.children.length < n * 2) continue;
        const r = g.getBoundingClientRect();
        out.push({ kind: 'grid', cls: String(g.className).slice(0, 40), cols: n, rows: Math.ceil(g.children.length / n), w: Math.round(r.width), left: Math.round(r.left), right: Math.round(r.right), fits: r.left >= -1 && r.right <= innerWidth + 1 && g.scrollWidth <= g.clientWidth + 2 });
      }
      return out;
    },
    // visible text that sticks out of its box (clipped / overflow) in the top layer: a few samples
    overflow(scope) {
      const root = (typeof scope === 'string' ? document.querySelector(scope) : null) || CD.top() || document.body; const out = [];
      for (const e of root.querySelectorAll('*')) {
        if (out.length >= 8) break; if (e.children.length || !vis(e)) continue; const t = txt(e); if (!t) continue;
        const cs = getComputedStyle(e);
        if ((e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== 'visible') || (e.scrollHeight > e.clientHeight + 3 && cs.overflowY === 'hidden')) out.push({ text: t.slice(0, 40), cls: String(e.className).slice(0, 30), sw: e.scrollWidth, cw: e.clientWidth, sh: e.scrollHeight, ch: e.clientHeight });
        const r = e.getBoundingClientRect(); if (r.right > innerWidth + 2 || r.left < -2) out.push({ text: t.slice(0, 40), cls: String(e.className).slice(0, 30), offscreen: [Math.round(r.left), Math.round(r.right)] });
      }
      return out;
    },
  });
  return true;
};

const inject = (S) => S.pg.evaluate(PAGE).catch(() => false);
const ev = async (S, fn, arg) => { await inject(S); return S.pg.evaluate(fn, arg).catch((e) => ({ err: e.message })); };
const list = (S, scope, all) => ev(S, ([s, a]) => window.__CD.list(s || undefined, a), [scope || null, !!all]);
const sig = (S, scope) => ev(S, (s) => window.__CD.sig(s || undefined), scope || null);
const top = (S) => ev(S, () => window.__CD.topName());
const press = async (S, b) => { const p = await ev(S, (i) => window.__CD.at(i), b.i); const at = p && p.x != null ? [p.x, p.y] : b.at; await S.tap(at[0], at[1]); return at; };
// one tap on the first element matching (re on its text / data / class), in scope; returns the element or null
async function tapMatch(S, re, scope, o = {}) {
  const L = await list(S, scope);
  if (!Array.isArray(L)) return null;
  const b = L.find((x) => !x.disabled && re.test([x.text, x.data, x.cls].join(' ')) && (!o.not || !o.not.test([x.text, x.data, x.cls].join(' '))));
  if (!b) return null; await press(S, b); return b;
}
// a scroll by the player's own input: a finger drag on the phone, the wheel on the pc
async function scrollBox(S, box, dy = 220) {
  const cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2;
  if (S.prof === 'phone') { const d = Math.min(dy, box[3] * 0.7); await S.drag(cx, cy + d / 2, cx, cy - d / 2, 450); }
  else { await S.pg.mouse.move(cx, cy); await S.pg.mouse.wheel(0, dy); }
}
async function scrollBoxX(S, box, dx = 220) {
  const cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2;
  if (S.prof === 'phone') { const d = Math.min(dx, box[2] * 0.6); await S.drag(cx - d / 2, cy, cx + d / 2, cy, 450); }
  else { await S.pg.mouse.move(cx, cy); await S.pg.mouse.wheel(dx, 0); }
}
const short = (b) => b && `${b.tag}${b.data ? '[' + b.data + ']' : ''} "${b.text}"`;
const CLOSE_RE = /(^|\s)(✕|×|x|X|➜|→|←|‹|›|סגור|סגירה|חזרה|חזור|יציאה|לבית|הביתה|close|back|home)(\s|$)|data-a=(close|back|home|x)|data-u=(back|home|close)|u-back|gm-x|mg-x|close|b41-x/;
module.exports = { PAGE, inject, ev, list, sig, top, press, tapMatch, scrollBox, scrollBoxX, short, CLOSE_RE };
