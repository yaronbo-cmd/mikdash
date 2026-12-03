/* ── b154 ── nihul154/model.js — build 154 = שלב ג, WAVE 2, PURE (docs/specs/nihul-habniya-v2-he.md v8 §3.7, §3.10, §3.11, §6.2, §13;
 * the wave's own note docs/specs/nihul-gal-2-he.md). Its save is G.n154; the hill's store is build 150's (G.n150.store, by op id).
 *   §13   what opens when: after stage 2 → the shift crews, ONE messenger, opportunity + look events; after stage 4 → field decisions and a
 *         second messenger. Nothing here before its stage (the base says "נפתח אחרי שלב 2").
 *   §3.7  a SHIFT: 2–5 temporary workers, paid once from MY dinars (an atomic spend by op id), a task from the bill of quantities
 *         (production at the quarry / haulage to the store). The crew works beside me through my NEXT finished work and then goes home;
 *         its units land in the hill's store then. A crew never lays a stone and never finishes a work for me. No clock: a shift waits for
 *         me and costs nothing more; no shift = no crew on the hill. The funding is counted under עזרה (table 2), never as building points.
 *   §3.10 the MESSENGER and the events: one at a time per messenger, never inside a minigame; two answers, each real; an opportunity he
 *         let pass goes on its way after two more works, with no fine (§3.11: no punishment for absence). A negative event only while he
 *         is here, sees it and can answer (field decisions only). Events come in a fixed rotation, never by lot (no luck mechanics).
 *   const W = createWave2({ G, n150: () => N150 (build 150's model), now, rest, built: (n) => stage n built?, purse: { spend(op, k), dinars() } }) */
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
export const WORKER_DINARS = 2;            // (a worker's shift: המחשה, to calibrate on children §15 — 1 dinar = 1,000 points)
export const SHIFT_MIN = 2, SHIFT_MAX = 5;
export const DAY_EVENTS = 2;               // (messages a day per messenger: §3.10 + round 2 of the brainstorm, "עד 2 בקשות ביום")
export const STAY = 2;                     // (an unanswered opportunity goes on its way after this many finished works)

/** §3.3–3.5 + §4 ("כל יחידה שנבנית עוברת במשחקון ידיים", "הקושי בתכנון"): the building works from stage 3 on that lay STONE take it
 *  from the hill's store — only where the source says the thing is of stone: stage 3 the twelve steps of the חיל (Middot 2:3; a pair of
 *  steps a work → 2) and the warning pillars (Josephus, War 5.5.2: stone pillars; the Greek warning tablet found is limestone); stage 6
 *  Nikanor's fifteen steps (Middot 2:5); stage 7 לשכת הגזית (hewn stone, Middot 5:4) and the arches. The altar (8–11) is built of field
 *  stones from Beit Kerem, never hewn (Middot 3:4): not from this store. Cedar and the rest open in wave 3 (their first station). */
export const NEED = Object.freeze({ 'h145:maalot': 2, 'h145:ot': 1, 'h128:steps': 1, 'h129:gazit': 1, 'h129:vault': 1 });
export const START_STONES = 4;             // (the stones left in the quarry's yard from stage 1, given once when the wave opens: המחשה)
export const QUARRY_PACK = 'h139', QUARRY_KIND = 'bkia';
/** the quarry by hand (a visit to stage 1's quarry, free, two touches): stones by the quality of the work — 1★ 2, 2★ 3, 3★ 4 */
export const quarryYield = (stars) => (stars > 0 ? 1 + Math.min(3, stars | 0) : 0);

/** the shift's tasks (§3.7 "משימת הכנה, ייצור או הובלה מכתב הכמויות"): what the workers are seen doing, and what they leave in the store */
export const TASKS = Object.freeze({
  chatziva: { n: 'חציבה במחצבה', verb: 'חוצבים אבן', mat: 'even', per: 1, anim: 'chisel', where: 'quarry', why: 'כל פועל חוצב אבן אחת: הן נכנסות למחסן ההר' },
  hovala: { n: 'הובלה מהמחצבה', verb: 'מושכים מזחלת', mat: 'even', per: 1, anim: 'pull', where: 'road', why: 'הפועלים מושכים אבנים שכבר נחצבו אל המחסן', needs: 'yard' },
});

