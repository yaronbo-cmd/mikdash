/* ── u164 ── shearim/view.js — "שערי עולי הרגל": the screen. Top-down Temple Mount, Mini Motorways' look:
 *  · the Mount drawn once (ground + buildings layers): the outer wall with its gates (the two closed ones with shut doors), the court
 *    with the altar and the House, the women's court with its four corner chambers (a closed chamber has its roof on; an open one
 *    shows what is brought there: jars of oil, a woodpile, the nazirites' cauldron, the lepers' basin and birds).
 *  · THE MATERIAL IS THE INTERFACE: the rope pieces left are the coils stacked outside the eastern wall; the hour is the walls'
 *    shadows turning and the light warming; a lane's direction is the faint crowd always walking on it (to the right); a group's
 *    destination is what it carries; a group that waits is closed in by a ring of people, person by person; a jam is the crowd
 *    knotted at the narrow gate. No meters, no labels, no arrows, no timer.
 *  · touch: drag from a gate or a lane's end to pull rope (the rope's end is drawn above the finger); a tap on a stretch rolls it
 *    back into a coil; the pause button freezes the day — drawing goes on while paused.
 *  · window.__u164.shearim: the model and the screen positions (robots).
 */
import { makeShearim, W as WW, H as WH, DT, COURT, WCOURT, BLOCK, GATES, NARROW, ekey, CFG, ITEM_DEST } from './model.js';
import { levelOf } from './levels.js';
import { shell, el, GRADE_HE, prng, person } from '../hayei.js';

const VX = 214, VY = 112;   // the view: the Mount (200) + the coils' strip outside the eastern wall
const ROBES = ['#F6F0DE', '#BFD9F2', '#E9C9A0', '#D98E6C', '#E8E2B0', '#C9E0C0', '#F2C6C0'];
const SKIN = ['#C98E62', '#B07448', '#DDA77A', '#9A6440'];

