// audit harness: the browser, the two device profiles, one page load, stills, state reads, the touch "mouse" for the phone.
// Pacing: the game is loaded with window.__START_PAUSED (the tests' switch, src/main.js): the world runs in real time at 20 Hz
// (__T.simulate) without drawing, and a frame is drawn only for a still. The camera, the hour, the HUD and the quality are the game's
// own; without this the software renderer (~1 frame/s, dt capped at 0.05) would run the game ~15x slower than a child sees it.
const fs = require('fs'), path = require('path');
let playwright; try { playwright = require('playwright'); } catch (e) { playwright = require(require.resolve('playwright', { paths: [process.cwd(), '/home/user/audit'] })); }

const BASE = process.env.AUDIT_BASE || 'http://localhost:8168/play.html';
const PROFILES = {
  pc: {
    name: 'pc', viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, hasTouch: false, isMobile: false,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  },
  phone: {
    name: 'phone', viewport: { width: 800, height: 360 }, screen: { width: 800, height: 360 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  },
};
// v2: the small phone, DOM only (open, ready, the HUD units): the phone profile at 640×360
PROFILES.phone640 = { ...PROFILES.phone, name: 'phone640', viewport: { width: 640, height: 360 }, screen: { width: 640, height: 360 } };

async function launch() { return playwright.chromium.launch(); }

// in-page instrumentation (added before the game loads): pacing switch, a fresh player, and an event log of feedback.
// v2 adds (all run-time wraps, never the game's code): the game clock (window.__T.game.frame wrapped: tGame mirrors the director's
// own dt, clamp 0…250 ms), precise game-time stepping for the bursts (__AUD.step), a synchronous freeze at the first hit / miss /
// end (__AUD.arm), the sounds (game.sfx.play, AudioScheduledSourceNode.start), navigator.vibrate, the inputs (pointerdown, with
// the first state change and the first feedback after each), and the director's log read as it is written.
const INIT = () => {
  window.__START_PAUSED = true;
  let keep = false;
  try { keep = sessionStorage.getItem('__audKeep') === '1'; sessionStorage.removeItem('__audKeep'); } catch (e) { /* */ }
  if (!keep) { try { localStorage.clear(); } catch (e) { /* */ } }
  const now = () => performance.now();
  const A = (window.__AUD = { ev: [], t0: now(), kept: keep, v: 2, fb: [], snd: [], vib: [], inp: [], pend: [], arm: {}, frozen: null, freezes: [],
    gms: 0, lastMs: 0, ticks: 0, virt: false, vms: 0, stepLeft: 0, stepRes: null, audioStarts: 0, acs: [], churn: {}, sig: null, ptr: 0 });
  const tG = () => Math.round(A.gms);
  const push = (o) => { o.t = Math.round(now()); A.ev.push(o); if (A.ev.length > 400) A.ev.splice(0, 100); };
  A.push = push;
  const fbPush = (o) => { o.tWall = Math.round(now()); o.tGame = tG(); if (A.fb.length < 400) A.fb.push(o); for (const r of A.pend) if (!r.fb && o.tWall >= r.tWall) r.fb = { kind: o.kind, name: o.name || o.text || '', tWall: o.tWall, tGame: o.tGame, dWallMs: o.tWall - r.tWall, dGameMs: o.tGame - r.tGame }; };
  // ── the freeze: the world stops (simulate off) at the moment the armed event happens; the harness claims it and steps from there
  A.freeze = (kind, why) => {
    if (!A.arm[kind] || A.frozen) return;
    A.arm[kind] = false;
    const f = (A.frozen = { kind, why: String(why || '').slice(0, 80), tWall: Math.round(now()), tGame: tG(), claimed: false });
    try { window.__T.simulate(false); } catch (e) { /* */ }
    f.timer = setTimeout(() => { if (A.frozen === f && !f.claimed) { f.released = 'timeout 6 s (the harness did not claim it)'; A.freezes.push({ kind: f.kind, released: f.released }); A.frozen = null; try { window.__T.simulate(true); } catch (e) { /* */ } } }, 6000);
  };
  A.claim = () => { const f = A.frozen; if (!f) return null; f.claimed = true; clearTimeout(f.timer); A.vms = A.lastMs; return { kind: f.kind, why: f.why, tWall: f.tWall, tGame: f.tGame, lateWallMs: Math.round(now() - f.tWall) }; };
  A.freezeNow = (kind) => { A.arm[kind] = true; A.freeze(kind, 'harness'); return A.claim(); };
  A.release = () => { const f = A.frozen; if (f) { clearTimeout(f.timer); A.freezes.push({ kind: f.kind, why: f.why }); } A.frozen = null; A.virt = false; A.stepLeft = 0; try { window.__T.simulate(true); } catch (e) { /* */ } return true; };
  // n ticks of 50 ms of game time (the simulate loop's own tick), then stopped again; resolves with the game clock
  A.step = (n) => new Promise((res) => {
    A.virt = true; if (A.vms < A.lastMs) A.vms = A.lastMs; A.stepLeft = Math.max(1, n | 0); const g0 = A.gms, w0 = now();
    A.stepRes = () => res({ tGame: tG(), dGameMs: Math.round(A.gms - g0), dWallMs: Math.round(now() - w0) });
    setTimeout(() => { if (A.stepRes && A.stepLeft > 0) { A.stepLeft = 0; try { window.__T.simulate(false); } catch (e) { /* */ } const r = A.stepRes; A.stepRes = null; r(); } }, n * 50 + 4000);
    try { window.__T.simulate(true); } catch (e) { /* */ }
  });
  // a fault voice: an act's own damage voice (bkiaBad …), shatter, the match-3 fails; 'crack' only right after a soft word in the same
  // task (act3d's damage: the word, then 'crack' for an act without its own voice) — 'crack' alone is also a success sound (the split runs)
  const FAULT = /^(shatter|m3bad|m3fail)$|Bad$/;
  const isFault = (n) => FAULT.test(n) || (n === 'crack' && A.lastSoft && now() - A.lastSoft < 30);
  // ── the director's log, read as it is written (it does `(__H109_LOG || (__H109_LOG = [])).push(line)`)
  try {
    const L = []; const P = Array.prototype.push;
    Object.defineProperty(L, 'push', { value: function (...a) { const r = P.apply(this, a); for (const x of a) { try { const s = String(x); if (/^(quick|loss|perfect screen|end |act |finish)/.test(s)) { push({ src: 'log', text: s.slice(0, 120) }); fbPush({ kind: 'log', text: s.slice(0, 60) }); if (/^quick/.test(s)) A.freeze('hit', s); else if (/^loss/.test(s)) A.freeze('miss', s); else if (/^(perfect screen|end |finish)/.test(s)) A.freeze('end', s); } } catch (e) { /* */ } } return r; }, enumerable: false, writable: true, configurable: true });
    window.__H109_LOG = L;
  } catch (e) { /* */ }
  // ── sound and vibration
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) { const W = class extends AC { constructor(...a) { super(...a); try { A.acs.push(this); } catch (e) { /* */ } } }; window.AudioContext = W; if (window.webkitAudioContext) window.webkitAudioContext = W; }
    const SN = window.AudioScheduledSourceNode && window.AudioScheduledSourceNode.prototype;
    if (SN && SN.start) { const st = SN.start; SN.start = function () { A.audioStarts++; return st.apply(this, arguments); }; }
  } catch (e) { /* */ }
  try {
    const v = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
    Object.defineProperty(navigator, 'vibrate', { configurable: true, writable: true, value: function (p) { try { const o = { tWall: Math.round(now()), tGame: tG(), pattern: p }; if (A.vib.length < 200) A.vib.push(o); fbPush({ kind: 'vibrate', name: JSON.stringify(p) }); } catch (e) { /* */ } return v ? v(p) : false; } });
  } catch (e) { /* */ }
  // ── the inputs: each pointerdown (window, capture: before the game's own listeners), whether a game listener took it (it never
  // reached the window's bubble phase, or it was preventDefault-ed), the first state change and the first feedback after it
  const sigOf = () => {
    const o = {};
    try {
      const T = window.__T, g = T && T.game, H = g && g.h109;
      if (H) { const s = H.state(); o.phase = s.phase; o.mission = s.mission; o.i = s.i; o.progress = s.progress; o.streak = s.streak; if (s.act) for (const k of Object.keys(s.act)) if (k !== 't') o['act.' + k] = JSON.stringify(s.act[k]).slice(0, 160); }
      if (g && g.state) o.score = g.state.score; 
      const md = document.querySelector('.gm-modal.on'); o.modal = !!md;
    } catch (e) { o.err = 1; }
    return o;
  };
  A.sigOf = sigOf;
  const desc = (e) => { const t = e.target; return t && t.tagName ? (t.tagName.toLowerCase() + (t.className && typeof t.className === 'string' ? '.' + t.className.split(/\s+/).slice(0, 2).join('.') : '')).slice(0, 50) : '?'; };
  addEventListener('pointerdown', (e) => {
    A.ptr++;
    if (A.inp.length >= 60) return;
    const r = { i: A.inp.length, pointer: e.pointerType, button: e.button, x: Math.round(e.clientX), y: Math.round(e.clientY), tWall: Math.round(now()), tGame: tG(), target: desc(e), claimed: null, st: null, fb: null, anim: null, probe: A.probing || undefined };
    try { r.base = sigOf(); r.noisy = Object.keys(A.churn).filter((k) => A.ticks - A.churn[k] < 12); r.anim0 = document.getAnimations().filter((a) => a.playState === 'running').length; } catch (e2) { /* */ }
    A.inp.push(r); A.pend.push(r); e.__aud = r;
    setTimeout(() => { if (r.claimed === null) r.claimed = 'stopped (a game listener took it)'; }, 0);
  }, true);
  addEventListener('pointerdown', (e) => { if (e.__aud) e.__aud.claimed = e.defaultPrevented ? 'prevented (a game listener took it)' : false; }, false);
  addEventListener('pointerup', () => { A.ptr = Math.max(0, A.ptr - 1); }, true);
  addEventListener('pointercancel', () => { A.ptr = Math.max(0, A.ptr - 1); }, true);
  const tick = () => {
    const s = sigOf();
    if (A.sig) for (const k of Object.keys(s)) if (s[k] !== A.sig[k]) A.churn[k] = A.ticks;
    A.sig = s;
    if (!A.pend.length) return;
    let run = -1; try { run = document.getAnimations().filter((a) => a.playState === 'running').length; } catch (e) { /* */ }
    const tw = Math.round(now());
    for (const r of A.pend) {
      if (!r.st && r.base) { const ch = Object.keys(s).filter((k) => s[k] !== r.base[k] && !(r.noisy || []).includes(k)); if (ch.length) r.st = { tWall: tw, tGame: tG(), dWallMs: tw - r.tWall, dGameMs: tG() - r.tGame, what: ch.slice(0, 4) }; }
      if (run >= 0 && r.anim0 != null) { if (run > r.anim0) r.animPeak = Math.max(r.animPeak || 0, run); else if (r.animPeak && !r.anim) r.anim = { tWall: tw, tGame: tG(), dWallMs: tw - r.tWall, dGameMs: tG() - r.tGame, clock: 'wall (CSS animations)', note: 'estimate without GPU' }; }
    }
    A.pend = A.pend.filter((r) => tG() - r.tGame < 4000 && !(r.st && r.fb && (r.anim || !r.animPeak)));
  };
  // ── juice (every visual answer to a touch, src/game/juice.js), the sounds, the game clock: wrapped once each exists
  setInterval(() => {
    try {
      const J = globalThis.__BH_PARTS && globalThis.__BH_PARTS.juice;
      if (J && !J.__audW && typeof J.hit === 'function') {
        const h = J.hit; J.__audW = 1;
        J.hit = function (kind, d) {
          try {
            d = d || {}; const grade = d.grade || (d.perfect ? 'perfect' : ''), text = d.text != null ? String(d.text).slice(0, 60) : '';
            push({ src: 'juice', kind: String(kind), text, grade, q: d.quality }); if (grade === 'soft') A.lastSoft = now();
            fbPush({ kind: 'juice', name: String(kind) + ':' + grade, text });
            if (/miss|bad|fail|wrong|crack|err/.test(String(grade))) A.freeze('miss', 'juice ' + grade); else if (grade !== 'soft' && !(d.quality != null && d.quality < 0.5)) A.freeze('hit', 'juice ' + grade);
          } catch (e) { /* */ }
          return h.apply(this, arguments);
        };
        for (const k of ['result', 'big']) if (typeof J[k] === 'function') { const f = J[k]; J[k] = function () { try { push({ src: 'juice-' + k, text: '' }); fbPush({ kind: 'juice-' + k, name: k }); A.freeze('end', 'juice.' + k); } catch (e) { /* */ } return f.apply(this, arguments); }; }
      }
      const g = window.__T && window.__T.game;
      if (g && !g.__audW && typeof g.frame === 'function') {
        g.__audW = 1; const fr = g.frame;
        g.frame = function (ms) {
          let m = ms; if (A.virt) { A.vms += 50; m = A.vms; }
          const dt = A.lastMs ? Math.min(250, Math.max(0, m - A.lastMs)) : 0; A.lastMs = m; A.gms += dt; A.ticks++;
          const r = fr.call(this, m);
          try { tick(); } catch (e) { /* */ }
          if (A.stepLeft > 0 && --A.stepLeft === 0) { try { window.__T.simulate(false); } catch (e) { /* */ } const f = A.stepRes; A.stepRes = null; if (f) f(); }
          return r;
        };
      }
      const sfx = g && g.sfx;
      if (sfx && !sfx.__audW && typeof sfx.play === 'function') {
        sfx.__audW = 1; const pl = sfx.play;
        sfx.play = function (name) {
          try { const o = { tWall: Math.round(now()), tGame: tG(), name: String(name), running: A.acs.some((c) => c.state === 'running') }; if (A.snd.length < 300) A.snd.push(o); fbPush({ kind: 'sound', name: String(name) }); if (isFault(String(name))) { push({ src: 'sound', kind: 'fault', text: String(name) }); A.freeze('miss', 'sound ' + name); } } catch (e) { /* */ }
          return pl.apply(this, arguments);
        };
      }
    } catch (e) { /* */ }
  }, 100);
  // where the game's own hint points: the director's hand (.h109-hand), else the gold ring (#FFD24A) an act or an opening draws on
  // its 2D overlay canvas (canvas.h109-ui): the centroid of its pixels, in CSS px
  window.__audHint = () => {
    try {
      const h = document.querySelector('.h109-hand:not(.off)');
      if (h) { const r = h.getBoundingClientRect(), cs = getComputedStyle(h); if (r.width && +cs.opacity > 0.3) { const hx = parseFloat(cs.getPropertyValue('--hx')) || 0, hy = parseFloat(cs.getPropertyValue('--hy')) || 0; return { at: [Math.round(r.left + 14 - hx), Math.round(r.top + 8 - hy)], src: 'hand' }; } }
      for (const c of document.querySelectorAll('canvas.h109-ui')) {
        const r = c.getBoundingClientRect(); if (r.width < 50 || !c.width) continue; const cs = getComputedStyle(c); if (cs.display === 'none' || +cs.opacity < 0.3) continue;
        let g = null; try { g = c.getContext('2d'); } catch (e) { g = null; } if (!g) continue;
        const d = g.getImageData(0, 0, c.width, c.height).data, st = 4; let n = 0, sx = 0, sy = 0;
        for (let y = 0; y < c.height; y += st) for (let x = 0; x < c.width; x += st) { const i = (y * c.width + x) * 4; if (d[i + 3] > 200 && d[i] > 225 && d[i + 1] > 185 && d[i + 1] < 230 && d[i + 2] < 120) { n++; sx += x; sy += y; } }
        if (n > 12) return { at: [Math.round(r.left + (sx / n) * (r.width / c.width)), Math.round(r.top + (sy / n) * (r.height / c.height))], src: 'ring:' + c.className, n };
      }
    } catch (e) { /* */ }
    return null;
  };
  // the act's own point on the screen (state().at projected through the camera), CSS px
  window.__audActAt = () => {
    try {
      const T = window.__T, H = T.game && T.game.h109; if (!H) return null; const s = H.state(); const p = s && s.at; if (!p || !Number.isFinite(p.x)) return null;
      const v = new T.Vector3(p.x, p.y, p.z).project(T.camera); if (v.z > 1) return null;
      const x = Math.round((v.x + 1) / 2 * innerWidth), y = Math.round((1 - v.y) / 2 * innerHeight);
      return x > 0 && y > 0 && x < innerWidth && y < innerHeight ? [x, y] : null;
    } catch (e) { return null; }
  };
};

