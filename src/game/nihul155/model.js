/* ── b155 ── nihul155/model.js — build 155 = שלב ג, WAVE 3, PURE (docs/specs/nihul-habniya-v2-he.md v8 §3.4–3.5, §3.8–3.9, §6.8, §13;
 * the wave's own note docs/specs/nihul-gal-3-he.md). Its save is G.n155; the hill's store is build 150's (G.n150.store, by op id).
 *   §13   "התחנה הראשונה שצריכה ארז": stage 5's gallery (its beams: the crew lays cedar beams over the columns, build 130) — so the orders
 *         scroll, the suppliers, the wax-sealed contracts, the shipments map and the supply clocks open once stage 4 is built.
 *   §3.8  cedar comes by CONTRACTS paid from the hill's קופת הלשכה (never from my own purse: a child with 0 dinars builds everything, §6.2),
 *         and by my own hands (the cedar rafts, free). No fund → the contract is not signed. A shipment that finds the store full waits in
 *         the unloading area (אזור הפריקה) — nothing is lost.
 *   §3.9  real clocks ONLY for far supply: at most 2 at once on a personal hill; they stop on Shabbat; there is ALWAYS hands work beside
 *         them; no clock is ever skipped, by any coin.
 *   §6.8  the MERCHANT buys personal surplus of the personal hill (here: what the store holds beyond the next works' need) — the price goes
 *         to the hill's קופת הלשכה, never to my purse (materials never turn into private money: §6.1–6.2).
 *   Source of the supply chain: Ezra 3:7 — "וַיִּתְּנוּ כֶסֶף לַחֹצְבִים וְלֶחָרָשִׁים וּמַאֲכָל וּמִשְׁתֶּה וָשֶׁמֶן לַצִּדֹנִים וְלַצֹּרִים לְהָבִיא עֲצֵי אֲרָזִים מִן־הַלְּבָנוֹן אֶל־יָם
 *   יָפוֹא" (the Second Temple's builders). Every number here is המחשה, to calibrate on children (§15).
 *   const W3 = createWave3({ G, n150: () => N150 model, now, restAt: (t) => bool, built: (n) => bool }) */
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const MIN = 60000;

/** the cedar works and their beams (only where the work lays wood: the gallery's beams over its columns, build 130 gallery.js; the
 *  Ulam's cedar poles, Middot 3:8 "וכלונסות של ארז היו קבועין מכותל האולם לכותל ההיכל כדי שלא יבעט") */
export const NEED_E = Object.freeze({ 'h130:gallery': 2, 'h136:kelonsa': 2, 'h137:hakzaa': 3 });
export const TITLE_E = Object.freeze({ 'h130:gallery': 'הגזוזטרא', 'h136:kelonsa': 'כלונסות הארז', 'h137:hakzaa': 'קרשי התקרה של ההיכל' });
/** rule-67 round 1 (ChatGPT): the whole demand, so the child sees why contracts matter — each cedar work has 3 levels = 3 works.
 *  Stage 14's ceiling boards: cedar as המחשה in the spirit of Ezra 3:7 (the Second Temple's cedar); the gallery and the poles as above */
export const FORECAST = Object.freeze([{ key: 'h130:gallery', stage: 5, works: 3 }, { key: 'h136:kelonsa', stage: 13, works: 3 }, { key: 'h137:hakzaa', stage: 14, works: 3 }]);
export const START_CEDAR = 4;       // (the first raft that already waits at Jaffa when the scroll opens: המחשה)
export const START_FUND = 8;        // (the hill's fund when the wave opens: המחשה)
export const CEDAR_CAP = 10;        // (the store holds this many beams; more waits in the unloading area)
export const WORK_FUND = 2;         // (every NEW finished building work puts this in the hill's fund — "שכר הבנאים לקופת הלשכה": המחשה)
export const SELL_STONE = 1;        // (the merchant pays the fund this much a surplus stone)
export const MAX_CLOCKS = 2;        // (§3.9: at most 2 long clocks at once on a personal hill)
/** the cedar rafts by hand (free; the old minigame "רפסודות הארזים", Ezra 3:7): beams by the quality — 1★ 2, 2★ 3, 3★ 4; never under 2 */
export const raftYield = (stars) => Math.max(2, 1 + Math.min(3, stars | 0));

