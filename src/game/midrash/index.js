/* ── m147 ── midrash/index.js — בית המדרש (docs/specs/beit-midrash-he.md v3, approved by ירון 2.12.2026). BUILD 147 = the prototype
 * the spec orders before wave 1 (§14): the two risky mechanics, "בודק המומים" (§3.6) and the combined test "תיק קרבן" (§7), on the
 * real base: points through BASE.addPoints, the end screen BASE.summary, the home button BASE.homeSlot('midrash').
 *   mountMidrash({ game })   (main.js)  ·  links: #midrash (the hub) · #bodek1…#bodek4 · #tik
 *   window.__MIDRASH = { open, play, state, model }  (robots)
 * Touches the base only through the hall's adapter (../ulam/base.js), the one door the hall already uses.
 * ──────────────────────────────────────────────────────────────────────────── */
import * as M from './model.js';
import * as B from '../ulam/base.js';
import { BASE } from '../base141/api.js';
import { el, btn, esc } from '../ulam/kit.js';
import * as BOD from './bodek/index.js';
import * as TIK from './tik/index.js';

const SND = { tick: 'ui', stamp: 'thud', lock: 'win3', no: 'm3fail', perfect: 'fanfare' };
const sfx = (n, o) => B.sfx(SND[n] || n, o), haptic = (ms) => B.haptic(ms);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const state = () => M.norm(B.saveObj());
let root = null, mounted = false;

function css() {
  if (document.getElementById('m147-css')) return;
  const s = document.createElement('style'); s.id = 'm147-css';
  s.textContent = `.m147{position:fixed;inset:0;z-index:9000;direction:rtl;font-family:"Heebo",sans-serif}
.m147 .u-btn{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}.m147 .u-btn.u-press{transform:scale(.94)}
.mh{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 0%,#5A3E22,#24160A);color:#FFF4D8;display:flex;flex-direction:column}
.mh-top{display:flex;align-items:center;gap:12px;padding:8px 14px}.mh-top h2{margin:0;font-size:22px;font-weight:900}.mh-top small{opacity:.7}.mh-purse{margin-inline-start:auto;min-width:120px}
.mh-grid{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:6px 16px 16px;min-height:0}
.mh-card{border-radius:20px;padding:14px;background:linear-gradient(#FFF6DE,#E9D3A2);color:#2E2014;box-shadow:0 5px 0 #8A6A30,0 10px 22px #0006;display:flex;flex-direction:column;gap:8px;overflow:auto}
.mh-card h3{margin:0;font-size:19px;font-weight:900}.mh-card p{margin:0;font-size:13px;line-height:1.4;color:#5A4430}
.mh-lv{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto}.mh-lv .u-btn{flex:1;min-width:70px;min-height:56px;border-radius:16px;border:0;font-weight:900;font-size:15px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 4px 0 #8A5208;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
.mh-lv .u-btn small{font-weight:700;font-size:11px;opacity:.8}.mh-lv .u-btn.lock{background:#CFC6B4;box-shadow:none;color:#6A6050}
.mh-x{width:44px;height:44px;border-radius:50%;border:0;background:#ffffff22;color:#fff;font-size:18px}
.mh-note{font-size:12px;opacity:.75;padding:0 16px 10px}
${BOD.BODEK_CSS}${TIK.TIK_CSS}`;
  document.head.appendChild(s);
}
function layer() { if (!root) { css(); root = el('div', 'm147'); document.body.appendChild(root); B.hold(true); } return root; }   // (the world's loop waits while we are open: one 3D scene at a time)
export function close() { if (root) { root.remove(); root = null; B.hold(false); } }

/** the hub of the prototype: the two mechanics, the levels and their mastery */
export function open() {
  const R = layer(); R.innerHTML = '';
  const m = state();
  const st = (g, l) => M.STATE_HE[M.level(m, g, l).st];
  const h = el('div', 'mh');
  h.innerHTML = `<div class="mh-top"><h2>בית המדרש</h2><small>אב-טיפוס: שתי המכניקות הראשונות</small><div class="mh-purse"></div></div>
    <div class="mh-grid"><div class="mh-card" data-g="bodek"><h3>בודק המומים</h3><p>בהמה מגיעה לשער עם פתק הבעלים. בודקים אותה מכל הצדדים מול ספר הבדיקה, ומסמנים סתירה. ״כשר״ רק אחרי שכל הבדיקות נעשו. כל שלוש בהמות נבדקות יחד.</p><div class="mh-lv"></div></div>
    <div class="mh-card" data-g="tik"><h3>תיק קרבן</h3><p>מבחן משולב: מהרמזים שבזירה מסיקים איזה קרבן זה, וממלאים את הכרטיס: איפה נשחט, למי נאכל, איפה ועד מתי. הכרטיס נבדק כולו.</p><div class="mh-lv"></div></div></div>
    <div class="mh-note">דרגות, לשוניות ושאר המשחקים מגיעים בגל 1, אחרי שירון יבדוק את האב-טיפוס.</div>`;
  R.appendChild(h);
  h.querySelector('.mh-top').appendChild(btn('mh-x', '✕', close, { sfx, label: 'יציאה' }));
  try { B.purseBar(h.querySelector('.mh-purse')); } catch (e) { /* */ }
  const L = h.querySelector('[data-g=bodek] .mh-lv');
  for (const lv of [1, 2, 3, 4]) {
    const open1 = lv === 1 || ['baki', 'shalet'].includes(M.level(m, 4, lv - 1).st) || (globalThis.__M147_ALL === true);
    const b = btn('mh-l' + (open1 ? '' : ' lock'), `רמה ${lv}<small>${open1 ? st(4, lv) : 'נפתחת ב״בקיא״ ברמה ' + (lv - 1)}</small>`, () => { if (open1 || confirmLocked()) play('bodek', lv); }, { sfx });
    L.appendChild(b);
  }
  h.querySelector('[data-g=tik] .mh-lv').appendChild(btn('mh-l', `שחק<small>${esc(st(5, 2))}</small>`, () => play('tik', 2), { sfx }));
}
function confirmLocked() { return false; }

