/* ── b150 ── nihul150/screens.js — build 150: the management screens on the base's home (nihul v8 §10: Brawl Stars' screens, drawn anew,
 * in the base's own look, sounds and motion — base141/ui.js `ext.kit`). ONE table component (`table`) carries every list (§10: "רכיב מסך
 * טבלה אחד, ועליו 8 מקורות נתונים"): 5–7 big rows, my row lit, a touch on a row is a game action, numbers are never typed.
 *  · הצוות (like the Club): the hill's card, THE WEEKLY GOAL (like Mega Pig: three known chests, everyone who built gets them), and tabs
 *    חברים (table 3) · תרומות (table 2) · הכיתה (table 5). Without a server the hill is personal: I am its founder, the other nine places
 *    wait for the shared hill — said plainly, never faked (#team150-demo shows the full screen with sample friends, marked "הדגמה").
 *  · דירוגים (in ☰, like Brawl Stars): ליגת ההרים (table 1) · הכיתה · ארצי (table 8: the national project, view only) · השיאים שלי (table 6).
 *    No national ranking of children, ever.
 *  · כתב הכמויות (table 7): נדרש · במחסן · מוקצה · בדרך · נבנה · חסר, and on each row "קח משימה" / "הבא אבן" / "למה תקוע?".
 *  · On the home: the weekly goal's strip, the Rosh Chodesh box, the half shekel in Adar (bottom left). A prize is known in advance and
 *    opened by touches (shake, shake, open): never a lottery. */
import { chestSvg, shekelSvg } from '../olam/tnu-teva.js';   // ── tzevet-10 ──
import { MATS, STATES, WEEK_TIERS } from './model.js';

