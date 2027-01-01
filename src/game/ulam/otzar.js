/* ── u142 ── ulam/otzar.js — "לוח האוצר" (spec §3): the EXISTING match-3 (src/match3) unchanged, in the hall's wrapper.
 *  · chapter = a field of FIELD_IDS (quarry, forest, gold); level = levelSpec(field, level); played by the existing runLevel({ root,
 *    field, level, … }); the grade by the engine's r.stars (1 רגיל · 2 טוב · 3 מושלם); a loss = נכשל, "שוב" at once (no lives).
 *  · `hard` from levelInfo(field, level) is only drawn (a small stone skull on the map).
 *  · r.collected never reaches the building's stock: the board runs with a save of its own (this session's memory, never G.m3) and
 *    nothing here credits the building.
 *  · the forest opens after level 10 of the quarry, the gold after level 10 of the forest (a level passes at "רגיל" or better).
 *  · the save's level id: `otzar:<field>:<level>`.
 * The match-3's own cards (start / won / lost) are the building's ("נאסף לבנייה", "חזרה לבנייה"): the wrapper answers them itself
 * and hides them (the hall has its goals screen and its end chain); its exit card stays ("לצאת מהשלב?").
 * Also the hall's game screen for this game: the winding stage map on the mountain (screen(), like Royal Match's map).
 * ──────────────────────────────────────────────────────────────────────────── */
import { runLevel, levelInfo, FIELDS, FIELD_IDS } from '../../match3/index.js';
import { GOAL_HE } from '../../match3/ui.js';
import { ICON, scene } from '../../match3/art.js';
import { el, btn, esc, fmt, spring, sleep, LOCK, KOHEN } from './kit.js';
import { gi, GRADE_HE } from './model.js';

export const OPEN_AFTER = Object.freeze({ quarry: null, forest: ['quarry', 10], gold: ['forest', 10] });
export const LADDER = 15;
export const levelId = (field, n) => `otzar:${field}:${n}`;
export function parseId(id) { const m = /^otzar:(\w+):(\d+)$/.exec(String(id || '')); return m && FIELDS[m[1]] ? { field: m[1], level: +m[2] } : null; }
const passed = (best, field, n) => gi(best && best[levelId(field, n)]) >= 1;
export function fieldOpen(best, field) { const o = OPEN_AFTER[field]; return !o || passed(best, o[0], o[1]); }
/** the furthest level shown on a field's path: the ladder's 15, or two past the last passed level */
export function fieldLen(best, field) { let top = 0; for (let n = 1; n < 400; n++) { if (passed(best, field, n)) top = n; else if (n > top + 1) break; } return Math.max(LADDER, top + 3); }
const starsOf = (g) => Math.max(0, gi(g));
function goalsOf(field, n) {
  const I = levelInfo(field, n) || {};
  const list = (I.goals || []).map((g) => `${g.n} ${GOAL_HE[g.t] || g.t}`).join(' ו־');
  const st = I.stars || [0, 0, 0];
  return {
    ok: `להשלים את היעד (${list}) ב־${I.moves || '?'} מהלכים — כוכב אחד`,
    good: `היעד, ו־${fmt(st[1])} נקודות ומעלה — שני כוכבים`,
    perfect: `היעד, ו־${fmt(st[2])} נקודות ומעלה — שלושה כוכבים`,
  };
}
let mem = null;   // the board's own save (vessels album, mercy counters) — this session only, never the building's G.m3

