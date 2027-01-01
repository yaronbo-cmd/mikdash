/* ── build 164 ── h164/m-moadim.js — five festivals of wave 8 (docs/brainstorm/shlav-b-gal-8: nusach 1 (01) §ג–ז + nusach 2 (04) +
 * round 3 (06), the later wins; build conditions 07 §5–9). Pure: no randomness, no clock (time comes in as dt / t arguments).
 * Scores 40/20/10 per graded part (m-common.js), never below zero; a mistake is a free retry of that move and a lower grade.
 * ── ג שבועות: שתי הלחם (Menachot 11:1 "שתי הלחם נילושות אחת אחת ונאפות אחת אחת"; 11:4 "ארכן שבעה ורחבן ארבעה, וקרנותיהן ארבע
 *    אצבעות"; 5:1 / 11:1 chametz "שאור בודה להן מתוכן ומחמצן"; 5:6 the waving on the two live lambs "מוליך ומביא, מעלה ומוריד";
 *    Lev 23:17). NO MOLD (the mold is the Panim's, Menachot 11:1): shaped by hand on a board of 7×4 tefachim, four horns pinched.
 *    The rising is ruled by the trough's distance from the oven's mouth (fast near, slow far); a buzz of bursting bubbles just before
 *    the collapse is a HINT, never a rescue. B: the second loaf is a copy of the first, judged by eye side by side (no number).
 *    C: the waving on the lambs — each lamb leans its back its own way; the thumb goes under the loaf's centre of gravity.
 * ── ד הביכורים (Bikkurim 3:2–8; the basket's order: Rambam Bikkurim 3:7 [ב] — barley at the bottom, wheat on it, olives, dates,
 *    pomegranates, figs on top of all, and the grape clusters around the outside; 3:8 "העשירים... בקלתות של כסף ושל זהב, והעניים
 *    בסלי נצרים של ערבה קלופה"; 3:9 adorning the first fruits [ב]). A tap per species puts it on the next layer (a soft click when
 *    right; the material says why not: a fig too early is crushed, grapes inside are pressed). Wicker or gold, and the child's own
 *    decoration (kept by the game from year to year, out()). B: the carrying protects the order; in the court the basket as it left
 *    is compared with the basket as it arrived. C: the reading by listen-and-repeat (3:7 "מקרין אותו"), the waving with the kohen as
 *    its own step (3:6: while on the shoulder "הגדתי היום"; at "ארמי אובד אבי" the basket comes down, "וכהן מניח ידו תחתיו ומניפו",
 *    then the rest of the reading, R. Yehuda as Rambam Bikkurim 3:12 [ב]; "ומניחו בצד המזבח").
 * ── ה ראש השנה: התקיעות (Rosh Hashana 3:3 "שופר... ושתי חצוצרות מן הצדדין; שופר מאריך וחצוצרות מקצרות, שמצות היום בשופר";
 *    3:4 on fasts "בשל זכרים כפופין ופיהן מצופה כסף, ושתי חצוצרות באמצע; שופר מקצר וחצוצרות מאריכות"; 4:9 "שלש של שלש שלש;
 *    שיעור תקיעה כשלש תרועות, שיעור תרועה כשלש יבבות"). Two voices: the RIGHT thumb = the middle instrument (lengthens), the LEFT =
 *    the two at the sides (shorten). Enter together, the sides end, the middle stays alone. The Mishna's order tekia–terua–tekia;
 *    shevarim (Rosh Hashana 34a) only in the rule book. B: the tekia's length by the terua's, with the hills' echo. C: three sets,
 *    the ratio heard once and kept by ear alone. On a public fast (feed164().taanit) the instruments swap places and roles.
 * ── ו יום הכיפורים: הייתי שם — four presences, NO score, NO failure, nothing the child does changes the outcome (Yoma 6:2 the
 *    bowing; 6:8 the darkiyot (tanna kamma), the calculation (R. Yehuda), the scarlet tongue (R. Yishmael) — the three views only in
 *    the rule book; 7:4 "ויום טוב היה עושה לאוהביו"). The divine name is never written nor heard.
 * ── ז סוכות: הערבות (Sukkah 4:5 "מוצא... מורביות של ערבה, וזוקפין אותן בצדי המזבח וראשיהן כפופין על גבי המזבח... בכל יום
 *    מקיפין את המזבח פעם אחת... ואותו היום מקיפין את המזבח שבע פעמים... יופי לך מזבח"; Sukkah 45a 11 amot "כדי שיהיו גוחות על
 *    המזבח אמה" [ב]; Rambam Lulav 7:22–23 [ב]). THE STANDING IS THE GAME: where you hold (the point laid on the altar's edge) and how
 *    far the base stands from the wall on the yesod; real statics decide after the release (base slips, head flops, stands upright,
 *    or rests bent an amah over the top) and a damped sway settles it. The carrying = the gate moment only. The circuit: no score;
 *    seven only on the seventh day. */
