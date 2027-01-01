/* ── u142 ── ulam/model.js — "אולם המשחקים": the ONE scoring model of the in-between games (docs/specs/mischakei-beinayim-he.md v4 §2).
 * Pure: no DOM, no clock of its own (every call takes `now`), no base. The hall (hall.js) and the adapter (base.js) call it.
 *  · a result: רגיל 100 · טוב 200 · מושלם 400 points; a perfect streak (all games) ×1.5 on the 2nd perfect in a row, ×2 from the 3rd
 *    (points only); any other result ends the streak.
 *  · six rewarded results a day across all games (the day flips at 04:00 device time).
 *  · fixed levels pay only the DELTA over `paid` (P 0/100/200/400, C 0/8/10/12); endless pays the delta over the day's `dayPaid`;
 *    a run that pays takes one of the six; a run that does not pay takes none and gives neither points nor crowns. `best` always moves.
 *  · crowns never drop; ranks 0/200/400/600/800, at 1,000 an עטרה (the counter back to 0, the atara count kept forever); the fixed
 *    prizes of every game at 250/500/750/1,000 (lifetime crowns of that game), each once.
 *  · the crown road: the sum of every crown (all games, ataras included, and the building), a prize every 100 up to 2,000 (ROAD).
 *  · the building: 100 crowns per finished stage once; floor(60/n) for each of its n minigames finished first, the rest at its end.
 *  · picks: one per finished building minigame; one per perfect in otzar / gazit / chevel, at most 2 a day (picksDay), paid or not.
 *  · the runId ledger: a result is settled once (the last 50 ids); a repeated id never pays. Quit / site-not-done: no result, no ledger.
 * The save: G.ulam exactly as §2.3, plus `bniya: { c, picks }` (what the building has already paid — decision: the spec names no field).
 * ──────────────────────────────────────────────────────────────────────────── */
export const GRADES = Object.freeze(['fail', 'ok', 'good', 'perfect']);
export const P = Object.freeze({ fail: 0, ok: 100, good: 200, perfect: 400 });
export const C = Object.freeze({ fail: 0, ok: 8, good: 10, perfect: 12 });
export const GRADE_HE = Object.freeze({ fail: 'נכשל', ok: 'רגיל', good: 'טוב', perfect: 'מושלם' });
export const DAY_MAX = 6, PICKS_DAY_MAX = 2, LEDGER_MAX = 50, DAY_FLIP_H = 4;
export const RANKS = Object.freeze([
  { at: 0, id: 'bronze', he: 'ארד' }, { at: 200, id: 'silver', he: 'כסף' }, { at: 400, id: 'gold', he: 'זהב' },
  { at: 600, id: 'diamond', he: 'יהלום' }, { at: 800, id: 'master', he: 'מופת' },
]);
export const ATARA_AT = 1000;
/** the four games of build 142, in the hall's fixed order, and the crowns that open each (the road's table) */
// ── u143 ── wave 2 (docs/specs/mischakei-beinayim-gal-2-he.md §1.3): additions only — kela, migdal and daily join every table;
// GAMES is also the order of the hall's cards (אתגר היום first)
// ── u148 ── wave 3 (docs/specs/mischakei-beinayim-gal-3-he.md §1.3): shir, regel, shayara join every table, in the order of opening
export const GAMES = Object.freeze(['daily', 'otzar', 'kela', 'gazit', 'chevel', 'shir', 'migdal', 'regel', 'shayara', 'arba', 'maalot', 'chafira', 'sefer']);   // ── u153 ── gal-4 §1.1
export const GAME_HE = Object.freeze({ otzar: 'לוח האוצר', gazit: 'נדבכי גזית', chevel: 'חבל המידה', chafira: 'החפירה', kela: 'קלע המחצבה', migdal: 'מגדל הנדבכים', daily: 'אתגר היום', shir: 'שיר הלויים', regel: 'עולה הרגל', shayara: 'שיירת הגמלים', arba: 'ארבע בנדבך', maalot: 'מרוץ המעלות', sefer: 'ספר המקדש' ,
  shearim: 'שערי עולי הרגל', shomrim: 'משמרות השומרים' });   // ── u164 ── ── ichud ──
export const OPEN_AT = Object.freeze({ otzar: 0, gazit: 0, chevel: 100, chafira: 200, kela: 0, migdal: 300, daily: 0, shir: 400, regel: 500, shayara: 600, arba: 700, maalot: 800, sefer: 0 });
/** ── u164 ── the hall's second tab "חיי המקדש": two network-planning games, open from the start, by the same scoring model (settle).
 *  Kept in their own tables so GAMES / OPEN_AT (the first tab, the hall's card order and its tests) stay as they were. */
