/* ── u148 ── shir/view.js — the screen of "שיר הלויים" (spec gal-3 §2.2–2.5, §2.12; the feel of Magic Tiles 3).
 * One canvas over the whole root: the Levites' stand at night in the centre (the great golden lamps of Simchat Beit HaShoevah; the
 * eight torches from level 22 and in the endless night), two pairs of dark stone lanes at the sides with gold tiles falling, the hit
 * line, and the instrument pads under it (kinnor, nevel, chalil, tziltzal). The HUD in CSS px: the goal board (260×52, top centre:
 * the song's progress, three star points, "בית 1 / 3"), the strings under it (28 px each), the streak in the middle. DOM: the pause
 * button (48×48, top left) and its menu (המשך · כיול קצב · התחל מחדש · יציאה), the "חדש" cards, the opening card ("נגן"), the
 * calibration, the "מכוונים את הכינורות…" screen, and the big "שוב" (88 px) after a fail.
 *   playShir(o) → Promise<{ outcome: 'done'|'quit', grade, judge, chart, shown, prefs }>
 *   o: { root, song, cal:{ L, s, dbpm }, n, title, endless?:{ seed, target, songs }, sfx, haptic, prefs, cards, muted }
 * The clock: the song time (§2.5): songNow = audio time − t0 − D. The audio time of a touch comes from its event.timeStamp through the
 * pair (ctx.currentTime, performance.now()) sampled every frame (the upper envelope over the last 30 frames: currentTime moves in
 * render quanta), so the drawing and the judging use one clock. Muted (no audio context): the page's clock, the beat shown by light.
 * Test mode (window.__U148_TEST = { songClock:'frames' }): the song time moves 1/60 s a frame; window.__U148_SHIR = { play(), tap(lane,
 * t), up(lane, t), pause(), resume(), state(), layout() } (robots inject taps in song time). */
import { makeJudge, buildChart, buildEndless, extendEndless, lanesFor, laneAt, calibrate, delayOf, Q_HE, CAL_BEATS, CAL_BPM, hand } from './model.js';
import { instrument } from '../../olam/tnu-neginah.js';   // ── tzevet-10 ──
import { OR } from '../../olam/tnu-or.js';
import { man } from '../../dmuyot/tmuna.js';
import { GOVA1 } from '../../dmuyot/gova.js'; import { leviId } from '../../olam/leviim/duchan.js';   // ── leviim ──
import { makeAudio, accompEvents, LOOK } from './audio.js';
import { GOAL_LINE, SOURCES, TORCHES_SRC, endlessBars, endlessGrade } from './levels.js';

const now = () => (globalThis.performance ? performance.now() : Date.now());
const REDUCED = (() => { try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })();
const FONT = '"Heebo","Assistant","Arial Hebrew",system-ui,sans-serif', SERIF = '"Frank Ruhl Libre","David Libre","Times New Roman",serif';
const TAU = Math.PI * 2;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// the pads: the instruments of Arakhin 2:3–6, the colours of the old "שיר הלויים" (src/games/levites.js, copied)
export const PADS = [
  { id: 'kinor', he: 'כינור', col: '#C98A22', lit: '#FFD56A' },
  { id: 'nevel', he: 'נבל', col: '#2F63A8', lit: '#8EC2FF' },
  { id: 'chalil', he: 'חליל', col: '#2E7D4F', lit: '#86E0A6' },
  { id: 'tziltzal', he: 'צלצל', col: '#A3352F', lit: '#FF8A7A' },
];
const GOLD = ['#FFF6C8', '#FFD45A', '#E8A317', '#A8650A'];

const CSS = `
.sh-wrap{position:absolute;inset:0;overflow:hidden;background:#120C24;touch-action:none;-webkit-user-select:none;user-select:none;direction:rtl;font-family:${FONT};color:#FFF6E0;-webkit-tap-highlight-color:transparent}
.sh-cv{position:absolute;left:0;top:0;display:block}
.sh-pause{position:absolute;left:8px;top:0;width:48px;height:48px;border-radius:50%;border:0;cursor:pointer;z-index:3;padding:0;
 background:radial-gradient(circle at 35% 30%,#FFF1C4,#E2A93A 60%,#9A6412);box-shadow:0 3px 0 #6E4708,0 6px 14px rgba(0,0,0,.4);color:#3A2304;font:900 17px/48px ${FONT};touch-action:manipulation}
.sh-pause:active{transform:scale(.92)}
.sh-ov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(12,6,22,.66);z-index:5;backdrop-filter:blur(2px)}
.sh-ov.on{display:flex}
.sh-card{min-width:270px;max-width:min(460px,88vw);max-height:94%;overflow:auto;padding:12px 20px 14px;border-radius:22px;text-align:center;color:#4A2A08;
 background:linear-gradient(#FFF8E6,#F3DDAE);box-shadow:0 0 0 3px #E2B860,0 0 0 6px rgba(255,255,255,.3),0 14px 40px rgba(0,0,0,.55);animation:sh-in .26s cubic-bezier(.3,1.5,.5,1)}
@keyframes sh-in{from{transform:scale(.75);opacity:0}to{transform:none;opacity:1}}
.sh-card h2{margin:0 0 2px;font:900 22px/1.25 ${SERIF}}
.sh-card .sh-sub{margin:0 0 4px;font:900 22px/1.25 ${SERIF};color:#8A5A10}
.sh-card p{margin:2px 0 6px;font:600 14px/1.4 ${FONT};color:#6A4818}
.sh-card small{display:block;margin:2px 0;font:500 11.5px/1.35 ${FONT};color:#8A6A38}
.sh-new{display:inline-block;margin-bottom:4px;padding:2px 12px;border-radius:999px;background:linear-gradient(#FFE27A,#F0A81C);color:#3A2200;font:900 13px/1.5 ${FONT};box-shadow:0 2px 0 #A8640A}
.sh-btn{display:block;width:100%;min-height:48px;margin-top:8px;border:0;border-radius:16px;cursor:pointer;font:900 19px ${FONT};touch-action:manipulation}
.sh-btn:active{transform:scale(.95)}
.sh-btn.go{background:linear-gradient(#FFF3A0,#FFD43A 45%,#F2A81D);color:#3A2200;box-shadow:0 4px 0 #A8640A,inset 0 2px 0 rgba(255,255,255,.7)}
.sh-btn.mid{background:linear-gradient(#9AD7FF,#3D8AD6 55%,#1F5DA6);color:#fff;box-shadow:0 4px 0 #123A6A;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.sh-btn.out{background:linear-gradient(#F3E9DA,#D8C6AA);color:#5A3A12;box-shadow:0 4px 0 #9C8462}
.sh-row{display:flex;gap:10px}.sh-row .sh-btn{flex:1}
.sh-again{width:88px;height:88px;border-radius:50%;border:0;cursor:pointer;font:900 26px ${FONT};color:#3A2200;background:radial-gradient(circle at 35% 30%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 5px 0 #8A5208,0 10px 24px rgba(0,0,0,.5);touch-action:manipulation}
.sh-again:active{transform:scale(.94)}
.sh-fail{flex-direction:column;gap:10px;background:rgba(30,6,10,.45)}
.sh-fail b{font:900 26px ${SERIF};text-shadow:0 2px 6px rgba(0,0,0,.7)}
.sh-fail .sh-home{min-width:120px;min-height:44px;border-radius:14px;border:0;font:800 16px ${FONT};background:linear-gradient(#F3E9DA,#D8C6AA);color:#5A3A12;box-shadow:0 3px 0 #9C8462;cursor:pointer}
@media (max-height:400px){.sh-card{padding:8px 16px 10px}.sh-card h2,.sh-card .sh-sub{font-size:19px}.sh-btn{min-height:44px;margin-top:6px;font-size:17px}.sh-card p{font-size:13px;margin:1px 0 4px}}
@media (prefers-reduced-motion:reduce){.sh-card{animation:none}}
`;

let calOffered = false;   // (the calibration is offered once a page session when the child has none, §2.5)
const testMode = () => { const t = globalThis.__U148_TEST; return t && t.songClock === 'frames' ? t : null; };

