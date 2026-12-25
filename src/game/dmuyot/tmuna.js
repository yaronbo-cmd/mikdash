/* ── tzevet-9 (24.12.2026) ── dmuyot/tmuna.js — REAL PEOPLE WHERE A STATION DREW PAPER ONES (agents 2 and 7: D2-92…97, D2-124…133, O7-K9;
 * 23 stations drew round-headed dolls or face emoji over a world that holds our real figures).
 * A figure of ours is posed once in a small scene of its own, drawn by the game's renderer into a small target and kept as a picture:
 *   man(A, id, act, x, y, h, o)   he stands with his feet at (x, y) of the act's canvas, h px high. o.flip · o.ph (his own moment) ·
 *                                 o.reach (radians: where his hands point, 0 = right, up = −π/2). true = drawn (or on its way)
 *   people(A, s, x, y, px, text)  a text made of face emoji (and things) only → the same people, standing in a row, centred at (x, y)
 * One picture a frame at most is made; until it is ready nothing is drawn. ?yad=0 or ?dmut=0 = the paper ones. */
import * as THREE from 'three';
import { createDmut, dmutOn, reachArms } from './index.js';
import { YAD } from './yad.js';
import { kliMesh, kelimOn } from './kelim.js';
import { GOVA1 } from './gova.js'; import { nagan, PHRASE, BEAT } from '../olam/leviim/nagan.js'; import { chatzotzra, shofar } from '../olam/leviim/kelei-shir.js';   // ── leviim ── (act 'neg:kinor', 'neg:chatzotzra' …: he plays it)

const W = 176, H = 224, FR = { walk: 6, carry: 6, cheer: 4, signal: 4, hammer: 4, dig: 4, bent: 3, idle: 3, bless: 2 };
export const TMUNA = (() => { try { return YAD && dmutOn(); } catch (e) { return false; } })();
const PIC = new Map(), FIG = new Map(), JOBS = [];
let RT = null, SC = null, CAM = null, BUF0 = null, on = false, LUT = null;
function setup() {
  RT = new THREE.WebGLRenderTarget(W, H, { samples: 4 }); SC = new THREE.Scene(); BUF0 = new Uint8Array(W * H * 4);
  CAM = new THREE.OrthographicCamera(-1.728, 1.728, 4.2, -0.2, 0.1, 40); CAM.position.set(0, 0.9, 12); CAM.lookAt(0, 0, 0); CAM.position.y += 0.05;
  SC.add(new THREE.HemisphereLight('#FFF6E4', '#A08868', 2.1)); const s = new THREE.DirectionalLight('#FFF0D0', 2.6); s.position.set(-4, 7, 8); SC.add(s);
  LUT = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) { const c = i / 255; LUT[i] = 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055); }
}
function fig(id) {
  let F = FIG.get(id); if (F) return F; const neg = /\|neg$/.test(id);
  F = createDmut(neg ? id.slice(0, -4) : id, { height: 3.5, vary: false, blob: false, sun: false, life: neg ? undefined : false }); F.root.position.set(0, 0, 0); FIG.set(id, F); return F;
}
/** a tool, a vessel or a beast of ours, from a little above: [model, yaw, tilt] */
const KL = { '🔨': ['23-patish-v4', 0.4, 0], '⛏': ['26-makosh-v4', 0.4, 0], '🪓': ['28-garzen-v4', 0.4, 0], '🪚': ['27-masor-v4', 0.4, 0], '🥄': ['46-kaf-v4', 0.5, 0], '📜': ['41-megila-v4', 0.3, 0],
  '🐂': ['par', 0.9, 0], '🐑': ['keves', 0.9, 0], '🐏': ['keves', 0.9, 0], '🕊': ['ben-yona', 0.9, 0], '🕎': ['menora', 0, 0], '🫏': ['k12-chamor', 0.9, 0], '🐦': ['ben-yona', 0.9, 0],
  '🏺': ['52-kad-shemen-v3', 0.5, 0], '🥣': ['42-mizrak-v3', 0.5, 0], '🧹': ['55-magrefa-v3', 0.5, 0], '🏆': ['51-sefel-v3', 0.5, 0], '📯': ['58-chatzotzra-v3', 0.3, 0], '🎺': ['58-chatzotzra-v3', 0.3, 0], '🗝': ['45-mafteach-v3', 0.3, 0], '🔑': ['45-mafteach-v3', 0.3, 0],
  '🔪': ['56-sakin-v3', 0.4, 0], '🪣': ['54-psachter-v3', 0.5, 0], '🧺': ['k09-sal-netzarim', 0.5, 0], '🫗': ['50-tzlochit-v3', 0.5, 0], '🪜': ['36-sulam-v4', 0.6, 0], '⚱': ['43-machta-v3', 0.6, 0], '🫙': ['52-kad-shemen-v3', 0.5, 0], '🍽': ['42-mizrak-v3', 0.5, 0] };
