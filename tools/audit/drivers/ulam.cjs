// The games hall (items.json section `ulam`): the hall itself (#ulam), the treasure board (#otzar), and the 14 short games.
// A game row: from the game's screen in the hall, the level's "שחק" pressed by a real tap / click, the game's intro cards answered by a
// tap, then one round played with the player's own input (CDP touch on the phone, the mouse on the pc) to the game's result card and
// the hall's end chain ("after-end" = back in the hall). WHERE to press is read from the game's own robot hook (root.__gazit,
// root.__kela, … , window.__u164, window.__U148_SHIR); for gazit / migdal / kela the game's own planner (src/game/ulam/*/bot.js, bundled
// here with esbuild, evaluated in the page) picks the move and the driver presses it. One deliberate mistake per round (the "miss" still).
// The hall / sefer / otzar rows are DOM screens: a tour of their tabs and cards by tap.
const fs = require('fs'), path = require('path');
const D = require('./_c/dom.cjs');
const REPO = fs.existsSync(path.join(__dirname, '..', '..', '..', 'src', 'game')) ? path.join(__dirname, '..', '..', '..') : '/home/user/mikdash';

let BOTS = null;
async function bots() {
  if (BOTS !== null) return BOTS;
  try {
    const esb = require(path.join(REPO, 'node_modules', 'esbuild'));
    const r = await esb.build({ stdin: { contents: fs.readFileSync(path.join(__dirname, '_c', 'ulam-bots.mjs'), 'utf8'), resolveDir: REPO, sourcefile: 'ulam-bots.mjs' }, bundle: true, format: 'iife', write: false, target: 'es2020', logLevel: 'silent', charset: 'utf8' });
    BOTS = r.outputFiles[0].text;
  } catch (e) { BOTS = ''; }
  return BOTS;
}

// in-page: the hook of the run on the page (the newest whose run is not over), and the state of the hall's flow
const PAGE = () => {
  window.__UH = (k) => {
    if (k === '__U148_SHIR') return window.__U148_SHIR || null;
    if (k.startsWith('u164.')) return (window.__u164 || {})[k.slice(5)] || null;
    const hs = []; for (const run of document.querySelectorAll('.u142-run')) { if (run[k]) hs.push(run[k]); for (const d of run.querySelectorAll('div')) if (d[k]) hs.push(d[k]); }
    for (let i = hs.length - 1; i >= 0; i--) if (!hs[i].over) return hs[i];
    return hs[0] || null;
  };
  window.__UFLOW = () => {
    const vis = window.__CD.vis;
    const run = [...document.querySelectorAll('.u142-run')].find(vis) || null;
    const chain = [...document.querySelectorAll('.u-chain, .b41-sumL, .b41-sum')].find(vis) || null;
    const HOOKS = ['__gazit', '__kela', '__migdal', '__regel', '__shayara', '__maalot', '__arba', '__sefer', '__U148_SHIR', 'u164.shearim', 'u164.shomrim', '__chafira', '__chevel'];
    let hook = null;
    if (run) {
      for (const k of HOOKS) {
        if (k === '__U148_SHIR') { const h = window.__U148_SHIR; if (h && run.querySelector('.sh-wrap, [class^=sh-]')) { hook = k; break; } continue; }
        if (k.startsWith('u164.')) { const h = (window.__u164 || {})[k.slice(5)]; if (h) { hook = k; break; } continue; }
        if (k === '__chevel') { if (window.__chevel && run.querySelector('.chv')) { hook = k; break; } continue; }
        if (k === '__chafira') { if (run.querySelector('[class^=cf-], .cf')) { hook = k; break; } continue; }
        if (window.__UH(k)) { hook = k; break; }
      }
    }
    // buttons a child would press now (inside the run, or on the chain), the pause buttons left out
    const scope = run || chain || document.querySelector('.u142');
    const btns = scope ? window.__CD.list(scope, !run && !!chain).filter((b) => !/pause|❚❚|השהיה/.test(b.cls + ' ' + b.text)) : [];
    const gm = document.querySelector('.u-game'); return { run: !!run, chain: !!chain, chainCls: chain ? String(chain.className).slice(0, 30) : null, hall: !!document.querySelector('.u142'), game: !!(gm && vis(gm)), hook, btns, last: window.__ULAM_LAST ? { ...window.__ULAM_LAST.result, ch: window.__ULAM_LAST.ch } : null };
  };
  return true;
};

const GO_RE = /data-a=fail|לאולם|המשך|התחל|שחק|יוצאים|קדימה|הבנתי|יאללה|מתחילים|לבנות|נגן|פותחים|אישור|לעבודה|יוצא|go|cta|collect|ok\b/i;
const QUIT_RE = /חזרה|יציאה|out|quit|back|sec|ghost|התחל מחדש|again|שוב|share|שתף/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── a finger held down (a joystick): touch on the phone, the left button on the pc ──
function stick(S) {
  let down = false, at = null;
  return {
    get down() { return down; },
    async to(x, y) {
      if (!down) { down = true; at = [x, y]; if (S.prof === 'phone') await S.touch('touchStart', [[x, y]]); else { await S.pg.mouse.move(x, y); await S.pg.mouse.down(); } return; }
      at = [x, y]; if (S.prof === 'phone') await S.touch('touchMove', [[x, y]]); else await S.pg.mouse.move(x, y, { steps: 2 });
    },
    async up() { if (!down) return; down = false; if (S.prof === 'phone') await S.touchEnd(); else await S.pg.mouse.up(); },
  };
}
async function path3(S, pts, ms = 400) {
  // press at pts[0], move through the rest, release (a drag along a path)
  const [x0, y0] = pts[0];
  if (S.prof === 'phone') {
    await S.touch('touchStart', [[x0, y0]]);
    for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; const n = 5; for (let k = 1; k <= n; k++) { await sleep(ms / (pts.length * n)); await S.touch('touchMove', [[ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]]); } }
    await sleep(60); await S.touchEnd();
  } else {
    const m = S.pg.mouse; await m.move(x0, y0); await m.down();
    for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; const n = 5; for (let k = 1; k <= n; k++) { await sleep(ms / (pts.length * n)); await m.move(ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n); } }
    await sleep(60); await m.up();
  }
}

