/* ── b156 ── nihul156/model.js — build 156 = שלב ג, WAVE 4 (the last wave without a server), PURE
 * (docs/specs/nihul-habniya-v2-he.md v8 §3.4–3.6, §3.8–3.11, §4, §6.2, §13; the wave's own note docs/specs/nihul-gal-4-he.md).
 * Its save is G.n156; the hill's store is build 150's (G.n150.store, by op id); the cedar's clocks and the fund are build 155's (W3).
 *   · THE JAFFA MOMENT: a raft that reached Jaffa waits for the porters' road — while it is on the road I may inspect the extra beams of
 *     Jaffa's market (the old rule of the wood: "כל עץ שנמצא בו תולעת פסול", Middot 2:5) — only gain, never a loss; absent = nothing lost.
 *   · RECURRING CONTRACTS (§3.8): a contract I sealed may renew itself when its raft lands — only while the bill still lacks beams, the
 *     fund has its price, a clock is free and it is not Shabbat. Never skips a clock; I may stop it any time.
 *   · LIME AND ROPE (§3.4): their first stations — rope at stage 6 (Nikanor's doors come by sea: the lashing ropes and the capstan, build
 *     128; the kiyor's mukhni, build 135), lime at stage 10 (the altar's fill "חלוקי אבנים, ואחריהם סיד, זפת וקוניא", and the kevesh's
 *     lime bed, build 133). Local suppliers: no clock (§3.9 clocks are only for far supply) — the order comes after my next finished work.
 *     By hand, free: lime from my surplus stone in the kiln (limestone burnt is lime), rope twisted on the rope-walk (a minigame).
 *   · THE SEA MESSENGER (§3.10, §13 "אחרי שלב 4: החלטות שטח, שליח נוסף"): the second messenger, from Jaffa: cedar events, a fixed
 *     rotation (never by lot), at most 2 a day, one between two works, never inside a minigame; field decisions only while I am here.
 *   · ADDITIONS TO THE BILL (§3.6): the original stays forever; an addition has a reason (prepared reasons, no free text) and an amount;
 *     on a personal hill my own vote is the whole majority (1/1). Additions feed the need (the forecast, the recurring contracts, the
 *     merchant's keep).
 *   Every number here is המחשה, to calibrate on children (§15).
 *   const W4 = createWave4({ G, W3, n150: () => N150, now, restAt, built: (n) => bool, need: (mat) => { need, has } }) */
import { offerOf as offerOf155, MAX_CLOCKS } from '../nihul155/model.js';
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const MIN = 60000;

/* ───────── lime and rope ───────── */
export const NEED_SID = Object.freeze({ 'h133:malben': 2, 'h133:kevesh': 1 });
export const NEED_CHEVEL = Object.freeze({ 'h128:sea': 2, 'h128:capstan': 1, 'h135:mukhni': 1 });
export const NEED_OF = Object.freeze({ sid: NEED_SID, chevel: NEED_CHEVEL });
/** ── bodkim ── (26.12: the sea's works are one voyage: its rope is taken aboard before the sailing, at the first; between two storms the
 *  store's card stood over the ship at sea and sent the child to twist a rope) */
export const needFor = (mat, key, m) => (key === 'h128' && m && m.k === 'sea' && /^sea[23]$/.test(m.id || '') ? 0 : NEED_OF[mat][`${key}:${m && m.k}`] || 0);
export const TITLE_M = Object.freeze({ 'h133:malben': 'מילוי המלבן', 'h133:kevesh': 'מצע הסיד של הכבש', 'h128:sea': 'דלתות ניקנור מן הים', 'h128:capstan': 'הכננת', 'h135:mukhni': 'המוכני' });
/** the stage of each station (the forecast: each work has 3 levels = 3 works) */
export const FORECAST_M = Object.freeze({
  sid: [{ key: 'h133:malben', stage: 10, works: 3 }, { key: 'h133:kevesh', stage: 10, works: 3 }],
  chevel: [{ key: 'h128:sea', stage: 6, works: 1 }, { key: 'h128:capstan', stage: 6, works: 1 }, { key: 'h135:mukhni', stage: 12, works: 3 }],
});
/** §13: a material opens with its first station — rope once stage 5 is built (stage 6), lime once stage 9 is built (stage 10) */
export const OPEN_AT = Object.freeze({ chevel: 5, sid: 9 });
export const START_M = Object.freeze({ chevel: 3, sid: 2 });   // (what the city sends when the material opens: המחשה)
export const CAP_M = Object.freeze({ chevel: 8, sid: 8 });
export const MAT_N = Object.freeze({ even: 'אבן', erez: 'ארז', sid: 'סיד', chevel: 'חבל' });
export const MAT_ICO = Object.freeze({ even: '🪨', erez: '🌲', sid: '⚪', chevel: '🪢' });
/** the local suppliers (no clock: the order comes after my next finished work), paid from the hill's fund */
export const LOCAL = Object.freeze([
  { id: 'sid', mat: 'sid', n: 'כבשני הסיד של העיר', ico: '⚪', k: 3, price: 3, seal: '#6A6A6A',
    src: 'המחשה: כבשני סיד היו סביב ירושלים (אבן הגיר של ההר נשרפת לסיד); הסיד במילוי המזבח: כמו במשחקון המלבן',
    letter: (O) => ['מכבשני הסיד שבעמק, אל בוני הבית.', `שרפנו אבני גיר לבנות כל הלילה, ויש לנו **${O.k} סלים של סיד** חם.`, 'הדרך קצרה: אין שעון. כשתגמור את העבודה הבאה שלך, הסלים כבר יהיו במחסן ההר.', `התמורה: **${O.price} מעות מקופת הלשכה**.`] },
  { id: 'chevel', mat: 'chevel', n: 'שוזרי החבלים', ico: '🪢', k: 3, price: 3, seal: '#7A5A2A',
    src: 'המחשה: חבלי עיגון וכננת, כמו במשחקון דלתות ניקנור (הדלתות הובאו בים: יומא לח ע"א)',
    letter: (O) => ['משוזרי החבלים שבשוק העליון, שלום.', `שזרנו בשבילכם **${O.k} חבלים** עבים, שלושה גדילים בכל חבל.`, 'הם יגיעו אחרי העבודה הבאה שלך: אין שעון, הדרך קצרה.', `התמורה: **${O.price} מעות מקופת הלשכה**.`] },
]);
export const localOf = (id) => LOCAL.find((x) => x.id === id) || null;
export const KILN_PER = 2;     // (a surplus stone burnt in the kiln → lime: המחשה)
export const KILN_MAX = 3;     // (stones a batch)
export const ropeYield = (stars) => Math.max(2, 1 + Math.min(3, stars | 0));   // (the rope-walk by hand: 2/3/4 by the stars, never under 2)