export const OTZAR = {
  id: 'otzar', title: 'לוח האוצר', kind: 'levels',
  levels(ctx = {}) {
    const best = (ctx && ctx.best) || {}, out = [];
    for (const f of FIELD_IDS) {
      const open = fieldOpen(best, f), len = fieldLen(best, f);
      for (let n = 1; n <= len; n++) {
        const I = levelInfo(f, n) || {};
        out.push({ id: levelId(f, n), title: `${FIELDS[f].he} · שלב ${n}`, field: f, level: n, hard: !!I.hard, goals: goalsOf(f, n), locked: !open || (n > 1 && !passed(best, f, n - 1)) });
      }
    }
    return out;
  },
  /** the card's live picture: the six vessels bobbing over a stone board, a sparkle running across */
  card(ctx = {}) {
    const host = ctx.el, W = ctx.w || 200, H = ctx.h || 120;
    if (!host) return { destroy() {} };
    const c = el('canvas'); const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    c.width = W * dpr; c.height = H * dpr; c.style.cssText = `width:${W}px;height:${H}px;display:block`;
    host.appendChild(c); const g = c.getContext('2d');
    const cell = Math.min(W / 6.4, H / 3.6), cols = 5, rows = 3, x0 = (W - cols * cell) / 2, y0 = (H - rows * cell) / 2 + 4;
    const kinds = [0, 2, 4, 1, 3, 5, 2, 0, 3, 4, 1, 5, 4, 2, 0];
    let raf = 0, dead = false; const t0 = performance.now();
    const draw = (t) => {
      raf = 0; if (dead) return; const s = (t - t0) / 1000;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#E9C48A'); bg.addColorStop(0.5, '#AA7646'); bg.addColorStop(1, '#4E3016'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      try { scene(g, 'quarry', W, H); } catch (e) { /* */ }
      g.fillStyle = 'rgba(40,24,10,.45)'; g.beginPath(); g.roundRect ? g.roundRect(x0 - 6, y0 - 6, cols * cell + 12, rows * cell + 12, 10) : g.rect(x0 - 6, y0 - 6, cols * cell + 12, rows * cell + 12); g.fill();
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const i = r * cols + q, k = kinds[i], bob = Math.sin(s * 2.2 + i * 0.7) * cell * 0.05, sw = (Math.floor(s / 2.4) % cols) === q && r === 1 ? Math.sin((s % 2.4) / 2.4 * Math.PI) * cell * 0.12 : 0;
        g.fillStyle = (r + q) % 2 ? 'rgba(255,240,210,.18)' : 'rgba(255,240,210,.08)'; g.fillRect(x0 + q * cell, y0 + r * cell, cell, cell);
        try { g.drawImage(ICON('v' + k, Math.round(cell)), x0 + q * cell + cell * 0.08, y0 + r * cell + cell * 0.08 + bob - sw, cell * 0.84, cell * 0.84); } catch (e) { /* */ }
      }
      const sx = ((s * 0.45) % 1.6 - 0.3) * W; const sh = g.createLinearGradient(sx - 30, 0, sx + 30, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,250,220,.35)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return { destroy() { dead = true; cancelAnimationFrame(raf); c.remove(); } };
  },
  /** one board → the contract's result; never throws */
  async run(o = {}) {
    const root = o.root, id = parseId(o.level) || { field: 'quarry', level: 1 };
    const out = (x) => ({ grade: null, done: true, quit: false, level: o.level, runId: o.runId, score: 0, stats: {}, state: null, ...x });
    if (!root) return out({ quit: true });
    let obs = null;
    try {
      const auto = () => {
        for (const w of root.querySelectorAll('.m3-wrap')) {
          if (w.dataset.u142) continue;
          const c = w.querySelector('.m3-card'); if (!c) continue;
          const bs = [...c.querySelectorAll('button')], by = (re) => bs.find((b) => re.test(b.textContent));
          const txt = c.textContent || '';
          if (/להמשיך לשחק/.test(txt)) { w.dataset.u142 = 'exit'; const p = c.querySelector('p'); if (p) p.textContent = 'יוצאים בלי תוצאה ובלי עונש. אפשר לחזור מתי שרוצים.'; continue; }
          w.dataset.u142 = '1'; w.style.display = 'none';
          const b = by(/^התחל$/) || (c.querySelector('.m3-stars3') || /נסה שוב/.test(txt) ? by(/חזרה לבנייה/) : null);
          if (b) setTimeout(() => b.click(), 0);
        }
      };
      obs = new MutationObserver(auto); obs.observe(root, { childList: true, subtree: true });
      const r = await runLevel({
        root, field: id.field, level: id.level, map: false,
        test: !!globalThis.__U142_TEST, goalScale: +globalThis.__U142_GOALSCALE || undefined,   // (robots only: __M3_TEST and shorter goals)
        save: { get: () => mem, set: (v) => { mem = v; } },
        sfx: (n, x) => { try { if (o.sfx) o.sfx(n, x); } catch (e) { /* */ } },
        haptic: (p) => { try { if (o.haptic) o.haptic(Array.isArray(p) ? p[0] : p); } catch (e) { /* */ } },
      });
      if (r.error || (r.quit && !r.won)) return out({ quit: true, score: r.score | 0 });
      const grade = r.won ? ['fail', 'ok', 'good', 'perfect'][Math.max(1, Math.min(3, r.stars | 0))] : 'fail';
      return out({ grade, score: r.score | 0, stats: { stars: r.stars | 0, moves: r.moves | 0, field: id.field, level: id.level } });   // (r.collected: never to the building)
    } catch (e) {
      try { console.warn('[otzar]', e); } catch (x) { /* */ }
      return out({ quit: true });
    } finally { if (obs) obs.disconnect(); try { root.innerHTML = ''; } catch (e) { /* */ } }
  },
  /** the hall's game screen for this game: the winding map → { el, destroy }; onPlay(levelId) */
  screen(ctx) { return mapScreen(ctx); },
};

