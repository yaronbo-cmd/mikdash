/* ── build 161 ── h161/m-lishkot5.js — the two chambers and the two layer-3 works of rank 5 (spec §6.1–6.2; wave 5 nusach 1 §י–יג +
 * nusach 2 §2–3, §7 + ChatGPT r2; tools הפרוכות 9.1/9.1, הכרוז 9.2/9.2, דרכים וקברות 9.2/9.2, הצאן 9.1/9.1). Pure.
 * ── הפרוכות (Shekalim 5:1 ✓ אלעזר על הפרוכות; 8:5 ✓ "פרוכת עוביה טפח, ועל שבעים ושנים נימין נארגת, ועל כל נימא ונימא עשרים וארבעה
 *    חוטין"; Yoma 71b: the four kinds, each six-fold = 24): FROM THE TEAR, one continuous act (nusach 2 §3): PULL the loose thread out
 *    gently (too fast widens the tear by a thread, seen); TWIST it — its 24 threads, six of each kind, bind back and the thread THICKENS
 *    before the eyes (too little = slack: the tear held slack, a wave in the weave); THREAD it over and under the warp, copying the rows
 *    beside it (A one over one under · B two-one · C across a woven shape [מח: which shape]); each right pass pulls the weave taut.
 * ── הכרוז (Shekalim 5:1 ✓; Yoma 20b ✓ "עמדו כהנים לעבודתכם, ולויים לדוכנכם, וישראל למעמדכם... וקולו נשמע לשלש פרסאות"): THREE
 *    CALLS, three different answers (Patapon; nusach 2 §2): a short tap-and-hold on a group — the priests RUN each to his station, the
 *    Levites CLIMB to the duchan, the men of the maamad STAND in rows. B: one missing in each group (scan: tap him, he joins); a call to
 *    a group with one missing moves only part of it. Three full calls in a row = FEVER: the court locks into one picture. C (Shabbat):
 *    the incoming mishmar is called first, then the outgoing to withdraw. The three parasangs and Agrippa: a picture only [מח].
 * ── תיקון הדרכים וציון הקברות (Shekalim 1:1 ✓ "באחד באדר... ובחמשה עשר בו... מתקנין את הדרכים ואת הרחובות ואת מקואות המים...
 *    ויוצאין אף על הכלאים"; Moed Katan 1:2; Maaser Sheni 5:1 ✓ "ומציינין את הקברות"): two acts in one outing: THE HIDDEN GRAVE (Hidden
 *    Folks: tap the living picture, the grass moves; a sunk grave → a lime ring; B the lime is counted: a pile of stones is not a grave)
 *    and THE PIT in the road (pour gravel, tamp with both thumbs till level with the road). C: a crossroads — the road the pilgrims
 *    truly use first (the load is seen on the map).
 * ── הצאן (Nehemiah 3:1 the sheep gate; all the rest [מח]; Herd Herd Herd!, Finger Shepherd, Flock!): the finger is the shepherd, the
 *    lambs flee it as a flock; LEFT = the dog (holds a side), RIGHT = the push. Too fast = a lamb bolts to the rocks (a blemish: out of the
 *    flock). B a narrow bridge (two by two: the flock must be tight) and a field of grain (the dog on that side). C the child's own wood
 *    caravan crosses at the junction: wait for it. */
import { base, by, clamp } from './m-common.js';

export const PR = Object.freeze({ VMAX: 2.2, TWIST: 4, SLACK: 3.4, OVER: 5.2 });
export function patternFor(lv, n) {
  const len = lv === 1 ? 8 : 10, P = [];
  for (let r = 0; r < (lv === 1 ? 1 : 3); r++) { const row = []; for (let c = 0; c < len; c++) row.push(lv === 1 ? (c + r) % 2 === 0 : lv === 2 ? (c + r) % 3 !== 2 : ((c + r + n) % 4 < 2) !== (c > 3 && c < 7 && r === 1)); P.push(row.map((o) => (o ? 'o' : 'u'))); }
  return P;
}
export function makeParochet(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const rows = patternFor(lv, n);
  const M = base(o, { phase: 'pull', rows, r: 0, c: 0, pulled: 0, tear: 0, turns: 0, strands: 0, weaveErr: 0, slack: false });
  M.max = o.scoreless ? 0 : 120;
  M.target = () => (lv === 1 ? 1 : 1.4);
  /** pull the loose thread by `d` (0..1 of its length) at speed `v` (per second) */
  M.pull = (d, v) => {
    if (M.phase !== 'pull') return null;
    if (v > PR.VMAX) { M.tear++; M.emit({ k: 'rip' }); return 'rip'; }
    M.pulled = clamp(M.pulled + d, 0, M.target());
    if (M.pulled >= M.target()) { M.add(by(M.tear, 1), 'pull'); M.phase = 'twist'; M.emit({ k: 'twist' }); }
    return 'ok';
  };
  /** twist by `a` turns: the 24 threads bind back, six of each kind per turn and a half */
  M.twist = (a) => { if (M.phase !== 'twist') return null; M.turns = Math.max(0, M.turns + a); M.strands = Math.min(24, Math.floor(M.turns * 6)); if (M.turns > PR.OVER) { M.emit({ k: 'kink' }); M.turns = PR.OVER; } return M.strands; };
  /** the first pass of the needle ends the twist: slack under SLACK turns */
  M.startWeave = () => { if (M.phase !== 'twist') return null; M.slack = M.turns < PR.SLACK; M.add(M.turns >= PR.TWIST ? 40 : M.slack ? 10 : 20, 'twist'); M.phase = 'weave'; M.emit({ k: 'needle', slack: M.slack }); return 'ok'; };
  M.want = () => (M.rows[M.r] || [])[M.c];
  M.pass = (ou) => {
    if (M.phase !== 'weave') return null;
    if (ou !== M.want()) { M.weaveErr++; M.emit({ k: 'jump', r: M.r, c: M.c }); return 'wrong'; }
    M.emit({ k: 'taut', r: M.r, c: M.c }); M.c++;
    if (M.c >= M.rows[M.r].length) { M.r++; M.c = 0; if (M.r >= M.rows.length) { M.add(by(M.weaveErr, 1), 'weave'); M.emit({ k: 'whole' }); return M.finish(); } M.emit({ k: 'row', r: M.r }); }
    return 'ok';
  };
  M.out = () => ({ slack: M.slack });
  return M;
}