import { base, clamp } from '../h160/m-common.js';

const g3 = (e) => (e === 0 ? 40 : e <= 1 ? 20 : 10);

/* ───────── ג שתי הלחם ───────── */
export const SH = Object.freeze({ FAST: 0.24, SLOW: 0.03, START: 0.3, RIPE: 0.85, FIZZ: 0.97, FALL: 1.04, BL: 7, BW: 4, TOL: 0.5, HORN: 4, HTOL: 0.75, SAME: 0.08, NEAR: 0.18, CG: 0.25 });
/** how each lamb leans its back at each of the four movements (−1..1; deterministic): the loaf slides to the low side */
export const LEANS = Object.freeze([[0.5, -0.4], [-0.6, 0.3], [0.2, 0.7], [-0.45, -0.6]]);
export const WAVE4 = Object.freeze(['out', 'in', 'up', 'down']);
export function makeShtei(o = {}) {
  const lv = o.lv | 0 || 1, nl = lv === 1 ? 1 : 2;
  const M = base(o, { phase: 'rise', li: 0, h: SH.START, fizzed: false, riseErr: 0, len: 0, wid: 0, horns: [null, null, null, null], shapeErr: 0, loaves: [], sup: [null, null], step: 0, waveErr: 0 });
  M.max = o.scoreless ? 0 : nl * 80 + (lv >= 2 ? 40 : 0) + (lv === 3 ? 40 : 0);
  /** the dough rises by the trough's distance from the oven's mouth (0 = at the mouth, 1 = far by the wall) */
  M.rise = (dist, dt) => {
    if (M.phase !== 'rise') return null;
    const d = clamp(dist, 0, 1); M.h += (SH.FAST * (1 - d) + SH.SLOW * d) * dt;
    if (M.h >= SH.FIZZ && !M.fizzed) { M.fizzed = true; M.emit({ k: 'fizz' }); }   // (the bubbles burst: a hint, not a rescue)
    if (M.h >= SH.FALL) { M.riseErr++; M.h = SH.START; M.fizzed = false; M.emit({ k: 'fall' }); return 'fall'; }   // (it collapsed: knead again and rise)
    return M.h;
  };
  /** take the dough out to the board */
  M.take = () => {
    if (M.phase !== 'rise') return null;
    if (M.h < SH.RIPE) { M.riseErr++; M.emit({ k: 'young', h: M.h }); return 'young'; }   // (still dense: it would bake flat; back to rise)
    M.risen = M.h; M.add(g3(M.riseErr), 'rise'); M.phase = 'shape'; M.len = 2; M.wid = 1.5; M.emit({ k: 'board' }); return 'board';
  };
  /** spread the dough by hand on the board: length (left thumb) and width (right thumb), in tefachim */
  M.stretch = (len, wid) => { if (M.phase !== 'shape') return null; M.len = clamp(len, 1.5, 9); M.wid = clamp(wid, 1.2, 6); return [M.len, M.wid]; };
  M.lay = () => {
    if (M.phase !== 'shape') return null;
    if (M.len > SH.BL + SH.TOL || M.wid > SH.BW + SH.TOL) { M.shapeErr++; M.emit({ k: 'over' }); return 'over'; }   // (it hangs off the board's edge)
    if (M.len < SH.BL - SH.TOL || M.wid < SH.BW - SH.TOL) { M.shapeErr++; M.emit({ k: 'short' }); return 'short'; }   // (the board shows bare)
    M.phase = 'horns'; M.horns = [null, null, null, null]; M.emit({ k: 'laid' }); return 'horns';
  };
  /** pinch the horn at corner i (0..3) out to len fingerbreadths */
  M.pinch = (i, len) => {
    if (M.phase !== 'horns' || M.horns[i] != null || i < 0 || i > 3) return null;
    if (Math.abs(len - SH.HORN) > SH.HTOL) { M.shapeErr++; M.emit({ k: 'hornBad', i, len }); return len < SH.HORN ? 'stub' : 'torn'; }
    M.horns[i] = len; M.emit({ k: 'horn', i });
    if (M.horns.every((x) => x != null)) { M.phase = 'bake'; M.emit({ k: 'toOven' }); }
    return 'ok';
  };
  /** into the oven, out baked */
  M.bake = () => {
    if (M.phase !== 'bake') return null;
    const L = { h: M.risen, len: M.len, wid: M.wid, horns: M.horns.slice() };
    M.loaves.push(L); M.add(g3(M.shapeErr), 'shape'); M.emit({ k: 'baked', i: M.li, loaf: L });
    M.li++;
    if (M.li < nl) { M.phase = 'rise'; M.h = SH.START; M.fizzed = false; M.riseErr = 0; M.shapeErr = 0; M.emit({ k: 'second' }); return 'second'; }
    if (lv === 1) return M.finish();
    const d = M.diff(); M.add(d <= SH.SAME ? 40 : d <= SH.NEAR ? 20 : 10, 'same'); M.emit({ k: d <= SH.SAME ? 'twins' : 'unlike', d });
    if (lv === 2) return M.finish();
    M.phase = 'tnufa'; M.step = 0; M.sup = [null, null]; M.emit({ k: 'lambs' }); return 'tnufa';
  };
  /** how unlike the two loaves are (0 = the same): height, length, width, horns */
  M.diff = () => { const [a, b] = M.loaves; if (!a || !b) return 0; let d = Math.max(Math.abs(a.h - b.h), Math.abs(a.len - b.len) / SH.BL, Math.abs(a.wid - b.wid) / SH.BW); for (let i = 0; i < 4; i++) d = Math.max(d, Math.abs(a.horns[i] - b.horns[i]) / SH.HORN); return d; };
  M.lean = (i) => (LEANS[M.step] || [0, 0])[i];
  /** C: a thumb under loaf i at x (−1..1 along the lamb's back; null = no hand) */
  M.hold = (i, x) => { if (M.phase !== 'tnufa') return null; M.sup[i] = x == null ? null : clamp(x, -1, 1); return M.sup[i]; };
  /** C: one movement of the waving: the loaves stay only if each hand is under its loaf's centre of gravity */
  M.wave = (dir) => {
    if (M.phase !== 'tnufa') return null;
    if (dir !== WAVE4[M.step]) { M.emit({ k: 'order', want: WAVE4[M.step] }); return 'order'; }   // (מוליך ומביא, מעלה ומוריד: the kohen's order, no penalty)
    for (let i = 0; i < 2; i++) if (M.sup[i] == null || Math.abs(M.sup[i] - M.lean(i)) > SH.CG) { M.waveErr++; M.emit({ k: 'slide', lamb: i }); return 'slide'; }
    M.emit({ k: 'waved', dir, n: M.step + 1 }); if (M.step === 1) M.emit({ k: 'look' });   // (one lamb turns its head back)
    M.step++;
    if (M.step >= 4) { M.add(g3(M.waveErr), 'tnufa'); return M.finish(); }
    return 'ok';
  };
  M.out = () => ({ loaves: M.loaves.length });
  return M;
}

