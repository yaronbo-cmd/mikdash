/* ── u142 ── ulam/index.js — "אולם המשחקים" (docs/specs/mischakei-beinayim-he.md v4): the registry of the games, the flow (the hall,
 * a game's screen, a run, the payment saved first, the end chain) and the doors in:
 *   mountUlam({ game: () => game })   (main.js, after the game starts)
 *    · the temporary "משחקים" button (dice, round, 64 px) at the bottom right of the world view, above the menu; shown only when the
 *      kohen is not inside a work minigame (§1.1); its red dot only on something available (model.redDot)
 *    · the base's home slot 'games' (base.js homeSlot) — the button moves there when the base's home screen is on the branch
 *    · the links #ulam · #otzar · #gazit · #chevel · #chafira, with a digit for a level (#gazit3, #otzar3 = the quarry's level 3);
 *      ── u164 ── + #shearim · #shomrim (the "חיי המקדש" tab; #shearim2 = its level 2);
 *      ── u148 ── + #shir · #regel · #shayara (#shir7), and #shir-listen (the listening page of shir, spec gal-3 §2.12.ב);
 *      a direct link always opens the game, even when it is locked (for testing)
 *   window.__ULAM = { open, state, play, close } (tests and robots)
 * The games come from src/game/ulam/<game>/index.js (named exports GAZIT, CHEVEL, CHAFIRA); a missing file or export = "בקרוב".
 * ──────────────────────────────────────────────────────────────────────────── */
import * as GZ from './gazit/index.js';
import * as CV from './chevel/index.js';
import * as CF from './chafira/index.js';
import { OTZAR } from './otzar.js';
// ── u143 ── the wave-2 games (spec gal-2 §1.2): daily (ours, imported here); kela and migdal by dynamic import (below), so a missing
// file in a dev tree or a module that throws while it loads is a rejected promise — the hall still runs and the card says "בקרוב"
import * as DY from './daily/index.js';
// ── u164 ── the "חיי המקדש" tab: two network-planning games (static, like gazit / chevel)
import * as SR from './shearim/index.js';
import * as SM from './shomrim/index.js';
import * as DL from './dli/index.js';   // ── s173 ── the secret's bucket chain (sod spec §14)
import * as M from './model.js';
import * as B from './base.js';
import { bniyaReport } from './bniya.js';
import { css, el, btn, fitScale, DICE, sleep } from './kit.js';
import { hallCss, backdrop, hallScreen, catalogScreen, gameScreen, roadScreen, bniyaCeremony, levelsCtx, setHallTab, HAYEI_ORDER } from './hall.js';
import { playChain } from './chain.js';

