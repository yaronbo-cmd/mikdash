/* ── s173 (build 173) ── sod/model.js — "סוד גניזת הארון", parts 1–3 (to see, to knock, to bow): every rule of the grey prototype,
 * pure (no three.js, no DOM), tested by tools/s173/test-model.mjs. Spec docs/specs/sod-haaron-he.md v1.3.1 §4, §6–§8, §14.3, §15.1.
 * Every place from BOOK.sod (rule 65). The numbers the spec calls "ערך פתיחה" are in CAL; the programmer may tune each ±30% on the
 * phone and writes the final value in the baton's mechanics table (docs/makel/bniya-173-he.md). ── /s173 ── */
import { BOOK } from '../world/grid.js';

export const SOD = BOOK.sod;
export const FLOOR = SOD.floor;
const D2R = Math.PI / 180;

/** the opening values (spec §4: "ערך פתיחה"; ±30% allowed after the phone test) and the spec's fixed numbers */
export const CAL = {
  // touch (§4): the game's own tap travel (h130/wood.js K.TAP = 12 px) is the touch slop; a tap ≤ 250 ms; 300 ms between taps
  slop: 12, tapMs: 250, tapGapMs: 300,
  // haptics (§4): Tick, Click, the long one
  tick: 10, click: 25, long: 120,
  // part 1 (§6): the stand's radius, the window, the pull's last degrees and its time
  standR: SOD.stand.r, seeDeg: 15, snapDeg: 3, snapT: 0.3,
  // part 2 (§7): a slab within 3 amot of the child; two knocks on the odd one make it known; the seams' gold for a second
  knockR: 3, knocksToKnow: 2, glowT: 1,
  // part 3 (§8, §4): within 2 amot of the known slab; the two zones (40% of the width each side, the lower 45% of the height);
  // locked after 0.8 s, done after 1.5 s; before the lock a thumb may drift 2 × the slop
  bowR: 2, zoneW: 0.4, zoneH: 0.45, lockT: 0.8, bowT: 1.5, bowSlopK: 2,
  // the first peak: the 13 lights light one by one, faster and faster (§8: 4 × 0.34, 6 × 0.26, 3 × 0.18 ≈ 3.5 s); the repeat ≈ 3 s
  lightGaps: [0.34, 0.34, 0.34, 0.34, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.18, 0.18, 0.18], repeatT: 3,
  pts: 40,
};

/** the floor's tiles: 2 × 2 amot, laid so that the odd slab (BOOK.sod.slab) is one of them; i, j count from the slab */
export const TILE = SOD.slab.size;
export function tileOf(x, z) { const i = Math.round((x - SOD.slab.x) / TILE), j = Math.round((z - SOD.slab.z) / TILE); return { i, j, x: SOD.slab.x + i * TILE, z: SOD.slab.z + j * TILE, odd: i === 0 && j === 0 }; }
/** the tiles of the wood chamber (their middles inside it) */
export function chamberTiles() {
  const C = SOD.chamber, out = [];
  for (let i = Math.ceil((C.x0 - SOD.slab.x) / TILE); SOD.slab.x + i * TILE <= C.x1; i++)
    for (let j = Math.ceil((C.z0 - SOD.slab.z) / TILE); SOD.slab.z + j * TILE <= C.z1; j++) out.push({ i, j, x: SOD.slab.x + i * TILE, z: SOD.slab.z + j * TILE, odd: i === 0 && j === 0 });
  return out;
}

const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
/** the horizontal heading of a direction (x east, z south): 0 = toward −z (north), growing toward +x … in radians */
export const headingOf = (dx, dz) => Math.atan2(dx, -dz);

/**
 * part 1, "לראות" (§6, the rule also used by §9's jumps): the child at (x, z), the camera's horizontal look direction (fx, fz).
 * The distance is measured on the floor between the child and the stand's middle; the exact angle is the heading from the stand to
 * the target (the slab's middle); the deviation is the horizontal difference between it and the camera's look. The camera's pitch is
 * free. Returns { d, inside, dev (degrees), a (0 … 1: how far the seams have aligned), snap (≤ 3°), turn (radians the camera's look
 * must turn to be exact, signed) }.
 */
