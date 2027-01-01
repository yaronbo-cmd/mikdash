/* ── u143 ── daily/view.js — "אתגר היום": what the child sees (docs/specs/mischakei-beinayim-gal-2-he.md §1.1, §4.4).
 *  · dailyCard(ctx)   the hall's live card: the calendar page with the star (the 142 teaser's drawing) on top, today's three steps
 *                     (the game's symbol, the short wording, ✓ done · ▶ next · a small lock), and the day's stars (★★☆)
 *  · dailyScreen(ctx) the challenge screen inside the hall's game screen: on the right three step cards (symbol 40, "קל · נדבכי גזית ·
 *                     שלב 6", the requirement from the game's own levels(), "ניסיונות: 2", the yellow "שחק" 48 — or ✓ and a small
 *                     "שוב", or a lock; "טעימה" when the game is still locked for this child); on the left the 7-day strip (cells 44×56,
 *                     today the rightmost with a ring, each day its number and 0–3 stars; arrows 44×44 a week back, up to 30 days and
 *                     never before 1.12.2026; a past day opens its three steps), "השבוע: N ימים · החודש: M ימים" and "שתף" (48)
 *  · stepIntro / stepResult  the small line over a running step ("נספר לאתגר היום") and the step's verdict card ("המשך")
 * Sizes are CSS px × the hall's --k (1 at 844×390), with every touch target ≥ 44 px.
 * ──────────────────────────────────────────────────────────────────────────── */
import { el, btn, esc, fxLayer, center, fitScale, LOCK, REDUCED } from '../kit.js';
import { dayKey, gi as mgi } from '../model.js';
import { tasksOf, archiveKeys, addDays, dayIndex, dateHe, weekday, inArchive, ICON, EPOCH, ARCHIVE_DAYS } from './tasks.js';

const GAME_HE = { otzar: 'לוח האוצר', gazit: 'נדבכי גזית', chevel: 'חבל המידה', chafira: 'החפירה', kela: 'קלע המחצבה', migdal: 'מגדל הנדבכים', shir: 'שיר הלויים', regel: 'עולה הרגל', shayara: 'שיירת הגמלים', arba: 'ארבע בנדבך', maalot: 'מרוץ המעלות' };   // ── u148 ── + arba, maalot (were missing: an empty name on the card)
const NEED_HE = { ok: 'רגיל', good: 'טוב', perfect: 'מושלם' };
// ── u143 review 2 ── the hall card's rows on a narrow screen (640 wide): one word a game, so no row is cut with "…"
const GAME_SHORT = { otzar: 'האוצר', gazit: 'גזית', chevel: 'החבל', chafira: 'החפירה', kela: 'הקלע', migdal: 'המגדל', shir: 'השיר', regel: 'הריצה', shayara: 'השיירה', arba: 'ארבע', maalot: 'המעלות' };
const GCOL = { gazit: ['#E9DCC2', '#7A6A52'], chevel: ['#BDE6FF', '#2F6FB5'], kela: ['#F2D29A', '#9A6A2A'], chafira: ['#E8C99A', '#7A4E26'], migdal: ['#D8E2EE', '#55657A'], otzar: ['#F3C98A', '#9A5E2A'], shir: ['#E6D2FF', '#5B3A8E'], regel: ['#CFEFC0', '#4F7A3A'], shayara: ['#F5DDA8', '#A0702E'], arba: ['#D9E8D0', '#5C7A52'], maalot: ['#F6E2C0', '#8A6238'] };
const WD = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
/** Shabbat in the strip of days: two lit candles, never missing stars */
const NEROT = '<svg class="d-nerot" viewBox="0 0 30 16" aria-hidden="true"><g fill="#FFF8E6" stroke="#8A6A3A" stroke-width=".8"><rect x="7" y="6" width="4" height="8"/><rect x="19" y="6" width="4" height="8"/></g><path d="M4.5 15h9M16.5 15h9" stroke="#B98A2A" stroke-width="1.8"/><path d="M9 0c2 2.4 1.9 5 0 5.2C7.100 5 7 2.400 9 0ZM21 0c2 2.4 1.900 5 0 5.200C19.100 5 19 2.400 21 0Z" fill="#FF9A1E"/></svg>';
const okMod = (m) => !!(m && typeof m.run === 'function' && typeof m.levels === 'function');
const has = (reg) => (g) => !reg || okMod(reg[g]);
const lvLabel = (game, level) => {
  const s = String(level);
  if (game === 'chafira') return `אתר ${s.replace(/^s/, '')}`;
  const m = /^otzar:(\w+):(\d+)$/.exec(s);
  if (m) return `${m[1] === 'forest' ? 'יער' : m[1] === 'gold' ? 'מכרה' : 'מחצבה'} ${m[2]}`;
  return `שלב ${s}`;
};
const todayOf = (ctx) => (ctx.today ? +ctx.today : dayKey(ctx.now != null ? ctx.now : Date.now()));
const doneOf = (u, key) => mgi(u && u.best && u.best.daily && u.best.daily['d' + key]);
const triesOf = (u, key) => { const t = u && u.daily && u.daily.tries && u.daily.tries['d' + key]; return [0, 1, 2].map((i) => (Array.isArray(t) ? t[i] | 0 : 0)); };
const stars = (n, cls = '') => `<span class="d-stars ${cls}">${[0, 1, 2].map((i) => `<em class="${i < n ? 'on' : ''}">★</em>`).join('')}</span>`;
const gic = (g, cls = '') => `<i class="d-gic g-${g} ${cls}" style="--g1:${(GCOL[g] || GCOL.gazit)[0]};--g2:${(GCOL[g] || GCOL.gazit)[1]}">${ICON[g] || '·'}</i>`;

