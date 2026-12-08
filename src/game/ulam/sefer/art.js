/* ── u153 ── sefer/art.js — every picture of "ספר המקדש", drawn in code on a 2D canvas (spec gal-4 §0.2). All of it is המחשה:
 * the card pictures (drawPic, in a [-1, 1] box), the grey sketch of a map page that colours in (drawSketch), the high priest's
 * mannequin in 8 angles for "גלה את הפרט" (drawMannequin), the officials at work (drawWork) and the hall's card (drawBookCard).
 * No text that is a fact is drawn here (facts live in cards.js with their source); no divine name (the ציץ is a plain gold plate).
 * ──────────────────────────────────────────────────────────────────────────── */
import { SKETCH, ASPECT, centre } from './pages.js';
import { CARDS } from './cards.js';

export const SERIF = '"Frank Ruhl Libre","David Libre",serif';
export const SANS = '"Heebo","Assistant",sans-serif';
const SIL = '#2B2538';
/** colours (a silhouette paints everything one dark tone) */
const col = (o, c) => (o && o.sil ? (o.silCol || SIL) : c);
const TAU = Math.PI * 2;

function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ── the card pictures ── */
const PIC = {
  altar(g, o, t) {
    g.fillStyle = col(o, '#D9CBA8'); g.fillRect(-0.85, -0.2, 1.7, 0.9); g.fillStyle = col(o, '#C2B08A'); g.fillRect(-0.7, -0.45, 1.4, 0.3);
    g.fillStyle = col(o, '#B39C70'); for (const x of [-0.75, 0.6]) g.fillRect(x, -0.62, 0.15, 0.2);
    g.strokeStyle = col(o, '#8A7650'); g.lineWidth = 0.04; g.strokeRect(-0.85, -0.2, 1.7, 0.9);
    if (!o.sil) { for (let i = 0; i < 3; i++) { const k = ((t / 1400 + i / 3) % 1); g.fillStyle = `rgba(200,200,205,${0.5 * (1 - k)})`; g.beginPath(); g.arc(Math.sin(k * 6 + i) * 0.15, -0.5 - k * 0.5, 0.12 + k * 0.15, 0, TAU); g.fill(); }
      g.fillStyle = '#F07A1A'; g.beginPath(); g.moveTo(-0.25, -0.45); g.quadraticCurveTo(0, -0.85, 0.25, -0.45); g.fill(); }
  },
  kevesh(g, o) { g.fillStyle = col(o, '#D2C29C'); g.beginPath(); g.moveTo(-0.9, 0.7); g.lineTo(0.6, -0.5); g.lineTo(0.9, -0.5); g.lineTo(0.9, 0.7); g.closePath(); g.fill(); g.strokeStyle = col(o, '#8A7650'); g.lineWidth = 0.05; g.stroke(); },
  kiyor(g, o, t) {
    g.fillStyle = col(o, '#B8823A'); g.beginPath(); g.ellipse(0, -0.1, 0.75, 0.32, 0, 0, TAU); g.fill();
    g.fillStyle = col(o, '#9A6A28'); g.fillRect(-0.2, 0.1, 0.4, 0.6); g.fillRect(-0.5, 0.62, 1, 0.14);
    g.fillStyle = col(o, '#7FC4EE'); g.beginPath(); g.ellipse(0, -0.16, 0.6, 0.18, 0, 0, TAU); g.fill();
    if (!o.sil) { g.strokeStyle = '#BEE6FF'; g.lineWidth = 0.03; for (let i = -2; i <= 2; i++) { const y = 0.12 + ((t / 500 + i * 0.3) % 1) * 0.3; g.beginPath(); g.moveTo(i * 0.28, 0.1); g.lineTo(i * 0.28, y); g.stroke(); } }
  },
  steps(g, o) { for (let i = 0; i < 6; i++) { g.fillStyle = col(o, i % 2 ? '#D8C9A4' : '#CDBB92'); g.fillRect(-0.85 + i * 0.12, 0.6 - i * 0.22, 1.7 - i * 0.24, 0.22); } },
  heichal(g, o) {
    g.fillStyle = col(o, '#EDE2C6'); g.fillRect(-0.85, -0.6, 1.7, 1.3); g.fillStyle = col(o, '#D9C79C'); g.fillRect(-0.85, -0.75, 1.7, 0.18);
    g.fillStyle = col(o, '#3A2A1A'); g.fillRect(-0.18, -0.15, 0.36, 0.85); g.fillStyle = col(o, '#E8B33A'); g.fillRect(-0.85, -0.6, 1.7, 0.06);
  },
  rings(g, o) {
    g.fillStyle = col(o, '#D9CBA8'); g.fillRect(-0.85, 0.4, 1.7, 0.3);
    g.strokeStyle = col(o, '#7A6A58'); g.lineWidth = 0.07; for (const x of [-0.6, 0, 0.6]) { g.beginPath(); g.moveTo(x, 0.4); g.lineTo(x, -0.5); g.stroke(); g.beginPath(); g.arc(x, -0.1, 0.12, 0, TAU); g.stroke(); }
    g.fillStyle = col(o, '#9A8A70'); g.fillRect(-0.8, -0.6, 1.6, 0.1);
  },
  moked(g, o, t) {
    g.fillStyle = col(o, '#E3D4B0'); g.fillRect(-0.8, -0.1, 1.6, 0.8); g.fillStyle = col(o, '#CDB98E'); g.beginPath(); g.arc(0, -0.1, 0.8, Math.PI, 0); g.fill();
    g.fillStyle = col(o, '#3A2A1A'); g.fillRect(-0.15, 0.25, 0.3, 0.45);
    if (!o.sil) { const f = 0.9 + 0.1 * Math.sin(t / 150); g.fillStyle = '#F5A12A'; g.beginPath(); g.ellipse(0.5, 0.5, 0.1 * f, 0.18 * f, 0, 0, TAU); g.fill(); }
  },
  gazit(g, o) {
    g.fillStyle = col(o, '#E8DCBE'); g.fillRect(-0.85, -0.5, 1.7, 1.15);
    g.strokeStyle = col(o, '#B8A47A'); g.lineWidth = 0.03; for (let y = -0.5; y < 0.65; y += 0.23) { g.beginPath(); g.moveTo(-0.85, y); g.lineTo(0.85, y); g.stroke(); }
    g.fillStyle = col(o, '#7A5A3A'); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-0.5 + i * 0.25, 0.05 + Math.abs(i - 2) * 0.06, 0.07, 0, TAU); g.fill(); }
  },
  chavitin(g, o) {
    g.fillStyle = col(o, '#E8DCBE'); g.fillRect(-0.7, -0.4, 1.4, 1.05); g.fillStyle = col(o, '#3A2A1A'); g.fillRect(-0.15, 0.2, 0.3, 0.45);
    g.fillStyle = col(o, '#E2A85A'); g.beginPath(); g.ellipse(0, -0.65, 0.45, 0.14, 0, 0, TAU); g.fill();
  },
  gate(g, o) {
    g.fillStyle = col(o, '#D9CBA8'); g.fillRect(-0.9, -0.7, 1.8, 1.4); g.fillStyle = col(o, '#5A3E22'); g.fillRect(-0.32, -0.3, 0.64, 1.0);
    g.fillStyle = col(o, '#C9A86A'); g.fillRect(-0.32, -0.3, 0.64, 0.06);
  },
  gate2(g, o) { g.fillStyle = col(o, '#D9CBA8'); g.fillRect(-0.9, -0.7, 1.8, 1.4); g.fillStyle = col(o, '#5A3E22'); g.fillRect(-0.62, -0.25, 0.44, 0.95); g.fillRect(0.18, -0.25, 0.44, 0.95); },
  nikanor(g, o) {
    g.fillStyle = col(o, '#E3D4B0'); g.fillRect(-0.9, -0.75, 1.8, 1.5); g.fillStyle = col(o, '#B5702E'); g.fillRect(-0.4, -0.35, 0.39, 1.05); g.fillRect(0.01, -0.35, 0.39, 1.05);
    g.fillStyle = col(o, '#E8B060'); g.fillRect(-0.36, -0.3, 0.08, 0.95); g.fillRect(0.05, -0.3, 0.08, 0.95);
  },
  kutonet(g, o) { g.fillStyle = col(o, '#F7F3E8'); g.beginPath(); g.moveTo(-0.35, -0.75); g.lineTo(0.35, -0.75); g.lineTo(0.85, -0.4); g.lineTo(0.7, -0.2); g.lineTo(0.4, -0.35); g.lineTo(0.45, 0.8); g.lineTo(-0.45, 0.8); g.lineTo(-0.4, -0.35); g.lineTo(-0.7, -0.2); g.lineTo(-0.85, -0.4); g.closePath(); g.fill(); g.strokeStyle = col(o, '#CFC3A6'); g.lineWidth = 0.03; g.stroke();
    if (!o.sil) { g.strokeStyle = '#E2D8C2'; for (let x = -0.4; x < 0.45; x += 0.12) { g.beginPath(); g.moveTo(x, -0.3); g.lineTo(x, 0.78); g.stroke(); } } },
  michnasayim(g, o) { g.fillStyle = col(o, '#F7F3E8'); g.beginPath(); g.moveTo(-0.55, -0.6); g.lineTo(0.55, -0.6); g.lineTo(0.6, 0.6); g.lineTo(0.1, 0.6); g.lineTo(0, -0.1); g.lineTo(-0.1, 0.6); g.lineTo(-0.6, 0.6); g.closePath(); g.fill(); g.strokeStyle = col(o, '#CFC3A6'); g.lineWidth = 0.03; g.stroke(); },
  mitznefet(g, o) { g.fillStyle = col(o, '#FBF8F0'); g.beginPath(); g.ellipse(0, 0.1, 0.7, 0.5, 0, Math.PI, 0); g.lineTo(0.7, 0.35); g.lineTo(-0.7, 0.35); g.closePath(); g.fill(); g.strokeStyle = col(o, '#D6CBB2'); g.lineWidth = 0.04; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, 0.12 + i * 0.07, 0.68, 0.14, 0, 0, Math.PI); g.stroke(); } },
  avnet(g, o) { g.fillStyle = col(o, '#2F6FB5'); g.fillRect(-0.85, -0.18, 1.7, 0.3); g.fillStyle = col(o, '#9A2A3A'); g.fillRect(-0.85, -0.08, 1.7, 0.08); g.fillStyle = col(o, '#7A3A8A'); g.fillRect(0.3, 0.1, 0.12, 0.7); g.fillRect(0.5, 0.1, 0.12, 0.6); },
  choshen(g, o) {
    g.fillStyle = col(o, '#E8B33A'); rr(g, -0.62, -0.75, 1.24, 1.5, 0.08); g.fill();
    const gem = ['#C0392B', '#27AE60', '#2E86C1', '#F1C40F', '#8E44AD', '#16A085', '#E67E22', '#5D6D7E', '#D35400', '#1ABC9C', '#2C3E50', '#AF7AC5'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { g.fillStyle = col(o, gem[r * 3 + c]); g.beginPath(); g.arc(-0.36 + c * 0.36, -0.5 + r * 0.33, 0.12, 0, TAU); g.fill(); }
  },
  ephod(g, o) { g.fillStyle = col(o, '#C9A23A'); g.beginPath(); g.moveTo(-0.7, -0.4); g.lineTo(0.7, -0.4); g.lineTo(0.6, 0.75); g.lineTo(-0.6, 0.75); g.closePath(); g.fill(); g.fillStyle = col(o, '#2F6FB5'); g.fillRect(-0.7, -0.15, 1.4, 0.1); g.fillStyle = col(o, '#9A2A3A'); g.fillRect(-0.7, 0.05, 1.4, 0.08);
    g.fillStyle = col(o, '#E9E2D0'); for (const x of [-0.5, 0.5]) { g.beginPath(); g.arc(x, -0.6, 0.15, 0, TAU); g.fill(); } },
  meil(g, o) { g.fillStyle = col(o, '#2F5FA8'); g.beginPath(); g.moveTo(-0.3, -0.8); g.lineTo(0.3, -0.8); g.lineTo(0.75, 0.75); g.lineTo(-0.75, 0.75); g.closePath(); g.fill(); g.strokeStyle = col(o, '#1C3E78'); g.lineWidth = 0.04; g.stroke(); },
  tzitz(g, o) { g.fillStyle = col(o, '#F2C230'); rr(g, -0.85, -0.18, 1.7, 0.36, 0.12); g.fill(); g.strokeStyle = col(o, '#2F6FB5'); g.lineWidth = 0.06; g.beginPath(); g.moveTo(-0.85, 0); g.lineTo(-1, 0.3); g.moveTo(0.85, 0); g.lineTo(1, 0.3); g.stroke(); if (!o.sil) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-0.7, -0.12, 1.1, 0.06); } },
  seals(g, o) { const c = ['#C9A86A', '#B88A4A', '#D8B87A', '#A8783A']; for (let i = 0; i < 4; i++) { g.fillStyle = col(o, c[i]); g.beginPath(); g.arc(-0.5 + (i % 2) * 0.7, -0.25 + Math.floor(i / 2) * 0.6, 0.28, 0, TAU); g.fill(); g.strokeStyle = col(o, '#6A4A1A'); g.lineWidth = 0.04; g.stroke(); } },
  jugs(g, o) { for (const [x, c] of [[-0.45, '#9A3A2A'], [0.4, '#C9A04A']]) { g.fillStyle = col(o, c); g.beginPath(); g.ellipse(x, 0.2, 0.32, 0.45, 0, 0, TAU); g.fill(); g.fillRect(x - 0.1, -0.5, 0.2, 0.3); g.fillRect(x - 0.16, -0.55, 0.32, 0.08); } },
  lots(g, o) { g.fillStyle = col(o, '#B88A4A'); g.fillRect(-0.7, 0.05, 1.4, 0.65); g.fillStyle = col(o, '#E9DCC0'); for (let i = 0; i < 4; i++) { g.save(); g.translate(-0.4 + i * 0.27, -0.15); g.rotate((i - 1.5) * 0.15); g.fillRect(-0.07, -0.45, 0.14, 0.6); g.restore(); } },
  birds(g, o) { for (const x of [-0.4, 0.4]) { g.fillStyle = col(o, '#D9D4CC'); g.beginPath(); g.ellipse(x, 0.15, 0.36, 0.26, x < 0 ? 0.2 : -0.2, 0, TAU); g.fill(); g.beginPath(); g.arc(x + (x < 0 ? -0.28 : 0.28), -0.1, 0.15, 0, TAU); g.fill(); g.fillStyle = col(o, '#E8A04A'); g.beginPath(); g.moveTo(x + (x < 0 ? -0.42 : 0.42), -0.1); g.lineTo(x + (x < 0 ? -0.55 : 0.55), -0.05); g.lineTo(x + (x < 0 ? -0.42 : 0.42), -0.02); g.fill(); } },
  healer(g, o) { g.fillStyle = col(o, '#E9DCC0'); g.fillRect(-0.85, 0.3, 1.7, 0.2); g.fillStyle = col(o, '#F7F3E8'); g.beginPath(); g.ellipse(0, 0.2, 0.7, 0.14, 0, 0, TAU); g.fill(); g.fillStyle = col(o, '#E8B88A'); g.beginPath(); g.arc(-0.65, 0.12, 0.13, 0, TAU); g.fill();
    g.fillStyle = col(o, '#7AA84A'); g.beginPath(); g.ellipse(0.45, -0.4, 0.2, 0.1, 0.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0.25, -0.5, 0.18, 0.09, -0.4, 0, TAU); g.fill(); },
  well(g, o, t) { g.fillStyle = col(o, '#B89A6A'); g.beginPath(); g.ellipse(0, 0.35, 0.8, 0.3, 0, 0, TAU); g.fill(); g.fillStyle = col(o, '#3F7FB0'); g.beginPath(); g.ellipse(0, 0.35, 0.6, 0.2, 0, 0, TAU); g.fill();
    g.strokeStyle = col(o, '#6A4A2A'); g.lineWidth = 0.07; g.beginPath(); g.moveTo(0.3, -0.75); g.lineTo(0.05, 0.1); g.stroke(); g.fillStyle = col(o, '#8A8F96'); g.beginPath(); g.moveTo(-0.1, 0.05); g.lineTo(0.2, 0.05); g.lineTo(0.05, 0.3); g.fill(); },
  crier(g, o, t) { g.fillStyle = col(o, '#F7F3E8'); g.beginPath(); g.ellipse(-0.35, 0.35, 0.3, 0.45, 0, 0, TAU); g.fill(); g.fillStyle = col(o, '#E8B88A'); g.beginPath(); g.arc(-0.35, -0.3, 0.22, 0, TAU); g.fill();
    g.strokeStyle = col(o, '#E8B33A'); g.lineWidth = 0.06; for (let i = 0; i < 3; i++) { const k = o.sil ? 0 : ((t / 600 + i / 3) % 1) * 0.2; g.beginPath(); g.arc(-0.1, -0.3, 0.3 + i * 0.22 + k, -0.6, 0.6); g.stroke(); } },
  keys(g, o) { g.fillStyle = col(o, '#5A3E22'); g.fillRect(-0.8, -0.7, 0.75, 1.4); g.fillRect(0.05, -0.7, 0.75, 1.4); g.fillStyle = col(o, '#C9A86A'); g.fillRect(-0.85, -0.05, 1.7, 0.12);
    g.strokeStyle = col(o, '#E8C060'); g.lineWidth = 0.07; g.beginPath(); g.arc(0, -0.35, 0.14, 0, TAU); g.moveTo(0, -0.21); g.lineTo(0, 0.3); g.lineTo(0.12, 0.3); g.stroke(); },
  harp(g, o) { g.strokeStyle = col(o, '#9A6A28'); g.lineWidth = 0.1; g.beginPath(); g.moveTo(-0.5, 0.7); g.lineTo(-0.5, -0.6); g.quadraticCurveTo(0.2, -0.8, 0.5, 0.7); g.closePath(); g.stroke();
    g.strokeStyle = col(o, '#E9DCC0'); g.lineWidth = 0.025; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-0.5 + i * 0.16, 0.7); g.lineTo(-0.5 + i * 0.12, -0.55 + i * 0.05); g.stroke(); }
    if (!o.sil) { g.fillStyle = '#E8B33A'; g.font = '0.4px serif'; g.fillText('♪', 0.45, -0.4); } },
};
/** a card's picture centred at (cx, cy), half-size s CSS px; o.sil = the dark silhouette of a card not yet got */
export function drawPic(g, kind, cx, cy, s, o = {}, t = 0) {
  const f = PIC[kind] || PIC.gate;
  g.save(); g.translate(cx, cy); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  try { f(g, o, t); } catch (e) { /* a picture never breaks a page */ }
  g.restore();
}
export const PIC_KINDS = Object.freeze(Object.keys(PIC));