export function seeOf(x, z, fx, fz, stand = SOD.stand, target = SOD.slab, cal = CAL) {
  const d = Math.hypot(x - stand.x, z - stand.z), inside = d <= cal.standR;
  const want = headingOf(target.x - stand.x, target.z - stand.z), have = headingOf(fx, fz);
  const turn = wrap(want - have), dev = Math.abs(turn) / D2R;
  const a = inside && dev <= cal.seeDeg ? 1 - dev / cal.seeDeg : 0;
  return { d, inside, dev, a, snap: inside && dev <= cal.snapDeg, turn };
}

/**
 * part 2, "להקיש" (§7): a tap of the right thumb on a tile. st = the save's sod object (slabKnocks …); kid = { x, z }; tile = tileOf();
 * now = ms. Returns { ev: 'far' | 'soon' | 'plain' | 'odd', known (this knock made the slab known), knocks }. Never a penalty.
 */
export function knock(st, kid, tile, now, run, cal = CAL) {
  const nx = Math.max(tile.x - TILE / 2, Math.min(kid.x, tile.x + TILE / 2)), nz = Math.max(tile.z - TILE / 2, Math.min(kid.z, tile.z + TILE / 2));
  if (Math.hypot(kid.x - nx, kid.z - nz) > cal.knockR) return { ev: 'far', known: false, knocks: st.slabKnocks };
  if (run.lastTap != null && now - run.lastTap < cal.tapGapMs) return { ev: 'soon', known: false, knocks: st.slabKnocks };
  run.lastTap = now;
  if (!tile.odd) return { ev: 'plain', known: false, knocks: st.slabKnocks };
  const before = st.slabKnocks || 0;
  st.slabKnocks = Math.min(cal.knocksToKnow, before + 1);
  return { ev: 'odd', known: before < cal.knocksToKnow && st.slabKnocks >= cal.knocksToKnow, knocks: st.slabKnocks };
}
export const isKnown = (st, cal = CAL) => (st.slabKnocks || 0) >= cal.knocksToKnow;
/** may the child bow here? (§8: within 2 amot of the known slab's middle) */
export const canBow = (st, kid, cal = CAL) => isKnown(st, cal) && Math.hypot(kid.x - SOD.slab.x, kid.z - SOD.slab.z) <= cal.bowR;

/** the two zones of the bow (§4): left = the left 40% of the width and the lower 45% of the height; right the same on the right */
export function zoneOf(px, py, W, H, cal = CAL) {
  if (py < H * (1 - cal.zoneH)) return null;
  if (px <= W * cal.zoneW) return 'L';
  if (px >= W * (1 - cal.zoneW)) return 'R';
  return null;
}

/**
 * part 3, "להשתחוות" (§8, §4 "מצב השתחוויה"): a small machine. bow.step(t, touches, W, H, allowed) each frame with the touches now
 * on the screen [{ id, x, y }]; it enters the moment both zones are touched (whoever came first: no joining window) and takes those
 * two ids; the clock starts then. Before the lock (0.8 s) a thumb that drifts more than 2 × the slop cancels; after it only a lift
 * does. A lift (or pointercancel: the caller drops the touch) cancels before the end. Done at 1.5 s.
 * Returns the event of this step: null | 'enter' | 'lock' | 'cancel' | 'done'. bow.phase: 'idle' | 'hold' | 'locked' | 'done'.
 */
