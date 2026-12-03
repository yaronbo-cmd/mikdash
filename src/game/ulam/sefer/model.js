/* ── u153 ── sefer/model.js — the book's part of the save (spec gal-4 §5) and the pure functions the hall calls (§4.3, §1.1).
 *   G.ulam.sefer = { got: { [cardId]: 'wait'|'placed' }, wild: n, gold: { [page]: true }, seen: { [page]: true },
 *                    runs: { [page]: n }, from: { [cardId]: achievementId|'wild' } }
 *   · got / wild / gold / seen are §5's. Two small additions (decision; §5 names no field for them): `runs` = the page challenge's run
 *     counter (the decoys rotate by it, §10.3.1) and `from` = where a card came from (its back says so, §4.7). Both optional.
 *   · seen[page] = the page's completion ceremony was shown (§4.5); gold[page] = the page challenge was perfect once (§4.6).
 * Every function takes either G.ulam (the sefer part is made / mended inside it) or the sefer object itself, and works on it in
 * place (like model.js does with G.ulam); no DOM, no clock, no randomness. Cards unlock nothing: nothing here touches anything but
 * the sefer object (§10.3.6).
 * ──────────────────────────────────────────────────────────────────────────── */
import { CARDS, CARD, PAGES, LIVE_PAGES, cardsOf, parseAch } from './cards.js';

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const nat = (v) => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0);
const PAGE_IDS = new Set(PAGES.map((p) => String(p.n)));
const ULAM_KEYS = ['best', 'crowns', 'ledger', 'paid', 'road', 'sefer', 'atara'];

export const freshSefer = () => ({ got: {}, wild: 0, gold: {}, seen: {}, runs: {}, from: {} });
/** mend a sefer object in place: unknown card ids and page ids dropped, values checked (§5 "norm() מסנן") → the same object */
export function normSefer(s) {
  if (!isObj(s)) return freshSefer();
  const got = isObj(s.got) ? s.got : {}, from = isObj(s.from) ? s.from : {};
  s.got = {}; s.from = {};
  for (const [id, v] of Object.entries(got)) if (CARD[id] && (v === 'wait' || v === 'placed')) s.got[id] = v;
  for (const [id, v] of Object.entries(from)) if (s.got[id] && typeof v === 'string' && (v === 'wild' || parseAch(v))) s.from[id] = v;
  s.wild = nat(s.wild);
  for (const k of ['gold', 'seen']) { const o = isObj(s[k]) ? s[k] : {}; s[k] = {}; for (const [p, v] of Object.entries(o)) if (PAGE_IDS.has(String(p)) && v === true) s[k][String(p)] = true; }
  const r = isObj(s.runs) ? s.runs : {}; s.runs = {};
  for (const [p, v] of Object.entries(r)) if (PAGE_IDS.has(String(p)) && nat(v) > 0) s.runs[String(p)] = nat(v);
  for (const k of Object.keys(s)) if (!['got', 'wild', 'gold', 'seen', 'runs', 'from'].includes(k)) delete s[k];
  return s;
}
/** the sefer object of G.ulam (made when missing) or of the object itself */
export function seferOf(x) {
  if (!isObj(x)) return freshSefer();
  if (ULAM_KEYS.some((k) => k in x)) { x.sefer = normSefer(isObj(x.sefer) ? x.sefer : freshSefer()); return x.sefer; }
  return normSefer(x);
}

/* ── reading ── */
export const missing = (x) => { const s = seferOf(x); return CARDS.filter((c) => !s.got[c.id]).map((c) => c.id); };
export const waiting = (x, page) => { const s = seferOf(x); return CARDS.filter((c) => s.got[c.id] === 'wait' && (page == null || c.page === +page)).map((c) => c.id); };
/** the red dot on the book's card (§1.1, §4.3): the cards waiting to be placed + the wild cards not yet chosen */
export function pendingCount(x) { const s = seferOf(x); return waiting(s).length + s.wild; }
/** a page's numbers: { total, got, placed, waiting, complete, pct } */
export function pageInfo(x, page) {
  const s = seferOf(x), cs = cardsOf(page);
  const placed = cs.filter((c) => s.got[c.id] === 'placed').length, w = cs.filter((c) => s.got[c.id] === 'wait').length;
  return { total: cs.length, got: placed + w, placed, waiting: w, complete: cs.length > 0 && placed === cs.length, pct: cs.length ? Math.round((100 * placed) / cs.length) : 0 };
}
/** the whole book (Pokédex): placed of 35 */
export function bookInfo(x) { const s = seferOf(x); const placed = CARDS.filter((c) => s.got[c.id] === 'placed').length; return { total: CARDS.length, placed, pct: Math.round((100 * placed) / CARDS.length) }; }
export const isComplete = (x, page) => pageInfo(x, page).complete;

