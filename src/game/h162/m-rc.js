/* ── build 162 ── h162/m-rc.js — Rosh Chodesh's two (wave 6 nusach 1 §ו–ז + nusach 2 §ז + the small fixes of §ו; tools ו 9.1/9.1,
 * ז 9.2/9.4). Pure, no randomness, no clock.
 * ── ו המוסף הגדול (Numbers 28:11–15 ✓; Yoma 2:7 ✓: "פר קרב בעשרים וארבעה"; the ram in eleven, Yoma 2:5; Numbers 10:10 ✓). ONE
 *    public card. The heart: a heavy load needs several carriers walking as one (Pikmin: the load rises only when they are enough). THE
 *    LOAD IS THE INTERFACE: a part short of a carrier sinks and leans; the right number = it levels with a click; one too many = the
 *    extra steps back. No numbers on screen. Then the 24 make a row ONLY on the ramp: the child gives the trumpets' sign (one long
 *    hold) and the LEFT thumb's taps are the row's pace — uneven taps and the heavy loads sway. Levels: A the bull is set, the child
 *    only leads the ascent · B he places the 24 · C bull and ram together (the ram's own split and weight), and the goat for a chatat
 *    first (Zevachim 10:2 ✓: the chatat before the olah).
 * ── ז המשואות (Rosh Hashana 2:2–4 ✓: "מביאין כלונסאות של ארז ארוכין, וקנים ועצי שמן ונעורת של פשתן, וכורך במשיחה... ומוליך ומביא
 *    ומעלה ומוריד, עד שהוא רואה את חברו שהוא עושה כן בראש ההר השני"; הר המשחה → סרטבא → גרופינא → חוורן → בית בלתין). Layer 3, the
 *    evening (the new moon is seen in the evening, not at Barkai — the spec's fix). THE HEART: THE LINE OF SIGHT. Wrapping and waving
 *    are a short opening and close. A: the historic route, each hill answers. B–C: between two hills a ridge or fog in the valley [מח];
 *    the child stands on the hill, turns his gaze (left thumb), and picks WHERE on the peak to stand, HOW HIGH to lift the pole, and,
 *    with no direct sight, WHICH middle hill to go through. THE FIRE IS THE CHECK: light it; if the next hill sees, it answers; if not,
 *    nothing happens there. No lines, no arrows. The geography is possible (sB6.map.hills). */
import { base, clamp } from '../h160/m-common.js';

