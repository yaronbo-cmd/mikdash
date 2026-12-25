/* ── build 146 ── h146/crane3d.js — the treadwheel crane of the new stage 02 (Ritmeyer: "a crane operated by a treadwheel lowered the
 * stones into place"), as an act builds it in its own group: two raking legs on the court's floor, the boom over the wall, the trolley on
 * the boom (the guide handle moves it), the rope down to the stone, the treadwheel at the foot (it turns as the rope runs), and the
 * kohen inside it. Built from boxes and cylinders (low-poly, light B). F: the place's frame (h146/geom2.js); seat: { along, y }. */
import { MNOF, chizuk } from '../olam/tnu-chizuk.js';   // ── tzevet-10 ── (what holds it up; ?mnof=0 = as before)
export const VS = 1 / 16;   // the visual scale of the crane's centimetres (×3: a 1 cm miss is seen; a 40 cm swing 2.5 amot)
export function makeCrane(A, F, o = {}) {
  const T = A.T, wood = A.mat('#8B6A44'), woodD = A.mat('#6E5233'), rope = A.mat('#C9A86A'), iron = A.mat('#4A4038', { metalness: 0.3 }), G = new T.Group(); A.G.add(G);
  const top = o.top || 52, inward = o.inward || 16, floor = o.floor != null ? o.floor : A.ground(F.c.x - F.n.x * inward, F.c.z - F.n.z * inward);
  const base = F.at(o.along || 0, -inward, floor), tip = (along) => F.at(along, 0, top);
  const put = (m, p) => { m.position.set(p.x, p.y, p.z); return m; };
  // the legs and the boom: a frame standing in the court, leaning over the wall (a static frame; the trolley runs along the boom's head)
  const legH = top - floor;
  for (const s of [-1, 1]) { const leg = A.box(MNOF ? 1.2 : 0.7, legH, MNOF ? 1.2 : 0.7, wood); const p = F.at((o.along || 0) + s * 5, -inward, floor + legH / 2); put(leg, p); leg.rotation.y = F.yaw; }
  const head = A.box(26, 1.0, 1.0, woodD); put(head, F.at(o.along || 0, -0.5, top + 0.5)); head.rotation.y = F.yaw;   // (the head beam along the wall)
  for (const s of [-1, 1]) { const arm = A.box(1.0, 0.8, inward + 1, wood); put(arm, F.at((o.along || 0) + s * 5, -inward / 2, top + 0.4)); arm.rotation.y = F.yaw; }
  // the treadwheel at the foot of the legs, the kohen's place inside it
  // ── tnufa ── (ירון 23.12: "המתקנים לא נראים עובדים… בגרסה הראשונה הכננת הייתה טובה יותר") a real treadwheel: 5 amot in radius (two men
  //  walk in it), two rims joined by treads, eight spokes, raking braces from the legs to the head, a drum on the axle and the haul rope
  //  from the drum up to the head beam's pulley. ?tnufa=0 = build 146's small wheel. ──
  const TNU = (() => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } })();
  const WR = TNU ? 5 : 3.4; let runFrom = null;
  const wheel = new T.Mesh(new T.TorusGeometry(WR, 0.35, 6, 24), wood); const wp = F.at((o.along || 0) - 8, -inward - 1 - (TNU ? 1.5 : 0), floor + WR + 0.4); put(wheel, wp); wheel.rotation.y = F.yaw + Math.PI / 2; wheel.castShadow = true; G.add(wheel);
  const spokes = []; for (let k = 0; k < (TNU ? 8 : 4); k++) { const sp = A.box(0.25, WR * 2, 0.25, woodD, 0, 0, 0, wheel); sp.rotation.z = (k * Math.PI) / (TNU ? 8 : 4); spokes.push(sp); }
  if (TNU) {
    const rim2 = new T.Mesh(new T.TorusGeometry(WR, 0.3, 6, 24), wood); rim2.position.z = 2.4; rim2.castShadow = true; wheel.add(rim2);
    for (let k = 0; k < 8; k++) { const sp = A.box(0.22, WR * 2, 0.22, woodD, 0, 0, 2.4, wheel); sp.rotation.z = (k * Math.PI) / 8; }
    for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2, tr = A.box(0.5, 0.18, 2.6, woodD, Math.cos(a) * (WR - 0.2), Math.sin(a) * (WR - 0.2), 1.2, wheel); tr.rotation.z = a; }
    for (const s of [-1, 1]) { const br = A.box(0.5, Math.hypot(legH, 8), 0.5, woodD); put(br, F.at((o.along || 0) + s * 9, -inward, floor + legH / 2)); br.rotation.y = F.yaw; br.rotateZ(s * Math.atan2(8, legH)); }
    let hubW = null;
    if (MNOF) {   // ── tzevet-10 ── (K1-19…21) the axle rests on a stand at each side of the wheel, the drum sits on it outside the wheel; stays hold the legs back
      const HG = new T.Group(); put(HG, wp); HG.rotation.y = F.yaw + Math.PI / 2; G.add(HG); const Z = chizuk(T, HG), yf = -WR - 0.4;
      for (const z of [-1.0, 3.4]) { for (const x of [-3.4, 3.4]) Z.rod([x, yf, z], [0, 0.1, z], 0.5); Z.rod([-3.8, yf + 0.15, z], [3.8, yf + 0.15, z], 0.36, 'dark'); }
      Z.rod([0, 0, -1.5], [0, 0, 6.2], 0.4, 'dark'); for (const x of [-2.4, 2.4]) Z.rod([x, yf, 5.9], [0, 0.1, 5.9], 0.4); const dr = new T.Mesh(new T.CylinderGeometry(1, 1, 1.7, 14), rope); dr.rotation.x = Math.PI / 2; dr.position.z = 4.7; dr.castShadow = true; HG.add(dr);
      HG.updateMatrixWorld(true); hubW = HG.localToWorld(new T.Vector3(0, 1, 4.7)); if (G.parent) G.worldToLocal(hubW);
      const ZG = chizuk(T, G), P = (a, d, y) => { const p = F.at((o.along || 0) + a, d, y); return [p.x, p.y, p.z]; };
      for (const s of [-1, 1]) { const q = F.at((o.along || 0) + s * 14, -inward - 26); let gy = floor; try { gy = A.ground(q.x, q.z); } catch (e) { /* */ } if (!(Math.abs(gy - floor) < 12)) gy = floor; ZG.stay(P(s * 5, -inward, top), [q.x, gy, q.z], 0.16); ZG.rod(P(s * 5, -inward, top - 12), P(s * 5, -3, top), 0.6, 'dark'); }
    }
    const drum = A.cyl(1.0, 3.2, iron); drum.visible = !MNOF; put(drum, F.at((o.along || 0) - 8 + 0, -inward - 1 - 1.5, floor + WR + 0.4)); drum.rotation.x = Math.PI / 2; drum.rotation.z = F.yaw;
    const haul = A.cyl(0.08, 1, rope), a = hubW || F.at((o.along || 0) - 8, -inward - 1.5, floor + WR + 1.4), b = F.at((o.along || 0) - 5, -inward / 2, top + 0.4);
    haul.scale.set(1, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), 1); put(haul, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 }); haul.lookAt(b.x, b.y, b.z); haul.rotateX(Math.PI / 2);
    const pul = A.cyl(0.7, 0.5, iron); put(pul, b); pul.rotation.x = Math.PI / 2; if (MNOF) runFrom = b;
  }
  const axle = A.box(0.4, 0.4, 3.0, iron); put(axle, wp); axle.rotation.y = F.yaw + Math.PI / 2;
  const run = MNOF && runFrom ? A.cyl(0.07, 1, rope) : null;   // ── tzevet-10 ── (K1-21: the same rope goes on from the pulley to the trolley and down to the stone)
  // the trolley, the rope, the hook block
  const trolley = A.box(1.6, 0.9, 1.8, iron), ropeM = A.cyl(0.07, 1, rope), block = A.box(0.8, 0.8, 0.8, iron);
  const st = { G, wheel, trolley, rope: ropeM, block, top, floor, base, wheelAt: wp, wheelR: WR, turn: 0 };
  /** the hook over `along` (amot on the frame), the stone's top at y: the rope from the trolley down to it */
  st.set = (along, y, out = 0) => {
    const t = tip(along), b = F.at(along, out, y);
    put(trolley, { x: t.x, y: top + 0.05, z: t.z }); trolley.rotation.y = F.yaw;
    if (run) { const q = { x: t.x, y: top + 0.4, z: t.z }, l = Math.hypot(q.x - runFrom.x, q.y - runFrom.y, q.z - runFrom.z) || 0.01; run.scale.set(1, l, 1); put(run, { x: (q.x + runFrom.x) / 2, y: (q.y + runFrom.y) / 2, z: (q.z + runFrom.z) / 2 }); run.lookAt(q.x, q.y, q.z); run.rotateX(Math.PI / 2); }
    const L = Math.max(0.2, top - y); ropeM.scale.set(1, L, 1); put(ropeM, { x: (t.x + b.x) / 2, y: (top + y) / 2, z: (t.z + b.z) / 2 });
    ropeM.lookAt(b.x, b.y, b.z); ropeM.rotateX(Math.PI / 2);
    put(block, { x: b.x, y: y + 0.6, z: b.z });
  };
  st.spin = (dv) => { st.turn += dv * 0.6; wheel.rotation.z = st.turn; };
  /** the kohen in the treadwheel (the player's figure; the director's hero) */
  st.kohen = (X) => { try { X.kohen(true); X.hero.setPos(wp.x, wp.z, F.yaw); } catch (e) { /* */ } };
  return st;
}