// ── the games: prog() → { good, bad, over } read from the hook (good: successes so far, bad: failures so far); step(mode) plays one
//    move with real input ('good' as well as the planner can, 'bad' = one deliberate mistake). Each returns a short description. ──
const ev = (S, fn, a) => S.pg.evaluate(fn, a).catch((e) => ({ err: e.message }));
const GAMES = {
  __gazit: {
    watch: 600,
    prog: (S) => ev(S, () => { const z = window.__UH('__gazit'); if (!z) return null; const g = z.game; const L = typeof g.lines === 'number' ? g.lines : Array.isArray(g.lines) ? g.lines.length : 0; return { good: L, placed: g.stones, score: g.score, over: !!z.over, status: g.status }; }),
    async step(S, mode) {
      const m = await ev(S, (mode) => {
        const z = window.__UH('__gazit'); if (!z || z.over || z.game.status !== 'play') return null; const g = z.game;
        if (mode === 'bad') { let s = 0; while (s < 3 && g.used[s]) s++; if (s > 2) return null; const L = z.layout(); return { why: 'a stone dropped off the board (on the HUD)', from: z.grab(s), to: { x: L.W - 30, y: 30 } }; }
        let p = null; try { p = window.__AUDB && window.__AUDB.gazit(g); } catch (e) { p = null; }
        if (!p) for (let s = 0; s < 3 && !p; s++) if (!g.used[s]) for (let r = 0; r < 8 && !p; r++) for (let c = 0; c < 8 && !p; c++) if (g.fits(s, r, c)) p = { slot: s, r, c };
        if (!p) return null;
        return { why: `slot ${p.slot} → ${p.r},${p.c}`, from: z.grab(p.slot), to: z.dropAt(p.slot, p.r, p.c) };
      }, mode);
      if (!m || m.err) return null;
      await path3(S, [[m.from.x, m.from.y], [(m.from.x + m.to.x) / 2, (m.from.y + m.to.y) / 2], [m.to.x, m.to.y]], 420);
      await sleep(500); return m.why;
    },
  },
  __migdal: {
    badFirst: true, watch: 2500,
    prog: (S) => ev(S, () => { const z = window.__UH('__migdal'); if (!z) return null; const g = z.game; return { good: g.stones ? g.stones.length - (g.fallen | 0) : 0, bad: (g.fallen | 0) + (3 - (g.lives == null ? 3 : g.lives)), height: g.height, over: !!z.over, status: g.status }; }),
    async step(S, mode) {
      const q = await ev(S, (mode) => {
        const z = window.__UH('__migdal'); if (!z || z.over) return null; const g = z.game; if (g.status !== 'play' || !g.canDrop() || !g.hang) return { wait: 1 };
        const L = z.layout(); let m = null;
        if (mode !== 'bad') { try { m = window.__AUDB && window.__AUDB.migdal(g); } catch (e) { m = null; } }
        if (mode === 'bad') m = { rot: g.hang.rot, left: g.hang.left + 6, why: 'the stone moved far to the side, over the edge of the tower' };
        if (!m) m = { rot: g.hang.rot, left: g.hang.left };
        return { m, rot: g.hang.rot, key: g.hang.key, left: g.hang.left, s: L.s, field: { x: L.fx0, y: L.H * 0.62 }, drop: L.drop, help: L.help };
      }, mode);
      if (!q || q.err) return null; if (q.wait) { await sleep(300); return 'wait'; }
      if (q.m.reinforce && q.help) { await S.tap(q.help.x, q.help.y); await sleep(200); return 'reinforce'; }
      for (let k = 0; k < 4; k++) {
        const need = await ev(S, (rot) => { const h = window.__UH('__migdal').game.hang; if (!h) return false; const same = ['I', 'S', 'Z'].includes(h.key) ? (h.rot % 2) === (rot % 2) : h.key === 'O' || h.rot === rot; return !same; }, q.m.rot);
        if (!need) break; await S.tap(q.field.x + 30, q.field.y); await sleep(150);
      }
      const dx = (q.m.left - q.left) * q.s;
      if (Math.abs(dx) > 0.5) { const x0 = q.field.x - dx / 2; await path3(S, [[x0, q.field.y], [x0 + dx, q.field.y]], 300); await sleep(150); }
      await S.tap(q.drop.x, q.drop.y); await sleep(900);
      return q.m.why || `turn ${q.m.rot} at ${q.m.left}`;
    },
  },
  __kela: {
    badFirst: true, watch: 3500,
    prog: (S) => ev(S, () => { const z = window.__UH('__kela'); if (!z) return null; const W = z.W; return { good: W.down | 0, thrown: W.thrown, left: W.ammo.length - W.thrown, over: !!z.over, ready: z.ready }; }),
    async step(S, mode) {
      const q = await ev(S, (mode) => {
        const z = window.__UH('__kela'); if (!z || z.over) return null; if (!z.ready || z.cardOpen) return { wait: 1 };
        const L = z.layout(); let p = null;
        if (mode !== 'bad') { try { p = window.__AUDB && window.__AUDB.kela(z.W, z.L); } catch (e) { p = null; } }
        if (!p && mode !== 'bad') { const i = z.W.targets.findIndex((t) => !t.down); const a = i >= 0 ? z.aim(i) : null; if (a) p = { pull: a.pull || a, tapX: null }; }
        if (mode === 'bad' || !p) p = { pull: { x: 18, y: 10 }, tapX: null, why: 'a weak short pull (the stone drops near the sling)' };
        return { p, press: { x: Math.round(L.Wd * 0.62), y: Math.round(L.Hd * 0.55) } };
      }, mode);
      if (!q || q.err) return null; if (q.wait) { await sleep(300); return 'wait'; }
      const { press: P, p } = q; const pts = [[P.x, P.y]]; for (let k = 1; k <= 6; k++) pts.push([P.x + (p.pull.x * k) / 6, P.y + (p.pull.y * k) / 6]);
      await path3(S, pts, 300);
      if (p.tapX != null) { for (let k = 0; k < 60; k++) { const c = await ev(S, (tx) => { const z = window.__UH('__kela'); const W = z && z.W; return !!(z && z.canTap && W.cur && W.cur.position.x <= tx); }, p.tapX); if (c === true) { await S.tap(P.x - 40, P.y - 60); break; } await sleep(40); } }
      await sleep(300);
      return p.why || `pull ${Math.round(p.pull.x)},${Math.round(p.pull.y)}`;
    },
  },
  __chevel: {
    prog: (S) => ev(S, () => { const d = window.__chevel; if (!d) return null; const M = d.M; return { good: M.closings | 0, pct: M.pct, over: !!(M.over || d.ended) }; }),
    async step(S, mode, st) {
      const W = S.W, H = S.H, base = [Math.round(W * 0.2), Math.round(H * 0.62)];
      const a = await ev(S, () => { const d = window.__chevel; return d ? d.M.botAngle() : null; });
      if (!st.stick) st.stick = stick(S);
      if (!st.stick.down) await st.stick.to(base[0], base[1]);
      const ang = typeof a === 'number' ? (mode === 'bad' ? a + Math.PI : a) : (Date.now() / 1500) % (2 * Math.PI);
      await st.stick.to(base[0] + Math.cos(ang) * 46, base[1] + Math.sin(ang) * 46);
      if (mode === 'bad') { await sleep(1800); return 'steered against the hint for 1.8 s'; }
      await sleep(120); return 'steer';
    },
    async end(S, st) { if (st.stick) await st.stick.up(); },
  },
  __shayara: {
    prog: (S) => ev(S, () => { const z = window.__UH('__shayara'); if (!z) return null; const W = z.W; return { good: (W.foodN | 0) + (W.absorbed | 0), bad: (W.hits | 0), lives: W.lives, over: !!z.over }; }),
    async step(S, mode, st) {
      const q = await ev(S, (mode) => {
        const z = window.__UH('__shayara'); if (!z || z.over || z.cardOpen) return null; const W = z.W, me = W.me;
        const hx = me && (me.x != null ? me.x : me.body && me.body[0] && me.body[0].x), hy = me && (me.y != null ? me.y : me.body && me.body[0] && me.body[0].y);
        let tgt = null, bd = 1e9; const list = mode === 'bad' ? [...(W.bots || []).map((b) => b.body ? b.body[0] : b), ...(W.rocks || [])] : (W.food || []);
        for (const f of list) { if (!f || f.x == null) continue; const d = (f.x - hx) ** 2 + (f.y - hy) ** 2; if (d < bd) { bd = d; tgt = f; } }
        const ang = tgt && hx != null ? Math.atan2(tgt.y - hy, tgt.x - hx) : null;
        return { ang };
      }, mode);
      if (q === null) { if (st.stick) await st.stick.up(); await sleep(300); return null; }
      const base = [Math.round(S.W * 0.25), Math.round(S.H * 0.6)];
      if (!st.stick) st.stick = stick(S);
      if (!st.stick.down) await st.stick.to(base[0], base[1]);
      const ang = q.ang != null ? q.ang : (Date.now() / 2000) % (2 * Math.PI);
      await st.stick.to(base[0] + Math.cos(ang) * 50, base[1] + Math.sin(ang) * 50);
      if (mode === 'bad') { await sleep(2500); return 'steered at the nearest rival / rock for 2.5 s'; }
      await sleep(150); return 'steer';
    },
    async end(S, st) { if (st.stick) await st.stick.up(); },
  },
  __maalot: {
    prog: (S) => ev(S, () => { const z = window.__UH('__maalot'); if (!z) return null; const W = z.W, me = W.me || {}; return { good: (me.stack | 0) + (me.climbed | 0) + (me.score | 0), stones: me.stack, over: !!z.over }; }),
    async step(S, mode, st) {
      const q = await ev(S, (mode) => {
        const z = window.__UH('__maalot'); if (!z || z.over || z.cardOpen) return null; const W = z.W, me = W.me;
        if (!me || me.x == null) return { ang: null };
        let tgt = null, bd = 1e9;
        for (const s of W.stones || []) { if (!s || s.x == null || s.taken || s.held) continue; if (s.own != null && me.id != null && s.own !== me.id && mode !== 'bad') continue; const d = (s.x - me.x) ** 2 + ((s.y || 0) - (me.y || 0)) ** 2; if (d < bd) { bd = d; tgt = s; } }
        return { ang: tgt ? Math.atan2((tgt.y || 0) - (me.y || 0), tgt.x - me.x) : null };
      }, mode);
      if (q === null) { if (st.stick) await st.stick.up(); await sleep(300); return null; }
      const base = [Math.round(S.W * 0.5), Math.round(S.H * 0.6)];
      if (!st.stick) st.stick = stick(S);
      if (!st.stick.down) await st.stick.to(base[0], base[1]);
      st.k = (st.k || 0) + 1;
      const ang = q.ang != null ? q.ang : [-Math.PI / 4, -3 * Math.PI / 4, 0, Math.PI][Math.floor(st.k / 12) % 4];
      await st.stick.to(base[0] + Math.cos(ang) * 50, base[1] + Math.sin(ang) * 50);
      if (mode === 'bad') { await sleep(2000); return 'walked the other way for 2 s'; }
      await sleep(150); return 'steer';
    },
    async end(S, st) { if (st.stick) await st.stick.up(); },
  },
  __regel: {
    prog: (S) => ev(S, () => { const z = window.__UH('__regel'); if (!z) return null; const R = z.R; return { good: R.got | 0, bad: R.stumbles | 0, d: Math.round(R.d || 0), over: !!(z.state === 'over' || z.state === 'end' || z.over), state: z.state }; }),
    async step(S, mode, st) {
      const q = await ev(S, () => { const z = window.__UH('__regel'); if (!z) return null; const L = z.layout(); return { state: z.state, W: L.Wd, H: L.Hd }; });
      if (!q || q.err) return null;
      const cx = q.W * 0.55, cy = q.H * 0.55;
      st.k = (st.k || 0) + 1;
      const dir = mode === 'bad' ? 'none' : ['left', 'up', 'right', 'up', 'down', 'right', 'left', 'up'][st.k % 8];
      if (q.state === 'ready') { await S.tap(cx, cy); await sleep(300); return 'wake'; }
      if (dir === 'none') { await sleep(2500); return 'no swipe for 2.5 s (runs into what comes)'; }
      const d = 90, v = { left: [-d, 0], right: [d, 0], up: [0, -d], down: [0, d] }[dir];
      await path3(S, [[cx, cy], [cx + v[0], cy + v[1]]], 120);
      await sleep(650); return 'swipe';
    },
  },
  __arba: {
    prog: (S) => ev(S, () => { const z = window.__UH('__arba'); if (!z) return null; const s = z.state; return { good: s.series.filter((x) => x === 'w').length + (s.plies || 0) * 0, bad: s.series.filter((x) => x === 'l').length, plies: s.plies, over: !!s.over, phase: s.phase, card: s.card, cardButtons: s.cardButtons }; }),
    async step(S, mode, st) {
      const q = await ev(S, (mode) => {
        const z = window.__UH('__arba'); if (!z) return null; const s = z.state; if (s.card || s.over) return { card: s.card };
        if (s.turn !== 0 && s.turn !== 'me' && s.turn !== 1 && s.turn != null && typeof s.turn !== 'number') return { wait: 1 };
        const L = z.layout(); const legal = (s.legal || []).filter((m) => m < 7); if (!legal.length) return { wait: 1 };
        let c;
        if (mode === 'bad') c = legal.includes(0) ? 0 : legal[0];
        else { const th = (s.threats || []).filter((x) => legal.includes(x)); c = th.length ? th[0] : [3, 2, 4, 1, 5, 0, 6].find((x) => legal.includes(x)); }
        const col = L.cols[c]; return { c, x: col.x + col.w / 2, y: col.y + Math.min(col.h * 0.3, 60), why: mode === 'bad' ? 'a stone in the corner column, not blocking' : null };
      }, mode);
      if (!q || q.err) return null; if (q.card || q.wait) { await sleep(400); return null; }
      await S.tap(q.x, q.y); await sleep(1300); return q.why || `column ${q.c}`;
    },
  },
  __U148_SHIR: {
    prog: (S) => ev(S, () => { const h = window.__U148_SHIR; if (!h) return null; const s = h.state(); const J = h.judge(); const S2 = J && J.S; return { good: S2 ? (S2.hits | 0) + (S2.perfect | 0) + (S2.good | 0) + (S2.score > 0 ? 1 : 0) * 0 : 0, score: s.score, strings: s.strings, bad: S2 ? (S2.miss | 0) + (S2.misses | 0) : 0, over: !!(s.over || s.grade || s.dead), phase: s.phase }; }),
    async step(S, mode, st) {
      const q = await ev(S, (mode) => {
        const h = window.__U148_SHIR; if (!h) return null; const s = h.state(); if (s.phase !== 'play' || s.paused) return { phase: s.phase };
        const ch = h.chart(), Lo = h.layout(); const now = s.now;
        const yHit = Lo.yHit || Lo.hitY || Lo.yLine || (Lo.yTop != null ? Lo.yTop + (innerHeight - Lo.yTop) * 0.6 : innerHeight * 0.75);
        const nx = ch.notes.find((n) => n.t >= now - 0.03 && !n.done && !n.hit);
        if (mode === 'bad') { const lane = nx ? (nx.lane + 2) % 4 : 0; return { tap: [Lo.x[lane] + Lo.w / 2, yHit], why: 'a tap on an empty lane' }; }
        if (!nx) return { idle: 1 };
        const dt = nx.t - now; if (dt > 0.12) return { wait: Math.min(400, (dt - 0.06) * 1000) };
        return { tap: [Lo.x[nx.lane] + Lo.w / 2, yHit], lane: nx.lane };
      }, mode);
      if (!q || q.err) return null;
      if (q.phase && q.phase !== 'play') { await sleep(300); return null; }
      if (q.wait) { await sleep(q.wait); return null; }
      if (q.idle) { await sleep(200); return null; }
      await S.tap(q.tap[0], q.tap[1]); await sleep(40); return q.why || null;
    },
  },
  'u164.shearim': {
    prog: (S) => ev(S, () => { const z = (window.__u164 || {}).shearim; if (!z) return null; const M = z.M; return { good: M.built ? M.built.size || M.built.length || 0 : 0, groups: M.groups ? M.groups.length : 0, over: !!z.ended }; }),
    async step(S, mode, st) {
      st.k = (st.k || 0);
      const plans = [['cw', 'p86_96', 'p100_96', 'p114_96', 'p128_96', 'ws', 'oil'], ['ws', 'nazir'], ['ws', 'wc', 'nik', 'court']];
      if (mode === 'bad') { const p = await ev(S, () => { const z = window.__u164.shearim; const ids = Object.keys(z.M.nodes); return { a: z.toS(ids[0]), b: z.finger(ids[ids.length - 1]) }; }); if (!p || p.err) return null; await path3(S, [[p.a.x, p.a.y], [p.b.x, p.b.y]], 300); await sleep(800); return 'a rope pulled straight across the map'; }
      if (st.k >= plans.length) { await sleep(500); return null; }
      const ids = plans[st.k++];
      const pts = await ev(S, (ids) => { const z = window.__u164.shearim; if (!z || !ids.every((i) => z.M.nodes[i])) return null; const a = z.toS(ids[0]); return [[a.x, a.y], [a.x + 14, a.y], ...ids.slice(1).map((i) => { const f = z.finger(i); return [f.x, f.y]; })]; }, ids);
      if (!pts || pts.err) { st.k = plans.length; return 'plan nodes missing'; }
      await path3(S, pts, 160 * pts.length); await sleep(400); return 'rope ' + ids.join('→');
    },
  },
  'u164.shomrim': {
    prog: (S) => ev(S, () => { const z = (window.__u164 || {}).shomrim; if (!z) return null; const M = z.M; return { good: M.lines ? M.lines.reduce((n, l) => n + l.posts.length, 0) : 0, over: !!z.ended }; }),
    async step(S, mode, st) {
      const drag = async (ids) => { const pts = await ev(S, (ids) => { const z = window.__u164.shomrim; if (!z || !ids.every((i) => z.M.posts[i] || (z.M.nodes && z.M.nodes[i]))) { try { const a = z.toS(ids[0]); return [[a.x, a.y], [a.x, a.y + 14], ...ids.slice(1).map((i) => { const f = z.finger(i); return [f.x, f.y]; })]; } catch (e) { return null; } } const a = z.toS(ids[0]); return [[a.x, a.y], [a.x, a.y + 14], ...ids.slice(1).map((i) => { const f = z.finger(i); return [f.x, f.y]; })]; }, ids); if (pts && !pts.err) await path3(S, pts, 180 * pts.length); };
      st.k = st.k || 0;
      if (st.k === 0) { st.k++; await drag(['kiponos', 'chuldaW', 'chuldaE']); return 'line kiponos→chulda'; }
      if (st.k === 1) { st.k++; await drag(['tadi', 'kiponos']); return 'line tadi→kiponos'; }
      if (mode === 'bad') { const p = await ev(S, () => { const z = window.__u164.shomrim; const on = Object.values(z.M.posts).filter((p) => p.on); return on.length ? z.toS(on[0].id) : null; }); if (p && !p.err) { await S.tap(p.x, p.y); await S.tap(p.x, p.y); } await sleep(600); return 'a double tap on a guarded post'; }
      const s = await ev(S, () => { const z = window.__u164.shomrim; const M = z.M; return { on: Object.values(M.posts).filter((p) => p.on).map((p) => [p.id, p.a]), lines: M.lines.map((l) => l.posts), t: M.t, pick: !!document.querySelector('.hy-pick') }; });
      if (!s || s.err) return null;
      if (s.pick) { const b = await D.tapMatch(S, /hy-pick/); await sleep(400); return b ? 'pick' : null; }
      const plan = { shushan: ['chuldaE', 'shushan'], aS1: ['kiponos', 'aS1'], aN1: ['tadi', 'aN1'], nikanor: ['shushan', 'nikanor'] };
      st.done = st.done || {};
      for (const [id] of s.on) if (plan[id] && !st.done[id]) { st.done[id] = 1; await drag(plan[id]); return 'line to ' + id; }
      const onLine = new Set(s.lines.flat()); const low = s.on.filter(([id]) => !onLine.has(id)).sort((a, b) => a[1] - b[1])[0];
      if (low && low[1] < 0.6 && s.t - (st.lastSend || -99) > 6) { st.lastSend = s.t; const p = await ev(S, (id) => window.__u164.shomrim.toS(id), low[0]); if (p && !p.err) await S.tap(p.x, p.y); return 'the man to ' + low[0]; }
      await sleep(250); return null;
    },
  },
  __chafira: {
    prog: (S) => ev(S, () => { const B = window.__CF_BOT; const G = B && B.game; if (!G) return null; let open = 0; const N = G.site.cols * G.site.rows; for (let i = 0; i < N; i++) if (G.isOpen(i)) open++; return { good: G.state && G.state.exposed ? G.state.exposed.length : open, open, left: G.left && G.left(), over: !!document.querySelector('.cf-ov.on .cf-btn') }; }),
    async step(S, mode) {
      const cer = await D.tapMatch(S, /cf-txt|cf-cer/, '.cf-cer'); if (cer) { await sleep(600); return 'ceremony'; }
      const q = await ev(S, (mode) => {
        const B = window.__CF_BOT; if (!B || !B.game || !B.cell) return null; if (B.locked && B.locked()) return { wait: 1 };
        const G = B.game, N = G.site.cols * G.site.rows; const cl = []; for (let i = 0; i < N; i++) if (!G.isOpen(i) && !G.isRock(i) && !G.isFlag(i)) cl.push(i);
        const Lyt = G.layout; const fc = Lyt ? Lyt.flatMap((s) => s.cells).filter((i) => !G.isOpen(i)) : [];
        let t;
        if (G.state.status === 'new') t = Math.floor(G.site.rows / 2) * G.site.cols + Math.floor(G.site.cols / 2);
        else if (mode === 'bad') t = cl.filter((i) => !fc.includes(i)).sort((a, b) => (G.nums[b] | 0) - (G.nums[a] | 0)).pop();
        else t = fc[0] != null ? fc[0] : cl[0];
        if (t == null) return { wait: 1 };
        const p = B.cell(t); return { x: p.x, y: p.y, t, why: mode === 'bad' ? 'a strike on an empty cell far from the finds' : null };
      }, mode);
      if (!q || q.err) return null; if (q.wait) { await sleep(300); return null; }
      await S.tap(q.x, q.y); await sleep(700); return q.why || 'strike ' + q.t;
    },
  },
};

