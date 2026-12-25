/* ── u143 ── kela/art.js — the look of "קלע המחצבה", drawn in code (no image files). The parts copied from the old sling
 * (src/games/sling.js, untouched): ashlar, cedar, BRONZE, the helmet / shield / great shield, Goliath, the slinger; new here: the
 * limestone quarry at noon (cliffs with cut steps, a terrace, blocks half cut), clay (bricks and jars), cracks, the weak point's
 * gold notch, the four stones of the sling, the HUD icons. Everything is "המחשה": a slingers' training ground in a quarry.
 * World drawers take world units (the caller has scaled the canvas); the icons take CSS px. */
import { pebble, grit } from '../../olam/tnu-melacha.js'; import { OR } from '../../olam/tnu-or.js';   // ── tzevet-10 ── (object 92)
import { lin, rad, GOLD } from '../gazit/art.js';
import { GROUND, ROCK, HAND, ANCHOR, WW } from './model.js';

export { lin, rad, GOLD };
export const FONT = '"Heebo","Assistant",system-ui,sans-serif', SERIF = '"Frank Ruhl Libre","Heebo",serif';
const TAU = Math.PI * 2;
/** a tiny fixed hash → [0,1) (the cracks and chips of a body look the same every frame) */
export const hash = (n, k = 0) => { let h = Math.imul((n | 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(k + 7, 0xC2B2AE35); h ^= h >>> 13; h = Math.imul(h, 0x27D4EB2F); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

/* ── the quarry at noon (painted once per size into a backdrop canvas, in screen px) ── */
export function paintBackdrop(g, o) {
  const { w, h, s, ox, oy, hills = [] } = o;
  // the sky: deep tekhelet above, warm haze at the horizon
  g.fillStyle = lin(g, 0, 0, 0, h, [[0, '#4F8FD0'], [0.38, '#8EC0EA'], [0.7, '#F6E2B8'], [1, '#EBC98E']]); g.fillRect(0, 0, w, h);
  g.save(); g.translate(ox, oy); g.scale(s, s);
  const x0 = -ox / s - 4, x1 = (w - ox) / s + 4, y0 = -oy / s - 4;
  // the sun and its glow
  g.fillStyle = rad(g, 120, y0 + 70, 4, 160, [[0, 'rgba(255,250,220,0.95)'], [0.12, 'rgba(255,244,200,0.8)'], [0.35, 'rgba(255,230,160,0.25)'], [1, 'rgba(255,220,150,0)']]);
  g.fillRect(x0, y0, x1 - x0, 320);
  // soft clouds
  g.fillStyle = 'rgba(255,255,255,0.7)';
  for (const [cx, cy, k] of [[300, y0 + 50, 1.1], [560, y0 + 30, 0.8], [760, y0 + 80, 0.7], [-20, y0 + 110, 0.9]]) {
    g.beginPath(); g.ellipse(cx, cy, 46 * k, 13 * k, 0, 0, TAU); g.ellipse(cx + 24 * k, cy - 10 * k, 26 * k, 13 * k, 0, 0, TAU); g.ellipse(cx - 22 * k, cy - 6 * k, 22 * k, 10 * k, 0, 0, TAU); g.fill();
  }
  // the far ridge (blue haze) and a nearer olive-grey hill line
  g.fillStyle = lin(g, 0, 150, 0, 300, [[0, '#AFC3D8'], [1, '#D9D6C8']]);
  g.beginPath(); g.moveTo(x0, 205); g.bezierCurveTo(80, 160, 200, 190, 320, 168); g.bezierCurveTo(440, 146, 560, 186, 690, 160); g.bezierCurveTo(780, 142, 860, 170, x1, 160); g.lineTo(x1, 330); g.lineTo(x0, 330); g.closePath(); g.fill();
  g.fillStyle = lin(g, 0, 190, 0, 300, [[0, '#B7B79A'], [1, '#CFC6A6']]);
  g.beginPath(); g.moveTo(x0, 240); g.bezierCurveTo(140, 214, 260, 236, 400, 222); g.bezierCurveTo(520, 210, 640, 232, x1, 216); g.lineTo(x1, 330); g.lineTo(x0, 330); g.closePath(); g.fill();
  // the quarry's back wall: limestone cut in steps, high on the left and stepping down to the right (sunlit tops, shaded cut faces)
  const steps = [[x0, 70, 132], [70, 150, 160], [150, 238, 190], [238, 330, 222], [330, 430, 252], [430, 520, 276], [520, x1, 296]];
  for (const [a2, b2, y] of steps) {
    g.fillStyle = lin(g, 0, y, 0, GROUND, [[0, '#DDC08A'], [0.25, '#C9A56C'], [1, '#A27C48']]);
    g.fillRect(a2, y, b2 - a2 + 1, GROUND - y);
    // the courses of the bedrock in this block of the wall
    g.strokeStyle = 'rgba(110,78,40,0.22)'; g.lineWidth = 1;
    for (let yy = y + 20; yy < GROUND; yy += 21) { g.beginPath(); g.moveTo(a2, yy); g.lineTo(b2, yy); g.stroke(); }
    for (let k = 0, xx = a2 + 18; xx < b2 - 6; k++, xx += 34 + (k % 3) * 9) { const yy = y + 20 + ((k * 21) % Math.max(21, GROUND - y - 40)); g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 21); g.stroke(); }
    // the sunlit lip and the shade under it
    g.fillStyle = 'rgba(255,250,228,0.9)'; g.fillRect(a2, y, b2 - a2, 2.2);
    g.fillStyle = lin(g, 0, y + 2, 0, y + 16, [[0, 'rgba(90,60,25,0.32)'], [1, 'rgba(90,60,25,0)']]); g.fillRect(a2, y + 2, b2 - a2, 14);
  }
  // the vertical cut faces between the steps (in shade)
  for (let k = 1; k < steps.length; k++) {
    const x = steps[k][0], yTop = steps[k - 1][2], yBot = steps[k][2];
    g.fillStyle = lin(g, x - 8, 0, x, 0, [[0, 'rgba(120,85,45,0.0)'], [1, 'rgba(120,85,45,0.45)']]); g.fillRect(x - 8, yTop, 8, yBot - yTop + 4);
    g.fillStyle = '#A9824D'; g.fillRect(x - 1.5, yTop, 3, yBot - yTop);
  }
  // the hollows where blocks were taken out (inner shadow), and wedge slots in a row
  for (const [hx, hy, hw, hh2] of [[30, 150, 34, 20], [176, 214, 40, 20], [270, 246, 36, 18], [470, 300, 40, 20]]) {
    g.fillStyle = '#9C7744'; g.fillRect(hx, hy, hw, hh2);
    g.fillStyle = lin(g, 0, hy, 0, hy + hh2, [[0, 'rgba(60,38,14,0.55)'], [1, 'rgba(60,38,14,0.05)']]); g.fillRect(hx, hy, hw, hh2);
    g.fillStyle = 'rgba(255,245,220,0.5)'; g.fillRect(hx, hy + hh2 - 1.5, hw, 1.5);
  }
  g.fillStyle = 'rgba(80,52,22,0.45)'; for (let k = 0; k < 7; k++) g.fillRect(352 + k * 11, 262, 4, 7);
  // chisel scratches
  g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1;
  for (let k = 0; k < 70; k++) { const x = -20 + (k * 47) % 900, y = 160 + (k * 53) % 190; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y - 3); g.stroke(); }
  // cut blocks resting on the steps (decoration, in the back)
  const block = (x, y, w2, h2) => { g.save(); g.translate(x, y - h2 / 2); ashlar(g, w2, h2, 0.9); g.restore(); };
  block(112, 160, 30, 16); block(200, 190, 36, 16); block(292, 222, 30, 14); block(474, 276, 34, 16);
  // terebinths and bushes on the rims
  for (const [tx, ty, r] of [[30, 120, 15], [396, 242, 9], [610, 288, 11], [-30, 120, 12]]) {
    g.fillStyle = '#6E5A34'; g.fillRect(tx - 1.5, ty, 3, 12);
    g.fillStyle = '#6F8040'; g.beginPath(); g.arc(tx, ty, r, 0, TAU); g.arc(tx + r * 0.7, ty + 2, r * 0.7, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,230,0.16)'; g.beginPath(); g.arc(tx - r * 0.3, ty - r * 0.35, r * 0.5, 0, TAU); g.fill();
  }
  // a soft haze at the foot of the wall (depth: the playing field stands out)
  g.fillStyle = lin(g, 0, 300, 0, GROUND, [[0, 'rgba(255,240,210,0)'], [1, 'rgba(255,240,210,0.28)']]); g.fillRect(x0, 300, x1 - x0, GROUND - 300);
  // the quarry floor: warm limestone gravel, darker toward the front
  g.fillStyle = lin(g, 0, GROUND - 2, 0, GROUND + 40, [[0, '#DCC08A'], [0.35, '#C4A06A'], [1, '#93704A']]);
  g.fillRect(x0, GROUND, x1 - x0, 200);
  g.fillStyle = 'rgba(255,248,225,0.7)'; g.fillRect(x0, GROUND, x1 - x0, 1.5);
  g.fillStyle = 'rgba(90,60,30,0.25)'; g.fillRect(x0, GROUND + 1.5, x1 - x0, 2);
  for (let k = 0; k < 70; k++) {
    const x = x0 + ((k * 89) % Math.max(1, Math.round(x1 - x0))), y = GROUND + 7 + ((k * 31) % 22), r = 0.9 + (k % 3) * 0.6;
    g.fillStyle = k % 3 ? 'rgba(110,80,45,0.4)' : 'rgba(255,245,220,0.65)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  for (const tx of [40, 250, 520, 600]) { g.strokeStyle = '#7C8A4A'; g.lineWidth = 1.2; g.beginPath(); for (const d of [-3, -1, 1, 3]) { g.moveTo(tx + d, GROUND + 1); g.lineTo(tx + d * 1.6, GROUND - 5 - Math.abs(d)); } g.stroke(); }
  // chips of stone by the slinger's rock
  for (const [px, py] of [[630, GROUND + 6], [640, GROUND + 14], [812, GROUND + 9], [600, GROUND + 18]]) { g.fillStyle = '#EFE3C8'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 5, py - 3); g.lineTo(px + 8, py + 2); g.closePath(); g.fill(); }
  // the hills of the level
  for (const hb of hills) drawHill(g, hb);
  // the slinger's rock
  drawRock(g);
  g.restore();
}
function drawHill(g, b) {
  const { x, y } = b.position, w2 = b.plugin.w, h2 = b.plugin.h, top = y - h2 / 2;
  g.fillStyle = lin(g, 0, top, 0, GROUND, [[0, '#D9BE88'], [1, '#A88656']]);
  g.beginPath(); g.moveTo(x - w2 / 2 - 14, GROUND); g.quadraticCurveTo(x - w2 / 2 - 4, top + 6, x - w2 / 2 + 6, top); g.lineTo(x + w2 / 2 - 6, top); g.quadraticCurveTo(x + w2 / 2 + 4, top + 6, x + w2 / 2 + 14, GROUND); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,248,225,0.6)'; g.fillRect(x - w2 / 2 + 6, top, w2 - 12, 2);
  g.fillStyle = 'rgba(110,80,40,0.25)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x - w2 / 2 + 14 + ((k * 37) % Math.max(10, w2 - 24)), top + 12 + ((k * 23) % Math.max(8, h2 - 18)), 4, 2, 0, 0, TAU); g.fill(); }
  g.fillStyle = '#7C8A4A'; g.beginPath(); g.arc(x - w2 / 2 + 8, top + 2, 5, Math.PI, 0); g.arc(x + w2 / 2 - 10, top + 2, 4, Math.PI, 0); g.fill();
}
function drawRock(g) {
  const { x0, x1, y0 } = ROCK;
  g.save();
  g.shadowColor = 'rgba(60,40,15,0.35)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
  g.fillStyle = lin(g, 0, y0 - 6, 0, GROUND, [[0, '#E9D4A6'], [0.5, '#C4A36C'], [1, '#8F6E43']]);
  g.beginPath(); g.moveTo(x0 - 10, GROUND); g.lineTo(x0 - 2, y0 + 12); g.quadraticCurveTo(x0 + 4, y0 - 2, x0 + 20, y0); g.lineTo(x1 + 30, y0 - 1); g.lineTo(x1 + 60, GROUND); g.closePath(); g.fill();
  g.restore();
  g.fillStyle = 'rgba(255,250,232,0.8)'; g.fillRect(x0 + 16, y0, x1 + 30 - x0 - 16, 2);
  g.strokeStyle = 'rgba(100,70,35,0.35)'; g.lineWidth = 1.2;
  for (const [a, b, c, d] of [[x0 + 30, y0 + 20, x0 + 60, y0 + 24], [x0 + 80, y0 + 34, x0 + 130, y0 + 30], [x0 + 20, y0 + 48, x0 + 70, y0 + 52], [x0 + 110, y0 + 52, x0 + 150, y0 + 56]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
}

/* ── the materials (copied from the old sling: ashlar, cedar; new: clay) ── */
export function ashlar(g, w, hh, alpha = 1) {
  g.globalAlpha = alpha;
  const gr = g.createLinearGradient(0, -hh / 2, 0, hh / 2); gr.addColorStop(0, '#FBF3DE'); gr.addColorStop(0.55, '#E9D9B4'); gr.addColorStop(1, '#C9B288');
  g.fillStyle = gr; g.fillRect(-w / 2, -hh / 2, w, hh);
  g.strokeStyle = 'rgba(110,80,40,.75)'; g.lineWidth = 1; g.strokeRect(-w / 2 + 0.5, -hh / 2 + 0.5, w - 1, hh - 1);
  const m = Math.min(4, hh * 0.18); if (w > 12 && hh > 12) { g.strokeStyle = 'rgba(110,80,40,.28)'; g.strokeRect(-w / 2 + m, -hh / 2 + m, w - 2 * m, hh - 2 * m); }
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(-w / 2 + 1, -hh / 2 + 1, w - 2, 1.4);
  g.globalAlpha = 1;
}
export function cedar(g, w, hh) {
  const gr = g.createLinearGradient(-w / 2, -hh / 2, w / 2, hh / 2); gr.addColorStop(0, '#C4834A'); gr.addColorStop(0.5, '#9A5E2C'); gr.addColorStop(1, '#7A4520');
  g.fillStyle = gr; g.fillRect(-w / 2, -hh / 2, w, hh);
  g.strokeStyle = 'rgba(60,30,10,.35)'; g.lineWidth = 1;
  const long = w > hh;
  for (let i = 1; i < 3; i++) { g.beginPath(); if (long) { g.moveTo(-w / 2 + 2, -hh / 2 + (hh * i) / 3); g.lineTo(w / 2 - 2, -hh / 2 + (hh * i) / 3 + 0.8); } else { g.moveTo(-w / 2 + (w * i) / 3, -hh / 2 + 2); g.lineTo(-w / 2 + (w * i) / 3 + 0.8, hh / 2 - 2); } g.stroke(); }
  if (w > 20 && hh > 20) { g.strokeStyle = 'rgba(60,30,10,.4)'; g.beginPath(); g.ellipse(0, 0, w * 0.18, hh * 0.12, 0, 0, TAU); g.stroke(); }   // a knot on the cedar blocks
  g.fillStyle = 'rgba(255,220,170,0.25)'; g.fillRect(-w / 2 + 1, -hh / 2 + 1, w - 2, 1.2);
  g.strokeStyle = 'rgba(50,24,6,.7)'; g.strokeRect(-w / 2 + 0.5, -hh / 2 + 0.5, w - 1, hh - 1);
}
export function clayBrick(g, w, hh) {
  g.fillStyle = lin(g, 0, -hh / 2, 0, hh / 2, [[0, '#F0A06E'], [0.5, '#D7744A'], [1, '#A84E2E']]);
  g.fillRect(-w / 2, -hh / 2, w, hh);
  g.strokeStyle = 'rgba(255,236,210,0.55)'; g.lineWidth = 1;   // white cracks of the fired clay (§2.4: "סדקים לבנים")
  g.beginPath(); g.moveTo(-w / 2 + 4, -hh / 2 + 6); g.lineTo(-w / 2 + 9, -hh / 2 + 10); g.lineTo(-w / 2 + 7, -hh / 2 + 15); g.moveTo(w / 2 - 6, hh / 2 - 4); g.lineTo(w / 2 - 10, hh / 2 - 9); g.stroke();
  g.fillStyle = 'rgba(255,220,190,0.35)'; g.fillRect(-w / 2 + 1, -hh / 2 + 1, w - 2, 1.5);
  g.strokeStyle = 'rgba(90,30,12,0.75)'; g.strokeRect(-w / 2 + 0.5, -hh / 2 + 0.5, w - 1, hh - 1);
}
export function jarShape(g, w, hh) {   // a clay storage jar: a rounded belly, a neck and a rim
  const W2 = w / 2, H2 = hh / 2;
  g.fillStyle = lin(g, -W2, 0, W2, 0, [[0, '#A84E2E'], [0.35, '#F0A06E'], [0.6, '#D7744A'], [1, '#8E3E22']]);
  g.beginPath();
  g.moveTo(-W2 * 0.45, -H2); g.lineTo(W2 * 0.45, -H2);
  g.lineTo(W2 * 0.4, -H2 + 4); g.bezierCurveTo(W2 * 1.15, -H2 + 8, W2 * 1.1, H2 - 2, W2 * 0.45, H2);
  g.lineTo(-W2 * 0.45, H2); g.bezierCurveTo(-W2 * 1.1, H2 - 2, -W2 * 1.15, -H2 + 8, -W2 * 0.4, -H2 + 4);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(80,26,10,0.8)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#7A3218'; g.fillRect(-W2 * 0.5, -H2 - 1, W2, 3);
  g.strokeStyle = 'rgba(255,236,210,0.5)'; g.beginPath(); g.moveTo(-W2 * 0.75, -2); g.quadraticCurveTo(0, 2, W2 * 0.75, -2); g.stroke();   // a painted band
  g.fillStyle = 'rgba(255,240,220,0.35)'; g.beginPath(); g.ellipse(-W2 * 0.4, -H2 * 0.2, 2.2, 6, 0.2, 0, TAU); g.fill();
}
function cracks(g, w, hh, frac, id, mat) {
  if (frac >= 0.66) return;
  const big = frac < 0.33;
  g.strokeStyle = mat === 'clay' ? 'rgba(60,15,5,0.85)' : mat === 'wood' ? 'rgba(40,18,4,0.85)' : 'rgba(80,60,35,0.85)';
  g.lineWidth = big ? 1.4 : 1;
  const n = big ? 3 : 1;
  for (let k = 0; k < n; k++) {
    let x = (hash(id, k) - 0.5) * w * 0.7, y = -hh / 2 + 1;
    g.beginPath(); g.moveTo(x, y);
    const seg = big ? 4 : 3;
    for (let q = 1; q <= seg; q++) { x += (hash(id, k * 10 + q) - 0.5) * w * 0.35; y += (hh * (big ? 0.9 : 0.55)) / seg; g.lineTo(Math.max(-w / 2 + 1, Math.min(w / 2 - 1, x)), y); }
    g.stroke();
  }
}
/** one block of a level (world units; the body's own position and angle) */
export function drawBlock(g, b, t = 0) {
  const P = b.plugin, w = P.w, hh = P.h;
  g.save(); g.translate(b.position.x, b.position.y); g.rotate(b.angle);
  if (P.look === 'jar') jarShape(g, w, hh);
  else if (P.mat === 'stone') ashlar(g, w, hh);
  else if (P.mat === 'wood') cedar(g, w, hh);
  else clayBrick(g, w, hh);
  cracks(g, w, hh, P.hp / P.hp0, b.id, P.mat);
  if (P.weak) {   // the mason's gold notch (§2.4 "חריץ סתת זהוב"), pulsing gently
    const p = 0.65 + 0.35 * Math.sin(t / 260);
    g.save(); g.shadowColor = '#FFC830'; g.shadowBlur = 6 * p;
    g.fillStyle = lin(g, -6, -6, 6, 6, GOLD);
    g.beginPath(); g.moveTo(-7, -2); g.lineTo(0, 5); g.lineTo(7, -2); g.lineTo(4, -2); g.lineTo(0, 2); g.lineTo(-4, -2); g.closePath(); g.fill();
    g.restore();
    g.strokeStyle = `rgba(255,214,90,${0.35 + 0.35 * p})`; g.lineWidth = 1.5; g.strokeRect(-w / 2 + 1.5, -hh / 2 + 1.5, w - 3, hh - 3);
  }
  g.restore();
}

/* ── the targets (copied from the old sling's drawPart) ── */
export const BRONZE = (g, r) => { const gr = g.createRadialGradient(-r * 0.3, -r * 0.4, 1, 0, 0, r * 1.3); gr.addColorStop(0, '#FFE2A0'); gr.addColorStop(0.45, '#D19A4C'); gr.addColorStop(1, '#8A5A22'); return gr; };
export function drawHead(g, k) {
  if (k === 'helmet') {
    g.fillStyle = BRONZE(g, 12); g.beginPath(); g.moveTo(-12, 7); g.lineTo(-12, 0); g.quadraticCurveTo(-12, -8, 0, -8); g.quadraticCurveTo(12, -8, 12, 0); g.lineTo(12, 7); g.closePath(); g.fill();
    g.fillStyle = '#7A4A18'; g.fillRect(-13, 4, 26, 3);
    g.fillStyle = '#B5301F'; g.beginPath(); g.moveTo(-3, -8); g.quadraticCurveTo(0, -15, 3, -8); g.closePath(); g.fill();   // a red crest
    g.strokeStyle = 'rgba(255,240,200,.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(-3, -2, 5, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
  } else if (k === 'shield') {
    g.fillStyle = BRONZE(g, 13); g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fill();
    g.strokeStyle = '#6E4412'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(110,68,18,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 8.5, 0, TAU); g.stroke();
    g.fillStyle = '#FFE7B0'; g.beginPath(); g.arc(0, 0, 3.5, 0, TAU); g.fill();
  } else if (k === 'great') {
    const gr = g.createLinearGradient(-8, 0, 8, 0); gr.addColorStop(0, '#8A5A22'); gr.addColorStop(0.5, '#D19A4C'); gr.addColorStop(1, '#8A5A22');
    g.fillStyle = gr; g.beginPath(); g.roundRect(-8, -26, 16, 52, 5); g.fill();
    g.strokeStyle = '#5A3208'; g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = 'rgba(255,230,170,.7)'; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 20); g.stroke();
  }
}
export function drawTarget(g, b, glow = 0, glowOnly = false) {
  if (!glowOnly) for (const p of b.parts.slice(1)) {
    const k = p.plugin && p.plugin.kind;
    g.save(); g.translate(p.position.x, p.position.y); g.rotate(p.angle);
    if (k === 'foot') { g.fillStyle = lin(g, 0, -3, 0, 3, [[0, '#8A6238'], [1, '#4E3218']]); g.fillRect(-7, -3, 14, 6); }
    else if (k === 'shaft') { const ph = p.plugin.h; g.fillStyle = lin(g, -3, 0, 3, 0, [[0, '#6E4A28'], [0.5, '#A87A48'], [1, '#6E4A28']]); g.fillRect(-3, -ph / 2, 6, ph); g.strokeStyle = 'rgba(40,20,5,.5)'; g.lineWidth = 1; g.strokeRect(-3, -ph / 2, 6, ph); }
    else drawHead(g, k);
    g.restore();
  }
  if (glow > 0) { const h = b.parts.find((p) => p.plugin && /helmet|shield|great/.test(p.plugin.kind)); if (h) { g.save(); g.globalAlpha = glow; g.fillStyle = rad(g, h.position.x, h.position.y, 2, 22, [[0, 'rgba(255,240,170,0.9)'], [1, 'rgba(255,200,80,0)']]); g.beginPath(); g.arc(h.position.x, h.position.y, 22, 0, TAU); g.fill(); g.restore(); } }
}

/* ── Goliath (copied from the old sling; his feet on this ground) ── */
export function drawGoliath(g, G0) {
  const x = G0.x;
  g.save();
  g.translate(x + 16, GROUND); g.rotate(G0.ang); g.translate(-16, 0);
  const bronze = BRONZE(g, 30);
  g.strokeStyle = '#5E4526'; g.lineWidth = 4; g.beginPath(); g.moveTo(-30, -6); g.lineTo(-30, -236); g.stroke();
  g.fillStyle = '#9AA0A8'; g.beginPath(); g.moveTo(-30, -250); g.lineTo(-25, -234); g.lineTo(-35, -234); g.closePath(); g.fill();
  for (const dx of [-9, 9]) { g.fillStyle = '#7A5A3A'; g.fillRect(dx - 7, -84, 14, 84); g.fillStyle = bronze; g.fillRect(dx - 7.5, -58, 15, 40); g.fillStyle = '#4A3218'; g.fillRect(dx - 8, -6, 18, 6); }
  g.fillStyle = '#8C3B2A'; g.beginPath(); g.moveTo(-26, -84); g.lineTo(26, -84); g.lineTo(22, -102); g.lineTo(-22, -102); g.closePath(); g.fill();
  g.fillStyle = '#A8763A'; g.fillRect(-28, -176, 56, 76);
  g.fillStyle = 'rgba(90,55,20,.55)';
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(-23 + c * 9.4 + (r % 2) * 4.5, -170 + r * 10.5, 4.2, 0, Math.PI); g.fill(); }
  g.fillStyle = '#C9955E'; g.fillRect(22, -168, 12, 44);
  g.strokeStyle = '#6B4A2A'; g.lineWidth = 3; g.beginPath(); g.moveTo(-18, -178); g.lineTo(20, -120); g.stroke();
  g.fillStyle = '#C9955E'; g.fillRect(-7, -188, 14, 12);
  g.fillStyle = '#C9955E'; g.beginPath(); g.ellipse(-2, -200, 15, 17, 0, 0, TAU); g.fill();
  g.fillStyle = '#5A3A22'; g.beginPath(); g.moveTo(-14, -196); g.quadraticCurveTo(-4, -176, 12, -190); g.lineTo(12, -186); g.quadraticCurveTo(-2, -172, -16, -190); g.closePath(); g.fill();
  g.fillStyle = '#2A1A0E'; g.beginPath(); g.arc(7, -202, 1.8, 0, TAU); g.fill();
  g.fillStyle = bronze; g.beginPath(); g.moveTo(-18, -206); g.quadraticCurveTo(-18, -228, -2, -229); g.quadraticCurveTo(15, -228, 15, -209); g.lineTo(-18, -206); g.fill();
  g.fillStyle = '#7A4A18'; g.fillRect(-19, -209, 35, 3);
  g.restore();
}

