/* ── build 163 ── h163/ui163.js — wave 7's screens over the world (DOM): the way picker, the parents' gate, the bundle's send and
 * receive, the friend's role, the bubbles (short tap = the last icon, long press = the wheel of six; "צריך!" plants a pennant that stays
 * until handled), the shared summary and the flag. Children's phones, landscape: big buttons (≥ 56 dp), short words, no free text
 * between children ever (closed lists only). */
import { HOOKS, GOAL_STARS, weekOf, isFriday, TITLES, ICONS } from './plan163.js';
import { make, receive, WHY, NICKS, SYMBOLS } from './bundle163.js';
import { STYLE } from './m-yachad.js';

const css = (b) => `min-width:112px;min-height:56px;border-radius:16px;border:2px solid ${b.off ? '#666' : b.bubble ? '#9FD08A' : '#FFE9A0'};background:${b.off ? '#333' : b.gold ? '#C08A1A' : b.bubble ? '#2E5A3A' : '#3A2E5A'};color:${b.off ? '#999' : '#FFF'};font:800 16px Heebo,system-ui,sans-serif;padding:6px 12px`;
/** a DOM card over the world; resolves with the button's value (an input, when asked for, comes back as { v, text }) */
export function card(html, buttons, o = {}) {
  return new Promise((res) => {
    const el = document.createElement('div'); el.className = 'h109-ui h160-card h161-card h163-card';
    el.style.cssText = 'position:fixed;inset:0;z-index:72;display:flex;align-items:center;justify-content:center;background:rgba(5,10,25,.55);direction:rtl;font-family:Heebo,system-ui,sans-serif';
    el.innerHTML = `<div style="background:linear-gradient(#2A2140,#17122A);border:2px solid #E9C46A;border-radius:22px;padding:14px 18px;max-width:min(94vw,660px);max-height:92vh;overflow:auto;color:#FFF6E0;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.6)">${html}${o.input ? `<div style="margin-top:10px"><input class="in" dir="ltr" autocomplete="off" spellcheck="false" placeholder="${o.input}" style="width:min(80vw,460px);min-height:48px;border-radius:12px;border:2px solid #E9C46A;background:#0E0A1A;color:#FFF;font:600 15px system-ui;padding:4px 10px"></div>` : ''}<div class="b" style="display:flex;gap:10px;justify-content:center;margin-top:12px;flex-wrap:wrap"></div></div>`;
    const B = el.querySelector('.b'), I = el.querySelector('.in');
    if (I && o.value) I.value = o.value;
    for (const b of buttons) { const x = document.createElement('button'); x.textContent = b.label; x.disabled = !!b.off; if (b.v != null) x.dataset.v = String(b.v); x.style.cssText = css(b); x.onclick = () => { el.remove(); res(I ? { v: b.v, text: I.value.trim() } : b.v); }; B.appendChild(x); }
    document.body.appendChild(el);
  });
}
const circles = (n, need) => '●'.repeat(Math.min(n, need)) + '○'.repeat(Math.max(0, need - n));
/** the three hooks of the week, as one line */
export function hooksLine(Y) { const w = weekOf(Y); return Object.entries(HOOKS).map(([h, H]) => `${H.ic} ${H.name} ${circles(w.hooks[h] | 0, H.need)}`).join(' · '); }

