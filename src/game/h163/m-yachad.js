/* ── build 163 ── h163/m-yachad.js — Phase B wave 7 = together without a server (spec docs/specs/shlav-b-he.md v4.4 §9, §13.1 item 7;
 * the wave's detail docs/brainstorm/shlav-b-gal-7/01 + 04 + 06 + 07, the later wins; tools 9.0–9.7, both "מוכן לקוד: כן"). Pure.
 * THE PARTNER: every together minigame has two sides. side 0 = this child; side 1 = the partner — עוזר ההר (his own fixed tempo, by
 * the style the child chose: מדויק / זריז / רגוע — character, not difficulty) or a friend on the same phone (the other half of the
 * screen, his own thumb). The models never know a third way: a bundle only fills what a side has prepared.
 * No randomness: every layout comes from the visit number n.
 *  · makeMadaf — the handoff shelf (§א): prepare what you hand over (the material is the interface: what you put is what the partner
 *    gets), then hand it: A on the shelf; B "יד ליד" (a hand that comes out to one of three places on its own rhythm, a generous
 *    catch window: both hands on the thing for a moment); C a chain of three handoffs without the shelf (Pesachim 5:6 ✓: "מקבל את
 *    המלא ומחזיר את הריקן").
 *  · makeKnafayim — the great gate's two leaves, one each (§ה; Tamid 3:7–8 ✓): the creak is the measure of being apart.
 *  · makeChelki — split information (§ד): station 16 "new to the ketoret" with half the clues each; three fixed questions.
 *  · makeMafteach — "שבעת המפתחות" (§ח; Middot 1:9 ✓; Tosefta Shekalim 2:15 ✓ the principle; the three rings [מח]): lift the slab
 *    together, put the rings in the day's order (Rambam Temidin 6:3–4 ✓: the blood, five lamps, the ketoret, two lamps; Abba Shaul
 *    Yoma 33a is the other view), turn each to what happened in YOUR shift.
 *  · makeMaftechot — "מסע המפתחות" (§ט; Berachot 12a ✓ the blessing; the keys' handing at the change [מח]): catch the ring, hang your
 *    plaque, hang the ring on the chain. */
import { base, clamp, by } from '../h161/m-common.js';

/** the partner's tempo by the style the child chose (character, not difficulty): the period of one reach, seconds */
export const STYLE = Object.freeze({ diyuk: { name: 'מדויק ושקט', P: 2.6, push: 0.55 }, zariz: { name: 'זריז', P: 1.9, push: 0.75 }, ragua: { name: 'רגוע ומנוסה', P: 3.2, push: 0.45 } });
export const styleOf = (s) => STYLE[s] || STYLE.diyuk;
/** the meeting: three places across the meeting strip (fractions 0..1), the radius of "both hands on it", the overlap it needs */
export const MEET = Object.freeze({ SPOTS: [0.22, 0.5, 0.78], R: 0.11, HOLD: 0.22, OPEN: 0.42, WIN: 0.95 });

/* ───────── א. מדף המסירה ───────── */
/** what each shelf holds, and how it is prepared:
 *  etzim  — pick the good logs (Middot 2:5 ✓: a log with a worm is not for the altar; Tamid 2:3 ✓: no olive or vine wood) onto 3 places
 *  evarim — the parts in the order of the bearers (Tamid 4:3 ✓: the head and the right leg, the two forelegs, the tail and the left leg,
 *           the chest and the neck, the two flanks, the innards)
 *  mizrak — fill: the bowl under the stream; full to the rim and not over (the material shows the level; no gauge)
 *  machta — fill: the coals in the pan, a heap level with its lip (Tamid 5:5 ✓ the pan; the amount [מח]) */
