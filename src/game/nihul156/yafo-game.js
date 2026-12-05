/* ── b156 ── בדיקת הקורות ביפו (the Jaffa moment) — build 156, management wave 4. A 2D sheet game in the frame of the precision games
 * (minigames/frame.js: model + draw). The raft is tied at Jaffa's quay; Jaffa's market adds beams of its own, and every beam rolls up the
 * ramp toward the porters. Tap a beam with worm holes: it rolls aside, rejected. Let a sound beam pass to the porters. A knot (a dark
 * oval with rings) is no worm: keep it. The old rule of the wood: "שכל עץ שנמצא בו תולעת פסול" (Middot 2:5, of the altar's wood); for
 * the building beams the inspection is המחשה in its spirit.
 * Levels (0–2): L1 6 beams, slow, big holes · L2 8, faster, smaller holes, a knot · L3 10, faster, one tiny hole, knots, two at once.
 * Round 1 fix (rule 67): the stars are said plainly: no mistake = ★★★, one mistake = ★★, more = ★ (q mapped to the frame's floor).
 * L3: the upper ramp rolls slower than the lower one (two speeds = split attention). Holes have a light halo + a worm, never overlap.
 * (old: q = .85 right calls + .15 a clean run.) The autopilot taps the wormy beam mid-ramp. Deterministic by ctx.rng. */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const FACT = { he: 'בלשכת דיר העצים בדקו כהנים כל עץ: "שכל עץ שנמצא בו תולעת פסול מעל גבי המזבח" (משנה מידות ב, ה). הקורות לבניין הובאו "מִן־הַלְּבָנוֹן אֶל־יָם יָפוֹא" (עזרא ג, ז).', src: 'משנה מידות ב, ה; עזרא ג, ז' };
const ROW = [0.6, 0.4];   // the ramp's rows (screen y of each beam's middle)

