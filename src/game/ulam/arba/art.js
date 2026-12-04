/* ── u153 ── arba/art.js — the drawing of "ארבע בנדבך" (spec gal-4 §2.1, §2.2, §2.10). Canvas 2D, in CSS px.
 * The stones are COPIED from src/games/four.js (STONE, the ashlar with a drafted margin and its boss; four.js is not touched):
 * the child's are white with a SQUARE boss, the builder's gold with a ROUND boss (colour and shape). Added: the rock of the
 * puzzles, the cornerstone (half white half gold, both bosses: it counts for both), the wall, the builder (a kohen who builds:
 * he lifts a stone and sets it, never just stands), the target meter, dust. No Math.random: the "noise" is a fixed hash. */

export const FONT = '"Heebo","Assistant",system-ui,sans-serif', SERIF = '"Frank Ruhl Libre","Heebo",serif';
export const GOLD = '#FFD45A';
/** copied from four.js */
export const STONE = [
  { name: 'אבנים לבנות', hi: '#FFFDF6', mid: '#EFE6D2', lo: '#CDBE9E', edge: '#9C8A66', boss: 'square' },
  { name: 'אבנים זהובות', hi: '#FFE7A8', mid: '#E4AE55', lo: '#B57A2C', edge: '#7E4F14', boss: 'round' },
];
/** copied from four.js (FACTS8B's content/facts.json, word for word; ids kept). One is shown after each win in the campaign, in order. */
export const FACTS = [
  { id: 'f_wall_margins', he: 'לאבני הגזית של הורדוס שוליים מסותתים ושקועים סביב בליטה שטוחה — כך מזהים אותן עד היום בכותל.', ref: 'משרד החוץ, מנהרות הכותל (חפירות מ׳ בן־דב וד׳ בהט, רשות העתיקות)' },
  { id: 'f_wall_setback', he: 'כל נדבך הורדוסי הונח כ־2–3 ס״מ פנימה מזה שמתחתיו, ולכן החומה נוטה פנימה מעט — בכוונה.', ref: 'משרד החוץ, מנהרות הכותל (חפירות מ׳ בן־דב וד׳ בהט, רשות העתיקות)' },
  { id: 'f_herod_marble', he: 'במה בנה הורדוס? ״באבני שישא ומרמרא״ — באבני שיש. נדבך אחד בלט ונדבך אחד שקע, כדי שיקבלו את הסיד.', ref: 'בבלי בבא בתרא ד, א' },
  { id: 'f_herod_white', he: 'יוספוס מספר שאבני הבית היו לבנות וחזקות, וכל אחת כעשרים וחמש אמה אורכה, שמונה גובהה ושתים עשרה רוחבה.', ref: 'יוספוס, קדמוניות היהודים טו, 391–392 (בתרגום חופשי)' },
  { id: 'f_har_great', he: 'בנדבך הגדול שבמנהרות הכותל יש אבן שאורכה כ־13.6 מטר וגובהה כ־3.3 מטר; משקלה — מאות טונות.', ref: 'הקרן למורשת הכותל המערבי; ד׳ בהט, מנהרת הכותל המערבי (2013)' },
];
/** a fixed hash in [0, 1) (instead of chance, for dust and texture) */
export const hash = (n, k = 0) => { let h = Math.imul((n | 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(k + 7, 0xC2B2AE35); h ^= h >>> 13; h = Math.imul(h, 0x27D4EB2F); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

export function rrect(g, x, y, w, hh, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/** an ashlar (copied from four.js `stone`, + alpha and a shimmer for a stone that can be popped) */
export function drawStone(g, x, y, w, hh, i, o = {}) {
  if (i === 2) return drawRock(g, x, y, w, hh);
  if (i === 3) return drawCorner(g, x, y, w, hh, o);
  const s = STONE[i], rr = Math.min(w, hh) * 0.16;
  g.save();
  if (o.alpha != null) g.globalAlpha = o.alpha;
  if (o.glow) { g.shadowColor = o.glowCol || 'rgba(255,226,120,.95)'; g.shadowBlur = Math.max(8, w * 0.35); }
  const gr = g.createLinearGradient(x, y, x + w * 0.4, y + hh);
  gr.addColorStop(0, s.hi); gr.addColorStop(0.55, s.mid); gr.addColorStop(1, s.lo);
  g.fillStyle = gr; rrect(g, x, y, w, hh, rr); g.fill();
  g.shadowBlur = 0; g.shadowColor = 'transparent';
  g.lineWidth = Math.max(1, w * 0.035); g.strokeStyle = s.edge; rrect(g, x, y, w, hh, rr); g.stroke();
  const m = w * 0.16;
  g.strokeStyle = 'rgba(80,50,10,.35)'; g.lineWidth = Math.max(1, w * 0.03);
  rrect(g, x + m, y + m, w - 2 * m, hh - 2 * m, rr * 0.6); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.35)';
  if (s.boss === 'square') { g.fillRect(x + w * 0.36, y + hh * 0.36, w * 0.28, hh * 0.28); g.strokeStyle = s.edge; g.lineWidth = Math.max(1, w * 0.03); g.strokeRect(x + w * 0.36, y + hh * 0.36, w * 0.28, hh * 0.28); }
  else { g.beginPath(); g.arc(x + w / 2, y + hh / 2, w * 0.16, 0, Math.PI * 2); g.fill(); g.strokeStyle = s.edge; g.lineWidth = Math.max(1, w * 0.03); g.stroke(); }
  if (o.shimmer != null) {   // a stone you can pop: a soft light runs over it (Gemini, §2.4)
    // ── u153 r1 ── (Gemini, the PopOut bosses 47 / 59) clearly visible: a breathing cyan halo around the stone and a brighter sweep
    const pulse = 0.5 + 0.5 * Math.sin(o.shimmer * Math.PI * 2 * 1.4);
    g.save(); g.shadowColor = `rgba(110,225,255,${0.55 + 0.45 * pulse})`; g.shadowBlur = Math.max(8, w * (0.22 + 0.25 * pulse));
    g.strokeStyle = `rgba(150,235,255,${0.55 + 0.45 * pulse})`; g.lineWidth = Math.max(3, w * 0.08); rrect(g, x - 2, y - 2, w + 4, hh + 4, rr + 2); g.stroke(); g.restore();
    const t = o.shimmer % 1, sx = x - w + t * w * 3;
    g.save(); rrect(g, x, y, w, hh, rr); g.clip();
    const sg = g.createLinearGradient(sx, y, sx + w * 0.6, y + hh);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.75)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.fillRect(x, y, w, hh); g.restore();
    g.strokeStyle = 'rgba(120,220,255,.85)'; g.lineWidth = Math.max(2, w * 0.05); rrect(g, x - 1, y - 1, w + 2, hh + 2, rr); g.stroke();
  }
  g.restore();
}
/** the rock of a puzzle (a blocked cell: nobody's) */
export function drawRock(g, x, y, w, hh) {
  g.save();
  const cx = x + w / 2, cy = y + hh / 2;
  g.beginPath();
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, r = (0.42 + 0.08 * hash(k, 31)) * w; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.92); }
  g.closePath();
  const gr = g.createRadialGradient(cx - w * 0.15, cy - hh * 0.2, 2, cx, cy, w * 0.6);
  gr.addColorStop(0, '#9A958C'); gr.addColorStop(1, '#4E4A44');
  g.fillStyle = gr; g.fill(); g.strokeStyle = '#2E2B27'; g.lineWidth = Math.max(1, w * 0.04); g.stroke();
  g.strokeStyle = 'rgba(30,28,24,.6)'; g.lineWidth = Math.max(1, w * 0.03);
  g.beginPath(); g.moveTo(cx - w * 0.2, cy - hh * 0.1); g.lineTo(cx, cy + hh * 0.05); g.lineTo(cx + w * 0.12, cy - hh * 0.18); g.stroke();
  g.restore();
}
/** the cornerstone: half white half gold, a square and a round boss — it counts for both sides (§2.5.1) */
export function drawCorner(g, x, y, w, hh, o = {}) {
  const rr = Math.min(w, hh) * 0.16;
  g.save();
  if (o.glow) { g.shadowColor = 'rgba(255,226,120,.95)'; g.shadowBlur = Math.max(8, w * 0.35); }
  const gr = g.createLinearGradient(x, y, x + w, y + hh);
  gr.addColorStop(0, STONE[0].hi); gr.addColorStop(0.49, STONE[0].mid); gr.addColorStop(0.51, STONE[1].mid); gr.addColorStop(1, STONE[1].lo);
  g.fillStyle = gr; rrect(g, x, y, w, hh, rr); g.fill();
  g.shadowBlur = 0;
  g.lineWidth = Math.max(2, w * 0.06); g.strokeStyle = '#7A3E9C'; rrect(g, x, y, w, hh, rr); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.5)';
  g.fillRect(x + w * 0.2, y + hh * 0.22, w * 0.22, hh * 0.22);
  g.beginPath(); g.arc(x + w * 0.68, y + hh * 0.68, w * 0.12, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#5A2A78'; g.font = `900 ${Math.round(w * 0.3)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('★', x + w * 0.7, y + hh * 0.3);
  g.restore();
}