/* ───────── ו המוסף הגדול ───────── */
/** the bull's 24 (Yoma 2:7) and the ram's 11 (Yoma 2:5), each part with its carriers — the order of the mishna, the row's order */
export const BULL = Object.freeze([
  { k: 'rosh', he: 'הראש', want: 1, w: 3 }, { k: 'regel1', he: 'הרגל הימנית', want: 2, w: 4 }, { k: 'oketz', he: 'העוקץ', want: 2, w: 4 }, { k: 'regel2', he: 'הרגל השמאלית', want: 2, w: 4 },
  { k: 'chaze', he: 'החזה', want: 1, w: 2 }, { k: 'gera', he: 'הגרה', want: 3, w: 5 }, { k: 'yadayim', he: 'שתי הידיים', want: 2, w: 3 }, { k: 'dfanot', he: 'שתי הדפנות', want: 2, w: 4 },
  { k: 'kravayim', he: 'הקרביים', want: 3, w: 3 }, { k: 'solet', he: 'הסולת', want: 3, w: 3 }, { k: 'yayin', he: 'היין', want: 3, w: 3 },
]);
export const RAM = Object.freeze([{ k: 'basar', he: 'הבשר', want: 5, w: 3 }, { k: 'kravayim', he: 'הקרביים', want: 2, w: 2 }, { k: 'solet', he: 'הסולת', want: 2, w: 2 }, { k: 'yayin', he: 'היין', want: 2, w: 2 }]);
export const RC = Object.freeze({ HOLD: 1.0, STEPS: 8, CV: 0.22, SWAY: 0.35 });
const sumWant = (P) => P.reduce((a, p) => a + p.want, 0);
export function makeMusafRC(o = {}) {
  const lv = o.lv | 0 || 1;
  const loads = [{ k: 'par', parts: BULL.map((p) => ({ ...p, got: lv === 1 ? p.want : 0 })) }];
  if (lv === 3) loads.push({ k: 'ayil', parts: RAM.map((p) => ({ ...p, got: 0 })) });
  const pool = lv === 1 ? 0 : loads.reduce((a, L) => a + sumWant(L.parts), 0);
  const M = base(o, { phase: lv === 3 ? 'goat' : lv === 1 ? 'horn' : 'assign', loads, li: 0, pool, extras: 0, goatErr: 0, held: 0, taps: [], sway: 0, steps: 0 });
  M.max = o.scoreless ? 0 : 80 + (lv >= 2 ? 40 : 0) + (lv === 3 ? 80 : 0);
  M.load = () => M.loads[M.li];
  /** how a part hangs: -1 = sinks (short), 0 = level (right), 1 = (never: an extra one steps back) */
  M.lean = (li, pi) => { const p = M.loads[li].parts[pi]; return p.got >= p.want ? 0 : -(1 - p.got / p.want); };
  M.level = (li) => M.loads[li].parts.every((p) => p.got === p.want);
  /** C: the chatat first — the child taps the goat (right) or a burnt-offering load (wrong: it waits) */
  M.first = (what) => {
    if (M.phase !== 'goat') return null;
    if (what !== 'seir') { M.goatErr++; M.emit({ k: 'notYet', what }); return 'wait'; }
    M.add(M.goatErr ? 20 : 40, 'chatat'); M.emit({ k: 'seir' }); M.phase = 'assign'; return 'ok';
  };
  /** B–C: drag a carrier from the waiting kohanim to part pi of the current load */
  M.assign = (pi) => {
    if (M.phase !== 'assign') return null; const L = M.load(), p = L.parts[pi]; if (!p) return null;
    if (p.got >= p.want) { M.extras++; M.emit({ k: 'extra', part: p.k }); return 'extra'; }   // (the extra one steps back to the waiting row)
    if (M.pool <= 0) return null;
    p.got++; M.pool--;
    if (p.got === p.want) M.emit({ k: 'click', part: p.k, load: L.k }); else M.emit({ k: 'sink', part: p.k, got: p.got });
    if (M.level(M.li)) {
      M.emit({ k: 'loadReady', load: L.k });
      if (M.li + 1 < M.loads.length) { M.li++; return 'nextLoad'; }
      M.add(M.extras === 0 ? 40 : M.extras <= 2 ? 20 : 10, 'carriers'); if (lv === 3) M.add(M.extras === 0 ? 40 : 20, 'ayil');
      M.phase = 'horn'; M.emit({ k: 'row', n: loads.reduce((a, Q) => a + sumWant(Q.parts), 0) }); return 'row';
    }
    return 'ok';
  };
  /** take one back from part pi (a mistake is mended by hand) */
  M.unassign = (pi) => { if (M.phase !== 'assign') return null; const p = M.load().parts[pi]; if (!p || !p.got) return null; p.got--; M.pool++; M.emit({ k: 'sink', part: p.k, got: p.got }); return 'ok'; };
  /** the trumpets: the right thumb holds one long blast (dt while pressed); released early = a short blast, again, no penalty */
  M.horn = (dt) => { if (M.phase !== 'horn') return null; M.held += dt; if (M.held >= RC.HOLD) { M.emit({ k: 'trumpet' }); M.add(40, 'trumpet'); M.phase = 'march'; } return M.held; };
  M.hornUp = () => { if (M.phase !== 'horn') return null; if (M.held < RC.HOLD) M.emit({ k: 'shortHorn' }); M.held = 0; return 'again'; };
  /** the march: the LEFT thumb's taps (seconds) are the row's step; uneven = the heavy loads sway */
  M.step = (t) => {
    if (M.phase !== 'march') return null;
    M.taps.push(t); M.steps++;
    if (M.taps.length >= 3) { const d = M.taps.slice(-3), a = d[1] - d[0], b = d[2] - d[1], dev = Math.abs(a - b) / Math.max(1e-3, (a + b) / 2); if (dev > RC.SWAY) { M.sway++; M.emit({ k: 'sway' }); } }
    M.emit({ k: 'stepUp', n: M.steps });
    if (M.steps >= RC.STEPS) {
      const d = M.taps.slice(1).map((x, i) => x - M.taps[i]), mean = d.reduce((x, y) => x + y, 0) / d.length, sd = Math.sqrt(d.reduce((x, y) => x + (y - mean) ** 2, 0) / d.length);
      const even = mean > 0 && sd / mean <= RC.CV; M.add(even && M.sway === 0 ? 40 : M.sway <= 2 ? 20 : 10, 'march'); M.emit({ k: 'top', even });
      return M.finish();
    }
    return 'ok';
  };
  M.out = () => ({ carriers: loads.reduce((a, Q) => a + sumWant(Q.parts), 0) });
  return M;
}