function model({ level = 0, rng = Math.random } = {}) {
  const L = clamp(+level || 0, 0, 2) | 0;
  const count = [6, 8, 10][L], speed = [0.13, 0.17, 0.2][L], gap = [0.42, 0.36, 0.32][L];
  const beams = [];
  let wormN = 0;
  for (let i = 0; i < count; i++) {
    const worm = (i === 1 || i === count - 2 || (rng() < 0.34 && i > 2)) && wormN < Math.ceil(count * 0.45);
    if (worm) wormN++;
    const holes = []; const hn = worm ? [4, 3, 1][L] + (rng() < 0.5 ? 1 : 0) : 0;
    for (let k = 0, tries = 0; k < hn && tries < 40; tries++) { const h = { u: 0.12 + rng() * 0.66, v: 0.25 + rng() * 0.5, r: [0.15, 0.105, 0.08][L] * (0.85 + rng() * 0.3) };
      if (holes.some((q) => Math.hypot((q.u - h.u) * 2, q.v - h.v) < 0.34)) continue; holes.push(h); k++; }   // (round 1: spaced, never a blob)
    const knots = []; const kn = L >= 1 && !worm ? (rng() < 0.6 ? 1 : 0) + (L === 2 && rng() < 0.5 ? 1 : 0) : L === 2 && worm && rng() < 0.4 ? 1 : 0;
    for (let k = 0; k < kn; k++) knots.push({ u: 0.15 + rng() * 0.7, v: 0.3 + rng() * 0.4 });
    const row = L === 2 && i % 3 === 2 ? 1 : 0;
    beams.push({ i, worm, holes, knots, row, x: -0.35 - i * gap, out: 0, gone: false, rej: false, call: null, tone: 0.85 + rng() * 0.3 });
  }
  const M = {
    kind: 'yafo', level: L, beams, t: 0, pt: 0, right: 0, wrong: 0, streak: 0, best: 0, done: false, progress: 0, fx: [], hold: false, patient: false, quiet: 0, phase: 'roll',
    tap(x = 0.5, y = 0.5) {
      if (this.done || this.phase !== 'roll') return;
      this.quiet = 0;
      let hit = null, bd = 1e9;
      for (const b of beams) { if (b.gone || b.rej) continue; const cy = ROW[b.row], d = Math.abs(y - cy) * 2 + (x < b.x - 0.02 || x > b.x + 0.32 ? 1 : 0); if (x >= b.x - 0.04 && x <= b.x + 0.34 && Math.abs(y - cy) < 0.13 && d < bd) { bd = d; hit = b; } }
      if (!hit) return;
      hit.rej = true; hit.call = 'rej';
      if (hit.worm) { this.right++; this.streak++; this.best = Math.max(this.best, this.streak); this.fx.push({ sfx: 'chime', o: { combo: this.streak }, haptic: [12], pop: { t: 'תולעת! פסולה', x: hit.x + 0.15, y: ROW[hit.row] - 0.12, kind: 'good' }, dust: { x: hit.x + 0.15, y: ROW[hit.row], n: 8 } }); }
      else { this.wrong++; this.streak = 0; this.fx.push({ sfx: 'thud', shake: 0.3, haptic: [25, 30, 25], pop: { t: hit.knots.length ? 'זה רק קשר בעץ: הקורה טובה' : 'הקורה הייתה טובה', x: hit.x + 0.15, y: ROW[hit.row] - 0.12, kind: 'bad' } }); }
    },
    drag(x, y, ph) { if (ph === 'down') this.tap(x, y); },
    step(dt) {
      if (this.done) return;
      this.t += dt; this.pt += dt; this.quiet += dt;
      if (this.hold) return;
      if (this.phase === 'end') { if (this.pt > 1.2) { this.done = true; } return; }
      let live = 0;
      for (const b of beams) {
        if (b.gone) continue;
        if (b.rej) { b.out += dt * 1.8; if (b.out > 1) b.gone = true; continue; }
        b.x += speed * (L === 2 && b.row === 1 ? 0.72 : 1) * dt; live++;
        if (b.x > 1.02) {
          b.gone = true; b.call = 'pass';
          if (!b.worm) { this.right++; this.streak++; this.best = Math.max(this.best, this.streak); this.fx.push({ sfx: 'pop', pop: { t: 'קורה טובה ✓', x: 0.88, y: ROW[b.row] - 0.14, kind: 'good' } }); }
          else { this.wrong++; this.streak = 0; this.fx.push({ sfx: 'thud', haptic: [20], pop: { t: 'קורה מתולעת עברה', x: 0.86, y: ROW[b.row] - 0.14, kind: 'bad' } }); }
        }
      }
      this.progress = this.right + this.wrong;
      if (!live && beams.every((b) => b.gone)) { this.phase = 'end'; this.pt = 0; this.fx.push({ sfx: 'arrive', haptic: [15, 40, 15], pop: { t: 'הסבלים עולים לירושלים!', x: 0.5, y: 0.2, kind: 'big' } }); }
      if (!this.patient && !this.hold && this.quiet > 3) { const a = this.auto(); if (a && a.p === 'tap') { this.tap(a.x, a.y); this.crew = 1; } }
    },
    next() { return beams.filter((b) => !b.gone && !b.rej && b.worm && b.x > 0.05 && b.x < 0.62).sort((a, b) => b.x - a.x)[0] || null; },
    cue() { const b = this.next() || beams.find((q) => !q.gone && !q.rej && q.x > 0); return b ? { x: clamp(b.x + 0.15, 0.05, 0.95), y: ROW[b.row] } : null; },
    auto() { const b = this.next(); return b && b.x > 0.3 ? { x: b.x + 0.15, y: ROW[b.row], p: 'tap' } : null; },
    result() {
      const tot = Math.max(1, beams.length);
      /* round 1: ✗0 = ★★★ · ✗1 = ★★ · ✗2+ = ★ (the frame's floor: q ≥ .9 ★★★, ≥ .7 ★★) */
      const base = this.wrong === 0 ? 0.92 + 0.08 * (this.right / tot) : this.wrong === 1 ? 0.8 : Math.max(0.3, 0.62 - 0.08 * (this.wrong - 2));
      const quality = clamp(base) * (this.crew ? 0.4 : 1);
      return { quality, perfect: !this.wrong && this.right === tot, score: Math.round(quality * 300), right: this.right, wrong: this.wrong, beams: tot, worms: wormN };
    },
  };
  return M;
}

