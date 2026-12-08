/* ── u164 ── ulam/hayei.js — the shared shell of the "חיי המקדש" games (shearim, shomrim): a full-screen canvas over the run root,
 * the cards (start / day end / the end), the pause strip (the map stays live under it: drawing while paused), the sparks layer, the
 * full-screen celebration, the toast ribbon. No game rules here. Every hook (sfx / haptic) is wrapped so it never breaks a game.
 * The look follows chevel's cards (cream paper, gold button), touch targets ≥ 64 CSS px.
 * ──────────────────────────────────────────────────────────────────────────── */
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const GRADE_HE = { ok: 'רגיל', good: 'טוב', perfect: 'מושלם', fail: 'עוד לא' };

const CSS = `
.hy{position:absolute;inset:0;overflow:hidden;direction:rtl;background:#1E1610;font-family:"Heebo",system-ui,sans-serif;color:#FFF6E4;
 -webkit-user-select:none;user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent}
.hy canvas.hy-cv{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none}
.hy canvas.hy-fx{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:7}
.hy-hud{position:absolute;inset:0;pointer-events:none;z-index:2}
.hy-pause{pointer-events:auto;position:absolute;top:calc(env(safe-area-inset-top,0px) + 4px);left:calc(env(safe-area-inset-left,0px) + 4px);width:64px;height:64px;border-radius:20px;
 border:2px solid rgba(255,226,160,.7);background:linear-gradient(#7A5228,#3D230E);color:#FFF1D0;font:900 20px "Heebo",sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.45);cursor:pointer;padding:0}
.hy-pause.on{background:linear-gradient(#FFD569,#DF951A);color:#452300}
.hy-strip{pointer-events:auto;position:absolute;top:calc(env(safe-area-inset-top,0px) + 4px);left:calc(env(safe-area-inset-left,0px) + 74px);display:flex;gap:6px;animation:hyin .2s ease-out}
.hy-strip button{min-width:72px;height:64px;border-radius:18px;font:800 16px "Heebo",sans-serif;cursor:pointer;padding:0 12px}
.hy-strip .go{background:linear-gradient(#FFD569,#DF951A);color:#452300;border:0;box-shadow:0 3px 0 #94580C;min-width:96px;font-weight:900}
.hy-strip .sec{background:rgba(40,24,10,.82);color:#FFF1D0;border:2px solid rgba(255,226,160,.6)}
.hy-dim{position:absolute;inset:0;pointer-events:none;z-index:1;box-shadow:inset 0 0 90px 30px rgba(20,14,40,.75);transition:opacity .25s;opacity:0}
.hy-dim.on{opacity:1}
.hy-wrap{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(12,6,0,.55);padding:8px;box-sizing:border-box;animation:hyin .25s ease-out;pointer-events:auto}
@keyframes hyin{from{opacity:0}to{opacity:1}}
.hy-card{width:100%;max-width:430px;max-height:100%;overflow:auto;box-sizing:border-box;background:linear-gradient(#FFF8E8,#F0DBB0);color:#3A220C;border-radius:22px;
 padding:10px 16px 12px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.55),inset 0 0 0 2px #D8AB58}
.hy-card.wide{max-width:560px}
.hy-card h2{font:900 23px/1.15 "Frank Ruhl Libre","Heebo",serif;margin:0 0 4px;color:#5A300A}
.hy-card p{font:500 14px/1.4 "Heebo",sans-serif;margin:3px 0}
.hy-card .src{font-size:11.5px;opacity:.75}
.hy-goals{display:flex;gap:6px;justify-content:center;margin:6px 0 2px}
.hy-goals div{flex:1;border-radius:12px;padding:4px 4px;font:800 13px/1.2 "Heebo",sans-serif;box-shadow:inset 0 0 0 2px rgba(0,0,0,.12)}
.hy-goals b{display:block;font:900 20px/1.1 "Frank Ruhl Libre",serif}
.hy-goals .ok{background:#F0C597}.hy-goals .good{background:#E4EBF1}.hy-goals .perfect{background:#FFE07A}
.hy-row{display:flex;gap:8px;margin-top:8px}
.hy-cta{flex:1.6;min-height:64px;border:0;border-radius:18px;background:linear-gradient(#FFD569,#DF951A);color:#452300;font:900 20px "Heebo",sans-serif;box-shadow:0 4px 0 #94580C;cursor:pointer}
.hy-sec{flex:1;min-height:64px;border-radius:16px;border:2px solid #C8964A;background:transparent;color:#5A300A;font:800 17px "Heebo",sans-serif;cursor:pointer}
.hy-cta:focus-visible,.hy-sec:focus-visible,.hy-pick:focus-visible{outline:3px solid #2F78D0;outline-offset:2px}
.hy-picks{display:flex;gap:10px;margin-top:8px}
.hy-pick{flex:1;min-height:118px;border-radius:18px;border:3px solid #C8964A;background:linear-gradient(#FFFDF4,#F4E2B8);color:#4A2A08;font:900 17px/1.15 "Heebo",sans-serif;cursor:pointer;
 display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px;box-shadow:0 4px 0 #A87A34;transition:transform .12s}
.hy-pick:active{transform:scale(.95)}
.hy-pick small{font:600 12px/1.25 "Heebo",sans-serif;opacity:.85}
.hy-pick svg{width:64px;height:48px}
.hy-big{font:900 44px/1 "Frank Ruhl Libre",serif;color:#7A3E06;margin:2px 0}
.hy-gr{display:inline-block;border-radius:10px;padding:3px 12px;font:900 17px "Heebo",sans-serif;margin:2px 0}
.hy-gr.ok{background:#F0C597}.hy-gr.good{background:#DDE6EE}.hy-gr.perfect{background:#FFD24A}.hy-gr.fail{background:#E8DCC4}
.hy-rec{display:inline-block;margin-inline-start:6px;background:#3AA02A;color:#fff;border-radius:9px;padding:1px 8px;font:900 13px "Heebo",sans-serif;transform:rotate(-3deg)}
.hy-ribbon{position:absolute;top:18%;left:50%;transform:translateX(-50%);z-index:4;pointer-events:none;white-space:nowrap;padding:8px 22px;border-radius:16px;
 background:linear-gradient(#FFF6D0,#FFD86A);color:#5A3000;font:900 clamp(16px,5vh,24px)/1.2 "Frank Ruhl Libre","Heebo",serif;box-shadow:0 6px 22px rgba(0,0,0,.45),inset 0 0 0 2px #C88400;
 animation:hyrib 2.6s ease-out forwards}
.hy-ribbon.low{top:auto;bottom:10%}
.hy-ribbon.dark{background:linear-gradient(#3A3550,#1E1A30);color:#E8E2FF;box-shadow:0 6px 22px rgba(0,0,0,.55),inset 0 0 0 2px #8A80C0}
@keyframes hyrib{0%{opacity:0;transform:translate(-50%,-12px) scale(.8)}10%{opacity:1;transform:translate(-50%,0) scale(1.04)}18%{transform:translate(-50%,0) scale(1)}82%{opacity:1}100%{opacity:0;transform:translate(-50%,-10px)}}
.hy-full{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;pointer-events:auto;
 background:radial-gradient(circle at 50% 45%,rgba(255,236,160,.96),rgba(226,150,30,.95) 45%,rgba(70,30,6,.97));animation:hyin .4s ease-out}
.hy-full.night{background:radial-gradient(circle at 50% 60%,rgba(255,226,160,.96),rgba(240,140,80,.9) 35%,rgba(60,40,110,.96) 75%,rgba(16,12,40,.98))}
.hy-full h1{font:900 clamp(34px,13vh,76px)/1.05 "Frank Ruhl Libre","Heebo",serif;margin:0;color:#FFF;text-shadow:0 4px 0 #6A3A00,0 0 30px #FFE9A0;animation:hybig 1s cubic-bezier(.2,1.6,.4,1) both}
.hy-full p{margin:0;font:800 clamp(15px,4.6vh,22px)/1.3 "Heebo",sans-serif;color:#FFF8E0;text-shadow:0 2px 3px rgba(0,0,0,.6)}
.hy-full .hy-cta{flex:none;min-width:200px}
@keyframes hybig{from{transform:scale(.2) rotate(-6deg);opacity:0}to{transform:none;opacity:1}}
.hy-banner{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);left:50%;transform:translateX(-50%);z-index:3;pointer-events:none;white-space:nowrap;padding:6px 16px;border-radius:14px;
 background:rgba(30,16,4,.78);color:#FFF1D0;font:800 15px/1.3 "Heebo",sans-serif;border:1px solid rgba(255,226,160,.5);animation:hyin .3s ease-out}
`;