export const CSS = `
.n150-hb{position:absolute;left:12px;bottom:12px;display:flex;gap:8px;align-items:flex-end}
.b41 .n150-wk{display:flex;flex-direction:column;align-items:stretch;gap:3px;min-width:150px;padding:5px 10px 6px!important;border-radius:14px;background:linear-gradient(#7B3FD3,#4A1F92)!important;text-align:right}
.n150-wk small{font:800 11px Heebo,system-ui;color:#E9D8FF}.n150-wk b{font-size:14px}
.b41 .n150-wkbar{position:relative;display:block;align-self:stretch;height:12px;border-radius:6px;background:#1A0C3A;border:2px solid var(--ink);overflow:visible;margin:2px 4px 3px}
.n150-wkbar>i{position:absolute;top:0;bottom:0;right:0;display:block;border-radius:4px;background:linear-gradient(270deg,#FFE266,#FFB21C);transition:width .7s cubic-bezier(.2,1.2,.4,1)}
.n150-wkbar>u{position:absolute;top:50%;width:16px;height:16px;margin:-8px -8px 0 0;border-radius:5px;background:#3A2A6A;border:2px solid var(--ink);text-decoration:none;font-size:10px;display:grid;place-items:center}
.n150-wkbar>u.on{background:#FFCF33}.n150-wkbar>u.due{animation:n150due .9s ease-in-out infinite}
@keyframes n150due{50%{transform:scale(1.35) rotate(-8deg)}}
.n150-chest{width:74px;height:66px;flex-direction:column;gap:0;border-radius:14px;font:900 11.5px/1.1 Heebo,system-ui;background:linear-gradient(#2E8C8C,#1A5C5C)!important}
.n150-chest .e{font-size:26px;line-height:1}.n150-chest.due{background:linear-gradient(#FFE266,#FFB21C)!important;color:var(--ink);animation:b41pulse 1.4s ease-in-out infinite}
.n150-chest small{font-size:10px;font-weight:800;opacity:.9}
.n150-club{display:flex;gap:12px;align-items:center;background:rgba(6,12,36,.45);border:3px solid var(--ink);border-radius:16px;padding:10px 12px;margin-bottom:10px}
.n150-badge{width:62px;height:62px;flex:none;border-radius:14px 14px 30px 30px;display:grid;place-items:center;font-size:32px;background:linear-gradient(#FFE266,#E39A12);border:3px solid var(--ink);box-shadow:0 4px 0 var(--ink)}
.n150-club h3{margin:0;font-size:20px}.n150-club small{display:block;font-weight:800;opacity:.9;font-size:12.5px}
.n150-stats{display:flex;gap:8px;margin-inline-start:auto}.n150-stats div{background:rgba(255,255,255,.1);border-radius:12px;padding:4px 10px;text-align:center;font-weight:800;font-size:11.5px}.n150-stats b{display:block;font-size:18px}
.n150-goal{position:relative;background:linear-gradient(#7B3FD3,#4A1F92);border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);padding:10px 14px 12px;margin-bottom:12px}
.n150-goal h4{margin:0 0 2px;font-size:17px}.n150-goal p{margin:0 0 10px;font-weight:700;font-size:12.5px;opacity:.9}
.n150-gbar{position:relative;height:20px;border-radius:10px;background:#1A0C3A;border:3px solid var(--ink);margin:16px 18px 30px 22px}
.n150-gbar>i{position:absolute;top:0;bottom:0;right:0;border-radius:7px;background:linear-gradient(90deg,#FFE266,#FFB21C);transition:width .8s cubic-bezier(.2,1.2,.4,1)}
.n150-gbar>button{position:absolute;top:50%;width:48px;height:44px;margin:-26px -24px 0 0;border-radius:12px;background:linear-gradient(#5A4A8A,#33275E)!important;border:3px solid var(--ink)!important;box-shadow:0 3px 0 var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 10px Heebo,system-ui;line-height:1}
.n150-gbar>button .e{font-size:20px}.n150-gbar>button.on{background:linear-gradient(#FFE266,#FFB21C)!important;color:var(--ink)}
.n150-gbar>button.due{animation:n150due 1s ease-in-out infinite}
.n150-gbar>button.paid{background:linear-gradient(#7EE07A,#2FA544)!important}
.n150-gbar>button small{position:absolute;bottom:-17px;font:900 11px Heebo,system-ui;color:#fff;text-shadow:0 1px 0 var(--ink)}
.n150-tbl .b41-row{min-height:54px}
.n150-tbl .b41-row .rk{font:900 18px Heebo,system-ui;width:30px;text-align:center}
.n150-tbl .b41-row .av{width:40px;height:40px;flex:none;border-radius:12px;display:grid;place-items:center;font-size:22px;background:rgba(255,255,255,.16);border:2px solid var(--ink)}
.n150-tbl .b41-row .tx{flex:1;min-width:0}.n150-tbl .b41-row .tx b{display:block;font-size:15px}.n150-tbl .b41-row .tx small{display:block;font-size:12px;font-weight:700;opacity:.9}
.n150-tbl .b41-row .val{font:900 18px Heebo,system-ui;min-width:56px;text-align:center}
.n150-tbl .b41-row.ghost{opacity:.42;border-style:dashed!important;box-shadow:none}
.n150-tbl .b41-row.me .val,.n150-tbl .b41-row.me small{color:var(--ink)}
.n150-tbl .b41-row.slide{animation:n150slide .6s cubic-bezier(.2,1.3,.4,1)}
@keyframes n150slide{from{transform:translateY(40px)}}
.n150-demo{display:inline-block;background:#FF6B5A;border:2px solid var(--ink);border-radius:8px;padding:0 8px;font:900 12px Heebo,system-ui;margin-inline-start:8px}
.n150-kt{width:100%;border-collapse:separate;border-spacing:0 6px;font-weight:800;font-size:13px}
.n150-kt th{font:900 11.5px Heebo,system-ui;opacity:.85;padding:0 4px;text-align:center}
.n150-kt td{background:linear-gradient(#3C69D0,#2A4FA8);padding:6px 4px;text-align:center;border-top:3px solid var(--ink);border-bottom:3px solid var(--ink)}
.n150-kt td:first-child{border-right:3px solid var(--ink);border-radius:0 12px 12px 0;text-align:right;padding-right:10px}
.n150-kt td:last-child{border-left:3px solid var(--ink);border-radius:12px 0 0 12px}
.n150-kt td.lack{color:#FFCF33;font-size:16px}.n150-kt td.zero{color:rgba(255,255,255,.4)}
.n150-kt tr.done td{background:linear-gradient(#3E9A52,#2A7A3C)}
.n150-kt tr.shut td{opacity:.6}
.n150-kt .b41-btn{min-height:34px;padding:0 10px;font:900 12.5px Heebo,system-ui;border-radius:10px;display:inline-flex}
.n150-mats{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.n150-mats>div{display:flex;align-items:center;gap:6px;background:rgba(6,12,36,.45);border:2.5px solid var(--ink);border-radius:14px;padding:4px 10px;font-weight:800;font-size:13px}
.n150-mats>div.off{opacity:.5}.n150-mats .e{font-size:20px}
.n150-kc{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.n150-kcard{display:flex;flex-direction:column;gap:6px;background:linear-gradient(#3C69D0,#2A4FA8);border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);padding:10px 12px;font-weight:800}
.n150-kcard>b{font-size:15px}.n150-kcard small{font-size:12.5px;opacity:.95}.n150-kcard small.lk{color:#FFCF33}
.n150-kcard .pb{position:relative;display:block;height:20px;border-radius:10px;background:#0E1E4A;border:2px solid var(--ink);overflow:hidden}
.n150-kcard .pb i{position:absolute;inset:0 0 0 auto;background:linear-gradient(270deg,#7EE07A,#2FA544);border-radius:8px}
.n150-kcard .pb em{position:relative;display:block;text-align:center;font:900 12px/16px Heebo,system-ui;font-style:normal;text-shadow:0 1px 0 var(--ink)}
.n150-kcard .b41-btn{min-height:42px;font:900 15px Heebo,system-ui;border-radius:12px;align-self:stretch;justify-content:center;display:flex}
.n150-kcard.done{background:linear-gradient(#3E9A52,#2A7A3C)}.n150-kcard.shut{opacity:.55}
.n150-alt{display:grid;grid-template-columns:repeat(10,1fr);gap:3px;width:min(320px,100%);margin:8px auto 4px}
.n150-alt i{height:14px;border-radius:3px;background:rgba(255,255,255,.14);border:1.5px solid rgba(0,0,0,.35)}.n150-alt i.on{background:linear-gradient(#E8DCC0,#B9A47C)}
.n150-open{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(6,10,30,.72)}
.n150-open .box{font-size:96px;line-height:1;height:118px;width:130px;display:grid;place-items:center;cursor:pointer;transition:transform .12s}
.n150-open .hint{min-height:44px;display:grid;place-items:center}
.n150-open .box.sh{animation:n150shake .32s}
@keyframes n150shake{25%{transform:rotate(-12deg) scale(1.08)}75%{transform:rotate(12deg) scale(1.08)}}
.n150-open .got{font:900 34px Heebo,system-ui;animation:b41pop .4s cubic-bezier(.3,1.6,.5,1)}
.n150-open .hint{font-weight:800;opacity:.9}
.b41-res.n150-m{padding:0 9px 0 5px;gap:3px}.b41-res.n150-m .e{font-size:17px}.b41-res.n150-m.off{opacity:.45}
`;

