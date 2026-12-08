/* ── build 161 ── h161/m-gazit.js — station 16 "לשכת הגזית: חדשים לקטורת" (spec §3.16; wave 5 nusach 1 §א; tools 9.0/9.0). Pure.
 * Tamid 5:1–2 ✓ ("ברכו ברכה אחת... חדשים לקטורת באו והפיסו... חדשים עם ישנים, מי מעלה אברים מן הכבש למזבח"); Yoma 26a ✓ (the ketoret
 * makes rich, so no one offered it twice: "לא שנה אדם בה"). The circle's size and the clues are ours [מח].
 *  · THE CIRCLE: 8 / 12 / 24 priests, each with what the eye can see: his BELT (the colour of his father's house), the ASH or OIL on his
 *    hands (what he did this morning — read from the shift's own log, so the clue is about what the child saw), his SIDE of the circle
 *    (north / south), and at C his MISHMAR (the outgoing and the incoming, Shabbat).
 *  · THE CLUES, one at a time: each removes a whole group (Guess Who?). The child SWIPES once over the group: a right one steps back
 *    with a click, a wrong one simply stays (no penalty but the slip is counted). B: one clue from the shift, one NEGATIVE ("the new
 *    ones are all of house X"). C: one clue DEPENDS on the one before ("of those left: the north side"). Always one solution: 2–3 new.
 *  · THE LOT among the new: the memune's number, counted round from the head (station 2's count, short). Then THE FOURTH LOT: the whole
 *    circle again, one count — who carries the limbs up (station 22).
 *  · A WINNER never comes back new: the plan keeps the names (st.zachu), and they are never drawn new again.
 * SCORE: the filter 40/20/10 by slips, the lot 40, the fourth 40. */
