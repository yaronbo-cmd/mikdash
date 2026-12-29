/* ── m147 גל 3 ── games/eifo.js — "איפה אני" (spec §3.2, מפת העזרה רמה 4; opens at rank 8, §6/§11). Copied from GeoGuessr: you stand
 * at eye level somewhere in the azara, look around, and mark on the plan where you are; the answer is the distance between your pin
 * and the truth (GeoGuessr scores by distance), with a line between them. GeoGuessr's three modes: מותר לזוז (Move) / רק לסובב
 * (No Move) / תמונה קפואה (NMPZ: no move, no pan, no zoom).
 * The scene is a low-poly azara built from the same plan as מפת העזרה (content/midrash/map.json, the world's coordinates: x east,
 * z south, amot; the address book docs/specs/sefer-ktovot-he.md). Heights only where a source gives them (the altar 9 to the place of
 * the fire and a horn, Middot 3:1; the line of red in its middle, Middot 3:1; the heichal 100, Middot 4:6); the rest is illustration,
 * and a spot marked illus on the map says so on the answer, like מפת העזרה.
 *   run(root, { sfx, haptic, purseBar, mode, seed }) → Promise<{ results: [{ id, ok, d }] } | null>
 * ──────────────────────────────────────────────────────────────────────────── */
import * as THREE from 'three';
import { el, btn, esc, sleep } from '../../ulam/kit.js';
import { shell, proof } from './common.js';
import { planSVG } from './mapa.js';

/** the places: x, z (amot), the first look (yaw, 0 = north, π/2 = east), and the source of the place. Review gal3 r1 (Gemini): every first
 *  look holds two anchors at least (altar / ramp / heichal / a gate), so the frozen picture can be solved, never a blank wall */
export const LOCS = [
  { id: 'bein', he: 'בין האולם ולמזבח', x: -62, z: -6, yaw: 0.35, src: 'משנה מדות ג, ו' },
  { id: 'kevesh', he: 'על הכבש, באמצעו', x: -38, z: 30, yaw: -0.6, y: 4.5, src: 'משנה מדות ג, ג' },
  { id: 'mitbach', he: 'בית המטבחיים, בצפון המזבח', x: -38, z: -41, zone: [-62, -56, 48, 30], yaw: Math.PI, src: 'משנה מדות ג, ה' },
  { id: 'kiyor', he: 'ליד הכיור', x: -62, z: 36, yaw: 0.35, src: 'משנה מדות ג, ו', illus: 1 },
  { id: 'nikanor', he: 'בשער ניקנור', x: 3, z: 0, yaw: -Math.PI / 2, src: 'משנה מדות א, ד; ב, ו' },
  { id: 'nashim', he: 'באמצע עזרת הנשים', x: 73, z: 0, yaw: -Math.PI / 2, src: 'משנה מדות ב, ה' },
  { id: 'darom', he: 'בדרום העזרה, ליד שער המים', x: -38, z: 58, yaw: 0, src: 'משנה מדות א, ד' },
  { id: 'tzafon', he: 'בצפון העזרה, מול ההיכל', x: -80, z: -58, yaw: 2.5, src: 'משנה מדות ה, א' },
  { id: 'kohanim', he: 'בעזרת הכהנים, ממזרח למזבח', x: -17, z: 16, yaw: -1.35, src: 'משנה מדות ב, ו' },
];
export const MODES = { move: { he: 'מותר לזוז', move: 1, look: 1 }, look: { he: 'רק לסובב', move: 0, look: 1 }, frozen: { he: 'תמונה קפואה', move: 0, look: 0 } };
/* (testers, 28.12) the priests' court is the 11 amot between Israel's court and the altar (Middot 2:6): the place stood on the east wall */
/** review gal3 r1 (ChatGPT): no two places closer than 2 × NEAR, so two right circles never overlap (a test checks)
 *  right = the pin within this many amot of the truth (the azara is 187 × 135; a lishka is ~30) */
