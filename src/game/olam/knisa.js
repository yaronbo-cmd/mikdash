/* ── knisa (26.12.2026) ── olam/knisa.js — THE CHILD WALKS INTO THE COURT AT SUNRISE (once in every shift, when the night's work is over).
 * What he does in the game does not change; this is how the morning comes. In at Nikanor's gate behind his own kohen, over the marble, past the
 * altar to its north, while the line of light comes down the House's front; when it reaches Queen Helena's lamp sparks fly from it and all know
 * that the time of the Shema has come (Yoma 37b): it is the clock of "the rest of the people of Jerusalem", so he sees them see it, point to it and
 * cover their eyes. (How the sparks fly, the pointing and the hand on the eyes: המחשה.) Left thumb walks (no thumb: he walks by himself), right thumb looks; "דלג" at any moment.
 * The look is src/look/zricha.js; the music is played here (WebAudio, no files) and grows with every step.
 * ?knisa=0 = without it. #knisa = straight to it (index.js opens the shift). */
import * as THREE from 'three';
import { overEyes } from '../dmuyot/shma.js';
import { ambientDmut, idFor } from '../dmuyot/index.js';
import { giborB } from '../dmuyot/gibor.js';
import { GOVA, HERO_K } from '../dmuyot/gova.js';
import { setRoom } from './knisa-room.js';
import { free } from './pinui.js';   // ── maavar ──
import { pasuk } from './pasuk-shma.js';
import { har, HAR } from './knisa-har.js';
import { starTex } from '../../look/zricha.js';