export const SHELF = Object.freeze({
  etzim: { name: 'מדף העצים', give: 'גזרי העצים', from: 'לשכת העצים', to: 'המערכה' },
  evarim: { name: 'מדף האברים', give: 'האברים', from: 'שולחנות השיש', to: 'הכבש' },
  mizrak: { name: 'מדף המזרק', give: 'המזרק', from: 'המקבל', to: 'הזורק' },
  machta: { name: 'מדף המחתה', give: 'המחתה', from: 'החותה', to: 'המקטיר' },
});
export const PARTS = Object.freeze(['rosh', 'yadayim', 'oketz', 'chaze', 'dfanot', 'kravayim']);
export const PART_NAME = Object.freeze({ rosh: 'הראש והרגל', yadayim: 'שתי הידיים', oketz: 'העוקץ והרגל', chaze: 'החזה והגרה', dfanot: 'שתי הדפנות', kravayim: 'הקרביים' });
/** the pile of logs for visit n: six, three good (dry, straight, clean); the bad: wet / a worm / vine wood */
export function pileOf(n) {
  const kinds = ['good', 'wet', 'good', 'worm', 'good', 'gefen'];
  const r = (n | 0) % 6; return kinds.map((_, i) => ({ id: i, q: kinds[(i + r) % 6] }));
}
/** the partner's reach pattern: which of the three spots, visit by visit and catch by catch */
export const spotOf = (n, j) => [1, 0, 2, 2, 1, 0, 0, 2, 1][((n | 0) * 2 + j) % 9];