export const DAILY_ART = `<svg class="d-art" viewBox="0 0 200 110" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>
  <radialGradient id="d3sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF8D0"/><stop offset=".5" stop-color="#FFD45A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB030" stop-opacity="0"/></radialGradient>
  <linearGradient id="d3page" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF0"/><stop offset="1" stop-color="#E9D8B4"/></linearGradient>
  <linearGradient id="d3top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B58AF0"/><stop offset="1" stop-color="#6A3EB0"/></linearGradient>
  <linearGradient id="d3star" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".5" stop-color="#FFC83A"/><stop offset="1" stop-color="#C77A0A"/></linearGradient></defs>
  <g class="d-rays">${Array.from({ length: 12 }, (_, i) => `<path d="M100 56 L${(100 + Math.cos(i * Math.PI / 6 - 0.09) * 120).toFixed(1)} ${(56 + Math.sin(i * Math.PI / 6 - 0.09) * 120).toFixed(1)} L${(100 + Math.cos(i * Math.PI / 6 + 0.09) * 120).toFixed(1)} ${(56 + Math.sin(i * Math.PI / 6 + 0.09) * 120).toFixed(1)} Z" fill="#FFE9A0" fill-opacity=".16"/>`).join('')}</g>
  <circle cx="100" cy="56" r="54" fill="url(#d3sun)"/>
  <g transform="rotate(-6 100 58)"><rect x="70" y="22" width="60" height="66" rx="8" fill="url(#d3page)" stroke="#5A3E8A" stroke-width="2.5"/>
  <path d="M70 34 V30 a8 8 0 0 1 8 -8 H122 a8 8 0 0 1 8 8 V40 H70 Z" fill="url(#d3top)"/><circle cx="84" cy="22" r="3.4" fill="#3A2460"/><circle cx="116" cy="22" r="3.4" fill="#3A2460"/>
  <path d="M100 47 L106 59 L119 60.5 L109.5 69 L112.5 82 L100 75 L87.5 82 L90.5 69 L81 60.5 L94 59 Z" fill="url(#d3star)" stroke="#8A5A08" stroke-width="1.8" stroke-linejoin="round"/></g>
  <g class="d-conf"><rect x="34" y="26" width="7" height="4" rx="1" fill="#FF7A7A" transform="rotate(25 37 28)"/><rect x="160" y="20" width="7" height="4" rx="1" fill="#7BC8FF" transform="rotate(-30 163 22)"/><rect x="150" y="80" width="7" height="4" rx="1" fill="#9AF07A" transform="rotate(40 153 82)"/><rect x="42" y="78" width="7" height="4" rx="1" fill="#FFD45A" transform="rotate(-20 45 80)"/>
  <circle cx="54" cy="50" r="2.6" fill="#FFF1A8"/><circle cx="148" cy="52" r="2.6" fill="#FFF1A8"/><circle cx="170" cy="62" r="2" fill="#FF9AD0"/><circle cx="28" cy="58" r="2" fill="#9AD7FF"/></g></svg>`;

/* ── the hall card ── */
export function dailyCard(ctx = {}) {
  dailyCss();
  const host = ctx.el; if (!host) return { destroy() {} };
  const u = ctx.ulam || {}, key = todayOf(ctx), done = doneOf(u, key);
  const steps = tasksOf(key, has(ctx.reg));
  // ── u148 review 1 ── "היום: 1/3 ✓" at the top; a tasting step (its game still locked for this child) wears a gold "טעימה: <game>"
  const open = (g) => (typeof ctx.open === 'function' ? !!ctx.open(g) : true);
  const box = el('div', 'd-card', `<div class="d-chead">${DAILY_ART}<span class="d-cdate">${esc(dateHe(key))}</span>${todayBadge(done)}</div>
    <ul class="d-crows">${steps.map((s, i) => `<li class="${i < done ? 'is-done' : i === done ? 'is-next' : 'is-lock'}${open(s.game) ? '' : ' is-taste'}">${gic(s.game)}<span>${open(s.game) ? `<b class="d-cfull">${esc(GAME_HE[s.game])}</b><b class="d-cshort">${esc(GAME_SHORT[s.game] || GAME_HE[s.game])}</b>` : `<em class="d-ctaste"><span class="d-cfull">טעימה: ${esc(GAME_HE[s.game])}</span><span class="d-cshort">${esc(GAME_SHORT[s.game] || GAME_HE[s.game])}</span></em>`}<i class="d-clv"> · ${esc(lvLabel(s.game, s.level))}</i></span><em class="d-cst">${i < done ? '✓' : i === done ? '▶' : LOCK(14)}</em></li>`).join('')}</ul>
    <div class="d-cfoot">${stars(done)}<small>${done >= 3 ? 'הושלם היום!' : `${done} מתוך 3`}</small></div>`);
  host.appendChild(box);
  return { destroy() { box.remove(); } };
}

/** ── u148 review 1 ── the day's progress, plain: "היום: 1/3 ✓" (✓ from the first step done; gold when all three) */
export const todayText = (done) => `היום: ${done}/3${done >= 1 ? ' ✓' : ''}`;
const todayBadge = (done) => `<span class="d-ctoday${done >= 3 ? ' full' : done >= 1 ? ' some' : ''}">${esc(todayText(done))}</span>`;

/* ── u143 review 1 (D3) ── the progress moment: what the challenge screen last showed of each date (and, from a run, the "before"
 * of a step just done). Coming back to the screen with more steps done plays it once: ✓ stamps on the card, the star fills, the next
 * card unlocks. In memory only (a reload shows the screen as it is, with no moment). */
const seenDone = new Map();
export function noteDailyProgress(key, before) { const k = +key; if (!seenDone.has(k) || seenDone.get(k) > before) seenDone.set(k, before); }