/* ───────── ד הביכורים ───────── */
export const MINIM = Object.freeze(['seorim', 'chitim', 'zeitim', 'tmarim', 'rimonim', 'teenim', 'anavim']);   // bottom → top, the grapes around (Rambam Bikkurim 3:7 [ב])
export const MIN_HE = Object.freeze({ seorim: 'שעורים', chitim: 'חיטים', zeitim: 'זיתים', tmarim: 'תמרים', rimonim: 'רימונים', teenim: 'תאנים', anavim: 'ענבים' });
export const DECOR = Object.freeze(['zayit', 'perach', 'kesher', 'shibolet']);
/** the reading (Deut 26:3, 26:5 — only the words without the name): on the shoulder, then after the waving */
export const MIKRA = Object.freeze([['הגדתי היום', 'כי באתי אל הארץ'], ['ארמי אובד אבי', 'וירד מצרימה ויגר שם', 'במתי מעט', 'ויהי שם לגוי גדול']]);
export const phraseLen = (s) => 0.6 + 0.12 * s.replace(/\s/g, '').length;
/** the mat's order (deterministic by the visit) */
export const matOf = (n) => MINIM.map((_, i) => MINIM[(i * 3 + (n | 0)) % 7]);
export const BK = Object.freeze({ WALK: 0.1, SHIFT: 0.35, OVER: 0.5, AMP_N: 0.5, AMP_Z: 0.25, PULL_Z: 0.3, HAND: 0.8, SAY: 0.3 });
export function makeBikurim(o = {}) {
  const lv = o.lv | 0 || 1;
  const M = base(o, { phase: 'choose', basket: o.basket || null, decor: o.decor || null, mat: matOf(o.n), basketIn: [], arrErr: 0, walked: 0, over: 0, shifted: 0, har: false, seg: 0, pi: 0, heard: false, readErr: 0, step: 0, waveErr: 0, lean: 0 });
  M.max = o.scoreless ? 0 : 40 + 40 + (lv >= 2 ? 40 : 0) + (lv === 3 ? 40 : 0);
  M.choose = (k) => { if (M.phase !== 'choose' || !['nitzarim', 'zahav'].includes(k)) return null; M.basket = k; M.emit({ k: 'basket', basket: k }); return k; };
  M.decorate = (d) => { if (M.phase !== 'choose' || !DECOR.includes(d)) return null; M.decor = d; M.emit({ k: 'decor', decor: d }); return d; };
  M.ready = () => { if (M.phase !== 'choose' || !M.basket) return null; M.phase = 'arrange'; M.emit({ k: 'mat' }); return 'arrange'; };
  M.want = () => MINIM[M.basketIn.length];
  /** a tap on a species on the mat: it goes onto the next layer */
  M.pick = (kind) => {
    if (M.phase !== 'arrange' || !MINIM.includes(kind) || M.basketIn.includes(kind)) return null;
    if (kind !== M.want()) { M.arrErr++; const why = kind === 'teenim' ? 'crush' : kind === 'anavim' ? 'press' : 'tilt'; M.emit({ k: why, kind, want: M.want() }); return why; }   // (it comes back to the mat)
    M.basketIn.push(kind); M.emit({ k: 'click', kind, n: M.basketIn.length });
    if (M.basketIn.length === 7) { M.add(g3(M.arrErr), 'basket'); M.emit({ k: 'full' }); if (lv >= 2) { M.phase = 'carry'; M.emit({ k: 'road' }); return 'carry'; } return M.toWave(); }
    return 'ok';
  };
  /** B: the road up. v: the left thumb's walk (0..1); hand: the right thumb's balance (−1..1) */
  M.carry = (v, hand, dt) => {
    if (M.phase !== 'carry') return null;
    const gold = M.basket === 'zahav', w = clamp(v, 0, 1);
    M.walked = clamp(M.walked + w * dt * BK.WALK, 0, 1);
    M.lean = Math.sin(M.walked * 9) * (gold ? BK.AMP_Z : BK.AMP_N) + (gold ? BK.PULL_Z : 0) - clamp(hand, -1, 1) * BK.HAND;
    if (w > 0.05 && Math.abs(M.lean) > BK.SHIFT) { M.over += dt; if (M.over >= BK.OVER) { M.over = 0; M.shifted++; M.emit({ k: 'shift', n: M.shifted }); } } else M.over = Math.max(0, M.over - dt);
    if (!M.har && M.walked >= 0.5) { M.har = true; M.emit({ k: 'har' }); }   // (Bikkurim 3:4: at the Temple Mount even Agrippa takes the basket on his shoulder)
    if (M.walked >= 1) { M.add(g3(M.shifted), 'carry'); M.emit({ k: 'compare', shifted: M.shifted }); M.emit({ k: 'levites' }); if (lv === 3) { M.phase = 'read'; M.seg = 0; M.pi = 0; M.heard = false; return 'read'; } return M.toWave(); }
    return M.walked;
  };
  M.toWave = () => { M.phase = 'wave'; M.step = 0; M.emit({ k: 'kohen' }); return 'wave'; };
  M.phrase = () => (MIKRA[M.seg] || [])[M.pi] || '';
  /** C: the makri says the phrase (the act plays it, len seconds) */
  M.listen = () => { if (M.phase !== 'read') return null; const text = M.phrase(), len = phraseLen(text); M.heard = true; M.emit({ k: 'makri', text, len }); return len; };
  /** C: the child says it after him, holding for its length (seconds) */
  M.repeat = (hold) => {
    if (M.phase !== 'read') return null;
    if (!M.heard) { M.emit({ k: 'listenFirst' }); return 'listen'; }
    const r = hold / phraseLen(M.phrase());
    if (Math.abs(r - 1) > BK.SAY) { M.readErr++; M.emit({ k: 'again', short: r < 1 }); return 'again'; }
    M.emit({ k: 'said', text: M.phrase() }); M.pi++; M.heard = false;
    if (M.pi >= MIKRA[M.seg].length) { if (M.seg === 0) return M.toWave(); M.add(g3(M.readErr), 'read'); M.emit({ k: 'nach' }); return M.finish(); }   // ("ומניחו בצד המזבח")
    return 'ok';
  };
  /** the waving: the child holds the rims, the kohen's hand under; follow the kohen's lead (out, in, up, down) */
  M.kohenDir = () => WAVE4[M.step];
  M.wave = (dir) => {
    if (M.phase !== 'wave') return null;
    if (dir !== M.kohenDir()) { M.waveErr++; M.emit({ k: 'against', want: M.kohenDir() }); return 'against'; }
    M.emit({ k: 'waved', n: M.step + 1 }); M.step++;
    if (M.step < 4) return 'ok';
    M.add(g3(M.waveErr), 'tnufa');
    if (lv === 3) { M.phase = 'read'; M.seg = 1; M.pi = 0; M.heard = false; M.emit({ k: 'arami' }); return 'read'; }
    M.emit({ k: 'nach' }); return M.finish();
  };
  M.out = () => ({ basket: M.basket, decor: M.decor });
  return M;
}