export function makeMadaf(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, kind = SHELF[o.kind] ? o.kind : 'etzim', friend = !!o.friend, P = styleOf(o.style).P;
  const prepKind = kind === 'etzim' ? 'pick' : kind === 'evarim' ? 'order' : 'fill';
  const meets = lv === 1 ? 0 : lv === 2 ? 3 : 5;
  const M = base(o, {
    kind, friend, prepKind, phase: 'prep',
    pile: prepKind === 'pick' ? pileOf(n) : [], shelf: [], bad: 0,              // (pick: the logs on the shelf; a bad one comes back)
    parts: prepKind === 'order' ? PARTS.slice() : [], placed: [], wrong: 0,      // (order)
    level: 0, filling: false, spilt: false, stream: 1,                           // (fill: 0..1.15, 1 = the rim)
    given: o.given || null,                                                       // (a bundle: what a friend prepared — the prep is done)
    meets, j: 0, tp: 0, hand: null, mine: null, over: 0, miss: 0, firstTry: 0, caught: [], taken: 0, waitT: 0,
  });
  M.max = 40 + 40;
  if (M.given) { M.phase = 'hand0'; M.add(40, 'given'); }
  /* the preparing */
  M.pick = (id) => {
    if (M.phase !== 'prep' || prepKind !== 'pick') return null;
    const L = M.pile.find((x) => x.id === id && !x.on); if (!L) return null;
    L.on = true; M.shelf.push(id);
    if (L.q !== 'good') { M.bad++; M.light = (M.light | 0) + 1; M.emit({ k: 'bad', id, q: L.q }); return 'bad'; }
    M.emit({ k: 'put', id });
    if (M.shelf.filter((i) => M.pile[i].q === 'good').length >= 3) M.prepped();
    return 'ok';
  };
  /** the partner looks at a bad log and hands it back (what you put is what he gets): it goes back to the pile, aside */
  M.back = (id) => { const i = M.shelf.indexOf(id); if (i < 0) return null; M.shelf.splice(i, 1); M.pile[id].on = false; M.pile[id].aside = true; M.emit({ k: 'back', id }); return 'back'; };
  M.place = (p) => {
    if (M.phase !== 'prep' || prepKind !== 'order') return null;
    const want = M.parts[M.placed.length];
    if (p !== want) { M.wrong++; M.emit({ k: 'wrong', p, want }); return 'wrong'; }
    M.placed.push(p); M.emit({ k: 'put', p, i: M.placed.length - 1 });
    if (M.placed.length >= M.parts.length) M.prepped();
    return 'ok';
  };
  M.fill = (on) => { if (M.phase !== 'prep' || prepKind !== 'fill') return null; if (on && !M.filling) M.emit({ k: 'pour' }); M.filling = !!on; if (!on && M.level > 0.05) M.prepped(); return M.filling; };
  M.prepped = () => {
    if (M.phase !== 'prep') return;
    let k = 40;
    if (prepKind === 'pick') k = by(M.bad, 1);
    else if (prepKind === 'order') k = by(M.wrong, 2);
    else { const d = Math.abs(1 - M.level); k = M.spilt ? 20 : d <= 0.06 ? 40 : d <= 0.15 ? 20 : 10; }
    M.add(k, 'prep'); M.emit({ k: 'ready' });
    M.phase = lv === 1 ? 'shelf' : 'hand0'; M.tp = 0;
    if (lv === 1) M.emit({ k: 'onShelf' });
  };
  M.quality = () => (prepKind === 'fill' ? clamp(M.level, 0, 1) : prepKind === 'pick' ? M.shelf.filter((i) => M.pile[i].q === 'good').length / 3 : 1);
  /* the handing */
  /** where the partner's hand is: { s: spot fraction, open: 0..1, out: 0..1 } (the helper's own rhythm) or the friend's thumb */
  M.partner = () => M.hand;
  /** the friend's own hand (friend mode): its place along the strip (0..1) and whether it is held out */
  M.friendHand = (s, held) => { if (!friend) return; M.hand = held ? { s: clamp(s, 0, 1), open: 1, out: 1 } : null; };
  /** this child's hand with the thing (null = not holding it) */
  M.hold = (s) => { M.mine = s == null ? null : clamp(s, 0, 1); };
  M.chainSide = () => (M.j % 2 === 0 ? 'take' : 'give');   // (C: catch from the one before, give to the one after)
  M.time = (dt) => {
    if (M.phase === 'prep' && prepKind === 'fill') {
      if (M.filling) { M.stream = 0.6 + 0.4 * Math.abs(Math.sin(M.level * 7 + n)); M.level += dt * 0.34 * M.stream; if (M.level > 1.04 && !M.spilt) { M.spilt = true; M.light = (M.light | 0) + 1; M.emit({ k: 'spill' }); } if (M.level > 1.15) { M.level = 1.15; M.filling = false; M.prepped(); } }
      return;
    }
    if (M.phase === 'shelf') {   // (A: the partner comes and takes, one by one)
      M.waitT += dt; if (M.waitT > P * 0.7) { M.waitT = 0; M.taken++; M.emit({ k: 'taken', i: M.taken }); if (M.taken >= (prepKind === 'pick' ? 3 : prepKind === 'order' ? 2 : 1)) { M.add(40, 'shelf'); M.emit({ k: 'handed', n: M.taken }); M.finish(); } }
      return;
    }
    if (M.phase !== 'hand0') return;
    M.tp += dt;
    if (!friend) {   // the helper's hand: out (0 … OPEN·P), open for WIN seconds, back in
      const t = M.tp % (P + MEET.WIN), s = MEET.SPOTS[spotOf(n, M.j)];
      const out = clamp(t / (MEET.OPEN * P), 0, 1), open = t >= MEET.OPEN * P && t < MEET.OPEN * P + MEET.WIN ? 1 : 0;
      const was = M.hand && M.hand.open;
      M.hand = { s, out, open };
      if (was && !open && !M._got) { if (M._tried) { M.miss++; M.emit({ k: 'miss', j: M.j }); } M._tried = false; }
      if (!was && open) M._got = false;
    }
    const H = M.hand;
    if (H && H.open && M.mine != null && Math.abs(M.mine - H.s) <= MEET.R) { M._tried = true; M.over += dt; if (M.over >= MEET.HOLD) M.catch(); }
    else if (M.mine != null && H && H.open) { M._tried = true; M.over = Math.max(0, M.over - dt); }
    else M.over = Math.max(0, M.over - dt * 2);
  };
  M.catch = () => {
    M.over = 0; M._got = true;
    const first = !M._missJ || M._missJ !== M.j + 1;
    M.caught.push(M.j); M.emit({ k: 'catch', j: M.j, side: lv === 3 ? M.chainSide() : 'give' });
    M.j++; M.tp = 0; M.mine = null; if (!friend) M.hand = null;
    if (M.j >= M.meets) { M.add(by(M.miss, 2), 'hand'); M.emit({ k: 'handed', n: M.j, yad: M.j }); M.finish(); }
    return first;
  };
  M.item = () => (prepKind === 'pick' ? { shelf: kind, logs: M.shelf.filter((i) => M.pile[i].q === 'good').slice(0, 3).map((i) => M.pile[i].q) } : prepKind === 'order' ? { shelf: kind, parts: PARTS.slice() } : { shelf: kind, level: Math.round(clamp(M.level, 0, 1.15) * 100) / 100 });
  M.out = () => ({ item: M.item(), kind, q: M.quality(), yad: M.caught.length, miss: M.miss, prep: prepKind, shelf: prepKind === 'pick' ? M.shelf.filter((i) => M.pile[i].q === 'good').slice(0, 3) : prepKind === 'order' ? M.placed.slice() : [Math.round(M.level * 100) / 100] });
  return M;
}