/* ── the map sketch (§4.4–4.5): grey lines; a placed card's place coloured and alive ── */
const PLACE_COL = { altar: '#D9B98A', kevesh: '#D2C29C', kiyor: '#7FB8D8', bein: '#E6D3A0', heichal: '#F0E0B0', mitbachayim: '#C8B89A', moked: '#E3C48E', gazit: '#E8D2A0', 'lishka:chavitin': '#E7C690' };
/**
 * draw a map page: W × H CSS px box (the caller keeps the box at ASPECT[page]; rotated: W × H is the turned box),
 * placed = Set of spot ids coloured in, o = { t, gold, rotated, labels: Map(spotId → text), dim }
 */
export function drawSketch(g, page, W, H, placed, o = {}) {
  const t = o.t || 0, gold = !!o.gold, rotated = !!o.rotated;
  const P = (u, v) => (rotated ? [(1 - v) * W, u * H] : [u * W, v * H]);
  const R = (r) => { const a = P(r[0], r[1]), b = P(r[0] + r[2], r[1] + r[3]); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])]; };
  // the paper
  const bg = g.createLinearGradient(0, 0, 0, H);
  if (gold) { bg.addColorStop(0, '#5A3A1E'); bg.addColorStop(1, '#2A1A10'); } else { bg.addColorStop(0, '#F4EEDF'); bg.addColorStop(1, '#E6DCC6'); }
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = gold ? 'rgba(255,215,140,.10)' : 'rgba(120,110,90,.10)'; g.lineWidth = 1;
  for (let x = 0; x < W; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y < H; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const line = gold ? 'rgba(255,225,160,.55)' : 'rgba(90,84,74,.75)';
  for (const s of SKETCH[page] || []) {
    const [x, y, w, h] = R(s.r), on = placed.has(s.id);
    if (s.kind === 'area') { g.strokeStyle = line; g.lineWidth = 1.6; g.setLineDash([]); g.strokeRect(x, y, w, h); continue; }
    if (on) {
      g.fillStyle = gold ? '#F2C230' : PLACE_COL[s.id] || '#E2C690';
      g.globalAlpha = 0.9; g.fillRect(x, y, w, h); g.globalAlpha = 1;
      g.strokeStyle = gold ? '#FFF1B0' : '#6A4A20'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
      life(g, s.id, x, y, w, h, t);
    } else {
      g.strokeStyle = line; g.lineWidth = s.kind === 'ctx' ? 1 : 1.4; g.setLineDash(s.kind === 'ctx' ? [3, 3] : []);
      g.strokeRect(x, y, w, h); g.setLineDash([]);
      if (s.kind === 'gate2') { g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke(); }
    }
  }
  // labels of placed places (short, readable at 640×360) and the compass
  g.font = `700 11px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  const boxes = [], hit = (b) => boxes.some((q) => b[0] < q[0] + q[2] && q[0] < b[0] + b[2] && b[1] < q[1] + q[3] && q[1] < b[1] + b[3]);
  const lab = [...(o.labels || [])].map(([id, text]) => ({ s: (SKETCH[page] || []).find((q) => q.id === id), text })).filter((x) => x.s && placed.has(x.s.id));
  lab.sort((a, b) => b.s.r[2] * b.s.r[3] - a.s.r[2] * a.s.r[3]);   // the big places first; a label that cannot fit is left out
  for (const { s, text } of lab) {
    const [cx0, cy0] = P(...centre(s)), tw = g.measureText(text).width + 8;
    let placedAt = null;
    for (const dy of [0, -15, 15, -30, 30]) {
      const cx = Math.max(tw / 2 + 2, Math.min(W - tw / 2 - 2, cx0)), cy = Math.max(9, Math.min(H - 9, cy0 + dy)), b = [cx - tw / 2, cy - 8, tw, 16];
      if (!hit(b)) { placedAt = [cx, cy]; boxes.push(b); break; }
    }
    if (!placedAt) continue;
    const [cx, cy] = placedAt;
    g.fillStyle = gold ? 'rgba(40,24,8,.8)' : 'rgba(255,250,236,.86)'; rr(g, cx - tw / 2, cy - 8, tw, 16, 5); g.fill();
    g.fillStyle = gold ? '#FFE7A0' : '#3A2A14'; g.fillText(text, cx, cy + 1);
  }
  compass(g, W, H, rotated, gold);
}
function compass(g, W, H, rotated, gold) {
  const x = 22, y = H - 24, a = rotated ? Math.PI / 2 : 0;   // the arrow points north (rotated: north is to the right)
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = gold ? '#FFE7A0' : '#5A4A30'; g.beginPath(); g.moveTo(0, -13); g.lineTo(5, 3); g.lineTo(0, 0); g.lineTo(-5, 3); g.closePath(); g.fill();
  g.rotate(-a); g.font = `700 10px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const nx = rotated ? 20 : 0, ny = rotated ? 0 : -20; g.fillText('צ', nx, ny);
  g.restore();
}
/** the small life of a placed place (§4.5): smoke from the altar, water in the כיור, light, fire */
function life(g, id, x, y, w, h, t) {
  const cx = x + w / 2, cy = y + h / 2;
  if (id === 'altar') { for (let i = 0; i < 4; i++) { const k = (t / 1600 + i / 4) % 1; g.fillStyle = `rgba(235,235,240,${0.55 * (1 - k)})`; g.beginPath(); g.arc(cx + Math.sin(k * 5 + i) * 4, cy - k * 26, 3 + k * 7, 0, TAU); g.fill(); } g.fillStyle = '#F07A1A'; g.beginPath(); g.arc(cx, cy, 3 + Math.sin(t / 120), 0, TAU); g.fill(); }
  else if (id === 'kiyor') { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; const k = (t / 900) % 1; g.beginPath(); g.arc(cx, cy, 2 + k * Math.max(w, h) * 0.6, 0, TAU); g.stroke(); }
  else if (id === 'moked') { g.fillStyle = `rgba(255,170,60,${0.5 + 0.3 * Math.sin(t / 140)})`; g.beginPath(); g.arc(cx, cy, 3, 0, TAU); g.fill(); }
  else { g.fillStyle = `rgba(255,240,190,${0.18 + 0.12 * Math.sin(t / 500 + cx)})`; g.fillRect(x, y, w, h); }
}

