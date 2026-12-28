/* ── u142 ── ulam/hall.js — the hall's screens (spec §1.2, copied from Brawl Stars' events screen; motion as the base spec §10):
 *  · the HALL: the mountain at sunset, blurred, behind; it slides in (0.25 s); back = the arrow at the top left.
 *    The top row: on the right my kohen in a circle with his title; in the middle the CROWN ROAD's bar (a crown, the number, the bar to
 *    the next prize; a tap opens the road); on the left the points and dinars and under them "היום: ●●●○○○".
 *    The row of big cards (horizontal scroll, 3 seen), in the fixed order: לוח האוצר · נדבכי גזית · חבל המידה · החפירה · אתגר היום.
 *    An open game's card is full and alive (its own drawing moving a little, its name, my rank badge and crowns "כסף 240", a tag:
 *    "חדש", "יעד היום", "מכושים: 3"); a game not yet open is a dark silhouette with a lock, "נפתח ב־100 כתרים" and a bar (a tap shakes
 *    it and shows the bar, never enters); אתגר היום: a silhouette with "בקרוב", no lock, no bar.
 *    "כל המשחקים" at the bottom left: the catalog of 16 tiles (the 4 of this build open or locked, 12 "בקרוב").
 *  · the GAME SCREEN: the card grows to full screen (0.3 s): the level choice, the goal, the three lines רגיל / טוב / מושלם and the big
 *    yellow "שחק" (otzar draws its own winding map: otzar.js screen()).
 *  · the CROWN ROAD: the fixed table to 2,000, a prize every 100, collected by a touch (it shakes, opens, shows what it is).
 * Every button springs; small motion 100–150 ms, screens 180–260 ms, a prize 500–900 ms with "דלג".
 * ──────────────────────────────────────────────────────────────────────────── */
import { el, btn, esc, fmt, sleep, fxLayer, center, rankBadge, CROWN, LOCK, PICK, KOHEN, REDUCED } from './kit.js';
import * as M from './model.js';
import { goalLines } from './otzar.js';

// ── u143 ── wave 2 (spec gal-2 §1.1): the fixed order = model GAMES
// ── u148 ── wave 3 (spec gal-3 §1.1): אתגר היום · לוח האוצר · קלע המחצבה · נדבכי גזית · חבל המידה · שיר הלויים · מגדל הנדבכים ·
// עולה הרגל · שיירת הגמלים · החפירה; the catalog: these 10 built + 6 "בקרוב" ("13 באולם · 3 בבניות הבאות")
export const ORDER = M.GAMES.slice();
export const FUTURE = ['מילה מן המקדש', 'שותפים', 'אתגרי צוות'];   // ── u153 ── gal-4 §1.1: 13 built, 3 soon
// ── u164 ── the second tab "חיי המקדש": its cards, in this order (the first tab's ORDER is untouched)
export const HAYEI_ORDER = ['shearim', 'shomrim'];
/** the hall's open tab ('ulam' | 'hayei'), kept across the hall's rebuilds (a run, the back button) */
let hallTab = 'ulam';
export const setHallTab = (t) => { hallTab = t === 'hayei' ? 'hayei' : 'ulam'; };
export const hallTabOf = () => hallTab;
const TINT = { shearim: ['#F2DCA6', '#A8743A'], shomrim: ['#8E90D8', '#2A2A66'], otzar: ['#F3C98A', '#9A5E2A'], gazit: ['#E9DCC2', '#7A6A52'], chevel: ['#BDE6FF', '#2F6FB5'], chafira: ['#E8C99A', '#7A4E26'], daily: ['#D9C8F2', '#5A3E8A'], kela: ['#F2D29A', '#9A6A2A'], migdal: ['#D8E2EE', '#55657A'], shir: ['#E6D2FF', '#5B3A8E'], regel: ['#CFEFC0', '#4F7A3A'], shayara: ['#F5DDA8', '#A0702E'], arba: ['#EDE3CF', '#6E5A36'], maalot: ['#FFE1C2', '#A2552A'], sefer: ['#F3E6C4', '#6A4A1E'] };   // ── u148 ──   // ── ichud ──

/** the mountain at sunset, blurred (a canvas painted once per size) + floating motes */
export function backdrop(host) {
  const wrap = el('div', 'u-bg'); const c = el('canvas'); wrap.appendChild(c); host.appendChild(wrap);
  const paint = () => {
    const W = innerWidth, H = innerHeight, dpr = Math.min(1.5, devicePixelRatio || 1); c.width = W * dpr; c.height = H * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr);
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#6A3478'); sky.addColorStop(0.22, '#C4527E'); sky.addColorStop(0.48, '#F5964A'); sky.addColorStop(0.66, '#FFD27A'); sky.addColorStop(1, '#C2763A'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const sun = g.createRadialGradient(W * 0.38, H * 0.66, 4, W * 0.38, H * 0.66, H * 0.5); sun.addColorStop(0, 'rgba(255,250,210,1)'); sun.addColorStop(0.12, 'rgba(255,226,140,.9)'); sun.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = sun; g.fillRect(0, 0, W, H);
    const hill = (y0, amp, f, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, y0 + Math.sin(x / W * f + 1) * amp + Math.sin(x / 37) * amp * 0.12); g.lineTo(W, H); g.fill(); };
    hill(H * 0.6, H * 0.05, 5, 'rgba(170,86,92,.55)'); hill(H * 0.7, H * 0.06, 3.3, 'rgba(130,60,56,.75)');
    // the Mount and the House on it (a silhouette)
    g.fillStyle = 'rgba(96,42,34,.92)'; g.beginPath(); g.moveTo(W * 0.3, H); g.lineTo(W * 0.42, H * 0.7); g.lineTo(W * 0.78, H * 0.7); g.lineTo(W * 0.92, H); g.fill();
    g.fillRect(W * 0.46, H * 0.62, W * 0.28, H * 0.08); g.fillRect(W * 0.53, H * 0.5, W * 0.12, H * 0.12); g.fillRect(W * 0.555, H * 0.44, W * 0.07, H * 0.06);
    g.fillStyle = 'rgba(255,200,110,.5)'; for (let i = 0; i < 6; i++) g.fillRect(W * (0.48 + i * 0.042), H * 0.645, 3, 6);
    hill(H * 0.88, H * 0.03, 6, 'rgba(84,40,26,.95)');
  };
  paint(); addEventListener('resize', paint);
  for (let i = 0; i < (REDUCED ? 0 : 14); i++) { const m = el('i', 'u-mote'); m.style.left = (i * 37 % 100) + '%'; m.style.animationDelay = (-i * 1.3) + 's'; m.style.animationDuration = (9 + (i % 5) * 2) + 's'; wrap.appendChild(m); }
  return { destroy() { removeEventListener('resize', paint); wrap.remove(); } };
}