export function createBow(cal = CAL) {
  const B = { phase: 'idle', t0: 0, ids: null, start: null, p: 0, reason: null, spent: new Set() };   // (spent: the thumbs of a cancelled bow — they must lift before they can start one again, or a drift would only restart it)
  B.step = (t, touches, W, H, allowed) => {
    if (B.phase === 'done') return null;
    for (const id of [...B.spent]) if (!touches.some((q) => q.id === id)) B.spent.delete(id);
    if (B.phase === 'idle') {
      if (!allowed) return null;
      const L = touches.find((q) => !B.spent.has(q.id) && zoneOf(q.x, q.y, W, H, cal) === 'L'), R = touches.find((q) => !B.spent.has(q.id) && zoneOf(q.x, q.y, W, H, cal) === 'R');
      if (!L || !R) return null;
      B.phase = 'hold'; B.t0 = t; B.ids = [L.id, R.id]; B.start = { [L.id]: [L.x, L.y], [R.id]: [R.x, R.y] }; B.p = 0; B.reason = null;
      return 'enter';
    }
    const cur = B.ids.map((id) => touches.find((q) => q.id === id));
    if (cur.some((q) => !q)) { for (const id of B.ids) B.spent.add(id); B.phase = 'idle'; B.reason = 'lift'; B.p = 0; return 'cancel'; }
    const el = t - B.t0;
    if (B.phase === 'hold') {
      const drift = Math.max(...cur.map((q) => Math.hypot(q.x - B.start[q.id][0], q.y - B.start[q.id][1])));
      if (drift > cal.slop * cal.bowSlopK) { for (const id of B.ids) B.spent.add(id); B.phase = 'idle'; B.reason = 'drift'; B.p = 0; return 'cancel'; }
      if (el >= cal.lockT) { B.phase = 'locked'; B.p = el / cal.bowT; return 'lock'; }
    }
    B.p = Math.min(1, el / cal.bowT);
    if (B.phase === 'locked' && el >= cal.bowT) { B.phase = 'done'; B.p = 1; return 'done'; }
    return null;
  };
  B.owns = (id) => B.phase !== 'idle' && B.phase !== 'done' && !!B.ids && B.ids.includes(id);
  B.reset = () => { B.phase = 'idle'; B.ids = null; B.start = null; B.p = 0; };
  return B;
}

/** the times (s, from the peak's start) at which the 13 lights light (§8); repeat = the 3-second version of a later visit */
export function lightTimes(repeat = false, cal = CAL) {
  const out = []; let t = 0;
  const k = repeat ? (cal.repeatT * 0.5) / cal.lightGaps.reduce((a, b) => a + b, 0) : 1;
  for (const g of cal.lightGaps) { t += g * k; out.push(+t.toFixed(3)); }
  return out;
}

/** the save (spec §15.1: the key `sod` of the player's save; in the prototype its own key, no game points) */
export function freshSod() {
  return { slabKnocks: 0, bowed: false, lineSeg: 0, lineLights: 0, jump1: false, jump2: false, arcProgress: 0, arcDone: false, ch81: 0, ch81Paid: false,
    disc: [false, false, false, false, false, false], bucketLevel: 0, bucketBest: [0, 0, 0], whispers: 0, goldSeal: false, match: [false, false, false], nightLevel: 0, nightDone: false, visited: false, wayPaid: false };
}
/** the bow's reward: once only (§14.3: every score of the secret is given once); bowed → lineSeg 1 (§15.1) */
export function bowDone(st, cal = CAL) {
  const first = !st.bowed;
  st.bowed = true; if ((st.lineSeg || 0) < 1) st.lineSeg = 1;
  return { first, pts: first ? cal.pts : 0, title: first ? 'יודע הסוד' : null };
}

/** the test links (§15.2): #sod=slab — a clean save, the chamber built, the child at its door; #sod=bow — the slab known, the child
 *  by it. &chozer = a later visit (bowed already: the 3-second version, no points) */
export function linkState(hash) {
  const h = String(hash || '').replace(/^#/, ''), q = new URLSearchParams(h.replace(/#/g, '&'));
  const mode = q.get('sod') || 'slab', st = freshSod();
  let kid = { x: SOD.line[0].x, z: SOD.line[0].z + 3, h: 0 };   // (h: the heading, headingOf's sense; outside the door, facing in)
  if (mode === 'bow') { st.slabKnocks = CAL.knocksToKnow; kid = { x: SOD.slab.x + 0.9, z: SOD.slab.z + 1.5, h: headingOf(-0.9, -1.5) }; }
  if (q.has('chozer')) { st.slabKnocks = CAL.knocksToKnow; st.bowed = true; st.lineSeg = 1; }
  return { mode, st, kid };
}