const MZ = ['42-mizrak-v3', 0.5, 0], MH = ['43-machta-v3', 0.6, 0];
/** one sign, another vessel: by the station that draws it (Tamid 1:4 the pan of the terumah; 7:2 the five vessels; Yoma 3:4 the bowl) */
const BY = { deshen: { '🥄': MH }, tzvira: { '🥄': MH }, payis: { '🥄': MH }, machta: { '🥄': MH }, dam: { '🏺': MZ }, olah: { '🏺': MZ }, kitot: { '🏺': MZ }, five: { '🏺': MZ }, madaf: { '🏺': MZ }, pach: { '🏺': ['50-tzlochit-v3', 0.5, 0] },
  kelim: { '🏺': MZ, '🥄': MH, '🥣': ['46-kaf-v4', 0.5, 0], '🏆': ['49-kuz-v3', 0.5, 0] },
  mincha: { '🫒': ['52-kad-shemen-v3', 0.5, 0], '🥄': MZ, '🍽': MZ, '🥣': MZ }, chavitin: { '🫒': ['52-kad-shemen-v3', 0.5, 0] },
  birkat: { '🏺': ['49-kuz-v3', 0.5, 0], '🥣': ['47-bazach-v3', 0.5, 0], '🧺': ['48-teni-v3', 0.5, 0], '🍳': MH }, tekiot: { '🏪': ['k02-duchan-kadim', 0.6, 0], '🏠': ['k20-bayit-even', 0.6, 0], '🌾': ['k17-sakei-tvua', 0.4, 0] }, tekiotrh: { '📯': ['76-shofar-nedava-v3', 0.3, 0] } };