const QS = (() => { try { return location.search + location.hash; } catch (e) { return ''; } })();
export const KNISA = !/[?&#]knisa=0\b/.test(QS), KNISA_LINK = KNISA && /[?&#]knisa\b/.test(QS);

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/** the agreed sizes (gova.js): every man 3.5 amot, the player's own kohen 3.75, half a head over them (27.12: he had stood here at 3.45) */
const ME = Math.max(GOVA.kit, HERO_K * 4.35);
const C1 = 5.4, C2 = 9.0, C3 = 13.6, C4 = C3 + HAR.turn;   // (seconds after his last step: the people's backs with the lamp before them; their faces; the flight to the far hill; the family's faces)
const XR = [-55, -56, -57, -60, -61, -62, -65, -66, -67, -70, -71, -72];   // the Ulam's steps (Middot 3:6), as temple.js lays them
/** the floor under him: the gate 13.5, the duchan's three steps, the court 16; the altar's ramp; the Ulam's twelve steps */
const floorY = (x, z) => { if (x > -46 && x < -30 && z > 12 && z < 43) return mix(25, 16, (z - 12.5) / 30); if (x < -54.7 && x > -77 && Math.abs(z) < 48) { let y = 16; for (const e of XR) y += 0.5 * clamp((e - x) / 0.5 + 0.5); return y; } return x > -8 ? 13.5 : x < -11 ? 16 : 13.5 + 2.5 * (Math.floor((-8 - x) / 3 * 3) + 1) / 3; };
/** his way (x, z): through the gate, to the altar's north, over the slaughter place's marble toward the House */
const WAY = new THREE.CatmullRomCurve3([[36, 0], [22, 0], [10, 0], [1, -1.4], [-8.5, -5], [-15, -16], [-18, -31], [-26, -44], [-38, -42], [-51, -35.5]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
/** the eye's own way (his part of the way → x, z): in the gate behind him, then along Ezrat Yisrael northward, the lamp on the left and he on the right */
const EYE = [[0, 25, 0.9], [0.14, 13, 0.4], [0.28, 4.5, -0.6], [0.4, -5.2, -1.2], [0.52, -6.5, -12], [0.67, -6, -26], [0.85, -7, -38], [1, -10, -43]];
const eyeAt = (k, v) => { let i = 0; while (i < EYE.length - 2 && k > EYE[i + 1][0]) i++; const a = EYE[i], b = EYE[i + 1], t = clamp((k - a[0]) / (b[0] - a[0])); return v.set(mix(a[1], b[1], t), 0, mix(a[2], b[2], t)); };

/* ───────── the music: a drone, a kinnor, strings, a choir of men — one layer comes in after another as he walks ───────── */
export function music(sfx) {
  let C = null; try { C = sfx && sfx.context; } catch (e) { C = null; } if (!C || !C.createGain) return { set() {}, step() {}, spark() {}, end() {}, groan() {} };
  try { C.resume && C.resume(); } catch (e) { /* */ }
  const muted = () => { try { return !!(sfx.muted === true || (typeof sfx.muted === 'function' && sfx.muted())); } catch (e) { return false; } };
  const out = C.createGain(); out.gain.value = 0; out.connect(C.__bhOut || C.destination); const wet = C.createGain(); wet.gain.value = 0.55;
  { const n = Math.floor(C.sampleRate * 3.4), b = C.createBuffer(2, n, C.sampleRate); let s = 7; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const t = i / n; d[i] = (s / 1073741823.5 - 1) * Math.pow(1 - t, 2.6) * (t < 0.006 ? t / 0.006 : 1); } } const cv = C.createConvolver(); cv.buffer = b; const lp = C.createBiquadFilter(); lp.frequency.value = 5200; wet.connect(cv); cv.connect(lp); lp.connect(out); }
  const bus = (g) => { const n = C.createGain(); n.gain.value = g; n.connect(out); n.connect(wet); return n; }, B = { drone: bus(0), harp: bus(0), str: bus(0), choir: bus(0), fx: bus(0.8) };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12), live = []; let level = 0, dead = false, bar = 0, next = C.currentTime + 0.15, sparked = false;
  const osc = (type, f, dst, t0, t1, g, a = 0.02, r = 0.3, det = 0) => { const o = C.createOscillator(), v = C.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; v.gain.setValueAtTime(0.0001, t0); v.gain.linearRampToValueAtTime(g, t0 + a); v.gain.setValueAtTime(g, Math.max(t0 + a, t1 - r)); v.gain.linearRampToValueAtTime(0.0001, t1); o.connect(v); v.connect(dst); o.start(t0); o.stop(t1 + 0.05); return o; };
  const pluck = (m, t, g) => { const f = hz(m), v = C.createGain(), lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.9); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + 0.004); v.gain.exponentialRampToValueAtTime(0.0008, t + 2.1); lp.connect(v); v.connect(B.harp); for (const [k, a, d] of [[1, 1, -3], [1, 0.7, 4], [2, 0.28, 0], [3, 0.1, 2]]) { const o = C.createOscillator(); o.type = k === 1 ? 'triangle' : 'sine'; o.frequency.value = f * k; o.detune.value = d; const q = C.createGain(); q.gain.value = a; o.connect(q); q.connect(lp); o.start(t); o.stop(t + 2.2); } };
  const strFl = C.createBiquadFilter(); strFl.type = 'lowpass'; strFl.frequency.value = 900; strFl.Q.value = 0.3; strFl.connect(B.str);
  // "ah": three formants over a soft saw
  const chIn = C.createGain(); for (const [f, q, g] of [[640, 6, 1], [1060, 8, 0.5], [2500, 9, 0.22]]) { const b = C.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const v = C.createGain(); v.gain.value = g * 2.6; chIn.connect(b); b.connect(v); v.connect(B.choir); }
  for (const [m, g] of [[38, 0.16], [45, 0.09], [50, 0.05]]) for (const d of [-5, 5]) { const o = C.createOscillator(), v = C.createGain(); o.type = m === 38 ? 'sawtooth' : 'triangle'; o.frequency.value = hz(m); o.detune.value = d; v.gain.value = g; const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; o.connect(v); v.connect(lp); lp.connect(B.drone); o.start(); live.push(o); }
  // D: minor opens into major when the lamp is lit (chords: midi)
  const CH = [[50, 57, 62, 65], [46, 58, 62, 65], [53, 57, 60, 65], [48, 55, 64, 67], [50, 57, 62, 65], [55, 58, 62, 67], [46, 53, 62, 70], [57, 61, 64, 69]], MAJ = [[50, 57, 66, 69], [55, 59, 67, 74], [57, 64, 69, 73], [50, 62, 66, 74]], BAR = 3.2;
  const tune = [[74, 0], [72, 1], [69, 2], [70, 3], [74, 4], [77, 5], [74, 6], [73, 7]];
  const tick = () => {
    if (dead) return; const t = C.currentTime; if (next < t) next = t + 0.05;
    while (next < t + 1.2) { const c = sparked ? MAJ[bar % 4] : CH[bar % 8], t0 = next, t1 = next + BAR;
      const ar = [0, 1, 2, 3, 2, 1, 2, 3]; if (level > 0.08) ar.forEach((k, i) => { if (level < 0.35 && i % 2) return; pluck(c[k] + (i > 3 ? 12 : 0), t0 + i * BAR / 8 + (i % 3) * 0.008, 0.16 * (i ? 0.75 : 1)); });
      if (level > 0.2 || sparked) for (const m of c) for (const d of [-9, 0, 8]) osc('sawtooth', hz(m), strFl, t0, t1 + 0.9, 0.035, 0.9, 1.1, d);
      if (level > 0.42 || sparked) { const n = sparked ? c[3] + 12 : tune[bar % 8][0]; for (const d of [-6, 6]) osc('sawtooth', hz(n), strFl, t0, t1 + 0.4, 0.05, 0.35, 0.8, d); }
      if (level > 0.6 || sparked) for (const m of [c[0], c[1], c[2], c[3]]) for (const d of [-12, 3, 13]) { const o = osc('sawtooth', hz(m), chIn, t0, t1 + 1.1, 0.03, 1.0, 1.2, d), l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 4.6 + d * 0.03; lg.gain.value = 7; l.connect(lg); lg.connect(o.detune); l.start(t0); l.stop(t1 + 1.2); }
      if (sparked) osc('sine', hz(26), B.fx, t0, t0 + 2.6, 0.3, 0.02, 2.2);
      bar++; next += BAR; } };
  const timer = setInterval(tick, 250); tick();
  return {
    set(k) { level = k; const t = C.currentTime, g = (n, v, s = 0.9) => n.gain.setTargetAtTime(v, t, s); g(out, muted() ? 0 : 0.62, 0.4); g(B.drone, 0.5 + 0.3 * k); g(B.harp, 0.55 * ss(0.04, 0.3, k) + 0.15); g(B.str, 0.9 * ss(0.18, 0.7, k)); g(B.choir, 0.9 * ss(0.55, 1, k)); strFl.frequency.setTargetAtTime(700 + 3600 * k * k, t, 1.2); },
    step(k) { const t = C.currentTime, n = C.createBufferSource(), b = C.createBuffer(1, 2200, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 2200; i++) d[i] = Math.sin(i * 12.9898 * (1 + (k % 3) * 0.1)) * 43758.5453 % 1 * Math.pow(1 - i / 2200, 5); n.buffer = b; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 + (k % 2) * 160; f.Q.value = 1.1; const v = C.createGain(); v.gain.value = 0.22; n.connect(f); f.connect(v); v.connect(B.fx); n.start(t); },
    spark() { sparked = true; bar = 0; next = C.currentTime + 0.05; const t = C.currentTime; for (let i = 0; i < 22; i++) { const m = [74, 78, 81, 86, 90, 93, 98][(i * 3) % 7] + (i > 14 ? 12 : 0); osc('sine', hz(m), B.fx, t + i * 0.085, t + i * 0.085 + 1.8, 0.05, 0.004, 1.7); osc('sine', hz(m) * 2.76, B.fx, t + i * 0.085, t + i * 0.085 + 0.5, 0.012, 0.003, 0.45); } tick(); },
    /** ── maavar ── a great bronze leaf on its stone socket: a low rub with a slow shiver, s seconds */
    groan(s = 3) { const t = C.currentTime + 0.03; for (const [f, g, d] of [[52, 0.5, 0], [78, 0.26, 9], [131, 0.13, -7], [197, 0.05, 4]]) { const o = osc('sawtooth', f, B.fx, t, t + s, g * 0.5, 0.35, s * 0.4, d), l = C.createOscillator(), lg = C.createGain(); o.frequency.linearRampToValueAtTime(f * 1.16, t + s); l.type = 'triangle'; l.frequency.setValueAtTime(7, t); l.frequency.linearRampToValueAtTime(3, t + s); lg.gain.value = 55; l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + s); } osc('sine', 41, B.fx, t + s * 0.94, t + s + 1.2, 0.55, 0.01, 1.1); },
    end() { dead = true; clearInterval(timer); const t = C.currentTime; out.gain.setTargetAtTime(0, t, 0.6); setTimeout(() => { for (const o of live) try { o.stop(); } catch (e) { /* */ } try { out.disconnect(); wet.disconnect(); } catch (e) { /* */ } }, 3600); },
  };
}