/**
 * shell({ root, cls, sfx, haptic }) → { box, cv, hud, S, H, card, closeCard, ribbon, banner, celebrate, burst, fxFrame, pauseUI, destroy }
 */
export function shell({ root, cls = '', sfx, haptic }) {
  const S = (k) => { try { sfx && sfx(k); } catch (e) { /* a hook never breaks the game */ } };
  const H = (ms) => { try { haptic && haptic(ms); } catch (e) { /* idem */ } };
  const box = el('div', 'hy ' + cls);
  box.appendChild(el('style', null, CSS));
  const cv = el('canvas', 'hy-cv'); box.appendChild(cv);
  const dim = el('div', 'hy-dim'); box.appendChild(dim);
  const hud = el('div', 'hy-hud'); box.appendChild(hud);
  const fx = el('canvas', 'hy-fx'); box.appendChild(fx);
  root.appendChild(box);
  const fg = fx.getContext('2d');
  const parts = [];
  let wrap = null, bannerEl = null;
  const closeCard = () => { if (wrap) { wrap.remove(); wrap = null; } };
  /** a card: html + buttons [[label, 'cta'|'sec', fn]] (or picks: [{ html, fn, id }] for the big choice tiles) */
  const card = (html, buttons = [], o = {}) => {
    closeCard();
    wrap = el('div', 'hy-wrap');
    const c = el('div', 'hy-card' + (o.wide ? ' wide' : ''), html);
    if (o.picks) {
      const row = el('div', 'hy-picks');
      for (const p of o.picks) {
        const b = el('button', 'hy-pick', p.html); b.type = 'button'; if (p.id) b.dataset.pick = p.id;
        b.addEventListener('click', (ev) => { ev.stopPropagation(); S('tap'); H(12); p.fn(); });
        row.appendChild(b);
      }
      c.appendChild(row);
    }
    if (buttons.length) {
      const row = el('div', 'hy-row');
      for (const [label, kind, fn] of buttons) {
        const b = el('button', kind === 'cta' ? 'hy-cta' : 'hy-sec', label); b.type = 'button';
        b.addEventListener('click', (ev) => { ev.stopPropagation(); S('tap'); H(10); fn(); });
        row.appendChild(b);
      }
      c.appendChild(row);
    }
    wrap.appendChild(c); box.appendChild(wrap);
    return c;
  };
  const ribbon = (text, dark, low) => { const r = el('div', 'hy-ribbon' + (dark ? ' dark' : '') + (low ? ' low' : ''), text); hud.appendChild(r); setTimeout(() => r.remove(), 2700); return r; };
  const banner = (text) => { if (bannerEl) bannerEl.remove(); bannerEl = null; if (text) { bannerEl = el('div', 'hy-banner', text); hud.appendChild(bannerEl); } };
  /** sparks in screen px */
  const burst = (x, y, o = {}) => {
    const n = o.n || 24, cols = o.cols || ['#FFD24A', '#FFF6C8', '#FFFFFF', '#FFB020'];
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (o.v || 160) * (0.4 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 80), t: 0, life: 0.7 + Math.random() * 0.6, c: cols[i % cols.length], r: (o.r || 3) * (0.6 + Math.random() * 0.8), g: o.g == null ? 420 : o.g }); }
  };
  let fw = 0, fh = 0, fd = 1;
  const fxFrame = (dt) => {
    const r = box.getBoundingClientRect();
    if (Math.round(r.width) !== fw || Math.round(r.height) !== fh) { fw = Math.round(r.width); fh = Math.round(r.height); fd = Math.min(2, globalThis.devicePixelRatio || 1); fx.width = fw * fd; fx.height = fh * fd; }
    fg.setTransform(fd, 0, 0, fd, 0, 0); fg.clearRect(0, 0, fw, fh);
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i]; q.t += dt;
      if (q.t > q.life) { parts.splice(i, 1); continue; }
      q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      fg.globalAlpha = Math.max(0, 1 - q.t / q.life); fg.fillStyle = q.c;
      fg.save(); fg.translate(q.x, q.y); fg.rotate(q.t * 9); fg.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); fg.restore();
    }
    fg.globalAlpha = 1;
  };
  /** the full-screen celebration (a perfect): title, line, sparks, the sound and the haptic → Promise on its button */
  const celebrate = (title, line, o = {}) => new Promise((res) => {
    S('fanfare'); S('perfect'); H([60, 40, 90]);
    const f = el('div', 'hy-full' + (o.night ? ' night' : ''), `<h1>${title}</h1>${line ? `<p>${line}</p>` : ''}`);
    const b = el('button', 'hy-cta', o.btn || 'המשך'); b.type = 'button';
    b.addEventListener('click', () => { S('tap'); f.remove(); res(); });
    f.appendChild(b); box.appendChild(f);
    const r = box.getBoundingClientRect();
    for (let k = 0; k < 4; k++) setTimeout(() => burst(r.width * (0.2 + 0.2 * k), r.height * 0.35, { n: 40, v: 260, up: 200 }), k * 220);
  });
  // the pause strip: the map stays live (drawing while paused is allowed)
  const pauseUI = ({ onPause, onResume, onFinish, onQuit, finishLabel = 'סיום' }) => {
    const pb = el('button', 'hy-pause', '❚❚'); pb.type = 'button'; pb.setAttribute('aria-label', 'השהיה');
    hud.appendChild(pb);
    let strip = null;
    const close = () => { if (strip) { strip.remove(); strip = null; } pb.classList.remove('on'); pb.innerHTML = '❚❚'; dim.classList.remove('on'); };
    const open = () => {
      if (strip) return;
      pb.classList.add('on'); pb.innerHTML = '▶'; dim.classList.add('on');
      strip = el('div', 'hy-strip');
      const mk = (t, c, fn) => { const b = el('button', c, t); b.type = 'button'; b.addEventListener('click', (e) => { e.stopPropagation(); S('tap'); fn(); }); strip.appendChild(b); };
      mk('המשך', 'go', () => { close(); onResume(); });
      mk(finishLabel, 'sec', () => { close(); onFinish(); });
      mk('יציאה', 'sec', () => { close(); onQuit(); });
      hud.appendChild(strip);
    };
    pb.addEventListener('click', (e) => { e.stopPropagation(); S('tap'); H(8); if (strip) { close(); onResume(); } else { open(); onPause(); } });
    return { open: () => { open(); onPause(); }, close, get on() { return !!strip; }, el: pb };
  };
  const destroy = () => { closeCard(); box.remove(); };
  return { box, cv, hud, S, H, card, closeCard, ribbon, banner, celebrate, burst, fxFrame, pauseUI, destroy };
}

/** a seeded generator for the drawings (never for outcomes) */
export function prng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** a person seen from above (world units): robe disc, head, an optional head cover; bow (0…1) leans the head forward along `a` */
export function person(g, x, y, o = {}) {
  const r = o.r || 1.05, a = o.a || 0, bow = o.bow || 0;
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + 0.35, y + 0.45, r * 1.05, r * 0.9, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = o.robe || '#F4EEDC'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = o.edge || 'rgba(60,40,20,.55)'; g.lineWidth = 0.22; g.stroke();
  const hx = x + Math.cos(a) * r * (0.15 + bow * 0.55), hy = y + Math.sin(a) * r * (0.15 + bow * 0.55);
  g.fillStyle = o.head || '#C98E62'; g.beginPath(); g.arc(hx, hy, r * (0.56 - bow * 0.1), 0, Math.PI * 2); g.fill();
  if (o.cover) { g.fillStyle = o.cover; g.beginPath(); g.arc(hx - Math.cos(a) * 0.12, hy - Math.sin(a) * 0.12, r * 0.5, 0, Math.PI * 2); g.fill(); }
}
