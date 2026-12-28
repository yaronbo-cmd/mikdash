/* ── build 139 ── h139/act3d.js — what the four acts of the new stage 01 share (docs/specs/shlav-01-he.md v6 §12.0):
 * the act IN the world (its own things in the world's scene at its station, the director's fixed camera) and, over it, a transparent
 * canvas that draws the controls and takes the fingers.
 *  · two kinds of touch (§12.0): an OBJECT in the world (a wedge, the rope's end, a stone, a post) is touched anywhere on the screen,
 *    the finger that touched it owns it until it lifts; a fixed CONTROL (the compass ring, the sliders) sits in a bottom corner — the
 *    left hand's controls in the left corner, the right hand's in the right one.
 *  · sizes in dp (= CSS px on a phone): every target ≥ 64, snaps ≥ 48; a dragged thing is drawn 72 dp over the finger with its shadow
 *    where it would land; every distance in dp is measured on the screen after the world's projection at the act's fixed angle.
 *  · a slider: touch and pull; the distance from the touch point, 0..160 dp, is 0..100 %, linear.
 *  · the points: the model's events go to the one old system (X.hit: 10 / 20 / 40, the streak; X.bonus), damage (§12.5): light = a
 *    word and no points, medium −20, severe −40 (X.loss: never under zero). The stars, and the full-screen perfect, are the director's.
 *  · no timer: nothing fails from waiting.
 */
import { MATARA, hintAlpha } from '../olam/matara.js';   // ── matara ──
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { crewOf, crew7 } from '../olam/tnu-ezrach.js';   // ── tzevet-6 ──
import { thing } from '../olam/tnu-pic.js';
import { people, pending, mixed } from '../dmuyot/tmuna.js'; import { CAST_B } from '../world/people.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-9 ──
import { works } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { house } from '../olam/tnu-beit.js';   // ── tzevet-5 ──
import { feet, face } from '../olam/tnu-pb.js';   // ── tzevet-5 ──
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (?kelim=0 = as before)
/** the ground as it is SHOWN: the world's floor (X.ground) and the Mount's hill mesh, whichever is higher. (Beyond the old platform's
 *  bounds X.ground answers the valley's terrain, while the hill's own mesh still shows up to ~2.2 amot above it at the SW corner:
 *  stones set on X.ground there sank into the hill.) */
let OFF10 = null;   // ── tzevet-10 ──
export function shownGround(X, x, z) {
  let y = 0; try { y = X.ground(x, z); } catch (e) { y = 0; }
  try { const h = X.stages && X.stages._dbg && X.stages._dbg.hill; if (h && h.heightAt && !(KELIM && ((h.mesh && !h.mesh.visible) || (X.stages._dbg.ST && X.stages._dbg.ST.har && X.stages._dbg.ST.har.status === 'done')))) { const v = h.heightAt(x, z); if (Number.isFinite(v) && v > y) y = v; } } catch (e) { /* */ }
  return y;
}
export const DP = { slider: 160, target: 64, snap: 48, lift: 72, gap: 12 };
const LBL = {
  chip: 'שבב', deviated: 'הסדק סטה', crater: 'מכתש', fork: 'הסדק התפצל', aside: 'הסדק פנה הצידה',
  tear: 'החבל נקרע', fast: 'האבן גלשה מהדרך', drift: 'האבן סטתה אל שפת הדרך', cart: 'האבן גלשה בצומת', ropeEnd: 'סוף החבל: שריטה', roller: 'גליל נשבר', turn: 'האבן הסתובבה', overturn: 'האבן התהפכה', lost: 'האבן נפלה לתהום',
  scratch: 'שריטה', slip: 'הנדבך גלש', overflow: 'העופרת גלשה',
  crack: 'החומה נסדקה', wallCrack: 'המים בכו לרגל החומה: החומה נסדקה',
};
/** build 152 (rule-67 ו3): each minigame's own voice — [a win, a fault] (audio.js h152) */
export const VOICE = { bkia: ['bkiaOk', 'bkiaBad'], hovala: ['hovOk', 'hovBad'], choma: ['chomaOk', 'chomaBad'], miluy: ['miluyOk', 'miluyBad'] };
export const labelOf = (why) => LBL[why] || why || '';
/** ── h144 ── (build 144: a later stage's acts add their own damage words and flaw keys, never replacing these) ── /h144 ── */
export function addLabels(lbl = {}, flaw = {}) { for (const k of Object.keys(lbl)) if (!LBL[k]) LBL[k] = lbl[k]; for (const k of Object.keys(flaw)) if (!FLAW[k]) FLAW[k] = flaw[k]; }
const FLAW = { chip: 'bkia.chip', deviated: 'bkia.deviated', crater: 'bkia.crater', fork: 'bkia.fork', aside: 'bkia.aside', tear: 'hovala.tear', fast: 'hovala.slip', drift: 'hovala.slip', cart: 'hovala.slip', ropeEnd: 'hovala.scratch', roller: 'hovala.roller', turn: 'hovala.turn', overturn: 'hovala.overturn', lost: 'hovala.lost', scratch: 'choma.scratch', slip: 'choma.slip', overflow: 'choma.lead', crack: 'miluy.crack', wallCrack: 'miluy.crack' };