export const GROUPS = Object.freeze(['kohanim', 'leviim', 'israel']);
export function makeKaroz(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const calls = lv === 3 ? ['kohanim', 'leviim', 'israel', 'yotzim'] : GROUPS.slice();
  const missing = {}; if (lv >= 2) for (const g of GROUPS) missing[g] = (n + g.length) % 6;
  const M = base(o, { phase: 'call', calls, ci: 0, missing, partial: 0, orderErr: 0, fetched: [], fever: true });
  M.max = o.scoreless ? 0 : calls.length * 40;
  M.now = () => M.calls[M.ci];
  /** tap a member who is missing: he joins his group */
  M.fetch = (g) => { if (M.missing[g] == null) return null; delete M.missing[g]; M.fetched.push(g); M.emit({ k: 'join', g }); return 'ok'; };
  /** a call to group g (tap and hold) */
  M.call = (g) => {
    if (M.phase !== 'call') return null;
    if (g !== M.now()) { M.orderErr++; M.emit({ k: 'order', want: M.now() }); return 'wrong'; }
    if (M.missing[g] != null) { M.partial++; M.fever = false; M.emit({ k: 'part', g }); M.add(20, 'call'); }
    else { M.emit({ k: 'answer', g }); M.add(M.orderErr ? 20 : 40, 'call'); }
    M.orderErr = 0; M.ci++;
    if (M.ci >= M.calls.length) { if (M.fever) M.emit({ k: 'fever' }); M.emit({ k: 'ready' }); return M.finish(); }
    return 'ok';
  };
  M.out = () => ({ fever: M.fever });
  return M;
}

export function makeDrachim(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const spots = lv === 1 ? [{ g: true }] : lv === 2 ? [{ g: true }, { g: false }, { g: true }] : [{ g: false }, { g: true }, { g: true }, { g: false }];
  spots.forEach((s, i) => { s.seen = false; s.lime = false; s.sign = s.g ? ['גולל שקוע', 'עשב אחר', 'סיד ישן שדהה'][(i + n) % 3] : 'ערימת אבנים'; });
  const M = base(o, { phase: lv === 3 ? 'choose' : 'graves', spots, lime: spots.filter((s) => s.g).length + (lv === 1 ? 1 : 0), limeErr: 0, missed: 0, level: -1, gravel: 0, tamps: 0, loads: [3, 9, 5], chosen: null });
  M.max = o.scoreless ? 0 : 80 + (lv === 3 ? 40 : 0);
  /** C: which road first — the pilgrims' load is seen on the map */
  M.choose = (i) => { if (M.phase !== 'choose') return null; M.chosen = i; const best = M.loads.indexOf(Math.max(...M.loads)); M.add(i === best ? 40 : 10, 'road'); M.emit({ k: i === best ? 'busy' : 'quiet' }); M.phase = 'graves'; return i === best ? 'ok' : 'wrong'; };
  M.look = (i) => { const s = M.spots[i]; if (!s || s.seen || M.phase !== 'graves') return null; s.seen = true; M.emit({ k: 'grass', i, sign: s.sign }); return s.sign; };
  M.mark = (i) => {
    const s = M.spots[i]; if (!s || M.phase !== 'graves' || s.lime || !s.seen) return null;
    if (M.lime <= 0) { M.emit({ k: 'noLime' }); return 'none'; }
    M.lime--; s.lime = true;
    if (!s.g) { M.limeErr++; M.emit({ k: 'stones', i }); } else M.emit({ k: 'ring', i });
    if (M.spots.filter((x) => x.g).every((x) => x.lime)) M.closeGraves(); else if (M.lime <= 0) { M.lime = 1; M.emit({ k: 'moreLime' }); }   /* (bodkim 17: the lime ran out with a grave unmarked, and the round went on) */
    return s.g ? 'ok' : 'wrong';
  };
  M.closeGraves = () => { if (M.phase !== 'graves') return null; M.missed = M.spots.filter((x) => x.g && !x.lime).length; M.add(by(M.limeErr + M.missed * 2, 1), 'graves'); M.phase = 'pit'; M.emit({ k: 'pit' }); return 'ok'; };
  /** the first grave still without lime (−1: all are marked), and is the patch fit for a cart */
  M.unmarked = () => M.spots.findIndex((x) => x.g && !x.lime);
  M.fit = () => Math.abs(M.level) <= 0.15;
  /** the pit: pour (`a` of gravel), then tamp — each tamp settles the top */
  M.pour = (a) => { if (M.phase !== 'pit') return null; M.level = clamp(M.level + a, -1, 0.6); M.gravel++; return M.level; };
  M.tamp = () => { if (M.phase !== 'pit' || M.level < -0.6) return null; M.level -= 0.06 * Math.max(0, M.level + 0.6); M.tamps++; M.emit({ k: 'thump' }); return M.level; };
  /** the cart passes over: done; graded by how level the patch is */
  M.cart = () => { if (M.phase !== 'pit') return null; const d = Math.abs(M.level); M.add(d <= 0.06 ? 40 : d <= 0.15 ? 20 : 10, 'pit'); M.emit({ k: d <= 0.06 ? 'smooth' : 'bump' }); return M.finish(); };
  return M;
}