const OLD_LINES = false;   // ── u142 review round 1 ── the level screen shows starTable (the real thresholds) instead of goalLines
const SKULL = '<svg width="16" height="16" viewBox="0 0 20 20" aria-label="שלב קשה"><path d="M10 2 C5 2 2.5 5.5 2.5 9 C2.5 11.5 4 13 5.5 13.6 V16.5 H14.5 V13.6 C16 13 17.5 11.5 17.5 9 C17.5 5.5 15 2 10 2 Z" fill="#D9D2C4" stroke="#4A4236" stroke-width="1.2"/><circle cx="7" cy="9" r="2" fill="#3A3228"/><circle cx="13" cy="9" r="2" fill="#3A3228"/><path d="M8 16.5 V14.5 M10 16.5 V14.5 M12 16.5 V14.5" stroke="#4A4236"/></svg>';
const FIELD_BG = { quarry: ['#F3D7A2', '#B8834F', '#4E3016'], forest: ['#BFE0B8', '#4E8A5A', '#163A24'], gold: ['#8C6438', '#4A3018', '#140C05'] };

/** ── u142 review round 1 ── a chapter's progress: levels passed (of the ladder's 15, or more once past it) and the stars earned */
export function chapterProgress(best, f) {
  let done = 0, stars = 0, top = 0;
  for (let n = 1; n < 400; n++) { const b = best && best[levelId(f, n)]; if (gi(b) >= 1) { done++; stars += starsOf(b); top = n; } else if (n > top + 1) break; }
  return { done, stars, of: Math.max(LADDER, top) };
}
/** ── u142 review round 1 ── exactly what one, two and three stars need on this level: the engine's own thresholds (levelInfo().stars,
 *  the calibrated spec.stars of src/match3), in the level's own units (the goal in moves, then points) */
