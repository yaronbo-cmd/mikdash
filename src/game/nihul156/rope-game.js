/* ── b156 ── שזירת החבל (the rope-walk) — build 156, management wave 4: the free hand way for rope (§6.2: a child with 0 builds
 * everything). A 2D sheet game in the frame of the precision games (minigames/frame.js: model + draw). Three strands run from the
 * crank's hooks (right) to the top (left). Circle the finger round the crank: each turn twists the strands. Keep the twist in the GOLD
 * band while the rope grows to its full length: too fast and the strands kink (a hockle), too slow and they hang slack. Copied from the
 * real rope-walk (a turned wheel twisting the strands while the maker walks back) — the walk itself: המחשה.
 * Levels (0–2): L1 a wide band · L2 a narrower band · L3 the band drifts (the strands harden as the rope grows).
 * q = .7 time in the band + .2 no kinks + .1 par. The autopilot circles at the band's middle. */
import { ropeYard, ropePost, twist, ropeWheel, ropeMan } from '../olam/tnu-melacha.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-10 ──
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const FACT = { he: 'חבל נשזר משלושה גדילים, וכל גדיל מסובב לכיוון אחד והחבל כולו לכיוון השני, ולכן הוא לא נפרם: "וְהַחוּט הַמְשֻׁלָּשׁ לֹא בִמְהֵרָה יִנָּתֵק" (קהלת ד, יב).', src: 'קהלת ד, יב' };
const CX = 0.8, CY = 0.55, CR = 0.16;   // the crank (in the box; y scaled by the frame's aspect in draw)

function model({ level = 0 } = {}) {
  const L = clamp(+level || 0, 0, 2) | 0;
  const half = [0.22, 0.15, 0.12][L], need = 1, grow = 0.04;   // the band's half-width (in turns a second, normalized), the rope's length
  const M = {
    kind: 'shzira', level: L, t: 0, len: 0, rate: 0, twist: 0, inB: 0, tot: 0, kinks: 0, kinkT: 0, slackT: 0, done: false, progress: 0, fx: [], hold: false, patient: false, quiet: 0,
    ang: null, crank: 0, held: false,
    band() { const mid = 0.55 + (L === 2 ? 0.12 * Math.sin(this.len * 7) : 0); return [mid - half, mid + half]; },
    drag(x, y, ph) {
      if (this.done) return;
      if (ph === 'down' || ph === 'move') {
        const a = Math.atan2(y - CY, x - CX);
        if (this.ang != null) { let d = a - this.ang; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (d > 0) { this.crank += d; this.push = (this.push || 0) + d; } }
        this.ang = a; this.held = true; this.quiet = 0;
      } else { this.ang = null; this.held = false; }
    },
    tap() { if (!this.done) { this.push = (this.push || 0) + 0.9; this.crank += 0.9; this.quiet = 0; } },
    step(dt) {
      if (this.done) return;
      this.t += dt; this.quiet += dt;
      const p = this.push || 0; this.push = 0;
      const inst = p / (2 * Math.PI) / Math.max(dt, 1e-3);           // turns a second
      this.rate += (clamp(inst / 2.4, 0, 1.6) - this.rate) * Math.min(1, dt * 3.2);   // normalized, smoothed (2.4 turns/s = 1)
      if (this.hold) return;
      const [lo, hi] = this.band();
      if (this.rate > 0.04) {
        /* round 1 fix (rule 67): a different feel for too tight and too loose — on entering the zone (not every frame) */
        const z = this.rate > hi ? 'hi' : this.rate < lo ? 'lo' : 'ok'; this.zT = (this.zT || 0) + dt;
        if (z !== this.zone) { if (this.zone && this.zT > 0.5) { if (z === 'hi') this.fx.push({ sfx: 'creak', haptic: [45, 25, 45], pop: { t: '🔴 מתוח מדי!', x: 0.42, y: 0.8, kind: 'bad' } });
          else if (z === 'lo') this.fx.push({ sfx: 'tap', haptic: [8], pop: { t: '🔵 רפוי מדי!', x: 0.42, y: 0.8, kind: 'bad' } });
          else this.fx.push({ sfx: 'pop', haptic: [6], pop: { t: '✓ בדיוק', x: 0.42, y: 0.8, kind: 'good' } }); }
          this.zone = z; this.zT = 0; }
        this.tot += dt; const ok = this.rate >= lo && this.rate <= hi; if (ok) this.inB += dt;
        this.twist += this.rate * dt * 6;
        this.len = clamp(this.len + grow * dt * (ok ? 1.25 : this.rate > hi ? 0.5 : 0.7), 0, need);
        if (this.rate > hi) { this.kinkT += dt; if (this.kinkT > 0.7) { this.kinkT = 0; this.kinks++; this.rate *= 0.55; this.fx.push({ sfx: 'creak', shake: 0.25, haptic: [20, 20, 20], pop: { t: 'מהר מדי: החבל מסתלסל', x: 0.42, y: 0.8, kind: 'bad' } }); } }
        else this.kinkT = Math.max(0, this.kinkT - dt);
        if (this.rate < lo) { this.slackT += dt; if (this.slackT > 1.4) { this.slackT = 0; this.fx.push({ sfx: 'tap', pop: { t: 'לאט מדי: הגדילים רפויים', x: 0.42, y: 0.8, kind: 'bad' } }); } }
        else this.slackT = 0;
      }
      const pr = Math.floor(this.len * 20); if (pr > this.progress) { this.progress = pr; if (pr % 5 === 0) this.fx.push({ sfx: 'rope', pop: { t: pr >= 20 ? '' : `${pr * 5}%`, x: 0.12 + this.len * 0.55, y: 0.4, kind: 'good' } }); }
      if (this.len >= need) { this.done = true; this.fx.push({ sfx: 'arrive', haptic: [15, 40, 15], pop: { t: 'חבל שלם!', x: 0.45, y: 0.3, kind: 'big' } }); }
      if (!this.patient && !this.hold && this.quiet > 3) { this.crew = 1; this.push = (this.push || 0) + 2 * Math.PI * 2.4 * ((lo + hi) / 2) * dt; this.crank += 2 * Math.PI * 2.4 * ((lo + hi) / 2) * dt; }
    },
    cue() { const a = (this.crank || 0) + 0.3; return { x: CX + Math.cos(a) * CR, y: CY + Math.sin(a) * CR * 1.6, x2: CX + Math.cos(a + 1.6) * CR, y2: CY + Math.sin(a + 1.6) * CR * 1.6 }; },
    auto() { const [lo, hi] = this.band(), want = (lo + hi) / 2; if (this.rate > want + 0.04) return this.held ? { x: CX, y: CY, p: 'up', id: 1 } : null;
      this.aa = (this.aa || 0) + 0.32; const x = CX + Math.cos(this.aa) * CR, y = CY + Math.sin(this.aa) * CR * 1.6; return { x, y, p: this.held ? 'move' : 'down', id: 1 }; },
    result() {
      const parT = need / (grow * 1.25) + 2, par = clamp(1 - (this.t - parT) / parT);
      const quality = clamp(0.7 * (this.tot ? this.inB / this.tot : 0) + 0.2 * clamp(1 - this.kinks / 3) + 0.1 * par) * (this.crew ? 0.4 : 1);
      return { quality, perfect: !this.kinks && this.tot && this.inB / this.tot > 0.92, score: Math.round(quality * 300), kinks: this.kinks, inBand: this.tot ? +(this.inB / this.tot).toFixed(2) : 0 };
    },
  };
  return M;
}