export const HAYEI = Object.freeze(['shearim', 'shomrim']);
export const HAYEI_OPEN_AT = Object.freeze({ shearim: 0, shomrim: 0 });
/** every game of the hall, both tabs */
export const ALL_GAMES = Object.freeze([...GAMES, ...HAYEI]);
/** the games that give a pick on a perfect (the "three other games" of §2.2; ── u143 ── + kela, migdal, daily) */
export const PICK_GAMES = Object.freeze(['otzar', 'gazit', 'chevel', 'kela', 'migdal', 'daily', 'shir', 'regel', 'shayara', 'arba', 'maalot']);
/** each game's fixed prizes (§2.2): at 250 its pin, 500 its card's frame, 750 its colour for the work garment, 1,000 its title */
export const GAME_TITLE = Object.freeze({ gazit: 'אמן הגזית', chevel: 'מודד ההר', chafira: 'חופר הממצאים', otzar: 'שר האוצר', kela: 'קולע אל השערה', migdal: 'בונה המגדל', daily: 'מתמיד', shir: 'משורר על הדוכן', regel: 'רץ כצבי', shayara: 'ראש השיירה', arba: 'בונה הנדבכים', maalot: 'עולה במעלות', sefer: 'סופר המקדש' ,
  shearim: 'מוביל העולים', shomrim: 'איש הר הבית' });   // ── u164 ── ── ichud ──
export const GAME_PRIZES = Object.freeze([
  { at: 250, kind: 'pin', he: 'סיכה' }, { at: 500, kind: 'frame', he: 'מסגרת לכרטיס' },
  { at: 750, kind: 'color', he: 'צבע לבגד העבודה' }, { at: 1000, kind: 'title', he: 'תואר' },
]);
export const gamePrizeId = (game, kind) => `ulam-${kind}-${game}`;
/** the crown road (§2.2): a prize every 100 crowns up to 2,000, fixed and seen in advance — a game's opening, 500 points, a pick,
 *  a collection card, a symbol (decision: the order of the kinds; the spec lists the kinds only) */
export const ROAD_MAX = 2000;
export const ROAD = Object.freeze([
  { at: 100, kind: 'game', game: 'chevel', he: 'נפתח: חבל המידה' },
  { at: 200, kind: 'game', game: 'chafira', he: 'נפתח: החפירה' },
  { at: 300, kind: 'points', n: 500, he: '500 נקודות', also: 'migdal', alsoHe: 'נפתח: מגדל הנדבכים' },   // ── u143 ── the same prize, an extra label (§1.1)
  { at: 400, kind: 'pick', n: 1, he: 'מכוש', also: 'shir', alsoHe: 'נפתח: שיר הלויים' },   // ── u148 ── §1.1
  { at: 500, kind: 'item', item: 'ulam-card-1', he: 'קלף אוסף', also: 'regel', alsoHe: 'נפתח: עולה הרגל' },
  { at: 600, kind: 'points', n: 500, he: '500 נקודות', also: 'shayara', alsoHe: 'נפתח: שיירת הגמלים' },
  { at: 700, kind: 'pick', n: 1, he: 'מכוש' , also: 'arba', alsoHe: 'נפתח: ארבע בנדבך' },   // ── u153 ──
  { at: 800, kind: 'item', item: 'ulam-symbol-1', he: 'סמל' , also: 'maalot', alsoHe: 'נפתח: מרוץ המעלות' },
  { at: 900, kind: 'points', n: 500, he: '500 נקודות' },
  { at: 1000, kind: 'pick', n: 1, he: 'מכוש' },
  { at: 1100, kind: 'item', item: 'ulam-card-2', he: 'קלף אוסף' },
  { at: 1200, kind: 'points', n: 500, he: '500 נקודות' },
  { at: 1300, kind: 'pick', n: 1, he: 'מכוש' },
  { at: 1400, kind: 'item', item: 'ulam-symbol-2', he: 'סמל' },
  { at: 1500, kind: 'points', n: 500, he: '500 נקודות' },
  { at: 1600, kind: 'pick', n: 1, he: 'מכוש' },
  { at: 1700, kind: 'item', item: 'ulam-card-3', he: 'קלף אוסף' },
  { at: 1800, kind: 'points', n: 500, he: '500 נקודות' },
  { at: 1900, kind: 'pick', n: 1, he: 'מכוש' },
  { at: 2000, kind: 'item', item: 'ulam-symbol-3', he: 'סמל' },
].map((r) => Object.freeze(r)));
/** the endless mode's daily target by rank (§4.2) */
/** ── u148 ── §1.3: one table per endless game (by rank). shir (notes) and regel (metres) are from the calibration
 *  (tools/p148-shir-calibrate.mjs, tools/p148-regel-calibrate.mjs; their CAL blocks), copied here by hand. */
