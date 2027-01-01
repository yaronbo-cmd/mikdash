/* ── u142 ── ulam/kit.js — the hall's small design system (spec §0.1: "רכיבים מינימליים באותם שמות" until the base's components are
 * on the branch): the stylesheet (stone / gold / tekhelet, gradients, shadows), the spring on every press (94% and back with a small
 * bounce, 120 ms), the screen slide (220 ms), sparks and flashes on a canvas layer, numbers that count up, the rank badge, the kohen's
 * round portrait. Feedback tiers as the base spec §10 "תנועה ודופמין במסכים": small motion 100–150 ms, screens 180–260 ms, a prize or
 * an achievement 500–900 ms (always with "דלג"), fireworks and haptics only for a real achievement; "פחות תנועה" shortens everything.
 * ──────────────────────────────────────────────────────────────────────────── */
export const REDUCED = (() => { try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })();
export const sleep = (ms) => new Promise((r) => setTimeout(r, REDUCED ? Math.min(ms, 60) : ms));
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = (n) => String(Math.max(0, Math.floor(+n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export function el(tag, cls, html, attrs) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (attrs) for (const [k, v] of Object.entries(attrs)) { if (k === 'on') for (const [t, f] of Object.entries(v)) e.addEventListener(t, f); else if (v != null) e.setAttribute(k, v); }
  return e;
}
/** a button with the spring and a short sound on every press; onTap gets the event */
export function btn(cls, html, onTap, o = {}) {
  const b = el('button', 'u-btn ' + (cls || ''), html, { type: 'button', 'aria-label': o.label || null, 'data-u': o.id || null });
  spring(b, onTap, o);
  return b;
}
/** the press spring: shrink to 94% on down, bounce back on up (CSS .u-press) — any element */
export function spring(e, onTap, o = {}) {
  const dn = () => { e.classList.remove('u-pop'); e.classList.add('u-press'); };
  const up = () => { if (!e.classList.contains('u-press')) return; e.classList.remove('u-press'); void e.offsetWidth; e.classList.add('u-pop'); };
  e.addEventListener('pointerdown', dn); e.addEventListener('pointerup', up); e.addEventListener('pointerleave', () => e.classList.remove('u-press')); e.addEventListener('pointercancel', () => e.classList.remove('u-press'));
  if (onTap) e.addEventListener('click', (ev) => { if (o.sfx) o.sfx(o.sound || 'ui'); onTap(ev); });
  return e;
}
export const RANK_COL = [['#F2B27A', '#A8642E', '#5E3112'], ['#FFFFFF', '#BFC8D4', '#6E7A8A'], ['#FFF1A8', '#F2C230', '#8A5A08'], ['#E6FCFF', '#6FD7F2', '#1B6E9C'], ['#FFD9F2', '#D35AA8', '#5E1450']];
/** the rank badge (an inline SVG shield with a crown), size in CSS px; atara > 0 draws the wreath around it */
export function rankBadge(i, size = 34, atara = 0) {
  const [a, b, c] = RANK_COL[Math.max(0, Math.min(4, i | 0))], id = 'rb' + Math.random().toString(36).slice(2, 7);
  return `<svg class="u-rank" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
    ${atara ? '<circle cx="20" cy="21" r="18.5" fill="none" stroke="#7BC86C" stroke-width="3" stroke-dasharray="4 2.2"/>' : ''}
    <path d="M20 3 L34 8 V19 C34 28 27.5 34 20 37 C12.5 34 6 28 6 19 V8 Z" fill="url(#${id})" stroke="${c}" stroke-width="1.6"/>
    <path d="M12 23 L13.5 14 L17 18.5 L20 12 L23 18.5 L26.5 14 L28 23 Z" fill="#fff" fill-opacity=".9" stroke="${c}" stroke-width="1"/>
    <path d="M9 9 L20 5 L31 9" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/></svg>`;
}
/** the crown icon (the hall's crowns) */
export const CROWN = (s = 22) => `<svg class="u-crown" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".5" stop-color="#FFC83A"/><stop offset="1" stop-color="#C77A0A"/></linearGradient></defs><path d="M3 18 L4.5 7 L9 12 L12 4.5 L15 12 L19.5 7 L21 18 Z" fill="url(#cg)" stroke="#7A4A06" stroke-width="1.2" stroke-linejoin="round"/><rect x="3" y="18" width="18" height="3" rx="1" fill="#E8A317" stroke="#7A4A06" stroke-width="1"/><circle cx="12" cy="4.5" r="1.4" fill="#fff"/></svg>`;
export const LOCK = (s = 30) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11 V8 a5 5 0 0 1 10 0 V11" fill="none" stroke="#E9D8B4" stroke-width="2.4"/><rect x="5" y="11" width="14" height="10" rx="2.5" fill="#C9A86A" stroke="#5E4520" stroke-width="1.4"/><circle cx="12" cy="16" r="1.8" fill="#5E4520"/></svg>`;
export const PICK = (s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7 C9 3 15 3 20 7 L18.5 8.5 C14.5 6 9.5 6 5.5 8.5 Z" fill="#C9CED6" stroke="#4A4F58" stroke-width="1"/><rect x="11" y="6.5" width="2.4" height="15" rx="1" fill="#9A6A3A" stroke="#5A3A18" stroke-width=".8" transform="rotate(8 12 14)"/></svg>`;
export const DICE = (s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-12 20 20)"><rect x="5" y="8" width="20" height="20" rx="4.5" fill="#FFF6DE" stroke="#7A5420" stroke-width="1.6"/><circle cx="10.5" cy="13.5" r="2" fill="#B5301F"/><circle cx="15" cy="18" r="2" fill="#B5301F"/><circle cx="19.5" cy="22.5" r="2" fill="#B5301F"/></g><g transform="rotate(14 28 24)"><rect x="18" y="14" width="18" height="18" rx="4" fill="#5AA9E6" stroke="#1D4F80" stroke-width="1.6"/><circle cx="23" cy="19" r="1.8" fill="#fff"/><circle cx="31" cy="27" r="1.8" fill="#fff"/><circle cx="31" cy="19" r="1.8" fill="#fff"/><circle cx="23" cy="27" r="1.8" fill="#fff"/></g></svg>`;
/** the kohen's round portrait: white turban, the face, the tekhelet belt line (drawn, no assets) */
export const KOHEN = (s = 56) => `<svg width="${s}" height="${s}" viewBox="0 0 60 60" aria-hidden="true"><defs><radialGradient id="kbg" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#FFE7A6"/><stop offset="1" stop-color="#C77A0A"/></radialGradient></defs>
  <circle cx="30" cy="30" r="29" fill="url(#kbg)"/><path d="M10 60 C12 44 20 40 30 40 C40 40 48 44 50 60 Z" fill="#FAF6EC" stroke="#CDBF9E"/><path d="M14 52 H46" stroke="#2F6FB5" stroke-width="3"/>
  <ellipse cx="30" cy="30" rx="10.5" ry="12" fill="#E8B88A"/><path d="M19.5 31 C20 41 40 41 40.5 31 C38 36 22 36 19.5 31 Z" fill="#6A3E1E"/>
  <path d="M17 24 C17 10 43 10 43 24 C38 21 22 21 17 24 Z" fill="#FFFFFF" stroke="#D9D0BC"/><path d="M18 22 C24 19 36 19 42 22" stroke="#E2D8C2" fill="none"/>
  <circle cx="26" cy="29" r="1.4" fill="#2A1A0A"/><circle cx="34" cy="29" r="1.4" fill="#2A1A0A"/><path d="M27 34 Q30 36 33 34" stroke="#7A3A1A" stroke-width="1.2" fill="none"/></svg>`;

/** sparks, dust and rays on a full-screen canvas layer inside `host` → { burst(x, y, o), rays(on), dust(x, y), destroy() } */
export function fxLayer(host) {
  const c = el('canvas', 'u-fx'), g = c.getContext('2d'); host.appendChild(c);
  let W = 0, H = 0, dpr = 1, raf = 0, ray = 0, rayOn = false, dead = false;
  const P = [];
  const fit = () => { dpr = Math.min(2, globalThis.devicePixelRatio || 1); W = host.clientWidth || innerWidth; H = host.clientHeight || innerHeight; c.width = W * dpr; c.height = H * dpr; };
  fit(); addEventListener('resize', fit);
  const COLS = ['#FFF6C8', '#FFD45A', '#F2A81D', '#FFFFFF', '#8FD0FF'];
  function tick() {
    raf = 0; if (dead) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (rayOn) {
      ray += 0.004; const cx = W / 2, cy = H * 0.42, R = Math.hypot(W, H);
      g.save(); g.translate(cx, cy); g.rotate(ray);
      for (let i = 0; i < 14; i++) { g.rotate(Math.PI * 2 / 14); const gr = g.createLinearGradient(0, 0, R, 0); gr.addColorStop(0, 'rgba(255,236,160,0.55)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(R, -R * 0.09); g.lineTo(R, R * 0.09); g.fill(); }
      g.restore();
    }
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += 1 / 60;
      if (p.t >= p.life) { P.splice(i, 1); continue; }
      p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx; p.y += p.vy;
      const k = 1 - p.t / p.life;
      g.globalAlpha = Math.min(1, k * 1.4);
      g.fillStyle = p.col;
      if (p.kind === 'star') { g.save(); g.translate(p.x, p.y); g.rotate(p.t * 6); const s = p.s * (0.5 + k * 0.5); g.beginPath(); for (let q = 0; q < 8; q++) { const r = q % 2 ? s * 0.35 : s; const a = q * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); }
      else { g.beginPath(); g.arc(p.x, p.y, p.s * (p.kind === 'dust' ? 1 + (1 - k) * 2 : k), 0, Math.PI * 2); g.fill(); }
    }
    g.globalAlpha = 1;
    if (P.length || rayOn) raf = requestAnimationFrame(tick);
  }
  const go = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };
  return {
    burst(x, y, o = {}) {
      const n = REDUCED ? Math.min(8, o.n || 30) : o.n || 30;
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (o.v || 6) * (0.4 + Math.random() * 0.8); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 2), g: o.g != null ? o.g : 0.18, drag: 0.97, s: (o.s || 5) * (0.6 + Math.random() * 0.8), t: 0, life: (o.life || 1.1) * (0.6 + Math.random() * 0.6), col: (o.cols || COLS)[i % (o.cols || COLS).length], kind: Math.random() < (o.stars != null ? o.stars : 0.5) ? 'star' : 'dot' }); }
      go();
    },
    dust(x, y, o = {}) { for (let i = 0; i < (o.n || 10); i++) { const a = Math.PI + Math.random() * Math.PI; P.push({ x, y, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 1.2, g: -0.01, drag: 0.94, s: 4 + Math.random() * 4, t: 0, life: 0.7, col: o.col || 'rgba(222,200,160,0.7)', kind: 'dust' }); } go(); },
    rays(on) { rayOn = !!on && !REDUCED; go(); },
    destroy() { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); c.remove(); },
  };
}
/** count a number up inside `e` (ms 500–900) with a tick sound every few steps */
export function countUp(e, from, to, ms = 700, tick) {
  return new Promise((res) => {
    if (REDUCED || to <= from) { e.textContent = fmt(to); return res(); }
    const t0 = performance.now(); let last = -1;
    const step = (t) => { const k = Math.min(1, (t - t0) / ms), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); e.textContent = fmt(v); const q = Math.floor(k * 8); if (q !== last && tick) { last = q; tick(); } if (k < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
}
/** an icon that flies in an arc from (x0,y0) to (x1,y1) inside `host` (fixed layer), then lands with a pop */
export function fly(host, html, x0, y0, x1, y1, ms = 600) {
  return new Promise((res) => {
    const f = el('div', 'u-flyer', html); host.appendChild(f);
    if (REDUCED) { f.remove(); return res(); }
    const t0 = performance.now(), mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 80;
    const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; const x = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * mx + e * e * x1, y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * my + e * e * y1; f.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${1 + 0.4 * Math.sin(k * Math.PI)})`; if (k < 1) requestAnimationFrame(step); else { f.remove(); res(); } };
    requestAnimationFrame(step);
  });
}
export const center = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
/** the viewport's scale for the hall: 1 at 844×390, clamped 0.72 … 1.6 (all sizes are calc(px × var(--k))) */
export function fitScale(root) { const k = Math.max(0.72, Math.min(1.6, Math.min(innerWidth / 844, innerHeight / 390))); root.style.setProperty('--k', k.toFixed(3)); return k; }

let cssOn = false;
export function css() {
  if (cssOn || !globalThis.document) return; cssOn = true;
  const s = document.createElement('style'); s.id = 'u142-css';
  s.textContent = `
.u142{position:fixed;inset:0;z-index:9000;direction:rtl;font-family:"Heebo","Assistant","Arial Hebrew",system-ui,sans-serif;color:#FFF8E8;user-select:none;-webkit-user-select:none;touch-action:manipulation;overflow:hidden;--k:1;
  --gold1:#FFF1A8;--gold2:#FFC83A;--gold3:#C77A0A;--stone1:#F4E6C6;--stone2:#C9A86A;--stone3:#5E4520;--tek1:#8FD0FF;--tek2:#2F6FB5;--tek3:#163D6E;--ink:#2A1A08;-webkit-tap-highlight-color:transparent}
.u142 *{box-sizing:border-box}
.u142 .u-btn{font:inherit;border:0;cursor:pointer;min-width:44px;min-height:44px;color:inherit;background:none;padding:0;transition:transform .12s cubic-bezier(.3,1.6,.5,1),filter .12s}
.u142 .u-press{scale:.94;filter:brightness(1.12)}
.u142 .u-pop{animation:u-pop .26s cubic-bezier(.3,1.8,.5,1)}
/* scale, not transform: a button placed by a transform must not jump away from under the finger */
@keyframes u-pop{0%{scale:.94}55%{scale:1.05}100%{scale:1}}
.u142 .u-yellow{background:linear-gradient(180deg,#FFF3A0 0%,#FFD43A 45%,#F2A81D 100%);color:#3A2304;font-weight:900;border-radius:calc(14px*var(--k));box-shadow:0 calc(5px*var(--k)) 0 #A8650A,0 calc(8px*var(--k)) calc(18px*var(--k)) rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.75);text-shadow:0 1px 0 rgba(255,255,255,.6);letter-spacing:.5px}
.u142 .u-yellow:active{box-shadow:0 calc(2px*var(--k)) 0 #A8650A,inset 0 2px 0 rgba(255,255,255,.75)}
.u142 .u-stone{background:linear-gradient(180deg,#FFF6DE,#E9D3A2 60%,#C9A86A);color:#3A2304;font-weight:800;border-radius:calc(12px*var(--k));box-shadow:0 calc(4px*var(--k)) 0 #7A5A2A,0 6px 14px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,255,255,.8)}
.u142 .u-tek{background:linear-gradient(180deg,#9AD7FF,#3D8AD6 55%,#1F5DA6);color:#fff;font-weight:800;border-radius:calc(12px*var(--k));box-shadow:0 calc(4px*var(--k)) 0 #123A6A,0 6px 14px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,255,255,.5);text-shadow:0 1px 2px rgba(0,0,0,.4)}
.u142 .u-dark{background:linear-gradient(180deg,rgba(58,40,24,.92),rgba(28,18,10,.92));border:1px solid rgba(255,214,120,.35);border-radius:calc(12px*var(--k));box-shadow:0 4px 12px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,236,190,.15)}
.u142 .u-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:50}
.u142 .u-flyer{position:absolute;left:0;top:0;z-index:60;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}
.u142 .u-dot{position:absolute;top:-4px;left:-4px;min-width:16px;height:16px;border-radius:9px;background:radial-gradient(circle at 35% 30%,#FF8A7A,#E0241A 60%,#9A0F08);border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,.4);animation:u-beat 1.6s ease-in-out infinite}
@keyframes u-beat{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
.u142 .u-screen{position:absolute;inset:0;display:flex;flex-direction:column}
.u142 .u-in-r{animation:u-inr .25s cubic-bezier(.2,.9,.3,1)}.u142 .u-in-l{animation:u-inl .22s cubic-bezier(.2,.9,.3,1)}
@keyframes u-inr{from{transform:translateX(-14%);opacity:0}to{transform:none;opacity:1}}
@keyframes u-inl{from{transform:translateX(14%);opacity:0}to{transform:none;opacity:1}}
.u142 .u-shake{animation:u-shake .42s cubic-bezier(.36,.07,.19,.97)}
@keyframes u-shake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}
.u142 .u-flash{position:absolute;inset:0;z-index:55;pointer-events:none;background:radial-gradient(circle at 50% 42%,#fff 0%,#FFF2B0 30%,rgba(255,214,90,.6) 60%,rgba(255,200,60,0) 100%);animation:u-flash .7s ease-out forwards}
@keyframes u-flash{0%{opacity:0}12%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion: reduce){.u142 *{animation-duration:.01s!important;transition-duration:.01s!important}}
`;
  document.head.appendChild(s);
}
