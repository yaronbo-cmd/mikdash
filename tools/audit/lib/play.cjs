// audit harness: the ctx a driver's play(ctx) gets. Its wait() is where the event stills are taken: the feedback log (juice.hit,
// the director's quick / loss / perfect screen / end lines, the result card) is read between waits, and a still is taken right
// when the first success shows (hit), the first failure (miss), the end (end); play-early and play-mid by the clock.
function makeCtx(S, o) {
  const t0 = Date.now();
  const ctx = {
    S, prof: S.prof, hash: o.hash, row: o.row, section: o.section, mode: o.mode, budgetMs: o.budgetMs,
    drivenBy: 'none', internal: false, dead: false, timedOut: false, ended: false,
    notes: {}, events: [], scriptLog: [], done: {}, scriptShots: 0, evI: 0, sched: null, label: o.label || '',
    log: (...a) => { const s = a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ').slice(0, 300); ctx.scriptLog.push(s); if (ctx.scriptLog.length > 200) ctx.scriptLog.shift(); },
    elapsed: () => Date.now() - t0,
    budget(ms) { ctx.budgetMs = ms; },
    // fixed-time stills (ms since this load's boot) in place of the event stills (a whole-stage row)
    schedule(list) { ctx.sched = list.map((q) => ({ ...q })); },
    async still(step, name, extra) { if (ctx.stopShots) return null; return S.still(step, (ctx.label ? ctx.label + '-' : '') + name, extra); },
    // a driver script's own shot('name'): at most 4 in a full play, none in a level's play-mid
    async shot(name) { if (ctx.mode !== 'full' || ctx.sched || ctx.scriptShots >= 4 || ctx.dead) return null; ctx.scriptShots++; return ctx.still('play', 'play-' + name); },
    st: () => S.st(),
    unmodal: async () => { const m = await S.unmodal(); if (m) ctx.events.push({ t: ctx.elapsed(), k: 'modal', text: m.text.slice(0, 120) }); return !!m; },
    async wait(ms) {
      const until = Date.now() + (ms || 0);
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
        if (!ctx.done.mid && !ctx.endSeen && el > Math.min(30000, ctx.budgetMs * 0.45)) { ctx.done.mid = 1; await ctx.still('play', 'play-mid'); }
      } finally { ctx.checking = false; }
    },
    // the pg handed to old robot scripts: pg.mouse is a finger on the phone; waitForTimeout is the ctx's wait; dead after the budget
    pgProxy() {
      const pg = S.pg, tm = S.prof === 'phone' ? S.touchMouse() : null;
      const deadFn = () => Promise.reject(new Error('play budget over'));
      return new Proxy(pg, {
        get(t, k) {
          if (k === 'mouse') { const m = tm || pg.mouse; return new Proxy(m, { get(mt, mk) { const v = mt[mk]; if (typeof v !== 'function') return v; return ctx.dead ? deadFn : v.bind(mt); } }); }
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
      const over = new Promise((res) => { timer = setTimeout(() => { ctx.timedOut = !ctx.sched && !ctx.ended; ctx.dead = true; res('budget'); }, ctx.budgetMs); });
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
      if (ctx.mode !== 'full' || ctx.sched) return;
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

const NEG = /לא |לא$|נסדק|נשבר|שבר|עקום|פספ|חזק מדי|מהר מדי|לאט מדי|נפל|נשפך|רטוב|סדק|טעות|שוב|✗|×|−\d/;
function classify(e) {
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