/* ───────── ה התקיעות ───────── */
export const TK = Object.freeze({ TOGETHER: 0.3, OUTLAST: 0.5, MIN: 1.0, LO: 2.5, HI: 4.5, YEV: 0.6, REF: 1.0 });
export const patternOf = (lv) => (lv === 1 ? ['tekia', 'tekia', 'tekia'] : ['tekia', 'terua', 'tekia']);
export function makeTekiot(o = {}) {
  const lv = o.lv | 0 || 1, taanit = !!o.taanit, sets = lv === 3 ? 3 : 1;
  const M = base(o, { phase: lv === 3 ? 'listen' : 'blow', taanit, mid: taanit ? 'chatzotzrot' : 'shofar', sides: taanit ? 'shofarot' : 'chatzotzrot', set: 0, bi: 0, L: null, R: null, taps: [], ter: TK.REF, kolErr: 0, shiurErr: 0, blasts: [] });
  M.max = o.scoreless ? 0 : sets * (lv === 1 ? 40 : 80);
  M.blast = () => patternOf(lv)[M.bi];
  M.guide = lv === 2;   // (B: the hills echo each terua-length; C: the ear alone)
  /** B: how many terua-lengths the held blast has reached (the echoes from the hills, at most 3) */
  M.echoes = (dur) => (M.guide ? Math.min(3, Math.floor(dur / M.ter)) : 0);
  /** C: the master's set heard once (the act plays it) */
  M.heard = () => { if (M.phase !== 'listen') return null; M.phase = 'blow'; M.emit({ k: 'yourTurn' }); return 'blow'; };
  const reset = () => { M.L = null; M.R = null; M.taps = []; };
  M.press = (hand, t) => {
    if (M.phase !== 'blow') return null;
    if (M.blast() === 'terua') { if (hand !== 'R') return null; M.taps.push({ t0: t, t1: null }); M.emit({ k: 'yevava', n: M.taps.length }); return 'yevava'; }
    if (M[hand]) return null; M[hand] = { t0: t, t1: null }; M.emit({ k: 'voice', hand }); return 'on';
  };
  M.release = (hand, t) => {
    if (M.phase !== 'blow') return null;
    if (M.blast() === 'terua') {
      if (hand !== 'R') return null; const y = M.taps[M.taps.length - 1]; if (!y || y.t1 != null) return null; y.t1 = t;
      if (t - y.t0 > TK.YEV) { M.kolErr++; M.emit({ k: 'notYevava' }); reset(); return 'again'; }   // (a held note is no yevava: the terua again)
      if (M.taps.length < 3) return 'ok';
      const dur = t - M.taps[0].t0; M.ter = Math.max(0.3, dur); M.blasts.push({ k: 'terua', dur }); M.emit({ k: 'terua', dur }); reset(); return M.next();
    }
    const h = M[hand]; if (!h || h.t1 != null) return null; h.t1 = t;
    const other = hand === 'R' ? M.L : M.R;
    if (other && other.t1 == null) return 'held';   // (the other voice still sounds: judged when both are up)
    if (!M.L || !M.R) { M.kolErr++; M.emit({ k: 'alone', missing: M.L ? 'mid' : 'sides' }); reset(); return 'again'; }   // (two voices: both sound)
    if (Math.abs(M.R.t0 - M.L.t0) > TK.TOGETHER) { M.kolErr++; M.emit({ k: 'apart' }); reset(); return 'again'; }
    if (M.R.t1 - M.L.t1 < TK.OUTLAST) { M.kolErr++; M.emit({ k: 'sidesLong' }); reset(); return 'again'; }   // (the middle lengthens, the sides shorten)
    const dur = M.R.t1 - M.R.t0;
    if (lv === 1) { if (dur < TK.MIN) { M.kolErr++; M.emit({ k: 'tooShort' }); reset(); return 'again'; } }
    else {
      const r = dur / M.ter;
      if (r < TK.LO) { M.shiurErr++; M.emit({ k: 'tooShort', r }); reset(); return 'again'; }   // (under its measure it is no tekia)
      if (r > TK.HI) { M.shiurErr++; M.emit({ k: 'tooLong', r }); }   // (valid, but out of measure: fewer points)
    }
    M.blasts.push({ k: 'tekia', dur }); M.emit({ k: 'solo', s: M.R.t1 - M.L.t1 }); M.emit({ k: 'tekia', dur }); reset(); return M.next();
  };
  M.next = () => {
    M.bi++;
    if (M.bi < patternOf(lv).length) return 'next';
    if (lv === 1) M.add(g3(M.kolErr), 'kolot'); else { M.add(g3(M.kolErr), 'kolot'); M.add(g3(M.shiurErr), 'shiur'); }
    M.emit({ k: 'setDone', set: M.set }); M.set++; M.bi = 0; M.kolErr = 0; M.shiurErr = 0;
    if (M.set >= sets) { M.emit({ k: 'silence' }); return M.finish(); }
    return 'set';
  };
  M.out = () => ({ taanit });
  return M;
}