// ── the flow ──
async function hallFlow(ctx) {
  const S = ctx.S; const st0 = await ev(S, () => window.__UFLOW());
  return st0;
}
async function waitFor(ctx, fn, ms) { const t = Date.now(); while (Date.now() - t < ms) { const r = await fn(); if (r) return r; await ctx.wait(400); } return null; }

async function playGame(ctx, gameId, opts = {}) {
  const S = ctx.S;
  ctx.notes.plan = 'the game screen → "שחק" (tap) → intro cards (tap) → one round with real touch / mouse at points read from the game\'s robot hook; one deliberate mistake; result card → the hall\'s chain → the hall';
  // the screen of the game (or the hall) must be up
  const up = await waitFor(ctx, async () => { const f = await hallFlow(ctx); return f && (f.game || f.run) ? f : null; }, 25000);
  if (!up) { ctx.notes.why = 'the game screen did not open in 25 s'; return; }
  const c0 = await ev(S, () => { const e = document.querySelector('.u-game [data-u=play]'); return e ? (e.innerText || '').trim() : null; });
  ctx.notes.playButton = c0;
  // "שחק" (or "אימון" / the daily challenge's first "שחק")
  const pb = await D.tapMatch(S, /data-u=play|u-play/, '.u-game') || await D.tapMatch(S, /שחק|אימון/, '.u-game');
  if (!pb) { ctx.notes.why = 'no play button on the game screen'; return; }
  ctx.drivenBy = 'pointer';
  ctx.log('play pressed', D.short(pb));
  const runUp = await waitFor(ctx, async () => { const f = await hallFlow(ctx); return f && f.run ? f : null; }, 15000);
  if (!runUp) { const t = await ev(S, () => { const x = document.querySelector('.u-toast'); return x ? x.innerText : null; }); ctx.notes.why = 'no run after "שחק"' + (t ? ': toast ' + t : ''); await ctx.still('play', 'no-run'); return; }
  const st = {}; let base = null, acts = 0, cards = 0, introShot = false, badDone = false, lastGood = 0, lastHook = null, overSeen = 0, endT = 0;
  const T0 = Date.now(); const hookSeen = new Set();
  while (!ctx.dead) {
    const f = await hallFlow(ctx); if (!f || f.err) { await ctx.wait(300); continue; }
    if (f.chain) { if (!ctx.done.end) { await ctx.wait(800); ctx.done.end = 1; ctx.ended = true; await ctx.still('play', 'end', { event: 'the result summary (' + f.chainCls + ')' + (f.last ? ' ' + JSON.stringify(f.last) : '') }); } break; }
    if (!f.run) {
      // back on the game screen without the chain: a quit / no result
      if (acts && !f.chain) { const c = await waitFor(ctx, async () => { const g2 = await hallFlow(ctx); return g2 && (g2.chain || g2.run) ? g2 : null; }, 5000); if (c) continue; }
      if (f.game && acts) { ctx.notes.noResult = 'the run closed back to the game screen with no chain'; ctx.done.end = 1; ctx.ended = true; await ctx.still('play', 'end', { event: 'run closed, no result' }); break; }
      await ctx.wait(400); continue;
    }
    if (f.hook && f.hook !== lastHook) { lastHook = f.hook; hookSeen.add(f.hook); ctx.log('hook', f.hook); if (f.hook === 'u164.shearim' || f.hook === 'u164.shomrim') await sleep(10); }
    const G = f.hook && GAMES[f.hook];
    const pr = G ? await G.prog(S) : null;
    const over = !!(pr && pr.over);
    // a card / button to press (an intro card, "new" cards, a result card, the end chain's buttons)
    const skip = f.btns.find((b) => /data-a=calskip|דלג/.test(b.data + ' ' + b.text));
    if (skip) { if (!ctx.notes.calibration) { ctx.notes.calibration = 'the rhythm calibration card came: skipped ("דלג")'; await ctx.shot('calibration'); } await D.press(S, skip); await ctx.wait(900); continue; }
    const go = f.btns.find((b) => !b.disabled && GO_RE.test([b.text, b.cls, b.data].join(' ')) && !QUIT_RE.test(b.cls + ' ' + b.text) && !/u-lv|sf-tile/.test(b.cls));
    if (go && (!acts || over || !G || cards < 6 || /card|ov|cta|go|btn/.test(go.cls))) {
      if (over && !ctx.done.end) { await ctx.wait(1200); ctx.done.end = 1; ctx.ended = true; await ctx.still('play', 'end', { event: 'result card: ' + go.text }); }
      else if (!introShot && !acts) { introShot = true; await ctx.shot('intro'); }
      cards++; await D.press(S, go); ctx.log('card', D.short(go)); if (G && G.end) await G.end(S, st); await ctx.wait(900); continue;
    }
    if (over) { if (!overSeen) { overSeen = Date.now(); await ctx.wait(1500); if (!ctx.done.end) { ctx.done.end = 1; ctx.ended = true; await ctx.still('play', 'end', { event: 'the game is over: its finale / result' }); } } await ctx.wait(400); continue; }
    if (!G) {
      // a game without an adapter: taps over the play field (where the run's canvas is), as a curious child would
      // (a match-3 board takes a swap as a short flick between neighbours: every other move is a flick of ~one cell)
      acts++; const x = S.W * (0.3 + 0.4 * Math.random()), y = S.H * (0.3 + 0.5 * Math.random());
      const s0 = await D.sig(S, '.u142-run');
      const pair = await ev(S, () => (Array.isArray(window.__UX24_M3) && window.__UX24_M3.length === 2 ? window.__UX24_M3 : null));
      if (pair && !pair.err && acts % 4 !== 3) { await S.drag(pair[0].x, pair[0].y, pair[1].x, pair[1].y, 200); ctx.notes.m3hint = 'swaps along the board\'s own hint (window.__UX24_M3) when it shows, else random flicks'; }
      else if (acts % 2) { const d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)], L = Math.min(S.W, S.H) * 0.09; await S.drag(x, y, x + d[0] * L, y + d[1] * L, 180); } else await S.tap(x, y);
      await ctx.wait(800);
      if (!ctx.done.hit && acts > 1 && (await D.sig(S, '.u142-run')) !== s0) { ctx.done.hit = 1; await ctx.still('play', 'hit', { event: 'the run\'s text changed after a ' + (acts % 2 ? 'flick' : 'tap') + ' (no adapter: first visible reaction)' }); }
      if (acts === 1) ctx.notes.generic = 'no adapter for this run (hook ' + (f.hook || 'none') + '): taps and one-cell flicks at random over the field';
      continue;
    }
    if (pr && base == null) base = { good: pr.good | 0, bad: pr.bad | 0 };
    if (opts.exploit) {
      // v2 exploit: taps (and short flicks) all over the play field without aiming, ~20 s; did the score move?
      const t1 = Date.now(); let n = 0;
      while (Date.now() - t1 < 20000 && !ctx.dead) {
        const x = S.W * (0.1 + 0.8 * Math.random()), y = S.H * (0.2 + 0.7 * Math.random());
        if (n % 3 === 2) await S.drag(x, y, x + (Math.random() - 0.5) * 160, y + (Math.random() - 0.5) * 120, 160); else await S.tap(x, y);
        n++; await ctx.wait(220);
      }
      const p2 = await G.prog(S);
      ctx.notes.exploit = { what: 'spam taps / flicks over the field without aiming, 20 s', inputs: n, hook: f.hook, before: pr, after: p2, gained: p2 && pr ? (p2.good | 0) - (pr.good | 0) : null, over: p2 && p2.over };
      return;
    }
    // one deliberate mistake after the first success (or after 25 s with none)
    const mode = opts.miss || (G.badFirst && !badDone) || (!badDone && (ctx.done.hit || Date.now() - T0 > 25000) && acts > 0) ? 'bad' : 'good';
    let why = null;
    try { why = await G.step(S, mode, st); } catch (e) { if (ctx.dead) break; ctx.log('step error', e.message); await ctx.wait(400); }
    if (why && why !== 'wait') { acts++; if (acts < 40 && !/^(steer|swipe)$/.test(why)) ctx.log(mode, why); }
    if (mode === 'bad' && why && why !== 'wait') { badDone = true; ctx.notes.mistake = why; if (opts.miss) { ctx.notes.miss = 'one deliberate mistake: ' + why; await ctx.wait(2500); return; } }
    await ctx.check();
    let p2 = await G.prog(S);
    // (a throw / a drop takes a moment to land: watch the counters a little)
    for (let k = 0; k < (G.watch || 0) / 250 && p2 && !p2.err && base && !p2.over; k++) { if ((p2.good | 0) > base.good || (p2.bad | 0) > base.bad) break; await ctx.wait(250); p2 = await G.prog(S); }
    if (p2 && !p2.err && base) {
      if (!ctx.done.hit && (p2.good | 0) > base.good) { ctx.done.hit = 1; await ctx.wait(250); await ctx.still('play', 'hit', { event: `${f.hook}: success count ${base.good}→${p2.good | 0}` + (why ? ' after ' + why : '') }); }
      const badUp = (p2.bad | 0) > base.bad;
      if (!ctx.done.miss && (badUp || (mode === 'bad' && badDone))) {
        if (mode === 'bad') await ctx.wait(Math.min(2000, G.watch || 700));
        const p3 = mode === 'bad' ? await G.prog(S) : p2;
        ctx.done.miss = 1; await ctx.still('play', 'miss', { event: (mode === 'bad' ? 'deliberate: ' + (why || '?') : 'failure') + `; fail count ${base.bad}→${(p3 && p3.bad) | 0}` });
      }
      lastGood = p2.good | 0;
    }
    if (G.wait) await ctx.wait(G.wait); else await ctx.check();
  }
  for (const k of Object.keys(GAMES)) if (GAMES[k].end) await GAMES[k].end(S, st).catch(() => null);
  ctx.notes.hooks = [...hookSeen]; ctx.notes.actions = acts; ctx.notes.cardsPressed = cards;
  ctx.notes.result = (await hallFlow(ctx) || {}).last;
  // the chain → the hall ("after-end" is taken by the core after the play)
  if (ctx.ended) {
    let shotChain = false;
    for (let i = 0; i < 25; i++) {
      const f = await hallFlow(ctx); if (!f || !f.chain) { if (f && !f.run && i > 2) break; await ctx.wait(500); continue; }
      if (i < 4) ctx.log('chain', f.chainCls, JSON.stringify(f.btns.map((b) => D.short(b) + (b.ok ? '' : ' COVERED by ' + b.by))).slice(0, 300));
      const cov = f.btns.filter((b) => !b.ok); if (cov.length && !ctx.notes.chainCovered) ctx.notes.chainCovered = cov.map((b) => D.short(b) + ' under ' + b.by).slice(0, 4);
      const skip = f.btns.find((b) => /data-a=skip/.test(b.data)); if (skip) { await D.press(S, skip); await ctx.wait(900); continue; }
      const home = f.btns.find((b) => /data-u=home|data-a=home/.test(b.data));
      if (home) { if (!shotChain && !/b41/.test(f.chainCls || '')) { shotChain = true; await ctx.shot('chain'); } await D.press(S, home); ctx.log('chain home'); await ctx.wait(1500); continue; }
      const next = f.btns.find((b) => !b.disabled && /skip|u-c|chain|המשך|next/.test(b.cls + ' ' + b.text + ' ' + b.data) && !/again|שוב|הבא/.test(b.text + b.data));
      if (next) { await D.press(S, next); await ctx.wait(900); } else { await S.tap(S.W / 2, S.H * 0.8); await ctx.wait(900); }
    }
  }
}