/** play one round, pay, show the base's summary */
export async function play(game, lv = 1, extra = {}) {
  const R = layer(); R.innerHTML = '';
  const purseBar = (e) => B.purseBar(e);
  let out, results, group;
  if (game === 'bodek') {
    out = await BOD.run(R, { level: lv, seed: extra.seed, sfx, haptic, purseBar });
    if (!out) return open();
    results = M.tripleResults(out.triples); group = 4;
  } else {
    out = await TIK.run(R, { seed: extra.seed, sfx, haptic, purseBar });
    if (!out) return open();
    results = out.cards.map((c) => ({ id: c.id, ok: !!c.firstOk })); group = 5; lv = 2;
  }
  const m = state();
  const r = M.scoreRound(m, { group, level: lv, game, date: today(), results });
  let firstRank = false;
  if (m.rank < 1) { m.rank = 1; firstRank = true; }
  B.persist();
  if (r.pay.total) B.addPoints(r.pay.total, 'midrash:' + game);
  if (firstRank) { try { BASE.grantItem('midrash-rank-1', 'midrash'); } catch (e) { /* */ } }
  if (r.grade === 'perfect') sfx('perfect');
  const rows = [
    { label: 'נכון בניסיון ראשון', value: `${r.right} מתוך ${r.total}` },
    { label: 'מצב הרמה', value: M.STATE_HE[r.before] === M.STATE_HE[r.after] ? M.STATE_HE[r.after] : `${M.STATE_HE[r.before]} ← ${M.STATE_HE[r.after]}`, gold: r.before !== r.after },
  ];
  if (r.due.length) rows.push({ label: 'נכנסו לחזרה מחר', value: String(r.due.length) });
  if (firstRank) rows.push({ label: 'דרגה', value: 'כהן קטן', gold: true });
  const stars = { fail: 0, ok: 1, good: 2, perfect: 3 }[r.grade];
  const title = game === 'bodek' ? `בודק המומים · רמה ${lv}` : 'תיק קרבן';
  const ans = B.summary({ game: 'midrash-' + game, title, stars, pts: r.pay.total, perfect: r.grade === 'perfect', rows, next: 'סיבוב נוסף', noWork: true, homeLabel: 'לבית המדרש', noNext: true });
  if (!ans) { open(); return r; }
  const a = await ans;
  if (a === 'again') return play(game, lv);
  if (a === 'home') { close(); try { BASE.openHome(); } catch (e) { /* */ } return r; }
  open();
  return r;
}

function fromHash() {
  const h = decodeURIComponent(location.hash || '');
  const mm = h.match(/#(midrash|bodek|tik)(\d)?(?:$|[#&?])/);
  if (!mm) return;
  if (mm[1] === 'midrash') open();
  else if (mm[1] === 'bodek') play('bodek', Math.max(1, Math.min(4, +(mm[2] || 1))));
  else play('tik', 2);
}
export function mountMidrash(o = {}) {
  if (mounted) { fromHash(); return; }
  mounted = true;
  if (o.game) { try { B.bindHost({ game: o.game }); } catch (e) { /* the hall binds the same host */ } }
  try {
    const icon = `<svg class="b41-ico" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M20 10 C14 6 7 6 3 8 V32 C7 30 14 30 20 34 C26 30 33 30 37 32 V8 C33 6 26 6 20 10 Z" fill="#FFF6DE" stroke="#8A5208" stroke-width="2"/><path d="M20 10 V34" stroke="#8A5208" stroke-width="2"/><path d="M7 14 H16 M7 18 H16 M7 22 H15 M24 14 H33 M24 18 H33 M25 22 H33" stroke="#C49A30" stroke-width="1.6"/></svg>`;
    BASE.homeSlot('midrash', { label: 'בית המדרש', icon, side: 'right', badge: () => Math.min(9, M.dueItems(state()).length), onTap: () => { try { BASE.closeHome(); } catch (e) { /* */ } open(); } });
  } catch (e) { /* the base is away: the links still work */ }
  addEventListener('hashchange', fromHash);
  setTimeout(fromHash, 0);
  window.__MIDRASH = { open, close, play, state, model: M };
}
