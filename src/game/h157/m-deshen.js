/* ── build 157 ── h157/m-deshen.js — station 5 "תרומת הדשן" (docs/specs/shlav-b-he.md §3.5; detail round 2). The rules. Pure.
 * Tamid 1:4 ✓: "נטל את המחתה של כסף, ועלה לראש המזבח, ופנה את הגחלים הילך והילך, וחתה מן המעוכלות הפנימיות... ירד... ופנה לצפון,
 * והלך למזרחו של כבש כעשר אמות... רחוק מן הכבש שלשה טפחים"; "לא היו אוחזין נר, אלא לאור המערכה".
 *  · THE HEAP: COLS columns across the altar's top as the camera sees it; each column has its cover (burning or dead coals) over the
 *    inner ash, which lies only in the WINDOW (the visit's fixed place, hinted by a white stripe in a crack: the act's).
 *  · "הילך והילך" — TWO SWIPES: a swipe of the right thumb from a start column toward one edge clears the window's columns it passes
 *    (their cover is pushed out to that side's heap). A swipe that runs TOWARD the window from outside pushes coals INTO it (covers).
 *    Two swipes from the same point inside the window, one each way, open it all. A swipe once it is open mixes and covers it again
 *    (§3.5 "תנועה שלישית מערבבת אותן שוב"). Not open after two: the coals settle back, and one tries again (fewer points).
 *    LEVEL C (the morning after a festival, Tamid 2:2 ✓ "ברגלים לא היו מדשנין"): two layers — the top layer's window first, then the
 *    deep one under it, narrower and shifted: four swipes.
 *  · THE PAN: left = the pan's tilt (0 flat … 1 steep), right pushes it in at a column and lifts. Into it goes the top of the
 *    columns under it: ash where the window is open, else the cover. All ash = 40; ≤ 20 % other = 20; a burning coal in it = medium
 *    damage: pour it back and scoop again.
 *  · THE WAY DOWN THE KEVESH: STEPS steps; the right thumb's drag is the pace (0..1), each step tips the pan (alternately, more at a
 *    fast pace), the left tilts back. Past WARN the grains roll to the rim (seen, never a gauge); past 1 a coal falls on the kevesh
 *    (stays there; no damage beyond the points).
 *  · THE PLACE (level A marked by a stone; B by eye on the floor's stone rows): within 0.75 amah = 40, 2 = 20, else 10.
 *  · SCORE: the pan, the way down, the place: 40 each at best. No timer. */
export const DSH = { COLS: 11, STEPS: 8, WARN: 0.72, KICK: 0.34, BACK: 1.6, DAMP: 1.4, PAN_W: 1, GOOD_TILT: [0.3, 0.72] };
/** the windows by level and visit (columns, inclusive; fixed). Level C: [top window, deep window] */
export const WINDOWS = Object.freeze({
  1: [[4, 6], [3, 5], [5, 7]],
  2: [[3, 4], [6, 8], [2, 4], [5, 6]],
  3: [[[3, 7], [5, 6]], [[2, 6], [2, 3]], [[4, 8], [6, 7]]],
});