/** the suppliers' library ("ספריית ההתקשרויות"). Locked ones show what opens them (the collection rule: everything shown, closed = a
 *  shadow + what opens it). Each offer: { id, n (beams), min (the clock), price (from the fund) } */
export const SUPPLIERS = Object.freeze([
  { id: 'tzidon', n: 'סוחרי הארזים של צידון', mat: 'erez', ico: '🌲', city: 'tzidon', seal: '#8A2A2A',
    src: 'עזרא ג, ז: "וּמַאֲכָל וּמִשְׁתֶּה וָשֶׁמֶן לַצִּדֹנִים וְלַצֹּרִים לְהָבִיא עֲצֵי אֲרָזִים מִן־הַלְּבָנוֹן אֶל־יָם יָפוֹא"',
    offers: [{ id: 'raft', n: 4, min: 10, price: 6, name: 'רפסודה קטנה' }],   // (rule-67 round 1: 10 min — inside a child's session)
    short: (O) => ['שלום לבוני הבית. כרתנו בשבילכם ארזים בלבנון, בלי תולעת ובלי סדק.', 'נשיט אותם עד ים יפו, ומשם הסבלים יעלו אל ההר.'],
    letter: (O) => [
      'שלום לבוני הבית אשר בירושלים.',
      'שמענו שאתם מקימים את הגזוזטרא, ושהקורות צריכות להיות ארוכות וישרות.',
      `ביערות הלבנון כרתנו בשבילכם **${O.n} קורות ארז** בריאות, בלי תולעת ובלי סדק.`,
      'נקשור אותן לרפסודה, נשיט אותן לאורך החוף, ונוריד אותן אל ים יפו.',
      `מיפו יעלו הסבלים אל ההר. הדרך כולה **${O.min} דקות**, ובשבת הרפסודה עוגנת ונחה.`,
      `התמורה: **${O.price} מעות מקופת הלשכה**, למאכל ולמשתה ולשמן של הכורתים.`,
      'אם תחתמו בחותם השעווה שלכם, נצא לדרך עוד היום.',
    ] },
  { id: 'tzor', n: 'ספני צור', mat: 'erez', ico: '⛵', city: 'tzor', seal: '#2F3F8A',
    src: 'עזרא ג, ז (הצורים שהביאו את הארזים אל ים יפו); הספינות והדרך: המחשה',
    offers: [{ id: 'big', n: 8, min: 30, price: 8, name: 'רפסודה גדולה' }],   // (rule-67 round 1, Gemini: the big one cheaper a beam — 1 vs 1.5 — so speed costs money and waiting saves it)
    short: (O) => ['מצור, עיר הספנים: רפסודה גדולה, כפליים קורות.', 'היא שטה לאט, וכל קורה בה זולה יותר.'],
    letter: (O) => [
      'מצור, עיר הספנים, אל בוני הבית.',
      `יש לנו רפסודה גדולה: **${O.n} קורות ארז** עבות, שהובאו מן הלבנון בעגלות.`,
      'רפסודה גדולה שטה לאט, כי הגלים כבדים עליה, אבל היא מביאה כפליים.',
      `הדרך עד ההר: **${O.min} דקות**. אין דרך לזרז אותה, ואין צורך: בינתיים אתם בונים בידיים.`,
      'כשתגיע, הקורות שאין להן מקום במחסן יחכו באזור הפריקה, ואף אחת לא תלך לאיבוד.',
      `התמורה: **${O.price} מעות מקופת הלשכה**.`,
      'חתמו, ונרים מפרש.',
    ] },
  { id: 'sid', n: 'כבשני הסיד', mat: 'sid', ico: '⚪', city: null, lock: 'ייפתח בתחנה הראשונה שצריכה סיד', offers: [] },
  { id: 'chevel', n: 'שוזרי החבלים', mat: 'chevel', ico: '🪢', city: null, lock: 'ייפתח עם המנופים והגלגלות', offers: [] },
]);
export const offerOf = (sid, oid) => { const S = SUPPLIERS.find((s) => s.id === sid); const O = S && S.offers.find((o) => o.id === oid); return S && O ? { S, O } : null; };