/** THE WAY PICKER (cond. 2): לבד / עם חבר על המכשיר / יש לי צרור; and, when open, the week's locked chamber and the keys journey */
export async function wayPick(M) {
  const Y = M.Y, st = M.st, w = weekOf(Y);
  for (;;) {
    const B = [
      { label: '🧑 לבד · עם עוזר ההר', v: 'solo', gold: Y.way !== 'friend' },
      { label: '👫 עם חבר על המכשיר', v: 'friend', gold: Y.way === 'friend' },
      { label: '📦 יש לי צרור', v: 'bundle', bubble: true },
    ];
    if ((st.rank | 0) >= 2 && (w.hooks.patachnu | 0) < 3) B.push({ label: '🔐 הלשכה הנעולה של השבוע', v: 'mafteach' });
    if ((st.rank | 0) >= 2 && (Y.keysIn || isFriday())) B.push({ label: '🗝 חילוף המשמרת', v: 'maftechot' });
    const inv = (Y.invites || []).length ? `<div style="margin-top:6px;font-size:14px;color:#CFF0C0">📩 הזמנות מחברים: ${Y.invites.map((x) => `${ICONS[x.st] || ''} ${x.from.sym} ${x.from.nick}`).join(' · ')} (רשות)</div>` : '';
    const v = await card(`<div style="font-size:20px;font-weight:800">איך עובדים היום?</div><div style="margin-top:6px;font-size:14px">${hooksLine(Y)}</div><div style="margin-top:4px;font-size:13px;opacity:.85">היעד שלכם השבוע: ⭐ ${Math.min(GOAL_STARS, myWeekStars(M))}/${GOAL_STARS}</div>${inv}`, B);
    if (v === 'bundle') { await bundleIn(M); continue; }
    if (v === 'friend') { Y.way = 'friend'; await friendWho(Y); return 'friend'; }
    if (v === 'mafteach' || v === 'maftechot') return v;
    Y.way = 'solo';
    // (rule 67 r1: the helper's style only after "לבד" was chosen — one tap, the last one is gold)
    const ks = Object.keys(STYLE);
    const sv = await card('<div style="font-size:19px;font-weight:800">איזה עוזר ההר היום?</div>', ks.map((k) => ({ label: `${({ diyuk: '🎯', zariz: '⚡', ragua: '🌿' })[k] || ''} ${STYLE[k].name}`, v: k, gold: k === Y.style })));
    if (sv) Y.style = sv;
    return 'solo';
  }
}
export const myWeekStars = (M) => { const w = weekOf(M.Y); return w.stars0 == null ? 0 : Math.max(0, (M.st.stars | 0) - (w.stars0 | 0)); };
/** the friend's nickname and symbol: closed lists (never a real name) */
async function friendWho(Y) {
  const f = Y.friend || { nick: NICKS[1], sym: SYMBOLS[1] };
  const B = NICKS.slice(0, 8).map((n, i) => ({ label: `${SYMBOLS[(i + 1) % SYMBOLS.length]} ${n}`, v: i, gold: n === f.nick }));
  const i = await card('<div style="font-size:19px;font-weight:800">החבר בוחר כינוי</div><div style="margin-top:4px;font-size:13px;opacity:.85">צד שמאל של המסך שלו, צד ימין שלכם</div>', B);
  Y.friend = { nick: NICKS[i | 0], sym: SYMBOLS[((i | 0) + 1) % SYMBOLS.length] };
}
/** the friend's role (two on one phone): his role's stations join the shift */
export async function friendRole(M, open, names, seqOf) {
  const roles = open.filter((r) => r !== 'memune');
  if (!roles.length) return null;
  // (rule 67 r1: the 2 s live demo — the first tap on a role plays its stations one by one and what it hands on; the second tap chooses)
  const r = await new Promise((res) => {
    const el = document.createElement('div'); el.className = 'h109-ui h160-card h161-card h163-card';
    el.style.cssText = 'position:fixed;inset:0;z-index:72;display:flex;align-items:center;justify-content:center;background:rgba(5,10,25,.55);direction:rtl;font-family:Heebo,system-ui,sans-serif';
    el.innerHTML = `<div style="background:linear-gradient(#2A2140,#17122A);border:2px solid #E9C46A;border-radius:22px;padding:14px 18px;max-width:min(94vw,660px);color:#FFF6E0;text-align:center"><div style="font-size:19px;font-weight:800">${M.Y.friend.sym} ${M.Y.friend.nick}: איזה תפקיד?</div><div class="demo" style="margin-top:8px;min-height:44px;font-size:30px;letter-spacing:4px">👆 נגיעה אחת = רואים, שנייה = בוחרים</div><div class="b" style="display:flex;gap:10px;justify-content:center;margin-top:10px;flex-wrap:wrap"></div></div>`;
    const B = el.querySelector('.b'), demo = el.querySelector('.demo'); let shown = null, timers = [];
    const play = (role) => {
      timers.forEach(clearTimeout); timers = [];
      const seq = (seqOf ? seqOf(role) : []).slice(0, 4), ic = seq.map((k) => ICONS[k] || '');
      demo.style.fontSize = '30px';
      ic.forEach((_, i) => timers.push(setTimeout(() => { demo.innerHTML = ic.map((x, j) => `<span style="opacity:${j <= i ? 1 : 0.25};${j === i ? 'filter:drop-shadow(0 0 8px #FFD24A)' : ''}">${x}</span>`).join(' '); }, i * (1600 / Math.max(1, ic.length)))));
      timers.push(setTimeout(() => { demo.innerHTML = `${ic.join(' ')} <span style="color:#9FD08A">→ 🤲</span>`; }, 1700));
    };
    for (const role of [...roles, '']) {
      const x = document.createElement('button'); x.textContent = role ? names[role] || role : 'רק עוזר לי'; x.style.cssText = css({ bubble: !role });
      x.onclick = () => { if (role && shown !== role) { shown = role; [...B.children].forEach((b) => { b.style.borderColor = '#FFE9A0'; }); x.style.borderColor = '#9FD08A'; x.textContent = `✓ ${names[role] || role}`; play(role); return; } timers.forEach(clearTimeout); el.remove(); res(role); };
      B.appendChild(x);
    }
    document.body.appendChild(el);
  });
  M._roleB = r || null;   // (the friend chooses first; begin() merges his role into the shift)
  return r || null;
}
/** the parents' gate (one, for sending and receiving): an adult's sum */
export async function parents(Y) {
  if (Y.parents) return true;
  const v = await card('<div style="font-size:18px;font-weight:800">מבוגר: כמה זה 6 × 7?</div><div style="margin-top:4px;font-size:13px;opacity:.85">צרורות נשלחים בקישור. מבוגר מפעיל פעם אחת</div>', [{ label: '36', v: 36 }, { label: '42', v: 42 }, { label: '48', v: 48 }, { label: '54', v: 54 }, { label: 'לא עכשיו', v: 0 }]);
  if (v === 42) { Y.parents = true; return true; }
  return false;
}
/** receive: the code pasted (or arrived in the link) — all checked before the world changes */
export async function bundleIn(M, code) {
  const Y = M.Y;
  if (!(await parents(Y))) return null;
  let c = code;
  if (!c) { const r = await card('<div style="font-size:18px;font-weight:800">📦 הדביקו את הקישור שקיבלתם</div>', [{ label: 'פתחו', v: 1, gold: true }, { label: 'ביטול', v: 0 }], { input: 'https://…#tz163=…' }); if (!r || !r.v) return null; c = r.text; }
  const m = /tz163=([A-Za-z0-9_-]+)/.exec(c || ''); if (m) c = m[1];
  const res = receive(Y, String(c || ''), { week: true });
  if (!res.ok) { await card(`<div style="font-size:17px">${WHY[res.why] || WHY.broken}</div>`, [{ label: 'הבנתי', v: 1 }]); return null; }
  const b = res.b, who = `${b.from.sym} ${b.from.nick}`;
  const what = b.k === 'item' ? `על המדף מחכה: ${({ etzim: 'גזרי עצים', evarim: 'האברים', mizrak: 'המזרק', machta: 'המחתה' })[b.item.shelf]} — אתם מוסרים הלאה` : b.k === 'gift' ? `הזמנה: ${ICONS[b.st] || ''} ${TITLES[b.st] || ''} (רשות, לא חובה)` : b.k === 'keys' ? `טבעת המפתחות עם ${b.plates.length} לוחיות — בחילוף המשמרת` : b.k === 'thanks' ? (b.st ? `"עשיתי!" — ${ICONS[b.st] || ''} ${TITLES[b.st] || ''} מההזמנה שלכם 💛` : 'כרטיס תודה 💛') : 'חלק לפאזל המפתחות';
  await card(`<div style="font-size:18px;font-weight:800">הגיע בצרור של ${who}</div><div style="margin-top:8px;font-size:16px">${what}</div><div style="margin-top:6px;font-size:13px;opacity:.85">הלוחית ${b.from.sym} נתלתה על מוט הדגל של השבוע</div>`, [{ label: 'יופי!', v: 1, gold: true }]);
  return b;
}
/** send: a short link (navigator.share, else the clipboard; the link is shown too) */
export async function bundleOut(M, k, data) {
  const Y = M.Y;
  if (!(await parents(Y))) return null;
  const r = make(Y, k, data); if (!r.ok) { await card(`<div>${WHY[r.why] || WHY.broken}</div>`, [{ label: 'הבנתי', v: 1 }]); return null; }
  const url = `${location.origin}${location.pathname}#tz163=${r.code}`;
  let how = 'הקישור הועתק';
  try { if (navigator.share) { await navigator.share({ text: `צרור מהמקדש: ${url}` }); how = 'נשלח'; } else { await navigator.clipboard.writeText(url); } } catch (e) { how = 'העתיקו את הקישור:'; }
  await card(`<div style="font-size:17px;font-weight:800">📦 ${how}</div><div dir="ltr" style="margin-top:8px;font-size:11px;word-break:break-all;opacity:.85;user-select:all">${url}</div>`, [{ label: 'סגירה', v: 1 }]);
  return r.b;
}

