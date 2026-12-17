// audit harness: the ctx a driver's play(ctx) gets. Its wait() is where the event stills are taken: the feedback log (juice.hit,
// the director's quick / loss / perfect screen / end lines, the result card) is read between waits, and a still is taken right
// when the first success shows (hit), the first failure (miss), the end (end); play-early and play-mid by the clock.
// v2 (o.v2): the world freezes at the first hit, miss and end (lib/session.cjs INIT); check() claims the frozen moment and takes the
// burst (8 frames 100 ms of game time apart), the miss pair (at the failure, +2 s of game time) and the renderer's load; the play's
// budget does not run while it does. o.noV1: a supplement run (no v1 stills: early / hit / mid / end / after-end / script shots).
// o.onFreeze(kind, claim, ctx): a caller's own handling of a frozen moment (the edge pass); return 'stop' to end the play.
function makeCtx(S, o) {
  const t0 = Date.now();
  const V2 = require('./v2.cjs');
  const ctx = {
    S, prof: S.prof, hash: o.hash, row: o.row, section: o.section, mode: o.mode, budgetMs: o.budgetMs,
    drivenBy: 'none', internal: false, dead: false, timedOut: false, ended: false,
    notes: {}, events: [], scriptLog: [], done: {}, scriptShots: 0, evI: 0, sched: null, label: o.label || '',
    v2: !!o.v2, noV1: !!o.noV1, pausedMs: 0, bursts: {}, load: [], miss: null, freezes: [],
    log: (...a) => { const s = a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ').slice(0, 300); ctx.scriptLog.push(s); if (ctx.scriptLog.length > 200) ctx.scriptLog.shift(); },
    elapsed: () => Date.now() - t0 - ctx.pausedMs,
    budget(ms) { ctx.budgetMs = o.capMs ? Math.min(ms, o.capMs) : ms; },   // (o.capMs: a supplement's cap)
    // fixed-time stills (ms since this load's boot) in place of the event stills (a whole-stage row)
    schedule(list) { ctx.sched = list.map((q) => ({ ...q })); },
    async still(step, name, extra) { if (ctx.stopShots || ctx.noV1) return null; return S.still(step, (ctx.label ? ctx.label + '-' : '') + name, extra); },
    // v2: a frozen moment (hit / miss / end): claimed, its evidence taken, the world let go; the time it takes is not play budget
    async onFrozen(fr) {
      const tw = Date.now(); const claim = await S.claim(); if (!claim) return;
      ctx.freezes.push({ kind: claim.kind, why: claim.why, tGame: claim.tGame, lateWallMs: claim.lateWallMs });
      let stop = false;
      try {
        if (o.onFreeze) { stop = (await o.onFreeze(claim.kind, claim, ctx)) === 'stop'; }
        else if (claim.kind === 'hit') {
          if (!ctx.done.hit && !ctx.noV1) { ctx.done.hit = 1; await S.still('play', (ctx.label ? ctx.label + '-' : '') + 'hit', { event: claim.why, frozen: true }, { keepPaused: true }); }
          ctx.done.hit = 1;
          ctx.bursts.hit = await V2.burst(S, 'hit', claim);
          if (!ctx.load.some((x) => x.at === 'play-mid')) ctx.load.push(await S.loadInfo('play-mid'));   // (the play's middle: just after the first success)
        } else if (claim.kind === 'miss') {
          ctx.miss = await V2.missPair(S, claim, (ctx.label ? ctx.label + '-' : '') + 'miss');
          ctx.done.miss = 1;
        } else if (claim.kind === 'end') {
          ctx.bursts.end = await V2.burst(S, 'end', claim);
          ctx.load.push(await S.loadInfo('end'));
          if (o.stopAfterEnd) { stop = true; ctx.ended = true; ctx.done.end = 1; }
        }
      } finally { await S.release(); ctx.pausedMs += Date.now() - tw; }
      if (stop) ctx.dead = true;
    },
    // a driver script's own shot('name'): at most 4 in a full play, none in a level's play-mid
    async shot(name) { if (ctx.mode !== 'full' || ctx.sched || ctx.scriptShots >= 4 || ctx.dead) return null; ctx.scriptShots++; return ctx.still('play', 'play-' + name); },
    st: () => S.st(),
    unmodal: async () => { const m = await S.unmodal(); if (m) ctx.events.push({ t: ctx.elapsed(), k: 'modal', text: m.text.slice(0, 120) }); return !!m; },
    async wait(ms) {
      const until = Date.now() + (ms || 0) * (ctx.waitScale || 1);   // (v2: a driver's miss may rush its waits)
      do {
        if (ctx.dead) throw new Error('play budget over');
        await S.sleep(Math.max(0, Math.min(250, until - Date.now())));
        await ctx.check();
      } while (Date.now() < until);
      if (ctx.dead) throw new Error('play budget over');
    },
    async check() {
      if (ctx.checking || ctx.dead) return; ctx.checking = true;
      try {
        const el = ctx.elapsed();
        if (ctx.sched) {
          const q = ctx.sched.find((x) => !x.done && S.since() >= x.at);
          if (q) { q.done = true; await ctx.still('play', q.name); }
          if (ctx.sched.every((x) => x.done)) ctx.dead = true;
          return;
        }
        if (ctx.mode === 'mid') { if (el > 25000 && !ctx.done.mid) { ctx.done.mid = 1; await ctx.still('level-play-mid', 'play-mid'); ctx.dead = true; } return; }
        if (ctx.v2) { const fr = await S.pg.evaluate(() => (window.__AUD && window.__AUD.frozen && !window.__AUD.frozen.claimed ? window.__AUD.frozen.kind : null)).catch(() => null); if (fr) { await ctx.onFrozen(fr); if (ctx.dead) return; } }
        const r = await S.pg.evaluate((i) => {
          const A = window.__AUD || { ev: [] }; const ev = A.ev.slice(i);
          const md = document.querySelector('.gm-modal.on'), big = document.querySelector('.jx-big.on');
          return { n: A.ev.length, ev, modal: md ? (md.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160) : null, big: big ? (big.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 120) : null };
        }, ctx.evI).catch(() => null);
        if (!r) return;
        if (r.n < ctx.evI) ctx.evI = 0; else ctx.evI = r.n;
        let hit = null, miss = null, end = null;
        for (const e of r.ev) {
          const k = classify(e); if (!k) continue;
          if (ctx.events.length < 60) ctx.events.push({ t: el, k, src: e.src, text: e.text, grade: e.grade });
          if (k === 'hit' && !hit) hit = e; if (k === 'miss' && !miss) miss = e; if (k === 'end' && !end) end = e;
        }
        if (!ctx.done.early && el > 4000) { ctx.done.early = 1; await ctx.still('play', 'play-early'); }
        if (hit && !ctx.done.hit) { ctx.done.hit = 1; await ctx.still('play', 'hit', { event: hit.text || hit.src }); }
        if (miss && !ctx.done.miss) { ctx.done.miss = 1; await ctx.still('play', 'miss', { event: miss.text || miss.src }); }
        if ((end || r.big || r.modal) && !ctx.done.end) ctx.endSeen = ctx.endSeen || Date.now();
        if (ctx.endSeen && !ctx.done.end) { ctx.endWhy = ctx.endWhy || (end && end.text) || r.big || r.modal; if (Date.now() - ctx.endSeen > 900) { ctx.done.end = 1; ctx.ended = true; await ctx.still('play', 'end', { event: ctx.endWhy }); } }
        if (!ctx.done.mid && !ctx.endSeen && el > Math.min(30000, ctx.budgetMs * 0.45)) { ctx.done.mid = 1; await ctx.still('play', 'play-mid'); if (ctx.v2 && !ctx.load.some((x) => x.at === 'play-mid')) ctx.load.push(await S.loadInfo('play-mid')); }
      } finally { ctx.checking = false; }
    },
    // the pg handed to old robot scripts: pg.mouse is a finger on the phone; waitForTimeout is the ctx's wait; dead after the budget
    pgProxy() {
      const pg = S.pg, tm = S.prof === 'phone' ? S.touchMouse() : null;
      const deadFn = () => Promise.reject(new Error('play budget over'));
      return new Proxy(pg, {
        get(t, k) {
          if (k === 'mouse') { const m = ctx.xform ? xformMouse(tm || pg.mouse, ctx.xform) : (tm || pg.mouse); return new Proxy(m, { get(mt, mk) { const v = mt[mk]; if (typeof v !== 'function') return v; return ctx.dead ? deadFn : v.bind(mt); } }); }
          if (k === 'waitForTimeout') return (ms) => ctx.wait(ms);
          const v = t[k]; if (typeof v !== 'function') return v;
          if (ctx.dead) return deadFn;
          return v.bind(t);
        },
      });
    },
    scriptCtx() {
      const errs = S.errs.page;   // (the scripts filter and print it)
      return { pg: ctx.pgProxy(), st: ctx.st, shot: ctx.shot, log: ctx.log, wait: ctx.wait, errs, unmodal: ctx.unmodal };
    },
    async runWithBudget(fn) {
      let timer;
      if (ctx.v2) await S.arm(o.arm || { hit: true, miss: true, end: true });
      const tStart = Date.now();
      const over = new Promise((res) => {
        const fire = () => { const left = ctx.budgetMs + ctx.pausedMs - (Date.now() - tStart); if (left > 200 && !ctx.dead) { timer = setTimeout(fire, left); return; } ctx.timedOut = !ctx.sched && !ctx.ended; ctx.dead = true; res('budget'); };
        timer = setTimeout(fire, ctx.budgetMs);
      });
      const p = Promise.resolve().then(fn);
      const r = await Promise.race([p.then(() => 'done', (e) => { if (!ctx.dead) throw e; return 'stopped'; }), over]);
      clearTimeout(timer);
      if (r === 'budget') await Promise.race([p.catch(() => null), S.sleep(5000)]);
      ctx.dead = true;
    },
    async finish() {
      // fingers up, buttons up; then the end card if the play reached it (a few seconds' grace) and the still for the end
      await S.touchEnd(); for (const b of ['left', 'right']) await S.pg.mouse.up({ button: b }).catch(() => null);
      if (ctx.mode === 'mid' && !ctx.done.mid) { ctx.done.mid = 1; await ctx.still('level-play-mid', 'play-mid', { note: 'the driver stopped before 25 s: what is on screen then' }); }
      if (ctx.v2) { await ctx.check().catch(() => null); await S.release(); }
      if (ctx.mode !== 'full' || ctx.sched) return;
      if (ctx.noV1 && ctx.done.end) { ctx.dead = true; return; }
      ctx.dead = false; ctx.timedOut = ctx.timedOut && !ctx.ended;
      const t = Date.now();
      while (!ctx.done.end && Date.now() - t < 9000) { await S.sleep(500); await ctx.check(); }
      if (!ctx.done.mid && !ctx.ended) { ctx.done.mid = 1; await ctx.still('play', 'play-mid'); }
      if (ctx.ended) await ctx.still('play', 'after-end');
      if (!ctx.done.end) { ctx.done.end = 1; await ctx.still('play', ctx.timedOut ? 'end-budget' : 'end-noresult'); }
      ctx.dead = true;
    },
  };
  return ctx;
}

// v2: a deliberately wrong hand for a driver's miss: every drag overshoots (the finger goes k times as far from where it went down),
// every tap struck xf.repeat times (over-striking), and an optional constant offset
function xformMouse(m, xf) {
  const k = xf.overshoot || 1, dx = xf.dx || 0, dy = xf.dy || 0; let last = [0, 0], from = null;
  return {
    move(x, y, o) { last = [x, y]; if (from) { x = from[0] + (x - from[0]) * k; y = from[1] + (y - from[1]) * k; } return m.move(x + dx, y + dy, o); },
    down(o) { from = last.slice(); return m.down(o); },
    up(o) { from = null; return m.up(o); },
    async click(x, y, o) { last = [x, y]; for (let i = 0; i < (xf.repeat || 1); i++) { await m.click(x + dx, y + dy, o); if (xf.repeat > 1) await new Promise((r) => setTimeout(r, 60)); } },   // (repeat: every tap struck n times — over-striking)
    dblclick(x, y, o) { last = [x, y]; return m.dblclick(x + dx, y + dy, o); },
    wheel: (a, b) => m.wheel(a, b),
  };
}

const NEG = /לא |לא$|נסדק|נשבר|שבר|עקום|פספ|חזק מדי|מהר מדי|לאט מדי|נפל|נשפך|רטוב|סדק|טעות|שוב|✗|×|−\d/;
function classify(e) {
  if (e.src === 'sound') return e.kind === 'fault' ? 'miss' : null;   // (v2: an act's fault voice — its damage)
  if (e.src === 'log') {
    if (/^quick/.test(e.text)) return 'hit';
    if (/^loss/.test(e.text)) return 'miss';
    if (/^(perfect screen|end |finish)/.test(e.text)) return 'end';
    return null;
  }
  if (e.src === 'juice') {
    const g = String(e.grade || '');
    if (/miss|bad|fail|wrong|crack|err/.test(g)) return 'miss';
    if (g === 'soft' || (e.q != null && e.q < 0.5)) return NEG.test(e.text || '') ? 'miss' : 'soft';
    return 'hit';
  }
  return null;
}

module.exports = { makeCtx, classify };
