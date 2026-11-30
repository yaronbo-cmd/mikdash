/* ── b141 ── base141/model.js — build 141: the shared base's RULES, pure over the save (G.b141). No DOM, no 3D.
 * Specs: docs/specs/nihul-habniya-v2-he.md v8 (§5 scoring, §6 economy) and docs/specs/osef-he.md v5 (the collection). Personal hill only:
 * no server in this build (ירון 30.11.2026 23:21 UTC), so nothing here is shared, transferred or ranked against other children.
 *
 *  THE PURSE (§5, §6): one dinar for every 1,000 points (ירון's decision), the remainder kept; a dinar once earned is never lost (a
 *    damage that takes points never takes dinars back); the apprentice's allowance — 10 dinars once a game day, only after one real
 *    work was finished (never for opening the game); spending is atomic and every spend has a unique op id (a second call with the same
 *    id changes nothing). Never below zero. Shabbat: no earning of the allowance, no buying (the hill rests), nothing lost.
 *  THE SEAL ("חותם מופת", §4): 5 works in a row without damage at the child's own bar (level א: 3 stars; ב and ג: 2 stars or more) give one
 *    seal, at most 3 a day; the same work counted at most twice in one run (no seals from repeating one unit). Never bought, never moved.
 *  THE COLLECTION (osef §3–§9): what is owned, what opens it, the collection level (31 things), its one-time rewards, the two choice
 *    pairs, the finishes (look only) and colour variants, three saved outfits, two touches at most to wear a thing.
 *
 *   const B = createBaseModel({ G: () => G, now, rest: () => bool, score: () => total, roshChodesh: () => bool })
 */
import * as C from './catalog.js';

export const DINAR_EVERY = 1000;
export const ALLOWANCE = 10;
export const SEALS_A_DAY = 3;
export const RUN_FOR_SEAL = 5;
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const SLOTS = Object.freeze(['body', 'head', 'waist', 'apron', 'arms', 'hands', 'feet', 'back', 'hip']);

export function freshBase() {
  return { v: 1, earned: 0, spent: 0, grants: 0, allowDay: '', workDay: '', ops: {}, opsN: [], seals: 0, sealsSpent: 0, sealDay: { k: '', n: 0 }, run: [],
    own: {}, seen: {}, fresh: [], choice: null, look: 'look-01', lookChosen: 0, outfit: { body: 'base-tunic', head: 'base-band' }, tool: null, outfits: [null, null, null],
    fin: {}, finOn: {}, vars: {}, varOn: {}, show: [], rec: {}, log: [], perfect: 0, visits: {}, less: 0, lastIn: 0 };
}
/** the save's block made whole (an old save has none) */
export function ensure(G) {
  if (!G) return null;
  if (!isObj(G.b141)) G.b141 = freshBase();
  const b = G.b141, F = freshBase();
  for (const [k, v] of Object.entries(F)) if (b[k] === undefined || (isObj(v) && !isObj(b[k])) || (Array.isArray(v) && !Array.isArray(b[k]))) b[k] = v;
  for (const x of C.LOOKS) if (x.open && !b.own[x.id]) b.own[x.id] = 1;   // the six open looks are owned from the start (counted: 6 of 31)
  if (!C.LOOKS.some((x) => x.id === b.look) || !b.own[b.look]) b.look = 'look-01';
  return b;
}