async function newContext(browser, prof) {
  const P = PROFILES[prof] || prof;
  const ctx = await browser.newContext({ viewport: P.viewport, screen: P.screen, deviceScaleFactor: P.deviceScaleFactor, hasTouch: P.hasTouch, isMobile: P.isMobile, userAgent: P.userAgent, locale: 'he-IL' });
  await ctx.addInitScript(INIT);
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  return ctx;
}

// one load of one hash: returns a Session (page + helpers). dir: the profile's output folder; S.counter shared for NN numbering.
async function load(ctx, prof, hash, dir, shared, log) {
  const pg = await ctx.newPage();
  const errs = { console: [], page: [] };
  pg.on('console', (m) => { if (m.type() === 'error') errs.console.push(m.text().slice(0, 300)); });
  pg.on('pageerror', (e) => errs.page.push(String(e && e.message || e).slice(0, 300)));
  pg.on('crash', () => errs.page.push('PAGE CRASHED'));
  const cdp = await ctx.newCDPSession(pg);
  const t0 = Date.now();
  await pg.goto(BASE + hash, { waitUntil: 'load', timeout: 180000 });
  let booted = true;
  await pg.waitForFunction(() => window.__T && window.__T.booted && window.__T.game, null, { polling: 250, timeout: 200000 }).catch(() => { booted = false; });
  const S = new Session(pg, cdp, prof, hash, dir, shared, errs, log);
  S.tLoad = t0; S.tBoot = Date.now(); S.booted = booted; S.bootMs = S.tBoot - t0;
  return S;
}