export const NEAR = 12;
/** the eyes of a man of 3.5 amot */
const EYE = 3.2;
export const ROUND = 5;
const rng = (seed) => { let s = (seed >>> 0) || 1; return () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }; };
export function pickRound(seed) { const r = rng(seed * 31 + 5), a = [...LOCS]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, ROUND); }
export const distOf = (l, p) => Math.round(Math.hypot(p[0] - l.x, p[1] - l.z));
/** review gal3 r2 (ChatGPT): a place the source gives as an AREA (בית המטבחיים = the spot mitbachayim of the map) is right anywhere
 *  inside that area, not within NEAR of an arbitrary point; d = how far the pin is from the area (0 inside) */
export const zoneDist = (r, p) => Math.round(Math.hypot(Math.max(r[0] - p[0], 0, p[0] - (r[0] + r[2])), Math.max(r[1] - p[1], 0, p[1] - (r[1] + r[3]))));
export const missOf = (l, p) => (l.zone ? zoneDist(l.zone, p) : distOf(l, p));
export const isRight = (l, p) => (l.zone ? zoneDist(l.zone, p) === 0 : distOf(l, p) <= NEAR);

/** the azara in low poly: floor, walls with their gates, the altar with its ramp and horns, the heichal, the kiyor, the lishkot */
function build(T) {
  const g = new T.Group();
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const stone = mat(0xf1ede4), stone2 = mat(0xe2d6bc), wall = mat(0xd9c9a2), gold = mat(0xf2c230, { metalness: 0.45, roughness: 0.35 }), red = mat(0xb5301f), bronze = mat(0xb87333, { metalness: 0.6 }), roof = mat(0xc9b48a);
  const box = (m, x0, z0, w, d, h, y = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x0 + w / 2, y + h / 2, z0 + d / 2); g.add(o); return o; };
  box(mat(0xe9dfc6), -260, -200, 560, 560, 0.1, -0.12);                    // the mount
  box(mat(0xf6edd6), -187, -67.5, 187, 135, 0.1, 0);                        // the azara
  box(mat(0xf2e6c8), 6, -67.5, 135, 135, 0.1, -0.05);                       // the women's court
  // walls (illustration of height); a gap at Nikanor (east) and at the water gate (south)
  const H = 10;
  box(wall, -189, -69.5, 191, 2, H); box(wall, -189, -69.5, 2, 139, H);
  box(wall, -189, 67.5, 141, 2, H); box(wall, -32, 67.5, 34, 2, H);
  box(wall, 0, -69.5, 2, 61, H); box(wall, 0, 8.5, 2, 61, H);
  box(wall, 6, -69.5, 137, 2, 6); box(wall, 6, 67.5, 137, 2, 6); box(wall, 141, -69.5, 2, 139, 6);
  box(gold, 0, -9, 2, 1, 14); box(gold, 0, 8, 2, 1, 14); box(gold, 0, -9, 2, 18, 1.2, 14);   // Nikanor: bronze-gold gate frame
  // the altar: 32 × 32; the red line in its middle; four horns (Middot 3:1)
  box(stone, -54, -19.5, 32, 32, 9); box(red, -54.05, -19.55, 32.1, 32.1, 0.3, 4.4);
  for (const [x, z] of [[-54, -19.5], [-23, -19.5], [-54, 11.5], [-23, 11.5]]) box(stone, x, z, 1, 1, 1, 9);
  // the ramp on the south, 32 long and 16 wide, up to the altar's top (Middot 3:3)
  { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(32, 0); s.lineTo(0, 9); s.lineTo(0, 0); const o = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 16, bevelEnabled: false }), stone2); o.rotation.y = -Math.PI / 2; o.position.set(-30, 0, 12.5); g.add(o); }
  // the heichal: 100 high (Middot 4:6); the ulam wider in front (illustration of the plan), a gold door
  box(stone, -176, -35, 89, 70, 100); box(stone, -87, -50, 11, 100, 100); box(gold, -76.2, -10, 0.4, 20, 40);
  // the 12 steps between the ulam and the altar (Middot 3:6): a low wide stair
  for (let i = 0; i < 12; i++) box(stone2, -76 + i * 1, -30, 1, 60, 6 - i * 0.5);
  // the kiyor: on the floor between the steps and the altar, drawn to the south (Middot 3:6)
  { const o = new T.Mesh(new T.CylinderGeometry(3, 2.2, 3, 18), bronze); o.position.set(-60, 3, 19); g.add(o); const p = new T.Mesh(new T.CylinderGeometry(0.8, 1.4, 1.5, 12), bronze); p.position.set(-60, 0.75, 19); g.add(p); }
  // lishkot and the beit hamoked (illustration of size; their side is the source's)
  box(roof, -180, -96, 40, 28, 14); box(roof, -100, 62, 38, 26, 12); box(roof, -128, -90, 30, 20, 10); box(roof, -96, -90, 30, 20, 10); box(roof, -142, 62, 30, 26, 10);
  // the slaughter place north of the altar: low pillars and rings (Middot 3:5)
  for (let i = 0; i < 8; i++) { const o = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 2.2, 8), stone2); o.position.set(-58 + i * 5, 1.1, -38); g.add(o); }
  for (let i = 0; i < 6; i++) box(mat(0xffffff), -55 + i * 5, -46, 3, 1.5, 1.4);
  return g;
}
/** a sign on a building (the names a visitor would see: the gates and the halls are named in the Mishna) */
function sign(T, text, x, y, z) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x2 = c.getContext('2d'); x2.fillStyle = '#FFF9ECee'; x2.fillRect(0, 0, 512, 128); x2.strokeStyle = '#8A6A40'; x2.lineWidth = 8; x2.strokeRect(4, 4, 504, 120);
  x2.fillStyle = '#3E2A16'; x2.font = 'bold 64px Heebo, sans-serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.direction = 'rtl'; x2.fillText(text, 256, 68);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: true }));
  s.scale.set(16, 4, 1); s.position.set(x, y, z); return s;
}

