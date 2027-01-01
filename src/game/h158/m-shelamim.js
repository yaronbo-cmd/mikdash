/* ── build 158 ── h158/m-shelamim.js — the work card "שלמים" (family 2; spec §4.2; wave 2 nusach 2 §ו + round 3 for Gemini, tools
 * 9.1/9.2). Pure. The card is written out in full here (§4.1: every card written before code).
 * THE NEW LAW, big at the card's top: "בכל העזרה" (Zevachim 5:7 [ב]: "שלמים קדשים קלים, שחיטתן בכל מקום בעזרה... החזה והשוק נאכל
 * לכהנים... נאכלין בכל העיר לכל אדם, בכל מאכל, לשני ימים ולילה אחד"); the eimurim (Lev 3:3–4, 9 — the fat, the two kidneys, the
 * lobe of the liver; of a sheep also the fat tail); the waving: Menachot 5:6 [ב] "מוליך ומביא, מעלה ומוריד".
 *  1. THE RECEIVING at Nikanor's gate: the owner and his animal; one look with the lens (the olah's language, fast): whole or not.
 *  2. SEMICHA: both thumbs on its head (the olah's lock).
 *  3. THE PLACE — read the detail, then plan (Papers, Please + Mini Metro, both tools):
 *     · level A: the card says "שלמים: בכל העזרה"; three free kosher places, each with its own walking way; other kohanim walk FIXED
 *       ways (the day's board, never random). Drag the owner to a free place WITHOUT blocking a kohen's way (a block = he stops and
 *       waits, 10 less). The north is kosher too.
 *     · level B: the owner does not say "שלמים": two owners IN A ROW, each says his sentence — "הרי עלי עולה" (north!) and "שלמי שמחה
 *       לחג" (the whole court) — read each one anew.
 *     · level C (a festival on the day's board, Gemini r3 "the changing condition"): a small board at Nikanor: "היום: הצפון תפוס בעולות
 *       ראייה" (an olat re'iyah is an olah: slaughtered in the north); the shelamim go to a free place in the south or east.
 *  4. THE BLOOD: עוזר ההר behind a linen screen (rank 3).
 *  5. THE SORTING into three bowls — to the altar / to the kohanim / to the owner (Papers, Please + PlateUp!); at the end the three
 *     bowls side by side, a flash on each one filled right.
 *  6. THE WAVING: both thumbs under the breast and thigh (the owner's hands under, the kohen's under his), forward-back, up-down.
 *  7. THE BURNING of the eimurim on the child's own pyre. THE END: the owner leaves with the meat; in the small Jerusalem a family eats
 *     "two days and one night".
 *  SCORE: receiving 40, semicha 40, each place 40 (a block −10, a wrong area = the memune stops: 10), sorting 40/20/10, waving 40,
 *  burning 40. No timer. */
