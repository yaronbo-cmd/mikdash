/* ── bitul 0–2 (26.12.2026) ── olam/tnu-siyum2.js — what the cut of stage 2's two event visits promised in their place
 * (docs/brainstorm/bitul-0-2/06-hagdara-kod-he.md, "layla" and "memune"), at the stage's end, before the gold round of the ring:
 *   mashgiach(X, C)  the works' overseer comes along the wall, hangs his plumb line by the closing stone, turns to the child and nods
 *   geshemShachar(X) a night of rain over the finished wall, then the dawn ("והיו יורדין גשמים בלילה, למחר נשבה הרוח ונתפזרו העבים
 *                    וזרחה החמה והשכימו כולן ויצאו למלאכתן", Ta'anit 23a, said of Herod's building of the Temple)
 * No play in either; a tap goes on. ?tnufa=0 = the two visits as they were, and none of this. */
import { swapDmut } from '../dmuyot/index.js';
import { closingFrame, TH } from '../h146/geom2.js';

const NEXT = 14;   // (amot along the wall: where he comes from)
const FACE = -(TH / 2 + 0.6);   // (the wall's inner face with its bosses)
const ease = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };

/** @param C { near(on), tapOr(ms) → true when tapped } the pack's own helpers */
export async function mashgiach(X, C) {
  const T = X.THREE, F = closingFrame(), G = new T.Group(); G.name = 'siyum2-mashgiach'; X.props.root.add(G);
  const gy = (p) => { try { return X.ground(p.x, p.z); } catch (e) { return 0; } };
  const man = new T.Group(), body = new T.Mesh(new T.BoxGeometry(1, 3.5, 0.8), new T.MeshStandardMaterial({ color: '#7A6248' })); body.position.y = 1.75; man.add(body); G.add(man);
  man.userData.own7 = true;
  // the plumb: a cord from his hand and a lead bob at its end, a hand's breadth from the stone
  const cord = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1, 5), new T.MeshStandardMaterial({ color: '#E9DDBF' })), bob = new T.Mesh(new T.ConeGeometry(0.17, 0.5, 10), new T.MeshStandardMaterial({ color: '#6C7078', metalness: 0.5, roughness: 0.45 }));
  bob.rotation.x = Math.PI; cord.visible = bob.visible = false; G.add(cord, bob);
  const P = { u: 0, turn: 0, nod: 0, hold: 0 }, A = F.at(NEXT, FACE - 3), B = F.at(1.6, FACE - 2), W = F.at(1.6, 0), H = F.at(-3.4, FACE - 6.5);
  const yawTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z), yW = yawTo(B, W), yH = yawTo(B, H), yG = yawTo(A, B);
  const near = (a, b) => b + Math.round((a - b) / (2 * Math.PI)) * 2 * Math.PI, hand = new T.Vector3(), q0 = new T.Quaternion(), ax = new T.Vector3(1, 0, 0);
  let D = null; try { D = swapDmut(man, 'menahel-avoda', { height: 3.5, face: '+z', y: 0 }); } catch (e) { D = null; }
  man.userData.dmutReach = () => {
    if (D && P.nod > 0) { const h = D.bone('head'); if (h) { q0.setFromAxisAngle(ax, 0.42 * Math.max(0, Math.sin(P.nod * Math.PI * 2))); h.quaternion.multiply(q0); h.updateMatrixWorld(true); } }
    return P.hold > 0.01 ? { R: hand, L: null } : null;
  };
  let raf = 0, end = false, t1 = 0; const t0 = performance.now();
  const place = () => {
    const u = ease(P.u), x = A.x + (B.x - A.x) * u, z = A.z + (B.z - A.z) * u, y = gy({ x, z });
    man.position.set(x, y, z);
    const a = P.u < 0.97 ? yG : near(yG, yW) + 0, w = near(yG, yW) + (near(yH, near(yG, yW)) - near(yG, yW)) * ease(P.turn);
    man.rotation.y = P.u < 0.97 ? a : w;
    const h = F.at(1.6, FACE - 0.75); hand.set(h.x, y + 3.35, h.z);
    const on = P.hold > 0.6; cord.visible = bob.visible = on;
    if (on) { const s = 0.06 * Math.exp(-(P.hold - 0.6) * 1.2) * Math.sin(P.hold * 7), L = 2.5; cord.scale.y = L; cord.position.set(h.x, hand.y - L / 2, h.z); cord.rotation.z = s; bob.position.set(h.x + Math.sin(s) * L, hand.y - L - 0.2, h.z); }
  };
  // (everything by the clock and not by the frames: a slow phone sees fewer pictures of the same few seconds)
  const tick = () => {
    const t = (performance.now() - t0) / 1000;
    P.u = Math.min(1, t / 3.2); P.hold = t > 3.2 && !t1 ? t - 3.2 : 0;
    const n = t1 ? (performance.now() - t1) / 1000 : 0;   // (he turns to the child when the words do)
    P.turn = Math.min(1, n / 0.7); P.nod = n > 0.8 && n < 2.6 ? (n - 0.8) / 0.9 : 0;
    place(); if (!end) raf = requestAnimationFrame(tick);
  };
  place(); raf = requestAnimationFrame(tick);
  try {
    C.near(true); X.hero.setPos(H.x, H.z, yawTo(H, B));
    const e = F.at(-9, FACE - 15), a = F.at(0, FACE - 1), g = gy(a);
    X.shot([e.x, gy(e) + 6, e.z], [a.x, g + 3.6, a.z], 1.1);
    X.line('מנהל העבודה בא לבדוק את הקיר באנך, חוט עם משקולת', 0);
    if (!await C.tapOr(7300)) { t1 = performance.now(); X.line('הקיר ישר! הוא מהנהן אליך', 0); try { X.play('chime'); X.sparks(W.x, g + 4, W.z, 10); } catch (er) { /* */ } await C.tapOr(3400); }
  } finally { X.line(''); C.near(false); end = true; cancelAnimationFrame(raf); setTimeout(() => { try { G.parent && G.parent.remove(G); G.traverse((n) => { if (n.isMesh && !n.isSkinnedMesh && [body, cord, bob].includes(n)) { n.geometry.dispose(); n.material.dispose(); } }); } catch (er) { /* */ } }, 900); }
}

