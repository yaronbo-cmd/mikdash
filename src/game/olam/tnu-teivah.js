/* ── tzevet-10 ── olam/tnu-teivah.js — the closed boxes the craftsmen were let down in, so that they would not feast their eyes on the
 * Holy of Holies (Middot 4:5; object 105: one lit sheet of brown). boxWood = its inner boards, lit warm from the lamp's side; boxLamp =
 * the clay lamp on its bracket beside the opening (unlit materials: the room round it is black); hangingBox = the box from outside: boards,
 * corner posts, iron straps, a roof, four ropes that meet at a ring under the hoisting rope. */
const TAU = Math.PI * 2, R = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function boxWood(T) {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), r = R(90210), W = S / 4;
  for (let i = 0; i < 4; i++) {
    const b = 0.86 + r() * 0.28, x0 = i * W; g.fillStyle = `rgb(${96 * b},${64 * b},${35 * b})`; g.fillRect(x0, 0, W, S);
    const kx = x0 + W * (0.3 + r() * 0.4), ky = S * r();
    for (let j = 0; j < 26; j++) { const x = x0 + (j + r()) / 26 * W; g.strokeStyle = r() < 0.6 ? `rgba(28,14,4,${0.1 + r() * 0.24})` : `rgba(255,206,140,${0.05 + r() * 0.1})`; g.lineWidth = 0.6 + r() * 2.2; g.beginPath(); for (let y = 0; y <= S; y += 16) { const d = Math.exp(-(((y - ky) / 46) ** 2)) * 14 * Math.sign(x - kx || 1) * Math.exp(-Math.abs(x - kx) / 26); g.lineTo(Math.min(x0 + W, Math.max(x0, x + d + Math.sin(y / 70 + j) * 2)), y); } g.stroke(); }
    g.fillStyle = 'rgba(30,14,4,.75)'; g.beginPath(); g.ellipse(kx, ky, 6, 9, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(x0, 0, 4, S); g.fillStyle = 'rgba(255,214,150,.18)'; g.fillRect(x0 + 4, 0, 2.5, S);
    for (const y of [38, S - 38]) for (const x of [x0 + 22, x0 + W - 18]) { g.fillStyle = '#120A04'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.fillStyle = 'rgba(220,190,150,.5)'; g.beginPath(); g.arc(x - 1.4, y - 1.6, 1.6, 0, TAU); g.fill(); }
  }
  const t = new T.CanvasTexture(cv); if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function boxLamp(T, parent, [x, y, z]) {
  const g = new T.Group(); g.position.set(x, y, z); parent.add(g); const m = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, fog: false, ...o });
  const put = (geo, mat, px = 0, py = 0, pz = 0) => { const q = new T.Mesh(geo, mat); q.position.set(px, py, pz); g.add(q); return q; };
  put(new T.BoxGeometry(0.13, 0.014, 0.05), m('#8A5C30'), 0, -0.02, 0.005); put(new T.BoxGeometry(0.016, 0.05, 0.03), m('#5E3C1C'), 0, -0.05, 0.012);
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; const c = cv.getContext('2d'), q = c.createLinearGradient(0, 0, 0, 32); q.addColorStop(0, '#E8A56A'); q.addColorStop(0.5, '#B06A3A'); q.addColorStop(1, '#5A2E16'); c.fillStyle = q; c.fillRect(0, 0, 64, 32); const cm = new T.CanvasTexture(cv); if (T.SRGBColorSpace) cm.colorSpace = T.SRGBColorSpace;
  put(new T.SphereGeometry(0.032, 22, 14).scale(1.15, 0.52, 0.8), m('#FFFFFF', { map: cm })); put(new T.SphereGeometry(0.015, 14, 10).scale(1.5, 0.6, 0.8), m('#C98250'), 0.04, 0.005, -0.004); put(new T.CylinderGeometry(0.009, 0.009, 0.004, 14), m('#2A1408'), -0.002, 0.0165, 0);
  const pts = [[0, 0], [0.0062, 0.005], [0.0078, 0.012], [0.005, 0.024], [0, 0.042]].map(([a, b]) => new T.Vector2(a, b)), fl = put(new T.LatheGeometry(pts, 14), m('#FFC65A'), 0.052, 0.008, -0.004); const co = put(new T.LatheGeometry(pts.map((p) => p.clone().multiplyScalar(0.55)), 12), m('#FFF6D0'), 0.052, 0.009, -0.009);
  const gc = document.createElement('canvas'); gc.width = gc.height = 128; const h = gc.getContext('2d'), w = h.createRadialGradient(64, 64, 2, 64, 64, 63); w.addColorStop(0, 'rgba(255,196,110,.85)'); w.addColorStop(0.25, 'rgba(255,160,70,.38)'); w.addColorStop(1, 'rgba(255,130,40,0)'); h.fillStyle = w; h.fillRect(0, 0, 128, 128);
  const glow = put(new T.PlaneGeometry(0.62, 0.62), m('#FFFFFF', { map: new T.CanvasTexture(gc), transparent: true, blending: T.AdditiveBlending, depthWrite: false }), 0.052, 0.03, 0.022); glow.rotation.y = Math.PI;
  let t = 0; glow.onBeforeRender = () => { t += 0.016; const f = 1 + 0.1 * Math.sin(t * 11) + 0.07 * Math.sin(t * 23); fl.scale.set(1, f, 1); co.scale.set(1, f, 1); glow.material.opacity = 0.72 + 0.16 * (f - 0.9); };
  return g;
}
export function hangingBox(T, parent, w, h) {
  const map = boxWood(T), wood = new T.MeshStandardMaterial({ map, color: '#F0D2A4', roughness: 0.85 }), dark = new T.MeshStandardMaterial({ color: '#4A301A', roughness: 0.9 }), iron = new T.MeshStandardMaterial({ color: '#3C3A38', roughness: 0.5, metalness: 0.6 }), rope = new T.MeshStandardMaterial({ color: '#C2A068', roughness: 1 });
  const put = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; }, a = w / 2;
  put(new T.BoxGeometry(w - 0.08, h - 0.1, w - 0.08), wood, 0, h / 2, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) put(new T.BoxGeometry(0.16, h, 0.16), dark, x * (a - 0.05), h / 2, z * (a - 0.05));
  for (const y of [0.05, h - 0.05]) put(new T.BoxGeometry(w + 0.12, 0.14, w + 0.12), dark, 0, y, 0); for (const y of [h * 0.28, h * 0.72]) put(new T.BoxGeometry(w + 0.03, 0.07, w + 0.03), iron, 0, y, 0);
  const top = h + 1.3, ln = (p, q, r) => { const d = new T.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = d.length(), o = put(new T.CylinderGeometry(r, r, L, 7), rope, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.multiplyScalar(1 / L)); };
  for (const x of [-1, 1]) for (const z of [-1, 1]) ln([x * a, h, z * a], [0, top, 0], 0.035); const ring = put(new T.TorusGeometry(0.14, 0.035, 8, 20), iron, 0, top + 0.1, 0); ring.rotation.y = 0.6; ln([0, top + 0.2, 0], [0, h + 40, 0], 0.05);
}
