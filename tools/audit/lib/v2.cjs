// audit harness v2: the time dimension (bursts, the event log, the input lock), the static load, the edge cases and the exploit
// attempts. All of it plays the page like the v1 harness does (real touch / mouse; run-time wraps in the page, lib/session.cjs INIT),
// never the game's code. See ../README.md "v2".
const BURST_N = 8, BURST_TICKS = 2;   // 8 frames, 2 ticks of 50 ms of game time apart (0.7 s of game time in all)
const ESTIMATE = 'estimate without GPU';

// a dense run of frames from a frozen moment (the world stopped by the page at the event itself): frame 1 at the event, then
// BURST_TICKS ticks of the simulate loop (game time) between frames, one __T.render() per frame
async function burst(S, kind, claim, n = BURST_N, ticks = BURST_TICKS) {
  const out = { kind, at: claim, clock: 'game (the simulate loop\'s 50 ms ticks; the director\'s dt, clamp 0…250 ms)', stepMs: ticks * 50, frames: [], steps: [], note: 'CSS animations held while each frame is shot (CDP Animation.setPlaybackRate 0); the juice\'s requestAnimationFrame timers run on wall time: ' + ESTIMATE };
  for (let k = 1; k <= n; k++) {
    if (k > 1) { const st = await S.step(ticks); out.steps.push(st); }
    const rec = await S.frame(`burst-${kind}-${k}`, { burst: kind, k, gameSinceEventMs: null });
    if (rec) { rec.gameSinceEventMs = rec.tGame != null && claim.tGame != null ? rec.tGame - claim.tGame : null; out.frames.push(rec.file); }
  }
  S.log('burst', kind, out.frames.length, 'frames');
  return out;
}

// the failure: a still at the frozen moment, the world on for 2 s of game time, a second still
async function missPair(S, claim, name = 'miss') {
  const a = await S.still('play', name, { event: claim.why, frozen: true }, { keepPaused: true });
  const st = await S.step(40);
  const b = await S.still('play', name + '-2s', { event: claim.why, note: '2 s of game time after the failure' }, { keepPaused: true });
  return { at: claim, stills: [a && a.file, b && b.file], step: st, snap: await S.snap() };
}

// the page's v2 log → meta.profiles.<p>.eventLog
async function eventLog(S) {
  const d = await S.pg.evaluate(() => {
    const A = window.__AUD; if (!A) return null;
    const strip = (r) => { const o = { ...r }; delete o.base; delete o.noisy; return o; };
    return { inp: A.inp.map(strip), snd: A.snd, vib: A.vib, fb: A.fb, ev: A.ev, freezes: A.freezes, audioStarts: A.audioStarts, ac: A.acs.map((c) => c.state), tGame: Math.round(A.gms), tWall: Math.round(performance.now()), ticks: A.ticks };
  }).catch((e) => ({ error: e.message }));
  if (!d || d.error) return { error: d ? d.error : 'no __AUD' };
  // what each sound answered: the nearest marker within 80 ms of wall time (the same task as a rule)
  const marks = [];
  for (const r of d.inp) marks.push({ t: r.tWall, k: 'touch' });
  for (const e of d.ev) {
    if (e.src === 'juice') { const g = String(e.grade || ''); marks.push({ t: e.t, k: /perfect|gold/.test(g) ? 'perfect' : /miss|bad|fail|wrong|crack|err/.test(g) ? 'miss' : g === 'soft' ? 'soft' : 'success' }); }
    else if (e.src === 'log') marks.push({ t: e.t, k: /^quick/.test(e.text) ? 'perfect' : /^loss/.test(e.text) ? 'miss' : /^(perfect screen|end |finish)/.test(e.text) ? 'end' : 'other' });
    else if (e.src === 'sound') marks.push({ t: e.t, k: 'miss' });
    else if (/^juice-(result|big)/.test(e.src)) marks.push({ t: e.t, k: 'end' });
  }
  const PRI = ['end', 'miss', 'perfect', 'success', 'soft', 'touch', 'other'];
  const cat = (t) => { const near = marks.filter((m) => Math.abs(m.t - t) <= 80); if (!near.length) return 'other'; return near.map((m) => m.k).sort((a, b) => PRI.indexOf(a) - PRI.indexOf(b))[0]; };
  const sounds = d.snd.map((s) => ({ ...s, moment: cat(s.tWall) }));
  const byMoment = {}; for (const s of sounds) (byMoment[s.moment] = byMoment[s.moment] || []).includes(s.name) || byMoment[s.moment].push(s.name);
  const vib = d.vib.map((v) => ({ ...v, moment: cat(v.tWall) }));
  const inputs = d.inp.slice(0, 30).map((r) => ({
    i: r.i, pointer: r.pointer, button: r.button, x: r.x, y: r.y, target: r.target, probe: r.probe,
    input: { tWall: r.tWall, tGame: r.tGame },
    takenByGame: r.claimed,
    firstStateChange: r.st ? { ...r.st, clock: 'both (dGameMs: game, dWallMs: wall)' } : null,
    firstFeedback: r.fb ? { ...r.fb, clock: 'both (dGameMs: game, dWallMs: wall)', note: 'the feedback call in code; the pixels on screen: ' + ESTIMATE } : null,
    animationEnd: r.anim || (r.animPeak ? { pending: true, note: 'still running when the log was read' } : null),
  }));
  return {
    clocks: { tGame: 'game ms: the simulate loop\'s ticks as the director counts them (dt clamp 0…250 ms; a still pauses it)', tWall: 'performance.now() ms in the page', note: 'durations say their clock; any that depends on drawing is "' + ESTIMATE + '"' },
    inputs, inputCount: d.inp.length,
    sounds: sounds.slice(0, 80), soundsByMoment: byMoment, audioContext: d.ac, audioNodeStarts: d.audioStarts,
    soundNote: d.ac.length && d.ac.every((s) => s !== 'running') ? 'the AudioContext never ran in this headless browser: sfx.play names are what the game asked for (nothing audible was checked)' : 'sfx.play names as the game called them (game.sfx.play wrapped); direct sfx(name) calls are not seen',
    vibrate: vib.slice(0, 60),
    feedback: d.fb.slice(0, 80),
    freezes: d.freezes, endClock: { tGame: d.tGame, tWall: d.tWall, ticks: d.ticks },
  };
}

