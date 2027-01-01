/* ── bodkim (25.12.2026) ── a soft round drop for water spray and dust: Points without a picture are drawn as white squares. */
import * as THREE from 'three';
let TEX = null;
export function dropTex() {
  if (TEX || typeof document === 'undefined') return TEX;
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 1, 16, 16, 15);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  TEX = new THREE.CanvasTexture(c); return TEX;
}