const kliOf = (e, kind) => (BY[kind] && BY[kind][e]) || KL[e] || null;
const KM = new Map();
// ── tzevet-10 ── (one vessel that was slow to arrive kept every other picture waiting behind it: whoever is ready goes first)
/** ── leviim ── the two instruments that are blown, as they are in the hands of our men (they lie a little raised) */
const NEGK = { '58-chatzotzra-v3': chatzotzra, '76-shofar-nedava-v3': () => shofar('yael') };
const negKli = (id) => { const g = new THREE.Group(), i = NEGK[id](); i.rotation.set(-0.42, 1.25, 0, 'YXZ'); g.add(i); g.userData.kli = { loaded: true }; return g; };
const kliG = (id) => { let g = KM.get(id); if (!g) { g = GOVA1 && NEGK[id] ? negKli(id) : kliMesh(id, { shadow: false }); KM.set(id, g); } return g; };
function shootKli(J, R) {
  const [id, yaw, tilt] = J.m; const g = kliG(id);
  const K = g.userData.kli; if (K.err) { J.pic.bad = true; return true; } if (!K.loaded) return false;
  g.position.set(0, 0, 0); g.rotation.set(tilt, yaw, 0); SC.add(g); g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() * 0.42;
  if (!KCAM) KCAM = new THREE.OrthographicCamera(); const k = W / H; KCAM.left = -r; KCAM.right = r; KCAM.top = r / k; KCAM.bottom = -r / k; KCAM.near = 0.01; KCAM.far = r * 30; KCAM.updateProjectionMatrix();
  KCAM.position.set(c.x, c.y + r * 2.4, c.z + r * 6); KCAM.lookAt(c); snap(J, R, KCAM); SC.remove(g); return true;
}
let KCAM = null;
function shootNeg(J, R, F) {   // ── leviim ── a moment of the phrase, out of J.n
  const w = { userData: { dmutF: F } }, t0 = globalThis.__NAGAN_T; F.root.rotation.y = J.yaw; SC.add(F.root); F.root.visible = true; F.play('idle', { restart: true, fade: 0, at: 0.2 });
  const S = nagan(w, J.act.slice(4), { seed: J.id.length + (J.id.charCodeAt(5) || 0), act: null }); if (!S) { J.pic.bad = true; SC.remove(F.root); return; }
  try { globalThis.__NAGAN_T = 100 * PHRASE * BEAT + (J.k + 0.3) / J.n * PHRASE * BEAT; S.song = S.on = true; S.sing = S.up = S.blow = 1; F.update(0.0001); F.root.updateMatrixWorld(true); const r = w.userData.dmutReach(); for (let i = 0; i < 3; i++) F.holdNow(r, 1); F.root.updateMatrixWorld(true); snap(J, R, CAM); }
  finally { globalThis.__NAGAN_T = t0; S.stop(); F.holdNow(null, 1); SC.remove(F.root); }
}
function shoot(J, R) {
  if (J.kli) return shootKli(J, R);
  const NG = J.act.startsWith('neg:'), F = fig(NG ? J.id + '|neg' : J.id); if (F.err) { J.pic.bad = true; return true; } if (!F.loaded) return false;
  if (NG) { shootNeg(J, R, F); return true; }
  F.root.rotation.y = J.yaw; SC.add(F.root); F.root.visible = true;
  F.play('idle', { restart: true, fade: 0 }); F.play(J.act, { restart: true, fade: 0, once: false, at: J.k / J.n }); F.update(0.0001); F.root.updateMatrixWorld(true);
  if (J.reach != null) { const c = Math.cos(J.reach) * 1.35, s = -Math.sin(J.reach) * 1.35, p = (d) => ({ x: c + d * 0.16, y: 2.75 + s, z: 0.75 }); try { reachArms(F, p(-1), p(1)); F.root.updateMatrixWorld(true); } catch (e) { /* */ } }
  snap(J, R, CAM); SC.remove(F.root); return true;
}
const BIGK = 2.6; let RTB = null, BUFB = null;   // (a person shown as tall as the screen: his own large picture)
function snap(J, R, cam) {
  const W = J.big ? Math.round(176 * BIGK) : 176, H = J.big ? Math.round(224 * BIGK) : 224; let rt = RT, BUF = BUF0; if (J.big) { if (!RTB) { RTB = new THREE.WebGLRenderTarget(W, H, { samples: 4 }); BUFB = new Uint8Array(W * H * 4); } rt = RTB; BUF = BUFB; }
  const T0 = R.getRenderTarget(), a0 = R.getClearAlpha(), c0 = R.getClearColor(new THREE.Color()), sh = R.shadowMap.needsUpdate, ac = R.autoClear;
  R.shadowMap.needsUpdate = false; R.autoClear = true; R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); R.render(SC, cam);
  R.readRenderTargetPixels(rt, 0, 0, W, H, BUF);
  R.setRenderTarget(T0); R.setClearColor(c0, a0); R.autoClear = ac; R.shadowMap.needsUpdate = sh;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H), q = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = ((H - 1 - y) * W + x) * 4, j = (y * W + x) * 4, a = BUF[i + 3]; if (!a) continue; const m = 255 / a;
    q[j] = LUT[Math.min(255, BUF[i] * m) | 0]; q[j + 1] = LUT[Math.min(255, BUF[i + 1] * m) | 0]; q[j + 2] = LUT[Math.min(255, BUF[i + 2] * m) | 0]; q[j + 3] = a;
  }
  g.putImageData(im, 0, 0); J.pic.f[J.k] = cv;
}
function loop() {
  const R = globalThis.__T && globalThis.__T.renderer;
  if (R && JOBS.length) { if (!RT) setup(); try { const i = JOBS.findIndex((J) => { if (J.kli) { const K = kliG(J.m[0]).userData.kli; return !K || K.loaded || K.err; } const F = fig(J.act.startsWith('neg:') ? J.id + '|neg' : J.id); return F.loaded || F.err; }); if (i >= 0) { const J = JOBS[i]; if (shoot(J, R)) JOBS.splice(i, 1); } } catch (e) { const J = JOBS.shift(); if (J) J.pic.bad = true; console.warn('[tmuna]', e && e.message); } }
  if (JOBS.length) requestAnimationFrame(loop); else on = false;
}
function pic(id, act, yaw, reach, big) {
  const r = reach == null ? null : Math.round(reach / (Math.PI / 8)) * Math.PI / 8, key = id + '|' + act + '|' + yaw + '|' + (r == null ? '' : r.toFixed(2)) + (big ? '|b' : '');
  let P = PIC.get(key); if (P) return P;
  const n = r != null ? 1 : act.startsWith('neg:') ? 6 : FR[act] || 1; P = { f: [], n, bad: false }; PIC.set(key, P);
  for (let k = 0; k < n; k++) { const J = { id, act, yaw, reach: r, k, n, pic: P, big }, i = GOVA1 && !k ? JOBS.findIndex((q) => q.k > 0) : -1; if (i >= 0) JOBS.splice(i, 0, J); else JOBS.push(J); }   // ── leviim ── (first one picture of every man, then the rest of his movement)
  if (!on) { on = true; requestAnimationFrame(loop); }
  return P;
}
const PACE = { walk: 1.1, carry: 1.3, cheer: 1.6, signal: 2.2, hammer: 1.8, dig: 1.8, bent: 3, idle: 5 };
/** ── tzevet-10 ── how many pictures of people are still being made (an act opens once its own are ready) */
export const pending = () => (TMUNA ? JOBS.length : 0);
export function man(A, id, act, x, y, h, o = {}) {
  if (!TMUNA || !A.g) return false;
  const P = pic(id, act, o.yaw != null ? o.yaw : act === 'walk' || act === 'carry' ? 0.9 : 0.25, o.reach, h > 260); if (P.bad) return false;
  const u = (A.t || 0) / (PACE[act] || (act.startsWith('neg:') ? PHRASE * BEAT : 3)) + (o.ph || 0) * 0.37, c = P.f[Math.floor((((u % 1) + 1) % 1) * P.n)] || P.f.find(Boolean); if (!c) return true;
  const g = A.g, s = h / 3.5, w = 3.456 * s, t = 4.4 * s, hh = w * H / W;   // (the picture's frame: 3.456 × 4.4 amot, feet 0.15 above its lower edge)
  g.save(); g.fillStyle = 'rgba(20,12,4,.28)'; g.beginPath(); g.ellipse(x, y, 0.62 * s, 0.16 * s, 0, 0, Math.PI * 2); g.fill();
  g.translate(x, 0); if (o.flip) g.scale(-1, 1); g.imageSmoothingQuality = 'high'; g.drawImage(c, -w / 2, y - t + 0.15 * s, w, hh); g.restore();
  return true;
}
/** the thing itself in place of its emoji; false = there is no model for it */
function kliPic(A, e, x, y, px) {
  const m = kliOf(e, A.kind7); if (!m || !kelimOn()) return false; let P = PIC.get('kli:' + m[0]);
  if (!P) { P = { f: [], n: 1, bad: false, t0: performance.now() }; PIC.set('kli:' + m[0], P); JOBS.push({ kli: e, m, k: 0, n: 1, pic: P }); if (!on) { on = true; requestAnimationFrame(loop); } }
  if (P.bad) return false; const c = P.f[0]; if (!c) return performance.now() - P.t0 < 1500;   /* (after a moment without it the old sign stands in, never an empty place) */
  const g = A.g, w = px * 1.5, h = w * H / W; g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(c, x - w / 2, y - h / 2, w, h); g.restore(); return true;
}
/** the robe a station asked for → which of our people (white = a kohen; a coloured one = one of the pilgrims, each his own) */
export const KOH = ['kohen-shura', 'naar-zakan-kehuna', 'naar-kehuna'], OLIM = ['ole-regel', 'isha-ola-regel', 'ole-regel-zaken', 'olat-regel', 'ole-regel-kehe', 'socher', 'naara-chag', 'yeled-kehe'];
export function personId(o = {}) {
  const n = Math.abs(Math.round(o.ph || 0)); if (o.id) return o.id; if (!o.robe) return KOH[n % KOH.length];
  if (o.age === 'old') return 'ole-regel-zaken'; if (o.kid) return n % 2 ? 'yalda-a' : 'yeled-kehe'; return OLIM[n % OLIM.length];
}
const EM = { '🧍‍♂️': ['ole-regel', 'idle'], '👨‍👩‍👧': [['ole-regel', 'idle'], ['isha-ola-regel', 'idle'], ['yalda-a', 'idle', 0.62]], '👨‍🦲': ['kohen-shura', 'idle'], '🧑‍🌾': ['naar-zakan-avoda', 'idle'], '🧑‍💼': ['levi-shoer', 'idle'],
  '🧍': ['ole-regel-kehe', 'idle'], '🙇': ['ole-regel', 'greet'], '🧑': [OLIM, 'idle'], '🧒': ['naar-kehuna', 'idle', 0.8], '👳': ['kohen-gadol-lavan', 'idle'], '🧔': ['ole-regel', 'idle'], '👨': ['ole-regel-kehe', 'idle'], '👩': ['isha-ola-regel', 'idle'],
  '👴': ['ole-regel-zaken', 'idle'], '🧓': ['ole-regel-zaken', 'idle'], '👪': [['ole-regel', 'idle'], ['isha-ola-regel', 'idle'], ['yeled-kehe', 'idle', 0.62]], '🚶': ['ole-regel', 'walk'], '🗣': ['ole-regel', 'signal'] };