export function playShir(o) {
  const { root, song, n, title = '', sfx = () => {}, haptic = () => {}, cards = [] } = o;
  const endless = o.endless || null;
  const prefs = { shirOffset: 0, shirCal: false, ...(o.prefs || {}) };
  let prefsOut = null;
  const muted = !!o.muted;
  const TEST = testMode();
  return new Promise((resolve) => {
    // ── the DOM
    const wrap = document.createElement('div'); wrap.className = 'sh-wrap'; wrap.setAttribute('role', 'application'); wrap.setAttribute('aria-label', 'שיר הלויים: הקישו על אריחי הזהב כשהם מגיעים לקו');
    const style = document.createElement('style'); style.textContent = CSS; wrap.appendChild(style);
    const cv = document.createElement('canvas'); cv.className = 'sh-cv'; wrap.appendChild(cv);
    const pauseBtn = document.createElement('button'); pauseBtn.type = 'button'; pauseBtn.className = 'sh-pause'; pauseBtn.textContent = '❚❚'; pauseBtn.setAttribute('aria-label', 'השהיה'); pauseBtn.style.display = 'none'; wrap.appendChild(pauseBtn);
    const ov = document.createElement('div'); ov.className = 'sh-ov'; wrap.appendChild(ov);
    const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;visibility:hidden;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)'; wrap.appendChild(probe);
    root.appendChild(wrap);
    const g = cv.getContext('2d');

    // ── the state
    let Lo = null, Wd = 0, Hd = 0, dpr = 1, bg = null, alive = true, raf = 0;
    let phase = 'intro', paused = false, A = null, clock = muted || TEST ? (TEST ? 'frames' : 'perf') : 'audio';
    let chart = null, J = null, t0 = 0, D = 0, fs = 0, off = null, offs = [], schedTo = 0, rewound = false, deadT = 0;
    let lastBeat = -1, beatFlash = 0, verseGlow = 0;
    const queue = [], held = new Map(), fx = [], words = [], banners = [], flash = [0, 0, 0, 0], padLit = [0, 0, 0, 0], stars = [];
    let vignette = 0, starsGot = 0, combo = 0, comboPop = 0, finale = null, shown = [];
    let mileT = -1e9, verseStep = 1, verseT = -1e9;   // (the streak's milestone pop; the verse the song is in and when it began)
    const torches = endless || (n && n >= 22);

    function layout() {
      const r = root.getBoundingClientRect();
      Wd = Math.max(320, r.width || innerWidth); Hd = Math.max(240, r.height || innerHeight);
      dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Hd * dpr); cv.style.width = Wd + 'px'; cv.style.height = Hd + 'px';
      let sl = 0, sr = 0; try { const cs = getComputedStyle(probe); sl = parseFloat(cs.paddingLeft) || 0; sr = parseFloat(cs.paddingRight) || 0; } catch (e) { /* */ }
      Lo = lanesFor(Wd, Hd, sl, sr);
      pauseBtn.style.left = 8 + sl + 'px';
      bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
      const q = bg.getContext('2d'); q.scale(dpr, dpr); paintBackdrop(q, Wd, Hd, Lo, torches);
    }
    layout();
    const onResize = () => { if (alive) layout(); };
    addEventListener('resize', onResize);

    // ── the clock
    function sample() {
      if (clock !== 'audio' || !A) return;
      const x = A.ctx.currentTime - now() / 1000;
      offs.push(x); if (offs.length > 30) offs.shift();
      off = Math.max(...offs);
    }
    const audioAt = (perfMs) => perfMs / 1000 + (off != null ? off : A.ctx.currentTime - now() / 1000);
    function songNow() {
      if (clock === 'frames') return fs;
      if (clock === 'perf') return now() / 1000 - t0;
      return audioAt(now()) - t0 - D;
    }
    function songOf(ev) {
      const ts = ev && ev.timeStamp > 0 && Math.abs(ev.timeStamp - now()) < 1000 ? ev.timeStamp : now();
      if (clock === 'frames') return fs;
      if (clock === 'perf') return ts / 1000 - t0;
      return audioAt(ts) - t0 - D;
    }
    function startAt(sNow) {   // the song time is sNow from this moment
      fs = sNow;
      if (clock === 'perf') t0 = now() / 1000 - sNow;
      if (clock === 'audio') { offs = []; off = null; sample(); t0 = audioAt(now()) - D - sNow; }
      schedTo = sNow;
    }

    // ── a run
    function newRun() {
      chart = endless ? buildEndless(endless.seed, 24, endless.songs) : buildChart(song, o.cal);
      J = makeJudge(chart);
      queue.length = 0; held.clear(); fx.length = 0; words.length = 0; banners.length = 0; stars.length = 0;
      starsGot = 0; combo = 0; finale = null; rewound = false; vignette = 0; verseGlow = 0; lastBeat = -1; mileT = -1e9; verseStep = 1; verseT = -1e9;
      for (let i = 0; i < 4; i++) { flash[i] = 0; padLit[i] = 0; }
      if (A) A.stopAll();
      D = delayOf(prefs, A && A.ctx);   // (one correction: the calibration's, else the output latency; read again after a calibration)
      startAt(-0.4);
      phase = 'play'; paused = false; pauseBtn.style.display = '';
      if (muted) banner('בלי צליל: עקבו אחרי האור', { dur: 2600, size: 20, y: 0.3 });
    }

    // ── feedback
    function banner(text, op = {}) { banners.push({ text, t0: now() + (op.delay || 0), dur: op.dur || 1400, size: op.size || 30, y: op.y != null ? op.y : 0.33, col: op.col || GOLD }); }
    const laneCx = (l) => Lo.x[l] + Lo.w / 2;
    const midW = () => Lo.x[2] - Lo.x[1] - Lo.w;                          // the width of the middle stand, between lanes 1 and 2
    const topBand = () => 4 + 52 + 10 + 26;                               // under the board (52 px) and its strings (§2.2)
    function burst(x, y, nP, cols, op = {}) {
      for (let k = 0; k < (REDUCED ? Math.min(5, nP) : nP); k++) {
        const a = op.dir != null ? op.dir + (Math.random() - 0.5) * (op.spread || 2) : Math.random() * TAU, v = (op.v || 3) * (0.4 + Math.random());
        fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (op.up || 1.2), g: op.g != null ? op.g : 0.12, t0: now(), life: (op.life || 600) * (0.6 + Math.random() * 0.6), col: cols[k % cols.length], s: (op.size || 3.5) * (0.6 + Math.random() * 0.8) });
      }
    }
    function onEvent(e) {
      if (e.k === 'hit') {
        const nn = chart.notes[e.i], x = laneCx(nn.lane);
        if (A && clock === 'audio') A.note(nn.midi, undefined, 1, nn.lane);   // (each lane its own instrument)
        burst(x, Lo.yHit, e.q === 'c' ? 16 : 10, GOLD, { v: e.q === 'c' ? 4 : 3, size: 3 });
        padLit[nn.lane] = now(); for (let k = words.length - 1; k >= 0; k--) if (words[k].lane === nn.lane) words.splice(k, 1); words.push({ text: Q_HE[e.q], lane: nn.lane, t0: now(), q: e.q });
        combo = e.combo; comboPop = now();
        if (combo > 0 && combo % 25 === 0) { mileT = now(); haptic(25); sfx('combo'); }   // (the one streak label pops; no second label)
        haptic(e.q === 'c' ? 8 : 5);
        if (!chart.endless && nn.verse === 1) checkStars();
      } else if (e.k === 'miss' || e.k === 'discord') {
        const l = e.lane; flash[l] = now(); vignette = now(); combo = 0;
        if (A && clock === 'audio') A.fx('snap', undefined, { v: 0.9 });
        haptic(40);
        if (e.k === 'discord') words.push({ text: 'צרימה', lane: l, t0: now(), q: 'x' });
        if (!chart.endless && e.i != null && chart.notes[e.i].verse === 1) checkStars();
      } else if (e.k === 'hold') {
        if (e.beats > 0 && !e.cut) { const nn = chart.notes[e.i]; burst(laneCx(nn.lane), Lo.yHit, 8, ['#FFFFFF', '#FFE27A'], { v: 2.5, size: 2.6 }); }
      } else if (e.k === 'verse') {
        // (the verse's banner comes at the boundary itself, in frame(): "בית 2 · הליווי נכנס", "בית 3 · הקצב מתפצל")
        if (e.v === 1) { starsGot = 3; sfx('win3'); haptic(40); verseGlow = 1; }
        if (e.v === 2) { sfx('win3'); haptic(40); verseGlow = 2; }
        if (e.v === 3) startFinale('perfect');
      } else if (e.k === 'dead') {
        deadT = now();
        if (A) A.stopAll();
        sfx('m3fail'); haptic(90);
        startFinale(chart.endless ? endlessGrade(J.S.score, endless.target) : J.grade());
      }
    }
    function checkStars() {
      const v = chart.verses[0], tot = v.last - v.first + 1;
      let done = 0; for (let i = v.first; i <= v.last; i++) if (J.res[i]) done++;
      const want = done >= tot ? 3 : done >= (2 * tot) / 3 ? 2 : done >= tot / 3 ? 1 : 0;
      while (starsGot < want && starsGot < 3) { starsGot++; stars.push({ k: starsGot, t0: now() }); if (A && clock === 'audio') A.note(72 + starsGot * 4, undefined, 0.6); sfx('chime'); }
    }
    function startFinale(grade) {
      if (finale) return;
      phase = 'end'; pauseBtn.style.display = 'none';
      finale = { grade, t0: now() };
      if (grade === 'perfect' && !chart.endless) {
        if (A && clock === 'audio') { const r0 = chart.root; A.chord([r0 - 12, r0, r0 + 7, r0 + 12, r0 + 16]); }
        sfx('fanfare'); haptic(80);
        setTimeout(() => finish('done'), REDUCED ? 900 : 2600);
      } else if (grade === 'fail') showFail();
      else setTimeout(() => finish('done'), REDUCED ? 900 : 2000);
    }
    function showFail() {
      ov.className = 'sh-ov on sh-fail';
      ov.innerHTML = `<b>המיתרים נקרעו</b><button type="button" class="sh-again" data-a="again">שוב</button><button type="button" class="sh-home" data-a="fail">לאולם</button>`;
    }
    function finish(outcome) {
      if (!alive) return;
      const r = { outcome, grade: outcome === 'quit' ? null : finale ? finale.grade : null, judge: J, chart, shown, prefs: prefsOut };
      cleanup(); resolve(r);
    }
    function cleanup() {
      alive = false; cancelAnimationFrame(raf);
      removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis);
      if (A) { try { A.close(); } catch (e) { /* */ } A = null; }
      try { root.removeChild(wrap); } catch (e) { /* gone */ }
      if (globalThis.__U148_SHIR && globalThis.__U148_SHIR.__mine === hook) delete globalThis.__U148_SHIR;
    }

    // ── pause (§2.5): the audio stops, the song goes back 2.0 s on "המשך"; holds let go without a penalty; a live note stays alive
    let resumeAt = 0;
    function pause(why) {
      if (phase !== 'play' || paused) return;
      paused = true;
      const sp = songNow();
      flushQueue(); J.advance(sp - (clock === 'audio' ? 0.05 : 0));
      resumeAt = J.rewind(sp); rewound = true;
      held.clear();
      if (A) { A.stopAll(); A.suspend(); }
      menu(why);
    }
    function resume() {
      if (!paused) return;
      ov.className = 'sh-ov';
      const go = () => { paused = false; startAt(resumeAt); };
      if (A && clock === 'audio') A.resume().then(go); else go();
    }
    function menu() {
      ov.className = 'sh-ov on';
      ov.innerHTML = `<div class="sh-card"><h2>הפסקה</h2><p>${esc(title)}</p><button type="button" class="sh-btn go" data-a="go">המשך</button><div class="sh-row">${clock === 'audio' ? '<button type="button" class="sh-btn out" data-a="cal">כיול קצב</button>' : ''}<button type="button" class="sh-btn mid" data-a="restart">התחל מחדש</button></div><button type="button" class="sh-btn out" data-a="quit">יציאה</button></div>`;
    }
    const onVis = () => { if (document.hidden) pause('hidden'); };
    document.addEventListener('visibilitychange', onVis);
    pauseBtn.addEventListener('click', () => { sfx('ui'); pause('button'); });
    ov.addEventListener('click', (e) => {
      const b = e.target && e.target.closest && e.target.closest('[data-a]'); if (!b) return;
      const a = b.getAttribute('data-a');
      sfx('ui');
      if (a === 'go') resume();
      else if (a === 'restart') { ov.className = 'sh-ov'; if (A) A.resume().then(() => newRun()); else newRun(); }
      else if (a === 'quit') finish('quit');
      else if (a === 'again') { ov.className = 'sh-ov'; newRun(); }
      else if (a === 'fail') finish('done');
      else if (a === 'cal') { if (A) A.resume().then(() => calibration(() => { ov.className = 'sh-ov'; newRun(); })); }
      else if (a === 'play') startPlay();
      else if (a === 'card') nextCard();
      else if (a === 'calgo') calibration(loadThenRun);
      else if (a === 'calskip') loadThenRun();
    });

    // ── input (§2.2): every finger by itself; a new touch taps, a slide does not; pointercancel = a release
    function onDown(e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      if (phase === 'calib') { calTap(e); e.preventDefault(); return; }
      if (phase !== 'play' || paused) return;
      e.preventDefault();
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const lane = laneAt(Lo, x, y);
      if (lane < 0) return;
      const t = songOf(e);
      held.set(e.pointerId, lane);
      queue.push({ t, lane, p: e.pointerId });
      padLit[lane] = Math.max(padLit[lane], now() - 120);
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* synthetic */ }
    }
    function onUp(e) {
      if (!held.has(e.pointerId)) return;
      const lane = held.get(e.pointerId); held.delete(e.pointerId);
      if (phase !== 'play' || paused) return;
      queue.push({ t: songOf(e), lane, p: e.pointerId, up: true });
    }
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);
    function flushQueue() {
      if (!queue.length) return;
      queue.sort((a, b) => a.t - b.t);
      for (const q of queue.splice(0)) { if (q.up) J.up(q.t, q.lane, q.p); else J.tap(q.t, q.lane, q.p); }
    }

    // ── the "חדש" cards, the opening card, the calibration, the tuning
    let ci = 0;
    function nextCard() {
      if (ci < cards.length) {
        const c = cards[ci++]; shown.push(c.id);
        ov.className = 'sh-ov on';
        ov.innerHTML = `<div class="sh-card"><span class="sh-new">חדש!</span><h2>${esc(c.title)}</h2><canvas width="220" height="70" style="width:220px;height:70px"></canvas><p>${esc(c.text)}</p><button type="button" class="sh-btn go" data-a="card">הבנתי</button></div>`;
        try { drawCardArt(ov.querySelector('canvas').getContext('2d'), c.id); } catch (e) { /* */ }
        return;
      }
      intro();
    }
    function intro() {
      phase = 'intro';
      ov.className = 'sh-ov on';
      const goal = endless ? `לנגן כמה שיותר תווים. יעד היום: ${endless.target} (רגיל ${endlessBars(endless.target).ok} · טוב ${endless.target} · מושלם ${endlessBars(endless.target).perfect})` : GOAL_LINE;
      const src = song && song.ref ? `<small>${esc(song.ref)}</small>` : '';
      ov.innerHTML = `<div class="sh-card"><h2>${esc(title)}</h2><div class="sh-sub">המנגינה: המחשה</div><p>${esc(goal)}</p>${src}<small>${esc(torches ? TORCHES_SRC : SOURCES[1])}</small>${muted ? '<p><b>בלי צליל: עקבו אחרי האור</b></p>' : ''}<button type="button" class="sh-btn go" data-a="play">נגן ♫</button><button type="button" class="sh-btn out" data-a="quit">חזרה</button></div>`;
    }
    function startPlay() {
      if (clock === 'audio' && !A) { A = makeAudio({ muted }); if (!A) clock = 'perf'; else A.ctx.onstatechange = () => { if (!A) return; const mine = A.ours; if (A.ctx.state !== 'running' && !mine && phase === 'play' && !paused) pause('audio'); }; }
      if (A && A.ctx.state !== 'running') A.ctx.resume().catch(() => {});
      if (clock === 'audio' && !prefs.shirCal && !calOffered) { calOffered = true; calOffer(); return; }
      loadThenRun();
    }
    function calOffer() {
      phase = 'intro'; ov.className = 'sh-ov on';
      ov.innerHTML = `<div class="sh-card"><h2>כיול קצב</h2><p>שומעים נקישת תוף ורואים עיגול מהבהב. הקישו על המסך יחד עם כל נקישה, 12 פעמים. כך השיר יתאים בדיוק לטלפון שלכם.</p><div class="sh-row"><button type="button" class="sh-btn go" data-a="calgo">לכייל</button><button type="button" class="sh-btn out" data-a="calskip">דלג</button></div></div>`;
    }
    let cal = null;
    function calibration(done) {
      phase = 'calib'; ov.className = 'sh-ov';
      const go = () => {
        if (!A || !A.has('tof.T')) { A.step(); requestAnimationFrame(go); return; }
        sample();
        const start = A.ctx.currentTime + 0.8, beats = [];
        for (let k = 0; k < CAL_BEATS; k++) { const at = start + (k * 60) / CAL_BPM; beats.push(at); A.fx('tof.T', at, { v: 1 }); }
        const lout = delayOf({}, A.ctx);
        cal = { beats, taps: [], lout, done, end: beats[beats.length - 1] + 0.7 };
      };
      go();
    }
    function calTap(e) { if (!cal) return; sample(); cal.taps.push(audioAt(e.timeStamp > 0 ? e.timeStamp : now())); haptic(6); }
    function calEnd() {
      const r = calibrate(cal.beats, cal.taps), done = cal.done; cal = null;
      phase = 'intro'; ov.className = 'sh-ov on';
      if (r.ok) {
        prefs.shirOffset = r.ms; prefs.shirCal = true; prefsOut = { shirOffset: r.ms, shirCal: true };
        ov.innerHTML = `<div class="sh-card"><h2>הקצב נשמר!</h2><p>עכשיו השיר מותאם לטלפון שלכם.</p><button type="button" class="sh-btn go" data-a="calok">יופי, לנגן</button></div>`;
      } else {
        ov.innerHTML = `<div class="sh-card"><h2>עוד פעם, לאט ובנחת</h2><p>הקישו בדיוק עם כל נקישה של התוף.</p><div class="sh-row"><button type="button" class="sh-btn go" data-a="calre">עוד פעם</button><button type="button" class="sh-btn out" data-a="calskip2">דלג</button></div></div>`;
      }
      const onB = (ev) => {
        const b = ev.target && ev.target.closest && ev.target.closest('[data-a]'); if (!b) return;
        const a = b.getAttribute('data-a');
        if (a === 'calok' || a === 'calskip2') { ov.removeEventListener('click', onB); done(); }
        if (a === 'calre') { ov.removeEventListener('click', onB); calibration(done); }
      };
      ov.addEventListener('click', onB);
    }
    function loadThenRun() {
      D = delayOf(prefs, A && A.ctx);
      if (!A) { ov.className = 'sh-ov'; newRun(); return; }
      phase = 'load'; ov.className = 'sh-ov on';
      ov.innerHTML = `<div class="sh-card"><h2>מכוונים את הכינורות…</h2><p class="sh-prog">0%</p></div>`;
      const tot = A.total;
      const step = () => {
        if (!alive) return;
        const left = A.step();
        const p = ov.querySelector('.sh-prog'); if (p) p.textContent = Math.round((100 * (tot - left)) / tot) + '%';
        if (left > 0) { requestAnimationFrame(step); return; }
        ov.className = 'sh-ov'; newRun();
      };
      requestAnimationFrame(step);
    }

    // ── the frame
    function frame() {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      sample();
      if (phase === 'calib' && cal && A && A.ctx.currentTime > cal.end) calEnd();
      if (phase === 'play' && !paused) {
        if (clock === 'frames') fs += TEST && TEST.dt > 0 ? TEST.dt : 1 / 60;   // (a robot may run the song faster: __U148_TEST.dt)
        const sN = songNow();
        if (chart.endless && sN > chart.end - 25) { extendEndless(chart, chart.segs.length + 6); J.sync(); }
        flushQueue();
        J.advance(sN - (clock === 'audio' ? 0.05 : 0));   // (the touches of this frame first; a 50 ms grace for the event's lag)
        for (const e of J.S.events.splice(0)) onEvent(e);
        if (phase === 'play' && A && clock === 'audio') {   // the accompaniment, 0.3 s ahead on the audio clock
          const to = sN + LOOK;
          if (to > schedTo) { for (const e of accompEvents(chart, schedTo, to)) A.acc(e, e.t + t0 + D); schedTo = to; }
        }
        const bt = beatAt(sN);
        if (bt !== lastBeat) { lastBeat = bt; beatFlash = now(); }
        // the verse boundary: a 1.2 s banner, the hall warms, the lanes glow; the song goes on
        if (!chart.endless && !J.S.dead && verseStep < 3 && sN >= chart.verses[verseStep].start - 1e-9) {
          verseStep++; verseT = now();
          banner(verseStep === 2 ? 'בית 2 · הליווי נכנס' : 'בית 3 · הקצב מתפצל', { size: 28, dur: 1200, y: 0.3 });
        }
      } else if (phase === 'end') for (const e of J.S.events.splice(0)) onEvent(e);
      draw();
    }
    function beatAt(t) { const bars = chart.bars; let k = -1; for (let i = 0; i < bars.length; i++) { if (bars[i].t > t) break; k = i; } if (k < 0) return -1; const B = bars[k]; return k * 4 + Math.floor((t - B.t) / B.b); }

    // ── the drawing
    function draw() {
      const T = now();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.drawImage(bg, 0, 0, Wd, Hd);
      const sN = chart && J ? (phase === 'play' && !paused ? songNow() : J.S.t) : 0;
      // the lamps grow with the verses; the stand flashes on the beat (always a little; muted: strongly)
      const cx = Wd / 2, beatK = Math.max(0, 1 - (T - beatFlash) / 260);
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = rad(g, cx, Hd * 0.3, 10, Wd * 0.35, [[0, `rgba(255,200,110,${0.16 + 0.1 * verseGlow + (muted ? 0.22 : 0.06) * beatK})`], [1, 'rgba(255,200,110,0)']]);
      g.fillRect(Lo.x[1] + Lo.w, 0, Lo.x[2] - Lo.x[1] - Lo.w, Hd);
      g.restore();
      drawFlames(g, Wd, Hd, Lo, T, torches, verseGlow);
      const playing = phase === 'play' && chart;
      // during play the Levites and the podium step back (dimmed): the eye stays on the lanes
      g.save(); if (playing && !OR) g.globalAlpha = 0.45; drawLevites(g, Wd, Hd, Lo, T, combo); g.restore();
      if (playing) { g.fillStyle = 'rgba(10,6,16,0.38)'; g.fillRect(Lo.x[1] + Lo.w + 2, Lo.yTop + 60, Lo.x[2] - Lo.x[1] - Lo.w - 4, Hd - Lo.yTop - 60); }
      // the verse's step up: the hall warms (a little more each verse, a pulse at the boundary)
      const wk = Math.max(0, 1 - (T - verseT) / 1200);
      if (playing && (verseStep > 1 || wk > 0)) {
        g.save(); g.globalCompositeOperation = 'lighter';
        g.fillStyle = rad(g, cx, Hd * 0.45, 10, Wd * 0.7, [[0, `rgba(255,140,50,${0.05 * (verseStep - 1) + 0.16 * wk})`], [1, `rgba(255,110,30,${0.03 * (verseStep - 1) + 0.06 * wk})`]]);
        g.fillRect(0, 0, Wd, Hd); g.restore();
      }
      // the lanes
      for (let l = 0; l < 4; l++) drawLane(l, sN, T);
      if (chart) drawTiles(sN, T);
      drawPads(T);
      // feedback words above the line
      for (let i = words.length - 1; i >= 0; i--) {
        const w = words[i], k = (T - w.t0) / 400; if (k >= 1) { words.splice(i, 1); continue; }   // (small, gone within 0.4 s)
        g.save(); g.globalAlpha = 1 - k; g.font = `800 ${w.q === 'c' ? 14 : 13}px ${FONT}`; g.textAlign = 'center'; g.direction = 'rtl';
        g.lineWidth = 3; g.strokeStyle = 'rgba(30,14,4,.85)'; const y = Lo.yHit - 34 - k * 14, x = laneCx(w.lane);
        g.strokeText(w.text, x, y); g.fillStyle = w.q === 'x' ? '#FF8A7A' : w.q === 'c' ? '#FFF3A8' : w.q === 'n' ? '#FFD45A' : '#E8C9A0'; g.fillText(w.text, x, y); g.restore();
      }
      // particles
      for (let i = fx.length - 1; i >= 0; i--) {
        const p = fx[i], k = (T - p.t0) / p.life; if (k >= 1) { fx.splice(i, 1); continue; }
        p.vy += p.g; p.x += p.vx; p.y += p.vy;
        g.globalAlpha = 1 - k; g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.s * (1 - k * 0.5), 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
      drawHud(T);
      // the red edge on a miss
      const vk = Math.max(0, 1 - (T - vignette) / 380);
      if (vk > 0) { g.save(); g.globalAlpha = vk * 0.55; g.strokeStyle = '#E0241A'; g.lineWidth = 14; g.strokeRect(0, 0, Wd, Hd); g.restore(); }
      // banners
      for (let i = banners.length - 1; i >= 0; i--) {
        const b = banners[i], k = (T - b.t0) / b.dur; if (k < 0) continue; if (k >= 1) { banners.splice(i, 1); continue; }
        // during play a banner is small and lives in the top band of the middle stand, between the lanes (never over a lane)
        const inPlay = phase === 'play', size = inPlay ? Math.min(b.size, 18) : b.size;
        let sc = k < 0.15 ? 0.6 + (k / 0.15) * 0.45 : k < 0.25 ? 1.05 - ((k - 0.15) / 0.1) * 0.05 : 1;
        g.save(); g.font = `900 ${size}px ${SERIF}`;
        if (inPlay) sc *= Math.min(1, (midW() - 12) / Math.max(1, g.measureText(b.text).width + 8));
        g.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1; g.translate(Wd / 2, inPlay ? topBand() + 28 : Hd * b.y); g.scale(sc, sc);
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        g.lineWidth = inPlay ? 4 : 6; g.strokeStyle = '#2A1404'; g.strokeText(b.text, 0, 0);
        g.fillStyle = lin(g, 0, -size / 2, 0, size / 2, [[0, b.col[0]], [0.5, b.col[1]], [1, b.col[2]]]); g.fillText(b.text, 0, 0); g.restore();
      }
      if (finale) drawFinale(T);
      if (phase === 'calib' && cal) drawCalib();
    }
    function drawLane(l, sN, T) {
      const x = Lo.x[l], w = Lo.w, top = Lo.yTop, h = Lo.yHit - top;
      g.fillStyle = lin(g, 0, top, 0, Lo.yHit, [[0, 'rgba(28,22,40,0.25)'], [0.25, 'rgba(34,26,44,0.92)'], [1, 'rgba(46,34,40,0.96)']]);
      rr(g, x, top - 6, w, h + 6, 8); g.fill();
      g.strokeStyle = 'rgba(255,214,120,0.28)'; g.lineWidth = 1.2; rr(g, x + 0.5, top - 5.5, w - 1, h + 5, 8); g.stroke();
      // the beat lines (they fall with the song: the eye reads the tempo)
      if (chart && phase !== 'intro') {
        g.strokeStyle = 'rgba(255,230,170,0.08)'; g.lineWidth = 1;
        for (const B of chart.bars) {
          const v = (Lo.yHit - top) / taOf(B);
          for (let k = 0; k < 4; k++) { const y = Lo.yHit - (B.t + k * B.b - sN) * v; if (y < top || y > Lo.yHit) continue; g.globalAlpha = k === 0 ? 2.2 : 1; g.beginPath(); g.moveTo(x + 4, y); g.lineTo(x + w - 4, y); g.stroke(); }
        }
        g.globalAlpha = 1;
      }
      const fk = Math.max(0, 1 - (T - flash[l]) / 300);
      if (fk > 0) { g.fillStyle = `rgba(224,36,26,${0.45 * fk})`; rr(g, x, top - 6, w, h + 6, 8); g.fill(); }
      // a new verse: the lanes glow for 1.2 s
      const gk = phase === 'play' ? Math.max(0, 1 - (T - verseT) / 1200) : 0;
      if (gk > 0) { g.save(); g.strokeStyle = `rgba(255,200,90,${0.9 * gk})`; g.lineWidth = 3; g.shadowColor = '#FFB347'; g.shadowBlur = 16 * gk; rr(g, x + 1, top - 5, w - 2, h + 4, 8); g.stroke(); g.restore(); }
      // the hit line: thick and bright
      g.save(); g.shadowColor = 'rgba(255,226,122,0.9)'; g.shadowBlur = 10;
      g.fillStyle = lin(g, x, 0, x + w, 0, [[0, '#C98A22'], [0.5, '#FFF6C8'], [1, '#C98A22']]); g.fillRect(x, Lo.yHit - 3.5, w, 7); g.restore();
    }
    const taOf = (B) => { const seg = chart.endless ? chart.segs[B.seg] : null; return seg ? seg.ta : chart.verses[B.verse - 1].ta; };
    function drawTiles(sN, T) {
      const top = Lo.yTop, span = Lo.yHit - top, N = chart.notes, w = Lo.w - 8;
      g.save(); g.beginPath(); g.rect(0, top - 6, Wd, Hd - top + 6); g.clip();
      let nextT = null;   // (the next tile to hit, and its twin: a bright glowing edge)
      for (let i = 0; i < N.length; i++) {
        const nn = N[i], v = span / nn.ta;
        const y = Lo.yHit - (nn.t - sN) * v;
        if (y < top - 30 - nn.hold * v) break;
        const tail = nn.hold * v;
        if (y - tail > Hd + 30) continue;
        const r = J.res[i], x = Lo.x[nn.lane] + 4;
        if (r && r.q !== 'm') {
          const h = J.holds && [...J.holds.values()].find((q) => q.i === i);
          if (h) {   // a hold in progress: the column burns down to the line
            const yT = Math.min(Lo.yHit, y - tail);
            g.fillStyle = lin(g, 0, yT, 0, Lo.yHit, [[0, '#FFF6C8'], [1, '#FFC83A']]); rr(g, x + w * 0.2, yT, w * 0.6, Lo.yHit - yT, 6); g.fill();
            g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x + w / 2, Lo.yHit, 2, 40, [[0, 'rgba(255,240,180,0.9)'], [1, 'rgba(255,200,80,0)']]); g.fillRect(x - 10, Lo.yHit - 40, w + 20, 60); g.restore();
            continue;
          }
          if (rewound && nn.t > sN + 0.15) { g.globalAlpha = 0.22; drawTile(x, y, w, tail, nn, false); g.globalAlpha = 1; }   // a ghost: judged before the pause
          continue;
        }
        const missed = r && r.q === 'm';
        const deadOne = J.S.dead && J.S.deadNote === i;
        if (missed) g.globalAlpha = deadOne ? 1 : Math.max(0, 0.7 - (sN - nn.t) * 1.5);
        if (!r && nextT == null && nn.t - sN > -0.14) nextT = nn.t;
        drawTile(x, y, w, tail, nn, missed || deadOne, !r && !J.S.dead && nextT != null && Math.abs(nn.t - nextT) < 1e-9);
        g.globalAlpha = 1;
      }
      g.restore();
    }
    function drawTile(x, y, w, tail, nn, red, ring) {
      const h = 44, yT = y - h / 2;
      if (tail > 0) {
        g.fillStyle = red ? 'rgba(200,50,40,0.7)' : lin(g, 0, y - tail, 0, y, [[0, 'rgba(255,214,90,0.25)'], [1, 'rgba(255,200,60,0.85)']]);
        rr(g, x + w * 0.22, y - tail, w * 0.56, tail, 6); g.fill();
        g.strokeStyle = red ? '#7A1008' : 'rgba(168,101,10,0.9)'; g.lineWidth = 1.5; rr(g, x + w * 0.22, y - tail, w * 0.56, tail, 6); g.stroke();
      }
      g.fillStyle = red ? lin(g, 0, yT, 0, yT + h, [[0, '#FF8A7A'], [1, '#B5301F']]) : lin(g, 0, yT, 0, yT + h, [[0, GOLD[0]], [0.35, GOLD[1]], [0.8, GOLD[2]], [1, GOLD[3]]]);
      rr(g, x, yT, w, h, 9); g.fill();
      g.strokeStyle = red ? '#5A0A04' : '#7A4A06'; g.lineWidth = 1.6; rr(g, x, yT, w, h, 9); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.45)'; rr(g, x + 5, yT + 4, w - 10, 7, 4); g.fill();
      if (nn.flags.includes('d')) { g.fillStyle = 'rgba(90,40,4,0.55)'; g.font = `900 14px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✦', x + w / 2, y + 3); }
      if (nn.flags.includes('t')) { g.strokeStyle = 'rgba(90,40,4,0.55)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + w * 0.3, y + 6); g.lineTo(x + w * 0.5, y - 2); g.lineTo(x + w * 0.7, y + 6); g.stroke(); }
      if (ring) { g.save(); g.shadowColor = '#FFF3B0'; g.shadowBlur = 14; g.strokeStyle = '#FFFFFF'; g.lineWidth = 3.5; rr(g, x - 3, yT - 3, w + 6, h + 6, 12); g.stroke(); g.restore(); }
    }
    function drawPads(T) {
      for (let l = 0; l < 4; l++) {
        const P = PADS[l], x = Lo.x[l], y = Lo.yHit + 6, w = Lo.w, h = Lo.padH - 6;
        const lit = Math.max(0, 1 - (T - padLit[l]) / 220) || ([...held.values()].includes(l) ? 0.6 : 0);
        g.fillStyle = lin(g, 0, y, 0, y + h, [[0, lit ? P.lit : P.col], [1, shade(P.col)]]); rr(g, x, y, w, h, 12); g.fill();
        g.strokeStyle = lit ? '#FFF3C4' : 'rgba(255,236,190,0.45)'; g.lineWidth = lit ? 3 : 1.6; rr(g, x, y, w, h, 12); g.stroke();
        g.save(); g.translate(x + w / 2, y + h * 0.42); const s = Math.min(w, h) * 0.5; g.strokeStyle = lit ? '#3A220C' : '#FFF6E4'; g.fillStyle = g.strokeStyle; g.lineWidth = 2.4; drawInstrument(g, P.id, s); g.restore();
        g.font = `800 11px ${FONT}`; g.textAlign = 'center'; g.direction = 'rtl'; g.fillStyle = lit ? '#3A220C' : '#FFF6E4'; g.fillText(P.he, x + w / 2, y + h - 6);
      }
    }
    function drawHud(T) {
      // the goal board: 260×52, top centre
      const bw = Math.min(260, Lo.x[2] - Lo.x[1] - Lo.w - 12), bx = (Wd - bw) / 2, by = 4, bh = 52;
      g.fillStyle = 'rgba(30,18,10,0.86)'; rr(g, bx, by, bw, bh, 12); g.fill();
      g.strokeStyle = 'rgba(255,214,120,0.6)'; g.lineWidth = 1.5; rr(g, bx, by, bw, bh, 12); g.stroke();
      g.textAlign = 'center'; g.direction = 'rtl'; g.textBaseline = 'middle';
      let prog = 0, head = '';
      if (chart && J) {
        if (chart.endless) {
          const b = endlessBars(endless.target), sc = J.S.score;
          head = `תווים ${sc} · יעד ${endless.target}`; prog = Math.min(1, sc / b.perfect);
          drawBar(bx + 12, by + 33, bw - 24, prog, [b.ok / b.perfect, b.good / b.perfect, 1]);
        } else {
          const v = Math.min(J.S.verses + 1, 3), V = chart.verses[v - 1];
          let done = 0; for (let i = V.first; i <= V.last; i++) if (J.res[i]) done++;
          prog = J.S.verses >= 3 ? 1 : done / (V.last - V.first + 1);
          head = `בית ${v} מתוך 3`;
          drawBar(bx + 12, by + 33, bw - 24, prog, [1 / 3, 2 / 3, 1], v === 1 ? starsGot : 3);
        }
      } else head = 'שיר הלויים';
      g.font = `900 15px ${FONT}`; g.fillStyle = '#FFE9B0'; g.fillText(head, Wd / 2, by + 14);
      // the strings (the lives): L, 28 px each, under the board
      if (chart && J) {
        const L = chart.L, sw = 28, gap = 6, tw = L * sw + (L - 1) * gap, sx = (Wd - tw) / 2, sy = by + bh + 10;
        for (let i = 0; i < L; i++) {
          const x = sx + i * (sw + gap), ok = i < J.S.strings;
          g.strokeStyle = ok ? '#FFE27A' : 'rgba(224,80,60,0.85)'; g.lineWidth = ok ? 3 : 2.4; g.beginPath();
          if (ok) { g.moveTo(x, sy); g.lineTo(x + sw, sy); } else { g.moveTo(x, sy); g.quadraticCurveTo(x + 6, sy + 8, x + 10, sy + 2); g.moveTo(x + sw, sy); g.quadraticCurveTo(x + sw - 6, sy + 8, x + sw - 10, sy + 2); }
          g.stroke();
          g.fillStyle = '#C98A22'; g.beginPath(); g.arc(x, sy, 3.2, 0, TAU); g.arc(x + sw, sy, 3.2, 0, TAU); g.fill();
        }
      }
      // the streak, big, over the stand
      // the streak: ONE small label in the top band, under the strings, between the lanes. A hit gives it a small pop; every 25 it
      // flashes gold with a glow for 0.9 s ("רצף N!"). Nothing of it ever reaches a lane.
      if (combo >= 3 && phase === 'play') {
        const k = Math.max(0, 1 - (T - comboPop) / 160), mk = T - mileT < 900 ? Math.max(0, 1 - (T - mileT) / 900) : 0, txt = mk > 0 ? `רצף ${combo}!` : `רצף ${combo}`;
        g.save(); g.font = `900 17px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        const fit = Math.min(1, (midW() - 12) / Math.max(1, g.measureText(txt).width * 1.2 + 8)), sc = fit * (1 + 0.08 * k + 0.2 * mk);
        g.translate(Wd / 2, topBand()); g.scale(sc, sc); g.globalAlpha = mk > 0 ? 1 : 0.9;
        if (mk > 0) { g.shadowColor = '#FFC83A'; g.shadowBlur = 14 * mk; }
        g.lineWidth = 4; g.strokeStyle = 'rgba(30,14,4,0.85)'; g.strokeText(txt, 0, 0); g.fillStyle = mk > 0 ? '#FFD23A' : '#FFE9A8'; g.fillText(txt, 0, 0); g.restore();
      }
      // the stars flying to the board
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i], k = (T - s.t0) / 650; if (k >= 1) { stars.splice(i, 1); continue; }
        const tx = bx + 12 + (bw - 24) * (s.k / 3), ty = by + 33, fx0 = Wd / 2, fy0 = Hd * 0.55;
        // (it flies in from below and lands on its mark: no lift above the bar, small on arrival, so it never covers "בית N מתוך 3")
        const e = 1 - Math.pow(1 - k, 3), x = fx0 + (tx - fx0) * e + Math.sin(k * Math.PI) * 30, y = fy0 + (ty - fy0) * e;
        star(g, x, y, 9 + 7 * Math.sin(k * Math.PI), '#FFE27A');
      }
      if (stars.length) { g.font = `900 15px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#FFE9B0'; g.fillText(head, Wd / 2, by + 14); }   // (the label stays on top)
      if (muted && phase === 'play') { g.font = `700 12px ${FONT}`; g.fillStyle = 'rgba(255,240,210,0.8)'; g.fillText('בלי צליל: עקבו אחרי האור', Wd / 2, Lo.yHit + Lo.padH * 0.5); }
    }
    function drawBar(x, y, w, p, marks, got = 3) {
      g.fillStyle = 'rgba(255,255,255,0.12)'; rr(g, x, y - 5, w, 10, 5); g.fill();
      g.fillStyle = lin(g, x, 0, x + w, 0, [[0, '#E8A317'], [1, '#FFE27A']]); rr(g, x, y - 5, Math.max(10, w * p), 10, 5); g.fill();
      marks.forEach((m, i) => star(g, x + w * m - (i === 2 ? 6 : 0), y, 9, i < got ? '#FFE27A' : 'rgba(255,255,255,0.35)'));
    }
    function drawFinale(T) {
      const k = (T - finale.t0) / 1000;
      if (finale.grade === 'perfect' && !chart.endless) {   // the full screen: gold rays, the whole choir's chord
        g.save(); g.globalCompositeOperation = 'lighter';
        const R = Math.hypot(Wd, Hd); g.translate(Wd / 2, Hd * 0.45); g.rotate(k * 0.25);
        for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.fillStyle = lin(g, 0, 0, R, 0, [[0, `rgba(255,236,160,${Math.min(0.55, k)})`], [1, 'rgba(255,200,80,0)']]); g.beginPath(); g.moveTo(0, 0); g.lineTo(R, -R * 0.08); g.lineTo(R, R * 0.08); g.fill(); }
        g.restore();
        if (Math.random() < 0.5) burst(Math.random() * Wd, -10, 3, GOLD, { v: 2, up: -1, g: 0.08, life: 1600, size: 4 });
        const sc = Math.min(1, k * 3);
        g.save(); g.translate(Wd / 2, Hd * 0.45); g.scale(0.6 + 0.4 * sc, 0.6 + 0.4 * sc);
        g.font = `900 ${Math.min(72, Hd * 0.2)}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        g.lineWidth = 8; g.strokeStyle = '#3A1E04'; g.strokeText('מושלם!', 0, 0); g.fillStyle = lin(g, 0, -40, 0, 40, [[0, '#FFFBE0'], [0.5, '#FFD45A'], [1, '#C77A0A']]); g.fillText('מושלם!', 0, 0);
        g.font = `800 ${Math.min(20, Hd * 0.055)}px ${FONT}`; g.lineWidth = 4; g.strokeText('שלושת הבתים, עד הקצב המהיר ביותר', 0, Math.min(52, Hd * 0.15)); g.fillStyle = '#FFF3C4'; g.fillText('שלושת הבתים, עד הקצב המהיר ביותר', 0, Math.min(52, Hd * 0.15));
        g.restore();
      } else if (finale.grade !== 'fail') {
        const txt = chart.endless ? `${J.S.score} תווים · ${{ ok: 'רגיל', good: 'טוב', perfect: 'מושלם!' }[finale.grade] || 'נסו שוב'}` : `המיתרים נגמרו · ${{ ok: 'רגיל', good: 'טוב' }[finale.grade]}`;
        g.save(); g.globalAlpha = Math.min(1, k * 3); g.font = `900 30px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        g.lineWidth = 6; g.strokeStyle = '#2A1404'; g.strokeText(txt, Wd / 2, Hd * 0.45); g.fillStyle = '#FFE9A8'; g.fillText(txt, Wd / 2, Hd * 0.45); g.restore();
      }
    }
    function drawCalib() {
      const T = now(), at = audioAt(T) - cal.lout;
      let k = 0; for (const b of cal.beats) if (at >= b && at < b + 0.2) k = 1 - (at - b) / 0.2;
      const cx = Wd / 2, cy = Hd * 0.5, r = Math.min(Wd, Hd) * 0.16;
      g.fillStyle = 'rgba(12,6,22,0.75)'; g.fillRect(0, 0, Wd, Hd);
      g.fillStyle = `rgba(255,214,90,${0.25 + 0.75 * k})`; g.beginPath(); g.arc(cx, cy, r * (1 + 0.15 * k), 0, TAU); g.fill();
      g.strokeStyle = '#FFF3C4'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
      g.font = `900 20px ${FONT}`; g.textAlign = 'center'; g.direction = 'rtl'; g.fillStyle = '#FFF3C4';
      g.fillText('הקישו יחד עם הנקישה', cx, cy - r - 22);
      const left = cal.beats.filter((b) => b > at).length;
      g.font = `700 15px ${FONT}`; g.fillText(left > 0 ? `עוד ${left} נקישות` : '…', cx, cy + r + 28);
    }

    // ── the test hook (robots: song time, frames clock)
    const hook = {
      __mine: null,
      play: () => { if (phase === 'intro') { ov.className = 'sh-ov'; if (cards.length && ci < cards.length) { while (ci < cards.length) shown.push(cards[ci++].id); } startPlay(); } },
      tap: (lane, t) => { if (phase === 'play' && !paused) queue.push({ t: t != null ? t : songNow(), lane, p: 'r' + lane }); },
      up: (lane, t) => { if (phase === 'play' && !paused) queue.push({ t: t != null ? t : songNow(), lane, p: 'r' + lane, up: true }); },
      pause: () => pause('robot'), resume: () => resume(), again: () => { if (finale && finale.grade === 'fail') { ov.className = 'sh-ov'; newRun(); } },
      state: () => ({ phase, paused, now: chart ? songNow() : 0, strings: J && J.S.strings, verses: J && J.S.verses, score: J && J.S.score, over: J && J.S.over, dead: J && J.S.dead, grade: finale && finale.grade, notes: chart ? chart.notes.length : 0, endT: chart ? chart.end : 0 }),
      chart: () => chart, judge: () => J, layout: () => ({ ...Lo, pause: pauseBtn.getBoundingClientRect() }),
    };
    hook.__mine = hook;
    try { globalThis.__U148_SHIR = hook; } catch (e) { /* */ }

    raf = requestAnimationFrame(frame);
    if (cards.length) nextCard(); else intro();
  });
}

/* ───────────────────────── the listening page (§2.12.ב: "#shir-listen") ─────────────────────────
 * Every song in its three verses with the whole melody played (as if every tile were hit in time), for the owner's ear check.
 * A song that does not please is replaced in songs.js (data only). listenPage({ root, songs, cals, onClose }) → { destroy } */
export function listenPage({ root, songs, cals = [], onClose = () => {} }) {
  const wrap = document.createElement('div'); wrap.className = 'sh-wrap'; wrap.style.overflow = 'auto'; wrap.style.touchAction = 'pan-y';
  const style = document.createElement('style'); style.textContent = CSS + `
.sh-ls{max-width:760px;margin:0 auto;padding:12px 16px 40px}.sh-ls h1{font:900 24px ${SERIF};margin:6px 0 4px;color:#FFE9A8}
.sh-ls p{font:500 13px/1.4 ${FONT};color:#E8D8B8;margin:0 0 10px}.sh-li{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,214,120,.18)}
.sh-li b{flex:1;font:800 15px ${FONT}}.sh-li small{color:#C9B48A;font:500 12px ${FONT}}
.sh-li button,.sh-ls .sh-close{min-width:48px;min-height:44px;border-radius:12px;border:0;font:900 15px ${FONT};cursor:pointer;background:linear-gradient(#FFF3A0,#F2A81D);color:#3A2200}
.sh-li button.on{background:linear-gradient(#9AD7FF,#1F5DA6);color:#fff}`;
  wrap.appendChild(style);
  const box = document.createElement('div'); box.className = 'sh-ls';
  box.innerHTML = `<button type="button" class="sh-close" data-x="1">✕ סגירה</button><h1>שיר הלויים · דף האזנה</h1><p>כל שיר בשלושת הבתים, עם המנגינה המלאה. המנגינות מקוריות ונכתבו למשחק (המחשה). שיר שלא מוצא חן מוחלף בקובץ הנתונים בלבד.</p>`;
  songs.forEach((S, i) => {
    const row = document.createElement('div'); row.className = 'sh-li';
    row.innerHTML = `<b>${S.id}. ${esc(S.name)} <small>· ${S.bpm} פעמות לדקה · ${S.bars} תיבות</small></b>${[1, 2, 3].map((k) => `<button type="button" data-s="${i}" data-k="${k}">בית ${k}</button>`).join('')}<button type="button" data-s="${i}" data-k="0">הכול</button>`;
    box.appendChild(row);
  });
  wrap.appendChild(box); root.appendChild(wrap);
  let A = null, on = null;
  const stop = () => { if (A) A.stopAll(); if (on) on.classList.remove('on'); on = null; };
  wrap.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('button'); if (!b) return;
    if (b.getAttribute('data-x')) { destroy(); onClose(); return; }
    const was = on === b; stop(); if (was) return;
    if (!A) { A = makeAudio({}); if (!A) return; while (A.step() > 0) { /* render the bank now (≈ 50 ms) */ } }
    if (A.ctx.state !== 'running') A.ctx.resume().catch(() => {});
    const i = +b.getAttribute('data-s'), k = +b.getAttribute('data-k'), S = songs[i], ch = buildChart(S, cals[i] || { s: 0.15, L: 3 });
    const from = k ? ch.verses[k - 1].start : 0, to = k ? ch.verses[k - 1].end : ch.end, at = A.ctx.currentTime + 0.25 - from;
    for (const ev of accompEvents(ch, from, to)) A.acc(ev, ev.t + at);
    for (const nn of ch.notes) if (nn.t >= from && nn.t < to) A.note(nn.midi, nn.t + at, 0.9, nn.lane);
    on = b; b.classList.add('on');
  });
  function destroy() { stop(); if (A) A.close(); A = null; try { root.removeChild(wrap); } catch (e) { /* gone */ } }
  return { destroy };
}

/* ───────────────────────── the art (canvas, no images) ───────────────────────── */
export function lin(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; }
export function rad(g, x, y, r0, r1, stops) { const gr = g.createRadialGradient(x, y, r0, x, y, r1); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; }
export function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else g.rect(x, y, w, h); }
function shade(hex) { const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(v * 0.55); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
function star(g, x, y, s, col) { g.save(); g.translate(x, y); g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.45 : s, a = -Math.PI / 2 + (i * Math.PI) / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(90,50,4,0.7)'; g.lineWidth = 1; g.stroke(); g.restore(); }
/** the instruments as line icons (Arakhin 2:3–6): the kinnor an ancient lyre (not a violin), the nevel a harp, the chalil a pipe, the tziltzal a cymbal */
export function drawInstrument(g, id, s) {
  if (OR && instrument(g, id, s)) return;   // ── tzevet-10 ── (the instruments as they were)
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (id === 'kinor') { g.beginPath(); g.moveTo(-s * 0.45, s * 0.5); g.quadraticCurveTo(-s * 0.7, -s * 0.1, -s * 0.35, -s * 0.55); g.moveTo(s * 0.45, s * 0.5); g.quadraticCurveTo(s * 0.7, -s * 0.1, s * 0.35, -s * 0.55); g.moveTo(-s * 0.45, -s * 0.38); g.lineTo(s * 0.45, -s * 0.38); g.moveTo(-s * 0.45, s * 0.5); g.lineTo(s * 0.45, s * 0.5); g.stroke(); g.lineWidth = 1.2; g.beginPath(); for (const k of [-0.2, 0, 0.2]) { g.moveTo(s * k, -s * 0.38); g.lineTo(s * k, s * 0.5); } g.stroke(); }
  if (id === 'nevel') { g.beginPath(); g.moveTo(-s * 0.4, s * 0.55); g.lineTo(-s * 0.4, -s * 0.55); g.lineTo(s * 0.5, s * 0.45); g.closePath(); g.stroke(); g.lineWidth = 1.2; g.beginPath(); for (const k of [-0.2, 0, 0.2]) { g.moveTo(s * k, -s * 0.55 + (k + 0.4) * s * 1.1); g.lineTo(s * k, s * 0.5); } g.stroke(); }
  if (id === 'chalil') { g.save(); g.rotate(-0.6); g.beginPath(); g.moveTo(-s * 0.7, 0); g.lineTo(s * 0.7, 0); g.lineWidth = s * 0.22; g.stroke(); g.fillStyle = 'rgba(0,0,0,0.45)'; for (const k of [-0.3, -0.05, 0.2, 0.45]) { g.beginPath(); g.arc(s * k, 0, s * 0.06, 0, TAU); g.fill(); } g.restore(); }
  if (id === 'tziltzal') { g.beginPath(); g.ellipse(0, s * 0.05, s * 0.55, s * 0.2, 0, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, -s * 0.05, s * 0.1, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, -s * 0.15); g.lineTo(0, -s * 0.5); g.stroke(); }
}
// ── tzevet-10 ── the fifteen half-round steps as one body of stone, the wall and the bronze gate above them (they were seven ovals in the air)
function stand(g, W, H, Lo, cx, cw) {
  const y0 = Lo.yHit + 34, up = H * 0.031, N = 15, topY = y0 - N * up, gw = cw * 0.2, gh = H * 0.34, wy = topY - gh * 1.25;
  g.fillStyle = lin(g, 0, wy, 0, y0, [[0, '#3A2E40'], [0.6, '#6A5548'], [1, '#54402F']]); g.fillRect(0, wy, W, y0 - wy);
  g.fillStyle = lin(g, 0, y0 - 6, 0, H, [[0, '#6E573E'], [1, '#3E2D22']]); g.fillRect(0, y0 - 6, W, H - y0 + 6);
  g.strokeStyle = 'rgba(20,12,24,0.35)'; g.lineWidth = 1;
  for (let r = 0, y = wy; y < y0 - 8; y += H * 0.045, r++) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); for (let x = r % 2 ? 30 : 78; x < W; x += 96) { g.moveTo(x, y); g.lineTo(x, Math.min(y0 - 6, y + H * 0.045)); } g.stroke(); }
  g.beginPath(); for (let k = 1, y = y0; y < H; y += 10 + k * 8, k++) { g.moveTo(0, y); g.lineTo(W, y); } for (let k = -12; k <= 12; k++) { g.moveTo(cx + k * 90, y0 - 6); g.lineTo(cx + k * 175, H); } g.stroke();
  g.fillStyle = '#A08A68'; g.fillRect(cx - gw * 0.62, topY - gh - 14, gw * 1.24, gh + 14);
  for (const k of [-1, 1]) {
    const x = k < 0 ? cx - gw / 2 : cx + 1, w = gw / 2 - 1; g.fillStyle = lin(g, x, 0, x + w, 0, [[0, '#5E3810'], [0.5, '#B47C2C'], [1, '#6A4012']]); g.fillRect(x, topY - gh, w, gh);
    g.strokeStyle = 'rgba(70,36,8,0.7)'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) g.strokeRect(x + w * 0.14, topY - gh + gh * (0.05 + i * 0.24), w * 0.72, gh * 0.19);
  }
  for (let i = N - 1; i >= 0; i--) {   // the highest first: each lower step stands before it
    const y = y0 - i * up, w = cw * (0.98 - i * 0.036) / 2, ry = 15 - i * 0.55, h = up + 2;
    g.beginPath(); g.moveTo(cx - w, y - up); g.lineTo(cx - w, y); g.ellipse(cx, y, w, ry, 0, Math.PI, 0, true); g.lineTo(cx + w, y - up); g.ellipse(cx, y - up, w, ry, 0, 0, Math.PI); g.closePath();
    g.fillStyle = lin(g, cx - w, 0, cx + w, 0, [[0, '#6E573C'], [0.3, '#A98C62'], [0.6, '#B99B6E'], [1, '#66502F']]); g.fill();
    g.strokeStyle = 'rgba(48,30,16,0.4)'; g.lineWidth = 1; g.beginPath(); for (let k = 1; k < 14; k++) { const a = Math.PI * (k + (i % 2) * 0.5) / 14; if (a < Math.PI) { const x = cx + Math.cos(a) * w, q = Math.sin(a) * ry; g.moveTo(x, y - up + q); g.lineTo(x, y + q); } } g.stroke();
    g.beginPath(); g.ellipse(cx, y - up, w, ry, 0, 0, TAU); g.fillStyle = lin(g, 0, y - up - ry, 0, y - up + ry, [[0, '#A88C64'], [1, '#E3CFA4']]); g.fill();
    g.strokeStyle = 'rgba(48,30,16,0.45)'; g.beginPath(); g.ellipse(cx, y - up, w, ry, 0, 0, Math.PI); g.stroke();
  }
}
/** the night of the stand: the court's sky, the fifteen steps, the great golden lamps (and the eight torches) — once a layout */
export function paintBackdrop(g, W, H, Lo, torches) {
  g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#0B0820'], [0.55, '#231436'], [1, '#3A2418']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const x = (i * 97.3) % W, y = ((i * 53.1) % (H * 0.45)); g.fillStyle = `rgba(255,250,230,${0.15 + (i % 5) * 0.08})`; g.fillRect(x, y, 1.4, 1.4); }
  const cx = W / 2, l = Lo.x[1] + Lo.w + 10, r = Lo.x[2] - 10, cw = r - l;
  // the fifteen steps (a few shown), arcs of stone
  if (OR) stand(g, W, H, Lo, cx, cw); else for (let i = 0; i < 7; i++) {
    const y = Lo.yHit + 30 - i * (H * 0.045), w = cw * (1 - i * 0.07);
    g.fillStyle = lin(g, 0, y - 10, 0, y + 6, [[0, '#D9C49A'], [1, '#8A6E44']]); g.beginPath(); g.ellipse(cx, y, w / 2, 10, 0, Math.PI, 0); g.lineTo(cx + w / 2, y + 8); g.ellipse(cx, y + 8, w / 2, 10, 0, 0, Math.PI); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 1; g.stroke();
  }
  // the great lamps (Sukkah 5:2): golden poles with four bowls of fire
  for (const fx of [l + cw * 0.12, r - cw * 0.12]) {
    const top = H * 0.16;
    if (OR) {   // ── tzevet-10 ── a column with a foot on the floor, arms, and four real bowls
      const by = Lo.yHit + 78, gold = (w) => lin(g, fx - w, 0, fx + w, 0, [[0, '#6E4408'], [0.35, '#FFE68A'], [0.6, '#C98A22'], [1, '#5E3A08']]);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(fx, by, 34, 8, 0, 0, TAU); g.fill();
      g.fillStyle = gold(26); g.beginPath(); g.moveTo(fx - 26, by); g.quadraticCurveTo(fx - 8, by - 8, fx - 6, by - 34); g.lineTo(fx + 6, by - 34); g.quadraticCurveTo(fx + 8, by - 8, fx + 26, by); g.ellipse(fx, by, 26, 6, 0, 0, Math.PI); g.closePath(); g.fill();
      g.fillStyle = gold(5); g.beginPath(); g.moveTo(fx - 6, by - 30); g.lineTo(fx - 3.5, top + 10); g.lineTo(fx + 3.5, top + 10); g.lineTo(fx + 6, by - 30); g.closePath(); g.fill();
      for (const k of [0.25, 0.5, 0.75]) { g.fillStyle = gold(10); g.beginPath(); g.ellipse(fx, top + (by - top) * k, 10, 5, 0, 0, TAU); g.fill(); }
      g.strokeStyle = '#C98A22'; g.lineWidth = 4; for (const dx of [-30, -11, 11, 30]) { g.beginPath(); g.moveTo(fx, top + 30); g.quadraticCurveTo(fx + dx, top + 28, fx + dx, top + 4); g.stroke(); }
      for (const dx of [-30, -11, 11, 30]) { g.fillStyle = lin(g, fx + dx - 9, 0, fx + dx + 9, 0, [[0, '#7A4C0C'], [0.4, '#FFE27A'], [1, '#8A5A10']]); g.beginPath(); g.ellipse(fx + dx, top - 3, 9, 9, 0, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = '#5E3A08'; g.beginPath(); g.ellipse(fx + dx, top - 3, 9, 2.6, 0, 0, TAU); g.fill(); }
      continue;
    }
    g.fillStyle = lin(g, fx - 3, 0, fx + 3, 0, [[0, '#8A5A10'], [0.5, '#FFE27A'], [1, '#8A5A10']]); g.fillRect(fx - 2.5, top, 5, Lo.yHit - top - 10);
    g.fillRect(fx - 16, top, 32, 3);
    for (const dx of [-14, -5, 5, 14]) { g.fillStyle = '#C98A22'; g.beginPath(); g.ellipse(fx + dx, top - 2, 4, 2.2, 0, 0, TAU); g.fill(); }
  }
  if (torches) {   // the eight golden torches of Rabban Shimon ben Gamliel (Sukkah 53a)
    for (let i = 0; i < 8; i++) { const x = l + cw * (0.2 + (i * 0.6) / 7), y = H * 0.32; g.strokeStyle = '#B07A2A'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 26); g.stroke(); }
  }
}
function drawFlames(g, W, H, Lo, T, torches, glow) {
  const l = Lo.x[1] + Lo.w + 10, r = Lo.x[2] - 10, cw = r - l, top = H * 0.16;
  g.save(); g.globalCompositeOperation = 'lighter';
  const fl = (x, y, s, i) => { const f = 1 + 0.15 * Math.sin(T / 90 + i * 1.7) + 0.08 * Math.sin(T / 37 + i); g.fillStyle = rad(g, x, y, 0, s * 3 * f, [[0, 'rgba(255,240,180,0.95)'], [0.3, 'rgba(255,170,60,0.6)'], [1, 'rgba(255,120,20,0)']]); g.beginPath(); g.arc(x, y, s * 3 * f, 0, TAU); g.fill(); };
  [l + cw * 0.12, r - cw * 0.12].forEach((fx, j) => (OR ? [-30, -11, 11, 30] : [-14, -5, 5, 14]).forEach((dx, i) => fl(fx + dx, top - 6, (OR ? 4.5 : 3) + glow, i + j * 4)));
  if (torches) for (let i = 0; i < 8; i++) fl(l + cw * (0.2 + (i * 0.6) / 7), H * 0.32 - 4, 3, i + 9);
  g.restore();
}
const NEG9 = { kinor: 'kinor', nevel: 'nevel', chalil: 'chalil', tziltzal: 'metziltayim' };   // ── leviim ──
const LEVI = (g, T, i, x, y, s, kli) => { try { if (GOVA1 && kli) return man({ g, t: T / 1000 }, leviId(i), 'neg:' + NEG9[kli], x, y + s * 0.4, s * 4.6, { ph: i * 0.12, yaw: [0.3, -0.25, 0.1][i % 3] }); return man({ g, t: T / 1000 }, i % 2 ? 'levi-shoer' : 'levi-meshorer', 'idle', x, y + s * 0.4, s * 4.6, { ph: i * 1.7, reach: 0.9 }); } catch (e) { return false; } };
/** the Levites on the steps, with their instruments; they lift them on a long streak */
function drawLevites(g, W, H, Lo, T, combo) {
  const l = Lo.x[1] + Lo.w + 10, r = Lo.x[2] - 10, cw = r - l, base = Lo.yHit + 6, lift = combo >= 25 ? 4 + 2 * Math.sin(T / 120) : 0;
  const ids = ['kinor', 'nevel', 'chalil', 'kinor', 'tziltzal'];
  if (OR) {   // ── tzevet-10 ── twelve Levites (Arachin 2:3–5, no fewer), a man to his instrument, on the steps from the back row to the front
    const up = H * 0.031, y0 = Lo.yHit + 34, play = ['kinor', 'nevel', 'kinor', 'chalil', 'kinor', 'nevel', 'tziltzal', 'kinor', 'chalil', 'nevel', 'kinor', 'kinor'], s = Math.min(26, cw * 0.034, H * 0.036); let ok = true;
    for (let i = 0; i < 12 && ok; i++) {
      const back = i < 6, k = i % 6, st = back ? 7 : 3, half = cw * (0.98 - st * 0.036) / 2 * 0.8, u = (k + (back ? 0.5 : 0.32)) / 6 * 2 - 1 + ((i * 37) % 11 - 5) * 0.008, x = W / 2 + u * half, y = y0 - (st + 1) * up + Math.sqrt(1 - u * u * 0.6) * 9;
      g.fillStyle = 'rgba(30,18,10,0.35)'; g.beginPath(); g.ellipse(x, y + s * 0.2, s * 1.1, s * 0.28, 0, 0, TAU); g.fill();
      ok = LEVI(g, T, i, x, y, s, play[i]); if (!ok) break; if (GOVA1) continue;
      const lf = lift ? lift * (1 + 0.5 * Math.sin(T / 140 + i * 1.9)) : 1.2 * Math.sin(T / (330 + i * 23) + i); g.save(); g.translate(x + s * 0.35, y - s * 2.3 - lf); if (play[i] === 'chalil') g.rotate(1.4); drawInstrument(g, play[i], s * 0.95); g.restore();
    }
    if (ok) return;
  }
  for (let i = 0; i < 5; i++) {
    const x = l + cw * (0.18 + i * 0.16), y = base - (i % 2) * 10 - 20, s = Math.min(14, cw * 0.05);
    if (OR && LEVI(g, T, i, x, y, s, ids[i])) { if (GOVA1) continue; g.save(); g.translate(x + s * 0.35, y - s * 2.3 - lift); if (ids[i] === 'chalil') g.rotate(1.4); drawInstrument(g, ids[i], s * 0.95); g.restore(); continue; }   // ── tzevet-10 ── (Levites of flesh and blood)
    g.fillStyle = '#F4EEDC'; g.beginPath(); g.moveTo(x - s * 0.9, y); g.lineTo(x + s * 0.9, y); g.lineTo(x + s * 0.5, y - s * 2.6); g.lineTo(x - s * 0.5, y - s * 2.6); g.closePath(); g.fill();
    g.fillStyle = '#E2B48A'; g.beginPath(); g.arc(x, y - s * 3.1, s * 0.55, 0, TAU); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y - s * 3.35, s * 0.5, Math.PI, 0); g.fill();
    g.save(); g.translate(x + s * 0.9, y - s * 1.8 - lift); g.strokeStyle = '#E8A317'; g.fillStyle = '#E8A317'; g.lineWidth = 1.6; drawInstrument(g, ids[i], s * 0.9); g.restore();
  }
}
/** the little picture on a "חדש" card */
function drawCardArt(g, id) {
  g.fillStyle = '#2A1E34'; g.fillRect(0, 0, 220, 70);
  const lane = (i) => 14 + i * 50 + (i >= 2 ? 6 : 0), tile = (i, y, h = 18) => { g.fillStyle = lin(g, 0, y, 0, y + h, [[0, '#FFF6C8'], [1, '#E8A317']]); rr(g, lane(i), y, 40, h, 5); g.fill(); };
  g.fillStyle = '#FFE27A'; g.fillRect(0, 56, 220, 2);
  if (id === 'shir:hold') { g.fillStyle = 'rgba(255,200,60,0.7)'; g.fillRect(lane(1) + 10, 8, 20, 42); tile(1, 40); }
  if (id === 'shir:double') { tile(1, 40); tile(2, 40); }
  if (id === 'shir:trill') { tile(2, 40); tile(3, 22); tile(2, 4); }
  if (id === 'shir:split') { g.fillStyle = 'rgba(255,200,60,0.7)'; g.fillRect(lane(0) + 10, 4, 20, 46); tile(0, 40); tile(2, 30); tile(3, 6); }
}
export { hand, drawLevites };