// the hall's entrance (#ulam): its tabs, a game card, the catalog, back
async function hallTour(ctx) {
  const S = ctx.S; ctx.screenType = 'dom'; ctx.notes.screenType = 'dom';
  ctx.notes.plan = 'the hall by tap: each tab, a game card (its screen) and back, the catalog, the road; one still each';
  await waitFor(ctx, async () => { const f = await hallFlow(ctx); return f && f.hall ? f : null; }, 25000);
  await ctx.wait(800);
  // a ceremony on the way (building crowns): collect
  if (await D.tapMatch(S, /collect|אסוף|המשך/, '.u-cere')) { ctx.drivenBy = 'pointer'; await ctx.wait(900); }
  const L = await D.list(S, '.u142'); ctx.notes.hallButtons = Array.isArray(L) ? L.length : L; ctx.notes.hallButtonList = Array.isArray(L) ? L.slice(0, 30).map(D.short) : null;
  const tabs = Array.isArray(L) ? L.filter((b) => /data-u=tab|u-tab/.test(b.data + ' ' + b.cls)) : [];
  for (const t of tabs.slice(0, 3)) { await D.press(S, t); ctx.drivenBy = 'pointer'; await ctx.wait(900); await ctx.still('play', 'tab-' + (t.data.replace(/.*tab-?/, '') || t.text).slice(0, 12)); }
  if (tabs.length) { await D.press(S, tabs[0]); await ctx.wait(700); }
  const card = await D.tapMatch(S, /u-card/, '.u142');
  if (card) { ctx.drivenBy = 'pointer'; await ctx.wait(1500); ctx.done.hit = 1; await ctx.still('play', 'hit', { event: 'a game card tapped: ' + D.short(card) }); const b = await D.tapMatch(S, /data-u=back|u-back/, '.u142'); await ctx.wait(1000); ctx.notes.cardBack = !!b; }
  const all = await D.tapMatch(S, /u-all|catalog|כל המשחקים/, '.u142');
  if (all) { await ctx.wait(1000); await ctx.shot('catalog'); await D.tapMatch(S, /data-u=back|u-back/, '.u142'); await ctx.wait(800); }
  const road = await D.tapMatch(S, /road|דרך/, '.u142', { not: /u-card/ });
  if (road) { await ctx.wait(1000); await ctx.shot('road'); await D.tapMatch(S, /data-u=back|u-back/, '.u142'); await ctx.wait(800); }
  const back = await D.tapMatch(S, /data-u=back|u-back/, '.u142');
  await ctx.wait(1200); ctx.done.end = 1; ctx.ended = true; await ctx.still('play', 'end', { event: 'the hall\'s back button: ' + (back ? D.short(back) : 'none found') });
}

