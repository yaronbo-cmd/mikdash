/* ── build 138 ── h138/finale.js — the end of stage 15 (spec docs/specs/shlav-15-he.md v5, "הסיום: הנשימה האחרונה" and "אחר כך: המקדש
 * מתעורר (ההצפה)", chosen by ירון 28.11 19:43 UTC).
 *   1. THE LAST BREATH (the player's last deed): in the narrow box at the amah's north end, both folds in their hooks; the first touch
 *      settles the outer's fold in the south and sends ONE big wave north; the work hand catches it on the inner's edge, the helper hand
 *      catches its echo on the outer's cloth (parochot-model.js fresh('neshima'), the same view and 3D as work 2). 40 / 20 / 10 by try.
 *   2. THE SILENCE (0 – 1.5 s): no sound, no points, the camera still. Lifting both fingers releases it (or the end of 1.5 s when they are
 *      already up); one deep breath of a sound.
 *   3. THE TEMPLE AWAKES (6.5 s in all): the box rises, the camera draws back along the Heichal facing its opening (never toward the
 *      Holy of Holies), the doors open to the day; when the camera crosses the threshold a gold wave runs OUT in the reverse order of
 *      the building — the Heichal's gold, the Ulam, the Kiyor, the altar and its horns, the kevesh, the yesod, the rock of stage 01 —
 *      each place flashes and adds one warm layer to one tune (no metal); one big counter of the whole game's score; then one trumpet
 *      blast; the gold gathers into one flame, the sky turns to sunset (the flame is the first torch of stage 16's film; no cut).
 *   By stars (the film is the same for all): 3 = to the rock, the whole screen, the full trumpet; 2 = to the altar (≈ 65 %), a short
 *   trumpet; 1 = one gold band across the screen (≈ 30 %), softer. The rare bonus (3 stars in every work of stages 1–15): the gold rings
 *   the whole Mount. The wave is a game effect (illustration), not a light from the Holy of Holies; the source of the joy: Yoma 7:4
 *   ("יום טוב היה עושה לאוהביו"), Antiquities 15.421–423. */
import { makeScreen } from './screen.js';
import { parochotView } from './parochot-view.js';
import { parochot3D, C3 } from './parochot3d.js';
import { finaleGrade } from './parochot-model.js';
import { BOOK } from '../world/grid.js';
import { SQUARE } from '../../mount.js';

const B = BOOK.s15;
const ROCK = BOOK.sectors[0].big;
const PTS = { gold: 40, good: 20, ok: 10 };
const raf = () => new Promise((r) => requestAnimationFrame(() => r(performance.now())));
const ss = (u) => u * u * (3 - 2 * u);

/** the places of the gold wave, in the reverse order of the building (stage 14 → stage 01); r: the flash's size (amot) */
export const WAVE = Object.freeze([
  { k: 'heichal', at: [-97.5, 44, 0], r: 26, side: [[-97.5, 30, 9], [-97.5, 30, -9], [-97.5, 58, 0]] },
  { k: 'ulam', at: [-76, 60, 0], r: 38, side: [[-76, 40, 22], [-76, 40, -22], [-76, 88, 0]] },
  { k: 'kiyor', at: [-63.5, 22, 20], r: 11 },
  { k: 'mizbeach', at: [-38, 25.5, -3.5], r: 24, side: [[-51, 26, -16.5], [-25, 26, -16.5], [-51, 26, 9.5], [-25, 26, 9.5]] },
  { k: 'kevesh', at: [-38, 20, 27], r: 16 },
  { k: 'yesod', at: [-38, 17, -3.5], r: 30 },
  { k: 'even', at: [ROCK.x, null, ROCK.z], r: 18 },
]);
/** how far the wave runs by the stars (3: to the rock; 2: to the altar; 1: the Heichal and the Ulam — one band) */
export const REACH = Object.freeze({ 1: 2, 2: 4, 3: 7 });
/** the camera's path from the release (seconds after it): always facing east, the Heichal's opening, then out over the courts */
export const PATH = Object.freeze([
  { t: 0, p: null, a: null },
  { t: 0.55, p: [-117, 34, 0], a: [-80, 32, 0] },
  { t: 1.1, p: [-99, 37, 0], a: [-52, 30, 0] },
  { t: 1.7, p: [-84, 72, 0], a: [-40, 22, 0] },
  { t: 2.35, p: [-66, 112, 16], a: [-34, 18, -2] },
  { t: 3.3, p: [-26, 96, 50], a: [-36, 22, -6] },
  { t: 5.0, p: [-2, 60, 46], a: [-48, 30, -6] },   // (review 29.11: the last picture low and three-quarter from the south-east, the altar and its flame the heart of it, the House and the sunset sky behind)
]);
export const THRESHOLD_X = -98;   // the Heichal's door (BOOK.s14: the Heichal x −138 … −98): the wave begins only once the camera is past it

