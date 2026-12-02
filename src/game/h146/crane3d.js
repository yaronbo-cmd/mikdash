/* ── build 146 ── h146/crane3d.js — the treadwheel crane of the new stage 02 (Ritmeyer: "a crane operated by a treadwheel lowered the
 * stones into place"), as an act builds it in its own group: two raking legs on the court's floor, the boom over the wall, the trolley on
 * the boom (the guide handle moves it), the rope down to the stone, the treadwheel at the foot (it turns as the rope runs), and the
 * kohen inside it. Built from boxes and cylinders (low-poly, light B). F: the place's frame (h146/geom2.js); seat: { along, y }. */
export const VS = 1 / 16;   // the visual scale of the crane's centimetres (×3: a 1 cm miss is seen; a 40 cm swing 2.5 amot)
export function makeCrane(A, F, o = {}) {
  const T = A.T, wood = A.mat('#8B6A44'), woodD = A.mat('#6E5233'), rope = A.mat('#C9A86A'), iron = A.mat('#4A4038', { metalness: 0.3 }), G = new T.Group(); A.G.add(G);
  const top = o.top || 52, inward = o.inward || 16, floor = o.floor != null ? o.floor : A.ground(F.c.x - F.n.x * inward, F.c.z - F.n.z * inward);
  const base = F.at(o.along || 0, -inward, floor), tip = (along) => F.at(along, 0, top);
  const put = (m, p) => { m.position.set(p.x, p.y, p.z); return m; };
  // the legs and the boom: a frame standing in the court, leaning over the wall (a static frame; the trolley runs along the boom's head)
  const legH = top - floor;
  for (const s of [-1, 1]) { const leg = A.box(0.7, legH, 0.7, wood); const p = F.at((o.along || 0) + s * 5, -inward, floor + legH / 2); put(leg, p); leg.rotation.y = F.yaw; }
  const head = A.box(26, 1.0, 1.0, woodD); put(head, F.at(o.along || 0, -0.5, top + 0.5)); head.rotation.y = F.yaw;   // (the head beam along the wall)
  for (const s of [-1, 1]) { const arm = A.box(1.0, 0.8, inward + 1, wood); put(arm, F.at((o.along || 0) + s * 5, -inward / 2, top + 0.4)); arm.rotation.y = F.yaw; }
  // the treadwheel at the foot of the legs, the kohen's place inside it
  const wheel = new T.Mesh(new T.TorusGeometry(3.4, 0.35, 6, 18), wood); const wp = F.at((o.along || 0) - 8, -inward - 1, floor + 3.8); put(wheel, wp); wheel.rotation.y = F.yaw + Math.PI / 2; wheel.castShadow = true; G.add(wheel);
  const spokes = []; for (let k = 0; k < 4; k++) { const sp = A.box(0.25, 6.8, 0.25, woodD, 0, 0, 0, wheel); sp.rotation.z = (k * Math.PI) / 4; spokes.push(sp); }
  const axle = A.box(0.4, 0.4, 3.0, iron); put(axle, wp); axle.rotation.y = F.yaw + Math.PI / 2;
  // the trolley, the rope, the hook block
  const trolley = A.box(1.6, 0.9, 1.8, iron), ropeM = A.cyl(0.07, 1, rope), block = A.box(0.8, 0.8, 0.8, iron);
  const st = { G, wheel, trolley, rope: ropeM, block, top, floor, base, wheelAt: wp, turn: 0 };
  /** the hook over `along` (amot on the frame), the stone's top at y: the rope from the trolley down to it */
  st.set = (along, y, out = 0) => {
    const t = tip(along), b = F.at(along, out, y);
    put(trolley, { x: t.x, y: top + 0.05, z: t.z }); trolley.rotation.y = F.yaw;
    const L = Math.max(0.2, top - y); ropeM.scale.set(1, L, 1); put(ropeM, { x: (t.x + b.x) / 2, y: (top + y) / 2, z: (t.z + b.z) / 2 });
    ropeM.lookAt(b.x, b.y, b.z); ropeM.rotateX(Math.PI / 2);
    put(block, { x: b.x, y: y + 0.6, z: b.z });
  };
  st.spin = (dv) => { st.turn += dv * 0.6; wheel.rotation.z = st.turn; };
  /** the kohen in the treadwheel (the player's figure; the director's hero) */
  st.kohen = (X) => { try { X.kohen(true); X.hero.setPos(wp.x, wp.z, F.yaw); } catch (e) { /* */ } };
  return st;
}