/* ───────── ה. כנפי השער הגדול ───────── */
/** the leaf's feel: the thumb sets the leaf's speed (VMAX at full push, reached with LAG), a released leaf stops within ~FR; a gap over
 *  APART creaks; faster than SLAM at the wall slams (round 2: the speed follows the thumb — no runaway acceleration) */
export const KN = Object.freeze({ VMAX: 0.6, LAG: 3, FR: 1.6, APART: 0.16, SLAM: 0.5, MEET: 0.35, LEAD: 0.07 });
export function makeKnafayim(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, friend = !!o.friend, st = styleOf(o.style);
  // the weights: A both light; B the same; C the partner's leaf lighter, yours heavier (each leaf its own feel)
  const W = lv === 3 ? [0.8, 1.35] : [1, 1];
  const M = base(o, { phase: 'gate', friend, a: [0, 0], v: [0, 0], at: [null, null], slam: [false, false], creaks: 0, apart: false, t: 0, pauseAt: lv >= 2 ? [0.35, 0.7].map((p, i) => clamp(p + ((n + i) % 3 - 1) * 0.06, 0.2, 0.85)) : [], paused: -1, warned: -1, ptime: 0, p: [0, 0] });
  M.max = 40 + 40;
  M.push = (i, s) => { if (M.phase !== 'gate' || M.at[i] != null) return null; M.p[i] = Math.max(M.p[i], clamp(s, 0, 1)); return M.p[i]; };
  /** the helper's own rhythm (side 1 when no friend): steady pushes, and at B–C two short rests where the leaf stops — match him */
  M.helper = (dt) => {
    if (friend || M.at[1] != null) return;
    const a = M.a[1];
    const wi = M.pauseAt.findIndex((p, j) => j > M.warned && a >= p - KN.LEAD);
    if (wi >= 0) { M.warned = wi; M.emit({ k: 'rest', i: wi }); }   // (he says it a moment before he stops)
    const pi = M.pauseAt.findIndex((p, j) => j > M.paused && a >= p);
    if (pi >= 0) { M.paused = pi; M.ptime = 1.1 * (st.P / 2.6); }
    if (M.ptime > 0) { M.ptime -= dt; return; }
    M.push(1, st.push);
  };
  M.time = (dt) => {
    if (M.phase !== 'gate') return;
    M.t += dt; M.helper(dt);
    for (let i = 0; i < 2; i++) {
      if (M.at[i] != null) continue;
      if (M.p[i] > 0) M.v[i] += ((M.p[i] * KN.VMAX) / W[i] - M.v[i]) * Math.min(1, dt * KN.LAG); else M.v[i] = Math.max(0, M.v[i] - KN.FR * dt);
      M.p[i] = 0;
      M.a[i] += M.v[i] * dt;
      if (M.a[i] >= 1) { M.a[i] = 1; M.at[i] = M.t; M.slam[i] = M.v[i] > KN.SLAM; if (M.slam[i]) M.light = (M.light | 0) + 1; M.emit({ k: 'wall', i, slam: M.slam[i] }); M.v[i] = 0; }
    }
    const moving = M.v[0] > 0.02 || M.v[1] > 0.02, gap = Math.abs(M.a[0] - M.a[1]);
    if (!M.apart && moving && gap > KN.APART) { M.apart = true; M.creaks++; M.emit({ k: 'creak', gap }); }
    if (M.apart && gap < KN.APART * 0.6) { M.apart = false; M.emit({ k: 'together' }); }
    if (M.at[0] != null && M.at[1] != null) {
      const slam = M.slam.some(Boolean), one = Math.abs(M.at[0] - M.at[1]) <= KN.MEET && !slam && M.creaks === 0;
      M.one = one;
      M.add(slam ? 20 : 40, 'gate'); M.add(by(M.creaks, 2), 'together');
      M.emit({ k: 'voice', one, creaks: M.creaks }); M.finish();
    }
  };
  /** the hinge's pitch for the sound: the gap between the leaves (0 = one clean voice) */
  M.gap = () => Math.abs(M.a[0] - M.a[1]);
  M.out = () => ({ one: !!M.one, creaks: M.creaks, smooth: M.creaks === 0 });
  return M;
}

