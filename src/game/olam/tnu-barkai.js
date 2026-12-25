/* ── tzevet-10 (24.12.2026) ── olam/tnu-barkai.js — THE EAST BEFORE DAWN, from the Heichal's roof (Tamid 3:2; Yoma 28a "האיר פני כל המזרח
 * עד שבחברון"). Before: broad daylight over the word "חושך", Hebron a flat yellow cone standing on the near hill, the fire and the clouds
 * bare balls. Now: a far ridge along the whole south-east with Hebron's height on it, the light rising softly behind it, the gold
 * catching Hebron's top last, a shepherds' fire that glows, soft clouds, the low moon with its halo, and two kohanim who look out too.
 *   east(T, {eye, fire, moon, clouds, heb, fireAt, moonAt}) → { g, set(dawn, t), cloud(i, yaw, on) }          (?or=0 = as before) */
import { OR } from './tnu-or.js';
const RAD = Math.PI / 180, hill = (a, heb) => 5.2 + 0.55 * Math.sin(a * 0.11 + 1) + 0.32 * Math.sin(a * 0.31) + 0.14 * Math.sin(a * 0.83 + 2) + 0.07 * Math.sin(a * 2.1) + 0.05 * Math.sin(a * 4.7) + 1.7 * Math.exp(-(((a - heb) / 6.5) ** 2)) + 0.5 * Math.exp(-(((a - heb - 3.4) / 1.6) ** 2));
const tex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
export function east(T, o) {
  if (!OR) return null;
  const g = new T.Group(), [ex, ey, ez] = o.eye, at = (yaw, el, R) => [Math.cos(yaw * RAD) * R, Math.tan(el * RAD) * R, Math.sin(yaw * RAD) * R];
  g.position.set(ex, ey, ez);
  // the light behind the hills: strongest due east, gone at its sides and above
  const gt = tex(T, 256, 128, (q, w, h) => { const im = q.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x / (w - 1) - 0.5) * 2, v = 1 - y / (h - 1), a = Math.pow(Math.max(0, 1 - u * u), 1.6) * Math.pow(1 - v, 2.1), i = (y * w + x) * 4; im.data[i] = 255; im.data[i + 1] = Math.round(205 - 95 * v); im.data[i + 2] = Math.round(150 - 10 * v); im.data[i + 3] = Math.round(255 * a); } q.putImageData(im, 0, 0); });
  const N = 48, gp = [], gu = [], gi = []; for (let i = 0; i <= N; i++) for (let j = 0; j < 2; j++) { gp.push(...at(-85 + 190 * i / N, j ? 34 : 1, 8800)); gu.push(i / N, j); } for (let i = 0; i < N; i++) { const a = i * 2; gi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); gg.setAttribute('uv', new T.Float32BufferAttribute(gu, 2)); gg.setIndex(gi);
  const glow = new T.Mesh(gg, new T.MeshBasicMaterial({ map: gt, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, fog: false })); glow.frustumCulled = false; glow.renderOrder = -2; g.add(glow);
  // the ridge
  const M = 420, ROW = [0, 0.72, 0.9, 1], rp = [], ri = [], yaws = [], rows = []; for (let i = 0; i <= M; i++) { const a = -70 + 185 * i / M, e = hill(a, o.heb) * Math.min(1, Math.min(a + 70, 115 - a) / 25 + 0.35); ROW.forEach((k) => { rp.push(...at(a, -1 + (e + 1) * k, 7000)); yaws.push(a); rows.push(k); }); }
  for (let i = 0; i < M; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j; ri.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); }
  const rg = new T.BufferGeometry(), col = new Float32Array(rp.length); rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setAttribute('color', new T.BufferAttribute(col, 3)); rg.setIndex(ri);
  const ridge = new T.Mesh(rg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })); ridge.frustumCulled = false; g.add(ridge);
  const ball = (stops, s) => tex(T, 128, 128, (q) => { const r = q.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([k, c]) => r.addColorStop(k, c)); q.fillStyle = r; q.fillRect(0, 0, 128, 128); void s; });
  const spr = (map, yaw, el, R, w, h, add) => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.position.set(...at(yaw, el, R)); s.scale.set(w, h, 1); g.add(s); return s; };
  const fire = o.fire ? spr(ball([[0, '#FFF0C0'], [0.12, '#FFB850'], [0.3, 'rgba(255,110,30,.55)'], [1, 'rgba(255,80,20,0)']]), o.fireAt, hill(o.fireAt, o.heb) - 0.9, 6900, 210, 210, true) : null;
  if (o.moon) spr(tex(T, 256, 256, (q) => { const r = q.createRadialGradient(128, 128, 30, 128, 128, 128); r.addColorStop(0, 'rgba(230,230,210,.55)'); r.addColorStop(1, 'rgba(200,210,240,0)'); q.fillStyle = r; q.fillRect(0, 0, 256, 256); const d = q.createRadialGradient(118, 118, 4, 128, 128, 34); d.addColorStop(0, '#FFFDF0'); d.addColorStop(1, '#E6E0C6'); q.fillStyle = d; q.beginPath(); q.arc(128, 128, 34, 0, 7); q.fill(); q.fillStyle = 'rgba(150,150,140,.35)'; for (const [x, y, s] of [[118, 120, 8], [138, 132, 6], [126, 142, 7], [142, 116, 4]]) { q.beginPath(); q.arc(x, y, s, 0, 7); q.fill(); } }), o.moonAt, 9, 7600, 1500, 1500, false);
  const cs = []; if (o.clouds) { const ct = tex(T, 256, 96, (q) => { for (let i = 0; i < 60; i++) { const u = (i * 0.618) % 1, x = 30 + u * 196, y = 52 - Math.sin(u * 3.14) * 22 * ((i * 0.377) % 1) + 10 * ((i * 0.71) % 1), s = 12 + 18 * Math.sin(u * 3.14); const r = q.createRadialGradient(x, y, 0, x, y, s); r.addColorStop(0, 'rgba(255,255,255,.34)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 256, 96); } }); for (let i = 0; i < 4; i++) cs.push(spr(ct, 0, 7, 6500, 1900, 700, false)); }
  const lo = new T.Color('#0B1230'), hi = new T.Color('#5B4768'), gold = new T.Color('#FFC45A'), c = new T.Color(), cl = new T.Color('#2B3350'), ch = new T.Color('#C98F7E');
  return { g,
    set(dawn, t) {
      glow.material.opacity = Math.min(1, 0.06 + dawn * 1.05); const lit = Math.max(0, dawn - 0.6) / 0.4;
      for (let i = 0; i < yaws.length; i++) { const k = rows[i], e = Math.exp(-((yaws[i] / 55) ** 2)); c.copy(lo).lerp(hi, dawn * (0.35 + 0.4 * e) * (1.1 - 0.35 * k)); c.lerp(gold, Math.min(1, lit * 1.15 * Math.exp(-(((yaws[i] - o.heb) / 7) ** 2)) * (k === 1 ? 1 : k === 0.9 ? 0.78 : k === 0.72 ? 0.2 : 0))); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      rg.attributes.color.needsUpdate = true;
      if (fire) fire.scale.setScalar(200 + 34 * Math.sin(t * 9) + 20 * Math.sin(t * 23)); for (const s of cs) s.material.color.copy(cl).lerp(ch, dawn);
    },
    cloud(i, yaw, on) { const s = cs[i]; if (!s) return; s.position.set(...at(yaw, 6.6 + 0.5 * (i % 3), 6500)); s.visible = on; } };
}
/** the stone under (x, z), looking down from y */
export function floorAt(T, root, x, y, z) { let top = root; while (top.parent) top = top.parent; const L = [], r = new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(0, -1, 0), 0, 30); top.traverseVisible((m) => { if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh) L.push(m); }); try { const h = r.intersectObjects(L, false)[0]; return h ? h.point.y : null; } catch (e) { return null; } }