/* ───────── the men of the morning: everyone carries something somewhere (no one stands) ───────── */
const LOOPS = [
  // wood up the ramp, and down again with empty hands
  { p: [[-12, 47], [-26, 49], [-36, 45], [-36, 15], [-40, 15], [-40, 46], [-28, 55], [-12, 53]], load: 'etz', n: 4, on: [0, 0.42] },
  // from the north chambers, over the marble, up the twelve steps and back
  { p: [[-22, -58], [-52, -57], [-58, -24], [-73.5, -8], [-73.5, 5], [-70, -4], [-60, -29], [-56, -61], [-24, -61.5]], load: 'kad', n: 3, on: [0, 0.5] },
  // round the altar's west to the slaughter place and back: basins (kept away from the eye: a man near it looks half the House's height)
  { p: [[-57, 14], [-57.5, -12], [-55, -23], [-30, -23.5], [-27, -25], [-30, -26.5], [-56, -26], [-59, -12], [-59, 14]], load: 'mizrak', n: 3, on: [0, 1] },
];
function men(G) {
  const wood = new THREE.MeshStandardMaterial({ color: '#8A5F38', roughness: 0.9 }), gold = new THREE.MeshStandardMaterial({ color: '#EDB944', metalness: 1, roughness: 0.22 }), silver = new THREE.MeshStandardMaterial({ color: '#DDE2EA', metalness: 1, roughness: 0.2 });
  const L = (P) => new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), 20), kad = L([[0, 0], [0.24, 0.02], [0.36, 0.34], [0.3, 0.62], [0.13, 0.78], [0.12, 0.95], [0.2, 1.02]]), miz = L([[0, 0], [0.14, 0.02], [0.4, 0.22], [0.46, 0.38], [0.42, 0.38], [0.34, 0.22], [0, 0.08]]), log = new THREE.CylinderGeometry(0.1, 0.12, 2.3, 8).rotateX(Math.PI / 2);
  const load = (k) => { const g = new THREE.Group(); if (k === 'etz') for (const [x, y] of [[-0.12, 0], [0.12, 0.01], [0, 0.2]]) { const m = new THREE.Mesh(log, wood); m.position.set(x, y, 0); m.rotation.z = x * 3; g.add(m); g.rotation.y = 0; } else g.add(new THREE.Mesh(k === 'kad' ? kad : miz, k === 'kad' ? gold : silver)); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; };
  const W = []; let seed = 1;
  for (const D of LOOPS) { const c = new THREE.CatmullRomCurve3(D.p.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal'), len = c.getLength();
    for (let i = 0; i < D.n; i++) { const g = new THREE.Group(); G.add(g); let F = null; try { F = ambientDmut(g, idFor('kohen', seed++), GOVA.kit); } catch (e) { continue; } const ld = load(D.load); ld.position.set(0, GOVA.kit * 0.56 - (D.load === 'etz' ? 0 : D.load === 'kad' ? 0.34 : 0.26), GOVA.kit * 0.2); if (D.load === 'etz') ld.rotation.y = Math.PI / 2; g.add(ld);
      const w = { g, F, c, len, ld, on: D.on, s: ((i + 0.31 * (seed % 3)) / D.n) * len, v: 2.5 + 0.22 * (seed % 4), p: new THREE.Vector3(), q: new THREE.Vector3(), R: new THREE.Vector3(), L: new THREE.Vector3() };
      const wide = D.load === 'etz' ? 0.5 : D.load === 'kad' ? 0.3 : 0.4; g.userData.dmutReach = () => (ld.visible ? { R: g.localToWorld(w.R.set(-wide, GOVA.kit * 0.56, GOVA.kit * 0.2)), L: g.localToWorld(w.L.set(wide, GOVA.kit * 0.56, GOVA.kit * 0.2)) } : null); W.push(w); } }
  return (dt) => { for (const w of W) { w.s = (w.s + w.v * dt) % w.len; const u = w.s / w.len; w.c.getPointAt(u, w.p); w.c.getPointAt((u + 0.006) % 1, w.q); w.g.position.set(w.p.x, floorY(w.p.x, w.p.z), w.p.z); w.g.rotation.y = Math.atan2(w.q.x - w.p.x, w.q.z - w.p.z); w.ld.visible = !!(w.F && w.F.loaded) && u >= w.on[0] && u < w.on[1]; } };
}