/** the wall's face behind the board, and its sockets */
export function drawWall(g, x, y, w, hh, cell, top) {
  const wall = g.createLinearGradient(0, y + top, 0, y + hh);
  wall.addColorStop(0, '#7A5530'); wall.addColorStop(1, '#4E321A');
  g.fillStyle = wall; rrect(g, x, y + top, w, hh - top, 12); g.fill();
  g.fillStyle = 'rgba(255,236,190,.10)'; rrect(g, x, y, w, top, 10); g.fill();
}
export function drawSocket(g, x, y, cell) { g.fillStyle = 'rgba(20,10,2,.45)'; rrect(g, x + 4, y + 4, cell - 8, cell - 8, cell * 0.14); g.fill(); }

/** the backdrop: a dusk sky over the Temple Mount's wall courses (an illustration) */
export function drawBack(g, W, H, t) {
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2A3E66'); sky.addColorStop(0.55, '#7A5A5A'); sky.addColorStop(1, '#C98B4E');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const ch = Math.max(18, H / 12);
  for (let r = 0; r * ch < H * 0.5; r++) {
    const y = H - (r + 1) * ch, off = (r % 2) * ch * 1.2;
    for (let x = -off; x < W; x += ch * 2.4) {
      const k = hash(r * 97 + Math.floor(x), 3);
      g.fillStyle = `rgba(${200 + k * 30},${170 + k * 25},${120 + k * 20},${0.16 + 0.05 * k})`;
      rrect(g, x + 2, y + 2, ch * 2.4 - 4, ch - 4, 3); g.fill();
    }
  }
  void t;
}