export const TZ = Object.freeze({ FAST: 0.78, TIGHT: 0.45 });
export function makeTzon(o = {}) {
  const lv = o.lv | 0 || 1;
  const N = lv === 1 ? 6 : lv === 2 ? 12 : 20;
  const M = base(o, { phase: 'drive', N, left: N, bolts: 0, at: 0, spread: 0.3, hold: 0, wander: 0, waited: true, caravan: lv === 3 ? 'coming' : 'none', bridgeHit: 0 });
  M.max = o.scoreless ? 0 : 40 + (lv >= 2 ? 40 : 0) + (lv === 3 ? 40 : 0);
  /** the zones on the way (0..1): B the field (0.3–0.45, on the dog's side +1) and the bridge (0.55–0.65); C the junction (0.75–0.8) */
  M.zone = () => (lv >= 2 && M.at > 0.3 && M.at < 0.45 ? 'field' : lv >= 2 && M.at > 0.55 && M.at < 0.65 ? 'bridge' : lv === 3 && M.at > 0.72 && M.at < 0.8 ? 'junction' : 'road');
  /** a frame: `push` 0..1 (the shepherd's speed), `dog` −1 / 0 / +1 (the side the dog holds) */
  M.step = (dt, push, dog) => {
    if (M.done) return null;
    const z = M.zone();
    if (M.caravan === 'coming' && M.at >= 0.7) { M.caravan = 'crossing'; M.cross = 0; M.emit({ k: 'caravan' }); }
    if (M.caravan === 'crossing') { M.cross += dt; if (push > 0.15 && M.at >= 0.72) { M.waited = false; M.lose('caravan'); } if (M.cross >= 3) { M.caravan = 'gone'; M.emit({ k: 'passed' }); } if (M.at >= 0.72) return 'wait'; }
    M.spread = clamp(M.spread + (push > 0.5 ? 0.25 : -0.3) * dt + (dog ? -0.15 * dt : 0.05 * dt), 0.15, 1);
    if (push > TZ.FAST) { M.hold += dt; if (M.hold > 1) { M.hold = 0; M.lose('rocks'); } } else M.hold = 0;
    if (z === 'field' && dog !== 1) { M.wander += dt; if (M.wander > 1.2) { M.wander = 0; M.emit({ k: 'grain' }); M.fieldSlip = (M.fieldSlip | 0) + 1; return 'grain'; } }
    if (z === 'bridge' && M.spread > TZ.TIGHT && push > 0.2 && M.bridgeHit < 3) { M.bridgeHit++; M.emit({ k: 'jam' }); M.at = 0.55; M.spread = TZ.TIGHT - 0.15; return 'jam'; }
    M.at = clamp(M.at + push * dt * 0.09, 0, 1);
    if (M.at >= 1) return M.gate();
    return 'walk';
  };
  M.lose = (why) => { M.bolts++; M.spread = 1; M.emit({ k: 'bolt', why }); };   // (rule 67 r1 ChatGPT: the flock scatters, the dog brings the lamb back — no blemish, no lamb lost)
  M.gate = () => {
    M.add(by(M.bolts, 1), 'flock');
    if (lv >= 2) M.add(by((M.fieldSlip | 0) + M.bridgeHit, 1), 'way');
    if (lv === 3) M.add(M.waited ? 40 : 10, 'caravan');
    M.emit({ k: 'gate', n: M.left }); return M.finish();
  };
  M.out = () => ({ lambs: M.left });
  return M;
}