/* ───────── the people in Ezrat Yisrael: the sparks are for them ("לשאר עמא דבירושלים", Yoma 37b); one points, the others look up, and a hand goes over the eyes ───────── */
// (no old man here: his cloak is sewn to his sleeve and tears, seen from his right; he stands with the family on the hill)
const AM = [[-10.4, -31.2, 'ole-regel-kehe', 0], [-11.6, -33.6, 'yeled', 1], [-9.4, -27.6, 'ole-regel-kehe', 0], [-11.4, -36.2, 'ole-regel-kehe', 0], [-10.6, -24.2, 'ole-regel-kehe', 1], [-11.8, -28.8, 'yeled-kehe', 0], [-7.6, -29.6, 'ole-regel', 1], [-11.2, -39.2, 'ole-regel', 0], [-7.8, -24.6, 'ole-regel', 0], [-8.4, -34.4, 'yeled-kehe', 0]];
function people(G) {
  const g0 = new THREE.Group(); g0.visible = false; G.add(g0); const L = [], st = { t: -1 };
  AM.forEach(([x, z, id, pt], i) => { const g = new THREE.Group(), kid = /^yeled/.test(id), H = GOVA.kit * (kid ? 0.72 : 1), R = new THREE.Vector3(), at = 0.5 + i * 0.13, cov = 4.1 + ((i * 7) % 10) * 0.12; g.position.set(x, floorY(x, z), z); g.rotation.y = Math.atan2(-80 - x, -z) + ((i * 37) % 11 - 5) * 0.012; g0.add(g); let cover; try { cover = overEyes(ambientDmut(g, id, H), id); } catch (e) { return; }
    g.userData.dmutReach = () => { if (st.t > cov) return cover(); if (pt > 0 && st.t > at) return { R: g.localToWorld(R.set(-0.16 * H, 1.12 * H, 0.42 * H)), L: null, pole: DOWN, lean: false }; return null; }; L.push(g); });
  const li = new THREE.PointLight('#FFC070', 0, 46, 1.1); li.position.set(-24, 27, -30); G.add(li);
  // the sparks that reach them, drifting eastward over their heads
  const N = 110, P = new Float32Array(N * 3), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3)); const pm = new THREE.PointsMaterial({ map: starTex(), color: '#FFC565', size: 1.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), pts = new THREE.Points(pg, pm); pts.frustumCulled = false; g0.add(pts);
  const drift = (t) => { for (let i = 0; i < N; i++) { const u = (t * (0.10 + 0.06 * ((i * 0.618) % 1)) + i * 0.7548) % 1, z = -14 - 34 * ((i * 0.41421) % 1); P[i * 3] = -26 + 25 * u; P[i * 3 + 1] = 27 - 10.5 * u * ((i * 0.317) % 1 + 0.35) + 0.4 * Math.sin(t * 2 + i); P[i * 3 + 2] = z + 1.2 * Math.sin(t * 0.8 + i * 2); } pg.attributes.position.needsUpdate = true; pm.size = 1.6 + 0.4 * Math.sin(t * 11); };
  return { show(on) { g0.visible = on; st.t = on ? 0 : -1; }, tick(dt) { if (st.t >= 0) { st.t += dt; drift(st.t); } st.u = (st.u || 0) + dt; if (st.t >= 0) li.intensity = 70 * (0.75 + 0.25 * Math.sin(st.u * 8.3) * Math.sin(st.u * 5.1)); } };
}
const DOWN = new THREE.Vector3(0, -1, 0);

