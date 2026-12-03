/* ── u142 ── ulam/base.js — THE ONE adapter between the hall and the shared base (spec §0.1). The only file of the hall that touches
 * the base: it imports `../base141/api.js` (the object BASE) and nothing else of it. Until the base runs (BASE.ready false — its
 * summary would never resolve), every call falls back:
 *   points      BASE.addPoints            → the existing score (game.score.add, reason `ulam:<game>`)
 *   top bar     BASE.purseBar             → our own small bar read from the score (points · dinars)
 *   end screen  BASE.summary({ rows })    → null: the hall plays its own chain (chain.js, §1.3)
 *   item prize  BASE.grantItem            → G.ulam.owed (handed to the collection when the base comes: flushOwed)
 *   "משחקים"    BASE.homeSlot('games', …) → registered anyway; the world view's temporary button (index.js) stays meanwhile
 * The host (main.js through index.js) binds the game: bindHost({ game: () => game }). With no game (a test page), the save lives in
 * memory and the points in a counter, so the hall still runs.
 * ──────────────────────────────────────────────────────────────────────────── */
import { BASE } from '../base141/api.js';
import { DICE } from './kit.js';

let host = { game: () => null };
const mem = { G: { score: 0 }, pts: 0 };
const gameOf = () => { try { return host.game && host.game(); } catch (e) { return null; } };

