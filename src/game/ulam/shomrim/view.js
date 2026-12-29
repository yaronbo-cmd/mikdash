/* ── u164 ── shomrim/view.js — "משמרות השומרים": the screen. Night on the Temple Mount, top-down, Mini Metro's look:
 *  · the Mount in moonlight (painted once per size), the altar's fire burning all night in the court.
 *  · THE MATERIAL IS THE INTERFACE: a post is a guard with a torch on a small stone; his light's size is how awake he is; dozing his
 *    head drops and the flame sinks; a guard who fell asleep keeps a singed patch on his garment (the night's sleepers are counted
 *    on the guards themselves); the watch is the moon's shadow turning and, in the last watch, the east greying. No meters, no
 *    labels, no clock, no arrows.
 *  · a line: a coloured patrol path; its torch-bearer walks it (a big flame, a sash in the line's colour); a guard he passes stands
 *    up and answers "שלום עליך". איש הר הבית: a dark-robed figure with two torches before him.
 *  · touch: drag from a post to pull a line (its end is drawn ABOVE the finger); drag from a line's end to extend it, back over the
 *    last post to shorten it; drag a stretch onto a post to take it in; a tap on a post sends איש הר הבית there.
 *  · window.__u164.shomrim: the model and the screen positions (robots).
 */
import { makeShomrim, DT, CFG, LINE_COLS } from './model.js';
import { levelOf, POSTS, TUNNEL } from './levels.js';
import { shell, GRADE_HE, prng, person } from '../hayei.js';

const VX = 200, VY = 112;
const COURT = { x0: 48, y0: 36, x1: 134, y1: 78 }, WCOURT = { x0: 134, y0: 40, x1: 164, y1: 74 };

