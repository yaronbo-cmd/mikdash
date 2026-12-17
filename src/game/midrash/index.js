/* ── m147 ── midrash/index.js — בית המדרש (docs/specs/beit-midrash-he.md v3, approved by ירון 2.12.2026). BUILD 147 = the prototype
 * the spec orders before wave 1 (§14): the two risky mechanics, "בודק המומים" (§3.6) and the combined test "תיק קרבן" (§7), on the
 * real base: points through BASE.addPoints, the end screen BASE.summary, the home button BASE.homeSlot('midrash').
 *   mountMidrash({ game })   (main.js)  ·  links: #midrash (the hub) · #bodek1…#bodek4 · #tik
 * WAVE 1 of build 147 (§14): the hub with three tabs (hub.js), the games שמות / מפת העזרה / סדר העבודה (games/), ranks 1–5 with the
 * memune (ranks.js, memune.js), the verified content of groups 1, 2, 9, 10, 12 (content.js, made by tools/midrash-content.mjs).
 *   links: #midrash · #tsofe-altar|menorah|kiyor|zahav|table (the 3D viewer, tsofe/) · #shemot-G-L · #mapa-G-L · #seder-G-L (e.g. #shemot-1-1) · #midrash-proto (the build-147 prototype hub)
 *   window.__MIDRASH = { open, play, state, model }  (robots)
 * Touches the base only through the hall's adapter (../ulam/base.js), the one door the hall already uses.
 * ──────────────────────────────────────────────────────────────────────────── */