function cr(a, b, c, d, u) {
  const u2 = u * u, u3 = u2 * u;
  return [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (-a[i] + c[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u2 + (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * u3));
}
/** the camera at time t on PATH (Catmull–Rom through the keys, eased at both ends) */
export function camAt(path, t) {
  const n = path.length; if (t <= path[0].t) return [path[0].p, path[0].a]; if (t >= path[n - 1].t) return [path[n - 1].p, path[n - 1].a];
  let i = 0; while (i < n - 2 && t > path[i + 1].t) i++;
  const u = (t - path[i].t) / (path[i + 1].t - path[i].t), uu = i === 0 ? ss(u) : i === n - 2 ? 1 - (1 - u) * (1 - u) : u;
  const P = (k) => path[Math.max(0, Math.min(n - 1, k))];
  return [cr(P(i - 1).p, P(i).p, P(i + 1).p, P(i + 2).p, uu), cr(P(i - 1).a, P(i).a, P(i + 1).a, P(i + 2).a, uu)];
}
/** the rare bonus: three stars in every work of every stage save of the new line (h1NN.res / bestOf), at least eight stages */
export function allThree(G) {
  if (!G) return false; let n = 0;
  for (const [k, v] of Object.entries(G)) {
    if (!/^h1\d\d$/.test(k) || !v || typeof v !== 'object' || !v.res) continue;
    const best = {}; for (const [id, r] of Object.entries(v.res)) { const w = String(id).replace(/\d+$/, ''); best[w] = Math.max(best[w] | 0, r && r.stars | 0); }
    const ws = Object.values(best); if (!ws.length) continue; if (ws.some((s) => s < 3)) return false; n++;
  }
  return n >= 8;
}

/* ───────── the sounds: warm, of stone, wood and air (no metal: "אין קול ברזל"); one tune that grows layer by layer ───────── */
function makeSound(X) {
  let C = null; try { C = X.sfx && X.sfx.context; } catch (e) { C = null; }
  if (!C) { try { C = new (globalThis.AudioContext || globalThis.webkitAudioContext)(); } catch (e) { C = null; } }
  const muted = () => { try { return !!(X.sfx && X.sfx.muted); } catch (e) { return false; } };
  if (!C) return { breath() {}, layer() {}, trumpet() {}, stop() {} };
  try { if (C.state === 'suspended') C.resume(); } catch (e) { /* */ }
  const bus = C.createGain(); bus.gain.value = 0.9; const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; bus.connect(lp); lp.connect(C.destination);
  const live = [];
  // D major pentatonic, each layer a little higher than the last (one tune that builds, not score beeps)
  const NOTES = [146.83, 220.0, 293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
  function tone(f, at, dur, peak, type = 'triangle', att = 0.18) {
    const o = C.createOscillator(), g = C.createGain(), f2 = C.createBiquadFilter(); o.type = type; o.frequency.value = f; f2.type = 'lowpass'; f2.frequency.value = Math.min(2200, f * 4);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + att); g.gain.setValueAtTime(peak, at + Math.max(att, dur - 1.1)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(f2); f2.connect(g); g.connect(bus); o.start(at); o.stop(at + dur + 0.05); live.push(o);
  }
  return {
    /** the held breath let go: a deep, soft air sound and one low note */
    breath(k = 1) {
      if (muted()) return; const t = C.currentTime;
      const n = Math.floor(C.sampleRate * 1.6), buf = C.createBuffer(1, n, C.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1);
      const s = C.createBufferSource(), bp = C.createBiquadFilter(), g = C.createGain(); s.buffer = buf; bp.type = 'bandpass'; bp.frequency.setValueAtTime(260, t); bp.frequency.exponentialRampToValueAtTime(900, t + 0.6); bp.Q.value = 0.8;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * k, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      s.connect(bp); bp.connect(g); g.connect(bus); s.start(t); s.stop(t + 1.6); live.push(s);
      tone(73.42, t, 2.2, 0.16 * k, 'sine', 0.3);
    },
    /** one more layer of the tune as the wave passes a place (i: its order, 0 …) */
    layer(i, left = 3, k = 1) {
      if (muted()) return; const t = C.currentTime, f = NOTES[Math.min(NOTES.length - 1, i)];
      tone(f, t, left + 1.4, 0.07 * k, 'triangle'); tone(f * 2, t, left + 1.0, 0.018 * k, 'sine', 0.25); tone(f / 2, t + 0.02, 0.5, 0.05 * k, 'sine', 0.01);   // (a soft knock of wood under each layer)
    },
    /** one strong blast (a single long tekiah) */
    trumpet(len = 1.1, k = 1) {
      if (muted()) return; const t = C.currentTime;
      for (const [det, amp] of [[0, 0.11], [4, 0.07], [-5, 0.06]]) {
        const o = C.createOscillator(), g = C.createGain(), f = C.createBiquadFilter(), v = C.createOscillator(), vg = C.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(293.66 * 0.94, t); o.frequency.exponentialRampToValueAtTime(293.66, t + 0.09); o.detune.value = det;
        v.frequency.value = 5.2; vg.gain.value = 3.5; v.connect(vg); vg.connect(o.detune);
        f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(2400, t + 0.12); f.frequency.exponentialRampToValueAtTime(1500, t + len); f.Q.value = 1.2;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(amp * k, t + 0.06); g.gain.setValueAtTime(amp * k, t + len - 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.35);
        o.connect(f); f.connect(g); g.connect(bus); o.start(t); v.start(t); o.stop(t + len + 0.4); v.stop(t + len + 0.4); live.push(o, v);
      }
    },
    stop() { const t = C.currentTime; try { bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.exponentialRampToValueAtTime(0.0001, t + 2.5); } catch (e) { /* */ } setTimeout(() => { try { bus.disconnect(); } catch (e) { /* */ } }, 3000); },
  };
}

/* ───────── the gold in the world: a soft additive glow (a sprite), sparks, the flame, the Mount's ring ───────── */
function glowTex(THREE, hot = '#FFF4C8', mid = 'rgba(255,196,64,.55)') {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, hot); gr.addColorStop(0.25, mid); gr.addColorStop(1, 'rgba(255,170,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glows(X) {
  const THREE = X.THREE, root = new THREE.Group(); root.name = 'h138-finale'; X.props.root.add(root);
  const tex = glowTex(THREE), fl = glowTex(THREE, '#FFF8E0', 'rgba(255,140,30,.6)');
  const mat = () => new THREE.SpriteMaterial({ map: tex, color: '#FFB640', blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, toneMapped: false, fog: false, opacity: 0 });
  const items = [];
  function flash(at, r, life = 1.6) {
    const s = new THREE.Sprite(mat()); s.position.set(at[0], at[1], at[2]); s.scale.set(r * 0.4, r * 0.4, 1); root.add(s); s.renderOrder = 999;
    items.push({ s, r, t: 0, life, kind: 'flash' }); return s;
  }
  // the flame (the first torch of stage 16's film): a column of two glows that flicker
  function flame(at) {
    const a = new THREE.Sprite(new THREE.SpriteMaterial({ map: fl, color: '#FF8A2A', blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, toneMapped: false, fog: false, opacity: 0 }));
    const b = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: '#FFF0C0', blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, toneMapped: false, fog: false, opacity: 0 }));
    a.position.set(at[0], at[1] + 5, at[2]); b.position.set(at[0], at[1] + 3.5, at[2]); a.renderOrder = b.renderOrder = 999; root.add(a); root.add(b);
    items.push({ s: a, s2: b, t: 0, life: 1e9, kind: 'flame', at }); return a;
  }
  // the rare bonus: the gold runs round the whole Mount (the 500-amah square, at its walls' top)
  function ring(yOf) {
    const g = new THREE.Group(); root.add(g); const m = new THREE.MeshBasicMaterial({ color: '#FFD45A', toneMapped: false, fog: false, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const Q = SQUARE, sides = [[Q.x0, Q.z0, Q.x1, Q.z0], [Q.x1, Q.z0, Q.x1, Q.z1], [Q.x1, Q.z1, Q.x0, Q.z1], [Q.x0, Q.z1, Q.x0, Q.z0]];
    const bars = sides.map(([x0, z0, x1, z1]) => { const L = Math.hypot(x1 - x0, z1 - z0), b = new THREE.Mesh(new THREE.BoxGeometry(L, 3, 3), m); b.position.set((x0 + x1) / 2, yOf((x0 + x1) / 2, (z0 + z1) / 2) + 2, (z0 + z1) / 2); b.rotation.y = -Math.atan2(z1 - z0, x1 - x0); b.scale.x = 0.001; g.add(b); return b; });
    items.push({ kind: 'ring', bars, m, t: 0, life: 1e9 });
  }
  function tick(dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]; it.t += dt;
      if (it.kind === 'flash') {
        const u = it.t / it.life; if (u >= 1) { root.remove(it.s); it.s.material.dispose(); items.splice(i, 1); continue; }
        const up = Math.min(1, it.t / 0.12), k = up * (1 - ss(Math.max(0, (u - 0.15) / 0.85)));
        it.s.material.opacity = 0.7 * k; const sc = it.r * (0.5 + 1.1 * Math.min(1, it.t / 0.35)); it.s.scale.set(sc, sc, 1);
      } else if (it.kind === 'flame') {
        const k = Math.min(1, it.t / 0.6), fz = 1 + 0.12 * Math.sin(it.t * 23) + 0.08 * Math.sin(it.t * 37 + 1);
        it.s.material.opacity = 0.95 * k * (it.fade == null ? 1 : it.fade); it.s2.material.opacity = 0.85 * k * (it.fade == null ? 1 : it.fade);
        it.s.scale.set(4.2 * fz, 9 * fz, 1); it.s2.scale.set(1.8, 3.8 * fz, 1);
      } else if (it.kind === 'ring') {
        const u = Math.min(1, it.t / 1.2); it.m.opacity = 0.85; it.bars.forEach((b, j) => { b.scale.x = Math.max(0.001, Math.min(1, u * 4 - j)); });
      }
    }
  }
  return {
    flash, flame, ring, tick,
    fadeFlame(k) { for (const it of items) if (it.kind === 'flame') it.fade = k; },
    dispose() { try { X.props.root.remove(root); } catch (e) { /* */ } root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); tex.dispose(); fl.dispose(); },
  };
}