const KEYS = Object.keys(EM).sort((a, b) => b.length - a.length);
const SEEN = new Map(), KLK = [...new Set([...Object.keys(KL), ...Object.values(BY).flatMap((o) => Object.keys(o))])];
function parse(s) {   // the text → [{ e } | { t }] if it is made of people, and of the things they hold, with no words in it; else null
  if (SEEN.has(s)) return SEEN.get(s);
  let r = s, L = [], n = 0;
  if (/[\p{L}\p{N}]/u.test(s)) L = null;
  else while (r) {
    const k = KEYS.find((q) => r.startsWith(q)); if (!k) { const q = KLK.find((z) => r.startsWith(z)); if (q) { n++; L.push({ k: q }); r = r.slice(q.length); continue; } }
    if (k) { const e = EM[k]; n++; for (const q of Array.isArray(e[1]) ? e : [e]) L.push({ e: q }); r = r.slice(k.length); continue; }
    const c = String.fromCodePoint(r.codePointAt(0)); r = r.slice(c.length); if (!/[\s\u200d\ufe0f]/.test(c)) L.push({ t: c });
  }
  if (!n) L = null; if (SEEN.size < 400) SEEN.set(s, L); return L;
}
/** text(s, x, y) = the act's own writing, for the things between the people */
export function people(A, s, x, y, px, text) {
  if (!TMUNA || typeof s !== 'string') return false; const L = parse(s); if (!L) return false;
  const h = px * 1.55, st = h * 0.42, x0 = x + st * (L.length - 1) / 2;   // (as the writing goes: from the right)
  L.forEach((q, i) => {
    const X = L.length > 1 ? x0 - i * st : x; if (q.k) { if (!kliPic(A, q.k, X, y, px)) text(q.k, X, y); return; } if (q.t) { text(q.t, X, y); return; }
    const e = q.e, seed = Math.round(x * 0.13 + y * 0.31) + i, id = Array.isArray(e[0]) ? e[0][Math.abs(seed) % e[0].length] : e[0];
    man(A, id, e[1], X, y + h * 0.5, h * (e[2] || 1), { ph: seed });
  });
  return true;
}
/** ── tzevet-10 ── a line of words with things among them: every thing its own picture in its place, the words between as they were (a glass jar stood for the Temple's oil jug) */
const MIX = new Map(), hasKli = new RegExp(KLK.filter((k) => KL[k]).join('|'), 'u');
export function mixed(A, s, x, y, px, o, text) {
  if (!TMUNA || typeof s !== 'string' || px < 15 || !kelimOn()) return false; let L = MIX.get(s);
  if (L === undefined) { L = null; if (hasKli.test(s) && /[\p{L}\p{N}⇡⇣]/u.test(s)) { L = []; let r = s, t = ''; while (r) { const q = KLK.find((z) => KL[z] && r.startsWith(z)); if (q) { if (t) L.push({ t }); t = ''; L.push({ k: q }); r = r.slice(q.length).replace(/^\ufe0f/, ''); } else { const c = String.fromCodePoint(r.codePointAt(0)); t += c; r = r.slice(c.length); } } if (t) L.push({ t }); } if (MIX.size < 400) MIX.set(s, L); }
  if (!L) return false; const g = A.g; g.save(); g.font = A.font(px, o.w || 800); const W1 = L.map((q) => (q.k ? px * 1.35 : g.measureText(q.t).width)), all = W1.reduce((a, b) => a + b, 0); g.restore();
  let r = o.align === 'right' || o.align === 'start' ? x : o.align === 'left' || o.align === 'end' ? x + all : x + all / 2;   // (as the writing goes: from the right)
  L.forEach((q, i) => { const m = r - W1[i] / 2; r -= W1[i]; if (!q.k) { if (q.t.trim()) text(q.t, m, y); } else if (!kliPic(A, q.k, m, y, px * 1.15)) text(q.k, m, y); }); return true;
}
if (typeof globalThis !== 'undefined') globalThis.__TMUNA = { man, people, PIC, JOBS, KL };
