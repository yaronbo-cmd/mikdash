/* ── build 146 ── h146/act-menof.js — minigame 1 "מורידים את הענק" in the world (spec v5 §3.1; the rules: m-menof.js), and the crane kit
 * the other acts lower their stones with (the lintel, the ascent stones, the corner stones, the closing stone, the rain's re-seat).
 *  · WHAT IS SEEN: the camera close to the hanging stone, at the seat's height, looking along the wall's line: the seat with its gold mark,
 *    the joints, the stone's shadow on the seat — the only height gauge. The crane's frame over the wall, the kohen in its treadwheel.
 *  · LEFT (bottom-left, the guide handle): drag sideways from where the finger lands: within 64 dp the hook follows (1 dp = 0.5 cm),
 *    beyond it the arm drives on; let go and the hook stays.  RIGHT (bottom-right, the winch rope): drag down = lower (faster the
 *    further), up = raise; let go = the pawl falls, the stone hangs.
 *  · every end of the swing flashes the shadow's rim gold for 300 ms; a beat in the window sparks on the handle (gold / white).
 *  · a stone seated: a small shake, dust, the heavy sound, a short gold wave along its joint, and its third of the stretch turns to stone
 *    (world2.js); the rope rises by itself with its empty loops, the gold mark moves a third up, the camera with it. */
import { slice1On } from '../h165/slice1-bkia.js';   // ── prusa2 ──
import { makeCrew } from './slice2.js';
const TNU = (() => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } })();   // ── prusa2 ── יואב and the crew beside the child (?slice1=0: as 146) ── /prusa2 ──
import { makeMenof, MENOF } from './m-menof.js';
import { act3d, DP } from '../h139/act3d.js';
import { makeCrane, VS } from './crane3d.js';
import { mainFrame, keyStones, TH } from './geom2.js';
import { setLive, wave } from './world2.js';
import { TITLES, placeName, GIANT } from './site2.js';
import { hebrew } from './kit2.js';
import { kliMesh, kelimOn } from '../dmuyot/kelim.js';   // ── m168g ── the real site equipment beside the crane
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (tools and machines, 01-kelim.md; ?kelim=0 = as before)

/** the crane kit: stones [{ along, y, L, h, D, out }] on frame F lowered one by one with the pendulum model. o: { lv, from, gap, gapAt,
 *  swing, firstB (the arrow), onSeat(i, rec), onDone(), neighbours: [{ along, y, L, h }] (drawn), heapAlong, cam: (i) → { eye, aim } } */