const okMod = (m) => (m && typeof m.run === 'function' && typeof m.levels === 'function' && typeof m.card === 'function' ? m : null);
export const REG = { otzar: OTZAR, gazit: okMod(GZ.GAZIT), chevel: okMod(CV.CHEVEL), chafira: okMod(CF.CHAFIRA) };
// ── u143 ── REG gains kela, migdal, daily (same okMod). The wave-2 games come in by dynamic import: REG.kela / REG.migdal stay null
// until (and unless) their module loads cleanly; `regReady` resolves when both tries are over (the links wait for it)
const safeMod = (f) => { try { return okMod(f()); } catch (e) { return null; } };
REG.daily = safeMod(() => DY.DAILY);
REG.shearim = safeMod(() => SR.SHEARIM); REG.shomrim = safeMod(() => SM.SHOMRIM);   // ── u164 ──
REG.dli = safeMod(() => DL.DLI);   // ── s173 ──
REG.kela = null; REG.migdal = null;
REG.shir = null; REG.regel = null; REG.shayara = null; REG.arba = null; REG.maalot = null; REG.sefer = null;   // ── u153 ── wave 4   // ── u148 ── wave 3 (spec gal-3 §1.2), the same dynamic import
let SF = null;   // ── u153 ── the sefer module's helpers (pendingCount, addWild, sweep), once loaded
/** ── u153 ── gal-4 §4: every card whose achievement is reached → "waiting" (after a result, on opening the hall) */
function seferSweep(u) { try { return SF ? SF.sweep(u, bniyaReport(G())) : []; } catch (e) { console.warn('[ulam] sefer sweep', e && e.message); return []; } }
const seferPending = (u) => { try { return SF ? SF.pendingCount(u) : 0; } catch (e) { return 0; } };
const loadW2 = (id, name, imp) => { try { return imp().then((m) => { REG[id] = safeMod(() => m[name] || (m.default && m.default.id === id ? m.default : null) || Object.values(m).find((x) => x && typeof x === 'object' && x.id === id)); }, (e) => { console.warn('[ulam] ' + id + ' not loaded', e && e.message); }); } catch (e) { return Promise.resolve(); } };
export const regReady = Promise.all([
  loadW2('kela', 'KELA', () => import('./kela/index.js')),
  loadW2('migdal', 'MIGDAL', () => import('./migdal/index.js')),
  loadW2('shir', 'SHIR', () => import('./shir/index.js')),
  loadW2('regel', 'REGEL', () => import('./regel/index.js')),
  loadW2('shayara', 'SHAYARA', () => import('./shayara/index.js')),
  loadW2('arba', 'ARBA', () => import('./arba/index.js')),   // ── u153 ── gal-4 §1.2
  loadW2('maalot', 'MAALOT', () => import('./maalot/index.js')),
  loadW2('sefer', 'SEFER', () => import('./sefer/index.js').then((m) => { SF = m; return m; })),
]).catch(() => {});
/** ── u148 ── §1.2: the games whose inner best score index.js keeps in u.scores (fixed levels only) */
export const SCORE_GAMES = Object.freeze(['kela', 'migdal', 'shir', 'regel', 'shayara', 'arba', 'maalot']);   // ── u153 ──
const needsPickFn = typeof CF.needsPick === 'function' ? CF.needsPick : (st) => !st || st.status !== 'active' || !(st.entryStrikes > 0);
// ── u143 ── the test clock (§1.2): window.__U143_NOW when it is a number (robots only), else the real time
const now = () => (typeof globalThis.__U143_NOW === 'number' ? globalThis.__U143_NOW : Date.now());
const G = () => B.saveObj();
export const ulam = () => { const u = M.norm(G()); M.rollDay(u, now()); return u; };

let root = null, bg = null, stack = [], direct = null, hallTop = null, running = false;
const sfx = (n, o) => B.sfx(n, o), haptic = (ms) => B.haptic(ms);
function toast(text, ms = 2600) { if (!root) return; const t = el('div', 'u-toast', text); root.appendChild(t); setTimeout(() => t.remove(), ms); }

