/* ── build 159 ── h159/m-dam.js — station 13 "שחיטה, קבלה, הולכה וזריקה" (spec §3.13; wave 3 nusach 1 §ב + nusach 2 §1, tools 9.3/9.3).
 * Pure. Tamid 4:1 ✓ ("מעקדין אותו... שחט השוחט וקבל המקבל, בא לו לקרן מזרחית צפונית ונותן מזרחה צפונה, מערבית דרומית ונותן מערבה
 * דרומה, ושירים היה שופך על יסוד דרומית"); Zevachim 5:4 ✓ ("שתי מתנות שהן ארבע"); Middot 3:1 ✓ (the line: the olah's blood under it).
 * DAM25: "דם כן, פגר לא" — the slaughter behind the linen screen; the blood a dark matter in the vessel and on the wall, no spatter; a
 * perfect gift lights the line GOLD, never red.
 *  · THE BINDING: both thumbs fold the foreleg and the hind leg together (a short moment). The slaughter: behind the screen, 2 s quiet.
 *  · THE RECEIVING (Happy Glass's fill line, Puddle's liquid): the stream from the screen's opening sways slowly (a fixed sine, no luck);
 *    LEFT moves the mizrak under it. What is not caught is not seen; the score is the caught share.
 *  · THE CARRYING, "the mizrak does not rest" (its rim is sharp [ב]): steps on the right; each step rocks the surface, LEFT holds it
 *    level; a careful step (a long press) rocks it less. Over the edge = a little lost (no damage word, fewer points).
 *  · THE GIFT as one continuous stroke round the corner (not a shot): RIGHT draws the arc over the two faces, LEFT's tilt sets the height.
 *    The line WAKES before it is crossed (it trembles, the buzz rises: round 2). Over the line: level A the memune catches the hand
 *    (no pasul); levels B–C it is pasul (an olah's blood over the line) — the line flashes, one sentence, ANOTHER LAMB is brought (≤ 3 s,
 *    עוזר ההר) and the mizrak comes back FULL at the zerika's start; what he already did right (receiving, carrying) keeps its points.
 *    Celeste's small unit of failure (both tools r1/r2).
 *  · THE REST: a slow pour on the south yesod; a tilt too steep splashes (20).
 *  · LEVEL C: between the evenings (the slaughter at the NE ring, Tamid 4:1 ✓), low light, and the day's west wind lifting the stroke —
 *    the tilt must make up for it.
 * SCORE: receiving 40/20/10 by the caught share; carrying 40 (no loss) / 20 / 10; each gift 40 (both faces, under the line, the line not
 * woken) / 20 (woken or one face thin) / 10 (pasul or caught); the rest 40 / 20. */