/* ───────── ד. מידע חלקי: חדשים לקטורת בשניים ───────── */
export const SIGNS = Object.freeze(['🔵', '🟢', '🟠']);
export const TODAY = Object.freeze(['deshen', 'maaracha', 'dam', 'nerot']);
export const TODAY_IC = Object.freeze({ deshen: '🪣', maaracha: '🔥', dam: '🏺', nerot: '🕎' });
/** the three fixed questions (§ד nusach 2): what did you see (a station today), which order (places), which sign */
export const ASK = Object.freeze({ saw: { ic: '👁', name: 'מה ראית?' }, order: { ic: '⋯', name: 'מה הסדר?' }, sign: { ic: '🔖', name: 'איזה סימן?' } });
/** a puzzle for visit n at level lv: N kohanim in a circle, exactly one never won the ketoret; every other one is ruled out by a clue;
 *  the clues are split so that neither side alone can finish (checked). Level C adds the decoy: "he held the machta" — the machta is
 *  not the ketoret (two different lots, Tamid 5:4–5 ✓), so it rules out nobody. */
export function chelkiOf(lv, n) {
  const N = lv === 1 ? 6 : 8, a = ((n | 0) * 5 + 3 + (lv - 1) * 3) % N;   /* (bodkim 21: the same place won in every level) */
  const K = Array.from({ length: N }, (_, i) => ({ i, sign: (i + (n | 0) + lv - 1) % 3, today: TODAY[(i * 3 + (n | 0) + (lv - 1) * 2) % 4] }));
  const ans = K[a], clues = [];
  const s0 = [0, 1, 2].find((s) => s !== ans.sign && K.some((k) => k.sign === s));
  clues.push({ t: 'sign', v: s0 });
  const t0 = TODAY.find((t) => t !== ans.today && K.some((k) => k.today === t && k.sign !== s0));
  if (t0) clues.push({ t: 'saw', v: t0 });
  const out = (k) => clues.some((c) => (c.t === 'sign' && k.sign === c.v) || (c.t === 'saw' && k.today === c.v) || (c.t === 'order' && k.i === c.v));
  for (const k of K) if (k.i !== a && !out(k)) clues.push({ t: 'order', v: k.i });
  if (lv >= 2) clues.push({ t: 'saw', v: TODAY.find((t) => t !== ans.today && t !== t0) || TODAY[0], extra: true });   // (B: one that adds nothing new)
  if (lv === 3) clues.push({ t: 'machta', v: a });                                                                  // (C: the decoy is about the answer himself)
  // split: alternate; then move one from a side that could finish alone
  const mine = [], theirs = [];
  clues.forEach((c, i) => (i % 2 ? theirs : mine).push(c));
  const solves = (side) => K.filter((k) => !side.some((c) => (c.t === 'sign' && k.sign === c.v) || (c.t === 'saw' && k.today === c.v) || (c.t === 'order' && k.i === c.v))).length === 1;
  if (solves(mine)) theirs.push(mine.splice(mine.findIndex((c) => c.t !== 'machta'), 1)[0]);
  if (solves(theirs)) mine.push(theirs.splice(theirs.findIndex((c) => c.t !== 'machta'), 1)[0]);
  return { N, a, K, mine, theirs };
}
export function makeChelki(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, friend = !!o.friend;
  const Z = chelkiOf(lv, n);
  const M = base(o, { phase: 'clues', friend, ...Z, crossed: [], errs: 0, asked: [], shrugs: 0, shown: Z.mine.slice(), got: [] });
  M.max = 40 + 40;
  /** ask the partner one of the three questions: he answers with the first clue of that kind he holds that is not out yet */
  M.ask = (q) => {
    if (M.phase !== 'clues') return null;
    M.asked.push(q);
    const kind = q === 'sign' ? ['sign'] : q === 'saw' ? ['saw', 'machta'] : ['order'];
    const c = M.theirs.find((x) => kind.includes(x.t) && !M.got.includes(x));
    if (!c) { M.shrugs++; M.emit({ k: 'shrug', q }); return 'shrug'; }
    M.got.push(c); M.emit({ k: 'told', q, c }); return c;
  };
  M.known = () => [...M.mine, ...M.got];
  M.cross = (i) => {
    if (M.phase !== 'clues' || M.crossed.includes(i)) return null;
    if (i === M.a) { M.errs++; M.light = (M.light | 0) + 1; M.emit({ k: 'wrong', i }); return 'wrong'; }   // (the new one bounces back)
    M.crossed.push(i); M.emit({ k: 'cross', i });
    // (rule 67 r2, ChatGPT: one left = he is known for sure — no lot is cast where there is nobody to choose between)
    if (M.crossed.length >= M.N - 1) { M.add(by(M.errs, 1), 'cross'); M.emit({ k: 'one', i: M.a }); M.add(M.shrugs <= 2 ? 40 : 20, 'asks'); M.emit({ k: 'won', i: M.a }); M.finish(); }
    return 'ok';
  };
  M.lot = () => { if (M.phase !== 'lot') return null; M.add(M.shrugs <= 2 ? 40 : 20, 'asks'); M.emit({ k: 'won', i: M.a }); M.finish(); return 'won'; };
  M.out = () => ({ winner: 'k' + M.a, errs: M.errs, asks: M.asked.length });
  return M;
}