export function makeDeshen(o = {}) {
  const lv = o.lv | 0 || 1, N = DSH.COLS, n = o.n | 0;
  const W = lv === 3 ? WINDOWS[3][n % WINDOWS[3].length] : [WINDOWS[lv][n % WINDOWS[lv].length]];
  const cols = Array.from({ length: N }, (_, c) => ({ c, cover: 0, layer: 0, ash: false, mat: 'dead', h: 1 }));
  // the cover's material: burning (orange) toward the middle, dead (black) at the sides; heap height higher on the steep side
  const steep = n % 2 ? 1 : -1;   // (which side is steep, fixed by the visit: the side the window is NOT close to)
  for (const q of cols) { q.mat = Math.abs(q.c - (N - 1) / 2) < 2.5 ? 'burn' : 'dead'; q.h = 1 + 0.25 * Math.max(0, steep * (q.c - (N - 1) / 2)); }
  const M = {
    lv, N, cols, W, layer: 0, events: [], pts: 0, max: o.scoreless ? 0 : 40 * 3, dmg: { light: 0, medium: 0 }, done: false,
    phase: 'clear', swipes: 0, retries: 0, opened: false, steep, pan: [], tilt: 0.5, panTilt: 0, step: 0, pace: 0, fallen: 0, scoopTries: 0, kick: 0,
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (n, why) => { if (o.scoreless) return; M.pts += n; emit({ k: 'score', grade: n >= 40 ? 'gold' : n >= 20 ? 'good' : 'ok', n, why }); };
  const win = () => W[M.layer];
  const inWin = (c) => c >= win()[0] && c <= win()[1];
  function cover() { for (const q of cols) { q.cover = inWin(q.c) ? 1 + (lv === 3 && M.layer === 0 ? 1 : 0) : 1; q.ash = false; } M.swipes = 0; M.opened = false; }
  cover();
  M.window = () => win().slice();
  M.isOpen = () => cols.filter((q) => inWin(q.c)).every((q) => q.cover <= 0);
  /** a swipe from column `from` toward dir (−1 / +1) */
  M.swipe = (from, dir) => {
    if (M.phase !== 'clear' || M.done) return null;
    from = Math.max(0, Math.min(N - 1, Math.round(from))); dir = dir < 0 ? -1 : 1;
    M.swipes++;
    if (M.opened) {   // a swipe after it opened: mixes and covers again (§3.5)
      for (const q of cols) if (inWin(q.c)) { q.cover = 1; q.ash = false; }
      M.opened = false; emit({ k: 'cover', why: 'third' });
      return 'cover';
    }
    const [a, b] = win();
    const toward = (from < a && dir > 0) || (from > b && dir < 0);
    if (toward) { for (const q of cols) if (inWin(q.c)) q.cover = Math.max(q.cover, 1); emit({ k: 'cover', why: 'toward', from, dir }); return checkTwo('cover'); }
    let cleared = 0;
    for (const q of cols) { const on = dir > 0 ? q.c >= from : q.c <= from; if (on && inWin(q.c) && q.cover > 0) { q.cover = 0; cleared++; } }
    emit({ k: 'push', from, dir, cleared });
    if (M.isOpen()) return reveal();
    return checkTwo(cleared ? 'push' : 'miss');
  };
  function checkTwo(r) {
    if (M.swipes >= 2 && !M.isOpen() && lv === 1 && r !== 'cover') { M.swipes = 1; return r === 'miss' ? 'same' : r; }   // (level 1: what was swept stays swept; the other side still waits)
    if (M.swipes >= 2 && !M.isOpen()) { M.retries++; cover(); emit({ k: 'settle' }); return 'settle'; }
    return r;
  }
  function reveal() {
    if (lv === 3 && M.layer === 0) { M.layer = 1; emit({ k: 'reveal', deep: false }); cover(); for (const q of cols) if (!inWin(q.c)) q.cover = 0; return 'layer'; }
    M.opened = true; for (const q of cols) if (inWin(q.c)) q.ash = true;
    emit({ k: 'reveal', deep: lv === 3 });
    M.phase = 'scoop';
    return 'open';
  }
  /** LEFT: the pan's tilt 0..1 */
  M.setTilt = (t) => { M.tilt = Math.max(0, Math.min(1, t)); return M.tilt; };
  /** RIGHT: push the pan in at column c and lift */
  M.scoop = (c) => {
    if (M.phase !== 'scoop') return null;
    c = Math.max(0, Math.min(N - 1, Math.round(c))); M.scoopTries++;
    const under = cols.filter((q) => Math.abs(q.c - c) <= DSH.PAN_W);
    const good = M.tilt >= DSH.GOOD_TILT[0] && M.tilt <= DSH.GOOD_TILT[1];
    const pan = under.map((q) => (q.ash ? 'ash' : q.mat));
    if (!good) pan.splice(0, 1);   // (too flat or too steep: a smaller panful — the edge spills)
    M.pan = pan;
    const burn = pan.includes('burn'), other = pan.filter((m) => m !== 'ash').length / Math.max(1, pan.length);
    if (burn) { M.dmg.medium++; emit({ k: 'damage', level: 'medium', why: 'burning' }); emit({ k: 'pourBack', pan }); M.pan = []; return 'burning'; }
    const n = other === 0 && good ? 40 : other <= 0.2 ? 20 : 10;
    add(M.scoopTries > 1 ? Math.min(n, 20) : n, 'pan');
    emit({ k: 'scooped', pan, grade: n });
    M.phase = 'down'; M.panQ = n;
    return 'ok';
  };
  /** the way down: the pace (right, 0..1) and the counter-tilt (left, −1..1) for dt seconds */
  M.walk = (pace, counter, dt) => {
    if (M.phase !== 'down' || dt <= 0) return;
    M.pace = Math.max(0, Math.min(1, pace));
    const before = Math.floor(M.step);
    M.step = Math.min(DSH.STEPS, M.step + M.pace * dt * 1.6);
    if (Math.floor(M.step) > before && M.step < DSH.STEPS) { const sgn = Math.floor(M.step) % 2 ? 1 : -1; M.kick = sgn * DSH.KICK * (0.35 + M.pace); emit({ k: 'step', i: Math.floor(M.step) }); }
    M.panTilt += M.kick * dt * 3 - (counter || 0) * DSH.BACK * dt;
    M.kick *= Math.max(0, 1 - dt * 3);
    M.panTilt *= Math.max(0, 1 - DSH.DAMP * dt * 0.5);
    const a = Math.abs(M.panTilt);
    if (a > DSH.WARN && !M.warned) { M.warned = true; emit({ k: 'roll', side: Math.sign(M.panTilt) }); }
    if (a < DSH.WARN * 0.7) M.warned = false;
    if (a >= 1) { M.fallen++; M.panTilt = 0.4 * Math.sign(M.panTilt); emit({ k: 'fall', at: M.step }); }
    if (M.step >= DSH.STEPS) { M.phase = 'place'; add(M.fallen === 0 ? 40 : M.fallen === 1 ? 20 : 10, 'down'); emit({ k: 'downDone', fallen: M.fallen }); }
  };
  /** the place: the distance (amot) from the true place (10 amot east of the kevesh, 3 tefachim from it) */
  M.place = (d) => {
    if (M.phase !== 'place') return null;
    const n = d <= 0.75 ? 40 : d <= 2 ? 20 : 10;
    add(n, 'place'); emit({ k: 'placed', d, grade: n });
    M.done = true; M.phase = 'end'; emit({ k: 'done' });
    return n;
  };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1, bad = M.dmg.medium;
    const stars = share >= 0.8 && !bad ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max && !bad && !M.retries, dmg: { ...M.dmg }, out: { clean: M.panQ >= 40, ok: M.panQ >= 20, fallen: M.fallen } };
  };
  // the save point (§13.2: "when the pan is full")
  M.snapshot = () => (M.phase === 'down' || M.phase === 'place' ? { phase: 'down', pan: M.pan.slice(), panQ: M.panQ, pts: M.pts, retries: M.retries, scoopTries: M.scoopTries } : null);
  M.restore = (d) => { if (!d) return; M.phase = 'down'; M.pan = d.pan || []; M.panQ = d.panQ | 0; M.pts = d.pts | 0; M.retries = d.retries | 0; M.scoopTries = d.scoopTries | 0; M.opened = true; for (const q of cols) if (inWin(q.c)) { q.cover = 0; q.ash = true; } };
  return M;
}
