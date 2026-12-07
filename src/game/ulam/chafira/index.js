/* ── u142 ── chafira/index.js — "החפירה" (Royal Match's Hidden Temple, with minesweeper number clues), the module per the hall's
 * contract (spec §7), kind 'site':
 *
 *   CHAFIRA.levels(ulam?) → the 8 sites + 'practice' (site n is open once site n−1 was done; s1 always)
 *   CHAFIRA.card({ el, w, h, picks? }) → draws the hall card (a canvas appended to el; returns { canvas, stop })
 *   CHAFIRA.run({ root, level:'s1'…'s8'|'practice', seed, sfx, haptic, runId, state, finds, practiceSite })
 *     → { grade, done, quit, level, runId, score, stats:{ exposed:[ids], totalStrikes, entryStrikes, B, Q, P, practice? }, state }
 *   needsPick(state, level) — does this run spend a pick (the hall decides and spends it)
 *
 * The run never throws. An entry that runs out of strikes: { done:false, grade:null, state }. Only the entry that exposes every
 * find: { done:true, grade } by the site's total strikes (≤ P perfect, ≤ Q good, else ok). A quit: { quit:true, state } (the
 * state is kept; the strikes left in the entry wait). The game never touches picks, points or the save: the hall does.
 * ── /u142 ── */
import { SITES, siteOf } from './sites.js';
import { FINDS, FIND_IDS, drawWhole, findArt } from './finds.js';
import * as M from './model.js';
import { dig } from './view.js';

export { SITES, FINDS, FIND_IDS };
export const PRACTICE = 'practice';

/* ── u143 ── אתגר היום (spec gal-2 §4.6): the shared opening cell. The game itself makes the first strike, on the cell
 * mulberry32(seed)() × (the cells that are not rock), in row order — so the board is the same for every child of that day. */
export function FIRST0(site, seed) {
  const s = siteOf(site), cells = M.legalFirsts(s);
  return cells[Math.min(cells.length - 1, Math.floor(M.rng(seed >>> 0)() * cells.length))];
}
/** the board of a daily dig: generate(site, seed, FIRST0) — no input of the player in it */
export const dailyBoard = (site, seed) => { const s = siteOf(site); return M.generate(s, seed >>> 0, FIRST0(s, seed)); };
/* the daily dig's words over the view's own (the view is not changed): the opening line, the ceremony's line, the out / pause cards */
function dailyWords(root, wrapHost) {
  const fix = () => {
    for (const t of root.querySelectorAll('.cf-txt:not([data-u143])')) { t.dataset.u143 = '1'; const row = t.querySelector('.cf-row'); const d = document.createElement('div'); d.className = 'cf-src'; d.style.cssText = 'font-weight:900;color:#FFE58A'; d.textContent = 'ממצא של אתגר היום'; t.insertBefore(d, row || null); }
    for (const c of root.querySelectorAll('.cf-card:not([data-u143])')) {
      const h = c.querySelector('.cf-h'); if (!h) continue; c.dataset.u143 = '1';
      const ps = c.querySelectorAll('.cf-p');
      if (h.textContent === 'הלוח נשמר') { h.textContent = 'נגמרו המכות'; if (ps[0]) ps[0].textContent = 'השלב של אתגר היום לא הושלם הפעם.'; if (ps[1]) ps[1].textContent = 'ניסיון חוזר חינם: אותו אתר, מההתחלה.'; const b = c.querySelector('.cf-row button'); if (b) b.textContent = 'המשך'; }
      else if (h.textContent === 'הפסקה') { if (ps[0]) ps[0].textContent = 'יציאה עכשיו: השלב לא נספר. אפשר לחזור מתי שרוצים.'; }
    }
  };
  const obs = new MutationObserver(fix); obs.observe(root, { childList: true, subtree: true });
  const cap = document.createElement('div');
  cap.textContent = 'המכה הראשונה כבר נעשתה: לכולם אותו אתר';
  cap.style.cssText = 'position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:5;pointer-events:none;padding:6px 14px;border-radius:12px;background:rgba(50,28,8,.86);color:#FFE9A8;font:800 clamp(12px,3.6vh,16px) "Heebo",system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4),inset 0 0 0 2px rgba(255,215,94,.5);direction:rtl;white-space:nowrap;transition:opacity .8s';
  wrapHost.appendChild(cap);
  const t1 = setTimeout(() => { cap.style.opacity = '0'; }, 5200);
  return () => { obs.disconnect(); clearTimeout(t1); cap.remove(); };
}