/* ── the mannequin of the high priest (המחשה), 8 angles (0 = front, 2 = his left side towards us, 4 = back) ── */
const WEAR_ORDER = ['michnasayim', 'kutonet', 'meil', 'ephod', 'avnet', 'choshen', 'mitznefet', 'tzitz'];
/** draw in a W × H box; wear = Set of garment pic kinds; o = { t, gold, sparkle: {x, y} (0–1) } */
export function drawMannequin(g, W, H, angle, wear, o = {}) {
  const a = ((angle % 8) + 8) % 8, th = (a * Math.PI) / 4, ca = Math.cos(th), front = ca > 0.2, back = ca < -0.2, side = !front && !back;
  const half = (k) => Math.max(0.35, Math.abs(ca)) * k;   // the body narrows towards the side views
  const X = (u) => u * W, Y = (v) => v * H, cx = X(0.5);
  // the case: the floor, the light
  const lg = g.createRadialGradient(cx, Y(0.35), 10, cx, Y(0.5), H * 0.7);
  lg.addColorStop(0, o.gold ? '#6A4A20' : '#FFF8E6'); lg.addColorStop(1, o.gold ? '#24160A' : '#D8CCB0'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(cx, Y(0.97), X(0.22), Y(0.02), 0, 0, TAU); g.fill();
  const has = (k) => wear.has(k);
  // legs / michnasayim
  g.fillStyle = has('michnasayim') ? '#F4F0E4' : '#C9A27A';
  g.fillRect(cx - half(X(0.07)), Y(0.8), half(X(0.055)), Y(0.16)); g.fillRect(cx + half(X(0.015)), Y(0.8), half(X(0.055)), Y(0.16));
  // the body: kutonet (sleeves)
  g.fillStyle = has('kutonet') ? '#F7F3E8' : '#E0D2B8';
  g.beginPath(); g.moveTo(cx - half(X(0.13)), Y(0.25)); g.lineTo(cx + half(X(0.13)), Y(0.25)); g.lineTo(cx + half(X(0.17)), Y(0.88)); g.lineTo(cx - half(X(0.17)), Y(0.88)); g.closePath(); g.fill();
  if (has('kutonet')) { g.strokeStyle = '#E4DACA'; g.lineWidth = 1; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(cx + half(X(0.03 * i)), Y(0.27)); g.lineTo(cx + half(X(0.04 * i)), Y(0.87)); g.stroke(); } }
  // arms (the sleeve on the side we see: angles 1–3 show his left arm at the image's left)
  const arm = (sx) => { g.fillStyle = has('kutonet') ? '#F7F3E8' : '#E0D2B8'; g.beginPath(); g.moveTo(cx + sx * half(X(0.12)), Y(0.27)); g.lineTo(cx + sx * half(X(0.2)), Y(0.5)); g.lineTo(cx + sx * half(X(0.15)), Y(0.52)); g.lineTo(cx + sx * half(X(0.09)), Y(0.33)); g.fill(); g.fillStyle = '#E8B88A'; g.beginPath(); g.arc(cx + sx * half(X(0.18)), Y(0.53), X(0.022), 0, TAU); g.fill(); };
  if (a !== 6 && a !== 5 && a !== 7) arm(-1); if (a !== 2 && a !== 1 && a !== 3) arm(1);
  if (a >= 1 && a <= 3) { g.fillStyle = has('kutonet') ? '#FFFFFF' : '#E0D2B8'; g.beginPath(); g.ellipse(X(0.3), Y(0.44), X(0.045), Y(0.05), 0.4, 0, TAU); g.fill(); g.strokeStyle = '#CFC3A6'; g.stroke(); }
  // meil (tekhelet robe, its hem)
  if (has('meil')) { g.fillStyle = '#2F5FA8'; g.beginPath(); g.moveTo(cx - half(X(0.12)), Y(0.28)); g.lineTo(cx + half(X(0.12)), Y(0.28)); g.lineTo(cx + half(X(0.16)), Y(0.78)); g.lineTo(cx - half(X(0.16)), Y(0.78)); g.closePath(); g.fill();
    if (a !== 0 && a !== 4 && a !== 3 && a !== 5) { g.fillStyle = '#1C3E78'; g.fillRect(cx - half(X(0.16)), Y(0.75), half(X(0.32)), Y(0.03)); } }
  // ephod (gold, the back view; the shoulder stones front and back)
  if (has('ephod')) { g.fillStyle = '#C9A23A'; if (back) g.fillRect(cx - half(X(0.12)), Y(0.32), half(X(0.24)), Y(0.26)); else g.fillRect(cx - half(X(0.13)), Y(0.47), half(X(0.26)), Y(0.1));
    g.fillStyle = '#E9E2D0'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * half(X(0.09)), Y(0.27), X(0.018), 0, TAU); g.fill(); } }
  // avnet (the belt; its knot at the side, angles 5–7)
  if (has('avnet')) { g.fillStyle = '#2F6FB5'; g.fillRect(cx - half(X(0.14)), Y(0.51), half(X(0.28)), Y(0.035)); g.fillStyle = '#9A2A3A'; g.fillRect(cx - half(X(0.14)), Y(0.52), half(X(0.28)), Y(0.012));
    if (a >= 5 && a <= 7) { g.fillStyle = '#7A3A8A'; g.fillRect(X(0.49), Y(0.53), X(0.02), Y(0.12)); g.fillRect(X(0.515), Y(0.53), X(0.018), Y(0.1)); } }
  // choshen (front only)
  if (has('choshen') && front) { g.fillStyle = '#E8B33A'; rr(g, X(0.5) - X(0.06), Y(0.31), X(0.12), Y(0.11), 3); g.fill();
    const gem = ['#C0392B', '#27AE60', '#2E86C1', '#F1C40F', '#8E44AD', '#16A085']; for (let i = 0; i < 6; i++) { g.fillStyle = gem[i]; g.beginPath(); g.arc(X(0.47) + (i % 3) * X(0.03), Y(0.335) + Math.floor(i / 3) * Y(0.04), X(0.009), 0, TAU); g.fill(); } }
  // the head, the face only from the front
  g.fillStyle = '#E8B88A'; g.beginPath(); g.ellipse(cx, Y(0.17), X(0.06), Y(0.07), 0, 0, TAU); g.fill();
  if (front) { g.fillStyle = '#2A1A0A'; g.beginPath(); g.arc(cx - X(0.02) + Math.sin(th) * X(0.03), Y(0.175), 1.6, 0, TAU); g.arc(cx + X(0.02) + Math.sin(th) * X(0.03), Y(0.175), 1.6, 0, TAU); g.fill(); g.fillStyle = '#6A3E1E'; g.beginPath(); g.ellipse(cx, Y(0.22), X(0.05), Y(0.03), 0, 0, Math.PI); g.fill(); }
  if (back || side) { g.fillStyle = '#4A2E16'; g.beginPath(); g.ellipse(cx, Y(0.2), X(0.05), Y(0.04), 0, 0, Math.PI); g.fill(); }
  // mitznefet (wound turban), with the folds seen from behind
  if (has('mitznefet')) { g.fillStyle = '#FBF8F0'; g.beginPath(); g.ellipse(cx, Y(0.11), X(0.07), Y(0.055), 0, Math.PI, 0); g.lineTo(cx + X(0.07), Y(0.135)); g.lineTo(cx - X(0.07), Y(0.135)); g.fill();
    if (!front) { g.strokeStyle = '#D6CBB2'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(cx, Y(0.1 + i * 0.012), X(0.065), Y(0.02), 0, 0, Math.PI); g.stroke(); } } }
  // tzitz (gold plate on the forehead, front only; no inscription drawn)
  if (has('tzitz') && front) { g.fillStyle = '#F2C230'; rr(g, cx - X(0.055), Y(0.135), X(0.11), Y(0.022), 3); g.fill(); g.strokeStyle = '#2F6FB5'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - X(0.055), Y(0.145)); g.lineTo(cx - X(0.07), Y(0.13)); g.moveTo(cx + X(0.055), Y(0.145)); g.lineTo(cx + X(0.07), Y(0.13)); g.stroke(); }
  // a soft sparkle hint (after mistakes in the first placement)
  if (o.sparkle) { const k = (o.t || 0) / 300; g.strokeStyle = `rgba(255,214,90,${0.5 + 0.4 * Math.sin(k)})`; g.lineWidth = 2; g.beginPath(); g.arc(X(o.sparkle.x), Y(o.sparkle.y), 14 + 3 * Math.sin(k), 0, TAU); g.stroke(); }
  g.font = `700 10px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillStyle = o.gold ? 'rgba(255,230,170,.75)' : 'rgba(60,50,30,.6)'; g.fillText('המחשה', 6, H - 4);
}
export { WEAR_ORDER };

/* ── an official at work (the "מי הייתי?" drawing and the placed slot's small motion), המחשה ── */
export function drawWork(g, kind, W, H, t = 0, o = {}) {
  g.fillStyle = o.gold ? '#3A2612' : '#F4EEDF'; g.fillRect(0, 0, W, H);
  const s = Math.min(W, H) * 0.36, bob = Math.sin(t / 380) * 2;
  // the official: a small figure in white beside the work
  g.save(); g.translate(W * 0.24, H * 0.6 + bob);
  g.fillStyle = '#F7F3E8'; g.beginPath(); g.moveTo(-s * 0.18, -s * 0.2); g.lineTo(s * 0.18, -s * 0.2); g.lineTo(s * 0.24, s * 0.55); g.lineTo(-s * 0.24, s * 0.55); g.closePath(); g.fill(); g.strokeStyle = '#CFC3A6'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#E8B88A'; g.beginPath(); g.arc(0, -s * 0.34, s * 0.14, 0, TAU); g.fill(); g.fillStyle = '#FBF8F0'; g.beginPath(); g.ellipse(0, -s * 0.42, s * 0.15, s * 0.08, 0, Math.PI, 0); g.fill();
  g.restore();
  drawPic(g, kind, W * 0.62, H * 0.5, s, {}, t);
  g.font = `700 10px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillStyle = o.gold ? 'rgba(255,230,170,.75)' : 'rgba(60,50,30,.6)'; g.fillText('המחשה', 4, H - 3);
}