/* ───────── the Jaffa moment ───────── */
/** the bonus beams for inspecting Jaffa's market beams: by stars, capped by the level (only a gain; a raft is never short) */
export const yafoBonus = (stars, lv = 0) => Math.min(lv >= 1 ? 2 : 1, Math.max(0, (stars | 0) - 1));

/* ───────── additions to the bill (§3.6) ───────── */
export const REASONS = Object.freeze([
  { id: 'fix', n: 'תיקון אחרי נזק', mats: ['even', 'erez', 'sid', 'chevel'] },
  { id: 'lv', n: 'רזרבה לרמה הבאה', mats: ['even', 'erez', 'sid', 'chevel'] },
  { id: 'scaf', n: 'פיגום לעבודה גבוהה', mats: ['erez', 'chevel'] },
  { id: 'worm', n: 'קורה חלופית לקורה מתולעת', mats: ['erez'] },
  { id: 'double', n: 'חבל כפול, ליתר ביטחון', mats: ['chevel'] },
  { id: 'plaster', n: 'טיח נוסף לסדקים', mats: ['sid'] },
]);
export const ADD_MAX = 8;      // (the most an addition can add to one material, all additions together)

/* ───────── the sea messenger (fixed rotation) ─────────
 * Each answer: { n, eff: [...], req?: 'surplus2' | 'fund2' } — eff kinds: { k: 'land', mat, n } (now) · { k: 'later', mat, n, low }
 * (after my next work: full with ★★ and up, else low) · { k: 'fund', n } (− from the hill's fund) · { k: 'stone', n } (− surplus stone)
 * · { k: 'delay', min } (the raft at sea waits that many minutes) · { k: 'bet', mat, n } (★★ and up: nothing; else n beams wash ashore
 * at Jaffa and come with the next raft — nothing is lost) · { k: 'look', id } */
