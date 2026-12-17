/* ── m147 גל 1–2 ── midrash/hub.js — בית המדרש, the screen (spec §8): three tabs.
 *   משחק   : "אתגר מומלץ" (two taps from home to a game, §1), the 12 groups with their four mastery dots, "אתגר מעורב" (reviews,
 *            from rank 2), "אזור מתקדם" (always visible: the three combined tests; a locked card says what is missing)
 *   לימוד   : the book in 12 sections; an entry = two lines, the source, "מה המקור מוכיח" on a tap, "לתרגול"
 *   הישגים  : the rank shield, the bar to the next rank in plain words, 12 mastery meters, "ממונה על…" badges; "הממונה קורא לך"
 * The hub only draws and calls back: o.play(game, g, l, extra), o.review(), o.memune(n), o.close().
 * ──────────────────────────────────────────────────────────────────────────── */
import * as M from './model.js';
import * as D from './data.js';
import * as RK from './ranks.js';
import { el, btn, esc, rankBadge, LOCK } from '../ulam/kit.js';

const ST_COL = { none: '#D8CBB0', intro: '#F2B620', baki1: 'linear-gradient(90deg,#5ABF6A 50%,#E8F6EA 50%)', baki: '#5ABF6A', shalet: '#2E8BD8', closed: '#00000014' };
const ST_LEG = { none: 'טרם נלמד', intro: 'בהיכרות', baki1: 'בקיא במשחק אחד', baki: 'בקיא', shalet: 'שולט', closed: 'בקרוב' };
/** round-1 review: the four dots explained (both tools): one row, under the grid, the sheet and the meters */
const legend = (cls = '') => el('div', 'mx-legend ' + cls, Object.keys(ST_LEG).map((s) => `<span><i style="background:${ST_COL[s]}"></i>${ST_LEG[s]}</span>`).join(''));
const ICON = {
  1: '<rect x="8" y="10" width="48" height="44" rx="3" fill="#F2E6C8" stroke="#7A5A30" stroke-width="2.5"/><rect x="14" y="22" width="26" height="20" fill="#FFF9EC" stroke="#7A5A30" stroke-width="2"/><rect x="40" y="26" width="10" height="12" fill="#E2D2A8" stroke="#7A5A30" stroke-width="1.5"/><rect x="17" y="27" width="10" height="10" fill="#C9A860"/>',
  2: '<path d="M12 50h40V26H12z" fill="#F4F1EA" stroke="#6A5A40" stroke-width="2.5"/><path d="M12 26l-3-6h6zM52 26l3-6h-6z" fill="#F4F1EA" stroke="#6A5A40" stroke-width="2"/><path d="M12 38h40" stroke="#C8321E" stroke-width="2.5"/><path d="M27 26c0-6 5-8 5-14 2 4 6 7 5 14z" fill="#FFB020" stroke="#C86A10" stroke-width="1.5"/>',
  3: '<path d="M20 12h24l10 12-8 4v24H18V28l-8-4z" fill="#FFFDF4" stroke="#7A5A30" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 40h28" stroke="#2F6FB5" stroke-width="4"/>',
  4: '<ellipse cx="30" cy="36" rx="18" ry="12" fill="#FFFDF4" stroke="#7A5A30" stroke-width="2.5"/><ellipse cx="12" cy="31" rx="7" ry="6" fill="#3A2A1A"/><path d="M22 47v9M38 47v9" stroke="#3A2A1A" stroke-width="3.5" stroke-linecap="round"/>',
  5: '<path d="M32 8c6 10 14 15 14 27a14 14 0 0 1-28 0c0-8 5-11 7-18 3 5 5 7 7 9z" fill="#FFB020" stroke="#C86A10" stroke-width="2.5"/>',
  6: '<path d="M10 46L42 14l6 6-32 32z" fill="#DDE3EA" stroke="#5A6470" stroke-width="2.5"/><path d="M8 52l6-6" stroke="#7A4A20" stroke-width="5" stroke-linecap="round"/>',
  7: '<circle cx="32" cy="32" r="22" fill="#FFF9EC" stroke="#7A5A30" stroke-width="2.5"/><path d="M32 14l6 18-6 18-6-18z" fill="#C8321E"/><circle cx="32" cy="32" r="3" fill="#3A2A1A"/>',
  8: '<rect x="10" y="38" width="44" height="8" rx="2" fill="#E0A848" stroke="#7A5A30" stroke-width="2"/><path d="M16 38c0-8 6-12 16-12s16 4 16 12z" fill="#F2C878" stroke="#A8702A" stroke-width="2"/>',
  9: '<circle cx="32" cy="34" r="11" fill="#FFD45A" stroke="#C88A10" stroke-width="2.5"/><path d="M32 12v8M32 48v8M10 34h8M46 34h8M16 18l6 6M42 44l6 6M48 18l-6 6M22 44l-6 6" stroke="#C88A10" stroke-width="3" stroke-linecap="round"/>',
  10: '<path d="M18 46h28l-4 10H22z" fill="#E0A848" stroke="#7A5A30" stroke-width="2"/><path d="M26 42c-6-8 6-10 0-20M34 42c-6-8 6-10 0-22M40 42c-4-6 4-8 0-14" stroke="#9A8AB0" stroke-width="3" fill="none" stroke-linecap="round"/>',
  11: '<rect x="10" y="14" width="44" height="40" rx="4" fill="#FFF9EC" stroke="#7A5A30" stroke-width="2.5"/><path d="M10 24h44" stroke="#C8321E" stroke-width="4"/><circle cx="24" cy="36" r="3" fill="#7A5A30"/><circle cx="34" cy="36" r="3" fill="#7A5A30"/><circle cx="44" cy="46" r="3" fill="#C8321E"/>',
  12: '<circle cx="22" cy="24" r="7" fill="#E8B88A" stroke="#7A5A30" stroke-width="2"/><circle cx="42" cy="24" r="7" fill="#E8B88A" stroke="#7A5A30" stroke-width="2"/><path d="M10 52c0-10 6-16 12-16s12 6 12 16zM30 52c0-10 6-16 12-16s12 6 12 16z" fill="#FFFDF4" stroke="#7A5A30" stroke-width="2"/><path d="M15 20c0-8 14-8 14 0M35 20c0-8 14-8 14 0" fill="#fff" stroke="#D9D0BC" stroke-width="1.5"/>',
};
export const gicon = (g, s = 40) => `<svg class="mx-gi" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">${ICON[g] || ''}</svg>`;
const GAME_ICON = {
  shemot: '<rect x="6" y="14" width="22" height="16" rx="3" fill="#FFF6DE" stroke="#7A5A30" stroke-width="2"/><rect x="36" y="34" width="22" height="16" rx="3" fill="#FFF6DE" stroke="#7A5A30" stroke-width="2"/><path d="M28 22c8 0 8 20 8 20" stroke="#E08A10" stroke-width="3" fill="none" stroke-dasharray="4 3"/>',
  mapa: '<path d="M6 14l16-6 20 6 16-6v42l-16 6-20-6-16 6z" fill="#F2E6C8" stroke="#7A5A30" stroke-width="2"/><circle cx="34" cy="30" r="6" fill="#FFD45A" stroke="#C77A0A" stroke-width="2"/>',
  seder: '<rect x="4" y="22" width="14" height="20" rx="2" fill="#FFF6DE" stroke="#7A5A30" stroke-width="2"/><rect x="25" y="22" width="14" height="20" rx="2" fill="#FFF6DE" stroke="#7A5A30" stroke-width="2"/><rect x="46" y="22" width="14" height="20" rx="2" fill="#FFD45A" stroke="#C77A0A" stroke-width="2"/>',
  shearim: '<path d="M6 56V26a10 10 0 0 1 20 0v30zM38 56V26a10 10 0 0 1 20 0v30z" fill="#EDE3CF" stroke="#7A5A30" stroke-width="2.5"/><path d="M11 56V28a5 5 0 0 1 10 0v28zM43 56V28a5 5 0 0 1 10 0v28z" fill="#5A3E22"/><circle cx="48" cy="44" r="5" fill="#FFD45A" stroke="#C77A0A" stroke-width="2"/>',
  midot: '<rect x="8" y="40" width="14" height="14" rx="2" fill="#F7D58A" stroke="#8A5A20" stroke-width="2"/><rect x="25" y="12" width="12" height="42" rx="2" fill="#F7D58A" stroke="#8A5A20" stroke-width="2"/><path d="M25 22h12M25 32h12M25 42h12" stroke="#8A5A20" stroke-width="1.5"/><path d="M48 54V12M44 16l4-5 4 5M44 50l4 5 4-5" stroke="#2E8B57" stroke-width="3" fill="none"/>',
  bodek: '<ellipse cx="27" cy="36" rx="17" ry="12" fill="#FFFDF4" stroke="#7A5A30" stroke-width="2.5"/><ellipse cx="9" cy="33" rx="6" ry="5" fill="#3A2A1A"/><circle cx="46" cy="22" r="10" fill="#BFE3FF88" stroke="#8A5208" stroke-width="4"/><path d="M53 29l8 8" stroke="#8A5208" stroke-width="6" stroke-linecap="round"/>',
};
const gameIcon = (k, s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">${GAME_ICON[k] || ''}</svg>`;

let TAB = 'play';
try { TAB = localStorage.getItem('m147w-tab') || 'play'; } catch (e) { /* */ }

export function draw(R, m, o) {
  R.innerHTML = '';
  const call = RK.calling(m);
  const rk = RK.RANKS[m.rank] || null;
  const h = el('div', 'mx');
  h.innerHTML = `<div class="mx-top"><h2>בית המדרש</h2><div class="mx-rank">${rankBadge(Math.min(4, Math.max(0, (m.rank | 0) - 1)), 30, (m.rank | 0) >= 9 ? 1 : 0)}<span>${rk ? esc(rk.he) : 'עוד אין דרגה'}</span></div><div class="mx-purse"></div></div>
    <div class="mx-tabs"></div><div class="mx-body"></div>`;
  R.appendChild(h);
  h.querySelector('.mx-top').appendChild(btn('mx-x', '✕', o.close, { sfx: o.sfx, label: 'יציאה' }));
  try { o.purseBar(h.querySelector('.mx-purse')); } catch (e) { /* */ }
  const tabs = h.querySelector('.mx-tabs');
  for (const [k, he] of [['play', 'משחק'], ['learn', 'לימוד'], ['ach', 'הישגים']]) {
    const b = btn('mx-tab' + (TAB === k ? ' on' : ''), he + (k === 'ach' && call ? '<i class="mx-call">!</i>' : ''), () => { TAB = k; try { localStorage.setItem('m147w-tab', k); } catch (e) { /* */ } draw(R, m, o); }, { sfx: o.sfx });
    b.dataset.tab = k; tabs.appendChild(b);
  }
  if (call) tabs.appendChild(btn('mx-callbar', `${call.blocked ? 'הממונה ממתין לך מחר' : 'הממונה קורא לך'} · ${call.prep ? 'מבחן מעבר' : esc(RK.RANKS[call.n].he)}`, () => { if (!call.blocked) o.memune(call.n); }, { sfx: o.sfx }));
  const body = h.querySelector('.mx-body');
  if (TAB === 'learn') learn(body, m, o);
  else if (TAB === 'ach') ach(body, m, o, call);
  else play(body, m, o);
}

function play(body, m, o) {
  body.className = 'mx-body mx-play';
  const rec = D.recommended(m);
  const side = el('div', 'mx-side');
  const rc = el('div', 'mx-rec');
  if (rec) {
    rc.innerHTML = `<small>אתגר מומלץ</small><div class="mx-rech">${gicon(rec.g, 46)}<div><b>${esc(D.GROUP_HE[rec.g])}</b><span>רמה ${rec.l}: ${esc(D.LEVEL_HE[rec.l])} · ${esc(M.stateHe(M.level(m, rec.g, rec.l)))}</span></div></div>`;
    rc.appendChild(btn('mx-go', `${gameIcon(rec.game, 30)}<span>שחק: ${esc(D.GAME_HE[rec.game])}</span>`, () => o.play(rec.game, rec.g, rec.l), { sfx: o.sfx, id: 'rec' }));
  } else rc.innerHTML = '<small>אתגר מומלץ</small><b>כל הרמות הפתוחות ״בקיא״! עוד רמות ומשחקים בקרוב.</b>';
  side.appendChild(rc);
  const due = D.dueCount(m);
  const mix = btn('mx-mix' + (m.rank >= 2 ? '' : ' lock'), m.rank >= 2 ? `<b>אתגר מעורב</b><span>${due ? due + ' לחזרה היום' : 'אין חזרות היום'}</span>` : `${LOCK(20)}<b>אתגר מעורב</b><span>נפתח בדרגה 2, פרח כהונה</span>`, () => { if (m.rank >= 2 && due) o.review(); }, { sfx: o.sfx, id: 'mix' });
  side.appendChild(mix);
  body.appendChild(side);
  const main = el('div', 'mx-main');
  const grid = el('div', 'mx-grid');
  for (let g = 1; g <= 12; g++) {
    const live = D.WAVE.includes(g) && D.liveGroups().includes(g);
    const dots = live ? D.dots(m, g) : ['closed', 'closed', 'closed', 'closed'];
    const t = btn('mx-g' + (live ? '' : ' off'), `${gicon(g, 28)}<div class="mx-gt"><b>${esc(D.GROUP_HE[g])}</b><span class="mx-dots">${dots.map((s) => `<i style="background:${ST_COL[s]}"></i>`).join('')}</span></div>${live ? '' : '<em>בקרוב</em>'}`, () => live && sheet(body.parentNode, m, o, g), { sfx: o.sfx });
    t.dataset.g = g; grid.appendChild(t);
  }
  main.appendChild(grid);
  main.appendChild(el('h4', 'mx-h4', 'אזור מתקדם: מבחנים משולבים'));
  const adv = el('div', 'mx-adv');
  // wave 2 (spec §7): a combined test opens when every group in it is "בקיא" at level 2, at any rank; a group whose content comes in a
  // later wave is named, and the test opens on the groups that are here (like the rank-3 passage test of wave 1)
  for (const t of D.COMBOS) {
    const st = D.comboState(m, t.id);
    const best = (m.tests && m.tests[t.id]) || null;
    const sub = st.open && st.practice ? `תרגול מוקדם · חסר עוד: ${esc(st.waitAll.map((g) => D.GROUP_HE[g]).join(', '))} · לא נספר לדרגה${best && best.pBest ? ` · הטוב ביותר ${best.pBest} מתוך ${best.of}` : ''}` : st.open ? (best && best.passed != null || best && best.best ? `הטוב ביותר: ${best.best} מתוך ${best.of}${best.passed != null ? ' · עבר ✓' : ''}` : 'פתוח: תיק עבודה במקדש') : st.wait && !st.miss.length ? `בקרוב: ${esc(st.wait.map((g) => D.GROUP_HE[g]).join(', '))}` : `חסר: רמה 2 ״בקיא״ ב${st.miss.length === 1 ? esc(D.GROUP_HE[st.miss[0]]) : '-' + st.miss.length + ' קבוצות'}`;
    adv.appendChild(btn('mx-a' + (st.open ? '' : ' lock'), `<b>${st.open ? '' : LOCK(14) + ' '}${esc(t.he)}</b><span>${sub}</span>`, () => { if (st.open) o.play(t.game, 0, 0); }, { sfx: o.sfx, id: 'combo-' + t.id, label: st.open ? t.he : `${t.he}: ${sub}` }));
  }
  // wave 3 (spec §3.2, §11): "איפה אני" — מפת העזרה רמה 4 (GeoGuessr), from rank 8; three modes like GeoGuessr's
  {
    const on = (m.rank | 0) >= 8 || globalThis.__M147_ALL === true, best = (m.tests && m.tests.eifo) || {};
    const MODES = [['move', 'מותר לזוז'], ['look', 'רק לסובב'], ['frozen', 'תמונה קפואה']];
    const e = el('div', 'mx-a mx-eifo' + (on ? '' : ' lock'), `<b>${on ? '' : LOCK(14) + ' '}איפה אני</b><span>${on ? 'עומדים בעזרה ומסמנים על המפה איפה' : 'נפתח בדרגה 8, קתיקול'}</span>`);
    if (on) { const r = el('div', 'mx-emodes'); for (const [k, he] of MODES) r.appendChild(btn('mx-em', `${esc(he)}${best[k] != null ? `<small>שיא ${best[k]}/5</small>` : ''}`, () => o.eifo(k), { sfx: o.sfx, id: 'eifo-' + k })); e.appendChild(r); }
    adv.appendChild(e);
  }
  // ── s173 ── "היכן הארון?" (sod spec §12, §14.2): opens when part 3 of the secret is solved (the bow), no rank needed
  if (o.sod) {
    let sd = null; try { sd = o.sod(); } catch (er) { /* */ }
    const on = !!(sd && sd.bowed) || globalThis.__M147_ALL === true, n = sd && sd.match ? sd.match.filter(Boolean).length : 0;
    // spec §5: no sign before the bow — a locked tile would be one; the tile appears only when it opens
    if (on) adv.appendChild(btn('mx-a mx-aron', `<b>היכן הארון?</b><span>${n === 3 ? 'שלוש המסורות במקומן · ארבעת הגנוזים על המדף' : `שלוש מסורות, שלושה מקורות · ${n} מתוך 3`}</span>`, () => o.aron(), { sfx: o.sfx, id: 'aron', label: 'היכן הארון?' }));
  }
  main.appendChild(adv);
  body.appendChild(main);
}

/** the group sheet: its four levels, each with its state and the games that can play it (spec §8: "נגיעה בקבוצה = 4 רמות") */
function sheet(host, m, o, g) {
  const w = el('div', 'mx-sheet');
  const card = el('div', 'mx-scard');
  card.innerHTML = `<div class="mx-sh">${gicon(g, 40)}<b>${esc(D.GROUP_HE[g])}</b></div>`;
  card.querySelector('.mx-sh').appendChild(btn('mx-x dark', '✕', () => w.remove(), { sfx: o.sfx, label: 'סגירה' }));
  for (let l = 1; l <= 4; l++) {
    const row = el('div', 'mx-lv');
    const s0 = D.levelOpen(m, g, l);
    const games = D.gamesOf(m, g, l), open = s0.open;
    const why = s0.why === 'wave' ? 'בקרוב: התוכן והמשחקים שלה מגיעים בגל הבא' : s0.why === 'prev' ? `נפתחת ב״בקיא״ ברמה ${l - 1}` : '';
    const lv = M.level(m, g, l), st = lv.st;
    row.innerHTML = `<div class="mx-lvh"><b>רמה ${l}</b><span>${esc(D.LEVEL_HE[l])}</span><i style="background:${ST_COL[open ? (st === 'baki' && lv.one ? 'baki1' : st) : 'closed']}"></i><small>${open ? esc(M.stateHe(lv)) : ''}</small></div>`;
    const bx = el('div', 'mx-lvg');
    if (open && games.length) for (const k of games) bx.appendChild(btn('mx-gb', `${GAME_ICON[k] ? gameIcon(k, 24) : ''}<span>${esc(D.GAME_HE[k])}</span>`, () => { w.remove(); o.play(k, g, l); }, { sfx: o.sfx, id: `${k}-${g}-${l}` }));
    else bx.innerHTML = `<span class="mx-why">${LOCK(16)} ${esc(why)}</span>`;
    if (open && g === 4 && l >= 3 && !games.includes('bodek')) bx.appendChild(el('span', 'mx-why', `${LOCK(16)} בודק המומים ברמה ${l}: נפתח בדרגה 5, ראש משמר`));
    if (open && games.length === 1) bx.appendChild(el('span', 'mx-solo', 'בינתיים משחק אחד לרמה הזאת: שני סיבובים טובים = ״בקיא במשחק אחד״. כשיגיע המשחק השני, סיבוב טוב בו משלים ל״בקיא״.'));
    row.appendChild(bx); card.appendChild(row);
  }
  card.appendChild(legend('dark'));
  w.appendChild(card);
  w.addEventListener('click', (e) => { if (e.target === w) w.remove(); });
  host.appendChild(w);
}

let LG = 1;
function learn(body, m, o) {
  body.className = 'mx-body mx-learn';
  const nav = el('div', 'mx-nav');
  for (let g = 1; g <= 12; g++) {
    const live = D.liveGroups().includes(g);
    const b = btn('mx-ng' + (LG === g ? ' on' : '') + (live ? '' : ' off'), `${gicon(g, 24)}<span>${esc(D.GROUP_HE[g])}</span>`, () => { if (!live) return; LG = g; draw(body.closest('.m147'), m, o); }, { sfx: o.sfx });
    nav.appendChild(b);
  }
  body.appendChild(nav);
  const page = el('div', 'mx-page');
  page.appendChild(el('h3', '', `${gicon(LG, 30)} ${esc(D.GROUP_HE[LG])}`));
  if (LG === 2 && o.tsofe) {
    const vr = el('div', 'mx-vrow', '<b>הצופה התלת-ממדי:</b>');
    for (const [id, he] of [['altar', 'מזבח העולה'], ['menorah', 'המנורה'], ['kiyor', 'הכיור'], ['zahav', 'מזבח הקטורת'], ['table', 'השולחן']]) vr.appendChild(btn('mx-vb', esc(he), () => o.tsofe(id), { sfx: o.sfx, id: 'ts-' + id }));
    page.appendChild(vr);
  }
  for (let l = 1; l <= 4; l++) {
    const its = D.itemsOf(LG, l), s = D.levelOpen(m, LG, l);
    const sec = el('div', 'mx-sec' + (s.open ? '' : ' lock'));
    sec.innerHTML = `<h4>רמה ${l}: ${esc(D.LEVEL_HE[l])} <small>${its.length} ערכים${s.open ? '' : s.why === 'wave' ? ' · בקרוב' : ' · נפתחת ב״בקיא״ ברמה ' + (l - 1)}</small></h4>`;
    if (s.open) {
      for (const it of its) {
        const e = btn('mx-it', `<b>${esc(it.he)}</b>${it.more ? `<span>${esc(it.more)}</span>` : ''}<small>${esc(it.source)}</small><em hidden><u>מה המקור מוכיח:</u> ${esc(it.proves)}${it.np ? `<br><u>מה אי אפשר להסיק ממנו:</u> ${esc(it.np)}` : ''}</em>`, () => { const x = e.querySelector('em'); x.hidden = !x.hidden; }, { sfx: o.sfx });
        sec.appendChild(e);
      }
      const k = D.pickGame(m, LG, l);
      if (k) sec.appendChild(btn('mx-prac', `${gameIcon(k, 22)} לתרגול: ${esc(D.GAME_HE[k])}`, () => o.play(k, LG, l), { sfx: o.sfx }));
    }
    page.appendChild(sec);
  }
  body.appendChild(page);
}

function ach(body, m, o, call) {
  body.className = 'mx-body mx-ach';
  const n = (m.rank | 0) + 1, nx = RK.RANKS[n];
  const c = nx ? RK.cond(m, n) : null;
  const shield = el('div', 'mx-shield');
  shield.innerHTML = `<em class="mx-cap">הדרגה שלך</em>${rankBadge(Math.min(4, Math.max(0, (m.rank | 0) - 1)), 96, (m.rank | 0) >= 9 ? 1 : 0)}<b>${m.rank ? esc(RK.RANKS[m.rank].he) : 'עוד אין דרגה'}</b>${RK.fullTitle(m) ? '<b class="mx-full">כהן גדול — בקיאות מלאה</b>' : ''}<small>${m.rank ? 'דרגה ' + m.rank + ' · ' + esc(RK.RANKS[m.rank].src) : ''}</small>
    ${nx ? `<div class="mx-next"><span>הדרגה הבאה: <b>${esc(nx.he)}</b></span><div class="mx-bar">${c.part ? `<u class="mx-bp" style="width:${Math.min(100, (100 * c.part) / Math.max(1, c.need))}%"></u>` : ''}<i style="width:${Math.min(100, (100 * c.have) / Math.max(1, c.need))}%"></i></div><span>${esc(c.text)} (${c.have}/${c.need}${c.part ? ` · בקיא במשחק אחד: ${c.part}` : ''})</span>${c.part ? '<small class="mx-barl">פס מלא = ״בקיא״ מלא (שני משחקים) · פס מפוספס = ״בקיא במשחק אחד״</small>' : ''}<span>פותחת: ${esc(nx.opens)}</span></div>` : ''}
    <p class="mx-note">${esc(RK.NOTE)}</p>`;
  if (call) shield.appendChild(btn('mx-go', call.blocked ? 'הממונה ממתין לך מחר' : 'לך לממונה בלשכת הגזית', () => { if (!call.blocked) o.memune(call.n); }, { sfx: o.sfx, id: 'memune' }));
  body.appendChild(shield);
  const meters = el('div', 'mx-meters');
  for (let g = 1; g <= 12; g++) {
    const d = D.WAVE.includes(g) ? D.dots(m, g) : ['closed', 'closed', 'closed', 'closed'];
    meters.appendChild(el('div', 'mx-meter' + (RK.memune(m).includes(g) ? ' gold' : ''), `${gicon(g, 22)}<span>${esc(D.GROUP_HE[g])}</span><div>${d.map((s) => `<i style="background:${ST_COL[s]}"></i>`).join('')}</div>`));
  }
  // wave 2: the whole ladder 1–8 at a glance (Arceus shows the ranks ahead); a tap on a rank shows its condition
  const lad = el('div', 'mx-ladder');
  const info = el('div', 'mx-lnote', '');
  // review round 1: the selected rank is marked and the line under the ladder always speaks of it (the next rank at first)
  const showRank = (k) => {
    const r = RK.RANKS[k], got = (m.rank | 0) >= k;
    lad.querySelectorAll('.mx-rk').forEach((b) => { const on = b.dataset.u === 'rank-' + k; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    info.innerHTML = `<em class="mx-cap">הדרגה הנבחרת</em> <b>דרגה ${k}: ${esc(r.he)}</b> (${esc(r.src)}) · ${got ? 'הושגה ✓' : esc(RK.cond(m, k).text)} · פותחת: ${esc(r.opens)}`
    // review gal3 r1 (Gemini, Brawl Stars' reward preview): from rank 8 the gold garments glow beside rank 10, with its three locks
    if (k === 10 && ((m.rank | 0) >= 8 || globalThis.__M147_ALL === true)) {
      const c = RK.cond(m, 10), lock = (ok, t) => `<span class="mx-lk${ok ? ' ok' : ''}">${ok ? '✓' : '🔒'} ${esc(t)}</span>`;
      info.innerHTML += `<div class="mx-prize"><i class="mx-garb"></i><div><b>בגדי זהב</b>${lock((m.rank | 0) >= 9, 'סגן הכהנים')}${lock(c.have >= 8 && !/חובה/.test(c.text), `שולט ב-8 קבוצות (${c.have}/8, כולל ${RK.R10_MUST.map((g) => D.GROUP_HE[g]).join(', ')})`)}${lock(got, 'מבחן יום הכיפורים')}</div></div>`;
    }
  };
  for (let k = 1; k < RK.RANKS.length; k++) {
    const r = RK.RANKS[k], got = (m.rank | 0) >= k;
    lad.appendChild(btn('mx-rk' + (got ? ' got' : k === (m.rank | 0) + 1 ? ' next' : ''), `<i>${k}</i><span>${esc(r.he)}</span>`, () => showRank(k), { sfx: o.sfx, id: 'rank-' + k }));
  }
  showRank(Math.min((m.rank | 0) + 1, RK.RANKS.length - 1));
  const right = el('div', 'mx-mcol'); right.append(lad, info, meters, legend());
  body.appendChild(right);
}

export const HUB_CSS = `
.mx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 0%,#5A3E22,#24160A);color:#FFF4D8;display:flex;flex-direction:column}
.mx-top{display:flex;align-items:center;gap:12px;padding:6px 14px}.mx-top h2{margin:0;font-size:21px;font-weight:900}
.mx-a.mx-aron{background:linear-gradient(#FFF3C4,#F2D27A);box-shadow:0 3px 0 #A8650A}.mx-a.mx-eifo{height:auto;min-height:92px;grid-column:1/-1;gap:4px}.mx-eifo>span{white-space:normal}.mx-emodes{display:flex;gap:4px}.mx-em{flex:1;min-height:44px;border-radius:12px;border:0;background:#2F6FB5;color:#fff;font-weight:800;font-size:12.5px;display:flex;flex-direction:column;align-items:center;justify-content:center}.mx-em small{font-size:10.5px;opacity:.85}
.mx-full{color:#FFD45A;font-size:13px}
.mx-prize{display:flex;gap:10px;align-items:center;margin-top:6px;padding:6px 8px;border-radius:12px;background:linear-gradient(90deg,#FFD45A33,#ffffff10);box-shadow:0 0 14px #FFD45A55}.mx-prize b{display:block;color:#FFD45A}.mx-garb{flex:none;width:34px;height:44px;border-radius:8px 8px 4px 4px;background:linear-gradient(#FFF0A8,#F2C230 50%,#B8860B);box-shadow:0 0 12px #FFD45A;animation:mxGlow 1.6s ease-in-out infinite alternate}@keyframes mxGlow{to{box-shadow:0 0 22px #FFE680}}.mx-lk{display:block;font-size:12px}.mx-lk.ok{color:#9BE08A}
.mx-rank{display:flex;align-items:center;gap:6px;background:#ffffff14;border-radius:16px;padding:2px 10px 2px 4px;font-weight:800;font-size:14px}
.mx-purse{margin-inline-start:auto;min-width:120px}
.mx-x{width:44px;height:44px;border-radius:50%;border:0;background:#ffffff22;color:#fff;font-size:18px}.mx-x.dark{background:#5A3E2230;color:#5A3E22;margin-inline-start:auto}
.mx-tabs{display:flex;gap:8px;padding:0 14px 6px;align-items:center}
.mx-tab{position:relative;min-height:40px;padding:0 22px;border-radius:20px;border:0;font-weight:900;font-size:16px;background:#ffffff18;color:#FFF4D8}
.mx-tab.on{background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);color:#3A2304;box-shadow:0 3px 0 #8A5208}
.mx-call{position:absolute;top:-4px;left:-4px;width:18px;height:18px;border-radius:50%;background:#E0241A;color:#fff;font-style:normal;font-size:12px;line-height:18px;animation:u-beat 1.6s infinite}
.mx-callbar{margin-inline-start:auto;min-height:40px;padding:0 16px;border-radius:20px;border:2px solid #FFD45A;background:#FFD45A26;color:#FFE9A8;font-weight:900;font-size:14px;animation:mg-glow 1.6s infinite}
.mx-body{flex:1;min-height:0;display:flex;gap:10px;padding:0 12px 10px}
.mx-side{flex:0 0 34%;display:flex;flex-direction:column;gap:8px;min-height:0}
.mx-rec{flex:1;border-radius:18px;padding:10px 12px;background:linear-gradient(#FFF6DE,#E9D3A2);color:#2E2014;box-shadow:0 5px 0 #8A6A30,0 10px 22px #0006;display:flex;flex-direction:column;gap:6px}
.mx-rec>small{font-weight:900;color:#8A5208;font-size:12px}.mx-rech{display:flex;align-items:center;gap:8px}.mx-rech b{display:block;font-size:17px;line-height:1.2}.mx-rech span{font-size:13px;color:#5A4430}
.mx-go{margin-top:auto;min-height:56px;border-radius:18px;border:0;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:900;font-size:18px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 4px 0 #8A5208}
.mx-mix{min-height:52px;border-radius:16px;border:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#2F6FB5;color:#fff;box-shadow:0 4px 0 #163D6E}.mx-mix b{font-size:15px}.mx-mix span{font-size:12px;opacity:.85}
.mx-mix.lock{background:#ffffff18;box-shadow:none;color:#E9D8B4;flex-direction:row;gap:6px;flex-wrap:wrap}
.mx-main{flex:1;min-width:0;overflow:auto;padding:7px 0 4px}
.mx-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.mx-g{min-height:58px;height:58px;border-radius:14px;border:0;padding:4px 6px;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:5px;text-align:right;background:linear-gradient(#FFF6DE,#E9D3A2);color:#2E2014;box-shadow:0 3px 0 #8A6A30;position:relative}
.mx-gt{display:flex;flex-direction:column;gap:4px;min-width:0}.mx-g b{font-size:11.5px;line-height:1.15;font-weight:900}.mx-g .mx-gi{flex:0 0 auto}.mx-g.off{opacity:.45;filter:grayscale(.6)}
.mx-g em{position:absolute;top:-7px;inset-inline-end:6px;background:#FFE9A8;border-radius:8px;padding:0 6px;line-height:14px;box-shadow:0 1px 3px #0003;font-style:normal;font-size:9.5px;font-weight:900;color:#8A5208}
.mx-dots{display:flex;gap:4px}.mx-dots i,.mx-meter i,.mx-legend i,.mx-lvh i{display:inline-block;width:12px;height:12px;border-radius:50%;border:1px solid #0002}
.mx-h4{margin:6px 2px 4px;font-size:13px;color:#FFE9A8}
.mx-adv{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.mx-a{height:48px;min-height:48px;overflow:hidden;min-width:0;border-radius:14px;border:0;padding:4px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(#FFF6DE,#E9D3A2);color:#2E2014;box-shadow:0 3px 0 #8A6A30}
.mx-a b{font-size:14px}.mx-a span{font-size:11px;color:#5A4430;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.mx-a.lock{background:#ffffff14;color:#E9D8B4;box-shadow:none}.mx-a.lock span{color:#D9C8A4}
.mx-sheet{position:absolute;inset:0;z-index:20;background:#1A100899;display:flex;align-items:center;justify-content:center;animation:mg-pop .2s}
.mx-scard{width:min(92%,640px);max-height:94%;overflow:auto;border-radius:18px;background:#FFF9EC;color:#2E2014;padding:10px 14px;box-shadow:0 10px 30px #0008}
.mx-sh{display:flex;align-items:center;gap:8px;font-size:18px;font-weight:900;margin-bottom:4px}
.mx-lv{display:flex;align-items:center;gap:10px;padding:6px 0;border-top:1px solid #E7D5AE;flex-wrap:wrap}
.mx-lvh{flex:0 0 190px;display:flex;align-items:center;gap:6px}.mx-lvh span{font-size:13px;color:#6A4420}.mx-lvh small{font-size:12px;font-weight:800}
.mx-lvg{flex:1;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.mx-gb{min-height:46px;padding:0 14px;border-radius:14px;border:0;display:flex;align-items:center;gap:6px;font-weight:900;font-size:15px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208}
.mx-why{font-size:13px;color:#8A6A40;display:flex;align-items:center;gap:4px}.mx-solo{font-size:11px;color:#8A6A40;flex-basis:100%}
.mx-learn .mx-nav{flex:0 0 26%;overflow:auto;display:flex;flex-direction:column;gap:4px}
.mx-ng{min-height:44px;border-radius:12px;border:0;display:flex;align-items:center;gap:6px;padding:0 8px;background:#ffffff14;color:#FFF4D8;font-weight:800;font-size:13px;text-align:right}
.mx-ng.on{background:#FFD45A;color:#3A2304}.mx-ng.off{opacity:.4}
.mx-page{flex:1;overflow:auto;border-radius:16px;background:#FFF9EC;color:#2E2014;padding:8px 12px}
.mx-page h3{margin:0 0 4px;display:flex;align-items:center;gap:8px;font-size:18px}
.mx-vrow{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:4px 0 6px;font-size:13px}.mx-vb{min-height:44px;padding:0 14px;border-radius:22px;border:0;font-weight:900;font-size:14px;color:#fff;background:#2F6FB5;box-shadow:0 3px 0 #163D6E}
.mx-sec h4{margin:10px 0 6px;font-size:15px;color:#6A4420}.mx-sec h4 small{font-weight:600;color:#8A6A40;font-size:12px}
.mx-sec.lock{opacity:.5}
.mx-it{display:block;width:100%;text-align:right;border:0;border-radius:12px;background:#F3E6C8;padding:7px 10px;margin:0 0 6px;font:inherit;color:#2E2014;min-height:44px}
.mx-it b{display:block;font-size:14.5px;line-height:1.4}.mx-it span{display:block;font-size:13px;color:#5A4430}.mx-it small{display:block;font-size:12px;color:#8A6A40}
.mx-it em{display:block;font-style:normal;font-size:13px;background:#FFF9EC;border-radius:8px;padding:5px 8px;margin-top:4px;line-height:1.45}
.mx-prac{min-height:44px;padding:0 16px;border-radius:22px;border:0;display:inline-flex;align-items:center;gap:6px;font-weight:900;color:#fff;background:#2F6FB5;box-shadow:0 3px 0 #163D6E}
.mx-ach .mx-shield{flex:0 0 40%;border-radius:18px;background:linear-gradient(#FFF6DE,#E9D3A2);color:#2E2014;padding:10px;display:flex;flex-direction:column;align-items:center;gap:4px;overflow:auto;box-shadow:0 5px 0 #8A6A30}
.mx-shield>b{font-size:20px}.mx-shield>small{color:#6A4420}
.mx-next{width:100%;display:flex;flex-direction:column;gap:3px;font-size:13px;text-align:center}.mx-bar{height:14px;border-radius:7px;background:#0002;overflow:hidden}.mx-bar{position:relative}.mx-bar i{position:relative;display:block;margin-inline-start:0;height:100%;background:linear-gradient(90deg,#5ABF6A,#FFD45A)}.mx-bar .mx-bp{position:absolute;top:0;bottom:0;right:0;left:auto;display:block;background:repeating-linear-gradient(45deg,#5ABF6A80 0 6px,#5ABF6A30 6px 12px)}
.mx-barl{font-size:11.5px;color:#6A4420;font-weight:700}
.mx-note{font-size:11px;color:#8A6A40;margin:4px 0;text-align:center}
.mx-mcol{flex:1;overflow:auto;min-width:0}
.mx-ladder{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-bottom:4px}
.mx-rk{min-height:44px;border:0;border-radius:10px;padding:2px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#ffffff14;color:#E9D8B4;font:inherit}
.mx-rk i{font-style:normal;font-weight:900;font-size:13px}.mx-rk span{font-size:9.5px;font-weight:800;line-height:1.1;text-align:center}
.mx-rk.got{background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);color:#3A2304}.mx-rk.next{outline:2px dashed #FFD45A}.mx-cap{font-style:normal;font-size:10.5px;font-weight:900;letter-spacing:.3px;color:#B07A10;background:#FFE9A8;border-radius:8px;padding:1px 7px}.mx-rk.sel{outline:3px solid #fff;outline-offset:1px;transform:translateY(-2px)}
.mx-lnote{font-size:12px;line-height:1.35;margin:0 0 6px;color:#FFE9A8;min-height:0}.mx-meters{display:grid;grid-template-columns:repeat(2,1fr);gap:5px}
.mx-meter{display:flex;align-items:center;gap:5px;border-radius:12px;background:#ffffff14;padding:3px 7px;font-size:12px;font-weight:800;min-height:38px}.mx-meter span{flex:1;line-height:1.15}.mx-meter div{display:flex;gap:2px}
.mx-meter.gold{background:#FFD45A40;outline:2px solid #FFD45A}
.mx-legend{display:flex;gap:10px;flex-wrap:wrap;font-size:11.5px;margin-top:8px;opacity:.9}.mx-legend.dark{color:#5A4430;border-top:1px solid #E7D5AE;padding-top:6px}.mx-legend span{display:flex;align-items:center;gap:3px}
`;
