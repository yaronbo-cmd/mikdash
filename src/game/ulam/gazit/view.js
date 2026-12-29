/* ── u142 ── gazit/view.js — the screen of "נדבכי גזית" (spec v4 §4.1–4.2; the feel of Block Blast).
 * One canvas over the whole root: the stone courtyard (8×8) centre-left, the tray of three ashlar stones on the right (a column
 * for the right thumb), and between them the goal HUD. A DOM pause button (top-left) opens "המשך" / "יציאה".
 *   playGazit({ root, def, title, sfx, haptic }) → Promise<{ outcome: 'won'|'stuck'|'quit', game }>
 * Drag: the stone floats a finger and a half (LIFT) above the touch; the cells it would take light up gold and the rows/columns
 * it would complete flash beforehand. A drop: a thud, dust and a little shake. A cleared course: a gold wave from edge to edge
 * with a rising sound hook; two at once "נדבך כפול!", three or more "משולש!"; clears on consecutive drops: the streak counter;
 * an empty board: "חצר נקייה!" over the whole screen. Levels 21–25 show the next tray too.
 * root.__gazit exposes the layout and the game for the test robot (read-only use). */
import { SHAPES } from './shapes.js';
import { makeGame, N, EMPTY, STONE, MARKED, ROCK, CRACKED, LOG, endlessBars } from './model.js';
import { gazitArt, lin, rad, GOLD, hueOf } from './art.js';

export const LIFT = 66;
/** (bodkim 22) how high the stone floats over the finger: near the bottom of the screen it comes down to the finger, or a single stone never reached the lowest row */
export const liftAt = (y, H) => LIFT * Math.max(0, Math.min(1, (H - 8 - y) / (LIFT + 14)));
const OLD_GHOST = false;
const OLD_HUD = false;   // ── u142 review round 1 ── the small goal rows are replaced by drawGoal142 (a big number and the three marks)   // ── u142 review round 1 ── the flat gold ghost is replaced by the stone's own art + a gold outline   // a finger and a half above the touch (a finger ≈ 44 dp)
const now = () => (globalThis.performance ? performance.now() : Date.now());
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const FONT = '"Heebo",system-ui,sans-serif', SERIF = '"Frank Ruhl Libre","Heebo",serif';
const CSS = `
.gz-wrap{position:absolute;inset:0;overflow:hidden;background:#1A1430;touch-action:none;-webkit-user-select:none;user-select:none;direction:rtl;font-family:${FONT}}
.gz-cv{position:absolute;left:0;top:0;display:block}
.gz-pause{position:absolute;left:10px;top:10px;width:48px;height:48px;border-radius:50%;border:0;cursor:pointer;
 background:radial-gradient(circle at 35% 30%,#FFF1C4,#E2A93A 60%,#9A6412);box-shadow:0 3px 0 #6E4708,0 6px 14px rgba(0,0,0,.45);
 color:#3A2304;font:900 18px/48px ${FONT};padding:0;touch-action:manipulation;z-index:3}
.gz-ov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(14,8,30,.66);z-index:4;backdrop-filter:blur(3px)}
.gz-ov.on{display:flex}
.gz-card{min-width:260px;padding:20px 26px 22px;border-radius:22px;text-align:center;color:#4A2A08;
 background:linear-gradient(#FFF6E0,#F3DDAE);box-shadow:0 0 0 3px #E2B860,0 14px 40px rgba(0,0,0,.5)}
.gz-card h2{margin:0 0 4px;font:900 26px/1.2 ${SERIF}}
.gz-card p{margin:0 0 12px;font:600 15px/1.4 ${FONT};color:#6A4818}
.gz-btn{display:block;width:100%;min-height:52px;margin-top:10px;border:0;border-radius:16px;cursor:pointer;font:900 19px ${FONT};touch-action:manipulation}
.gz-btn.go{background:linear-gradient(#FFE27A,#F0A81C);color:#3A2200;box-shadow:0 4px 0 #A8640A}
.gz-btn.out{background:linear-gradient(#F3E9DA,#D8C6AA);color:#5A3A12;box-shadow:0 4px 0 #9C8462}
`;