export const SEA_EVENTS = Object.freeze([
  { id: 'tzidon2', kind: 'opp', from: 'שליח מנמל יפו', t: 'ספינה מצידון הגיעה ליפו עם 2 קורות ארז עודפות', src: 'המחשה, ברוח עזרא ג, ז (הצידונים והצורים ים יפו)', needs: 'erez',
    a: [{ n: 'לקנות ב־2 מעות מקופת הלשכה', req: 'fund2', eff: [{ k: 'fund', n: 2 }, { k: 'land', mat: 'erez', n: 2 }] }, { n: 'בחליפין: 2 אבנים עודפות', req: 'surplus2', eff: [{ k: 'stone', n: 2 }, { k: 'land', mat: 'erez', n: 2 }] }] },
  { id: 'storm', kind: 'field', from: 'שליח מן החוף', t: 'סערה בים! הרפסודה מתקרבת לנמל דור. מה עושים?', src: 'המחשה: דור, נמל בדרך מצור ליפו', needs: 'sea',
    a: [{ n: 'לעגון בדור ולחכות שהסערה תעבור (+3 דקות)', eff: [{ k: 'delay', min: 3 }] }, { n: 'להמשיך בזהירות: אם העבודה הבאה תקבל ★★ ומעלה, הכול מגיע; אחרת קורה אחת נפלטת לחוף, ותבוא בטוח: ברפסודה הבאה, או בסבלים אחרי 2 עבודות', eff: [{ k: 'bet', mat: 'erez', n: 1 }] }] },
  { id: 'flag', kind: 'look', from: 'שליח מן הספנים', t: 'הספנים שואלים איזה דגל להניף על הרפסודות שלך', src: 'המחשה (מראה בלבד, בלי יתרון): תכלת וארגמן, צבעי המשכן (שמות כו, א)',
    a: [{ n: 'דגל תכלת', eff: [{ k: 'look', id: 'flag:#2F5FA8' }] }, { n: 'דגל ארגמן', eff: [{ k: 'look', id: 'flag:#8A2A6A' }] }] },
  { id: 'sabalim', kind: 'opp', from: 'שליח מסבלי יפו', t: 'סבלי יפו גמרו מוקדם ושואלים אם לשאת עוד קורה', src: 'המחשה: נושאי הסבל (מלכים א ה, כט)', needs: 'erez',
    a: [{ n: 'שיביאו קורה אחת עכשיו', eff: [{ k: 'land', mat: 'erez', n: 1 }] }, { n: 'שיחכו לעבודה הבאה: 3 קורות אם תקבל ★★ ומעלה, אחרת 1', eff: [{ k: 'later', mat: 'erez', n: 3, low: 1 }] }] },
  { id: 'namal', kind: 'field', from: 'שליח מנמל יפו', t: 'הנמל ביפו עמוס, והרפסודה שלך בתור. מה עושים?', src: 'המחשה: יפו, הנמל של הארזים (עזרא ג, ז)', needs: 'sea',
    a: [{ n: 'לחכות בתור (+2 דקות), הכול בטוח', eff: [{ k: 'delay', min: 2 }] }, { n: 'לפרוק בחוף הפתוח: הרפסודה לא מחכה, ו־2 קורות רטובות מתייבשות בחוף ומגיעות בטוח אחרי העבודה הבאה שלך', eff: [{ k: 'split', mat: 'erez', n: 2 }] }] },
  { id: 'chavalim', kind: 'opp', from: 'שליח מן הספנים', t: 'ספני צור משאירים חבלי עיגון ישנים וחזקים', src: 'המחשה: חבלי העיגון של הספינה (כמו במשחקון דלתות ניקנור)', needs: 'chevel',
    a: [{ n: 'לקחת 2 חבלים עכשיו', eff: [{ k: 'land', mat: 'chevel', n: 2 }] }, { n: 'שיבדקו אותם קודם: 3 אם העבודה הבאה תקבל ★★ ומעלה, אחרת 1', eff: [{ k: 'later', mat: 'chevel', n: 3, low: 1 }] }] },
  { id: 'kivshan', kind: 'opp', from: 'שליח מן העמק', t: 'בעל כבשן בעמק גמר לשרוף, ונשאר לו סיד', src: 'המחשה: כבשני הסיד סביב ירושלים', needs: 'sid',
    a: [{ n: 'לקחת 2 סלי סיד עכשיו', eff: [{ k: 'land', mat: 'sid', n: 2 }] }, { n: 'שיחכה שיתקרר: 3 אם העבודה הבאה תקבל ★★ ומעלה, אחרת 1', eff: [{ k: 'later', mat: 'sid', n: 3, low: 1 }] }] },
]);
/** round 1 fix: every answer shows what it brings and what it costs, in one plain line */
export function outcome(A) {
  const g = [], c = [];
  for (const x of (A && A.eff) || []) {
    if (x.k === 'land') g.push(`${MAT_ICO[x.mat]}+${x.n} עכשיו`);
    else if (x.k === 'later') g.push(`${MAT_ICO[x.mat]}+${x.n} אחרי העבודה הבאה עם ★★ (אחרת +${x.low})`);
    else if (x.k === 'split') g.push(`הרפסודה בזמן · ${MAT_ICO[x.mat]}${x.n} מהן אחרי העבודה הבאה (בטוח)`);
    else if (x.k === 'bet') g.push(`עם ★★ הכול בזמן · אחרת ${MAT_ICO[x.mat]}${x.n} מגיעה מאוחר יותר (לא הולכת לאיבוד)`);
    else if (x.k === 'delay') c.push(`הרפסודה +${x.min} דקות · שום קורה לא בסיכון`);
    else if (x.k === 'fund') c.push(`−${x.n} מעות מהקופה`);
    else if (x.k === 'stone') c.push(`−${x.n} 🪨 עודפות`);
    else if (x.k === 'look') g.push('מראה בלבד, בלי יתרון');
  }
  return [g.length ? 'תקבל: ' + g.join(' · ') : '', c.length ? (g.length ? 'מחיר: ' : '') + c.join(' · ') : ''].filter(Boolean).join(' | ');
}
export const ASHORE_WORKS = 2;   // (beams washed ashore: with the next raft, or by the porters after this many works — whichever first)
export const SEA_DAY = 2;      // (the sea messenger's events a day)
export const SEA_STAY = 2;     // (an unanswered event goes after this many finished works, no fine)
export const LATER_STARS = 2;

export function freshN156() {
  return { v: 1, open: {}, held: null, local: [], kiln: null, rec: {}, recArm: {}, recLog: [], yafo: {}, yafoLv: 0, yafoN: 0, ashore: 0, ashoreAt: 0, ropeLv: 0, ropes: 0, limeBurnt: 0,
    adds: [], addN: 0, ev: null, evI: 0, day: { k: '', n: 0 }, later: [], bets: [], looks: {}, works: 0, lastWork: -1, hist: [], done: {}, doneN: [] };
}
export function ensureN156(G) {
  if (!G) return null;
  if (!isObj(G.n156)) G.n156 = freshN156();
  const n = G.n156, F = freshN156();
  for (const [k, v] of Object.entries(F)) if (n[k] === undefined || (isObj(v) && !isObj(n[k])) || (Array.isArray(v) && !Array.isArray(n[k]))) n[k] = v;
  return n;
}
const dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