/* ── granting (§4.3: no duplicates, no rarity, no deadline) ── */
function give(s, id, from) { if (!CARD[id] || s.got[id]) return false; s.got[id] = 'wait'; s.from[id] = from; return true; }
/** an achievement reached → the cards it gives that were missing, now "waiting" → [cardIds] */
export function grantFromAchievement(x, achId) {
  const s = seferOf(x), a = String(achId == null ? '' : achId);
  if (!parseAch(a)) return [];
  return CARDS.filter((c) => c.ways.includes(a) && give(s, c.id, a)).map((c) => c.id);
}
/** a wild card from the crown road (500 / 1100 / 1700, "קלף אוסף"): one more to choose */
export function addWild(x, n = 1) { const s = seferOf(x); s.wild += nat(n); return s.wild; }
/** the child chose a missing card for a wild card → { ok, card } (only a card not yet got; one wild spent) */
export function grantWild(x, cardId) {
  const s = seferOf(x);
  if (s.wild <= 0 || !CARD[cardId] || s.got[cardId]) return { ok: false, card: null };
  give(s, cardId, 'wild'); s.wild--;
  return { ok: true, card: cardId };
}
/** a waiting card placed on its page (the mini-game said "right") → true when it changed */
export function place(x, cardId) { const s = seferOf(x); if (s.got[cardId] !== 'wait') return false; s.got[cardId] = 'placed'; return true; }

/* ── the achievements, read from the hall's save (for the hall's sweep; pure) ── */
const GI = { fail: 0, ok: 1, good: 2, perfect: 3 }, RANK_AT = { bronze: 0, silver: 200, gold: 400, diamond: 600, master: 800 };
/** finished stages from bniya.js's report ([{ id, finished }]), a Set or an array of ids → Set */
function stagesOf(st) {
  if (st instanceof Set) return st;
  if (Array.isArray(st)) return new Set(st.map((r) => (isObj(r) ? (r.finished ? r.id : null) : r)).filter(Boolean));
  return new Set();
}
/** is an achievement reached? u = G.ulam (best, crowns, atara), stages = bniya report / Set / ids */
export function isAchieved(achId, u, stages) {
  const a = parseAch(achId); if (!a || !isObj(u)) return a && a.kind === 'stage' ? stagesOf(stages).has(a.stage) : false;
  if (a.kind === 'stage') return stagesOf(stages).has(a.stage);
  if (a.kind === 'best') { const b = isObj(u.best) && isObj(u.best[a.game]) ? u.best[a.game][a.level] : null; return (GI[b] || 0) >= GI[a.grade]; }
  if (a.kind === 'rank') { const at = nat(isObj(u.atara) ? u.atara[a.game] : 0), c = nat(isObj(u.crowns) ? u.crowns[a.game] : 0); return at > 0 || c >= RANK_AT[a.rank]; }
  return false;
}
/** every card whose way is reached and that is still missing → granted ("waiting") → [cardIds]. u = G.ulam (its sefer is used) */
export function sweep(u, stages) {
  const s = seferOf(u), out = [];
  for (const c of CARDS) { if (s.got[c.id]) continue; const w = c.ways.find((a) => isAchieved(a, u, stages)); if (w && give(s, c.id, w)) out.push(c.id); }
  return out;
}
/** a finished page challenge: the run counter moves; a perfect gilds the page (§4.6) */
export function finishChallenge(x, page, grade) {
  const s = seferOf(x), p = String(page);
  if (!PAGE_IDS.has(p)) return s;
  s.runs[p] = nat(s.runs[p]) + 1;
  if (grade === 'perfect') s.gold[p] = true;
  return s;
}
export const runsOf = (x, page) => nat(seferOf(x).runs[String(page)]);
export { LIVE_PAGES };