export function craneKit(A, F, stones, o = {}) {
  const X = A.X, T = A.T, before = new Set(A.G.children);
  const M = makeMenof({ lv: o.lv || 1, n: stones.length, from: o.from, gap: o.gap, gapAt: o.gapAt, swing: o.swing, firstB: o.firstB, T: o.T });
  const K = { M, i: -1, stone: null, shadow: null, mark: null, crane: null, flash: 0, spark: null, ev: 0, done: false, landT: 0 };
  const mat = A.mat('#C9B58C', { flatShading: true, emissive: '#3A2A10', emissiveIntensity: 0.12 }), face = A.mat('#F3E2BC', { flatShading: true, emissive: '#3A2A10', emissiveIntensity: 0.12 }), boss = A.mat('#CBBE9F', { flatShading: true });
  K.crane = makeCrane(A, F, { along: stones[0].along, top: o.top || 52 });
  // ── m168g ── (ירון 15.12, card: "ציוד אמיתי לצד המשחקון") the Meshy site equipment stands on the Mount outside the wall being built, at the left of the act camera's view, clear of the seat and the stone (measured on #menof1: the crane ≈ 85 amot off), beside the game's crane, whose
  // frame, trolley and treadwheel stay the mechanic: the treadwheel crane 74 working a second stretch, the lifting tripod 77 and the
  // capstan 78 by the stone heap. They are in the act's own group, so they leave with the act (rule 69). ?kelim=0 = none.
  if (kelimOn()) try {
    const a0 = stones[0].along;
    for (const [id, along, out, h, yaw] of [['74-manof-galgal-v4', a0 + 38, 61, 22, 0.5], ['77-chatzuvat-harama-v3', a0 + 25, 35, 11, 0.3], ['78-kanenet-v3', a0 + 29, 33, 3.2, 1.1]]) {
      const p = F.at(along, out, 0), g = kliMesh(id, { h, yaw: F.yaw + yaw }); g.position.set(p.x, A.ground(p.x, p.z), p.z); A.G.add(g);
    }
  } catch (e) { /* (no equipment) */ }
  // ── /m168g ──
  // the hanging stone (with its two bosses and the rope's loops on them)
  function stoneMesh(s) { const g = new T.Group(); const b = A.box(s.L, s.h, s.D || TH, mat, 0, 0, 0, g); void b; if (s.L > 2.5 && s.h > 2.5) A.box(s.L - 1.6, s.h - 1.6, (s.D || TH) + 0.5, face, 0, 0, 0, g);   /* ── tnufa ── the drafted margin: the boss face proud of a darker frame */ if (s.bosses !== false) for (const side of [-1, 1]) A.box(1.3, 0.9, 0.7, boss, 0, s.h / 2 - 0.45, side * ((s.D || TH) / 2 + 0.35), g); A.G.add(g); g.rotation.y = F.yaw; return g; }
  K.shadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#1A120A', transparent: true, opacity: 0.4, depthWrite: false })); K.shadow.rotation.x = -Math.PI / 2; A.G.add(K.shadow);
  K.rim = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0, depthWrite: false })); K.rim.rotation.x = -Math.PI / 2; A.G.add(K.rim);
  K.mark = new T.Group(); A.G.add(K.mark);
  const gold = A.mat('#FFD24A', { emissive: '#B07A00', emissiveIntensity: 0.7 });
  for (const s of o.neighbours || []) { const n = A.box(s.L, s.h, s.D || TH, A.mat('#E2D6BA', { flatShading: true })); const p = F.at(s.along, 0, s.y + s.h / 2); n.position.set(p.x, p.y, p.z); n.rotation.y = F.yaw; }
  const heapAlong = (s) => s.along + MENOF.heap * VS;
  function begin(i) {
    K.i = i; const s = stones[i]; if (K.stone) A.G.remove(K.stone); K.stone = stoneMesh(s);
    // the gold mark on the seat: a frame the stone's size (its edges ±1 cm: the 40's band)
    while (K.mark.children.length) K.mark.remove(K.mark.children[0]);
    const tol = MENOF.dev.gold * VS;
    for (const e of [-1, 1]) { const b = A.box(0.08 + tol, 0.05, (s.D || TH) + 0.2, gold, 0, 0, 0, K.mark); const p = F.at(s.along + e * s.L / 2, 0, s.y + 0.03); b.position.set(p.x, p.y, p.z); b.rotation.y = F.yaw; }
    { const b = A.box(s.L, 0.04, 0.1, gold, 0, 0, 0, K.mark); const p = F.at(s.along, -(s.D || TH) / 2 - 0.05, s.y + 0.03); b.position.set(p.x, p.y, p.z); b.rotation.y = F.yaw; }
    if (o.cam) { const c = o.cam(i); try { X.shot(c.eye, c.aim, 0.9); } catch (e) { /* */ } }
  }
  K.alongNow = () => { const s = stones[K.i]; if (M.phase === 'fetch') return heapAlong(s) + (M.hook - MENOF.heap) * VS * 0 + (M.hook - MENOF.heap) * VS; return s.along + M.x * VS; };
  K.place = () => {
    const s = stones[K.i]; if (!s) return;
    const fetch = M.phase === 'fetch';
    let along = fetch ? heapAlong(s) : s.along + M.x * VS, y = fetch ? A.ground(F.at(heapAlong(s), -3).x, F.at(heapAlong(s), -3).z) : s.y + M.h;
    if (M.phase === 'carry' && K.liftT < 1) { K.liftT = Math.min(1, (K.liftT || 0) + 0.02); const y0 = A.ground(F.at(heapAlong(s), -3).x, F.at(heapAlong(s), -3).z); y = y0 + (y - y0) * K.liftT; }
    const out = fetch ? -3 : 0, p = F.at(along, out, y + s.h / 2);
    K.stone.position.set(p.x, p.y, p.z);
    const hookAlong = s.along + (fetch ? (M.hook - MENOF.heap) * VS + MENOF.heap * VS : M.hook * VS);
    K.crane.set(hookAlong, y + s.h, out);
    // the swing's tilt (the rope from the hook to the stone), small
    K.stone.rotation.set(0, F.yaw, 0);
    // the shadow on the seat: sharper and darker as it comes down (the only height gauge)
    const sp = F.at(along, 0, s.y + 0.06), hgt = Math.max(0, M.h);
    K.shadow.position.set(sp.x, sp.y, sp.z); K.shadow.rotation.z = -F.yaw; K.shadow.scale.set(s.L + hgt * 0.5, (s.D || TH) + hgt * 0.5, 1);
    K.shadow.material.opacity = fetch ? 0 : Math.max(0.12, 0.62 - hgt * 0.1);
    K.rim.position.set(sp.x, sp.y + 0.01, sp.z); K.rim.rotation.z = -F.yaw; K.rim.scale.set(s.L + hgt * 0.5 + 0.5, (s.D || TH) + hgt * 0.5 + 0.5, 1); K.rim.material.opacity = K.flash > 0 ? 0.55 * (K.flash / 0.3) : 0;
  };
  K.claim = (f) => { if (K.done) return null; return f.x < A.W * 0.5 ? 'handle' : 'rope'; };
  K.move = (f) => { if (f.role === 'handle') M.handle(f.x - f.x0); if (f.role === 'rope') M.rope(f.y - f.y0); };
  K.up = (f) => { if (f.role === 'handle') M.handle(null); if (f.role === 'rope') { M.rope(null); A.snd('ui'); } };
  K.frame = (dt) => {
    if (K.done) return;
    const was = M.h; M.step(dt); K.crane.spin(M.h - was); K.flash = Math.max(0, K.flash - dt);
    if (M.i !== K.i && !M.done) begin(M.i);
    for (; K.ev < M.events.length; K.ev++) {
      const e = M.events[K.ev];
      if (e.k === 'end') K.flash = 0.3;
      if (e.k === 'beat') { K.spark = { t: 0, gold: e.grade === 'gold' }; K.ghost = { t: 0, gold: e.grade === 'gold', sw: M.swing() }; A.snd(e.grade === 'gold' ? 'chime' : 'ui'); A.buzz(e.grade === 'gold' ? 18 : 8); }
      if (e.k === 'lift') { K.liftT = 0; A.snd('rope'); A.hint = 'האבן התרוממה. הביאו אותה אל המושב, ובקצה התנודה: פעימה'; }
      if (e.k === 'land') {
        const s = stones[e.i], p = F.at(s.along, 0, s.y);
        try { X.dust(p.x, p.y + 0.3, p.z, 14, 4); } catch (er) { /* */ } try { X.shake(0.14, 0.25); } catch (er) { /* */ } A.snd('thud'); A.buzz(30);
        wave(X, F, s.along, s.y + 0.1, s.L + 1.5);
        if (o.onSeat) o.onSeat(e.i, e);
      }
      if (e.k === 'brake') { /* the pawl's click: the rope's up() */ }
      if (e.k === 'damage' && e.why === 'rub') {   // rule-67 fix: the rub shows its side — sparks and dust at the corner that touched
        const s = stones[e.i], side = M.x >= 0 ? 1 : -1, p = F.at(s.along + side * (s.L / 2), 0, s.y + M.h + 0.4);
        try { X.sparks(p.x, p.y, p.z, 14); X.dust(p.x, p.y, p.z, 10, 3); X.shake(0.1, 0.2); } catch (er) { /* */ } A.snd('grind');
      }
    }
    if (M.done && !K.done) { K.done = true; if (K.stone) K.stone.visible = false; K.shadow.visible = K.rim.visible = false; if (o.onDone) o.onDone(); return; }
    if (M.phase === 'rise') { if (K.stone) K.stone.visible = false; K.shadow.material.opacity = 0; K.crane.set(stones[K.i].along + M.hook * VS, stones[K.i].y + 4 + (1.5 - M.rising) * 2); return; }
    if (K.stone) K.stone.visible = true;
    K.place();
  };
  K.draw = () => {
    const L = A.left(), R = A.right(), dx = M.dx;
    // the guide handle: its track (160 dp), the position zone (±64) and the drive zones beyond
    A.rr(L.x - 92, L.y - 16, 184, 32, 14, 'rgba(30,20,10,.55)', 'rgba(255,235,190,.5)', 2);
    A.rr(L.x - 64, L.y - 5, 128, 10, 5, 'rgba(255,246,224,.25)');
    for (const e of [-1, 1]) A.rr(L.x + e * 72 - 8, L.y - 5, 16, 10, 5, 'rgba(255,190,90,.45)');
    const kx = L.x + Math.max(-80, Math.min(80, dx)), drive = Math.abs(dx) > MENOF.posDp;
    // rule-67 fix: the step between aiming and driving is felt — the knob turns amber, a short buzz on crossing, the arm's arrow shows
    if (drive !== !!K.driving) { K.driving = drive; if (drive) A.buzz(12); }
    A.disc(kx, L.y, drive ? 23 : 20, drive ? '#FFB347' : '#FFF0C8', 'rgba(60,40,10,.8)', 3); A.text(drive ? (dx > 0 ? '⇒' : '⇐') : '⇆', kx, L.y + 1, { px: 18, stroke: false, c: '#5A3A10' });
    if (drive && !K.driveSeen) K.driveSeen = A.t; if (drive && A.t - K.driveSeen < 2.5) A.text('הזרוע נוסעת', L.x, L.y - 30, { px: 12, c: '#FFD08A' });   // (round 2: the word only the first time)
    // rule-67 fix (copied from crane simulators): a beat shows at once what it did to the swing — a ghost of the shadow's rim at the
    // swing before the beat shrinks onto the swing after it
    if (K.ghost && K.shadow.visible) { K.ghost.t += 1 / 60; const g = K.ghost, sp = A.scr(K.shadow.position), p1 = A.scr(K.shadow.position.x + VS * g.sw, K.shadow.position.y, K.shadow.position.z);
      const r0 = Math.max(14, Math.hypot(p1.x - sp.x, p1.y - sp.y) + 14), r1 = Math.max(10, r0 * Math.min(1, M.swing() / Math.max(1, g.sw)));
      const k = Math.min(1, g.t / 0.5), c = g.gold ? '255,210,74' : '255,255,255';
      if (sp.on !== false) { A.disc(sp.x, sp.y, r0, null, 'rgba(' + c + ',' + (0.6 * (1 - g.t / 0.7)).toFixed(2) + ')', 2); A.disc(sp.x, sp.y, r0 + (r1 - r0) * k, null, 'rgba(' + c + ',' + Math.max(0.15, 1 - g.t / 0.7).toFixed(2) + ')', 4); }   // (round 2: the swing before, thin, and the swing after, thick, side by side)
      if (g.t > 0.7) K.ghost = null; }
    A.text('ידית ההכוונה', L.x, L.y + 34, { px: 13 });
    if (K.spark) { K.spark.t += 1 / 60; const k = K.spark.t; for (let j = 0; j < 10; j++) { const a = j / 10 * 6.283, r = 10 + k * 70; A.disc(kx + Math.cos(a) * r, L.y + Math.sin(a) * r, 4 * (1 - k), K.spark.gold ? '#FFD24A' : '#FFFFFF'); } if (k > 0.6) K.spark = null; }
    // level B's first visit: the arrow the model computes (direction and size of the next beat)
    if (o.firstB && M.lv >= 2 && M.phase === 'carry') { const id = M.ideal() / MENOF.cmPerDp; if (Math.abs(id) > 4) { const a = { x: kx, y: L.y - 34 }, b = { x: kx + Math.max(-80, Math.min(80, id)), y: L.y - 34 }; A.seg(a, b, 'rgba(255,233,160,.8)', 4); A.text(id > 0 ? '▶' : '◀', b.x, b.y, { px: 16, stroke: false, c: '#FFE9A0' }); } }
    // the winch rope: pull down from where the finger lands
    const rf = A.has('rope'), k = rf ? Math.max(-1, Math.min(1, (rf.y - rf.y0) / DP.slider)) : 0;
    A.rr(R.x - 20, R.y - 110, 40, 220, 14, 'rgba(30,20,10,.55)', 'rgba(255,235,190,.5)', 2);
    A.seg({ x: R.x, y: R.y - 104 }, { x: R.x, y: R.y + 104 }, '#C9A86A', 5);
    A.disc(R.x, R.y + k * 90, 17, '#FFF0C8', 'rgba(60,40,10,.8)', 3);
    A.text('⬇', R.x, R.y + 92, { px: 14, stroke: false }); A.text('⬆', R.x, R.y - 92, { px: 14, stroke: false });
    A.text('חבל הכננת', R.x, R.y + 124, { px: 13 });
    if (!rf && M.phase !== 'rise') A.text('🔒', R.x + 30, R.y, { px: 15, stroke: false });
  };
  /** the kit's things out of the act's group (the next stone's kit builds its own) */
  K.dispose = () => { for (const c of [...A.G.children]) if (!before.has(c)) A.G.remove(c); };
  begin(0);
  return K;
}

