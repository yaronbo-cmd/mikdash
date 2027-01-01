/* ── tzevet-10 (24.12.2026) ── olam/tnu-teva.js — object 34: the wooden chest with its bronze straps and the silver half shekel (drawn, instead of a
 * gift box and a tool box), the dealer's balance with its hanging pans and his money box (parts for pens.js), the merchant's dressed stones
 * and cedar logs. */
import * as THREE from 'three';
let N = 0;
/** a chest for the screens; size in em */
export function chestSvg(em = 1, open = false) {
  const i = 'tv' + (++N), rivet = (x, y) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#F6D9A0" stroke="#5A3510" stroke-width=".6"/>`;
  const lid = open ? '<g transform="translate(0 -19) skewX(-6)">' : '<g>';
  return `<svg viewBox="0 0 100 92" width="${em}em" height="${em * 0.92}em" style="display:inline-block;vertical-align:-.14em;overflow:visible" aria-hidden="true"><defs><linearGradient id="${i}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B57A3E"/><stop offset=".55" stop-color="#8A5526"/><stop offset="1" stop-color="#5E3614"/></linearGradient><linearGradient id="${i}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A5A1E"/><stop offset=".4" stop-color="#F2CC82"/><stop offset="1" stop-color="#8E5C20"/></linearGradient></defs>
<ellipse cx="50" cy="87" rx="43" ry="5" fill="#000" opacity=".28"/><rect x="10" y="42" width="80" height="43" rx="3" fill="url(#${i}a)" stroke="#3E220A" stroke-width="1.6"/><path d="M11 56H89M11 70H89" stroke="#4A2A0E" stroke-width="1.3" opacity=".7"/><path d="M16 49q14 3 28 0M52 63q16 3 32 0M18 78q18 -3 36 0" stroke="#D9A266" stroke-width=".9" fill="none" opacity=".55"/>
${open ? `<path d="M12 43H88L82 34H18Z" fill="#2A1606"/><g fill="#E9EEF4" stroke="#7C8894" stroke-width="1">${[[28, 40], [40, 37], [52, 39], [64, 36], [74, 40], [34, 43], [47, 43], [60, 43]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="4.6"/>`).join('')}</g>` : ''}
${lid}<path d="M8 43V32Q8 12 28 12H72Q92 12 92 32V43Z" fill="url(#${i}a)" stroke="#3E220A" stroke-width="1.6"/><path d="M10 30H90M16 20H84" stroke="#4A2A0E" stroke-width="1.2" opacity=".6"/><path d="M20 12.5h9V43h-9zM71 12.5h9V43h-9z" fill="url(#${i}b)" stroke="#5A3510"/>${rivet(24.5, 20)}${rivet(24.5, 36)}${rivet(75.5, 20)}${rivet(75.5, 36)}<path d="M8 38.5H92V43H8Z" fill="url(#${i}b)" stroke="#5A3510" stroke-width=".8"/></g>
<path d="M20 43h9v42h-9zM71 43h9v42h-9z" fill="url(#${i}b)" stroke="#5A3510"/>${rivet(24.5, 50)}${rivet(24.5, 78)}${rivet(75.5, 50)}${rivet(75.5, 78)}<rect x="42" y="36" width="16" height="19" rx="3" fill="url(#${i}b)" stroke="#5A3510" stroke-width="1.2"/><circle cx="50" cy="43.5" r="2.7" fill="#2A1606"/><path d="M48.8 44h2.4l1.1 7h-4.6z" fill="#2A1606"/></svg>`;
}
/** the silver half shekel: three pomegranates on one stem (as on the shekel of Jerusalem; no image of a man) */
export function shekelSvg(em = 1) {
  const i = 'sk' + (++N), dots = Array.from({ length: 28 }, (_, k) => { const a = k / 28 * 6.283; return `<circle cx="${(50 + 40 * Math.cos(a)).toFixed(1)}" cy="${(50 + 40 * Math.sin(a)).toFixed(1)}" r="1.7"/>`; }).join('');
  const pom = (x, y) => `<circle cx="${x}" cy="${y}" r="7.4" fill="url(#${i}p)" stroke="#6E7A88" stroke-width="1"/><path d="M${x - 3.4} ${y - 6}l1.2 -5 2.2 3 2.2 -3 1.2 5z" fill="#DDE4EC" stroke="#6E7A88" stroke-width=".9"/>`;
  return `<svg viewBox="0 0 100 100" width="${em}em" height="${em}em" style="display:inline-block;vertical-align:-.14em" aria-hidden="true"><defs><radialGradient id="${i}" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#FFF"/><stop offset=".5" stop-color="#C6CFDA"/><stop offset="1" stop-color="#7C8896"/></radialGradient><radialGradient id="${i}p" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF"/><stop offset="1" stop-color="#A2AEBB"/></radialGradient></defs><path d="M50 3C78 2 97 22 97 50S77 98 49 97 3 77 3 49 23 4 50 3Z" fill="url(#${i})" stroke="#5E6A78" stroke-width="2"/><g fill="#8995A3">${dots}</g><path d="M50 78V48M50 64Q38 62 33 50M50 64Q62 62 67 50" stroke="#6E7A88" stroke-width="3" fill="none" stroke-linecap="round"/>${pom(50, 36)}${pom(32, 45)}${pom(68, 45)}</svg>`;
}
/** a balance on its foot, one pan with silver in it and lower; [geometry, colour, options] on (0,0,0) = the table's top */
export function balance() {
  const M = { metal: 0.55, rough: 0.38 }, B = '#A8772E', out = [], at = (g, x, y, z, c = B, o = M) => { out.push([g.translate(x, y, z), c, o]); }, tilt = 0.13, H = 0.86, L = 0.46;
  const lathe = (P, n = 16) => new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), n);
  at(lathe([[0, 0], [0.19, 0], [0.2, 0.03], [0.12, 0.06], [0.05, 0.1], [0.032, 0.2], [0.045, 0.42], [0.026, 0.5], [0.026, H], [0.05, H + 0.03], [0, H + 0.1]]), 0, 0, 0);
  at(new THREE.CylinderGeometry(0.02, 0.02, L * 2, 8).rotateZ(Math.PI / 2 + tilt), 0, H, 0.03);
  for (const s of [-1, 1]) {
    const x = s * L * Math.cos(tilt), y = H + s * L * Math.sin(tilt), d = 0.4; at(new THREE.TorusGeometry(0.03, 0.009, 5, 12), x, y - 0.02, 0.03);
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5, r = 0.17, q = new THREE.CylinderGeometry(0.006, 0.006, Math.hypot(d, r), 4); q.rotateZ(Math.atan2(r, d)); q.rotateY(-a); at(q, x + Math.cos(a) * r / 2, y - 0.04 - d / 2, 0.03 + Math.sin(a) * r / 2, '#CDB07A', { rough: 1 }); }
    at(lathe([[0, 0], [0.1, 0.012], [0.165, 0.05], [0.185, 0.075], [0.172, 0.075], [0.15, 0.05], [0.09, 0.026], [0, 0.018]], 20), x, y - 0.04 - d - 0.045, 0.03);
    if (s < 0) for (let k = 0; k < 5; k++) at(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 12), x + 0.06 * Math.cos(k * 2.2), y - 0.04 - d - 0.012 + 0.012 * (k % 3), 0.03 + 0.055 * Math.sin(k * 2.2), '#D4DBE4', { metal: 0.6, rough: 0.35 });
    else at(lathe([[0, 0], [0.05, 0], [0.056, 0.05], [0.03, 0.085], [0, 0.09]], 12), x, y - 0.04 - d - 0.02, 0.03, '#5E5548', { metal: 0.4, rough: 0.6 });
  }
  return out;
}
/** the dealer's money box: planks, a rounded lid ajar, bronze straps, silver showing */
export function cashBox() {
  const out = [], W = '#6A4826', B = '#B07E34', bx = (w, h, d, x, y, z, c = W, o = { rough: 0.85 }) => out.push([new THREE.BoxGeometry(w, h, d).translate(x, y, z), c, o]);
  bx(0.62, 0.3, 0.04, 0, 0.15, 0.2); bx(0.62, 0.3, 0.04, 0, 0.15, -0.2); bx(0.04, 0.3, 0.4, -0.3, 0.15, 0); bx(0.04, 0.3, 0.4, 0.3, 0.15, 0); bx(0.6, 0.03, 0.4, 0, 0.015, 0);
  const lid = new THREE.CylinderGeometry(0.21, 0.21, 0.64, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2 - 0.2); lid.scale(1, 0.6, 1); lid.translate(0, 0.43, -0.3); out.push([lid, W, { rough: 0.8 }]);
  for (const x of [-0.2, 0.2]) { bx(0.05, 0.31, 0.012, x, 0.155, 0.226, B, { metal: 0.5, rough: 0.4 }); } bx(0.1, 0.1, 0.02, 0, 0.23, 0.228, B, { metal: 0.5, rough: 0.4 });
  for (let k = 0; k < 16; k++) { const g = new THREE.CylinderGeometry(0.05, 0.05, 0.014, 12); g.rotateX(0.3 * Math.sin(k * 5)); g.rotateZ(0.3 * Math.cos(k * 3)); out.push([g.translate(-0.22 + (k % 6) * 0.088, 0.24 + 0.02 * (k % 3), -0.12 + Math.floor(k / 6) * 0.11), '#D4DBE4', { metal: 0.6, rough: 0.35 }]); }
  return out;
}
/** the merchant's goods: dressed stones on two bearers, cedar logs with their bark and their rings */
let EM = null, BM = null, SM = null;
/** a dressed block: chamfered edges, a drafted margin round a slightly raised face */
function ashlar(w, h, d, seed) {
  SM = SM || ['#CDBE9E', '#C4B391', '#D6C9AC'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 })); const g = new THREE.Group(), b = 0.05, s = new THREE.Shape(); s.moveTo(-w / 2 + b, -h / 2 + b); s.lineTo(w / 2 - b, -h / 2 + b); s.lineTo(w / 2 - b, h / 2 - b); s.lineTo(-w / 2 + b, h / 2 - b);
  const e = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }).translate(0, h / 2, -d / 2 + b), m = new THREE.Mesh(e, SM[seed % 3]); m.castShadow = m.receiveShadow = true; g.add(m);
  for (const [x, z, a, c, r] of [[0, d / 2, w, 0.02, 0], [0, -d / 2, w, 0.02, 0], [w / 2, 0, d, 0.02, 1], [-w / 2, 0, d, 0.02, 1]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(a - 0.26, h - 0.24, 0.05), SM[(seed + 1) % 3]); f.position.set(x, h / 2, z); f.rotation.y = r * Math.PI / 2; g.add(f); void c; }
  return g;
}
function barkMats() {
  if (EM) return; const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.fillStyle = '#C99560'; q.fillRect(0, 0, 64, 64); for (let r = 29; r > 2; r -= 3.4) { q.strokeStyle = r > 26 ? '#5A3A1E' : 'rgba(128,78,38,.75)'; q.lineWidth = r > 26 ? 5 : 1.5; q.beginPath(); q.ellipse(32 + (30 - r) * 0.08, 32, r, r * 0.97, 0, 0, 7); q.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; EM = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  const d = document.createElement('canvas'); d.width = 128; d.height = 64; const b = d.getContext('2d'); b.fillStyle = '#7A4E2C'; b.fillRect(0, 0, 128, 64); for (let k = 0; k < 90; k++) { b.strokeStyle = k % 3 ? 'rgba(60,34,16,.5)' : 'rgba(176,122,74,.45)'; b.lineWidth = 1 + (k % 2); b.beginPath(); const x = (k * 37) % 128, y = (k * 23) % 64; b.moveTo(x, y); b.lineTo(x + 2 - (k % 5), y + 9 + (k % 7)); b.stroke(); }
  const e = new THREE.CanvasTexture(d); e.colorSpace = THREE.SRGBColorSpace; e.wrapS = e.wrapT = THREE.RepeatWrapping; e.repeat.set(2, 5); BM = new THREE.MeshStandardMaterial({ map: e, roughness: 0.95 });
}
export function goods(g, st, ce) {
  barkMats(); const bearer = (x, z, l, ry) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, 0.18, 0.22), BM); m.position.set(x, 0.09, z); m.rotation.y = ry; g.add(m); };
  if (st) { bearer(3, -1.2, 3.6, 0); bearer(3, 0.2, 3.6, 0); }
  for (let i = 0; i < st; i++) { const r = Math.floor(i / 4), j = i % 4, m = ashlar(1.54, 0.73, 0.96, i); m.position.set(2.2 + (j % 2) * 1.62 + (r % 2) * 0.12, 0.18 + r * 0.74, -1 + Math.floor(j / 2) * 1.02); m.rotation.y = 0.03 * Math.sin(i * 5); g.add(m); }
  for (let i = 0; i < ce; i++) { const r = Math.floor(i / 4), j = i % 4, R = 0.27 + 0.03 * Math.sin(i * 7), m = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.9, R, 6 + 0.4 * Math.sin(i * 3), 18), [BM, EM, EM]); m.rotation.z = Math.PI / 2; m.position.set(-3.4 + 0.15 * Math.sin(i * 11), 0.3 + r * 0.5, -0.9 + j * 0.62 + (r % 2) * 0.3); m.castShadow = true; g.add(m); }
  if (ce) for (const x of [-5.4, -1.4]) for (const z of [-1.28, 1.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.7, 9), BM); p.position.set(x, 0.85, z); g.add(p); }   // (stakes keep the logs from rolling)
}
