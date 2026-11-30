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
import { slots as apiSlots, fire } from './api.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => String(Math.max(0, Math.floor(+n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stars = (n) => '★'.repeat(n | 0) + '☆'.repeat(3 - (n | 0));
const LV = ['', 'א', 'ב', 'ג'];

export function createUI(H, B) {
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
        + `<div class="b41-res" data-r="s">${ICO.seal.replace('b41-ico', '')}<span>${fmt(p.seals)}</span></div>`
        + (o.compact || !d ? '' : `<div class="b41-res"><small style="font-size:12.5px;opacity:1">${esc(d)}</small></div>`);
      if (bump) { const r = box.querySelector(`[data-r="${bump}"]`); if (r) { r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); } }
    };
    draw(); const ref = { el: box, update: draw, destroy() { bars.delete(ref); box.remove(); } }; bars.add(ref); return ref;
  }
  const barsUpdate = (bump) => { for (const r of bars) { if (!r.el.isConnected) { bars.delete(r); continue; } r.update(bump); } fire('purse', B.purse()); };
  /** count a number up in an element, with the coins' ticks */
  async function countUp(el, from, to, ms = 700, tick = 'xpTick') {
    if (!el) return; if (less() || to <= from) { el.textContent = fmt(to); return; }
    const t0 = performance.now(); let last = 0;
    await new Promise((res) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3), v = Math.round(from + (to - from) * e); el.textContent = fmt(v); if (t - last > 70 && k < 1) { last = t; snd(tick, { level: 1 }); } if (k < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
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
  function nextWork() {
    const p = P(), open = p.open || [];
    if (!open.length) return null;
    const m = open[0], g = C.GAMES.find((x) => x.k === m.k);
    return { k: m.k, n: (g && g.n) || m.title || m.k, lv: m.lv | 0 || 1 };
  }
  function profileCard() {
    const b = B.b, L = C.LOOKS.find((x) => x.id === b.look) || C.LOOKS[0], lvl = B.level();
    const fr = b.own['frame-03'] ? 'b41-frame3' : b.own['frame-02'] ? 'b41-frame2' : b.own['frame-01'] ? 'b41-frame1' : '';
    const title = b.show.map((id) => C.byId(id)).find((x) => x && x.kind === 'title');
    return `<button class="b41-btn b41-card" data-a="profile"><span class="b41-av ${fr}">${pic(L).replace('class="pic"', 'style="width:100%;height:100%"')}</span><span style="text-align:right"><b class="b41-t">${esc(H.name ? H.name() || 'הכהן שלי' : 'הכהן שלי')}</b><small>${esc(title ? title.n : 'כהן צעיר')} · אוסף ${lvl.n}/${lvl.of}</small><span class="b41-bar"><i style="width:${Math.round(lvl.frac * 100)}%"></i></span></span></button>`;
  }
  function homeHtml() {
    const nw = nextWork(), p = P(), dotOsef = C.ALL.filter((x) => B.isNew(x.id)).length, dotMis = (p.newGames || 0);
    const sl = apiSlots();
    const tile = (a, ico, n, dot, lock) => `<button class="b41-btn b41-tile${lock ? ' lock' : ''}" data-a="${a}">${ico}<span class="b41-t">${n}</span>${dot ? `<span class="b41-dot">${dot}</span>` : ''}${lock ? ICO.lockS : ''}</button>`;
    const extra = (side) => sl.filter(([, o]) => (o.side || 'left') === side).map(([k, o]) => tile('slot', o.icon || ICO.osef, esc(o.label || k), (() => { try { return o.badge ? o.badge() : 0; } catch (e) { return 0; } })(), false).replace('data-a="slot"', `data-a="slot" data-k="${esc(k)}"`)).join('');
    const L = C.LOOKS.find((x) => x.id === B.b.look) || C.LOOKS[0];
    return `<div class="b41-bg"></div><div class="b41-rays"></div><div class="b41-stage"><canvas></canvas></div>
      <div class="b41-top">${profileCard()}<div class="b41-pb"></div><button class="b41-btn w b41-menu" data-a="menu" aria-label="תפריט">${ICO.menu}</button></div>
      <div class="b41-col l">${tile('shop', ICO.shop, 'שוק')}${tile('osef', ICO.osef, 'אוסף', dotOsef)}${tile('missions', ICO.missions, 'משימות', dotMis)}${extra('left')}</div>
      <div class="b41-col r">${tile('kamut', ICO.kamut, 'כתב כמויות')}${tile('news', ICO.news, 'חדשות ההר', B.b.log.filter((x) => x.t > (B.b.lastIn || 0)).length)}${tile('team', ICO.team, 'הצוות', 0, true)}${extra('right')}</div>
      <div class="b41-name"><b class="b41-t">${esc(L.n)}</b><small class="b41-t">${esc(p.stageName || '')}</small></div>
      <div class="b41-go">${nw ? `<button class="b41-btn b41-next" data-a="work" data-k="${nw.k}"><small>העבודה הבאה</small><b class="b41-t">${esc(nw.n)}</b><small>רמה ${LV[nw.lv]}</small></button>` : ''}<button class="b41-btn y b41-work${nw ? ' pulse' : ''}" data-a="work">לעבודה!</button></div>`;
  }
  function openHome(o = {}) {
    if (home) { refreshHome(); return; }
    sync();
    home = layer('b41-homeL'); document.body.classList.add('b41-open');
    home.innerHTML = homeHtml(); purseBar(home.querySelector('.b41-pb'));
    stage = createStage(home.querySelector('.b41-stage canvas'), { yaw: 0.35, dist: 7.6 });
    stage.ready.then(() => { stage.set(B.lookNow()); });
    wire(home, {
      profile: () => screen('profile'), menu: () => screen('menu'), shop: () => screen('shop'), osef: () => screen('osef'), missions: () => screen('missions'),
      kamut: () => screen('kamut'), news: () => screen('news'), team: () => screen('team'),
      slot: (k) => { const s = apiSlots().find(([key]) => key === k); if (s && s[1].onTap) { try { s[1].onTap(); } catch (e) { console.warn('[b141] slot', e && e.message); } } },
      work: (k) => goWork(k),
    });
    if (B.b.choice === 'p50') setTimeout(() => choosePair(home), 400);
    fire('home', true);
    if (!o.quiet) snd('swoosh', { level: 2 });
  }
  function refreshHome() {
    if (!home) return;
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
    s.innerHTML = `<div class="b41-head"><button class="b41-btn w b41-x" data-a="back" aria-label="חזור">${ICO.back}</button><h2 class="b41-t">${titles[kind] || ''}</h2><span class="sp"></span><div class="b41-pb2"></div></div><div class="b41-body"></div>`;
    purseBar(s.querySelector('.b41-pb2'), { compact: true });
    requestAnimationFrame(() => s.classList.add('on')); snd('swoosh', { level: 1 });
    const back = () => { try { s._dispose && s._dispose(); } catch (e) { /* */ } s._dispose = null; s.classList.remove('on'); setTimeout(() => { s.remove(); if (scr === s) scr = null; }, 240); refreshHome(); };
    const body = s.querySelector('.b41-body');
    const map = { back };
    ({ profile: scrProfile, osef: scrOsef, shop: scrShop, missions: scrMissions, kamut: scrKamut, news: scrNews, team: scrTeam, menu: scrMenu }[kind] || (() => {}))(s, body, map, arg);
    wire(s, map);
    return s;
  }
  function rowsOf(list) { return `<div class="b41-rows">${list.join('')}</div>`; }
  function scrProfile(s, body, map) {
    const b = B.b, lvl = B.level(), p = P(), L = C.LOOKS.find((x) => x.id === b.look);
    const fr = b.own['frame-03'] ? 'מסגרת הזהב' : b.own['frame-02'] ? 'מסגרת הכסף' : b.own['frame-01'] ? 'מסגרת האתר' : 'עוד אין מסגרת';
    const shown = b.show.map((id) => C.byId(id)).filter(Boolean);
    const recs = C.GAMES.map((g) => { const r = b.rec[g.k] || {}, lv = (p.lv && p.lv[g.k]) || 1, open = (p.openK || []).includes(g.k);
      return `<button class="b41-row" data-a="beat" data-k="${g.k}"><span class="n">${LV[lv]}</span><span class="tx"><b>${esc(g.n)}</b><small>${r.plays ? `שיא ${fmt(r.pts)} נקודות · ${r.plays} פעמים` : 'עוד לא שיחקת'}${open ? '' : ' · עוד לא נפתח'}</small></span><span class="st">${stars(r.stars || 0)}</span>${open ? '<span class="b41-btn y" style="min-height:36px;font-weight:900;font-size:13px">שבור את השיא ›</span>' : ''}</button>`; });
    body.innerHTML = `<div style="display:flex;gap:14px;align-items:stretch;flex-wrap:wrap">
      <div style="width:220px;height:250px;position:relative;border:3px solid #141026;border-radius:16px;background:radial-gradient(ellipse at 50% 60%,#6AA6FF,#1D3E9A 70%);box-shadow:0 4px 0 #141026${b.own['frame-03'] ? ',0 0 0 4px #FFCF33,0 0 18px #FFCF33' : b.own['frame-02'] ? ',0 0 0 4px #D8DDE6' : b.own['frame-01'] ? ',0 0 0 4px #7FD0FF' : ''}"><canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
      <div style="flex:1;min-width:240px;display:flex;flex-direction:column;gap:8px">
        <div class="b41-t" style="font-size:24px">${esc(H.name ? H.name() || 'הכהן שלי' : 'הכהן שלי')}</div>
        <div style="font-weight:800">${esc(L.n)} · ${esc(fr)}</div>
        <div class="b41-lv">רמת אוסף <span class="b41-bar"><i style="width:${Math.round(lvl.frac * 100)}%"></i></span> ${lvl.n} מתוך ${lvl.of} · אותות ${lvl.badges} מתוך ${lvl.badgesOf}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${shown.length ? shown.map((x) => `<span class="b41-res" style="height:30px">${esc(x.n)}</span>`).join('') : '<span style="opacity:.85;font-weight:700">בחרו תואר וסיכה בלשונית "אותות" באוסף</span>'}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="b41-res">${ICO.dinar.replace('b41-ico', '')}${fmt(B.purse().dinars)} דינרים</span><span class="b41-res">${ICO.seal.replace('b41-ico', '')}${fmt(B.purse().seals)} חותמי מופת</span><span class="b41-res">${fmt(B.purse().points)} נקודות</span></div>
      </div></div>
      <h3 class="b41-t" style="margin:16px 0 8px">השיאים שלי</h3>${rowsOf(recs)}`;
    const st = createStage(body.querySelector('canvas'), { yaw: 0.3, dist: 7.4 }); st.ready.then(() => { st.set(B.lookNow()); st.play('Cheer', true); });
    map.beat = (k) => { if (!(P().openK || []).includes(k)) return; goWork(k); };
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
    const listOf = (t) => (t === 'look' ? C.LOOKS : t === 'wear' ? [...C.WEAR, ...C.EXCEL] : t === 'tool' ? C.TOOLS : C.BADGES);
    const order = (arr) => { const own = arr.filter((x) => B.owns(x.id)), lock = arr.filter((x) => !B.owns(x.id)); return [...own, ...lock]; };
    function draw() {
      tabs.innerHTML = TABS.map(([k, n]) => `<button class="b41-btn b41-tab${tab === k ? ' on' : ''}" data-a="tab" data-k="${k}">${n}${listOf(k).some((x) => B.isNew(x.id)) ? '<span class="b41-dot" style="top:-7px;left:-7px;min-width:14px;height:14px"></span>' : ''}</button>`).join('');
      const L = lvl(), all = order(listOf(tab)), list = all.filter((x) => (filt === 'all' ? true : filt === 'mine' ? B.owns(x.id) : !B.owns(x.id)));
      const near = B.nearest(P());
      const g = wrap.querySelector('.grid');
      g.innerHTML = `<div class="b41-lv">רמת אוסף <span class="b41-bar"><i style="width:${Math.round(L.frac * 100)}%"></i></span> ${tab === 'badge' ? `${L.badges} מתוך ${L.badgesOf}` : `${L.n} מתוך ${L.of}`}</div>
        <div class="b41-fl">${[['all', 'הכול'], ['mine', 'שלי'], ['lock', 'סגור']].map(([k, n]) => `<button class="b41-btn b41-tab${filt === k ? ' on' : ''}" data-a="filt" data-k="${k}">${n}</button>`).join('')}
        ${tab === 'look' ? `<span style="flex:1"></span>${[0, 1, 2].map((i) => `<button class="b41-btn b41-tab" data-a="outfit" data-k="${i}" title="תלבושת שמורה">${B.b.outfits[i] ? `תלבושת ${i + 1}` : `+ שמור ${i + 1}`}</button>`).join('')}` : ''}</div>
        ${list.length ? `<div class="b41-tiles">${list.map((it) => { const R = C.RARITY[it.rarity] || C.RARITY.basic, own = B.owns(it.id);
          return `<button class="b41-it${own ? '' : ' lk'}${sel === it.id ? ' sel' : ''}" style="--rc:${R.c}" data-a="pick" data-k="${it.id}"><span class="rb"></span><span class="sym" title="${R.n}">${R.sym}</span>${pic(it)}${own ? '' : ICO.lock}${B.isNew(it.id) ? '<span class="new"></span>' : ''}${B.worn(it.id) ? '<span class="on">עליי</span>' : ''}<span>${esc(own ? it.n : it.how)}</span></button>`; }).join('')}</div>`
          : `<div class="b41-note">עוד אין כאן פריטים.${near ? ` הקרוב ביותר: ${esc(near.n)} (${esc(near.how)}). <button class="b41-btn y" style="display:inline-flex;min-height:34px;margin-inline-start:6px" data-a="go" data-k="${near.game}">למשימה ›</button>` : ''}</div>`}
        ${tab === 'wear' ? `<div class="b41-note" style="margin-top:12px">ארבעת בגדי הכהן ההדיוט (כתונת, מכנסיים, מגבעת, אבנט) נלבשים רק בעבודת הקודש, בשלב ב. בזמן הבנייה לובשים בגדי עבודה. <small>(רמב"ם, כלי המקדש ח, יא–יב)</small></div>` : ''}`;
      act();
    }
    function act() {
      const box = wrap.querySelector('.act'), pv = wrap.querySelector('.prev'); const it = sel && C.byId(sel);
      if (!it) { box.innerHTML = ''; pv.textContent = ''; st.set(B.lookNow()); return; }
      const R = C.RARITY[it.rarity] || C.RARITY.basic, own = B.owns(it.id);
      pv.innerHTML = `${esc(it.n)} <small style="color:${R.c};background:#141026;border-radius:6px;padding:0 5px">${R.sym} ${R.n}</small>${it.src ? `<br><small style="font-weight:700">${esc(it.src)}</small>` : ''}`;
      if (it.kind !== 'title' && it.kind !== 'pin' && it.kind !== 'frame') st.set(B.lookNow(it.id));   // a preview: on the stage only (§4)
      let h = '';
      if (own) {
        if (it.kind === 'frame') h = `<span class="b41-res">${B.b.own['frame-03'] && it.id !== 'frame-03' ? 'מוצגת המסגרת הגבוהה' : 'מוצגת בכרטיס'}</span>`;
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
  function confirm(title, price, yes) {
    const d = document.createElement('div'); d.className = 'b41-dlg'; d.innerHTML = `<div><h3 class="b41-t">${esc(title)}</h3><p>${esc(price)}</p><div class="row"><button class="b41-btn y" data-a="yes">קנה</button><button class="b41-btn w" data-a="no">לא עכשיו</button></div></div>`;
    (scr || home || document.body).appendChild(d); wire(d, { yes: () => { d.remove(); yes(); }, no: () => d.remove() });
    d.addEventListener('click', (e) => { if (e.target === d) d.remove(); });
  }
  function noMoney(r, cur) {
    const msg = r.closed ? 'שבת שלום! השוק סגור בשבת, ושום דבר לא הולך לאיבוד.' : r.lack ? `עוד ${fmt(r.lack)} ${cur}: כל 1,000 נקודות בעבודה = דינר.` : 'אי אפשר כרגע.';
    const d = document.createElement('div'); d.className = 'b41-dlg'; d.innerHTML = `<div><h3 class="b41-t">${r.closed ? 'ההר שובת' : 'עוד קצת'}</h3><p>${esc(msg)}</p><div class="row"><button class="b41-btn y" data-a="ok">הבנתי</button></div></div>`;
    (scr || home || document.body).appendChild(d); wire(d, { ok: () => d.remove() });
  }
  /* the shop: finishes on what I have, colour variants of the base garments (nihul §6.6, osef §6); nothing else is sold */
  function scrShop(s, body, map, arg) {
    const shut = H.rest && H.rest();
    const draw = () => {
      const mine = [...C.TOOLS, ...C.WEAR].filter((x) => B.owns(x.id));
      const fin = (it) => ['mehudar', 'mofet'].map((f) => { const p = B.finishPrice(it.id, f), have = B.b.fin[it.id] && B.b.fin[it.id][f], on = B.finishOf(it.id) === f;
        return have ? `<button class="b41-btn ${on ? 'g' : 'w'}" style="min-height:36px" data-a="finOn" data-k="${it.id}:${f}">${C.FINISH[f].n}${on ? ' ✓' : ''}</button>` : `<button class="b41-btn y" style="min-height:36px" data-a="fin" data-k="${it.id}:${f}">${C.FINISH[f].n} · ${p.cur === 'seal' ? ICO.seal.replace('b41-ico', 'b41-ico" style="width:20px;height:20px') : ICO.dinar.replace('b41-ico', 'b41-ico" style="width:20px;height:20px')}${p.cost}</button>`; }).join('');
      body.innerHTML = (shut ? `<div class="b41-note" style="margin-bottom:10px"><b>שבת שלום!</b> השוק סגור בשבת. אפשר להסתכל; שום דבר לא הולך לאיבוד.</div>` : '')
        + `<div class="b41-note" style="margin-bottom:12px">כאן קונים רק <b>מראה</b>: גימור יפה יותר לכלי או לבגד שכבר שלכם, וצבעים לבגדי הבסיס. הם לא מקלים ולא מוסיפים נקודות, ולא נספרים באוסף. כלים, בגדים ומראות נפתחים רק בעבודה.</div>`
        + `<h3 class="b41-t" style="margin:4px 0 8px">גימורים לכלים ולבגדים שלי</h3>`
        + (mine.length ? rowsOf(mine.map((it) => `<div class="b41-row${arg && arg.item === it.id ? ' me' : ''}" style="cursor:default"><span style="width:52px;height:52px;display:block">${pic(it).replace('class="pic"', 'style="width:52px;height:52px"')}</span><span class="tx"><b>${esc(it.n)}</b><small>עכשיו: ${C.FINISH[B.finishOf(it.id)].n} · ${esc(C.FINISH.mehudar.d)}</small></span><button class="b41-btn ${B.finishOf(it.id) === 'ragil' ? 'g' : 'w'}" style="min-height:36px" data-a="finOn" data-k="${it.id}:ragil">רגיל</button>${fin(it)}</div>`))
          : `<div class="b41-note">כשתפתחו כלי ראשון (רמה ב במשחקון), תוכלו לקנות לו גימור מהודר כאן.</div>`)
        + `<h3 class="b41-t" style="margin:16px 0 8px">צבעים לבגדי הבסיס</h3>`
        + rowsOf(C.VARIANTS.map((v) => { const have = B.b.vars[v.id], on = B.b.varOn[v.on] === v.id; return `<div class="b41-row" style="cursor:default"><span style="width:40px;height:40px;border-radius:10px;border:3px solid #141026;background:${v.c};${v.hem ? `box-shadow:inset 0 -9px 0 ${v.hem}` : ''}"></span><span class="tx"><b>${esc(v.n)}</b><small>צבע בלבד</small></span>${have ? `<button class="b41-btn ${on ? 'g' : 'w'}" style="min-height:36px" data-a="varOn" data-k="${v.id}">${on ? 'לבוש ✓' : 'לבש'}</button>` : `<button class="b41-btn y" style="min-height:36px" data-a="var" data-k="${v.id}">${ICO.dinar.replace('b41-ico', 'b41-ico" style="width:20px;height:20px')}${v.price}</button>`}</div>`; }))
        + `<p style="opacity:.8;font-weight:700;font-size:12.5px;margin-top:12px">מחירים קבועים, בלי הגרלות, בלי שעון ובלי כסף אמיתי.</p>`;
    };
    map.fin = (k) => { const [id, f] = k.split(':'), p = B.finishPrice(id, f); confirm(`גימור ${C.FINISH[f].n}: ${C.byId(id).n}`, `${p.cost} ${p.cur === 'seal' ? 'חותמי מופת' : 'דינרים'} · ${C.FINISH[f].d}`, () => { const r = B.buyFinish(id, f); if (r.ok) { H.persist(); snd('coinsIn', { level: 3 }); buzz([20, 30, 20]); barsUpdate(p.cur === 'seal' ? 's' : 'd'); applyWorld(); draw(); } else noMoney(r, p.cur === 'seal' ? 'חותמי מופת' : 'דינרים'); }); };
    map.finOn = (k) => { const [id, f] = k.split(':'); if (B.setFinish(id, f)) { H.persist(); applyWorld(); draw(); } };
    map.var = (k) => { const v = C.VARIANTS.find((x) => x.id === k); confirm(v.n, `${v.price} דינרים · צבע בלבד`, () => { const r = B.buyVariant(k); if (r.ok) { H.persist(); snd('coinsIn', { level: 3 }); barsUpdate('d'); applyWorld(); draw(); } else noMoney(r, 'דינרים'); }); };
    map.varOn = (k) => { const v = C.VARIANTS.find((x) => x.id === k); B.setVariant(v.on, B.b.varOn[v.on] === k ? null : k); H.persist(); applyWorld(); draw(); };
    draw();
  }
  function scrMissions(s, body, map) {
    const p = P();
    body.innerHTML = rowsOf(C.GAMES.map((g) => { const lv = (p.lv && p.lv[g.k]) || 1, w = (p.wins && p.wins[g.k]) | 0, open = (p.openK || []).includes(g.k), r = B.b.rec[g.k];
      const tool = C.TOOLS.find((t) => t.game === g.k), wear = C.WEAR.find((t) => t.game === g.k), goal = !B.owns(tool.id) ? `פרס ברמה ב: ${tool.n}` : !B.owns(wear.id) ? `פרס ברמה ג: ${wear.n}` : 'כל הפרסים שלך';
      return `<button class="b41-row${open ? '' : ' dis'}" data-a="go" data-k="${g.k}" ${open ? '' : 'style="opacity:.6"'}><span class="n">${LV[lv]}</span><span class="tx"><b>${esc(g.n)}${!r ? ' <span class="b41-best" style="font-size:11px;background:#46C35A">חדש</span>' : ''}</b><small>${lv < 3 ? `לרמה ${LV[lv + 1]}: ${w} מתוך 3 משחקונים של 3 כוכבים` : 'רמה ג, הגבוהה'} · ${esc(goal)}</small><span class="b41-bar" style="width:160px;display:block"><i style="width:${lv >= 3 ? 100 : Math.round((w / 3) * 100)}%"></i></span></span>${open ? '<span class="b41-btn y" style="min-height:40px;font-weight:900">לעבודה ›</span>' : `<span style="font-weight:800">${g.st === 0 && p.s0done ? 'שלב 0 הושלם ✓' : 'עוד לא פתוח כאן'}</span>`}</button>`; }));
    map.go = (k) => { if ((P().openK || []).includes(k)) goWork(k); };
  }
  function scrKamut(s, body, map) {
    const rows = (P().kamut || []);
    body.innerHTML = rows.length ? `<div class="b41-note" style="margin-bottom:10px">כמה צריך לבנות בכל אזור, כמה כבר נבנה, ומה עוד חסר. נגיעה בשורה מובילה לעבודה.</div>` + rowsOf(rows.map((r) => `<button class="b41-row" data-a="go" data-k="${r.k || ''}"><span class="tx"><b>${esc(r.n)}</b><small>נדרש ${r.need} · נבנה ${r.have} · ${r.need - r.have > 0 ? `עוד ${r.need - r.have}` : 'הושלם ✓'}</small><span class="b41-bar" style="width:200px;display:block"><i style="width:${Math.round(Math.min(1, r.have / Math.max(1, r.need)) * 100)}%"></i></span></span>${r.need - r.have > 0 && r.k && (P().openK || []).includes(r.k) ? '<span class="b41-btn y" style="min-height:40px;font-weight:900">קח משימה ›</span>' : ''}</button>`))
      : `<div class="b41-note">כתב הכמויות נפתח בשלב 0. גשו ללוח הכמויות בחצר ההכנות.</div>`;
    map.go = (k) => { if (k && (P().openK || []).includes(k)) goWork(k); };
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
    let tab = 'rank';
    const draw = () => {
      body.innerHTML = `<div class="b41-tabs" style="margin-bottom:12px">${[['rank', 'דירוגים'], ['set', 'הגדרות']].map(([k, n]) => `<button class="b41-btn b41-tab${tab === k ? ' on' : ''}" data-a="tab" data-k="${k}">${n}</button>`).join('')}</div>`
        + (tab === 'rank' ? `<div class="b41-tabs" style="margin-bottom:10px">${['ליגת ההרים', 'הכיתה', 'ארצי'].map((n, i) => `<span class="b41-btn b41-tab${i ? '' : ' on'}">${n}</span>`).join('')}</div><div class="b41-note">הדירוגים מתחילים כשיש הר משותף ושרת. יש בהם רק צוותים וכיתות, אף פעם לא דירוג ארצי של ילדים.<br>עד אז, השיאים שלכם נמצאים בפרופיל.</div><button class="b41-btn y" style="margin-top:12px;min-width:180px" data-a="prof">לשיאים שלי ›</button>`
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
  async function ceremony(ids, parent) {
    for (const id of ids) {
      const it = C.byId(id); if (!it) continue;
      B.seen(id); H.persist();
      const R = C.RARITY[it.rarity] || C.RARITY.basic, big = it.rarity === 'metzuyanut' ? 3 : it.rarity === 'heseg' || it.rarity === 'yachad' ? 2 : 1;
      const el = document.createElement('div'); el.className = 'b41-cer'; el.style.setProperty('--rc', R.c);
      el.innerHTML = `<button class="b41-btn w b41-skip" data-a="skip">דלג ›</button><div class="flash"></div><div class="pk">${pic(it)}${ICO.lock}</div><span class="rar">${R.sym} ${R.n}</span><h3 class="b41-t">${esc(it.n)}</h3><p>${esc(it.how || '')}</p><div class="row"></div>`;
      (parent || scr || home || layer('b41-cerL')).appendChild(el);
      let skip = false; const done = new Promise((res) => wire(el, { skip: () => { skip = true; res(); }, yes: () => { B.wear(id); H.persist(); applyWorld(); res(); }, later: () => res() }));
      const wait = (ms) => Promise.race([sleep(less() ? 60 : ms), done]);
      snd('rise', { level: 2 }); await wait(250);
      if (!skip) { el.classList.add('shake'); snd('creak', { level: 2 }); buzz(15); await wait(big > 1 ? 620 : 420); }
      el.classList.add('open'); snd(big > 2 ? 'fanfare' : 'shatter', { level: 4 }); buzz(big > 1 ? [30, 40, 60] : 25); if (!skip) fireworks(el, 14 + big * 10, [R.c, '#FFCF33', '#fff']);
      const wearable = it.kind === 'tool' || it.kind === 'wear' || it.kind === 'look' || it.kind === 'title' || it.kind === 'pin';
      if (wearable) { el.querySelector('.row').innerHTML = `<button class="b41-btn g" data-a="yes" style="min-width:140px;height:48px;font-weight:900;font-size:17px">${it.kind === 'look' ? 'בחר עכשיו' : it.kind === 'tool' ? 'קח ביד עכשיו' : it.kind === 'title' || it.kind === 'pin' ? 'הצג בכרטיס' : 'לבש עכשיו'}</button><button class="b41-btn w" data-a="later" style="min-width:110px;height:48px;font-weight:900">אחר כך</button>`; el.querySelector('.b41-skip').remove(); await done; }
      else await Promise.race([sleep(less() ? 300 : 1400), done]);
      el.remove(); fire('unlock', id);
    }
  }
  function applyWorld() { try { if (H.applyLook) H.applyLook(B.lookNow()); } catch (e) { /* */ } if (stage) stage.set(B.lookNow()); }

  /* ───────── the summary after a minigame (nihul §10 "מסך חדש") ───────── */
  async function summary(o = {}) {
    if (sumOpen) return 'next';
    sumOpen = true; document.body.classList.add('b41-hidehome');
    try {
      sync();
      const purse0 = B.purse(), d0 = purse0.dinars;
      const rec = B.record(o.game || '?', { pts: o.pts | 0, stars: o.stars | 0, lv: o.lv });
      const sr = B.result({ id: o.id || o.game, k: o.game, lv: o.lv, stars: o.stars, lost: o.lost, loss: o.loss, perfect: o.perfect });
      const allow = (o.stars | 0) > 0 ? B.workDone() : 0;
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
      const w = (ms) => (skipAll || less() ? sleep(30) : sleep(ms));
      // the stars, one by one
      const si = el.querySelectorAll('.stars i');
      for (let i = 0; i < 3; i++) { await w(i ? 180 : 260); si[i].className = i < (o.stars | 0) ? 'on' : 'off'; if (i < (o.stars | 0)) { snd('starPop', { level: 2 + i }); buzz(8); } }
      // the points, counting up
      await countUp(el.querySelector('.big'), 0, o.pts | 0, skipAll ? 1 : 750);
      if (rec.best) { el.querySelector('.nb').innerHTML = `<span class="b41-best">שיא חדש! +${fmt((o.pts | 0) - rec.prev)}</span>`; snd('pb', { level: 3 }); buzz([15, 30, 15]); }
      // the lines: the game's own, then the base's
      const lines = [...(o.rows || [])];
      if (o.lv) lines.push({ label: o.lvUp ? `עלית לרמה ${LV[o.lv]}!` : o.lv >= 3 ? 'רמה ג, הגבוהה' : `לרמה ${LV[(o.lv | 0) + 1]}`, value: o.lvUp ? '⬆' : o.lv >= 3 ? '✓' : `${o.wins | 0}/3 ★★★`, gold: !!o.lvUp });
      if (!rec.first && !rec.best) lines.push({ label: 'השיא שלך', value: fmt(rec.prev) });
      if (dGain > 0) lines.push({ label: allow ? `דינרים (וקצבת מתלמד ${allow})` : 'דינרים', value: `+${dGain}`, gold: true });
      else lines.push({ label: 'עד הדינר הבא', value: `${fmt(p1.toNext)} נק'` });
      lines.push(sr.seal ? { label: 'חותם מופת!', value: '+1', gold: true } : { label: `רצף מופת (בלי נזק, ${sr.bar || 3}★)`, value: `${sr.run | 0}/5` });
      const L = el.querySelector('.lines');
      for (const r of lines) { await w(110); L.insertAdjacentHTML('beforeend', `<span>${esc(r.label)}</span><b class="${r.gold ? 'g' : ''}">${esc(r.value)}</b>`); snd('pop', { level: 1 }); }
      if (dGain > 0) await flyTo(el.querySelector('.big'), 'd');
      if (sr.seal) { snd('seal', { level: 4 }); await flyTo(el.querySelector('.big'), 's'); }
      barsUpdate();
      if (fresh.length) await ceremony(fresh, el);
      if (B.b.choice === 'p50') await choosePair(el);
      // the buttons
      const bt = el.querySelector('.btns');
      bt.innerHTML = `${o.noAgain ? '' : '<button class="b41-btn w" data-a="again">נסה שוב</button>'}${o.noNext ? '' : `<button class="b41-btn y big2" data-a="next">${esc(o.next || 'לעבודה הבאה')}</button>`}<button class="b41-btn" data-a="home">${ICO.home}חזור להר</button>`;
      if ((o.stars | 0) >= 3) fireworks(el.querySelector('.res'), 16);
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

  return { openHome, closeHome, refreshHome, isHomeOpen: () => !!home, screen, summary, purseBar, barsUpdate, homeButton, ceremony, applyWorld, get summaryOpen() { return sumOpen; } };
}