/* ───────── the bubbles ───────── */
export const BUB = Object.freeze({ need: { ic: '🙋', w: 'צריך!' }, ready: { ic: '✅', w: 'מוכן!' }, thanks: { ic: '💛', w: 'תודה!' }, coming: { ic: '🏃', w: 'אני בא!' }, bravo: { ic: '👏', w: 'כל הכבוד!' }, wait: { ic: '✋', w: 'רגע' } });
const HELPER_ANS = { need: 'coming', thanks: 'bravo', ready: 'thanks', bravo: 'thanks', wait: 'ready', coming: 'ready' };
let BB = null;
/** the bubble button (top-left), its wheel, the pennant; solo: עוזר ההר answers each one */
export function bubbles(M, on, gesture) {
  if (!on) { if (BB) { BB.el.remove(); BB.flag && BB.flag.remove(); BB = null; } return; }
  if (BB) return;
  const el = document.createElement('div'); el.className = 'h109-ui h163-bub';
  el.style.cssText = 'position:fixed;left:12px;top:108px;z-index:60;width:58px;height:58px;border-radius:50%;background:#2E5A3A;border:3px solid #9FD08A;display:flex;align-items:center;justify-content:center;font-size:28px;touch-action:none;user-select:none';
  el.textContent = '💬'; document.body.appendChild(el);
  BB = { el, last: 'ready', flag: null, opened: 0 };
  let t0 = 0, timer = 0;
  const show = (k, who) => {
    const b = BUB[k], p = document.createElement('div'); p.className = 'h109-ui';
    p.style.cssText = `position:fixed;${who ? 'left:84px' : 'left:84px'};top:${who ? 172 : 110}px;z-index:61;background:${who ? '#2A3A5A' : '#3A2E5A'};border:2px solid #FFE9A0;border-radius:18px;padding:6px 14px;color:#FFF;font:800 18px Heebo,system-ui;direction:rtl;pointer-events:none`;
    p.textContent = `${who ? who + ': ' : ''}${b.ic} ${b.w}`; document.body.appendChild(p);
    setTimeout(() => p.remove(), 1600);
  };
  const send = (k) => {
    BB.last = k; show(k, null);
    if (BB.flag && (k === 'coming' || k === 'ready')) { BB.flag.remove(); BB.flag = null; }
    // (rule 67 r1: the answer is a gesture IN the world — the partner bows for a thanks, comes over for a "need", raises a hand…)
    const ans = HELPER_ANS[k];
    setTimeout(() => { if (!BB) return; try { gesture && gesture(k, ans); } catch (e) { /* */ } if (M.Y.way !== 'friend') { show(ans, 'עוזר ההר'); if (k === 'need' && BB.flag) setTimeout(() => { if (BB && BB.flag) { BB.flag.remove(); BB.flag = null; } }, 2200); } }, 700);
  };
  /** "צריך!": the pennant comes out of the wheel under the finger; drag it to where help is needed and let go — it is planted there
   *  and stays until handled ("אני בא!" / "מוכן!", or a tap on it) */
  const plant = (x0, y0) => {
    if (BB.flag) { BB.flag.remove(); BB.flag = null; }
    const f = document.createElement('div'); f.className = 'h109-ui';
    f.style.cssText = `position:fixed;left:${x0 - 22}px;top:${y0 - 40}px;z-index:63;font-size:34px;touch-action:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))`;
    f.textContent = '🚩'; document.body.appendChild(f); BB.flag = f;
    let drag = true;
    const mv = (e) => { if (!drag) return; f.style.left = `${e.clientX - 22}px`; f.style.top = `${e.clientY - 40}px`; };
    const upF = () => { if (!drag) return; drag = false; removeEventListener('pointermove', mv, true); removeEventListener('pointerup', upF, true); f.style.zIndex = '60'; f.style.animation = 'none'; f.onclick = () => { f.remove(); if (BB) BB.flag = null; }; send('need'); };
    addEventListener('pointermove', mv, true); addEventListener('pointerup', upF, true);
  };
  const wheel = () => {
    const w = document.createElement('div'); w.className = 'h109-ui';
    w.style.cssText = 'position:fixed;inset:0;z-index:62;background:rgba(5,10,25,.35)';
    const ks = Object.keys(BUB), cx = 120, cy = 210, R = 88;
    ks.forEach((k, i) => { const a = -Math.PI / 2 + (i / ks.length) * Math.PI * 2, b = document.createElement('button');
      b.style.cssText = `position:fixed;left:${cx + R * Math.cos(a) - 36}px;top:${cy + R * Math.sin(a) - 36}px;width:72px;height:72px;border-radius:50%;border:2px solid #FFE9A0;background:#3A2E5A;color:#FFF;font:800 12px Heebo,system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center`;
      b.innerHTML = `<span style="font-size:24px">${BUB[k].ic}</span>${BUB[k].w}`;
      if (k === 'need') b.onpointerdown = (e) => { e.stopPropagation(); e.preventDefault(); w.remove(); plant(e.clientX, e.clientY); };
      else b.onclick = (e) => { e.stopPropagation(); w.remove(); send(k); };
      w.appendChild(b); });
    w.onclick = () => w.remove();
    // (cond. 5: the 1.5 s pause only when the wheel is opened again soon after)
    const again = performance.now() - BB.opened < 4000; BB.opened = performance.now();
    if (again) { w.style.pointerEvents = 'none'; w.style.opacity = '.5'; setTimeout(() => { w.style.pointerEvents = 'auto'; w.style.opacity = '1'; }, 1500); }
    document.body.appendChild(w);
  };
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); t0 = performance.now(); timer = setTimeout(() => { timer = 0; wheel(); }, 450); });
  el.addEventListener('pointerup', (e) => { e.preventDefault(); if (timer) { clearTimeout(timer); timer = 0; if (BB.last === 'need') { const r = el.getBoundingClientRect(); plant(r.x + 90, r.y + 30); setTimeout(() => { const f = BB && BB.flag; if (f) f.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); dispatchEvent(new PointerEvent('pointerup')); }, 50); } else send(BB.last); } });
}