/** the handle the screens get */
const H = {
  sefer: () => (SF ? { pct: SF.bookInfo(ulam()).pct, pending: seferPending(ulam()) } : null), u: ulam, reg: REG, sfx, haptic, get direct() { return direct; }, get root() { return root; },
  name: () => { try { const g = G(); return (g && typeof g.name === 'string' && g.name.trim()) || 'הכהן שלי'; } catch (e) { return 'הכהן שלי'; } },
  title: () => { try { return titleOf(ulam()); } catch (e) { return ''; } },
  purse: () => B.purse(), purseBar: (elx) => B.purseBar(elx),
  back: () => closeHall(), closeTop: () => pop(), openRoad: () => push(roadScreen(H)), openCatalog: () => push(catalogScreen(H)),
  openGame: (id, from) => openGame(id, from), play: (id, lv, extra) => play(id, lv, extra), now: () => now(),
  claim: (at) => claim(at), needsPick: (lv) => { const u = ulam(); return lv !== 'practice' && needsPickFn(u.sites[lv], lv); },
  get hint() { const u = ulam(); return u.ledger.length ? '' : 'בחר משחק! כל תוצאה מקדמת אותך בדרך הכתרים'; },
};
/** the title under my kohen: the highest rank among the games, or a beginner's line */
function titleOf(u) {
  let best = null;
  for (const g of M.ALL_GAMES || M.GAMES) { const r = M.cardRank(u, g); if (u.crowns[g] || u.atara[g]) if (!best || r.i > best.i || (u.atara[g] || 0) > 0) best = { ...r, g }; }
  return best ? `${best.he} ב${M.GAME_HE[best.g]}` : 'שחקן חדש באולם';
}
function push(scr) { const cur = stack[stack.length - 1]; if (cur) cur.el.style.display = 'none'; stack.push(scr); root.appendChild(scr.el); sfx('swoosh'); return scr; }
function pop() {
  const s = stack.pop(); if (s) s.destroy();
  if (!stack.length) return closeHall();
  const top = stack[stack.length - 1]; top.el.style.display = ''; top.el.classList.remove('u-in-l'); void top.el.offsetWidth; top.el.classList.add('u-in-l');
  if (hallTop && top === hallTop) refreshHall();
}
function refreshHall() {
  if (!hallTop) return;
  const i = stack.indexOf(hallTop), fresh = hallScreen(H);
  hallTop.destroy(); hallTop = fresh; if (i >= 0) stack[i] = fresh;
  fresh.el.classList.remove('u-in-r');
  root.insertBefore(fresh.el, root.children[1] || null);
  if (stack[stack.length - 1] !== fresh) fresh.el.style.display = 'none';
}
function claim(at) {
  const u = ulam(), p = M.claimRoad(u, at); if (!p) return null;
  if (p.kind === 'points') B.addPoints(p.n, 'ulam:road');
  if (p.kind === 'item') B.grant(u, { id: p.item, kind: 'item', he: p.he, from: 'road' });
  if (p.kind === 'item' && /^ulam-card-\d+$/.test(p.item) && SF) { try { SF.addWild(u, 1); } catch (e) { /* */ } }   // ── u153 ── gal-4 §4.4: the road's "קלף אוסף" = a wild card in the book
  B.persist(); if (hallTop) hallTop.update();
  return p;
}