/** the events (fixed rotation). Each answer: { n, eff: [{ k: 'store', mat, n } | { k: 'yard', n } | { k: 'later', mat, n } | { k: 'look', id }], src } */
export const EVENTS = Object.freeze([
  { id: 'olim', kind: 'opp', from: 'שליח מן השער', t: 'עולי רגל מן הגליל רוצים לתת נדבה לבניין', src: 'שמות לה,כא: "וַיָּבֹאוּ כָּל אִישׁ אֲשֶׁר נְשָׂאוֹ לִבּוֹ"',
    a: [{ n: 'שיביאו 2 אבנים עכשיו', eff: [{ k: 'store', mat: 'even', n: 2 }] }, { n: 'שיחכו לאחר העבודה הבאה: 4 אבנים', eff: [{ k: 'later', mat: 'even', n: 4 }] }] },
  { id: 'shayara', kind: 'opp', from: 'שליח מן הדרך', t: 'שיירה ריקה חוזרת מן העיר ומציעה לשאת אבנים מן המחצבה', src: 'המחשה: הובלה בעגלות (מלכים א ה,כט–לא: נושאי הסבל)',
    a: [{ n: 'שתישא 3 אבנים מהחצר', eff: [{ k: 'yard', n: 3 }] }, { n: 'שתעזור לחוצבים: אבן אחת עכשיו', eff: [{ k: 'store', mat: 'even', n: 1 }] }] },
  { id: 'nagan', kind: 'look', from: 'שליח מבית השיר', t: 'הלויים מציעים צבע לחגורות של פועלי ההר', src: 'המחשה (מראה בלבד, בלי יתרון): תכלת וארגמן, צבעי המשכן (שמות כו,א)',
    a: [{ n: 'חגורות תכלת', eff: [{ k: 'look', id: 'sash:#2F5FA8' }] }, { n: 'חגורות ארגמן', eff: [{ k: 'look', id: 'sash:#8A2A6A' }] }] },
  { id: 'chotzvim', kind: 'opp', from: 'שליח מן המחצבה', t: 'חוצבים מבית לחם סיימו מוקדם ושואלים אם להמשיך', src: 'המחשה: חציבה במחצבות סביב ירושלים',
    a: [{ n: 'שיחצבו אבן אחת עכשיו', eff: [{ k: 'store', mat: 'even', n: 1 }] }, { n: 'שיחצבו 3 ויביאו אחרי העבודה הבאה', eff: [{ k: 'later', mat: 'even', n: 3 }] }] },
  { id: 'sadak', kind: 'field', from: 'הממונה', t: 'באבן גדולה בחצר המחצבה נמצא סדק. מה עושים?', src: 'משנה מידות ג,ד: אבן שנפגמה פסולה למזבח; המחשה לאבני הבניין',
    a: [{ n: 'לבקוע אותה לשתי אבנים קטנות', eff: [{ k: 'store', mat: 'even', n: 2 }] }, { n: 'להניח אותה בצד ולבדוק אחרי העבודה הבאה', eff: [{ k: 'later', mat: 'even', n: 3 }] }] },
  { id: 'siman', kind: 'look', from: 'שליח מן העיר', t: 'בעלי המלאכה מבקשים סימן לצוות של ההר', src: 'המחשה (מראה בלבד): ענפי זית ותמר, מפירות הארץ (דברים ח,ח)',
    a: [{ n: 'ענף זית', eff: [{ k: 'look', id: 'sign:🫒' }] }, { n: 'ענף תמר', eff: [{ k: 'look', id: 'sign:🌴' }] }] },
]);

export function freshN154() {
  return { v: 1, held: null, start: 0, quarried: 0, shift: null, shifts: 0, ev: null, evI: 0, day: { k: '', n: 0 }, later: [], looks: {}, help: 0, hist: [], works: 0, done: {}, doneN: [] };
}
export function ensureN154(G) {
  if (!G) return null;
  if (!isObj(G.n154)) G.n154 = freshN154();
  const n = G.n154, F = freshN154();
  for (const [k, v] of Object.entries(F)) if (n[k] === undefined || (isObj(v) && !isObj(n[k])) || (Array.isArray(v) && !Array.isArray(n[k]))) n[k] = v;
  return n;
}
const dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