import { base, by } from './m-common.js';
export const NAMES = Object.freeze(['אלעזר', 'שמעון', 'יהודה', 'יוחנן', 'מתתיהו', 'חנניה', 'זכריה', 'עזריה', 'פנחס', 'יונתן', 'אליעזר', 'ישמעאל', 'חלקיה', 'שמעיה', 'עמרם', 'נריה', 'יהושע', 'אביה', 'מנחם', 'טוביה', 'שמואל', 'אהרן', 'נתנאל', 'גמליאל', 'עובדיה', 'יואב', 'אלקנה', 'מרדכי', 'ידעיה', 'חזקיה']);
export const BELTS = Object.freeze(['תכלת', 'ארגמן', 'שני', 'לבן']);
export const HOUSES = Object.freeze(['🦁', '🕊', '🌿', '⭐']);
const pickNot = (arr, v, k) => { const o = arr.filter((x) => x !== v); return o[k % o.length]; };
/** the circle and its clues, deterministic by level and visit; `today` = the stations done this shift (for the shift's clue) */
export function circleFor(lv, n, today = [], zachu = []) {
  const size = lv === 1 ? 8 : lv === 2 ? 12 : 24, nNew = lv === 1 ? 2 : 3;
  const pool = NAMES.filter((x) => !zachu.includes(x)).concat(NAMES.filter((x) => zachu.includes(x)));
  const did = today.find((k) => ['zahav', 'deshen', 'nerot', 'dam', 'kiyor'].includes(k)) || 'zahav';
  const types = lv === 1 ? ['belt', 'did'] : lv === 2 ? ['belt', 'did', 'not', 'belt2'] : ['mishmar', 'belt', 'did', 'not', 'side'];
  const clues = types.map((t, j) => ({ t, v: t === 'belt' ? BELTS[(n + j) % 4] : t === 'belt2' ? BELTS[(n + j + 2) % 4] : t === 'did' ? did : t === 'not' ? HOUSES[(n + 1) % 4] : t === 'side' ? 'n' : 'out' }));
  if (lv === 2 && clues[3].v === clues[0].v) clues[3].v = BELTS[(n + 1) % 4];
  const P = [];
  for (let i = 0; i < size; i++) P.push({ i, name: pool[(i * 7 + n) % pool.length], belt: null, did: null, house: null, side: i < size / 2 ? 's' : 'n', mishmar: lv === 3 ? (i % 2 ? 'out' : 'in') : 'in', out: false, newOne: false });
  // the new ones: never a past winner (the pool puts the winners last), spread round the circle
  const newIx = Array.from({ length: nNew }, (_, j) => (Math.floor(size * (j + 0.5) / nNew) + n) % size);
  for (const i of newIx) P[i].newOne = true;
  { let a = 0, b = nNew; for (const p of P) p.name = p.newOne ? pool[a++] : pool[b++ % pool.length]; }   // (the new: never a past winner; no two share a name)
  // each old priest is removed by exactly the FIRST clue that fits him (no clue is useless: every clue takes at least one)
  const old = P.filter((p) => !p.newOne); const owner = new Map();
  old.forEach((p, k) => owner.set(p.i, k % clues.length));
  for (const p of P) {
    const c = p.newOne ? -1 : owner.get(p.i);
    const has = (t) => c >= 0 && clues[c].t === t;
    p.belt = has('belt') ? clues[types.indexOf('belt')].v : has('belt2') ? clues[types.indexOf('belt2')].v : pickNot(BELTS, null, p.i + n);
    for (const q of clues) if ((q.t === 'belt' || q.t === 'belt2') && !has(q.t) && p.belt === q.v && (c < 0 || clues.indexOf(q) < c)) p.belt = pickNot(BELTS.filter((b) => !clues.some((z) => (z.t === 'belt' || z.t === 'belt2') && z.v === b)), null, p.i) || p.belt;
    p.did = has('did') ? clues[types.indexOf('did')].v : null;
    const notIx = types.indexOf('not');
    p.house = notIx >= 0 ? (has('not') ? pickNot(HOUSES, clues[notIx].v, p.i) : clues[notIx].v) : HOUSES[(p.i + n) % 4];
    if (types.includes('mishmar')) p.mishmar = has('mishmar') ? 'out' : 'in';
    if (types.includes('side')) { if (p.newOne) p.side = 's'; else if (has('side')) p.side = 'n'; }
  }
  // the dependent clue (C): an earlier-removed priest may stand north too — the clue says "of those LEFT"
  return { P, clues, nNew };
}
/** does clue q fit priest p (only among those still in) */
export function fits(q, p) { if (q.t === 'belt' || q.t === 'belt2') return p.belt === q.v; if (q.t === 'did') return p.did === q.v; if (q.t === 'not') return p.house !== q.v; if (q.t === 'side') return p.side === 'n'; if (q.t === 'mishmar') return p.mishmar === 'out'; return false; }
export function makeGazit(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const C = circleFor(lv, n, o.today || [], o.zachu || []);
  const M = base(o, { phase: 'read', P: C.P, clues: C.clues, ci: 0, slips: 0, num: 0, lotErr: 0, winner: null, fourth: null, fourthErr: 0 });
  M.max = o.scoreless ? 0 : 120;
  M.clue = () => M.clues[M.ci] || null;
  M.left = () => M.P.filter((p) => !p.out);
  M.skipRead = () => { if (M.phase !== 'read') return null; M.phase = 'filter'; M.emit({ k: 'clue', q: M.clue() }); return 'ok'; };
  /** one priest touched by the swipe */
  M.touch = (i) => {
    if (M.phase !== 'filter') return null;
    const p = M.P[i], q = M.clue(); if (!p || p.out || !q) return null;
    if (!fits(q, p)) { M.slips++; M.emit({ k: 'stay', i }); return 'stay'; }
    p.out = true; M.emit({ k: 'out', i });
    if (!M.left().some((x) => fits(q, x))) {
      M.ci++;
      if (M.ci >= M.clues.length) { M.add(by(M.slips, 2), 'filter'); M.phase = 'lot'; M.num = (n % 5) + 3; M.emit({ k: 'new', ids: M.left().map((x) => x.i) }); }
      else M.emit({ k: 'clue', q: M.clue() });
    }
    return 'out';
  };
  /** the lot: the memune's number, counted from the head of the new ones; the child taps where the count stops */
  M.lotTarget = () => { const L = M.left(); return L[(M.num - 1) % L.length].i; };
  M.lot = (i) => {
    if (M.phase !== 'lot') return null;
    if (i !== M.lotTarget()) { M.lotErr++; M.emit({ k: 'recount' }); return 'wrong'; }
    M.winner = M.P[i].name; M.add(by(M.lotErr, 1), 'lot'); M.emit({ k: 'won', i, name: M.winner });
    M.phase = 'fourth'; M.num = ((n + 2) % 7) + 4; for (const p of M.P) p.back = p.out; M.emit({ k: 'fourth' });
    return 'ok';
  };
  M.fourthTarget = () => (M.num - 1) % M.P.length;
  M.fourthLot = (i) => {
    if (M.phase !== 'fourth') return null;
    if (i !== M.fourthTarget()) { M.fourthErr++; M.emit({ k: 'recount' }); return 'wrong'; }
    M.fourth = M.P[i].name; M.add(by(M.fourthErr, 1), 'fourth'); M.emit({ k: 'limbs', i });
    return M.finish();
  };
  M.out = () => ({ winner: M.winner });
  return M;
}