export function playGazit({ root, def, title = '', intro = '', sfx = () => {}, haptic = () => {} }) {
  return new Promise((resolve) => {
    const game = makeGame(def);
    const endless = !!def.endless, showNext = !!def.showNext;
    const hue = new Int8Array(N * N).fill(4);   // the colour of each stone on the board (opening stones: grey)
    const land = new Float64Array(N * N);      // when a stone landed (the drop-in squash)
    const hitAt = new Float64Array(N * N);     // when a rock took a hit
    // ── the DOM
    const wrap = document.createElement('div'); wrap.className = 'gz-wrap';
    const style = document.createElement('style'); style.textContent = CSS; wrap.appendChild(style);
    const cv = document.createElement('canvas'); cv.className = 'gz-cv'; wrap.appendChild(cv);
    const pauseBtn = document.createElement('button'); pauseBtn.className = 'gz-pause'; pauseBtn.textContent = '❚❚'; pauseBtn.setAttribute('aria-label', 'השהיה'); wrap.appendChild(pauseBtn);
    const ov = document.createElement('div'); ov.className = 'gz-ov';
    ov.innerHTML = `<div class="gz-card"><h2>הפסקה</h2><p>${esc(title)}</p><button class="gz-btn go" data-a="go">המשך</button><button class="gz-btn out" data-a="quit">יציאה לאולם</button></div>`;
    wrap.appendChild(ov);
    root.appendChild(wrap);
    const g = cv.getContext('2d');

    let W = 0, H = 0, dpr = 1, cs = 40, bx = 0, by = 0, B = 320, art = null, bg = null;
    let hud = { x: 0, y: 0, w: 0, h: 0 }, slots = [], tcs = 20, nextBox = null;
    let drag = null, paused = false, over = null, alive = true, raf = 0;
    let shake = { t: 0, a: 0 }, streakShown = 0, endlessStamp = 0;
    const fx = [], P = [], banners = [], waves = [], logFly = [], floaters = [];
    let clean = null, finale = null, boardFlash = -1e9;
    const trayAnim = [0, 0, 0];   // when a tray slot was (re)filled → the pop-in

    function layout() {
      const r = root.getBoundingClientRect();
      W = Math.max(320, r.width || innerWidth); H = Math.max(200, r.height || innerHeight);
      dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      const m = Math.max(8, Math.round(H * 0.035));
      const trayW = Math.round(Math.max(112, Math.min(200, W * 0.2)));
      const hudW = Math.round(Math.max(104, Math.min(230, W * 0.2)));
      B = Math.min(H - 2 * m, W - 64 - trayW - hudW - 3 * m);
      cs = Math.floor(B / N); B = cs * N;
      const freeL = W - trayW - hudW - 2 * m;   // the board's area: from the pause column to the HUD
      bx = Math.round(Math.max(66, (freeL - B) / 2 + 30)); by = Math.round((H - B) / 2);
      const tx = W - m - trayW;
      hud = { x: bx + B + m, y: m, w: tx - m - (bx + B + m), h: H - 2 * m };
      const sh = (H - 2 * m - 2 * 8) / 3;
      slots = [0, 1, 2].map((i) => ({ x: tx, y: m + i * (sh + 8), w: trayW, h: sh }));
      tcs = Math.floor(Math.min(cs * 0.62, (trayW - 18) / 5, (sh - 14) / 5));
      nextBox = showNext ? { x: hud.x, y: hud.y + hud.h - 62, w: hud.w, h: 62 } : null;
      art = gazitArt(cs * dpr);
      bg = paintBg();
    }

    function paintBg() {
      const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
      const q = c.getContext('2d'); q.scale(dpr, dpr);
      // dusk over the mountain: tekhelet above, warm stone light below
      q.fillStyle = lin(q, 0, 0, 0, H, [[0, '#2B2456'], [0.55, '#4A3352'], [1, '#7A4A2E']]); q.fillRect(0, 0, W, H);
      q.fillStyle = rad(q, bx + B / 2, by + B / 2, B * 0.2, Math.max(W, H) * 0.8, [[0, 'rgba(255,200,120,0.28)'], [1, 'rgba(255,200,120,0)']]); q.fillRect(0, 0, W, H);
      // courses of a wall behind, faint
      q.strokeStyle = 'rgba(255,230,190,0.06)'; q.lineWidth = 2;
      for (let y = 18, k = 0; y < H; y += 34, k++) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); for (let x = (k % 2) * 40; x < W; x += 80) { q.beginPath(); q.moveTo(x, y); q.lineTo(x, y + 34); q.stroke(); } }
      // the board's frame: a raised kerb of gold-brown stone
      const f = Math.max(6, cs * 0.22);
      q.shadowColor = 'rgba(0,0,0,0.55)'; q.shadowBlur = 22; q.shadowOffsetY = 8;
      q.fillStyle = lin(q, bx - f, by - f, bx + B + f, by + B + f, [[0, '#E8C27A'], [0.5, '#A8743A'], [1, '#6A4420']]);
      q.beginPath(); q.roundRect(bx - f, by - f, B + 2 * f, B + 2 * f, f * 1.2); q.fill();
      q.shadowColor = 'transparent';
      q.strokeStyle = 'rgba(255,240,200,0.6)'; q.lineWidth = 1.5; q.beginPath(); q.roundRect(bx - f + 2, by - f + 2, B + 2 * f - 4, B + 2 * f - 4, f); q.stroke();
      for (let r = 0; r < N; r++) for (let c2 = 0; c2 < N; c2++) q.drawImage(art.slab((r * 3 + c2 * 5 + r * c2) % 4), bx + c2 * cs, by + r * cs, cs, cs);
      q.fillStyle = lin(q, 0, by, 0, by + B, [[0, 'rgba(0,0,0,0.25)'], [0.1, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.12)']]); q.fillRect(bx, by, B, B);
      // the tray: three recessed ashlar beds
      for (const s of slots) {
        q.fillStyle = 'rgba(20,10,30,0.35)'; q.beginPath(); q.roundRect(s.x, s.y, s.w, s.h, 18); q.fill();
        q.strokeStyle = 'rgba(255,220,160,0.25)'; q.lineWidth = 2; q.beginPath(); q.roundRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2, 17); q.stroke();
      }
      return c;
    }

    // ── geometry helpers
    const shapeOf = (slot) => SHAPES[game.tray[slot]];
    function dropCell(d) {
      const sh = shapeOf(d.slot);
      const left = d.x - (sh.w * cs) / 2, top = d.y - liftAt(d.y, H) - (sh.h * cs) / 2;
      return { r: Math.round((top - by) / cs), c: Math.round((left - bx) / cs) };
    }

    // ── particles
    function puff(x, y, n, col, sp = 1, up = 0.4, life = 600, size = 4) {
      for (let k = 0; k < n; k++) {
        const a = Math.random() * Math.PI * 2, v = (0.4 + Math.random()) * sp;
        P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, t0: now(), life: life * (0.6 + Math.random() * 0.6), col, size: size * (0.6 + Math.random() * 0.8), g: 0.004 });
      }
    }
    function sparks(x, y, n) { for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, v = 0.15 + Math.random() * 0.35; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.12, t0: now(), life: 500 + Math.random() * 400, col: Math.random() < 0.5 ? '#FFE27A' : '#FFF8D8', size: 1.5 + Math.random() * 2.5, g: 0.0006, spark: true }); } }
    function banner(text, opt = {}) { banners.push({ text, t0: now(), dur: opt.dur || 1100, size: opt.size || 34, col: opt.col || GOLD, y: opt.y ?? (by + B * 0.42), sub: opt.sub }); }

    // ── the move
    function onDrop(slot, r, c) {
      const si = game.tray[slot];
      const ev = game.place(slot, r, c);
      if (!ev) return false;
      const t = now();
      for (const i of ev.placed) { hue[i] = hueOf(SHAPES[si].key); land[i] = t; }
      for (const i of ev.placed) puff(bx + (i % N + 0.5) * cs, by + (((i / N) | 0) + 0.9) * cs, 3, 'rgba(214,190,150,0.8)', 0.08, 0.02, 520, cs * 0.12);
      sfx('gazit-drop'); haptic(18);
      shake = { t, a: 2.5 };
      if (ev.lines) clearFx(ev, t);
      floaters.push({ text: '+' + ev.points, x: bx + (c + SHAPES[si].w / 2) * cs, y: by + r * cs, t0: t });
      if (ev.combo >= 2) {
        banner(ev.combo === 2 ? 'נדבך כפול!' : 'משולש!', { size: ev.combo === 2 ? 44 : 52, sub: `×${ev.combo}`, dur: 1500 + 300 * ev.combo });
        sfx('gazit-combo'); haptic(40); shake = { t, a: 7 };
      }
      if (ev.streak >= 2 && ev.lines) { streakShown = t; if (!ev.combo) banner(`רצף ×${ev.streak}`, { size: 28, y: by + B * 0.6, dur: 900, col: [[0, '#FFFFFF'], [1, '#9FD8FF']] }); }
      if (ev.clean) { clean = { t0: t + 350 }; setTimeout(() => { sfx('gazit-clean'); haptic(70); }, 350); }
      if (endless) {
        const b = endlessBars(game.target), L = game.lines;
        const lv = L >= b.perfect ? 3 : L >= b.good ? 2 : L >= b.ok ? 1 : 0;
        if (lv > endlessStamp) { endlessStamp = lv; banner(['', 'רגיל הושג', 'טוב הושג', 'מושלם הושג!'][lv], { size: 26, y: by + B * 0.25, dur: 1300, col: lv === 3 ? GOLD : [[0, '#FFFFFF'], [1, '#CFE6FF']] }); sfx('gazit-stamp'); }
      }
      if (ev.newTray) { const tt = now() + (ev.lines ? 420 : 120); trayAnim.fill(tt); setTimeout(() => sfx('gazit-tray'), tt - now()); }
      if (ev.won || ev.stuck) {
        const wait = (ev.lines ? 700 : 250) + (ev.clean ? 1500 : 0);
        setTimeout(() => startFinale(ev.won ? 'won' : 'stuck'), wait);
      }
      return true;
    }
    function clearFx(ev, t) {
      // ── u142 review round 1 ── a multi-course clear: the gold wave runs the full length of each cleared course ONE AFTER ANOTHER
      // (GAP apart), each with its own rising sound (clear1, clear2, clear3 …), a short haptic and a jolt; the stones of a course go as
      // its own wave passes them; at the end a gold flash over the board and a bigger shake
      const multi = ev.rows.length + ev.cols.length >= 2, GAP = multi ? 300 : 0;
      const order = [...ev.rows.map((r) => ({ row: r })), ...ev.cols.map((c) => ({ col: c }))];
      const rowK = new Map(), colK = new Map();
      order.forEach((o, k) => { if (o.row != null) rowK.set(o.row, k); else colK.set(o.col, k); });
      const rowSet = new Set(ev.rows), colSet = new Set(ev.cols), STEP = 38;
      const delayOf = (i) => { const r = (i / N) | 0, c = i % N; let d = 1e9; if (rowSet.has(r)) d = Math.min(d, rowK.get(r) * GAP + (N - 1 - c) * STEP); if (colSet.has(c)) d = Math.min(d, colK.get(c) * GAP + r * STEP); return d === 1e9 ? 0 : d; };
      order.forEach((o, k) => {
        waves.push({ ...o, t0: t + k * GAP, k });
        if (multi) setTimeout(() => { if (!alive) return; sfx('gazit-clear' + Math.min(4, k + 1)); haptic(22 + 8 * k); shake = { t: now(), a: 3 + 2 * k }; }, k * GAP);
      });
      if (multi) setTimeout(() => { if (!alive) return; boardFlash = now(); shake = { t: now(), a: 9 + 2 * order.length }; haptic(50); sfx('gazit-combo'); }, order.length * GAP + 120);
      const st = game.state();
      for (const i of ev.gone) {
        const k0 = st.kind[i];
        if (k0 !== EMPTY) continue;
        const d = delayOf(i);
        fx.push({ i, t0: t + d, hue: hue[i] });
        setTimeout(() => sparks(bx + (i % N + 0.5) * cs, by + (((i / N) | 0) + 0.5) * cs, 4), d);
      }
      // rocks that took a hit but stand: chips and a jolt
      for (let i = 0; i < N * N; i++) if (st.kind[i] === CRACKED && (rowSet.has((i / N) | 0) || colSet.has(i % N))) {
        hitAt[i] = t + delayOf(i); setTimeout(() => { puff(bx + (i % N + 0.5) * cs, by + (((i / N) | 0) + 0.5) * cs, 7, '#8E8576', 0.25, 0.15, 700, cs * 0.09); sfx('gazit-crack'); haptic(25); }, delayOf(i));
      }
      for (const id of ev.logsOut) { const L = st.logs[id]; logFly.push({ r: L.r, c: L.c, t0: t + 200 }); setTimeout(() => sfx('gazit-log'), 200); }
      if (!multi) { for (let k = 0; k < ev.lines; k++) setTimeout(() => sfx('gazit-clear' + Math.min(4, k + 1)), k * 110); haptic(30 + 10 * ev.lines); shake = { t, a: 4 + 2 * ev.lines }; }   // one course: the rising sound at once
    }

    function startFinale(kind) {
      if (over) return;
      over = kind;
      finale = { kind, t0: now() };
      if (kind === 'won') { sfx('gazit-win'); haptic(60); for (let k = 0; k < 40; k++) setTimeout(() => sparks(bx + Math.random() * B, by + Math.random() * B, 5), k * 25); }
      else { sfx('gazit-stuck'); haptic(80); shake = { t: now(), a: 6 }; }
      setTimeout(finish, 2100);
    }
    function finish() {
      if (!alive) return;
      const out = over === 'won' ? 'won' : over === 'stuck' ? 'stuck' : 'quit';
      cleanup(); resolve({ outcome: out, game });
    }
    function cleanup() {
      alive = false; cancelAnimationFrame(raf);
      removeEventListener('resize', onResize);
      try { root.removeChild(wrap); } catch (e) { /* already gone */ }
      if (root.__gazit) delete root.__gazit;
    }

    // ── input
    function onDown(e) {
      if (paused || over || drag) return;
      const p = pt(e);
      if (finale) return;
      const s = slots.findIndex((q) => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h);
      if (s < 0 || game.used[s]) return;
      if (!game.canUse(s)) { trayAnim[s] = -now(); sfx('gazit-no'); haptic(10); return; }
      drag = { slot: s, x: p.x, y: p.y, t0: now(), id: e.pointerId, ok: false };
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* synthetic */ }
      sfx('gazit-pick'); haptic(8);
      e.preventDefault();
    }
    function onMove(e) { if (!drag || e.pointerId !== drag.id) return; const p = pt(e); drag.x = p.x; drag.y = p.y; e.preventDefault(); }
    function onUp(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const p = pt(e); drag.x = p.x; drag.y = p.y;
      const d = drag; drag = null;
      const { r, c } = dropCell(d);
      if (!game.fits(d.slot, r, c) || !onDrop(d.slot, r, c)) { backs.push({ slot: d.slot, x: d.x, y: d.y - liftAt(d.y, H), t0: now() }); sfx('gazit-back'); }
    }
    const backs = [];
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.id) { backs.push({ slot: drag.slot, x: drag.x, y: drag.y - liftAt(drag.y, H), t0: now() }); drag = null; } });
    pauseBtn.addEventListener('click', () => { if (over) return; paused = true; ov.classList.add('on'); sfx('gazit-pause'); });
    ov.addEventListener('click', (e) => {
      const a = e.target && e.target.getAttribute && e.target.getAttribute('data-a');
      if (a === 'go') { paused = false; ov.classList.remove('on'); }
      if (a === 'quit') { over = 'quit'; cleanup(); resolve({ outcome: 'quit', game }); }
    });
    wrap.addEventListener('click', () => { if (finale && now() - finale.t0 > 500) finish(); });
    const onResize = () => { if (alive) layout(); };
    addEventListener('resize', onResize);

    // ── drawing
    function drawShape(sh, x, y, s, h, alpha = 1) {
      g.globalAlpha = alpha;
      const sp = art.stone(h);
      for (const [r, c] of sh.cells) g.drawImage(sp, x + c * s, y + r * s, s, s);
      g.globalAlpha = 1;
    }
    function drawBoard(t) {
      const st = game.state(), kind = st.kind;
      // the drag preview: target cells and lines that will complete
      let pv = null;
      ghostEdge = null;
      if (drag) { const { r, c } = dropCell(drag); pv = game.preview(drag.slot, r, c); drag.ok = pv.ok; drag.r = r; drag.c = c; }
      if (pv && pv.ok) {
        const pulse = 0.55 + 0.45 * Math.sin(t / 90);
        g.save();
        for (const y of pv.rows) { g.fillStyle = `rgba(255,214,90,${0.22 + 0.25 * pulse})`; g.fillRect(bx, by + y * cs, B, cs); }
        for (const x of pv.cols) { g.fillStyle = `rgba(255,214,90,${0.22 + 0.25 * pulse})`; g.fillRect(bx + x * cs, by, cs, B); }
        g.restore();
      }
      for (let i = 0; i < N * N; i++) {
        const k = kind[i]; if (!k || k === LOG) continue;
        const r = (i / N) | 0, c = i % N; let x = bx + c * cs, y = by + r * cs, s = cs;
        const lt = t - land[i];
        if (lt < 160) { const q = 1 - ease(lt / 160); s = cs * (1 + 0.12 * q); x -= (s - cs) / 2; y -= (s - cs) / 2 + q * 4; }
        const ht = t - hitAt[i];
        if (ht > 0 && ht < 300) { x += Math.sin(ht / 18) * 3 * (1 - ht / 300); }
        const sp = k === STONE ? art.stone(hue[i]) : k === MARKED ? art.marked() : k === ROCK ? art.rock(false) : art.rock(true);
        g.drawImage(sp, x, y, s, s);
        if (k === MARKED) { g.save(); g.globalAlpha = 0.25 + 0.2 * Math.sin(t / 300 + i); g.strokeStyle = '#FFE27A'; g.lineWidth = 2; g.strokeRect(x + 2, y + 2, s - 4, s - 4); g.restore(); }
        if (over === 'stuck') { g.fillStyle = `rgba(30,20,40,${Math.min(0.45, (t - finale.t0) / 1200)})`; g.fillRect(x, y, s, s); }
      }
      for (const L of st.logs) if (L.alive) g.drawImage(art.log(), bx + L.c * cs, by + L.r * cs, cs * 3, cs);
      // logs flying out
      for (let k = logFly.length - 1; k >= 0; k--) {
        const f = logFly[k], q = (t - f.t0) / 900; if (q > 1) { logFly.splice(k, 1); continue; } if (q < 0) { g.drawImage(art.log(), bx + f.c * cs, by + f.r * cs, cs * 3, cs); continue; }
        g.save(); g.globalAlpha = 1 - q; g.translate(bx + (f.c + 1.5) * cs, by + (f.r + 0.5) * cs - ease(q) * cs * 2.2); g.rotate(q * 0.5); g.scale(1 + q * 0.3, 1 + q * 0.3);
        g.drawImage(art.log(), -1.5 * cs, -0.5 * cs, cs * 3, cs); g.restore();
      }
      // the cells the stone will take: gold
      if (pv && pv.ok && OLD_GHOST) {
        g.save(); g.globalAlpha = 0.85;
        for (const [r, c] of pv.cells) { g.drawImage(art.ghost(), bx + c * cs, by + r * cs, cs, cs); }
        g.strokeStyle = '#FFE680'; g.lineWidth = 2.5; g.shadowColor = '#FFD040'; g.shadowBlur = 12;
        for (const [r, c] of pv.cells) { g.strokeRect(bx + c * cs + 2, by + r * cs + 2, cs - 4, cs - 4); }
        g.restore();
      }
      if (pv && pv.ok) {
        const sh = shapeOf(drag.slot);
        // ── u142 review round 1 ── the ghost: the stone's own art at ~55% exactly where it will land, with one gold outline around
        // the whole shape (an illegal place shows none)
        if (sh) {
          g.save(); g.globalAlpha = 0.55;
          const sp = art.stone(hueOf(sh.key));
          for (const [r, c] of pv.cells) g.drawImage(sp, bx + c * cs, by + r * cs, cs, cs);
          g.restore();
          const inS = new Set(pv.cells.map(([r, c]) => r * N + c)), has = (r, c) => r >= 0 && c >= 0 && r < N && c < N && inS.has(r * N + c);
          const edge = new Path2D();
          for (const [r, c] of pv.cells) {
            const x0 = bx + c * cs, y0 = by + r * cs, x1 = x0 + cs, y1 = y0 + cs;
            if (!has(r - 1, c)) { edge.moveTo(x0, y0); edge.lineTo(x1, y0); }
            if (!has(r + 1, c)) { edge.moveTo(x0, y1); edge.lineTo(x1, y1); }
            if (!has(r, c - 1)) { edge.moveTo(x0, y0); edge.lineTo(x0, y1); }
            if (!has(r, c + 1)) { edge.moveTo(x1, y0); edge.lineTo(x1, y1); }
          }
          ghostEdge = edge;
          g.save(); g.lineCap = 'round';
          g.strokeStyle = 'rgba(58,30,4,0.8)'; g.lineWidth = Math.max(4, cs * 0.12); g.stroke(edge);
          g.strokeStyle = '#FFE27A'; g.shadowColor = '#FFC830'; g.shadowBlur = 12; g.lineWidth = Math.max(2.5, cs * 0.07); g.stroke(edge);
          g.restore();
        }
        if (sh && (pv.rows.length || pv.cols.length)) {
          // ── u142 review round 1 ── every course this placement completes: a pulsing gold band along its whole length (over the
          // stones), with bright rails and a glow
          const pz = 0.5 + 0.5 * Math.sin(t / 110);
          g.save(); g.globalCompositeOperation = 'lighter';
          const band = (x, y, w, h, horiz) => {
            g.fillStyle = horiz ? lin(g, 0, y, 0, y + h, [[0, 'rgba(255,214,90,0.0)'], [0.5, `rgba(255,226,120,${0.25 + 0.25 * pz})`], [1, 'rgba(255,214,90,0.0)']]) : lin(g, x, 0, x + w, 0, [[0, 'rgba(255,214,90,0.0)'], [0.5, `rgba(255,226,120,${0.25 + 0.25 * pz})`], [1, 'rgba(255,214,90,0.0)']]);
            g.fillRect(x, y, w, h);
          };
          for (const y of pv.rows) band(bx, by + y * cs, B, cs, true);
          for (const x of pv.cols) band(bx + x * cs, by, cs, B, false);
          g.restore();
          g.save(); g.strokeStyle = `rgba(255,236,150,${0.7 + 0.3 * pz})`; g.shadowColor = '#FFC830'; g.shadowBlur = 10 + 8 * pz; g.lineWidth = 3;
          for (const y of pv.rows) { g.beginPath(); g.roundRect(bx + 1.5, by + y * cs + 1.5, B - 3, cs - 3, 6); g.stroke(); }
          for (const x of pv.cols) { g.beginPath(); g.roundRect(bx + x * cs + 1.5, by + 1.5, cs - 3, B - 3, 6); g.stroke(); }
          g.restore();
          // the stones of the courses that will complete flash beforehand
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 + 0.4 * Math.sin(t / 70);
          g.fillStyle = '#FFD860';
          for (const y of pv.rows) for (let x = 0; x < N; x++) if (kind[y * N + x]) g.fillRect(bx + x * cs + 3, by + y * cs + 3, cs - 6, cs - 6);
          for (const x of pv.cols) for (let y = 0; y < N; y++) if (kind[y * N + x]) g.fillRect(bx + x * cs + 3, by + y * cs + 3, cs - 6, cs - 6);
          g.restore();
        }
      }
      g.save(); g.beginPath(); g.rect(bx - cs * 0.3, by - cs * 0.3, B + cs * 0.6, B + cs * 0.6); g.clip();
      // cleared stones: turn gold, swell and go
      for (let k = fx.length - 1; k >= 0; k--) {
        const f = fx[k], q = (t - f.t0) / 380;
        if (q > 1) { fx.splice(k, 1); continue; }
        const r = (f.i / N) | 0, c = f.i % N, cx = bx + (c + 0.5) * cs, cy = by + (r + 0.5) * cs;
        const s = cs * (q < 0 ? 1 : 1 + 0.35 * ease(q));
        g.save(); g.globalAlpha = q < 0 ? 1 : 1 - ease(q);
        g.drawImage(art.stone(f.hue), cx - s / 2, cy - s / 2, s, s);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = q < 0 ? 0.25 : 0.9 * (1 - q);
        g.fillStyle = rad(g, cx, cy, 0, s * 0.7, [[0, '#FFF6C0'], [1, 'rgba(255,190,40,0)']]); g.fillRect(cx - s, cy - s, 2 * s, 2 * s);
        g.restore();
      }
      // the gold wave along each cleared course (from the right edge, or from the top)
      for (let k = waves.length - 1; k >= 0; k--) {
        const w = waves[k], q = (t - w.t0) / 560; if (q > 1) { waves.splice(k, 1); continue; }
        if (q < 0) continue;   // ── u142 review round 1 ── a later course waits its turn
        g.save(); g.beginPath(); g.rect(bx, by, B, B); g.clip(); g.globalCompositeOperation = 'lighter';
        // the course itself glows while its wave runs (strongest at the start)
        g.globalAlpha = 0.55 * (1 - q); g.fillStyle = '#FFD860';
        if (w.row != null) g.fillRect(bx, by + w.row * cs, B, cs); else g.fillRect(bx + w.col * cs, by, cs, B);
        g.globalAlpha = 1;
        if (w.row != null) { const x = bx + B - ease(q) * (B + cs * 2), y = by + w.row * cs; g.fillStyle = lin(g, x, 0, x + cs * 2.2, 0, [[0, 'rgba(255,230,120,0)'], [0.3, 'rgba(255,235,150,0.95)'], [1, 'rgba(255,200,60,0)']]); g.fillRect(x, y - 3, cs * 2.2, cs + 6); }
        else { const y = by - cs * 2 + ease(q) * (B + cs * 2), x = bx + w.col * cs; g.fillStyle = lin(g, 0, y, 0, y + cs * 2.2, [[0, 'rgba(255,200,60,0)'], [0.7, 'rgba(255,235,150,0.95)'], [1, 'rgba(255,230,120,0)']]); g.fillRect(x - 3, y, cs + 6, cs * 2.2); }
        g.restore();
      }
      // ── u142 review round 1 ── the gold flash over the board at the end of a multi-course clear
      const fq = (t - boardFlash) / 420;
      if (fq >= 0 && fq < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (1 - fq); g.fillStyle = rad(g, bx + B / 2, by + B / 2, 0, B * 0.75, [[0, '#FFF6C0'], [1, 'rgba(255,190,40,0)']]); g.fillRect(bx, by, B, B); g.restore(); }
      g.restore();
    }
    function chip(x, y, w, h, fill) { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, Math.min(12, h / 2)); g.fill(); }
    function text(s, x, y, size, col = '#FFF6E0', weight = 800, align = 'right', font = FONT, dir = 'rtl') {
      g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.direction = dir;
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillText(s, x, y + 1.5); g.fillStyle = col; g.fillText(s, x, y);
    }
    function bar(x, y, w, h, frac, ticks = []) {
      chip(x, y, w, h, 'rgba(0,0,0,0.35)');
      const fw = Math.max(0, Math.min(1, frac)) * w;
      if (fw > 1) { g.fillStyle = lin(g, x + w, 0, x + w - fw, 0, GOLD); g.beginPath(); g.roundRect(x + w - fw, y, fw, h, h / 2); g.fill(); }   // fills from the right (RTL)
      for (const tk of ticks) { const tx = x + w - tk * w; g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(tx - 1, y - 2, 2, h + 4); }
    }
    function goalRows() {
      const st = game.state(), go = game.goal, rows = [];
      if (endless) return rows;
      if (go.lines != null) rows.push({ icon: 'line', label: 'נדבכים', v: Math.min(st.lines, go.lines), of: go.lines });
      if (go.combo != null) rows.push({ icon: 'combo', label: 'בקומבו', v: Math.min(st.comboLines, go.combo), of: go.combo });
      if (go.marked) rows.push({ icon: 'mark', label: 'מסומנות', v: st.start.marked - st.left.marked, of: st.start.marked });
      if (go.rocks) rows.push({ icon: 'rock', label: 'סלעים', v: st.start.rocks - st.left.rocks, of: st.start.rocks });
      if (go.logs) rows.push({ icon: 'log', label: 'קורות', v: st.start.logs - st.left.logs, of: st.start.logs });
      return rows;
    }
    function icon(kind, x, y, s) {
      if (kind === 'mark') g.drawImage(art.marked(), x, y, s, s);
      else if (kind === 'rock') g.drawImage(art.rock(false), x, y, s, s);
      else if (kind === 'log') g.drawImage(art.log(), x - s * 0.05, y + s * 0.25, s * 1.25, s * 0.5);
      else if (kind === 'combo') { g.drawImage(art.stone(2), x, y, s * 0.6, s * 0.6); g.drawImage(art.stone(0), x + s * 0.4, y + s * 0.4, s * 0.6, s * 0.6); }
      else for (let k = 0; k < 3; k++) g.drawImage(art.stone(0), x + k * s * 0.34, y + s * 0.3, s * 0.36, s * 0.36);
    }
    // ── u142 review round 1 ── the goal is the side panel's centre: a big "1 / 3" and a thick bar; the other goals compact under it;
    // then the stones against T and ONE thick bar of three marks רגיל / טוב / מושלם that light as they are earned (and go dim when lost)
    function drawGoal142(t, y, rows, st) {
      const X = hud.x + hud.w, w = hud.w, x0 = hud.x;
      const main = rows[0];
      if (main) {
        const done = main.v >= main.of, bn = Math.round(Math.max(26, Math.min(46, w * 0.24))), ch = 10 + 16 + bn + 6 + 14 + 10;
        chip(x0, y, w, ch, done ? 'rgba(255,214,90,0.30)' : 'rgba(10,6,24,0.55)');
        g.save(); g.strokeStyle = done ? 'rgba(255,226,120,0.9)' : 'rgba(255,220,160,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x0 + 0.75, y + 0.75, w - 1.5, ch - 1.5, 12); g.stroke(); g.restore();
        const is = 18;
        icon(main.icon, X - is - 8, y + 8, is);
        text(main.label, X - is - 14, y + 17, w < 140 ? 13 : 14.5, '#F8E6C2', 800);
        text('היעד', x0 + 8, y + 17, 11, '#D8C8B0', 700, 'left');
        const pop = 1 + 0.15 * Math.max(0, 1 - (t - (goalBump || -1e9)) / 260);
        g.save(); g.translate(x0 + w / 2, y + 26 + bn / 2); g.scale(pop, pop);
        g.font = `900 ${bn}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr';
        const s1 = `${main.v} / ${main.of}`;
        g.lineWidth = Math.max(4, bn * 0.14); g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(s1, 0, 0);
        g.fillStyle = done ? lin(g, 0, -bn / 2, 0, bn / 2, GOLD) : '#FFFFFF'; g.fillText(s1, 0, 0);
        g.restore();
        if (main.v !== lastMainV) { if (lastMainV != null && main.v > lastMainV) goalBump = t; lastMainV = main.v; }
        const by2 = y + 26 + bn + 6;
        bar(x0 + 8, by2, w - 16, 14, main.v / main.of);
        g.save(); g.strokeStyle = 'rgba(255,240,200,0.5)'; g.lineWidth = 1; g.beginPath(); g.roundRect(x0 + 8, by2, w - 16, 14, 7); g.stroke(); g.restore();
        y += ch + 6;
      }
      for (const r of rows.slice(1)) {
        const done = r.v >= r.of, h = 28;
        chip(x0, y, w, h, done ? 'rgba(255,214,90,0.28)' : 'rgba(10,6,24,0.45)');
        icon(r.icon, X - 22, y + 5, 16);
        text(r.label, X - 27, y + 11, 12, '#F8E6C2', 700);
        text(`${r.v} / ${r.of}`, x0 + 8, y + 11, 14, done ? '#FFE27A' : '#FFFFFF', 900, 'left', FONT, 'ltr');
        bar(x0 + 8, y + 20, w - 16, 5, r.v / r.of);
        y += h + 4;
      }
      // the stones against T, and the three marks
      const within = st.stones <= game.T, goalDone = rows.every((r) => r.v >= r.of);
      const combo = st.combos > 0 || st.cleans > 0;
      const ch2 = 74;
      chip(x0, y, w, ch2, 'rgba(10,6,24,0.55)');
      text('אבנים', X - 8, y + 13, 13, '#F8E6C2', 800);
      text(`${st.stones} / ${game.T}`, x0 + 8, y + 14, 17, within ? '#FFFFFF' : '#C9B9A8', 900, 'left', FONT, 'ltr');
      // the stones bar: the gold fills toward T; past T it turns grey
      const sb = y + 25;
      chip(x0 + 8, sb, w - 16, 8, 'rgba(0,0,0,0.35)');
      const fr = Math.min(1, st.stones / game.T), fw = fr * (w - 16);
      if (fw > 1) { g.fillStyle = within ? lin(g, x0 + w - 8, 0, x0 + w - 8 - fw, 0, GOLD) : '#8E8576'; g.beginPath(); g.roundRect(x0 + w - 8 - fw, sb, fw, 8, 4); g.fill(); }
      // the three marks, one thick segmented bar
      const my = y + 40, mh = 24, segW = (w - 16) / 3;
      const marks = [
        ['רגיל', goalDone ? 'on' : 'wait', '#D9DEE6'],
        ['טוב', !within ? 'lost' : goalDone ? 'on' : 'wait', '#FFD45A'],
        ['מושלם', !within ? 'lost' : goalDone && combo ? 'on' : combo ? 'half' : 'wait', '#FFF1A8'],
      ];
      marks.forEach(([lab, stt, col], k) => {
        const sx = X - 8 - segW * (k + 1);   // RTL: רגיל on the right
        const r0 = k === 2 ? [mh / 2, 0, 0, mh / 2] : k === 0 ? [0, mh / 2, mh / 2, 0] : 0;
        g.save();
        g.beginPath(); g.roundRect(sx + 1, my, segW - 2, mh, r0);
        if (stt === 'on') { g.fillStyle = lin(g, 0, my, 0, my + mh, k === 0 ? [[0, '#FFFFFF'], [1, '#AEB8C6']] : GOLD); g.shadowColor = '#FFD040'; g.shadowBlur = 8; }
        else if (stt === 'half') g.fillStyle = 'rgba(255,214,90,0.35)';
        else if (stt === 'lost') g.fillStyle = 'rgba(40,30,30,0.6)';
        else g.fillStyle = 'rgba(255,255,255,0.10)';
        g.fill(); g.shadowBlur = 0;
        g.strokeStyle = stt === 'lost' ? 'rgba(160,140,130,0.4)' : 'rgba(255,236,190,0.55)'; g.lineWidth = 1.2; g.stroke();
        g.restore();
        const fs = segW < 40 ? 10.5 : 12;
        text(lab, sx + segW / 2, my + mh / 2, fs, stt === 'on' ? '#3A2200' : stt === 'lost' ? '#8E8576' : col, 900, 'center');
        if (stt === 'lost') { g.save(); g.strokeStyle = 'rgba(200,180,170,0.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx + 6, my + mh / 2); g.lineTo(sx + segW - 6, my + mh / 2); g.stroke(); g.restore(); }
      });
      return y + ch2 + 6;
    }
    let goalBump = null, lastMainV = null, ghostEdge = null;
    function drawHud(t) {
      const st = game.state(), X = hud.x + hud.w, w = hud.w;
      let y = hud.y + 4;
      const big = Math.max(15, Math.min(22, w * 0.12));
      text(title, X, y + big / 2 + 2, big, '#FFE7A8', 900, 'right', SERIF); y += big + 12;
      const rows = goalRows();
      const rh = Math.max(40, Math.min(54, (hud.h - (showNext ? 70 : 0) - 150) / Math.max(1, rows.length)));
      if (!endless && !OLD_HUD) y = drawGoal142(t, y, rows, st);
      else for (const r of rows) {
        const done = r.v >= r.of;
        chip(hud.x, y, w, rh - 6, done ? 'rgba(255,214,90,0.28)' : 'rgba(10,6,24,0.45)');
        const is = Math.min(20, rh * 0.42), l1 = y + (rh - 6) * 0.34, fs = w < 140 ? 12 : 13.5;
        icon(r.icon, X - is - 8, l1 - is / 2, is);
        text(r.label, X - is - 13, l1, fs, '#F8E6C2', 700);
        text(`${r.v}/${r.of}`, hud.x + 8, l1, fs + 2.5, done ? '#FFE27A' : '#FFFFFF', 900, 'left', FONT, 'ltr');
        bar(hud.x + 8, y + (rh - 6) * 0.7, w - 16, 7, r.v / r.of);
        y += rh;
      }
      if (endless && !OLD_HUD) {
        // ── u142 review round 1 ── endless: the lines against the day's target big in the middle, a thick bar with the three marks
        const b = endlessBars(game.target), L = st.lines, bn = Math.round(Math.max(26, Math.min(44, w * 0.22))), h2 = 22 + bn + 8 + 16 + 22;
        chip(hud.x, y, w, h2, L >= b.good ? 'rgba(255,214,90,0.28)' : 'rgba(10,6,24,0.55)');
        text('יעד היום', X - 8, y + 13, 13.5, '#F8E6C2', 800);
        text(`${game.target} נדבכים`, hud.x + 8, y + 13, 12, '#D8C8B0', 700, 'left');
        g.save(); g.font = `900 ${bn}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr';
        const s1 = `${L} / ${game.target}`; g.lineWidth = Math.max(4, bn * 0.14); g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(s1, hud.x + w / 2, y + 22 + bn / 2);
        g.fillStyle = L >= b.good ? lin(g, 0, y + 22, 0, y + 22 + bn, GOLD) : '#FFFFFF'; g.fillText(s1, hud.x + w / 2, y + 22 + bn / 2); g.restore();
        const by3 = y + 22 + bn + 8;
        bar(hud.x + 8, by3, w - 16, 16, L / b.perfect, [b.ok / b.perfect, b.good / b.perfect]);
        const lab = (s2, f, on) => text(s2, Math.max(hud.x + 22, Math.min(X - 22, hud.x + 8 + (w - 16) * (1 - f))), by3 + 28, 11, on ? '#FFE27A' : '#E8DCC8', 900, 'center');
        lab('רגיל', b.ok / b.perfect, L >= b.ok); lab('טוב', b.good / b.perfect, L >= b.good); lab('מושלם', 1, L >= b.perfect);
        y += h2 + 6;
      } else if (endless) {
        const b = endlessBars(game.target), L = st.lines, h2 = 74;
        chip(hud.x, y, w, h2, 'rgba(10,6,24,0.45)');
        text('יעד היום', X - 8, y + 14, 13, '#F8E6C2', 700);
        text(`${L}`, hud.x + 8, y + 16, 24, L >= b.good ? '#FFE27A' : '#FFFFFF', 900, 'left');
        text(`מתוך ${game.target} נדבכים`, X - 8, y + 34, 12, '#D8C8B0', 600);
        bar(hud.x + 8, y + 50, w - 16, 9, L / b.perfect, [b.ok / b.perfect, b.good / b.perfect]);
        g.font = `700 10px ${FONT}`;
        text('רגיל', hud.x + 8 + (w - 16) * (1 - b.ok / b.perfect), y + 66, 10, '#E8DCC8', 700, 'center');
        text('טוב', hud.x + 8 + (w - 16) * (1 - b.good / b.perfect), y + 66, 10, '#E8DCC8', 700, 'center');
        text('מושלם', hud.x + 14, y + 66, 10, '#FFE27A', 700, 'left');
        y += h2 + 6;
      } else if (OLD_HUD) {
        // the stones against the budget T
        const within = st.stones <= game.T, h2 = 46;
        chip(hud.x, y, w, h2, 'rgba(10,6,24,0.45)');
        text('אבנים', X - 8, y + 14, 13, '#F8E6C2', 700);
        text(`${st.stones}`, hud.x + 8, y + 16, 19, within ? '#FFFFFF' : '#C9B9A8', 900, 'left');
        text(within ? `טוב עד ${game.T}` : `עברת ${game.T}`, X - 8, y + 33, 11.5, within ? '#FFE27A' : '#C9B9A8', 700);
        y += h2 + 6;
      }
      // score and streak
      text(`ניקוד ${st.score}`, X - 4, y + 10, 14, '#FFF1D0', 800); y += 24;
      if (st.streak >= 2) {
        const p = 1 + 0.12 * Math.max(0, 1 - (t - streakShown) / 300);
        g.save(); g.translate(X - 40, y + 12); g.scale(p, p);
        chip(-38, -13, 76, 26, lin(g, -38, 0, 38, 0, [[0, '#FF8A3D'], [1, '#FFD04A']]));
        text(`רצף ×${st.streak}`, 32, 0, 14, '#3A1A00', 900);
        g.restore();
      }
      // the three results of this game (§2.4), at the foot of the HUD when there is room
      const foot = showNext && nextBox ? nextBox.y - 6 : hud.y + hud.h, lh = 18, legH = 3 * lh + 12;
      if (foot - legH >= y + 34) {
        const ly = foot - legH;
        chip(hud.x, ly, w, legH, 'rgba(10,6,24,0.32)');
        const b = endless ? endlessBars(game.target) : null;
        const L3 = endless
          ? [['רגיל', `${b.ok} נדבכים`, '#D9DEE6'], ['טוב', `${b.good} נדבכים`, '#FFD45A'], ['מושלם', `${b.perfect} נדבכים`, '#FFF1A8']]
          : [['רגיל', 'היעד', '#D9DEE6'], ['טוב', `עד ${game.T} אבנים`, '#FFD45A'], ['מושלם', w < 170 ? 'טוב + קומבו' : `עד ${game.T} + קומבו`, '#FFF1A8']];
        const fs = w < 140 ? 11 : 12.5;
        L3.forEach(([a, bb, col], k) => {
          const yy = ly + 6 + lh * (k + 0.5);
          g.fillStyle = col; g.beginPath(); g.arc(X - 12, yy, 4.5, 0, Math.PI * 2); g.fill();
          text(a, X - 21, yy, fs, col, 900);
          text(bb, hud.x + 8, yy, fs, '#EDE2CF', 600, 'left');
        });
      }
      if (showNext && nextBox) {
        const nb = nextBox, raw = game.nextRaw();
        chip(nb.x, nb.y, nb.w, nb.h, 'rgba(10,6,24,0.45)');
        text('המגש הבא', nb.x + nb.w - 8, nb.y + 11, 11.5, '#F8E6C2', 700);
        const s = Math.max(5, Math.min(9, Math.floor((nb.w - 24) / 3 / 5))), cw = (nb.w - 12) / 3;
        raw.forEach((si, k) => { const sh = SHAPES[si]; const cx = nb.x + nb.w - 6 - cw * (k + 0.5); drawShape(sh, cx - (sh.w * s) / 2, nb.y + 22 + (36 - sh.h * s) / 2, s, hueOf(sh.key), 0.85); });
      }
    }
    function drawTray(t) {
      for (let s = 0; s < 3; s++) {
        const q = slots[s];
        if (game.used[s] || (drag && drag.slot === s)) continue;
        if (backs.some((b) => b.slot === s)) continue;
        const sh = shapeOf(s), ok = game.canUse(s);
        let sc = 1, dx = 0;
        const ta = trayAnim[s];
        if (ta > 0 && t < ta) continue;
        if (ta > 0 && t - ta < 260) sc = 0.4 + 0.6 * ease((t - ta) / 260) + 0.08 * Math.sin(((t - ta) / 260) * Math.PI);
        if (ta < 0 && t + ta < 320) dx = Math.sin((t + ta) / 25) * 6 * (1 - (t + ta) / 320);
        const s2 = tcs * sc, cx = q.x + q.w / 2 + dx, cy = q.y + q.h / 2;
        drawShape(sh, cx - (sh.w * s2) / 2, cy - (sh.h * s2) / 2, s2, hueOf(sh.key), ok || over ? 1 : 0.35);
      }
      // stones flying back to the tray
      for (let k = backs.length - 1; k >= 0; k--) {
        const b = backs[k], q = (t - b.t0) / 220; if (q > 1) { backs.splice(k, 1); continue; }
        const sh = shapeOf(b.slot), sl = slots[b.slot], e = ease(q);
        const s = cs + (tcs - cs) * e, x = b.x + (sl.x + sl.w / 2 - b.x) * e, y = b.y + (sl.y + sl.h / 2 - b.y) * e;
        drawShape(sh, x - (sh.w * s) / 2, y - (sh.h * s) / 2, s, hueOf(sh.key));
      }
      if (drag) {
        const sh = shapeOf(drag.slot), grow = ease((t - drag.t0) / 120), s = tcs + (cs - tcs) * grow;
        const x = drag.x - (sh.w * s) / 2, y = drag.y - liftAt(drag.y, H) * grow - (sh.h * s) / 2;
        g.save(); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 18; g.shadowOffsetY = 12;
        drawShape(sh, x, y, s, hueOf(sh.key), drag.ok ? 0.62 : 1);   // ── u142 review round 1 ── see-through over a legal place, so the ghost shows
        g.restore();
      }
    }
    function drawFx(t) {
      for (let k = P.length - 1; k >= 0; k--) {
        const p = P[k], a = (t - p.t0) / p.life; if (a >= 1) { P.splice(k, 1); continue; }
        const dt = t - p.t0, x = p.x + p.vx * dt, y = p.y + p.vy * dt + p.g * dt * dt;
        g.globalAlpha = 1 - a; g.fillStyle = p.col;
        if (p.spark) { g.globalCompositeOperation = 'lighter'; g.beginPath(); g.arc(x, y, p.size, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'source-over'; }
        else { g.beginPath(); g.arc(x, y, p.size * (1 + a), 0, Math.PI * 2); g.fill(); }
      }
      g.globalAlpha = 1;
      for (let k = floaters.length - 1; k >= 0; k--) { const f = floaters[k], q = (t - f.t0) / 800; if (q > 1) { floaters.splice(k, 1); continue; } g.globalAlpha = 1 - q; text(f.text, f.x, Math.max(by + 10, f.y - 10 - q * 30), 16, '#FFF3C0', 900, 'center', FONT, 'ltr'); g.globalAlpha = 1; }
      for (let k = banners.length - 1; k >= 0; k--) {
        const b = banners[k], q = (t - b.t0) / b.dur; if (q > 1) { banners.splice(k, 1); continue; }
        const pop = q < 0.18 ? 0.5 + 0.7 * ease(q / 0.18) : q > 0.8 ? 1 - (q - 0.8) * 1.5 : 1 + 0.03 * Math.sin(q * 20);
        g.save(); g.translate(bx + B / 2, b.y); g.scale(pop, pop); g.globalAlpha = q > 0.8 ? 1 - (q - 0.8) * 5 : 1;
        g.font = `900 ${b.size}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        const fit = Math.min(1, (B * 0.94) / Math.max(1, g.measureText(b.text).width)); g.scale(fit, fit);
        g.lineWidth = Math.max(4, b.size * 0.16); g.strokeStyle = '#3A1E04'; g.lineJoin = 'round'; g.strokeText(b.text, 0, 0);
        g.fillStyle = lin(g, 0, -b.size / 2, 0, b.size / 2, b.col); g.fillText(b.text, 0, 0);
        if (b.sub) { g.font = `900 ${b.size * 0.5}px ${FONT}`; g.lineWidth = 4; g.strokeText(b.sub, 0, b.size * 0.75); g.fillStyle = '#FFF'; g.fillText(b.sub, 0, b.size * 0.75); }
        g.restore();
      }
      if (clean) {
        const q = (t - clean.t0) / 1500;
        if (q > 1) clean = null;
        else if (q >= 0) {
          g.save(); g.globalAlpha = q < 0.15 ? q / 0.15 : q > 0.8 ? (1 - q) * 5 : 1;
          g.fillStyle = 'rgba(20,10,40,0.55)'; g.fillRect(0, 0, W, H);
          g.translate(W / 2, H / 2); g.rotate(t / 1500);
          for (let k = 0; k < 14; k++) { g.rotate((Math.PI * 2) / 14); g.fillStyle = 'rgba(255,220,120,0.18)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(W, H), -40); g.lineTo(Math.max(W, H), 40); g.closePath(); g.fill(); }
          g.restore(); g.save(); g.globalAlpha = q < 0.15 ? q / 0.15 : q > 0.8 ? (1 - q) * 5 : 1;
          const sz = Math.min(W * 0.12, H * 0.2) * (q < 0.2 ? 0.6 + 2 * q : 1);
          g.font = `900 ${sz}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
          g.lineWidth = sz * 0.14; g.strokeStyle = '#3A1E04'; g.lineJoin = 'round'; g.strokeText('חצר נקייה!', W / 2, H / 2);
          g.fillStyle = lin(g, 0, H / 2 - sz / 2, 0, H / 2 + sz / 2, GOLD); g.fillText('חצר נקייה!', W / 2, H / 2);
          g.restore();
          if (Math.random() < 0.5) sparks(Math.random() * W, Math.random() * H, 3);
        }
      }
      if (finale) {
        const q = Math.min(1, (t - finale.t0) / 400), won = finale.kind === 'won';
        g.save(); g.globalAlpha = q * 0.55; g.fillStyle = won ? 'rgba(60,30,0,1)' : 'rgba(16,10,34,1)'; g.fillRect(0, 0, W, H); g.restore();
        const sz = Math.min(W * 0.075, H * 0.14) * (0.7 + 0.3 * ease(q));
        let msg, sub;
        if (endless) { msg = 'נגמר המקום'; sub = `${game.lines} נדבכים · יעד היום ${game.target}`; }
        else if (won) { msg = 'היעד הושג!'; sub = `${game.stones} אבנים`; }
        else { msg = 'אין מקום לאבן'; sub = 'נסו שוב: זה בחינם'; }
        g.save(); g.globalAlpha = q;
        g.font = `900 ${sz}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        g.lineWidth = sz * 0.14; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(msg, W / 2, H * 0.45);
        g.fillStyle = won || endless ? lin(g, 0, H * 0.45 - sz / 2, 0, H * 0.45 + sz / 2, GOLD) : '#E8E0F4'; g.fillText(msg, W / 2, H * 0.45);
        g.font = `800 ${Math.max(15, sz * 0.38)}px ${FONT}`; g.lineWidth = 4; g.strokeText(sub, W / 2, H * 0.45 + sz * 0.85); g.fillStyle = '#FFF6E0'; g.fillText(sub, W / 2, H * 0.45 + sz * 0.85);
        g.restore();
      }
    }
    function frame() {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const t = now();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.drawImage(bg, 0, 0, W, H);
      const sa = shake.a * Math.max(0, 1 - (t - shake.t) / 260);
      g.save();
      if (sa > 0.05) g.translate((Math.random() - 0.5) * sa, (Math.random() - 0.5) * sa);
      drawBoard(t);
      g.restore();
      drawHud(t);
      drawTray(t);
      // ── u142 review round 1 ── the landing outline once more over the held stone: where it lands is always readable
      if (drag && drag.ok && ghostEdge) { g.save(); g.lineCap = 'round'; g.globalAlpha = 0.9; g.strokeStyle = '#FFE27A'; g.shadowColor = '#FFC830'; g.shadowBlur = 10; g.lineWidth = Math.max(2.5, cs * 0.07); g.stroke(ghostEdge); g.restore(); }
      drawFx(t);
    }
    layout();
    trayAnim.fill(now() + 150);
    if (intro) banner(intro, { size: Math.max(18, Math.min(26, cs * 0.55)), dur: 2200, y: by + B * 0.5, col: [[0, '#FFFFFF'], [1, '#FFE7A8']] });
    raf = requestAnimationFrame(frame);
    if (game.status === 'stuck') setTimeout(() => startFinale('stuck'), 400);
    // the robot's window into the screen (positions in CSS px relative to the root)
    root.__gazit = {
      game, LIFT,
      layout: () => ({ W, H, bx, by, cs, B, slots: slots.map((s) => ({ ...s })), hud: { ...hud } }),
      /** where to press for a tray slot, and where to let go so that the slot's stone lands with its top-left at (r, c) */
      grab: (slot) => ({ x: slots[slot].x + slots[slot].w / 2, y: slots[slot].y + slots[slot].h / 2 }),
      dropAt: (slot, r, c) => { const sh = shapeOf(slot), t = by + r * cs + (sh.h * cs) / 2; let y = t + LIFT; for (let k = 0; k < 40; k++) y += (t - (y - liftAt(y, H))) * 0.5; return { x: bx + c * cs + (sh.w * cs) / 2, y }; },
      get over() { return over; },
    };
  });
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