/** THE SHARED SUMMARY (cond. 14): 7–9 s, gold lines, "משמרת יחד" for two, no best player, no double score; the flag on Friday */
export async function summary(M, sum, raised) {
  const Y = M.Y, w = weekOf(Y), friend = sum && sum.way === 'friend';
  const lines = [];
  // (rule 67 r1: words only for "together" and the thanks; the hooks as symbols; the goal and the flag were on the screens before)
  const hooks = Object.entries(HOOKS).map(([h, H]) => `<span style="margin:0 8px">${H.ic}<span style="font-size:14px;letter-spacing:2px">${circles(w.hooks[h] | 0, H.need)}</span></span>`).join('');
  const html = `<div style="font-size:22px;font-weight:800;color:#FFE9A0">${friend ? `🤝 משמרת יחד: ${Y.friend.sym} ${Y.friend.nick} ואתם` : '🤝 עבדתם עם עוזר ההר'}</div><div style="margin-top:10px;font-size:26px">${hooks}</div>${(Y.thanksIn || []).length ? `<div style="margin-top:8px;font-size:16px;color:#FFE9A0">💛 תודה מ־${Y.thanksIn.slice(-3).map((t) => t.from.sym).join(' ')}</div>` : ''}`;
  const did = (M.st.y && M.st.y.didFor) || null;
  const B = [{ label: 'הלאה', v: 0, gold: true }, did ? { label: `💛 שלחו "עשיתי!" ל־${did.from.sym} ${did.from.nick}`, v: 2, bubble: true } : { label: '📦 שלחו צרור לחבר', v: 1, bubble: true }];
  const auto = new Promise((r) => setTimeout(() => r('auto'), 9000));
  const v = await Promise.race([card(html, B), auto]);
  if (v === 'auto') { document.querySelectorAll('.h163-card').forEach((e) => e.remove()); return; }
  if (v === 1) await sendMenu(M);
  if (v === 2 && did) { const ok = await bundleOut(M, 'thanks', { bub: 'ready', st: did.st }); if (ok) M.st.y.didFor = null; }
}
/** what can be sent: thanks, the keys, an invitation, the last shelf */
export async function sendMenu(M) {
  const Y = M.Y, s = M.st.lastShelf;
  const B = [{ label: '💛 כרטיס תודה', v: 'thanks' }, { label: '🗝 טבעת המפתחות', v: 'keys', off: !(Y.plates || []).length }, { label: '📩 השאר לי עבודה (הזמנה)', v: 'gift' }];
  if (s) B.push({ label: '🤲 מה שעל המדף', v: 'item' });
  B.push({ label: 'ביטול', v: '' });
  const k = await card('<div style="font-size:18px;font-weight:800">מה שולחים?</div><div style="margin-top:4px;font-size:13px;opacity:.85">רק נתוני משחק. בלי שמות, בלי ניקוד</div>', B);
  if (!k) return;
  if (k === 'thanks') await bundleOut(M, 'thanks', { bub: 'thanks' });
  if (k === 'keys') await bundleOut(M, 'keys', { plates: (Y.plates || []).slice(-12) });
  if (k === 'item') await bundleOut(M, 'item', { item: s });
  if (k === 'gift') {
    const sh = M.st.shift || {}, done = Object.keys((sh && sh.res) || {}).filter((x) => x in ICONS);
    const pick = ['kiyor', 'deshen', 'maaracha', 'dam', 'nerot', 'madaf'].filter((x) => !done.length || done.includes(x) || x === 'madaf').slice(0, 4);
    const st = await card('<div style="font-size:18px;font-weight:800">איזו עבודה להשאיר לחבר?</div><div style="margin-top:4px;font-size:13px;opacity:.85">עותק: גם אתם עדיין יכולים לעשות אותה</div>', pick.map((x) => ({ label: `${ICONS[x]} ${TITLES[x]}`, v: x })));
    if (st) await bundleOut(M, 'gift', { st, lv: Math.max(1, Math.min(3, M.st.lv[st] | 0 || 1)) });
  }
}