export function playShearim({ root, level = 1, sfx, haptic, best = null }) {
  return new Promise((resolve) => {
    const L = levelOf(level);
    const sh = shell({ root, cls: 'shr', sfx, haptic });
    const { box, cv, S, H } = sh;
    const g = cv.getContext('2d');
    let M = makeShearim({ level: L });
    let W = 0, Hh = 0, dpr = 1, sc = 3, ox = 0, oy = 0, ground = null, build = null;
    const resize = () => {
      const r = box.getBoundingClientRect();
      W = Math.max(1, r.width); Hh = Math.max(1, r.height); dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
      sc = Math.min(W / VX, Hh / VY); ox = (W - VX * sc) / 2; oy = (Hh - VY * sc) / 2;
      ground = paintGround(sc, dpr, cv.width, cv.height); build = paintBuild(sc, dpr, cv.width, cv.height, L.gates);
    };
    const onResize = () => resize();
    globalThis.addEventListener('resize', onResize);
    resize();
    const toS = (x, y) => ({ x: ox + x * sc, y: oy + y * sc });
    const toW = (x, y) => ({ x: (x - ox) / sc, y: (y - oy) / sc });

    // ── the run's state on screen ──
    let running = false, paused = false, ended = false, acc = 0, lastT = 0, raf = 0, now = 0;
    const piles = { court: 0, oil: 0, nazir: 0, wood: 0, leper: 0 };
    const bubbles = [], flies = [], glows = [];
    let spiralUntil = -1, dayFlash = -1, opened = {};
    const OFF = 30;   // px: the rope's end is drawn this much above the finger (less at the screen's bottom edge, so the south gates are reached)
    const offAt = (y) => Math.max(0, Math.min(OFF, Hh - 2 - y));
    /** the finger's place that puts the rope's end on (x, y) (the robots) */
    const fingerFor = (x, y) => (y + OFF <= Hh - 2 - OFF ? { x, y: y + OFF } : { x, y: Math.min(Hh - 1, (y + Hh - 2) / 2) });

    // ── input: drag = pull rope; tap on a stretch = roll it back ──
    const drag = { id: null, path: [], sx: 0, sy: 0, x: 0, y: 0, moved: false, t0: 0, tip: null };
    const nodeAt = (wx, wy, r) => { let best = null, bd = r * r; for (const n of Object.values(M.nodes)) { if ((n.kind === 'gate' && !n.entry) || (n.kind === 'dest' && !M.active().includes(n.dest))) continue; const d = (n.x - wx) ** 2 + (n.y - wy) ** 2; if (d < bd) { bd = d; best = n.id; } } return best; };
    const usedNode = (id) => { for (const k of M.built) { const [a, b] = k.split('|'); if (a === id || b === id) return true; } return false; };
    const edgeAt = (wx, wy, r) => {
      let best = null, bd = r;
      for (const k of M.built) {
        const [a, b] = k.split('|'), A = M.nodes[a], B = M.nodes[b];
        const dx = B.x - A.x, dy = B.y - A.y, l2 = dx * dx + dy * dy, t = Math.max(0.15, Math.min(0.85, ((wx - A.x) * dx + (wy - A.y) * dy) / l2));
        const d = Math.hypot(A.x + dx * t - wx, A.y + dy * t - wy);
        if (d < bd) { bd = d; best = [a, b]; }
      }
      return best;
    };
    const snapR = () => Math.max(6, 22 / sc);
    function onDown(e) {
      if (ended || !running || (M.phase !== 'play' && M.phase !== 'place')) return;
      const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (M.phase === 'place') { placeAt(x, y); return; }
      if (drag.id != null) return;
      drag.id = e.pointerId; drag.sx = x; drag.sy = y; drag.x = x; drag.y = y; drag.moved = false; drag.t0 = now; drag.path = []; drag.tip = null; drag.over = null; drag.bad = false;
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* fine */ }
    }
    function onMove(e) {
      if (e.pointerId !== drag.id) return;
      const r = box.getBoundingClientRect(); drag.x = e.clientX - r.left; drag.y = e.clientY - r.top;
      if (!drag.moved && Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 10) {
        drag.moved = true;
        // the drag starts at the point under the finger (a gate, a chamber, or a lane's point)
        const w0 = toW(drag.sx, drag.sy), n0 = nodeAt(w0.x, w0.y, snapR() * 1.4);
        if (n0) { drag.path = [n0]; S('rope'); H(6); }
      }
      if (!drag.moved) return;
      // a quick finger skips over points between two reports: every place on its way is looked at
      const w = toW(drag.x, drag.y - offAt(drag.y)), w0 = drag.tip || w, k = Math.min(40, Math.max(1, Math.ceil(Math.hypot(w.x - w0.x, w.y - w0.y) / 5)));
      drag.tip = w;
      for (let i = 1; i <= k; i++) pull({ x: w0.x + ((w.x - w0.x) * i) / k, y: w0.y + ((w.y - w0.y) * i) / k });
    }
    function pull(w) {
      if (!drag.path.length) { const n0 = nodeAt(w.x, w.y, snapR()); if (n0) { drag.path = [n0]; S('rope'); } return; }
      const n = nodeAt(w.x, w.y, snapR());
      if (!n) { drag.over = null; return; }
      if (n === drag.over) return;
      drag.over = n;
      if (n === drag.path[drag.path.length - 1]) { drag.bad = false; return; }
      // a chamber is an end and not a way through: its rope stays, and the pull goes on from the point before it
      if (drag.path.length > 1 && M.nodes[drag.path[drag.path.length - 1]].kind === 'dest') { drag.path.pop(); if (n === drag.path[drag.path.length - 1]) return; }
      const last = drag.path[drag.path.length - 1];
      if (drag.path.length > 1 && n === drag.path[drag.path.length - 2]) {   // back over the last point: roll that stretch back
        if (M.cut(last, n)) { S('pop'); drag.path.pop(); }
        return;
      }
      const way = M.canLink(last, n) ? [n] : M.bridge(last, n);
      drag.bad = !way;
      if (!way) return;
      for (const q of way) {
        const at = drag.path[drag.path.length - 1], res = M.link(at, q);
        if (res === 'ok') { S('place'); H(8); coilFly(at, q); drag.path.push(q); }
        else if (res === 'have') drag.path.push(q);
        else { drag.bad = true; drag.over = null; if (res === 'empty') emptyShake(); return; }
      }
    }
    function onUp(e) {
      if (e.pointerId !== drag.id) return;
      if (!drag.moved && now - drag.t0 < 0.5) {
        const w = toW(drag.sx, drag.sy), ed = edgeAt(w.x, w.y, Math.max(4, 16 / sc));
        if (ed && M.cut(ed[0], ed[1])) { S('pop'); H(10); rollBack(ed); }
      }
      drag.id = null; drag.path = []; drag.tip = null; drag.moved = false; drag.over = null; drag.bad = false;
    }
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
    let shakeT = -9;
    const emptyShake = () => { if (now - shakeT > 0.6) { shakeT = now; S('stuck'); H(20); } };
    const coilPos = (i) => ({ x: 202 + (i % 2) * 7, y: 104 - Math.floor(i / 2) * 4.3 });
    function coilFly(a, b) { const c = coilPos(M.ropes), A = M.nodes[a], B = M.nodes[b]; flies.push({ x0: c.x, y0: c.y, x1: (A.x + B.x) / 2, y1: (A.y + B.y) / 2, t: now, back: false }); }
    function rollBack([a, b]) { const c = coilPos(M.ropes - 1), A = M.nodes[a], B = M.nodes[b]; flies.push({ x1: c.x, y1: c.y, x0: (A.x + B.x) / 2, y0: (A.y + B.y) / 2, t: now, back: true }); }
    function placeAt(x, y) {
      const w = toW(x, y); let best = null, bd = Math.max(9, 34 / sc);
      for (const id of M.placeable()) { const n = M.nodes[id], d = Math.hypot(n.x - w.x, n.y - w.y); if (d < bd) { bd = d; best = id; } }
      if (best && M.place(best)) { sh.banner(null); S('build'); H(25); const p = toS(M.nodes[best].x, M.nodes[best].y); sh.burst(p.x, p.y, { n: 26 }); }
    }

    // ── the pause: the day stops, the map stays live ──
    const pz = sh.pauseUI({
      onPause: () => { paused = true; }, onResume: () => { paused = false; lastT = performance.now(); },
      onFinish: () => { paused = false; M.finish(); }, onQuit: () => finish('quit'), finishLabel: 'סיים',
    });
    pz.el.style.display = 'none';
    const onVis = () => { if (document.hidden && running && !paused && !ended && M.phase === 'play') pz.open(); };
    document.addEventListener('visibilitychange', onVis);

    // ── the cards ──
    const goalsHtml = () => `<div class="hy-goals">${['ok', 'good', 'perfect'].map((k) => `<div class="${k}">${GRADE_HE[k]}<b>${M.goals[k]}</b></div>`).join('')}</div>`;
    function startCard() {
      sh.card(`<h2>שערי עולי הרגל · ${L.title}</h2><p>${L.intro}</p>
        <p><b>הכלל:</b> כל הנכנסים להר הבית נכנסים דרך ימין ומקיפים. חבל שהולך נגד הזרם — הקהל דוחף בחזרה.</p>
        <p>כמה עולים צריכים להגיע:</p>${goalsHtml()}
        <p class="src">משנה, מידות ב, ב · גוררים מהשער אל היעד · נגיעה בחבל מחזירה אותו לסליל</p>`,
      [['חזרה', 'sec', () => finish('quit')], ['פותחים את השערים!', 'cta', () => { sh.closeCard(); S('m3start'); begin(); }]], { wide: true });
    }
    const UP_ART = {
      ropes: `<svg viewBox="0 0 64 48"><g fill="none" stroke="#8A5A22" stroke-width="3.2"><ellipse cx="20" cy="30" rx="12" ry="8"/><ellipse cx="20" cy="30" rx="7" ry="4.5"/><ellipse cx="44" cy="30" rx="12" ry="8"/><ellipse cx="44" cy="30" rx="7" ry="4.5"/><ellipse cx="32" cy="18" rx="12" ry="8"/><ellipse cx="32" cy="18" rx="7" ry="4.5"/></g></svg>`,
      wide: `<svg viewBox="0 0 64 48"><g fill="#E8D6AE" stroke="#8A6A3A" stroke-width="1.6"><rect x="6" y="34" width="52" height="8" rx="2"/><rect x="10" y="25" width="44" height="8" rx="2"/><rect x="14" y="16" width="36" height="8" rx="2"/><rect x="18" y="7" width="28" height="8" rx="2"/></g></svg>`,
      levite: `<svg viewBox="0 0 64 48"><circle cx="32" cy="12" r="7" fill="#C98E62"/><path d="M20 46 C20 28 44 28 44 46 Z" fill="#F6F2E8" stroke="#8A7A5A" stroke-width="1.5"/><path d="M22 36 H42" stroke="#2F6FB5" stroke-width="3"/><path d="M48 6 L46 46" stroke="#7A4E22" stroke-width="3" stroke-linecap="round"/></svg>`,
    };
    const UP_HE = { ropes: ['עוד 5 חבלים', 'רשת ארוכה יותר'], wide: ['מדרגות רחבות', 'שער צר אחד נעשה כפול'], levite: ['לוי בצומת', 'מעביר זרם אחד בכל פעם'] };
    function dayCard(e) {
      const bd = best && best.day ? Math.max(best.day, 0) : 0, rec = e.up > bd && bd > 0;
      sh.card(`<h2>יום ${e.day + 1} נגמר</h2><p>עלו היום <b>${e.up}</b>${rec ? '<span class="hy-rec">שיא!</span>' : ''}</p><p>בחרו אחד:</p>`, [], {
        picks: e.options.map((k) => ({ id: k, html: `${UP_ART[k]}<span>${UP_HE[k][0]}</span><small>${UP_HE[k][1]}</small>`, fn: () => { sh.closeCard(); M.choose(k); if (M.phase === 'place') sh.banner('גע בשער צר אחד'); } })),
      });
    }
    function endCard() {
      const gr = M.grade(), st = M.stats(), bestDay = Math.max(...st.upDay);
      const prevDay = best && best.day ? best.day : 0, rec = bestDay > prevDay && prevDay > 0;
      const head = M.reason === 'rings' ? '<h2>היום נגמר מוקדם</h2><p>שלוש קבוצות נשארו בחוץ. נסו לפרוש את החבלים אחרת — בחינם.</p>' : M.reason === 'stop' ? '<h2>סיימתם</h2>' : `<h2>${L.days.length > 1 ? 'הרגל נגמר' : 'היום נגמר'}</h2>`;
      sh.card(`${head}<p>עלו להר</p><div class="hy-big">${M.up}</div><span class="hy-gr ${gr}">${GRADE_HE[gr]}</span>
        <p>שיא ליום אחד: <b>${bestDay}</b>${rec ? '<span class="hy-rec">שיא חדש!</span>' : ''}${st.meetings ? ` · ניחומי אבלים: <b>${st.meetings}</b>` : ''}</p>${goalsHtml()}`,
      gr === 'fail' ? [['יציאה', 'sec', () => finish('done')], ['שוב', 'cta', () => restart()]] : [['שוב', 'sec', () => restart()], ['המשך', 'cta', () => finish('done')]]);
    }

    // ── events ──
    function onEvents() {
      for (const e of M.drain()) {
        if (e.k === 'up') {
          const n = M.nodes[e.at], p = toS(n.x, n.y);
          if (e.kind === 'p') { piles[ITEM_DEST[e.item]]++; sh.burst(p.x, p.y, { n: 10, v: 90, r: 2.2 }); S('chime'); H(8); }
        } else if (e.k === 'bow') { bubbles.push({ x: e.x, y: e.y, t: now }); S('soft'); }
        else if (e.k === 'ring') { S('stuck'); H(40); const p = toS(e.x, e.y); sh.burst(p.x, p.y, { n: 12, cols: ['#8A8070', '#5A5048', '#C8B8A0'], v: 70 }); }
        else if (e.k === 'jam') { S('thud'); H(14); }
        else if (e.k === 'spiral') { spiralUntil = now + 3.4; sh.ribbon('עומדים צפופים ומשתחווים רווחים'); S('m3cascade'); S('fanfare'); H([30, 30, 60]); for (const k of M.built) glows.push({ k, t: now }); }
        else if (e.k === 'dayEnd') { S('win3'); setTimeout(() => { if (!ended) dayCard(e); }, 500); }
        else if (e.k === 'day') { dayFlash = now; opened[e.dest] = now; S('fanfare'); sh.ribbon(`יום ${e.day + 1} — נפתחה ${DEST_SHORT[e.dest] || ''}`); }
        else if (e.k === 'come') { if (e.kind === 'm') S('soft'); }
        else if (e.k === 'over') { onOver(); }
      }
    }
    const DEST_SHORT = { court: 'העזרה', oil: 'לשכת השמנים', nazir: 'לשכת הנזירים', wood: 'לשכת העצים', leper: 'לשכת המצורעים' };
    async function onOver() {
      if (ended) return;
      ended = true; pz.close(); pz.el.style.display = 'none'; sh.banner(null);
      const gr = M.grade();
      if (gr === 'perfect' && M.reason === 'done') await sh.celebrate('מושלם!', `עלו ${M.up} — כל ההר זורם ימינה`);
      else if (M.reason === 'rings') { S('m3fail'); await new Promise((r) => setTimeout(r, 900)); }
      endCard();
    }
    function restart() {
      sh.closeCard(); M = makeShearim({ level: L }); ended = false; paused = false;
      for (const k of Object.keys(piles)) piles[k] = 0; bubbles.length = 0; flies.length = 0; glows.length = 0; opened = {};
      pz.el.style.display = ''; lastT = performance.now(); S('m3start');
    }

    // ── the frame ──
    function frame(t) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, Math.max(0, (t - lastT) / 1000)); lastT = t;
      now += dt;
      if (running && !paused && !ended) {
        const speed = +globalThis.__U164_SPEED || 1;
        acc += dt * speed; let n = 0;
        while (acc >= DT && n < 40 * speed) { M.step(); acc -= DT; n++; if (M.phase !== 'play') break; }
        if (M.phase !== 'play') acc = 0;
        if (acc > DT * 6) acc = 0;
        onEvents();
      }
      draw();
      sh.fxFrame(dt);
    }

    // ── drawing ──
    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#2A2016'; g.fillRect(0, 0, cv.width, cv.height);
      g.drawImage(ground, 0, 0);
      g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
      const f = Math.min(1, M.t / M.L.dayT);
      // the hour: the walls' shadows turn from west (morning) to east (evening)
      const ang = Math.PI * (1 - f), sx = Math.cos(ang) * 2.6, sy = 1.2 + Math.sin(ang) * 0.6;
      g.save(); g.translate(sx, sy); g.fillStyle = 'rgba(40,24,8,.22)'; g.fill(shadowPath()); g.restore();
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(build, 0, 0);
      g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
      drawLanes();
      drawChambers();
      drawUpgrades();
      drawRingMarks();
      drawGroups();
      drawBubbles();
      drawCoils();
      drawDrag();
      if (M.phase === 'place') drawPlaceable();
      // the light of the hour over everything (morning rose, noon clear, evening amber)
      g.setTransform(1, 0, 0, 1, 0, 0);
      const tint = f < 0.25 ? `rgba(255,170,190,${0.16 * (1 - f / 0.25)})` : f > 0.7 ? `rgba(255,140,40,${0.22 * (f - 0.7) / 0.3})` : null;
      if (tint) { g.fillStyle = tint; g.fillRect(0, 0, cv.width, cv.height); }
      if (spiralUntil > now) { g.fillStyle = `rgba(255,230,140,${0.12 * Math.sin(Math.PI * (spiralUntil - now) / 3.4)})`; g.fillRect(0, 0, cv.width, cv.height); }
    }
    function laneStroke(w, col, dash) {
      g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash);
      g.beginPath();
      for (const k of M.built) { const [a, b] = k.split('|'), A = M.nodes[a], B = M.nodes[b]; g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); }
      g.stroke(); g.setLineDash([]);
    }
    function drawLanes() {
      if (!M.built.size) return;
      laneStroke(6.6, 'rgba(50,30,10,.35)');
      laneStroke(6, '#8A5A22');
      laneStroke(6, '#C08A44', [1.1, 0.9]);   // the rope's twist on the lane's two edges
      laneStroke(4.4, '#F3E6C6');
      // the stream on every turned stretch: the Mount's own crowd walking to the right (the lane's direction, read from people)
      for (const k of M.built) {
        const [a, b] = k.split('|'), dir = M.streamOf(a, b); if (!dir) continue;
        const A = M.nodes[dir[0]], B = M.nodes[dir[1]], len = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / len, uy = (B.y - A.y) / len;
        const ag = Math.atan2(uy, ux);
        for (let i = 0; i < 2; i++) {
          const q = ((now * 4 / len) + i / 2 + (k.length % 7) / 7) % 1;
          const px = A.x + (B.x - A.x) * q - uy * 1.1 * (i ? 1 : -1), py = A.y + (B.y - A.y) * q + ux * 1.1 * (i ? 1 : -1);
          g.globalAlpha = 0.5 * Math.sin(Math.PI * q);
          person(g, px, py, { r: 0.7, a: ag, robe: '#D8CCB0', head: '#A87C58', edge: 'rgba(60,40,20,.3)' });
        }
        g.globalAlpha = 1;
      }
      if (spiralUntil > now) {
        g.save(); g.globalAlpha = 0.85 * Math.min(1, (spiralUntil - now) / 1.2);
        g.strokeStyle = '#FFE070'; g.lineWidth = 1.2; g.setLineDash([2, 3]); g.lineDashOffset = -now * 14; g.lineCap = 'round';
        g.beginPath(); for (const k of M.built) { const [a, b] = k.split('|'), d = M.streamOf(a, b) || [a, b], A = M.nodes[d[0]], B = M.nodes[d[1]]; g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); } g.stroke();
        g.restore();
      }
      // stakes where a lane bends or ends
      const deg = {};
      for (const k of M.built) for (const id of k.split('|')) deg[id] = (deg[id] || 0) + 1;
      for (const [id, d] of Object.entries(deg)) {
        const n = M.nodes[id]; if (n.kind === 'gate' || n.kind === 'dest' || M.nar[id]) continue;
        if (d === 2) continue;
        g.fillStyle = '#6A421A'; g.beginPath(); g.arc(n.x, n.y, 0.9, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#C89A5A'; g.beginPath(); g.arc(n.x - 0.25, n.y - 0.25, 0.4, 0, Math.PI * 2); g.fill();
      }
    }
    function drawCoils() {
      for (let i = 0; i < Math.min(M.ropes, 46); i++) { const c = coilPos(i); coil(g, c.x, c.y, 1); }
      for (let i = flies.length - 1; i >= 0; i--) {
        const q = flies[i], a = (now - q.t) / 0.35; if (a >= 1) { flies.splice(i, 1); continue; }
        const e = a * a * (3 - 2 * a), x = q.x0 + (q.x1 - q.x0) * e, y = q.y0 + (q.y1 - q.y0) * e - Math.sin(Math.PI * a) * 8;
        coil(g, x, y, q.back ? 0.6 + 0.4 * a : 1 - 0.5 * a);
      }
      if (now - shakeT < 0.5) {   // no rope left: the empty spot under the stack shakes
        const c = coilPos(0), k = Math.sin(now * 50) * 0.8 * (1 - (now - shakeT) / 0.5);
        g.strokeStyle = 'rgba(255,120,80,.8)'; g.lineWidth = 0.6; g.setLineDash([0.8, 0.8]); g.beginPath(); g.ellipse(c.x + 3.5 + k, c.y, 6, 2.6, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      }
    }
    function drawDrag() {
      if (!drag.moved || !drag.tip) return;
      const last = drag.path.length ? M.nodes[drag.path[drag.path.length - 1]] : null;
      if (last) {
        // where the rope may go next: the neighbouring points, faint, only while pulling
        for (const id of M.net.nbr[last.id]) { const n = M.nodes[id]; if (n.kind === 'gate' && !n.entry) continue; g.fillStyle = 'rgba(255,250,230,.55)'; g.beginPath(); g.arc(n.x, n.y, 0.8, 0, Math.PI * 2); g.fill(); }
        g.strokeStyle = drag.bad ? '#E0342A' : '#8A5A22'; g.lineWidth = drag.bad ? 1.8 : 1.2; g.setLineDash([1.2, 0.8]); g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(drag.tip.x, drag.tip.y); g.stroke(); g.setLineDash([]);
      }
      g.fillStyle = '#6A421A'; g.beginPath(); g.arc(drag.tip.x, drag.tip.y, 1.6, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#F3E6C6'; g.lineWidth = 0.5; g.stroke();
    }
    function drawPlaceable() {
      for (const id of M.placeable()) {
        const n = M.nodes[id], k = 0.5 + 0.5 * Math.sin(now * 5);
        g.strokeStyle = `rgba(255,226,110,${0.5 + 0.5 * k})`; g.lineWidth = 1.2; g.beginPath(); g.arc(n.x, n.y, 5 + k * 1.5, 0, Math.PI * 2); g.stroke();
        g.fillStyle = 'rgba(255,226,110,.18)'; g.fill();
      }
    }
    function drawUpgrades() {
      for (const id of NARROW) {
        const nd = M.nar[id], n = M.nodes[id];
        const horiz = id === 'we' || id === 'nik';   // the gate's passage runs east-west
        if (nd.up === 'wide') {
          g.fillStyle = '#EADBB8'; g.strokeStyle = '#8A6A3A'; g.lineWidth = 0.3;
          for (let i = -2; i <= 2; i++) { if (horiz) { g.fillRect(n.x + i * 1.3 - 0.6, n.y - 5, 1.2, 10); g.strokeRect(n.x + i * 1.3 - 0.6, n.y - 5, 1.2, 10); } else { g.fillRect(n.x - 5, n.y + i * 1.3 - 0.6, 10, 1.2); g.strokeRect(n.x - 5, n.y + i * 1.3 - 0.6, 10, 1.2); } }
        }
        if (nd.up === 'levite') {
          const lx = n.x + (horiz ? 0 : 5.5), ly = n.y + (horiz ? -5.5 : 0);
          const sw = nd.q.length ? Math.sin(now * 3) : Math.sin(now * 0.8) * 0.5;   // his staff waves the stream that may pass (slowly, watching, when none waits)
          person(g, lx, ly, { r: 1.3, robe: '#FBF8F0', head: '#C98E62', cover: '#FFFFFF', a: Math.PI / 2 });
          g.strokeStyle = '#7A4E22'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + Math.cos(sw) * 3, ly + Math.sin(sw) * 3); g.stroke();
        }
        if (nd.jam > 0) {   // the knot: the crowd pressing into the narrow passage, dust rising
          const k = nd.jam / CFG.jam;
          for (let i = 0; i < 7; i++) { const a = i * 0.9 + now * 2; g.fillStyle = `rgba(200,180,140,${0.35 * k})`; g.beginPath(); g.arc(n.x + Math.cos(a) * 3.5, n.y + Math.sin(a) * 3.5 - (1 - k) * 2, 1.2 + 0.6 * Math.sin(now * 9 + i), 0, Math.PI * 2); g.fill(); }
        }
      }
    }
    function drawRingMarks() {
      for (const m of M.ringMarks) ringOf(m.x, m.y, 1, 0.8, 0);
    }
    function ringOf(x, y, frac, alpha, wob) {
      const N = 14, R = 6.4, k = Math.floor(N * frac);
      g.globalAlpha = alpha;
      for (let i = 0; i < k; i++) { const a = -Math.PI / 2 + (i / N) * Math.PI * 2, rr = R + Math.sin(now * 6 + i) * wob; person(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr, { r: 1.15, a: a + Math.PI, robe: '#7C7468', head: '#5A4030', edge: 'rgba(30,20,10,.6)' }); }
      g.globalAlpha = 1;
    }
    function groupPos(gr) {
      if (gr.state === 'queue') {   // the queue stands back along the stretch it came on
        const n = M.nar[gr.at], i = n ? n.q.findIndex((x) => x.g === gr) : 0, A = M.nodes[gr.at], B = M.nodes[gr.from];
        const l = Math.hypot(B.x - A.x, B.y - A.y) || 1, d = Math.min(l - 1, 3.6 + i * 4.2), j = n && n.jam > 0 ? Math.sin(now * 22 + gr.id) * 0.5 : 0;
        return { x: A.x + (B.x - A.x) * d / l + j, y: A.y + (B.y - A.y) * d / l, a: Math.atan2(A.y - B.y, A.x - B.x) };
      }
      if (gr.state === 'walk') { const A = M.nodes[gr.from], B = M.nodes[gr.to]; return { x: gr.x, y: gr.y, a: Math.atan2(B.y - A.y, B.x - A.x) }; }
      if (gr.push) {   // trying the stretch against the stream: in, pushed back, in again
        const A = M.nodes[gr.push[0]], B = M.nodes[gr.push[1]], l = Math.hypot(B.x - A.x, B.y - A.y) || 1, k = 2.4 * Math.abs(Math.sin(now * 3.2 + gr.id));
        return { x: A.x + (B.x - A.x) * k / l, y: A.y + (B.y - A.y) * k / l, a: Math.atan2(B.y - A.y, B.x - A.x), push: true };
      }
      const n = M.nodes[gr.at || gr.gate];
      let x = n.x, y = n.y;
      if (n.kind === 'gate') { x += (n.id === 'kp' ? 3 : 0); y += (n.id === 'kp' ? 0 : -3); }
      return { x, y, a: n.id === 'kp' ? 0 : -Math.PI / 2 };
    }
    function drawGroups() {
      for (const gr of M.groups) {
        const p = groupPos(gr), mourn = gr.kind === 'm';
        if (p.push) {   // the stream on that stretch pushes back: a dense file of the Mount's crowd walking into the group
          const A = M.nodes[gr.push[0]], B = M.nodes[gr.push[1]], l = Math.hypot(B.x - A.x, B.y - A.y);
          for (let i = 0; i < 5; i++) { const q = 1 - ((now * 0.6 + i / 5) % 1); person(g, A.x + (B.x - A.x) * q, A.y + (B.y - A.y) * q, { r: 0.8, a: Math.atan2(A.y - B.y, A.x - B.x), robe: '#D8CCB0', head: '#A87C58' }); }
          void l;
        }
        const bob = gr.state === 'walk' ? Math.sin(now * 10 + gr.id) * 0.25 : 0;
        const rng = prng(gr.id * 7919);
        const robe0 = ROBES[gr.id % ROBES.length];
        for (let i = 0; i < gr.size; i++) {
          const a = (i / gr.size) * Math.PI * 2 + gr.id, rr = i === 0 ? 0 : 2.3;
          const px = p.x + Math.cos(a) * rr + (rng() - 0.5) * 0.5, py = p.y + Math.sin(a) * rr + (rng() - 0.5) * 0.5 + (i % 2 ? bob : -bob);
          person(g, px, py, mourn ? { r: 1.45, a: p.a, robe: '#3A3848', head: '#8A6A50', cover: '#24222E', bow: 0.5, edge: '#14121C' }
            : { r: 1.45, a: p.a, robe: i % 3 === 1 ? ROBES[(gr.id + i) % ROBES.length] : robe0, head: SKIN[(gr.id + i) % SKIN.length], bow: gr.bow > 0 ? Math.sin(Math.PI * Math.min(1, (1.4 - gr.bow) / 1.0)) : 0 });
        }
        if (gr.item === 'nazir') hair(g, p.x, p.y, p.a);
        if (!mourn) item(g, gr.item, p.x, p.y - 4.6, 1.3);
        if (gr.state === 'stand' || gr.state === 'queue') { const fr = Math.min(1, gr.wait / CFG.ring); if (fr > 0.12) ringOf(p.x, p.y, fr, 0.9, fr > 0.75 ? 0.35 : 0); }
      }
    }
    function drawBubbles() {
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i], a = (now - b.t) / 1.6; if (a >= 1) { bubbles.splice(i, 1); continue; }
        const y = b.y - 4 - a * 8, r = 3 + a * 0.6;
        g.globalAlpha = a < 0.8 ? 1 : (1 - a) / 0.2;
        g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = 'rgba(120,140,180,.8)'; g.lineWidth = 0.3;
        g.beginPath(); g.arc(b.x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(b.x - 1.2, y + r + 0.7, 0.5, 0, Math.PI * 2); g.fill(); g.stroke();
        // an olive sprig inside
        g.strokeStyle = '#5A7A2A'; g.lineWidth = 0.3; g.beginPath(); g.moveTo(b.x - 1.2, y + 1); g.quadraticCurveTo(b.x, y, b.x + 1.2, y - 1); g.stroke();
        g.fillStyle = '#7AA040'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(b.x - 0.8 + k * 0.8, y + 0.4 - k * 0.6, 0.5, 0.25, -0.6, 0, Math.PI * 2); g.fill(); }
        g.globalAlpha = 1;
      }
    }
    function drawChambers() {
      const act = new Set(M.active());
      for (const [id, d] of Object.entries(CH)) {
        const open = act.has(id), x = d.x, y = d.y, w = d.w, h = d.h;
        if (id === 'court') {   // the court's place: a basket and a lamb by the altar, the brought ones piling beside them
          item(g, 'bikkurim', 104.5, 51.5, 1.2); item(g, 'lamb', 104.5, 62.5, 1.2);
          for (let i = 0; i < Math.min(piles.court, 12); i++) item(g, i % 2 ? 'lamb' : 'bikkurim', 99 + (i % 6) * 2.8, i < 6 ? 40.5 : 73.5, 0.5);
          continue;
        }
        if (!open) {   // the roof on: closed
          g.fillStyle = '#7A6248'; g.fillRect(x, y, w, h); g.strokeStyle = '#4A3826'; g.lineWidth = 0.4; g.strokeRect(x, y, w, h);
          g.strokeStyle = 'rgba(40,28,16,.5)'; g.lineWidth = 0.3; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x, y + (h * i) / 4); g.lineTo(x + w, y + (h * i) / 4); g.stroke(); }
          continue;
        }
        const op = opened[id] != null ? Math.min(1, (now - opened[id]) / 0.8) : 1;
        g.fillStyle = '#F7EAC8'; g.fillRect(x, y, w, h); g.strokeStyle = '#9A7A4A'; g.lineWidth = 0.6; g.strokeRect(x, y, w, h);
        if (op < 1) { g.fillStyle = `rgba(122,98,72,${1 - op})`; g.fillRect(x, y, w, h); }
        const cx = x + w / 2, cy = y + h / 2;
        item(g, id, cx, cy, 1.45);
        const n = Math.min(piles[id], 8);
        for (let i = 0; i < n; i++) item(g, id, x + 1.6 + (i % 4) * ((w - 3.2) / 3), y + (i < 4 ? 1.6 : h - 1.6), 0.5);
      }
    }

    function begin() { running = true; pz.el.style.display = ''; lastT = performance.now(); }
    function finish(end) {
      if (finish.done) return; finish.done = true;
      cancelAnimationFrame(raf);
      globalThis.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      sh.destroy();
      if (globalThis.__u164) globalThis.__u164.shearim = null;
      const st = M.stats();
      resolve({ end, grade: end === 'quit' ? null : M.grade(), up: M.up, stats: { ...st, bestDay: Math.max(...st.upDay), reason: M.reason } });
    }
    globalThis.__u164 = globalThis.__u164 || {};
    globalThis.__u164.shearim = {
      get M() { return M; }, toS: (id) => { const n = M.nodes[id]; return toS(n.x, n.y); }, OFF,
      finger: (id) => { const n = M.nodes[id], p = toS(n.x, n.y); return fingerFor(p.x, p.y); }, start: () => { sh.closeCard(); begin(); },
      get running() { return running; }, get ended() { return ended; }, get paused() { return paused; },
    };
    raf = requestAnimationFrame(frame);
    startCard();
  });
}

