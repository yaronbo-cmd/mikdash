/* ── gader (30.12.2026) ── h145/act-gader.js — THE FENCE BUILT AS A FENCE IS BUILT, in three short visits (ירון 29–30.12; the page of the seven steps, all
 * approved). The child builds ONE bay with his own hands, each step a few seconds; the friends build the long fence before his eyes.
 *   visit 1: the string pulled tight between two stakes · the rail itself as the ruler of the posts' places · a square socket cut with mallet and chisel
 *   visit 2: the post into its socket, plumbed and wedged · two rails into the post · the next post raised onto them
 *   visit 3: four slats, two each way (the rest fall in after them) · the push test · the friends go on along the whole side
 * One finger, taken up anywhere on the picture: the piece moves with it. The figures hold what moves: his hands are on the piece itself, the mallet moves
 * only when the finger strikes. No timer; a miss costs nothing but another try. Pieces: gader-kit.js; what is left between visits: world3.js. */
import * as THREE from 'three';
import { act3d } from '../h139/act3d.js';
import { makeCrew } from '../h146/slice2.js';
import { twin } from '../s0v2/kit.js';
import { gaderClips } from '../dmuyot/index.js';
import { gripTool, gripOn, fistY, TILT } from '../dmuyot/yad.js';
import { kliMesh } from '../dmuyot/kelim.js';
import { zmanHold } from '../olam/tnu-zman.js';
import { OUT, SIDE_OF, CORNERS, layPlace, layCorner } from './ring.js';
import { hide3, rebuild3, groupMesh, cornerSill, W3 } from './world3.js';
import { lowEye, floorAt, ringBand } from './cam.js';
import * as K from './gader-kit.js';

const { SP, PW, HT, RAIL_Y, STR } = K, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ez = (u) => u * u * (3 - 2 * u);
const NAMES = { 1: 'הגדר: חוט ושקע', 2: 'הגדר: עמוד וקורות', 3: 'הגדר: סריג ודחיפה' };
/* THREE SECTIONS IN A ROW in every visit (ירון 31.12: "הם צריכים לעשות לפחות 3 מקטעים כאלה של חוט וחורים לפני הריקוד והמעבר"; "כנ"ל, שלושה מקטעים ברצף"). After a
 * section the frame L moves one bay along the fence and what is built stays behind it in `Old`: [the section, the step] */
const T3 = (a, ...b) => [...a.map((k) => [0, k]), ...b.flatMap((q, i) => q.map((k) => [i + 1, k]))], HW = ['hut', 'siman', 'sheka'], KR = ['kora', 'kora2', 'amud2'];
const SEQ = { 1: T3(HW, HW, HW), 2: T3(['amud', 'peles', 'triz', ...KR], KR, KR), 3: T3(['sarig'], ['sarig'], ['sarig', 'dchifa']),
  /* the rest of the ring, one short visit to a place: a = the socket and the bay that stands in it · b = the post, plumb line and wedges, and the bay · c = the last
   * bay before a corner, the corner's post made true, and the first bay round it · z = the last bay of all */
  a: T3(['siman', 'sheka', ...KR, 'sarig'], [...KR, 'sarig', 'dchifa']), b: T3(['amud', 'peles', 'triz', ...KR, 'sarig'], [...KR, 'sarig', 'dchifa']),
  c: T3([...KR], ['peles', 'triz', ...KR, 'sarig']), z: T3(['siman', 'sheka', ...KR, 'sarig', 'dchifa']) };