function draw(g, M, W, H) {
  const sky = g.createLinearGradient(0, 0, 0, H * 0.3); sky.addColorStop(0, '#9BD0EE'); sky.addColorStop(1, '#D9EEF5'); g.fillStyle = sky; g.fillRect(0, 0, W, H * 0.3);
  g.fillStyle = '#C7A86E'; g.beginPath(); g.moveTo(W * 0.35, H * 0.3); for (let x = W * 0.35; x <= W; x += 40) g.lineTo(x, H * (0.2 - 0.06 * Math.sin(x * 0.01))); g.lineTo(W, H * 0.3); g.fill();   // Jaffa's hill
  g.fillStyle = '#E8DCC0'; for (let k = 0; k < 6; k++) { const x = W * (0.45 + k * 0.09), y = H * (0.17 - 0.03 * Math.sin(k)); g.fillRect(x, y, W * 0.05, H * 0.08); g.fillStyle = '#B59866'; g.fillRect(x + W * 0.018, y + H * 0.04, W * 0.012, H * 0.04); g.fillStyle = '#E8DCC0'; }
  const sea = g.createLinearGradient(0, H * 0.3, 0, H); sea.addColorStop(0, '#3E8AB8'); sea.addColorStop(1, '#2F6E9A'); g.fillStyle = sea; g.fillRect(0, H * 0.3, W * 0.22, H * 0.7);
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { const y = H * (0.36 + k * 0.11); g.beginPath(); for (let x = 0; x <= W * 0.22; x += 12) g.lineTo(x, y + Math.sin(x * 0.06 + M.t * 2 + k) * 3); g.stroke(); }
  g.fillStyle = '#A9683F'; for (let k = 0; k < 4; k++) g.fillRect(W * 0.02, H * (0.62 + k * 0.05), W * 0.17, H * 0.04);   // the raft, tied
  g.fillStyle = '#D9C49A'; g.fillRect(W * 0.22, H * 0.3, W * 0.78, H * 0.7);   // the quay and the ramp
  g.fillStyle = '#C6AE80'; for (let y = H * 0.3; y < H; y += H * 0.07) g.fillRect(W * 0.22, y, W * 0.78, 2);
  for (const r of ROW) { g.fillStyle = 'rgba(90,60,30,.25)'; g.fillRect(W * 0.18, H * r - H * 0.09, W * 0.82, H * 0.18); g.fillStyle = '#7A5A33'; for (let x = W * 0.2; x < W; x += W * 0.05) g.fillRect(x, H * r + H * 0.085, 4, H * 0.015); }
  if (M.level < 2) { g.fillStyle = 'rgba(0,0,0,.0)'; }
  g.fillStyle = 'rgba(122,26,16,.85)'; g.fillRect(W * 0.9, H * 0.3, W * 0.1, H * 0.06); g.fillStyle = '#FFF6DA'; g.font = `900 ${Math.round(H * 0.035)}px Heebo, system-ui`; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('לירושלים ←', W * 0.95, H * 0.345);
  // the porters at the ramp's end (they walk, never stand idle)
  for (let k = 0; k < 2; k++) { const x = W * (0.93 + 0.03 * Math.sin(M.t * 2 + k * 3)), y = H * (0.72 + k * 0.12); g.fillStyle = '#6A4A2A'; g.fillRect(x - 5, y - 18, 10, 18); g.fillStyle = '#D9A77B'; g.beginPath(); g.arc(x, y - 23, 6, 0, 6.2832); g.fill(); g.fillStyle = '#9C5B3B'; g.fillRect(x - 16, y - 32, 32, 6); }
  // the rejected pile (by the sea)
  const rj = M.beams.filter((b) => b.rej && b.gone).length; g.fillStyle = '#5A4A3A'; for (let k = 0; k < rj; k++) g.fillRect(W * 0.24 + (k % 3) * 8, H * (0.9 - Math.floor(k / 3) * 0.035), W * 0.12, H * 0.03);
  if (rj) { g.fillStyle = '#3A2208'; g.font = `800 ${Math.round(H * 0.03)}px Heebo`; g.fillText(`פסולות: ${rj}`, W * 0.3, H * 0.86 - Math.floor(rj / 3) * H * 0.035); }
  for (const b of M.beams) {
    if (b.gone && !b.rej) continue; if (b.gone) continue;
    const bx = b.x * W, bw = W * 0.3, bh = H * 0.15, cy = H * ROW[b.row] + (b.rej ? b.out * H * 0.35 : 0), by = cy - bh / 2;
    g.save(); if (b.rej) { g.translate(bx + bw / 2, cy); g.rotate(b.out * 0.6); g.translate(-(bx + bw / 2), -cy); g.globalAlpha = 1 - b.out * 0.6; }
    const wood = g.createLinearGradient(0, by, 0, by + bh); wood.addColorStop(0, `hsl(28,${48 * b.tone}%,${58 * b.tone}%)`); wood.addColorStop(1, `hsl(24,${50 * b.tone}%,${38 * b.tone}%)`);
    g.fillStyle = wood; g.beginPath(); g.roundRect ? g.roundRect(bx, by, bw, bh, bh / 2) : g.rect(bx, by, bw, bh); g.fill();
    g.strokeStyle = 'rgba(60,30,10,.35)'; g.lineWidth = 1.2; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(bx + bh * 0.4, by + (bh * k) / 5); for (let x = bx + bh * 0.4; x < bx + bw - bh * 0.4; x += 14) g.lineTo(x, by + (bh * k) / 5 + Math.sin(x * 0.05 + k + b.i) * 1.5); g.stroke(); }
    g.fillStyle = '#C98A5A'; g.beginPath(); g.ellipse(bx + bw - bh * 0.3, cy, bh * 0.28, bh * 0.48, 0, 0, 6.2832); g.fill(); g.strokeStyle = '#8A5A30'; g.beginPath(); g.ellipse(bx + bw - bh * 0.3, cy, bh * 0.14, bh * 0.25, 0, 0, 6.2832); g.stroke();
    for (const k of b.knots) { const kx = bx + bw * k.u, ky = by + bh * k.v; g.fillStyle = '#6E3E1C'; g.beginPath(); g.ellipse(kx, ky, bh * 0.16, bh * 0.1, 0, 0, 6.2832); g.fill(); g.strokeStyle = 'rgba(110,62,28,.7)'; g.beginPath(); g.ellipse(kx, ky, bh * 0.26, bh * 0.17, 0, 0, 6.2832); g.stroke(); }
    for (const h of b.holes) { const hx = bx + bw * h.u, hy = by + bh * h.v, r = Math.max(3, bh * h.r);   // (round 1: a pale halo of chewed wood + a dark rim + a worm)
      g.fillStyle = 'rgba(245,225,180,.85)'; g.beginPath(); g.arc(hx, hy, r * 1.6, 0, 6.2832); g.fill();
      g.fillStyle = '#120802'; g.beginPath(); g.arc(hx, hy, r, 0, 6.2832); g.fill(); g.strokeStyle = '#000'; g.lineWidth = Math.max(1.5, r * 0.25); g.stroke();
      g.strokeStyle = '#F2EAD0'; g.lineWidth = Math.max(1.5, r * 0.32); g.lineCap = 'round'; g.beginPath(); const w = Math.sin(M.t * 6 + h.u * 9) * r * 0.25; g.moveTo(hx - r * 0.35, hy + w); g.quadraticCurveTo(hx, hy - r * 0.45 - w, hx + r * 0.4, hy); g.stroke(); g.lineCap = 'butt'; }
    g.restore();
  }
  g.fillStyle = 'rgba(28,20,10,.65)'; g.fillRect(W * 0.3, 6, W * 0.4, H * 0.06); g.fillStyle = '#FFF6DA'; g.font = `900 ${Math.round(H * 0.035)}px Heebo`; g.textAlign = 'center';
  g.fillText(`✓ ${M.right}   ✗ ${M.wrong}   ·   נשארו ${M.beams.filter((b) => !b.gone && !b.rej).length}`, W * 0.5, 6 + H * 0.043);
}

export const yafo = {
  kind: 'yafo', topic: 'cedar', n: 'בדיקת הקורות ביפו', kicker: 'נמל יפו · הסבלים מחכים', step: 'craft', secs: [20, 40], fact: FACT, guide: 6, model, draw,
  hint: 'נגע בקורה עם חורי תולעת: היא נפסלת. קורה טובה (גם עם קשר בעץ) תן לה לעבור לסבלים',
  howto: 'נגע בקורה עם חורים ותולעת לבנה לפני שהיא מגיעה לסבלים. קשר כהה עם טבעות הוא לא תולעת. בלי טעות = ★★★ · טעות אחת = ★★ · יותר = ★',
};