/* ── the hall's card: an open book whose pages fill with small pictures ── */
export function drawBookCard(g, W, H, t) {
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#3A2A5A'); bg.addColorStop(1, '#1A1230'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const bw = Math.min(W * 0.8, H * 1.5), bh = bw * 0.55, x0 = (W - bw) / 2, y0 = (H - bh) / 2 + 4;
  g.fillStyle = '#6A3A1A'; rr(g, x0 - 6, y0 - 4, bw + 12, bh + 10, 6); g.fill();
  for (const side of [0, 1]) {
    const px = x0 + side * bw / 2; g.fillStyle = '#F6EEDA'; g.fillRect(px + 2, y0, bw / 2 - 4, bh);
    for (let i = 0; i < 6; i++) {
      const cx = px + 12 + (i % 3) * ((bw / 2 - 24) / 2), cy = y0 + bh * (i < 3 ? 0.3 : 0.72), k = CARDS[(side * 6 + i) * 3 % CARDS.length];
      const on = ((t / 900) | 0) % 7 > ((side * 6 + i) % 7) - 1;
      g.fillStyle = on ? '#FFF8E6' : '#D8CCB0'; g.fillRect(cx - 9, cy - 11, 18, 22); g.strokeStyle = on ? '#E8B33A' : '#B8A88A'; g.lineWidth = 1; g.strokeRect(cx - 9, cy - 11, 18, 22);
      drawPic(g, k.pic, cx, cy, 7, on ? {} : { sil: true }, t);
    }
  }
  g.strokeStyle = '#4A2A10'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, y0); g.lineTo(W / 2, y0 + bh); g.stroke();
}
