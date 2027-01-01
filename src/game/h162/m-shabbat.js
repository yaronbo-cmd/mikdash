/* ── build 162 ── h162/m-shabbat.js — Shabbat's four (wave 6 nusach 1 §ב–ה + nusach 2 + round-3 fixes; tools ב 9.4/9.3, ג 9.3/9.3,
 * ד 9.3/9.2, ה 9.2/9.2). Pure, no randomness, no clock.
 * ── ב לחם הפנים (Menachot 11:7 ✓: "ארבעה כהנים נכנסין... המכניסין עומדין בצפון ופניהם לדרום, המוציאין עומדין בדרום ופניהם לצפון;
 *    אלו מושכין ואלו מניחין, וטפחו של זה כנגד טפחו של זה, שנאמר לפני תמיד"). The LEFT thumb pulls the old row south (p), the RIGHT pushes
 *    the new one in (q). THE BREAD IS THE INTERFACE: the gap p − q is gold table showing [מח] — a small gap is feedback (it shines, a thin
 *    buzz), a TEFACH is a break: the old slides back a little and is fixed at once. THE TOWER (B–C): six loaves with reeds between them
 *    LEAN with the two hands' speed difference (Moving Out 2), and the reeds respond to that lean (physics, not a loop). Levels = three
 *    skills: A the two hands together, one direction; B opposite places, one pace; C the GRIP changes — a row wide (a slow flat drag),
 *    a bazich fine (a short exact touch), in turn: row, bazich, row, bazich. The old bread STEAMS as it comes out ("סילוקו כסידורו").
 * ── ג מוסף שבת (Numbers 28:9–10 ✓; Rosh Hashana 31a ✓: הזי"ו ל"ך). Two lanes (two lambs) run in helpers' hands, each at its own pace;
 *    each has ONE peak of its own kind at its own time (lane A the blood, lane B the limbs), and only there waits for the child (no
 *    penalty). THE SONG IS THE THREAD: a lane reaches its peak at the end of a musical phrase; THREE channels tell it, each enough alone
 *    (the melody closing, the kohen lifting the vessel, a short buzz on that lane's side). Caught on the phrase = a voice joins the choir
 *    (40); later = the song goes on without it (20). C: then the order of the day on the board (tamid of dawn, musaf, the bazichin, the
 *    tamid of the evening) and the two bazichin burn.
 * ── ד שש התקיעות (Sukkah 5:5 ✓; Shabbat 35b ✓: fields, shops, the lamp; "כדי לצלות דג קטן"; then תקיעה תרועה תקיעה). One builds a
 *    blast: the RIGHT thumb slides UP to strengthen, stays, goes down to end. THE RING is the meter: soft start (thin), growing (thicker),
 *    held (round, whole), clean end (closes). Too hard at the start = far but cracked; a sudden lift = torn. The LEFT aims (fields /
 *    market / houses); C a wind seen beforehand in the flags pushes the ring. The teruah: nine short taps, even.
 * ── ה חלוקת הלחם (Sukkah 5:7–8 ✓): 6/6 (תנא קמא; ר' יהודה 7/5 in the rule book); a yom tov next to Shabbat: all the mishmarot equal; one
 *    day between: the fixed mishmar ten, the late one two. The child READS the board and carries the loaves two by two; the pile is
 *    alive — a fast walk or a sharp turn and the top loaf slides; the other thumb on top steadies it. A loaf to the wrong side: nobody
 *    holds out hands there (no fall, no penalty). 25 s. */
import { base, clamp } from '../h160/m-common.js';

