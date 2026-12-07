/* ── build 159 ── h159/m-nisuch.js — station 23 "ניסוך היין, החצוצרות והשיר" (spec §3.23; wave 3 nusach 1 §ה + nusach 2 §3 + nusach 3
 * §2, tools 9.1/9.2). Pure. Tamid 7:3 ✓ ("שחה לנסך, והסגן עומד על הקרן והסודרין בידו... תקעו והריעו ותקעו... הניף הסגן בסודרין,
 * והקיש בן ארזא בצלצל, ודברו הלויים בשיר. הגיעו לפרק תקעו והשתחוו העם"); the day's song Tamid 7:4 ✓; nine blasts Sukkah 5:5 ✓.
 * The child is THE SAGAN, the conductor — no time window (Patapon's call and answer without the beat; Rhythm Heaven's consistent cue).
 *  · THE POURING: as the pourer, LEFT tilts the jug, the wine runs into the cup: full without overflowing.
 *  · CALL AND ANSWER: the memune shows the opening's sequence once, in hand and sound (e.g. hold = tekia, three taps = terua, swipe up =
 *    the sudar). The child answers the same sequence; the trumpets and the sudar answer him at once. He starts when he wants. What is
 *    measured is the sequence. The sudar ONLY when the pourer's back bends (the source): early = the memune stops, the sign again (20).
 *  · THE SONG: the Levites sing; the melody's wave is drawn on the duchan. ONE CONSISTENT CUE (round 3): a BREATH = the wave stays up in
 *    the air (the last word blinks softly: the phrase is still open); A PEREK'S END = the wave comes down to the duchan's line and RESTS,
 *    the Levites hold the last note and wait for the child without limit. The sound is its own cue too (ChatGPT r3): a breath is a short
 *    lift, an end is a falling cadence and a held note. A sign on a breath: the trumpets stay silent, the memune shakes his head, the
 *    song goes on (no penalty; that perek gives 20 instead of 40). A sign on the rest: the tekia, and the people bow as a wave.
 *  · THE LIVE ANSWER: Levites and people answer every sign; three right in a row = "כל העזרה איתך" (Patapon's fever), the sound fills.
 *  · LEVELS: A the pouring and a sequence of two signs, one clear perek, no breaths · B the full sequence, three perakim, one breath each
 *    · C Shabbat / musaf: two songs (four perakim), sequences that change between perakim, two breaths each, a dimmer wave (the ear leads).
 * SCORE: the pouring 40 (full, no overflow) / 20; the sequence 40 (first time) / 20; each perek 40 (signed on its rest, no sign on a
 * breath) / 20. */