export function run(root, o = {}) {
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const S = shell(root, { title: 'איפה אני', sub: `מפת העזרה · רמה 4 · ${MODES[o.mode || 'look'].he}`, purseBar: o.purseBar, sfx, cls: 'me' });
  const MODE = MODES[o.mode || 'look'];
  const locs = pickRound(o.seed || ((Date.now() / 1000) | 0));
  const results = [];
  let li = 0, pin = null, locked = false;
  S.main.innerHTML = `<div class="me-wrap"><div class="me-view"><canvas class="me-cv"></canvas><div class="me-ctl"></div><div class="me-tip"></div></div><div class="me-map"><svg class="me-svg" viewBox="-215 -105 365 210" preserveAspectRatio="xMidYMid meet"></svg><div class="me-acts"></div></div></div>`;
  const cv = S.main.querySelector('.me-cv'), view = S.main.querySelector('.me-view'), svg = S.main.querySelector('.me-svg'), acts = S.main.querySelector('.me-acts'), ctl = S.main.querySelector('.me-ctl'), tip = S.main.querySelector('.me-tip');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, globalThis.devicePixelRatio || 1)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfe0ff); scene.fog = new THREE.Fog(0xbfe0ff, 120, 420);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a7350, 1.4));
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.2); sun.position.set(60, 120, 80); scene.add(sun);
  scene.add(build(THREE));
  // review gal3 r1 (Gemini; GeoGuessr's no-labels rule): the names on the buildings are read only when you may walk; looking around or
  // a frozen picture = the place is found by its shapes and the big anchors (altar, ramp, heichal), what levels 1–3 taught
  if (MODE.move) for (const [t, x, y, z] of [['שער ניקנור', 1, 17, 0], ['ההיכל', -75, 46, 0], ['בית המוקד', -160, 17, -68], ['לשכת הגזית', -81, 15, 61], ['לשכת המלח', -113, 13, -69], ['לשכת המדיחים', -81, 13, -69], ['לשכת העץ', -127, 13, 61], ['שער המים', -40, 13, 69]]) scene.add(sign(THREE, t, x, y, z));
  const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 900);
  let yaw = 0, pitch = 0, px = 0, pz = 0, py = EYE, sx = 0, sz = 0;
  const resize = () => { const r = view.getBoundingClientRect(); renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false); camera.aspect = Math.max(1, r.width) / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(view); resize();
  let alive = true, raf = 0;
  const frame = () => { if (!alive) return; raf = requestAnimationFrame(frame); camera.position.set(px, py, pz); camera.lookAt(px + Math.sin(yaw) * Math.cos(pitch), py + Math.sin(pitch), pz - Math.cos(yaw) * Math.cos(pitch)); renderer.render(scene, camera); };
  frame();
  // the finger on the view: drag = look around (not in the frozen mode)
  const ptr = new Map();
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  cv.addEventListener('pointermove', (e) => {
    const p = ptr.get(e.pointerId); if (!p || !MODE.look || locked) return;
    yaw -= (e.clientX - p.x) * 0.006; pitch = Math.max(-0.6, Math.min(0.9, pitch + (e.clientY - p.y) * 0.004)); p.x = e.clientX; p.y = e.clientY;
  });
  const up = (e) => ptr.delete(e.pointerId); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  // the Move mode: steps forward and back, never more than 15 amot from the start (GeoGuessr lets you walk; the azara is small)
  if (MODE.move) for (const [lab, k] of [['קדימה', 1], ['אחורה', -1]]) ctl.appendChild(btn('me-step', lab, () => { if (locked) return; const nx = px + Math.sin(yaw) * 4 * k, nz = pz - Math.cos(yaw) * 4 * k; if (Math.hypot(nx - sx, nz - sz) <= 15) { px = nx; pz = nz; sfx('ui'); } else { tip.textContent = 'עד כאן: 15 אמה מהמקום שבו התחלת'; sfx('no'); } }, { sfx, id: 'me-' + (k > 0 ? 'f' : 'b') }));
  const plan = () => { svg.innerHTML = `${planSVG()}<g class="me-names">${[['ההיכל', -125, 0], ['המזבח', -38, -3.5], ['הכבש', -38, 30], ['עזרת הנשים', 73, -40], ['שער ניקנור', 3, -16], ['העזרה', -100, -60]].map(([t, x, z]) => `<text x="${x}" y="${z}" text-anchor="middle" font-size="9" class="mm-lab">${t}</text>`).join('')}</g><g class="me-fx"></g>`; };
  const toPlan = (e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
  svg.addEventListener('pointerdown', (e) => { if (locked) return; pin = toPlan(e); drawPin(); sfx('ui'); haptic(5); acts.querySelector('.me-go').classList.remove('off'); });
  const drawPin = () => { svg.querySelector('.me-fx').innerHTML = pin ? `<circle cx="${pin[0]}" cy="${pin[1]}" r="4" fill="#C8321E" stroke="#fff" stroke-width="1.5"/>` : ''; };
  let resolve;
  const done = new Promise((r) => { resolve = r; });
  const end = (v) => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* */ } S.destroy(); resolve(v); };
  S.left.then(() => end(null));
  try { globalThis.__M147W_EIFO = { locs, allLocs: LOCS, get li() { return li; }, guess: (x, z) => { pin = [x, z]; drawPin(); acts.querySelector('.me-go').classList.remove('off'); }, go: () => guess(), view: (L) => { px = sx = L.x; pz = sz = L.z; py = (L.y || 0) + EYE; yaw = L.yaw; pitch = L.pitch || 0; } }; } catch (e) { /* robots */ }
  function load() {
    const L = locs[li]; locked = false; pin = null;
    px = sx = L.x; pz = sz = L.z; py = (L.y || 0) + EYE; yaw = L.yaw; pitch = L.pitch || 0;
    plan(); drawPin();
    S.q(`איפה אתה עומד? ${MODE.look ? 'הסתכל סביב (גרור), ' : 'הסתכל היטב, '}וגע במפה במקום שלך<small>מקום ${li + 1} מתוך ${locs.length} · צפון למעלה, מזרח מימין · ${locs[li].zone ? 'מקום שהוא שטח: סימון בתוך השטח = נכון' : `קרוב עד ${NEAR} אמה = נכון`}</small>`);
    S.prog(locs.map((l, i) => (results[i] ? (results[i].ok ? 'k' : 'p') : i === li ? 'now' : '')));
    tip.textContent = MODE.look ? 'גרור כדי להסתכל סביב' : 'תמונה קפואה: אי אפשר להסתובב';
    acts.innerHTML = ''; acts.appendChild(btn('me-go off', 'זה המקום שלי', () => { if (pin) guess(); }, { sfx, id: 'me-go' }));
    S.msg('');
  }
  async function guess() {
    if (!pin || locked) return;
    locked = true;
    const L = locs[li], d = missOf(L, pin), ok = isRight(L, pin);
    results.push({ id: 'eifo-' + L.id, ok, d });
    svg.querySelector('.me-fx').innerHTML = `<path d="M${pin[0]} ${pin[1]} L${L.x} ${L.z}" stroke="#C8321E" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="${pin[0]}" cy="${pin[1]}" r="4" fill="#C8321E" stroke="#fff" stroke-width="1.5"/>${L.zone ? `<rect class="me-true" x="${L.zone[0]}" y="${L.zone[1]}" width="${L.zone[2]}" height="${L.zone[3]}" rx="3" fill="#FFD45A55" stroke="#E08A10" stroke-width="2"/>` : `<circle class="me-true" cx="${L.x}" cy="${L.z}" r="${NEAR}" fill="#FFD45A55" stroke="#E08A10" stroke-width="2"/><circle cx="${L.x}" cy="${L.z}" r="3.5" fill="#E08A10"/>`}<text x="${L.x}" y="${(L.zone ? L.zone[1] : L.z - NEAR) - 3}" text-anchor="middle" font-size="9" class="mm-lab">${esc(L.he)}</text>`;
    /* the names near the answer leave, so its own name is read */
    for (const n of svg.querySelectorAll('.me-names text')) if (Math.abs(+n.getAttribute('x') - L.x) < 75 && Math.abs(+n.getAttribute('y') - L.z) < 26) n.remove();
    if (ok) { sfx('win3'); haptic(30); S.burst(svg); } else { sfx('no'); haptic(15); }
    S.msg(`${ok ? 'נכון!' : 'לא כאן.'} עמדת ${esc(L.he)}. ${d ? `הסימון שלך ${d} אמה משם.` : 'הסימון שלך בתוך השטח.'}${L.zone && !ok ? ' (כל השטח המסומן נחשב נכון.)' : ''}${L.illus ? ' (המקור קובע את הצד, לא את הנקודה: המקום במפה הוא המחשה.)' : ''} <small>${esc(L.src)}</small>`, ok ? 'ok' : 'no');
    acts.innerHTML = ''; acts.appendChild(btn('me-go', li + 1 < locs.length ? 'למקום הבא' : 'סיום', () => next(), { sfx, id: 'me-next' }));
  }
  async function next() {
    if (li + 1 < locs.length) { li++; load(); return; }
    await proof(S.scr, { head: 'איפה עמדת', rows: locs.map((L, i) => ({ ok: results[i].ok, title: L.he, text: results[i].d ? `הסימון שלך: ${results[i].d} אמה משם` : 'הסימון שלך במקום', source: L.src })), go: 'המשך', sfx });
    end({ results });
  }
  load();
  return done;
}
export const EIFO_CSS = `
.me-wrap{position:absolute;inset:0;display:flex;gap:8px;padding:6px}
.me-view{position:relative;flex:1.6;border-radius:14px;overflow:hidden;box-shadow:0 4px 12px #0004;touch-action:none}
.me-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.me-ctl{position:absolute;bottom:8px;inset-inline-start:8px;display:flex;gap:6px}.me-step{min-height:48px;min-width:72px;border-radius:24px;border:0;background:#2E2014cc;color:#FFF4D8;font-weight:900;font-size:15px}
.me-tip{position:absolute;top:6px;left:50%;transform:translateX(-50%);background:#2E2014b0;color:#FFF4D8;font-size:12px;font-weight:800;padding:3px 10px;border-radius:10px;pointer-events:none;white-space:nowrap}
.me-map{flex:1;display:flex;flex-direction:column;gap:6px;min-width:0}
.me-svg{flex:1;min-height:0;width:100%;background:#FFF9EC;border-radius:14px;box-shadow:0 4px 12px #0003;touch-action:none}
.me-acts{display:flex;justify-content:center}.me-go{min-height:52px;padding:0 22px;border-radius:26px;border:0;font-weight:900;font-size:16px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 4px 0 #8A5208}.me-go.off{background:#CFC6B4;color:#6A6050;box-shadow:none}
.me-true{animation:me-p 1s ease-in-out 2}@keyframes me-p{50%{stroke-width:5}}
`;