const CSS = `body.knisa-on>*:not(#c):not(.knisa){visibility:hidden!important}
.knisa{position:fixed;inset:0;z-index:90;touch-action:none;direction:rtl;font-family:Heebo,system-ui,sans-serif;color:#FFF6E2;user-select:none;-webkit-user-select:none}
.knisa .kn-b{position:absolute;inset:0;background:#0A0D18;transition:opacity 1.6s;pointer-events:none}
.knisa .kn-w{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#FFF6DC,#FFD992 70%,#F3B25E);opacity:0;pointer-events:none}
.knisa .kn-t{position:absolute;left:16%;right:16%;top:max(12px,env(safe-area-inset-top));text-align:center;font-size:clamp(16px,4.6vh,26px);font-weight:700;line-height:1.35;text-shadow:0 0 2px #1a1208,0 1px 3px #000,0 0 6px rgba(20,12,4,.9),0 0 16px rgba(20,12,4,.8);opacity:0;transition:opacity .7s;pointer-events:none}
.knisa .kn-t small{display:block;font-size:.76em;font-weight:600}
.knisa .kn-s{position:absolute;top:max(10px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));min-width:72px;height:48px;border-radius:24px;border:1px solid rgba(255,236,190,.55);background:rgba(20,18,30,.35);color:#FFF6E2;font:600 17px Heebo,system-ui,sans-serif}
.knisa .kn-j{position:absolute;width:108px;height:108px;margin:-54px;border-radius:50%;border:2px solid rgba(255,240,205,.55);background:rgba(255,240,205,.08);opacity:0;transition:opacity .25s;pointer-events:none}
.knisa .kn-j i{position:absolute;left:30px;top:30px;width:48px;height:48px;border-radius:50%;background:rgba(255,240,205,.6)}`;