/** the shipments map (a SCREEN, §11 — no address in the world): the places, x/y in the map's own 0..100 box (המחשה), and the facts */
export const PLACES = Object.freeze({
  levanon: { n: 'הלבנון', x: 70, y: 8, fact: 'ארזי הלבנון: "יִשְׂבְּעוּ עֲצֵי ה\' אַרְזֵי לְבָנוֹן אֲשֶׁר נָטָע" (תהלים קד, טז). משם כרתו את הקורות.', src: 'תהלים קד, טז' },
  tzidon: { n: 'צידון', x: 50, y: 12, fact: 'הצידונים קיבלו מאכל, משתה ושמן כדי להביא ארזים לבית השני.', src: 'עזרא ג, ז' },
  tzor: { n: 'צור', x: 44, y: 24, fact: 'הצורים, עם הצידונים, הביאו עצי ארזים מן הלבנון אל ים יפו.', src: 'עזרא ג, ז' },
  yafo: { n: 'יפו', x: 22, y: 70, fact: 'הנמל: "אֶל־יָם יָפוֹא". כאן הורידו את הרפסודות, ומכאן עלו בדרך אל ירושלים.', src: 'עזרא ג, ז; דברי הימים ב ב, טו' },
  yerushalayim: { n: 'ירושלים', x: 52, y: 80, fact: 'ההר שלך. כל קורה שמגיעה לכאן נכנסת למחסן ההר, ומשם רק הידיים שלך מניחות אותה.', src: 'המחשה' },
  beitkerem: { n: 'בית כרם', x: 47, y: 89, fact: 'אבני המזבח באו מבתולת בית כרם: אבני שדה שלא הונף עליהן ברזל.', src: 'משנה מידות ג, ד' },
});
/** the way a raft travels (a polyline in the map's box) and where it is at a fraction of its clock */
export const ROUTE = Object.freeze([[70, 8], [52, 12], [44, 24], [36, 40], [28, 56], [22, 70], [36, 76], [52, 80]]);
/** the four stations of a raft's way (rule-67 round 1: the clock becomes events in the world): by the fraction of its clock */
export const JAFFA_F = 0.7256;   // (where Jaffa is on ROUTE, by length: the sea ends there, the road begins)
export const LEGS = Object.freeze([{ at: 0, n: 'יצאה מן הלבנון', ico: '🌲' }, { at: 0.12, n: 'בלב ים, לאורך החוף', ico: '🌊' }, { at: JAFFA_F, n: 'הגיעה לים יפו ונפרקה', ico: '⚓' }, { at: JAFFA_F + 0.04, n: 'הסבלים עולים לירושלים', ico: '🛤' }]);
export const legOf = (f) => { let i = 0; for (let k = 0; k < LEGS.length; k++) if (f >= LEGS[k].at) i = k; return i; };
export function routeAt(f) {
  f = Math.max(0, Math.min(1, +f || 0));
  const L = []; let tot = 0; for (let i = 1; i < ROUTE.length; i++) { const d = Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); L.push(d); tot += d; }
  let want = f * tot;
  for (let i = 0; i < L.length; i++) { if (want <= L[i] || i === L.length - 1) { const u = L[i] ? Math.min(1, want / L[i]) : 0; return { x: ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * u, y: ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * u, leg: i < 5 ? 'sea' : 'road' }; } want -= L[i]; }
  const e = ROUTE[ROUTE.length - 1]; return { x: e[0], y: e[1], leg: 'road' };
}