// the input lock after a success: from the frozen hit, a probing tap at the work point every ~100 ms of game time; taken = a game
// listener took it, or the state changed, or a feedback call followed within one tick
async function lockProbe(S, claim, maxMs = 2500) {
  const last = await S.ev(() => { const L = window.__AUD.inp.filter((r) => !r.probe); const r = L[L.length - 1]; return r ? { at: [r.x, r.y], src: 'the last input before the success (' + r.target + ')' } : null; }).catch(() => null);
  const out = { clock: 'game', from: 'the first success (frozen at its feedback call)', probes: [], lockMs: null, method: 'a tap where the last input before the success went down (else the hint / act point) every 100 ms of game time; taken = a game pointer listener took it (stopPropagation / preventDefault), or the minigame\'s state changed within 50 ms of game time' };
  for (let k = 0; k * 100 <= maxMs; k++) {
    if (k > 0) await S.step(1);
    // the probe point: where the player's own last input before the success went down (a valid input there a moment ago), else the hint / act point
    const p = last || await S.actPoint();
    const i0 = await S.ev(() => { window.__AUD.probing = 1; return window.__AUD.inp.length; }).catch(() => 0);
    await S.tap(p.at[0], p.at[1]);
    await S.step(1);
    const r = await S.ev((i) => { const A = window.__AUD; A.probing = 0; const q = A.inp[i]; return q ? { claimed: q.claimed, st: q.st, fb: q.fb, tGame: q.tGame } : null; }, i0).catch(() => null);
    const taken = !!(r && (r.claimed || r.st));   // (a feedback call alone may be the previous step's own: noted, not counted)
    out.probes.push({ k, gameSinceHitMs: r ? r.tGame - claim.tGame : null, at: p.at, src: p.src, taken, how: r ? (r.claimed ? 'listener' : r.st ? 'state:' + r.st.what.join(',') : r.fb ? 'not taken (a feedback call followed: ' + r.fb.kind + ' ' + r.fb.name + ')' : 'not taken') : 'no pointer event seen' });
    if (taken) { out.lockMs = r.tGame - claim.tGame; break; }
  }
  if (out.lockMs == null) out.lockMs = '>' + maxMs + ' (no probe taken: a lock, or the probe point is not a valid input at this moment)';
  return out;
}

