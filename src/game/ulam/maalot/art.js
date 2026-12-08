/* ── u153 ── maalot/art.js — the look of "מרוץ המעלות", drawn in code (no image files). A 3/4 view from above: every floor is a
 * stone slab with a front face, the stairs climb between them step by step and take the colour of whoever paid for them, the
 * priests stand up from the floor with their stack of stones on the back. Every priest has a colour AND a stone shape AND a
 * symbol over the head (§3.2): the child is always white-blue with squares; the rivals red circles (האוסף, a basket), green
 * triangles (הקצר, an arrow), gold diamonds (השומר, a shield). Everything here is "המחשה" except the number of steps of the real
 * stairs (§3.6). World drawers take world units (the caller scaled the canvas); icons and labels take CSS px. */
import { lin, rad, GOLD } from '../gazit/art.js';

export { lin, rad, GOLD };
export const FONT = '"Heebo","Assistant",system-ui,sans-serif', SERIF = '"Frank Ruhl Libre","Heebo",serif';
const TAU = Math.PI * 2;
export const hash = (n, k = 0) => { let h = Math.imul((n | 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(k + 7, 0xC2B2AE35); h ^= h >>> 13; h = Math.imul(h, 0x27D4EB2F); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

/** the four priests' looks: [stone fill, stone edge, sash, shape]; index 0 is always the child */
export const LOOK = [
  { fill: '#EAF5FF', edge: '#3D86D6', sash: '#5EA8F0', dark: '#1F5DA6', shape: 'square', he: 'אתם' },
  { fill: '#E2553D', edge: '#8A2414', sash: '#D8452E', dark: '#7A1E10', shape: 'circle', he: 'אדום' },
  { fill: '#4FB56A', edge: '#1D6A32', sash: '#3FA65A', dark: '#17502A', shape: 'triangle', he: 'ירוק' },
  { fill: '#F2C23A', edge: '#8A6410', sash: '#E0A820', dark: '#6A4A08', shape: 'diamond', he: 'זהב' },
];
export const SYM = { A: 'basket', S: 'arrow', G: 'shield' };

/** one stone of a priest's colour and shape, centred at (x, y), size s (world units or px) */
export function drawStone(g, x, y, col, s = 0.36, o = {}) {
  const L = LOOK[col] || LOOK[0];
  g.save(); g.translate(x, y);
  if (o.rot) g.rotate(o.rot);
  g.fillStyle = L.fill; g.strokeStyle = L.edge; g.lineWidth = s * 0.16; g.lineJoin = 'round';
  g.beginPath();
  if (L.shape === 'square') g.rect(-s / 2, -s / 2, s, s);
  else if (L.shape === 'circle') g.arc(0, 0, s / 2, 0, TAU);
  else if (L.shape === 'triangle') { g.moveTo(0, -s * 0.58); g.lineTo(s * 0.55, s * 0.42); g.lineTo(-s * 0.55, s * 0.42); g.closePath(); }
  else { g.moveTo(0, -s * 0.6); g.lineTo(s * 0.5, 0); g.lineTo(0, s * 0.6); g.lineTo(-s * 0.5, 0); g.closePath(); }
  g.fill(); g.stroke();
  // a little highlight
  g.globalAlpha = 0.45; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-s * 0.14, -s * 0.16, s * 0.12, 0, TAU); g.fill();
  g.restore();
}

/** a floor: the stone pavement and its front face (the 3/4 look) */
export function drawFloor(g, x0, y0, w, h, k = 0) {
  const face = 0.9;
  g.fillStyle = lin(g, 0, y0 + h, 0, y0 + h + face, [[0, '#9C8660'], [1, '#6E5C3C']]); g.fillRect(x0, y0 + h, w, face);
  g.fillStyle = k % 2 ? '#E9D9B4' : '#EADCB8'; g.fillRect(x0, y0, w, h);
  g.strokeStyle = 'rgba(150,120,70,0.28)'; g.lineWidth = 0.04;
  for (let r = 0; r < h; r += 1.5) {
    g.beginPath(); g.moveTo(x0, y0 + r); g.lineTo(x0 + w, y0 + r); g.stroke();
    const off = (r / 1.5) % 2 ? 1.5 : 0;
    for (let c = off; c < w; c += 3) { g.beginPath(); g.moveTo(x0 + c, y0 + r); g.lineTo(x0 + c, Math.min(y0 + h, y0 + r + 1.5)); g.stroke(); }
  }
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x0, y0, w, 0.12);
}
/** the gap between two floors (a deep court below) */
export function drawGap(g, x0, y0, w, h) {
  g.fillStyle = lin(g, 0, y0, 0, y0 + h, [[0, '#5B4A33'], [0.5, '#3A2E1E'], [1, '#2A2014']]); g.fillRect(x0, y0, w, h);
}
/** a low wall on a floor */
export function drawWall(g, x, y, w, h) {
  const t = 0.7;
  g.fillStyle = '#7A6545'; g.fillRect(x, y + h - 0.05, w, t);
  g.fillStyle = lin(g, 0, y - t, 0, y + h, [[0, '#CDB68A'], [1, '#B59C6C']]); g.fillRect(x, y - t, w, h);
  g.strokeStyle = 'rgba(80,60,30,0.5)'; g.lineWidth = 0.05; g.strokeRect(x, y - t, w, h);
}
/** a speed floor: chevrons that run up the screen */
export function drawFast(g, z, t) {
  g.save(); g.beginPath(); g.rect(z.x, z.y, z.w, z.h); g.clip();
  g.fillStyle = 'rgba(80,190,255,0.22)'; g.fillRect(z.x, z.y, z.w, z.h);
  g.strokeStyle = 'rgba(40,140,230,0.55)'; g.lineWidth = 0.12; g.lineJoin = 'round';
  const off = (t / 400) % 1.2;
  for (let yy = z.y - 1.2 + (1.2 - off); yy < z.y + z.h + 1.2; yy += 1.2) for (let xx = z.x + 0.6; xx < z.x + z.w; xx += 1.4) {
    g.beginPath(); g.moveTo(xx - 0.35, yy + 0.25); g.lineTo(xx, yy - 0.1); g.lineTo(xx + 0.35, yy + 0.25); g.stroke();
  }
  g.restore();
}
/** a quarry: a bed of rough rock */
export function drawQuarry(g, x, y, r = 1.6) {
  g.fillStyle = rad(g, x, y, 0.2, r, [[0, '#B79E72'], [1, 'rgba(160,135,95,0.15)']]); g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(110,85,50,0.45)'; g.lineWidth = 0.05; g.setLineDash([0.2, 0.15]); g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 5; i++) { const a = hash(i, Math.round(x * 7 + y)) * TAU, d = 0.4 + hash(i + 9, Math.round(x)) * 0.5; g.fillStyle = '#8E7650'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 0.12, 0, TAU); g.fill(); }
}

/** a stair-like link: its steps, each coloured by its owner; flash = steps that changed hands lately (0…1 each) */
export function drawStair(g, ln, t, o = {}) {
  const x0 = ln.x - ln.w / 2, plank = ln.kind === 'plank', real = ln.kind === 'real';
  if (plank) { // the water channel under the plank bridge
    g.fillStyle = lin(g, x0 - 0.6, 0, x0 + ln.w + 0.6, 0, [[0, '#2E6E9A'], [0.5, '#4FA2D0'], [1, '#2E6E9A']]); g.fillRect(x0 - 0.6, ln.yTop, ln.w + 1.2, ln.yBot - ln.yTop);
    g.strokeStyle = 'rgba(220,245,255,0.45)'; g.lineWidth = 0.05;
    for (let yy = ln.yTop + ((t / 300) % 0.8); yy < ln.yBot; yy += 0.8) { g.beginPath(); g.moveTo(x0 - 0.5, yy); g.quadraticCurveTo(ln.x, yy + 0.2, x0 + ln.w + 0.5, yy); g.stroke(); }
  } else {
    // the side walls of the flight
    g.fillStyle = real ? '#C8B07A' : '#A88E60'; g.fillRect(x0 - 0.15, ln.yTop, 0.15, ln.yBot - ln.yTop); g.fillRect(x0 + ln.w, ln.yTop, 0.15, ln.yBot - ln.yTop);
  }
  for (let i = 0; i < ln.n; i++) {
    const yb = ln.yBot - i * ln.len, yt = yb - ln.len, own = ln.own ? ln.own[i] : -1;
    const L = own >= 0 ? LOOK[own] : null;
    const shade = 0.82 + 0.18 * (i / ln.n);   // higher steps catch more light
    // o.cost(i): the step costs the child a stone (empty, or a rival's step it may take) → ghosted, a dashed outline (rule-67
    // round 1: what you passed or own is solid and bright, what you still pay for is not)
    const cost = o.cost ? o.cost(i) : false;
    if (cost && !plank) {
      g.fillStyle = L ? L.fill : real ? 'rgba(236,222,186,0.22)' : 'rgba(210,192,150,0.2)';
      if (L) g.globalAlpha = 0.45;
      g.fillRect(x0, yt, ln.w, ln.len); g.globalAlpha = 1;
      g.strokeStyle = L ? L.edge : 'rgba(255,240,205,0.4)'; if (L) g.globalAlpha = 0.5; g.lineWidth = Math.min(0.035, ln.len * 0.08); g.setLineDash([0.1, 0.16]);   // ── rule-67 round 2 (Gemini): a softer outline, so only the next step to pay stands out
      g.strokeRect(x0 + 0.05, yt + 0.04, ln.w - 0.1, ln.len - 0.08); g.setLineDash([]); g.globalAlpha = 1;
    } else if (plank) {
      g.fillStyle = L ? L.fill : 'rgba(180,140,90,0.25)'; g.fillRect(x0 + 0.1, yt + 0.06, ln.w - 0.2, ln.len - 0.12);
      g.strokeStyle = L ? L.edge : 'rgba(120,90,50,0.6)'; g.lineWidth = 0.06; g.setLineDash(L ? [] : [0.15, 0.12]); g.strokeRect(x0 + 0.1, yt + 0.06, ln.w - 0.2, ln.len - 0.12); g.setLineDash([]);
    } else {
      g.fillStyle = L ? L.fill : real ? `rgba(236,222,186,${shade})` : `rgba(210,192,150,${shade})`;
      g.fillRect(x0, yt, ln.w, ln.len);
      // the riser: a darker band at the foot of every step (it reads as a step from the 3/4 view)
      g.fillStyle = L ? L.edge : 'rgba(110,88,52,0.55)'; g.fillRect(x0, yb - Math.min(0.12, ln.len * 0.28), ln.w, Math.min(0.12, ln.len * 0.28));
      if (L && L.shape) { g.globalAlpha = 0.5; drawStone(g, ln.x, (yt + yb) / 2 - 0.02, own, Math.min(0.3, ln.len * 0.55)); g.globalAlpha = 1; }
      // free for the child (its own or passed): a bright lip on the top edge
      if (o.cost && L) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(x0, yt, ln.w, Math.min(0.07, ln.len * 0.18)); }
    }
    // o.next: the first step the child pays for here: a pulsing gold outline, and a small stone of its own (square, white-blue)
    // beside the flight at that step (beside, so the stack's number over the priest never hides it)
    if (o.next === i) {
      const pz = 0.5 + 0.5 * Math.sin(t / 160);
      g.strokeStyle = `rgba(255,214,80,${0.6 + 0.4 * pz})`; g.lineWidth = Math.min(0.09, ln.len * 0.16); g.strokeRect(x0 + 0.04, yt + 0.03, ln.w - 0.08, ln.len - 0.06);
      const side = ln.x >= 15 ? x0 + ln.w + 0.42 : x0 - 0.42;   // the outer side
      drawStone(g, side, (yt + yb) / 2, 0, 0.3 * (1 + 0.1 * pz));
    }
    const f = o.flash ? o.flash(i) : 0;
    if (f > 0) { g.fillStyle = `rgba(255,255,255,${0.75 * f})`; g.fillRect(x0, yt, ln.w, ln.len); }
  }
  if (real) { g.strokeStyle = 'rgba(200,160,60,0.9)'; g.lineWidth = 0.06; g.strokeRect(x0, ln.yTop, ln.w, ln.yBot - ln.yTop); }
}
/** a ladder (free, one at a time) */
export function drawLadder(g, ln, busy) {
  const x0 = ln.x - 0.45, x1 = ln.x + 0.45;
  g.strokeStyle = '#7A5426'; g.lineWidth = 0.13; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, ln.yBot + 0.3); g.lineTo(x0, ln.yTop - 0.3); g.moveTo(x1, ln.yBot + 0.3); g.lineTo(x1, ln.yTop - 0.3); g.stroke();
  g.strokeStyle = '#A8763A'; g.lineWidth = 0.09;
  for (let yy = ln.yBot; yy > ln.yTop; yy -= 0.55) { g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); }
  if (busy) { g.fillStyle = 'rgba(255,90,60,0.25)'; g.fillRect(x0 - 0.2, ln.yTop, 1.3, ln.yBot - ln.yTop); }
}
/** the hanging box: a beam over the shaft, two ropes, the box (at fraction f of the way up) */
export function drawBox(g, ln, f = 0, busy = false) {
  const top = ln.yTop - 0.4, bot = ln.yBot + 0.3, y = bot + (top - bot) * f;
  g.fillStyle = 'rgba(30,20,10,0.35)'; g.fillRect(ln.x - 0.9, ln.yTop, 1.8, ln.yBot - ln.yTop);
  g.fillStyle = '#6E4A22'; g.fillRect(ln.x - 1.1, top - 0.35, 2.2, 0.3);
  g.strokeStyle = '#C9A46A'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(ln.x - 0.55, top - 0.1); g.lineTo(ln.x - 0.55, y - 0.4); g.moveTo(ln.x + 0.55, top - 0.1); g.lineTo(ln.x + 0.55, y - 0.4); g.stroke();
  g.fillStyle = lin(g, 0, y - 0.5, 0, y + 0.5, [[0, '#B98A4E'], [1, '#7A5426']]); g.fillRect(ln.x - 0.75, y - 0.5, 1.5, 1.0);
  g.strokeStyle = '#5A3A14'; g.lineWidth = 0.06; g.strokeRect(ln.x - 0.75, y - 0.5, 1.5, 1.0);
  g.beginPath(); g.moveTo(ln.x - 0.75, y); g.lineTo(ln.x + 0.75, y); g.stroke();
  if (!busy) { g.fillStyle = '#FFF3C0'; g.font = `900 0.55px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4', ln.x, y + 0.02); }
}
/** the shortcut gate: closed with 5 sockets (filled by the stones paid), or open */
export function drawGateLink(g, ln, gate, t, flash = 0) {
  const x0 = ln.x - ln.w / 2;
  // the short pre-built ramp behind the gate
  for (let i = 0; i < 4; i++) { const yb = ln.yBot - (i * (ln.yBot - ln.yTop)) / 4, yt = yb - (ln.yBot - ln.yTop) / 4; g.fillStyle = gate.open ? '#E8D6A8' : 'rgba(200,180,140,0.45)'; g.fillRect(x0, yt, ln.w, yb - yt); g.fillStyle = 'rgba(110,88,52,0.5)'; g.fillRect(x0, yb - 0.1, ln.w, 0.1); }
  const y = ln.yBot;
  g.fillStyle = '#8A6A3A'; g.fillRect(x0 - 0.35, y - 1.6, 0.35, 1.7); g.fillRect(x0 + ln.w, y - 1.6, 0.35, 1.7);
  g.fillStyle = '#B08A4A'; g.fillRect(x0 - 0.45, y - 1.85, ln.w + 0.9, 0.3);
  if (!gate.open) {
    g.fillStyle = lin(g, 0, y - 1.5, 0, y, [[0, '#9A6E36'], [1, '#6E4A22']]); g.fillRect(x0, y - 1.5, ln.w, 1.5);
    for (let k = 0; k < 5; k++) { const sx = x0 + 0.25 + k * ((ln.w - 0.5) / 4), sy = y - 0.75; g.fillStyle = k < gate.paid ? '#FFE27A' : 'rgba(40,24,8,0.55)'; g.beginPath(); g.arc(sx, sy, 0.15, 0, TAU); g.fill(); }
  } else {
    g.fillStyle = '#7A5426'; g.save(); g.translate(x0, y); g.transform(1, 0, -0.5, 1, 0, 0); g.fillRect(0, -1.5, 0.3, 1.5); g.restore();
    g.save(); g.translate(x0 + ln.w, y); g.transform(1, 0, 0.5, 1, 0, 0); g.fillRect(-0.3, -1.5, 0.3, 1.5); g.restore();
  }
  if (flash > 0) { g.fillStyle = `rgba(255,240,170,${flash * 0.8})`; g.beginPath(); g.arc(ln.x, y - 0.8, 1.2 + (1 - flash) * 2.5, 0, TAU); g.fill(); }
}
/** the great gate on the landing at the very top */
export function drawTopGate(g, land, t, lit = 0) {
  g.fillStyle = lin(g, 0, land.y, 0, land.y + land.h, [[0, '#F7EBC8'], [1, '#E7D3A0']]); g.fillRect(land.x, land.y, land.w, land.h);
  g.fillStyle = '#9C8660'; g.fillRect(land.x, land.y + land.h, land.w, 0.5);
  const cx = land.x + land.w / 2, w = Math.min(land.w - 1, 5);
  g.fillStyle = '#C9A45A'; g.fillRect(cx - w / 2 - 0.5, land.y - 2.6, w + 1, 0.5);
  g.fillStyle = '#B8924A'; g.fillRect(cx - w / 2 - 0.5, land.y - 2.2, 0.5, 2.6); g.fillRect(cx + w / 2, land.y - 2.2, 0.5, 2.6);
  g.fillStyle = lit ? `rgba(255,236,160,${0.6 + 0.4 * lit})` : 'rgba(60,40,15,0.65)'; g.fillRect(cx - w / 2, land.y - 2.1, w, 2.5);
  if (lit) { g.fillStyle = `rgba(255,250,220,${0.5 * lit})`; g.beginPath(); g.arc(cx, land.y - 1, 3 + 2 * lit, 0, TAU); g.fill(); }
}
/** a cart of stones and its fixed dashed track */
export function drawCartPath(g, pts) {
  g.save(); g.strokeStyle = 'rgba(90,60,30,0.35)'; g.lineWidth = 0.1; g.setLineDash([0.4, 0.35]);
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (pts.length > 2) g.closePath(); g.stroke(); g.restore();
}
export function drawCart(g, x, y, ang, t) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(0.05, 0.35, 0.95, 0.45, 0, 0, TAU); g.fill();
  g.fillStyle = '#3A2812'; for (const [wx, wy] of [[-0.55, -0.5], [0.55, -0.5], [-0.55, 0.5], [0.55, 0.5]]) { g.beginPath(); g.ellipse(wx, wy, 0.22, 0.1, 0, 0, TAU); g.fill(); }
  g.fillStyle = lin(g, 0, -0.5, 0, 0.5, [[0, '#B5844A'], [1, '#7A5426']]); g.fillRect(-0.8, -0.45, 1.6, 0.9);
  g.strokeStyle = '#4A2E10'; g.lineWidth = 0.07; g.strokeRect(-0.8, -0.45, 1.6, 0.9);
  g.fillStyle = '#CDBB95'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-0.45 + i * 0.3, -0.05 + (i % 2) * 0.15, 0.17, 0, TAU); g.fill(); }
  g.restore();
}

/** a priest seen from 3/4 above: shadow, white robe with the colour's sash, the turban; stack = the stones on the back */
export function drawPriest(g, x, y, ang, col, o = {}) {
  const L = LOOK[col] || LOOK[0], t = o.t || 0, walk = o.walk || 0, sway = o.sway || 0;
  const bob = Math.sin(walk * TAU) * 0.04;
  g.save(); g.translate(x, y);
  if (o.halo > 0) { g.globalAlpha = 0.55 + 0.35 * Math.sin(t / 60); }
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(0, 0.12, 0.42, 0.2, 0, 0, TAU); g.fill();
  // feet
  const fx = Math.cos(ang), fy = Math.sin(ang), st = Math.sin(walk * TAU) * 0.12;
  g.fillStyle = '#8A6A44'; g.beginPath(); g.arc(-0.13 + fx * st, 0.05 + fy * st * 0.5, 0.08, 0, TAU); g.arc(0.13 - fx * st, 0.05 - fy * st * 0.5, 0.08, 0, TAU); g.fill();
  // the robe (a rounded trapezoid standing up from the floor)
  g.translate(0, bob);
  g.fillStyle = lin(g, -0.35, 0, 0.35, 0, [[0, '#F4F1E8'], [0.6, '#FFFFFF'], [1, '#DCD6C8']]);
  g.beginPath(); g.moveTo(-0.34, 0.08); g.quadraticCurveTo(-0.3, -0.55, -0.18, -0.7); g.lineTo(0.18, -0.7); g.quadraticCurveTo(0.3, -0.55, 0.34, 0.08); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,110,90,0.6)'; g.lineWidth = 0.03; g.stroke();
  // the sash in the priest's colour
  g.fillStyle = L.sash; g.fillRect(-0.29, -0.36, 0.58, 0.11);
  // the stack on the back (behind the head when going down, in front when going up: drawn before the head)
  if (o.stack > 0) drawStack(g, o.stack, col, ang, sway, t);
  // the head and the turban
  g.fillStyle = '#D9A877'; g.beginPath(); g.arc(0, -0.82, 0.16, 0, TAU); g.fill();
  g.fillStyle = '#FFFFFF'; g.strokeStyle = 'rgba(140,130,110,0.7)'; g.lineWidth = 0.025; g.beginPath(); g.ellipse(0, -0.92, 0.17, 0.12, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = L.sash; g.fillRect(-0.15, -0.9, 0.3, 0.035);
  if (o.me) { g.strokeStyle = '#3D86D6'; g.lineWidth = 0.06; g.beginPath(); g.ellipse(0, 0.1, 0.52, 0.26, 0, 0, TAU); g.stroke(); }
  g.restore();
}
/** the living stack: stones on the back up to 20, swaying with the walk (Gemini, from Bridge Race) */
export function drawStack(g, n, col, ang, sway, t) {
  const s = 0.26, h = 0.15, side = Math.cos(ang) >= 0 ? -1 : 1;
  for (let i = 0; i < n; i++) {
    const dx = side * 0.12 + Math.sin(t / 180 + i * 0.35) * sway * i * 0.012, dy = -0.42 - i * h;
    drawStone(g, dx, dy, col, s, { rot: Math.sin(i * 1.7) * 0.08 });
  }
}
/** the type's symbol over a rival's head (CSS px): a basket, an arrow, a shield */
export function drawSymbol(g, x, y, sym, size, col) {
  const L = LOOK[col] || LOOK[1];
  g.save(); g.translate(x, y); const s = size / 2;
  g.fillStyle = 'rgba(30,20,10,0.75)'; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill();
  g.strokeStyle = L.fill; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, s - 1, 0, TAU); g.stroke();
  g.strokeStyle = '#FFF6E0'; g.fillStyle = '#FFF6E0'; g.lineWidth = Math.max(1.5, s * 0.16); g.lineJoin = 'round'; g.lineCap = 'round';
  if (sym === 'basket') {
    g.beginPath(); g.moveTo(-s * 0.55, -s * 0.1); g.lineTo(s * 0.55, -s * 0.1); g.lineTo(s * 0.38, s * 0.5); g.lineTo(-s * 0.38, s * 0.5); g.closePath(); g.stroke();
    g.beginPath(); g.arc(0, -s * 0.1, s * 0.38, Math.PI, 0); g.stroke();
  } else if (sym === 'arrow') {
    g.beginPath(); g.moveTo(-s * 0.5, s * 0.1); g.lineTo(s * 0.45, s * 0.1); g.stroke();
    g.beginPath(); g.moveTo(s * 0.55, s * 0.1); g.lineTo(s * 0.12, -s * 0.3); g.lineTo(s * 0.12, s * 0.5); g.closePath(); g.fill();
  } else if (sym === 'shield') {
    g.beginPath(); g.moveTo(0, -s * 0.6); g.lineTo(s * 0.5, -s * 0.38); g.quadraticCurveTo(s * 0.45, s * 0.35, 0, s * 0.62); g.quadraticCurveTo(-s * 0.45, s * 0.35, -s * 0.5, -s * 0.38); g.closePath(); g.stroke();
  }
  g.restore();
}
/** the stack's number (CSS px), only over the child's own stack (§10.2.7) */
export function drawCount(g, x, y, n, size = 22, pop = 0) {
  const s = size * (1 + pop * 0.35);
  g.save(); g.font = `900 ${s}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr';
  const w = Math.max(s * 1.25, g.measureText(String(n)).width + s * 0.6);
  g.fillStyle = n === 0 ? 'rgba(200,40,30,0.92)' : 'rgba(31,93,166,0.92)'; g.beginPath(); g.roundRect(x - w / 2, y - s * 0.62, w, s * 1.24, s * 0.62); g.fill();
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#FFFFFF'; g.fillText(String(n), x, y + 1);
  g.restore();
}