export function createBaseModel(o = {}) {
  const gG = typeof o.G === 'function' ? o.G : () => o.G;
  const now = typeof o.now === 'function' ? o.now : () => Date.now();
  const rest = () => { try { return !!(o.rest && o.rest()); } catch (e) { return false; } };
  const B = () => ensure(gG());
  const total = () => { try { return Math.max(0, Math.floor(+(o.score ? o.score() : 0) || 0)); } catch (e) { return 0; } };

  /* ───────── the purse ───────── */
  /** the dinars the points have paid so far (never down: a coin is never lost) → the new ones */
  function syncEarned() { const b = B(); if (!b) return 0; const due = Math.floor(total() / DINAR_EVERY), add = Math.max(0, due - b.earned); if (add) b.earned = due; return add; }
  function purse() {
    const b = B(); if (!b) return { dinars: 0, seals: 0, toNext: DINAR_EVERY, frac: 0 };
    syncEarned();
    const t = total(), rem = t % DINAR_EVERY;
    return { dinars: Math.max(0, b.earned + b.grants - b.spent), seals: Math.max(0, b.seals - b.sealsSpent), earned: b.earned, grants: b.grants, spent: b.spent, points: t, toNext: DINAR_EVERY - rem, frac: rem / DINAR_EVERY };
  }
  /** one spend, atomic, by a unique op id: the same id twice changes nothing (→ { ok, again }) */
  function spend(op, cost, cur = 'dinar') {
    const b = B(); if (!b) return { ok: false };
    if (!op) return { ok: false, err: 'op' };
    if (b.ops[op]) return { ok: true, again: true };
    if (rest()) return { ok: false, closed: true };
    const p = purse(), have = cur === 'seal' ? p.seals : p.dinars, k = Math.max(0, Math.floor(+cost || 0));
    if (have < k) return { ok: false, lack: k - have };
    if (cur === 'seal') b.sealsSpent += k; else b.spent += k;
    b.ops[op] = 1; b.opsN.push(op); while (b.opsN.length > 400) delete b.ops[b.opsN.shift()];
    return { ok: true, cost: k, cur };
  }
  /** a real work was finished (the summary): the day's allowance becomes due (paid once a game day, never on Shabbat) */
  function workDone() {
    const b = B(); if (!b) return 0;
    const k = dayKey(now()); b.workDay = k;
    if (rest() || b.allowDay === k) return 0;
    b.allowDay = k; b.grants += ALLOWANCE; return ALLOWANCE;
  }

  /* ───────── the seal of excellence ───────── */
  /** a minigame's result → a seal when the run reaches 5 (→ { seal: 0|1, run, bar }) */
  function result(r = {}) {
    const b = B(); if (!b) return { seal: 0, run: 0 };
    const lv = r.lv | 0 || 1, stars = r.stars | 0, bar = lv <= 1 ? 3 : 2;
    const clean = stars >= bar && !r.lost && !(r.loss > 0);
    if (r.perfect) b.perfect = (b.perfect | 0) + 1;
    if (!clean) { b.run = []; return { seal: 0, run: 0, bar }; }
    const id = String(r.id || r.k || '?');
    if (b.run.filter((x) => x === id).length >= 2) return { seal: 0, run: b.run.length, bar, same: true };   // (the same unit again: not counted)
    b.run.push(id);
    if (b.run.length < RUN_FOR_SEAL) return { seal: 0, run: b.run.length, bar };
    b.run = [];
    const k = dayKey(now()); if (b.sealDay.k !== k) b.sealDay = { k, n: 0 };
    if (b.sealDay.n >= SEALS_A_DAY || rest()) return { seal: 0, run: RUN_FOR_SEAL, bar, capped: true };
    b.sealDay.n++; b.seals++;
    return { seal: 1, run: RUN_FOR_SEAL, bar };
  }

  /* ───────── the collection ───────── */
  const owns = (id) => { const b = B(); return !!(b && b.own[id]); };
  function give(id, why) {
    const b = B(); if (!b || !C.byId(id) || b.own[id]) return false;
    b.own[id] = now(); b.fresh.push(id); logIt(`נפתח: ${C.byId(id).n}`, why);
    return true;
  }
  /** the collection level: the 31 things owned, the badges owned */
  function level() { const b = B(); const n = C.THINGS.filter((x) => b && b.own[x.id]).length, m = C.BADGES.filter((x) => b && b.own[x.id]).length; return { n, of: C.THINGS.length, badges: m, badgesOf: C.BADGES.length, frac: n / C.THINGS.length }; }
  /** what the progress opens (idempotent; called after every result and at the lobby). P = { lv: {k: 1..3}, s1: 0..1 } → new ids */
  function evaluate(P = {}) {
    const b = B(); if (!b) return [];
    const lv = P.lv || {}, s1 = +P.s1 || 0, before = b.fresh.length;
    for (const t of C.TOOLS) if ((lv[t.game] | 0) >= 2) give(t.id, 'רמה ב');
    for (const w of C.WEAR) if ((lv[w.game] | 0) >= 3) give(w.id, 'רמה ג');
    if (s1 >= 0.25) give('title-01', 'אבן דרך');
    if (s1 >= 0.5 && !owns('look-07') && !owns('look-08') && !b.choice) b.choice = 'p50';   // (the first of the pair is HIS choice: the lobby/summary asks)
    if (s1 >= 1) { give('look-07', 'שלב 1 הושלם'); give('look-08', 'שלב 1 הושלם'); give('frame-01', 'שלב 1 הושלם'); if (b.choice === 'p50') b.choice = null; }
    if ((b.perfect | 0) > 0) give('title-06', 'משחקון מושלם');
    if ((lv.bkia | 0) >= 3) give('title-07', 'רמה ג');
    if (C.GAMES.every((g) => (lv[g.k] | 0) >= 3)) give('title-08', 'רמה ג בכולם');
    if (P.roshChodesh) give('pin-05', 'ראש חודש');
    for (const [prof, pin] of Object.entries(C.PROF_PIN)) if (C.THINGS.filter((x) => C.profOf(x) === prof && b.own[x.id]).length >= 3) give(pin, 'סט מקצוע');
    for (let i = 0; i < 3; i++) { const n = level().n; for (const r of C.COL_REWARDS) if (n >= r.at) give(r.id, 'רמת אוסף'); if (level().n === n) break; }
    return b.fresh.slice(before);
  }
  /** the first of the milestone pair: he picks one of the two (the other opens at 100%) */
  function choose(id) {
    const b = B(); const it = C.byId(id); if (!b || !it || it.pair !== 'p50' || b.choice !== 'p50') return false;
    b.choice = null; give(id, 'בחירה באבן דרך'); return true;
  }
  /** a seal-look (look-09/10) or an excel garment (by seals) */
  function sealBuy(id) {
    const it = C.byId(id); if (!it || owns(id)) return { ok: false };
    const cost = it.seals | 0; if (!cost) return { ok: false };
    const r = spend('seal:' + id, cost, 'seal'); if (r.ok && !r.again) give(id, 'חותמי מופת');
    return r;
  }
  /** a finish: only on a tool or a garment I already have; dinars for מהודר, seals for מופת; it is NOT an item (no point, no milestone) */
  function finishPrice(id, f) {
    const it = C.byId(id); if (!it || (it.kind !== 'tool' && it.kind !== 'wear') || it.excel) return null;
    if (f === 'mehudar') return { cost: it.kind === 'tool' ? C.PRICE.hadarTool : C.PRICE.hadarWear, cur: 'dinar' };
    if (f === 'mofet') return { cost: it.kind === 'tool' ? C.PRICE.mofetTool : C.PRICE.mofetWear, cur: 'seal' };
    return null;
  }
  function buyFinish(id, f) {
    const b = B(), p = finishPrice(id, f);
    if (!b || !p) return { ok: false };
    if (!owns(id)) return { ok: false, notOwned: true };
    if (b.fin[id] && b.fin[id][f]) return { ok: false, have: true };
    const r = spend(`fin:${id}:${f}`, p.cost, p.cur); if (!r.ok) return r;
    b.fin[id] = { ...(b.fin[id] || {}), [f]: 1 }; b.finOn[id] = f; logIt(`גימור ${C.FINISH[f].n}: ${C.byId(id).n}`);
    return { ok: true, ...p };
  }
  const finishOf = (id) => { const b = B(); const f = b && b.finOn[id]; return f && b.fin[id] && b.fin[id][f] ? f : 'ragil'; };
  function setFinish(id, f) { const b = B(); if (!b || !owns(id)) return false; if (f !== 'ragil' && !(b.fin[id] && b.fin[id][f])) return false; b.finOn[id] = f; return true; }
  function buyVariant(vid) {
    const b = B(), v = C.VARIANTS.find((x) => x.id === vid); if (!b || !v) return { ok: false };
    if (b.vars[vid]) return { ok: false, have: true };
    const r = spend('var:' + vid, v.price); if (!r.ok) return r;
    b.vars[vid] = 1; b.varOn[v.on] = vid; return { ok: true, cost: v.price };
  }
  function setVariant(on, vid) { const b = B(); if (!b) return false; if (vid && !b.vars[vid]) return false; if (vid) b.varOn[on] = vid; else delete b.varOn[on]; return true; }

  /* ───────── wearing (two touches at most: the tile, then "לבש") ───────── */
  function wear(id) {
    const b = B(), it = C.byId(id) || C.BASE_WEAR.find((x) => x.id === id); if (!b || !it) return false;
    if (it.kind === 'look') { if (!b.own[id]) return false; b.look = id; b.lookChosen = 1; return true; }
    if (it.kind === 'tool') { if (!b.own[id]) return false; b.tool = b.tool === id ? null : id; return true; }
    if (it.slot) { if (it.id.startsWith('base-')) { b.outfit[it.slot] = it.id; return true; } if (!b.own[id]) return false; b.outfit[it.slot] = b.outfit[it.slot] === id ? (it.slot === 'body' ? 'base-tunic' : it.slot === 'head' ? 'base-band' : null) : id; return true; }
    if (it.kind === 'title' || it.kind === 'pin' || it.kind === 'frame') { if (!b.own[id]) return false; const s = b.show.filter((x) => x !== id && C.byId(x) && C.byId(x).kind !== it.kind); b.show = [id, ...s].slice(0, 3); return true; }
    return false;
  }
  const worn = (id) => { const b = B(); if (!b) return false; return b.look === id || b.tool === id || Object.values(b.outfit).includes(id) || b.show.includes(id); };
  /** the look the 3D stage draws: the look, the outfit, the tool, the finishes, the variants */
  function lookNow(preview) {
    const b = B(); const L0 = C.LOOKS.find((x) => x.id === (b && b.look)) || C.LOOKS[0];
    const out = { look: L0, outfit: { ...(b ? b.outfit : {}) }, tool: b ? b.tool : null, fin: {}, vars: { ...(b ? b.varOn : {}) } };
    if (preview) { const it = C.byId(preview); if (it) { if (it.kind === 'look') out.look = it; else if (it.kind === 'tool') out.tool = it.id; else if (it.slot) out.outfit[it.slot] = it.id; } }
    for (const id of [out.tool, ...Object.values(out.outfit)]) if (id) out.fin[id] = finishOf(id);
    return out;
  }
  function saveOutfit(i) { const b = B(); if (!b || i < 0 || i > 2) return false; b.outfits[i] = { look: b.look, outfit: { ...b.outfit }, tool: b.tool }; return true; }
  function loadOutfit(i) {
    const b = B(), s = b && b.outfits[i]; if (!s) return false;
    if (b.own[s.look]) b.look = s.look;
    for (const [k, v] of Object.entries(s.outfit || {})) if (!v || v.startsWith('base-') || b.own[v]) b.outfit[k] = v;
    b.tool = s.tool && b.own[s.tool] ? s.tool : null; return true;
  }
  function seen(id) { const b = B(); if (!b) return; b.seen[id] = 1; b.fresh = b.fresh.filter((x) => x !== id); }
  const isNew = (id) => { const b = B(); return !!(b && b.own[id] && !b.seen[id] && !(C.byId(id) && C.byId(id).open)); };
  /** the nearest closed thing to aim at (the empty filter's line, §4) */
  function nearest(P = {}) {
    const lv = P.lv || {};
    let best = null, bd = 9;
    for (const t of [...C.TOOLS, ...C.WEAR]) { if (owns(t.id)) continue; const need = t.kind === 'tool' ? 2 : 3, d = need - (lv[t.game] | 0 || 1); if (d < bd) { bd = d; best = t; } }
    return best;
  }

  /* ───────── the records (the profile's table 6) and the news (my own: what happened since I came in) ───────── */
  function record(k, r) {
    const b = B(); if (!b) return { best: false };
    const cur = b.rec[k] || { pts: 0, stars: 0, plays: 0, lv: 1 };
    const best = (r.pts | 0) > cur.pts; const prev = cur.pts;
    b.rec[k] = { pts: Math.max(cur.pts, r.pts | 0), stars: Math.max(cur.stars, r.stars | 0), plays: cur.plays + 1, lv: Math.max(cur.lv, r.lv | 0 || 1) };
    return { best: best && cur.plays > 0, prev, first: cur.plays === 0 };
  }
  function logIt(txt, why) { const b = B(); if (!b) return; b.log.unshift({ t: now(), txt: String(txt), why: why || '' }); if (b.log.length > 40) b.log.length = 40; }

  return {
    get b() { return B(); }, purse, spend, workDone, result, syncEarned,
    owns, give, level, evaluate, choose, sealBuy, finishPrice, buyFinish, finishOf, setFinish, buyVariant, setVariant,
    wear, worn, lookNow, saveOutfit, loadOutfit, seen, isNew, nearest, record, log: logIt,
  };
}