/** the game's bar and marks away while the finale runs (full screen: the bar is not part of the film) */
function hud(on) {
  try {
    if (on && !document.getElementById('h138-finrun')) { const st = document.createElement('style'); st.id = 'h138-finrun'; st.textContent = 'body.h138-finrun .gm-top,body.h138-finrun .gm-sc,body.h138-finrun .gm-goal,body.h138-finrun .gm-dock,body.h138-finrun .gm-toasts,body.h138-finrun .h109-ovt,body.h138-finrun .h109-qetz,body.h138-finrun .tw-goal,body.h138-finrun .tw-mk,body.h138-finrun .tw-me{opacity:0!important;pointer-events:none!important;transition:opacity .4s}'; document.head.appendChild(st); }
    document.body.classList.toggle('h138-finrun', !!on);
  } catch (e) { /* */ }
}
/* ───────── the screen: the one big counter, the gold veil (by stars), the warm veil under the sunset ───────── */
function overlay() {
  const el = document.createElement('div'); el.className = 'h109-ui h138-fin';
  el.innerHTML = `<style>.h138-fin{position:fixed;inset:0;z-index:58;pointer-events:none;font-family:Heebo,system-ui}.h138-fin .n{position:absolute;left:50%;top:9vh;transform:translate(-50%,0) scale(.6);opacity:0;font:900 min(13vw,92px)/1 Heebo,system-ui;color:#FFE08A;text-shadow:0 0 18px rgba(255,190,60,.9),0 3px 6px rgba(60,30,0,.8);letter-spacing:1px;transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .3s;direction:ltr}.h138-fin .n.on{opacity:1;transform:translate(-50%,0) scale(1)}.h138-fin .n.pop{transform:translate(-50%,0) scale(1.12)}.h138-fin .s{position:absolute;left:50%;top:calc(9vh + min(13vw,92px) + 6px);transform:translateX(-50%);font:700 16px Heebo,system-ui;color:#FFF0C8;opacity:0;transition:opacity .4s;text-shadow:0 1px 3px #000;direction:rtl;white-space:nowrap}.h138-fin .n.on+.s{opacity:.9}.h138-fin .v{position:absolute;inset:0;opacity:0}.h138-fin .b{position:absolute;left:-40%;width:180%;top:35%;height:30%;opacity:0;background:linear-gradient(180deg,rgba(255,200,70,0),rgba(255,226,140,.9) 45%,rgba(255,244,210,.95) 50%,rgba(255,226,140,.9) 55%,rgba(255,200,70,0));transform:translateX(-60%)}.h138-fin .w{position:absolute;inset:0;opacity:0;background:rgba(255,140,60,.55)}</style>`
    + '<div class="v"></div><div class="b"></div><div class="w"></div><div class="n">0</div><div class="s">כל מה שבנית</div>';
  document.body.appendChild(el); hud(true);
  const N = el.querySelector('.n'), V = el.querySelector('.v'), Bd = el.querySelector('.b'), Wm = el.querySelector('.w');
  let shown = 0, target = 0;
  return {
    count(n) { if (!(n > 0)) return; target = n; N.classList.add('on'); N.classList.add('pop'); setTimeout(() => N.classList.remove('pop'), 140); },
    tick(dt) { if (shown < target) { shown = Math.min(target, shown + Math.max(1, (target - shown) * Math.min(1, dt * 9))); N.textContent = Math.round(shown).toLocaleString('he-IL'); } },
    /** the gold over the screen by the stars: 3 = all of it, 2 = ≈ 65 % (a round light from the middle), 1 = one band across (≈ 30 %) */
    veil(stars, k) {
      if (stars >= 3) { V.style.background = 'radial-gradient(circle at 50% 55%, rgba(255,248,220,.97) 0%, rgba(255,214,110,.92) 45%, rgba(255,176,40,.85) 100%)'; }
      else if (stars === 2) { V.style.background = 'radial-gradient(ellipse 65% 65% at 50% 55%, rgba(255,246,210,.95) 0%, rgba(255,206,90,.85) 55%, rgba(255,180,50,0) 100%)'; }
      if (stars >= 2) V.style.opacity = String(k);
    },
    band(u) { Bd.style.opacity = String(Math.sin(Math.min(1, u) * Math.PI) * 0.95); Bd.style.transform = `translateX(${-60 + 80 * u}%)`; },
    warm(k) { Wm.style.opacity = String(k); },
    out() { el.style.transition = 'opacity .9s'; el.style.opacity = '0'; setTimeout(() => { el.remove(); hud(false); }, 1000); },
    remove() { try { el.remove(); } catch (e) { /* */ } hud(false); },
  };
}