/** the moment itself; resolves when it is over (or skipped). `short` = the later shifts: from the duchan on */
export function knisa(X, o = {}) {
  const Z = globalThis.__ZRICHA, cam = X.camera, scene = X.scene; if (!KNISA || !Z || Z.active) return Promise.resolve(false);
  return new Promise((res) => {
    if (!document.getElementById('knisa-css')) { const c = document.createElement('style'); c.id = 'knisa-css'; c.textContent = CSS; document.head.appendChild(c); }
    const el = document.createElement('div'); el.className = 'knisa'; el.innerHTML = '<div class="kn-b"></div><div class="kn-w"></div><div class="kn-j"><i></i></div><div class="kn-t"></div><button class="kn-s" type="button">דלג</button>'; document.body.appendChild(el); document.body.classList.add('knisa-on');
    const $ = (q) => el.querySelector(q), black = $('.kn-b'), white = $('.kn-w'), txt = $('.kn-t'), joy = $('.kn-j'), nub = $('.kn-j i');
    const G = new THREE.Group(); G.name = 'knisa'; scene.add(G); const me = new THREE.Group(); G.add(me); try { ambientDmut(me, giborB(), ME); } catch (e) { /* */ }
    const crew = men(G), am = people(G), hr = o.short ? null : (() => { const t = performance.now(), h = har(G); globalThis.__HAR_MS = performance.now() - t; return h; })(), M = music(X.sfx), len = WAY.getLength(), SA = 0.212 * len, SE = 0.84 * len, S0 = o.short ? 0.45 * len : SA, S1 = 0.99 * len;   // (SA…SE: the eye goes with him; from there he goes on alone to the foot of the steps, and grows small before the House)
    const st = { cut: 0, s: S0, v: 0, t: 0, yaw: 0, pit: 0, idle: 9, up: 0, hand: false, end: 0, done: false, said: -1, foot: 0, steps: 0 }, keep = { fov: cam.fov, near: cam.near, p: cam.position.clone(), q: cam.quaternion.clone() };
    const P = new THREE.Vector3(), Q = new THREE.Vector3(), E = new THREE.Vector3(), A = new THREE.Vector3(), eyeS = new THREE.Vector3(), aimS = new THREE.Vector3(); let first = true, sayT = 0;
    const say = (h, secs = 4.6) => { txt.innerHTML = h; txt.style.opacity = 1; sayT = secs; };
    const LINES = [[0, 'הלילה נגמר, והשמש עולה מאחוריכם<small>גררו בצד אחד כדי ללכת, ובצד השני כדי להביט סביב</small>'], [0.26, 'הרצפה כולה שיש<small>רש״י, פסחים סד</small>'], [0.5, 'אבני שיש, שורה יוצאת ושורה נכנסת: כמו גלי הים<small>בבא בתרא ד</small>'], [0.76, 'עמוד העשן עולה ישר, והרוח לא מזיזה אותו<small>אבות ה, ה</small>']];
    // the thumbs
    const T = new Map(); el.addEventListener('pointerdown', (e) => { if (e.target.closest('.kn-s')) return; const L = e.clientX < innerWidth * 0.45; T.set(e.pointerId, { L, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY }); try { el.setPointerCapture(e.pointerId); } catch (x) { /* */ } if (L) { joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; joy.style.opacity = 1; } });
    el.addEventListener('pointermove', (e) => { const q = T.get(e.pointerId); if (!q) return; if (q.L) { let dx = e.clientX - q.x, dy = e.clientY - q.y; const d = Math.hypot(dx, dy) || 1, k = Math.min(1, 42 / d); dx *= k; dy *= k; nub.style.transform = `translate(${dx}px,${dy}px)`; st.up = clamp(-dy / 34, -0.6, 1); st.hand = true; st.idle = 0; } else { st.yaw = clamp(st.yaw - (e.clientX - q.lx) * 0.0042, -1.5, 1.5); st.pit = clamp(st.pit + (e.clientY - q.ly) * 0.0032, -0.35, 0.6); q.lx = e.clientX; q.ly = e.clientY; q.t = st.t; } });
    const up = (e) => { const q = T.get(e.pointerId); T.delete(e.pointerId); if (q && q.L) { joy.style.opacity = 0; nub.style.transform = ''; st.up = 0; st.hand = false; st.idle = 0; } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    let over = false; const finish = () => { if (over) return; over = true; txt.style.opacity = 0; black.style.transition = 'opacity .7s'; black.style.opacity = 1; M.end(); setTimeout(() => {
      try { if (hr) hr.show(false); } catch (e) { /* */ } try { Z.off(); } catch (e) { /* */ } field(null); setRoom(null); scene.remove(G); free(G); cam.fov = keep.fov; cam.near = keep.near; cam.position.copy(keep.p); cam.quaternion.copy(keep.q); cam.updateProjectionMatrix(); document.body.classList.remove('knisa-on'); try { X.kohen && X.kohen(true); } catch (e) { /* */ } res(true); setTimeout(() => { black.style.opacity = 0; el.style.pointerEvents = 'none'; setTimeout(() => el.remove(), 800); }, 250); }, 750); };
    $('.kn-s').addEventListener('click', finish);
    try { X.kohen && X.kohen(false); } catch (e) { /* */ }
    const field = (r) => { try { const L = globalThis.__T.life; (typeof L === 'function' ? L() : L).clearField(r); } catch (e) { /* */ } }; field({ x0: -54, x1: 30, z0: -67, z1: 9 });   // (the standing crowd makes room on his way)
    setRoom([[-75, -51, -20, -19.5], [-20, -58, 4, 8]]);
    try { Z.on({ dawn: 0.05 }); } catch (e) { setRoom(null); console.warn('[knisa]', e); el.remove(); document.body.classList.remove('knisa-on'); scene.remove(G); res(false); return; }
    globalThis.__KNISA = { st, finish, WAY, len, S0, S1 };
    Z.S.cam = (dt0) => {
      const dt = Math.min(dt0, 0.066); st.t += dt; crew(dt); if (st.t > 0.5) black.style.opacity = 0;
      const k = clamp((st.s - S0) / (S1 - S0)); st.idle += dt;
      // his pace: the thumb's, or his own when no thumb leads him
      const want = st.end ? 0 : st.hand ? st.up * 4.6 : st.idle > 2.2 && st.t > 1.6 ? 3.9 : 0; st.v += (want - st.v) * Math.min(1, dt * 3); st.s = clamp(st.s + st.v * dt, S0, S1);
      const u = st.s / len; WAY.getPointAt(u, P); WAY.getPointAt(Math.min(1, u + 0.004), Q); me.position.set(P.x, floorY(P.x, P.z), P.z); if (u < 0.995) me.rotation.y = Math.atan2(Q.x - P.x, Q.z - P.z);
      st.foot += Math.abs(st.v) * dt; if (st.foot > 1.75) { st.foot = 0; M.step(st.steps++); }
      if (sayT > 0) { sayT -= dt; if (sayT <= 0) txt.style.opacity = 0; }
      for (let i = st.said + 1; i < LINES.length; i++) if (k >= LINES[i][0] && st.t > 1.4 && sayT <= 0 && !st.end) { st.said = i; if (!(o.short && i !== 1)) say(LINES[i][1]); break; }
      if (!st.end && k > 0.992) st.end = 0.001;
      if (st.end) { st.end += dt; }
      // the light: the line comes down with him; at his last step it reaches the lamp
      Z.S.dawn = mix(0.1, 0.56, k) + 0.44 * ss(0, 5.5, st.end); const sp = ss(1.9, 3.6, st.end); if (sp > 0 && !st.lit) { st.lit = true; M.spark(); try { X.haptic && X.haptic([30, 60, 30, 60, 80]); } catch (e) { /* */ } }
      if (st.lit && !st.shema && st.end > 2.6) { st.shema = 1; say('השמש הגיעה לנברשת של הילני המלכה, וניצוצות יוצאים ממנה<small>יומא לז, ב</small>', 3.9); }
      if (st.shema === 1 && st.end > C2 + 0.7) { st.shema = 2; say('כולם רואים את הניצוצות ויודעים:<br>השמש זרחה, הגיע זמן קריאת שמע<small>יומא לז, ב</small>', 3.7); }
      if (hr && st.shema === 2 && st.end > C3 + 0.9) { st.shema = 3; say('גם מחוץ למקדש רואים את האור<small>״לשאר עמא דבירושלים״, יומא לז, ב</small>', 3.4); }
      if (st.shema === 3 && st.end > C3 + 5.6) { st.shema = 4; say('מראש ההר שממזרח רואים את פתח ההיכל<small>מידות ב, ד</small>', 4.2); }
      if (st.shema === 4 && st.end > C4 + 0.5) { st.shema = 5; say('וגם כאן יודעים: הגיע זמן קריאת שמע', 1.9); }
      if (st.shema === 5 && st.end > C4 + 2.6) { st.shema = 6; sayT = 0; txt.style.opacity = 0; st.ps = pasuk(el); el.insertBefore(st.ps.el, $('.kn-s')); }
      if (st.ps) st.ps.tick(st.end - C4 - 2.6);
      Z.S.spark = sp; M.set(st.end ? Math.max(0.86, sp) : 0.05 + 0.8 * k);
      // the eye: behind him on his own way, low over the marble; it opens wide as the House grows
      const e = clamp((st.s - S0) / (SE - S0)), wide = ss(0.5, 0.95, e), h = 0.52 * ss(0.36, 0.48, e) * (1 - ss(0.72, 1, e)), near = ss(2.2, 9, st.end); eyeAt(e, E); E.y = mix(16.7, 19.1, ss(4, -3, E.x)) - 0.3 * wide + 1.6 * ss(0, 7, st.end);
      A.set(-76, mix(37, 43, wide), mix(0, -13, wide)); if (h > 0) { Q.set(me.position.x - E.x, 0, me.position.z - E.z).setLength(78).add(E); A.lerp(Q.setY(35), h); }
      if (near > 0) A.lerp(Q.set(-80, 45, -12), near);
      // a spark flies into the eye, and with it we see where the light goes: from behind the people, the lamp before them; and then their faces
      const cut = hr && st.end > C4 ? 4 : hr && st.end > C3 ? 3 : st.end > C2 ? 2 : st.end > C1 ? 1 : 0; if (cut !== st.cut) { st.cut = cut; first = true; st.yaw = st.pit = 0; if (cut === 1) am.show(true); if (cut === 3) hr.show(true); } am.tick(dt);
      white.style.opacity = st.end ? Math.max(ss(0.32, 0, Math.abs(st.end - C1)), ss(0.32, 0, Math.abs(st.end - C2)), hr ? ss(0.32, 0, Math.abs(st.end - C3)) : 0, hr ? ss(0.32, 0, Math.abs(st.end - C4)) : 0) * 0.92 : 0;
      let fv = 0; if (cut === 1) { const q = st.end - C1; E.set(-1.6 - 0.25 * q, 17.7 + 0.1 * q, -41.5 + 0.3 * q); A.set(-76, 43, -4); fv = 60; }
      else if (cut === 2) { const q = st.end - C2; E.set(-20 + 0.25 * q, 22 + 0.06 * q, -41 + 0.3 * q); A.set(-6.8, 15.9 + 0.08 * q, -32.4 - 0.1 * q); fv = 40; }
      else if (cut > 2) { const v = hr.tick(dt, E, A); fv = v.fov; Z.S.far = v.far; first = true; }
      if (!Array.from(T.values()).some((q) => !q.L)) { const r = Math.exp(-dt * 0.8); st.yaw *= r; st.pit *= r; }
      if (first) { eyeS.copy(E); aimS.copy(A); first = false; } else { const r = 1 - Math.exp(-dt * 3.2); eyeS.lerp(E, r); aimS.lerp(A, r); }
      cam.position.copy(eyeS); cam.position.y += Math.sin(st.foot / 1.75 * Math.PI) * 0.05 * Math.min(1, Math.abs(st.v) / 3); cam.lookAt(aimS); if (st.yaw || st.pit) { cam.rotateX(st.pit); cam.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), st.yaw); }
      const f = fv || mix(50, 63, ss(0.1, 0.4, e)) - 3 * near; if (Math.abs(cam.fov - f) > 0.02 || cam.near !== 0.8) { cam.fov = f; cam.near = 0.8; cam.updateProjectionMatrix(); }
      if (st.end > (hr ? C3 + HAR.end : C2 + 5.8)) finish();
    };
  });
}