export const SH = { BLOCK: 2.2, LOCK: 48, HOLD: 0.6 };
/** the court's free places this visit (x, z in the world; area) and the kohanim's fixed ways (polylines), by level and visit */
export function courtFor(lv, n) {
  const P = [
    // (27.12, the testers: the places lay over the whole court and no one picture held them; they are now along its east, in one look)
    { id: 'p1', x: -18.5, z: -24.5, area: 'north' }, { id: 'p2', x: -7, z: -21.5, area: 'north' },
    { id: 'p3', x: -8, z: 17.5, area: 'south' }, { id: 'p4', x: -18.5, z: 22.5, area: 'south' }, { id: 'p5', x: -8, z: -9, area: 'east' },
  ];
  const ways = [
    [[-22, -28], [-5, -28]], [[-14, -38], [-14, 30]], [[-21, 27], [-5, 27]], [[-12.5, -38], [-12.5, -19]],
  ];
  const use = [[0, 1], [1, 2], [2, 3], [0, 3]][n % 4].map((i) => ways[i]);
  return { places: P, ways: use, northBusy: lv === 3 };
}
export const OWNERS = Object.freeze({
  olah: { say: 'הרי עלי עולה', kind: 'olah' },
  simcha: { say: 'שלמי שמחה לחג', kind: 'shelamim' },
  nedava: { say: 'שלמים לה׳ בנדבה', kind: 'shelamim' },
});
export function ownersFor(lv, n) { if (lv === 1) return ['nedava']; return n % 2 ? ['simcha', 'olah'] : ['olah', 'simcha']; }
export const PARTS2 = Object.freeze([
  { id: 'chelev', name: 'החלב', to: 'altar' }, { id: 'klayot', name: 'שתי הכליות', to: 'altar' }, { id: 'yoteret', name: 'יותרת הכבד', to: 'altar' },
  { id: 'alya', name: 'האליה', to: 'altar', sheep: true },
  { id: 'chaze', name: 'החזה', to: 'kohen' }, { id: 'shok', name: 'השוק', to: 'kohen' },
  { id: 'basar1', name: 'בשר', to: 'owner' }, { id: 'basar2', name: 'בשר', to: 'owner' },
]);
export const BOWLS = Object.freeze({ altar: 'למזבח', kohen: 'לכהנים', owner: 'לבעלים' });
const segDist = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz; const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
export function makeShelamim(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, sheep = n % 2 === 0;
  const court = courtFor(lv, n), owners = ownersFor(lv, n);
  const parts = PARTS2.filter((p) => !p.sheep || sheep).map((p) => ({ ...p, bowl: null }));
  const M = {
    lv, n, sheep, events: [], pts: 0, done: false, phase: 'inspect', court, owners, oi: 0, placedAt: [], blocks: 0, stops: 0, sortStops: 0,
    parts, lock: { L: false, R: false }, hold: 0, wave: [], waveNeed: ['fwd', 'back', 'up', 'down'],
    max: o.scoreless ? 0 : 40 * (2 + owners.length + 3), mum: n % 3 === 2 ? 'ozen' : null, inspected: false,
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  const go = (ph) => { M.phase = ph; emit({ k: 'phase', phase: ph }); };
  // 1. receiving: the animal brought is whole, or (every third visit) has a notched ear and the owner brings another
  M.verdict = (say) => {
    if (M.phase !== 'inspect') return null;
    const right = (say === 'mum') === !!M.mum;
    if (!right) { M.stops++; emit({ k: say === 'mum' ? 'again' : 'show', mum: M.mum }); return 'wrong'; }
    if (M.mum) { M.mum = null; emit({ k: 'owner-back' }); return 'next'; }
    add(M.stops ? 20 : 40, 'inspect'); go('semicha'); return 'right';
  };
  // 2. semicha
  M.thumb = (side, on, dist) => { if (M.phase !== 'semicha') return; M.lock[side] = !!on && dist <= SH.LOCK; };
  M.step = (dt) => { if (M.phase !== 'semicha') return; if (M.lock.L && M.lock.R) { M.hold += dt; if (M.hold >= SH.HOLD) { add(40, 'semicha'); go('place'); emit({ k: 'say', i: 0, say: OWNERS[owners[0]].say }); } } else M.hold = 0; };
  // 3. the place
  M.owner = () => OWNERS[owners[M.oi]] || null;
  M.areaOf = (x, z) => (z <= -17 ? 'north' : x > -24 && z < 12 && z > -17 ? 'east' : 'south');
  M.blocking = (x, z) => court.ways.some((w) => { for (let i = 0; i < w.length - 1; i++) if (segDist([x, z], w[i], w[i + 1]) < SH.BLOCK) return true; return false; });
  /** drop the current owner at (x, z) */
  M.lead = (x, z) => {
    if (M.phase !== 'place') return null;
    const ow = M.owner(), area = M.areaOf(x, z);
    if (ow.kind === 'olah' && area !== 'north') { M.stops++; emit({ k: 'stop', why: 'olahNorth' }); return 'stop'; }
    if (ow.kind === 'shelamim' && court.northBusy && area === 'north') { M.stops++; emit({ k: 'stop', why: 'busy' }); return 'stop'; }
    const block = M.blocking(x, z);
    if (block) { M.blocks++; emit({ k: 'block', x, z }); }
    add(block ? 30 : 40, 'place');
    M.placedAt.push({ x, z, area, kind: ow.kind });
    emit({ k: 'led', x, z, area, i: M.oi });
    M.oi++;
    if (M.oi < owners.length) { emit({ k: 'say', i: M.oi, say: M.owner().say }); return 'next'; }
    go('blood'); return 'ok';
  };
  M.bloodDone = () => { if (M.phase === 'blood') go('sort'); };
  // 5. sorting
  M.sort = (id, bowl) => {
    if (M.phase !== 'sort') return null;
    const p = M.parts.find((q) => q.id === id); if (!p || p.bowl) return null;
    if (p.to !== bowl) { M.sortStops++; emit({ k: 'sortStop', id, want: p.to, got: bowl }); return 'stop'; }
    p.bowl = bowl; emit({ k: 'sorted', id, bowl });
    if (M.parts.every((q) => q.bowl)) { add(M.sortStops <= 1 ? 40 : M.sortStops === 2 ? 20 : 10, 'sort'); /* (rule 67 round 1, Gemini: the first wrong bowl only bounces back) */ emit({ k: 'bowls' }); go('wave'); }
    return 'ok';
  };
  // 6. the waving: a motion of both thumbs together
  M.waveMove = (dir) => {
    if (M.phase !== 'wave') return null;
    const want = M.waveNeed[M.wave.length];
    if (dir !== want) { emit({ k: 'waveWrong', want }); return 'wrong'; }
    M.wave.push(dir); emit({ k: 'waved', dir, n: M.wave.length });
    if (M.wave.length >= M.waveNeed.length) { add(40, 'wave'); go('burn'); }
    return 'ok';
  };
  // 7. burning
  M.burn = (onPyre) => { if (M.phase !== 'burn') return null; if (!onPyre) return 'miss'; add(40, 'burn'); emit({ k: 'burnt' }); M.done = true; go('end'); emit({ k: 'owner-leaves' }); return 'ok'; };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1;
    const stars = share >= 0.8 && M.stops <= 1 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max && !M.stops, dmg: { light: 0, medium: 0 }, out: { blocks: M.blocks } };
  };
  M.snapshot = () => (['sort', 'wave', 'burn'].includes(M.phase) ? { phase: M.phase, pts: M.pts, parts: M.parts, wave: M.wave } : null);
  M.restore = (d) => { if (!d) return; M.phase = d.phase; M.pts = d.pts | 0; M.parts = d.parts || M.parts; M.wave = d.wave || []; };
  return M;
}