/* ───────── ז המשואות ───────── */
/** the five historic hills (Rosh Hashana 2:4) — the chain's links; B–C add the sight conditions [מח] on some links */
export const HILLS = Object.freeze(['הר המשחה', 'סרטבא', 'גרופינא', 'חוורן', 'בית בלתין']);
export const SPOTS = Object.freeze(['west', 'mid', 'east']);
export function linksOf(lv) {
  const L = [0, 1, 2, 3].map((i) => ({ from: i, to: i + 1, spot: null, tall: false, via: null, fog: false }));
  if (lv >= 2) { L[1].tall = true; L[1].fog = true; L[2].spot = 'east'; }                 // (fog in the Jordan valley: only a tall pole is seen; a shoulder of the hill hides the west side)
  if (lv >= 3) { L[0].spot = 'west'; L[3].via = 'גבעת ביניים'; }      // (a ridge between Grofina and Chavran: through a middle hill)
  return L;
}
export const MW = Object.freeze({ PATH: 4, JERK: 6, FLAME: 0.7 });
export function makeMasuot(o = {}) {
  const lv = o.lv | 0 || 1, links = linksOf(lv);
  const M = base(o, { phase: 'wrap', wraps: [], links, li: 0, spot: 'mid', tall: false, via: null, path: 0, jerk: 0, lastV: 0, lastY: null, flame: 0, silence: 0, wrapErr: 0, lit: [] });
  M.max = o.scoreless ? 0 : 40 + links.length * 40;
  /** the torch: cedar, then reeds and oil-wood, then flax; then the rope round (Rosh Hashana 2:3) */
  M.wrap = (what) => {
    if (M.phase !== 'wrap') return null;
    const want = ['erez', 'kanim', 'pishtan', 'mshicha'][M.wraps.length];
    if (what !== want) { M.wrapErr++; M.emit({ k: 'loose', what }); return 'loose'; }   // (the bundle comes apart in the hand: wrap again from there)
    M.wraps.push(what); M.emit({ k: 'wrapped', what, n: M.wraps.length });
    if (M.wraps.length === 4) { M.add(M.wrapErr ? 20 : 40, 'torch'); M.phase = 'peak'; M.emit({ k: 'onHill', i: 0 }); }
    return 'ok';
  };
  M.link = () => M.links[M.li];
  M.setSpot = (s) => { if (M.phase !== 'peak') return null; M.spot = s; return s; };
  M.setTall = (b) => { if (M.phase !== 'peak') return null; M.tall = !!b; return M.tall; };
  M.setVia = (v) => { if (M.phase !== 'peak') return null; M.via = v || null; return M.via; };
  /** does the next hill see this fire? (the check the fire itself makes) */
  M.sees = () => { const L = M.link(); if (!L) return false; if (L.spot && M.spot !== L.spot) return false; if (L.tall && !M.tall) return false; if (L.via && M.via !== L.via) return false; return true; };
  /** the wave: the right thumb's height y (-1..1) each frame — "מוליך ומביא, מעלה ומוריד": smooth and wide = a long flame */
  M.wave = (y, dt) => {
    if (M.phase !== 'peak') return null;
    if (M.lastY != null) { const v = (y - M.lastY) / Math.max(dt, 1e-3); M.path += Math.abs(y - M.lastY); const a = Math.abs(v - M.lastV) / Math.max(dt, 1e-3); M.jerk = M.jerk * 0.9 + a * 0.1 * dt; M.lastV = v; }
    M.lastY = y;
    M.flame = clamp((M.path / MW.PATH) * (1 - clamp(M.jerk / MW.JERK, 0, 0.8)), 0, 1);
    return M.flame;
  };
  /** light toward the next hill: it answers in the same motion, or nothing happens there */
  M.light = () => {
    if (M.phase !== 'peak') return null;
    if (M.flame < MW.FLAME) { M.emit({ k: 'small' }); return 'small'; }   // (a short flame is seen by nobody: wave more, no penalty)
    if (!M.sees()) { M.silence++; M.emit({ k: 'silence', i: M.li }); M.path = 0; M.flame = 0; return 'silence'; }
    const L = M.link(); M.add(M.silence === 0 ? 40 : M.silence <= 1 ? 20 : 10, 'link'); M.lit.push(L.to); M.emit({ k: 'answer', to: L.to, via: L.via });
    M.li++; M.silence = 0; M.path = 0; M.flame = 0; M.jerk = 0; M.lastY = null; M.spot = 'mid'; M.tall = false; M.via = null;
    if (M.li >= M.links.length) { M.emit({ k: 'golah' }); return M.finish(); }   // ("כל הגולה לפניו כמדורת האש")
    M.emit({ k: 'onHill', i: M.li }); return 'answer';
  };
  M.out = () => ({ lit: M.lit.length });
  return M;
}