const WHERE = { N: 'צפון', E2: 'מזרח', S: 'דרום', W: 'מערב', NE: 'הפינה הצפונית מזרחית', SE: 'הפינה הדרומית מזרחית', NW: 'הפינה הצפונית מערבית', SW: 'הפינה הדרומית מערבית', C: 'המקטע האחרון' };
/** where a visit's row starts and which way it goes (its z always toward the Mount, where the camera and the workers are): [{ at, dir }, …], one after the turn of a corner */
function wayOf(m) {
  const out = (d, o) => -d[1] * o[0] + d[0] * o[1] > 0;
  if (m.gad === 'c') { const rows = layCorner(m.place, null), c = CORNERS[m.place].c, B = rows.findIndex((r, i) => out(r.nom, OUT[CORNERS[m.place].arms[i].side])), a = rows[1 - B].nom.map((v) => -v || 0); return [{ at: [c[0] - a[0] * SP, c[1] - a[1] * SP], dir: a }, { at: c.slice(), dir: rows[B].nom }]; }
  const r = layPlace(m.place, null)[0]; if (out(r.nom, OUT[SIDE_OF[m.place]])) return [{ at: r.start, dir: r.nom }];
  return [{ at: [r.start[0] + r.nom[0] * SP * 3, r.start[1] + r.nom[1] * SP * 3], dir: r.nom.map((v) => -v || 0) }];   // (a row whose drawing goes the other way: he comes toward its start)
}
const DOTS = { hut: 0, siman: 1, sheka: 2, amud: 3, peles: 3, triz: 3, kora: 4, kora2: 4, amud2: 4, sarig: 5, dchifa: 6 };
// each step's picture: the eye, what it looks at, the lens (the section's own frame, z toward the camera)
const CAM = {
  hut: [[1.9, 3.4, 11.2], [1.9, 2.15, 0], 36], siman: [[1.4, 3.3, 7], [1.4, 1.25, 0], 38], sheka: [[1.4, 2.7, 5.7], [1.3, 1.15, 0], 38], shekaB: [[1.4 + SP, 2.7, 5.7], [1.3 + SP, 1.15, 0], 38], hutB: [[5.0, 3.6, 13], [5.0, 2.1, 0], 38], simanB: [[2.3, 3.4, 7.8], [2.3, 1.25, 0], 38],
  amud: [[0.3, 3.2, 8.4], [0.2, 2.35, 0], 38], peles: [[0.35, 1.9, 5.9], [0.2, 0.95, 0], 38], triz: [[0.3, 2.5, 6.2], [0.05, 1.5, 0], 38],
  kora: [[1.8, 2.8, 7.4], [1.7, 1.95, 0], 38], amud2: [[2.2, 2.8, 7.2], [2.1, 1.95, 0], 38], sarig: [[1.8, 2.6, 6.6], [1.75, 1.75, 0], 38], dchifa: [[2.2, 3.1, 9.2], [-0.6, 2.05, 0], 38],
};
export const GADER_ACT = {
  icon: '▦', title: 'בונים את הגדר',
  walkLine: (m) => (m ? NAMES[m.part] || 'הגדר ממשיכה: ' + WHERE[m.place] : ''),
  stand(m) { const { at: p, dir: d } = wayOf(m)[0], o = [-d[1], d[0]]; return { x: p[0] + d[0] * 1.5 + o[0] * 4, z: p[1] + d[1] * 1.5 + o[1] * 4, face: [p[0] + d[0] * 1.5, p[1] + d[1] * 1.5] }; },
  prepare() {},
  make: (m, X) => {
    const st = X.M.st, part = m.gad || m.part, more = !!m.gad, PL = m.place, WAY = wayOf(m), has = (k) => SEQ[part].some((q) => q[0] === S.seg && q[1] === k), S = { step: '', xe: STR.x1, seg: 0, qi: 0, t: 0, st: 0, sc: [], timers: [], fov0: X.camera.fov, log: [], falls: [], took: 0 };
    let A = null, G = null, C = null, L = null, Old = null;   // L = the section's frame in the world
    const later = (ms, fn) => { S.timers.push(setTimeout(() => { if (!A.finished) fn(); }, ms)); };
    const w = (x, y, z) => L.localToWorld(V(x, y, z)), o3 = (v) => ({ x: v.x, y: v.y, z: v.z });
    const put = (key, x, z, lx, lz) => C.put(key, o3(w(x, 0, z)), o3(w(lx, 0, lz)));
    const sfx = (n) => A.snd(n);
    const near = (a, b, r) => Math.hypot(a[0] - b[0], a[1] - b[1]) < r;
    const scr = (x, y, z) => { const p = w(x, y, z); return A.scr(p.x, p.y, p.z); };
    /** the finger on the section's own upright plane at depth z (local x, y) */
    const fin = (f, z = 0) => { const p = w(0, 0, z), n = w(0, 0, z + 1).sub(p), h = A.onPlane(f.x, f.y, p, [n.x, n.y, n.z]); if (!h) return null; const q = L.worldToLocal(V(h.x, h.y, h.z)); return [q.x, q.y]; };
    function shot(k, t = 0.8) { const c = ((S.seg || more) && CAM[k + 'B']) || CAM[k]; if (!c) return; X.camera.fov = c[2]; X.camera.updateProjectionMatrix(); const e = w(...c[0]), a = w(...c[1]); X.shot([e.x, e.y, e.z], [a.x, a.y, a.z], t); }
    function grade(sc, x, y, quiet) {   // 40 exact, 20 good, 10 done
      S.sc.push(sc); A.buzz(sc === 40 ? [18, 35, 28] : 18); const p = w(x, y, 0.2);
      try { X.hit(o3(p), quiet || sc < 40 ? 'good' : 'gold', { text: '', dust: 0.35 }); X.sparks(p.x, p.y, p.z, 6); } catch (e) { /* */ }   // (one gold burst a step, the slats quiet: the work itself must be seen)
    }
    const chips = (x, n = 6) => { for (let i = 0; i < n; i++) { const o = K.box(0.05 + Math.random() * 0.06, 0.04, 0.05, S.stone, x, 0.05, 0.1, L); (S.shv || (S.shv = [])).push(o); S.falls.push({ o, v: [(Math.random() - 0.5) * 3.4, 1.6 + Math.random() * 2, Math.random() * 1.8], r: Math.random() * 9 }); } };
    const hold = (key, fn) => C.hold(key, fn);
    /** how far his fingers close [right, left]; null = as his motion has it */
    const fist = (key, R, l = R) => { const F = C.men[key]; if (F) F.fist = R == null ? null : [R, l]; };
    /** one hand closed round something: P its point in the fist, d its direction on the thumb's side (the section's own axes) */
    const dirW = (d) => { L.getWorldQuaternion(LQ); return d.clone().applyQuaternion(LQ); };
    const one = (key, side, x, y, z, d, r, from) => gripOn(C.men[key], side, w(x, y, z), dirW(d), r, from ? dirW(from) : null);
    /** both hands closed over a bar that lies along the row, turned by `a` */
    const grasp = (key, x, y, z, half, a = 0) => {
      const b = V(Math.cos(a), Math.sin(a), 0), R = one(key, 'R', x - b.x * half, y - b.y * half, z, b, 0.075), l = one(key, 'L', x + b.x * half, y + b.y * half, z, b.clone().negate(), 0.075);
      return R && l ? { R: R.p, L: l.p, qR: R.q, qL: l.q } : null;
    };
    const onBar = (key, g, half = 0.5) => () => { const l = L.worldToLocal(g.getWorldPosition(V(0, 0, 0))); return grasp(key, l.x, l.y, l.z, half); };
    const go = (k) => { S.step = k; S.gen = (S.gen | 0) + 1; S.st = 0; S.free = 0; S.busy = false; A.hint = ''; const F = RUN[k]; if (F) F(); };
    const next = (ms = 700) => { S.busy = true; later(ms, () => { const q = SEQ[part][++S.qi]; if (!q) { finish(); return; } if (q[0] !== S.seg) advance(q[0]); go(q[1]); }); };
    /** a section is done: it stays where it stands, and the frame, the camera and the two of them go on to the bay beside it */
    function advance(seg) {
      for (const f of S.falls) { if (f.drop) f.o.position.y = f.drop[1]; else L.remove(f.o); } S.falls.length = 0; for (const o of S.shv || []) K.dropGroup(o); S.shv = []; for (const o of L.children.slice()) Old.attach(o);
      if (WAY[seg] && part === 'c') { if (S.oldS) S.oldS.visible = false; const w1 = S.p1; frameTo(WAY[1]); if (w1) K.dropGroup(w1); if (S.w1) K.dropGroup(S.w1); } else L.translateX(part === 1 && S.seg ? 2 * SP : SP); S.seg = seg;   // (in the first visit each section after the first is two bays: his socket and the master's)
      L.updateMatrixWorld(true); pieces(); S.inn = false; S.r = null; S.slat = null; S.marked = null; S.rsc = 0;
    }
    const frameTo = (q) => { L.position.set(q.at[0], floorAt(X, q.at[0], q.at[1]), q.at[1]); L.rotation.y = Math.atan2(-q.dir[1], q.dir[0]); L.updateMatrixWorld(true); };
    /** the rest of the ring: each section takes what its steps need */
    function piecesMore() {
      S.p1 = null; S.w1 = null; S.rail = null;
      if (has('sheka')) { S.cx = SP; S.cx2 = 2 * SP; S.sA = K.socket(S.cx); S.sB = K.socket(S.cx2); S.mA = K.mark(S.cx); S.mB = K.mark(S.cx2); L.add(S.sA, S.sB, S.mA, S.mB); for (const q of [S.sA, S.sB, S.mA, S.mB]) q.visible = false; }
      if (has('kora')) { S.p1 = K.post(); S.p1.position.x = SP; S.w1 = K.wedges(SP); S.rail = [K.rail(), K.rail()]; S.rail.forEach((o, i) => o.position.set(SP / 2, RAIL_Y[i], 0)); L.add(S.p1, S.w1, ...S.rail); for (const o of [S.p1, S.w1, ...S.rail]) o.visible = false; }
      if (has('peles')) { S.p0 = K.post(); S.w0 = K.wedges(0); S.w0.visible = false; L.add(S.p0, S.w0); S.px = has('amud') ? -1.75 : 0; S.py = has('amud') ? K.DEEP : 0; S.inn = !has('amud'); S.p0.position.set(S.px, S.py, 0); S.tilt = 0; }
      S.lean = 0; S.b0 = false;
    }
    /** what this section adds, not yet seen */
    function pieces() {
      if (more) { piecesMore(); return; }
      if (part === 1) {   // sA = the child's socket of this section, sB = the master's own, one bay further (ירון 31.12: "לא תמיד האומן בונה גם שקע")
        const o = S.seg ? SP : 0; S.xe = STR.x1 + o; S.x0 = S.seg ? STR.x1 - SP : STR.x0; S.cx = o; S.cx2 = o + SP; S.sA = K.socket(S.cx); S.sB = K.socket(S.cx2); S.mA = K.mark(S.cx); S.mB = K.mark(S.cx2); S.k1 = K.stake(S.xe); S.cord = K.cord(); S.tail = K.cord(3);
        L.add(S.sA, S.sB, S.mA, S.mB, S.k1, S.cord, S.tail); if (!S.seg) { S.k0 = K.stake(STR.x0); L.add(S.k0); } for (const q of [S.sA, S.sB, S.mA, S.mB, S.tail]) q.visible = false; S.cord.userData.set([S.x0, STR.y, STR.z], [S.x0 + 0.3, STR.y, STR.z], 0.1);
      }
      if (part === 2) { S.p1 = K.post(); S.p1.position.x = SP; S.w1 = K.wedges(SP); S.rail = [K.rail(), K.rail()]; S.rail.forEach((o, i) => o.position.set(SP / 2, RAIL_Y[i], 0)); L.add(S.p1, S.w1, ...S.rail); for (const o of [S.p1, S.w1, ...S.rail]) o.visible = false; if (!S.seg) { S.p0 = K.post(); S.w0 = K.wedges(0); S.w0.visible = false; L.add(S.p0, S.w0); } }
    }

    /** a blow of the mallet, straight down on (cx, top): the wrist and its turn, so that the FACE of the mallet meets what it strikes. side +1 = he
     *  sits on the start's side and looks along the fence, −1 = the other way. k: 0 = raised, 1 = on it. */
    const W = (globalThis.__GW = { a: 1.15, back: 0.06, up: 0.44, out: 0.6, px: 1, py: -0.4 }), MK = 0.68, qB = new THREE.Matrix4(), LQ = new THREE.Quaternion();
    const blow = (key, cx, top, side, k, z0 = 0) => { const u = 1 - k, a = u * W.a - TILT, c = Math.cos(a), n = Math.sin(a), hx = V(side * c, n, 0), hy = V(side * n, -c, 0), hz = V(0, 0, 0).crossVectors(hx, hy), Y = fistY(C.men[key]);   // (the hand's own turn: the handle lies aslant in it)
      const q = new THREE.Quaternion().setFromRotationMatrix(qB.makeBasis(hx, hy, hz)); L.getWorldQuaternion(LQ); q.premultiply(LQ);
      const p = V(cx - side * (0.53 * MK + u * W.back), top + 0.275 * MK + u * W.up, z0 + side * u * W.out).addScaledVector(hy, -Y).addScaledVector(hz, -0.06); return { R: w(p.x, p.y, p.z), qR: q, poleR: dirW(V(-side * W.px, W.py, side)) }; };
    const sw01 = (s) => { if (s <= 0) return 0; const u = 1 - s; return u < 0.45 ? ez(u / 0.45) : 1 - ez((u - 0.45) / 0.55); };
    const chisel = (x) => { const g = new THREE.Group(), c = kliMesh('25-izmel-v4', { len: 0.62 }); c.scale.set(1, 0.72, 0.72); c.position.set(-0.055, 0.31, 0); c.rotation.z = -Math.PI / 2; g.add(c); g.position.set(x, 0, 0); L.add(g); return g; };   // (it lies along x in its file, the edge at +x: stood on its edge)
    /** kneeling at a socket: the left hand round the chisel, the mallet in the right */
    const carve = (key, g, side, sw) => { fist(key, 1, 0.92); hold(key, () => { const p = g.position, t = blow(key, p.x, p.y + 0.62, side, sw01(sw())), l = one(key, 'L', p.x, p.y + 0.4, p.z, V(0, 1, 0), 0.03); if (l) { t.L = l.p; t.qL = l.q; } t.leanMax = 1; return t; }); };
    const mallet = (key) => { const F = C.men[key]; if (F) { F.__tool = '24-makevet-v4'; F.__toolN = 1; F.toolK = MK; fist(key, 1, 0.35); } };

    /** a place that he comes to in the middle: the master's post at its start, the string along it, a socket that waits */
    function before() {
      const add = (...o) => Old.add(...o); if (part !== 'b') { const p = K.post(); add(p, K.wedges(0)); } else add(K.socket(0));
      if (part === 'b' || part === 'c') add(K.socket(SP)); if (part === 'b') add(K.socket(2 * SP));
      const e = part === 'c' ? SP + 0.45 : 2 * SP + 0.75, c = K.cord(); c.userData.set([-1.3, STR.y, STR.z], [e, STR.y, STR.z], 0); S.oldS = new THREE.Group(); S.oldS.add(K.stake(-1.3), K.stake(e), c); add(S.oldS);
      if (part === 'c') { const g = new THREE.Group(), q = WAY[1], a = q.at, y = floorAt(X, a[0], a[1]); g.position.set(a[0], y, a[1]); g.rotation.y = Math.atan2(-q.dir[1], q.dir[0]); G.add(g); g.updateMatrixWorld(true); const s1 = K.socket(SP); g.add(s1); Old.attach(s1); G.remove(g); }
    }
    const RUN = {
      /* 1 ── the string */
      hut() {
        shot('hut', 1); unTool('me'); unTool('uman'); A.hint = S.seg ? 'ועוד חוט, עד היתד הבא' : 'משכו את החוט עד היתד השני, ואז עוד קצת';
        S.ex = S.x0 + (S.seg ? 0.5 : 1.6); S.tight = 0; 
        if (!S.seg) { put('uman', S.x0 - 1.0, STR.z - 0.1, 9, STR.z); C.act('uman', 'kneel'); hold('uman', () => ({ R: w(S.x0 - 0.05, 0.75, STR.z), L: w(S.x0 - 0.1, 0.45, STR.z), palm: true })); }
        else { hold('uman', null); put('uman', S.xe + 1.1, -0.75, 0, STR.z); C.act('uman', 'idle'); }   // (from now on he is ahead, by the next stake)
        S.moveBoy = () => { const x = S.ex + (S.tight > 0 ? 0.95 + S.tight * 0.25 : 0.75); put('me', x, STR.z - 0.05, S.tight > 0 ? x - 4 : x + 4, STR.z - 0.05); };
        S.moveBoy(); hold('me', () => (S.tight > 0 || S.ex >= S.xe ? { R: w(S.ex + 0.45, 0.95, STR.z), L: w(S.ex + 0.75, 1.15, STR.z), palm: true } : { R: w(S.ex, STR.y + 0.45, STR.z), palm: true }));
        S.tail.visible = true;
      },
      /* 2 ── the rail as the ruler */
      siman() {
        shot('siman'); A.hint = more ? 'הקורה היא הסרגל: הצמידו את הקצה שלה לעמוד שכבר עומד' : S.seg ? 'שימו את קצה הסרגל בשקע שכבר חצבתם' : 'הקורה היא הסרגל: שימו את הקצה שלה על הסימן האדום'; hold('me', null); hold('uman', null); unTool('me'); unTool('uman'); if (S.tail) S.tail.visible = false;
        S.ruler = K.rail(); S.rx = 1.15; S.ruler.scale.set(SP / (SP - PW + 0.24), 1, 1); L.add(S.ruler); if (!S.seg && !more) S.mA.visible = true;
        put('me', S.rx + SP * 0.55, -0.62, S.rx + SP * 0.55, 3); C.act('me', 'gchisel'); hold('me', onBar('me', S.ruler, 0.42)); close('me'); 
        // (the master goes round behind the row to the place of his own socket, and waits there)
        const far = S.cx2 + 1.15; if (!S.seg && !more) { put('uman', S.x0 - 0.9, -1.9, far, -1.9); later(500, () => put('uman', far, -1.9, far + 3, -1.9)); later(2600, () => { if (S.step === 'siman') { put('uman', far, -0.3, 0, 0); C.act('uman', 'idle'); } }); } else put('uman', far, -0.4, 0, 0); C.act('uman', 'walk');
      },
      /* 3 ── the socket */
      sheka() {
        shot('sheka'); A.hint = 'כל נגיעה היא מכה על האזמל'; if (S.ruler) { K.dropGroup(S.ruler); S.ruler = null; }
        // each at his own socket, each at his own pace: the master never waits for the child's finger, and the child never waits for him (31.12)
        S.n = 0; S.hits = S.seg || more ? 5 : 6; S.n2 = 0; S.hits2 = 6; S.wait2 = 1.1; for (const q of [S.sA, S.sB]) { q.visible = true; q.userData.deep(0.01); } S.mB.visible = true;
        S.chP = chisel(S.cx); S.ch2 = chisel(S.cx2); S.sw = 0; S.sw2 = 0; S.okA = S.okB = false;
        put('me', S.cx - 0.62, 0.12, S.cx + 2, 0.12); C.act('me', 'kneel'); mallet('me'); carve('me', S.chP, 1, () => S.sw);
        put('uman', S.cx2 + 0.8, -0.16, 0, -0.16); C.act('uman', 'kneel'); mallet('uman'); carve('uman', S.ch2, -1, () => S.sw2);
        posChisel();
      },
      /* 4 ── the post */
      amud() {
        shot('amud', 1); A.hint = 'גררו את העמוד אל השקע'; S.px = -1.75; S.py = K.DEEP; S.p0.visible = true; S.tilt = 0;
        put('uman', 1.35, -0.55, 0, 0); C.act('uman', 'idle');
      },
      peles() {
        shot('peles'); if (more && !has('amud')) { S.p0.visible = true; unTool('me'); unTool('uman'); S.b0 = false; } A.hint = 'החוט תמיד תלוי ישר. הזיזו את העמוד עד שאין רווח ביניהם'; S.tilt = (Math.random() < 0.5 ? -1 : 1) * (0.13 + Math.random() * 0.05); sfx('wood');
        S.anach = kliMesh('30-anach-v4', { len: 0.34 }); L.add(S.anach); S.acord = K.cord(1); L.add(S.acord); S.sway = S.swv = 0; S.lit = 0;
        // the gap between the hanging cord and the leaning post, seen: a red wedge that closes, and is gold when the post is true
        S.gap = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), new THREE.MeshBasicMaterial({ color: '#E2382A', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })); S.gap.frustumCulled = false; L.add(S.gap); S.gold2 = new THREE.MeshBasicMaterial({ color: '#FFD84A' });
        put('uman', 0.95, -0.35, 0.1, 0.3); C.act('uman', 'kneel'); hold('uman', () => ({ R: w(...S.top), palm: false }));
      },
      triz() { shot('triz'); A.hint = 'נעצו את הטריז שלכם: שתי מכות. האומן נועץ את שלו'; S.wn = S.wn2 = 0; S.wait2 = 0.6; S.okA = false; hold('uman', null); if (S.anach) { L.remove(S.anach); K.dropGroup(S.gap); K.dropGroup(S.acord); S.anach = null; } S.wd = [0, 0]; S.w0.visible = true; S.w0.children.forEach((o) => { o.position.y = 0.42; }); S.sw = S.sw2 = 0; put('me', -0.92, 0.12, 1, 0.12); C.act('me', 'kneel'); mallet('me'); hold('me', () => { const t = blow('me', -0.3, S.wd[0] ? 0.3 : 0.55, 1, sw01(S.sw)); t.L = w(-0.45, 0.6, -0.2); t.leanMax = 1; return t; });
        put('uman', 1.12, -0.14, -1, -0.14); C.act('uman', 'kneel'); mallet('uman'); hold('uman', () => { const t = blow('uman', 0.3, S.wd[1] ? 0.3 : 0.55, -1, sw01(S.sw2)); t.L = w(0.55, 0.5, 0.28); t.leanMax = 1; return t; }); },
      /* 5 ── the rails and the next post */
      kora() { shot('kora'); hold('me', null); hold('uman', null); unTool('me'); unTool('uman'); A.hint = S.seg ? 'הקורה הבאה: אל החור שבצד השני של העמוד' : 'הכניסו את הקורה אל החור שבעמוד'; railIn(0); },
      kora2() { A.hint = 'ועכשיו הקורה העליונה'; railIn(1); },
      amud2() {
        shot('amud2'); A.hint = 'דחפו את העמוד אל הקורות'; S.p1.visible = true; S.lean = 0.42; hold('uman', () => grasp('uman', SP - 0.95, RAIL_Y[1], 0, 0.4)); close('uman'); put('uman', SP - 0.95, -0.72, SP - 0.95, 3); C.act('uman', 'idle');
        S.boy2 = () => { const tx = SP + Math.sin(S.lean) * 1.3; put('me', tx + 0.98, 0.02, tx - 3, 0.02); }; S.boy2(); hold('me', () => { const a = S.lean, at = (h) => w(SP + PW / 2 + Math.sin(a) * h + 0.02, Math.cos(a) * h, 0); return { R: at(1.55).add(V(0, 0, 0)), L: at(1.2), palm: true }; });
      },
      /* 6 ── the slats */
      sarig() { shot('sarig', 1); A.hint = 'הניחו את הפס על הקו הזוהר'; put('uman', -0.75, -0.6, 1, 0); C.act('uman', 'kneel'); S.k = 0; for (const q of SL) q.done = false; S.mine = more ? [MINE[S.seg % 2], MINE[2 + (S.seg % 2)]] : S.seg ? [MINE[0], MINE[2], MINE[1]] : MINE; S.his = SL.filter((q) => !S.mine.includes(q)).sort((a, b) => a.x0 + a.x1 - b.x0 - b.x1 || b.dir - a.dir); S.um = null; S.uw = 0.9; slatIn(); },
      /* 7 ── the push */
      dchifa() { for (const o of L.children.slice()) Old.attach(o); shot('dchifa', 1); A.hint = 'דחפו את הגדר חזק. היא עומדת?'; S.push = 0; unTool('me'); put('me', SP * 0.5, 0.95, SP * 0.5, -3); C.act('me', 'gpush'); hold('me', () => (S.push > 0 ? { R: w(SP * 0.5 + 0.32, RAIL_Y[1], 0.1), L: w(SP * 0.5 - 0.32, RAIL_Y[1], 0.1), palm: true } : null)); put('uman', SP + 1.3, 0.4, SP * 0.5, 0); C.act('uman', 'idle'); },
    };
    const unTool = (k) => { const F = C.men[k]; if (F) { try { gripTool(F, null); F.fist = null; } catch (e) { /* */ } } };
    const close = (...ks) => { for (const k of ks) fist(k, 0.62); };   // (the fingers round the wood)
    function posChisel() { for (const [c, x0, n, m] of [[S.chP, S.cx, S.n, 1], [S.ch2, S.cx2, S.n2, -1]]) { if (!c) continue; const a = n * 1.6, r = 0.1; c.position.set(x0 + m * Math.cos(a) * r, 0.03 - Math.min(0.12, n * 0.02), m * Math.sin(a) * r * 0.6); c.rotation.y = m * a; } }
    function railIn(i) {
      const r = S.rail[i]; r.visible = true; S.r = r; S.ri = i; S.rp = [SP / 2 + 1.5, i ? 1.88 : 1.1]; r.position.set(S.rp[0], S.rp[1], 0);
      // (the low rail is set kneeling, both hands on it: nobody reaches an amah's height from his feet)
      let low = null; const pose = () => { const l = r.position.y < (low ? 1.05 : 0.92); if (l === low) return; low = l; for (const k of ['me', 'uman']) C.act(k, l ? 'gchisel' : 'idle'); };
      S.railBoy = () => { put('me', r.position.x - 0.35, -0.72, r.position.x - 0.35, 3); pose(); }; S.railBoy(); hold('me', onBar('me', { getWorldPosition: () => w(r.position.x - 0.35, r.position.y, 0) }, 0.34));
      put('uman', r.position.x + 1.05, -0.72, r.position.x + 1.05, 3); hold('uman', onBar('uman', { getWorldPosition: () => w(r.position.x + 1.02, r.position.y, 0) }, 0.38)); close('me', 'uman');
    }
    const SL = K.slatsOf(), PLUS = SL.filter((s) => s.dir > 0 && s.len > 1.6), MINUS = SL.filter((s) => s.dir < 0 && s.len > 1.6), MINE = [PLUS[1], PLUS[Math.min(3, PLUS.length - 1)], MINUS[1], MINUS[Math.min(3, MINUS.length - 1)]];
    function slatIn() {
      S.gen = (S.gen | 0) + 1;
      const s = S.mine[S.k]; S.slat = K.slat(s); L.add(S.slat); S.tgt = K.slatAt(s); S.sp = [SP + 0.7, 1.95]; S.slat.position.set(S.sp[0], S.sp[1], 0.2);
      if (S.ghost) K.dropGroup(S.ghost); S.ghost = K.slat(s, K.mt().ghost); S.ghost.scale.set(1, 1.25, 1.3); S.ghost.castShadow = false; S.ghost.position.set(...S.tgt); L.add(S.ghost);
      const g = S.slat; S.slatBoy = () => { const x = clamp(g.position.x + 0.2, 0.9, SP + 1.1); put('me', x, -0.72, x, 3); }; S.slatBoy(); C.act('me', 'gslat');
      hold('me', () => grasp('me', g.position.x, g.position.y, g.position.z, 0.32, g.rotation.z)); close('me');
    }
    /** the master lays slats too, one after the other, on the bay's far end, whether the child is quick or slow */
    function hisSlat(dt) {
      if (!S.um) { S.uw -= dt; const s = S.his && S.his[0]; if (S.uw > 0 || !s || s.done || S.k >= S.mine.length) return; S.his.shift(); s.done = true; const o = K.slat(s), a = K.slatAt(s); L.add(o); S.um = { o, a, t: 0, r: o.rotation.z }; hold('uman', () => { const q = S.um && S.um.o; return q ? grasp('uman', q.position.x - 0.1, q.position.y, q.position.z, 0.26, S.um.r) : null; }); fist('uman', 0.62); }
      const U = S.um; U.t += dt / 1.5; const u = ez(Math.min(1, U.t)); U.o.position.set(U.a[0] - 0.5 * (1 - u), U.a[1] - 0.35 * (1 - u), U.a[2] + (S.um.a[2] < 0.02 ? -0.12 : 0.22) * (1 - u));
      if (U.t >= 1) { sfx('wood'); const p = w(...U.a); try { X.sparks(p.x, p.y, p.z, 2); } catch (e) { /* */ } S.um = null; hold('uman', null); S.uw = 0.7 + Math.random() * 0.6; }
    }
    function slatDone(d) {
      const s = S.mine[S.k]; S.slat.position.set(...S.tgt); K.dropGroup(S.ghost); S.ghost = null; sfx('joint'); grade(d < 0.12 ? 40 : 20, S.tgt[0], S.tgt[1], S.k < 3); s.done = true; S.k++; S.busy = true;
      if (S.k < S.mine.length) { if (s.dir > 0 && S.mine[S.k].dir < 0) A.hint = 'ועכשיו לכיוון השני'; later(420, () => { S.busy = false; slatIn(); }); return; }
      hold('me', null); hold('uman', null); A.hint = 'החברים משלימים את שאר הפסים'; C.act('uman', 'bent');
      if (S.um) { S.um.o.position.set(...S.um.a); S.um = null; } const rest = SL.filter((q) => !q.done); rest.forEach((q, i) => later(200 + i * 90, () => { const o = K.slat(q), a = K.slatAt(q); L.add(o); o.position.set(a[0], a[1] + 0.9, a[2]); S.falls.push({ o, drop: a, t: 0 }); }));
      next(200 + rest.length * 90 + 500);
    }

    /* ── the friends go on along the whole side ── */
    function wave() {
      if (!more) L.position.copy(Old.position); L.updateMatrixWorld(true); S.step = 'gal'; A.hint = part === 'z' ? 'הטבעת נסגרת: הגדר מקיפה את כל המקדש' : more ? 'החברים ממשיכים עד סוף הצד' : 'החברים ממשיכים את הגדר לאורך כל הצד'; hold('me', null); C.act('me', 'cheer'); hold('uman', null); put('uman', 4.6, -1.3, 12, -1.3); C.act('uman', 'signal');
      const g = X.M.gv(PL), cor = part === 'c'; Object.assign(g, cor ? { off: [0, 0], ang: [0, 0], built: 2, layers: [2, 2], weak: [], lv: 3 } : { ang: [0, 0, 0], built: 3, layers: [2, 2, 2], lv: 2, weak: [] });
      const rows = cor ? layCorner(PL, st) : layPlace(PL, st), H = rows.map((r, i) => { const h = groupMesh(X, r, { side: cor ? CORNERS[PL].arms[i].side : SIDE_OF[PL], layers: 2 }); A.G.add(h.g); h.reveal(0); return h; });
      if (cor) { S.sill = cornerSill(X, PL); A.G.add(S.sill.g); }
      // the way the friends go: from the row's start along the drawing (a corner: along its second side), the camera always on the Mount's side of it
      const r0 = cor ? rows[layWay()] : rows[0], n = r0.nom, o = OUT[cor ? CORNERS[PL].arms[rows.indexOf(r0)].side : SIDE_OF[PL]], y = floorAt(X, r0.start[0], r0.start[1]), len = cor ? r0.len : rows.reduce((q, r) => q + r.len, 0);
      S.ww = (a, h, z) => V(r0.start[0] + n[0] * a + o[0] * z, y + h, r0.start[1] + n[1] * a + o[1] * z); S.len = Math.min(len, 90);
      H[0].reveal(1); if (cor) H[1].reveal(1); L.visible = false; Old.visible = false; S.H = H; const N = H.reduce((a, h) => a + h.n, 0); S.w = { t: 0, i: 1, n: N, per: Math.min(1.15, 6.5 / N) }; sfx('thud');
      const ids = ['naar-avoda', 'banai-chason', 'banai-tzair', 'naar-zakan-avoda']; ids.forEach((id, i) => { C.man('h' + i, id, 'carry'); putW('h' + i, 10 + i * 2, i % 2 ? 1.5 : -1.5, 30, 0); });
      const e0 = S.ww(6, 4.6, 12), a0 = S.ww(9, 1.4, 0); X.camera.fov = 40; X.camera.updateProjectionMatrix(); X.shot([e0.x, e0.y, e0.z], [a0.x, a0.y, a0.z], 1.4);
      const far = Math.min(44, Math.max(30, S.len * 0.75)); later(1700, () => { const e = S.ww(far, 9 + far * 0.06, 19 + far * 0.1), a = S.ww(far - 10 + S.len * 0.05, 0.6, 0); X.shot([e.x, e.y, e.z], [a.x, a.y, a.z], 4.6); });
    }
    const layWay = () => CORNERS[PL].arms.findIndex((a, i) => { const d = layCorner(PL, null)[i].nom, o = OUT[a.side]; return -d[1] * o[0] + d[0] * o[1] > 0; });
    const putW = (key, a, z, la, lz) => C.put(key, o3(S.ww(a, 0, z)), o3(S.ww(la, 0, lz)));
    function waveFrame(dt) {
      const W = S.w; W.t += dt; const end9 = Math.min(39, S.len - 1), x = Math.min(end9, 6 + W.t * Math.max(4, (end9 - 6) / 6));
      for (let i = 0; i < 4; i++) { const px = Math.min(end9 - 0.5, x + 2 + i * 1.3); putW('h' + i, px, i % 2 ? 1.3 : -1.3, px + 3, i % 2 ? 1 : -1); C.act('h' + i, i % 2 ? 'hammer' : 'carry'); }
      while (W.i < W.n && W.t > W.i * W.per) { W.i++; let k = W.i; for (const h of S.H) { h.reveal(Math.min(h.n, k)); k -= h.n; if (k <= 0) break; } if (W.per > 0.5 || W.i % 3 === 0 || W.i === W.n) sfx(W.i === W.n ? 'thud' : 'wood'); }
      if (W.i >= W.n && W.t > W.n * W.per + 1.2 && !W.done) { W.done = 1; C.cheer(); A.buzz([20, 40, 20, 40, 60]); later(1500, end); }
    }
    function finish() { if (part === 3 || more) { wave(); return; } S.step = 'sof'; hold('me', null); hold('uman', null); unTool('me'); unTool('uman'); C.act('me', 'cheer'); C.act('uman', 'signal'); A.hint = part === 1 ? 'השקעים מוכנים. העמודים בדרך' : 'השלד עומד. חסר רק הסריג'; later(1700, end); }
    function end() {
      const pts = S.sc.reduce((a, b) => a + b, 0), share = pts / (40 * Math.max(1, S.sc.length)); if (!more) X.M.gv(PL).part = part;
      hide3(PL, false); rebuild3(X, st, PL); S.done = true; S.time = S.t;
      A.finish({ stars: share >= 0.75 ? 3 : share >= 0.45 ? 2 : 1, share, pts, perfect: share >= 0.99 });
    }
    function strike() { S.sw = 1; S.swHit = false; }
    /** the master at his own work: his own blows, in his own time (0.75–1.1 s apart; quicker once the child is done and looks at him) */
    function masterFrame(dt) {
      const k = S.step; if (k !== 'sheka' && k !== 'triz') return; const left = k === 'sheka' ? S.n2 < S.hits2 : !S.wd[1]; if (!left || S.sw2 > 0) return;
      S.wait2 -= dt * (S.okA ? 2.2 : 1); if (S.wait2 <= 0) { S.sw2 = 1; S.sw2h = false; S.wait2 = 0.35 + Math.random() * 0.4; }
    }
    function masterHit() {
      if (S.step === 'triz') { S.wn2 = (S.wn2 | 0) + 1; wedgeAt(1, S.wn2); return; }
      S.n2++; sfx('chisel'); chips(S.cx2, 4); S.mB.visible = false; S.sB.userData.deep(K.DEEP * S.n2 / S.hits2); posChisel();
      if (S.n2 >= S.hits2) { S.okB = true; const c = S.ch2, p = w(S.cx2, 0.4, 0.1); S.ch2 = null; try { X.sparks(p.x, p.y, p.z, 5); } catch (e) { /* */ } later(320, () => { L.remove(c); hold('uman', null); fist('uman', 1, 0.35); C.act('uman', 'signal'); }); bothDug(); }
    }
    function bothDug() { if (!S.okA) return; if (!S.okB) { A.hint = 'השקע שלך מוכן. האומן מסיים את שלו'; return; } A.hint = more ? 'שקע מוכן. עכשיו המקטע עצמו' : S.seg === 2 ? 'שישה שקעים בשורה ישרה' : 'שקע מרובע: כאן יעמוד העמוד'; next(S.seg === 2 ? 1500 : 1000);  }
    /** a wedge goes down blow by blow: two for each */
    const wedgeAt = (i, n) => { sfx('wood'); S.w0.children[i].position.y = n >= 2 ? 0.12 : 0.26; const p = w(i ? 0.25 : -0.25, 0.25, 0.1); try { X.dust(p.x, p.y, p.z, 3, 1); } catch (e) { /* */ } if (n < 2) return; S.wd[i] = 1; try { X.sparks(p.x, p.y, p.z, 5); } catch (e) { /* */ } if (S.wd[0] && S.wd[1]) { grade(40, 0, 0.8); A.hint = 'העמוד נעול בתוך הרצפה'; next(650); } else A.hint = i ? 'האומן נעץ את הטריז שלו. עכשיו שלך' : 'הטריז שלך נעוץ. האומן מסיים'; };
    function hitNow() {
      A.buzz(20); if (S.step === 'triz') { if (S.wd[0]) return; S.wn = (S.wn | 0) + 1; wedgeAt(0, S.wn); return; }
      if (S.step !== 'sheka' || S.okA) return; sfx('chisel'); const p = w(S.cx, 0.1, 0.1);
      S.n++; S.mA.visible = false; chips(S.cx); try { X.dust(p.x, p.y, p.z, 5, 2); } catch (e) { /* */ }
      S.sA.userData.deep(K.DEEP * S.n / S.hits); posChisel();
      if (S.n >= S.hits) { S.okA = true; const c = S.chP; S.chP = null; grade(40, S.cx, 0.5); later(350, () => { L.remove(c); hold('me', null); }); bothDug(); }
    }

    /** what the finger takes hold of now: the number (or place) that its way is added to */
    const start = () => { const k = S.step; return k === 'hut' ? [S.ex, S.tight] : k === 'siman' ? S.rx : k === 'amud' ? S.px : k === 'peles' ? S.tilt : k === 'amud2' ? S.lean : k === 'sarig' ? S.sp.slice() : k.startsWith('kora') ? S.rp.slice() : 0; };
    const def = {
      build(a) {
        A = a; globalThis.__GADER = (k, seg = 0) => { while (S.seg < seg) { for (const o of L.children) o.visible = true; advance(S.seg + 1); } S.qi = Math.max(0, SEQ[part].findIndex((q) => q[0] === S.seg && q[1] === k)); go(k); }; globalThis.__GADER_S = S; zmanHold(({ N: 'bokerN', NE: 'bokerN', W: 'erevD', SW: 'erevD', C: 'erevD', NW: 'erevN' })[PL] || 'boker'); S.unlow = lowEye(X, ringBand); S.stone = A.mat('#D6C8AA'); G = A.G; L = new THREE.Group(); G.add(L); frameTo(WAY[0]);
        const sp = GADER_ACT.stand(m); A.stand = { x: sp.x, z: sp.z }; hide3(PL, true); if (W3.gold) { S.gold = W3.gold; S.gold.visible = false; }
        // what is here already, and what this visit adds
        Old = more ? new THREE.Group() : K.standing(part - 1); Old.position.copy(L.position); Old.rotation.copy(L.rotation); G.add(Old); Old.updateMatrixWorld(true); S.x0 = STR.x0; if (more) before(); pieces();
        if (part > 1 || more) { const n = part === 2 ? 4 : 5; for (let i = 0; i < n; i++) { const r = K.rail(); r.position.set(4.6 + (i % 3) * 0.05, 0.1 + (i > 2 ? 0.18 : 0), -2.1 - (i % 3) * 0.24); Old.add(r); } }
        C = makeCrew(A, X); twin(C); C.man('uman', 'uman-bniya', 'idle'); globalThis.__GADER_C = C;
        gaderClips([C.men.me && C.men.me.id, 'uman-bniya'].filter(Boolean)).then(() => { S.clips = true; for (const k of ['me', 'uman']) { const F = C.men[k], a = F && F.act; if (a && a[0] === 'g' && a !== 'greet' && a !== 'grind') F.play(a, { restart: true }); } }).catch((e) => console.warn('[gader]', e)); put('me', 3.4, 0.5, 0, 0); put('uman', -1.6, -0.2, 2, 0); S.top = [0, 0, 0];
        if (part === 'b' || part === 2) { S.px = -1.75; S.py = K.DEEP; S.p0.position.set(S.px, S.py, 0); S.p0.visible = true; S.tilt = 0; }
      },
      cam() { const c = CAM[SEQ[part][0][1]], e = w(...c[0]), a = w(...c[1]); X.camera.fov = c[2]; X.camera.updateProjectionMatrix(); return { eye: [e.x, e.y, e.z], aim: [a.x, a.y, a.z] }; },
      ready() { go(SEQ[part][0][1]); },
      at: () => o3(w(1.5, 1, 0)),
      claim(f) {
        S.took = S.t; const k = S.step; if (S.busy || k === 'gal' || k === 'sof' || f.y < 52) return null;
        if (k === 'sheka' || k === 'triz') {
          if (S.sw > 0.25 && k === 'sheka') return 'tap';
          const q = k === 'triz' ? scr(-0.17, 0.35, 0.05) : scr(S.cx, 0.3, 0); if (Math.hypot(q.x - f.x, q.y - f.y) > 190) return 'tap'; if (k === 'triz' ? S.wd[0] : S.okA) return 'tap';
          strike(); return 'tap';
        }
        if (k === 'siman' && S.marked === 0) { S.marked = 1; if (S.seg || more) { S.mA.visible = true; later(420, () => { S.mB.visible = true; sfx('tap'); }); } else S.mB.visible = true; sfx('tap'); grade(S.rsc, SP, 0.3); next(1000); return 'tap'; }
        const p = fin(f); if (!p) return null;
        f.data = { p, gen: S.gen, a: start() }; return 'drag';
      },
      move(f) {
        // (30.12, ירון: he still held the mouse when the rail went in; the old step's numbers broke the next one: no boy, a post without a push, nothing answered.
        //  A finger that stays down now simply goes on with the new step, from where it is)
        if (f.role !== 'drag' || S.busy) return; const p = fin(f); if (!p) return; if (!f.data || f.data.gen !== S.gen) { S.took = S.t; f.data = { p, gen: S.gen, a: start() }; f.x0 = f.x; f.y0 = f.y; return; } const dx = p[0] - f.data.p[0], dy = p[1] - f.data.p[1], a = f.data.a, k = S.step;
        if (k === 'hut') { const x = a[0] + a[1] * 1.1 + dx; S.ex = clamp(x, S.x0 + 0.3, S.xe); S.tight = clamp((x - S.xe) / 1.1, 0, 1); }
        else if (k === 'siman' && S.marked == null) S.rx = clamp(a + dx, -0.9, 1.6);
        else if (k === 'amud') { S.px = clamp(a + dx, -2, 1.2); if (Math.abs(S.px) < 0.07) amudIn(0); }
        else if (k === 'peles') S.tilt = clamp(a + dx * 0.22, -0.24, 0.24);
        else if (k === 'amud2') { S.lean = clamp(a + dx * 0.42, 0, 0.5); if (S.lean < 0.025) amud2In(); }
        else if (k === 'kora' || k === 'kora2') { S.rp = [clamp(a[0] + dx, SP / 2, SP / 2 + 1.9), clamp(a[1] + dy, 0.2, 2.6)]; const y = RAIL_Y[S.ri]; if (Math.abs(S.rp[1] - y) > 0.24) S.rp[0] = Math.max(S.rp[0], SP / 2 + 0.28); if (near(S.rp, [SP / 2, y], 0.12)) railDone(40); }
        else if (k === 'sarig') { S.sp = [clamp(a[0] + dx, 0.2, SP + 1.2), clamp(a[1] + dy, 0.3, 2.6)]; if (near(S.sp, S.tgt, 0.07)) slatDone(0); }
        else if (k === 'dchifa') { S.push = clamp((f.y0 - f.y) / 90, Math.min(1, Math.abs(f.x - f.x0) / 140), 1);  if (S.push >= 1) { S.busy = true; S.shake = 1; sfx('creak'); later(350, () => { sfx('thud'); grade(40, SP / 2, 1.4); A.hint = 'היא לא זזה! הגדר עומדת בתוך הרצפה'; }); later(1500, () => { S.push = 0; finish(); }); } }
      },
      up(f) {
        if (f.role !== 'drag' || S.busy || !f.data || f.data.gen !== S.gen) return; const k = S.step;
        if (k === 'hut') { if (S.tight > 0.8) { S.tight = 1; sfx('rope'); grade(40, S.xe, 1); A.hint = 'חוט מתוח: הגדר תצא ישרה'; next(900); } else S.tight = 0; }
        else if (k === 'siman' && S.marked == null) { const d = Math.abs(S.rx); if (d < 0.32) { S.rsc = d < 0.11 ? 40 : 20; S.rx = 0; S.marked = 0; sfx('wood'); A.hint = 'עכשיו נגיעה אחת מסמנת את השקע הבא'; } else sfx('soft'); }
        else if (k === 'amud') { if (Math.abs(S.px) < 0.3) amudIn(1); }
        else if (k === 'peles') { const d = Math.abs(S.tilt); if (d < 0.045) { S.tilt = 0; sfx('joint'); grade(d < 0.02 ? 40 : 20, 0, 1.6); A.hint = 'ישר כמו החוט'; next(800); } else sfx('soft'); }
        else if (k === 'amud2') { if (S.lean < 0.07) amud2In(); }
        else if (k === 'kora' || k === 'kora2') { if (near(S.rp, [SP / 2, RAIL_Y[S.ri]], 0.36)) railDone(20); }
        else if (k === 'sarig') { const d = Math.hypot(S.sp[0] - S.tgt[0], S.sp[1] - S.tgt[1]); if (d < 0.36) slatDone(d); }
        else if (k === 'dchifa') { S.push = 0; }
      },
      frame(dt) {
        S.t += dt; S.st += dt; if (A.F.size) S.took = S.t; const k = S.step;
        if (S.sw > 0) { S.sw = Math.max(0, S.sw - dt / 0.42); if (!S.swHit && S.sw < 0.58) { S.swHit = true; hitNow(0); } }
        masterFrame(dt);
        if (S.sw2 > 0) { S.sw2 = Math.max(0, S.sw2 - dt / 0.42); if (!S.sw2h && S.sw2 < 0.58) { S.sw2h = true; if (k === 'triz' || (k === 'sheka' && S.ch2)) masterHit(); } }
        if (k === 'hut' || (part === 1 && S.cord && k)) { const T2 = S.tight; S.cord.userData.set([S.x0, STR.y, STR.z], [S.ex, STR.y + (S.ex < S.xe - 0.02 ? 0.45 : 0), STR.z], k === 'hut' ? (1 - T2) * 0.34 : 0); if (k === 'hut') { S.moveBoy(); if (S.tail.visible) S.tail.userData.set([S.ex, STR.y + (S.ex < S.xe - 0.02 ? 0.45 : 0), STR.z], [S.ex + 0.8, S.ex < S.xe - 0.02 ? 0.05 : 1.2, STR.z], S.ex < S.xe - 0.02 ? 0.12 : 0.02); C.act('me', S.tight > 0.05 ? 'pull' : 'idle'); } }
        if (S.ruler) { S.ruler.position.set(S.rx + SP / 2, 0.12, 0.3); if (k === 'siman') put('me', S.rx + SP * 0.55, -0.62, S.rx + SP * 0.55, 3); }
        if (k === 'amud' || k === 'peles') {
          const drop = S.inn ? 0 : K.DEEP; S.py += (drop - S.py) * (1 - Math.exp(-dt * 14)); S.p0.position.set(S.px, S.py, 0); S.p0.rotation.z = -S.tilt;
          const at = (h) => w(S.px - PW / 2 + Math.sin(S.tilt) * h, S.py + Math.cos(S.tilt) * h, 0); if (!S.b0) { S.b0 = true; hold('me', () => ({ R: at(1.25), L: at(0.85), palm: true })); }
          put('me', S.px - 0.95, 0.02, S.px + 3, 0.02); C.act('me', 'idle');
          if (S.anach) { const z = PW / 2 + 0.05, tx = Math.sin(S.tilt) * HT; S.top = [tx, HT + 0.16, z]; peles9(dt, tx, z); }
        }
        if (k === 'amud2' || (S.p1 && S.p1.visible)) { S.p1.position.set(SP, 0, 0); S.p1.rotation.z = -(S.lean || 0); if (k === 'amud2') S.boy2(); }
        if (S.r && (k === 'kora' || k === 'kora2') && !S.busy) { S.r.position.set(S.rp[0], S.rp[1], 0); S.railBoy(); put('uman', S.rp[0] + 1.05, -0.72, S.rp[0] + 1.05, 3); }
        if (k === 'sarig') hisSlat(dt);
        if (S.slat && k === 'sarig' && !S.busy) { S.slat.position.set(S.sp[0], S.sp[1], 0.12); S.slatBoy(); }
        if (S.shake > 0) { S.shake = Math.max(0, S.shake - dt * 1.4); const z = -Math.sin(S.shake * 22) * 0.012 * S.shake; for (const o of Old.children) { if (o.userData.z0 == null) o.userData.z0 = o.position.z; o.position.z = o.userData.z0 + z; } }
        for (let i = S.falls.length - 1; i >= 0; i--) { const q = S.falls[i]; if (q.drop) { q.t += dt * 4; const u = Math.min(1, q.t); q.o.position.y = q.drop[1] + 0.9 * (1 - u * u); if (u >= 1) { sfx('tap'); S.falls.splice(i, 1); } } else { q.v[1] -= 9 * dt; q.o.position.x += q.v[0] * dt; q.o.position.y += q.v[1] * dt; q.o.position.z += q.v[2] * dt; q.o.rotation.x += q.r * dt; if (q.o.position.y < 0.03) { q.o.position.y = 0.03; S.falls.splice(i, 1); } } }
        // the body goes with the work: he leans into the push as far as the finger pushes; his arms rise with the slat
        if (k === 'dchifa' && C.men.me && C.men.me.act === 'gpush') { S.pu = (S.pu || 0) + (S.push - (S.pu || 0)) * (1 - Math.exp(-dt * 10)); C.men.me.scrub(0.03 + 0.42 * S.pu); }
        if (k === 'sarig' && C.men.me && C.men.me.act === 'gslat') C.men.me.scrub(0.42);
        if (S.w) waveFrame(dt); C.frame(dt);
      },
      draw(g) {
        const k = S.step; if (!k || k === 'gal' || k === 'sof') return;
        // the seven steps as small dots: what is done, what is now
        const n = more ? SEQ[part].length : 7, x0 = A.W / 2 + ((n - 1) * 22) / 2; for (let i = 0; i < n; i++) { const d = more ? S.qi : DOTS[k]; A.disc(x0 - i * 22, A.H - 18, i === d ? 8 : 6, i < d ? '#FFD36A' : i === d ? '#FFF6E0' : 'rgba(30,20,10,.55)', 'rgba(60,40,10,.8)', 2); }
        const nb = SEQ[part][SEQ[part].length - 1][0] + 1; for (let i = 0; i < nb; i++) { const x = A.W / 2 + (nb - 1) * 17 - i * 34, y = A.H - 40, on = i < S.seg || (k === 'dchifa'), now = i === S.seg && !on; g.save(); g.lineWidth = 2.5; g.strokeStyle = on || now ? '#FFF6E0' : 'rgba(255,246,224,.45)'; g.fillStyle = on ? '#FFD36A' : 'rgba(30,20,10,.45)'; g.fillRect(x - 13, y - 7, 26, 14); g.strokeRect(x - 13, y - 7, 26, 14); if (on) { g.strokeStyle = 'rgba(90,60,10,.9)'; g.lineWidth = 1.5; for (const [a2, b2] of [[-13, 0], [0, 13], [0, -13], [13, 0]]) { g.beginPath(); g.moveTo(x + a2, y - 7); g.lineTo(x + b2, y + 7); g.stroke(); } } g.restore(); }   // (three sections: done, now, to come)
        if (k === 'peles' && S.lit && S.anach) stars(g, scr(0, HT + 0.1, 0.2), scr(0, 0.15, 0.2), S.lit);
        if (k === 'hut' && S.tight > 0.8) { if (!S.lit) { S.lit = S.t; sfx('chime'); A.buzz([12, 25, 12]); A.hint = 'מנצנץ: החוט מתוח וישר. הרפו'; } stars(g, scr(S.x0, STR.y, STR.z), scr(S.xe, STR.y, STR.z), S.lit, 9); } else if (k === 'hut') S.lit = 0;
        if (S.busy) return;
        // the hand shows the next move while nobody touches
        const idle = S.t - S.took > 1.6 || S.st < 0.1; if (!idle) return;
        const line = (a, b) => { const u = (S.t % 1.7) / 1.7, e = ez(Math.min(1, u * 1.25)); A.seg(a, b, 'rgba(255,226,122,.75)', 5, [10, 9]); g.save(); A.text('👆', a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e + 20, { px: 34, stroke: false }); g.restore(); };
        const tap = (q) => A.hand(q.x, q.y);
        if (k === 'hut') line(scr(S.ex, STR.y + 0.3, STR.z), scr(S.xe + 1.1, STR.y + 0.3, STR.z));
        else if (k === 'siman') { if (S.marked === 0) tap(scr(SP, 0.1, 0)); else line(scr(S.rx + 0.9, 0.2, 0.3), scr(0.9, 0.2, 0.3)); }
        else if (k === 'sheka') { if (!S.okA) tap(scr(S.cx, 0.5, 0)); } else if (k === 'triz') { if (!S.wd[0]) tap(scr(-0.17, 0.4, 0)); }
        else if (k === 'amud') line(scr(S.px, 1.2, 0), scr(0, 1.2, 0));
        else if (k === 'peles') { const h = 1.3; line(scr(Math.sin(S.tilt) * h, h, 0), scr(Math.sin(S.tilt) * h - Math.sign(S.tilt) * 0.7, h, 0)); }
        else if (k === 'kora' || k === 'kora2') line(scr(S.rp[0] - 0.9, S.rp[1], 0), scr(SP / 2 - 0.9, RAIL_Y[S.ri], 0));
        else if (k === 'amud2') line(scr(SP + Math.sin(S.lean) * 1.4, 1.35, 0), scr(SP, 1.35, 0));
        else if (k === 'sarig') line(scr(S.sp[0], S.sp[1], 0), scr(S.tgt[0], S.tgt[1], 0));
        else if (k === 'dchifa') line(scr(SP / 2, 0.6, 0.3), scr(SP / 2, 1.9, 0.3));
      },
      dbg: () => ({ step: S.step, seg: S.seg, busy: S.busy, t: +S.t.toFixed(1), sc: S.sc.slice(), k: S.k, n: S.n, q: S.dq ? S.dq() : null, done: !!S.done }),
      dispose() { for (const t of S.timers) clearTimeout(t); try { C && C.dispose(); } catch (e) { /* */ } try { S.unlow && S.unlow(); } catch (e) { /* */ } zmanHold(null); X.camera.fov = S.fov0; X.camera.updateProjectionMatrix(); hide3(PL, false); if (S.gold) S.gold.visible = true; if (S.H) for (const h of S.H) h.dispose(); },
    };
    /** where the finger must go now, on the screen: [from, to] (the robot plays by it) */
    S.dq = () => { const k = S.step, r = (a) => [Math.round(a.x), Math.round(a.y)], P = (a, b) => [r(a), r(b)];
      if (k === 'hut') return P(scr(S.ex, STR.y, STR.z), scr(S.xe + 1.3, STR.y, STR.z)); if (k === 'siman') return S.marked === 0 ? P(scr(SP, 0.1, 0), scr(SP, 0.1, 0)) : P(scr(S.rx + 1, 0.2, 0), scr(1, 0.2, 0));
      if (k === 'sheka') return S.okA ? null : P(scr(S.cx, 0.2, 0), scr(S.cx, 0.2, 0)); if (k === 'triz') { if (S.wd[0]) return null; const i = -0.17; return P(scr(i, 0.35, 0), scr(i, 0.35, 0)); } if (k === 'amud') return P(scr(S.px, 1, 0), scr(0, 1, 0));
      if (k === 'peles') return P(scr(0, 1.2, 0), scr(-S.tilt / 0.22, 1.2, 0)); if (k === 'kora' || k === 'kora2') return P(scr(S.rp[0], S.rp[1], 0), scr(SP / 2, RAIL_Y[S.ri], 0)); if (k === 'amud2') return P(scr(SP + 0.4, 1.3, 0), scr(SP + 0.4 - S.lean / 0.42 - 0.1, 1.3, 0));
      if (k === 'sarig') return P(scr(S.sp[0], S.sp[1], 0), scr(S.tgt[0], S.tgt[1], 0)); if (k === 'dchifa') return [[400, 280], [400, 160]]; return null; };
    /** the plumb line at work: the bob swings a little when the post is moved and comes to rest; where the post stands true the cord and the bob shine */
    function peles9(dt, tx, z) {
      const v = (tx - (S.tx0 == null ? tx : S.tx0)) / Math.max(dt, 1e-3); S.tx0 = tx; S.swv += (-S.sway * 60 - S.swv * 5 - v * 1.6) * dt; S.sway = clamp(S.sway + S.swv * dt, -0.16, 0.16); if (S.lit) S.sway *= 0.8;
      const bx = tx + S.sway, e = Math.abs(S.tilt), ok = e < 0.045; S.acord.userData.set([tx, HT + 0.16, z], [bx, 0.42, z], 0); S.anach.position.set(bx, 0.12, z);
      const P = S.gap.geometry.attributes.position, zz = z + 0.005; P.setXYZ(0, tx, HT, zz); P.setXYZ(1, tx, 0.1, zz); P.setXYZ(2, Math.sin(S.tilt) * 0.1, 0.1, zz); P.needsUpdate = true; S.gap.material.color.set(ok ? '#FFD84A' : e < 0.09 ? '#F2A12E' : '#E2382A'); S.gap.visible = e > 0.012;
      if (ok !== !!S.lit) { S.lit = ok ? S.t || 1 : 0; const m = ok ? S.gold2 : K.mt().rope; S.acord.traverse((o) => { if (o.isMesh) o.material = m; }); if (ok) { sfx('chime'); A.buzz([12, 25, 12]); if (!S.busy) A.hint = 'מנצנץ: העמוד ישר. הרפו'; } else if (!S.busy) A.hint = 'עוד רווח. הזיזו את העמוד אל החוט'; }
    }
    /** small stars that run along a line of the picture (a to b, screen): the string is tight, the post is true */
    function stars(g, a, b, t0, n = 6) {
      for (let i = 0; i < n; i++) { const u = ((S.t - t0) * 0.9 + i / n) % 1, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, r = (5 + 5 * Math.abs(Math.sin(S.t * 9 + i * 2.1))) * Math.sin(u * Math.PI) + 1.5; g.save(); g.translate(x, y); g.rotate(S.t * 1.5 + i); g.fillStyle = i % 2 ? '#FFFBE6' : '#FFD84A'; g.beginPath(); for (let j = 0; j < 8; j++) { const q = j % 2 ? r * 0.28 : r, w9 = (j * Math.PI) / 4; g.lineTo(Math.cos(w9) * q, Math.sin(w9) * q); } g.closePath(); g.fill(); g.restore(); }
    }
    function amudIn(snap) { S.inn = true; S.psc = snap ? 20 : 40; S.px = 0; S.busy = true; sfx('thud'); later(260, () => { const p = w(0, 0.1, 0); try { X.dust(p.x, p.y, p.z, 8, 2); X.shake(0.15, 0.12); } catch (e) { /* */ } A.pop(A.W / 2, A.H * 0.36, 'נכנס!', '#FFE27A'); }); next(800); }
    function railDone(sc) { const y = RAIL_Y[S.ri]; S.rp = [SP / 2, y]; S.r.position.set(SP / 2, y, 0); S.busy = true; sfx('joint'); grade(sc, SP / 2, y + 0.3); next(600); }
    function amud2In() { S.lean = 0; S.busy = true; sfx('thud'); grade(40, SP, 1.4); S.w1.visible = true; A.hint = more ? 'המקטע עומד' : ['שני עמודים, שתי קורות: שלד של גדר', 'עוד מקטע עומד', 'שלושה מקטעים, ארבעה עמודים'][S.seg]; next(S.seg === 2 ? 1300 : 900); }
    return act3d(m, X, def);
  },
};
