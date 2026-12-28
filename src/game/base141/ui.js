/* ── b141 ── base141/ui.js — build 141: the menu screens (nihul v8 §10, osef v5 §4, §10), drawn in the DOM over the world.
 *  THE HOME (Brawl Stars' lobby, drawn anew): the profile card top left, the purse at the top, ☰ top right; the left column שוק·אוסף·משימות,
 *    the right column כתב כמויות·חדשות·הצוות; my kohen in the middle on a lit stage, idling; bottom right the next work's card and the big
 *    yellow "לעבודה!" that pulses when a work waits. While a minigame plays, none of it is seen.
 *  THE SCREENS: הפרופיל (the card, the frame, the records — "שבור את השיא" goes to the game), האוסף (stage 40% · tiles 60%, 4 tabs, filter,
 *    preview without changing what he wears, wear in two touches), השוק (finishes and colour variants: price, then "קנה" / "לא עכשיו"),
 *    משימות, כתב כמויות, חדשות ההר, הצוות and the rankings (closed until the server: said plainly), הגדרות ("פחות תנועה").
 *  THE SUMMARY (after every minigame, after the full-screen perfect): the result, the stars one by one, the points counting up, the lines,
 *    the dinars flying to the purse, the seal's run, a new record, the unlocks' ceremony (always with "דלג"), and נסה שוב · לעבודה הבאה ·
 *    חזור להר. A reward is known in advance: no chance anywhere.
 *   const U = createUI(H, B)  (H: the host, index.js; B: model.js) */