export function createScreens(o) {
  const { ext, N, site, flagsOf, goFix, why, name, demo, busy } = o;
  const K = ext.kit, esc = K.esc, fmt = K.fmt;
  let cssOn = false;
  const css = () => { if (cssOn) return; cssOn = true; const s = document.createElement('style'); s.id = 'n150-scr-css'; s.textContent = CSS; document.head.appendChild(s); };
  css();
  const persist = () => { try { K.H.persist(); } catch (e) { /* */ } };
  const P = () => { try { return K.P(); } catch (e) { return {}; } };

  /** THE ONE TABLE: rows = [{ rk, av, n, sub, val, me, ghost, a, k }] → html (the base's row, our columns) */
  function table(rows, o2 = {}) {
    return `<div class="b41-rows n150-tbl">${rows.map((r) => `<${r.a ? 'button' : 'div'} class="b41-row${r.me ? ' me' : ''}${r.ghost ? ' ghost' : ''}${r.me && o2.slide ? ' slide' : ''}" ${r.a ? `data-a="${r.a}" data-k="${esc(r.k || '')}"` : 'style="cursor:default"'}>
      ${r.rk != null ? `<span class="rk">${esc(r.rk)}</span>` : ''}${r.av ? `<span class="av">${r.av}</span>` : ''}<span class="tx"><b>${esc(r.n)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span>${r.val != null ? `<span class="val">${esc(r.val)}</span>` : ''}${r.btn ? `<span class="b41-btn y" style="min-height:38px;padding:0 10px;font-weight:900">${esc(r.btn)}</span>` : ''}</${r.a ? 'button' : 'div'}>`).join('')}</div>`;
  }
  const tabs = (list, on) => `<div class="b41-tabs" style="margin-bottom:10px;flex-wrap:wrap">${list.map(([k, n]) => `<button class="b41-btn b41-tab${on === k ? ' on' : ''}" data-a="tab" data-k="${k}">${n}</button>`).join('')}</div>`;
  const me = () => (name() || 'אני');
  const hill = () => (name() ? `ההר של ${name()}` : 'ההר שלי');

  /* ───────── the weekly goal (Mega Pig): the bar, three known chests, open by touches ───────── */
  function goalHtml() {
    const w = N.week(); if (!w) return '';
    const top = w.top, pct = (x) => Math.min(100, (x / top) * 100);
    return `<div class="n150-goal"><h4 class="b41-t">יעד השבוע של ההר</h4><p>${w.n} יחידות בנייה השבוע · רק בנייה אמיתית נספרת · כל מי שבנה מקבל את התיבה · מתחדש ביום ראשון</p>
      <div class="n150-gbar"><i style="width:${pct(w.n)}%"></i>${w.tiers.map((T) => `<button class="${T.paid ? 'paid' : T.reached ? 'on due' : ''}" style="right:${pct(T.at)}%" data-a="tier" data-k="${T.i}" aria-label="תיבה ${T.i + 1}"><span class="e">${T.paid ? '✓' : chestSvg(1.1)}</span>${T.d}<small>${T.at}</small></button>`).join('')}</div></div>`;
  }
  async function openChest(parent, d, title) {
    const L = document.createElement('div'); L.className = 'n150-open'; L.innerHTML = `<div class="b41-t" style="font-size:22px">${esc(title)}</div><div class="box" role="button">${chestSvg(1.25)}</div><div class="hint">גע בתיבה</div>`; parent.appendChild(L);
    const box = L.querySelector('.box'), hint = L.querySelector('.hint');
    await new Promise((res) => {
      let n = 0; const need = K.less() ? 1 : 3;
      const tap = () => { n++; K.snd(n < need ? 'tap' : 'chestOpen', { level: n < need ? 2 : 3 }); K.buzz(n < need ? 6 : 18); box.classList.remove('sh'); void box.offsetWidth; box.classList.add('sh'); if (n >= need) { box.removeEventListener('click', tap); res(); } };
      box.addEventListener('click', tap); setTimeout(() => { if (n < need) { hint.textContent = 'עוד נגיעה...'; } }, 2500);
    });
    box.innerHTML = chestSvg(1.25, true); hint.textContent = ''; const ttl = L.firstElementChild; ttl.classList.add('got'); ttl.textContent = `+${d} דינר!`;
    K.fireworks(L, 22);
    await new Promise((r) => setTimeout(r, 650));
    await K.flyTo(box, 'd');
    L.style.transition = 'opacity .2s'; L.style.opacity = '0'; setTimeout(() => L.remove(), 220);
  }

  /* ───────── הצוות ───────── */
  function drawTeam(s, body, map, arg) {
    let tab = (arg && arg.tab) || 'members';
    const draw = () => {
      const c = N.contrib(), w = N.week(), D = demo();
      const members = [{ n: me(), role: 'מייסד', doing: (() => { const nw = (P().open || [])[0]; return nw ? 'עכשיו: ' + (titleOf(nw.k)) : 'בונה את ההר'; })(), av: '🧑', me: true, val: w ? w.n : 0 }];
      if (D) members.push(...DEMO_FRIENDS);
      body.innerHTML = `<div class="n150-club"><span class="n150-badge">⛰️</span><div><h3 class="b41-t">${esc(hill())}${D ? '<span class="n150-demo">הדגמה</span>' : ''}</h3><small>${D ? 'הר משותף · 6 מתוך 10' : 'הר אישי · נשמר תמיד, גם בלי רשת'}</small><small>${esc(P().stageName || '')}</small></div>
        <div class="n150-stats"><div><b>${(w ? w.n : 0) + (D ? DEMO_FRIENDS.reduce((a, f) => a + f.val, 0) : 0)}</b>השבוע</div><div><b>${c.hands + c.supply + (D ? DEMO_FRIENDS.reduce((a, f) => a + f.val, 0) : 0)}</b>נבנה בסך הכול</div>${D ? `<div><b>${members.length}/10</b>חברים</div>` : ''}</div></div>
        ${goalHtml()}${tabs(D ? [['members', 'חברים'], ['give', 'תרומות'], ['class', 'הכיתה']] : [['members', 'חברים'], ['give', 'התרומות שלי']], tab)}<div class="n150-tb"></div>`;
      const tb = body.querySelector('.n150-tb');
      if (tab === 'members') {
        const rows = members.map((m) => ({ av: m.av, n: m.n + (m.me ? ' (אני)' : ''), sub: `${m.role} · ${m.doing}`, val: m.val, me: m.me }));
        // (round 1: no empty seats on show — one honest line instead; the invite answers from it)
        tb.innerHTML = table(rows) + (D ? '' : `<button class="b41-note" data-a="invite" style="margin-top:10px;width:100%;text-align:right;cursor:pointer">⛰️ <b>ההר שלכם.</b> הר משותף עם חברים ייפתח עם חשבון הורה, וכל מה שבניתם כאן יעלה איתכם.</button>`);
      } else if (tab === 'give') {
        const rows = [
          { av: '✋', n: 'ידיים', sub: 'סלעים שנבקעו, נדבכים, מילוי והידוק', val: c.hands, me: true },
          { av: '🪢', n: 'אספקה', sub: 'אבנים שהובאו מהמחצבה לאתר', val: c.supply },
          { av: '🤝', n: 'עזרה', sub: 'משמרות צוות שמימנתי (נפתח אחרי שלב 2)', val: c.help, ghost: !c.help },
          { av: '🏵️', n: 'חותמי מופת', sub: '5 עבודות מושלמות ברצף', val: c.seals },
        ];
        if (D) rows.splice(0, 0, ...DEMO_FRIENDS.slice(0, 2).map((f) => ({ av: f.av, n: f.n, sub: 'ידיים ' + f.val + ' · אות תודה מ־' + DEMO_FRIENDS[2].n, val: f.val })));
        tb.innerHTML = `<div class="n150-club" style="margin-bottom:8px"><span class="n150-badge">🧱</span><div><h3 class="b41-t">נתתם להר ${c.hands + c.supply}</h3><small>כל אבן שהנחתם נשארת בהר לתמיד, וכשתבנו עם חברים היא תעלה איתכם.</small></div></div>` + table(rows) + (c.heritage ? `<div class="b41-note" style="margin-top:10px">מורשת ההר: מה שנבנה לפני שהטבלה נפתחה נשמר כמו שהוא, עם חותם הוותק. התרומות נספרות מכאן והלאה.</div>` : '');
      } else {
        tb.innerHTML = `<div class="b41-note"><b>הכיתה נפתחת בקוד כיתתי ממבוגר</b> (מורה או הורה).<br>כל ילד מצטרף לצוות שיש בו מקום, ואף ילד לא נשאר בלי צוות. בכיתה יש לוח התקדמות, פרויקט כיתתי וביקורי צפייה. בשלב הראשון הכיתה לא מתחרה.</div>`
          + table(['הפרויקט הכיתתי: שער אחד לכל הכיתה', 'לוח הצוותים של הכיתה', 'ביקור צפייה בהר של צוות אחר'].map((t) => ({ av: '🔒', n: t, ghost: true })));
      }
    };
    map.tab = (k) => { tab = k; draw(); };
    map.tier = async (k) => {
      const i = +k, w = N.week(), T = w && w.tiers[i]; if (!T) return;
      if (!T.reached) { K.snd('tap', { level: 1 }); toast(s, `עוד ${T.at - w.n} יחידות בנייה לתיבה הזו`); return; }
      if (T.paid) { toast(s, 'התיבה הזו כבר נפתחה השבוע'); return; }
      const r = N.claimWeek(i); if (r.closed) { toast(s, 'בשבת ההר שובת. התיבה מחכה לכם'); return; }
      if (!r.ok || !r.d) return; persist();
      await openChest(s, r.d, `תיבת השבוע ${i + 1}`); draw(); K.refreshHome();
    };
    map.invite = () => toast(s, 'הזמנת חבר נפתחת עם ההר המשותף: חשבון הורה, קוד של 6 סמלים, אישור. לא לפני כן.');
    draw();
  }
  const titleOf = (k) => ({ bkia: 'מבקעים את הסלע', hovala: 'מהמחצבה לאתר', choma: 'חומת הענקים', miluy: 'ממלאים את העמק', seker: 'הסקר', gram: 'הגרמושקה', kamut: 'כתב הכמויות', ishur: 'האישור' }[k] || k);
  function toast(s, txt) {
    const d = document.createElement('div'); d.className = 'b41-dlg'; d.innerHTML = `<div><p>${esc(txt)}</p><div class="row"><button class="b41-btn y" data-a="ok">הבנתי</button></div></div>`;
    s.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-a="ok"]')) d.remove(); });
  }

  /* ───────── דירוגים (☰) ───────── */
  function drawRank(s, body, map) {
    // (round 1: without a server the league and the class have no real rows — they show only on the review sample; my records first)
    let tab = demo() ? 'league' : 'rec';
    const draw = () => {
      const D = demo(), w = N.week(), c = N.contrib();
      body.innerHTML = tabs(D ? [['league', 'ליגת ההרים'], ['class', 'הכיתה'], ['nat', 'ארצי'], ['rec', 'השיאים שלי']] : [['rec', 'השיאים שלי'], ['nat', 'כל הילדים בונים']], tab) + '<div class="n150-rb"></div>';
      const rb = body.querySelector('.n150-rb');
      if (tab === 'league') {
        if (D) { const rows = DEMO_LEAGUE.map((x, i) => ({ rk: i + 1, av: x.av, n: x.n, sub: `${x.m} תורמים · ממוצע לתורם`, val: x.v, me: !!x.me })); rb.innerHTML = `<div class="b41-note" style="margin-bottom:8px">ליגה שבועית בין צוותים בגודל ובפעילות דומים. ממוצע של מי שתרם השבוע, עם תקרה אישית. מי שלא שיחק לא מוריד את הממוצע.<span class="n150-demo">הדגמה</span></div>` + table(rows, { slide: true }); return; }
        rb.innerHTML = table([{ rk: '–', av: '⛰️', n: hill(), sub: 'השבוע: ' + (w ? w.n : 0) + ' יחידות בנייה', val: w ? w.n : 0, me: true }, ...[1, 2, 3].map(() => ({ av: '⛰️', n: 'צוות בגודל דומה', sub: 'יופיע כאן כשהליגה תיפתח', ghost: true }))])
          + `<div class="b41-note" style="margin-top:10px">ליגת ההרים נפתחת עם ההר המשותף והשרת: 20–30 צוותים בכל ליגה, שבועית. יש בה רק צוותים, אף פעם לא דירוג ארצי של ילדים.</div>`;
      } else if (tab === 'class') {
        rb.innerHTML = `<div class="b41-note">דירוג הכיתה נפתח בקוד כיתתי ממבוגר. בשלב הראשון הכיתה לא מתחרה: היא בונה יחד, ורואים מי עזר ("אלוף הסיתות", "העוזר של היום"), בלי "אחרון".</div>`;
      } else if (tab === 'nat') {
        rb.innerHTML = `<div class="n150-goal" style="background:linear-gradient(#C0762A,#7A4410)"><h4 class="b41-t">כל הילדים בונים יחד את המזבח</h4><p>פרויקט אחד לכל הארץ. בינתיים בצפייה בלבד: ההשתתפות נפתחת עם השרת, ואז כל אבן אמיתית שתבנו תיספר בו.</p>
          <div class="n150-alt">${Array.from({ length: 30 }, (_, i) => `<i class="${i < Math.min(30, c.hands + c.supply) ? 'on' : ''}"></i>`).join('')}</div><p style="margin:4px 0 0;text-align:center">המזבח שלך: <b>${c.hands + c.supply}</b> אבנים מוכנות להניח עם כל הילדים${c.hands + c.supply >= 30 ? ' — המזבח שלך מלא!' : ''}</p></div>`
          + table([{ av: '🏛️', n: 'היכל התהילה של 100 ההרים', sub: 'נפתח עם הפרויקט הארצי', ghost: true }, { av: '🏅', n: 'תג שותף למזבח', sub: 'לכל מי שהניח אבן בפרויקט', ghost: true }]);
      } else {
        const rec = (K.B.b && K.B.b.rec) || {}, open = P().openK || [];
        const rows = Object.entries(rec).map(([k, r]) => ({ k, r })).sort((a, b) => (b.r.pts | 0) - (a.r.pts | 0)).slice(0, 8).map(({ k, r }) => ({ av: `<small style="font-size:12px;letter-spacing:-2px">${'★'.repeat(Math.max(0, Math.min(3, r.stars | 0)))}${'☆'.repeat(3 - Math.max(0, Math.min(3, r.stars | 0)))}</small>`, n: titleOf(k), sub: `רמה ${K.LV[r.lv | 0] || 'א'} · ${r.plays | 0} משחקים · ${open.includes(k) ? 'שבור את השיא ›' : 'נפתח שוב בשלב שלו'}`, val: fmt(r.pts | 0), a: open.includes(k) ? 'rec' : '', k, btn: open.includes(k) ? 'שבור שיא' : '' }));
        rb.innerHTML = rows.length ? table(rows) : `<div class="b41-note">כאן יופיעו השיאים שלכם בכל משחקון. סיימו משחקון אחד והשיא הראשון יעלה.</div>`;
      }
    };
    map.tab = (k) => { tab = k; draw(); };
    map.rec = (k) => { if (k) K.goWork(k); };
    draw();
  }

  /* ───────── כתב הכמויות (table 7) ───────── */
  function drawKamut(s, body, map) {
    const M = site(); const b = busy();
    const rows = N.kamut(M, b), mats = N.mats(M, b);
    if (!rows.length) { body.innerHTML = `<div class="b41-note">כתב הכמויות נפתח בשלב 0. גשו ללוח הכמויות בחצר ההכנות.</div>`; return; }
    const z = (v, cls = '') => `<td class="${v ? cls : 'zero'}">${v}</td>`;
    body.innerHTML = `<div class="n150-mats">${mats.filter((m) => m.on).map((m) => `<div><span class="e">${m.ico}</span>${esc(m.n)}: <b>${m.free}</b> במחסן${m.alloc ? ` · ${m.alloc} ליד החומות` : ''}${m.way ? ' · 1 בדרך' : ''}</div>`).join('')}${mats.some((m) => !m.on) ? `<div class="off">${mats.filter((m) => !m.on).map((m) => m.ico).join(' ')} יגיעו בהמשך</div>` : ''}</div>
      <div class="n150-kc">${rows.map((r) => { const done = r.built >= r.need, act = !r.open ? '' : done ? '' : actFor(r), pct = r.need ? Math.round(Math.min(1, r.built / r.need) * 100) : 0;
        const sub = done ? '✓ הושלם' : !r.open ? '🔒 נפתח בהמשך' : r.lack ? `חסרים ${r.lack}${r.way ? ` · ${r.way} בדרך` : ''}` : r.way ? `${r.way} בדרך` : 'הכול מוכן לבנייה';
        return `<div class="n150-kcard${done ? ' done' : !r.open ? ' shut' : ''}"><b>${esc(r.n)}</b><span class="pb"><i style="width:${pct}%"></i><em>${r.built} מתוך ${r.need}</em></span><small class="${r.lack && !done && r.open ? 'lk' : ''}">${esc(sub)}</small>${act}</div>`; }).join('')}</div>`;
    map.take = (k) => { const [id, kk] = String(k).split('|'); goFix({ k: kk, prefer: id.split(':')[0] }); };
    map.why = (k) => { K.H.persist(); try { ext.kit.home() && (document.querySelector('.b41-homeL') ? null : null); } catch (e) { /* */ } why(k); };
  }
  function actFor(r) {
    const f = (flagsOf() || []).find((q) => q.id === r.id); if (!f) return '';
    if (f.state === 'ready') return `<button class="b41-btn y" data-a="take" data-k="${r.id}|${r.k}">קח משימה</button>`;
    if (f.state === 'lack' && f.fix) return `<button class="b41-btn w" data-a="take" data-k="${r.id}|${f.fix.k}">${({ hovala: 'הבא אבן', bkia: 'בקע אבן', choma: 'בנה נדבך' })[f.fix.k] || 'מה חסר?'}</button>`;
    return '';
  }

  /* ───────── the home's bottom-left: the weekly strip, the Rosh Chodesh box, the half shekel ───────── */
  function homeHtml() {
    const w = N.week(), rc = N.rcBox(), ad = N.adar();
    let h = '<div class="n150-hb">';
    if (w) { const nx = w.next, due = w.due.length; h += `<button class="b41-btn n150-wk" data-a="x150" data-k="goal"><small>יעד השבוע של ההר${due ? ' · תיבה מחכה!' : ''}</small><b class="b41-t">${chestSvg(1)} ${w.n} מתוך ${nx ? nx.at : w.top}</b><span class="n150-wkbar"><i style="width:${Math.min(100, (w.n / w.top) * 100)}%"></i>${w.tiers.map((T) => `<u class="${T.paid ? 'on' : T.reached ? 'on due' : ''}" style="right:${(T.at / w.top) * 100}%">${T.paid ? '✓' : ''}</u>`).join('')}</span></button>`; }
    if (rc) h += `<button class="b41-btn n150-chest${rc.isRC && !rc.paid ? ' due' : ''}" data-a="x150" data-k="rc"><span class="e">${rc.paid ? chestSvg(1.1, true) : chestSvg(1.1)}</span>${rc.isRC ? (rc.paid ? 'נפתחה' : 'ראש חודש!') : `ר"ח ${esc(rc.month)}`}<small>${rc.isRC ? (rc.paid ? 'חודש טוב' : 'גע לפתוח') : 'נפתחת בר"ח'}</small></button>`;
    if (ad && ad.on) h += `<button class="b41-btn n150-chest${ad.placed ? '' : ' due'}" data-a="x150" data-k="adar"><span class="e">${shekelSvg(1.1)}</span>מחצית השקל<small>${ad.placed ? 'בתיבת ההר ✓' : 'הניחו בתיבה'}</small></button>`;
    return h + '</div>';
  }
  async function homeAct(k) {
    const home = K.home(); if (!home) return;
    if (k === 'goal') { K.screen('team'); return; }
    if (k === 'rc') {
      const r = N.openRC();
      if (r.notYet) { toast(home, `תיבת ראש חודש מחכה לכם כל החודש ונפתחת בראש חודש ${N.rcBox().month}. בפנים: ${N.rcBox().d} דינר. אין בה הגרלה, ואין נקודות כפולות.`); return; }
      if (r.closed) { toast(home, 'בשבת ההר שובת. התיבה מחכה לכם'); return; }
      if (r.again || !r.d) { toast(home, 'התיבה של החודש כבר נפתחה. חודש טוב!'); return; }
      persist(); await openChest(home, r.d, 'תיבת ראש חודש'); K.refreshHome(); return;
    }
    if (k === 'adar') {
      const a = N.adar(); if (!a || !a.on) return;
      if (a.placed) { toast(home, 'מחצית השקל שלכם כבר בתיבת ההר. "העשיר לא ירבה והדל לא ימעיט" (שמות ל, טו): כל ילד נותן בדיוק אותו דבר.'); return; }
      const r = N.placeShekel(); if (r.closed) { toast(home, 'בשבת ההר שובת. האסימון מחכה לכם'); return; }
      persist(); await shekelRite(home);
      toast(home, 'הנחתם את מחצית השקל בתיבת ההר! אותו אסימון לכל ילד, בחינם, פעם בשנה באדר. (המחשה בהשראת שמות ל, יא–טו)'); K.refreshHome();
    }
  }
  /** round 1: the half shekel is a rite, bigger than a chest — the token waits over the hill's box; a touch drops it in, the box glows */
  async function shekelRite(parent) {
    const L = document.createElement('div'); L.className = 'n150-open';
    L.innerHTML = `<div class="b41-t" style="font-size:22px">מחצית השקל</div><div class="box" role="button" style="font-size:64px;height:80px">${shekelSvg(1.2)}</div><div class="box" style="font-size:96px;cursor:default">${chestSvg(1.25)}</div><div class="hint">גע באסימון כדי להניח אותו בתיבת ההר</div>`;
    parent.appendChild(L); const [coin, box] = L.querySelectorAll('.box'), hint = L.querySelector('.hint');
    await new Promise((res) => coin.addEventListener('click', res, { once: true }));
    K.snd('coin', { level: 2 }); coin.style.transition = 'transform .55s cubic-bezier(.5,0,.8,.4),opacity .55s'; coin.style.transform = 'translateY(110px) scale(.5)'; coin.style.opacity = '0';
    await new Promise((r) => setTimeout(r, 560));
    box.style.filter = 'drop-shadow(0 0 28px #FFD24A)'; box.classList.add('sh'); K.snd('fanfare', { level: 3 }); K.buzz([20, 40, 30]); K.fireworks(L, 34);
    hint.textContent = 'אותו אסימון לכל ילד. ההר כולו שותף.';
    await new Promise((r) => setTimeout(r, 1600));
    L.style.transition = 'opacity .25s'; L.style.opacity = '0'; setTimeout(() => L.remove(), 260);
  }
  /* ───────── the four materials in the top bar ───────── */
  function chips() {
    const ms = N.mats(site(), busy());
    const w2 = (() => { try { return !!(globalThis.__N154 && globalThis.__N154.W.open().crews); } catch (e) { return false; } })();   // ── b154 ── (wave 2 open: the stone chip is the hill's store's, build 154) ── /b154 ──
    return ms.filter((m) => m.on && !(w2 && m.k === 'even')).map((m) => `<div class="b41-res n150-m${m.on ? '' : ' off'}" data-r="m-${m.k}" data-ext="1" title="${esc(m.n)}"><span class="e">${m.ico}</span><span>${m.on ? fmt(m.free) : '–'}</span></div>`).join('');
  }
  function explainMats(kind, parent) {
    const ms = N.mats(site(), busy());
    const d = document.createElement('div'); d.className = 'b41-dlg';
    d.innerHTML = `<div><h3 class="b41-t">${ms.filter((m) => m.on).map((m) => `${m.ico} ${esc(m.n)}: ${m.free} במחסן`).join(' · ')}</h3><div class="b41-why" style="text-align:right">${ms.filter((m) => m.on).map((m) => `<span>${esc(m.why)}.</span>`).join('')}${ms.some((m) => !m.on) ? `<span>${ms.filter((m) => !m.on).map((m) => m.ico).join(' ')} ${ms.filter((m) => !m.on).map((m) => m.n).join(', ')} יגיעו בהמשך.</span>` : ''}</div><div class="row"><button class="b41-btn y" data-a="ok">הבנתי</button></div></div>`;
    parent.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-a="ok"]')) d.remove(); });
  }

  return { table, drawTeam, drawRank, drawKamut, homeHtml, homeAct, chips, explainMats, teamDot: () => { const w = N.week(); return w ? w.due.length : 0; } };
}