/** open the hall (opts.game + opts.level: straight to a game's screen, as a direct link) */
export async function openHall(opts = {}) {
  if (root) { if (opts.game) openGame(opts.game); return; }
  css(); hallCss();
  root = el('div', 'u142', null, { 'data-ulam': '1', dir: 'rtl', lang: 'he' }); fitScale(root);
  addEventListener('resize', onResize);
  document.body.appendChild(root);
  bg = backdrop(root);
  B.hold(true);
  direct = opts.direct || null;
  if (opts.game && HAYEI_ORDER.includes(opts.game)) setHallTab('hayei');   // ── u164 ── (a link to a "חיי המקדש" game: back lands on its tab)
  const u = ulam();
  B.flushOwed(u);
  hallTop = push(hallScreen(H));
  // the building's crowns: what was built since the last visit (an old save: all at once, one ceremony)
  try {
    const got = M.bniyaSync(u, bniyaReport(G()));
    if (got.c > 0 || got.picks > 0) { B.persist(); refreshHall(); hallTop.el.style.display = ''; await bniyaCeremony(H, got); }
  } catch (e) { console.warn('[ulam] building crowns', e && e.message); }
  regReady.then(() => { if (root && seferSweep(u).length) { B.persist(); refreshHall(); } });   // ── u153 ── cards earned before the book existed
  if (opts.game) { await regReady; if (REG[opts.game] && root) openGame(opts.game, null, opts.level, opts.step); }   // ── u143 ── (the wave-2 modules may still be loading)
}
function onResize() { if (root) fitScale(root); }
export function closeHall() {
  if (!root) return;
  while (stack.length) stack.pop().destroy();
  hallTop = null; if (bg) bg.destroy(); bg = null;
  root.remove(); root = null; removeEventListener('resize', onResize);
  B.hold(false);
  if (direct || HASH.test(location.hash)) { try { const rest = location.hash.replace(HASH, ''); history.replaceState(null, '', location.pathname + location.search + (rest && rest !== '#' ? rest : '')); } catch (e) { /* */ } }
  direct = null;
}
/** the card grows to full screen (0.3 s), then the game's screen */
async function openGame(id, from, level, step) {
  if (!REG[id] || !root) return;
  if (from && from.getBoundingClientRect) {
    const r = from.getBoundingClientRect(), g = el('div', `u-grower g-${id}`);
    g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;`;
    const cs = getComputedStyle(from); g.style.setProperty('--t1', cs.getPropertyValue('--t1')); g.style.setProperty('--t2', cs.getPropertyValue('--t2'));
    root.appendChild(g); void g.offsetWidth;
    g.style.cssText += 'left:0;top:0;width:100%;height:100%;border-radius:0;';
    await sleep(300); g.remove();
  }
  if (!root) return;
  push(gameScreen(H, id, { level, step }));
}
function levelsOf(id) { try { return REG[id].levels(levelsCtx(ulam(), id)) || []; } catch (e) { return []; } }
function levelTitle(id, lv) { const L = levelsOf(id).find((x) => String(x.id) === String(lv)); return L ? L.title || '' : String(lv) === 'endless' ? 'אינסופי' : ''; }
function nextLevel(id, lv) {
  if (id === 'daily') return M.gi((ulam().best.daily || {})[String(lv)]) < 3 ? lv : null;   // ── u143 ── the same date while done < 3
  const L = levelsOf(id), i = L.findIndex((x) => String(x.id) === String(lv)); const n = i >= 0 ? L[i + 1] : null; return n && (!n.locked || direct === id) && String(n.id) !== 'practice' && String(n.id) !== 'endless' ? n.id : null; }
const snap = (u, id) => ({ ...B.purse(), crowns: u.crowns[id] | 0, rank: M.rankOf(u.crowns[id]), atara: u.atara[id] | 0, road: M.roadTotal(u) });

/** one run of a game, its payment saved before the chain, the chain, and what the child picks next */
export async function play(id, level, extra = {}) {
  const mod = REG[id]; if (!mod || running) return null;
  running = true;
  const lv = String(level), u0 = ulam();
  const runId = `${id}:${lv}:${now().toString(36)}:${Math.random().toString(36).slice(2, 8)}`;
  const args = { level, sfx, haptic, runId, state: undefined, seen: u0.seen.slice() };   // ── u143 ── (seen: the "חדש" cards shown already, §5)
  args.prefs = { ...M.normPrefs(u0) };   // ── u148 ── §1.2: the audio calibration and the buttons mode
  try { if (typeof B.muted === 'function') args.muted = !!B.muted(); } catch (e) { /* */ }
  if (id === 'daily') {   // ── u143 ── §1.2: the challenge's state and the registry (it runs the other games by their own contract)
    args.state = { done: M.gi((u0.best.daily || {})[lv]), tries: (u0.daily.tries[lv] || [0, 0, 0]).slice() };
    args.reg = REG; args.step = extra && extra.step; args.direct = direct === 'daily'; args.open = (g) => M.isOpen(u0, g);
    args.crowns = M.roadTotal(u0);   // ── u148 review 1 ── (a tasting step's result: "עוד N כתרים לפתיחת <game>")
    args.today = M.dayKey(now());   // ── u143 review 1 (D2) ── (an archive day's step says "ארכיון" over the game)
  }
  if (id === 'arba' && u0.arba && typeof u0.arba === 'object' && !Array.isArray(u0.arba)) args.state = u0.arba;   // ── u153 ── gal-4 §5: G.ulam.arba (next station, free puzzles, duel)
  if (id === 'sefer') { args.ulam = u0; args.bniya = bniyaReport(G()); args.save = () => B.persist(); args.state = undefined; }   // ── u153 ── the book works on G.ulam.sefer in place
  if (lv === 'endless') { const s = M.endlessSeed(u0, id, now()); args.seed = s.seed; args.rank = M.rankOf(u0.crowns[id]); args.target = M.endlessTarget(u0, id); args.free = s.free; }
  else args.rank = M.rankOf(u0.crowns[id]);
  // ── u164 ── the personal bests the two "חיי המקדש" games show (shearim: the most pilgrims in one day; shomrim: nights with no sleeper)
  if (id === 'shearim' || id === 'shomrim') { const sc = u0.scores && u0.scores[id]; args.best = sc && typeof sc === 'object' ? { ...sc } : null; }
  if (id === 'chafira') {
    args.state = lv === 'practice' ? undefined : u0.sites[lv]; args.finds = u0.finds.slice();
    if (lv !== 'practice' && needsPickFn(args.state, lv)) { if (u0.picks <= 0) { running = false; toast('אין מכושים — אפשר לשחק "אימון"'); return null; } u0.picks--; B.persist(); }
  }
  // the hall steps aside: its screens are rebuilt after the run
  for (const s of stack) s.el.style.display = 'none'; if (bg) bg.destroy(); bg = null;
  const runRoot = el('div', 'u142-run'); runRoot.style.cssText = 'position:fixed;inset:0;z-index:9500;direction:rtl';
  document.body.appendChild(runRoot);
  let r = null;
  try { r = await mod.run({ ...args, root: runRoot }); } catch (e) { console.warn('[ulam] run', id, e); r = null; }
  runRoot.remove();
  if (!r || typeof r !== 'object') r = { quit: true };
  if (root) { bg = backdrop(root); root.insertBefore(root.lastChild, root.firstChild); }
  const u = ulam();
  // ── u143 ── §5: the "חדש" cards a game showed (r.stats.seen), the inner best score of kela / migdal, the challenge's tries
  try { for (const x of (r.stats && Array.isArray(r.stats.seen) ? r.stats.seen : [])) if (typeof x === 'string' && !u.seen.includes(x)) u.seen.push(x); } catch (e) { /* */ }
  try { if (r.stats && r.stats.prefs) M.takePrefs(u, r.stats.prefs); } catch (e) { /* */ }   // ── u148 ── §1.2 (also on a quit)
  if (SCORE_GAMES.includes(id) && lv !== 'endless' && !r.quit && r.grade != null && +r.score > 0) { if (!u.scores[id] || typeof u.scores[id] !== 'object') u.scores[id] = {}; u.scores[id][lv] = Math.max(+u.scores[id][lv] || 0, Math.floor(+r.score)); }
  if ((id === 'shearim' || id === 'shomrim') && !r.quit && r.grade != null) {   // ── u164 ── their bests (no points, no crowns: settle does those)
    if (!u.scores[id] || typeof u.scores[id] !== 'object') u.scores[id] = {};
    const sc = u.scores[id];
    if (id === 'shearim') { sc[lv] = Math.max(+sc[lv] || 0, Math.floor(+r.score || 0)); sc.day = Math.max(+sc.day || 0, Math.floor(+(r.stats && r.stats.bestDay) || 0)); }
    else if (r.grade === 'perfect') sc.clean = (+sc.clean || 0) + 1;
  }
  if (id === 'daily' && !r.quit && r.state && Array.isArray(r.state.tries)) { u.daily.tries[lv] = r.state.tries.slice(0, 3).map((x) => Math.max(0, x | 0)); M.pruneDaily(u); }
  if (id === 'chafira' && lv !== 'practice') {
    if (r.state && typeof r.state === 'object') M.keepSite(u, lv, r.state);
    for (const f of (r.stats && r.stats.exposed) || []) if (!u.finds.includes(f)) u.finds.push(f);
  }
  if (id === 'arba' && r.state && typeof r.state === 'object' && !Array.isArray(r.state)) { try { u.arba = { st: Math.max(1, Math.min(61, Math.floor(+r.state.st || 1))), puzzles: { ...(r.state.puzzles || {}) }, duel: { ...(r.state.duel || {}) } }; } catch (e) { /* */ } }   // ── u153 ── §5 (also on a quit: the free puzzles and the duel return no result)
  // ── u153 ── the book: its state is G.ulam.sefer, changed in place (kept on a quit too); a challenge settles the page (r.level)
  let slv = lv;
  if (id === 'sefer' && r.level != null && String(r.level) !== 'book') slv = String(r.level);
  const noResult = r.quit || r.done === false || r.grade == null;
  if (noResult) {
    B.persist(); running = false;
    // back on the game's screen, rebuilt (the map and the numbers may have moved in runs before this one)
    if (root) { while (stack.length) stack.pop().destroy(); hallTop = push(hallScreen(H)); hallTop.el.classList.remove('u-in-r'); push(gameScreen(H, id, { level, step: extra && extra.step })); }
    if (!r.quit && r.done === false && id === 'chafira' && lv !== 'practice') toast('המכות של הכניסה נגמרו — האתר נשמר. מכוש נוסף ממשיך מאותו מקום.', 3600);
    return r;
  }
  // the payment: computed and saved, with the runId in the ledger, BEFORE the chain plays (§2.3)
  const before = snap(u, id);
  const rc = M.settle(u, { game: id, level: slv, grade: r.grade, runId: r.runId || runId, score: r.score, kind: lv === 'endless' ? 'endless' : mod.kind, done: r.done, now: now() });
  if (rc.pts > 0) B.addPoints(rc.pts, 'ulam:' + id);
  const prizes = [];
  for (const p of (rc.crown && rc.crown.prizes) || []) { const he = `${p.he} של ${M.GAME_HE[id]}`; B.grant(u, { id: p.id, kind: p.kind, he, from: id }); prizes.push({ he }); }
  const newCards = id === 'sefer' ? [] : seferSweep(u);   // ── u153 ── a best or a rank may have earned a card in the book
  if (newCards.length) prizes.push({ he: newCards.length === 1 ? 'קלף חדש בספר המקדש' : `${newCards.length} קלפים חדשים בספר המקדש` });
  B.persist();
  const after = snap(u, id);
  const rn = M.roadNext(u), best = lv === 'endless' ? `השיא שלך: ${(u.endless[id] && u.endless[id].record) | 0}` : `התוצאה הטובה שלך כאן: ${M.GRADE_HE[(u.best[id] || {})[lv]] || '—'}`;
  const nx = nextLevel(id, level);
  let ch = 'home';
  window.__ULAM_LAST = { rc, result: { grade: r.grade, score: r.score }, runId: r.runId || runId };
  if (root) {
    ch = await playChain({ host: root, game: { id, title: mod.title }, levelTitle: levelTitle(id, level), rc, result: r, before, after, roadNext: { next: rn.next, prev: rn.prev, item: rn.item }, best, hasNext: !!nx, prizes, sfx, haptic });
  }
  running = false;
  window.__ULAM_LAST.ch = ch;
  if (!root) return r;
  if (ch === 'again') return play(id, level, extra);   // ── u143 ── (the challenge: the same step again)
  if (ch === 'next' && nx != null) return play(id, nx);
  // back to the hall (rebuilt: the numbers moved)
  while (stack.length) stack.pop().destroy();
  hallTop = push(hallScreen(H)); hallTop.el.classList.remove('u-in-r');
  return r;
}

export const HASH = /(?:^|#)(ulam|otzar|gazit|chevel|chafira|kela|migdal|daily|shir|regel|shayara|arba|maalot|sefer|shearim|shomrim|dli)(\d*)$/;   // ── u143 ── + kela, migdal, daily   // ── u148 ── + shir, regel, shayara   // ── u153 ── + arba, maalot, sefer   // ── u164 ── + shearim, shomrim   // ── ichud ──
export const LISTEN = /(?:^|#)shir-listen$/;   // ── u148 ── the listening page (spec gal-3 §2.12.ב)
let listenEl = null;
async function openListen() {
  if (listenEl) return;
  await regReady;
  if (!REG.shir || typeof REG.shir.listen !== 'function' || listenEl) return;
  css();
  listenEl = el('div', 'u142-run', null, { dir: 'rtl', lang: 'he', 'data-shir-listen': '1' }); listenEl.style.cssText = 'position:fixed;inset:0;z-index:9500;direction:rtl;background:#120C24';
  document.body.appendChild(listenEl);
  B.hold(true);
  const close = () => {
    if (!listenEl) return;
    try { listenEl.remove(); } catch (e) { /* */ } listenEl = null; B.hold(false);
    if (LISTEN.test(location.hash)) { try { const rest = location.hash.replace(LISTEN, ''); history.replaceState(null, '', location.pathname + location.search + (rest && rest !== '#' ? rest : '')); } catch (e) { /* */ } }
  };
  const h = REG.shir.listen({ root: listenEl, onClose: close });
  if (!h) close();
}   // ── u142 integ ── alone (#gazit3) or after the base's scheme (#stage=1#gazit3)
function fromHash() {
  if (LISTEN.test(location.hash || '')) { if (!running) { if (root) closeHall(); openListen(); } return true; }   // ── u148 ──
  const m = HASH.exec(location.hash || ''); if (!m) return false;
  if (running) return false;   // (a run is on: the link waits; the game owns the screen)
  const g = m[1] === 'ulam' ? null : m[1], n = m[2] ? +m[2] : null;
  const level = g && n != null ? (g === 'otzar' ? `otzar:quarry:${n}` : g === 'chafira' ? `s${n}` : g === 'daily' ? undefined : n) : undefined;   // (chafira's sites are 's1'…'s8')
  const step = g === 'daily' && n != null && n >= 1 && n <= 3 ? n - 1 : undefined;   // ── u143 ── #daily1…#daily3: a step of today
  if (root) closeHall();
  openHall({ game: g, level, step, direct: g });
  return true;
}

let mounted = false;
/** main.js: after the game started */
export function mountUlam(o = {}) {
  B.bindHost({ game: o.game || (() => null) });
  if (mounted) { fromHash(); return; }
  mounted = true; css();
  B.homeSlot(() => openHall(), () => ((M.redDot(ulam(), now(), { daily: !!REG.daily }) || seferPending(ulam()) > 0) ? 1 : 0));
  // the temporary "משחקים" button in the world view (until the base's home screen is on the branch)
  const b = btn('u-worldbtn', `${DICE(36)}<span>משחקים</span><i class="u-wdot" hidden></i>`, () => openHall(), { sfx, id: 'games', label: 'משחקים' });
  const wrap = el('div', 'u142w'); wrap.appendChild(b); document.body.appendChild(wrap);
  const st = document.createElement('style');
  st.textContent = `.u142w{position:fixed;right:calc(12px + env(safe-area-inset-right));bottom:calc(84px + env(safe-area-inset-bottom));z-index:60;direction:rtl}
.u142w .u-btn{font:inherit;border:0;cursor:pointer;color:inherit;padding:0;-webkit-tap-highlight-color:transparent}
.u142w .u-worldbtn{position:relative;width:64px;height:64px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;
  background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);border:3px solid #FFF6DE;box-shadow:0 5px 0 #8A5208,0 8px 16px rgba(0,0,0,.45);transition:transform .12s cubic-bezier(.3,1.6,.5,1);font-family:"Heebo",sans-serif}
.u142w .u-worldbtn span{font-size:11px;font-weight:900;color:#3A2304;margin-top:-4px}
.u142w .u-worldbtn.u-press{transform:scale(.94)}.u142w .u-worldbtn.u-pop{animation:u-pop .26s}
.u142w .u-wdot{position:absolute;top:-3px;left:-3px;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FF8A7A,#E0241A 60%,#9A0F08);border:2px solid #fff;animation:u-beat 1.6s ease-in-out infinite}
.u142w[hidden]{display:none}`;
  document.head.appendChild(st);
  const tick = () => {
    const early = (() => { try { const d = globalThis.__BASE141 && globalThis.__BASE141.stagesDone(); return Array.isArray(d) && !d.length && !globalThis.__ICHUD_ALL; } catch (e) { return false; } })();   // ── ichud ── (build 166: the world's games button waits for stage 0's end, as the home's)
    const hide = !!root || running || B.busy() || early;
    wrap.hidden = hide;
    if (!hide) { try { b.querySelector('.u-wdot').hidden = !(M.redDot(ulam(), now(), { daily: !!REG.daily }) || seferPending(ulam()) > 0); } catch (e) { /* */ } }
  };
  setInterval(tick, 600); tick();
  addEventListener('hashchange', fromHash);
  fromHash();
  window.__ULAM = { open: openHall, close: closeHall, play, state: () => ulam(), reg: REG, model: M, ready: regReady, tab: (t) => { setHallTab(t); if (hallTop && hallTop.tab) hallTop.tab(t); } };   // ── u164 ── + tab
}