export function playShomrim({ root, level = 1, sfx, haptic, best = null }) {
  return new Promise((resolve) => {
    const L = levelOf(level);
    const sh = shell({ root, cls: 'shm', sfx, haptic });
    const { box, cv, S, H } = sh;
    const g = cv.getContext('2d');
    let M = makeShomrim({ level: L });
    let W = 0, Hh = 0, dpr = 1, sc = 3, ox = 0, oy = 0, ground = null;
    const resize = () => {
      const r = box.getBoundingClientRect();
      W = Math.max(1, r.width); Hh = Math.max(1, r.height); dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
      sc = Math.min(W / VX, Hh / VY); ox = (W - VX * sc) / 2; oy = (Hh - VY * sc) / 2;
      ground = paintMount(sc, dpr, cv.width, cv.height, L);
    };
    const onResize = () => resize();
    globalThis.addEventListener('resize', onResize);
    resize();
    const toS = (x, y) => ({ x: ox + x * sc, y: oy + y * sc });
    const toW = (x, y) => ({ x: (x - ox) / sc, y: (y - oy) / sc });

    let running = false, paused = false, ended = false, acc = 0, lastT = 0, raf = 0, now = 0;
    let scene = null, dawnT = -1;
    const says = [], puffs = [], pops = {};
    const OFF = 34;
    const offAt = (y) => Math.max(0, Math.min(OFF, Hh - 2 - y));
    const fingerFor = (x, y) => (y + OFF <= Hh - 2 - OFF ? { x, y: y + OFF } : { x, y: Math.min(Hh - 1, (y + Hh - 2) / 2) });

    // ── input ──
    const drag = { id: null, sx: 0, sy: 0, x: 0, y: 0, moved: false, t0: 0, post: null, seg: null, line: null, end: null, tip: null, no: null, bad: false };
    /** a line that was not taken: { x0, y0, x1, y1, t } — it turns red and springs back to its post */
    let spring = null;
    const postAt = (wx, wy, r) => { let best = null, bd = r * r; for (const p of Object.values(M.posts)) { if (!p.on) continue; const d = (p.x - wx) ** 2 + (p.y - wy) ** 2; if (d < bd) { bd = d; best = p.id; } } return best; };
    const segAt = (wx, wy, r) => {
      let best = null, bd = r;
      for (const ln of M.activeLines()) for (let i = 1; i < ln.posts.length; i++) {
        const P = M.wayOf(ln.posts[i - 1], ln.posts[i]).pts;
        for (let j = 1; j < P.length; j++) {
          const [ax, ay] = P[j - 1], dx = P[j][0] - ax, dy = P[j][1] - ay, l2 = dx * dx + dy * dy || 1;
          const t = Math.max(j === 1 ? 0.12 : 0, Math.min(j === P.length - 1 ? 0.88 : 1, ((wx - ax) * dx + (wy - ay) * dy) / l2)), d = Math.hypot(ax + dx * t - wx, ay + dy * t - wy);
          if (d < bd) { bd = d; best = { line: ln.id, seg: i - 1 }; }
        }
      }
      return best;
    };
    const tapR = () => Math.max(8, 32 / sc), snapR = () => Math.max(6, 24 / sc);
    function onDown(e) {
      if (ended || !running || scene || M.phase !== 'play' && !paused) return;
      if (drag.id != null) return;
      const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, w = toW(x, y);
      Object.assign(drag, { id: e.pointerId, sx: x, sy: y, x, y, moved: false, t0: now, post: postAt(w.x, w.y, tapR()), seg: null, line: null, end: null, tip: null, no: null, bad: false });
      if (!drag.post) drag.seg = segAt(w.x, w.y, Math.max(4, 16 / sc));
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* fine */ }
    }
    function onMove(e) {
      if (e.pointerId !== drag.id) return;
      const r = box.getBoundingClientRect(); drag.x = e.clientX - r.left; drag.y = e.clientY - r.top;
      if (!drag.moved && Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 10) {
        drag.moved = true;
        if (drag.post) { const st = M.startAt(drag.post); if (st) { drag.line = st.line; drag.end = st.end; S('rope'); H(6); } else { S('stuck'); H(20); drag.no = drag.post; needLine = now; drag.post = null; } }
      }
      if (!drag.moved) return;
      // a quick finger skips over posts between two reports: every place on its way is looked at
      const w = toW(drag.x, drag.y - offAt(drag.y)), w0 = drag.tip || w, n = Math.min(40, Math.max(1, Math.ceil(Math.hypot(w.x - w0.x, w.y - w0.y) / 4)));
      drag.tip = w;
      for (let i = 1; i <= n && drag.line != null; i++) pull(w0.x + ((w.x - w0.x) * i) / n, w0.y + ((w.y - w0.y) * i) / n);
    }
    function pull(x, y) {
      const id = postAt(x, y, snapR());
      if (!id) { drag.bad = false; drag.over = null; return; }
      if (id === drag.over) return;
      drag.over = id;
      const ln = M.lineOf(drag.line), tip = ln ? (drag.end === 'head' ? ln.posts[0] : ln.posts[ln.posts.length - 1]) : null;
      const res = M.drag(drag.line, drag.end, id);
      if (res === 'add') { S('place'); H(8); pop(id); drag.bad = false; } else if (res === 'back') { S('pop'); drag.bad = false; } else if (id !== tip) { drag.bad = true; S('stuck'); H(14); }
    }
    function onUp(e) {
      if (e.pointerId !== drag.id) return;
      if (!drag.moved && drag.post && now - drag.t0 < 0.6) {
        if (M.send(drag.post)) { S('ui'); H(12); pop(drag.post); }
      } else if (drag.moved && drag.seg && drag.tip) {
        const id = postAt(drag.tip.x, drag.tip.y, snapR());
        if (id && M.insert(drag.seg.line, drag.seg.seg, id)) { S('place'); H(10); pop(id); }
      }
      if (drag.tip) {
        const ln = drag.line != null ? M.lineOf(drag.line) : null, id = drag.no || (ln && (drag.bad || ln.posts.length < 2) ? (drag.end === 'head' ? ln.posts[0] : ln.posts[ln.posts.length - 1]) : null);
        if (id) spring = { x0: M.posts[id].x, y0: M.posts[id].y, x1: drag.tip.x, y1: drag.tip.y, t: now };
      }
      if (drag.line != null) M.endDrag(drag.line);
      drag.id = null; drag.line = null; drag.post = null; drag.seg = null; drag.tip = null; drag.moved = false; drag.no = null; drag.bad = false; drag.over = null;
    }
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
    const pop = (id) => { pops[id] = now; };

    const pz = sh.pauseUI({ onPause: () => { paused = true; }, onResume: () => { paused = false; lastT = performance.now(); }, onFinish: () => { paused = false; M.finish(); }, onQuit: () => finish('quit'), finishLabel: 'סיים' });
    pz.el.style.display = 'none';
    const onVis = () => { if (document.hidden && running && !paused && !ended && M.phase === 'play') pz.open(); };
    document.addEventListener('visibilitychange', onVis);

    // ── cards ──
    const gl = `<div class="hy-goals"><div class="ok">רגיל<b>2</b><small>נרדמים</small></div><div class="good">טוב<b>1</b><small>נרדם</small></div><div class="perfect">מושלם<b>0</b><small>נרדמים</small></div></div>`;
    function startCard() {
      sh.card(`<h2>משמרות השומרים · ${L.title}</h2><p>${L.intro}</p>
        <p>אתם איש הר הבית. שומר שלא ביקרו אצלו זמן רב — ראשו נשמט ולפידו דועך. שלושה שנרדמים — והלילה נגמר.</p>${gl}
        <p class="src">משנה, מידות א, א–ב · גוררים מעמדה לעמדה · נגיעה בעמדה שולחת את איש הר הבית</p>`,
      [['חזרה', 'sec', () => finish('quit')], ['יוצאים לסבב!', 'cta', () => { sh.closeCard(); S('m3start'); begin(); }]], { wide: true });
    }
    const ART = {
      line: `<svg viewBox="0 0 64 48"><path d="M6 38 L24 14 L42 30 L58 10" fill="none" stroke="#3AB0A8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${[[6, 38], [24, 14], [42, 30], [58, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#FFF6E0" stroke="#4A3A20" stroke-width="2"/>`).join('')}</svg>`,
      bearer: `<svg viewBox="0 0 64 48"><circle cx="30" cy="30" r="10" fill="#E9E0CC" stroke="#6A5A3A" stroke-width="2"/><circle cx="30" cy="28" r="5" fill="#C98E62"/><path d="M40 26 L48 8" stroke="#7A4E22" stroke-width="3"/><path d="M48 2 C53 8 52 12 48 14 C44 12 43 8 48 2 Z" fill="#FFB020"/><circle cx="48" cy="9" r="9" fill="#FFD060" opacity=".35"/></svg>`,
      tunnel: `<svg viewBox="0 0 64 48"><path d="M4 40 Q32 10 60 40" fill="none" stroke="#5A4A3A" stroke-width="10"/><path d="M4 40 Q32 10 60 40" fill="none" stroke="#2A2030" stroke-width="5" stroke-dasharray="4 3"/><rect x="0" y="36" width="10" height="10" fill="#8A7A5A"/><rect x="54" y="36" width="10" height="10" fill="#8A7A5A"/></svg>`,
      double: `<svg viewBox="0 0 64 48"><path d="M4 40 L60 12" stroke="#E0484A" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="30" r="6" fill="#E9E0CC" stroke="#6A5A3A" stroke-width="2"/><circle cx="38" cy="23" r="6" fill="#E9E0CC" stroke="#6A5A3A" stroke-width="2"/><path d="M14 40 h-8 M16 35 h-10" stroke="#FFD060" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    };
    const UP_HE = { line: ['קו סיור נוסף', 'עוד מסלול ונושא לפיד'], bearer: ['נושא לפיד נוסף', 'הולך בקו הארוך ביותר'], tunnel: ['המסיבה', 'מנהרה מבית המוקד אל פינת ההר'], double: ['סיור כפול', 'הקו הארוך הולך מהר כפליים'] };
    const WATCH_HE = ['הראשונה', 'השנייה', 'השלישית'];
    function watchCard(e) {
      sh.card(`<h2>האשמורת ${WATCH_HE[e.watch]} עברה</h2><p>${M.sleeps ? `נרדמו עד עכשיו: <b>${M.sleeps}</b>` : 'אף שומר לא נרדם!'}</p><p>בחרו אחד:</p>`, [], {
        picks: e.options.map((k) => ({ id: k, html: `${ART[k]}<span>${UP_HE[k][0]}</span><small>${UP_HE[k][1]}</small>`, fn: () => { sh.closeCard(); M.choose(k); S('build'); sh.ribbon(`האשמורת ${WATCH_HE[M.watch]}`, true); } })),
      });
    }
    function endCard() {
      const gr = M.grade(), clean = (best && best.clean) || 0, nowClean = clean + (gr === 'perfect' ? 1 : 0);
      const head = M.reason === 'sleep' ? `<h2>הלילה נגמר</h2><p>החזקתם ${M.held ? `עד סוף האשמורת ${WATCH_HE[M.held - 1]}` : 'עד האשמורת הראשונה'}. נסו שוב — בחינם.</p>` : M.reason === 'stop' ? '<h2>סיימתם</h2>' : '<h2>עלה השחר</h2>';
      sh.card(`${head}<p>שומרים שנרדמו</p><div class="hy-big">${M.sleeps}</div><span class="hy-gr ${gr}">${GRADE_HE[gr]}</span>
        <p>לילות בלי אף נרדם: <b>${nowClean}</b>${gr === 'perfect' ? '<span class="hy-rec">עוד לילה!</span>' : ''}</p>${gl}`,
      gr === 'fail' ? [['יציאה', 'sec', () => finish('done')], ['שוב', 'cta', () => restart()]] : [['שוב', 'sec', () => restart()], ['המשך', 'cta', () => finish('done')]]);
    }

    // ── events ──
    function onEvents() {
      for (const e of M.drain()) {
        if (e.k === 'visit') {
          if (e.dozing) { const p = M.posts[e.id]; says.push({ x: p.x, y: p.y, t: now, txt: 'שלום עליך' }); S('chime'); }
        } else if (e.k === 'doze') { S('soft'); }
        else if (e.k === 'post') { pop(e.id); S('swoosh'); }
        else if (e.k === 'sleep') {
          const p = M.posts[e.id]; H(50); S('stuck');
          if (e.first) { scene = { id: e.id, t: now, from: { ...manDraw } }; sh.ribbon('שומר נרדם! איש הר הבית בא במקל', true, p.y < 56); }
          else { says.push({ x: p.x, y: p.y, t: now, txt: 'מה קול בעזרה?', far: true }); smoke(p); }
        } else if (e.k === 'send') { S('ui'); }
        else if (e.k === 'watchEnd') { S('win3'); setTimeout(() => { if (!ended) watchCard(e); }, 500); }
        else if (e.k === 'over') onOver();
      }
    }
    const smoke = (p) => { for (let i = 0; i < 14; i++) puffs.push({ x: p.x + (i % 3 - 1) * 0.6, y: p.y, vx: (Math.sin(i * 2.1)) * 1.4, vy: -3 - (i % 4), t: now + i * 0.03, r: 1 + (i % 3) * 0.4 }); };
    async function onOver() {
      if (ended) return;
      ended = true; pz.close(); pz.el.style.display = 'none';
      if (M.reason === 'dawn') {
        dawnT = now; S('fanfare'); H([30, 30, 60]);
        await new Promise((r) => setTimeout(r, 2200));
        const gr = M.grade();
        if (gr === 'perfect') await sh.celebrate('ברקאי!', 'האיר פני כל המזרח — כל הלפידים דולקים', { night: true });
        else sh.ribbon('ברקאי! עלה השחר');
      } else if (M.reason === 'sleep') { S('m3fail'); await new Promise((r) => setTimeout(r, 1200)); }
      endCard();
    }
    function restart() { sh.closeCard(); M = makeShomrim({ level: L }); ended = false; paused = false; scene = null; dawnT = -1; says.length = 0; puffs.length = 0; pz.el.style.display = ''; lastT = performance.now(); S('m3start'); }

    // ── the frame ──
    const manDraw = { x: M.man.x, y: M.man.y };
    function frame(t) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, Math.max(0, (t - lastT) / 1000)); lastT = t; now += dt;
      if (scene && now - scene.t > 2.8) { scene = null; }
      if (running && !paused && !ended && !scene) {
        const speed = +globalThis.__U164_SPEED || 1;
        acc += dt * speed; let n = 0;
        while (acc >= DT && n < 40 * speed) { M.step(); acc -= DT; n++; if (M.phase !== 'play') break; if (M.ev.some((e) => e.k === 'sleep' && e.first)) break; }
        if (M.phase !== 'play') acc = 0; if (acc > DT * 6) acc = 0;
        onEvents();
      }
      // the man drawn: glides to the model's place (during the first sleeper's scene: walks there, taps, the smoke)
      if (scene) {
        const p = M.posts[scene.id], k = Math.min(1, (now - scene.t) / 1.0);
        manDraw.x = scene.from.x + (p.x + CFG.circleR - scene.from.x) * k; manDraw.y = scene.from.y + (p.y - scene.from.y) * k;
        if (k >= 1 && !scene.hit) { scene.hit = true; smoke(p); S('thud'); H(30); says.push({ x: p.x, y: p.y, t: now, txt: 'אוי!' }); }
      } else { manDraw.x += (M.man.x - manDraw.x) * 0.5; manDraw.y += (M.man.y - manDraw.y) * 0.5; }
      draw();
      sh.fxFrame(dt);
    }

    // ── drawing ──
    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#0E0C1C'; g.fillRect(0, 0, cv.width, cv.height);
      g.drawImage(ground, 0, 0);
      g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
      const f = Math.min(1, M.t / M.nightT), dawn = dawnT >= 0 ? Math.min(1, (now - dawnT) / 1.6) : 0;
      // the moon's shadow turning through the night
      const ang = Math.PI * (1.1 - f * 1.2), mx = Math.cos(ang) * 2.4, my = 1 + Math.sin(ang) * 0.8;
      g.save(); g.translate(mx, my); g.fillStyle = 'rgba(0,0,10,.35)'; g.fill(shadowPath()); g.restore();
      // the night's darkness: deepest in the middle watch; the east greys in the last
      const dark = 0.38 * Math.sin(Math.PI * Math.min(1, f * 1.05)) * (1 - dawn);
      g.fillStyle = `rgba(8,6,30,${dark})`; g.fillRect(-20, -20, VX + 40, VY + 40);
      const east = Math.max(0, (f - 0.72) / 0.28) * 0.5 + dawn * 0.6;
      if (east > 0) { const eg = g.createLinearGradient(VX, 0, VX * 0.35, 0); eg.addColorStop(0, `rgba(255,170,120,${east})`); eg.addColorStop(1, 'rgba(255,170,120,0)'); g.fillStyle = eg; g.fillRect(-20, -20, VX + 40, VY + 40); }
      if (M.tunnel) drawTunnel();
      drawLines();
      drawGlow(dawn);
      for (const p of Object.values(M.posts)) if (p.on) drawGuard(p, dawn);
      drawBearers();
      drawMan();
      drawPuffs();
      drawDrag();
      drawSays();
    }
    const lineCol = (ln) => LINE_COLS[ln.col % LINE_COLS.length];
    function lineOffsets() {
      // stretches walked by several lines are drawn side by side
      const share = {}, off = {};
      for (const ln of M.activeLines()) for (let i = 1; i < ln.posts.length; i++) { const k = [ln.posts[i - 1], ln.posts[i]].sort().join('|'); (share[k] = share[k] || []).push(ln.id); }
      for (const [k, ids] of Object.entries(share)) ids.forEach((id, j) => { off[id + ':' + k] = (j - (ids.length - 1) / 2) * 2.2; });
      return off;
    }
    function drawLines() {
      const off = lineOffsets();
      for (const ln of M.lines) {
        if (ln.posts.length < 2) continue;
        const col = lineCol(ln);
        for (const [w, c, a] of [[3.6, 'rgba(0,0,0,.45)', 1], [2.4, col, 1], [0.7, 'rgba(255,255,255,.35)', 1]]) {
          g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath();
          for (let i = 1; i < ln.posts.length; i++) {
            const a0 = ln.posts[i - 1], b0 = ln.posts[i], k = [a0, b0].sort().join('|'), o = off[ln.id + ':' + k] || 0, P = M.wayOf(a0, b0).pts;
            for (let j = 1; j < P.length; j++) {
              const [ax, ay] = P[j - 1], [bx, by] = P[j], len = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / len * o * (a0 < b0 ? 1 : -1), ny = (bx - ax) / len * o * (a0 < b0 ? 1 : -1);
              if (M.tunnel && TUNNEL.includes(a0) && TUNNEL.includes(b0)) { g.moveTo(bx + nx, by + ny); continue; }
              if (i === 1 && j === 1) g.moveTo(ax + nx, ay + ny); else g.lineTo(ax + nx, ay + ny);
              g.lineTo(bx + nx, by + ny);
            }
          }
          g.stroke();
        }
        if (ln.fast) { g.strokeStyle = '#FFF2B0'; g.lineWidth = 0.5; g.setLineDash([1.2, 2]); g.lineDashOffset = -now * 18; g.beginPath(); for (let i = 1; i < ln.posts.length; i++) M.wayOf(ln.posts[i - 1], ln.posts[i]).pts.forEach(([x, y], j) => { if (i > 1 || j) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); }
        g.globalAlpha = 1;
      }
    }
    function drawTunnel() {
      const A = M.posts[TUNNEL[0]], B = M.posts[TUNNEL[1]];
      g.strokeStyle = 'rgba(90,70,50,.8)'; g.lineWidth = 3.2; g.setLineDash([1.6, 1.2]); g.beginPath(); g.moveTo(A.x, A.y); g.quadraticCurveTo((A.x + B.x) / 2, A.y - 10, B.x, B.y); g.stroke(); g.setLineDash([]);
      for (const P of [A, B]) { g.fillStyle = '#1A1210'; g.beginPath(); g.ellipse(P.x, P.y + 3.2, 2.2, 1.2, 0, 0, Math.PI * 2); g.fill(); }
    }
    function drawGlow(dawn) {
      // each torch's light pool, its size and warmth = how awake the guard is
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const p of Object.values(M.posts)) {
        if (!p.on) continue;
        const a = Math.max(dawn, p.a), r = 5 + 11 * a + Math.sin(now * 7 + p.x) * 0.3, gr = g.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, r);
        gr.addColorStop(0, `rgba(255,190,90,${0.18 + 0.32 * a})`); gr.addColorStop(1, 'rgba(255,150,60,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill();
      }
      for (const ln of M.activeLines()) for (const b of ln.bearers) { const q = M.posOn(ln, b.d); if (q.under) continue; const gr = g.createRadialGradient(q.x, q.y, 0.5, q.x, q.y, 10); gr.addColorStop(0, 'rgba(255,200,110,.4)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(q.x, q.y, 10, 0, Math.PI * 2); g.fill(); }
      { const gr = g.createRadialGradient(manDraw.x, manDraw.y, 0.5, manDraw.x, manDraw.y, 13); gr.addColorStop(0, 'rgba(255,210,120,.45)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(manDraw.x, manDraw.y, 13, 0, Math.PI * 2); g.fill(); }
      if (dawn > 0) {   // the ring of light: every post's light joined around the Mount
        g.strokeStyle = `rgba(255,220,140,${0.5 * dawn})`; g.lineWidth = 1.4; g.beginPath();
        const ring = ['kiponos', 'pNW', 'tadi', 'pNE', 'shushan', 'pSE', 'chuldaE', 'chuldaW', 'pSW'].filter((id) => M.posts[id].on);
        ring.forEach((id, i) => { const P = M.posts[id]; if (i) g.lineTo(P.x, P.y); else g.moveTo(P.x, P.y); }); g.closePath(); g.stroke();
      }
      g.restore();
    }
    function torch(x, y, a, s = 1) {
      // a flame: tall and bright when awake, low and red when dozing
      const h = (0.9 + 1.9 * a) * s, fl = Math.sin(now * 13 + x * 3) * 0.25 * s;
      g.strokeStyle = '#5A3A18'; g.lineWidth = 0.45 * s; g.beginPath(); g.moveTo(x, y + 1.2 * s); g.lineTo(x, y - 0.2 * s); g.stroke();
      g.fillStyle = a > 0.35 ? '#FFB020' : '#D0501A';
      g.beginPath(); g.moveTo(x - 0.7 * s, y - 0.2 * s); g.quadraticCurveTo(x - 0.8 * s, y - h * 0.6, x + fl, y - h); g.quadraticCurveTo(x + 0.8 * s, y - h * 0.6, x + 0.7 * s, y - 0.2 * s); g.closePath(); g.fill();
      if (a > 0.35) { g.fillStyle = '#FFF2B0'; g.beginPath(); g.ellipse(x, y - h * 0.35, 0.28 * s, h * 0.25, 0, 0, Math.PI * 2); g.fill(); }
    }
    function drawGuard(p, dawn) {
      const a = Math.max(dawn, p.a), dz = a < CFG.doze ? (CFG.doze - a) / CFG.doze : 0, kohen = p.kind === 'kohen';
      const pk = pops[p.id] != null ? Math.max(0, 1 - (now - pops[p.id]) / 0.4) : 0, s = 1 + pk * 0.35;
      g.save(); g.translate(p.x, p.y); g.scale(s, s);
      // the stone he stands on (a raised one for the kohanim's upper rooms in winter)
      g.fillStyle = p.high ? '#8A7A9A' : '#6E6880'; g.beginPath(); g.arc(0, 0.8, 4.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 0.35; g.stroke();
      if (p.high) { g.strokeStyle = 'rgba(220,210,240,.7)'; g.lineWidth = 0.3; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0.8, 4.2 - i * 0.8, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); } }
      // the guard: sways a little when awake, slumps when dozing
      const sway = Math.sin(now * 1.6 + p.x) * 0.15 * (1 - dz);
      person(g, sway, 0, { r: 2.4, a: Math.PI / 2, robe: kohen ? '#F4F2EA' : '#D9D2C0', head: '#B88458', cover: kohen ? '#FFFFFF' : null, bow: Math.min(1, dz * 1.3), edge: '#2A2430' });
      if (kohen) { g.strokeStyle = '#3A6AB0'; g.lineWidth = 0.4; g.beginPath(); g.arc(sway, 0, 1.75, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); }
      if (p.sleeps) { g.fillStyle = '#2A1A10'; g.beginPath(); g.ellipse(-0.9, 1, 1.1, 0.75, 0.4, 0, Math.PI * 2); g.fill(); g.fillStyle = '#9A4A10'; g.beginPath(); g.arc(-0.9, 1, 0.4, 0, Math.PI * 2); g.fill(); }
      // the torch in his hand: its tip sinks as he dozes
      g.save(); g.translate(2.2, -0.4 + dz * 1.1); g.rotate(dz * 0.9); torch(0, 0, a, 1.5); g.restore();
      g.restore();
    }
    function drawBearers() {
      for (const ln of M.activeLines()) {
        const col = lineCol(ln);
        for (const b of ln.bearers) {
          const q = M.posOn(ln, b.d); if (q.under) continue;
          const an = q.an + (b.dir < 0 ? Math.PI : 0);
          const bob = Math.sin(now * 12 + b.d) * 0.2;
          person(g, q.x, q.y + bob, { r: 2.2, a: an, robe: '#E9E0CC', head: '#C08A5A', edge: '#2A2430' });
          g.strokeStyle = col; g.lineWidth = 0.9; g.beginPath(); g.arc(q.x, q.y + bob, 1.7, an + 1, an + 2.6); g.stroke();
          torch(q.x + Math.cos(an) * 2.6, q.y + Math.sin(an) * 2.6 + bob, 1, 1.7);
        }
      }
    }
    function drawMan() {
      const x = manDraw.x, y = manDraw.y, tp = M.man.target ? M.posts[M.man.target] : null;
      const an = tp && M.man.phase === 'walk' ? (M.man.an || 0) : (M.man.phase === 'stay' ? M.man.ang + Math.PI / 2 : -Math.PI / 2);
      if (tp && M.man.phase === 'walk') { g.strokeStyle = 'rgba(255,230,170,.35)'; g.lineWidth = 0.5; g.setLineDash([0.8, 1.4]); g.beginPath(); M.man.way.pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); g.setLineDash([]); }
      person(g, x, y, { r: 2.7, a: an, robe: '#4A3A5A', head: '#B07A50', cover: '#2A1E36', edge: '#120E18' });
      // the stick, and in the first scene the tap
      const hit = scene && scene.hit ? Math.max(0, 1 - (now - scene.t - 1) / 0.4) : 0;
      g.strokeStyle = '#8A5A2A'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an - 1.2 - hit * 0.8) * 5.5, y + Math.sin(an - 1.2 - hit * 0.8) * 5.5); g.stroke();
      // two torches before him
      for (const s of [-1, 1]) torch(x + Math.cos(an) * 3.3 + Math.cos(an + Math.PI / 2) * s * 1.8, y + Math.sin(an) * 3.3 + Math.sin(an + Math.PI / 2) * s * 1.8, 1, 1.5);
    }
    function drawPuffs() {
      for (let i = puffs.length - 1; i >= 0; i--) {
        const q = puffs[i], a = (now - q.t) / 1.4; if (a >= 1) { puffs.splice(i, 1); continue; } if (a < 0) continue;
        g.fillStyle = `rgba(190,190,200,${0.6 * (1 - a)})`; g.beginPath(); g.arc(q.x + q.vx * a * 2, q.y + q.vy * a * 2, q.r * (1 + a * 1.5), 0, Math.PI * 2); g.fill();
      }
    }
    function drawSays() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = says.length - 1; i >= 0; i--) {
        const q = says[i], a = (now - q.t) / (q.far ? 2.4 : 1.6); if (a >= 1) { says.splice(i, 1); continue; }
        const P = toS(q.x, q.y), y = P.y - 22 - a * 14;
        g.save(); g.globalAlpha = a < 0.75 ? 1 : (1 - a) / 0.25;
        g.font = `800 ${q.far ? 15 : 14}px "Heebo",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        const w = g.measureText(q.txt).width + 16;
        g.fillStyle = q.far ? 'rgba(40,34,70,.92)' : 'rgba(255,250,235,.95)'; g.strokeStyle = q.far ? '#9A90D0' : '#8A6A3A'; g.lineWidth = 1.5;
        roundRect(g, P.x - w / 2, y - 12, w, 24, 10); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(P.x - 4, y + 12); g.lineTo(P.x, y + 18); g.lineTo(P.x + 4, y + 12); g.fill();
        g.fillStyle = q.far ? '#F0ECFF' : '#3A220C'; g.fillText(q.txt, P.x, y + 1);
        g.restore();
      }
    }
    let needLine = -9;
    /** the patrol lines of the night, outside the wall: a rolled line = still free, a pale ring = already on the ground */
    function drawLeft() {
      const n = M.maxLines, used = M.lines.length, ask = now - needLine < 0.9;
      for (let i = 0; i < n; i++) {
        const x = 99.5 + (i - (n - 1) / 2) * 8, y = 108.2, on = i >= used, k = ask ? 1 + 0.3 * Math.abs(Math.sin((now - needLine) * 9)) : 1;
        g.lineWidth = 1; g.fillStyle = 'rgba(12,10,26,.75)'; g.beginPath(); g.arc(x, y, 3.4 * k, 0, Math.PI * 2); g.fill();
        g.strokeStyle = on ? '#FFD27A' : ask ? '#E0484A' : 'rgba(200,200,225,.45)';
        for (const q of on ? [2.4, 1.1] : [2.4]) { g.beginPath(); g.arc(x, y, q * k, 0, Math.PI * 2); g.stroke(); }
      }
    }
    function dashRed(x0, y0, x1, y1) {
      g.strokeStyle = '#FF4A3A'; g.lineWidth = 2.2; g.lineCap = 'round'; g.setLineDash([2, 1.4]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]);
      g.lineWidth = 1; g.beginPath(); g.moveTo(x1 - 2, y1 - 2); g.lineTo(x1 + 2, y1 + 2); g.moveTo(x1 + 2, y1 - 2); g.lineTo(x1 - 2, y1 + 2); g.stroke();
    }
    function drawDrag() {
      drawLeft();
      if (spring) { const k = (now - spring.t) / 0.28; if (k >= 1) spring = null; else { const q = 1 - k * k; dashRed(spring.x0, spring.y0, spring.x0 + (spring.x1 - spring.x0) * q, spring.y0 + (spring.y1 - spring.y0) * q); } }
      if (drag.moved && drag.no && drag.tip) { const P = M.posts[drag.no]; dashRed(P.x, P.y, drag.tip.x, drag.tip.y); return; }
      if (!drag.moved || !drag.tip) return;
      const w = drag.tip;
      if (drag.line != null) {
        const ln = M.lineOf(drag.line); if (!ln) return;
        const tip = drag.end === 'head' ? ln.posts[0] : ln.posts[ln.posts.length - 1], P = M.posts[tip];
        if (drag.bad) { dashRed(P.x, P.y, w.x, w.y); return; }
        g.strokeStyle = lineCol(ln); g.globalAlpha = 0.7; g.lineWidth = 2.2; g.lineCap = 'round'; g.setLineDash([2, 1.4]);
        g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(w.x, w.y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        g.fillStyle = lineCol(ln); g.beginPath(); g.arc(w.x, w.y, 1.6, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#FFF'; g.lineWidth = 0.4; g.stroke();
      } else if (drag.seg) {
        const ln = M.lineOf(drag.seg.line); if (!ln) return;
        const A = M.posts[ln.posts[drag.seg.seg]], B = M.posts[ln.posts[drag.seg.seg + 1]];
        g.strokeStyle = lineCol(ln); g.globalAlpha = 0.75; g.lineWidth = 2.2; g.lineJoin = 'round'; g.setLineDash([2, 1.4]);
        g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(w.x, w.y); g.lineTo(B.x, B.y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      }
    }

    function begin() { running = true; pz.el.style.display = ''; lastT = performance.now(); }
    function finish(end) {
      if (finish.done) return; finish.done = true;
      cancelAnimationFrame(raf);
      globalThis.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      sh.destroy();
      if (globalThis.__u164) globalThis.__u164.shomrim = null;
      resolve({ end, grade: end === 'quit' ? null : M.grade(), sleeps: M.sleeps, stats: { ...M.stats(), reason: M.reason } });
    }
    globalThis.__u164 = globalThis.__u164 || {};
    globalThis.__u164.shomrim = {
      get M() { return M; }, OFF, start: () => { sh.closeCard(); begin(); },
      toS: (id) => { const p = M.posts[id]; return toS(p.x, p.y); },
      finger: (id) => { const p = M.posts[id], q = toS(p.x, p.y); return fingerFor(q.x, q.y); },
      get running() { return running; }, get ended() { return ended; }, get scene() { return !!scene; },
    };
    raf = requestAnimationFrame(frame);
    startCard();
  });
}

function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

let SHADOW_P = null;
const shadowPath = () => SHADOW_P || (SHADOW_P = (() => {
  const p = new Path2D();
  p.rect(2, 2, 196, 3.5); p.rect(2, 106.5, 196, 3.5); p.rect(2, 2, 3.5, 108); p.rect(194.5, 2, 3.5, 108);
  p.rect(COURT.x0, COURT.y0, COURT.x1 - COURT.x0, COURT.y1 - COURT.y0);
  p.rect(WCOURT.x0, WCOURT.y0, WCOURT.x1 - WCOURT.x0, WCOURT.y1 - WCOURT.y0);
  p.rect(58, 50, 26, 14);
  return p;
})());

/** the Mount by moonlight, painted once per size */
function paintMount(sc, dpr, cw, ch, L) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  const Wd = cw / dpr, Hd = ch / dpr, ox = (Wd - VX * sc) / 2, oy = (Hd - VY * sc) / 2;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#121024'; g.fillRect(0, 0, Wd, Hd);
  g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
  const r = prng(1641);
  // the plaza in moonlight, irregular slabs
  g.fillStyle = '#525872'; g.fillRect(4, 4, 192, 104);
  for (let i = 0; i < 480; i++) { const x = 4 + r() * 192, y = 4 + r() * 104; g.fillStyle = `rgba(${r() < 0.5 ? '200,205,235' : '20,20,40'},${0.05 + r() * 0.07})`; g.fillRect(x, y, Math.min(3 + r() * 6, 196 - x), Math.min(2 + r() * 3.5, 108 - y)); }
  // the wall
  g.fillStyle = '#2E2C40'; g.fillRect(2, 2, 196, 3.5); g.fillRect(2, 106.5, 196, 3.5); g.fillRect(2, 2, 3.5, 108); g.fillRect(194.5, 2, 3.5, 108);
  g.fillStyle = 'rgba(180,190,230,.25)'; g.fillRect(2, 2, 196, 0.6);
  for (const [x, y, v] of [[62, 108, 0], [114, 108, 0], [3.7, 60, 1], [118, 3.7, 0], [196.3, 57, 1]]) { g.fillStyle = '#1A1828'; if (v) g.fillRect(x - 1.8, y - 3.5, 3.6, 7); else g.fillRect(x - 3.5, y - 1.8, 7, 3.6); }
  // the court and the women's court
  g.fillStyle = '#5A5E78'; g.fillRect(COURT.x0, COURT.y0, COURT.x1 - COURT.x0, COURT.y1 - COURT.y0);
  g.fillStyle = '#545872'; g.fillRect(WCOURT.x0, WCOURT.y0, WCOURT.x1 - WCOURT.x0, WCOURT.y1 - WCOURT.y0);
  g.strokeStyle = '#2A2A3E'; g.lineWidth = 1.4; g.strokeRect(COURT.x0, COURT.y0, COURT.x1 - COURT.x0, COURT.y1 - COURT.y0); g.strokeRect(WCOURT.x0, WCOURT.y0, WCOURT.x1 - WCOURT.x0, WCOURT.y1 - WCOURT.y0);
  // the House (moonlit white, gold edge), the altar with its fire that burns all night
  g.fillStyle = '#C8CCE0'; g.fillRect(60, 50, 24, 14); g.fillRect(82, 46.5, 4.5, 21);
  g.strokeStyle = '#9A8A50'; g.lineWidth = 0.4; g.strokeRect(60, 50, 24, 14); g.strokeRect(82, 46.5, 4.5, 21);
  g.fillStyle = '#7E7A88'; g.fillRect(96, 51.5, 11, 11); g.fillRect(99.5, 62.5, 4, 7);
  const fg = g.createRadialGradient(101.5, 57, 0.3, 101.5, 57, 9); fg.addColorStop(0, 'rgba(255,240,170,1)'); fg.addColorStop(0.25, 'rgba(255,140,40,.8)'); fg.addColorStop(1, 'rgba(255,100,20,0)');
  g.fillStyle = fg; g.beginPath(); g.arc(101.5, 57, 9, 0, Math.PI * 2); g.fill();
  // the stairs up to the kohanim's rooms (winter)
  if (L.high) for (const p of POSTS) if (p.stair) {
    const B = POSTS.find((q) => q.id === p.stair), dx = p.x - B.x, dy = p.y - B.y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    g.strokeStyle = 'rgba(200,190,230,.55)'; g.lineWidth = 0.4;
    for (let i = 2; i < l - 2; i += 1.6) { const x = B.x + ux * i, y = B.y + uy * i; g.beginPath(); g.moveTo(x - uy * 1.6, y + ux * 1.6); g.lineTo(x + uy * 1.6, y - ux * 1.6); g.stroke(); }
  }
  return c;
}

/** the hall's card: a ring of torches on the night Mount and one patrol line (no text) */
export function drawCard(cv, w, h) {
  const g = cv.getContext('2d'), dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#1E1A40'); bg.addColorStop(1, '#0E0C1C'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const s = Math.min(w / 120, h / 80); g.translate(w / 2 - 60 * s, h / 2 - 40 * s); g.scale(s, s);
  g.fillStyle = '#4A4E66'; g.fillRect(6, 6, 108, 68); g.strokeStyle = '#2E2C40'; g.lineWidth = 3; g.strokeRect(6, 6, 108, 68);
  g.fillStyle = '#5A5E78'; g.fillRect(34, 24, 52, 32); g.strokeStyle = '#2A2A3E'; g.lineWidth = 1.2; g.strokeRect(34, 24, 52, 32);
  const pts = [[14, 14], [60, 12], [106, 14], [108, 40], [106, 66], [60, 68], [14, 66], [12, 40]];
  g.strokeStyle = '#F2A43A'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); pts.slice(0, 5).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  g.globalCompositeOperation = 'lighter';
  for (const [x, y] of pts) { const gr = g.createRadialGradient(x, y, 0.5, x, y, 10); gr.addColorStop(0, 'rgba(255,190,90,.6)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  for (const [x, y] of pts) { person(g, x, y, { r: 2, a: Math.PI / 2, robe: '#D9D2C0', head: '#B88458' }); g.fillStyle = '#FFB020'; g.beginPath(); g.moveTo(x + 1.5, y - 1); g.quadraticCurveTo(x + 1.2, y - 4, x + 2.2, y - 5.5); g.quadraticCurveTo(x + 3.2, y - 4, x + 2.9, y - 1); g.fill(); }
  person(g, 80, 40, { r: 2.4, a: 0, robe: '#4A3A5A', head: '#B07A50', cover: '#2A1E36' });
}
