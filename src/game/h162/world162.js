/* ── build 162 ── h162/world162.js — what wave 6 leaves in the world, on top of waves 1–5 (unchanged): THE DAY'S BOARD in בית המוקד
 * (a wooden board with the day's one line — the world "knows" what day it is, Animal Crossing), the two silver trumpets on the ramp on
 * Rosh Chodesh (the new altar's courses of Chanukah are shown in the jug's own act, by shifts played). No idle figures. */
import { BOOK } from '../world/grid.js';
import { initWorld } from '../h157/world157.js';

const S6 = BOOK.sB6, FL = S6.floor, LU = S6.luach, PR = S6.par;
export const W12 = { g: null, key: '', board: null };
const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
function group(X) { const g0 = initWorld(X); if (W12.g && W12.g.parent === g0) return W12.g; const T = X.THREE; W12.g = new T.Group(); W12.g.name = 'h162-world'; g0.add(W12.g); W12.key = ''; return W12.g; }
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
  if (board) { const b = new T.Mesh(new T.BoxGeometry(3.2, 1.6, 0.12), [mat(T, '#5A3A1A'), mat(T, '#5A3A1A'), mat(T, '#5A3A1A'), mat(T, '#5A3A1A'), new T.MeshBasicMaterial({ map: boardTex(T, board.big, board.small) }), mat(T, '#5A3A1A')]); b.position.set(LU.x, LU.y + 2.2, LU.z); b.lookAt(LU.cam.eye[0], LU.y + 2.2, LU.cam.eye[2]); b.name = 'h162-luach'; g.add(b); W12.board = b; }
  if (yom === 'rc') for (const dz of [-2.2, 2.2]) { const t = new T.Mesh(new T.CylinderGeometry(0.05, 0.22, 1.6, 8), mat(T, '#D8DCE4', { metalness: 0.6, roughness: 0.3 })); t.rotation.z = Math.PI / 2; t.position.set(PR.foot.x + 3, FL + 1.4, PR.foot.z + dz); t.name = 'h162-trumpet'; g.add(t); }
}
export function frame12() { const g = W12.g; if (!g) return; const t = performance.now() / 1000; g.children.forEach((c) => { if (c.name === 'h162-trumpet') c.rotation.x = 0.05 * Math.sin(t * 2); }); }
