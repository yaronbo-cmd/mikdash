/* ── build 160 ── h160/m-cards4.js — the two cards of rank 4 (spec §4.2 families 4 and 8; wave 4 nusach 1 §ו–ז + nusach 2 fix:
 * dip per horn, wipe on the mizrak's rim; tools חטאת 9.0/9.1, יולדת 9.0/9.2). Pure.
 * ── חטאת יחיד: Zevachim 5:3 ✓ ("שחיטתן בצפון... ומתן ארבע על ארבע קרנות... כיצד, עלה בכבש ופנה לסובב ובא לו לקרן דרומית מזרחית,
 *    מזרחית צפונית, צפונית מערבית, מערבית דרומית; שירים היה שופך על יסוד דרומי... נאכלין לפנים מן הקלעים לזכרי כהונה"); Zevachim 93b ✓
 *    and Rambam Maaseh haKorbanot 5:7–10 ✓: he dips his right finger for each gift, "מחטא ויורד כנגד חודה של קרן", and wipes his finger
 *    on the mizrak's rim before the next dip.
 *    THE CHECK (C): a private chatat is a FEMALE (a goat or a lamb): a male brought is returned. THE NORTH: the slaughter in the north.
 *    THE FOUR HORNS: per horn three touches — DIP (tap the mizrak), STROKE (drag DOWN along the horn's edge), WIPE (drag on the mizrak's
 *    rim); the order SE → NE → NW → SW, a wrong horn = it shakes, no gift. THE REST on the south yesod. THE EATING: inside the court.
 * ── יולדת: Leviticus 12:6–8 ✓ (a lamb for an olah and a young pigeon or a dove for a chatat; if her means are short, two birds, one an
 *    olah and one a chatat); Zevachim 10:4 ✓ (the bird's chatat before its olah); Sotah 1:5 ✓ (the women after birth at Nikanor's gate).
 *    IDENTIFY: the basket is a rich one (lamb + bird) or a poor one (two tor or two yona). C: a MIXED pair (a tor and a yona) is returned.
 *    ORDER: the chatat first. THE BIRDS (the kinim rule of wave 3): the chatat's blood BELOW the red line, the olah's ABOVE. HOME. */