// the book (sefer): pages by tap, a challenge if one opens
async function seferTour(ctx) {
  const S = ctx.S; ctx.notes.screenType = 'dom';
  await waitFor(ctx, async () => { const f = await hallFlow(ctx); return f && (f.game || f.run) ? f : null; }, 25000);
  const pb = await D.tapMatch(S, /data-u=play|u-play/, '.u-game'); if (pb) { ctx.drivenBy = 'pointer'; await ctx.wait(1500); }
  for (let k = 0; k < 6 && !ctx.dead; k++) {
    const f = await hallFlow(ctx); if (!f.run) break;
    const skip = f.btns.find((b) => /data-a=calskip|דלג/.test(b.data + ' ' + b.text));
    if (skip) { if (!ctx.notes.calibration) { ctx.notes.calibration = 'the rhythm calibration card came: skipped ("דלג")'; await ctx.shot('calibration'); } await D.press(S, skip); await ctx.wait(900); continue; }
    const go = f.btns.find((b) => GO_RE.test(b.text + ' ' + b.cls) && !/sf-tile|ghost/.test(b.cls)); if (go) { await D.press(S, go); await ctx.wait(900); continue; }
    const tile = f.btns.find((b) => /sf-tile/.test(b.cls) && !/future/.test(b.cls));
    if (tile) { await D.press(S, tile); ctx.drivenBy = 'pointer'; await ctx.wait(1300); ctx.done.hit = 1; await ctx.still('play', 'hit', { event: 'a page opened: ' + tile.text }); break; }
    await ctx.wait(800);
  }
  // in the page: a card / target, and the question if one comes
  const st = await ev(S, () => { const z = window.__UH('__sefer'); return z ? { screen: z.screen, page: z.page, q: z.question, t: z.targets ? z.targets().slice(0, 6) : null } : null; });
  ctx.notes.sefer = st;
  if (st && st.t && st.t.length) { const t = st.t[0]; const p = t.x != null ? t : t.box ? { x: t.box[0] + t.box[2] / 2, y: t.box[1] + t.box[3] / 2 } : null; if (p) { await S.tap(p.x, p.y); await ctx.wait(1000); await ctx.shot('target'); } }
  const f2 = await hallFlow(ctx); const other = f2.btns.filter((b) => !/ghost|✕/.test(b.cls + b.text));
  if (other[1]) { await D.press(S, other[1]); await ctx.wait(1000); await ctx.shot('page-btn'); }
  const x = await D.tapMatch(S, /✕|ghost|חזרה|back/, '.u142-run'); await ctx.wait(1000);
  const x2 = await D.tapMatch(S, /✕|ghost|חזרה|back/, '.u142-run'); await ctx.wait(1000);
  ctx.done.end = 1; ctx.ended = true; await ctx.still('play', 'end', { event: 'left the book: ' + [x, x2].map(D.short).join(' / ') });
}