function draw(g, M, W, H) {
  if (OR) ropeYard(g, W, H); else {
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#F3DFB0'); bg.addColorStop(1, '#D9BC82'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(120,80,40,.15)'; for (let x = 0; x < W; x += 60) g.fillRect(x, H * 0.82, 30, H * 0.18); }   // the long walk's floor
  const cx = CX * W, cy = CY * H, cr = CR * W * 0.62;
  const top = { x: W * (0.12 + 0.55 * (1 - M.len)) * 0 + W * 0.12, y: H * 0.55 };
  const endX = W * 0.12 + (cx - cr - W * 0.12) * (1 - M.len * 0) ; // the strands always run hook → top
  // the walker at the top (he walks from the post to the wheel: the finished rope grows behind him)
  const wx = W * (0.19 + 0.36 * M.len), wy = H * 0.55;
  const mh = H * 0.5, seen = OR && (ropePost(g, W * 0.1, H * 0.55 + 6, H * 0.8), ropeMan(g, M.t, wx - mh * 0.1, wy + mh * 0.52, mh));   // ── tzevet-10 ── (object 68)
  if (!seen) { g.fillStyle = '#6A4A2A'; g.fillRect(wx - 7, wy - 4, 14, 34); g.fillStyle = '#D9A77B'; g.beginPath(); g.arc(wx, wy - 12, 9, 0, 6.2832); g.fill(); }
  g.fillStyle = '#8A6A3A'; g.beginPath(); g.moveTo(wx - 10, wy + 2); g.lineTo(wx + 12, wy - 6); g.lineTo(wx + 12, wy + 10); g.fill();   // the top (the cone)
  // the strands: three helices from the hooks to the walker's top
  const [lo, hi] = M.band(), ok = M.rate >= lo && M.rate <= hi, slack = M.rate < lo ? (lo - M.rate) * 60 : 0;
  const cols = ['#C9A063', '#B48A4E', '#D8B678'];
  const zc = M.rate > hi ? 'rgba(220,40,30,' : M.rate < lo && M.rate > 0.04 ? 'rgba(40,110,220,' : null;   // (round 1: red = tight, blue = loose)
  if (zc) { const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7); vg.addColorStop(0, zc + '0)'); vg.addColorStop(1, zc + (0.28 + 0.1 * Math.sin(M.t * 10)) + ')'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
  for (let s = 0; s < 3; s++) {
    g.strokeStyle = M.rate > hi ? ['#D2553A', '#B8442E', '#E0705A'][s] : cols[s]; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
    const x0 = cx - cr * 0.2, x1 = wx + 12;
    for (let k = 0; k <= 60; k++) { const u = k / 60, x = x0 + (x1 - x0) * u, ph = M.twist * 2 + s * 2.094 + u * (8 + M.twist * 0.6);
      const sag = Math.sin(u * Math.PI) * (6 + slack); const y = cy + Math.sin(ph) * (5 - M.kinks * 0) + sag + (M.kinkT > 0.3 ? Math.sin(u * 40 + M.t * 30) * 3 : 0); if (k) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
  }
  // the finished rope behind the walker
  if (OR) twist(g, W * 0.1, H * 0.55 + 6, wx - 10, wy + 6, 6, Math.min(26, (wx - W * 0.1) * 0.05), M.twist * 0.4); else {
  g.strokeStyle = '#B48A4E'; g.lineWidth = 9; g.beginPath(); g.moveTo(W * 0.1, H * 0.55 + 6); g.lineTo(wx - 10, wy + 6); g.stroke();
  g.strokeStyle = 'rgba(80,50,20,.5)'; g.lineWidth = 2; for (let x = W * 0.1; x < wx - 10; x += 8) { g.beginPath(); g.moveTo(x, H * 0.55 + 1); g.lineTo(x + 6, H * 0.55 + 11); g.stroke(); } }
  // the crank wheel (it turns with my finger)
  if (OR) ropeWheel(g, cx, cy, cr, M.crank || 0, Math.min(H * 0.87, cy + cr * 1.35)); else {
  g.fillStyle = '#7A5A33'; g.fillRect(cx - 8, cy, 16, H * 0.3); g.fillStyle = '#9C7A4A'; g.beginPath(); g.arc(cx, cy, cr, 0, 6.2832); g.fill();
  g.strokeStyle = '#5A3A1A'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, cr, 0, 6.2832); g.stroke();
  for (let k = 0; k < 6; k++) { const a = (M.crank || 0) + (k * Math.PI) / 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * cr, cy + Math.sin(a) * cr); g.stroke(); }
  const ha = M.crank || 0; g.fillStyle = '#FFD66E'; g.beginPath(); g.arc(cx + Math.cos(ha) * cr, cy + Math.sin(ha) * cr, 11, 0, 6.2832); g.fill(); g.strokeStyle = '#1B1340'; g.lineWidth = 2; g.stroke(); }
  // the twist gauge (gold band)
  const gx = W * 0.3, gy = H * 0.12, gw = W * 0.4, gh = Math.max(12, H * 0.06);
  g.fillStyle = 'rgba(28,20,10,.65)'; g.fillRect(gx - 4, gy - 4, gw + 8, gh + 8);
  g.fillStyle = '#5E7FA8'; g.fillRect(gx, gy, gw * (lo / 1.6), gh); g.fillStyle = '#FFD66E'; g.fillRect(gx + gw * (lo / 1.6), gy, gw * ((hi - lo) / 1.6), gh); g.fillStyle = '#D9604A'; g.fillRect(gx + gw * (hi / 1.6), gy, gw * (1 - hi / 1.6), gh);
  const mx = gx + gw * clamp(M.rate / 1.6); g.fillStyle = '#fff'; g.fillRect(mx - 3, gy - 6, 6, gh + 12); g.strokeStyle = '#1B1340'; g.strokeRect(mx - 3, gy - 6, 6, gh + 12);
  g.fillStyle = ok ? '#2A6A1A' : M.rate > hi ? '#B0200E' : '#1A4FA8'; g.font = `900 ${Math.max(14, Math.round(H * 0.04))}px Heebo, system-ui`; g.textAlign = 'center'; g.direction = 'rtl';
  g.fillText(ok ? '✓ בדיוק! שמור על הקצב' : M.rate > hi ? '🔴 מתוח מדי: לאט יותר' : '🔵 רפוי: מהר יותר', gx + gw / 2, gy + gh + Math.max(18, H * 0.055));
  // the length bar
  g.fillStyle = 'rgba(28,20,10,.65)'; g.fillRect(W * 0.08, H * 0.9, W * 0.84, H * 0.035); g.fillStyle = '#7BD36A'; g.fillRect(W * 0.08, H * 0.9, W * 0.84 * M.len, H * 0.035);
  g.fillStyle = '#FFF6DA'; g.font = `800 ${Math.max(11, Math.round(H * 0.026))}px Heebo`; g.fillText(`אורך החבל ${Math.round(M.len * 100)}%${M.kinks ? ` · סלסולים ${M.kinks}` : ''}`, W * 0.5, H * 0.9 - 4);
  void top; void endX; void ok;
}

export const shzira = {
  kind: 'shzira', topic: 'rope', n: 'שזירת החבל', kicker: 'שוזרים חבל משלושה גדילים', step: 'craft', secs: [25, 40], fact: FACT, guide: 6, model, draw,
  hint: 'סובב את האצבע סביב הגלגל: שמור על הסמן בפס הזהוב עד שהחבל שלם',
  howto: 'סובב את האצבע בעיגולים סביב הגלגל. מהר מדי החבל מסתלסל, לאט מדי הוא רפוי: שמור על הפס הזהוב',
};