/** 1 + 2: the last breath and its silence. Resolves { grade, pts, three, view, SC, cv } after the release (both fingers up / 1.5 s) */
function lastBreath(X) {
  return new Promise((done) => {
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h138-screen';
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:55;display:block;background:transparent;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); hud(true);
    const SC = makeScreen(cv, { add() {}, loss(n, label, at) { try { X.loss(n, { sx: at.x, sy: at.y }, label); } catch (e) { /* */ } return true; }, audio: () => { try { return X.sfx && X.sfx.context; } catch (e) { return null; } }, get muted() { try { return !!(X.sfx && X.sfx.muted); } catch (e) { return false; } } });
    let three = null; try { three = parochot3D(X, 'neshima'); } catch (e) { console.error('[h138] finale 3d', e && e.message); three = null; }
    let caught = null, quietT = 0, wasDown = false, last = performance.now(), live = true;
    const view = parochotView(SC, 'neshima', { three, onCaught(S) { caught = S; wasDown = SC.F.size > 0; try { X.line(''); } catch (e) { /* */ } }, onEnd() {} });
    try { X.kohen(false); } catch (e) { /* */ }
    try { X.line('הנשימה האחרונה: גל אחד אחרון. תפסו אותו בשפת הפנימית, ואת ההד שלו ביד השנייה, על בד החיצונה', 0); } catch (e) { /* */ }
    try { globalThis.__H138_FIN_S = () => view.S; } catch (e) { /* (the probes) */ }
    (async () => {
      while (live) {
        const now = await raf(), dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (!caught && globalThis.__H138_FIN_FORCE && view.S && view.S.finale && view.S.finale.tries) { caught = view.S; caught.finale.got = 2; }   // (the probes: the two catches taken)
        if (!caught) { const k = Math.min(40, globalThis.__H138_FF | 0 || 1); for (let i = 0; i < k && !caught; i++) view.frame(dt); continue; }
        // the silence: the cloths still, no sound, no points, the camera fixed
        quietT += dt; view.still(dt, 0);
        const up = SC.F.size === 0;
        if ((wasDown && up && quietT > 0.25) || quietT >= 1.5 || quietT > 6) {
          live = false; const grade = finaleGrade(caught);
          done({ grade, pts: PTS[grade], tries: caught.finale.tries, three, view, SC, cv });
        }
      }
    })();
  });
}