export function freshN155() {
  return { v: 1, start: 0, fund: 0, fundIn: 0, fundOut: 0, ships: [], unload: 0, held: null, raftLv: 0, rafts: 0, sold: 0, signed: 0, works: 0, hist: [], done: {}, doneN: [], seen: 0 };
}
export function ensureN155(G) {
  if (!G) return null;
  if (!isObj(G.n155)) G.n155 = freshN155();
  const n = G.n155, F = freshN155();
  for (const [k, v] of Object.entries(F)) if (n[k] === undefined || (isObj(v) && !isObj(n[k])) || (Array.isArray(v) && !Array.isArray(n[k]))) n[k] = v;
  return n;
}

/** working (not-resting) ms between a and b: Shabbat/Yom Tov hours do not count (§3.9 "נעצרים בשבת"). Stepped by 5 minutes, capped
 *  at 30 days (a clock is at most 45 minutes of work, so a long absence only needs to know it is over). */
export function workMs(a, b, restAt) {
  if (!(b > a)) return 0;
  if (!restAt) return b - a;
  const STEP = 5 * MIN, end = Math.min(b, a + 30 * 24 * 60 * MIN); let t = a, ms = 0;
  while (t < end) { const u = Math.min(end, t + STEP); let r = false; try { r = !!restAt(t + (u - t) / 2); } catch (e) { r = false; } if (!r) ms += u - t; t = u; }
  return ms + Math.max(0, b - end);
}