/** the crane's camera (§3.1): at the seat's height, back along the wall's line and a little into the court; the seat low in the frame,
 *  the hanging stone over it, both clear of the top bar */
export function menofCam(F, s, dir = 1, back = 17) { const hi = back > 17, e = F.at(s.along - back * dir, -11, s.y + (hi ? 3 : 2.6)), t = F.at(s.along - (hi ? -1 : 1.8) * dir, 0, s.y + (hi ? 3.4 : 2.7)); return { eye: [e.x, e.y, e.z], aim: [t.x, t.y, t.z] }; }
/** level A: along the wall; B: wider, the heap in the frame; C: from the court nearly square to the wall — the neighbours on the course
 *  stood between a camera along the line and the stone, and the gap between two stones is read from the front */
function camFor(lv, F, s) {
  if (lv >= 3) { const e = F.at(s.along - 8, -26, s.y + 5.5), t = F.at(s.along + 2, 0, s.y + 2.6); return { eye: [e.x, e.y, e.z], aim: [t.x, t.y, t.z] }; }
  return lv >= 2 ? menofCam(F, { along: s.along + 5, y: s.y }, 1, 26) : menofCam(F, s);
}
export const MENOF_ACT = {
  icon: '🏗', title: TITLES.menof,
  walkLine: (m) => `${TITLES.menof} · ${placeName(m.place)}`,
  stand(m) { const F = mainFrame(m.place); if (!F) return null; const p = F.at(-10, -12); return { x: p.x, z: p.z, face: [F.c.x, F.c.z] }; },
  prepare() {},
  make(m, X) {
    let K = null, F = null, C = null, seated = 0, satN = 0; const place = m.place, lv = m.lv | 0 || 1, giant = GIANT.includes(place);
    const st = X.M.st, firstB = lv === 2 && !(st.atB && st.atB.menof) && !st.arrowSeen;
    const def = {
      build(A) {
        hebrew(A); F = mainFrame(place); A.stand = F.at(0, -6);
        const KS = keyStones(place);
        const neighbours = [];
        if (lv === 3) { const a = KS[0], b = KS[1]; neighbours.push({ along: a.along - a.L - 0.08, y: a.y, L: a.L, h: a.h }); neighbours.push({ along: b.along - b.L - MENOF.gap * VS, y: b.y, L: b.L, h: b.h }, { along: b.along + b.L + MENOF.gap * VS, y: b.y, L: b.L, h: b.h }); }
        setLive({ place, n: 0, bosses: true });
        K = craneKit(A, F, KS.map((k) => ({ ...k })), { lv, from: lv >= 2 ? 'heap' : 'over', firstB, neighbours,
          cam: (i) => camFor(lv, F, KS[i]),   /* (from the heap: the heap, the hook and the seat in one wider frame) */
          onSeat: (i) => { satN = i + 1; setLive({ place, n: i + 1, bosses: true }); A.hint = i + 1 < KS.length ? 'האבן ישבה, והשליש שלה הפך לאבן. האבן הבאה: שליש גבוה יותר' : ''; },
          onDone: () => { A.finish({ ...K.M.result(), perfect: K.M.result().stars >= 3 }, { stones: K.M.stones }); } });
        A.model = K.M; K.crane.kohen(X);
        // ── prusa2 ── the crew: יואב on the course beside the seat, two men on the winch bars by the treadwheel, two masons dressing
        //  the stretch already laid (from the ground before the wall). ── /prusa2 ──
        if (slice1On()) try {
          C = makeCrew(A, X); C.man('yoav', 'banai-chason'); C.man('w1', 'uman-bniya', 'pull'); C.man('w2', 'naar-avoda', 'pull');
          C.man('m1', 'uman-bniya', 'hammer', '24-makevet-v4'); C.man('m2', 'banai-chason', 'hammer', '23-patish-v4');
          if (TNU) { C.man('t1', 'naar-avoda', 'climb'); C.man('t2', 'uman-bniya', 'climb'); C.man('g1', 'naar-zakan-avoda', 'pull'); }   // ── tnufa ── two in the wheel, one on the guide rope
          C.say('start', lv === 1 ? 'אני פה ליד המושב. תוריד לאט, אני אגיד לך כמה נשאר' : 'קודם לערימה. כשהאבן בקצה התנודה, זה הרגע להזיז', 4000);
        } catch (e) { C = null; }
      },
      cam() { return camFor(lv, F, keyStones(place)[0]); },
      ready(A) {
        A.hint = lv === 1 ? 'ימין: מושכים את החבל למטה, לאט ליד המושב. שמאל: מכוונים מעל סימן הזהב' : lv === 2 ? 'שמאל: מסיעים את הזרוע אל הערימה. בקצה התנודה מזיזים חצי ממנה: פעימה, ועוד פעימה' : 'אבן של 5 טון: קו נסיגה, ואחר כך הרווח הצר. נכנסים בלי תנודה ויורדים ישר';
        if (firstB) st.arrowSeen = 1;
        A.bot = { left: () => A.left(), right: () => A.right(), M: () => K.M };
        void giant;
      },
      claim(f) { return K ? K.claim(f) : null; },
      move(f) { if (K) K.move(f); },
      up(f) { if (K) K.up(f); },
      frame(dt, A) { if (!K) return; K.frame(dt); A.drain(K.M, () => A.at()); if (C) crewFrame(dt, A); },
      draw(g, A) { if (K) K.draw(); A.text(`אבן ${Math.min(K ? K.M.i + 1 : 1, K ? K.M.n : 3)} מתוך ${K ? K.M.n : 3} · ${placeName(place)}`, A.W / 2, 150, { px: 15 }); },
      at(A) { const s = keyStones(place)[K ? Math.min(K.M.i, K.M.n - 1) : 0]; return F ? F.at(s.along, 0, s.y + 2) : null; },
      dbg() { return K ? { i: K.M.i, phase: K.M.phase, h: +K.M.h.toFixed(2), x: +K.M.x.toFixed(1), hook: +K.M.hook.toFixed(1), swing: +K.M.swing().toFixed(1), pts: K.M.pts, stones: K.M.stones } : {}; },
      dispose() { setLive(null); try { C && C.dispose(); } catch (e) { /* */ } },
    };
    // ── prusa2 ── where the crew stands and what it does, every frame
    function crewFrame(dt, A) {
      const KS = keyStones(place), s = KS[Math.min(K.M.i < 0 ? 0 : K.M.i, KS.length - 1)], M = K.M;
      const g = (along, out) => { const p = F.at(along, out, 0); return { x: p.x, y: A.ground(p.x, p.z), z: p.z }; };
      const kI = KS.indexOf(s), sat = KELIM && satN > kI ? s.h : 0, upL = KELIM && lv === 3 ? s.h : sat, upR = KELIM && lv === 3 && kI > 0 ? s.h : sat;   // ── tzevet-1 ── (K1-94: beside a finished neighbour the men stand ON it, not in it: the first great stone has one on the left, the second on both sides; and when the stone sits, its whole third turns to stone round them: they stand on the new course and cheer, not inside it)
      const seatSide = F.at(s.along + s.L / 2 + 2.2, -1.2, s.y), seat = F.at(s.along, 0, s.y);
      C.put('yoav', { x: seatSide.x, y: s.y + upR, z: seatSide.z }, seat);
      // everyone on the course top (the wall the stone is set on), where the camera of the act looks: two men on the lowering rope past
      //  the seat's far end, two masons dressing the course beyond יואב
      const top = (along, out) => { const p = F.at(along, out, s.y); return { x: p.x, y: s.y + (along < s.along ? upL : upR), z: p.z }; };
      C.put('w1', top(s.along - s.L / 2 - 2.6, 0.2), seat); C.put('w2', top(s.along - s.L / 2 - 4.6, -0.3), seat);
      const moving = M.phase === 'carry' || M.phase === 'fetch' || (K.lastH != null && Math.abs(M.h - K.lastH) > 1e-3); K.lastH = M.h;
      C.act('w1', TNU || moving ? 'pull' : 'idle'); C.act('w2', TNU || moving ? 'pull' : 'idle');
      if (TNU) {   // ── tnufa ── the treaders walk the wheel's bottom while the rope runs, lean on the spokes holding it while it hangs; the
        //  guide man on the ground before the wall holds the tag line to the stone
        const wp = K.crane.wheelAt, R = K.crane.wheelR || 5, low = wp.y - R + 0.35, ax = new X.THREE.Vector3(0, 0, 1).applyQuaternion(K.crane.wheel.quaternion), fw = { x: -ax.z, z: ax.x };
        const mid = { x: wp.x + ax.x * 1.2, z: wp.z + ax.z * 1.2 };   // (the treads run 0 … 2.4 along the axle)
        C.put('t1', { x: mid.x + ax.x * 0.7, y: low, z: mid.z + ax.z * 0.7 }, { x: mid.x + fw.x * 6, y: low, z: mid.z + fw.z * 6 });
        C.put('t2', { x: mid.x - ax.x * 0.7, y: low, z: mid.z - ax.z * 0.7 }, { x: mid.x + fw.x * 6, y: low, z: mid.z + fw.z * 6 });
        C.act('t1', moving ? 'climb' : 'pull'); C.act('t2', moving ? 'climb' : 'pull');
        const gp = g(s.along - 2, -9), bp = K.crane.block.position; C.put('g1', gp, { x: bp.x, y: gp.y, z: bp.z });
        C.rope('tag', { x: gp.x, y: gp.y + 1.5, z: gp.z }, { x: bp.x, y: bp.y - 1.2, z: bp.z });
      }
      { const h1 = top(s.along - s.L / 2 - 2.0, 0.2), h2 = top(s.along - s.L / 2 - 5.4, -0.3), bp = K.crane.block.position; h1.y += 1.5; h2.y += 1.2; C.rope('pull', h2, h1); C.rope('up', h1, KELIM && K.stone ? { x: K.stone.position.x - F.u.x * (s.L / 2 - 0.4), y: K.stone.position.y - s.h / 2 + 0.5, z: K.stone.position.z - F.u.z * (s.L / 2 - 0.4) } : { x: bp.x, y: bp.y + 0.4, z: bp.z }); }
      C.put('m1', top(s.along + s.L / 2 + 6, 0.4), F.at(s.along + s.L / 2 + 6, 3, s.y - 2)); C.put('m2', top(s.along + s.L / 2 + 9, -0.4), F.at(s.along + s.L / 2 + 9, -3, s.y - 2));
      if (M.i > seated) { seated = M.i; C.cheer(['yoav', 'w1', 'w2']); C.say(seated >= M.n ? 'all' : '', seated >= M.n ? 'שלוש אבנים, והקטע עומד. כל הכבוד' : 'ישבה! שמעת את הצליל? זה מושב טוב', 2800); }
      if (M.swing && M.swing() > 25) C.say('swing', 'היא מתנדנדת. חכה לקצה התנודה, ואז תזיז');
      if (M.phase === 'carry' && M.h < 1.2) C.say('low', 'לאט עכשיו. עוד טיפה');
      C.frame(dt);
    }
    // ── /prusa2 ──
    return act3d(m, X, def);
  },
};