/* ── u142 review round 1 ── the next road prize: its small icon, and "ל<הפרס>" for "עוד N כתרים ל…" */
const COIN_SVG = (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="rcoin" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF8C8"/><stop offset=".55" stop-color="#F2C230"/><stop offset="1" stop-color="#9A6008"/></radialGradient></defs><circle cx="12" cy="12" r="10" fill="url(#rcoin)" stroke="#7A4A06" stroke-width="1.4"/><circle cx="12" cy="12" r="6.2" fill="none" stroke="#7A4A06" stroke-width="1" stroke-opacity=".6"/><path d="M12 7.5 L13.4 10.6 L16.6 10.9 L14.2 13 L14.9 16.2 L12 14.5 L9.1 16.2 L9.8 13 L7.4 10.9 L10.6 10.6 Z" fill="#FFF6C8" stroke="#9A6008" stroke-width=".6"/></svg>`;
const CARD_SVG = (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.5" fill="#F5E9CF" stroke="#7A4A06" stroke-width="1.4" transform="rotate(-8 12 12)"/><rect x="7.5" y="5" width="9" height="9" rx="1.5" fill="#5AA9E6" transform="rotate(-8 12 12)"/><path d="M8 17.5 H16" stroke="#C77A0A" stroke-width="1.6" transform="rotate(-8 12 12)"/></svg>`;
const SYMBOL_SVG = (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L20 6 V13 C20 17.5 16.5 20.5 12 22 C7.5 20.5 4 17.5 4 13 V6 Z" fill="#7BC86C" stroke="#2E6A22" stroke-width="1.4"/><path d="M12 6.5 L13.6 10 L17.3 10.3 L14.5 12.7 L15.4 16.3 L12 14.4 L8.6 16.3 L9.5 12.7 L6.7 10.3 L10.4 10 Z" fill="#FFF1A8" stroke="#8A5A08" stroke-width=".7"/></svg>`;
const GAME_SVG = (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="#5AA9E6" stroke="#163D6E" stroke-width="1.4"/><path d="M8 12 H16 M12 8 V16" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`;
export function prizeIcon(item) {
  if (!item) return CROWN(22);
  if (item.kind === 'points') return COIN_SVG(22);
  if (item.kind === 'pick') return PICK(22);
  if (item.kind === 'game') return GAME_SVG(22);
  return /symbol/.test(item.item || '') ? SYMBOL_SVG(22) : CARD_SVG(22);
}
export function prizeTo(item) {
  if (!item) return '';
  if (item.kind === 'game') return `לפתיחת ${M.GAME_HE[item.game] || 'משחק חדש'}`;
  // ── u148 ── §1.1: "ולפתיחת <game>" for every kind of prize that also opens a game (300 migdal, 400 shir, 500 regel, 600 shayara)
  const also = item.also && M.GAME_HE[item.also] ? ` ולפתיחת ${M.GAME_HE[item.also]}` : '';
  if (item.kind === 'points') return `ל־${fmt(item.n)} נקודות${also}`;   // ── u143 ── (300: also opens migdal)
  if (item.kind === 'pick') return `למכוש${also}`;
  return (/symbol/.test(item.item || '') ? 'לסמל' : 'לקלף אוסף') + also;
}

/** ── u142 review round 1 ── "אתגר היום": an event teaser (its own drawing, three example tasks from the hall's games, "opens in the next
 *  update"); still not a game: no lock, no bar, a tap only wiggles it */
export const DAILY_TASKS = [
  { g: 'gazit', he: 'נקה 3 נדבכים כפולים' },
  { g: 'chafira', he: 'חשוף ממצא בלי מכה מיותרת' },
  { g: 'chevel', he: 'כבוש <bdi dir="ltr">40%</bdi> מהרחבה' },
];
const DAILY_ART = `<svg class="u-dart" viewBox="0 0 200 110" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>
  <radialGradient id="dsun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF8D0"/><stop offset=".5" stop-color="#FFD45A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB030" stop-opacity="0"/></radialGradient>
  <linearGradient id="dpage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF0"/><stop offset="1" stop-color="#E9D8B4"/></linearGradient>
  <linearGradient id="dtop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B58AF0"/><stop offset="1" stop-color="#6A3EB0"/></linearGradient>
  <linearGradient id="dstar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".5" stop-color="#FFC83A"/><stop offset="1" stop-color="#C77A0A"/></linearGradient></defs>
  <g class="u-drays">${Array.from({ length: 12 }, (_, i) => `<path d="M100 56 L${100 + Math.cos(i * Math.PI / 6 - 0.09) * 120} ${56 + Math.sin(i * Math.PI / 6 - 0.09) * 120} L${100 + Math.cos(i * Math.PI / 6 + 0.09) * 120} ${56 + Math.sin(i * Math.PI / 6 + 0.09) * 120} Z" fill="#FFE9A0" fill-opacity=".16"/>`).join('')}</g>
  <circle cx="100" cy="56" r="54" fill="url(#dsun)"/>
  <g transform="rotate(-6 100 58)"><rect x="70" y="22" width="60" height="66" rx="8" fill="url(#dpage)" stroke="#5A3E8A" stroke-width="2.5"/>
  <path d="M70 34 V30 a8 8 0 0 1 8 -8 H122 a8 8 0 0 1 8 8 V40 H70 Z" fill="url(#dtop)"/><circle cx="84" cy="22" r="3.4" fill="#3A2460"/><circle cx="116" cy="22" r="3.4" fill="#3A2460"/>
  <path d="M100 47 L106 59 L119 60.5 L109.5 69 L112.5 82 L100 75 L87.5 82 L90.5 69 L81 60.5 L94 59 Z" fill="url(#dstar)" stroke="#8A5A08" stroke-width="1.8" stroke-linejoin="round"/></g>
  <g class="u-dconf"><rect x="34" y="26" width="7" height="4" rx="1" fill="#FF7A7A" transform="rotate(25 37 28)"/><rect x="160" y="20" width="7" height="4" rx="1" fill="#7BC8FF" transform="rotate(-30 163 22)"/><rect x="150" y="80" width="7" height="4" rx="1" fill="#9AF07A" transform="rotate(40 153 82)"/><rect x="42" y="78" width="7" height="4" rx="1" fill="#FFD45A" transform="rotate(-20 45 80)"/>
  <circle cx="54" cy="50" r="2.6" fill="#FFF1A8"/><circle cx="148" cy="52" r="2.6" fill="#FFF1A8"/><circle cx="170" cy="62" r="2" fill="#FF9AD0"/><circle cx="28" cy="58" r="2" fill="#9AD7FF"/></g></svg>`;
const TASK_ICON = { gazit: '▦', chafira: '⛏', chevel: '◔' };
function dailyTeaser() {
  return `<div class="u-daily"><div class="u-dhead">${DAILY_ART}<span class="u-dribbon">אירוע יומי</span></div>
    <ul class="u-dtasks">${DAILY_TASKS.map((t) => `<li class="t-${t.g}"><i>${TASK_ICON[t.g]}</i><span>${t.he}</span></li>`).join('')}</ul>
    <div class="u-dsoon">נפתח בעדכון הבא</div></div>`;
}

/** the top row (my kohen · the crown road · the purse and the day's six) → { el, update() } */
export function topRow(H) {
  const row = el('div', 'u-top');
  const me = el('div', 'u-me', `<span class="u-avatar">${KOHEN(48)}</span><div><b>${esc(H.name())}</b><small>${esc(H.title())}</small></div>`);
  const road = btn('u-roadbar u-dark', '', () => H.openRoad(), { sfx: H.sfx, id: 'road', label: 'דרך הכתרים' });
  const purse = el('div', 'u-purse');
  const back = btn('u-back u-dark', '<span>➜</span>', () => H.back(), { sfx: H.sfx, id: 'back', label: 'חזרה' });
  row.append(me, road, purse, back);
  const mount = H.purseBar && H.purseBar(purse);
  const update = () => {
    const u = H.u(), rn = M.roadNext(u), dot = M.roadUnclaimed(u).length > 0;
    // ── u142 review round 1 ── a bright bar a child reads at a glance: a visible stone track, the gold fill, the NEXT prize's icon at its
    // end, and "עוד N כתרים ל<הפרס>" (was: a near-black bar and "<prize> ב־N")
    const left = rn.item ? Math.max(0, rn.next - rn.total) : 0;
    // ── u143 review 1 (H3) ── the strip names concretely what opens next: the next game still locked, with its small icon
    // ("עוד 10 כתרים: מגדל הנדבכים"); when every game is open, the next prize as before
    const ng = nextGameOf(u, H.reg);
    const line = ng ? `<i class="u-rgic" style="--t1:${(TINT[ng.id] || TINT.daily)[0]};--t2:${(TINT[ng.id] || TINT.daily)[1]}">${GICON[ng.id] || '·'}</i>עוד <b>${fmt(ng.left)}</b> כתרים: <b>${esc(M.GAME_HE[ng.id])}</b>`
      : rn.item ? `עוד <b>${fmt(left)}</b> כתרים ${esc(prizeTo(rn.item))}` : 'כל דרך הכתרים הושלמה!';
    road.innerHTML = `<span class="u-rcrown">${CROWN(26)}<b class="u-rn">${fmt(rn.total)}</b></span><span class="u-rtrack"><span class="u-rbar u-rbar2"><i style="width:${Math.max(rn.frac > 0 ? 4 : 0, Math.round(rn.frac * 100))}%"></i><em>${rn.item ? `${fmt(rn.total - rn.prev)}/100` : ''}</em></span><span class="u-rprize k-${rn.item ? rn.item.kind : 'done'}">${prizeIcon(rn.item)}</span></span><small class="${ng ? 'u-rnext' : ''}">${line}</small>${dot ? '<span class="u-dot"></span>' : ''}`;
    if (!mount) { const p = H.purse(); purse.innerHTML = `<div class="u-pline"><span class="u-coin">◉</span><b>${fmt(p.points)}</b><span class="u-coin d">◎</span><b>${fmt(p.dinars)}</b></div>`; }
    let day = purse.querySelector('.u-today'); if (!day) { day = el('div', 'u-today'); purse.appendChild(day); }
    day.innerHTML = `היום: <span>${M.dayDots(u).split('').map((c) => `<i class="${c === '●' ? 'on' : ''}">${c}</i>`).join('')}</span>`;
  };
  update();
  return { el: row, update, road, purse };
}

/* ── u143 review 1 (H3) ── the games' small icons (the challenge's set) and the next game the crown road opens */
const GICON = { gazit: '▦', chevel: '◔', kela: '➶', chafira: '⛏', migdal: '▥', otzar: '◆', daily: '★', shir: '♫', regel: '➚', shayara: '∿', arba: '◫', maalot: '⌂', sefer: '❡', shearim: '⛩', shomrim: '✦' };   // ── u148 ── (the share icons, §1.4)
export function nextGameOf(u, reg) {
  const t = M.roadTotal(u);
  let best = null;
  for (const id of ORDER) {
    const at = M.OPEN_AT[id];
    if (at == null || at <= t || (reg && !reg[id])) continue;
    if (!best || at < best.at) best = { id, at, left: at - t };
  }
  return best;
}
/* ── u143 review 1 (H2) ── a played game's last achievement in one line: the furthest level with a result and its stars
 * ("שלב 7 · ★★☆"; chafira "אתר 3"; otzar by its field); gazit's endless record when only that was played */
export function lastAchOf(u, id) {
  const b = (u.best && u.best[id]) || {};
  let top = null;
  for (const [k, g] of Object.entries(b)) {
    if (M.gi(g) < 1 || k === 'practice' || k === 'endless') continue;
    const m = /(\d+)$/.exec(k); if (!m) continue;
    const n = +m[1], f = /^otzar:(\w+):/.exec(k);
    const rank = (f ? ({ quarry: 0, forest: 1000, gold: 2000 }[f[1]] || 0) : 0) + n;
    if (!top || rank > top.rank) top = { rank, n, k, g, field: f ? f[1] : null };
  }
  const st = (g) => '★'.repeat(M.gi(g)) + '☆'.repeat(3 - M.gi(g));
  if (top) {
    const lab = id === 'chafira' ? `אתר ${top.n}` : top.field ? `${top.field === 'forest' ? 'יער' : top.field === 'gold' ? 'מכרה' : 'מחצבה'} ${top.n}` : `שלב ${top.n}`;
    return { text: `${lab} · ${st(top.g)}`, lab, stars: M.gi(top.g) };
  }
  const e = u.endless && u.endless[id];
  if (e && e.record > 0) return { text: `שיא: ${fmt(e.record)}`, lab: 'שיא', stars: 0 };
  return null;
}
/** one big card → element */
function card(H, id, k) {
  const u = H.u(), mod = H.reg[id], tint = TINT[id] || TINT.daily;
  const soon = !mod;   // ── u143 ── (was: daily always "soon"; now any game whose module is missing)
  const open = !soon && (M.isOpen(u, id) || H.direct === id);
  const now = H.now ? H.now() : Date.now(), today = M.dayKey(now);
  const c = el('div', `u-card g-${id}${open ? ' open' : soon ? ' soon' : ' locked'}`, null, { 'data-g': id, role: 'button', tabindex: '0', 'aria-label': (mod && mod.title) || M.GAME_HE[id] || 'אתגר היום' });
  c.style.setProperty('--t1', tint[0]); c.style.setProperty('--t2', tint[1]);
  c.style.animationDelay = (k * 60) + 'ms';
  const art = el('div', 'u-art'); c.appendChild(art);
  const title = (mod && mod.title) || M.GAME_HE[id] || 'אתגר היום';
  let live = null;
  if (open || (!soon && !open)) {
    requestAnimationFrame(() => { try { live = mod.card({ el: art, w: art.clientWidth || 200, h: art.clientHeight || 120, picks: u.picks, ulam: u, now, today, reg: H.reg, open: (g) => M.isOpen(u, g) }); } catch (e) { console.warn('[ulam] card', id, e && e.message); } });
  }
  c.appendChild(el('div', 'u-cname', esc(title)));
  if (open && id === 'daily') {
    // ── u143 ── the live card (§1.1): the module draws the page, today's three steps and the stars; the hall adds "חדש היום!" until
    // the first step of today is done, and the red dot while today is not "מושלם"
    c.classList.add('dlive');
    const d = M.dailyDone(u, today);
    if (d < 1) c.appendChild(el('div', 'u-tags', '<span class="u-tag today">חדש היום!</span>'));
    if (d < 3) c.appendChild(el('span', 'u-dot'));
  } else if (open) {
    const r = M.cardRank(u, id), tags = [];
    const played = u.best[id] && Object.keys(u.best[id]).length;
    if (!played) { tags.push('<span class="u-tag new">חדש</span>'); c.classList.add('fresh'); if (id !== 'daily') { c.classList.add('u-fresh'); c.appendChild(el('span', 'u-ribbon', 'חדש!')); } }   // ── u148 review 1 ── ribbon   // ── u153 r1 ── glow   // ── ichud ──
    if (id === 'gazit' && !(u.endless.gazit && M.gi(u.endless.gazit.dayPaid) >= 2)) tags.push('<span class="u-tag goal">יעד היום</span>');
    if (id === 'chafira') tags.push(`<span class="u-tag pick">${PICK(14)} מכושים: ${u.picks}</span>`);
    const bk = id === 'sefer' && H.sefer ? H.sefer() : null;   // ── u153 ── the book has no crowns: its fill and waiting cards (gal-4 §4.8)
    if (bk) c.appendChild(el('div', 'u-crank', `<span>הספר: <b>${bk.pct}%</b>${bk.pending ? ` · ${bk.pending} מחכים` : ''}</span>`));
    else c.appendChild(el('div', 'u-crank', `${rankBadge(r.i, 30, r.atara)}<span>${esc(r.he)} <b>${r.crowns}</b></span>${r.atara ? `<em class="u-atara">עטרה ×${r.atara}</em>` : ''}`));
    const la = played ? lastAchOf(u, id) : null;   // ── u143 review 1 (H2) ──
    if (la) c.appendChild(el('div', 'u-clast', `<span>${esc(la.lab)}</span>${la.stars ? `<em>${'★'.repeat(la.stars)}<i>${'★'.repeat(3 - la.stars)}</i></em>` : `<b>${esc(la.text.replace(/^שיא: /, ''))}</b>`}`, { 'aria-label': la.text }));
    if (tags.length) c.appendChild(el('div', 'u-tags', tags.join('')));
    if (id === 'gazit' && !(u.endless.gazit && M.gi(u.endless.gazit.dayPaid) >= 2)) c.appendChild(el('span', 'u-dot'));
    if (bk && bk.pending > 0) c.appendChild(el('span', 'u-dot'));   // ── u153 ── a card waiting to be placed, or a wild card
  } else if (soon) {
    if (id === 'daily') { c.classList.add('daily'); art.innerHTML = dailyTeaser(); }   // ── u142 review round 1 ── (was: "בקרוב" alone)
    else c.appendChild(el('div', 'u-soon', 'בקרוב'));
  } else {
    const need = M.OPEN_AT[id], have = M.roadTotal(u);
    c.appendChild(el('div', 'u-lock', `<i class="u-lockb">${LOCK(30)}</i><b>נפתח ב־${fmt(need)} כתרים</b><span class="u-rbar"><i style="width:${Math.round(100 * Math.min(1, have / need))}%"></i></span><small><bdi dir="ltr">${fmt(have)} / ${fmt(need)}</bdi></small>`));   // (── u142 integ ── bdi: in RTL "100 / 200" read as "200 / 100")
  }
  c.addEventListener('click', () => {
    if (open) { H.sfx('card'); H.openGame(id, c); return; }
    H.sfx('ui'); c.classList.remove('u-shake'); void c.offsetWidth; c.classList.add('u-shake'); H.haptic(15);
    const l = c.querySelector('.u-lock'); if (l) { l.classList.remove('flash'); void l.offsetWidth; l.classList.add('flash'); }
  });
  spring(c);
  c._destroy = () => { try { if (live && live.destroy) live.destroy(); } catch (e) { /* */ } };
  return c;
}
function spring(e) {
  e.addEventListener('pointerdown', () => { e.classList.remove('u-pop'); e.classList.add('u-press'); });
  const up = () => { if (!e.classList.contains('u-press')) return; e.classList.remove('u-press'); void e.offsetWidth; e.classList.add('u-pop'); };
  e.addEventListener('pointerup', up); e.addEventListener('pointerleave', () => e.classList.remove('u-press'));
}

/** the hall screen → { el, update, destroy } */
export function hallScreen(H) {
  const s = el('div', 'u-hall u-screen u-in-r');
  const top = topRow(H); s.appendChild(top.el);
  // ── u164 ── two tabs at the top of the card row: "אולם המשחקים" (the cards as before) and "חיי המקדש" (the two new games)
  const tabs = el('div', 'u-tabs', null, { role: 'tablist' });
  const mkTab = (id, label) => {
    const b = btn(`u-tab${hallTab === id ? ' on' : ''}`, `<span>${label}</span>`, () => { if (hallTab === id) return; hallTab = id; fill(); }, { sfx: H.sfx, id: 'tab-' + id, label });
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', hallTab === id ? 'true' : 'false'); b.dataset.tab = id;
    return b;
  };
  const tU = mkTab('ulam', 'אולם המשחקים'), tH = mkTab('hayei', 'חיי המקדש');
  tabs.append(tU, tH); s.appendChild(tabs);
  const row = el('div', 'u-cards'); s.appendChild(row);
  let cards = [];
  const hint = el('div', 'u-hint');
  function fill() {
    for (const c of cards) c._destroy(); row.innerHTML = '';
    cards = (hallTab === 'hayei' ? HAYEI_ORDER : ORDER).map((id, k) => card(H, id, k)); row.append(...cards);
    row.classList.toggle('hayei', hallTab === 'hayei'); row.scrollLeft = 0;
    for (const [b, id] of [[tU, 'ulam'], [tH, 'hayei']]) { b.classList.toggle('on', hallTab === id); b.setAttribute('aria-selected', hallTab === id ? 'true' : 'false'); }
    hint.innerHTML = hallTab === 'hayei' ? 'מושכים חבלים ומסלולים — ומתכננים את ההר' : (H.hint ? esc(H.hint) : '');
  }
  fill();
  const bottom = el('div', 'u-bottom');
  const all = btn('u-stone u-all', `<span class="u-grid4"><i></i><i></i><i></i><i></i></span>כל המשחקים`, () => H.openCatalog(), { sfx: H.sfx, id: 'all' });
  bottom.append(hint, all);
  s.appendChild(bottom);
  // the row starts at the right edge (RTL) and scrolls by a touch drag or the wheel
  row.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { row.scrollLeft -= e.deltaY; e.preventDefault(); } }, { passive: false });
  // ── u148 review 1 ── discovery: the row scrolls to the card a child should see first — a new (open, never played) wave-3 game, else any
  // new game, else the next game the crown road opens — when it is not already in full view
  const target = hallTab === 'hayei' ? null : discoverOf(H.u(), H.reg, (id) => H.direct === id);
  if (target) {
    const tc = cards[ORDER.indexOf(target)];
    if (tc) {
      tc.classList.add('u-disc');   // (a marker only: '.u-goal' is the game screen's goal line)
      let tries = 0;
      const go = () => {
        if (!s.isConnected || row.clientWidth === 0) { if (tries++ < 40) setTimeout(go, 50); return; }
        const r = row.getBoundingClientRect(), c = tc.getBoundingClientRect();
        if (c.left >= r.left + 8 && c.right <= r.right - 8) return;
        row.style.scrollSnapType = 'none';
        row.scrollLeft += (c.left + c.width / 2) - (r.left + r.width / 2);
        setTimeout(() => { row.style.scrollSnapType = ''; }, 80);
      };
      requestAnimationFrame(go);
    }
  }
  return { el: s, top, update: () => top.update(), destroy() { for (const c of cards) c._destroy(); s.remove(); }, tab: (t) => { if (t !== hallTab) { hallTab = t === 'hayei' ? 'hayei' : 'ulam'; fill(); } } };   // ── ichud ── (148 discovery + 164 tabs)
}

/** ── u148 review 1 ── the card the hall's row shows first: a new wave-3 game (open, not played), else any new game, else the next to unlock */
export const WAVE3 = Object.freeze(['shir', 'regel', 'shayara']);
export function discoverOf(u, reg, direct = () => false) {
  const fresh = (id) => id !== 'daily' && reg && reg[id] && (M.isOpen(u, id) || direct(id)) && !(u.best && u.best[id] && Object.keys(u.best[id]).length);
  const w = ORDER.find((id) => WAVE3.includes(id) && fresh(id));
  if (w) return w;
  const any = ORDER.find(fresh); if (any) return any;
  const ng = nextGameOf(u, reg); return ng ? ng.id : null;
}

/** the catalog of 16 tiles → { el, destroy } */
export function catalogScreen(H) {
  const s = el('div', 'u-cat u-screen u-in-r');
  const head = el('div', 'u-shead'); head.append(btn('u-back u-dark', '<span>➜</span>', () => H.closeTop(), { sfx: H.sfx, id: 'back', label: 'חזרה' }), el('h2', null, 'כל המשחקים'), el('small', null, catalogLine() + ` · ${HAYEI_ORDER.length} בחיי המקדש`));   // ── ichud ──   // ── u148 ── "13 באולם · 3 בבניות הבאות"
  const grid = el('div', 'u-catgrid');
  const u = H.u();
  for (const id of ORDER) {   // ── u143 ── the built games, in the hall's order (── u148 ── 10)
    const mod = H.reg[id], open = !!mod && (M.isOpen(u, id) || H.direct === id);
    // ── u153 r1 ── (ChatGPT 8.8) the names and the lock line readable at 640×360 (≥ 15 / 12 CSS px), and the three states at a glance:
    // open = the game's colours and its sign, new = a bright "חדש" ribbon and a glow, locked = a dark grey tile with a lock badge
    const fresh = open && id !== 'daily' && !(u.best[id] && Object.keys(u.best[id]).length);
    const day = id === 'daily' ? M.dailyDone(u, M.dayKey(H.now ? H.now() : Date.now())) : 0;
    const sub = open ? esc(id === 'daily' ? `${'★'.repeat(day)}${'☆'.repeat(3 - day)} היום` : id === 'sefer' && H.sefer && H.sefer() ? `הספר ${H.sefer().pct}%` : M.cardRank(u, id).text) : mod ? `ב־${M.OPEN_AT[id]} כתרים` : 'בקרוב';
    const t = btn(`u-tile g-${id}${open ? ' open' : mod ? ' locked' : ' soon'}${fresh ? ' fresh' : ''}`, `<span class="u-tart" style="--t1:${(TINT[id] || TINT.daily)[0]};--t2:${(TINT[id] || TINT.daily)[1]}"><i class="u-tic">${GICON[id] || '·'}</i>${open || !mod ? '' : `<em class="u-tlock">${LOCK(18)}</em>`}</span>${fresh ? '<span class="u-tnew">חדש!</span>' : ''}<b>${esc(M.GAME_HE[id])}</b><small>${sub}</small>`, () => { if (open) H.openGame(id, t); else { t.classList.remove('u-shake'); void t.offsetWidth; t.classList.add('u-shake'); } }, { sfx: H.sfx, id: 'tile-' + id });
    grid.appendChild(t);
  }
  for (const id of HAYEI_ORDER) {   // ── u164 ── the "חיי המקדש" games, open from the start
    const mod = H.reg[id]; if (!mod) continue;
    const t = btn(`u-tile g-${id} open hayei`, `<span class="u-tart" style="--t1:${TINT[id][0]};--t2:${TINT[id][1]}"></span><b>${esc(M.GAME_HE[id])}</b><small>${esc(M.cardRank(u, id).text)}</small>`, () => { hallTab = 'hayei'; H.openGame(id, t); }, { sfx: H.sfx, id: 'tile-' + id });
    grid.appendChild(t);
  }
  if (HAYEI_ORDER.some((id) => H.reg[id])) grid.style.gridTemplateColumns = 'repeat(9,1fr)';
  FUTURE.forEach((n, i) => grid.appendChild(el('div', 'u-tile soon', `<span class="u-tart"></span><b>${esc(n)}</b><small>בקרוב</small>`, { style: `animation-delay:${(i + ORDER.length) * 30}ms` })));
  s.append(head, grid);
  return { el: s, destroy() { s.remove(); } };
}

/** the game screen (the card grown to full screen): levels, the goal, the three lines, "שחק" → { el, destroy } */
export function gameScreen(H, id, opts = {}) {
  const mod = H.reg[id], u = H.u(), tint = TINT[id] || TINT.daily;
  const s = el('div', `u-game u-screen g-${id}`); s.style.setProperty('--t1', tint[0]); s.style.setProperty('--t2', tint[1]);
  const r = M.cardRank(u, id);
  const head = el('div', 'u-shead');
  head.append(btn('u-back u-dark', '<span>➜</span>', () => H.closeTop(), { sfx: H.sfx, id: 'back', label: 'חזרה' }), el('h2', null, esc(mod.title)),
    el('div', 'u-grank', `${rankBadge(r.i, 34, r.atara)}<span>${esc(r.he)} <b>${r.crowns}</b><small>${CROWN(14)} עוד ${Math.max(0, r.next - r.crowns)} ל${esc(r.nextHe)}</small></span>`));
  if (id === 'chafira') head.appendChild(el('div', 'u-picks', `${PICK(18)} <b>${u.picks}</b> מכושים`));
  s.appendChild(head);
  const body = el('div', 'u-gbody'); s.appendChild(body);
  let sub = null;
  if (typeof mod.screen === 'function') {
    sub = mod.screen({ host: body, best: u.best[id] || {}, onPlay: (lv, extra) => H.play(id, lv, extra), sfx: H.sfx, haptic: H.haptic, focus: opts.level, focusStep: opts.step, direct: H.direct === id,
      ulam: u, reg: H.reg, now: H.now ? H.now() : Date.now(), open: (g) => M.isOpen(u, g) });   // ── u143 ── (+ what the challenge's screen reads)
  } else {
    let rows = [];
    try { rows = mod.levels(levelsCtx(u, id)) || []; } catch (e) { console.warn('[ulam] levels', id, e && e.message); }
    const list = el('div', 'u-levels'), side = el('div', 'u-side u-dark');
    body.append(list, side);
    const best = u.best[id] || {};
    let first = null; const chips = [];
    rows.forEach((L, i) => {
      const key = String(L.id), b = best[key], endless = key === 'endless', practice = key === 'practice';
      const locked = !!L.locked && H.direct !== id;
      const ch = btn(`u-lv${locked ? ' locked' : ''}${endless ? ' endless' : ''}${practice ? ' practice' : ''}${b && M.gi(b) >= 1 ? ' done' : ''}`, endless ? `<b>∞</b><small>אינסופי</small>` : practice ? `<b>✎</b><small>אימון</small>` : `<b>${esc(L.short || (typeof L.id === 'number' ? L.id : i + 1))}</b><span class="u-nst">${[1, 2, 3].map((q) => `<em class="${q <= M.gi(b) ? 'on' : ''}">★</em>`).join('')}</span>${locked ? `<i class="u-nlock">${LOCK(12)}</i>` : ''}`, () => {
        if (locked) { ch.classList.remove('u-shake'); void ch.offsetWidth; ch.classList.add('u-shake'); return; }
        pick(L, ch);
      }, { sfx: H.sfx, id: 'lv-' + key, label: L.title });
      list.appendChild(ch);
      chips.push({ ch, L, key, locked, done: !!(b && M.gi(b) >= 1) });
    });
    const want = chips.find((x) => opts.level != null && x.key === String(opts.level)) || chips.find((x) => !x.locked && !x.done && x.key !== 'practice') || chips.find((x) => !x.locked);
    if (want) { first = want.ch; first._L = want.L; }
    function pick(L, ch) {
      for (const x of list.querySelectorAll('.sel')) x.classList.remove('sel'); ch.classList.add('sel');
      side.innerHTML = '';
      const key = String(L.id), endless = key === 'endless';
      let goals = L.goals || {};
      // ── u148 ── §1.1: a module that gives its endless row `goals` and `unit` (shir 'תווים', regel 'מטרים') words it; else gazit's
      if (endless && !(L.unit && L.goals && L.goals.ok)) { const t = M.endlessTarget(u, id); goals = { ok: `לנקות ${Math.ceil(t * 0.6)} נדבכים במשחק אחד`, good: `יעד היום: לנקות ${t} נדבכים במשחק אחד`, perfect: `לנקות ${Math.ceil(t * 1.3)} נדבכים במשחק אחד` }; }
      side.appendChild(el('div', 'u-sidet', `${esc(L.title || '')}${endless ? ` <span class="u-tag goal">יעד היום: ${M.endlessTarget(u, id)}</span>` : ''}`));
      if (endless) { const e = u.endless[id]; side.appendChild(el('div', 'u-rec', `השיא שלך: <b>${fmt(e ? e.record : 0)}</b>`)); }
      side.appendChild(goalLines(goals, endless ? (u.endless[id] && u.endless[id].dayPaid) : (u.best[id] || {})[key]));
      const need = id === 'chafira' && H.needsPick && H.needsPick(key);
      if (need && u.picks <= 0 && key !== 'practice') {
        side.appendChild(el('div', 'u-nopick', `${PICK(18)} אין מכושים — מכוש בא מכל משחקון עבודה, ומ"מושלם" באחד המשחקים`));
        const pr = rows.find((x) => String(x.id) === 'practice');
        if (pr) side.appendChild(btn('u-tek u-play', 'אימון', () => H.play(id, pr.id), { sfx: H.sfx, id: 'practice' }));
      } else {
        side.appendChild(btn('u-yellow u-play', need ? `שחק <small>(${PICK(16)} מכוש אחד)</small>` : L.play || 'שחק', () => H.play(id, L.id), { sfx: H.sfx, id: 'play' }));
      }
      side.classList.remove('u-pop'); void side.offsetWidth; side.classList.add('u-pop');
    }
    if (first) setTimeout(() => { pick(first._L, first); first.scrollIntoView && first.scrollIntoView({ block: 'nearest', inline: 'center' }); }, 0);
  }
  return { el: s, destroy() { try { if (sub && sub.destroy) sub.destroy(); } catch (e) { /* */ } s.remove(); } };
}
/** what a game's levels() is given: every G.ulam field, plus ulam and best (each coder's contract note) */
export const levelsCtx = (u, id) => ({ ...u, ulam: u, best: u.best[id] || {}, rank: M.rankOf(u.crowns[id]), target: M.endlessTarget(u, id) });   // ── u148 ── (+ rank, target: the endless rows of shir / regel)
/** ── u148 ── the catalog's heading from the lengths: "13 באולם · 3 בבניות הבאות" */
export const catalogLine = () => `${ORDER.length} באולם · ${FUTURE.length} בבניות הבאות`;

/** the crown road (Trophy Road): every 100 to 2,000 → { el, destroy } */
export function roadScreen(H) {
  const u = H.u(), s = el('div', 'u-roadscr u-screen u-in-r');
  const fx = fxLayer(s);
  const t = M.roadTotal(u);
  const head = el('div', 'u-shead');
  head.append(btn('u-back u-dark', '<span>➜</span>', () => H.closeTop(), { sfx: H.sfx, id: 'back', label: 'חזרה' }), el('h2', null, `${CROWN(26)} דרך הכתרים`), el('small', null, `${fmt(t)} כתרים · כל הכתרים מכל המשחקים ומהבנייה (${fmt(u.bniya.c)})`));
  const track = el('div', 'u-track'), inner = el('div', 'u-tinner');
  track.appendChild(inner);
  const STEP = 120, W = STEP * (M.ROAD.length + 1);
  inner.style.width = `calc(${W + 60}px * var(--k))`;
  inner.appendChild(el('div', 'u-tline', `<i style="width:calc(${Math.min(M.ROAD_MAX, t) / 100 * STEP + 40}px * var(--k))"></i>`));
  const ICON = { game: '🎲', points: '◉', pick: PICK(28), item: '✦' };
  for (const r of M.ROAD) {
    const got = u.road.claimed.includes('r:' + r.at), reach = t >= r.at;
    const n = el('div', `u-rnode ${got ? 'got' : reach ? 'ready' : 'future'} k-${r.kind}`);
    n.style.right = `calc(${(r.at / 100) * STEP + 40}px * var(--k))`;
    const box = btn('u-prize', `<span class="u-pic">${r.kind === 'game' ? `<b>${esc(M.GAME_HE[r.game])}</b>` : ICON[r.kind]}</span>${got ? '<i class="u-ok">✓</i>' : ''}`, async () => {
      if (!reach) { box.classList.remove('u-shake'); void box.offsetWidth; box.classList.add('u-shake'); return; }
      if (got || n.classList.contains('got')) return;
      // the prize shakes, opens, and shows what it is (500–900 ms), then it is collected
      box.classList.add('opening'); H.haptic(20); H.sfx('ui');
      await sleep(520);
      const p = H.claim(r.at); if (!p) return;
      n.classList.remove('ready'); n.classList.add('got'); box.classList.remove('opening'); box.classList.add('opened');
      box.insertAdjacentHTML('beforeend', '<i class="u-ok">✓</i>');
      const [x, y] = center(box); fx.burst(x, y, { n: 40, v: 7 }); H.sfx('fanfare'); H.haptic(40);
      const msg = el('div', 'u-claimed', `<b>${esc(p.he)}</b>${p.alsoHe ? `<small>${esc(p.alsoHe)}</small>` : ''}${p.kind === 'game' ? '<small>המשחק פתוח באולם!</small>' : p.kind === 'item' ? '<small>נשמר לאוסף, לשונית "אותות"</small>' : ''}`); s.appendChild(msg); setTimeout(() => msg.remove(), 1800);
    }, { id: 'prize-' + r.at, label: r.he });
    n.append(box, el('div', 'u-rat', `${CROWN(14)} ${fmt(r.at)}`), el('div', 'u-rlab', esc(r.he) + (r.alsoHe ? `<br><small>${esc(r.alsoHe)}</small>` : '')));   // ── u143 ── 300: "500 נקודות · נפתח: מגדל הנדבכים"
    if (reach && !got) n.appendChild(el('span', 'u-dot'));
    inner.appendChild(n);
  }
  inner.appendChild(el('div', 'u-tme', `${KOHEN(40)}`, { style: `right:calc(${Math.min(M.ROAD_MAX, t) / 100 * STEP + 40}px * var(--k))` }));
  const rn = M.roadNext(u);
  const foot = el('div', 'u-rfoot', rn.item ? `הפרס הבא: <b>${esc(rn.item.he)}</b> ב־${fmt(rn.next)} ${CROWN(16)} · עוד <b>${fmt(rn.next - t)}</b> כתרים` : 'כל הדרך הושלמה!');
  s.append(head, track, foot);
  setTimeout(() => { const me = inner.querySelector('.u-tme'); if (me) track.scrollLeft = me.offsetLeft - track.clientWidth / 2; }, 30);
  return { el: s, destroy() { fx.destroy(); s.remove(); } };
}

/** the building's crowns in one ceremony (an old save's first entry, or what was built since) → Promise */
export function bniyaCeremony(H, got) {
  return new Promise((res) => {
    const s = el('div', 'u-cere u-screen u-in-r'); H.root.appendChild(s);
    const fx = fxLayer(s);
    s.innerHTML += `<div class="u-cbox u-dark"><h2>${CROWN(34)} כתרי הבנייה</h2><p>על מה שבנית בהר: <b class="u-big">+${fmt(got.c)}</b> כתרים</p>${got.picks ? `<p>${PICK(20)} <b>+${got.picks}</b> מכושים לחפירה</p>` : ''}${got.road.reached.length ? `<p class="u-wait">פרס מחכה לך בדרך הכתרים!</p>` : ''}</div>`;
    const ok = btn('u-yellow u-play', 'אסוף', () => { fx.destroy(); s.remove(); res(); }, { sfx: H.sfx, id: 'collect' });
    s.querySelector('.u-cbox').appendChild(ok);
    requestAnimationFrame(() => { const b = s.querySelector('.u-big'); if (b) { const [x, y] = center(b); fx.burst(x, y, { n: 50, v: 7 }); } H.sfx('fanfare'); });
  });
}

let on = false;
export function hallCss() {
  if (on) return; on = true;
  const s = document.createElement('style'); s.id = 'u142-hall-css';
  s.textContent = `
.u142 .u-bg{position:absolute;inset:0;overflow:hidden;background:#2A1B4A}
.u142 .u-bg canvas{position:absolute;inset:-12px;width:calc(100% + 24px);height:calc(100% + 24px);filter:blur(5px) saturate(1.1)}
.u142 .u-bg:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 55%,rgba(30,8,30,.35) 100%)}
.u142 .u-mote{position:absolute;bottom:-10px;width:5px;height:5px;border-radius:50%;background:rgba(255,230,160,.85);box-shadow:0 0 8px #FFD45A;animation:u-mote 12s linear infinite}
@keyframes u-mote{0%{transform:translate(0,0);opacity:0}10%{opacity:1}100%{transform:translate(-40px,-110vh);opacity:0}}
.u142 .u-top{display:flex;align-items:center;gap:calc(10px*var(--k));padding:calc(8px*var(--k)) 16px 0;position:relative;z-index:5}
.u142 .u-me{display:flex;align-items:center;gap:8px;min-width:0}
.u142 .u-avatar{display:grid;place-items:center;width:calc(52px*var(--k));height:calc(52px*var(--k));border-radius:50%;border:3px solid #FFD45A;box-shadow:0 0 0 2px #7A4A06,0 4px 10px rgba(0,0,0,.5);overflow:hidden;background:#C77A0A;flex:none}
.u142 .u-avatar svg{width:100%;height:100%}
.u142 .u-me b{display:block;font-size:calc(16px*var(--k));text-shadow:0 1px 3px rgba(0,0,0,.7);white-space:nowrap}
.u142 .u-me small{display:block;font-size:calc(12px*var(--k));color:#FFE58A;text-shadow:0 1px 2px rgba(0,0,0,.7)}
.u142 .u-roadbar{position:relative;flex:1;max-width:calc(330px*var(--k));display:flex;align-items:center;gap:8px;padding:4px 12px;margin:0 auto;flex-wrap:wrap;row-gap:0}
.u142 .u-roadbar .u-rn{font-size:calc(20px*var(--k));color:#FFE58A;text-shadow:0 2px 2px rgba(0,0,0,.6)}
.u142 .u-roadbar small{flex-basis:100%;text-align:center;font-size:calc(11px*var(--k));opacity:.85;margin-top:-2px}
.u142 .u-rbar{flex:1;display:block;height:calc(12px*var(--k));min-width:60px;border-radius:7px;background:rgba(0,0,0,.5);overflow:hidden;box-shadow:inset 0 1px 3px rgba(0,0,0,.7)}
.u142 .u-rbar i{display:block;height:100%;background:linear-gradient(180deg,#FFF1A8,#FFC83A 50%,#D88A10);border-radius:7px;box-shadow:0 0 10px rgba(255,210,80,.8)}
.u142 .u-purse{display:flex;flex-direction:column;align-items:flex-end;gap:2px}
.u142 .u-pline{display:flex;align-items:center;gap:5px;padding:3px 10px;border-radius:12px;background:rgba(20,10,4,.6);border:1px solid rgba(255,214,120,.3)}
.u142 .u-pline b{font-size:calc(16px*var(--k));color:#FFE58A;margin-left:6px}
.u142 .u-coin{display:inline-grid;place-items:center;width:calc(20px*var(--k));height:calc(20px*var(--k));border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF6C0,#F2C230 55%,#9A6008);color:#7A4A06;font-size:calc(12px*var(--k))}
.u142 .u-coin.d{background:radial-gradient(circle at 35% 30%,#FFFFFF,#C9CED6 55%,#6E7A8A);color:#3A4350}
.u142 .u-today{font-size:calc(13px*var(--k));font-weight:700;text-shadow:0 1px 2px rgba(0,0,0,.8);padding:0 6px}
.u142 .u-today span{letter-spacing:1px;margin-right:4px}.u142 .u-today i{font-style:normal;color:rgba(255,255,255,.55)}.u142 .u-today i.on{color:#FFD45A;text-shadow:0 0 6px #FFC83A}
.u142 .u-back{display:grid;place-items:center;width:calc(48px*var(--k));height:calc(48px*var(--k));flex:none;font-size:calc(24px*var(--k));font-weight:900;color:#FFE58A}
.u142 .u-cards{position:relative;z-index:4;flex:1;display:flex;gap:calc(14px*var(--k));overflow-x:auto;overflow-y:hidden;padding:calc(10px*var(--k)) 16px calc(6px*var(--k));scroll-snap-type:x mandatory;scrollbar-width:none;align-items:stretch;min-height:0}
.u142 .u-cards::-webkit-scrollbar{display:none}
/* ── u164 ── the two tabs over the card row (a 64 px touch strip around each pill) */
.u142 .u-tabs{position:relative;z-index:5;display:flex;justify-content:center;gap:calc(10px*var(--k));padding:calc(6px*var(--k)) 16px 0}
.u142 .u-tab{position:relative;min-width:calc(150px*var(--k));height:calc(36px*var(--k));min-height:34px;padding:0 calc(18px*var(--k));border-radius:999px;font:900 calc(15px*var(--k))/1 "Heebo",sans-serif;
  color:#FFF1D0;background:rgba(30,16,40,.55);border:2px solid rgba(255,226,160,.45);box-shadow:0 3px 0 rgba(0,0,0,.35);transition:background .15s,transform .12s}
.u142 .u-tab::after{content:"";position:absolute;left:-4px;right:-4px;top:-14px;bottom:-14px}
.u142 .u-tab.on{background:linear-gradient(180deg,#FFF1A8,#FFC83A 55%,#D88A10);color:#3A2304;border-color:#FFF6DE;box-shadow:0 3px 0 #8A5208,0 0 14px rgba(255,200,80,.5)}
.u142 .u-cards.hayei{justify-content:flex-start}
.u142 .u-tile.open.hayei{border-color:#C8C0FF;background:linear-gradient(180deg,#3A3A7A,#16163A)}
.u142 .u-card{position:relative;flex:0 0 calc((100vw - 32px - 28px*var(--k)) / 3.15);max-height:100%;scroll-snap-align:start;border-radius:calc(18px*var(--k));padding:calc(8px*var(--k));display:flex;flex-direction:column;gap:calc(4px*var(--k));cursor:pointer;
  background:linear-gradient(180deg,var(--t1),var(--t2));border:3px solid rgba(255,240,200,.85);box-shadow:0 calc(6px*var(--k)) 0 rgba(0,0,0,.35),0 10px 24px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.6);animation:u-cardin .36s cubic-bezier(.2,1.3,.4,1) both;transition:transform .12s}
@keyframes u-cardin{from{transform:translateY(30px) scale(.9);opacity:0}to{transform:none;opacity:1}}
.u142 .u-card.u-press{transform:scale(.96)}
.u142 .u-art{flex:1;min-height:0;border-radius:calc(12px*var(--k));overflow:hidden;background:rgba(0,0,0,.25);box-shadow:inset 0 2px 6px rgba(0,0,0,.45);position:relative}
.u142 .u-art canvas{width:100%!important;height:100%!important;display:block}
.u142 .u-cname{font:900 calc(19px*var(--k))/1.15 "Frank Ruhl Libre","Heebo",serif;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.45),0 0 8px rgba(0,0,0,.3);text-align:center}
.u142 .u-crank{display:flex;align-items:center;justify-content:center;gap:6px;font-size:calc(14px*var(--k));font-weight:700;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6)}
.u142 .u-crank b{color:#FFF1A8}.u142 .u-atara{font-style:normal;background:#5AAA4A;padding:0 6px;border-radius:8px;font-size:calc(11px*var(--k))}
.u142 .u-tags{position:absolute;top:calc(14px*var(--k));right:calc(14px*var(--k));display:flex;flex-direction:column;gap:4px;align-items:flex-start}
.u142 .u-tag{display:inline-flex;align-items:center;gap:3px;padding:2px 9px;border-radius:9px;font-size:calc(12px*var(--k));font-weight:900;box-shadow:0 2px 4px rgba(0,0,0,.4);transform:rotate(-3deg)}
.u142 .u-tag.new{background:linear-gradient(180deg,#9AF07A,#3AA02A);color:#fff}.u142 .u-tag.goal{background:linear-gradient(180deg,#FFF3A0,#F2A81D);color:#3A2304}
/* ── u148 review 1 ── a new (just opened, never played) card: a gold glowing frame and a "חדש!" ribbon across its corner */
.u142 .u-card.u-fresh{border-color:#FFE27A;box-shadow:0 calc(6px*var(--k)) 0 rgba(0,0,0,.35),0 0 0 2px #FFC83A,0 0 calc(22px*var(--k)) rgba(255,205,70,.85),inset 0 2px 0 rgba(255,255,255,.6);animation:u-cardin .36s cubic-bezier(.2,1.3,.4,1) both,u-freshglow 1.8s ease-in-out .4s infinite}
@keyframes u-freshglow{0%,100%{box-shadow:0 calc(6px*var(--k)) 0 rgba(0,0,0,.35),0 0 0 2px #FFC83A,0 0 calc(14px*var(--k)) rgba(255,205,70,.6),inset 0 2px 0 rgba(255,255,255,.6)}50%{box-shadow:0 calc(6px*var(--k)) 0 rgba(0,0,0,.35),0 0 0 3px #FFE27A,0 0 calc(30px*var(--k)) rgba(255,215,90,1),inset 0 2px 0 rgba(255,255,255,.6)}}
.u142 .u-card .u-ribbon{position:absolute;top:calc(10px*var(--k));left:calc(-8px*var(--k));z-index:5;padding:2px calc(14px*var(--k)) 2px calc(12px*var(--k));border-radius:4px 10px 10px 4px;background:linear-gradient(180deg,#FFF3A0,#F2A81D 60%,#C77A0A);color:#3A2304;font:900 max(14px,calc(15px*var(--k)))/1.2 "Heebo",sans-serif;box-shadow:0 2px 0 #7A4A06,0 3px 8px rgba(0,0,0,.45);transform:rotate(-8deg);pointer-events:none}
.u142 .u-card.u-fresh .u-tag.new{display:none}
@media (prefers-reduced-motion:reduce){.u142 .u-card.u-fresh{animation:u-cardin .36s both}}
.u142 .u-tag.pick{background:linear-gradient(180deg,#FFFFFF,#C9CED6);color:#2A2F38}.u142 .u-tag.hard{background:#5A4A3A;color:#fff}
/* ── u142 integ ── a locked card: the game's OWN card, drawn, in a dark desaturated silhouette (its tint kept, dimmed), the lock over it
   (was a flat black box: brightness .32 + contrast 1.5 crushed the art to black) */
.u142 .u-card.soon{background:linear-gradient(180deg,#3A3046,#191422);border-color:rgba(160,140,190,.45)}
.u142 .u-card.soon .u-art{filter:brightness(.32) saturate(0) contrast(1.5) sepia(.4) hue-rotate(220deg)}
.u142 .u-card.locked{background:linear-gradient(180deg,var(--t1),var(--t2));border-color:rgba(200,190,220,.5);box-shadow:0 calc(6px*var(--k)) 0 rgba(0,0,0,.35),0 10px 24px rgba(0,0,0,.45)}
.u142 .u-card.locked:before{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,rgba(26,20,40,.55),rgba(14,10,22,.72));pointer-events:none}
.u142 .u-card.locked .u-art{filter:grayscale(.85) brightness(.62) contrast(1.05) sepia(.25) hue-rotate(200deg)}
.u142 .u-card.locked .u-art:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(20,14,32,.15),rgba(20,14,32,.6) 75%);pointer-events:none}
.u142 .u-card.locked .u-cname,.u142 .u-card.soon .u-cname{color:#D8D0E6;position:relative}
.u142 .u-lock{position:absolute;inset:calc(8px*var(--k)) calc(8px*var(--k)) auto;height:62%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;font-size:calc(14px*var(--k));z-index:2}
.u142 .u-lock>b{padding:2px 10px;border-radius:10px;background:rgba(14,10,22,.62);text-shadow:0 1px 2px #000}
.u142 .u-lock svg{filter:drop-shadow(0 3px 4px rgba(0,0,0,.7))}
.u142 .u-lock .u-rbar{width:80%;flex:none;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.35)}.u142 .u-lock small{opacity:.95;padding:0 8px;border-radius:8px;background:rgba(14,10,22,.55)}
.u142 .u-lock.flash .u-rbar{animation:u-glow .7s}
@keyframes u-glow{0%,100%{box-shadow:inset 0 1px 3px rgba(0,0,0,.7)}40%{box-shadow:0 0 0 3px #FFD45A,0 0 18px #FFC83A}}
.u142 .u-soon{position:absolute;inset:calc(8px*var(--k)) calc(8px*var(--k)) auto;height:62%;display:grid;place-items:center;font:900 calc(26px*var(--k)) "Frank Ruhl Libre","Heebo",serif;color:#D9C8F2;text-shadow:0 0 14px rgba(170,140,240,.7);letter-spacing:2px}
.u142 .u-card .u-dot,.u142 .u-roadbar .u-dot,.u142 .u-rnode .u-dot{top:-6px;left:-6px}
.u142 .u-bottom{position:relative;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:0 16px calc(8px*var(--k));gap:10px}
.u142 .u-hint{font-size:calc(13px*var(--k));text-shadow:0 1px 3px rgba(0,0,0,.8);opacity:.95}
.u142 .u-all{display:flex;align-items:center;gap:8px;padding:0 calc(16px*var(--k));min-height:max(44px,calc(46px*var(--k)));font-size:calc(16px*var(--k))}
.u142 .u-grid4{display:grid;grid-template-columns:1fr 1fr;gap:2px;width:18px;height:18px}.u142 .u-grid4 i{background:#7A5420;border-radius:2px}
.u142 .u-shead{display:flex;align-items:center;gap:calc(12px*var(--k));padding:calc(8px*var(--k)) 16px;position:relative;z-index:5;flex-direction:row-reverse;justify-content:flex-end}
.u142 .u-shead h2{margin:0;font:900 calc(24px*var(--k)) "Frank Ruhl Libre","Heebo",serif;text-shadow:0 2px 0 rgba(0,0,0,.4);display:flex;align-items:center;gap:6px}
.u142 .u-shead small{font-size:calc(12px*var(--k));opacity:.85}
.u142 .u-shead .u-back{margin-right:auto}
.u142 .u-cat,.u142 .u-roadscr,.u142 .u-game{background:linear-gradient(180deg,rgba(40,20,56,.82),rgba(14,8,22,.9))}
.u142 .u-catgrid{flex:1;display:grid;grid-template-columns:repeat(8,1fr);gap:calc(8px*var(--k));padding:0 16px calc(10px*var(--k));min-height:0;align-content:center}
.u142 .u-tile{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;padding:calc(6px*var(--k)) 4px;border-radius:calc(12px*var(--k));min-height:calc(110px*var(--k));text-align:center;background:linear-gradient(180deg,#4A3C5E,#211A2E);border:2px solid rgba(200,180,230,.3);box-shadow:0 4px 10px rgba(0,0,0,.4);animation:u-cardin .3s both;font-size:calc(13px*var(--k));color:#fff}
.u142 .u-tile b{font-size:calc(13px*var(--k));line-height:1.15}.u142 .u-tile small{font-size:calc(11px*var(--k));opacity:.8;display:flex;align-items:center;gap:2px}
.u142 .u-tart{flex:1;width:100%;border-radius:8px;background:linear-gradient(160deg,var(--t1,#555),var(--t2,#222));box-shadow:inset 0 2px 6px rgba(0,0,0,.4)}
.u142 .u-tile.open{border-color:#FFE58A;background:linear-gradient(180deg,#6A4A20,#2A1A08)}
.u142 .u-tile.locked .u-tart{filter:brightness(.25) saturate(0)}
.u142 .u-tile.soon .u-tart{background:repeating-linear-gradient(135deg,#2A2238 0 8px,#231C30 8px 16px)}
.u142 .u-tile.soon{opacity:.85}
.u142 .u-game{background:linear-gradient(180deg,color-mix(in srgb,var(--t2) 55%,#120A1E),#120A1E)}
.u142 .u-game.grow{animation:none}
.u142 .u-grank{display:flex;align-items:center;gap:6px;font-weight:700;font-size:calc(15px*var(--k))}
.u142 .u-grank small{display:flex;align-items:center;gap:3px;font-size:calc(11px*var(--k));opacity:.8;margin-right:6px}
.u142 .u-picks{display:flex;align-items:center;gap:4px;padding:2px 10px;border-radius:10px;background:rgba(0,0,0,.35);font-size:calc(14px*var(--k))}
.u142 .u-gbody{flex:1;display:flex;min-height:0;gap:calc(12px*var(--k));padding:0 16px calc(10px*var(--k))}
.u142 .u-levels{flex:1;display:flex;flex-wrap:wrap;gap:calc(8px*var(--k));align-content:flex-start;overflow-y:auto;padding:4px;min-width:0}
.u142 .u-lv{position:relative;width:calc(62px*var(--k));height:calc(62px*var(--k));border-radius:calc(14px*var(--k));display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(180deg,#FFF6DE,#D9BE88);color:#3A2304;box-shadow:0 4px 0 #7A5A2A,0 6px 10px rgba(0,0,0,.4);font-size:calc(20px*var(--k))}
.u142 .u-lv.done{background:linear-gradient(180deg,#FFF3A0,#F2B02A)}
.u142 .u-lv.endless{background:linear-gradient(180deg,#9AD7FF,#2F6FB5);color:#fff;width:calc(84px*var(--k))}.u142 .u-lv.practice{background:linear-gradient(180deg,#E0E4EA,#8A94A2);color:#22262C}
.u142 .u-lv small{font-size:calc(11px*var(--k));font-weight:800}
.u142 .u-lv.locked{background:linear-gradient(180deg,#5A5064,#2E2838);color:#9A90A8;box-shadow:0 4px 0 #1A1422}
.u142 .u-lv.sel{outline:3px solid #fff;outline-offset:2px;transform:translateY(-3px)}
.u142 .u-nst{display:flex;gap:1px;font-size:calc(11px*var(--k));line-height:1}.u142 .u-nst em{font-style:normal;color:rgba(0,0,0,.25)}.u142 .u-nst em.on{color:#E8A317;text-shadow:0 0 3px #fff}
.u142 .u-nlock{position:absolute;bottom:2px;left:2px}
.u142 .u-side,.u142 .u-otzside{width:calc(300px*var(--k));max-width:46%;flex:none;display:flex;flex-direction:column;gap:calc(6px*var(--k));padding:calc(10px*var(--k)) calc(12px*var(--k));overflow-y:auto}
.u142 .u-sidet{font:900 calc(19px*var(--k)) "Frank Ruhl Libre","Heebo",serif;color:#FFE58A}
.u142 .u-sideg{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.u142 .u-goal{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:9px;background:rgba(255,240,210,.15);font-weight:800;font-size:calc(14px*var(--k))}
.u142 .u-rec{font-size:calc(14px*var(--k))}.u142 .u-rec b{color:#FFE58A}
.u142 .u-goals{display:flex;flex-direction:column;gap:calc(5px*var(--k))}
.u142 .u-gl{position:relative;display:flex;flex-direction:column;padding:calc(5px*var(--k)) 10px;border-radius:10px;border-right:6px solid;background:rgba(255,248,230,.1);font-size:calc(13px*var(--k));line-height:1.3}
.u142 .u-gl b{font-size:calc(15px*var(--k))}
.u142 .u-gl.silver{border-color:#C9D2DE}.u142 .u-gl.silver b{color:#E9EEF4}
.u142 .u-gl.gold{border-color:#FFC83A}.u142 .u-gl.gold b{color:#FFD45A}
.u142 .u-gl.perf{border-color:#FF8A3A;background:linear-gradient(90deg,rgba(255,200,80,.08),rgba(255,140,60,.2))}.u142 .u-gl.perf b{color:#FFB060}
.u142 .u-gl.got i{position:absolute;left:8px;top:50%;transform:translateY(-50%);font-style:normal;color:#9AF07A;font-weight:900;font-size:calc(18px*var(--k))}
.u142 .u-play{margin-top:auto;min-height:max(52px,calc(58px*var(--k)));font-size:calc(26px*var(--k));animation:u-breathe 1.8s ease-in-out infinite}
.u142 .u-play small{font-size:calc(12px*var(--k));display:inline-flex;align-items:center}
@keyframes u-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
.u142 .u-nopick{font-size:calc(13px*var(--k));padding:6px 8px;border-radius:8px;background:rgba(0,0,0,.3);display:flex;gap:6px;align-items:center}
/* the otzar map */
.u142 .u-otzmap{flex:1;display:flex;flex-direction:column;min-width:0;position:relative}
.u142 .u-otzmap{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto 1fr;gap:calc(6px*var(--k)) calc(12px*var(--k))}
.u142 .u-otztabs{grid-column:1;display:flex;gap:8px}
.u142 .u-otztab{display:flex;align-items:center;gap:5px;padding:0 14px;border-radius:12px;background:rgba(0,0,0,.35);border:2px solid rgba(255,230,180,.3);font-weight:800;font-size:calc(14px*var(--k))}
.u142 .u-otztab small{font-size:calc(10px*var(--k));opacity:.8;font-weight:500}
.u142 .u-otztab.on{background:linear-gradient(180deg,#FFF3A0,#F2A81D);color:#3A2304;border-color:#fff}
.u142 .u-otztab.locked{opacity:.75}
.u142 .u-otzpath{grid-column:1;grid-row:2;position:relative;overflow-x:auto;overflow-y:hidden;border-radius:calc(16px*var(--k));background:linear-gradient(180deg,var(--f1),var(--f2) 55%,var(--f3));box-shadow:inset 0 3px 10px rgba(0,0,0,.5);scrollbar-width:thin;min-height:0}
.u142 .u-otzinner{position:relative}
.u142 .u-otzbg{position:absolute;inset:0}
.u142 .u-otzside{grid-column:2;grid-row:1/3;max-width:none}
.u142 .u-node{position:absolute;width:calc(56px*var(--k));height:calc(56px*var(--k));transform:translate(-50%,-50%);border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;
  background:radial-gradient(circle at 35% 30%,#FFFFFF,#F2DDB0 45%,#B88A4A);color:#3A2304;border:3px solid #FFF6DE;box-shadow:0 5px 0 #6A4A1E,0 8px 14px rgba(0,0,0,.45);font-size:calc(20px*var(--k));z-index:2}
.u142 .u-node.done{background:radial-gradient(circle at 35% 30%,#FFFDE0,#FFD45A 45%,#C77A0A)}
.u142 .u-node.gen{border-color:#E9D8B4}
.u142 .u-node.next{animation:u-nodebeat 1.2s ease-in-out infinite}
@keyframes u-nodebeat{0%,100%{box-shadow:0 5px 0 #6A4A1E,0 0 0 0 rgba(255,220,100,.9)}50%{box-shadow:0 5px 0 #6A4A1E,0 0 0 calc(12px*var(--k)) rgba(255,220,100,0)}}
.u142 .u-node.locked{background:radial-gradient(circle at 35% 30%,#9A9088,#5A524A 60%,#3A342E);color:#D9D2C4;border-color:#7A7268}
.u142 .u-node.sel{outline:4px solid #fff;outline-offset:2px;transform:translate(-50%,-50%) scale(1.12);z-index:3}
.u142 .u-node .u-skull{position:absolute;top:-10px;right:-8px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}
.u142 .u-node .u-nst{position:absolute;bottom:-14px;font-size:calc(13px*var(--k))}.u142 .u-node .u-nst em{color:rgba(0,0,0,.35)}
.u142 .u-node .u-nst em.on{color:#FFD45A;text-shadow:0 0 2px #7A4A06,0 0 4px #7A4A06}
.u142 .u-gl.got{padding-left:30px}
/* ── u148 r4 ── a module's perfect goal with big (shayara): at least 16 CSS px, one condition group a line */
.u142 .u-gl.two b{font-size:max(15px,calc(15px*var(--k)))}.u142 .u-gl.two span{white-space:pre-line;font-size:max(16px,calc(16px*var(--k)));font-weight:700;line-height:1.25}
/* the crown road */
.u142 .u-track{flex:1;overflow-x:auto;overflow-y:hidden;position:relative;min-height:0;scrollbar-width:thin}
.u142 .u-tinner{position:relative;height:100%;min-height:calc(220px*var(--k))}
.u142 .u-tline{position:absolute;right:0;left:0;top:50%;height:calc(14px*var(--k));transform:translateY(-50%);background:rgba(0,0,0,.5);border-radius:8px;box-shadow:inset 0 2px 4px rgba(0,0,0,.7)}
.u142 .u-tline i{position:absolute;right:0;top:0;bottom:0;border-radius:8px;background:linear-gradient(180deg,#FFF1A8,#FFC83A 50%,#D88A10);box-shadow:0 0 12px rgba(255,210,80,.9)}
.u142 .u-rfoot{align-self:center;margin:0 16px calc(12px*var(--k));padding:6px 18px;border-radius:14px;background:rgba(20,10,30,.6);border:1px solid rgba(255,214,120,.35);font-size:calc(15px*var(--k));display:flex;align-items:center;gap:6px}
.u142 .u-rfoot b{color:#FFE58A}
.u142 .u-rnode{position:absolute;top:50%;transform:translate(50%,-50%);display:flex;flex-direction:column;align-items:center;gap:4px}
.u142 .u-prize{position:relative;width:calc(74px*var(--k));height:calc(74px*var(--k));border-radius:calc(14px*var(--k));display:grid;place-items:center;background:linear-gradient(180deg,#5A4A6E,#2A2038);border:3px solid rgba(200,180,230,.4);box-shadow:0 5px 0 #140E1E,0 8px 14px rgba(0,0,0,.5);font-size:calc(28px*var(--k));color:#FFE58A;margin-bottom:calc(64px*var(--k))}
.u142 .u-pic b{font-size:calc(12px*var(--k));line-height:1.1;display:block;color:#fff;padding:2px}
.u142 .u-rnode.ready .u-prize{background:linear-gradient(180deg,#FFF3A0,#F2A81D);border-color:#fff;color:#7A4A06;animation:u-beat 1.4s ease-in-out infinite}
.u142 .u-rnode.ready .u-pic b{color:#3A2304}
.u142 .u-rnode.got .u-prize{background:linear-gradient(180deg,#6A8A5A,#2A4A20);border-color:#9AF07A}
.u142 .u-prize.opening{animation:u-shake .5s}
.u142 .u-prize .u-ok{position:absolute;bottom:-6px;left:-6px;width:24px;height:24px;border-radius:50%;background:#3AA02A;color:#fff;font-style:normal;display:grid;place-items:center;font-weight:900;border:2px solid #fff}
.u142 .u-rat{position:absolute;top:calc(50% + 4px);display:flex;align-items:center;gap:2px;font-weight:800;font-size:calc(13px*var(--k))}
.u142 .u-rlab{position:absolute;top:calc(50% + 24px*var(--k));font-size:calc(12px*var(--k));white-space:nowrap;opacity:.9}
.u142 .u-rnode.future{opacity:.75}
.u142 .u-tme{position:absolute;top:calc(50% - 46px*var(--k));transform:translate(50%,-50%);width:44px;height:44px;border-radius:50%;border:3px solid #FFD45A;overflow:hidden;box-shadow:0 0 14px #FFC83A;z-index:3}
.u142 .u-claimed{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);z-index:60;padding:14px 26px;border-radius:16px;background:linear-gradient(180deg,#FFF6DE,#E9D3A2);color:#3A2304;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.5);animation:u-pop .4s}
.u142 .u-claimed b{display:block;font-size:calc(22px*var(--k))}
.u142 .u-cere{z-index:45;display:grid;place-items:center;background:rgba(10,6,16,.78)}
.u142 .u-cbox{display:flex;flex-direction:column;align-items:center;gap:6px;padding:calc(14px*var(--k)) calc(30px*var(--k));text-align:center;animation:u-pop .45s}
.u142 .u-cbox h2{margin:0;display:flex;align-items:center;gap:8px;font:900 calc(26px*var(--k)) "Frank Ruhl Libre","Heebo",serif;color:#FFE58A}
.u142 .u-cbox p{margin:0;font-size:calc(16px*var(--k));display:flex;align-items:center;gap:6px}
.u142 .u-cbox .u-big{font-size:calc(34px*var(--k));color:#FFE58A}
.u142 .u-cbox .u-wait{color:#FFD45A;font-weight:800;animation:u-beat 1.4s infinite}
.u142 .u-cbox .u-play{margin-top:8px;padding:0 40px}
.u142 .u-grower{position:absolute;z-index:30;border-radius:18px;background:linear-gradient(180deg,var(--t1),var(--t2));transition:all .3s cubic-bezier(.3,.9,.3,1)}
.u142 .u-run{position:fixed;inset:0;z-index:9500}
.u142 .u-toast{position:absolute;left:50%;bottom:calc(64px*var(--k));transform:translateX(-50%);z-index:48;padding:8px 18px;border-radius:14px;background:linear-gradient(180deg,#FFF6DE,#E9D3A2);color:#3A2304;font-weight:800;box-shadow:0 8px 20px rgba(0,0,0,.45);animation:u-pop .35s;font-size:calc(15px*var(--k));text-align:center;max-width:90%}
@media (max-height:380px){.u142 .u-catgrid{grid-template-columns:repeat(8,1fr)}.u142 .u-tile{min-height:calc(96px*var(--k))}}
/* ── u142 review round 1 ── the crown-road bar: a bright stone track, the gold fill, the next prize at its end, "עוד N כתרים ל…" */
.u142 .u-roadbar.u-dark{background:linear-gradient(180deg,rgba(122,84,40,.96),rgba(70,44,18,.96));border:2px solid #FFD45A;box-shadow:0 3px 0 #6A3E06,0 6px 14px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,240,200,.45);padding:3px 10px 2px;gap:6px}
.u142 .u-rcrown{display:inline-flex;align-items:center;gap:3px;flex:none}
.u142 .u-roadbar .u-rn{font-size:calc(21px*var(--k));color:#FFF1A8}
.u142 .u-rtrack{flex:1;display:flex;align-items:center;min-width:0;position:relative}
.u142 .u-rbar.u-rbar2{position:relative;height:calc(16px*var(--k));min-height:12px;background:linear-gradient(180deg,#F4E6C6,#C9A86A);border:2px solid #5E3A0E;border-radius:10px;box-shadow:inset 0 2px 3px rgba(94,58,14,.55);overflow:hidden;margin-left:-6px}
.u142 .u-rbar.u-rbar2 i{background:linear-gradient(180deg,#FFF6B8 0%,#FFD43A 40%,#F2A81D 75%,#C77A0A 100%);border-radius:8px 0 0 8px;box-shadow:0 0 8px rgba(255,200,60,.9),inset 0 1px 0 rgba(255,255,255,.8);position:relative;float:right;border-radius:0 8px 8px 0}
.u142 .u-rbar.u-rbar2 em{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:calc(11px*var(--k));color:#3A2304;text-shadow:0 1px 0 rgba(255,255,255,.7);direction:ltr}
.u142 .u-rprize{flex:none;display:grid;place-items:center;width:calc(30px*var(--k));height:calc(30px*var(--k));min-width:26px;min-height:26px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#FFFBEA,#F2DDA8 60%,#C9A86A);border:2px solid #FFD45A;box-shadow:0 0 0 2px #6A3E06,0 0 12px rgba(255,214,90,.85);z-index:1;animation:u-beat 1.8s ease-in-out infinite}
.u142 .u-rprize svg{width:72%;height:72%}
.u142 .u-roadbar small{font-size:calc(12px*var(--k));opacity:1;color:#FFF6DE;text-shadow:0 1px 2px rgba(0,0,0,.8);margin-top:0}
.u142 .u-roadbar small b{color:#FFE58A;font-size:calc(13px*var(--k))}
/* ── u142 review round 1 ── "אתגר היום": an event teaser (drawing, three example tasks, "opens in the next update") */
.u142 .u-card.soon.daily{background:linear-gradient(180deg,#8A62C8,#3E2470);border-color:#E6D2FF;box-shadow:0 calc(6px*var(--k)) 0 rgba(30,10,60,.5),0 10px 24px rgba(0,0,0,.45),0 0 18px rgba(190,150,255,.35),inset 0 2px 0 rgba(255,255,255,.5)}
.u142 .u-card.soon.daily .u-art{filter:none;background:radial-gradient(ellipse at 50% 30%,#6A48A8,#2A1650 80%)}
.u142 .u-card.soon.daily .u-cname{color:#fff}
.u142 .u-daily{position:absolute;inset:0;display:flex;flex-direction:column;align-items:stretch;padding:calc(4px*var(--k)) calc(6px*var(--k)) calc(5px*var(--k));gap:calc(3px*var(--k))}
.u142 .u-dhead{position:relative;flex:1 1 0;min-height:calc(34px*var(--k));display:grid;place-items:center}
.u142 .u-dart{width:100%;height:100%;max-height:100%}
.u142 .u-drays{transform-origin:100px 56px;animation:u-drays 18s linear infinite}
@keyframes u-drays{to{transform:rotate(360deg)}}
.u142 .u-dconf{animation:u-dconf 3.2s ease-in-out infinite}
@keyframes u-dconf{50%{transform:translateY(-3px)}}
.u142 .u-dribbon{position:absolute;top:calc(2px*var(--k));right:calc(2px*var(--k));padding:1px 8px;border-radius:8px;background:linear-gradient(180deg,#FFF3A0,#F2A81D);color:#3A2304;font-weight:900;font-size:calc(11px*var(--k));box-shadow:0 2px 4px rgba(0,0,0,.4);transform:rotate(-4deg)}
.u142 .u-dtasks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:calc(3px*var(--k))}
.u142 .u-dtasks li{display:flex;align-items:center;gap:6px;padding:calc(2px*var(--k)) 6px;border-radius:9px;background:linear-gradient(180deg,rgba(255,250,236,.95),rgba(233,216,180,.95));color:#2A1A08;font-weight:800;font-size:calc(12px*var(--k));line-height:1.2;box-shadow:0 2px 0 rgba(40,20,70,.55)}
.u142 .u-dtasks li i{flex:none;display:grid;place-items:center;width:calc(18px*var(--k));height:calc(18px*var(--k));border-radius:6px;font-style:normal;font-size:calc(12px*var(--k));color:#fff;background:#7A6A52}
.u142 .u-dtasks li.t-chafira i{background:#9A5E2A}.u142 .u-dtasks li.t-chevel i{background:#2F6FB5}
/* ── u142 review round 1 ── otzar: chapter progress on the tabs, the journey markers, the star table */
.u142 .u-otztab{flex-direction:column;justify-content:center;align-items:stretch;gap:1px;padding:3px 12px;min-height:max(44px,calc(46px*var(--k)))}
.u142 .u-otztab .u-otn{text-align:center}
.u142 .u-otp{display:flex;flex-direction:column;align-items:center;gap:2px}
.u142 .u-otp small{font-size:calc(11px*var(--k));font-weight:800;opacity:1;white-space:nowrap}.u142 .u-otp em{font-style:normal;color:#FFD45A;text-shadow:0 0 2px #7A4A06}
.u142 .u-otztab.on .u-otp em{color:#B5650A;text-shadow:none}
.u142 .u-otbar{display:block;width:100%;height:5px;border-radius:3px;background:rgba(0,0,0,.4);overflow:hidden}.u142 .u-otbar i{display:block;height:100%;background:linear-gradient(90deg,#FFF1A8,#FFC83A);border-radius:3px;margin-right:0;margin-left:auto}
.u142 .u-otztab.on .u-otbar{background:rgba(90,50,0,.35)}.u142 .u-otztab.on .u-otbar i{background:linear-gradient(90deg,#7A4A06,#B5650A)}
.u142 .u-here{position:absolute;z-index:4;transform:translate(-50%,calc(-100% - 30px*var(--k)));display:flex;flex-direction:column;align-items:center;pointer-events:none;animation:u-herebob 1.4s ease-in-out infinite}
.u142 .u-here .u-hav{display:grid;place-items:center;width:calc(34px*var(--k));height:calc(34px*var(--k));border-radius:50%;border:3px solid #fff;background:#C77A0A;overflow:hidden;box-shadow:0 3px 6px rgba(0,0,0,.5)}
.u142 .u-here .u-hav svg{width:100%;height:100%}
.u142 .u-here small{margin-top:1px;padding:0 6px;border-radius:7px;background:#fff;color:#3A2304;font-weight:900;font-size:calc(10px*var(--k));white-space:nowrap;box-shadow:0 2px 3px rgba(0,0,0,.4)}
@keyframes u-herebob{50%{transform:translate(-50%,calc(-100% - 36px*var(--k)))}}
.u142 .u-mflag,.u142 .u-mchest{position:absolute;z-index:2;transform:translate(-50%,calc(26px*var(--k)));display:flex;flex-direction:column;align-items:center;pointer-events:none}
.u142 .u-mflag i{display:block;width:calc(22px*var(--k));height:calc(16px*var(--k));background:linear-gradient(180deg,#8FD0FF,#2F6FB5);clip-path:polygon(0 0,100% 0,78% 50%,100% 100%,0 100%);border-left:3px solid #5A3A18}
.u142 .u-mflag small,.u142 .u-mchest small{padding:0 6px;border-radius:7px;background:rgba(20,10,4,.72);color:#FFF1C8;font-weight:800;font-size:calc(10px*var(--k));white-space:nowrap}
.u142 .u-mflag.got i{background:linear-gradient(180deg,#FFF1A8,#F2A81D)}
.u142 .u-mchest svg{filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}.u142 .u-mchest.got svg{filter:drop-shadow(0 0 6px #FFD45A)}
.u142 .u-sttl{font-weight:900;font-size:calc(13px*var(--k));color:#FFE58A;margin-top:2px}
.u142 .u-stars3{display:flex;flex-direction:column;gap:calc(4px*var(--k))}
.u142 .u-srow{position:relative;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:8px;align-items:center;padding:calc(4px*var(--k)) 10px;border-radius:10px;background:rgba(255,248,230,.1);border-right:5px solid #C9D2DE}
.u142 .u-srow.s2{border-color:#FFC83A}.u142 .u-srow.s3{border-color:#FF8A3A;background:linear-gradient(90deg,rgba(255,200,80,.08),rgba(255,140,60,.2))}
.u142 .u-sst{display:flex;flex-direction:row;align-items:center;gap:1px;line-height:1;font-size:calc(16px*var(--k));min-width:calc(46px*var(--k))}
.u142 .u-srow .u-sreq{grid-column:1/3}
.u142 .u-sst em{font-style:normal;color:#FFD45A;text-shadow:0 0 2px #7A4A06,0 0 4px #7A4A06}.u142 .u-sst em.off{display:none}
.u142 .u-srow .u-shead{font-size:calc(13px*var(--k));color:#E9EEF4}.u142 .u-srow.s2 .u-shead{color:#FFD45A}.u142 .u-srow.s3 .u-shead{color:#FFB060}
.u142 .u-sreq{display:flex;flex-wrap:wrap;align-items:center;gap:4px;font-size:calc(13px*var(--k));font-weight:700}
.u142 .u-sreq b{font-size:calc(17px*var(--k));color:#FFF1A8}
.u142 .u-sgoal{display:inline-flex;align-items:center;gap:3px;padding:0 6px;border-radius:8px;background:rgba(255,240,210,.16);font-weight:800}
.u142 .u-smv{opacity:.9}.u142 .u-sgoal2{opacity:.75;font-weight:600}
.u142 .u-srow.got{padding-left:28px}.u142 .u-srow i{position:absolute;left:8px;top:50%;transform:translateY(-50%);font-style:normal;color:#9AF07A;font-weight:900;font-size:calc(17px*var(--k))}
.u142 .u-dsoon{align-self:center;padding:1px 10px;border-radius:10px;background:rgba(20,8,40,.7);border:1px solid rgba(230,210,255,.55);color:#F2E6FF;font-weight:800;font-size:calc(12px*var(--k));text-align:center}
/* ── u143 review 1 (H1) ── the cards' bottom texts never under 13 CSS px (at 640×360 --k is 0.76): the letters keep their size, the
   art area (flex:1) gives the room; (H2) a played game's last achievement in one line; (H3) the next game on the crown road */
.u142 .u-cname{font-size:max(16px,calc(19px*var(--k)))}
.u142 .u-crank{font-size:max(13px,calc(14px*var(--k)))}
.u142 .u-crank .u-badge,.u142 .u-crank svg{flex:none}
.u142 .u-atara{font-size:max(13px,calc(11px*var(--k)))}
.u142 .u-tag{font-size:max(13px,calc(12px*var(--k)))}
.u142 .u-lock{font-size:max(13px,calc(14px*var(--k)))}
.u142 .u-lock small{font-size:max(13px,calc(12px*var(--k)))}
.u142 .u-soon{font-size:max(20px,calc(26px*var(--k)))}
.u142 .u-clast{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:calc(-2px*var(--k));font-size:max(13px,calc(14px*var(--k)));font-weight:800;color:#FFF6DE;text-shadow:0 1px 2px rgba(0,0,0,.65);white-space:nowrap;line-height:1.15}
.u142 .u-clast span{padding:0 7px;border-radius:8px;background:rgba(20,10,0,.32)}
.u142 .u-clast em{font-style:normal;color:#FFD45A;letter-spacing:1px;text-shadow:0 0 4px rgba(255,200,60,.8),0 1px 1px #7A4A06}.u142 .u-clast em i{font-style:normal;color:rgba(255,255,255,.35);text-shadow:none}
.u142 .u-clast b{color:#FFF1A8}
.u142 .u-roadbar small{font-size:max(13px,calc(12px*var(--k)))}.u142 .u-roadbar small b{font-size:max(13px,calc(13px*var(--k)))}
.u142 .u-roadbar small.u-rnext{display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap}
.u142 .u-rgic{display:inline-grid;place-items:center;width:max(18px,calc(20px*var(--k)));height:max(18px,calc(20px*var(--k)));border-radius:6px;font-style:normal;font-weight:900;font-size:max(12px,calc(13px*var(--k)));color:#2A1A08;background:linear-gradient(180deg,var(--t1),var(--t2));box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 1px 2px rgba(0,0,0,.5);flex:none}
/* ── u153 r1 ── (ChatGPT 8.8, hall) the catalog: bigger names (≥ 15 CSS px at 640×360) and lock lines (≥ 12), the game's sign on its
   colours; open / new / locked told apart by the tile itself, not by a small text */
.u142 .u-catgrid{gap:calc(8px*var(--k)) max(5px,calc(8px*var(--k)));padding:0 max(10px,calc(16px*var(--k))) calc(10px*var(--k))}
.u142 .u-tile{position:relative;justify-content:flex-start;gap:max(3px,calc(4px*var(--k)));padding:max(5px,calc(6px*var(--k))) 3px max(6px,calc(7px*var(--k)));min-height:calc(132px*var(--k))}
.u142 .u-tile .u-tart{display:grid;place-items:center;position:relative;width:100%;flex:1 1 auto;min-height:max(40px,calc(52px*var(--k)));border-radius:max(8px,calc(10px*var(--k)));background:linear-gradient(180deg,var(--t1),var(--t2));box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -3px 6px rgba(0,0,0,.25)}
.u142 .u-tile .u-tic{font-style:normal;font-weight:900;font-size:max(24px,calc(30px*var(--k)));line-height:1;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.35),0 0 8px rgba(0,0,0,.25)}
.u142 .u-tile b{font:900 max(15px,calc(17px*var(--k)))/1.1 "Frank Ruhl Libre","Heebo",serif;text-shadow:0 1px 2px rgba(0,0,0,.6);overflow-wrap:anywhere}
.u142 .u-tile small{font-size:max(12px,calc(13px*var(--k)));font-weight:800;opacity:1;line-height:1.15;justify-content:center;flex-wrap:wrap;color:#FFF1C8}
.u142 .u-tile.open{border:2px solid #FFE58A;background:linear-gradient(180deg,#7A5424,#2A1A08);box-shadow:0 4px 0 #3A2408,0 6px 12px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,240,200,.5)}
.u142 .u-tile.locked{background:linear-gradient(180deg,#2E2838,#17121E);border:2px solid rgba(150,140,170,.35);box-shadow:0 3px 8px rgba(0,0,0,.5)}
.u142 .u-tile.locked .u-tart{filter:grayscale(1) brightness(.42) contrast(1.1)}
.u142 .u-tile.locked b{color:#B9B0C8}.u142 .u-tile.locked small{color:#D8D0E6}
.u142 .u-tlock{position:absolute;inset:0;margin:auto;display:grid;place-items:center;width:max(30px,calc(36px*var(--k)));height:max(30px,calc(36px*var(--k)));border-radius:50%;background:radial-gradient(circle at 40% 35%,#5A5068,#1E1828);border:2px solid #D8D0E6;box-shadow:0 2px 6px rgba(0,0,0,.7);filter:none}
.u142 .u-tile.locked .u-tart .u-tic{opacity:.5}
.u142 .u-tile.soon .u-tart{background:repeating-linear-gradient(135deg,#2A2238 0 8px,#231C30 8px 16px)}
.u142 .u-tile.soon b{color:#C9BFDA}.u142 .u-tile.soon small{color:#A89EBC}
.u142 .u-tile.fresh{border-color:#B8FF8A;animation:u-cardin .3s both,u-freshglow 1.6s ease-in-out .3s infinite}
@keyframes u-freshglow{0%,100%{box-shadow:0 4px 0 #3A2408,0 0 0 0 rgba(160,255,110,.0),0 0 10px rgba(160,255,110,.55)}50%{box-shadow:0 4px 0 #3A2408,0 0 0 3px rgba(160,255,110,.55),0 0 22px rgba(160,255,110,.9)}}
.u142 .u-cat .u-shead small{font-size:max(12px,calc(13px*var(--k)));opacity:.95}
.u142 .u-tnew{position:absolute;top:-7px;left:-5px;z-index:2;padding:1px 8px;border-radius:9px;background:linear-gradient(180deg,#C8FF9A,#3AA02A);color:#fff;font-weight:900;font-size:max(12px,calc(13px*var(--k)));text-shadow:0 1px 1px rgba(0,60,0,.6);box-shadow:0 2px 5px rgba(0,0,0,.5),0 0 10px rgba(160,255,110,.8);transform:rotate(-8deg)}
@media (max-height:380px){.u142 .u-tile{min-height:calc(128px*var(--k))}}
/* (a phone held sideways: the play button always stands whole at the panel's foot, the star rows on one line) */
@media (max-height:420px){.u142 .u-side .u-play,.u142 .u-otzside .u-play{position:sticky;bottom:0;flex:none;z-index:1}.u142 .u-otzside .u-sttl{display:none}.u142 .u-otzside .u-srow{padding-top:1px;padding-bottom:1px;min-height:0;row-gap:0;grid-template-columns:auto auto 1fr;grid-template-rows:auto;font-size:13px}.u142 .u-otzside .u-srow .u-sreq{grid-column:3;white-space:nowrap}.u142 .u-otzside .u-sgoal2{display:none}.u142 .u-otzside .u-sst em{font-size:13px}.u142 .u-otzside .u-play{min-height:48px}}   /* (bodkim 22: the button hid the three-star goal) */
/* ── u153 r1 ── the hall's cards: a new game glows and its ribbon is big; a locked card's lock in a round badge */
.u142 .u-card.fresh{border-color:#C8FF9A;animation:u-cardin .36s cubic-bezier(.2,1.3,.4,1) both,u-freshcard 1.8s ease-in-out .4s infinite}
@keyframes u-freshcard{0%,100%{box-shadow:0 calc(6px*var(--k)) 0 rgba(0,0,0,.35),0 10px 24px rgba(0,0,0,.45),0 0 8px rgba(160,255,110,.45),inset 0 2px 0 rgba(255,255,255,.6)}50%{box-shadow:0 calc(6px*var(--k)) 0 rgba(0,0,0,.35),0 10px 24px rgba(0,0,0,.45),0 0 0 3px rgba(160,255,110,.6),0 0 26px rgba(160,255,110,.85),inset 0 2px 0 rgba(255,255,255,.6)}}
.u142 .u-card.fresh .u-tag.new{font-size:max(15px,calc(17px*var(--k)));padding:3px 14px;background:linear-gradient(180deg,#D8FFB0,#4CC23A 55%,#2A8A1E);box-shadow:0 3px 6px rgba(0,0,0,.45),0 0 14px rgba(170,255,120,.9);animation:u-beat 1.6s ease-in-out infinite}
.u142 .u-lockb{display:grid;place-items:center;width:max(44px,calc(54px*var(--k)));height:max(44px,calc(54px*var(--k)));border-radius:50%;background:radial-gradient(circle at 40% 35%,#5A5068,#1E1828);border:3px solid #E6DEF2;box-shadow:0 3px 8px rgba(0,0,0,.7)}
.u142 .u-lock>b{font-size:max(14px,calc(15px*var(--k)))}
`;
  document.head.appendChild(s);
}