/* ───────── ו יום הכיפורים: הייתי שם ───────── */
export const YK = Object.freeze({ WAVE: 0.3, CHILD: 0.7, WITH: 0.12, NEAR: 0.25, WHITE: 0.22, AFTER: 1.6, WALK: 0.15, HILLS: 5 });
/** the hills seen from the child's station; one of them is the previous station (deterministic by the visit) */
export const hillsOf = (n) => { const prev = ((n | 0) * 2 + 3) % YK.HILLS; return { prev, hills: Array.from({ length: YK.HILLS }, (_, i) => ({ x: 0.12 + i * 0.19 + (i % 2 ? 0.03 : -0.02), s: 0.5 + ((i * 7) % 5) / 10 })) }; };
export const SPOTS = Object.freeze(['mizbe', 'ulam', 'shaar']);
export function makeYk(o = {}) {
  const H = hillsOf(o.n);
  const M = base({ ...o, scoreless: true }, { phase: 'bow', crowd: 0, bowed: null, hills: H.hills, prev: H.prev, looked: [], found: false, spot: null, dist: 1, white: 0, seen: false, place: null, walk: 0 });
  M.max = 0; M.scoreless = true;
  /** the world's own time: the wave of bowing through the crowd, the scarlet tongue whitening */
  M.time = (dt) => {
    if (M.phase === 'bow' && M.crowd < 1.2) { const was = M.crowd; M.crowd = Math.min(1.2, M.crowd + YK.WAVE * dt); if (was < YK.CHILD - YK.WITH && M.crowd >= YK.CHILD - YK.WITH) M.emit({ k: 'near' }); }
    if (M.phase === 'lashon' && M.dist <= YK.NEAR) { M.white = Math.min(1, M.white + YK.WHITE * dt); if (M.white >= 1) { M.after = (M.after || 0) + dt; if (M.after > YK.AFTER) M.lavan(); } }   // (bodkim 20: it whitens before his eyes, and he sees it white)
    return M.phase;
  };
  /** 1. the child bows (whenever: with the wave, before it, or as the last one) */
  M.bow = () => { if (M.phase !== 'bow' || M.bowed) return null; M.bowed = Math.abs(M.crowd - YK.CHILD) <= YK.WITH ? 'with' : M.crowd < YK.CHILD ? 'early' : 'late'; M.emit({ k: 'bowed', when: M.bowed }); M.emit({ k: 'rewach' }); return M.bowed; };   // ("עומדים צפופים ומשתחווים רווחים", Avot 5:5)
  M.rise = () => { if (M.phase !== 'bow' || !M.bowed) return null; M.phase = 'darkiyot'; M.emit({ k: 'bama' }); return 'darkiyot'; };
  /** 2. the darkiyot: look at hill i; the one waving a cloth is the previous station */
  M.look = (i) => { if (M.phase !== 'darkiyot' || !M.hills[i]) return null; if (!M.looked.includes(i)) M.looked.push(i); if (i === M.prev) { M.found = true; M.emit({ k: 'seen', i }); return 'seen'; } M.emit({ k: 'hill', i }); return 'hill'; };
  M.wave = () => {
    if (M.phase !== 'darkiyot') return null;
    if (!M.found) { M.emit({ k: 'waveAir' }); return 'air'; }   // (the man there keeps waving until you see him)
    M.emit({ k: 'relay' }); M.emit({ k: 'midbar' }); M.phase = 'lashon'; M.dist = 1; return 'lashon';   // ("ויודעין שהגיע שעיר למדבר", Yoma 6:8)
  };
  /** 3. the scarlet tongue: choose where to stand, and come near (0 = as near as Israel may stand, 1 = far) */
  M.stand = (k) => { if (M.phase !== 'lashon' || !SPOTS.includes(k)) return null; M.spot = k; return k; };
  M.approach = (d) => { if (M.phase !== 'lashon') return null; M.dist = clamp(d, 0, 1); if (M.dist <= YK.NEAR && !M.seen) { M.seen = true; M.emit({ k: 'see' }); } return M.dist; };
  M.lavan = () => { if (M.phase !== 'lashon') return null; M.emit({ k: 'lavan' }); M.phase = 'tahalucha'; return 'tahalucha'; };
  /** 4. the procession: a place (at the head, or by the kohen gadol), a torch, and walk him home */
  M.choosePlace = (k) => { if (M.phase !== 'tahalucha' || !['rosh', 'kg'].includes(k)) return null; M.place = k; M.emit({ k: 'avuka', place: k }); return k; };
  M.walkOn = (v, dt) => {
    if (M.phase !== 'tahalucha' || !M.place) return null;
    M.walk = clamp(M.walk + clamp(v, 0, 1) * dt * YK.WALK, 0, 1);
    if (M.walk >= 1) { M.emit({ k: 'home' }); return M.finish(); }   // ("ויום טוב היה עושה לאוהביו בשעה שיצא בשלום מן הקודש", Yoma 7:4)
    return M.walk;
  };
  M.out = () => ({ hayiti: true });
  return M;
}

