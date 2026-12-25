/* ── build 162 ── h162/voice162.js — rule 67 round 1 (docs/brainstorm/build-162/02): the wave's own voices and its small living people.
 *  Voices (synthesized on the game kit's AudioContext, X.sfx.context, silent when the kit is muted, never a timer for the child):
 *    chant(X, step, voices)  one note of the Levites' song: a sung tone (sawtooth through two vowel formants, a slow vibrato); `voices`
 *                            stacks the choir (1 = one singer … 4 = a full choir: octave, fifth, a slightly detuned unison)
 *    phrase(X, i, voices)    the short motif that closes a phrase (four notes, the last held): the song itself, not a chime
 *    hen(X)                  the crowd's "הן!": many short voiced shouts, each a little apart in pitch and time
 *    hallel(X, i)            one sung note of the Hallel, rising along the mode with each bazich passed
 *    splash(X, k)            water meeting water: a soft noise burst (k 0…1 the stream's thickness)
 *  People (2D, drawn on the act's canvas over the world; small and alive, never a symbol):
 *    person(A, x, y, s, o)   a figure in a robe: o.robe, o.head, o.arms ('down' | 'up' | 'out' | {x,y} reach toward a point), o.bob
 *    hands(A, x, y, s, o)    a pair of hands reaching from below/side toward (x,y): o.from {x,y}, o.open (0…1), o.full (holding) */
import { TMUNA, man, personId } from '../dmuyot/tmuna.js';   // ── tzevet-9 ──
const MODE = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15];   // (a dorian-like mode: the Levites' song is not ours to know; a plain old mode)
const BASE = 196;   // G3
let NOISE = null;
function ctxOf(X) { try { const s = X && X.sfx; const c = s && s.context; if (!c || s.muted || c.state !== 'running') return null; return c; } catch (e) { return null; } }
function outOf(c) { return c.__bhOut || c.destination; }
function noise(c) { if (NOISE && NOISE.sampleRate === c.sampleRate) return NOISE; const n = c.sampleRate; NOISE = c.createBuffer(1, n, c.sampleRate); const d = NOISE.getChannelData(0); let s = 4271; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; } return NOISE; }
/** a sung voice: f Hz, from t for dur s, at peak gain; vowel formants F1/F2 */
function sing(c, t, f, dur, peak, F1 = 700, F2 = 1150, detune = 0) {
  const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = detune;
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.2; lg.gain.value = f * 0.012; lfo.connect(lg); lg.connect(o.frequency);
  const a = c.createBiquadFilter(); a.type = 'bandpass'; a.frequency.value = F1; a.Q.value = 6;
  const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = F2; b.Q.value = 8;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.12, dur * 0.3)); g.gain.setValueAtTime(peak, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const gb = c.createGain(); gb.gain.value = 0.6;
  o.connect(a); o.connect(b); a.connect(g); b.connect(gb); gb.connect(g); g.connect(outOf(c));
  o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}
const hz = (deg) => BASE * Math.pow(2, MODE[((deg % MODE.length) + MODE.length) % MODE.length] / 12) * Math.pow(2, Math.floor(deg / MODE.length));
function choir(c, t, deg, dur, voices, peak = 0.05) {
  const f = hz(deg), v = Math.max(1, Math.min(4, voices | 0));
  sing(c, t, f, dur, peak);
  if (v >= 2) sing(c, t, f / 2, dur, peak * 0.8, 600, 1000);
  if (v >= 3) sing(c, t, f * 1.5, dur, peak * 0.55, 800, 1250);
  if (v >= 4) sing(c, t + 0.02, f, dur, peak * 0.7, 650, 1100, 9);
}
export function chant(X, step, voices = 1) { const c = ctxOf(X); if (!c) return; choir(c, c.currentTime + 0.01, [0, 2, 3, 4, 3, 2][((step | 0) % 6 + 6) % 6], 0.6, voices, 0.035); }
/** the phrase's close: a short motif that the child hears as the song turning — four notes, the last held */
export function phrase(X, i, voices = 1) {
  const c = ctxOf(X); if (!c) return; const t = c.currentTime + 0.01, k = (i | 0) % 3;
  const M = [[4, 3, 2, 0], [2, 3, 4, 2], [3, 2, 1, 0]][k];
  M.forEach((d, j) => choir(c, t + j * 0.26, d, j === 3 ? 0.9 : 0.3, voices, j === 3 ? 0.055 : 0.04));
}
export function hen(X) {
  const c = ctxOf(X); if (!c) return; const t0 = c.currentTime + 0.01;
  for (let i = 0; i < 14; i++) { const t = t0 + (i % 7) * 0.012 + Math.floor(i / 7) * 0.03, f = 110 + ((i * 37) % 120); sing(c, t, f, 0.42, 0.03, 530, 1840, (i % 5) * 7); }   // ("hen": the vowel e)
  const s = c.createBufferSource(); s.buffer = noise(c); const fl = c.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 1800; fl.Q.value = 1.2; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12); s.connect(fl); fl.connect(g); g.connect(outOf(c)); s.start(t0); s.stop(t0 + 0.2);   // (the h: breath)
}
export function hallel(X, i) { const c = ctxOf(X); if (!c) return; choir(c, c.currentTime + 0.01, Math.min(9, (i | 0) % 10), 0.45, 1 + Math.min(3, Math.floor((i | 0) / 4)), 0.04); }
export function splash(X, k = 0.5) {
  const c = ctxOf(X); if (!c) return; const t = c.currentTime + 0.005, s = c.createBufferSource(); s.buffer = noise(c);
  const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900 + 1500 * k; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.02 + 0.03 * k, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  s.connect(fl); fl.connect(g); g.connect(outOf(c)); s.start(t, (k * 7) % 0.8); s.stop(t + 0.25);
}