/* ───────── ח. שבעת המפתחות ───────── */
/** the rings in the day's order (Rambam Temidin 6:3–4 ✓); level C adds the blood first */
export const RINGS = Object.freeze({ dam: { ic: '🏺', name: 'זריקת דם התמיד' }, five: { ic: '🕎', name: 'הטבת חמש הנרות' }, ketoret: { ic: '💨', name: 'הקטורת' }, two: { ic: '🕯', name: 'הטבת שתי הנרות' } });
export const ORDER = Object.freeze(['dam', 'five', 'ketoret', 'two']);
/** (bodkim 21) the other opinion, Abba Shaul as Abaye set it out (Yoma 33a) and as the prayer book says it: an order with a source is not called a mistake */
export const ORDER2 = Object.freeze(['five', 'dam', 'two', 'ketoret']);
/** each ring's symbols [מח]: what can have happened in a shift */
export const SYMS = Object.freeze({ dam: ['🥣', '🏺', '⚱'], five: ['0', '1', '2', '3', '4', '5'], ketoret: ['⬆', '↗', '〰'], two: ['🔥', '💨'] });
/** the symbols this shift produced (from the shift's results; a station עוזר ההר did gives his — always the same, he tells it) */
export function symsOf(sh = {}) {
  return { dam: SYMS.dam[(sh.mizrak | 0) % 3], five: String(clamp(sh.five == null ? 3 : sh.five | 0, 0, 5)), ketoret: sh.column == null ? '⬆' : sh.column ? '⬆' : '↗', two: sh.west === false ? '💨' : '🔥' };
}
export function makeMafteach(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, friend = !!o.friend;
  const rings = lv === 3 ? ORDER.slice() : ORDER.slice(1);
  const rings2 = ORDER2.filter((r) => rings.includes(r)), truth = o.syms || symsOf();
  // who holds which symbol: A all mine; B one ring the partner holds; C two (one each way — the partner tells one, the book one)
  const theirs = lv === 1 ? [] : lv === 2 ? [rings[(n | 0) % rings.length]] : [rings[(n | 0) % rings.length], rings[((n | 0) + 2) % rings.length]];
  const M = base(o, { phase: 'lift', friend, rings, truth, theirs, told: [], lift: 0, drops: 0, slots: rings.map(() => null), errs: 0, sym: Object.fromEntries(rings.map((r) => [r, 0])), symErr: 0 });
  M.max = 40 + 40 + 40;
  /** the slab: both handles held together for a second lifts it (a let-go halfway lowers it a little) */
  M.holdLift = (both, dt) => {
    if (M.phase !== 'lift') return;
    if (both) { M.lift = clamp(M.lift + dt / 1.0, 0, 1); if (M.lift >= 1) { M.add(M.drops <= 2 ? 40 : 20, 'lift'); M.phase = 'order'; M.emit({ k: 'chain' }); } }
    else if (M.lift > 0) { if (!M._down) { M._down = true; M.drops++; M.emit({ k: 'sink' }); } M.lift = clamp(M.lift - dt * 0.6, 0, 1); }
    if (both) M._down = false;
  };
  /** put ring r into slot i: the slots fill left to right in the day's order */
  M.put = (r, i) => {
    if (M.phase !== 'order' || M.slots[i] != null || M.slots.includes(r)) return null;
    const next = M.slots.slice(); next[i] = r; const fits = (O) => next.every((q, j) => q == null || q === O[j]);
    if (!fits(rings) && !fits(rings2)) { M.errs++; M.emit({ k: 'clack', r, i }); return 'wrong'; }
    M.slots[i] = r; M.alt = !fits(rings); M.emit({ k: 'seat', r, i });
    if (M.slots.every(Boolean)) { M.add(by(M.errs, 1), 'order'); M.phase = 'turn'; M.emit({ k: 'turn' }); }
    return 'ok';
  };
  M.ask = (r) => { if (!theirs.includes(r) || M.told.includes(r)) return null; M.told.push(r); M.emit({ k: 'told', r, s: truth[r] }); return truth[r]; };
  M.knows = (r) => !theirs.includes(r) || M.told.includes(r);
  M.turnRing = (r) => { if (M.phase !== 'turn') return null; const L = SYMS[r]; M.sym[r] = (M.sym[r] + 1) % L.length; M.emit({ k: 'tick', r }); return L[M.sym[r]]; };
  /** try the lock: every wrong ring clicks back to its start */
  M.tryOpen = () => {
    if (M.phase !== 'turn') return null;
    const wrong = rings.filter((r) => SYMS[r][M.sym[r]] !== truth[r]);
    if (wrong.length) { M.symErr++; for (const r of wrong) M.sym[r] = 0; M.emit({ k: 'back', wrong }); return 'wrong'; }
    M.add(by(M.symErr, 1), 'open'); M.emit({ k: 'open' }); M.finish(); return 'open';
  };
  M.out = () => ({ opened: M.done, drops: M.drops, errs: M.errs + M.symErr });
  return M;
}