/* ───────── ז הערבות ───────── */
export const AR = Object.freeze({ H: 9, SLACK: 0.3, BSLIP: 3.6, LO: 0.7, HI: 1.4, DROOP: 0.08, FLOP: 1.2, GATE0: 0.55, GATE1: 0.7, TILT: 0.6, BACK: 0.1, WALK: 0.15, K: 18, C: 4.5, MOTZA: [9.5, 10.4, 11, 12.6] });
export const lengthsOf = (lv) => (lv === 1 ? [11, 11] : lv === 2 ? [11, 11.6] : [null, 11.6, 10.8, 11.3]);
/** the statics of one willow released at grip g (0..1 from the butt: the point laid on the altar's edge) with its base b amot from the
 *  wall on the yesod (the edge H amot above the yesod [מח: altar 10, yesod 1]):
 *  · s < d (the butt cannot reach the yesod) → it slides down outward ('short')
 *  · too shallow (b > BSLIP) or the lower part bowed (s − d > SLACK) → the base kicks out ('slip')
 *  · the overhang o = L − s droops like a cantilever (∝ o³): too much → the head falls on the altar ('flop'; held too low)
 *  · its reach over the top r = o·2b/d: under LO → stands straight, not bending over ('upright'; held too high / base too close)
 *  · else it rests, bent about an amah over the top ('stands') */