import * as M from './model.js';
import * as B from '../ulam/base.js';
import { BASE } from '../base141/api.js';
import { el, btn, esc } from '../ulam/kit.js';
import * as BOD from './bodek/index.js';
import * as TIK from './tik/index.js';
import * as MAKOM from './tik/makom.js';
import * as AVODA from './tik/avoda.js';
import * as D from './data.js';
import * as RK from './ranks.js';
import * as HUB from './hub.js';
import * as MEM from './memune.js';
import * as SHEMOT from './games/shemot.js';
import * as MAPA from './games/mapa.js';
import * as SEDER from './games/seder.js';
import * as SHEARIM from './games/shearim.js';
import * as MIDOT from './games/midot.js';
import * as EIFO from './games/eifo.js';
import * as ARON from './games/aron.js';   // ── s173 ── "היכן הארון?" (sod spec §12)
import { loadSod, storeSod, aronOpen } from '../sod/save.js';
import { syncSod } from '../sod/bridge.js';
/** ── s173 ── what the secret earned on its own page is paid into the ONE purse, its titles handed in (sod/bridge.js) */
export function sodSync() { try { return syncSod(B.saveObj(), { addPoints: (n, why) => B.addPoints(n, why), grant: (id) => BASE.grantItem(id, 'sod'), persist: () => B.persist() }); } catch (e) { return null; } }
import { GAMES_CSS } from './games/common.js';
import * as TSOFE from './tsofe/index.js';
const GAMES = { shemot: SHEMOT.run, mapa: MAPA.run, seder: SEDER.run, shearim: SHEARIM.run, midot: MIDOT.run };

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
.mh-h{display:flex;align-items:center;gap:10px}.mh-ico{width:58px;height:58px;flex:none;filter:drop-shadow(0 3px 3px #0003)}
.mh-note{font-size:12px;opacity:.75;padding:0 16px 10px}
${BOD.BODEK_CSS}${TIK.TIK_CSS}${GAMES_CSS}${SHEARIM.SHEARIM_CSS}${MIDOT.MIDOT_CSS}${HUB.HUB_CSS}${MEM.MEMUNE_CSS}${TSOFE.TSOFE_CSS}${EIFO.EIFO_CSS}${ARON.ARON_CSS}`;
  document.head.appendChild(s);
}
function layer() { if (!root) { css(); root = el('div', 'm147'); document.body.appendChild(root); B.hold(true); } return root; }   // (the world's loop waits while we are open: one 3D scene at a time)
export function close() { if (root) { root.remove(); root = null; B.hold(false); } }

/** wave 1: the hub (spec §8) */
export function open() {
  sodSync();   // ── s173 ──
  const R = layer();
  const m = state();
  if (m.rank < 1 && (m.log || []).length) m.rank = 1;
  HUB.draw(R, m, { sfx, purseBar: (e) => B.purseBar(e), close, play: (k, g, l) => play(k, l, { group: g }), review, memune, tsofe, eifo: (mode) => eifo({ mode }), aron: () => aron(), sod: () => loadSod(B.saveObj()) });
}
/** the 3D viewer (§4): the tour always; apart + assembly once level 1 of group 2 is "בקיא" */
export async function tsofe(vessel) {
  const R = layer(); R.innerHTML = '';
  await TSOFE.run(R, { vessel, canExplode: D.isGood(state(), 2, 1) || globalThis.__M147_ALL === true, canShitot: (state().rank | 0) >= 9 || globalThis.__M147_ALL === true, sfx, haptic });
  open();
}
/** the rank-up at the memune (§6) */
async function memune(n) {
  const R = layer(); const m = state();
  const out = await MEM.run(R, { m, n, sfx, haptic, purseBar: (e) => B.purseBar(e), games: GAMES, grant: (id) => { try { BASE.grantItem(id, 'midrash'); } catch (e) { /* */ } }, persist: () => B.persist() });
  open();
  return out;
}
/** "אתגר מעורב" (§5.3, from rank 2): the items whose review is due, each in its own game; review rounds pay 10 a right item, no bonus */
async function review() {
  const R = layer(); R.innerHTML = '';
  const m = state(), due = D.dueUnits(m);
  const parts = [
    ['shemot', D.C.questions.filter((q) => due.shemot.includes(q.id))],
    ['mapa', D.C.tasks.filter((t) => due.mapa.includes(t.q)).map((t) => ({ ...t, Q: D.question(t.q) }))],
    ['seder', D.C.chains.filter((c) => due.seder.includes(c.id))],
    ['shearim', D.C.questions.filter((q) => due.shearim.includes(q.id))],
    ['midot', D.C.questions.filter((q) => due.midot.includes(q.id))],
  ].filter(([, u]) => u.length);
  let total = 0, right = 0, pay = 0;
  for (const [k, units] of parts) {
    R.innerHTML = '';
    const out = await GAMES[k](R, { units, sfx, haptic, purseBar: (e) => B.purseBar(e), title: 'אתגר מעורב', sub: D.GAME_HE[k] });
    if (!out) return open();
    // each item back in its own group-level (mastery and the review steps live there)
    const by = new Map();
    for (const r of out.results) { const it = D.item((D.question(r.id.split('#')[0]) || {}).item) || D.item((D.C.chains.find((c) => c.id === r.id.split('#')[0]) || {}).item); const key = it ? `${it.group}-${it.level}` : '0-0'; if (!by.has(key)) by.set(key, []); by.get(key).push(r); }
    const mm = state();
    for (const [key, results] of by) { const [g, l] = key.split('-').map(Number); const r = M.scoreRound(mm, { group: g, level: l, game: k, review: true, date: today(), results }); pay += r.pay.total; }
    total += out.results.length; right += out.results.filter((r) => r.ok).length;
  }
  B.persist();
  if (pay) B.addPoints(pay, 'midrash:review');
  const ans = B.summary({ game: 'midrash-review', title: 'אתגר מעורב', stars: { fail: 0, ok: 1, good: 2, perfect: 3 }[M.gradeOf(right, total)], pts: pay, rows: [{ label: 'נכון בניסיון ראשון', value: `${right} מתוך ${total}` }], noWork: true, homeLabel: 'לבית המדרש', noNext: true });
  if (ans) await ans;
  open();
}
/** the hub of the prototype (build 147): the two mechanics, the levels and their mastery — kept (#midrash-proto) */
export function openProto() {
  const R = layer(); R.innerHTML = '';
  const m = state();
  const st = (g, l) => M.STATE_HE[M.level(m, g, l).st];
  const h = el('div', 'mh');
  h.innerHTML = `<div class="mh-top"><h2>בית המדרש</h2><small>אב-טיפוס: שתי המכניקות הראשונות</small><div class="mh-purse"></div></div>
    <div class="mh-grid"><div class="mh-card" data-g="bodek"><div class="mh-h"><svg class="mh-ico" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="27" cy="36" rx="17" ry="12" fill="#FFFDF4" stroke="#7A5A30" stroke-width="2.5"/><circle cx="18" cy="31" r="5" fill="#fff" stroke="#7A5A30" stroke-width="2"/><circle cx="30" cy="27" r="6" fill="#fff" stroke="#7A5A30" stroke-width="2"/><ellipse cx="9" cy="33" rx="6" ry="5" fill="#3A2A1A"/><path d="M18 46v9M34 46v9" stroke="#3A2A1A" stroke-width="3.5" stroke-linecap="round"/><circle cx="46" cy="22" r="10" fill="#BFE3FF88" stroke="#8A5208" stroke-width="4"/><path d="M53 29l8 8" stroke="#8A5208" stroke-width="6" stroke-linecap="round"/></svg><h3>בודק המומים</h3></div><p>בהמה מגיעה לשער עם פתק הבעלים. בודקים אותה מכל הצדדים מול ספר הבדיקה, ומסמנים סתירה. ״כשר״ רק אחרי שכל הבדיקות נעשו. כל שלוש בהמות נבדקות יחד.</p><div class="mh-lv"></div></div>
    <div class="mh-card" data-g="tik"><div class="mh-h"><svg class="mh-ico" viewBox="0 0 64 64" aria-hidden="true"><path d="M6 18h20l5 6h27v30H6z" fill="#E0A848" stroke="#7A5A30" stroke-width="2.5" stroke-linejoin="round"/><rect x="14" y="28" width="38" height="22" rx="3" fill="#FFFDF4" stroke="#7A5A30" stroke-width="2"/><path d="M19 35h14M19 41h22M19 46h10" stroke="#B08A50" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="38" r="4.5" fill="#2E8B57"/></svg><h3>תיק קרבן</h3></div><p>מבחן משולב: מהרמזים שבזירה מסיקים איזה קרבן זה, וממלאים את הכרטיס: איפה נשחט, למי נאכל, איפה ועד מתי. הכרטיס נבדק כולו.</p><div class="mh-lv"></div></div></div>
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

/** wave 2, spec §7: a combined test ("תיק עבודה במקדש"): six cards; its best and its pass are kept in m.tests[id] (not in a level:
 *  a combined test spans groups); a card right the first time pays 20, a pass 80% (COMBO_PASS); the rank conditions read it */
export async function combo(game, extra = {}) {
  const R = layer(); R.innerHTML = '';
  const t = D.COMBOS.find((x) => x.game === game) || D.COMBOS[0];
  const out = await TIK.run(R, { seed: extra.seed, sfx, haptic, purseBar: (e) => B.purseBar(e), rules: game === 'tik2' ? MAKOM : game === 'tik3' ? AVODA : undefined, practice: D.comboState(state(), t.id).practice ? `תרגול מוקדם · חסר עוד: ${D.comboState(state(), t.id).waitAll.map((g) => D.GROUP_HE[g]).join(', ')} · לא נספר לדרגה` : '', advanced: D.comboState(state(), t.id).practice ? (id) => { const it = D.item(id); return !!it && D.comboState(state(), t.id).waitAll.includes(it.group); } : null });
  if (!out) return open();
  const right = out.cards.filter((c) => c.firstOk).length, of = out.cards.length;
  const m = state();
  m.tests = m.tests || {};
  const practice = D.comboState(m, t.id).practice;
  const rec = m.tests[t.id] || (m.tests[t.id] = { best: 0, of, tries: 0 });
  rec.tries++; rec.of = of;
  const pass = right >= Math.ceil(D.COMBO_PASS * of);
  // practice (given early, review round 1): its own best and "passed", never the test's — the rank waits for the full test
  if (practice) { rec.pBest = Math.max(rec.pBest || 0, right); } else rec.best = Math.max(rec.best, right);
  const first = pass && (practice ? rec.pPassed == null : rec.passed == null);
  if (first) { if (practice) rec.pPassed = m.days || 0; else rec.passed = m.days || 0; }
  if (m.rank < 1) m.rank = 1;
  B.persist();
  const pts = right * 20 + (first ? 100 : 0);
  if (pts) B.addPoints(pts, 'midrash:' + t.id);
  const grade = M.gradeOf(right, of);
  if (grade === 'perfect') sfx('perfect');
  const rows = [{ label: 'כרטיסים נכונים בניסיון ראשון', value: `${right} מתוך ${of}` }, { label: practice ? 'תרגול מוקדם' : 'המבחן', value: pass ? (practice ? 'עבר בתרגול · המבחן המלא כשכל הקבוצות יהיו פתוחות' : first ? 'עבר! (נרשם)' : 'עבר') : `עוברים ב-${Math.ceil(D.COMBO_PASS * of)} מתוך ${of}`, gold: first && !practice }];
  if (practice) rows.push({ label: 'לדרגה', value: `לא נספר: המבחן המלא כולל גם את ${D.comboState(m, t.id).waitAll.map((g) => D.GROUP_HE[g] + ' רמה 2').join(' ואת ')}` });
  const call = RK.calling(m);
  if (call && !call.blocked) rows.push({ label: 'הממונה קורא לך', value: call.prep ? 'מבחן מעבר' : RK.RANKS[call.n].he, gold: true });
  const ans = B.summary({ game: 'midrash-' + game, title: practice ? `תרגול מוקדם: ${t.he}` : `מבחן משולב: ${t.he}`, stars: { fail: 0, ok: 1, good: 2, perfect: 3 }[grade], pts, perfect: grade === 'perfect', rows, next: 'שוב', noWork: true, homeLabel: 'לבית המדרש', noNext: true });
  if (!ans) { open(); return { right, of, pass }; }
  const a = await ans;
  if (a === 'again') return combo(game);
  open();
  return { right, of, pass };
}
/** wave 3: "איפה אני" (spec §3.2 מפת העזרה רמה 4, GeoGuessr; opens at rank 8). Not a content level: its best is kept in m.tests.eifo
 *  per mode; it pays 10 for each place right, only above the best already paid for that mode (like the hall: payment on improvement) */
export async function eifo(extra = {}) {
  const R = layer(); R.innerHTML = '';
  const mode = extra.mode || 'look';
  const out = await EIFO.run(R, { mode, seed: extra.seed, sfx, haptic, purseBar: (e) => B.purseBar(e) });
  if (!out) return open();
  const right = out.results.filter((r) => r.ok).length, of = out.results.length;
  const m = state(); m.tests = m.tests || {};
  const rec = m.tests.eifo || (m.tests.eifo = {});
  const was = rec[mode] || 0, pts = Math.max(0, right - was) * 10 + (right === of && was < of ? 40 : 0);
  rec[mode] = Math.max(was, right);
  B.persist();
  if (pts) B.addPoints(pts, 'midrash:eifo');
  const grade = M.gradeOf(right, of);
  if (grade === 'perfect') sfx('perfect');
  const rows = [{ label: 'מקומות נכונים', value: `${right} מתוך ${of}` }, { label: 'מצב', value: EIFO.MODES[mode].he }, { label: 'השיא שלך במצב הזה', value: `${rec[mode]} מתוך ${of}`, gold: right > was }];
  const ans = B.summary({ game: 'midrash-eifo', title: 'איפה אני', stars: { fail: 0, ok: 1, good: 2, perfect: 3 }[grade], pts, perfect: grade === 'perfect', rows, next: 'שוב', noWork: true, homeLabel: 'לבית המדרש', noNext: true });
  if (!ans) { open(); return { right, of }; }
  if ((await ans) === 'again') return eifo({ mode });
  open();
  return { right, of };
}
/** ── s173 ── "היכן הארון?" (sod spec §12): the secret's save lives under the player's save key `sod`; 20 per match, once (the flag);
 *  no summary screen with stars (nothing is graded: a wrong match costs nothing), the hub comes back on leaving */
export async function aron(extra = {}) {
  const R = layer(); R.innerHTML = '';
  const G = B.saveObj(), st = loadSod(G);
  if (!aronOpen(st) && !extra.force && globalThis.__M147_ALL !== true) return open();
  const SN = { tick: 'ui', ok: 'win3', no: 'm3fail', open: 'thud', all: 'fanfare' };
  await ARON.run(R, { st, save: () => { storeSod(st, G); B.persist(); }, pay: (n, why) => B.addPoints(n, why), sfx: (n) => B.sfx(SN[n] || n), haptic, purseBar: (e) => B.purseBar(e) });
  open();
}
/** play one round, pay, show the base's summary */
export async function play(game, lv = 1, extra = {}) {
  const R = layer(); R.innerHTML = '';
  const purseBar = (e) => B.purseBar(e);
  let out, results, group;
  let solo = true, small = false;
  if (GAMES[game]) {
    group = extra.group || 1;
    const units = D.unitsOf(game, group, lv);
    out = await GAMES[game](R, { units, lv, sfx, haptic, purseBar, sub: `${D.GROUP_HE[group]} · רמה ${lv}${D.shortRound(game, group, lv) ? ` · סיבוב קצר (${units.length})` : ''}` });
    if (!out) return open();
    results = out.results;
    solo = D.gamesOf(state(), group, lv).length < 2; small = D.smallPool(game, group, lv);
  } else if (game === 'bodek') {
    out = await BOD.run(R, { level: lv, seed: extra.seed, sfx, haptic, purseBar });
    group = 4;
    if (!out) return open();
    results = M.tripleResults(out.triples); group = 4;
    solo = D.gamesOf(state(), 4, lv).length < 2;   // wave 2: בודק המומים is one of the level's games in group 4
  } else if (game === 'eifo') return eifo(extra);
  else return combo(game, extra);
  const m = state();
  const r = M.scoreRound(m, { group, level: lv, game, date: today(), results, solo, small });
  let firstRank = false;
  if (m.rank < 1) { m.rank = 1; firstRank = true; }
  B.persist();
  if (r.pay.total) B.addPoints(r.pay.total, 'midrash:' + game);
  if (firstRank) { try { BASE.grantItem('midrash-rank-1', 'midrash'); } catch (e) { /* */ } }
  if (r.grade === 'perfect') sfx('perfect');
  const rows = [
    { label: 'נכון בניסיון ראשון', value: `${r.right} מתוך ${r.total}` },
    { label: 'מצב הרמה', value: r.beforeHe === r.afterHe ? r.afterHe : `${r.beforeHe} ← ${r.afterHe}`, gold: r.beforeHe !== r.afterHe },
  ];
  if (r.due.length) rows.push({ label: 'נכנסו לחזרה מחר', value: String(r.due.length) });
  if (GAMES[game] && D.shortRound(game, group, lv)) rows.push({ label: 'סיבוב קצר', value: `${r.total} במקום ${D.ROUND[game]} · הציון באחוזים: ${Math.round((100 * r.right) / r.total)}%` });
  if (firstRank) rows.push({ label: 'דרגה', value: 'כהן קטן', gold: true });
  const stars = { fail: 0, ok: 1, good: 2, perfect: 3 }[r.grade];
  const call = RK.calling(m);
  if (call && !call.blocked) rows.push({ label: 'הממונה קורא לך', value: call.prep ? 'מבחן מעבר' : RK.RANKS[call.n].he, gold: true });
  const title = GAMES[game] ? `${D.GAME_HE[game]} · ${D.GROUP_HE[group]} · רמה ${lv}` : `בודק המומים · רמה ${lv}`;
  const ans = B.summary({ game: 'midrash-' + game, title, stars, pts: r.pay.total, perfect: r.grade === 'perfect', rows, next: 'סיבוב נוסף', noWork: true, homeLabel: 'לבית המדרש', noNext: true });
  if (!ans) { open(); return r; }
  const a = await ans;
  if (a === 'again') return play(game, lv, { group });
  // 'home' is the button "לבית המדרש" (homeLabel): back to the hub, not to the base's home
  open();
  return r;
}

function fromHash() {
  const h = decodeURIComponent(location.hash || '');
  const w = h.match(/#(shemot|mapa|seder|shearim|midot)-(\d+)-(\d)(?:$|[#&?])/);
  if (w) return play(w[1], +w[3], { group: +w[2] });
  if (/#midrash-proto(?:$|[#&?])/.test(h)) return openProto();
  const ts = h.match(/#tsofe(?:-([a-z]+))?(?:$|[#&?])/);
  if (ts) return tsofe(ts[1]);
  if (/#aron(?:$|[#&?])/.test(h)) return aron({ force: /[#&]force\b/.test(h) });
  const ei = h.match(/#eifo(?:-(move|look|frozen))?(?:$|[#&?])/);
  if (ei) return eifo({ mode: ei[1] || 'look' });
  const mm = h.match(/#(midrash|bodek|tik)(\d)?(?:$|[#&?])/);
  if (!mm) return;
  if (mm[1] === 'midrash') open();
  else if (mm[1] === 'bodek') play('bodek', Math.max(1, Math.min(4, +(mm[2] || 1))));
  else combo(mm[2] === '2' ? 'tik2' : mm[2] === '3' ? 'tik3' : 'tik');
}
export function mountMidrash(o = {}) {
  if (mounted) { fromHash(); return; }
  mounted = true;
  if (o.game) { try { B.bindHost({ game: o.game }); } catch (e) { /* the hall binds the same host */ } }
  try {
    const icon = `<svg class="b41-ico" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M20 10 C14 6 7 6 3 8 V32 C7 30 14 30 20 34 C26 30 33 30 37 32 V8 C33 6 26 6 20 10 Z" fill="#FFF6DE" stroke="#8A5208" stroke-width="2"/><path d="M20 10 V34" stroke="#8A5208" stroke-width="2"/><path d="M7 14 H16 M7 18 H16 M7 22 H15 M24 14 H33 M24 18 H33 M25 22 H33" stroke="#C49A30" stroke-width="1.6"/></svg>`;
    BASE.homeSlot('midrash', { label: 'בית המדרש', icon, side: 'right', badge: () => Math.min(9, D.dueCount(state()) || M.dueItems(state()).length), onTap: () => { try { BASE.closeHome(); } catch (e) { /* */ } open(); } });
  } catch (e) { /* the base is away: the links still work */ }
  addEventListener('hashchange', fromHash);
  setTimeout(fromHash, 0);
  setTimeout(sodSync, 1200);   // ── s173 ──
  window.__MIDRASH = { open, openProto, close, play, combo, eifo, aron, sodSync, review, memune, tsofe, state, model: M, data: D, ranks: RK };
}