/* ── the stones of the sling ── */
const STONE_COL = {
  R: ['#D8D2C6', '#9A9286', '#5E574C'],
  Q: ['#D2E4F0', '#7FA6C4', '#3E6482'],
  F: ['#FFE6A8', '#D8A043', '#8A5A16'],
  H: ['#9A9AA2', '#55555E', '#26262C'],
};
export function drawStone(g, type, x, y, r, ang = 0, glow = false) {
  const [l, m, d] = STONE_COL[type] || STONE_COL.R;
  g.save(); g.translate(x, y); g.rotate(ang);
  if (glow) { g.fillStyle = rad(g, 0, 0, r * 0.5, r * 2.2, [[0, 'rgba(255,240,170,0.55)'], [1, 'rgba(255,200,80,0)']]); g.beginPath(); g.arc(0, 0, r * 2.2, 0, TAU); g.fill(); }
  g.fillStyle = rad(g, -r * 0.35, -r * 0.4, r * 0.1, r * 1.25, [[0, l], [0.55, m], [1, d]]);
  g.beginPath();
  if (OR) pebble(g, r, type === 'F', type.charCodeAt(0));
  else if (type === 'F') g.ellipse(0, 0, r * 1.35, r * 0.82, 0, 0, TAU);   // the fast one: drawn long (§2.5)
  else g.arc(0, 0, r, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(20,14,8,0.55)'; g.lineWidth = Math.max(0.8, r * (OR ? 0.05 : 0.1)); g.stroke(); if (OR && r > 6) grit(g, r, type.charCodeAt(0));
  if (type === 'Q' && r > 6) { g.fillStyle = 'rgba(255,255,255,0.85)'; for (const a of [-0.9, 0.4, 1.7]) { g.beginPath(); g.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.17, 0, TAU); g.fill(); } }
  if (type === 'F') { g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = r * 0.14; g.beginPath(); g.moveTo(-r * 0.7, -r * 0.2); g.lineTo(r * 0.5, -r * 0.2); g.stroke(); }
  if (type === 'H') { g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, r * 0.62, 0.3, 2.4); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-r * 0.32, -r * 0.38, r * 0.3, r * 0.2, -0.5, 0, TAU); g.fill();
  g.restore();
}