export function bindHost(h) { host = Object.assign({ game: () => null }, h || {}); }
export const baseUp = () => { try { return !!BASE.ready; } catch (e) { return false; } };
/** the game's save object (the hall keeps G.ulam in it) */
export function saveObj() { const g = gameOf(); return (g && g.state) || mem.G; }
/** write the save now (the payment is saved before the chain plays) */
export function persist() { const g = gameOf(); try { if (g && typeof g.save === 'function') g.save(); } catch (e) { console.warn('[ulam] save', e && e.message); } }
/** points into the ONE purse → { n, total } */
export function addPoints(n, why) {
  n = Math.max(0, Math.floor(+n || 0)); if (!n) return { n: 0, total: purse().points };
  if (baseUp()) { try { const r = BASE.addPoints(n, why); return { n, total: r && r.total != null ? r.total : purse().points + n }; } catch (e) { /* fall back */ } }
  const g = gameOf();
  if (g && g.score && typeof g.score.add === 'function') { const r = g.score.add(n, why); try { if (g.ui && g.ui.score) g.ui.score(); } catch (e) { /* the HUD's */ } return { n: r.n, total: r.total }; }
  const G = saveObj(); G.score = (G.score | 0) + n; return { n, total: G.score };
}
/** the purse as numbers (our own top bar while the base is away): points and dinars */
export function purse() {
  const g = gameOf();
  try { if (g && g.score && g.score.get) { const s = g.score.get(); return { points: s.total | 0, dinars: s.coins | 0 }; } } catch (e) { /* */ }
  const G = saveObj(); return { points: G.score | 0, dinars: Array.isArray(G.dinars) ? G.dinars.length : 0 };
}
/** the base's resource bar inside `el` when the base runs → { update, destroy } | null (then the hall draws its own) */
export function purseBar(el) { if (!baseUp()) return null; try { return BASE.purseBar(el, { compact: true }); } catch (e) { return null; } }
/** the base's end screen, when the base runs → Promise<'again'|'next'|'home'> | null */
export function summary(o) {
  if (!baseUp()) return null;
  try {
    const p = BASE.summary(o);
    // the base's layers sit at z-index 80 and the hall at 9000: the summary (made synchronously by the call) is lifted over the hall,
    // and so are the dinars it flies to the bar (.b41-fly)
    liftCss(); document.body.classList.add('u142-sum');
    const all = document.querySelectorAll('.b41.b41-sumL'), e = all[all.length - 1]; if (e) e.style.zIndex = '9600';
    return Promise.resolve(p).finally(() => document.body.classList.remove('u142-sum'));
  } catch (e) { document.body.classList.remove('u142-sum'); return null; }
}
let lifted = false;
function liftCss() { if (lifted) return; lifted = true; const s = document.createElement('style'); s.textContent = 'body.u142-sum .b41-fly,body.u142-sum .b41-cer{z-index:9700!important}'; document.head.appendChild(s); }
/** an item prize: to the collection when the base runs, else owed (G.ulam.owed) → true when handed now */
export function grant(u, item) {
  if (baseUp()) { try { if (BASE.grantItem(item.id, item.from || 'ulam')) return true; } catch (e) { /* owed */ } }
  if (!u.owed.some((o) => o.id === item.id)) u.owed.push({ id: item.id, kind: item.kind || 'item', he: item.he || '', from: item.from || '' });
  return false;
}
/** the owed items handed to the collection once it is there */
export function flushOwed(u) {
  if (!baseUp() || !u.owed.length) return 0;
  let n = 0; u.owed = u.owed.filter((o) => { try { if (BASE.grantItem(o.id, o.from || 'ulam')) { n++; return false; } } catch (e) { /* keep */ } return true; });
  return n;
}
/** the "משחקים" button on the base's home screen (§0.1 table) */
export function homeSlot(onTap, badge) { try { return BASE.homeSlot('games', { label: 'משחקים', icon: DICE(40).replace('<svg ', '<svg class="b41-ico" '), side: 'right', badge, onTap }); } catch (e) { return false; } }   // (the icon is markup: the base draws o.icon as is)
/** is the kohen inside a work minigame / a modal of the game (the button hides; §1.1) */
export function busy() {
  const g = gameOf(); if (!g) return false;
  try {
    if (g.busy) return true;
    const h = g.h109, s = h && typeof h.state === 'function' ? h.state() : null;
    if (s && (s.phase === 'act' || s.act)) return true;
    if (document.querySelector('.m3,.gm-modal.on,.fx-mg.on,.gm-cine.on')) return true;
  } catch (e) { /* */ }
  return false;
}
/** hold the world's loop while the hall is open (the crews' stones placed, not lifted) */
export function hold(on) { const g = gameOf(); try { if (g && typeof g.hold === 'function') g.hold(!!on); } catch (e) { /* */ } }
const ALIAS = [[/pick|tap|ui|back|open/, 'ui'], [/drop|land|place/, 'thud'], [/combo|clear|line|row/, 'chime'], [/clean|perfect|record|atara/, 'fanfare'], [/win|done|good/, 'win3'], [/stuck|fail|lose/, 'm3fail'], [/coin|count|pts/, 'coin'], [/crown|rank|road/, 'pb'], [/find|dig/, 'find'], [/swoosh|card/, 'swoosh']];
/** a sound by name (the game's kit; a game's own names fall back to the nearest of the kit); never throws */
export function sfx(name, o) {
  const g = gameOf(), s = g && g.sfx; if (!s || typeof s.play !== 'function') return;
  try {
    if (typeof s.has === 'function' && !s.has(name)) { const a = ALIAS.find(([re]) => re.test(String(name))); if (!a) return; name = a[1]; if (!s.has(name)) return; }
    s.play(name, o);
  } catch (e) { /* sound is never load-bearing */ }
}
export function haptic(ms) { try { const g = gameOf(), st = g && g.settings ? g.settings() : null; if (st && st.haptics === false) return; if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* */ } }
/** ── u148 ── is the game's sound off (the settings' השתקה)? (spec gal-3 §0.1, §2.12: shir shows the beat as light then); never throws */
export function muted() {
  const g = gameOf();
  try {
    const st = g && typeof g.settings === 'function' ? g.settings() : null;
    if (st && st.mute != null) return !!st.mute;
    if (g && g.sfx && g.sfx.muted != null) return !!g.sfx.muted;
  } catch (e) { /* */ }
  return false;
}
