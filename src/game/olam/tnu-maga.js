/* ── maga (31.12.2026) ── olam/tnu-maga.js — EVERY TOUCH ANSWERS (ירון 31.12: "עבור על כל המשחק ותראה רטיטות וטאצ' שעובד ונותן דופמין").
 * One layer over every work and game of the hall, instead of seventy: a finger (or the mouse) that comes down gets a ring of light and a few sparks where it
 * is, and the phone gives a light tick; a finger that drags leaves a thin trail of sparks, with a tick every so often. The works' own answers (a blow, a
 * piece that sits, a perfect) come after it and are stronger. It draws nothing and runs nothing while nobody touches. Never takes a touch: it only listens.
 *   busy: () => is a work or a game of the hall on now · haptic: the game's own (it knows the setting)
 * ?maga=0 = as before. */
export const MAGA = (() => { try { return !/[?&#]maga=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return false; } })();
const GAP = 46, LIFE = 0.42, MAX = 90;   // (dp between two ticks of a drag · a spark's life in seconds · sparks at once)
export function createMaga({ busy, haptic }) {
  if (!MAGA || typeof document === 'undefined') return null;
  let el = null, g = null, raf = 0, last = 0, dpr = 1; const P = [], R = [], F = new Map(), st = { down: 0, tick: 0 };
  const calm = (() => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } })();
  function fit() { dpr = Math.min(2, devicePixelRatio || 1); el.width = Math.round(innerWidth * dpr); el.height = Math.round(innerHeight * dpr); }
  function wake() {
    if (!el) { el = document.createElement('canvas'); el.className = 'maga'; el.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:9600;pointer-events:none'; document.body.appendChild(el); g = el.getContext('2d'); fit(); addEventListener('resize', fit); }
    if (!raf) { last = performance.now(); el.style.display = 'block'; raf = requestAnimationFrame(frame); }
  }
  function spark(x, y, n, v) { if (calm) return; for (let i = 0; i < n && P.length < MAX; i++) { const a = Math.random() * 6.283, s = v * (0.4 + Math.random() * 0.8); P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * 0.35, t: 0, r: 1.6 + Math.random() * 1.8, w: Math.random() < 0.4 }); } }
  function frame(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); g.globalCompositeOperation = 'lighter';
    for (let i = R.length - 1; i >= 0; i--) { const r = R[i]; r.t += dt / 0.3; if (r.t >= 1) { R.splice(i, 1); continue; } const e = 1 - (1 - r.t) * (1 - r.t); g.globalAlpha = 0.75 * (1 - r.t); g.lineWidth = 3.5 * (1 - r.t) + 0.5; g.strokeStyle = '#FFE08A'; g.beginPath(); g.arc(r.x, r.y, 8 + 26 * e, 0, 6.283); g.stroke(); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt / LIFE; if (p.t >= 1) { P.splice(i, 1); continue; } p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.t, r = p.r * (0.5 + k); g.globalAlpha = k; g.fillStyle = p.w ? '#FFF8E0' : '#FFD25A'; g.beginPath(); g.moveTo(p.x, p.y - r * 1.9); g.lineTo(p.x + r * 0.6, p.y); g.lineTo(p.x, p.y + r * 1.9); g.lineTo(p.x - r * 0.6, p.y); g.fill(); g.fillRect(p.x - r * 1.5, p.y - r * 0.28, r * 3, r * 0.56); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (P.length || R.length) raf = requestAnimationFrame(frame); else { raf = 0; el.style.display = 'none'; }
  }
  const tick = (ms) => { st.tick++; try { haptic && haptic(ms); } catch (e) { /* */ } };
  function dn(e) { let b = false; try { b = busy(e); } catch (er) { /* */ } if (!b) return; st.down++; F.set(e.pointerId, { x: e.clientX, y: e.clientY }); R.push({ x: e.clientX, y: e.clientY, t: 0 }); spark(e.clientX, e.clientY, 5, 120); tick(8); wake(); }
  function mv(e) { const f = F.get(e.pointerId); if (!f) return; if (Math.hypot(e.clientX - f.x, e.clientY - f.y) < GAP) return; f.x = e.clientX; f.y = e.clientY; spark(f.x, f.y, 2, 46); f.n = (f.n | 0) + 1; if (f.n % 2 === 0) tick(5); wake(); }
  const up = (e) => { F.delete(e.pointerId); };
  addEventListener('pointerdown', dn, { capture: true, passive: true }); addEventListener('pointermove', mv, { capture: true, passive: true }); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  const api = { state: () => ({ ...st, p: P.length, r: R.length, on: !!raf }), dispose() { removeEventListener('pointerdown', dn, true); removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); if (el) el.remove(); } };
  try { globalThis.__MAGA = api; } catch (e) { /* */ } return api;
}