/* ── the slinger (from the old sling; on this rock, facing left) ── */
export const SLINGER = { x: ANCHOR.x + 38, y: ROCK.y0 + 1 };
export function drawSlinger(g, o) {
  const fx = SLINGER.x, fy = SLINGER.y;
  g.fillStyle = 'rgba(60,40,15,0.25)'; g.beginPath(); g.ellipse(fx, fy + 1, 16, 3, 0, 0, TAU); g.fill();
  g.fillStyle = '#6E4A2A'; g.fillRect(fx - 6, fy - 22, 5, 22); g.fillRect(fx + 2, fy - 22, 5, 22);
  g.fillStyle = '#4A3218'; g.fillRect(fx - 7, fy - 3, 7, 3); g.fillRect(fx + 1, fy - 3, 7, 3);
  g.fillStyle = lin(g, fx - 12, 0, fx + 12, 0, [[0, '#F2E4C0'], [1, '#CDB88A']]); g.beginPath(); g.moveTo(fx - 12, fy - 20); g.lineTo(fx + 12, fy - 20); g.lineTo(fx + 8, fy - 52); g.lineTo(fx - 8, fy - 52); g.closePath(); g.fill();
  g.fillStyle = '#8C3B2A'; g.fillRect(fx - 10, fy - 34, 20, 3);   // a belt
  g.fillStyle = '#8A5A2E'; g.fillRect(fx + 6, fy - 40, 9, 12);
  g.fillStyle = '#C99A6E'; g.beginPath(); g.arc(fx, fy - 60, 8, 0, TAU); g.fill();
  g.fillStyle = '#9A4A22'; g.beginPath(); g.arc(fx, fy - 63, 8, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  const P = o.pouch;
  g.strokeStyle = '#C99A6E'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx - 5, fy - 48); g.lineTo(HAND.x, HAND.y); g.stroke(); g.lineCap = 'butt';
  g.strokeStyle = '#5A3A1A'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(HAND.x, HAND.y); g.lineTo(P.x + 4, P.y - 3); g.moveTo(HAND.x + 1, HAND.y + 1); g.lineTo(P.x - 4, P.y + 3); g.stroke();
  g.fillStyle = '#7A5230'; g.beginPath(); g.ellipse(P.x, P.y, 9, 6, Math.atan2(P.y - HAND.y, P.x - HAND.x), 0, TAU); g.fill();
  if (o.loaded) drawStone(g, o.type, P.x, P.y - 1, o.r, 0, o.glow);
}