export function starTable(I, best) {
  const st = I.stars || [0, 0, 0], have = starsOf(best);
  const goal = (I.goals || []).map((g) => `<span class="u-sgoal"><canvas width="1" height="1" data-ic="${esc(g.t)}"></canvas>${g.n} ${esc(GOAL_HE[g.t] || g.t)}</span>`).join('');
  const rows = [
    [1, 'רגיל', `<span class="u-sreq">${goal}<span class="u-smv">ב־${I.moves || '?'} מהלכים</span></span>`],
    [2, 'טוב', `<span class="u-sreq"><span class="u-sgoal2">היעד +</span><b dir="ltr">${fmt(st[1])}</b> נקודות</span>`],
    [3, 'מושלם!', `<span class="u-sreq"><span class="u-sgoal2">היעד +</span><b dir="ltr">${fmt(st[2])}</b> נקודות</span>`],
  ];
  const box = el('div', 'u-stars3', rows.map(([n, he, req]) => `<div class="u-srow s${n}${have >= n ? ' got' : ''}"><span class="u-sst">${'<em>★</em>'.repeat(n)}${'<em class="off">★</em>'.repeat(3 - n)}</span><b class="u-shead">${he}</b>${req}${have >= n ? '<i>✓</i>' : ''}</div>`).join(''));
  for (const cnv of box.querySelectorAll('canvas[data-ic]')) {
    try { const ic = ICON(cnv.dataset.ic, 20); cnv.width = ic.width; cnv.height = ic.height; cnv.getContext('2d').drawImage(ic, 0, 0); cnv.style.cssText = 'width:18px;height:18px'; } catch (e) { cnv.remove(); }
  }
  return box;
}