/* ───────── people ───────── */
const SKIN = '#E2B48A', SKIN_L = '#8A5A3A';
function arm(g, sx, sy, ex, ey, w) { g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); }
export function person(A, x, y, s = 1, o = {}) {
  if (TMUNA) {   // ── tzevet-9 ── our own people: his hands point where the old ones reached
    const a = o.arms, up = a === 'up', at = a && typeof a === 'object' ? a : null, r = at ? Math.atan2(at.y - (y - 38 * s), at.x - x) : a === 'out' ? 0 : null;
    if (man(A, personId(o), o.act || (up ? 'cheer' : 'idle'), x, y, 62 * s, { ph: o.ph || 0, reach: r, yaw: r != null ? Math.cos(r) * 0.9 : 0.2 })) return;
  }
  const g = A.g; if (!g) return; const bob = o.bob ? Math.sin(A.t * 6 + (o.ph || 0)) * 2 * s : 0, top = y - 54 * s + bob, robe = o.robe || '#F4F0E6';
  g.save();
  g.fillStyle = robe; g.strokeStyle = 'rgba(60,40,20,.55)'; g.lineWidth = 1.5 * s;
  g.beginPath(); g.moveTo(x - 9 * s, top + 16 * s); g.quadraticCurveTo(x - 16 * s, y - 10 * s, x - 15 * s, y); g.lineTo(x + 15 * s, y); g.quadraticCurveTo(x + 16 * s, y - 10 * s, x + 9 * s, top + 16 * s); g.closePath(); g.fill(); g.stroke();
  if (o.belt) { g.fillStyle = o.belt; g.fillRect(x - 12 * s, top + 30 * s, 24 * s, 4 * s); }
  const sh = { l: { x: x - 9 * s, y: top + 20 * s }, r: { x: x + 9 * s, y: top + 20 * s } };
  g.strokeStyle = robe; const w = 6 * s, a = o.arms || 'down';
  const end = (side) => { const d = side === 'l' ? -1 : 1; if (a === 'up') return { x: sh[side].x + d * 6 * s, y: top - 4 * s }; if (a === 'out') return { x: sh[side].x + d * 16 * s, y: sh[side].y + 2 * s }; if (a && typeof a === 'object') return { x: a.x + d * 5 * s, y: a.y }; return { x: sh[side].x + d * 3 * s, y: sh[side].y + 22 * s }; };
  for (const side of ['l', 'r']) { const e = end(side); arm(g, sh[side].x, sh[side].y, e.x, e.y, w); g.fillStyle = SKIN; g.beginPath(); g.arc(e.x, e.y, 3.2 * s, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = o.head || SKIN; g.strokeStyle = SKIN_L; g.lineWidth = 1 * s; g.beginPath(); g.arc(x, top + 8 * s, 8 * s, 0, Math.PI * 2); g.fill(); g.stroke();
  if (o.hat !== false) { g.fillStyle = o.hat || '#FFFFFF'; g.beginPath(); g.ellipse(x, top + 2 * s, 8.5 * s, 4.5 * s, 0, Math.PI, 0); g.fill(); }
  if (o.age === 'old') { g.fillStyle = '#E8E8E8'; g.beginPath(); g.arc(x, top + 5 * s, 8.5 * s, Math.PI * 1.05, Math.PI * 1.95); g.fill(); }
  g.restore();
}
/** hands reaching from `from` to (x,y): open (0 closed … 1 wide), full = holding something (the palms cupped up) */
export function hands(A, x, y, s = 1, o = {}) {
  const g = A.g; if (!g) return; const f = o.from || { x, y: y + 60 * s }, op = o.open == null ? 1 : o.open, sl = o.sleeve || '#F4F0E6';
  g.save();
  for (const d of [-1, 1]) {
    const hx = x + d * (8 + 8 * op) * s, hy = y; g.strokeStyle = sl; arm(g, f.x + d * 14 * s, f.y, hx, hy + 6 * s, 9 * s);
    g.fillStyle = SKIN; g.strokeStyle = SKIN_L; g.lineWidth = 1.2 * s; g.beginPath(); g.ellipse(hx, hy, 7 * s, 5 * s, d * (0.5 - 0.4 * op), 0, Math.PI * 2); g.fill(); g.stroke();
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(hx + d * (2 + k * 2.5) * s, hy - (4 + op * 2) * s, 1.8 * s, 0, Math.PI * 2); g.fill(); }
  }
  g.restore();
}
