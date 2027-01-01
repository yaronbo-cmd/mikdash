/* ── tzevet-10 ── olam/tnu-neginah.js — the Levites' instruments drawn as they are (object 79: strokes like sausages): the lyre with
 * its sound box, two curved arms, yoke and strings (as on the coins of the Jewish revolt), the bigger harp with a bulging body, the
 * reed pipe with its holes and thumb, the pair of bronze cymbals. instrument(g, id, s): centred on 0, about 2s high. */
const TAU = Math.PI * 2;
const lg = (g, x0, y0, x1, y1, a) => { const q = g.createLinearGradient(x0, y0, x1, y1); a.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
const wood = (g, s) => lg(g, -s * 0.7, 0, s * 0.7, 0, [[0, '#6E3F1C'], [0.35, '#C98A46'], [0.6, '#E2AC66'], [1, '#7A4820']]);
export function instrument(g, id, s) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha *= 1;
  const edge = () => { g.lineWidth = Math.max(0.8, s * 0.05); g.strokeStyle = '#3A1E0A'; g.stroke(); };
  const strings = (n, f) => { g.strokeStyle = '#FFF3D0'; g.lineWidth = Math.max(0.5, s * 0.025); g.beginPath(); for (let i = 0; i < n; i++) { const [a, b, c, d] = f(i / (n - 1)); g.moveTo(a, b); g.lineTo(c, d); } g.stroke(); };
  if (id === 'kinor') {
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * s * 0.36, s * 0.35); g.bezierCurveTo(k * s * 0.85, -s * 0.05, k * s * 0.4, -s * 0.5, k * s * 0.62, -s * 0.92); g.lineWidth = s * 0.2; g.strokeStyle = '#3A1E0A'; g.stroke(); g.lineWidth = s * 0.13; g.strokeStyle = wood(g, s); g.stroke(); }
    g.beginPath(); g.moveTo(-s * 0.74, -s * 0.72); g.lineTo(s * 0.74, -s * 0.8); g.lineWidth = s * 0.17; g.strokeStyle = '#3A1E0A'; g.stroke(); g.lineWidth = s * 0.1; g.strokeStyle = '#D9A052'; g.stroke();
    g.beginPath(); g.moveTo(-s * 0.55, s * 0.22); g.quadraticCurveTo(0, s * 0.36, s * 0.55, s * 0.22); g.quadraticCurveTo(s * 0.66, s * 0.95, 0, s * 0.97); g.quadraticCurveTo(-s * 0.66, s * 0.95, -s * 0.55, s * 0.22); g.closePath(); g.fillStyle = wood(g, s); g.fill(); edge();
    g.beginPath(); g.arc(0, s * 0.56, s * 0.09, 0, TAU); g.fillStyle = '#3A1E0A'; g.fill(); g.fillRect(-s * 0.3, s * 0.74, s * 0.6, s * 0.05);
    strings(7, (t) => [(t - 0.5) * s * 0.8, -s * 0.76 - (t - 0.5) * s * 0.06, (t - 0.5) * s * 0.44, s * 0.75]);
  } else if (id === 'nevel') {
    g.beginPath(); g.moveTo(-s * 0.18, s * 0.98); g.bezierCurveTo(-s * 0.95, s * 0.6, -s * 0.72, -s * 0.5, -s * 0.36, -s * 0.95); g.lineTo(-s * 0.2, -s * 0.9); g.bezierCurveTo(-s * 0.36, -s * 0.3, -s * 0.36, s * 0.5, s * 0.1, s * 0.86); g.closePath(); g.fillStyle = wood(g, s); g.fill(); edge();
    g.beginPath(); g.moveTo(-s * 0.3, -s * 0.86); g.quadraticCurveTo(s * 0.3, -s * 0.98, s * 0.66, -s * 0.5); g.lineWidth = s * 0.19; g.strokeStyle = '#3A1E0A'; g.stroke(); g.lineWidth = s * 0.12; g.strokeStyle = '#D9A052'; g.stroke();
    strings(10, (t) => [-s * 0.18 + t * s * 0.78, -s * 0.86 + t * t * s * 0.32, -s * 0.3 + t * s * 0.3, -s * 0.35 + t * s * 1.08]);
  } else if (id === 'chalil') {
    g.rotate(-0.5); for (const y of [-s * 0.1, s * 0.12]) { g.beginPath(); g.moveTo(-s * 0.95, y * 0.4); g.lineTo(s * 0.9, y * 1.5); g.lineWidth = s * 0.19; g.strokeStyle = '#4A2C10'; g.stroke(); g.lineWidth = s * 0.13; g.strokeStyle = '#E3C07A'; g.stroke(); for (const k of [0, 0.22, 0.44, 0.66]) { g.beginPath(); g.arc(s * k, y * (0.95 + k * 0.6), s * 0.035, 0, TAU); g.fillStyle = '#3A1E0A'; g.fill(); } }
    g.beginPath(); g.moveTo(-s * 0.62, -s * 0.14); g.lineTo(-s * 0.62, s * 0.14); g.lineWidth = s * 0.08; g.strokeStyle = '#8E3F2E'; g.stroke();
  } else if (id === 'tziltzal') {
    for (const [x, y, r] of [[-s * 0.3, -s * 0.16, -0.5], [s * 0.3, s * 0.18, -0.5]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.ellipse(0, 0, s * 0.36, s * 0.66, 0, 0, TAU); const q = g.createRadialGradient(-s * 0.1, -s * 0.2, s * 0.04, 0, 0, s * 0.7); q.addColorStop(0, '#FFF0B8'); q.addColorStop(0.35, '#E2AE4C'); q.addColorStop(1, '#8A5A1E'); g.fillStyle = q; g.fill(); edge(); for (const k of [0.75, 0.5]) { g.beginPath(); g.ellipse(0, 0, s * 0.36 * k, s * 0.66 * k, 0, 0, TAU); g.lineWidth = s * 0.02; g.strokeStyle = 'rgba(90,50,10,.55)'; g.stroke(); } g.beginPath(); g.ellipse(0, 0, s * 0.1, s * 0.18, 0, 0, TAU); g.fillStyle = '#C98A34'; g.fill(); edge(); g.restore(); }
  } else { g.restore(); return false; }
  g.restore(); return true;
}