export function createWave3(o = {}) {
  const gG = typeof o.G === 'function' ? o.G : () => o.G;
  const now = typeof o.now === 'function' ? o.now : () => Date.now();
  const restAt = (t) => { try { return !!(o.restAt && o.restAt(t)); } catch (e) { return false; } };
  const rest = () => restAt(now());
  const built = (k) => { try { return !!(o.built && o.built(k)); } catch (e) { return false; } };
  const N = () => ensureN155(gG());
  const S = () => { try { return o.n150 ? o.n150() : null; } catch (e) { return null; } };
  const mark = (n, op) => { n.done[op] = 1; n.doneN.push(op); while (n.doneN.length > 300) delete n.done[n.doneN.shift()]; };
  const log = (n, txt) => { n.hist.unshift({ t: now(), txt }); if (n.hist.length > 30) n.hist.length = 30; };

  /** §13: the scroll opens with the first station that needs cedar (stage 5), i.e. once stage 4 is built */
  function open() { const on = built(4); return { scroll: on, erez: on, map: on, merchant: on, clocks: on }; }

  /* ───────── the store's cedar (build 150's store, mat 'erez') ───────── */
  const heldOf = (mat) => { const s = S(); let h = 0; try { for (const v of Object.values((s.n.store[mat] || {}).held || {})) h += +v || 0; } catch (e) { /* */ } return h; };
  const free = (mat) => { const s = S(); try { return s && s.store ? s.store.free(mat) : 0; } catch (e) { return 0; } };
  const room = () => Math.max(0, CEDAR_CAP - free('erez') - heldOf('erez'));
  /** into the store what fits; the rest waits in the unloading area (§3.5 "משלוח מחכה באזור הפריקה") → { n, y } */
  function land(op, k) {
    const s = S(), n = N(); if (!s || !s.store || !(k > 0)) return { n: 0, y: 0 };
    const q = Math.min(k | 0, room()); if (q > 0) s.store.add(op, 'erez', q);
    const y = Math.max(0, (k | 0) - q); if (y > 0) n.unload = (n.unload | 0) + y;
    return { n: q, y };
  }
  /** the unloading area empties into the store as room comes (after a work used beams) → how many moved */
  function drain() { const n = N(); if (!n || !(n.unload > 0)) return 0; const k = Math.min(n.unload, room()); if (k < 1) return 0; const s = S(); s.store.add(`u155:${now()}:${n.unload}`, 'erez', k); n.unload -= k; return k; }

  /** the wave opened: the first raft at Jaffa (cedar) and the fund, once (op id) */
  function opening() {
    const n = N(), s = S(); if (!n || n.start || !open().scroll || !s || !s.store) return false;
    land('start155', START_CEDAR); n.fund += START_FUND; n.fundIn += START_FUND; n.start = 1;
    log(n, `נפתחה מגילת ההזמנות: ${START_CEDAR} קורות ארז הגיעו, ובקופת הלשכה ${START_FUND} מעות`);
    return true;
  }

  /* ───────── the supply clocks (§3.9) ───────── */
  /** a shipment's progress now: worked ms since signing (Shabbat not counted) over its clock → { f, left (ms), resting } */
  function prog(sh, t = now()) {
    const dur = sh.min * MIN, w = Math.min(dur, workMs(sh.t, t, restAt));
    return { f: dur ? w / dur : 1, left: Math.max(0, dur - w), resting: restAt(t) };
  }
  const active = () => N().ships.filter((x) => !x.in);
  /** sign a contract (a long press on the wax seal): op = a unique id (a double press signs once) */
  function sign(op, sid, oid) {
    const n = N(); if (!n) return { ok: false };
    if (!open().scroll) return { ok: false, shut: true, why: 'מגילת ההזמנות נפתחת עם התחנה הראשונה שצריכה ארז (שלב 5)' };
    if (n.done[op]) return { ok: true, again: true };
    if (rest()) return { ok: false, closed: true, why: 'שבת: לא חותמים, והרפסודות עוגנות' };
    const X = offerOf(sid, oid); if (!X || X.S.lock) return { ok: false, why: 'הספק הזה עוד סגור' };
    if (active().length >= MAX_CLOCKS) return { ok: false, full: true, why: `כבר ${MAX_CLOCKS} משלוחים בדרך: מחכים שאחד יגיע` };
    if (n.fund < X.O.price) return { ok: false, lack: X.O.price - n.fund, why: `בקופת הלשכה ${n.fund} מעות, והחוזה ${X.O.price}` };
    n.fund -= X.O.price; n.fundOut += X.O.price; mark(n, op); n.signed++;
    const sh = { op, sid, oid, n: X.O.n, min: X.O.min, price: X.O.price, t: now(), in: 0 };
    n.ships.push(sh); while (n.ships.length > 12) { const i = n.ships.findIndex((x) => x.in); if (i < 0) break; n.ships.splice(i, 1); }
    log(n, `חתמת עם ${X.S.n}: ${X.O.n} קורות ארז, ${X.O.min} דקות`);
    return { ok: true, sh };
  }
  /** the clocks run: shipments whose time is up land now (into the store, the rest in the unloading area) → [{ sh, n, y }] */
  function tick() {
    const n = N(); if (!n) return [];
    const out = [];
    for (const sh of n.ships) { if (sh.in) continue; const p = prog(sh); if (p.left > 0) continue; sh.in = now(); const L = land('ship155:' + sh.op, sh.n); out.push({ sh, ...L }); const S0 = SUPPLIERS.find((s) => s.id === sh.sid); log(n, `הגיעה ${offerOf(sh.sid, sh.oid).O.name} מ${S0 ? S0.n : ''}: ${L.n} קורות למחסן${L.y ? `, ${L.y} באזור הפריקה` : ''}`); }
    const d = drain(); if (d) out.push({ drain: d, n: d, y: 0 });
    return out;
  }

  /* ───────── the cedar gate (§3.5: reserved by op id; released if not finished; consumed once) ───────── */
  function gate(m, key, test = 0) {
    const n = N(), s = S(); if (!n || !m || !s || !s.store) return null;
    const need = NEED_E[`${key}:${m.k}`] || test; if (!need || !open().erez) return null;
    opening(); drain();
    if (n.held && n.held.id === m.id && s.n && s.n.store.erez.held[n.held.op]) return { ok: true, again: true };
    if (n.held) { s.store.release(n.held.op, 'erez'); n.held = null; }
    const op = `g155:${key}:${m.id}:${now()}`;
    const r = s.store.reserve(op, 'erez', need);
    if (!r.ok) return { ok: false, mat: 'erez', need, have: free('erez'), lack: r.lack || need, key, k: m.k };
    n.held = { op, n: need, id: m.id, key };
    return { ok: true, n: need, mat: 'erez' };
  }
  /** a finished work: the held beams are used (or given back); a NEW finished work pays the hill's fund; my rafts' beams land */
  function workEnd(res = {}) {
    const n = N(), s = S(); if (!n) return { used: 0, fund: 0 };
    const out = { used: 0, fund: 0 };
    if (n.held && s && s.store) { if (res.stars > 0 && !res.lost && !res.rep) { const c = s.store.consume(n.held.op, 'erez'); out.used = c.k || 0; } else s.store.release(n.held.op, 'erez'); n.held = null; }
    if (res.stars > 0 && !res.rep && !res.lost && open().scroll) { n.works++; n.fund += WORK_FUND; n.fundIn += WORK_FUND; out.fund = WORK_FUND; }
    out.drain = drain();
    return out;
  }
  /** the cedar rafts by hand (free): beams by stars; the raft's level rises after a ★★★ (a level per minigame, max 3) */
  function raftsDone(stars, op) {
    const n = N(); if (!n || !open().erez) return { ok: false };
    if (op && n.done[op]) return { ok: true, again: true, n: 0, y: 0 };
    const k = raftYield(stars), L = land(op || `r155:${now()}:${n.rafts}`, k);
    if (op) mark(n, op);
    n.rafts++; if ((stars | 0) >= 3 && n.raftLv < 2) n.raftLv++;
    log(n, `השטת רפסודה בידיים: ${L.n} קורות למחסן${L.y ? `, ${L.y} באזור הפריקה` : ''}`);
    return { ok: true, ...L, lv: n.raftLv };
  }

  /* ───────── the merchant (§6.8): surplus of the personal hill → the hill's fund ───────── */
  /** surplus stone = what the store holds free beyond `keep` (the next works' need, given by the caller) */
  function surplus(keep = 0) { return Math.max(0, free('even') - Math.max(0, keep | 0)); }
  function sell(op, k, keep = 0) {
    const n = N(), s = S(); if (!n || !s || !s.store) return { ok: false };
    if (!open().merchant) return { ok: false, shut: true };
    if (n.done[op]) return { ok: true, again: true };
    if (rest()) return { ok: false, closed: true, why: 'שבת: השוק סגור' };
    k = Math.min(k | 0, surplus(keep)); if (k < 1) return { ok: false, why: 'אין עודף: כל האבנים שבמחסן דרושות לעבודות הקרובות' };
    const r = s.store.reserve('sell:' + op, 'even', k); if (!r.ok) return { ok: false };
    s.store.consume('sell:' + op, 'even');
    const p = k * SELL_STONE; n.fund += p; n.fundIn += p; n.sold += k; mark(n, op);
    log(n, `מכרת לסוחר ${k} אבנים עודפות: +${p} מעות לקופת הלשכה`);
    return { ok: true, k, p };
  }

  /** what the scroll shows */
  function status() {
    const n = N(); const sh = active();
    return { fund: n ? n.fund : 0, free: free('erez'), held: heldOf('erez'), unload: n ? n.unload | 0 : 0, way: sh.reduce((a, x) => a + x.n, 0), ships: sh.map((x) => ({ ...x, ...prog(x) })), cap: CEDAR_CAP, room: room(), clocks: sh.length, max: MAX_CLOCKS, rest: rest() };
  }

  return { get n() { return N(); }, open, opening, status, prog, sign, tick, gate, workEnd, raftsDone, surplus, sell, drain, room, free };
}