/** @param C { env: { setTime, rain, restoreTime }, tapOr(ms) } */
export async function geshemShachar(X, C) {
  const E = C.env, call = (k, ...a) => { try { if (E[k]) E[k](...a); } catch (e) { /* */ } }, F = closingFrame();
  const e = F.at(-30, -36), a = F.at(6, 0), ey = (() => { try { return X.ground(e.x, e.z); } catch (er) { return 0; } })(); let crew = null;
  try {
    X.shot([e.x, ey + 13, e.z], [a.x, ey + 7, a.z], 1.4);
    call('setTime', 'night'); call('rain', true); try { X.play('splash'); } catch (er) { /* */ }
    X.line('בלילה יורד גשם על החומה החדשה', 0);
    const skip = await C.tapOr(5600);
    call('rain', false); call('setTime', 'dawn');
    if (!skip) { crew = oleh(X, F); X.line('בבוקר הרוח מפזרת את העננים, השמש זורחת, וכולם יוצאים למלאכה (תענית כג, א)', 0); await C.tapOr(6200); }
  } finally { call('rain', false); call('restoreTime'); X.line(''); if (crew) crew(); }
}

/** the dawn's workers: five builders walk along the wall to their work, each at his own pace; → a function that takes them away */
function oleh(X, F) {
  const T = X.THREE, G = new T.Group(); G.name = 'siyum2-olim'; X.props.root.add(G); const t0 = performance.now(); let end = false, raf = 0;
  const men = [['uman-bniya', 6, 7, 4.1], ['banai-tzair', 11, 9.5, 3.6], ['banai-chason', 1, 11.5, 3.8], ['banai-tzair-kachol', 16, 6.2, 4.4], ['banai-zaken', 21, 10.5, 3.2]].map(([id, along, out, v]) => {
    const g = new T.Group(), b = new T.Mesh(new T.BoxGeometry(1, 3.5, 0.8), new T.MeshBasicMaterial({ visible: false })); b.position.y = 1.75; g.add(b); g.userData.own7 = true; G.add(g);
    try { swapDmut(g, id, { height: 3.5, face: '+z', y: 0 }); } catch (e) { /* */ }
    return { g, b, along, out: -(TH / 2) - out, v };
  });
  const p0 = F.at(0, 0), p1 = F.at(-1, 0), yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
  const tick = () => {
    const t = (performance.now() - t0) / 1000;
    for (const m of men) { const p = F.at(m.along - m.v * t, m.out); let y = 0; try { y = X.ground(p.x, p.z); } catch (e) { /* */ } m.g.position.set(p.x, y, p.z); m.g.rotation.y = yaw; }
    if (!end) raf = requestAnimationFrame(tick);
  };
  tick();
  return () => { end = true; cancelAnimationFrame(raf); if (G.parent) G.parent.remove(G); for (const m of men) { m.b.geometry.dispose(); m.b.material.dispose(); } };
}