/* ───────── ב לחם הפנים ───────── */
export const PN = Object.freeze({ GAP: 0.03, TEFACH: 0.12, BACK: 0.05, LEAN: 0.6, K: 1.4, DECAY: 2.2 });
export function itemsOfPanim(lv) { return lv === 1 ? [{ k: 'block', grip: null }] : lv === 2 ? [{ k: 'row', grip: null }, { k: 'row', grip: null }, { k: 'bazich', grip: null }, { k: 'bazich', grip: null }] : [{ k: 'row', grip: 'wide' }, { k: 'bazich', grip: 'fine' }, { k: 'row', grip: 'wide' }, { k: 'bazich', grip: 'fine' }]; }
export function makePanim(o = {}) {
  const lv = o.lv | 0 || 1;
  const items = itemsOfPanim(lv);
  const M = base(o, { phase: 'swap', items, ii: 0, p: 0, q: 0, lean: 0, breaks: 0, grip: null, shines: 0, reeds: 0 });
  M.max = o.scoreless ? 0 : items.length * 40;
  M.item = () => M.items[M.ii];
  M.gap = () => Math.max(0, M.p - M.q);
  M.shining = () => M.gap() > PN.GAP;
  /** C: the grip of the hand (wide = a slow flat drag, fine = a short exact touch) */
  M.setGrip = (g) => { if (M.phase !== 'swap') return null; M.grip = g; return g; };
  /** the two thumbs' positions this frame (p: the old pulled south, q: the new pushed in), over dt seconds */
  M.move = (p, q, dt) => {
    if (M.phase !== 'swap') return null;
    const it = M.item(); if (it.grip && M.grip !== it.grip) { M.emit({ k: 'grip', want: it.grip }); return 'grip'; }
    const np = clamp(p, 0, 1), nq = clamp(Math.min(q, np + 0.02), 0, 1);   // (the new cannot pass the old: it pushes it)
    const vp = (np - M.p) / Math.max(dt, 1e-3), vq = (nq - M.q) / Math.max(dt, 1e-3);
    M.p = np; M.q = nq;
    if (lv >= 2 && it.k === 'row') { M.lean = clamp(M.lean + (vp - vq) * PN.K * dt * 4, -1, 1); M.lean -= M.lean * Math.min(1, PN.DECAY * dt); if (Math.abs(M.lean) > PN.LEAN && !M.tilting) { M.tilting = true; M.reeds++; M.emit({ k: 'reeds', lean: M.lean }); } if (Math.abs(M.lean) < PN.LEAN * 0.5) M.tilting = false; }
    if (M.gap() > PN.TEFACH) { M.breaks++; M.p = Math.max(M.q, M.p - PN.BACK); M.emit({ k: 'break' }); }
    else if (M.shining()) { if (!M.shine) { M.shine = true; M.shines++; M.emit({ k: 'shine' }); } } else M.shine = false;
    if (M.p >= 1 && M.q >= 1) {
      const pts = M.breaks === 0 ? 40 : M.breaks === 1 ? 20 : 10; M.add(pts, it.k);
      M.emit({ k: 'swapped', item: it.k, steam: it.k !== 'bazich' }); M.ii++; M.p = 0; M.q = 0; M.lean = 0; M.breaks = 0; M.grip = null;
      if (M.ii >= M.items.length) return M.finish();
      return 'next';
    }
    return 'ok';
  };
  M.out = () => ({ steam: true });
  return M;
}

/* ───────── ג מוסף שבת והשיר ───────── */
export const MS = Object.freeze({ PHRASE: 3.2, CATCH: 0.7, A: 2, B: 3 });   // (lane A reaches its peak after two phrases, lane B after three: they never peak together)
export const ORDER_DAY = Object.freeze(['tamid', 'musaf', 'bazichin', 'erev']);
export function makeMusafs(o = {}) {
  const lv = o.lv | 0 || 1, perek = o.perek | 0;
  const M = base(o, { phase: 'lanes', t: 0, perek, lanes: [{ k: 'dam', at: MS.A * MS.PHRASE, waitFrom: null, done: false, auto: false }, { k: 'evarim', at: MS.B * MS.PHRASE, waitFrom: null, done: false, auto: lv === 1 }], voices: 1, order: [], burned: 0 });
  M.max = o.scoreless ? 0 : (lv === 1 ? 40 : 80) + (lv === 3 ? 80 : 0);
  /** where lane i is (0..1 to its peak) */
  M.prog = (i) => clamp(M.t / M.lanes[i].at, 0, 1);
  M.waiting = (i) => M.lanes[i].waitFrom != null && !M.lanes[i].done;
  /** the three channels' "soon" for lane i (0..1, rises in the last phrase before its peak) */
  M.soon = (i) => { const L = M.lanes[i]; if (L.done) return 0; return clamp(1 - (L.at - M.t) / MS.PHRASE, 0, 1); };
  M.time = (dt) => {
    if (M.phase !== 'lanes') return;
    M.t += dt;
    M.lanes.forEach((L, i) => { if (!L.done && L.waitFrom == null && M.t >= L.at) { L.waitFrom = M.t; M.emit({ k: 'peak', i, lane: L.k }); if (L.auto) { L.done = true; M.emit({ k: 'helper', i }); } } });
    if (M.lanes.every((L) => L.done)) { if (lv === 3) { M.phase = 'order'; M.emit({ k: 'order' }); } else M.finish(); }
  };
  /** the child's tap on lane i */
  M.tap = (i) => {
    if (M.phase !== 'lanes') return null; const L = M.lanes[i]; if (!L || L.done || L.auto) return null;
    if (L.waitFrom == null && L.at - M.t < 0.6) L.waitFrom = M.t;   /* (bodkim 18: the vessel is up already to the eye: a tap then is a good tap) */
    if (L.waitFrom == null) { M.emit({ k: 'early', i }); return 'early'; }   // (no penalty: the lane is not there yet)
    const late = M.t - L.waitFrom; L.done = true;
    if (late <= MS.CATCH) { M.voices++; M.add(40, L.k); M.emit({ k: 'voice', i, n: M.voices }); } else { M.add(20, L.k); M.emit({ k: 'late', i }); }
    if (M.lanes.every((Q) => Q.done)) { if (lv === 3) { M.phase = 'order'; M.emit({ k: 'order' }); } else M.finish(); }
    return 'ok';
  };
  /** C: the order of the day's service, one tile at a time */
  M.put = (k) => {
    if (M.phase !== 'order') return null;
    const want = ORDER_DAY[M.order.length];
    if (k !== want) { M.wrongOrder = (M.wrongOrder | 0) + 1; M.emit({ k: 'bounce', tile: k }); return 'wrong'; }
    M.order.push(k); M.emit({ k: 'tile', tile: k });
    if (M.order.length >= ORDER_DAY.length) { M.add(!M.wrongOrder ? 40 : M.wrongOrder <= 1 ? 20 : 10, 'order'); M.phase = 'bazich'; M.emit({ k: 'bazichim' }); }
    return 'ok';
  };
  M.burn = () => { if (M.phase !== 'bazich') return null; M.burned++; M.emit({ k: 'smoke', n: M.burned }); if (M.burned >= 2) { M.add(40, 'bazichin'); return M.finish(); } return 'ok'; };
  M.out = () => ({ voices: M.voices });
  return M;
}