export function createWave4(o = {}) {
  const gG = typeof o.G === 'function' ? o.G : () => o.G;
  const now = typeof o.now === 'function' ? o.now : () => Date.now();
  const restAt = (t) => { try { return !!(o.restAt && o.restAt(t)); } catch (e) { return false; } };
  const rest = () => restAt(now());
  const built = (k) => { try { return !!(o.built && o.built(k)); } catch (e) { return false; } };
  const N = () => ensureN156(gG());
  const S = () => { try { return o.n150 ? o.n150() : null; } catch (e) { return null; } };
  const W3 = () => (typeof o.W3 === 'function' ? o.W3() : o.W3) || null;
  const mark = (n, op) => { n.done[op] = 1; n.doneN.push(op); while (n.doneN.length > 300) delete n.done[n.doneN.shift()]; };
  const log = (n, txt) => { n.hist.unshift({ t: now(), txt }); if (n.hist.length > 30) n.hist.length = 30; };
  /** the outside world's view of the need: (mat) → { need (until the end of the building, incl. additions), has (store + held + way + unload) } */
  const needOf = (mat) => { try { return (o.need && o.need(mat)) || { need: 0, has: 0 }; } catch (e) { return { need: 0, has: 0 }; } };

  /** §13: what is open now */
  function open() { const w3 = W3(), sc = !!(w3 && w3.open().scroll); return { sea: sc && built(4), chevel: built(OPEN_AT.chevel), sid: built(OPEN_AT.sid), adds: sc, yafo: sc }; }

  /* ───────── the store of lime and rope (build 150's store) ───────── */
  const heldOf = (mat) => { const s = S(); let h = 0; try { for (const v of Object.values((s.n.store[mat] || {}).held || {})) h += +v || 0; } catch (e) { /* */ } return h; };
  const free = (mat) => { const s = S(); try { return s && s.store ? s.store.free(mat) : 0; } catch (e) { return 0; } };
  const room = (mat) => (mat === 'erez' ? (W3() ? W3().room() : 0) : Math.max(0, (CAP_M[mat] || 8) - free(mat) - heldOf(mat)));
  /** into the store what fits; the rest: cedar → the unloading area (build 155); lime/rope → the yard of my own (nothing is lost) */
  function land(op, mat, k) {
    const s = S(), n = N(); if (!s || !s.store || !(k > 0)) return { n: 0, y: 0 };
    const q = Math.min(k | 0, room(mat)); if (q > 0) s.store.add(op, mat, q);
    const y = Math.max(0, (k | 0) - q);
    if (y > 0) { if (mat === 'erez' && W3()) W3().n.unload = (W3().n.unload | 0) + y; else if (mat === 'even') { /* stone: build 154's yard */ try { gG().n154.yard = (gG().n154.yard | 0) + y; } catch (e) { /* */ } } else { n.yard = n.yard || {}; n.yard[mat] = (n.yard[mat] | 0) + y; } }
    return { n: q, y };
  }
  function drain() { const n = N(); if (!n || !n.yard) return 0; let moved = 0; for (const m of ['sid', 'chevel']) { const w = n.yard[m] | 0; if (!w) continue; const k = Math.min(w, room(m)); if (k > 0) { S().store.add(`y156:${m}:${now()}:${w}`, m, k); n.yard[m] = w - k; moved += k; } } return moved; }
  /** the openings, once each (op id): the city sends the first lime / rope */
  function opening() {
    const n = N(), op = open(), s = S(); if (!n || !s || !s.store) return [];
    const out = [];
    for (const m of ['chevel', 'sid']) if (op[m] && !n.open[m]) { n.open[m] = now(); land('start156:' + m, m, START_M[m]); out.push(m); log(n, `נפתח ה${MAT_N[m]}: ${START_M[m]} ${m === 'sid' ? 'סלי סיד' : 'חבלים'} הגיעו מן העיר`); }
    return out;
  }
  function status(mat) { const n = N(); return { free: free(mat), held: heldOf(mat), way: wayOf(mat), yard: (n && n.yard && n.yard[mat]) | 0, cap: CAP_M[mat] || 0, room: room(mat), open: !!open()[mat] }; }
  /** what is on its way (local orders, the kiln, "later" answers, bets that would wash ashore are not counted) */
  function wayOf(mat) { const n = N(); if (!n) return 0; let k = 0; for (const L of n.local) if (L.mat === mat) k += L.k; if (mat === 'sid' && n.kiln) k += n.kiln.k * KILN_PER; for (const L of n.later) if (L.mat === mat) k += L.n; return k; }

  /* ───────── the lime/rope gate (§3.5: reserved by op id; released if not finished; consumed once) ───────── */
  function gate(m, key, test = null) {
    const n = N(), s = S(); if (!n || !m || !s || !s.store) return null;
    let mat = null, need = 0;
    for (const mm of ['sid', 'chevel']) { const q = needFor(mm, key, m); if (q) { mat = mm; need = q; } }
    if (!mat && test) { mat = test.mat; need = test.n; }
    if (!mat || !open()[mat]) return null;
    opening(); drain();
    if (n.held && n.held.id === m.id && s.n && s.n.store[n.held.mat].held[n.held.op]) return { ok: true, again: true };
    if (n.held) { s.store.release(n.held.op, n.held.mat); n.held = null; }
    const op = `g156:${key}:${m.id}:${now()}`;
    /* round 2 fix (rule 67): the yard is MINE and usable for work even when the store is full — what the work lacks comes in from the
     * yard now, over the cap for this work only (what is on its way is not usable until it lands) */
    const yd = (n.yard && n.yard[mat]) | 0, lack0 = Math.max(0, need - free(mat));
    if (lack0 > 0 && yd > 0) { const k = Math.min(lack0, yd); s.store.add(`yw156:${mat}:${now()}`, mat, k); n.yard[mat] = yd - k; }
    const r = s.store.reserve(op, mat, need);
    if (!r.ok) return { ok: false, mat, need, have: free(mat), lack: r.lack || need, key, k: m.k };
    n.held = { op, mat, n: need, id: m.id, key };
    return { ok: true, n: need, mat };
  }

  /* ───────── local orders (no clock) and the kiln ───────── */
  function order(op, id) {
    const n = N(), L = localOf(id), w3 = W3(); if (!n || !L || !w3) return { ok: false };
    if (!open()[L.mat]) return { ok: false, shut: true, why: `ה${MAT_N[L.mat]} נפתח בתחנה הראשונה שצריכה אותו` };
    if (n.done[op]) return { ok: true, again: true };
    if (rest()) return { ok: false, closed: true, why: 'שבת: לא חותמים' };
    if (n.local.some((x) => x.id === id)) return { ok: false, busy: true, why: 'כבר יש הזמנה שמחכה לעבודה הבאה' };
    if (w3.n.fund < L.price) return { ok: false, lack: L.price - w3.n.fund, why: `בקופת הלשכה ${w3.n.fund} מעות, וההזמנה ${L.price}` };
    w3.n.fund -= L.price; w3.n.fundOut += L.price; mark(n, op);
    n.local.push({ op, id, mat: L.mat, k: L.k, price: L.price, t: now() });
    log(n, `הזמנת מ${L.n}: ${L.k} ${MAT_N[L.mat]}, יגיע אחרי העבודה הבאה`);
    return { ok: true };
  }
  /** the kiln: my surplus stones (beyond `keep`) burnt into lime, ready after my next finished work. Free. */
  function burn(op, k, keep = 0) {
    const n = N(), s = S(); if (!n || !s || !s.store) return { ok: false };
    if (!open().sid) return { ok: false, shut: true, why: 'הכבשן נפתח עם הסיד (שלב 10)' };
    if (n.done[op]) return { ok: true, again: true };
    if (rest()) return { ok: false, closed: true, why: 'שבת: הכבשן כבוי' };
    if (n.kiln) return { ok: false, busy: true, why: 'הכבשן כבר בוער: מחכים לעבודה הבאה' };
    const sur = Math.max(0, free('even') - Math.max(0, keep | 0)); k = Math.min(k | 0, sur, KILN_MAX);
    if (k < 1) return { ok: false, why: 'אין אבן עודפת: כל האבנים דרושות לעבודות. חצוב עוד במחצבה (חינם)' };
    const r = s.store.reserve('kiln:' + op, 'even', k); if (!r.ok) return { ok: false }; s.store.consume('kiln:' + op, 'even');
    mark(n, op); n.kiln = { op, k, t: now() };
    log(n, `שמת ${k} אבנים בכבשן: ${k * KILN_PER} סלי סיד אחרי העבודה הבאה`);
    return { ok: true, k, lime: k * KILN_PER };
  }
  /** the rope-walk by hand: ropes by stars; the level rises after ★★★ */
  function ropeDone(stars, op) {
    const n = N(); if (!n || !open().chevel) return { ok: false };
    if (op && n.done[op]) return { ok: true, again: true, n: 0, y: 0 };
    const L = land(op || `rope156:${now()}:${n.ropes}`, 'chevel', ropeYield(stars)); if (op) mark(n, op);
    n.ropes++; if ((stars | 0) >= 3 && n.ropeLv < 2) n.ropeLv++;
    log(n, `שזרת חבלים בידיים: ${L.n} למחסן${L.y ? `, ${L.y} מחכים בחצר` : ''}`);
    return { ok: true, ...L, lv: n.ropeLv };
  }

  /* ───────── the Jaffa moment ───────── */
  /** the rafts that wait at Jaffa (on the road) and were not inspected yet → [ship] (from build 155's status) */
  function atJaffa(jf) { const w3 = W3(); if (!w3 || !open().yafo) return []; const n = N(); return w3.status().ships.filter((sh) => sh.f >= jf && sh.left > 0 && !n.yafo[sh.op]); }
  /** I inspected Jaffa's market beams for this raft → bonus beams ride with it (only a gain) */
  function yafoDone(shOp, stars) {
    const n = N(), w3 = W3(); if (!n || !w3) return { ok: false };
    if (n.yafo[shOp]) return { ok: true, again: true, bonus: 0 };
    const sh = w3.n.ships.find((x) => x.op === shOp && !x.in);
    const b = yafoBonus(stars, n.yafoLv);
    n.yafo[shOp] = { stars: stars | 0, b }; n.yafoN++;
    if ((stars | 0) >= 3 && n.yafoLv < 2) n.yafoLv++;
    const keys = Object.keys(n.yafo); if (keys.length > 40) delete n.yafo[keys[0]];
    if (sh && b) { sh.n += b; sh.bonus = (sh.bonus | 0) + b; }
    else if (!sh && b) land('yafo156:' + shOp, 'erez', b);
    log(n, `בדקת את הקורות ביפו${b ? `: +${b} קורות טובות מן השוק עולות עם הרפסודה` : ''}`);
    return { ok: true, bonus: b, lv: n.yafoLv };
  }

  /* ───────── recurring contracts (build 155's W3.sign) ───────── */
  const recKey = (sid, oid) => `${sid}:${oid}`;
  /** arm/disarm: armed = the next contract I seal with this offer renews itself; turning it off stops the renewing (never a raft on its way) */
  function arm(sid, oid, on) { const n = N(); const k = recKey(sid, oid); if (on) n.recArm[k] = 1; else { delete n.recArm[k]; delete n.rec[k]; } return !!on; }
  /** watch build 155's shipments: a new one of an armed offer becomes recurring; a recurring one that landed renews if the bill lacks */
  function recTick() {
    const n = N(), w3 = W3(); if (!n || !w3) return [];
    const out = [];
    for (const sh of w3.n.ships) {
      const k = recKey(sh.sid, sh.oid);
      if (!sh.in && n.recArm[k] && !sh.rec && !sh.recSeen) { sh.rec = 1; n.rec[k] = { since: now(), n: 0, wait: '' }; }
      sh.recSeen = 1;
    }
    for (const [k, R] of Object.entries(n.rec)) {
      const [sid, oid] = k.split(':'); const busy = w3.n.ships.some((x) => !x.in && x.sid === sid && x.oid === oid);
      if (busy) { R.wait = ''; continue; }
      const nd = needOf('erez'), miss = Math.max(0, nd.need - nd.has);
      if (!miss) { R.wait = 'covered'; continue; }
      if (rest()) { R.wait = 'rest'; continue; }
      const r = w3.sign(`rec156:${k}:${R.n}:${now()}`, sid, oid);
      if (!r.ok) { R.wait = r.full ? 'full' : r.lack ? 'fund' : 'other'; continue; }
      r.sh.rec = 1; r.sh.recSeen = 1; R.n++; R.wait = '';
      /* round 1 fix: the LAST renewal is fitted to what the bill still lacks; the price by the beams (rounded up), the rest back to the fund */
      if (r.sh.n > miss) { const p0 = r.sh.price | 0, p1 = Math.max(1, Math.ceil(p0 * miss / r.sh.n)), back = Math.max(0, p0 - p1);
        r.sh.n = miss; r.sh.price = p1; r.sh.fit = 1; if (back) { w3.n.fund += back; w3.n.fundOut -= back; } r.back = back; }
      n.recLog.unshift({ t: now(), k }); if (n.recLog.length > 20) n.recLog.length = 20;
      log(n, `החוזה החוזר חודש: ${r.sh.n} קורות יוצאות לדרך`); out.push(r.sh);
    }
    return out;
  }

  /** round 1 fix: the next renewal, ahead of time → { n, price, min, wait, why } (wait '' = it will renew when the raft lands) */
  function recNext(k) {
    const n = N(), w3 = W3(); if (!n || !w3) return null;
    const [sid, oid] = String(k).split(':'); const X = offerOf155(sid, oid); if (!X) return null;
    const nd = needOf('erez'), miss = Math.max(0, nd.need - nd.has);
    let q = X.O.n, price = X.O.price; if (miss > 0 && miss < q) { price = Math.max(1, Math.ceil(price * miss / q)); q = miss; }
    const busy = w3.n.ships.some((x) => !x.in && x.sid === sid && x.oid === oid);
    let wait = '';
    if (!miss) wait = 'covered'; else if (w3.n.fund < price) wait = 'fund'; else if (!busy && w3.n.ships.filter((x) => !x.in).length >= MAX_CLOCKS) wait = 'full';
    const why = { covered: 'כתב הכמויות מכוסה: לא יחודש', fund: `חסרות ${price - w3.n.fund} מעות בקופה`, full: 'כל השעונים תפוסים: מחכה שרפסודה תגיע', rest: 'שבת: יחודש במוצאי שבת' }[wait] || '';
    return { n: q, price, min: X.O.min, wait, why, busy, last: miss > 0 && miss <= X.O.n };
  }

  /* ───────── a finished work ───────── */
  function workEnd(res = {}) {
    const n = N(), s = S(); if (!n) return { landed: [] };
    const out = { landed: [], used: 0, ashore: 0, gone: null };
    if (n.held && s && s.store) { if (res.stars > 0 && !res.lost && !res.rep) { const c = s.store.consume(n.held.op, n.held.mat); out.used = c.k || 0; } else s.store.release(n.held.op, n.held.mat); n.held = null; }
    const any = res.stars > 0 && !res.lost, fresh = any && !res.rep;
    if (!any) return out;
    /* the city's orders and the kiln come after ANY finished work (a replay or a quarry visit too): never a deadlock when only lime/rope
     * works are left. Only a NEW work moves the day on (a "later", a bet, the messenger). */
    for (const L of n.local) { const q = land('l156:' + L.op, L.mat, L.k); out.landed.push({ from: 'local', mat: L.mat, n: q.n, y: q.y }); log(n, `הגיעה ההזמנה: ${q.n} ${MAT_N[L.mat]} למחסן${q.y ? `, ${q.y} בחצר` : ''}`); }
    n.local = [];
    if (n.kiln) { const k = n.kiln.k * KILN_PER, q = land('k156:' + n.kiln.op, 'sid', k); n.limeBurnt += k; out.landed.push({ from: 'kiln', mat: 'sid', n: q.n, y: q.y }); log(n, `הכבשן גמר לבעור: ${q.n} סלי סיד למחסן`); n.kiln = null; }
    if (!fresh) return out;
    n.works++;
    const keep = [];
    for (const L of n.later) { if (n.works >= L.at) { const full = (res.stars | 0) >= LATER_STARS; const q = land('lt156:' + L.op, L.mat, full ? L.n : L.low); out.landed.push({ from: 'later', mat: L.mat, n: q.n, y: q.y, low: !full }); } else keep.push(L); }
    n.later = keep;
    const bk = [];
    for (const B of n.bets) { if (n.works >= B.at) { if ((res.stars | 0) < LATER_STARS) { n.ashore += B.n; out.ashore += B.n; if (!n.ashoreAt) n.ashoreAt = n.works + ASHORE_WORKS; log(n, `קורה נפלטה לחוף יפו: תגיע ברפסודה הבאה, או בסבלים אחרי ${ASHORE_WORKS} עבודות`); } } else bk.push(B); }
    n.bets = bk;
    if (n.ashore > 0 && n.ashoreAt && n.works >= n.ashoreAt) { const k = n.ashore, q = land('ashp156:' + n.works, 'erez', k); n.ashore = 0; n.ashoreAt = 0; out.landed.push({ from: 'ashore', mat: 'erez', n: q.n, y: q.y }); log(n, `הסבלים הביאו מחוף יפו ${k} קורות`); }
    if (n.ev && !n.ev.answered && n.works >= n.ev.until) { out.gone = n.ev; comeBack(n); n.ev = null; }
    return out;
  }
  /** a raft landed (build 155's tick): beams that washed ashore at Jaffa come with it */
  function onLanded() { const n = N(); if (!n || !(n.ashore > 0)) return 0; const k = n.ashore; n.ashore = 0; n.ashoreAt = 0; land('ash156:' + now(), 'erez', k); log(n, `${k} קורות שנפלטו לחוף יפו הגיעו עם הרפסודה`); return k; }

  /* ───────── the sea messenger ───────── */
  /** may he come now? w2busy = build 154's messenger has a card (one messenger at a time, and never two field decisions together) */
  function due(phase, ctx = {}) {
    const n = N(), op = open(); if (!n || !op.sea) return null;
    if (phase !== 'walk' || n.ev || rest() || ctx.w2busy) return null;
    const dk = dayOf(now()); if (n.day.k !== dk) n.day = { k: dk, n: 0 };
    if (n.day.n >= SEA_DAY) return null;
    if (n.works < 1 || n.lastWork === n.works) return null;
    for (let i = 0; i < SEA_EVENTS.length; i++) {
      const E = SEA_EVENTS[(n.evI + i) % SEA_EVENTS.length];
      if (E.needs === 'sea' && !(ctx.seaShip)) continue;
      if (E.needs === 'chevel' && !op.chevel) continue;
      if (E.needs === 'sid' && !op.sid) continue;
      return { E, skip: i };
    }
    return null;
  }
  function arrive(phase, ctx) {
    const d = due(phase, ctx); if (!d) return null;
    const n = N();
    n.evI = (n.evI + d.skip + 1) % SEA_EVENTS.length; n.day.n++; n.lastWork = n.works;
    const back = n.backId === d.E.id; n.backId = null;
    n.ev = { id: d.E.id, t: now(), until: n.works + SEA_STAY, answered: false, ship: (ctx && ctx.seaShip) || null, back };
    return { ...d.E, ev: n.ev };
  }
  function current() { const n = N(); if (!n || !n.ev) return null; const E = SEA_EVENTS.find((e) => e.id === n.ev.id); return E ? { ...E, ev: n.ev } : null; }
  /** can this answer be chosen now? → '' or why not */
  function reqWhy(A, ctx = {}) {
    if (A.req === 'fund2') { const w3 = W3(); if (!w3 || w3.n.fund < 2) return `בקופת הלשכה ${w3 ? w3.n.fund : 0} מעות`; }
    if (A.req === 'surplus2' && (ctx.surplus | 0) < 2) return 'אין 2 אבנים עודפות';
    return '';
  }
  function answer(i, ctx = {}) {
    const n = N(), E = current(); if (!E) return { ok: false };
    const A = E.a[i]; if (!A) return { ok: false };
    const op = `e156:${n.ev.t}:${E.id}`; if (n.done[op]) return { ok: true, again: true };
    const why = reqWhy(A, ctx); if (why) return { ok: false, why };
    const s = S(), w3 = W3(), got = [];
    for (const x of A.eff) {
      if (x.k === 'fund' && w3) { w3.n.fund -= x.n; w3.n.fundOut += x.n; got.push({ k: 'fund', n: -x.n }); }
      else if (x.k === 'stone' && s && s.store) { const r = s.store.reserve('ev:' + op, 'even', x.n); if (r.ok) s.store.consume('ev:' + op, 'even'); got.push({ k: 'stone', n: -x.n }); }
      else if (x.k === 'land') { const q = land(op + ':' + x.mat, x.mat, x.n); got.push({ k: 'land', mat: x.mat, n: q.n, y: q.y }); }
      else if (x.k === 'later') { n.later.push({ op, mat: x.mat, n: x.n, low: x.low, at: n.works + 1 }); got.push({ k: 'later', mat: x.mat, n: x.n, low: x.low }); }
      else if (x.k === 'delay' && w3) { const sh = w3.n.ships.find((q) => q.op === n.ev.ship && !q.in) || w3.n.ships.find((q) => !q.in); if (sh) { sh.t += x.min * MIN; sh.waited = (sh.waited | 0) + x.min; } got.push({ k: 'delay', min: x.min }); }
      else if (x.k === 'split' && w3) { const sh = w3.n.ships.find((q) => q.op === n.ev.ship && !q.in) || w3.n.ships.find((q) => !q.in); const k = sh ? Math.min(x.n, Math.max(0, sh.n - 1)) : 0;
        if (sh && k) { sh.n -= k; n.later.push({ op: op + ':split', mat: x.mat, n: k, low: k, at: n.works + 1 }); } got.push({ k: 'split', n: k }); }
      else if (x.k === 'bet') { n.bets.push({ op, mat: x.mat, n: x.n, at: n.works + 1 }); got.push({ k: 'bet', n: x.n }); }
      else if (x.k === 'look') { const [kk, v] = String(x.id).split(':'); n.looks[kk] = v; got.push({ k: 'look', kind: kk, v }); }
    }
    mark(n, op); n.ev.answered = true; n.ev = null;
    log(n, `${E.from}: ${A.n}`);
    return { ok: true, got, E, A };
  }
  /** round 1 fix: an offer I never answered comes back once, as the next in the rotation (no fine) */
  function comeBack(n) { const E = SEA_EVENTS.findIndex((e) => e.id === n.ev.id); if (E >= 0 && !n.ev.back) { n.evI = E; n.backId = n.ev.id; } }
  function dismiss() { const n = N(); if (!n || !n.ev) return false; comeBack(n); n.ev = null; return true; }

  /* ───────── additions to the bill (§3.6) ───────── */
  function addTotal(mat) { const n = N(); return n ? n.adds.filter((a) => a.on && a.mat === mat).reduce((s, a) => s + a.n, 0) : 0; }
  /** propose (and, on a personal hill, approve by my own vote 1/1) an addition → the bill's new version */
  function propose(op, mat, k, why) {
    const n = N(); if (!n) return { ok: false };
    if (!open().adds) return { ok: false, shut: true };
    if (n.done[op]) return { ok: true, again: true };
    const R = REASONS.find((r) => r.id === why); if (!R || !R.mats.includes(mat)) return { ok: false, why: 'בחר סיבה' };
    if (mat !== 'even' && mat !== 'erez' && !open()[mat]) return { ok: false, why: `ה${MAT_N[mat]} עוד סגור` };
    k = Math.max(1, Math.min(4, k | 0)); if (addTotal(mat) + k > ADD_MAX) return { ok: false, why: `אפשר להוסיף עד ${ADD_MAX} ${MAT_N[mat]} בסך הכול` };
    mark(n, op); n.addN++;
    const a = { id: 'a' + n.addN, mat, n: k, why, t: now(), on: 1, votes: '1/1' };
    n.adds.push(a); log(n, `תוספת לכתב הכמויות: +${k} ${MAT_N[mat]} (${R.n}) · גרסה ${version()}`);
    return { ok: true, a, ver: version() };
  }
  /** withdraw an addition (the original is never touched; the history stays) */
  function withdraw(id) { const n = N(); const a = n && n.adds.find((x) => x.id === id && x.on); if (!a) return { ok: false }; a.on = 0; a.off = now(); log(n, `הוסרה תוספת: ${a.n} ${MAT_N[a.mat]} · גרסה ${version()}`); return { ok: true, ver: version() }; }
  /** the bill's version: 1 = the original; every approved change adds one */
  function version() { const n = N(); return 1 + (n ? n.adds.length + n.adds.filter((a) => !a.on).length : 0); }

  return { get n() { return N(); }, open, opening, status, free, room, land, drain, gate, order, burn, ropeDone, atJaffa, yafoDone, arm, recTick, recNext, workEnd, onLanded,
    due, arrive, current, reqWhy, answer, dismiss, addTotal, propose, withdraw, version, wayOf };
}
