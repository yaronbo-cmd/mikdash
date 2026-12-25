/* ── build 162 ── h162/world162.js — what wave 6 leaves in the world, on top of waves 1–5 (unchanged): THE DAY'S BOARD in בית המוקד
 * (a wooden board with the day's one line — the world "knows" what day it is, Animal Crossing), the two silver trumpets on the ramp on
 * Rosh Chodesh (the new altar's courses of Chanukah are shown in the jug's own act, by shifts played). No idle figures. */
import { BOOK } from '../world/grid.js';
import { initWorld } from '../h157/world157.js';
import { OR } from '../olam/tnu-or.js'; import { woodMat, tableMesh } from '../olam/tnu-props.js'; import { kliMesh } from '../dmuyot/kelim.js';   // ── tzevet-10 ──
import { GOVA1 } from '../dmuyot/gova.js'; import { chatzotzra } from '../olam/leviim/kelei-shir.js';   // ── leviim ──

const S6 = BOOK.sB6, FL = S6.floor, LU = S6.luach, PR = S6.par;
export const W12 = { g: null, key: '', board: null };
const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
function group(X) { const g0 = initWorld(X); if (W12.g && W12.g.parent === g0) return W12.g; const T = X.THREE; W12.g = new T.Group(); W12.g.name = 'h162-world'; g0.add(W12.g); W12.key = ''; return W12.g; }
// ── tzevet-10 ── (object 102: the day's line on planks, in a frame between two posts on their feet; it was a brown box in the air)
function plankTex(T, big, small) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 4; k++) { const y = k * 128; g.fillStyle = ['#8A5E34', '#7E5530', '#92663A', '#845A32'][k]; g.fillRect(0, y, 1024, 128); for (let i = 0; i < 34; i++) { const v = y + R() * 126, a = 3 + R() * 7, f = R() * 6; g.strokeStyle = `rgba(48,26,10,${0.08 + R() * 0.2})`; g.lineWidth = 1 + R() * 2; g.beginPath(); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, v + a * Math.sin(x / 210 + f)); g.stroke(); } g.fillStyle = 'rgba(24,12,4,.75)'; g.fillRect(0, y, 1024, 4); for (const x of [26, 998]) { g.fillStyle = '#2C2620'; g.beginPath(); g.arc(x, y + 64, 8, 0, 7); g.fill(); } }
  g.direction = 'rtl'; g.textAlign = 'center'; const put = (t, y, f) => { g.font = f; g.fillStyle = 'rgba(30,14,4,.8)'; g.fillText(t, 514, y + 4, 930); g.fillStyle = '#F6E8C4'; g.fillText(t, 512, y, 930); };   // (chalk letters pressed into the wood)
  put(big, 230, '800 84px Heebo, system-ui'); put(small, 360, '600 52px Heebo, system-ui');
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function dayBoard(T, big, small) {   // (0,0,0 = the floor under its middle, its face +z)
  const g = new T.Group(), w = woodMat(T, 1), add = (geo, m, x, y, z, rz = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; g.add(o); return o; };
  const face = new T.MeshStandardMaterial({ map: plankTex(T, big, small), roughness: 0.9 }); add(new T.BoxGeometry(3.2, 1.6, 0.1), [w, w, w, w, face, w], 0, 2.5, 0);
  for (const x of [-1.7, 1.7]) { add(new T.CylinderGeometry(0.1, 0.12, 3.6, 10), w, x, 1.8, 0); add(new T.SphereGeometry(0.15, 12, 8), w, x, 3.66, 0); add(new T.BoxGeometry(0.2, 0.16, 1.3), w, x, 0.08, 0); for (const s of [-1, 1]) { const b = add(new T.BoxGeometry(0.09, 0.85, 0.09), w, x, 0.45, s * 0.28); b.rotation.x = -s * 0.7; } }
  for (const y of [1.62, 3.38]) add(new T.BoxGeometry(3.4, 0.14, 0.18), w, 0, y, 0);
  return g;
}
/** the board's face: a canvas texture with the day's line and the small line under it */
function boardTex(T, big, small) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#6A4A26'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#E9C46A'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 246);
  g.direction = 'rtl'; g.textAlign = 'center'; g.fillStyle = '#FFF2D0'; g.font = '800 40px Heebo, system-ui'; g.fillText(big, 256, 110, 480);
  g.font = '600 26px Heebo, system-ui'; g.fillStyle = '#F2DDB0'; g.fillText(small, 256, 180, 480);
  const t = new T.CanvasTexture(c); t.needsUpdate = true; return t;
}
export function sync12(X, M, board) {
  const g = group(X), T = X.THREE;
  const s = M && M.shift ? M.shift() : null, yom = (s && s.yom) || (M && M.yom ? M.yom() : 'chol'), st = (M && M.st) || {}, n = (st.altar && st.altar.n) | 0;
  const key = JSON.stringify([yom, n, board ? board.big + board.small : '']);
  if (key === W12.key) return; W12.key = key;
  while (g.children.length) g.remove(g.children[0]);
  if (board && OR) { const b = dayBoard(T, board.big, board.small); b.position.set(LU.x, LU.y, LU.z); b.lookAt(LU.cam.eye[0], LU.y, LU.cam.eye[2]); b.name = 'h162-luach'; g.add(b); W12.board = b; } else if (board) { const b = new T.Mesh(new T.BoxGeometry(3.2, 1.6, 0.12), [mat(T, '#5A3A1A'), mat(T, '#5A3A1A'), mat(T, '#5A3A1A'), mat(T, '#5A3A1A'), new T.MeshBasicMaterial({ map: boardTex(T, board.big, board.small) }), mat(T, '#5A3A1A')]); b.position.set(LU.x, LU.y + 2.2, LU.z); b.lookAt(LU.cam.eye[0], LU.y + 2.2, LU.cam.eye[2]); b.name = 'h162-luach'; g.add(b); W12.board = b; }
  if (yom === 'rc' && OR) { const t = tableMesh(T, 1.2, 2.6, 1.5, true); t.position.set(PR.foot.x + 3, FL, PR.foot.z); g.add(t); for (const z of [-0.4, 0.4]) { const q = GOVA1 ? chatzotzra() : kliMesh('58-chatzotzra-v3', { h: 0.3 }); q.rotation.y = Math.PI / 2; q.position.set(PR.foot.x + 3, FL + 1.52, PR.foot.z + z); g.add(q); } }   // ── tzevet-10 ── (the two silver trumpets laid ready on a marble table)
  else if (yom === 'rc') for (const dz of [-2.2, 2.2]) { const t = new T.Mesh(new T.CylinderGeometry(0.05, 0.22, 1.6, 8), mat(T, '#D8DCE4', { metalness: 0.6, roughness: 0.3 })); t.rotation.z = Math.PI / 2; t.position.set(PR.foot.x + 3, FL + 1.4, PR.foot.z + dz); t.name = 'h162-trumpet'; g.add(t); }
}
export function frame12() { const g = W12.g; if (!g) return; const t = performance.now() / 1000; g.children.forEach((c) => { if (c.name === 'h162-trumpet') c.rotation.x = 0.05 * Math.sin(t * 2); }); }