function mapScreen(ctx) {
  const { best = {}, onPlay, sfx, field: want, focus } = ctx;
  const root = el('div', 'u-otzmap');
  let field = want && FIELDS[want] ? want : (FIELD_IDS.slice().reverse().find((f) => fieldOpen(best, f) && Object.keys(best).some((k) => k.startsWith(`otzar:${f}:`))) || 'quarry');
  let sel = null, cv = null, raf = 0, dead = false;
  const tabs = el('div', 'u-otztabs'), wrap = el('div', 'u-otzpath'), side = el('div', 'u-otzside u-dark');
  root.append(tabs, wrap, side);
  function nextOf(f) { let n = 1; while (passed(best, f, n)) n++; return n; }
  function drawTabs() {
    tabs.innerHTML = '';
    for (const f of FIELD_IDS) {
      const open = fieldOpen(best, f), o = OPEN_AFTER[f];
      // ── u142 review round 1 ── each chapter's progress on its tab: "N מתוך M", the stars earned, a small bar
      const pr = chapterProgress(best, f);
      const b = btn('u-otztab' + (f === field ? ' on' : '') + (open ? '' : ' locked'), `${open ? '' : LOCK(16)}<span class="u-otn">${esc(FIELDS[f].he)}</span>${open ? `<span class="u-otp"><small><bdi>${pr.done} מתוך ${pr.of}</bdi> · <em>★</em> <bdi dir="ltr">${pr.stars}/${pr.of * 3}</bdi></small><i class="u-otbar"><i style="width:${Math.round(100 * pr.done / pr.of)}%"></i></i></span>` : `<small>אחרי שלב ${o[1]} ב${esc(FIELDS[o[0]].he.replace(/^ה/, ""))}</small>`}`, () => {
        if (!open && !ctx.direct) { b.classList.remove('u-shake'); void b.offsetWidth; b.classList.add('u-shake'); return; }
        field = f; sel = null; draw();
      }, { sfx, id: 'tab-' + f });
      tabs.appendChild(b);
    }
  }
  function draw() {
    drawTabs();
    wrap.innerHTML = ''; cancelAnimationFrame(raf);
    const open = fieldOpen(best, field) || ctx.direct, len = fieldLen(best, field), nx = nextOf(field), [c1, c2, c3] = FIELD_BG[field];
    root.style.setProperty('--f1', c1); root.style.setProperty('--f2', c2); root.style.setProperty('--f3', c3);
    const k = parseFloat(getComputedStyle(root.parentElement || document.body).getPropertyValue('--k')) || 1;
    const step = 86 * k, H = Math.max(200, (wrap.clientHeight || 260)), W = step * (len + 1);
    const inner = el('div', 'u-otzinner'); inner.style.width = W + 'px'; inner.style.height = H + 'px'; wrap.appendChild(inner);
    cv = el('canvas', 'u-otzbg'); const dpr = Math.min(2, globalThis.devicePixelRatio || 1); cv.width = Math.min(8000, W) * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; inner.appendChild(cv);
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    try { scene(g, field, W, H); } catch (e) { /* */ }
    // the path: from the right edge (level 1, RTL) winding left over the mountain
    const pt = (n) => ({ x: W - step * n, y: H * 0.52 + Math.sin(n * 0.9) * H * 0.22 });
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [w, col] of [[22 * k, 'rgba(60,36,14,.55)'], [15 * k, '#E9D3A2'], [4 * k, 'rgba(255,255,255,.35)']]) {
      g.strokeStyle = col; g.lineWidth = w; g.setLineDash(col === '#E9D3A2' ? [] : []); g.beginPath();
      for (let n = 1; n <= len; n++) { const p = pt(n), q = pt(n - 1); if (n === 1) g.moveTo(p.x + step * 0.4, p.y); const mx = (p.x + q.x) / 2; g.quadraticCurveTo(q.x - step * 0.1, q.y, n === 1 ? p.x : mx, n === 1 ? p.y : (p.y + q.y) / 2); g.lineTo(p.x, p.y); }
      g.stroke();
    }
    g.fillStyle = 'rgba(120,90,50,.35)'; for (let n = 1; n < len; n++) { const p = pt(n), q = pt(n + 1); for (let t = 0.3; t < 0.8; t += 0.2) { g.beginPath(); g.arc(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, 2.2 * k, 0, 7); g.fill(); } }
    for (let n = 1; n <= len; n++) {
      const p = pt(n), lid = levelId(field, n), I = levelInfo(field, n) || {}, b = best[lid], locked = !open || (n > 1 && !passed(best, field, n - 1));
      const node = btn('u-node' + (locked ? ' locked' : '') + (n === nx && open ? ' next' : '') + (b && gi(b) >= 1 ? ' done' : '') + (n > LADDER ? ' gen' : ''), `<b>${n}</b>${I.hard ? `<i class="u-skull">${SKULL}</i>` : ''}${locked ? `<i class="u-nlock">${LOCK(14)}</i>` : `<span class="u-nst">${[1, 2, 3].map((q) => `<em class="${q <= starsOf(b) ? 'on' : ''}">★</em>`).join('')}</span>`}`, () => {
        if (locked && !ctx.direct) { node.classList.remove('u-shake'); void node.offsetWidth; node.classList.add('u-shake'); return; }
        pick(n, node);
      }, { sfx, id: 'node-' + n, label: `שלב ${n}` });
      node.style.left = p.x + 'px'; node.style.top = p.y + 'px';
      inner.appendChild(node);
      // ── u142 review round 1 ── the journey: "אתה כאן" over the next level, a flag where the next chapter opens, a chest at the ladder's end
      if (open && n === nx) { const m = el('div', 'u-here', `<span class="u-hav">${KOHEN(30)}</span><small>אתה כאן</small>`); m.style.left = p.x + 'px'; m.style.top = p.y + 'px'; inner.appendChild(m); }
      const opens = FIELD_IDS.find((f2) => OPEN_AFTER[f2] && OPEN_AFTER[f2][0] === field && OPEN_AFTER[f2][1] === n);
      if (opens) { const m = el('div', 'u-mflag' + (passed(best, field, n) ? ' got' : ''), `<i></i><small>נפתח: ${esc(FIELDS[opens].he)}</small>`); m.style.left = p.x + 'px'; m.style.top = p.y + 'px'; inner.appendChild(m); }
      if (n === LADDER) { const m = el('div', 'u-mchest' + (passed(best, field, n) ? ' got' : ''), `<svg width="34" height="30" viewBox="0 0 34 30" aria-hidden="true"><rect x="3" y="12" width="28" height="15" rx="2" fill="#9A5E2A" stroke="#4A2A0E" stroke-width="1.6"/><path d="M3 13 C3 4 31 4 31 13 Z" fill="#C77A3A" stroke="#4A2A0E" stroke-width="1.6"/><rect x="3" y="12" width="28" height="3" fill="#FFD45A"/><rect x="14.5" y="11" width="5" height="7" rx="1" fill="#FFE58A" stroke="#7A4A06"/></svg><small>סוף הפרק</small>`); m.style.left = p.x + 'px'; m.style.top = p.y + 'px'; inner.appendChild(m); }
      if ((focus && parseId(focus) && parseId(focus).field === field && parseId(focus).level === n) || (!focus && n === Math.min(nx, len))) setTimeout(() => { if (!dead) pick(n, node, true); }, 0);
    }
    // scroll so the chosen level is in view (RTL: level 1 at the right edge)
    setTimeout(() => { const c = inner.querySelector('.u-node.sel') || inner.querySelector('.u-node.next'); if (c) { const wr = wrap.getBoundingClientRect(), cr = c.getBoundingClientRect(); wrap.scrollLeft += (cr.left + cr.width / 2) - (wr.left + wr.width / 2); } }, 30);   // ── u142 review round 1 ── centre it by its real box (RTL scrollLeft is negative: the old offsetLeft sum left it at the edge)
  }
  function pick(n, node, quiet) {
    for (const x of wrap.querySelectorAll('.u-node.sel')) x.classList.remove('sel');
    node.classList.add('sel'); sel = n;
    const I = levelInfo(field, n) || {}, G = goalsOf(field, n), b = best[levelId(field, n)];
    side.innerHTML = '';
    side.appendChild(el('div', 'u-sidehead', `<div class="u-sidet">${esc(FIELDS[field].he)} · שלב ${n}${I.hard ? ' <span class="u-tag hard">שלב קשה</span>' : ''}</div><div class="u-sideg">${(I.goals || []).map((x) => `<span class="u-goal"><canvas width="1" height="1" data-ic="${esc(x.t)}"></canvas>${x.n}</span>`).join('')}<span class="u-goal mv">${I.moves || '?'} מהלכים</span></div>`));
    for (const cnv of side.querySelectorAll('canvas[data-ic]')) {
      try { const ic = ICON(cnv.dataset.ic, 22); cnv.width = ic.width; cnv.height = ic.height; cnv.getContext('2d').drawImage(ic, 0, 0); cnv.style.cssText = 'width:22px;height:22px'; } catch (e) { cnv.remove(); }
    }
    if (OLD_LINES) side.appendChild(goalLines(G, b));
    else { side.appendChild(el('div', 'u-sttl', 'מה צריך לכל כוכב')); side.appendChild(starTable(I, b)); }
    const play = btn('u-yellow u-play', 'שחק', () => onPlay && onPlay(levelId(field, n)), { sfx, id: 'play' });
    side.appendChild(play);
    if (!quiet) { side.classList.remove('u-pop'); void side.offsetWidth; side.classList.add('u-pop'); }
  }
  ctx.host.appendChild(root);
  requestAnimationFrame(() => { if (!dead) draw(); });
  return { el: root, destroy() { dead = true; cancelAnimationFrame(raf); root.remove(); } };
}
/** the three goal lines "רגיל / טוב / מושלם" with what each needs; the best already reached is ticked */
export function goalLines(G, best) {
  const box = el('div', 'u-goals');
  for (const [k, cls] of [['ok', 'silver'], ['good', 'gold'], ['perfect', 'perf']]) {
    if (!G[k]) continue;   // a row with nothing to say is no row (the book)
    const got = gi(best) >= gi(k);
    // ── u148 r4 ── a module's goals with `big` (shayara) set the perfect line larger, line by line ('\n': "בלי לאבד לב" / "36 נקודות · ציד משולש")
    box.appendChild(el('div', `u-gl ${cls}${got ? ' got' : ''}${G.big && k === 'perfect' ? ' two' : ''}`, `<b>${GRADE_HE[k]}${k === 'perfect' ? '!' : ''}</b><span>${esc(G[k] || '')}</span>${got ? '<i>✓</i>' : ''}`));
  }
  return box;
}
export { sleep, spring };