export function needsPick(state, level) {
  if (level === PRACTICE) return false;
  return M.needsPick(state);
}
/* the last opened site: the highest site that is open (by levels' rule) */
export function practiceSiteOf(ulam) {
  const sites = (ulam && ulam.sites) || {};
  let n = 1;
  for (const s of SITES) if (s.n === 1 || isDoneOnce(sites['s' + (s.n - 1)])) n = s.n;
  return n;
}
const isDoneOnce = (st) => !!(st && (st.status === 'done' || (st.runs | 0) > 0));

function levels(ulam) {
  const sites = (ulam && ulam.sites) || {};
  const out = SITES.map((s) => ({
    id: s.id, title: `אתר ${s.n}`, n: s.n,
    goals: { ok: 'לחשוף את כל הממצאים', good: `עד ${s.Q} מכות בסך הכול`, perfect: `עד ${s.P} מכות בסך הכול` },
    locked: s.n > 1 && !isDoneOnce(sites['s' + (s.n - 1)]),
    strikes: s.B, size: `${s.cols}×${s.rows}`, finds: s.finds.slice(),
  }));
  out.push({ id: PRACTICE, title: 'אימון', goals: { ok: 'בלי מכוש', good: 'בלי פרס', perfect: 'בלי ממצא לאוסף' }, locked: false, practice: true });
  return out;
}