import { base } from './m-common.js';
export const CT = Object.freeze({ HORNS: ['se', 'ne', 'nw', 'sw'], LINE: 1 });
export function makeChatat(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const animal = lv === 3 && n % 2 === 0 ? { sex: 'male', k: 'seir' } : { sex: 'female', k: n % 2 ? 'kisba' : 'seira' };
  const M = base(o, { phase: lv === 3 ? 'check' : 'north', animal, returned: false, hi: 0, step: 'dip', wrongHorn: 0, unwiped: 0, wiped: true, gifts: [], rest: null, eat: null });
  M.max = o.scoreless ? 0 : (lv === 3 ? 40 : 0) + 40 + 40 + 40;
  M.horn = () => CT.HORNS[M.hi];
  /** C: accept or return the animal brought */
  M.check = (accept) => {
    if (M.phase !== 'check') return null;
    if (M.animal.sex === 'male') { if (accept) { M.add(10, 'check'); M.emit({ k: 'wrongAnimal' }); } else { M.add(40, 'check'); M.emit({ k: 'returned' }); } M.animal = { sex: 'female', k: 'seira' }; M.phase = 'north'; M.emit({ k: 'north' }); return accept ? 'wrong' : 'ok'; }
    if (accept) { M.add(40, 'check'); M.phase = 'north'; M.emit({ k: 'north' }); return 'ok'; }
    M.emit({ k: 'goodOne' }); return 'wrong';
  };
  M.north = (side) => { if (M.phase === 'check' && M.animal.sex === 'female') M.phase = 'north'; if (M.phase !== 'north') return null; if (side !== 'north') { M.emit({ k: 'notNorth' }); M.feat = false; return 'wrong'; } M.phase = 'horns'; M.emit({ k: 'horns' }); return 'ok'; };
  /** one touch at a horn: 'dip' | 'stroke' | 'wipe' */
  M.touch = (horn, what) => {
    if (M.phase !== 'horns') return null;
    if (what === 'dip') { if (M.step !== 'dip') return 'wait'; if (!M.wiped) M.unwiped++; M.step = 'stroke'; M.emit({ k: 'dip' }); return 'ok'; }
    if (what === 'stroke') {
      if (M.step !== 'stroke') return 'wait';
      if (horn !== M.horn()) { M.wrongHorn++; M.feat = false; M.emit({ k: 'shake', horn }); return 'wrong'; }
      M.gifts.push(horn); M.step = 'wipe'; M.wiped = false; M.emit({ k: 'gift', horn, n: M.gifts.length });
      return 'ok';
    }
    if (what === 'wipe') { if (M.step !== 'wipe') return 'wait'; M.wiped = true; M.emit({ k: 'wipe' }); M.hi++; if (M.hi >= 4) { M.add(M.wrongHorn === 0 ? 40 : M.wrongHorn <= 1 ? 20 : 10, 'order'); M.add(40, 'wipe'); M.phase = 'rest'; M.emit({ k: 'rest' }); } else M.step = 'dip'; return 'ok'; }
    return null;
  };
  M.restAt = (side) => { if (M.phase !== 'rest') return null; M.rest = side; const ok = side === 'south'; if (!ok) { M.emit({ k: 'notSouth', side }); return 'wrong'; } M.phase = 'eat'; M.emit({ k: 'eat' }); return 'ok'; };
  M.eatAt = (where) => { if (M.phase !== 'eat') return null; const ok = where === 'azara'; M.add(ok && M.rest === 'south' ? 40 : 20, 'eat'); M.emit({ k: ok ? 'ate' : 'outside' }); return M.finish(); };
  M.out = () => ({});
  return M;
}
export const YL = Object.freeze({ LINE: 1 });
/** the baskets: rich = lamb + a bird; poor = two birds; mixed (C) = a lamb and two birds (returned) */
export function basketsFor(lv, n) { const b = n % 2 ? ['poor', 'rich'] : ['rich', 'poor']; if (lv === 1) return b.slice(0, 1); if (lv === 3) b.splice(1, 0, 'mixed'); return b; }
export function makeYoledet(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const baskets = basketsFor(lv, n);
  const M = base(o, { phase: 'id', baskets, bi: 0, errs: 0, order: null, birds: [], home: 0 });
  M.max = o.scoreless ? 0 : baskets.filter((b) => b !== 'mixed').length * 40 + (lv === 3 ? 40 : 0);
  M.basket = () => M.baskets[M.bi];
  M.items = () => { const k = (M.bi + n) % 2 ? 'yona' : 'tor'; return { rich: ['lamb', k], poor: [k, k], mixed: ['tor', 'yona'] }[M.basket()] || []; };   // (Lev. 12:8 "שתי תרים או שני בני יונה": a mixed pair is returned)
  /** identify: 'rich' | 'poor' | 'return' */
  M.say = (what) => {
    if (M.phase !== 'id') return null;
    const b = M.basket();
    if (b === 'mixed') { if (what === 'return') { M.add(40, 'mixed'); M.emit({ k: 'returned' }); } else { M.add(10, 'mixed'); M.emit({ k: 'wrong', b }); } return M.nextB(); }
    if (what !== b) { M.errs++; M.emit({ k: 'wrong', b }); return 'wrong'; }
    M.emit({ k: 'id', b }); M.phase = 'order'; M.order = null; M.birds = []; return 'ok';
  };
  /** ORDER: which goes first */
  M.first = (which) => { if (M.phase !== 'order') return null; if (which !== 'chatat') { M.errs++; M.emit({ k: 'order', ok: false }); return 'wrong'; } M.emit({ k: 'order', ok: true }); M.phase = 'blood'; return 'ok'; };
  /** THE BLOOD at height h (0..2; the red line at 1): the chatat below, then the olah above */
  M.blood = (h) => {
    if (M.phase !== 'blood') return null;
    const role = M.birds.length === 0 ? 'chatat' : 'olah', low = h < YL.LINE;
    if ((role === 'chatat') !== low) { M.errs++; M.emit({ k: 'line', role, ok: false }); return 'wrong'; }
    M.birds.push(role); M.emit({ k: 'line', role, ok: true });
    if (M.birds.length >= (M.basket() === 'rich' ? 1 : 2)) { if (M.basket() === 'rich') M.emit({ k: 'lamb' }); M.phase = 'home'; M.emit({ k: 'home' }); }   // (rich: the bird's chatat, then the lamb goes up as her olah)
    return 'ok';
  };
  /** HOME: the mother goes home pure (from Nikanor's gate) */
  M.goHome = () => { if (M.phase !== 'home') return null; M.home++; M.add(M.errs === 0 ? 40 : M.errs <= 1 ? 20 : 10, 'mother'); M.errs = 0; M.emit({ k: 'pure' }); return M.nextB(); };
  M.nextB = () => { M.bi++; if (M.bi >= M.baskets.length) return M.finish(); M.phase = 'id'; M.emit({ k: 'next', b: M.basket() }); return 'next'; };
  return M;
}
