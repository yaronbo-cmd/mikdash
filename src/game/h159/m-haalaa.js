/* ── build 159 ── h159/m-haalaa.js — station 22 "העלאת האברים למזבח" (spec §3.22; wave 3 nusach 1 §ד + nusach 2 §2, tools 9.1/9.1). Pure.
 * Tamid 5:2 ✓ (the fourth lot: "מי מעלה אברים מן הכבש למזבח"); Tamid 7:3 ✓ (the high priest: the sagan hands him the parts).
 *  · THE FIRE is the pyre the child built at station 7 this morning: a LIVE HEAT MAP along the pyre's spots (from that station's air
 *    spots when it was played; else the day's fixed map). A strong spot flares, a weak one smokes.
 *  · THE PLACING (Cook, Serve, Delicious!): each load has its weight and its way of lying (the head leans, the side lies flat, the
 *    innards in a vessel). One drag; the flame jumps where it lies. Over a choked spot the load RESISTS in the hand (slower, a heavy buzz,
 *    the smoke thickens under it before it is laid); over a live spot it is light and the flames reach for it (round 2) — the act draws
 *    this from M.feel(spot, load).
 *  · Every placing changes the fire: a heavy load chokes its spot a little and the next ones; a light one lets air through.
 *  · LEVEL C: a fire of two sides (strong on one, weak on the other, by station 7's build); nine loads, no spot twice.
 *  · THE HIGH PRIEST's weekly challenge (the day's board): the sagan hands the loads in the Mishnah's order — not in this act's levels.
 * SCORE: 40 per load on a spot strong enough for it (20 middling, 10 smoking); 40 for the order (no load laid on a smoking spot). */
export const HA = { SPOTS: 9, COLS: 3, STRONG: 0.62, WEAK: 0.4 };   // (a 3 × 3 field on the pyre: level C lays nine without a spot twice)
export const LOADS3 = Object.freeze([
  { k: 'rosh', name: 'הראש והרגל', w: 0.8, lie: 'lean' }, { k: 'yad', name: 'שתי הידיים', w: 0.45, lie: 'flat' }, { k: 'oketz', name: 'העוקץ והרגל', w: 0.7, lie: 'flat' },
  { k: 'chaze', name: 'החזה והגרה', w: 0.55, lie: 'flat' }, { k: 'dofen', name: 'שתי הדפנות', w: 0.75, lie: 'side' }, { k: 'kravayim', name: 'הקרביים', w: 0.5, lie: 'vessel' },
  { k: 'solet', name: 'הסולת', w: 0.3, lie: 'vessel' }, { k: 'chavitin', name: 'החביתין', w: 0.3, lie: 'vessel' }, ]);   // (27.12: the ninth kohen's wine is poured into the bowls at the south-west corner, Sukkah 4:9, not laid on the fire; it is the next station)
/** the heat along the pyre (0..1 per spot) — from station 7's air spots if given, else the level's fixed map */
export function heatFor(lv, n, spots) {
  if (lv === 1) return Array(HA.SPOTS).fill(0.85);
  if (Array.isArray(spots) && spots.length) { const h = Array.from({ length: HA.SPOTS }, (_, i) => { const q = spots[(i % HA.COLS) % spots.length]; const v = q && typeof q === 'object' ? +q.heat || 0 : q ? 1 : 0; return 0.3 + 0.6 * v - 0.05 * Math.floor(i / HA.COLS); }); if (lv === 3) for (let i = 0; i < HA.SPOTS; i++) h[i] = Math.max(0.2, h[i] - (i % HA.COLS === 2 ? 0.35 : 0)); return h; }
  if (lv === 2) return n % 2 ? [0.6, 0.85, 0.35, 0.8, 0.45, 0.9, 0.5, 0.75, 0.4] : [0.9, 0.45, 0.8, 0.35, 0.85, 0.6, 0.75, 0.4, 0.55];
  // level C: two sides — the east columns strong, the west weak (or the other way on the other visit)
  const two = [0.95, 0.7, 0.35, 0.9, 0.65, 0.3, 0.85, 0.6, 0.35];
  return n % 2 ? two.map((_, i) => two[i - (i % 3) + (2 - (i % 3))]) : two;
}
export function makeHaalaa(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const loads = lv === 1 ? LOADS3.slice(0, 3) : LOADS3.slice();
  const M = {
    lv, n, events: [], pts: 0, done: false, phase: 'place', heat: heatFor(lv, n, o.spots), loads, li: 0, used: [], laid: [], smoky: 0,
    max: loads.length * 40 + 40, feat: true,
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  M.load = () => M.loads[M.li];
  /** how the spot takes this load: 'live' | 'mid' | 'choke' (the act draws the resistance and the smoke from it) */
  M.feel = (spot, load = M.load()) => { const h = M.heat[spot], need = 0.25 + 0.45 * (load ? load.w : 0.5); return h >= need + 0.1 ? 'live' : h >= need - 0.08 ? 'mid' : 'choke'; };
  M.canUse = (spot) => spot >= 0 && spot < HA.SPOTS && !(lv === 3 && M.used.includes(spot));
  M.lay = (spot) => {
    if (M.phase !== 'place' || !M.canUse(spot)) return null;
    const L = M.load(), f = M.feel(spot, L);
    const g = f === 'live' ? 40 : f === 'mid' ? 20 : 10; add(g, 'lay');
    if (f === 'choke') { M.smoky++; M.feat = false; }
    M.used.push(spot); M.laid.push({ k: L.k, spot, f });
    // the fire answers: a heavy load chokes its spot and a little of its neighbours; a light one opens the air (round 1 §ד)
    const d = L.w >= 0.6 ? -0.22 : L.w <= 0.35 ? 0.08 : -0.08;
    M.heat[spot] = Math.max(0.1, Math.min(1, M.heat[spot] + d + (f === 'live' ? 0.05 : 0)));
    for (const j of [spot - 1, spot + 1]) if (j >= 0 && j < HA.SPOTS) M.heat[j] = Math.max(0.1, Math.min(1, M.heat[j] + d * 0.35));
    emit({ k: 'laid', spot, f, load: L.k });
    M.li++;
    if (M.li >= M.loads.length) { add(M.smoky ? 10 : 40, 'order'); M.done = true; M.phase = 'end'; emit({ k: 'blaze' }); emit({ k: 'done' }); }
    return f;
  };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1, stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { feat: M.feat && lv >= 2 } };
  };
  M.snapshot = () => (M.li > 0 && M.phase === 'place' ? { li: M.li, pts: M.pts, heat: M.heat, used: M.used, laid: M.laid, smoky: M.smoky } : null);
  M.restore = (d) => { if (!d) return; Object.assign(M, { li: d.li | 0, pts: d.pts | 0, heat: d.heat || M.heat, used: d.used || [], laid: d.laid || [], smoky: d.smoky | 0 }); };
  return M;
}