/* ───────── ט. מסע המפתחות ───────── */
export const PLATES_SHOWN = 5;
export function makeMaftechot(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, friend = !!o.friend, P = styleOf(o.style).P;
  const plates = (Array.isArray(o.plates) ? o.plates : []).slice(-12);
  const M = base(o, { phase: 'catch', friend, plates, mine: null, hand: null, tp: 0, over: 0, miss: 0, hook: null, hung: false, chainT: 0 });
  M.max = 40 + 40;
  M.hold = (s) => { M.mine = s == null ? null : clamp(s, 0, 1); };
  M.friendHand = (s, held) => { if (friend) M.hand = held ? { s: clamp(s, 0, 1), open: 1, out: 1 } : null; };
  const catchStep = (dt, spot, onCatch) => {
    M.tp += dt;
    if (!friend) {
      const t = M.tp % (P + MEET.WIN), open = t >= MEET.OPEN * P && t < MEET.OPEN * P + MEET.WIN ? 1 : 0, was = M.hand && M.hand.open;
      M.hand = { s: spot, out: clamp(t / (MEET.OPEN * P), 0, 1), open };
      if (was && !open && M._tried && !M._got) { M.miss++; M.emit({ k: 'miss' }); M._tried = false; }
      if (!was && open) M._got = false;
    }
    const H = M.hand;
    if (H && H.open && M.mine != null && Math.abs(M.mine - H.s) <= MEET.R) { M._tried = true; M.over += dt; if (M.over >= MEET.HOLD) { M.over = 0; M._got = true; onCatch(); } }
    else if (H && H.open && M.mine != null) M._tried = true;
  };
  M.time = (dt) => {
    if (M.phase === 'catch') catchStep(dt, MEET.SPOTS[spotOf(n, 0)], () => { M.add(by(M.miss, 2), 'catch'); M.miss = 0; M.phase = 'plaque'; M.mine = null; M.hand = null; M.tp = 0; M.emit({ k: 'caught' }); });
    else if (M.phase === 'chain') {
      // the chain sways (C) or hangs still (A–B): the hook's place along the strip
      M.chainT += dt; const s = lv === 3 ? 0.5 + 0.22 * Math.sin(M.chainT * (Math.PI * 2 / P)) : 0.5;
      M.hookAt = s;
      if (M.mine != null && Math.abs(M.mine - s) <= MEET.R) { M.over += dt; if (M.over >= MEET.HOLD) { M.add(M.miss <= 2 ? 40 : 20, 'chain'); M.emit({ k: 'hung' }); M.finish(); } }
      else M.over = Math.max(0, M.over - dt);
    }
  };
  /** hang your plaque on a free hook of the ring (any free one is right: it is yours) */
  M.plaque = (sym) => { if (M.phase !== 'plaque') return null; M.plates.push(sym); M.plates = M.plates.slice(-12); M.emit({ k: 'plaque', sym }); M.phase = 'bless'; return 'ok'; };
  M.blessed = () => { if (M.phase !== 'bless') return null; M.phase = 'chain'; M.emit({ k: 'bless' }); return 'ok'; };
  /** what the ring shows: the last five plaques and "and more" */
  M.shown = () => ({ list: M.plates.slice(-PLATES_SHOWN), more: Math.max(0, M.plates.length - PLATES_SHOWN) > 0 });
  M.out = () => ({ plates: M.plates.slice(), miss: M.miss });
  return M;
}