function card(ctx = {}) {
  const host = ctx.el || null, w = ctx.w || (host && host.clientWidth) || 300, h = ctx.h || (host && host.clientHeight) || 200;
  const cv = ctx.canvas || document.createElement('canvas');
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.style.display = 'block';
  if (host && !ctx.canvas) host.appendChild(cv);
  const g = cv.getContext('2d');
  let on = true;
  const t0 = performance.now();
  let frames = 0;
  const paint = () => {
    if (!on) return;
    if (frames++ > 2 && !cv.isConnected) { on = false; return; }      // the hall took the card away
    const t = (performance.now() - t0) / 1000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#C9A06A'); bg.addColorStop(1, '#7A4E22'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    // a small dig: earth cells, a few opened with numbers, the tekia stone half exposed
    const C = 6, R = 4, cs = Math.min(w * 0.8 / C, h * 0.72 / R), ox = (w - cs * C) / 2, oy = h * 0.1;
    const open = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 18, 19, 14, 15, 20]);
    const nums = { 7: 1, 8: 2, 9: 3, 10: 3, 11: 2, 13: 2, 19: 2 };
    const stone = new Set([14, 15, 20]);
    for (let i = 0; i < C * R; i++) {
      const x = ox + (i % C) * cs, y = oy + ((i / C) | 0) * cs;
      g.fillStyle = open.has(i) ? (stone.has(i) ? '#CDB384' : '#E9D3A6') : ((i * 7) % 3 ? '#8E5F2E' : '#9A6A36');
      g.beginPath(); g.roundRect(x + 1.5, y + 1.5, cs - 3, cs - 3, cs * 0.15); g.fill();
      if (!open.has(i)) { g.fillStyle = 'rgba(230,210,170,0.5)'; g.beginPath(); g.arc(x + cs * 0.35, y + cs * 0.4, cs * 0.07, 0, 7); g.arc(x + cs * 0.65, y + cs * 0.62, cs * 0.06, 0, 7); g.fill(); }
      if (open.has(i) && nums[i]) { g.font = `900 ${cs * 0.55}px "Heebo",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ['#000', '#1E6FD9', '#2E8B3A', '#D2342A'][nums[i]]; g.fillText(String(nums[i]), x + cs / 2, y + cs * 0.55); }
    }
    // the stone, three of its eight cells exposed
    g.save(); g.beginPath(); for (const i of stone) g.rect(ox + (i % C) * cs, oy + ((i / C) | 0) * cs, cs, cs); g.clip();
    g.drawImage(findArt('tekia', cs * dpr), ox + 2 * cs, oy + 2 * cs, cs * 4, cs * 2); g.restore();
    // a pick that swings
    const a = -0.2 + Math.abs(Math.sin(t * 2)) * 0.9, px = ox + 4.9 * cs, py = oy + 2.9 * cs;
    g.save(); g.translate(px, py); g.rotate(a); g.strokeStyle = '#7A4E22'; g.lineWidth = cs * 0.12; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -cs * 1.1); g.stroke();
    g.fillStyle = '#C9D2DA'; g.beginPath(); g.moveTo(-cs * 0.55, -cs * 1.0); g.quadraticCurveTo(0, -cs * 1.4, cs * 0.55, -cs * 1.0); g.quadraticCurveTo(0, -cs * 1.2, -cs * 0.55, -cs * 1.0); g.fill();
    g.restore();
    requestAnimationFrame(paint);
  };
  try { paint(); } catch (e) { /* */ }
  return { canvas: cv, stop: () => { on = false; } };
}

async function run(ctx = {}) {
  const level = ctx.level || 's1', runId = ctx.runId || null, root = ctx.root || document.body;
  const practice = level === PRACTICE;
  const site0 = siteOf(practice ? (ctx.practiceSite || (ctx.state && ctx.state.site) || 1) : level) || SITES[0];
  const daily = !!ctx.daily && !practice;   // ── u143 ── a fresh site from the given seed, an empty state; u.sites never touched (the hall keeps nothing)
  let state = practice ? null : daily ? M.beginEntry(Object.assign(M.newState(site0), { seed: (ctx.seed >>> 0) || site0.seed }), site0) : M.beginEntry(ctx.state, site0);
  const base = { grade: null, done: false, quit: false, level, runId, score: 0, stats: {}, state: state || undefined };
  try {
    let pstate = null;
    if (practice) { pstate = M.newState(site0); pstate.seed = ((ctx.seed != null ? ctx.seed : Date.now()) >>> 0) % 1e9; pstate.entry = 1; }
    const G = M.createGame(site0, practice ? pstate : state, practice ? { B: Infinity } : {});
    if (daily) G.strike(FIRST0(site0, state.seed));   // ── u143 ── the shared first strike (one of the budget, as in a normal dig)
    const owned = new Set(Array.isArray(ctx.finds) ? ctx.finds.filter((f) => FINDS[f]) : []);
    const bot = ctx.__bot || (globalThis.__CF_BOT ? (globalThis.__CF_BOT = globalThis.__CF_BOT || {}) : null);
    const unwords = daily && typeof MutationObserver !== 'undefined' ? dailyWords(root, root) : null;
    let r;
    try { r = await dig({ root, site: site0, game: G, practice, owned, sfx: ctx.sfx, haptic: ctx.haptic, __bot: bot }); } finally { if (unwords) unwords(); }
    const st = practice ? pstate : state;
    const stats = { exposed: practice ? [] : r.exposed, daily: daily || undefined, totalStrikes: st.totalStrikes, entryStrikes: st.entryStrikes, B: G.B, Q: site0.Q, P: site0.P };
    if (practice) { stats.practice = true; stats.site = site0.n; return { ...base, quit: r.end === 'quit', stats, state: undefined }; }
    const score = Math.max(0, 1000 - st.totalStrikes * 10);
    if (r.end === 'quit') return { ...base, quit: true, stats, state };
    if (r.end === 'done') return { ...base, done: true, grade: G.grade(), score, stats, state };
    return { ...base, done: false, grade: null, stats, state };
  } catch (e) {
    try { console.warn('[chafira]', e); } catch (x) { /* */ }
    return { ...base, quit: true, stats: { error: String(e && e.message || e) } };
  } finally {
    try { while (ctx.root && ctx.root.firstChild) ctx.root.removeChild(ctx.root.firstChild); } catch (e) { /* */ }
  }
}

export const CHAFIRA = { id: 'chafira', title: 'החפירה', kind: 'site', levels, card, run, needsPick, practiceSiteOf, FIRST0 };
export default CHAFIRA;