export function willow(L, g, b) {
  const s = clamp(g, 0, 1) * L, d = Math.hypot(b, AR.H), o = L - s, r = o * 2 * b / d, droop = AR.DROOP * o * o * o;
  let k = 'stands';
  if (s < d - 0.05) k = 'short';
  else if (b > AR.BSLIP || s - d > AR.SLACK) k = 'slip';
  else if (droop > AR.FLOP || r > AR.HI) k = 'flop';
  else if (r < AR.LO) k = 'upright';
  return { k, s, d, o, r, droop };
}
/** (bodkim 20) the base's best place for a willow of length L: the middle of where it stands when the grip lies on the edge */
export const baseFor = (L) => { let a = null, z = null; for (let b = 0.4; b <= AR.BSLIP; b += 0.05) if (willow(L, (Math.hypot(b, AR.H) + 0.1) / L, b).k === 'stands') { if (a == null) a = b; z = b; } return a == null ? 1.5 : (a + z) / 2; };
/** the grip that rests the willow of length L with its base at b (for the bot and the tests: the middle of the window) */
export const gripFor = (L, b) => { const d = Math.hypot(b, AR.H); return (d + 0.1) / L; };
export function makeAravot(o = {}) {
  const lv = o.lv | 0 || 1, day = clamp(o.day | 0 || 1, 1, 8), rounds = day === 7 ? 7 : 1;   // (Sukkah 4:5: seven on that day)
  const lens = lengthsOf(lv);
  const M = base(o, { phase: lv === 3 ? 'motza' : lv === 2 ? 'gate' : 'stand', day, rounds, lens, wi: 0, L: lens[0] || 11, cutErr: 0, p: 0, tilt: 0, stuck: 0, standErr: 0, last: null, sway: 0, swayV: 0, eq: 0, stood: [], circ: 0, beat: false });
  M.max = o.scoreless ? 0 : 40 + (lv >= 2 ? 40 : 0) + (lv === 3 ? 40 : 0);
  /** C: at Motza, cut a willow of option i (laid against the measuring rod) */
  M.cut = (i) => {
    if (M.phase !== 'motza') return null; const L = AR.MOTZA[i]; if (L == null) return null;
    if (L < 10.5) { M.cutErr++; M.emit({ k: 'tooShort', L }); return 'tooShort'; }   // (it would not bend an amah over the top)
    if (L > 12) { M.cutErr++; M.emit({ k: 'tooHeavy', L }); return 'tooHeavy'; }
    M.lens[0] = L; M.L = L; M.add(g3(M.cutErr), 'motza'); M.emit({ k: 'cut', L }); M.phase = 'gate'; return 'gate';
  };
  /** B: the gate moment. v: the left thumb's walk; tilt: how far the right thumb lowered the head (0 upright .. 1 low) */
  M.carry = (v, tilt, dt) => {
    if (M.phase !== 'gate') return null;
    M.tilt = clamp(tilt, 0, 1); M.p = clamp(M.p + clamp(v, 0, 1) * dt * AR.WALK, 0, 1);
    if (M.p >= AR.GATE0 && M.p <= AR.GATE1 && M.tilt < AR.TILT) { M.p = AR.GATE0; if (M.held) return M.p; M.held = true; M.stuck++; M.emit({ k: 'lintel' }); return 'stuck'; }   // (stuck in the lintel: he waits in his place till the head is lowered; bodkim 20: he was thrown back again and again)
    if (M.tilt >= AR.TILT) M.held = false;
    if (M.p >= 1) { M.add(g3(M.stuck), 'gate'); M.phase = 'stand'; M.emit({ k: 'yesod' }); return 'stand'; }
    return M.p;
  };
  /** the standing: release the willow at grip g with its base b from the wall */
  M.release = (g, b) => {
    if (M.phase !== 'stand') return null;
    const w = willow(M.L, g, Math.max(0, b)); M.last = w;
    if (w.k !== 'stands') { M.standErr++; M.emit({ k: w.k, w }); return w.k; }   // (back in the hands: try again)
    M.eq = w.r; M.sway = 0; M.swayV = 0; M.phase = 'settle'; M.emit({ k: 'lean', w }); return 'settle';
  };
  /** after the release: the head's damped sway to its rest (real time in, a spring and a damper) */
  M.time = (dt) => {
    if (M.phase !== 'settle') return null;
    const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
    for (let i = 0; i < n; i++) { const a = -AR.K * (M.sway - M.eq) - AR.C * M.swayV; M.swayV += a * h; M.sway += M.swayV * h; }
    if (Math.abs(M.swayV) < 0.01 && Math.abs(M.sway - M.eq) < 0.01) {
      M.stood.push(M.eq); M.emit({ k: 'rest', i: M.wi, r: M.eq }); M.wi++;
      if (M.wi < M.lens.length) { M.L = M.lens[M.wi]; M.phase = 'stand'; return 'next'; }
      M.add(g3(M.standErr), 'stand'); M.phase = 'hakafa'; M.emit({ k: 'hakafa', rounds: M.rounds }); return 'hakafa';
    }
    return M.sway;
  };
  /** the circuit with the crowd (no score); each round on the seventh day a little quicker */
  M.walkRound = (v, dt) => {
    if (M.phase !== 'hakafa') return null;
    const before = Math.floor(M.circ); M.circ = Math.min(M.rounds, M.circ + clamp(v, 0, 1) * dt * 0.2 * (1 + 0.2 * before));
    if (Math.floor(M.circ) > before) { M.emit({ k: 'round', n: Math.floor(M.circ) }); if (M.circ >= M.rounds) { if (M.day === 7) { M.phase = 'chibut'; M.emit({ k: 'chibutNow' }); return 'chibut'; } M.emit({ k: 'yofi' }); return M.finish(); } }
    return M.circ;
  };
  /** the seventh day: beat one willow (Rambam Lulav 7:22 [ב]) */
  M.beatOne = () => { if (M.phase !== 'chibut') return null; M.beat = true; M.emit({ k: 'chibut' }); M.emit({ k: 'yofi' }); return M.finish(); };   // ("יופי לך מזבח", Sukkah 4:5)
  M.out = () => ({ stood: M.stood.length, rounds: M.rounds });
  return M;
}