export const ENDLESS_TARGETS = Object.freeze({
  gazit: Object.freeze([15, 25, 35, 45, 60]),
  shir: Object.freeze([160, 260, 350, 450, 580]),
  regel: Object.freeze([1400, 2250, 3100, 3900, 5050]),
});
/** the old name: gazit's table */
export const ENDLESS_TARGET = ENDLESS_TARGETS.gazit;

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const nat = (v) => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0);
export const gi = (g) => Math.max(0, GRADES.indexOf(g));
const gOf = (g) => (GRADES.includes(g) ? g : 'fail');

/** the day's key at time t (ms): device-local calendar date of (t − 4 h) → yyyymmdd (the day flips at 04:00) */
export function dayKey(t) {
  const d = new Date(+t - DAY_FLIP_H * 3600e3);
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
/** the daily seed of the endless mode (§4.2): year×10000 + month×100 + day, the day flipping at 04:00 */
export const daySeed = (t) => dayKey(t);

export function fresh() {
  return {
    day: 0, paidToday: 0, streak: 0, crowns: {}, atara: {}, best: {}, paid: {}, endless: {}, road: { claimed: [] },
    picks: 0, picksDay: 0, owed: [], sites: {}, finds: [], ledger: [], bniya: { c: 0, picks: 0 },
    daily: { tries: {} }, scores: {}, seen: [],   // ── u143 ── §5
    prefs: { shirOffset: 0, shirCal: false, regelButtons: false },   // ── u148 ── §5
  };
}
/** (bodkim 22) the first pick is a gift, once, so the first find is really his → true when given */
export function giftPick(u) { if (u.pick1) return false; u.pick1 = 1; u.picks = nat(u.picks) + 1; return true; }
/** G.ulam made or mended (an old save has none: it opens as a fresh hall) → the ulam object */
export function norm(G) {
  if (!G) return fresh();
  if (!isObj(G.ulam)) G.ulam = fresh();
  const u = G.ulam, f = fresh();
  for (const k of Object.keys(f)) {
    if (Array.isArray(f[k])) { if (!Array.isArray(u[k])) u[k] = []; }
    else if (isObj(f[k])) { if (!isObj(u[k])) u[k] = f[k]; }
    else if (k !== 'prefs') u[k] = nat(u[k]);
  }
  if (!Array.isArray(u.road.claimed)) u.road.claimed = [];
  u.paidToday = Math.min(DAY_MAX, u.paidToday); u.picksDay = Math.min(PICKS_DAY_MAX, u.picksDay);
  u.bniya.c = nat(u.bniya.c); u.bniya.picks = nat(u.bniya.picks);
  if (u.ledger.length > LEDGER_MAX) u.ledger = u.ledger.slice(-LEDGER_MAX);
  // ── u143 ── §5: daily.tries, scores, seen; the daily dates pruned
  if (!isObj(u.daily.tries)) u.daily.tries = {};
  u.seen = u.seen.filter((x) => typeof x === 'string');
  pruneDaily(u);
  normPrefs(u);
  return u;
}

/* ── u148 ── §5: prefs — shirOffset an integer in −50…350 ms (§2.13 item 7), the two flags true/false; unknown keys dropped */
export const SHIR_OFFSET_MIN = -50, SHIR_OFFSET_MAX = 350;
export function clampShirOffset(v) {
  const n = Math.round(+v);
  return Number.isFinite(n) ? Math.max(SHIR_OFFSET_MIN, Math.min(SHIR_OFFSET_MAX, n)) : 0;
}
export function normPrefs(u) {
  const p = isObj(u.prefs) ? u.prefs : {};
  u.prefs = { shirOffset: clampShirOffset(p.shirOffset), shirCal: p.shirCal === true, regelButtons: p.regelButtons === true };
  return u.prefs;
}
/** copy a run's r.stats.prefs into u.prefs: only the known keys, in range (index.js; also on a quit) → true when something changed */
export function takePrefs(u, sp) {
  if (!isObj(sp)) return false;
  normPrefs(u);
  const before = JSON.stringify(u.prefs);
  if ('shirOffset' in sp && Number.isFinite(+sp.shirOffset)) u.prefs.shirOffset = clampShirOffset(sp.shirOffset);
  if ('shirCal' in sp) u.prefs.shirCal = sp.shirCal === true;
  if ('regelButtons' in sp) u.prefs.regelButtons = sp.regelButtons === true;
  return JSON.stringify(u.prefs) !== before;
}

/* ── u143 ── אתגר היום (spec gal-2 §1.3, §4.3, §5) ── */
export const DAILY_BEST_KEEP = 60, DAILY_TRIES_KEEP = 40;
/** a challenge date's level id in the save: 'd' + yyyymmdd */
export const dailyId = (key) => 'd' + key;
/** keep the newest n keys of an object whose keys are 'd<yyyymmdd>' (the rest are dropped) */
function keepNewest(o, n) {
  if (!isObj(o)) return;
  const ks = Object.keys(o).sort();
  for (const k of ks.slice(0, Math.max(0, ks.length - n))) delete o[k];
}
/** best.daily / paid.daily: the last 60 dates; daily.tries: the last 40 */
export function pruneDaily(u) {
  keepNewest(u.best && u.best.daily, DAILY_BEST_KEEP);
  keepNewest(u.paid && u.paid.daily, DAILY_BEST_KEEP);
  if (u.daily && isObj(u.daily.tries)) {
    for (const k of Object.keys(u.daily.tries)) { const t = u.daily.tries[k]; u.daily.tries[k] = [0, 1, 2].map((i) => nat(Array.isArray(t) ? t[i] : 0)); }
    keepNewest(u.daily.tries, DAILY_TRIES_KEEP);
  }
}
/** how many steps of a challenge date are done (0…3) = its best grade's index */
export const dailyDone = (u, key) => gi(u.best && u.best.daily && u.best.daily[dailyId(key)]);
/** a new day (04:00): the six, the day's picks and every endless dayPaid start again */
export function rollDay(u, now) {
  const k = dayKey(now);
  if (u.day === k) return false;
  u.day = k; u.paidToday = 0; u.picksDay = 0;
  for (const g of Object.keys(u.endless)) if (isObj(u.endless[g])) u.endless[g].dayPaid = 'fail';
  return true;
}

/* ── crowns, ranks, ataras ── */
export const rankOf = (counter) => { let r = 0; for (let i = 0; i < RANKS.length; i++) if (nat(counter) >= RANKS[i].at) r = i; return r; };
export const rankInfo = (counter) => { const i = rankOf(counter), r = RANKS[i], nx = RANKS[i + 1]; return { i, ...r, next: nx ? nx.at : ATARA_AT, nextHe: nx ? nx.he : 'עטרה' }; };
/** a game's lifetime crowns (every atara is 1,000) */
export const lifetime = (u, g) => nat(u.atara[g]) * ATARA_AT + nat(u.crowns[g]);
/** the crown road's total: every crown of every game, and the building's */
export function roadTotal(u) { let s = nat(u.bniya && u.bniya.c); for (const g of new Set([...Object.keys(u.crowns), ...Object.keys(u.atara)])) s += lifetime(u, g); return s; }
/** add crowns to a game → { from, to, rankFrom, rankTo, atara (new ataras), prizes: [{ id, kind, at, game }] } — never subtracts */
export function addCrowns(u, g, n) {
  n = nat(n);
  const life0 = lifetime(u, g), r0 = rankOf(u.crowns[g]);
  let c = nat(u.crowns[g]) + n, at = 0;
  while (c >= ATARA_AT) { c -= ATARA_AT; at++; }
  u.crowns[g] = c; if (at) u.atara[g] = nat(u.atara[g]) + at;
  const life1 = lifetime(u, g), prizes = [];
  for (const p of GAME_PRIZES) {
    const key = `g:${g}:${p.at}`;
    if (life1 >= p.at && !u.road.claimed.includes(key)) { u.road.claimed.push(key); prizes.push({ id: gamePrizeId(g, p.kind), kind: p.kind, at: p.at, game: g, he: p.kind === 'title' ? GAME_TITLE[g] || p.he : p.he }); }
  }
  return { n, from: life0, to: life1, rankFrom: r0, rankTo: rankOf(c), atara: at, prizes };
}

/* ── the road ── */
export const roadReached = (u) => ROAD.filter((r) => roadTotal(u) >= r.at);
export const roadUnclaimed = (u) => roadReached(u).filter((r) => !u.road.claimed.includes('r:' + r.at));
/** the next prize on the road and the bar to it: { prev, next, frac, item } (item null past 2,000) */
export function roadNext(u) {
  const t = roadTotal(u), nx = ROAD.find((r) => r.at > t) || null, prev = nx ? nx.at - 100 : ROAD_MAX;
  return { total: t, prev, next: nx ? nx.at : ROAD_MAX, frac: nx ? Math.max(0, Math.min(1, (t - prev) / 100)) : 1, item: nx };
}
/** collect a reached road prize → the prize (the adapter adds its points / items); null when not reached or already taken */
export function claimRoad(u, at) {
  const r = ROAD.find((x) => x.at === +at);
  if (!r || roadTotal(u) < r.at || u.road.claimed.includes('r:' + r.at)) return null;
  u.road.claimed.push('r:' + r.at);
  if (r.kind === 'pick') u.picks += r.n;
  return r;
}
/** a game is open: by the road's crowns (otzar and gazit from the start); a direct link opens always (the hall's, not here) */
export const isOpen = (u, g) => { const at = OPEN_AT[g] != null ? OPEN_AT[g] : HAYEI_OPEN_AT[g]; return at == null ? false : roadTotal(u) >= at; };   // ── u164 ── (+ HAYEI_OPEN_AT)

/* ── the building's crowns and picks (§2.2) ── */
/** one stage's crowns: finished → 100; else floor(60/n) for each of its finished minigames */
export function stageCrowns(s) {
  const n = nat(s && s.n), d = Math.min(n, nat(s && s.done));
  if (s && s.finished) return 100;
  return n ? d * Math.floor(60 / n) : 0;
}
/** the building's due: report = [{ id, n, done, finished }] → { c, picks } (picks: one per finished minigame; a finished stage counts all n) */
export function bniyaDue(report) {
  let c = 0, picks = 0;
  for (const s of report || []) { c += stageCrowns(s); picks += s.finished ? nat(s.n) : Math.min(nat(s.n), nat(s.done)); }
  return { c, picks };
}
/** pay the building what it is owed since the last time (an old save: everything at once, one ceremony) → { c, picks, road } */
export function bniyaSync(u, report) {
  const due = bniyaDue(report), t0 = roadTotal(u);
  const c = Math.max(0, due.c - u.bniya.c), picks = Math.max(0, due.picks - u.bniya.picks);
  u.bniya.c += c; u.bniya.picks += picks; u.picks += picks;
  const t1 = roadTotal(u);
  return { c, picks, road: { from: t0, to: t1, reached: ROAD.filter((r) => r.at > t0 && r.at <= t1) } };
}

/* ── the result ── */
export const streakMult = (streak) => (streak >= 3 ? 2 : streak === 2 ? 1.5 : 1);
/**
 * settle one run's result — computed and written in one step, BEFORE the end chain plays (§2.3).
 *   r = { game, level, grade, runId, done (default true), quit, score, kind: 'levels'|'endless'|'site', now }
 * → receipt { ok, dup, none, grade, paid, pts, base, mult, crowns, crown (addCrowns' report), slot (paidToday after), afterSix,
 *            newRecord, record, best, pick, road: { from, to, reached }, streak }
 */
export function settle(u, r) {
  const now = r.now != null ? r.now : 0;
  rollDay(u, now);
  const none = { ok: false, none: true, pts: 0, crowns: 0, paid: false };
  if (!r || r.quit || r.done === false || r.grade == null) return none;       // no result: nothing, and no ledger
  const id = r.runId != null ? String(r.runId) : '';
  if (!id) return { ...none, none: false, noId: true };
  if (u.ledger.includes(id)) return { ok: false, dup: true, pts: 0, crowns: 0, paid: false };
  u.ledger.push(id); if (u.ledger.length > LEDGER_MAX) u.ledger.splice(0, u.ledger.length - LEDGER_MAX);
  const g = gOf(r.grade), game = String(r.game), lv = String(r.level);
  const endless = r.kind === 'endless' || lv === 'endless';
  // the streak (all games): a perfect lengthens it, anything else ends it
  // ── u143 ── the daily rule (§1.3): a daily run never breaks it (not even a fail); only its perfect lengthens it — and the
  // multiplier is the perfect's (a daily step that is not a perfect is paid ×1)
  const daily = r.kind === 'daily';
  u.streak = g === 'perfect' ? u.streak + 1 : daily ? u.streak : 0;
  const mult = daily && g !== 'perfect' ? 1 : streakMult(u.streak);
  // best (always)
  if (!isObj(u.best[game])) u.best[game] = {};
  const bestBefore = u.best[game][lv];
  if (gi(g) > gi(bestBefore)) u.best[game][lv] = g; else if (bestBefore == null) u.best[game][lv] = g;
  let prev, newRecord = false, record = 0;
  if (endless) {
    if (!isObj(u.endless[game])) u.endless[game] = { record: 0, dayPaid: 'fail' };
    const e = u.endless[game]; e.record = nat(e.record); e.dayPaid = gOf(e.dayPaid);
    const sc = nat(r.score); if (sc > e.record) { newRecord = e.record > 0 || sc > 0; e.record = sc; }
    record = e.record; prev = e.dayPaid;
  } else {
    if (!isObj(u.paid[game])) u.paid[game] = {};
    prev = gOf(u.paid[game][lv]);
  }
  const room = u.paidToday < DAY_MAX;
  const pays = room && gi(g) > gi(prev);
  let pts = 0, crowns = 0, base = 0, crown = null;
  const t0 = roadTotal(u);
  if (pays) {
    base = P[g] - P[prev]; pts = Math.round(base * mult); crowns = C[g] - C[prev];
    if (endless) u.endless[game].dayPaid = g; else u.paid[game][lv] = g;
    u.paidToday++;
    crown = addCrowns(u, game, crowns);
  }
  // a pick for a perfect in the three other games, at most 2 a day, paid or not
  let pick = false;
  if (g === 'perfect' && PICK_GAMES.includes(game) && u.picksDay < PICKS_DAY_MAX) { u.picks++; u.picksDay++; pick = true; }
  const t1 = roadTotal(u);
  return {
    ok: true, grade: g, paid: pays, pts, base, mult, crowns, crown, slot: u.paidToday,
    afterSix: !pays && !room, noGain: !pays && room, newRecord, record, best: u.best[game][lv], prev, pick, streak: u.streak,
    road: { from: t0, to: t1, reached: ROAD.filter((x) => x.at > t0 && x.at <= t1) },
  };
}
/** a site's state kept (chafira: done:false entries and quits) — no result, not counted */
export function keepSite(u, level, state) { if (state && typeof state === 'object') u.sites[String(level)] = state; }

/* ── the hall's views ── */
/** the endless mode's seed for a run: the day's seed until the day's perfect is paid or the six are spent; then free (random) */
export function endlessSeed(u, game, now, rnd = Math.random) {
  rollDay(u, now);
  const e = u.endless[game], paidPerfect = e && e.dayPaid === 'perfect';
  if (paidPerfect || u.paidToday >= DAY_MAX) return { seed: 1 + Math.floor(rnd() * 2147483646), free: true };
  return { seed: daySeed(now), free: false };
}
export const endlessTarget = (u, game) => (ENDLESS_TARGETS[game] || ENDLESS_TARGETS.gazit)[rankOf(u.crowns[game])];
/** the red dot (§1.1): only on something available — a road prize not collected, a game just opened (its road prize), or gazit's
 *  daily target not yet reached (dayPaid below "טוב") */
export function redDot(u, now, o = {}) {
  if (now != null) rollDay(u, now);
  if (roadUnclaimed(u).length) return true;
  // ── u143 ── + today's challenge not yet "מושלם" (all three steps) — when the hall has the daily game (o.daily)
  if (o && o.daily && dailyDone(u, now != null ? dayKey(now) : u.day) < 3) return true;
  const e = u.endless.gazit;
  return !(e && gi(e.dayPaid) >= gi('good'));
}
/** the six of the day as dots: '●●●○○○' */
export const dayDots = (u) => '●'.repeat(Math.min(DAY_MAX, u.paidToday)) + '○'.repeat(Math.max(0, DAY_MAX - u.paidToday));
/** a game's card line: "כסף 240" and its ataras */
export function cardRank(u, g) { const c = nat(u.crowns[g]), r = rankInfo(c); return { ...r, crowns: c, atara: nat(u.atara[g]), text: `${r.he} ${c}` }; }
/** an item prize owed to the collection (until the base's collection is up) */
export function owe(u, item) { if (item && !u.owed.some((o) => o.id === item.id)) u.owed.push({ id: item.id, kind: item.kind || 'item', he: item.he || '', from: item.from || '' }); }