/** 3: the Temple awakes. o: { stars, bonus: rare ring, total: the whole game's score before, gain: the last breath's points } */
async function awaken(X, o, B1) {
  const stars = Math.max(1, Math.min(3, o.stars | 0)), reach = REACH[stars], k = stars === 3 ? 1 : stars === 2 ? 0.8 : 0.6;
  const snd = makeSound(X), G = glows(X), O = overlay();
  globalThis.__H138_EYE = true;   // (sanctuary.js: the camera is not clamped back into the Heichal's rooms while it draws out)
  try { if (X.view && X.view.closeCam) X.view.closeCam(true, 'h138-fin'); } catch (e) { /* */ }
  const cam = X.camera; const T0 = C3.TILT * Math.PI / 180;
  const p0 = B1 ? cam.position.toArray() : [C3.AIM[0] + C3.D * Math.cos(T0), C3.AIM[1] + C3.D * Math.sin(T0), C3.AIM[2]];
  const dir = B1 ? cam.getWorldDirection(new X.THREE.Vector3()) : new X.THREE.Vector3(C3.AIM[0] - p0[0], C3.AIM[1] - p0[1], C3.AIM[2] - p0[2]).normalize();
  if (!B1) X.shot(p0, C3.AIM, 0.01);
  const path = PATH.map((q) => ({ ...q })); path[0].p = p0; path[0].a = [p0[0] + dir.x * 20, p0[1] + dir.y * 20, p0[2] + dir.z * 20];
  const sanc = (() => { try { return (X.stages && X.stages.sanctuary) || (globalThis.window && window.__T && window.__T.sanctuary) || null; } catch (e) { return null; } })();
  const yOf = (x, z) => { try { return X.ground(x, z); } catch (e) { return 16; } };
  const places = WAVE.slice(0, reach).map((w) => ({ ...w, at: [w.at[0], w.at[1] == null ? yOf(w.at[0], w.at[2]) + 3 : w.at[1], w.at[2]] }));
  const total = Math.max(0, o.total | 0), gain = o.gain | 0, step = (total + gain) / Math.max(1, reach);
  snd.breath(k);
  let t = 0, last = performance.now(), waveT = -1, idx = 0, trumpet = false, flameOn = false, sunset = false;
  const T_END = 6.5, T_MOVE = 5.0, WSTEP = 1.9 / 7;   // (review 29.11: the motion as approved, then the last picture held 1.5 s)
  let exp0 = null; const RN = (() => { try { return globalThis.__T && globalThis.__T.renderer; } catch (e) { return null; } })();   // (the wave runs ≈ 1.9 s to the rock; fewer stars stop it sooner at the same pace; RN: the exposure dimmed while the gold runs)
  while (t < T_END) {
    const now = await raf(), dt = Math.min(0.25, (now - last) / 1000); last = now; t += dt;
    // the box rises (the first second), then the section is put away
    if (B1 && B1.three) { if (t < 1.0) B1.view.still(dt, ss(Math.min(1, t)) * 2.9); else { try { B1.three.dispose(); } catch (e) { /* */ } B1.three = null; try { if (X.view && X.view.closeCam) X.view.closeCam(true, 'h138-fin'); } catch (e) { /* */ } } }
    // the doors open to the day
    if (sanc && sanc.setDoors && t < 1.6) { try { sanc.setDoors(Math.min(1, t / 1.2)); } catch (e) { /* */ } }
    const [p, a] = camAt(path, Math.min(t, T_MOVE)); X.shot(p, a, 0.001);
    if (waveT < 0 && cam.position.x > THRESHOLD_X) waveT = 0;
    if (waveT >= 0) {
      waveT += dt;
      while (idx < places.length && waveT >= idx * WSTEP) {
        const w = places[idx]; G.flash(w.at, w.r * 1.3, 1.5); for (const s of w.side || []) G.flash(s, w.r * 0.45, 1.2);
        try { X.sparks(w.at[0], w.at[1], w.at[2], 26); } catch (e) { /* */ }
        snd.layer(idx, T_END - t, k); O.count(Math.round(step * (idx + 1) * 0.85));
        try { if (X.haptic) X.haptic(12 + idx * 3); } catch (e) { /* */ }
        idx++;
        if (idx === places.length && o.bonus && stars === 3) G.ring(yOf);
      }
      // the gold over the screen as the wave reaches its end (by stars)
      const end = places.length * WSTEP, u = (waveT - (end - WSTEP)) / 0.9;
      if (stars === 1) O.band(Math.max(0, Math.min(1, waveT / (end + 0.6))));
      else if (u > 0) O.veil(stars, Math.max(0, Math.sin(Math.min(1, u) * Math.PI)) * (stars === 3 ? 0.92 : 0.7));
      if (!trumpet && waveT >= Math.max(end, 1.9) + 0.05) { trumpet = true; snd.trumpet(stars === 3 ? 1.2 : stars === 2 ? 0.55 : 0.8, k); O.count(Math.round(step * places.length)); /* (the counter peaks with the blast) */ try { X.shake(0.25, 0.35); } catch (e) { /* */ } try { if (X.haptic) X.haptic([30, 30, 60]); } catch (e) { /* */ } }
    }
    // the wave gathers into one flame on the altar (the first torch of stage 16's film) and the sky turns to sunset under a warm veil
    if (!flameOn && t >= 3.5) { flameOn = true; G.flame([-38, 25.5, -3.5]); }
    // review 29.11: the warm light comes AS the wave starts (under a short warm veil) and the world is a little darker while it runs —
    // the gold (not tone-mapped) stands out of it instead of drowning in a white noon
    if (waveT >= 0 && waveT < 0.7) { const v = Math.sin((waveT / 0.7) * Math.PI); O.warm(v * 0.55); if (!sunset && waveT >= 0.3) { sunset = true; try { const E = X.pack && X.pack.time; if (E && E.setTime) E.setTime('dusk'); } catch (e) { /* */ } } } else O.warm(0);
    if (sunset && RN) { if (exp0 == null) exp0 = RN.toneMappingExposure; const dim = t < T_MOVE ? 0.68 : 0.68 + 0.32 * Math.min(1, (t - T_MOVE) / 1.5); RN.toneMappingExposure = exp0 * dim; }
    G.tick(dt); O.tick(dt);
  }
  if (RN && exp0 != null) RN.toneMappingExposure = exp0;
  O.out(); snd.stop();
  // the flame stays into the film, then dies down quietly
  (async () => { let f = 1; while (f > 0) { await raf(); f -= 1 / 60 / 4; G.fadeFlame(Math.max(0, f)); G.tick(1 / 60); } G.dispose(); })();
  try { if (X.view && X.view.closeCam) X.view.closeCam(false, 'h138-fin'); } catch (e) { /* */ }
  globalThis.__H138_EYE = false;
  return { reach, stars, sunset };
}