/* the review page's sample (#team150-demo): how the screens look with a shared hill — marked "הדגמה" on every screen, never saved */
const DEMO_FRIENDS = [
  { n: 'נועה', role: 'סגנית', doing: 'עכשיו: חומת הענקים · דרום', av: '👧', val: 11 },
  { n: 'איתי', role: 'חבר', doing: 'עכשיו: מושך אבן גדולה', av: '👦', val: 8 },
  { n: 'שירה', role: 'חברה', doing: 'עכשיו: מהמחצבה לאתר', av: '👧', val: 6 },
  { n: 'אורי', role: 'חבר', doing: 'לא מחובר', av: '👦', val: 3 },
  { n: 'מיכאל', role: 'חבר', doing: 'לא מחובר', av: '👦', val: 0 },
];
const DEMO_LEAGUE = [
  { n: 'הר הזיתים הקטן', av: '🏔️', m: 7, v: 14.2 }, { n: 'בוני החומה', av: '🧱', m: 9, v: 12.8 }, { n: 'ההר של נועה', av: '⛰️', m: 6, v: 11.5, me: true },
  { n: 'שער ניקנור', av: '🚪', m: 8, v: 10.9 }, { n: 'המחצבה הצפונית', av: '⛏️', m: 5, v: 9.4 }, { n: 'אבני הגזית', av: '🪨', m: 10, v: 8.7 },
];
export { WEEK_TIERS, STATES, MATS };