/** an act of the director (h109/director.js) for one minigame. def: {
 *   cam(A) → { eye, aim }            the fixed angle (or A.follow each frame),
 *   build(A)                          its things in the world (A.G),
 *   ready(A)                          once the camera has landed (the screen frame is known),
 *   claim(f, A) → role | null         a new finger: what it takes,
 *   move(f, A) · up(f, A)             its finger moving / lifted,
 *   frame(dt, A) · draw(g, A)         every frame (the model's time; the canvas),
 *   at(A) → { x, y, z }               where its result stands }  */
export function act3d(m, X, def) {
  const HA = {};   // ── matara ── (how long the instruction has been read)
  const T = X.THREE, Mo = X.M, lv = m.lv | 0 || 1;
  const where = (Mo && Mo.st && Mo.st.where) || (Mo && Mo.stationOf ? Mo.stationOf(m.k) : null) || {};
  const A = {
    m, X, T, lv, k: m.k, where, region: where.region || 'sw', station: where.station || null,
    G: new T.Group(), t: 0, landed: false, finished: false, el: null, g: null, W: 0, H: 0, dpr: 1,
    F: new Map(), mats: {}, ev: 0, model: null, hint: '', hintAt: null, pops: [], log: [], sent: false,
  };
  A.G.name = 'h139-act-' + m.k;
  A.mat = (c, o = {}) => { const key = c + JSON.stringify(o); return A.mats[key] || (A.mats[key] = new T.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...o })); };
  A.box = (w, h, d, mat, x = 0, y = 0, z = 0, parent = A.G) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mat); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; parent.add(b); return b; };
  A.cyl = (r, h, mat, parent = A.G, seg = 12) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, seg), mat); c.castShadow = true; parent.add(c); return c; };
  A.ground = (x, z) => shownGround(X, x, z);
  // ── the screen: the world's projection, and back onto a plane ──
  A.scr = (x, y, z) => { if (x && typeof x === 'object') { z = x.z; y = x.y; x = x.x; } const q = X.view.project(x, y, z); return { x: q.x, y: q.y, on: q.on }; };
  const RC = new T.Raycaster(), V2 = new T.Vector2(), PL = new T.Plane(), HIT = new T.Vector3();
  /** the screen point (sx, sy) onto the plane through p with normal n (default: the horizontal plane at height y) */
  A.onPlane = (sx, sy, p, n = [0, 1, 0]) => {
    const r = A.el ? A.el.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    V2.set(((sx - r.left) / r.width) * 2 - 1, -((sy - r.top) / r.height) * 2 + 1);
    RC.setFromCamera(V2, X.camera);
    PL.setFromNormalAndCoplanarPoint(new T.Vector3(...n).normalize(), new T.Vector3(p.x, p.y, p.z));
    return RC.ray.intersectPlane(PL, HIT) ? { x: HIT.x, y: HIT.y, z: HIT.z } : null;
  };
  A.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // the corners (§12.0: the left hand's controls bottom-left, the right hand's bottom-right; mirrored in left-handed mode)
  A.left = () => ({ x: 24 + 80, y: A.H - 24 - 80 });
  A.right = () => ({ x: A.W - 24 - 80, y: A.H - 24 - 80 });
  // ── the points ──
  const GR = { ok: 'ok', good: 'good', gold: 'gold' };
  /** the model's new events → the one score (an event's world point: at(e) or the act's own) */
  A.drain = (model, atOf) => {
    if (!model) return [];
    const out = model.events.slice(A.ev); A.ev = model.events.length;
    for (const e of out) {
      const at = (atOf && atOf(e)) || A.at();
      if (e.k === 'score') { try { X.hit(at, GR[e.grade] || 'ok', { text: '', craft: 'בונים', lift: 1.2, dust: A.dustScale }); } catch (er) { /* */ } if (e.grade === 'gold') { try { X.quick(at, 'מדויק!'); } catch (er) { /* */ } } if (e.grade === 'gold' || e.grade === 'good') A.snd(VOICE[A.k] ? VOICE[A.k][0] : 'good'); }
      else if (e.k === 'damage') A.damage(e.level, e.why, at);
    }
    return out;
  };
  A.damage = (level, why, at) => {
    const label = labelOf(why);
    try { if (Mo && Mo.flaw) Mo.flaw(FLAW[why] || why, { at }); } catch (e) { /* */ }
    if (level === 'medium') { try { X.loss(20, at, label); } catch (e) { /* */ } }
    else if (level === 'severe') { try { X.loss(40, at, label); } catch (e) { /* */ } }
    else { try { X.word(at, label); } catch (e) { /* */ } }
    A.snd(VOICE[A.k] ? VOICE[A.k][1] : 'crack');   // (build 152, rule-67 ו3: each minigame's own voice for a fault)
    try { X.shake(0.18, level === 'light' ? 0.15 : 0.35); } catch (e) { /* */ }
  };
  A.at = () => { try { const p = def.at && def.at(A); if (p) return p; } catch (e) { /* */ } const s = A.stand || { x: 0, z: 0 }; return { x: s.x, y: A.ground(s.x, s.z) + 2, z: s.z }; };
  A.say = (text, ms = 0) => { try { X.line(text || '', ms); } catch (e) { /* */ } };
  A.snd = (name) => { try { X.play(name); } catch (e) { /* */ } };
  A.buzz = (ms) => { try { X.haptic && X.haptic(ms); } catch (e) { /* */ } };
  /** the act's end: its result to the director (the stars are the model's, §12.0: 3 = no medium or severe damage and ≥ 80 %) */
  A.finish = (r, out = {}) => {
    if (A.finished) return; A.finished = true;
    const at = A.at();
    setTimeout(() => { try { X.end({ stars: r.stars, q: r.share, pts: r.pts, perfect: !!r.perfect, lost: !!r.lost, at, out, flags: { dmg: r.dmg } }); } catch (e) { console.error('[h139] end', e && e.message); } }, 900);
  };
  // ── the canvas ──
  function fit() { if (!A.el) return; A.W = innerWidth; A.H = innerHeight; A.dpr = Math.min(2, devicePixelRatio || 1); A.el.width = Math.round(A.W * A.dpr); A.el.height = Math.round(A.H * A.dpr); }
  const fingerOf = (e) => ({ id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: A.t, role: null, button: e.button, data: null });
  function dn(e) {
    if (!A.landed || A.finished) return;
    const f = fingerOf(e); let role = null;
    try { role = def.claim ? def.claim(f, A) : null; } catch (er) { console.error('[h139] claim', er && er.message); }
    if (!role) return;
    f.role = role; A.F.set(e.pointerId, f); e.preventDefault(); e.stopPropagation();
    try { A.el.setPointerCapture(e.pointerId); } catch (er) { /* */ }
  }
  function mv(e) { const f = A.F.get(e.pointerId); if (!f) return; f.x = e.clientX; f.y = e.clientY; e.preventDefault(); try { def.move && def.move(f, A); } catch (er) { console.error('[h139] move', er && er.message); } }
  function up(e) { const f = A.F.get(e.pointerId); if (!f) return; A.F.delete(e.pointerId); f.x = e.clientX; f.y = e.clientY; try { def.up && def.up(f, A); } catch (er) { console.error('[h139] up', er && er.message); } }
  A.has = (role) => { for (const f of A.F.values()) if (f.role === role) return f; return null; };
  // ── the drawing kit (dp) ──
  const g0 = () => A.g;
  A.font = (px, w = 800) => `${w} ${px}px Heebo, system-ui, sans-serif`;
  A.text = (s, x, y, o = {}) => { if (TNUOT && typeof s === 'string' && s.length < 6 && thing(A, s, x, y, o.px || 16, o.c)) return;   /* ── tzevet-10 ── (what is held is the thing itself) */
    if (!o.raw && people(A, s, x, y, o.px || 16, (t, tx, ty) => A.text(t, tx, ty, { ...o, raw: true }))) return; if (!o.raw && mixed(A, s, x, y, o.px || 16, o, (t, tx, ty) => A.text(t, tx, ty, { ...o, align: 'center', raw: true }))) return; const g = g0();   /* ── tzevet-9 ── (a person is a person, not a face emoji) */
    g.save(); g.font = A.font(o.px || 16, o.w || 800); g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; if (o.stroke !== false) { g.lineWidth = 4; g.strokeStyle = o.sc || 'rgba(20,12,4,.75)'; g.strokeText(s, x, y); } g.fillStyle = o.c || '#FFF6E0'; g.fillText(s, x, y); g.restore(); };
  A.disc = (x, y, r, fill, line, lw = 3) => { const g = g0(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.lineWidth = lw; g.strokeStyle = line; g.stroke(); } };
  A.rr = (x, y, w, h, r, fill, line, lw = 2) => { const g = g0(); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.lineWidth = lw; g.strokeStyle = line; g.stroke(); } };
  A.seg = (a, b, c, w = 3, dash = null) => { const g = g0(); g.save(); g.beginPath(); if (dash) g.setLineDash(dash); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); g.restore(); };
  /** a vertical slider's track at the right corner: k 0..1 (pulled down from the touch), band { lo, hi } fractions */
  A.vslider = (cx, top, k, o = {}) => {
    const h = DP.slider, w = 22;
    A.rr(cx - w / 2 - 6, top - 10, w + 12, h + 20, 14, 'rgba(30,20,10,.55)', 'rgba(255,235,190,.5)', 2);
    if (o.band) { const y0 = top + o.band.lo * h, y1 = top + o.band.hi * h; A.rr(cx - w / 2, y0, w, Math.max(4, y1 - y0), 5, o.bandC || 'rgba(255,210,90,.75)'); }
    if (o.marks) for (const [p, c] of o.marks) A.seg({ x: cx - w / 2 - 4, y: top + p * h }, { x: cx + w / 2 + 4, y: top + p * h }, c, 2);
    A.rr(cx - w / 2, top, w, k * h, 6, o.fill || 'rgba(255,246,224,.35)');
    A.disc(cx, top + k * h, 16, o.knob || '#FFF0C8', 'rgba(60,40,10,.8)', 3);
    if (o.label) A.text(o.label, cx, top + h + 26, { px: 14 });
    if (o.icon) A.text(o.icon, cx, top - 26, { px: 20, stroke: false });
  };
  A.hslider = (left, cy, k, o = {}) => {
    const w = DP.slider, h = 22;
    A.rr(left - 10, cy - h / 2 - 6, w + 20, h + 12, 14, 'rgba(30,20,10,.55)', 'rgba(255,235,190,.5)', 2);
    if (o.target != null) { const x = left + o.target * w; A.rr(x - 5, cy - h / 2 - 8, 10, h + 16, 4, 'rgba(255,210,90,.95)'); }
    A.disc(left + k * w, cy, 16, o.knob || '#FFF0C8', 'rgba(60,40,10,.8)', 3);
    if (o.label) A.text(o.label, left + w / 2, cy + 30, { px: 14 });
  };
  A.button = (x, y, r, icon, o = {}) => {
    A.disc(x, y, r, o.fill || 'rgba(30,20,10,.6)', o.line || 'rgba(255,235,190,.85)', o.lw || 3);
    if (icon) A.text(icon, x, y + 1, { px: o.px || 26, stroke: false, c: o.c || '#FFF' });
    if (o.label) A.text(o.label, x, y + r + 14, { px: 13 });
    if (o.badge != null) { A.disc(x + r * 0.72, y - r * 0.72, 12, '#C08A1A', '#FFF', 2); A.text(String(o.badge), x + r * 0.72, y - r * 0.72 + 1, { px: 13, stroke: false }); }
  };
  A.hand = (x, y) => { const k = Math.sin(A.t * 5) * 8; A.text('👆', x, y + 26 + k, { px: 34, stroke: false }); };
  A.pop = (x, y, s, c = '#FFE9A0') => { if (TNUOT && A.pops.some((p) => p.s === s && p.t < 1)) return; if (TNUOT) for (let i = 0; i < 4 && A.pops.some((p) => p.t < 1 && Math.abs(p.x - x) < 260 && Math.abs(p.y - y) < 26); i++) y += 30; A.pops.push({ x, y, s, c, t: 0 }); };   // ── tzevet-9 ── (two lines were written one over the other)
  function popsDraw(dt) { for (let i = A.pops.length - 1; i >= 0; i--) { const p = A.pops[i]; p.t += dt; if (p.t > 1.4) { A.pops.splice(i, 1); continue; } const g = g0(); g.save(); g.globalAlpha = Math.max(0, 1 - p.t / 1.4); A.text(p.s, p.x, Math.max(p.y - p.t * 40, Math.min(p.y, 158)), { px: 20, c: p.c }); g.restore(); } }
  // ── the act ──
  let hs = null;   // ── tzevet-5 ── (tnu-beit.js)
  function begin() {
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h139-act';
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:55;display:block;background:transparent;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); A.el = cv; A.g = cv.getContext('2d'); fit(); addEventListener('resize', fit);
    cv.addEventListener('pointerdown', dn); cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    try { X.props.root.add(A.G); } catch (e) { X.scene.add(A.G); }
    A.kind7 = m.k;   // ── tzevet-7 ──
    try { hs = house(X, m.k); if (hs) hs.begin(); } catch (e) { hs = null; }   // ── tzevet-5 ── (the House's own vessels answer)
    try { def.build && def.build(A); } catch (e) { console.error('[h139] build', m.id, e && e.message, e && e.stack && e.stack.split('\n')[1]); }
    A.kohen8 = !!def.kohen;
    try { crewOf(A, m); } catch (e) { console.warn('[crew7]', m.id, e && e.message); }   // ── tzevet-6 ── (somebody is at every work)
    try { face(A, def.at ? def.at(A) : null); feet(A); } catch (e) { /* */ }   // ── tzevet-5 ── (Phase B's men on their floor, turned to their work)
    const c = def.cam ? def.cam(A) : null;
    if (c) { try { X.shot(c.eye, c.aim, c.t || 1.0); } catch (e) { /* */ } }   // ── slice1 ── (c.t: an act's own ease from the walking view) ── /slice1 ──
    if (!def.kohen) { try { X.kohen(false); } catch (e) { /* */ } }   // ── slice1 ── (def.kohen: the act keeps the player's kohen in its picture, working) ── /slice1 ──
    try { X.polarUp(true); } catch (e) { /* */ }
    A.say('');
  }
  let errT = -9;
  function update(dt) {
    A.t += dt;
    if (def.tick) { try { def.tick(dt, A); } catch (e) { /* */ } }   // ── slice1 ── (an act's every frame, landed or not: the lens eased with the shot) ── /slice1 ──
    // ── tzevet-10 ── (while the camera comes in, the act's first picture is drawn out of sight, so that its people are ready when it opens: a pole hung in the air until its men appeared)
    const pre = OR && !!CAST_B[m.k]; if (pre && !A.landed && def.draw && A.g && A.t - (A.pre10 || -1) > 0.15) { A.pre10 = A.t; const g0 = A.g; if (!OFF10) { const c = document.createElement('canvas'); c.width = c.height = 8; OFF10 = c.getContext('2d'); } A.g = OFF10; OFF10.save(); try { def.draw(OFF10, A); } catch (e) { /* */ } OFF10.restore(); A.g = g0; }
    if (!A.landed && A.t > 1.05 && (!pre || A.t > 2.8 || !pending())) { A.landed = true; try { def.ready && def.ready(A); } catch (e) { console.error('[h139] ready', m.id, e && e.message, e && e.stack && e.stack.split('\n')[1]); } }
    try { if (A.landed && def.frame) { const k = Math.max(1, Math.min(20, globalThis.__H139_FF | 0)); for (let i = 0; i < k && !A.finished; i++) def.frame(Math.min(0.1, dt), A); } }   /* __H139_FF: the probes' fast-forward (slow headless frames) */ catch (e) { if (A.t - errT > 4) { errT = A.t; console.error('[h139] frame', m.id, e && e.message, e && e.stack && e.stack.split('\n')[1]); } }
    try { works(A, dt); crew7(A, dt); } catch (e) { /* */ }   // ── tzevet-7 ──
    try { feet(A); if (hs) hs.frame(A.model); } catch (e) { /* */ }   // ── tzevet-5 ──
    const g = A.g; if (!g) return;
    if (A.el.width !== Math.round(innerWidth * A.dpr)) fit();
    g.setTransform(A.dpr, 0, 0, A.dpr, 0, 0); g.clearRect(0, 0, A.W, A.H);
    if (!A.landed) return;
    try { def.draw && def.draw(g, A); } catch (e) { if (A.t - errT > 4) { errT = A.t; console.error('[h139] draw', m.id, e && e.message, e && e.stack && e.stack.split('\n')[1]); } }
    const ha = A.hint ? hintAlpha(HA, A.hint) : 0;   // ── matara ── (seen only as long as it is read; back after 6 s without a touch)
    if (ha > 0) { g.globalAlpha = ha; const w = Math.min(A.W - 40, A.hintW || 520), hy = A.hintY != null ? A.hintY : MATARA ? 58 : 96; A.rr(A.W / 2 - w / 2, hy, w, 38, 19, 'rgba(25,16,6,.66)'); let px = 16; try { const g = A.g; g.save(); g.font = A.font(16); const tw = g.measureText(A.hint).width; g.restore(); if (tw > w - 28) px = Math.max(11, Math.floor(16 * (w - 28) / tw)); } catch (e) { /* */ } A.text(A.hint, A.W / 2, hy + 19, { px, stroke: false });  g.globalAlpha = 1; }   /* a long hint shrinks to its bar (build 165) */   /* A.hintY / A.hintW: an act may move the hint off its play area (build 165) */
    popsDraw(Math.min(0.05, dt));
  }
  function end() {
    A.finished = true;
    try { if (hs) hs.end(); hs = null; } catch (e) { /* */ }   // ── tzevet-5 ──
    try { def.dispose && def.dispose(A); } catch (e) { /* */ }
    try { A.G.parent && A.G.parent.remove(A.G); A.G.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } catch (e) { /* */ }
    for (const k of Object.keys(A.mats)) { try { A.mats[k].dispose(); } catch (e) { /* */ } }
    try { removeEventListener('resize', fit); A.el && A.el.remove(); } catch (e) { /* */ }
    try { X.kohen(true); } catch (e) { /* */ }
  }
  return {
    close: true, kohenWorks: !!def.kohenWorks,   // ── slice1 ── (def.kohenWorks: his hands do the work: the figures gate moves him whole into the frame) ── /slice1 ──
    begin, update, end,
    down() {}, move() {}, up() {}, cancel() {},
    wants: () => false, holds: () => A.F.size > 0,
    at: () => A.at(),
    dbg: () => { try { return { id: m.id, lv, region: A.region, landed: A.landed, finished: A.finished, ...(def.dbg ? def.dbg(A) : {}) }; } catch (e) { return { id: m.id, err: e.message }; } },
    probe: () => A,
  };
}
/** a low-poly boulder: an icosahedron pushed in and out by a seed (no randomness at run time beyond the seed) */
export function boulderGeo(T, r, seed = 1, sy = 0.6) {
  // ── prusa1 ── (ירון: "הסלע כדור מצולע מכוער") a limestone outcrop: a finer mesh, a smooth bulge (3 octaves of value noise), flat
  //  bedding ledges across it (the Mount's meleke lies in beds), a flat top and a flat seat, light/dark tones in its vertex colours.
  //  Same size band as before (0.82–1.12 r), so every act that reads the rock's top is unchanged. ?boulder=old = the old ball. ── /prusa1 ──
  try { if (new URLSearchParams(location.search).get('boulder') !== 'old') return boulderGeo2(T, r, seed, sy); } catch (e) { /* */ }
  const geo = new T.IcosahedronGeometry(r, 1); const p = geo.attributes.position; let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const seen = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    let k = seen.get(key); if (k == null) { k = 0.82 + rnd() * 0.3; seen.set(key, k); }
    p.setXYZ(i, p.getX(i) * k, Math.max(-r * 0.15, p.getY(i)) * k * sy, p.getZ(i) * k * 1.05);
  }
  geo.computeVertexNormals(); return geo;
}
function boulderGeo2(T, r, seed, sy) {
  const geo = new T.IcosahedronGeometry(r, 4), p = geo.attributes.position, n = p.count, col = new Float32Array(n * 3);
  const h3 = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + seed * 19.3) * 43758.5453; return v - Math.floor(v); };
  const sm = (t) => t * t * (3 - 2 * t);
  const vn = (x, y, z) => { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi); let o = 0;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) o += h3(xi + a, yi + b, zi + c) * (a ? xf : 1 - xf) * (b ? yf : 1 - yf) * (c ? zf : 1 - zf); return o; };
  const bed = r * 0.32;
  for (let i = 0; i < n; i++) {
    const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r;
    const nz = vn(x * 1.6 + 3, y * 1.6, z * 1.6) * 0.6 + vn(x * 3.4, y * 3.4 + 7, z * 3.4) * 0.28 + vn(x * 7, y * 7, z * 7 + 2) * 0.12;
    const k = 0.82 + nz * 0.3;
    let X = x * r * k, Y = Math.max(-0.15, y) * r * k * sy, Z = z * r * k * 1.05;
    // bedding: each bed's outer face pulled in a little near its lower edge (a ledge under every bed)
    const f = ((Y / bed) % 1 + 1) % 1, inset = f < 0.18 ? 0.93 + 0.07 * (f / 0.18) : 1;
    X *= inset; Z *= inset;
    if (Y > r * sy * 0.78) Y = r * sy * 0.78 + (Y - r * sy * 0.78) * 0.25;   // (a flat top: men stand and work on it)
    p.setXYZ(i, X, Y, Z);
    const t = 0.86 + vn(x * 5 + 9, y * 9, z * 5) * 0.2 - (f < 0.18 ? 0.08 : 0) - (Y < r * 0.05 ? 0.06 : 0);
    col[i * 3] = t; col[i * 3 + 1] = t * 0.97; col[i * 3 + 2] = t * 0.9;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  // (the icosahedron is unindexed: its normals came out per face, a faceted ball. Averaged over the corners that share a place: smooth)
  { const N = geo.attributes.normal, acc = new Map(), key = (i) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    for (let i = 0; i < n; i++) { const k = key(i); const a = acc.get(k) || [0, 0, 0]; a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); acc.set(k, a); }
    for (let i = 0; i < n; i++) { const a = acc.get(key(i)), l = Math.hypot(a[0], a[1], a[2]) || 1; N.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } N.needsUpdate = true; }
  geo.userData.vcol = true; return geo;
}