/* ───────── ד שש התקיעות ───────── */
export const TK = Object.freeze({ HOLD: 1.2, ZONE: 0.68, HARD: 0.55, HARD_T: 0.18, STEADY: 0.9, TORN: 0.45, AIM: 0.26, BEAT_CV: 0.25 });
export const AIMS = Object.freeze({ fields: -0.6, market: 0, houses: 0.6 });
export function blastsOf(lv) { const three = [{ k: 'long', to: 'fields' }, { k: 'long', to: 'market' }, { k: 'long', to: 'houses' }]; return lv === 1 ? three : [...three, { k: 'long', to: null }, { k: 'teruah', to: null }, { k: 'long', to: null }]; }
export function makeTekiot(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const blasts = blastsOf(lv), wind = lv === 3 ? (n % 2 ? 0.22 : -0.22) : 0;
  const M = base(o, { phase: 'blow', blasts, bi: 0, s: 0, held: 0, tOn: 0, peakEarly: 0, aim: 0, wind, ring: 0, taps: [], tries: 0, reached: [] });
  M.max = o.scoreless ? 0 : blasts.length * 40;
  M.blast = () => M.blasts[M.bi];
  M.target = () => { const b = M.blast(); return b && b.to ? AIMS[b.to] - wind : null; };
  M.setAim = (a) => { M.aim = clamp(a, -1, 1); return M.aim; };
  /** the right thumb's strength s (0..1) while pressed, over dt — the ring grows with the hold in the zone */
  M.blow = (s, dt) => {
    if (M.phase !== 'blow' || !M.blast() || M.blast().k !== 'long') return null;
    s = clamp(s, 0, 1); M.tOn += dt;
    if (M.tOn <= TK.HARD_T) M.peakEarly = Math.max(M.peakEarly, s);
    if (s >= TK.ZONE && Math.abs(s - M.s) / Math.max(dt, 1e-3) < TK.STEADY * 6) M.held += dt;
    M.s = s; M.ring = clamp(M.held / TK.HOLD, 0, 1);
    return M.ring;
  };
  /** the thumb leaves: the blast is judged as the ring shows it */
  M.lift = () => {
    if (M.phase !== 'blow' || !M.blast() || M.blast().k !== 'long') return null;
    const cracked = M.peakEarly > TK.HARD, torn = M.s > TK.TORN, short = M.held < TK.HOLD, t = M.target();
    const off = t != null && Math.abs(M.aim - t) > TK.AIM;
    const r = { cracked, torn, short, off };
    M.s = 0; M.tOn = 0; M.peakEarly = 0; const held = M.held; M.held = 0; M.ring = 0;
    if (short) { M.tries++; M.emit({ k: 'short', held }); return 'short'; }   // (the ring broke over the roofs: blow again, no penalty)
    if (off) { M.tries++; M.emit({ k: 'off' }); return 'off'; }               // (it went to the wrong part of the city: again)
    const pts = cracked || torn ? 20 : M.tries > 1 ? 20 : 40; M.add(pts, 'blast');
    M.emit({ k: 'reach', to: M.blast().to, cracked, torn, i: M.bi }); M.reached.push(M.blast().to || 'all'); M.tries = 0;
    return M.nextBlast(r);
  };
  /** the teruah: short taps (seconds of each tap) */
  M.tap = (t) => {
    if (M.phase !== 'blow' || !M.blast() || M.blast().k !== 'teruah') return null;
    M.taps.push(t); M.emit({ k: 'tap', n: M.taps.length });
    if (M.taps.length >= 9) {
      const d = M.taps.slice(1).map((x, i) => x - M.taps[i]), mean = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / d.length);
      const even = mean > 0 && sd / mean <= TK.BEAT_CV; M.add(even ? 40 : 20, 'teruah'); M.emit({ k: 'teruah', even }); M.taps = [];
      return M.nextBlast();
    }
    return 'ok';
  };
  M.nextBlast = () => { M.bi++; if (M.bi === 3 && M.blasts.length > 3) M.emit({ k: 'fish' }); if (M.bi >= M.blasts.length) return M.finish(); return 'next'; };
  M.out = () => ({ city: true });
  return M;
}