/* ── the challenge screen ── */
export function dailyScreen(ctx = {}) {
  dailyCss();
  const u = ctx.ulam || { best: {}, daily: { tries: {} } }, reg = ctx.reg || null, sfx = ctx.sfx || (() => {});
  const today = todayOf(ctx);
  const focusKey = /^d(\d{8})$/.test(String(ctx.focus || '')) ? +String(ctx.focus).slice(1) : null;
  let sel = focusKey && inArchive(focusKey, today) ? focusKey : today;
  let page = Math.floor((dayIndex(today) - dayIndex(sel)) / 7);
  const maxPage = Math.max(0, Math.floor((Math.min(ARCHIVE_DAYS, dayIndex(today) + 1) - 1) / 7));
  const root = el('div', 'd-scr');
  const col = el('div', 'd-steps'), side = el('div', 'd-side');
  root.append(col, side);
  const fx = fxLayer(root);
  const levelsCtx = (g) => ({ ...u, ulam: u, best: (u.best && u.best[g]) || {} });
  const needOf = (s) => {
    let txt = '';
    try { const rows = reg && reg[s.game] ? reg[s.game].levels(levelsCtx(s.game)) || [] : []; const L = rows.find((x) => String(x.id) === String(s.level)); txt = (L && L.goals && L.goals[s.need]) || ''; } catch (e) { /* */ }
    return txt;
  };
  const isOpen = (g) => (typeof ctx.open === 'function' ? !!ctx.open(g) : true);
  function drawSteps() {
    const done = doneOf(u, sel), tries = triesOf(u, sel), steps = tasksOf(sel, has(reg));
    // ── u143 review 1 (D3) ── a step done since this date was last shown: the moment plays once
    const was = seenDone.has(sel) ? seenDone.get(sel) : done, moment = done > was ? { from: was, to: done } : null;
    seenDone.set(sel, done);
    // ── u143 review 1 (D2) ── an archive day: a persistent "ארכיון · <date>" ribbon and the whole column in another tint
    const arch = sel !== today;
    col.className = 'd-steps' + (arch ? ' arch' : '');
    col.innerHTML = '';
    const ago = dayIndex(today) - dayIndex(sel);
    const st0 = stars(done, 'big');
    const stH = moment ? st0.split('<em').map((x, j) => (j > moment.from && j <= moment.to ? x.replace(/^ class="on"/, ' class="on fill"') : x)).join('<em') : st0;
    col.appendChild(el('div', 'd-dtitle', arch
      ? `<span class="d-arch">ארכיון · ${esc(dateHe(sel))}</span>${stH}<small>${ago === 1 ? 'אתמול' : `לפני ${ago} ימים`}</small>`
      : `${todayBadge(done)}<b>אתגר ${esc(dateHe(sel))}</b>${stH}`));
    steps.forEach((s, i) => {
      const state = i < done ? 'done' : i === done ? 'next' : 'lock';
      const playable = state !== 'lock' || ctx.direct;
      const c = el('div', `d-step s-${state}${moment && i >= moment.from && i < moment.to ? ' just' : ''}${moment && i === moment.to && state === 'next' ? ' unlock' : ''}`, null, { 'data-step': String(i) });
      const taste = !isOpen(s.game);
      c.innerHTML = `${gic(s.game, 'big')}<div class="d-sbody"><b class="d-sline"><span class="d-tier t${i}">${esc(s.tier)}</span> <span class="d-nw">${esc(GAME_HE[s.game])} ·</span> <span class="d-nw">${esc(lvLabel(s.game, s.level))}</span></b><span class="d-need"><b>${esc(NEED_HE[s.need])}:</b> ${esc(needOf(s) || '')}</span><small>ניסיונות: ${tries[i]}</small></div>`;
      if (taste) { c.classList.add('taste'); c.appendChild(el('em', 'd-taste d-ttag', `טעימה: ${esc(GAME_HE[s.game])}`)); }   // ── u148 review 1 ── a corner tag, never cut by the clamped line
      const act = el('div', 'd-act');
      if (state === 'done') {
        act.appendChild(el('i', 'd-ok', '✓'));
        act.appendChild(btn('u-stone d-again', 'שוב', () => ctx.onPlay && ctx.onPlay('d' + sel, { step: i }), { sfx, id: `daily-again-${i}`, label: `שוב שלב ${i + 1}` }));
      } else if (playable) {
        act.appendChild(btn('u-yellow d-play', 'שחק', () => ctx.onPlay && ctx.onPlay('d' + sel, { step: i }), { sfx, id: `daily-play-${i}`, label: `שחק שלב ${i + 1}` }));
      } else {
        const lk = el('span', 'd-lock', `${LOCK(26)}<small>אחרי שלב ${i}</small>`);
        act.appendChild(lk);
        c.addEventListener('click', () => { c.classList.remove('u-shake'); void c.offsetWidth; c.classList.add('u-shake'); sfx('ui'); });
      }
      c.appendChild(act);
      col.appendChild(c);
    });
    if (moment) {
      setTimeout(() => { try { const ok = col.querySelector('.d-step.just .d-ok'); if (ok) { const [x, y] = center(ok); fx.burst(x, y, { n: 24, v: 5 }); } sfx('chime'); } catch (e) { /* */ } }, REDUCED ? 0 : 420);
      setTimeout(() => { try { const st = col.querySelector('.d-dtitle em.fill'); if (st) { const [x, y] = center(st); fx.burst(x, y, { n: 18, v: 4 }); } sfx(moment.to >= 3 ? 'fanfare' : 'win3'); } catch (e) { /* */ } }, REDUCED ? 0 : 760);
    }
  }
  function drawSide() {
    side.innerHTML = '';
    const newest = addDays(today, -7 * page), oldest = addDays(newest, -6);
    const nav = el('div', 'd-nav');
    const newer = btn('u-dark d-arrow', '<span>→</span>', () => { if (page > 0) { page--; drawSide(); } }, { sfx, id: 'daily-newer', label: 'שבוע הבא' });
    const older = btn('u-dark d-arrow', '<span>←</span>', () => { if (page < maxPage) { page++; drawSide(); } }, { sfx, id: 'daily-older', label: 'שבוע קודם' });
    newer.disabled = page <= 0; older.disabled = page >= maxPage;
    nav.append(newer, el('span', 'd-range', `<bdi>${esc(dateHe(Math.max(oldest, EPOCH)))} – ${esc(dateHe(newest))}</bdi>`), older);
    const strip = el('div', 'd-strip');
    for (let k = 0; k < 7; k++) {
      const key = addDays(newest, -k), ok = inArchive(key, today);
      const n = ok ? doneOf(u, key) : 0;
      const cell = btn(`d-day${key === today ? ' today' : ''}${key === sel ? ' sel' : ''}${ok ? '' : ' off'}${key < EPOCH ? ' pre' : ''}${n >= 3 ? ' full' : ''}${weekday(key) === 6 ? ' shabbat' : ''}`, `<small>${WD[weekday(key)]}</small><b>${key % 100}</b>${weekday(key) === 6 && !n ? NEROT : ok ? stars(n, 'mini') : ''}`, () => {
        if (!ok) return;
        sel = key; drawSteps(); drawSide();
        const [x, y] = center(cell); fx.burst(x, y, { n: 10, v: 3, s: 3 });
      }, { sfx, id: `daily-day-${key}`, label: dateHe(key, true) });
      if (!ok) cell.disabled = true;
      strip.appendChild(cell);
    }
    const cnt = countDaysLocal(u, today);
    const days = (n) => (n === 1 ? 'יום אחד' : `${n} ימים`);
    const count = el('div', 'd-count', `השבוע: <b>${days(cnt.week)}</b> · החודש: <b>${days(cnt.month)}</b>`);
    const share = btn('u-tek d-share', '<span class="d-shic">⇪</span> שתף', () => doShare(), { sfx, id: 'daily-share', label: 'שתף' });
    side.append(nav, strip, count, share);
  }
  async function doShare() {
    const text = shareOf(sel);
    try { globalThis.__U143_LASTSHARE = text; } catch (e) { /* */ }
    let shared = false;
    try { if (navigator.share && !globalThis.__U143_NOSHARE) { await navigator.share({ text }); shared = true; } } catch (e) { shared = false; }
    if (shared) return;
    let copied = false;
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); copied = true; } } catch (e) { copied = false; }
    if (!copied) { try { const ta = el('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); copied = document.execCommand('copy'); ta.remove(); } catch (e) { /* */ } }
    const t = el('div', 'd-toast', copied ? 'הועתק!' : esc(text).replace(/\n/g, '<br>')); root.appendChild(t); setTimeout(() => t.remove(), copied ? 1600 : 4200);
  }
  function shareOf(key) {
    const done = doneOf(u, key), tries = triesOf(u, key), steps = tasksOf(key, has(reg));
    const lines = [`אתגר היום · ${dateHe(key, true)}`, '★'.repeat(done) + '☆'.repeat(3 - done)];
    steps.forEach((s, i) => lines.push(`${i + 1} ${ICON[s.game]} ${GAME_HE[s.game]} ${i < done ? `✓ ${tries[i]}` : '·'}`));
    return lines.join('\n');
  }
  drawSteps(); drawSide();
  if (ctx.focusStep != null && ctx.direct) {
    setTimeout(() => { const c = col.querySelector(`.d-step[data-step="${ctx.focusStep}"]`); if (c) c.classList.add('focus'); }, 0);
  }
  if (ctx.host) ctx.host.appendChild(root);
  return { el: root, share: () => shareOf(sel), destroy() { fx.destroy(); root.remove(); } };
}
/** the week (Sunday–Saturday) and the month of `today`: days with ★★★ */
function countDaysLocal(u, today) {
  const b = (u.best && u.best.daily) || {}, ws = addDays(today, -weekday(today)), m0 = Math.floor(today / 100);
  let week = 0, month = 0;
  for (const [k, g] of Object.entries(b)) {
    const m = /^d(\d{8})$/.exec(k); if (!m || g !== 'perfect') continue;
    const key = +m[1]; if (key > today) continue;
    if (key >= ws) week++;
    if (Math.floor(key / 100) === m0) month++;
  }
  return { week, month };
}

/* ── over a running step ── */
export function stepIntro(root, o) {
  dailyCss();
  const b = el('div', 'd-intro' + (o.archive ? ' arch' : ''), `<b>${o.archive ? `ארכיון · ${esc(dateHe(o.key))}` : 'אתגר היום'} · ${esc(o.task.tier)} · שלב ${o.step + 1} מתוך 3</b><span>${esc(o.title)} · ${esc(o.label)} · צריך: <b>${esc(o.need)}</b></span><small>נספר לאתגר היום${o.taste ? ' · <em>טעימה</em>' : ''}</small>`);
  // ── u143 review 2 ── the line is shown BEFORE the inner game starts (o.hold ms, over a dim backdrop, centred) and is gone when the
  // game appears, so it never overlaps the game's own start card; `ready` resolves when the game may start
  if (o.hold > 0) {
    const bg = el('div', 'd-prebg'); root.appendChild(bg); b.classList.add('pre'); root.appendChild(b);
    let t1 = 0, t2 = 0;
    const ready = new Promise((res) => { t1 = setTimeout(() => { b.classList.add('out'); bg.classList.add('out'); }, Math.max(0, o.hold - 260)); t2 = setTimeout(() => { b.remove(); bg.remove(); res(); }, o.hold); });
    return { ready, destroy() { clearTimeout(t1); clearTimeout(t2); b.remove(); bg.remove(); } };
  }
  root.appendChild(b);
  const t1 = setTimeout(() => b.classList.add('out'), REDUCED ? 2500 : 4200);
  return { ready: Promise.resolve(), destroy() { clearTimeout(t1); b.remove(); } };
}
/** the step's verdict: a full card over the run's root → Promise (resolved by "המשך") */
export function stepResult(root, o) {
  dailyCss();
  return new Promise((res) => {
    const ov = el('div', 'u142 d-res' + (o.ok ? ' ok' : ' no'), null, { dir: 'rtl', lang: 'he' });
    ov.style.position = 'absolute';
    fitScale(ov);
    root.appendChild(ov);
    const fx = fxLayer(ov);
    const newStar = o.ok && o.done > o.before, first = o.ok && !newStar && o.step >= o.before;   // first: won before the steps under it (it is no "again")
    const inner = o.innerGrade ? NEED_HE[o.innerGrade] || '' : '';
    ov.insertAdjacentHTML('beforeend', `<div class="d-rbox u-dark">
      <div class="d-rhead">${gic(o.task.game, 'big')}<div><small>${o.archive && o.key ? `ארכיון · ${esc(dateHe(o.key))}` : 'אתגר היום'} · שלב ${o.step + 1} · ${esc(o.task.tier)}</small><b>${esc(o.title)} · ${esc(o.label)}</b></div></div>
      <h2>${o.ok ? (newStar || first ? `שלב ${o.step + 1} הושלם!` : 'הצלחת שוב!') : 'עוד לא הפעם'}</h2>
      <div class="d-rstars">${[0, 1, 2].map((i) => `<em class="${i < o.done || (first && i === o.step) ? 'on' : ''}${(newStar && i === o.done - 1) || (first && i === o.step) ? ' pop' : ''}">★</em>`).join('')}</div>
      <p>${o.ok ? `הדרישה: <b>${esc(o.need)}</b> · נספר לאתגר היום` : !o.innerDone ? `נגמרו המכות לפני שהכול נחשף · צריך: <b>${esc(o.need)}</b>` : `צריך: <b>${esc(o.need)}</b>${inner ? ` · הגעת ל: <b>${esc(inner)}</b>` : ''}`}</p>
      ${o.ok ? (o.done < 3 && newStar ? `<small class="d-rnext">השלב הבא נפתח: שלב ${o.done + 1}</small>` : o.done >= 3 && newStar ? '<small class="d-rnext">שלושת השלבים! אתגר היום הושלם</small>' : '') : '<small class="d-rnext">ניסיון חוזר חינם, מתי שרוצים</small>'}
      ${o.taste ? `<div class="d-rtaste"><span>${o.taste.left > 0 ? `עוד <b>${o.taste.left}</b> כתרים לפתיחת <b>${esc(o.taste.title)}</b>` : `<b>${esc(o.taste.title)}</b> נפתח!`}</span><span class="d-rtbar"><i style="width:${Math.round(100 * Math.min(1, o.taste.have / Math.max(1, o.taste.need)))}%"></i></span><small><bdi dir="ltr">${o.taste.have} / ${o.taste.need}</bdi></small></div>` : ''}
    </div>`);
    const box = ov.querySelector('.d-rbox');
    const go = btn('u-yellow d-rgo', 'המשך', () => { fx.destroy(); ov.remove(); res(); }, { sfx: o.sfx, id: 'daily-continue' });
    box.appendChild(go);
    requestAnimationFrame(() => {
      try {
        if (o.ok) {
          const s = ov.querySelector('.d-rstars em.pop') || ov.querySelector('.d-rstars');
          const [x, y] = center(s); fx.burst(x, y, { n: newStar || first ? 44 : 16, v: 6 });
          o.sfx && o.sfx(newStar ? (o.done >= 3 ? 'fanfare' : 'win3') : 'chime'); o.haptic && o.haptic(newStar ? 40 : 15);
        } else { o.sfx && o.sfx('m3fail'); o.haptic && o.haptic(20); }
      } catch (e) { /* */ }
    });
  });
}

let on = false;
export function dailyCss() {
  if (on || !globalThis.document) return; on = true;
  const s = document.createElement('style'); s.id = 'u143-daily-css';
  s.textContent = `
/* ── u143 ── אתגר היום */
.u142 .d-gic{flex:none;display:grid;place-items:center;width:calc(22px*var(--k));height:calc(22px*var(--k));min-width:18px;min-height:18px;border-radius:7px;font-style:normal;font-size:calc(14px*var(--k));color:#2A1A08;background:linear-gradient(180deg,var(--g1),var(--g2));box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 2px 0 rgba(0,0,0,.35);font-weight:900}
.u142 .d-gic.big{width:max(40px,calc(48px*var(--k)));height:max(40px,calc(48px*var(--k)));border-radius:calc(12px*var(--k));font-size:max(22px,calc(28px*var(--k)))}
.u142 .d-stars{display:inline-flex;gap:1px;line-height:1}.u142 .d-stars em{font-style:normal;color:rgba(255,255,255,.28);text-shadow:0 1px 1px rgba(0,0,0,.4)}
.u142 .d-stars em.on{color:#FFD45A;text-shadow:0 0 6px rgba(255,200,60,.9),0 1px 1px #7A4A06}
.u142 .d-stars.big{font-size:max(18px,calc(22px*var(--k)))}.u142 .d-stars.mini{font-size:max(9px,calc(11px*var(--k)))}
/* the card */
.u142 .u-card.dlive{background:linear-gradient(180deg,#8A62C8,#3E2470);border-color:#E6D2FF;box-shadow:0 calc(6px*var(--k)) 0 rgba(30,10,60,.5),0 10px 24px rgba(0,0,0,.45),0 0 18px rgba(190,150,255,.35),inset 0 2px 0 rgba(255,255,255,.5)}
.u142 .u-card.dlive .u-art{background:radial-gradient(ellipse at 50% 30%,#6A48A8,#2A1650 80%)}
.u142 .d-card{position:absolute;inset:0;display:flex;flex-direction:column;padding:calc(3px*var(--k)) calc(5px*var(--k)) calc(4px*var(--k));gap:calc(3px*var(--k))}
.u142 .d-chead{position:relative;flex:1 1 0;min-height:calc(30px*var(--k));display:grid;place-items:center}
.u142 .d-art{width:100%;height:100%}
.u142 .d-rays{transform-origin:100px 56px;animation:u-drays 18s linear infinite}
.u142 .d-conf{animation:u-dconf 3.2s ease-in-out infinite}
.u142 .d-cdate{position:absolute;top:calc(2px*var(--k));right:calc(2px*var(--k));padding:1px 8px;border-radius:8px;background:linear-gradient(180deg,#FFF3A0,#F2A81D);color:#3A2304;font-weight:900;font-size:max(13px,calc(12px*var(--k)));box-shadow:0 2px 4px rgba(0,0,0,.4);transform:rotate(-4deg)}
.u142 .d-crows{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:calc(3px*var(--k))}
.u142 .d-crows li{display:flex;align-items:center;gap:calc(5px*var(--k));padding:calc(2px*var(--k)) calc(5px*var(--k));border-radius:9px;background:linear-gradient(180deg,rgba(255,250,236,.95),rgba(233,216,180,.95));color:#2A1A08;font-size:max(13px,calc(12px*var(--k)));line-height:1.15;box-shadow:0 2px 0 rgba(40,20,70,.55)}
.u142 .d-crows li span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.u142 .d-crows .d-cshort{display:none}
@media (max-width:900px){.u142 .d-crows .d-cfull{display:none}.u142 .d-crows .d-cshort{display:inline}}
.u142 .d-crows li.is-lock{opacity:.72}.u142 .d-crows li.is-done{background:linear-gradient(180deg,#E9FFD8,#B8E89A)}
.u142 .d-crows li.is-next{box-shadow:0 0 0 2px #FFD45A,0 2px 0 rgba(40,20,70,.55)}
.u142 .d-cst{flex:none;font-style:normal;font-weight:900;font-size:calc(13px*var(--k));display:grid;place-items:center;width:calc(18px*var(--k))}
.u142 .is-done .d-cst{color:#2E8B1A}.u142 .is-next .d-cst{color:#C77A0A;animation:u-beat 1.2s ease-in-out infinite}
.u142 .d-cfoot{display:flex;align-items:center;justify-content:center;gap:8px;font-size:calc(16px*var(--k))}
.u142 .d-cfoot small{font-size:max(13px,calc(11px*var(--k)));font-weight:800;color:#F2E6FF}
.u142 .u-tag.today{background:linear-gradient(180deg,#FF9AD0,#D3408A);color:#fff}
/* the screen */
.u142 .d-scr{position:relative;flex:1;display:flex;gap:calc(14px*var(--k));min-width:0;min-height:0}
.u142 .d-steps{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:calc(6px*var(--k));justify-content:flex-start}
.u142 .d-dtitle{display:flex;align-items:center;gap:calc(10px*var(--k));min-height:calc(26px*var(--k))}
.u142 .d-dtitle b{font:900 max(15px,calc(20px*var(--k))) "Frank Ruhl Libre","Heebo",serif;color:#FFE58A;text-shadow:0 2px 0 rgba(0,0,0,.4)}
.u142 .d-dtitle small{font-size:max(11px,calc(13px*var(--k)));opacity:.85;padding:1px 8px;border-radius:8px;background:rgba(0,0,0,.3)}
.u142 .d-step{position:relative;flex-shrink:0;display:flex;align-items:center;gap:calc(10px*var(--k));min-height:max(72px,calc(84px*var(--k)));padding:calc(6px*var(--k)) calc(10px*var(--k));border-radius:calc(14px*var(--k));
  background:linear-gradient(180deg,rgba(255,248,230,.97),rgba(226,206,164,.97));color:#2A1A08;box-shadow:0 calc(4px*var(--k)) 0 #6A4A1E,0 6px 14px rgba(0,0,0,.4),inset 0 2px 0 rgba(255,255,255,.8);animation:u-cardin .32s cubic-bezier(.2,1.3,.4,1) both}
.u142 .d-step:nth-child(3){animation-delay:60ms}.u142 .d-step:nth-child(4){animation-delay:120ms}
.u142 .d-step.s-done{background:linear-gradient(180deg,#F2FFE6,#BFE6A2)}
.u142 .d-step.s-next{box-shadow:0 0 0 3px #FFD45A,0 calc(4px*var(--k)) 0 #8A5A08,0 0 18px rgba(255,210,80,.55),inset 0 2px 0 rgba(255,255,255,.8)}
.u142 .d-step.s-lock{background:linear-gradient(180deg,rgba(200,190,214,.92),rgba(140,128,160,.92));color:#2A2238}
.u142 .d-step.s-lock .d-gic{filter:grayscale(.7) brightness(.85)}
.u142 .d-step.focus{outline:3px solid #fff;outline-offset:2px}
.u142 .d-sbody{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.u142 .d-sline{font-size:max(12px,calc(15px*var(--k)));line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.u142 .d-nw{white-space:nowrap}
.u142 .d-tier{display:inline-block;padding:0 7px;border-radius:7px;color:#fff;font-size:.86em;text-shadow:0 1px 1px rgba(0,0,0,.4)}
.u142 .d-tier.t0{background:#3AA02A}.u142 .d-tier.t1{background:#E0861A}.u142 .d-tier.t2{background:#C2304A}
.u142 .d-taste{font-style:normal;display:inline-block;padding:0 7px;border-radius:7px;background:linear-gradient(180deg,#FFF3A0,#F2A81D 60%,#C77A0A);color:#3A2304;font-size:.8em;transform:rotate(-3deg);box-shadow:0 0 8px rgba(255,200,60,.8)}
/* ── u148 review 1 ── the day's count at the top; the card's tasting row; the result's way to a tasted game */
.u142 .d-ctoday{position:absolute;top:calc(2px*var(--k));left:calc(2px*var(--k));padding:1px 9px;border-radius:9px;background:rgba(20,10,40,.78);border:2px solid #E6D2FF;color:#fff;font-weight:900;font-size:max(14px,calc(14px*var(--k)));box-shadow:0 2px 4px rgba(0,0,0,.45)}
.u142 .d-ctoday.some{border-color:#9AF07A}.u142 .d-ctoday.full{background:linear-gradient(180deg,#FFF3A0,#F2A81D);color:#3A2304;border-color:#FFF8D0}
.u142 .d-dtitle .d-ctoday{position:static;font-size:max(16px,calc(19px*var(--k)));padding:2px 12px}
.u142 .d-crows li.is-taste{box-shadow:0 0 0 2px #FFC83A,0 0 8px rgba(255,200,60,.7)}
.u142 .d-crows li.is-taste.is-next{box-shadow:0 0 0 3px #FFC83A,0 0 12px rgba(255,200,60,.95)}
.u142 .d-crows .d-clv{font-style:normal}
@media (max-width:760px){.u142 .d-crows li.is-taste .d-clv{display:none}}
.u142 .d-step.taste.s-lock,.u142 .d-step.taste.s-done{z-index:2}
.u142 .d-step .d-ttag{position:absolute;top:-9px;left:calc(12px*var(--k));z-index:3;font-size:max(13px,calc(14px*var(--k)));font-weight:900;padding:1px 9px}
.u142 .d-ctaste{font-style:normal;font-weight:900;padding:0 5px;border-radius:6px;background:linear-gradient(180deg,#FFF3A0,#F2A81D);color:#3A2304}
.u142 .d-rtaste{display:flex;flex-direction:column;align-items:center;gap:4px;margin:calc(4px*var(--k)) auto 0;padding:calc(6px*var(--k)) calc(12px*var(--k));border-radius:12px;background:rgba(255,200,60,.14);border:2px solid #FFC83A;width:min(100%,calc(380px*var(--k)));font-size:max(14px,calc(15px*var(--k)))}
.u142 .d-rtaste b{color:#FFE58A}
.u142 .d-rtbar{display:block;width:100%;height:max(10px,calc(12px*var(--k)));border-radius:8px;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.35);overflow:hidden}
.u142 .d-rtbar i{display:block;height:100%;border-radius:inherit;background:linear-gradient(180deg,#FFF3A0,#F2A81D)}
.u142 .d-rtaste small{opacity:.9}
.u142 .d-need{font-size:max(11px,calc(13px*var(--k)));line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;opacity:.92}
.u142 .d-need b{color:#8A4A06}
.u142 .d-sbody small{font-size:max(10px,calc(12px*var(--k)));opacity:.75;font-weight:700}
.u142 .d-act{flex:none;display:flex;align-items:center;gap:6px}
.u142 .d-play{min-width:max(64px,calc(84px*var(--k)));min-height:48px;height:max(48px,calc(54px*var(--k)));font-size:max(18px,calc(22px*var(--k)));padding:0 10px;animation:u-breathe 1.8s ease-in-out infinite}
.u142 .d-again{min-height:44px;min-width:56px;padding:0 10px;font-size:max(13px,calc(15px*var(--k)))}
.u142 .d-ok{font-style:normal;display:grid;place-items:center;width:max(30px,calc(36px*var(--k)));height:max(30px,calc(36px*var(--k)));border-radius:50%;background:radial-gradient(circle at 35% 30%,#B8FF9A,#3AA02A 60%,#1E6A12);color:#fff;font-weight:900;font-size:max(16px,calc(20px*var(--k)));border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,.4)}
.u142 .d-lock{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:56px}.u142 .d-lock small{font-size:max(9px,calc(11px*var(--k)));font-weight:800;opacity:.85}
.u142 .d-side{flex:none;width:max(316px,calc(7*58px*var(--k) + 6*3px));display:flex;flex-direction:column;gap:calc(8px*var(--k));padding:calc(2px*var(--k)) 0}
.u142 .d-nav{display:flex;align-items:center;justify-content:space-between;gap:6px}
.u142 .d-arrow{width:44px;height:44px;display:grid;place-items:center;font-size:20px;font-weight:900;color:#FFE58A}
.u142 .d-arrow:disabled{opacity:.35;cursor:default}
.u142 .d-range{font-weight:800;font-size:max(12px,calc(15px*var(--k)));text-shadow:0 1px 2px rgba(0,0,0,.6)}
.u142 .d-strip{display:flex;gap:3px;justify-content:space-between}
.u142 .d-day{flex:1 1 0;min-width:44px;height:max(56px,calc(74px*var(--k)));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border-radius:calc(10px*var(--k));
  background:linear-gradient(180deg,#FFF6DE,#D9BE88);color:#3A2304;box-shadow:0 3px 0 #7A5A2A,0 5px 8px rgba(0,0,0,.35)}
.u142 .d-day small{font-size:max(9px,calc(11px*var(--k)));font-weight:700;opacity:.75;line-height:1}
.u142 .d-day b{font-size:max(15px,calc(20px*var(--k)));line-height:1}
.u142 .d-day .d-stars em{color:rgba(60,30,0,.22);text-shadow:none}.u142 .d-day .d-stars em.on{color:#E8A317;text-shadow:0 0 2px #fff}
.u142 .d-nerot{width:max(22px,calc(28px*var(--k)));height:auto;display:block}
.u142 .d-day.full{background:linear-gradient(180deg,#FFF3A0,#F2B02A)}
.u142 .d-day.today{box-shadow:0 0 0 3px #fff,0 0 0 5px #C77A0A,0 3px 0 #7A5A2A,0 0 14px rgba(255,210,80,.8)}
.u142 .d-day.sel{transform:translateY(-3px);outline:3px solid #8FD0FF;outline-offset:1px}
.u142 .d-day.pre{visibility:hidden}   /* ── u143 integ ── a day before the first challenge (1.12.2026) is no day of the archive: an empty place, not a grey date */
.u142 .d-day.off{background:rgba(255,255,255,.08);color:rgba(255,255,255,.35);box-shadow:none;cursor:default}
.u142 .d-count{text-align:center;font-size:max(12px,calc(15px*var(--k)));font-weight:700;padding:calc(4px*var(--k)) 8px;border-radius:10px;background:rgba(20,10,30,.55);border:1px solid rgba(255,214,120,.3)}
.u142 .d-count b{color:#FFE58A}
.u142 .d-share{min-height:48px;height:max(48px,calc(52px*var(--k)));font-size:max(17px,calc(20px*var(--k)));display:flex;align-items:center;justify-content:center;gap:8px;margin-top:calc(6px*var(--k))}
.u142 .d-shic{font-size:1.1em}
.u142 .d-toast{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);z-index:60;padding:10px 22px;border-radius:14px;background:linear-gradient(180deg,#FFF6DE,#E9D3A2);color:#3A2304;font-weight:900;font-size:max(15px,calc(18px*var(--k)));box-shadow:0 10px 30px rgba(0,0,0,.5);animation:u-pop .35s;white-space:pre-line;text-align:center}
/* over a running step */
.d-intro{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:40;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 16px;border-radius:14px;
  background:linear-gradient(180deg,rgba(90,58,150,.92),rgba(44,24,84,.92));color:#FFF6E6;font-family:"Heebo",system-ui,sans-serif;direction:rtl;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.45),inset 0 0 0 2px rgba(230,210,255,.55);
  font-size:clamp(11px,3.4vh,15px);transition:opacity .6s,transform .6s;animation:d-introin .45s cubic-bezier(.2,1.4,.4,1)}
.d-intro b{color:#FFE58A}.d-intro small{opacity:.9}.d-intro em{font-style:normal;padding:0 6px;border-radius:6px;background:#B58AF0}
.d-intro.out{opacity:0;transform:translateX(-50%) translateY(12px)}
.d-prebg{position:absolute;inset:0;z-index:39;background:radial-gradient(ellipse at 50% 50%,#3C285A,#100A1C);transition:opacity .26s}
.d-prebg.out{opacity:0}
.d-intro.pre{top:50%;bottom:auto;transform:translate(-50%,-50%) scale(1.15);padding:10px 22px;animation:d-prein .35s cubic-bezier(.2,1.4,.4,1)}
.d-intro.pre.out{opacity:0;transform:translate(-50%,-50%) scale(.96);transition:opacity .26s,transform .26s}
@keyframes d-prein{from{opacity:0;transform:translate(-50%,-50%) scale(.85)}to{opacity:1;transform:translate(-50%,-50%) scale(1.15)}}
@keyframes d-introin{from{opacity:0;transform:translateX(-50%) translateY(20px) scale(.9)}to{opacity:1;transform:translateX(-50%)}}
.u142.d-res{z-index:60;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 45%,rgba(60,30,100,.78),rgba(10,6,18,.9)),#140A24}   /* ── u143 integ ── opaque: the hall steps aside during a run, so a see-through verdict showed the base's home under it */
.u142.d-res .d-rbox{display:flex;flex-direction:column;align-items:center;gap:calc(6px*var(--k));padding:calc(14px*var(--k)) calc(28px*var(--k));text-align:center;animation:u-pop .45s;max-width:92vw}
.u142.d-res .d-rhead{display:flex;align-items:center;gap:10px;text-align:right}.u142.d-res .d-rhead small{display:block;font-size:max(11px,calc(13px*var(--k)));opacity:.85}.u142.d-res .d-rhead b{font-size:max(14px,calc(17px*var(--k)))}
.u142.d-res h2{margin:0;font:900 max(24px,calc(34px*var(--k))) "Frank Ruhl Libre","Heebo",serif;color:#FFE58A;text-shadow:0 3px 0 rgba(0,0,0,.4)}
.u142.d-res.no h2{color:#F2E6FF}
.u142.d-res .d-rstars{display:flex;gap:6px;font-size:max(30px,calc(44px*var(--k)));line-height:1}
.u142.d-res .d-rstars em{font-style:normal;color:rgba(255,255,255,.2)}.u142.d-res .d-rstars em.on{color:#FFD45A;text-shadow:0 0 14px rgba(255,200,60,.9),0 2px 0 #7A4A06}
.u142.d-res .d-rstars em.pop{animation:d-starpop .8s cubic-bezier(.2,1.6,.4,1)}
@keyframes d-starpop{0%{transform:scale(0) rotate(-90deg)}60%{transform:scale(1.5) rotate(10deg)}100%{transform:none}}
.u142.d-res p{margin:0;font-size:max(13px,calc(16px*var(--k)))}.u142.d-res p b{color:#FFE58A}
.u142.d-res .d-rnext{font-size:max(12px,calc(14px*var(--k)));color:#CFE8FF;font-weight:700}
.u142.d-res .d-rgo{min-height:52px;min-width:180px;font-size:max(20px,calc(24px*var(--k)));margin-top:6px}
/* ── u143 review 1 (D1) ── the active step dominates: taller, brighter, bigger words; the done and locked cards are compact and quiet;
   the tries are a small dim note */
.u142 .d-step.s-next{min-height:max(84px,calc(104px*var(--k)));padding:calc(8px*var(--k)) calc(12px*var(--k));z-index:1;background:linear-gradient(180deg,#FFFDF2,#F2DCA8)}
.u142 .d-step.s-next .d-sline{font-size:max(15px,calc(18px*var(--k)))}
.u142 .d-step.s-next .d-need{font-size:max(13px,calc(15px*var(--k)));opacity:1;-webkit-line-clamp:2}
.u142 .d-step.s-next .d-gic.big{width:max(46px,calc(56px*var(--k)));height:max(46px,calc(56px*var(--k)));font-size:max(26px,calc(32px*var(--k)))}
.u142 .d-step.s-done,.u142 .d-step.s-lock{min-height:max(54px,calc(62px*var(--k)));padding-top:calc(4px*var(--k));padding-bottom:calc(4px*var(--k))}
.u142 .d-step.s-done .d-need,.u142 .d-step.s-lock .d-need{-webkit-line-clamp:1}
.u142 .d-step.s-done .d-gic.big,.u142 .d-step.s-lock .d-gic.big{width:max(34px,calc(40px*var(--k)));height:max(34px,calc(40px*var(--k)));font-size:max(19px,calc(23px*var(--k)))}
.u142 .d-step.s-lock{opacity:.78}
.u142 .d-sbody small{font-size:max(10px,calc(11px*var(--k)));opacity:.55;font-weight:600}
/* ── u143 review 1 (D2) ── an archive day: the ribbon, and the whole step column in a sepia-blue tint */
.u142 .d-steps.arch{padding:calc(6px*var(--k)) calc(8px*var(--k));margin:calc(-6px*var(--k)) calc(-8px*var(--k)) 0;border-radius:calc(16px*var(--k));background:linear-gradient(180deg,rgba(120,150,190,.34),rgba(70,90,130,.3));box-shadow:inset 0 0 0 2px rgba(190,215,255,.45)}
.u142 .d-steps.arch .d-step{background:linear-gradient(180deg,rgba(236,240,246,.97),rgba(196,206,222,.97))}
.u142 .d-steps.arch .d-step.s-done{background:linear-gradient(180deg,#E6F4EA,#B6D4C0)}
.u142 .d-steps.arch .d-step.s-next{background:linear-gradient(180deg,#F6F8FC,#CCD8EA)}
.u142 .d-arch{display:inline-flex;align-items:center;padding:2px 12px;border-radius:10px;background:linear-gradient(180deg,#CFE2FF,#6E8FC4);color:#14284A;font:900 max(15px,calc(19px*var(--k))) "Frank Ruhl Libre","Heebo",serif;box-shadow:0 2px 0 #2E4A7A,0 3px 8px rgba(0,0,0,.4);text-shadow:0 1px 0 rgba(255,255,255,.6)}
.d-intro.arch{background:linear-gradient(180deg,rgba(78,108,160,.94),rgba(34,52,92,.94));box-shadow:0 6px 18px rgba(0,0,0,.45),inset 0 0 0 2px rgba(190,215,255,.7)}
/* ── u143 review 1 (D3) ── the progress moment: the ✓ stamps, the star fills, the next card unlocks */
.u142 .d-step.just .d-ok{animation:d-stamp .62s cubic-bezier(.2,1.6,.4,1) .3s both}
@keyframes d-stamp{0%{transform:scale(2.8) rotate(-28deg);opacity:0}55%{transform:scale(.88) rotate(5deg);opacity:1}100%{transform:none;opacity:1}}
.u142 .d-step.just{animation:d-justin .5s ease-out both}
@keyframes d-justin{0%{filter:brightness(1.35)}100%{filter:none}}
.u142 .d-dtitle .d-stars em.fill{display:inline-block;animation:d-starpop .8s cubic-bezier(.2,1.6,.4,1) .65s both}
.u142 .d-step.unlock{animation:d-unlock .8s cubic-bezier(.3,1.4,.5,1) 1s both}
@keyframes d-unlock{0%{filter:grayscale(1) brightness(.75);transform:scale(.95)}45%{filter:brightness(1.35);transform:scale(1.04)}100%{filter:none;transform:none}}
.u142 .d-step.unlock:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(100deg,transparent 35%,rgba(255,255,255,.8) 50%,transparent 65%);background-size:260% 100%;background-position:130% 0;animation:d-shine .9s ease-out 1.05s both}
@keyframes d-shine{from{background-position:130% 0}to{background-position:-40% 0}}
@media (prefers-reduced-motion:reduce){.u142 .d-step.just,.u142 .d-step.just .d-ok,.u142 .d-step.unlock,.u142 .d-step.unlock:after,.u142 .d-dtitle .d-stars em.fill{animation:none}}
`;
  document.head.appendChild(s);
}