// the screen's work point and a few "elsewhere" points on the world canvas (not on HUD buttons)
async function points(S) {
  const p = await S.actPoint();
  const free = await S.ev(() => {
    const W = innerWidth, H = innerHeight, ok = (x, y) => { const e = document.elementFromPoint(x, y); return e && (e.tagName === 'CANVAS' || (e.classList && e.classList.contains('h109-touch'))); };
    const out = []; for (const [fx, fy] of [[0.08, 0.5], [0.92, 0.3], [0.5, 0.18], [0.15, 0.85], [0.88, 0.82], [0.3, 0.3], [0.7, 0.6]]) { const x = Math.round(W * fx), y = Math.round(H * fy); if (ok(x, y)) out.push([x, y]); }
    return out;
  }).catch(() => []);
  return { work: p.at, workSrc: p.src, free };
}

const delta = (a, b) => {
  const d = {}; for (const k of ['score', 'dinars', 'i', 'progress', 'hits', 'misses', 'ends', 'saveBytes']) if (a && b && typeof a[k] === 'number' && typeof b[k] === 'number') d[k] = Math.round((b[k] - a[k]) * 1000) / 1000;
  return d;
};
const stepDone = (a, b) => !!(a && b && ((b.i > a.i) || (b.progress > a.progress + 0.001) || (b.hits > a.hits) || (a.act && !b.act && b.phase !== a.phase)));
const errsSince = (S, n0) => ({ console: S.errs.console.slice(n0.c, n0.c + 8), page: S.errs.page.slice(n0.p, n0.p + 8) });
const errMark = (S) => ({ c: S.errs.console.length, p: S.errs.page.length });

// let the world run a little (wall ms) and handle a freeze the inputs may have caused (released at once: no evidence wanted here)
async function settle(S, ms) { const t = Date.now(); while (Date.now() - t < ms) { await S.sleep(200); const fr = await S.ev(() => window.__AUD && window.__AUD.frozen && window.__AUD.frozen.kind).catch(() => null); if (fr) await S.release(); } }

// the stuck-state check after a gesture: fingers still held by the page, the act still waiting, a fresh tap taken
async function stuckCheck(S, P) {
  await settle(S, 900);
  const s = await S.snap();
  const i0 = await S.ev(() => window.__AUD.inp.length).catch(() => 0);
  await S.tap(P.work[0], P.work[1]); await settle(S, 500);
  const r = await S.ev((i) => { const q = window.__AUD.inp[i]; return q ? { claimed: q.claimed, st: q.st && q.st.what, fb: q.fb && q.fb.kind } : null; }, i0).catch(() => null);
  return { pointersStillDown: s.pointersDown, nextTapTaken: !!(r && (r.claimed || r.st || r.fb)), nextTap: r, state: { phase: s.phase, act: s.act, line: s.line, modal: s.modal } };
}

// a clearly wrong step without a driver's help: a ladder of wrong gestures, until the page reports a failure (the freeze 'miss')
async function genericMiss(S, P, log) {
  const tries = [
    ['fling: a very fast drag across the work point', async () => { const [x, y] = P.work; await S.drag(x - 120, y + 10, x + 160, y - 30, 90); }],
    ['12 fast taps on the work point (over-striking)', async () => { for (let i = 0; i < 12; i++) { await S.tap(P.work[0], P.work[1]); await S.sleep(40); } }],
    ['drag from the work point to the far corner (wrong place)', async () => { const [x, y] = P.work; await S.drag(x, y, x < S.W / 2 ? S.W - 30 : 30, y < S.H / 2 ? S.H - 30 : 30, 400); }],
    ['hold the work point 2.5 s, then let go (wrong timing)', async () => { const [x, y] = P.work; if (S.P.hasTouch) { await S.touch('touchStart', [[x, y]]); await S.sleep(2500); await S.touchEnd(); } else { await S.pg.mouse.move(x, y); await S.pg.mouse.down(); await S.sleep(2500); await S.pg.mouse.up(); } }],
    ['taps on the world away from the work point', async () => { for (const [x, y] of P.free.slice(0, 4)) { await S.tap(x, y); await S.sleep(150); } }],
  ];
  for (const [what, fn] of tries) {
    await fn().catch(() => null);
    const t = Date.now();
    while (Date.now() - t < 2500) { const fr = await S.ev(() => window.__AUD && window.__AUD.frozen && window.__AUD.frozen.kind).catch(() => null); if (fr === 'miss') return what; if (fr) await S.release(); await S.sleep(200); }
    log('generic miss: no failure from', what);
  }
  return null;
}

module.exports = { burst, missPair, eventLog, lockProbe, points, delta, stepDone, errsSince, errMark, settle, stuckCheck, genericMiss, ESTIMATE, BURST_N, BURST_TICKS };