/* ── HUD icons (CSS px) ── */
export function stoneIcon(g, type, cx, cy, size) {
  const r = size / 2;
  g.save();
  g.fillStyle = rad(g, cx, cy - r * 0.1, r * 0.2, r, [[0, 'rgba(255,248,225,0.95)'], [1, 'rgba(200,170,120,0.9)']]);
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(90,60,20,0.8)'; g.lineWidth = 1.5; g.stroke();
  const rr = type === 'H' ? r * 0.62 : type === 'F' ? r * 0.42 : r * 0.5;
  drawStone(g, type, cx, cy, rr, 0);
  g.restore();
}
export function targetIcon(g, head, cx, cy, size, done) {
  g.save(); g.translate(cx, cy); const k = size / 30; g.scale(k, k);
  if (done) {
    g.fillStyle = rad(g, 0, 0, 1, 15, [[0, '#FFF6C8'], [0.6, '#FFC83A'], [1, '#C77A0A']]); g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill();
    g.strokeStyle = '#3A2200'; g.lineWidth = 3.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-7, 0); g.lineTo(-2, 6); g.lineTo(8, -6); g.stroke();
  } else {
    g.fillStyle = 'rgba(40,24,8,0.35)'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill();
    g.save(); g.translate(0, head === 'helmet' ? 2 : 0); g.scale(head === 'great' ? 0.5 : 0.95, head === 'great' ? 0.5 : 0.95); drawHead(g, head === 'goliath' ? 'helmet' : head); g.restore();
  }
  g.restore();
}
export { WW };