export function createWave2(o = {}) {
  const gG = typeof o.G === 'function' ? o.G : () => o.G;
  const now = typeof o.now === 'function' ? o.now : () => Date.now();
  const rest = () => { try { return !!(o.rest && o.rest()); } catch (e) { return false; } };
  const built = (k) => { try { return !!(o.built && o.built(k)); } catch (e) { return false; } };
  const N = () => ensureN154(gG());
  const S = () => { try { return o.n150 ? o.n150() : null; } catch (e) { return null; } };
  const yard = () => { try { return o.yard ? o.yard() | 0 : 0; } catch (e) { return 0; } };   // (stones waiting at the quarry's yard, if any)
  const mark = (n, op) => { n.done[op] = 1; n.doneN.push(op); while (n.doneN.length > 300) delete n.done[n.doneN.shift()]; };

  /** §13: what is open now */
  function open() { const two = built(2), four = built(4); return { crews: two, messenger: two, opp: two, look: two, field: four, messengers: four ? 2 : two ? 1 : 0 }; }

  /* ───────── the shift (§3.7) ───────── */
  function shiftCost(size) { return Math.max(SHIFT_MIN, Math.min(SHIFT_MAX, size | 0)) * WORKER_DINARS; }
  function canTask(k) { const T = TASKS[k]; if (!T) return { ok: false }; if (T.needs === 'yard' && yard() < 1) return { ok: false, why: 'אין אבנים בחצר המחצבה: קודם חוצבים' }; return { ok: true }; }
  /** fund a shift: op = a unique id (a double tap pays once) → { ok, cost } | { ok:false, why|lack|closed|busy|shut } */
  function fund(op, size, task) {
    const n = N(); if (!n) return { ok: false };
    if (!open().crews) return { ok: false, shut: true, why: 'הצוותים נפתחים אחרי שלב 2' };
    if (n.done[op]) return { ok: true, again: true };
    if (n.shift) return { ok: false, busy: true, why: 'כבר יש משמרת על ההר' };
    if (rest()) return { ok: false, closed: true, why: 'שבת: ההר שובת' };
    const T = TASKS[task]; if (!T) return { ok: false };
    const c = canTask(task); if (!c.ok) return c;
    size = Math.max(SHIFT_MIN, Math.min(SHIFT_MAX, size | 0));
    const cost = shiftCost(size), p = o.purse;
    const r = p && p.spend ? p.spend('s154:' + op, cost) : { ok: false };
    if (!r.ok) return { ok: false, lack: r.lack, closed: r.closed, why: r.lack ? `חסרים ${r.lack} דינרים` : 'לא שולם' };
    mark(n, op);
    n.shift = { op, size, task, cost, t: now(), units: Math.min(size * T.per, T.needs === 'yard' ? yard() : 99) };
    n.shifts++; n.help += cost;
    n.hist.unshift({ t: now(), txt: `מימנת משמרת של ${size} פועלים: ${T.n}` }); if (n.hist.length > 30) n.hist.length = 30;
    return { ok: true, cost, shift: n.shift };
  }
  /** the wave opened: the yard's leftover stones once (op id) */
  function opening() { const n = N(), s = S(); if (!n || n.start || !open().crews || !s || !s.store) return 0; s.store.add('start154', 'even', START_STONES); n.start = 1; return START_STONES; }
  /** the director asks before a building work begins (§3.5: reserved by op id; released if not finished; consumed once) */
  function gate(m, key, test = 0) {
    const n = N(), s = S(); if (!n || !m || !s || !s.store) return null;
    const need = NEED[`${key}:${m.k}`] || test; if (!need || !open().crews) return null;
    opening();
    if (n.held && n.held.id === m.id && s.n && s.n.store.even.held[n.held.op]) return { ok: true, again: true };
    if (n.held) { s.store.release(n.held.op, n.held.mat); n.held = null; }
    const op = `g154:${key}:${m.id}:${now()}`;
    const r = s.store.reserve(op, 'even', need);
    if (!r.ok) return { ok: false, mat: 'even', need, have: s.store.free('even'), lack: r.lack || need };
    n.held = { op, mat: 'even', n: need, id: m.id, key };
    return { ok: true, n: need };
  }
  /** a finished work (the director's end): the reserved stone is used (or given back), the quarry's stones come, the shift's units land,
   *  the "later" answers come, unanswered events age → what happened */
  function workEnd(res = {}) {
    const n = N(); if (!n) return { landed: [] };
    const out = { landed: [], gone: null, used: 0 };
    const s = S();
    if (n.held && s && s.store) { if (res.stars > 0 && !res.lost && !res.rep) { const c = s.store.consume(n.held.op, n.held.mat); out.used = c.k || 0; } else s.store.release(n.held.op, n.held.mat); n.held = null; }
    if (res.rep && res.pack === QUARRY_PACK && res.k === QUARRY_KIND && res.stars > 0 && open().crews && s && s.store) { const k = quarryYield(res.stars); s.store.add(`q154:${now()}:${n.works}`, 'even', k); n.quarried += k; out.landed.push({ from: 'quarry', mat: 'even', n: k }); n.hist.unshift({ t: now(), txt: `חצבת בידיים: ${k} אבנים למחסן` }); }
    if (!(res.stars > 0)) return out;   // (only a real finished work moves the day on)
    n.works++;
    if (n.shift) {
      const sh = n.shift, T = TASKS[sh.task];
      if (s && s.store) { s.store.add('s154land:' + sh.op, T.mat, sh.units); }
      if (T.needs === 'yard' && o.takeYard) { try { o.takeYard(sh.units); } catch (e) { /* */ } }
      out.landed.push({ from: 'shift', mat: T.mat, n: sh.units, size: sh.size, task: sh.task });
      n.hist.unshift({ t: now(), txt: `המשמרת סיימה: ${sh.units} אבנים נכנסו למחסן` });
      n.shift = null;
    }
    const keep = [];
    for (const L of n.later) { if (n.works >= L.at) { if (s && s.store) s.store.add('s154later:' + L.op, L.mat, L.n); out.landed.push({ from: 'later', mat: L.mat, n: L.n, why: L.why }); } else keep.push(L); }
    n.later = keep;
    if (n.ev && !n.ev.answered && n.works >= n.ev.until) { out.gone = n.ev; n.ev = null; }   // (§3.10: a missed opportunity goes, no fine)
    if (n.hist.length > 30) n.hist.length = 30;
    return out;
  }

  /* ───────── the messenger and the events (§3.10) ───────── */
  /** may the messenger come now? phase must be 'walk' (never inside a minigame) */
  function due(phase) {
    const n = N(), op = open(); if (!n || !op.messenger) return null;
    if (phase !== 'walk' || n.ev || rest()) return null;
    const dk = dayOf(now()); if (n.day.k !== dk) n.day = { k: dk, n: 0 };
    if (n.day.n >= DAY_EVENTS * op.messengers) return null;
    if (n.works < 1) return null;   // (not before a first real work of the session's day)
    if (n.lastWork === n.works) return null;   // (at most one event between two works)
    for (let i = 0; i < EVENTS.length; i++) {
      const E = EVENTS[(n.evI + i) % EVENTS.length];
      if (E.kind === 'field' && !op.field) continue;
      if (E.id === 'shayara' && yard() < 1) continue;
      return { E, skip: i };
    }
    return null;
  }
  function arrive(phase) {
    const d = due(phase); if (!d) return null;
    const n = N();
    n.evI = (n.evI + d.skip + 1) % EVENTS.length; n.day.n++; n.lastWork = n.works;
    n.ev = { id: d.E.id, t: now(), until: n.works + STAY, answered: false };
    return { ...d.E, ev: n.ev };
  }
  function current() { const n = N(); if (!n || !n.ev) return null; const E = EVENTS.find((e) => e.id === n.ev.id); return E ? { ...E, ev: n.ev } : null; }
  /** answer i of the open event → what changed */
  function answer(i) {
    const n = N(), E = current(); if (!E) return { ok: false };
    const A = E.a[i]; if (!A) return { ok: false };
    const op = `e154:${n.ev.t}:${E.id}`; if (n.done[op]) return { ok: true, again: true };
    const s = S(), got = [];
    for (const x of A.eff) {
      if (x.k === 'store' && s && s.store) { s.store.add(op + ':s', x.mat, x.n); got.push({ k: 'store', mat: x.mat, n: x.n }); }
      else if (x.k === 'yard') { const k = Math.min(x.n, yard()); if (k > 0) { if (o.takeYard) o.takeYard(k); if (s && s.store) s.store.add(op + ':y', 'even', k); } got.push({ k: 'store', mat: 'even', n: k }); }
      else if (x.k === 'later') { n.later.push({ op, mat: x.mat, n: x.n, at: n.works + 1, why: E.t }); got.push({ k: 'later', mat: x.mat, n: x.n }); }
      else if (x.k === 'look') { const [kk, v] = String(x.id).split(':'); n.looks[kk] = v; got.push({ k: 'look', id: x.id, kind: kk, v }); }
    }
    mark(n, op); n.ev.answered = true; n.ev = null;
    n.hist.unshift({ t: now(), txt: `${E.from}: ${A.n}` }); if (n.hist.length > 30) n.hist.length = 30;
    return { ok: true, got, E, A };
  }
  /** "later" / not now: he goes on his way (no fine) */
  function dismiss() { const n = N(); if (!n || !n.ev) return false; n.ev = null; return true; }

  return { get n() { return N(); }, open, opening, gate, NEED, TASKS, shiftCost, canTask, fund, workEnd, due, arrive, current, answer, dismiss };
}