export const NS = { FULL: [0.86, 1.0], OVER: 1.04, BREATH: 1.3, SING: 2.2, BOW: 0.6 };
export const SIGNS = { T: 'תקיעה', R: 'תרועה', N: 'הנפת הסודרין' };
/** the opening's sequence and the perakim's plan by level (fixed, no luck) */
export function planFor(lv, n) {
  if (lv === 1) return { seq: ['T', 'N'], perakim: [{ breaths: 0 }] };
  if (lv === 2) return { seq: ['T', 'R', 'T', 'N'], perakim: [{ breaths: 1 }, { breaths: 1 }, { breaths: 1 }] };
  const a = n % 2 ? ['T', 'R', 'T', 'N'] : ['T', 'T', 'R', 'N'];
  return { seq: a, perakim: [{ breaths: 2 }, { breaths: 2 }, { breaths: 2, seq: ['T', 'R', 'T'] }, { breaths: 2 }] };
}
export function makeNisuch(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const P = planFor(lv, n);
  const M = {
    lv, n, events: [], pts: 0, done: false, phase: 'pour', fill: 0, over: false, plan: P, shown: false, answer: [], seqTries: 0, bowed: false, t: 0,
    pi: 0, seg: 0, segs: [], state: 'sing', flawed: false, row: 0, fever: false, max: 40 + 40 + P.perakim.length * 40, feat: true, early: 0,
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  // ── the pouring ──
  M.tilt = (a, dt) => {
    if (M.phase !== 'pour') return;
    if (a > 0.05) M.fill += a * dt * 0.45;
    if (M.fill > NS.OVER && !M.over) { M.over = true; emit({ k: 'overflow' }); }
  };
  M.stopPour = () => {
    if (M.phase !== 'pour' || M.fill < 0.5) return null;
    const ok = !M.over && M.fill >= NS.FULL[0]; add(ok ? 40 : 20, 'pour'); if (!ok) M.feat = false;
    emit({ k: 'poured', ok }); M.phase = 'call'; M.t = 0; return ok;
  };
  // ── the call and answer ──
  M.seq = () => (M.phase === 'perek' && M.plan.perakim[M.pi].seq) || M.plan.seq;
  M.showDone = () => { if (M.phase === 'call') { M.shown = true; M.phase = 'answer'; M.answer = []; M.t = 0; emit({ k: 'yourTurn' }); } };
  /** the pourer bows at a fixed time after the answer's start (when the sequence reaches the sudar) */
  M.time = (dt) => {
    M.t += dt;
    if (M.phase === 'answer') { const want = M.seq()[M.answer.length]; if (want === 'N' && !M.bowed && M.t > NS.BOW) { M.bowed = true; emit({ k: 'bow' }); } }
    if (M.phase === 'song') {
      const s = M.segs[M.seg]; if (!s) return;
      if (M.state === 'sing') { if (M.t >= s.dur) { M.t = 0; if (s.kind === 'breath') { M.state = 'breath'; emit({ k: 'breath' }); } else { M.state = 'rest'; emit({ k: 'rest', pi: M.pi }); } } }
      else if (M.state === 'breath' && M.t >= NS.BREATH) { M.t = 0; M.state = 'sing'; M.seg++; emit({ k: 'phrase' }); }
    }
  };
  /** a sign by the child: 'T' | 'R' | 'N' */
  M.sign = (s) => {
    if (M.phase === 'answer') {
      const want = M.seq()[M.answer.length];
      if (s === 'N' && !M.bowed) { M.early++; M.feat = false; emit({ k: 'early' }); M.answer = []; M.t = 0; M.seqTries++; return 'early'; }
      if (s !== want) { M.seqTries++; M.feat = false; emit({ k: 'wrong', want }); M.answer = []; M.bowed = false; M.t = 0; M.phase = 'call'; return 'wrong'; }
      M.answer.push(s); emit({ k: 'answered', s, i: M.answer.length - 1 });
      if (M.answer.length === M.seq().length) { add(M.seqTries === 0 ? 40 : 20, 'seq'); emit({ k: 'seqDone' }); startSong(); }
      return 'ok';
    }
    if (M.phase === 'song') {
      if (s !== 'T') return null;
      if (M.state === 'rest') {
        add(M.flawed ? 20 : 40, 'perek'); M.row = M.flawed ? 1 : M.row + 1;
        emit({ k: 'tekia', pi: M.pi }); emit({ k: 'bowWave', pi: M.pi, big: M.pi === M.plan.perakim.length - 1 });
        if (M.row >= 3 && !M.fever) { M.fever = true; emit({ k: 'fever' }); }
        M.pi++; M.flawed = false;
        if (M.pi >= M.plan.perakim.length) { M.done = true; M.phase = 'end'; emit({ k: 'ninth' }); emit({ k: 'done' }); }
        else startPerek();
        return 'tekia';
      }
      // a sign in the middle of a phrase, or on a breath: the trumpets stay silent, the memune shakes his head, the song goes on
      M.flawed = true; M.feat = false; M.row = 0; emit({ k: 'nod', on: M.state });
      return 'nod';
    }
    return null;
  };
  function startSong() { M.phase = 'song'; M.pi = 0; startPerek(); }
  function startPerek() {
    const p = M.plan.perakim[M.pi], segs = [];
    for (let i = 0; i < p.breaths; i++) segs.push({ kind: 'breath', dur: NS.SING * (0.8 + 0.15 * ((i + M.pi + n) % 3)) });
    segs.push({ kind: 'end', dur: NS.SING });
    M.segs = segs; M.seg = 0; M.state = 'sing'; M.t = 0; emit({ k: 'perek', pi: M.pi });
  }
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1, stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { feat: M.feat && M.fever } };
  };
  M.snapshot = () => (M.phase === 'call' && M.fill > 0 ? { phase: 'call', pts: M.pts, fill: M.fill } : null);
  M.restore = (d) => { if (!d) return; M.phase = d.phase; M.pts = d.pts | 0; M.fill = d.fill || 1; };
  return M;
}