import * as C from './catalog.js';
import { CSS } from './css.js';
import { ICO, pic } from './icons.js';
import { createStage } from './look3d.js';
import { slots as apiSlots, fire, extraRows, BASE as API } from './api.js';   // ── ichud ── (+ BASE: the stages done, for the staged home)   // ── m149 ── (extraRows) ── /m149 ──

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => String(Math.max(0, Math.floor(+n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stars = (n) => '★'.repeat(n | 0) + '☆'.repeat(3 - (n | 0));
const LV = ['', 'א', 'ב', 'ג'];
/** a light tint of a rarity colour (the tile's gradient: the rarity seen from afar, round 1 of the review) */
const tint = (hex, k = 0.62) => { const n = parseInt(String(hex).slice(1), 16), m = (c) => Math.round(c + (255 - c) * k); return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`; };
const KIND = { mark: 'מזכרת מאולם המשחקים', look: 'מראה לכהן', tool: 'כלי עבודה', wear: 'בגד עבודה', title: 'תואר לכרטיס', pin: 'סיכה לכרטיס', frame: 'מסגרת לכרטיס' };
/** the seal's run as five stones that light one by one (what counts is seen before he gets stuck) */
const pips = (n, cls = '') => `<span class="b41-pips ${cls}">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

export function createUI(H, B) {
  // ── b150 ── (build 150, the management layer: nihul150/) other modules add screens and purse chips through U.ext — the base's own
  //    screens stay as they were; a kind added here wins over the base's placeholder (הצוות, the rankings tab) ── /b150 ──
  const EXT = { screens: new Map(), chips: [], home: [] };
  let css = false, root = null, home = null, stage = null, sumOpen = false, homeBtn = null, scr = null;
  const less = () => !!(B.b && B.b.less) || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const snd = (n, o) => { try { if (H.sfx) H.sfx(n, o); } catch (e) { /* */ } };
  const buzz = (p) => { try { if (H.haptic) H.haptic(p); } catch (e) { /* */ } };
  function mountCss() { if (css) return; css = true; const s = document.createElement('style'); s.id = 'b41-css'; s.textContent = CSS; document.head.appendChild(s); }
  function layer(cls = '') { mountCss(); const el = document.createElement('div'); el.className = 'b41 ' + cls + (less() ? ' b41-less' : ''); document.body.appendChild(el); return el; }
  /** every button: the spring and a short sound (a buzz only for something that matters) */
  function wire(el, map) {
    el.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (b) { b.classList.add('b41-press'); snd('tap', { level: 2 }); } }, true);
    el.addEventListener('pointerup', () => el.querySelectorAll('.b41-press').forEach((b) => b.classList.remove('b41-press')), true);
    el.addEventListener('pointercancel', () => el.querySelectorAll('.b41-press').forEach((b) => b.classList.remove('b41-press')), true);
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || !el.contains(b)) return; e.stopPropagation(); const f = map[b.dataset.a]; if (f) f(b.dataset.k, b); });
  }
  const P = () => { try { return H.progress() || {}; } catch (e) { return {}; } };
  const sync = () => { try { const p = P(); B.evaluate({ lv: p.lv, s1: p.s1, roshChodesh: H.roshChodesh && H.roshChodesh() }); H.persist(); } catch (e) { /* */ } };

  /* ───────── the purse bar (a component: the home, the summary, and any other game through api.js) ───────── */
  const bars = new Set();
  function purseBar(el, o = {}) {
    const box = document.createElement('div'); box.className = 'b41-purse'; el.appendChild(box);
    const draw = (bump) => {
      const p = B.purse(), d = H.hebDate ? H.hebDate() : '';
      box.innerHTML = `<div class="b41-res" data-r="d">${ICO.dinar.replace('b41-ico', '')}<span class="b41-num">${fmt(p.dinars)}</span>${o.compact ? '' : `<small>· עוד ${fmt(p.toNext)} נק'</small>`}</div>`
        + `<div class="b41-res" data-r="s" data-x="s">${ICO.seal.replace('b41-ico', '')}<span>${fmt(p.seals)}</span>${pips(((B.b && B.b.run) || []).length)}</div>`
        + (o.compact ? '' : EXT.chips.map((f) => { try { return f(o) || ''; } catch (e) { return ''; } }).join(''))   // ── b150 ── (the four materials) ── /b150 ──
        + (o.compact || !d ? '' : `<div class="b41-res"><small style="font-size:12.5px;opacity:1">${esc(d)}</small></div>`);
      if (bump) { const r = box.querySelector(`[data-r="${bump}"]`); if (r) { r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); } }
    };
    box.addEventListener('click', (e) => { const r = e.target.closest('[data-r]'); if (!r || o.noTip) return; e.stopPropagation(); snd('tap', { level: 1 }); const par = box.closest('.b41-scr') || box.closest('.b41') || document.body; if (r.dataset.ext && EXT.explain) { EXT.explain(r.dataset.r, par); return; } explain(r.dataset.r, par); });   // ── b150 ── (data-ext: a chip of nihul150's) ── /b150 ──
    draw(); const ref = { el: box, update: draw, destroy() { bars.delete(ref); box.remove(); } }; bars.add(ref); return ref;
  }
  /** a touch on the dinars or the seals: what they are and how to get the next one, in one card */
  function explain(kind, parent) {
    const p = B.purse(), b = B.b || {}, run = (b.run || []).length, day = b.sealDay && b.sealDay.k === new Date().toISOString().slice(0, 10) ? b.sealDay.n | 0 : (b.sealDay && b.sealDay.n) | 0;
    const twice = Object.entries((b.run || []).reduce((a, x) => { a[x] = (a[x] | 0) + 1; return a; }, {})).filter(([, n]) => n >= 2).map(([k]) => { const g = C.GAMES.find((x) => k.startsWith(x.k)); return g ? g.n : k; });
    const html = kind === 's'
      ? `<h3 class="b41-t">חותם מופת</h3>${pips(run, 'big')}<div class="b41-why"><span>🎯 <b>${run}/5</b> עבודות מושלמות ברצף = חותם</span><span>⭐ מושלם: בלי נזק, ★★★ ברמה א, ★★ ברמה ב–ג</span><span>🔁 אותה עבודה: עד 2 פעמים ברצף${twice.length ? ` (כבר: ${esc(twice.join(', '))})` : ''}</span><span>📅 היום: ${Math.min(3, day)}/3 חותמים</span></div>`
      : `<h3 class="b41-t">דינרים</h3><div class="b41-bar" style="width:220px;height:14px;margin:6px auto"><i style="width:${Math.round(p.frac * 100)}%"></i></div><div class="b41-why"><span>🪙 כל 1,000 נקודות = דינר (עוד <b>${fmt(p.toNext)}</b>)</span><span>🔒 דינר שהושג נשאר שלך</span><span>🎁 פעם ביום: קצבת מתלמד 10</span></div>`;
    const d = document.createElement('div'); d.className = 'b41-dlg'; d.innerHTML = `<div>${html}<div class="row"><button class="b41-btn y" data-a="ok">הבנתי</button></div></div>`;
    parent.appendChild(d); wire(d, { ok: () => d.remove() }); d.addEventListener('click', (e) => { if (e.target === d) d.remove(); });
  }
  // ── ichud ── a locked home button: which stage opens it
  const STAGE_HE166 = ['התכנון', 'אתר הר הבית', 'חומת העזרה', 'הסורג והחיל', 'שערי העזרה', 'עזרת הנשים', 'שער ניקנור', 'הלשכות', 'יסוד המזבח', 'הסובב', 'גוף המזבח', 'הקרנות', 'הכיור', 'האולם', 'ההיכל', 'קודש הקדשים'];
  function lockSay(n) {
    const par = (home && home.isConnected) ? home : document.body;
    const d = document.createElement('div'); d.className = 'b41-dlg';
    d.innerHTML = `<div><h3 class="b41-t">${ICO.lockS} עוד מעט</h3><div class="b41-why"><span>נפתח כשמסיימים את שלב ${n}: <b>${esc(STAGE_HE166[n] || '')}</b></span><span>הכפתור הצהוב "לעבודה!" מקדם אותך לשם</span></div><div class="row"><button class="b41-btn y" data-a="ok">לעבודה!</button><button class="b41-btn w" data-a="no">סגור</button></div></div>`;
    par.appendChild(d); wire(d, { ok: () => { d.remove(); goWork(); }, no: () => d.remove() }); d.addEventListener('click', (e) => { if (e.target === d) d.remove(); });
  }
  // ── /ichud ──
  const barsUpdate = (bump) => { for (const r of bars) { if (!r.el.isConnected) { bars.delete(r); continue; } r.update(bump); } fire('purse', B.purse()); };
  /** count a number up in an element, with the coins' ticks */
  async function countUp(el, from, to, ms = 700, tick = 'xpTick') {
    if (!el) return; if (less() || to <= from) { el.textContent = fmt(to); return; }
    const t0 = performance.now(); let last = 0;
    await new Promise((res) => { let over = 0; const fin = () => { if (over) return; over = 1; el.textContent = fmt(to); res(); }; setTimeout(fin, ms + 600);   // (a frame clock that lags must not leave the number at its start)
      const f = () => { if (over) return; const t = performance.now(), k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3), v = Math.round(from + (to - from) * e); el.textContent = fmt(v); if (t - last > 70 && k < 1) { last = t; snd(tick, { level: 1 }); } if (k < 1) requestAnimationFrame(f); else fin(); }; requestAnimationFrame(f); });
  }
  /** an icon flies in an arc to the purse (the number there jumps) */
  function flyTo(fromEl, kind = 'd') {
    const tgt = [...bars].map((r) => r.el.querySelector(`[data-r="${kind}"]`)).find((x) => x && x.offsetParent);
    if (!fromEl || !tgt || less()) { barsUpdate(kind); return Promise.resolve(); }
    const a = fromEl.getBoundingClientRect(), b = tgt.getBoundingClientRect();
    const n = 5, ps = [];
    for (let i = 0; i < n; i++) {
      const f = document.createElement('div'); f.className = 'b41-fly'; f.innerHTML = kind === 's' ? ICO.seal : ICO.dinar; f.style.left = `${a.left + a.width / 2 - 15 + (i - 2) * 9}px`; f.style.top = `${a.top + a.height / 2 - 15}px`;
      document.body.appendChild(f);
      ps.push(new Promise((res) => setTimeout(() => { f.style.transform = `translate(${b.left - a.left - a.width / 2 + 15 + b.width / 2 - 30}px,${b.top - a.top - a.height / 2 + b.height / 2}px) scale(.8)`; setTimeout(() => { f.remove(); snd('coin', { level: 2 }); res(); }, 700); }, i * 80)));
    }
    return Promise.all(ps).then(() => { barsUpdate(kind); buzz(12); });
  }
  function fireworks(el, n = 26, colors = ['#FFCF33', '#7BD3FF', '#FF6B5A', '#7EE07A', '#fff']) {
    if (less()) return; const r = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.className = 'b41-fw'; const a = Math.random() * Math.PI * 2, s = 80 + Math.random() * 160; d.style.cssText = `left:${r.width / 2}px;top:${r.height / 2}px;background:${colors[i % colors.length]};--dx:${Math.cos(a) * s}px;--dy:${Math.sin(a) * s}px;animation-delay:${Math.random() * 0.2}s`; el.appendChild(d); setTimeout(() => d.remove(), 1300); }
  }

  /* ───────── the home screen ───────── */
  /** the works open now; while the world is still loading or a film runs the director has none yet: the first work not done is the next one */
  function openKs(p = P()) { const L = p.openK || []; if (L.length) return L; const g = C.GAMES.find((x) => !(B.b.rec[x.k] && B.b.rec[x.k].stars)); return g ? [g.k] : []; }
  function nextWork() {
    const p = P(), open = p.open || [];
    if (!open.length) return null;
    const m = open[0], g = C.GAMES.find((x) => x.k === m.k);
    if (!g && !m.title) return null;   // ── ichud ── (a later stage's work without a Hebrew name here: the home shows the stage instead, never an id)
    return { k: m.k, n: (g && g.n) || m.title || m.k, lv: m.lv | 0 || 1 };
  }
  function profileCard() {
    const b = B.b, L = C.LOOKS.find((x) => x.id === b.look) || C.LOOKS[0], lvl = B.level();
    const fr = b.own['frame-03'] ? 'b41-frame3' : b.own['frame-02'] ? 'b41-frame2' : b.own['frame-01'] ? 'b41-frame1' : '';
    const title = b.show.map((id) => C.byId(id)).find((x) => x && x.kind === 'title');
    return `<button class="b41-btn b41-card" data-a="profile"><span class="b41-av ${fr}">${pic(L).replace('class="pic"', 'style="width:100%;height:100%"')}</span><span style="text-align:right"><b class="b41-t">${esc(H.name ? H.name() || 'הכהן שלי' : 'הכהן שלי')}</b><small>${esc(title ? title.n : 'כהן צעיר')} · אוסף ${lvl.n}/${lvl.of}${(() => { const r = C.COL_REWARDS.find((x) => x.at > lvl.n); return r ? ` · עוד ${r.at - lvl.n} לפרס` : ''; })()}</small><span class="b41-bar"><i style="width:${Math.round(lvl.frac * 100)}%"></i></span></span></button>`;
  }
  function homeHtml() {
    const nw = nextWork(), p = P(), dotOsef = C.ALL.filter((x) => B.isNew(x.id)).length, dotMis = (p.newGames || 0);
    const sl = apiSlots();
    // ── ichud ── (build 166, rule-67 review of the one version: both tools — a new child sees "לעבודה!", "ההר שלי", the profile and the
    // purse first; every other button opens with the building, shown meanwhile as a locked tile that names the stage that opens it)
    const DONE = (() => { try { return API.stagesDone() || []; } catch (e) { return []; } })(), MAXD = DONE.length ? Math.max(...DONE) : -1;
    const OPEN_AFTER = { shop: 1, osef: 1, missions: 2, games: 0, midrash: 2, crews154: 4, orders155: 4, mishmar: 12 };   // (round 2: the midrash a stage earlier — ChatGPT; the crews a stage earlier — Gemini)
    // round 2 (Gemini: "a wall of locks"): only the NEXT unlock's buttons show as locked tiles; later ones stay hidden until it opens
    const NEXTL = Math.min(...Object.values(OPEN_AFTER).filter((n) => n > MAXD).concat([99]));
    const shown = (k) => opened(k) || OPEN_AFTER[k] === NEXTL;   // (mishmar: the trial shift after the kiyor)
    const opened = (k) => !(k in OPEN_AFTER) || MAXD >= OPEN_AFTER[k] || !!globalThis.__ICHUD_ALL;
    const lockTile = (k, ico, n) => `<button class="b41-btn b41-tile lock" data-a="later" data-k="${OPEN_AFTER[k]}">${ico}<span class="b41-t">${n}</span>${ICO.lockS}</button>`;
    // round 3 (Gemini: the change between stages must not feel like a bug): a button that has just opened glows with a "חדש!" ribbon
    // the first time the home shows it, and is remembered as seen in the one save (b141.seenOpen)
    const seenO = B.b.seenOpen || (B.b.seenOpen = []);
    const freshK = Object.keys(OPEN_AFTER).filter((k) => OPEN_AFTER[k] > 0 && MAXD >= OPEN_AFTER[k] && !seenO.includes(k) && !globalThis.__ICHUD_ALL);
    if (freshK.length) { seenO.push(...freshK); try { H.persist(); } catch (e) {} }
    const markNew = (html) => freshK.reduce((h, k) => h.replace(['shop', 'osef', 'missions'].includes(k) ? `data-a="${k}"` : `data-k="${k}"`, (m) => `${m} data-new="1"`), html);
    // ── /ichud ──
    const tile = (a, ico, n, dot, lock) => `<button class="b41-btn b41-tile${lock ? ' lock' : ''}" data-a="${a}">${ico}<span class="b41-t">${n}</span>${dot ? `<span class="b41-dot">${dot}</span>` : ''}${lock ? ICO.lockS : ''}</button>`;
    const extra = (side) => sl.filter(([, o]) => (o.side || 'left') === side).filter(([k]) => shown(k)).map(([k, o]) => !opened(k) ? lockTile(k, o.icon || ICO.osef, esc(o.label || k)) : tile('slot', o.icon || ICO.osef, esc(o.label || k), (() => { try { const n = o.badge ? o.badge() : 0; return typeof n === 'number' && n > 9 ? '9+' : n; } catch (e) { return 0; } })(), false).replace('data-a="slot"', `data-a="slot" data-k="${esc(k)}"`)).join('');
    const L = C.LOOKS.find((x) => x.id === B.b.look) || C.LOOKS[0];
    return markNew(`<div class="b41-bg"></div><div class="b41-rays"></div><div class="b41-stage"><canvas></canvas></div>
      <div class="b41-top">${profileCard()}<div class="b41-pb"></div><button class="b41-btn w b41-menu" data-a="menu" aria-label="תפריט">${ICO.menu}${B.b.log.filter((x) => x.t > (B.b.lastIn || 0)).length ? '<span class="b41-dot" style="min-width:16px;height:16px;top:-7px;left:-7px"></span>' : ''}</button></div>
      <div class="b41-col l${3 + sl.filter(([, o]) => (o.side || 'left') === 'left').length > 4 ? ' many' : ''}">${opened('shop') ? tile('shop', ICO.shop, 'שוק') : shown('shop') ? lockTile('shop', ICO.shop, 'שוק') : ''}${opened('osef') ? tile('osef', ICO.osef, 'אוסף', dotOsef) : shown('osef') ? lockTile('osef', ICO.osef, 'אוסף') : ''}${opened('missions') ? tile('missions', ICO.missions, 'משימות', dotMis) : shown('missions') ? lockTile('missions', ICO.missions, 'משימות') : ''}${extra('left')}</div>
      <div class="b41-col r s2${1 + sl.filter(([, o]) => o.side === 'right').length > 4 ? ' many' : ''}">${tile('team', ICO.team, 'הצוות', (() => { try { return EXT.teamDot ? EXT.teamDot() : 0; } catch (e) { return 0; } })(), !EXT.screens.has('team'))}${extra('right')}</div>${EXT.home.map((f) => { try { return f() || ''; } catch (e) { return ''; } }).join('')}
      <div class="b41-name"><b class="b41-t">${esc(L.n)}</b><small class="b41-t">${esc(p.stageName || '')}</small></div>
      <div class="b41-go">${nw ? `<button class="b41-btn b41-next" data-a="work" data-k="${nw.k}"><small>העבודה הבאה</small><b class="b41-t">${esc(nw.n)}</b><small>רמה ${LV[nw.lv]}</small><i class="b41-arw">◀</i></button>` : p.stageName ? `<button class="b41-btn b41-next" data-a="work"><small>היעד הבא</small><b class="b41-t">${esc(p.stageName)}</b><small>ממשיכים מאיפה שעצרת</small><i class="b41-arw">◀</i></button>` : ''}<button class="b41-btn y b41-work${nw ? ' pulse' : ''}" data-a="work">לעבודה!</button></div>`);
  }
  let homeSeen = false;   // the game opens the home by itself once: a child who already pressed "לעבודה!" is not brought back
  function openHome(o = {}) {
    if (home) { refreshHome(); return; }
    sync();
    homeSeen = true;
    home = layer('b41-homeL'); document.body.classList.add('b41-open');
    home.innerHTML = homeHtml(); purseBar(home.querySelector('.b41-pb'));
    stage = createStage(home.querySelector('.b41-stage canvas'), { yaw: 0.35, dist: 7.6 });
    stage.ready.then(() => { stage.set(B.lookNow()); });
    // my kohen is alive: a touch makes him cheer; now and then he looks at his tool (Brawl Stars' lobby: the brawler reacts)
    { const cv = home.querySelector('.b41-stage canvas'); let x0 = 0; cv.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
      cv.addEventListener('pointerup', (e) => { if (Math.abs(e.clientX - x0) < 8 && stage) { stage.play('Cheer', true); snd('pop', { level: 2 }); buzz(8); } });
      let n = 0; const idle = setInterval(() => { if (!home || !stage) { clearInterval(idle); return; } if (!less() && !scr) stage.play(++n % 2 ? 'Interact' : 'Cheer', true); }, 11000); }
    wire(home, {
      profile: () => screen('profile'), menu: () => screen('menu'), shop: () => screen('shop'), osef: () => screen('osef'), missions: () => screen('missions'),
      kamut: () => screen('kamut'), news: () => screen('news'), team: () => screen('team'),
      slot: (k) => { const s = apiSlots().find(([key]) => key === k); if (s && s[1].onTap) { try { s[1].onTap(); } catch (e) { console.warn('[b141] slot', e && e.message); } } },
      work: (k) => goWork(k),
      later: (k, b) => { try { b.classList.remove('u-shake'); void b.offsetWidth; b.classList.add('u-shake'); } catch (e) { /* */ } snd('pop', { level: 1 }); buzz(10); lockSay(+k); },   // ── ichud ──
      x150: (k, b) => { const f = EXT.acts && EXT.acts[k]; if (f) { try { f(b); } catch (e) { console.warn('[b150] act', k, e && e.message); } } },   // ── b150 ── ── /b150 ──
    });
    if (B.b.choice === 'p50') setTimeout(() => choosePair(home), 400);
    fire('home', true);
    if (!o.quiet) snd('swoosh', { level: 2 });
  }
  function refreshHome() {
    if (!home) return;
    if (home.querySelector('.b41-press')) { setTimeout(refreshHome, 350); return; }   // not redrawn under a finger: the button he pressed was replaced before he let go, and the press was lost
    const cv = home.querySelector('.b41-stage'); const keep = cv; home.querySelectorAll(':scope > :not(.b41-stage):not(.b41-scr)').forEach((n) => n.remove());
    const tmp = document.createElement('div'); tmp.innerHTML = homeHtml(); tmp.querySelector('.b41-stage').remove();
    for (const n of [...tmp.children]) home.insertBefore(n, keep && keep.nextSibling ? keep.nextSibling : null);
    home.insertBefore(home.querySelector('.b41-bg'), home.firstChild); home.insertBefore(home.querySelector('.b41-rays'), home.children[1]);
    purseBar(home.querySelector('.b41-pb'));
    if (stage) stage.set(B.lookNow());
  }
  function closeHome() {
    if (!home) return;
    if (scr) { try { scr._dispose && scr._dispose(); } catch (e) { /* */ } scr.remove(); scr = null; }
    B.b.lastIn = Date.now(); H.persist();
    const h = home; home = null; document.body.classList.remove('b41-open');
    try { stage && stage.dispose(); } catch (e) { /* */ } stage = null;
    h.style.transition = 'opacity .18s'; h.style.opacity = '0'; setTimeout(() => h.remove(), 200);
    fire('home', false);
  }
  function goWork(k) { closeHome(); setTimeout(() => { try { H.go(k || null); } catch (e) { console.warn('[b141] go', e && e.message); } }, 220); }

  /* ───────── the screens ───────── */
  function screen(kind, arg) {
    if (!home) openHome({ quiet: true });
    if (scr) { try { scr._dispose && scr._dispose(); } catch (e) { /* */ } scr.remove(); }
    const s = document.createElement('div'); s.className = 'b41-scr'; home.appendChild(s); scr = s;
    const titles = { profile: 'הפרופיל שלי', osef: 'האוסף', shop: 'השוק', missions: 'משימות', kamut: 'כתב הכמויות', news: 'חדשות ההר', team: 'הצוות', menu: 'תפריט' };
    const X = EXT.screens.get(kind);   // ── b150 ── ── /b150 ──
    s.innerHTML = `<div class="b41-head"><button class="b41-btn w b41-x" data-a="back" aria-label="חזור">${ICO.back}</button><h2 class="b41-t">${esc((X && X.title) || titles[kind] || '')}</h2><span class="sp"></span><div class="b41-pb2"></div></div><div class="b41-body"></div>`;
    purseBar(s.querySelector('.b41-pb2'), { compact: true });
    requestAnimationFrame(() => s.classList.add('on')); snd('swoosh', { level: 1 });
    const back = () => { try { s._dispose && s._dispose(); } catch (e) { /* */ } s._dispose = null; s.classList.remove('on'); setTimeout(() => { s.remove(); if (scr === s) scr = null; }, 240); refreshHome(); };
    const body = s.querySelector('.b41-body');
    const map = { back };
    if (X) { try { X.draw(s, body, map, arg, kit); } catch (e) { console.warn('[b150] screen', kind, e && e.message); } }   // ── b150 ── ── /b150 ──
    else ({ profile: scrProfile, osef: scrOsef, shop: scrShop, missions: scrMissions, kamut: scrKamut, news: scrNews, team: scrTeam, menu: scrMenu }[kind] || (() => {}))(s, body, map, arg);
    wire(s, map);
    return s;
  }
  function rowsOf(list) { return `<div class="b41-rows">${list.join('')}</div>`; }
  function scrProfile(s, body, map) {
    const b = B.b, lvl = B.level(), p = P(), L = C.LOOKS.find((x) => x.id === b.look);
    const fr = b.own['frame-03'] ? 'מסגרת הזהב' : b.own['frame-02'] ? 'מסגרת הכסף' : b.own['frame-01'] ? 'מסגרת האתר' : 'עוד אין מסגרת';
    const shown = b.show.map((id) => C.byId(id)).filter(Boolean);
    const recs = C.GAMES.map((g) => { const r = b.rec[g.k] || {}, lv = (p.lv && p.lv[g.k]) || 1, open = openKs(p).includes(g.k), top = lv >= 3 && (r.stars | 0) >= 3;
      return `<button class="b41-row${top ? ' gold' : ''}" data-a="beat" data-k="${g.k}"><span class="n">${LV[lv]}</span><span class="tx"><b>${esc(g.n)}</b><small>${r.plays ? `שיא ${fmt(r.pts)} נקודות · ${r.plays} פעמים` : 'עוד לא שיחקת'}${open ? '' : ' · עוד לא נפתח'}</small></span><span class="st">${stars(r.stars || 0)}</span>${open ? '<span class="b41-btn y" style="min-height:36px;font-weight:900;font-size:13px">שבור את השיא ›</span>' : ''}</button>`; });
    body.innerHTML = `<div style="display:flex;gap:14px;align-items:stretch;flex-wrap:wrap">
      <div style="width:220px;height:250px;position:relative;border:3px solid #141026;border-radius:16px;background:radial-gradient(ellipse at 50% 60%,#6AA6FF,#1D3E9A 70%);box-shadow:0 4px 0 #141026${b.own['frame-03'] ? ',0 0 0 4px #FFCF33,0 0 18px #FFCF33' : b.own['frame-02'] ? ',0 0 0 4px #D8DDE6' : b.own['frame-01'] ? ',0 0 0 4px #7FD0FF' : ''}"><canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
      <div style="flex:1;min-width:240px;display:flex;flex-direction:column;gap:8px">
        <div class="b41-t" style="font-size:24px">${esc(H.name ? H.name() || 'הכהן שלי' : 'הכהן שלי')}</div>
        <div style="font-weight:800">${esc(L.n)} · ${esc(fr)}</div>
        <div class="b41-lv">רמת אוסף <span class="b41-bar"><i style="width:${Math.round(lvl.frac * 100)}%"></i></span> ${lvl.n} מתוך ${lvl.of} · אותות ${lvl.badges} מתוך ${lvl.badgesOf}</div>
        ${(() => { const r = C.COL_REWARDS.find((x) => x.at > lvl.n), it = r && C.byId(r.id); return it ? `<div style="font-weight:800;font-size:13.5px">הפרס הבא באוסף: <b style="color:var(--gold)">${esc(it.n)}</b> · ${r.at - lvl.n === 1 ? 'עוד פריט אחד' : `עוד ${r.at - lvl.n} פריטים`} <button class="b41-btn" style="display:inline-flex;min-height:34px;padding:0 10px;font-size:13px" data-a="osef">לאוסף ›</button></div>` : ''; })()}
        <div class="b41-badges">${shown.length ? shown.map((x) => { const R = C.RARITY[x.rarity] || C.RARITY.basic; return `<span class="b41-bdg" style="--rc:${R.c};--rt:${tint(R.c)}">${pic(x)}<b>${esc(x.n)}</b></span>`; }).join('') : '<button class="b41-btn" style="min-height:36px;padding:0 12px;font-size:13px" data-a="osefB">בחירת תואר וסיכה ›</button>'}</div>
        ${(() => { const all3 = C.GAMES.filter((g) => ((b.rec[g.k] || {}).stars | 0) >= 3).length, lv3 = C.GAMES.filter((g) => ((p.lv && p.lv[g.k]) || 1) >= 3).length, best = Math.max(0, ...C.GAMES.map((g) => (b.rec[g.k] || {}).pts | 0));
          return `<div class="b41-hl"><span><b>${all3}</b><small>משחקונים ב-★★★</small></span><span><b>${lv3}</b><small>ברמה ג</small></span><span><b>${fmt(best)}</b><small>השיא הגבוה</small></span></div>`; })()}
      </div></div>
      <h3 class="b41-t" style="margin:16px 0 8px">השיאים שלי</h3>${rowsOf(recs)}`;
    const st = createStage(body.querySelector('canvas'), { yaw: 0.3, dist: 7.4 }); st.ready.then(() => { st.set(B.lookNow()); st.play('Cheer', true); });
    map.beat = (k) => { if (!openKs().includes(k)) { later((C.GAMES.find((g) => g.k === k) || {}).n); return; } goWork(k); };
    map.osef = () => screen('osef'); map.osefB = () => screen('osef', { tab: 'badge' });
    { const cv = body.querySelector('canvas'); let x0 = 0; cv.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); cv.addEventListener('pointerup', (e) => { if (Math.abs(e.clientX - x0) < 8) { st.play('Cheer', true); snd('pop', { level: 2 }); } }); }
    s._dispose = () => st.dispose();
  }
  /* the collection (osef §4) */
  function scrOsef(s, body, map, arg) {
    body.remove();
    const wrap = document.createElement('div'); wrap.className = 'b41-osef'; s.appendChild(wrap);
    const lvl = () => B.level();
    let tab = (arg && arg.tab) || 'look', filt = 'all', sel = null;
    wrap.innerHTML = `<div class="stg"><canvas></canvas><div class="prev b41-t"></div><div class="act"></div></div><div class="grid"></div>`;
    const st = createStage(wrap.querySelector('canvas'), { yaw: 0.35, dist: 7.4 });
    st.ready.then(() => st.set(B.lookNow()));
    const head = s.querySelector('.b41-head');
    const tabs = document.createElement('div'); tabs.className = 'b41-tabs'; head.insertBefore(tabs, head.querySelector('.sp'));
    const TABS = [['look', 'הכהן'], ['wear', 'לבוש'], ['tool', 'כלים'], ['badge', 'אותות']];
    const listOf = (t) => (t === 'look' ? C.LOOKS : t === 'wear' ? [...C.WEAR, ...C.EXCEL] : t === 'tool' ? C.TOOLS : [...C.BADGES, ...C.ULAM.filter((x) => B.owns(x.id) || x.kind !== 'mark' || x.ulam !== 'hall'), ...C.MIDRASH]);
    const order = (arr) => { const own = arr.filter((x) => B.owns(x.id)), lock = arr.filter((x) => !B.owns(x.id)); return [...own, ...lock]; };
    function draw() {
      tabs.innerHTML = TABS.map(([k, n]) => `<button class="b41-btn b41-tab${tab === k ? ' on' : ''}" data-a="tab" data-k="${k}">${n}${(() => { const c = listOf(k).filter((x) => !B.owns(x.id) && x.seals && B.purse().seals >= x.seals).length; return c ? `<span class="b41-dot" style="top:-9px;left:-9px">${c}</span>` : listOf(k).some((x) => B.isNew(x.id)) ? '<span class="b41-dot" style="top:-7px;left:-7px;min-width:14px;height:14px"></span>' : ''; })()}</button>`).join('');
      const L = lvl(), all = order(listOf(tab)), list = all.filter((x) => (filt === 'all' ? true : filt === 'mine' ? B.owns(x.id) : !B.owns(x.id)));
      const near = B.nearest(P());
      const g = wrap.querySelector('.grid');
      g.innerHTML = `<div class="b41-lv">רמת אוסף <span class="b41-bar"><i style="width:${Math.round(L.frac * 100)}%"></i></span> ${tab === 'badge' ? `${L.badges} מתוך ${L.badgesOf}` : `${L.n} מתוך ${L.of}`}</div>
        <div style="font-size:12px;font-weight:700;opacity:.85;margin-top:2px">${tab === 'badge' ? '19 אותות כבוד, נספרים לחוד.' : `31 פריטים לכהן · 19 אותות לחוד. ${(() => { const r = C.COL_REWARDS.find((x) => x.at > L.n), it = r && C.byId(r.id); return it ? `עוד ${r.at - L.n} ← ${esc(it.n)}` : ''; })()}`}</div>
        <div class="b41-fl">${[['all', 'הכול'], ['mine', 'שלי'], ['lock', 'סגור']].map(([k, n]) => `<button class="b41-btn b41-tab${filt === k ? ' on' : ''}" data-a="filt" data-k="${k}">${n}</button>`).join('')}
        ${tab === 'look' ? `<span style="flex:1"></span>${[0, 1, 2].map((i) => `<button class="b41-btn b41-tab" data-a="outfit" data-k="${i}" title="תלבושת שמורה">${B.b.outfits[i] ? `תלבושת ${i + 1}` : `+ שמור ${i + 1}`}</button>`).join('')}` : ''}</div>
        ${list.length ? `<div class="b41-tiles">${list.map((it) => { const R = C.RARITY[it.rarity] || C.RARITY.basic, own = B.owns(it.id);
          return `<button class="b41-it${own ? '' : ' lk'}${sel === it.id ? ' sel' : ''}${it.rarity === 'metzuyanut' ? ' ex' : ''}" style="--rc:${R.c};--rt:${tint(R.c)}" data-a="pick" data-k="${it.id}"><span class="rb"></span><span class="sym" title="${R.n}">${R.sym}</span>${pic(it)}${own ? '' : ICO.lock}${B.isNew(it.id) ? '<span class="new"></span>' : ''}${!own && near && near.id === it.id ? '<span class="nx">הבא!</span>' : ''}${!own && it.seals && B.purse().seals >= it.seals ? '<span class="nx">אפשר לפתוח!</span>' : ''}${B.worn(it.id) ? '<span class="on">עליי</span>' : ''}<span>${esc(own ? it.n : it.how)}</span></button>`; }).join('')}</div>`
          : `<div class="b41-note">עוד אין כאן פריטים.${near ? ` הקרוב ביותר: ${esc(near.n)} (${esc(near.how)}). <button class="b41-btn y" style="display:inline-flex;min-height:34px;margin-inline-start:6px" data-a="go" data-k="${near.game}">למשימה ›</button>` : ''}</div>`}
        ${tab === 'wear' ? `<div class="b41-note" style="margin-top:12px">ארבעת בגדי הכהן ההדיוט (כתונת, מכנסיים, מגבעת, אבנט) הם לעבודת הקודש, בשלב ב. הילד שלך בונה בבגדי עבודה. <small>(רמב"ם, כלי המקדש ח, יא–יב)</small></div>` : ''}`;
      act();
    }
    function act() {
      const box = wrap.querySelector('.act'), pv = wrap.querySelector('.prev'); const it = sel && C.byId(sel);
      if (!it) { box.innerHTML = ''; pv.textContent = ''; st.set(B.lookNow()); return; }
      const R = C.RARITY[it.rarity] || C.RARITY.basic, own = B.owns(it.id);
      pv.innerHTML = `${own ? '' : '<span class="b41-only">תצוגה בלבד</span><br>'}${esc(it.n)} <small style="color:${R.c};background:#141026;border-radius:6px;padding:0 5px">${R.sym} ${R.n}</small><br><small style="font-weight:800">${esc(KIND[it.kind] || '')}${own ? '' : ` · ${esc(it.how || '')}`}</small>${it.src ? `<br><small style="font-weight:700">${esc(it.src)}</small>` : ''}`;
      if (it.kind !== 'title' && it.kind !== 'pin' && it.kind !== 'frame') st.set(B.lookNow(it.id));   // a preview: on the stage only (§4)
      let h = '';
      if (own) {
        if (it.kind === 'mark') h = `<span class="b41-res">באוסף שלך</span>`;
        else if (it.kind === 'frame') h = `<span class="b41-res">${B.b.own['frame-03'] && it.id !== 'frame-03' ? 'מוצגת המסגרת הגבוהה' : 'מוצגת בכרטיס'}</span>`;
        else h = B.worn(it.id) ? `<button class="b41-btn g" data-a="wear" data-k="${it.id}">${it.kind === 'look' ? 'זה הכהן שלי' : 'לבוש עכשיו ✓'}</button>` : `<button class="b41-btn g" data-a="wear" data-k="${it.id}">${it.kind === 'look' ? 'בחר' : it.kind === 'tool' ? 'קח ביד' : it.kind === 'title' || it.kind === 'pin' ? 'הצג בכרטיס' : 'לבש'}</button>`;
        if ((it.kind === 'tool' || (it.kind === 'wear' && !it.excel))) h += `<button class="b41-btn" data-a="toshop" data-k="${it.id}">גימורים ›</button>`;
      } else if (it.seals) h = `<button class="b41-btn y" data-a="seal" data-k="${it.id}">${ICO.seal}${it.seals} חותמים</button>`;
      else if (it.game) h = `<button class="b41-btn y" data-a="go" data-k="${it.game}">למשימה ›</button>`;
      else h = `<span class="b41-res" style="height:auto;white-space:normal;padding:4px 10px">${esc(it.how)}</span>`;
      box.innerHTML = h;
    }
    map.tab = (k) => { tab = k; sel = null; draw(); snd('tab', { level: 1 }); };
    map.filt = (k) => { filt = k; draw(); };
    map.pick = (k) => { sel = sel === k ? null : k; if (B.isNew(k)) { B.seen(k); H.persist(); } draw(); };
    map.wear = (k) => { if (B.wear(k)) { H.persist(); snd('tool', { level: 2 }); buzz(10); st.set(B.lookNow()); applyWorld(); draw(); } };
    map.go = (k) => goWork(k);
    map.seal = (k) => confirm(`לפתוח את "${C.byId(k).n}"?`, `${C.byId(k).seals} חותמי מופת`, () => { const r = B.sealBuy(k); if (r.ok) { H.persist(); barsUpdate('s'); ceremony([k]).then(() => draw()); } else noMoney(r, 'חותמי מופת'); });
    map.toshop = (k) => screen('shop', { item: k });
    map.outfit = (k) => { const i = +k; if (B.b.outfits[i]) { B.loadOutfit(i); snd('tool'); } else { B.saveOutfit(i); snd('stamp', { level: 2 }); } H.persist(); st.set(B.lookNow()); applyWorld(); draw(); };
    s._dispose = () => st.dispose();
    draw();
  }
  /** buy: the price, what stays in the purse after it, "קנה" / "לא עכשיו" (never one touch); on Shabbat the till is closed, looking is open */
  function confirm(title, price, yes, o = {}) {
    const shut = !!(H.rest && H.rest()) && o.cur;
    const after = o.cur ? (() => { const p = B.purse(), have = o.cur === 'seal' ? p.seals : p.dinars, left = have - (o.cost | 0); return left >= 0 ? `יישארו לך ${fmt(left)} ${o.cur === 'seal' ? 'חותמים' : 'דינרים'}` : `חסרים ${fmt(-left)} ${o.cur === 'seal' ? 'חותמים' : 'דינרים'}`; })() : '';
    const d = document.createElement('div'); d.className = 'b41-dlg'; d.innerHTML = `<div><h3 class="b41-t">${esc(title)}</h3><p>${esc(price)}</p>${after ? `<p style="font-size:13.5px;opacity:.9;margin-top:-6px">${esc(after)}</p>` : ''}<div class="row">${shut ? '<span class="b41-btn dis" style="min-width:200px">🕯 הקופה נפתחת בצאת השבת</span>' : '<button class="b41-btn y" data-a="yes">קנה</button>'}<button class="b41-btn w" data-a="no">${shut ? 'סגור' : 'לא עכשיו'}</button></div></div>`;
    const close = () => { d.remove(); if (o.no) o.no(); };
    (scr || home || document.body).appendChild(d); wire(d, { yes: () => { d.remove(); yes(); }, no: close });
    d.addEventListener('click', (e) => { if (e.target === d) close(); });
  }
  function noMoney(r, cur) {
    const msg = r.closed ? 'שבת שלום! הקופה סגורה בשבת, ושום דבר לא הולך לאיבוד.' : r.lack ? `עוד ${fmt(r.lack)} ${cur}: ${cur === 'דינרים' ? 'כל 1,000 נקודות בעבודה = דינר.' : '5 עבודות מושלמות ברצף = חותם.'}` : 'אי אפשר כרגע.';
    const d = document.createElement('div'); d.className = 'b41-dlg'; d.innerHTML = `<div><h3 class="b41-t">${r.closed ? 'ההר שובת' : 'עוד קצת'}</h3><p>${esc(msg)}</p><div class="row"><button class="b41-btn y" data-a="ok">הבנתי</button></div></div>`;
    (scr || home || document.body).appendChild(d); wire(d, { ok: () => d.remove() });
  }
  /* the shop: finishes on what I have, colour variants of the base garments (nihul §6.6, osef §6); nothing else is sold.
   * Round 1 of the review: my kohen on a stage at the side wears every finish the moment it is touched (before / after), "אפשר לקנות
   * עכשיו" first, owned and worn marked, and on Shabbat a shop window: look and try everything, the till opens after Shabbat. */
  function scrShop(s, body, map, arg) {
    const shut = H.rest && H.rest();
    body.remove();
    const wrap = document.createElement('div'); wrap.className = 'b41-osef b41-shop'; s.appendChild(wrap);
    wrap.innerHTML = `<div class="stg"><canvas></canvas><div class="prev b41-t"></div><div class="act"></div></div><div class="grid"></div>`;
    const st = createStage(wrap.querySelector('canvas'), { yaw: 0.35, dist: 7.2 });
    st.ready.then(() => st.set(B.lookNow()));
    s._dispose = () => st.dispose();
    const pv = wrap.querySelector('.prev'), list = wrap.querySelector('.grid');
    const coin = (cur) => (cur === 'seal' ? ICO.seal : ICO.dinar).replace('b41-ico', 'b41-ico" style="width:20px;height:20px');
    /** show on the stage: an item in a finish, or a colour variant */
    function preview(id, f, v) {
      const look = B.lookNow(id || null);
      if (id && f) look.fin[id] = f;
      if (v) look.vars = { ...look.vars, [v.on]: v.id };
      st.set(look);
      pv.innerHTML = id ? `${esc(C.byId(id).n)}<br><small style="font-weight:800">${esc(C.FINISH[f].n)}: ${esc(C.FINISH[f].d)}</small>` : v ? `${esc(v.n)}<br><small style="font-weight:800">צבע בלבד</small>` : '';
      snd('tool', { level: 1 });
    }
    const reset = () => { st.set(B.lookNow()); pv.innerHTML = ''; };
    const draw = () => {
      const p = B.purse();
      const mine = [...C.TOOLS, ...C.WEAR].filter((x) => B.owns(x.id));
      const offers = [];
      for (const it of mine) for (const f of ['mehudar', 'mofet']) { if (B.b.fin[it.id] && B.b.fin[it.id][f]) continue; const pr = B.finishPrice(it.id, f); offers.push({ k: 'fin', key: `${it.id}:${f}`, n: `${it.n} · ${C.FINISH[f].n}`, it, cost: pr.cost, cur: pr.cur }); }
      for (const v of C.VARIANTS) if (!B.b.vars[v.id]) offers.push({ k: 'var', key: v.id, n: v.n, v, cost: v.price, cur: 'dinar' });
      const can = offers.filter((x) => (x.cur === 'seal' ? p.seals : p.dinars) >= x.cost).sort((a, b) => a.cost - b.cost);
      const card = (x) => `<button class="b41-it b41-offer" style="--rc:${x.cur === 'seal' ? C.RARITY.metzuyanut.c : C.RARITY.amal.c};--rt:${tint(x.cur === 'seal' ? C.RARITY.metzuyanut.c : C.RARITY.amal.c)}" data-a="${x.k}" data-k="${x.key}"><span class="rb"></span>${x.it ? pic(x.it) : `<span style="width:44px;height:44px;border-radius:10px;border:3px solid #141026;background:${x.v.c};margin-bottom:4px;${x.v.hem ? `box-shadow:inset 0 -9px 0 ${x.v.hem}` : ''}"></span>`}<span class="nm">${esc(x.n)}</span><span class="pr">${coin(x.cur)}${x.cost}</span></button>`;
      list.innerHTML = (shut ? `<div class="b41-note" style="margin-bottom:10px"><b>🕯 שבת שלום! חלון ראווה.</b> אפשר להסתכל ולמדוד הכול על הכהן; הקופה נפתחת בצאת השבת. שום דבר לא הולך לאיבוד.</div>` : '')
        + `<div class="b41-note" style="margin-bottom:10px;padding:10px">כאן קונים רק <b>מראה</b>: גימור לכלי או לבגד שכבר שלכם, וצבעים לבגדי הבסיס. לא מקל ולא מוסיף נקודות, ולא נספר באוסף. נגיעה בשורה מלבישה, נגיעה במחיר קונה. <span class="b41-lnk" data-a="xd">עוד ${fmt(p.toNext)} נק' לדינר הבא ›</span></div>`
        + (can.length ? `<h3 class="b41-t" style="margin:4px 0 8px">✨ אפשר לקנות עכשיו</h3><div class="b41-tiles">${can.slice(0, 8).map(card).join('')}</div>` : `<h3 class="b41-t" style="margin:4px 0 8px">אפשר לקנות עכשיו</h3><div class="b41-note" style="padding:10px">${offers.length ? `הכי קרוב: ${esc(offers.sort((a, b) => a.cost - b.cost)[0].n)}, עוד ${fmt(Math.max(0, offers[0].cost - (offers[0].cur === 'seal' ? p.seals : p.dinars)))} ${offers[0].cur === 'seal' ? 'חותמים' : 'דינרים'}.` : 'קניתם הכול! כל הכבוד.'}</div>`)
        + `<h3 class="b41-t" style="margin:14px 0 8px">גימורים לכלים ולבגדים שלי</h3>`
        + (mine.length ? rowsOf(mine.map((it) => `<div class="b41-row${arg && arg.item === it.id ? ' me' : ''}" data-a="tryF" data-k="${it.id}"><span style="width:52px;height:52px;display:block">${pic(it).replace('class="pic"', 'style="width:52px;height:52px"')}</span><span class="tx"><b>${esc(it.n)}</b><small>עכשיו: ${C.FINISH[B.finishOf(it.id)].n}</small></span>${['ragil', 'mehudar', 'mofet'].map((f) => { const have = f === 'ragil' || (B.b.fin[it.id] && B.b.fin[it.id][f]), on = B.finishOf(it.id) === f, pr = B.finishPrice(it.id, f);
            return have ? `<button class="b41-btn ${on ? 'g' : 'w'}" style="min-height:36px" data-a="finOn" data-k="${it.id}:${f}">${C.FINISH[f].n}${on ? ' ✓ לבוש' : ' · שלי'}</button>` : `<button class="b41-btn y" style="min-height:36px" data-a="fin" data-k="${it.id}:${f}">${C.FINISH[f].n} · ${coin(pr.cur)}${pr.cost}</button>`; }).join('')}</div>`))
          : `<div class="b41-note">כשתפתחו כלי ראשון (רמה ב במשחקון), תוכלו לקנות לו גימור מהודר כאן.</div>`)
        + `<h3 class="b41-t" style="margin:16px 0 8px">צבעים לבגדי הבסיס</h3>`
        + rowsOf(C.VARIANTS.map((v) => { const have = B.b.vars[v.id], on = B.b.varOn[v.on] === v.id; return `<div class="b41-row" data-a="tryV" data-k="${v.id}"><span style="width:40px;height:40px;border-radius:10px;border:3px solid #141026;background:${v.c};${v.hem ? `box-shadow:inset 0 -9px 0 ${v.hem}` : ''}"></span><span class="tx"><b>${esc(v.n)}</b><small>${have ? 'שלי' : 'נגיעה בשורה: מדידה'}</small></span>${have ? `<button class="b41-btn ${on ? 'g' : 'w'}" style="min-height:36px" data-a="varOn" data-k="${v.id}">${on ? 'לבוש ✓' : 'לבש'}</button>` : `<button class="b41-btn y" style="min-height:36px" data-a="var" data-k="${v.id}">${coin('dinar')}${v.price}</button>`}</div>`; }))
        + `<p style="opacity:.8;font-weight:700;font-size:12.5px;margin-top:12px">מחירים קבועים, בלי הגרלות, בלי שעון ובלי כסף אמיתי.</p>`;
    };
    /* a touch on the row: he wears it at once in the full light, nothing is bought; a price he cannot pay yet does the same and says how much is missing */
    const note = (t) => { wrap.querySelector('.act').innerHTML = t ? `<span class="b41-res" style="height:auto;white-space:normal;padding:6px 10px">${esc(t)}</span>` : ''; };
    const tryN = {}; const F3 = ['mehudar', 'mofet', 'ragil'];
    map.tryV = (k) => { preview(null, null, C.VARIANTS.find((x) => x.id === k)); note('מדידה בלבד'); };
    map.tryF = (id) => { const n = tryN[id] = (tryN[id] == null ? 0 : tryN[id] + 1) % 3; preview(id, F3[n]); note('מדידה בלבד. עוד נגיעה: גימור אחר'); };
    const poor = (cost, cur) => { const p = B.purse(), have = cur === 'seal' ? p.seals : p.dinars; if (have >= cost || shut) return false; note(`חסרים ${fmt(cost - have)} ${cur === 'seal' ? 'חותמים' : 'דינרים'}`); snd('pop', { level: 1 }); return true; };
    map.xd = () => explain('d', s);
    map.fin = (k) => { const [id, f] = k.split(':'), p = B.finishPrice(id, f); preview(id, f); note(''); if (poor(p.cost, p.cur)) return;
      confirm(`גימור ${C.FINISH[f].n}: ${C.byId(id).n}`, `${p.cost} ${p.cur === 'seal' ? 'חותמי מופת' : 'דינרים'} · ${C.FINISH[f].d}`, () => { const r = B.buyFinish(id, f); if (r.ok) { B.setFinish(id, f); H.persist(); snd('coinsIn', { level: 3 }); buzz([20, 30, 20]); barsUpdate(p.cur === 'seal' ? 's' : 'd'); fireworks(wrap.querySelector('.stg'), 18); applyWorld(); reset(); draw(); } else { reset(); noMoney(r, p.cur === 'seal' ? 'חותמי מופת' : 'דינרים'); } }, { cur: p.cur, cost: p.cost, no: reset }); };
    map.finOn = (k) => { const [id, f] = k.split(':'); if (B.setFinish(id, f)) { H.persist(); applyWorld(); reset(); preview(id, f); draw(); } };
    map.var = (k) => { const v = C.VARIANTS.find((x) => x.id === k); preview(null, null, v); note(''); if (poor(v.price, 'dinar')) return; confirm(v.n, `${v.price} דינרים · צבע בלבד`, () => { const r = B.buyVariant(k); if (r.ok) { B.setVariant(v.on, k); H.persist(); snd('coinsIn', { level: 3 }); buzz([20, 30, 20]); barsUpdate('d'); fireworks(wrap.querySelector('.stg'), 18); applyWorld(); reset(); draw(); } else { reset(); noMoney(r, 'דינרים'); } }, { cur: 'dinar', cost: v.price, no: reset }); };
    map.varOn = (k) => { const v = C.VARIANTS.find((x) => x.id === k); B.setVariant(v.on, B.b.varOn[v.on] === k ? null : k); H.persist(); applyWorld(); reset(); draw(); };
    draw();
    if (arg && arg.item) setTimeout(() => { const r = list.querySelector('.b41-row.me'); if (r) r.scrollIntoView({ block: 'center' }); }, 260);
  }
  /** the open works may come in after the screen (the world still loads): drawn again when they change */
  function live(s, f) { let k = JSON.stringify(P().openK || []); f(); const t = setInterval(() => { if (!s.isConnected) { clearInterval(t); return; } const n = JSON.stringify(P().openK || []); if (n !== k) { k = n; f(); } }, 700); }
  /** why a closed work does not open yet, in one card */
  function later(n) { const d = document.createElement('div'); d.className = 'b41-dlg'; d.innerHTML = `<div><h3 class="b41-t">${esc(n || 'עוד מעט')}</h3><p>נפתח בהמשך הבנייה. הכפתור "לעבודה!" מביא לעבודה הבאה.</p><div class="row"><button class="b41-btn y" data-a="ok">לעבודה!</button><button class="b41-btn w" data-a="no">סגור</button></div></div>`; (scr || home || document.body).appendChild(d); wire(d, { ok: () => { d.remove(); goWork(); }, no: () => d.remove() }); d.addEventListener('click', (e) => { if (e.target === d) d.remove(); }); }
  function scrMissions(s, body, map) { live(s, () => drawMissions(s, body, map)); }
  function drawMissions(s, body, map) {
    const p = P();
    body.innerHTML = rowsOf(C.GAMES.map((g) => { const lv = (p.lv && p.lv[g.k]) || 1, w = (p.wins && p.wins[g.k]) | 0, open = openKs(p).includes(g.k), r = B.b.rec[g.k];
      const tool = C.TOOLS.find((t) => t.game === g.k), wear = C.WEAR.find((t) => t.game === g.k), goal = !B.owns(tool.id) ? `פרס ברמה ב: ${tool.n}` : !B.owns(wear.id) ? `פרס ברמה ג: ${wear.n}` : 'כל הפרסים שלך';
      return `<button class="b41-row${open ? '' : ' dis'}" data-a="go" data-k="${g.k}" ${open ? '' : 'style="opacity:.6"'}><span class="n">${LV[lv]}</span><span class="tx"><b>${esc(g.n)}${!r ? ' <span class="b41-best" style="font-size:11px;background:#46C35A">חדש</span>' : ''}</b><small>${lv < 3 ? `לרמה ${LV[lv + 1]}: ${w} מתוך 3 משחקונים של 3 כוכבים` : 'רמה ג, הגבוהה'} · ${esc(goal)}</small><span class="b41-bar" style="width:160px;display:block"><i style="width:${lv >= 3 ? 100 : Math.round((w / 3) * 100)}%"></i></span></span>${open ? '<span class="b41-btn y" style="min-height:40px;font-weight:900">לעבודה ›</span>' : `<span style="font-weight:800">${g.st === 0 && p.s0done ? 'שלב 0 הושלם ✓' : 'עוד לא פתוח כאן'}</span>`}</button>`; }));
    map.go = (k) => { if (openKs().includes(k)) goWork(k); else later((C.GAMES.find((g) => g.k === k) || {}).n); };
  }
  function scrKamut(s, body, map) {
    const rows = (P().kamut || []);
    body.innerHTML = rows.length ? `<div class="b41-note" style="margin-bottom:10px">כמה צריך לבנות בכל אזור, כמה כבר נבנה, ומה עוד חסר.</div>` + rowsOf(rows.map((r) => `<button class="b41-row" data-a="go" data-k="${r.k || ''}"><span class="tx"><b>${esc(r.n)}</b><small>נדרש ${r.need} · נבנה ${r.have} · ${r.need - r.have > 0 ? `עוד ${r.need - r.have}` : 'הושלם ✓'}</small><span class="b41-bar" style="width:200px;display:block"><i style="width:${Math.round(Math.min(1, r.have / Math.max(1, r.need)) * 100)}%"></i></span></span>${r.need - r.have > 0 && r.k && (P().openK || []).includes(r.k) ? '<span class="b41-btn y" style="min-height:40px;font-weight:900">קח משימה ›</span>' : ''}</button>`))
      : `<div class="b41-note">כתב הכמויות נפתח בשלב 0. גשו ללוח הכמויות בחצר ההכנות.</div>`;
    map.go = (k) => { if (k && openKs().includes(k)) goWork(k); else later((C.GAMES.find((g) => g.k === k) || {}).n); };
  }
  function scrNews(s, body) {
    const L = B.b.log, since = B.b.lastIn || 0;
    body.innerHTML = L.length ? rowsOf(L.slice(0, 20).map((x) => `<div class="b41-row${x.t > since ? ' me' : ''}" style="cursor:default"><span class="tx"><b>${esc(x.txt)}</b><small>${new Date(x.t).toLocaleString('he-IL', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}${x.t > since ? ' · חדש מאז שנכנסת' : ''}</small></span></div>`))
      : `<div class="b41-note">כאן יופיע מה שקרה בהר: מה נבנה, מה נפתח, ומה השתפר.</div>`;
  }
  function scrTeam(s, body) {
    body.innerHTML = `<div class="b41-note"><b>הצוות נפתח עם ההר המשותף.</b><br>עד 10 ילדים בונים את אותו הר, וכל אחד מקבל את מה שעשה. בשביל זה צריך שרת ואישור הורה, והם יגיעו בשלב הבא.<br>בינתיים: ההר האישי שלכם שמור תמיד, וכל מה שתבנו בו יעלה איתכם.</div>
      <h3 class="b41-t" style="margin:14px 0 8px">מה יהיה כאן</h3>${rowsOf(['חברים: מי מחובר ומה כל אחד עושה', 'תרומות: ידיים, אספקה, עזרה', 'יעד שבועי של ההר: כל מי שתרם מקבל את הפרס', 'הכיתה: הפרויקט הכיתתי'].map((t) => `<div class="b41-row" style="cursor:default;opacity:.75"><span class="tx"><b>${t}</b></span>${ICO.lockS.replace('b41-lk', 'b41-ico')}</div>`))}`;
  }
  function scrMenu(s, body, map) {
    let tab = B.b.log.some((x) => x.t > (B.b.lastIn || 0)) ? 'news' : 'kamut';
    const draw = () => {
      body.innerHTML = `<div class="b41-tabs" style="margin-bottom:12px">${[['kamut', 'כתב כמויות'], ['news', 'חדשות ההר'], ['rank', 'דירוגים'], ['set', 'הגדרות']].map(([k, n]) => `<button class="b41-btn b41-tab${tab === k ? ' on' : ''}" data-a="tab" data-k="${k}">${n}</button>`).join('')}</div><div class="b41-mb"></div>`;
      const mb = body.querySelector('.b41-mb');
      if (EXT.screens.has(tab === 'rank' ? 'rank' : tab)) { const sub = Object.create(map); try { EXT.screens.get(tab === 'rank' ? 'rank' : tab).draw(s, mb, sub, { inMenu: true }, kit); } catch (e) { console.warn('[b150] tab', e && e.message); } wire(mb, sub); return; }   // ── b150 ── ── /b150 ──
      if (tab === 'kamut') { scrKamut(s, mb, map); return; }
      if (tab === 'news') { scrNews(s, mb); return; }
      mb.innerHTML = (tab === 'rank' ? `<div class="b41-tabs" style="margin-bottom:10px">${['ליגת ההרים', 'הכיתה', 'ארצי'].map((n, i) => `<span class="b41-btn b41-tab${i ? '' : ' on'}">${n}</span>`).join('')}</div><div class="b41-note">הדירוגים מתחילים כשיש הר משותף ושרת. יש בהם רק צוותים וכיתות, אף פעם לא דירוג ארצי של ילדים.<br>עד אז, השיאים שלכם נמצאים בפרופיל.</div><button class="b41-btn y" style="margin-top:12px;min-width:180px" data-a="prof">לשיאים שלי ›</button>`
          : rowsOf([`<button class="b41-row${B.b.less ? ' me' : ''}" data-a="less"><span class="tx"><b>פחות תנועה</b><small>הנפשות קצרות, בלי זיקוקים</small></span><b>${B.b.less ? 'פועל' : 'כבוי'}</b></button>`]));
    };
    map.tab = (k) => { tab = k; draw(); };
    map.prof = () => screen('profile');
    map.less = () => { B.b.less = B.b.less ? 0 : 1; H.persist(); document.querySelectorAll('.b41').forEach((e) => e.classList.toggle('b41-less', !!B.b.less)); draw(); };
    draw();
  }
  /** the milestone pair (osef §3): he picks one of two looks; the other opens at 100% of stage 1 */
  function choosePair(parent) {
    const two = C.LOOKS.filter((x) => x.pair === 'p50');
    const d = document.createElement('div'); d.className = 'b41-dlg';
    d.innerHTML = `<div style="max-width:520px"><h3 class="b41-t">חצי משלב 1! בחרו מראה חדש</h3><p>השני ייפתח כשתשלימו את שלב 1.</p><div class="row">${two.map((x) => `<button class="b41-it" style="--rc:${C.RARITY.heseg.c};width:150px;height:150px" data-a="pick" data-k="${x.id}"><span class="rb"></span>${pic(x)}<span>${esc(x.n)}</span></button>`).join('')}</div></div>`;
    parent.appendChild(d);
    return new Promise((res) => wire(d, { pick: (k) => { B.choose(k); H.persist(); d.remove(); ceremony([k]).then(res); } }));
  }

  /* ───────── the unlock ceremony (osef §10): the lock shakes and breaks, the flash, fireworks, the rarity; "דלג" always ───────── */
  /* Round 1 of the review: the child breaks the lock with his own finger (Brawl Stars' Starr Drop: tap, tap, boom). The taps follow the
   * rarity: basic 1, עמל 2, higher 3; each tap shakes harder and cracks it; "פחות תנועה" = one tap. No timer: the lock waits for him.
   * "דלג" comes after 0.8 s, in the far corner, so an excited tap in the middle never skips. */
  async function ceremony(ids, parent) {
    for (const id of ids) {
      const it = C.byId(id); if (!it) continue;
      B.seen(id); H.persist();
      const R = C.RARITY[it.rarity] || C.RARITY.basic, big = it.rarity === 'metzuyanut' ? 3 : it.rarity === 'heseg' || it.rarity === 'yachad' ? 2 : 1;
      const taps = less() || ids.indexOf(id) > 0 ? 1 : it.rarity === 'basic' ? 1 : it.rarity === 'amal' ? 2 : 3;   // (several in a row: the first in full, the rest one tap)
      const el = document.createElement('div'); el.className = 'b41-cer'; el.style.setProperty('--rc', R.c);
      el.innerHTML = `<button class="b41-btn w b41-skip" data-a="skip" style="visibility:hidden">דלג ›</button><div class="flash"></div><span class="rar">${R.sym} ${R.n}</span><button class="pk" data-a="hit">${pic(it)}${ICO.lock}<span class="crk"></span></button><div class="hint b41-t">${taps > 1 ? `הקישו על המנעול! ${'●'.repeat(taps)}` : 'הקישו על המנעול!'}</div><h3 class="b41-t" style="visibility:hidden">${esc(it.n)}</h3><p style="visibility:hidden">${esc(KIND[it.kind] || '')} · הושג: ${esc(it.how || '')}</p><div class="row"></div>`;
      const own = parent || scr || home ? null : layer('b41-cerL');   // ── gal6 ── (a layer of its own goes with it: it stayed, unseen, over the summary, and no button there answered)
      (parent || scr || home || own).appendChild(el);
      setTimeout(() => { const k = el.querySelector('.b41-skip'); if (k) k.style.visibility = ''; }, less() ? 0 : 800);
      let hits = 0, skip = false, opened;
      const open = new Promise((res) => { opened = res; });
      const done = new Promise((res) => wire(el, {
        skip: () => { skip = true; opened(); res(); },
        hit: () => { if (hits >= taps) return; hits++; const pk = el.querySelector('.pk'); el.style.setProperty('--sh', String(hits)); pk.classList.remove('hit'); void pk.offsetWidth; pk.classList.add('hit');
          el.querySelector('.hint').textContent = hits < taps ? `עוד ${taps - hits}! ${'●'.repeat(taps - hits)}` : ''; el.classList.add('c' + Math.min(hits, 2));
          if (hits < taps) { snd('creak', { level: 2 + hits }); buzz(10 + hits * 8); fireworks(pk, 5 + hits * 3, [R.c, '#fff']); } else opened(); },
        yes: () => { B.wear(id); H.persist(); applyWorld(); res(); }, later: () => res() }));
      snd('rise', { level: 2 });
      await open;
      el.querySelector('.hint').textContent = '';
      el.classList.add('open'); el.querySelector('h3').style.visibility = ''; el.querySelector('p').style.visibility = '';
      snd(big > 2 ? 'fanfare' : 'shatter', { level: 4 }); buzz(big > 1 ? [30, 40, 60] : 25); if (!skip) fireworks(el, 14 + big * 12, [R.c, '#FFCF33', '#fff']);
      const wearable = it.kind === 'tool' || it.kind === 'wear' || it.kind === 'look' || it.kind === 'title' || it.kind === 'pin';
      if (wearable && !skip) { el.querySelector('.row').innerHTML = `<button class="b41-btn g" data-a="yes" style="min-width:150px;height:50px;font-weight:900;font-size:17px">${it.kind === 'look' ? 'בחר עכשיו' : it.kind === 'tool' ? 'קח ביד עכשיו' : it.kind === 'title' || it.kind === 'pin' ? 'הצג בכרטיס' : 'לבש עכשיו'}</button><button class="b41-btn w" data-a="later" style="min-width:100px;height:44px;font-weight:800;font-size:14px">אחר כך</button>`; const k = el.querySelector('.b41-skip'); if (k) k.remove(); await done; }
      else if (!skip) await Promise.race([sleep(less() ? 300 : 1400), done]);
      el.remove(); if (own) own.remove(); fire('unlock', id);
    }
  }
  function applyWorld() { try { if (H.applyLook) H.applyLook(B.lookNow()); } catch (e) { /* */ } if (stage) stage.set(B.lookNow()); }

  /* ───────── the summary after a minigame (nihul §10 "מסך חדש") ───────── */
  async function summary(o = {}) {
    if (sumOpen) return 'next';
    sumOpen = true; document.body.classList.add('b41-hidehome');
    try {
      sync();
      fire('summary', o);   // ── m149 ── (the camp credits the stars before the lines) ── /m149 ──
      const purse0 = B.purse(), d0 = purse0.dinars;
      const rec = B.record(o.game || '?', { pts: o.pts | 0, stars: o.stars | 0, lv: o.lv });
      const sr = o.noWork ? {} : B.result({ id: o.id || o.game, k: o.game, lv: o.lv, stars: o.stars, lost: o.lost, loss: o.loss, perfect: o.perfect });
      const allow = (o.stars | 0) > 0 && !o.noWork ? B.workDone() : 0;   // (o.noWork: the games hall, build 142 — not a building work: no allowance, no seal run)
      if (o.perfect) B.log(`משחקון מושלם: ${o.title || ''}`); else if ((o.stars | 0) > 0) B.log(`${o.title || 'משחקון'}: ${'★'.repeat(o.stars | 0)}`);
      if (o.lvUp) B.log(`עלית לרמה ${LV[o.lv]} ב${o.title || 'משחקון'}`);
      const fresh = (() => { sync(); return B.b.fresh.slice(); })();
      H.persist();
      const p1 = B.purse(), dGain = p1.dinars - d0;
      const el = layer('b41-sumL'); el.innerHTML = `<div class="b41-sum"><div class="stg"><canvas></canvas></div><div class="res">
        <div style="display:flex;align-items:center;gap:10px"><h1 class="b41-t">${esc(o.title || 'המשחקון')}</h1>${o.lv ? `<span class="b41-res">רמה ${LV[o.lv]}</span>` : ''}<span style="flex:1"></span><div class="b41-pbS"></div></div>
        <div class="stars">${[0, 1, 2].map(() => '<i>★</i>').join('')}</div>
        <div style="display:flex;align-items:baseline;gap:10px"><span class="big b41-t">0</span><span style="font-weight:900;font-size:18px">נקודות</span><span class="nb"></span></div>
        <div class="lines"></div>
        <div class="btns"></div></div></div>`;
      purseBar(el.querySelector('.b41-pbS'), { compact: true });
      const st = createStage(el.querySelector('canvas'), { yaw: 0.4, dist: 7.2, drag: false });
      st.ready.then(() => { st.set(B.lookNow()); st.play((o.stars | 0) >= 2 ? 'Cheer' : 'Interact', true); });
      let skipAll = false; el.addEventListener('pointerdown', () => { skipAll = true; }, { once: true });
      const w = (ms) => (skipAll || less() ? sleep(30) : sleep(o.perfect ? ms * 0.5 : ms));
      // the stars, one by one
      const si = el.querySelectorAll('.stars i');
      for (let i = 0; i < 3; i++) { await w(i ? 180 : 260); si[i].className = i < (o.stars | 0) ? 'on' : 'off'; if (i < (o.stars | 0)) { snd('starPop', { level: 2 + i }); buzz(8); } }
      // the points, counting up
      await countUp(el.querySelector('.big'), 0, o.pts | 0, skipAll ? 1 : 750);
      if (rec.best) { el.querySelector('.nb').innerHTML = `<span class="b41-best">שיא חדש!</span>${rec.prev ? `<small style="font-weight:800;margin-inline-start:6px">שיפור של ${fmt((o.pts | 0) - rec.prev)} נק'</small>` : ''}`; snd('pb', { level: 3 }); buzz([15, 30, 15]); }
      // a new level is an event of its own, not a line among the rewards
      if (o.lvUp && o.lv) { const bn = document.createElement('div'); bn.className = 'b41-lvup b41-t'; bn.innerHTML = `⬆ עלית לרמה ${LV[o.lv]}!<small>${esc(o.title || '')}: עכשיו קשה יותר באמת</small>`; el.querySelector('.res').appendChild(bn); snd('fanfare', { level: 3 }); buzz([20, 40, 20]); fireworks(bn, 18); await w(1300); bn.classList.add('out'); setTimeout(() => bn.remove(), 400); }
      // the lines: the game's own, then the base's
      const lines = [...(o.rows || []), ...extraRows(o)];   // ── m149 ── (extraRows: the camp's "+2 גזית למחנה") ── /m149 ──
      if (o.lv) lines.push({ label: o.lvUp ? `עלית לרמה ${LV[o.lv]}!` : o.lv >= 3 ? 'רמה ג, הגבוהה' : `לרמה ${LV[(o.lv | 0) + 1]}: משחקונים של ★★★`, value: o.lvUp ? '⬆' : o.lv >= 3 ? '✓' : `${o.wins | 0}/3`, gold: !!o.lvUp });
      if (!rec.first && !rec.best) lines.push({ label: 'השיא שלך', value: fmt(rec.prev) });
      if (dGain > 0) lines.push({ label: allow ? `דינרים (וקצבת מתלמד ${allow})` : 'דינרים', value: `+${dGain}`, gold: true });
      else lines.push({ label: 'עד הדינר הבא', value: `${fmt(p1.toNext)} נק'` });
      if (!o.noWork) lines.push(sr.seal ? { label: 'חותם מופת!', value: '+1', gold: true }
        : sr.same ? { label: 'העבודה הזו כבר תרמה פעמיים לרצף. נסו עבודה אחרת כדי להמשיך!', html: pips(sr.run | 0) }
        : sr.capped ? { label: '3 חותמים היום, מקסימום! מחר עוד. השיאים והרמות ממשיכים לעלות', html: pips(5) }
        : { label: `רצף מופת (בלי נזק, ${sr.bar || 3}★)`, html: pips(sr.run | 0) });
      const L = el.querySelector('.lines');
      for (const r of lines) { await w(110); L.insertAdjacentHTML('beforeend', `<span>${esc(r.label)}</span><b class="${r.gold ? 'g' : ''}">${r.html || esc(r.value)}</b>`); snd('pop', { level: 1 }); }
      if (dGain > 0) await flyTo(el.querySelector('.big'), 'd');
      if (sr.seal) { snd('seal', { level: 4 }); await flyTo(el.querySelector('.big'), 's'); }
      barsUpdate();
      if (fresh.length) await ceremony(fresh, el);
      if (B.b.choice === 'p50') await choosePair(el);
      // the buttons
      const bt = el.querySelector('.btns');
      bt.innerHTML = `${o.noNext ? '' : `<button class="b41-btn y big2" data-a="next">${esc(o.next || 'לעבודה הבאה')} ›</button>`}${o.noAgain ? '' : `<button class="b41-btn ${o.noNext ? 'y big2' : 'w'}" data-a="again">↻ נסה שוב</button>`}<button class="b41-btn sm" data-a="home">${ICO.home}${esc(o.homeLabel || 'חזור להר')}</button>`;
      if ((o.stars | 0) >= 3 && !o.perfect) fireworks(el.querySelector('.res'), 16);   // (after the full-screen "מושלם!" the summary is about what I earned, not a second party)
      const choice = await new Promise((res) => wire(el, { again: () => res('again'), next: () => res('next'), home: () => res('home') }));
      st.dispose(); el.style.transition = 'opacity .18s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 200);
      return choice;
    } finally { sumOpen = false; document.body.classList.remove('b41-hidehome'); }
  }

  /* ───────── the home button in the world (only while walking) ───────── */
  function homeButton(show) {
    if (!homeBtn) { mountCss(); homeBtn = document.createElement('button'); homeBtn.className = 'b41-home'; homeBtn.setAttribute('aria-label', 'מסך הבית'); homeBtn.innerHTML = ICO.home.replace('b41-ico', '') + '<span class="b41-dot" style="display:none"></span>'; homeBtn.addEventListener('click', (e) => { e.stopPropagation(); snd('tap', { level: 2 }); openHome(); }); document.body.appendChild(homeBtn); }
    homeBtn.style.display = show ? '' : 'none';
    const n = C.ALL.filter((x) => B.isNew(x.id)).length, dot = homeBtn.querySelector('.b41-dot'); dot.style.display = n ? '' : 'none'; dot.textContent = n;
  }

  // ── b150 ── the kit an added screen draws with (the base's own look, sounds and motion) ── /b150 ──
  const kit = { esc, fmt, LV, rowsOf, ICO, snd, buzz, countUp, flyTo, fireworks, goWork, screen: (k, a) => screen(k, a), confirm: (...a) => confirm(...a), P, B, H, wire, purseBar, barsUpdate, less, layer, ceremony: (...a) => ceremony(...a), refreshHome: () => refreshHome(), home: () => home };
  const ext = {
    kit,
    addScreen(kind, title, draw) { EXT.screens.set(kind, { title, draw }); refreshHome(); },
    addChip(f) { EXT.chips.push(f); barsUpdate(); },
    addHome(f) { EXT.home.push(f); refreshHome(); },
    set explain(f) { EXT.explain = f; },
    homeAction(k, f) { (EXT.acts || (EXT.acts = {}))[k] = f; },
    set teamDot(f) { EXT.teamDot = f; },
  };
  return { openHome, closeHome, refreshHome, homeSeen: () => homeSeen, isHomeOpen: () => !!home, screen, summary, purseBar, barsUpdate, homeButton, ceremony, applyWorld, ext, get summaryOpen() { return sumOpen; } };
}