/** the builder: a kohen in white with a gold sash, lifting a gold stone and setting it on a low course (always in motion);
 *  `think` (0…1) makes him tap his chin; `cheer` raises the stone high */
export function drawBuilder(g, x, y, s, t, o = {}) {
  const ph = (t / 1400) % 1, lift = o.think ? 0.25 + 0.08 * Math.sin(t / 160) : 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
  g.save(); g.translate(x, y); g.scale(s, s);
  // the low course he builds
  for (let k = 0; k < 3; k++) drawStone(g, -46 + k * 30, 48, 28, 20, 1);
  // body
  g.fillStyle = '#F4F0E6'; g.strokeStyle = '#9C9480'; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(-14, 46); g.lineTo(-11, 2); g.quadraticCurveTo(0, -6, 11, 2); g.lineTo(14, 46); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#D9A93A'; g.fillRect(-12, 16, 24, 5);   // the sash
  // head and turban
  g.fillStyle = '#E8B98C'; g.beginPath(); g.arc(0, -10, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#FFFFFF'; g.strokeStyle = '#B8B0A0'; g.beginPath(); g.ellipse(0, -18, 10, 6, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#3A2A1A'; g.beginPath(); g.arc(-3, -10, 1.2, 0, Math.PI * 2); g.arc(3, -10, 1.2, 0, Math.PI * 2); g.fill();
  // arms and the stone
  const sy = o.cheer ? -44 : 30 - lift * 42, sx = 12 + lift * 6;
  g.strokeStyle = '#F4F0E6'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-9, 6); g.lineTo(sx - 12, sy + 6); g.moveTo(9, 6); g.lineTo(sx + 4, sy + 6); g.stroke();
  if (o.think) { g.strokeStyle = '#F4F0E6'; g.beginPath(); g.moveTo(-9, 6); g.lineTo(-4, -3); g.stroke(); }
  drawStone(g, sx - 15, sy - 8, 24, 17, 1);
  if (o.think) {   // thinking dots
    g.fillStyle = 'rgba(255,255,255,.9)';
    for (let k = 0; k < 3; k++) { const a = (Math.floor(t / 250) % 4) > k ? 1 : 0.3; g.globalAlpha = a; g.beginPath(); g.arc(-18 + k * 9, -34, 3, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
  }
  g.restore();
}

/** the target meter (§2.6, §10.1.2): a soft bar that fills with your moves; never red, never a countdown */
export function drawMeter(g, x, y, w, h, moves, target) {
  g.save();
  rrect(g, x, y, w, h, h / 2); g.fillStyle = 'rgba(30,20,8,.45)'; g.fill();
  const k = Math.min(1, moves / Math.max(1, target + 3));
  const tx = x + (w * target) / (target + 3);
  if (k > 0) { rrect(g, x, y, Math.max(h, w * k), h, h / 2); const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#9FD8FF'); gr.addColorStop(1, '#FFE7A0'); g.fillStyle = gr; g.fill(); }
  g.strokeStyle = 'rgba(255,240,200,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx, y - 3); g.lineTo(tx, y + h + 3); g.stroke();
  g.fillStyle = GOLD; g.font = `900 ${Math.round(h * 1.1)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'bottom';
  g.fillText('★', tx, y - 2);
  g.restore();
}