export const DM = { CATCH: 0.13, FILL: 1, STEPS: 8, TIP: 0.55, LINE: 1, WAKE: 0.82, FACE: 0.3, POUR: 0.5, WIND: 0.16 };
export function makeDam(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const gifts = lv === 1 ? ['ne'] : ['ne', 'sw'];
  const M = {
    lv, n, events: [], pts: 0, done: false, phase: 'akeda', fold: [false, false], t: 0, streamX: 0, cupX: 0, fill: 0, flow: 0, caught: 0,
    step: 0, tilt: 0, rock: 0, lost: 0, gifts, gi: 0, stroke: null, height: 0.5, woke: false, pasul: 0, caughtHand: 0, rest: 0, splash: false,
    wind: lv === 3 ? DM.WIND : 0, max: 0, record: [], feat: true,
  };
  M.max = 40 + (lv >= 2 ? 40 : 0) + gifts.length * 40 + (lv >= 2 ? 40 : 0);
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  M.foldLeg = (i, on) => { if (M.phase !== 'akeda') return; M.fold[i] = !!on; if (M.fold[0] && M.fold[1]) { emit({ k: 'bound' }); M.phase = 'screen'; M.t = 0; } };
  /** time: the screen's quiet, the stream, the carrying's rocking */
  M.time = (dt) => {
    M.t += dt;
    if (M.phase === 'screen' && M.t >= 2) { M.phase = 'kabbala'; M.t = 0; M.flow = 1; emit({ k: 'stream' }); }
    if (M.phase === 'kabbala') {
      M.streamX = 0.32 * Math.sin(M.t * 0.9 + n) * Math.min(1, M.t / 2);
      const total = 1.15, rate = 0.12;
      if (M.flow > 0) {
        const q = rate * dt, inCup = Math.abs(M.cupX - M.streamX) < DM.CATCH;
        if (inCup && M.fill < DM.FILL) { M.fill = Math.min(DM.FILL, M.fill + q); M.caught += q; }
        M.flow -= q / total;
        if (M.flow <= 0) {
          const share = M.caught / (total * rate / rate);   // (the stream's whole volume = total)
          const s = Math.min(1, M.caught / 0.95);
          add(s >= 0.9 ? 40 : s >= 0.7 ? 20 : 10, 'kabbala'); emit({ k: 'received', s, share });
          if (M.fill < 0.6) M.fill = 0.6;   // (the stream gives enough for the gifts: the score already tells the loss)
          M.phase = lv === 1 ? 'zerika' : 'holacha'; M.t = 0;
        }
      }
    }
    if (M.phase === 'holacha') {
      M.rock *= Math.pow(0.35, dt);
      M.tilt += M.rock * dt * 3;
      if (Math.abs(M.tilt) > DM.TIP) { M.lost++; M.fill = Math.max(0.6, M.fill - 0.04); M.tilt *= 0.4; M.rock *= 0.3; emit({ k: 'spill' }); }
    }
    if (M.phase === 'rest') { /* the pour is driven by M.pour */ }
  };
  M.moveCup = (x) => { if (M.phase === 'kabbala') M.cupX = Math.max(-0.6, Math.min(0.6, x)); };
  /** LEFT's correction while carrying (−1..1) */
  M.level = (d, dt) => { if (M.phase === 'holacha') M.tilt -= d * dt * 2.4; };
  M.walk = (careful) => {
    if (M.phase !== 'holacha') return;
    M.step++; M.rock += (M.step % 2 ? 1 : -1) * (careful ? 0.18 : 0.42) * (M.step % 3 === 0 ? 1.4 : 1);
    emit({ k: 'step', i: M.step, careful: !!careful });
    if (M.step >= DM.STEPS) { add(M.lost === 0 ? 40 : M.lost === 1 ? 20 : 10, 'holacha'); emit({ k: 'arrived' }); M.phase = 'zerika'; M.t = 0; }
  };
  M.corner = () => M.gifts[M.gi];
  /** the stroke round the corner: u along the two faces (−1 … 0 the first face, 0 … 1 the second), h = the tilt's height (0..1, the line
   *  at DM.LINE); the wind lifts it at level C */
  M.strokeAt = (u, tiltH) => {
    if (M.phase !== 'zerika') return null;
    const h = Math.max(0, tiltH + M.wind);
    if (!M.stroke) M.stroke = { a: 0, b: 0, top: 0, n: 0 };
    const S = M.stroke; S.n++;
    if (u < 0) S.a = Math.max(S.a, -u); else S.b = Math.max(S.b, u);
    S.top = Math.max(S.top, h);
    if (h >= DM.WAKE && !M.woke) { M.woke = true; emit({ k: 'wake' }); }
    if (h >= DM.LINE) {
      if (lv === 1) { M.caughtHand++; emit({ k: 'caught' }); S.top = DM.WAKE; return 'caught'; }
      M.pasul++; M.feat = false; emit({ k: 'pasul' }); M.phase = 'pasul'; M.t = 0; return 'pasul';
    }
    return 'ok';
  };
  /** after a pasul: the new lamb brought, the mizrak back FULL at the zerika's start (≤ 3 s in the act) */
  M.again = () => { if (M.phase !== 'pasul') return; add(10, 'pasul'); M.stroke = null; M.woke = false; M.fill = 1; M.phase = 'zerika'; M.retry = true; emit({ k: 'again' }); };
  M.strokeEnd = () => {
    if (M.phase !== 'zerika' || !M.stroke) return null;
    const S = M.stroke; M.stroke = null;
    if (S.a < 0.12 && S.b < 0.12) return null;   // (a touch, not a stroke)
    const both = S.a >= DM.FACE && S.b >= DM.FACE;
    let g = both ? 40 : 20; if (M.woke || M.caughtHand) g = Math.min(g, 20);
    if (M.retry) { M.retry = false; }
    else add(g, 'gift');
    if (M.woke || !both) M.feat = false;
    M.record.push({ corner: M.corner(), a: S.a, b: S.b, top: S.top, both });
    emit({ k: 'gift', corner: M.corner(), both, g });
    M.woke = false; M.caughtHand = 0; M.fill = Math.max(0.25, M.fill - 0.3);
    M.gi++;
    if (M.gi >= M.gifts.length) {
      if (M.retryLeft) { M.retryLeft = false; }
      if (lv === 1) finish(); else { M.phase = 'rest'; emit({ k: 'toRest' }); }
    } else emit({ k: 'nextCorner', corner: M.corner() });
    return g;
  };
  /** the rest on the south yesod: tilt (0..1); too steep = a splash */
  M.pour = (tilt, dt) => {
    if (M.phase !== 'rest') return;
    if (tilt > DM.POUR + 0.25 && !M.splash) { M.splash = true; emit({ k: 'splash' }); }
    M.rest = Math.min(1, M.rest + Math.max(0, tilt) * dt * 0.5);
    if (M.rest >= 1) { add(M.splash ? 20 : 40, 'rest'); finish(); }
  };
  function finish() { M.done = true; M.phase = 'end'; emit({ k: 'goldLine' }); emit({ k: 'done' }); }
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1, stars = share >= 0.8 && !M.pasul ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.pts >= M.max, dmg: { light: 0, medium: M.pasul }, out: { feat: M.feat && M.pts >= M.max } };
  };
  M.snapshot = () => (M.phase === 'zerika' && !M.stroke ? { phase: 'zerika', pts: M.pts, gi: M.gi, fill: M.fill } : null);
  M.restore = (d) => { if (!d) return; M.phase = d.phase; M.pts = d.pts | 0; M.gi = d.gi | 0; M.fill = d.fill || 1; M.fold = [true, true]; };
  return M;
}