module.exports = {
  name: 'ulam',
  match(row, section) { return section.id === 'ulam'; },
  async play(ctx) {
    const S = ctx.S;
    await D.inject(S); await S.pg.evaluate(PAGE).catch(() => null);
    const code = await bots(); if (code) { await S.pg.evaluate(code).catch((e) => { ctx.notes.botsErr = e.message; }); ctx.notes.aim = 'gazit / migdal / kela: the game\'s own planner (src/game/ulam/*/bot.js) picks the move, the driver presses it'; }
    // the tests' switches that only open a robot's window (no change to the play): chevel's steering hint, chafira's cell map
    await S.pg.evaluate(() => { window.__CHEVEL_DEBUG = true; window.__CHEVEL_SPEED = 1; window.__CF_BOT = window.__CF_BOT || {}; window.__U148_TEST = window.__U148_TEST || { songClock: 'frames' }; }).catch(() => null);
    ctx.notes.switches = '__CHEVEL_DEBUG (steering hint + window.__chevel, speed 1), __CF_BOT (chafira cell map), __U148_TEST songClock frames (shir: the song time follows the paced frames, not the wall clock) set in the page';
    const g = (/#([a-z]+)\d*$/.exec(ctx.hash) || [])[1];
    ctx.notes.game = g;
    if (g === 'ulam') return hallTour(ctx);
    if (g === 'sefer') return seferTour(ctx);
    return playGame(ctx, g);
  },
  // v2: one clearly wrong step of the game's own (its 'bad' move), on the phone's edge pass
  async miss(ctx) {
    const S = ctx.S; await D.inject(S); await S.pg.evaluate(PAGE).catch(() => null);
    const code = await bots(); if (code) await S.pg.evaluate(code).catch(() => null);
    await S.pg.evaluate(() => { window.__CHEVEL_DEBUG = true; window.__CF_BOT = window.__CF_BOT || {}; window.__U148_TEST = window.__U148_TEST || { songClock: 'frames' }; }).catch(() => null);
    const g = (/#([a-z]+)\d*$/.exec(ctx.hash) || [])[1];
    if (g === 'ulam' || g === 'sefer') { ctx.notes.miss = 'a DOM screen: no wrong move of its own'; return; }
    return playGame(ctx, g, { miss: true });
  },
  // v2: score by spamming taps without aiming
  async exploit(ctx) {
    const S = ctx.S; await D.inject(S); await S.pg.evaluate(PAGE).catch(() => null);
    await S.pg.evaluate(() => { window.__CHEVEL_DEBUG = true; window.__CF_BOT = window.__CF_BOT || {}; window.__U148_TEST = window.__U148_TEST || { songClock: 'frames' }; }).catch(() => null);
    const g = (/#([a-z]+)\d*$/.exec(ctx.hash) || [])[1];
    if (g === 'ulam' || g === 'sefer') { ctx.notes.exploit = 'a DOM screen: nothing to score'; return; }
    return playGame(ctx, g, { exploit: true });
  },
};