/* ───────── ה חלוקת הלחם ───────── */
export const CH = Object.freeze({ VSAFE: 0.9, WK: 1.3, CALM: 0.9, STEADY: 3, SLIP: 1 });
/** the board's situation → how many each group gets (Sukkah 5:7–8) */
export function divisionOf(lv) {
  if (lv === 1) return { sit: 'regular', groups: [{ k: 'in', side: 'north', want: 6 }, { k: 'out', side: 'south', want: 6 }] };
  if (lv === 2) return { sit: 'regel', groups: [{ k: 'm1', side: 'north', want: 3 }, { k: 'm2', side: 'north', want: 3 }, { k: 'm3', side: 'south', want: 3 }, { k: 'm4', side: 'south', want: 3 }] };
  return { sit: 'gap', groups: [{ k: 'fixed', side: 'north', want: 10 }, { k: 'late', side: 'south', want: 2 }] };
}
export function makeChaluka(o = {}) {
  const lv = o.lv | 0 || 1;
  const div = divisionOf(lv);
  const M = base(o, { phase: 'carry', sit: div.sit, groups: div.groups.map((g) => ({ ...g, got: 0 })), table: 12, hand: 0, wob: 0, slips: 0, wrong: 0 });
  M.max = o.scoreless ? 0 : 80;
  /** pick two loaves (or the last one) from the table */
  M.pick = () => { if (M.phase !== 'carry' || M.hand || !M.table) return null; M.hand = Math.min(2, M.table); M.table -= M.hand; M.wob = 0; M.emit({ k: 'pick', n: M.hand }); return M.hand; };
  /** the walk: v = the finger's speed (screen widths a second), turn = a sharp turn (0..1), steady = the other thumb on top */
  M.walk = (v, turn, steady, dt) => {
    if (M.phase !== 'carry' || !M.hand) return null;
    const push = Math.max(0, v - CH.VSAFE) * CH.WK + turn * 1.5;
    M.wob = Math.max(0, M.wob + push * dt - M.wob * (steady ? CH.STEADY : CH.CALM) * dt);
    if (M.wob >= CH.SLIP) { M.slips++; M.table += M.hand; M.hand = 0; M.wob = 0; M.emit({ k: 'slip' }); return 'slip'; }
    return M.wob;
  };
  /** put the loaves in group i's hands — a full group or the wrong side: nobody holds out hands */
  M.put = (i) => {
    if (M.phase !== 'carry' || !M.hand) return null; const g = M.groups[i]; if (!g) return null;
    if (g.got >= g.want) { M.wrong++; M.emit({ k: 'noHands', i }); return 'noHands'; }
    const n = Math.min(M.hand, g.want - g.got); g.got += n; M.hand -= n; M.emit({ k: 'given', i, n, got: g.got, left: M.hand }); if (!M.hand) M.wob = 0;   // (a group that needs one takes one; the other stays in hand)
    if (M.groups.every((q) => q.got >= q.want)) { M.add(M.wrong === 0 ? 40 : M.wrong <= 1 ? 20 : 10, 'division'); M.add(M.slips === 0 ? 40 : M.slips <= 1 ? 20 : 10, 'pile'); M.phase = 'keys'; M.emit({ k: 'keys' }); }
    return 'ok';
  };
  /** the keys [מח] and the blessing: one gesture, then the end */
  M.keys = () => { if (M.phase !== 'keys') return null; M.emit({ k: 'blessing' }); return M.finish(); };
  M.out = () => ({ sit: M.sit });
  return M;
}