/** the whole finale. o: { stars (the stage's), total () → the game's score, G () → the save, only: 'neshima' | 'hatzafa' (the links) } */
export async function runFinale(X, o = {}) {
  let B1 = null, gain = 0, grade = null;
  if (o.only !== 'hatzafa') {
    B1 = await lastBreath(X); gain = B1.pts; grade = B1.grade;
    try { B1.SC.dispose(); } catch (e) { /* */ } try { B1.cv.remove(); } catch (e) { /* */ }
    try { if (gain) X.bonus(gain, 'h138-neshima', ''); } catch (e) { /* */ }   // (the points land quietly: the counter shows them in the wave)
  }
  let total = 0; try { total = (o.total && o.total()) | 0; } catch (e) { total = 0; }
  let bonus = false; try { bonus = allThree(o.G && o.G()); } catch (e) { bonus = false; }
  const stars = o.only === 'hatzafa' ? 3 : typeof o.stars === 'function' ? o.stars(grade) : o.stars | 0 || 1;
  const r = await awaken(X, { stars, bonus: o.ring != null ? o.ring : bonus, total: Math.max(0, total - gain), gain }, B1);
  if (B1 && B1.three) { try { B1.three.dispose(); } catch (e) { /* */ } }
  try { X.kohen(true); } catch (e) { /* */ }
  try { globalThis.__H138_FIN_DONE = { grade, gain, ...r, bonus }; } catch (e) { /* */ }
  return { grade, gain, ...r, bonus };
}