/* ── the chambers' rooms (world units) ── */
const CH = {
  leper: { x: 118, y: 36, w: 12, h: 10 }, wood: { x: 144, y: 36, w: 12, h: 10 },
  nazir: { x: 144, y: 68, w: 12, h: 10 }, oil: { x: 118, y: 68, w: 12, h: 10 }, court: {},
};

/** the walls' outline for the turning shadow */
let SHADOW_P = null;
const shadowPath = () => SHADOW_P || (SHADOW_P = (() => {
  const p = new Path2D();
  p.rect(6, 6, 188, 4); p.rect(6, 102, 188, 4); p.rect(6, 6, 4, 100); p.rect(190, 6, 4, 100);
  p.rect(COURT.x0, COURT.y0, COURT.x1 - COURT.x0, COURT.y1 - COURT.y0);
  p.rect(WCOURT.x0, WCOURT.y0, WCOURT.x1 - WCOURT.x0, WCOURT.y1 - WCOURT.y0);
  return p;
})());

/** a coil of rope (one rope piece) */
function coil(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0.4, 0.6, 3.1, 1.6, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#B07A36'; g.beginPath(); g.ellipse(0, 0, 3, 1.5, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#6A421A'; g.lineWidth = 0.35; g.stroke();
  g.strokeStyle = '#E0B070'; g.lineWidth = 0.4; g.beginPath(); g.ellipse(0, -0.1, 2.1, 0.95, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#5A3812'; g.beginPath(); g.ellipse(0, 0, 1, 0.45, 0, 0, Math.PI * 2); g.fill();
  g.restore();
}
/** the nazirite's long hair flowing behind the first head */
function hair(g, x, y, a) {
  g.strokeStyle = '#3A2410'; g.lineWidth = 0.35; g.lineCap = 'round';
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - Math.cos(a) * 1.8 + i * 0.4, y - Math.sin(a) * 1.8 + i * 0.4, x - Math.cos(a) * 3 + i * 0.5, y - Math.sin(a) * 3 + i * 0.3); g.stroke(); }
}
/** what a group carries (its destination), drawn at (x, y), size s (world units ≈ 5·s) */
export function item(g, kind, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // a soft light under it so it reads on any floor
  g.fillStyle = 'rgba(255,250,235,.55)'; g.beginPath(); g.arc(0, 0, 2.9, 0, Math.PI * 2); g.fill();
  switch (kind) {
    case 'bikkurim':   // a wicker basket of first fruits
      g.fillStyle = '#B8823C'; g.beginPath(); g.moveTo(-2.4, -0.3); g.lineTo(2.4, -0.3); g.lineTo(1.7, 2); g.lineTo(-1.7, 2); g.closePath(); g.fill();
      g.strokeStyle = '#6A421A'; g.lineWidth = 0.25; g.stroke(); g.beginPath(); g.moveTo(-2, 0.6); g.lineTo(2, 0.6); g.moveTo(-1.8, 1.3); g.lineTo(1.8, 1.3); g.stroke();
      g.fillStyle = '#8A2A6A'; for (const [px, py] of [[-1.2, -0.9], [-0.5, -1.4], [0.3, -0.9]]) { g.beginPath(); g.arc(px, py, 0.55, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#D0352A'; g.beginPath(); g.arc(1.1, -1.1, 0.85, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#E8B020'; g.beginPath(); g.arc(-1.9, -0.8, 0.5, 0, Math.PI * 2); g.fill();
      break;
    case 'lamb':
      g.fillStyle = '#FFFFFF'; for (const [px, py, r] of [[-1, 0, 1.3], [0.4, -0.3, 1.4], [1.3, 0.4, 1.1], [-0.2, 0.8, 1.1]]) { g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = '#B8B0A0'; g.lineWidth = 0.2; g.beginPath(); g.arc(0.2, 0.1, 2.1, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#3A3030'; g.beginPath(); g.ellipse(2.3, -0.6, 0.75, 0.55, -0.4, 0, Math.PI * 2); g.fill();
      break;
    case 'oil':   // a jar
      g.fillStyle = '#C0622E'; g.beginPath(); g.ellipse(0, 0.5, 1.6, 1.9, 0, 0, Math.PI * 2); g.fill();
      g.fillRect(-0.6, -2.1, 1.2, 1.2); g.fillStyle = '#8A3A16'; g.fillRect(-0.8, -2.3, 1.6, 0.5);
      g.strokeStyle = '#E8C030'; g.lineWidth = 0.35; g.beginPath(); g.arc(0, 0.6, 1.1, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.fillStyle = 'rgba(255,240,180,.6)'; g.beginPath(); g.ellipse(-0.6, 0, 0.35, 0.8, 0, 0, Math.PI * 2); g.fill();
      break;
    case 'wood':   // a bundle of logs
      for (const [py, c] of [[-1, '#8A5A2A'], [0, '#9A6A34'], [1, '#7A4E22']]) { g.fillStyle = c; g.fillRect(-2.4, py - 0.45, 4.8, 0.9); g.fillStyle = '#E0B880'; g.beginPath(); g.arc(2.4, py, 0.45, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = '#4A2E10'; g.lineWidth = 0.25; g.beginPath(); g.moveTo(-0.6, -1.6); g.lineTo(-0.6, 1.6); g.stroke();
      break;
    case 'nazir':   // the nazirite: a face framed by long, never-cut hair falling to the shoulders
      g.fillStyle = '#4A2C12'; g.beginPath(); g.moveTo(-1.6, -0.6); g.quadraticCurveTo(-2.9, 1.6, -2.4, 2.7); g.lineTo(2.4, 2.7); g.quadraticCurveTo(2.9, 1.6, 1.6, -0.6); g.closePath(); g.fill();
      g.beginPath(); g.arc(0, -0.6, 1.75, Math.PI, 0); g.fill();
      g.fillStyle = '#D9A274'; g.beginPath(); g.ellipse(0, 0, 1.1, 1.35, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2A1A08'; g.beginPath(); g.arc(-0.42, -0.1, 0.17, 0, Math.PI * 2); g.arc(0.42, -0.1, 0.17, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#2A1808'; g.lineWidth = 0.18; for (const x of [-1.9, -1.4, 1.4, 1.9]) { g.beginPath(); g.moveTo(x * 0.9, 0); g.quadraticCurveTo(x, 1.4, x * 1.1, 2.6); g.stroke(); }
      break;
    case 'leper':   // two birds
      for (const [px, py, c] of [[-1, 0.2, '#F2F0E8'], [1, -0.4, '#C8B8A0']]) {
        g.fillStyle = c; g.beginPath(); g.ellipse(px, py, 1.2, 0.8, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(px + 1, py - 0.5, 0.55, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#E09020'; g.beginPath(); g.moveTo(px + 1.5, py - 0.6); g.lineTo(px + 2.1, py - 0.4); g.lineTo(px + 1.5, py - 0.25); g.fill();
        g.strokeStyle = '#6A6050'; g.lineWidth = 0.18; g.beginPath(); g.ellipse(px, py, 1.2, 0.8, 0, 0, Math.PI * 2); g.stroke();
      }
      break;
    default: break;
  }
  g.restore();
}

/* ── the Mount, painted once per size ── */
function paintGround(sc, dpr, cw, ch) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  const W = c.width / dpr, H = c.height / dpr, ox = (W - VX * sc) / 2, oy = (H - VY * sc) / 2;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // around: the slopes (Kidron to the east, the city to the south and west), dark olive
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#4A4430'); bg.addColorStop(1, '#33301E'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
  const r = prng(1640);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${90 + r() * 40},${100 + r() * 40},${50 + r() * 30},.35)`; g.beginPath(); g.arc(-20 + r() * 260, -10 + r() * 132, 0.6 + r() * 1.4, 0, Math.PI * 2); g.fill(); }
  // the plaza: warm limestone, irregular slabs (texture, not a grid)
  g.fillStyle = '#E6D5AE'; g.fillRect(6, 6, 188, 100);
  for (let i = 0; i < 520; i++) {
    const x = 6 + r() * 188, y = 6 + r() * 100, w = 3 + r() * 6, h = 2 + r() * 3.5;
    g.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '170,140,90'},${0.08 + r() * 0.1})`; g.fillRect(x, y, Math.min(w, 194 - x), Math.min(h, 106 - y));
  }
  // the low fence (סורג) around the inner block
  g.strokeStyle = 'rgba(120,90,50,.55)'; g.lineWidth = 0.5; g.setLineDash([0.8, 0.7]);
  g.strokeRect(BLOCK.x0 - 3, BLOCK.y0 - 3, BLOCK.x1 - BLOCK.x0 + 6, BLOCK.y1 - BLOCK.y0 + 6); g.setLineDash([]);
  return c;
}
function paintBuild(sc, dpr, cw, ch, openGates) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  const W = c.width / dpr, H = c.height / dpr, ox = (W - VX * sc) / 2, oy = (H - VY * sc) / 2;
  g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
  g.lineJoin = 'round';
  // the outer wall: ashlar, with a light top edge
  const wall = (x, y, w, h) => { g.fillStyle = '#B89A68'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,240,200,.35)'; g.fillRect(x, y, w, Math.min(h, 0.8)); g.strokeStyle = '#6E5634'; g.lineWidth = 0.3; g.strokeRect(x, y, w, h); };
  wall(4, 4, 192, 4); wall(4, 104, 192, 4); wall(4, 4, 4, 104); wall(192, 4, 4, 104);
  for (let x = 8; x < 192; x += 6) { g.strokeStyle = 'rgba(80,60,30,.35)'; g.lineWidth = 0.2; g.beginPath(); g.moveTo(x, 4); g.lineTo(x, 8); g.moveTo(x + 3, 104); g.lineTo(x + 3, 108); g.stroke(); }
  // the gates
  for (const [id, gt0] of Object.entries(GATES)) {
    const gt = { ...gt0, entry: gt0.entry && openGates.includes(id) };
    const vert = id === 'kp' || id === 'sh';
    const gw = 7, x = gt.x, y = gt.y;
    g.fillStyle = gt.entry ? '#EADCB8' : '#6A4A28';
    if (vert) g.fillRect(x - 2.5, y - gw / 2, 5, gw); else g.fillRect(x - gw / 2, y - 2.5, gw, 5);
    // the towers beside it
    g.fillStyle = '#A88A58'; g.strokeStyle = '#5E4628'; g.lineWidth = 0.3;
    for (const s of [-1, 1]) { const tx = vert ? x - 3 : x + s * (gw / 2 + 1.6) - 1.6, ty = vert ? y + s * (gw / 2 + 1.6) - 1.6 : y - 3; g.fillRect(tx, ty, vert ? 6 : 3.2, vert ? 3.2 : 6); g.strokeRect(tx, ty, vert ? 6 : 3.2, vert ? 3.2 : 6); }
    if (!gt.entry) {   // a closed gate: two shut doors with studs
      g.strokeStyle = '#3A2410'; g.lineWidth = 0.35;
      if (vert) { g.strokeRect(x - 2.5, y - gw / 2, 5, gw); g.beginPath(); g.moveTo(x - 2.5, y); g.lineTo(x + 2.5, y); g.stroke(); }
      else { g.strokeRect(x - gw / 2, y - 2.5, gw, 5); g.beginPath(); g.moveTo(x, y - 2.5); g.lineTo(x, y + 2.5); g.stroke(); }
      g.fillStyle = '#D0A040'; for (const k of [-1.6, 1.6]) for (const j of [-1, 1]) { g.beginPath(); g.arc(vert ? x + j : x + k, vert ? y + k : y + j, 0.3, 0, Math.PI * 2); g.fill(); }
    } else {
      // the light from outside on the threshold
      const lg = g.createRadialGradient(x, y, 0.5, x, y, 9); lg.addColorStop(0, 'rgba(255,248,220,.75)'); lg.addColorStop(1, 'rgba(255,248,220,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
    }
  }
  // the court (עזרה)
  g.fillStyle = '#EFE2C0'; g.fillRect(COURT.x0, COURT.y0, COURT.x1 - COURT.x0, COURT.y1 - COURT.y0);
  g.strokeStyle = '#9A7E50'; g.lineWidth = 1.6; g.strokeRect(COURT.x0, COURT.y0, COURT.x1 - COURT.x0, COURT.y1 - COURT.y0);
  // the House: the porch wide, the hall behind it, gold along the roof's edge (the House faces east)
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(53, 49.6, 30, 18);
  g.fillStyle = '#FBF6EA'; g.fillRect(52, 49, 26, 16); g.fillRect(76, 45.5, 5, 23);
  g.strokeStyle = '#B89A60'; g.lineWidth = 0.4; g.strokeRect(52, 49, 26, 16); g.strokeRect(76, 45.5, 5, 23);
  g.strokeStyle = '#E8B830'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(52.6, 57); g.lineTo(77.4, 57); g.stroke();
  g.fillStyle = '#E8B830'; for (let x = 54; x < 78; x += 2.2) { g.beginPath(); g.moveTo(x, 49); g.lineTo(x + 0.6, 48.2); g.lineTo(x + 1.2, 49); g.fill(); }
  // the altar with its ramp to the south and the fire on top
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(87.6, 51.6, 11, 11);
  g.fillStyle = '#CFC6B6'; g.fillRect(87, 51, 11, 11); g.fillStyle = '#B8AE9A'; g.fillRect(90.5, 62, 4, 8);
  g.strokeStyle = '#7A7060'; g.lineWidth = 0.3; g.strokeRect(87, 51, 11, 11); g.strokeRect(90.5, 62, 4, 8);
  const fg = g.createRadialGradient(92.5, 56.5, 0.3, 92.5, 56.5, 3.2); fg.addColorStop(0, '#FFF0A0'); fg.addColorStop(0.5, '#FF8A20'); fg.addColorStop(1, 'rgba(200,60,10,0)');
  g.fillStyle = fg; g.beginPath(); g.arc(92.5, 56.5, 3.2, 0, Math.PI * 2); g.fill();
  // the laver
  g.fillStyle = '#C8A050'; g.beginPath(); g.arc(83, 67, 1.6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8AC0E0'; g.beginPath(); g.arc(83, 67, 0.9, 0, Math.PI * 2); g.fill();
  // the women's court
  g.fillStyle = '#E9DAB4'; g.fillRect(WCOURT.x0, WCOURT.y0, WCOURT.x1 - WCOURT.x0, WCOURT.y1 - WCOURT.y0);
  g.strokeStyle = '#9A7E50'; g.lineWidth = 1.4; g.strokeRect(WCOURT.x0, WCOURT.y0, WCOURT.x1 - WCOURT.x0, WCOURT.y1 - WCOURT.y0);
  // its narrow gates (openings with steps) and Nikanor with the fifteen round steps
  const open = (x, y, horiz) => { g.fillStyle = '#E9DAB4'; if (horiz) g.fillRect(x - 1.2, y - 2.6, 2.4, 5.2); else g.fillRect(x - 2.6, y - 1.2, 5.2, 2.4); g.strokeStyle = '#B09868'; g.lineWidth = 0.25; for (let i = -1; i <= 1; i++) { g.beginPath(); if (horiz) { g.moveTo(x + i * 0.7, y - 2.6); g.lineTo(x + i * 0.7, y + 2.6); } else { g.moveTo(x - 2.6, y + i * 0.7); g.lineTo(x + 2.6, y + i * 0.7); } g.stroke(); } };
  open(137, 34, false); open(137, 80, false); open(158, 57, true); open(116, 57, true);
  g.strokeStyle = 'rgba(150,120,70,.6)'; g.lineWidth = 0.25; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(116, 57, 3 + i * 0.9, -Math.PI / 2.6, Math.PI / 2.6); g.stroke(); }
  g.fillStyle = '#C08A3A'; g.fillRect(115.2, 53.4, 1.6, 1.4); g.fillRect(115.2, 59.2, 1.6, 1.4);   // Nikanor's bronze doors, open
  return c;
}

/** the hall's card: the Mount at a glance with a right-hand stream of pilgrims (no text) */
export function drawCard(cv, w, h) {
  const g = cv.getContext('2d'), dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#6A5A3A'); bg.addColorStop(1, '#3A3020'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const s = Math.min(w / 120, h / 80); g.translate(w / 2 - 60 * s, h / 2 - 40 * s); g.scale(s, s);
  g.fillStyle = '#E6D5AE'; g.fillRect(6, 6, 108, 68); g.strokeStyle = '#B89A68'; g.lineWidth = 3; g.strokeRect(6, 6, 108, 68);
  g.fillStyle = '#EFE2C0'; g.fillRect(34, 26, 32, 28); g.fillStyle = '#E9DAB4'; g.fillRect(66, 26, 22, 28); g.strokeStyle = '#9A7E50'; g.lineWidth = 1.2; g.strokeRect(34, 26, 32, 28); g.strokeRect(66, 26, 22, 28);
  g.fillStyle = '#FBF6EA'; g.fillRect(38, 34, 14, 12); g.fillStyle = '#CFC6B6'; g.fillRect(55, 36, 7, 7);
  // the rope lane: in at the south gate, to the right around, up to the women's court
  const path = [[50, 74], [58, 64], [96, 64], [100, 40], [88, 40]];
  for (const [lw, col] of [[7, '#8A5A22'], [5, '#F3E6C6']]) { g.lineWidth = lw; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  const grp = (x, y, k, it) => { for (let i = 0; i < 4; i++) person(g, x + Math.cos(i * 1.6) * 1.8 * (i ? 1 : 0), y + Math.sin(i * 1.6) * 1.8 * (i ? 1 : 0), { r: 1.2, robe: ROBES[(k + i) % ROBES.length], head: SKIN[i % 4] }); item(g, it, x, y - 4, 0.9); };
  grp(70, 64, 1, 'bikkurim'); grp(96, 52, 3, 'oil'); grp(56, 66, 5, 'lamb');
  for (let i = 0; i < 3; i++) person(g, 30 - i * 3, 64, { r: 1.2, robe: '#3A3848', head: '#8A6A50', cover: '#24222E' });
}