class Session {
  constructor(pg, cdp, prof, hash, dir, shared, errs, log) {
    Object.assign(this, { pg, cdp, prof, hash, dir, shared, errs, log });
    this.P = PROFILES[prof] || PROFILES.phone; if (prof === 'phone640') this.P = PROFILES.phone640; this.W = this.P.viewport.width; this.H = this.P.viewport.height;
    this.stills = shared.stills; this.dead = false;
  }
  since() { return Date.now() - this.tBoot; }
  sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
  ev(fn, arg) { return this.pg.evaluate(fn, arg); }
  // the director's state, guarded (null when no h109 or no game)
  st() { return this.pg.evaluate(() => { try { const H = window.__T && window.__T.game && window.__T.game.h109; if (!H) return null; return { site: H.site, ...H.state() }; } catch (e) { return { err: e.message }; } }).catch(() => null); }
  // a still: the world paused (simulate off), one frame drawn, a screenshot, the world on again. v2: the viewport in CSS px and the
  // devicePixelRatio in every record; opt.keepPaused leaves the world stopped (a frozen moment the harness steps on from); a freeze
  // the harness has not claimed yet is never released by a still
  async still(step, name, extra, opt = {}) {
    const n = ++this.shared.n;
    const file = `${String(n).padStart(2, '0')}-${String(name).replace(/[^a-zA-Z0-9_.-]+/g, '-').slice(0, 50)}.jpg`;
    const full = path.join(this.dir, file);
    const ts = Date.now(), tBootMs = this.since();
    await this.cssRate(0);
    const cam = await this.cam().catch(() => null);
    const u = await this.pg.evaluate((o) => { let r = null; try { const A = window.__AUD; r = { vw: [innerWidth, innerHeight], dpr: devicePixelRatio, tGame: A ? Math.round(A.gms) : null, tWall: Math.round(performance.now()) }; if (window.__T.simulate) window.__T.simulate(false); window.__T.render(); if (!o.one) { window.__T.render(); if (!o.keep && window.__T.game && window.__T.game.frame) window.__T.game.frame(performance.now()); } window.__HUD_HOLD = true; } catch (e) { /* */ } return r; }, { one: !!opt.oneFrame, keep: !!opt.keepPaused }).catch(() => null);
    let ok = true;
    await this.pg.screenshot({ path: full, type: 'jpeg', quality: 80, timeout: 120000 }).catch((e) => { ok = false; this.log('still failed', e.message); });
    await this.cssRate(1);
    await this.pg.evaluate((keep) => { try { window.__HUD_HOLD = false; const A = window.__AUD; if (keep || (A && A.frozen && !A.frozen.claimed) || (A && A.frozen && A.frozen.claimed)) return; if (window.__T.simulate) window.__T.simulate(true); } catch (e) { /* */ } }, !!opt.keepPaused).catch(() => null);
    const bytes = ok && fs.existsSync(full) ? fs.statSync(full).size : 0;
    const rec = { file: this.prof + '/' + file, step, name, hash: this.hash, tBootMs, shotMs: Date.now() - ts, bytes, ...(bytes && bytes < 12000 ? { suspectBlank: true } : {}), cam: cam && { pos: cam.pos, dist: cam.dist, fov: cam.fov }, ...(u ? { viewportCss: u.vw, dpr: u.dpr, tGame: u.tGame } : {}), ...(this.v2tag ? { v2: true } : {}), ...(extra || {}) };
    this.stills.push(rec); this.log('still', rec.file, step, `${rec.shotMs}ms`);
    return rec;
  }
  // CSS animations and transitions (the HUD's floats, words, banners) held while a frame is shot (CDP Animation.setPlaybackRate):
  // a burst's DOM effects then advance about as fast as the stepped game. The juice's own requestAnimationFrame timers are not held.
  async cssRate(r) { try { if (!this.animOn) { await this.cdp.send('Animation.enable'); this.animOn = true; } await this.cdp.send('Animation.setPlaybackRate', { playbackRate: r }); } catch (e) { /* */ } }
  // the v2 clock and freeze (see INIT): claim the frozen moment, step n ticks of 50 ms of game time, let the world run again
  claim() { return this.pg.evaluate(() => (window.__AUD && window.__AUD.frozen ? window.__AUD.claim() : null)).catch(() => null); }
  freezeNow(kind) { return this.pg.evaluate((k) => (window.__AUD ? window.__AUD.freezeNow(k) : null), kind).catch(() => null); }
  step(n) { return this.pg.evaluate((k) => (window.__AUD ? window.__AUD.step(k) : null), n).catch(() => null); }
  release() { return this.pg.evaluate(() => (window.__AUD ? window.__AUD.release() : null)).catch(() => null); }
  arm(o) { return this.pg.evaluate((a) => { if (window.__AUD) Object.assign(window.__AUD.arm, a); }, o).catch(() => null); }
  clock() { return this.pg.evaluate(() => ({ tGame: window.__AUD ? Math.round(window.__AUD.gms) : null, tWall: Math.round(performance.now()) })).catch(() => ({})); }
  // one burst frame: drawn once (__T.render()), CSS held, no game tick
  async frame(name, extra) { return this.still('burst', name, extra, { keepPaused: true, oneFrame: true }); }
  // the score, the coins, the director's progress, the save's size: before / after an edge case or an exploit
  snap() {
    return this.pg.evaluate(() => {
      const o = { tGame: window.__AUD ? Math.round(window.__AUD.gms) : null };
      try { const g = window.__T.game, G = g.state; o.score = G ? G.score : null; o.dinars = G && Array.isArray(G.dinars) ? G.dinars.length : null; const H = g.h109; if (H) { const s = H.state(); o.phase = s.phase; o.mission = s.mission; o.i = s.i; o.n = s.n; o.progress = s.progress; o.act = s.act ? (s.act.id || true) : null; o.actT = s.act ? s.act.t : null; } } catch (e) { o.err = e.message; }
      try { o.saveBytes = Object.keys(localStorage).reduce((n, k) => n + k.length + String(localStorage.getItem(k)).length, 0); } catch (e) { /* */ }
      try { const A = window.__AUD; o.events = A.ev.length; o.hits = A.ev.filter((e) => (e.src === 'juice' && e.grade && e.grade !== 'soft') || (e.src === 'log' && /^quick/.test(e.text))).length; o.misses = A.ev.filter((e) => (e.src === 'log' && /^loss/.test(e.text)) || e.src === 'sound').length; o.ends = A.ev.filter((e) => e.src === 'juice-result' || e.src === 'juice-big' || (e.src === 'log' && /^(perfect screen|end |finish)/.test(e.text))).length; o.pointersDown = A.ptr; } catch (e) { /* */ }
      const md = document.querySelector('.gm-modal.on'); o.modal = md ? (md.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160) : null;
      const ln = document.querySelector('.h109-line:not(.off)'); o.line = ln ? (ln.innerText || '').trim().slice(0, 160) : null;
      return o;
    }).catch((e) => ({ err: e.message }));
  }
  // the renderer's static load of one whole frame (scene + post: __T.drawCalls(), the tests' own count) and its memory
  loadInfo(at) {
    return this.pg.evaluate((at) => {
      const T = window.__T, R = T && T.renderer; if (!R) return { at, error: 'no __T.renderer' };
      const o = { at, tGame: window.__AUD ? Math.round(window.__AUD.gms) : null };
      try { const d = T.drawCalls ? T.drawCalls() : null; if (d) { o.calls = d.total; o.sceneCalls = d.scene; o.triangles = d.triangles; } } catch (e) { o.drawCallsError = e.message; }
      try { const i = R.info; if (o.calls == null) { o.calls = i.render.calls; o.triangles = i.render.triangles; o.note = 'the last render pass only'; } o.geometries = i.memory.geometries; o.textures = i.memory.textures; o.programs = i.programs ? i.programs.length : null; o.pixelRatio = R.getPixelRatio(); const c = R.domElement; o.drawingBuffer = [c.width, c.height]; } catch (e) { o.error = e.message; }
      return o;
    }, at).catch((e) => ({ at, error: e.message }));
  }
  actPoint() { return this.pg.evaluate(() => { const h = window.__audHint && window.__audHint(); if (h && h.at) return { at: h.at, src: 'hint ' + h.src }; const a = window.__audActAt && window.__audActAt(); if (a) return { at: a, src: 'act.at projected' }; return { at: [Math.round(innerWidth * 0.5), Math.round(innerHeight * 0.55)], src: 'screen centre (no hint, no act point)' }; }).catch(() => ({ at: [this.W / 2, this.H / 2], src: 'fallback' })); }
  // camera numbers: position, view direction, orbit target distance, the distance to what the centre of the screen meets
  cam() {
    return this.pg.evaluate(() => {
      const T = window.__T; if (!T || !T.camera) return null;
      const c = T.camera, p = c.position, r = (v) => Math.round(v * 100) / 100;
      const d = new T.Vector3(); c.getWorldDirection(d);
      const tg = T.controls && T.controls.target;
      let hit = null;
      try { const R = new T.Raycaster(); R.setFromCamera({ x: 0, y: 0 }, c); const h = R.intersectObjects(T.scene.children, true).find((q) => q.distance > 0.2 && q.object.visible !== false); hit = h ? r(h.distance) : null; } catch (e) { hit = 'err'; }
      let look = null, st = null;
      try { const H = T.game && T.game.h109; if (H) { const S = H.state(); look = S.look || null; st = { phase: S.phase, mission: S.mission, act: S.act ? (S.act.id || true) : null }; } } catch (e) { /* */ }
      const r4 = (v) => Math.round(v * 1e4) / 1e4;
      return { pos: [r(p.x), r(p.y), r(p.z)], dir: [r4(d.x), r4(d.y), r4(d.z)], target: tg ? [r(tg.x), r(tg.y), r(tg.z)] : null, dist: tg ? r(p.distanceTo(tg)) : null, centerHit: hit, fov: r(c.fov), look, st };
    });
  }
  // a touch through CDP (the phone), points [[x,y],...]
  touch(type, pts) { return this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: 7 + i, radiusX: 6, radiusY: 6, force: 1 })) }); }
  touchEnd() { return this.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }).catch(() => null); }
  async tap(x, y) { if (this.P.hasTouch) { await this.touch('touchStart', [[x, y]]); await this.sleep(70); await this.touchEnd(); } else { await this.pg.mouse.click(x, y); } }
  async drag(x0, y0, x1, y1, ms = 500, button = 'left') {
    const k = Math.max(4, Math.round(ms / 40));
    if (this.P.hasTouch && button === 'left') { await this.touch('touchStart', [[x0, y0]]); for (let i = 1; i <= k; i++) { await this.sleep(ms / k); await this.touch('touchMove', [[x0 + ((x1 - x0) * i) / k, y0 + ((y1 - y0) * i) / k]]); } await this.sleep(60); await this.touchEnd(); return; }
    const m = this.pg.mouse; await m.move(x0, y0); await m.down({ button }); for (let i = 1; i <= k; i++) { await this.sleep(ms / k); await m.move(x0 + ((x1 - x0) * i) / k, y0 + ((y1 - y0) * i) / k); } await this.sleep(60); await m.up({ button });
  }
  // the visible modal card (its text and first button), clicked by a real tap / click on the button's centre
  async modal() {
    return this.pg.evaluate(() => {
      const m = document.querySelector('.gm-modal.on') || [...document.querySelectorAll('.gm-modal')].find((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.1; });
      if (!m) return null; const b = m.querySelector('button'); const r = b && b.getBoundingClientRect();
      return { text: (m.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 300), btn: r && r.width ? { x: r.x + r.width / 2, y: r.y + r.height / 2, text: (b.innerText || '').trim().slice(0, 40) } : null };
    }).catch(() => null);
  }
  async unmodal() { const m = await this.modal(); if (m && m.btn) { await this.tap(m.btn.x, m.btn.y); await this.sleep(400); return m; } return null; }
  // the left mouse button as a finger on the phone: driver scripts written with pg.mouse play by touch there
  touchMouse() {
    const S = this, real = this.pg.mouse; let pos = [0, 0], down = false;
    return {
      async move(x, y, o) { const steps = (o && o.steps) || 1; const [x0, y0] = pos; pos = [x, y]; if (!down) return real.move(x, y, o); for (let i = 1; i <= steps; i++) await S.touch('touchMove', [[x0 + ((x - x0) * i) / steps, y0 + ((y - y0) * i) / steps]]); },
      async down(o) { if (o && o.button && o.button !== 'left') return real.down(o); down = true; await S.touch('touchStart', [pos]); },
      async up(o) { if (o && o.button && o.button !== 'left') return real.up(o); if (down) { down = false; await S.touchEnd(); } },
      async click(x, y, o) { if (o && o.button && o.button !== 'left') return real.click(x, y, o); pos = [x, y]; await S.touch('touchStart', [pos]); await S.sleep((o && o.delay) || 60); await S.touchEnd(); },
      async dblclick(x, y) { await this.click(x, y); await S.sleep(80); await this.click(x, y); },
      wheel: (dx, dy) => real.wheel(dx, dy),
    };
  }
  async close() { this.dead = true; try { await this.pg.close(); } catch (e) { /* */ } }
}

module.exports = { PROFILES, BASE, launch, newContext, load, Session };
