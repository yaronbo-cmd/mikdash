/* ── b141 ── base141/api.js — build 141: THE ONE DOOR to the shared base for every other game (the in-between games of build 142 and
 * on, through their adapter src/game/ulam/base.js). Import it, never the base's inside files. Calls made before the base is up are
 * queued and run when it attaches; nothing here throws.
 *
 *   import { BASE } from '../base141/api.js';
 *   BASE.addPoints(n, why)            → { n, total, dinars }  the ONE score (10/20/40, streak, stays as it is); the purse pays a dinar per 1,000
 *   BASE.purseBar(el, { compact })    → { update(), destroy() }   the resource bar (dinars, seals, Hebrew date) as a component, in any element
 *   BASE.summary(o)                   → Promise<'again' | 'next' | 'home'>   the end-of-minigame screen (Brawl Stars' end screen):
 *        o = { game: 'id', title, stars 0..3, pts, perfect, lv, lvFrac 0..1, best, rows: [{ label, value, gold? }], next: 'label',
 *              noAgain?, noNext?, noWork? (not a building work: no allowance, no seal run — the games hall), homeLabel? (the third button) }   (rows: the game's own lines under the result; the base adds the dinars, the seal run and any unlock)
 *   BASE.grantItem(id, why)           → boolean   a collection id (catalog.js) given now; the unlock ceremony plays on the next summary
 *   BASE.homeSlot(key, { label, icon, side: 'left' | 'right', badge?: () => n, onTap })   a button on the home screen (e.g. key 'games')
 *   BASE.openHome() · BASE.closeHome() · BASE.isHomeOpen()
 *   BASE.on('purse' | 'unlock' | 'home', fn)  → off()
 *   BASE.ready                        → true once the base runs
 * ── m149 ── (build 149, "מחנה הבונים") the door grows, nothing before it changes:
 *   BASE.records()                    → { game: { stars, lv, pts, plays } }   the best stars and the level of each minigame (the base's own record)
 *   BASE.stagesDone()                 → [0, 1, …]   the stages whose end screen was seen (0 = התכנון)
 *   BASE.summaryRows(fn)              → off()   fn(o) → [{ label, value, gold? }] added to every summary's lines (the camp's "+2 גזית למחנה")
 *   BASE.on('summary', fn)            fn(o) when a summary opens, before its lines (the camp credits the stars there)
 *   BASE.spend(op, dinars)            → { ok, again? }   one atomic spend from the purse, by a unique op id (the camp's decorations shelf)
 *   BASE.purse()                      → { dinars, … }
 *   BASE.dress(heroApi)               dresses another kohen (a createHero35 instance) in the look the child chose
 *   ── /m149 ──
 * Rules every caller keeps (the specs): no luck, no timers that press, no real money; points only for real achievements. */
const Q = [], SLOTS = new Map(), L = {};
let H = null;
const later = (fn) => { if (H) { try { return fn(H); } catch (e) { console.warn('[base141]', e && e.message); return null; } } Q.push(fn); return null; };
export const BASE = {
  get ready() { return !!H; },
  addPoints: (n, why = 'game') => later((h) => h.addPoints(n, why)) || { n: 0, total: 0, dinars: 0, queued: !H },
  purseBar: (el, o = {}) => { if (H) return H.purseBar(el, o); const ref = { update() {}, destroy() {} }; Q.push((h) => Object.assign(ref, h.purseBar(el, o))); return ref; },
  summary: (o = {}) => (H ? H.summary(o) : new Promise((res) => Q.push((h) => h.summary(o).then(res)))),
  grantItem: (id, why = '') => later((h) => h.grantItem(id, why)) || false,
  homeSlot: (key, o = {}) => { SLOTS.set(String(key), o); if (H && H.refreshHome) H.refreshHome(); return true; },
  openHome: () => later((h) => h.openHome()),
  closeHome: () => later((h) => h.closeHome()),
  isHomeOpen: () => !!(H && H.isHomeOpen()),
  on(t, fn) { (L[t] || (L[t] = new Set())).add(fn); return () => L[t].delete(fn); },
  // ── m149 ──
  records: () => { try { return H && H.records ? H.records() : {}; } catch (e) { return {}; } },
  stagesDone: () => { try { return H && H.stagesDone ? H.stagesDone() : []; } catch (e) { return []; } },
  summaryRows: (fn) => { ROWS.add(fn); return () => ROWS.delete(fn); },
  spend: (op, n) => { try { return H && H.spend ? H.spend(op, n) : { ok: false }; } catch (e) { return { ok: false }; } },
  purse: () => { try { return H && H.purse ? H.purse() : { dinars: 0 }; } catch (e) { return { dinars: 0 }; } },
  dressFig: (F) => later((h) => h.dressFig && h.dressFig(F)),   // another figure of the same child (an act's double)
  dress: (heroApi) => later((h) => h.dress && h.dress(heroApi)),
  // ── /m149 ──
};
const ROWS = new Set();   // ── m149 ──
/** ── m149 ── the summary asks: the rows other games add (never throws) */
export function extraRows(o) { const out = []; for (const fn of ROWS) { try { const r = fn(o); if (Array.isArray(r)) out.push(...r.filter(Boolean)); } catch (e) { /* the caller's */ } } return out; }
/** the base's own side (index.js): attach the host, run the queue */
export function attachBase(host) { H = host; while (Q.length) { const f = Q.shift(); try { f(H); } catch (e) { console.warn('[base141] queued', e && e.message); } } try { globalThis.__BASE141 = BASE; } catch (e) { /* */ } }
export const slots = () => [...SLOTS.entries()];
export function fire(t, d) { for (const fn of L[t] || []) { try { fn(d); } catch (e) { /* the listener's */ } } }
