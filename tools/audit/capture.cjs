#!/usr/bin/env node
// Audit capture harness — real in-game stills of one items.json row (or a batch of rows) on two device profiles.
//   node tools/audit/capture.cjs <rowId> [--only pc|phone] [--force]
//   node tools/audit/capture.cjs --section s1 | --sections s0,s1,... | --all   [--only ...] [--force]
// See tools/audit/README.md. Outputs: /home/user/audit/cap/<rowId with ':' → '_'>/{pc,phone}/NN-name.jpg, meta.json, sheet-*.jpg
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ITEMS = process.env.AUDIT_ITEMS || path.join(__dirname, '..', '..', 'docs', 'bdika-klalit', 'items.json');
const OUT = process.env.AUDIT_OUT || '/home/user/audit/cap';
const LOCK = process.env.AUDIT_LOCK || '/tmp/audit-gl.lock';
const ROW_TIMEOUT = +(process.env.AUDIT_ROW_TIMEOUT || 12 * 60000);
const ROW_TARGET = +(process.env.AUDIT_ROW_TARGET || 10.5 * 60000);   // (the row stops adding optional work past this)

const argv = process.argv.slice(2);
const opt = { only: null, force: false, rows: [], sections: null, all: false, child: false };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--only') opt.only = argv[++i];
  else if (a === '--force') opt.force = true;
  else if (a === '--all') opt.all = true;
  else if (a === '--section' || a === '--sections') opt.sections = (opt.sections || []).concat(argv[++i].split(',').filter(Boolean));
  else opt.rows.push(a);
}
const sections = JSON.parse(fs.readFileSync(ITEMS, 'utf8'));
const findRow = (id) => { for (const s of sections) for (const r of s.rows) if (r.id === id) return { row: r, section: s }; return null; };
const rowDir = (id) => path.join(OUT, id.replace(/:/g, '_'));
const ts = () => new Date().toISOString().slice(11, 19);

function isComplete(id, only) {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(rowDir(id), 'meta.json'), 'utf8'));
    if (only) return !!(m.profiles && m.profiles[only] && m.profiles[only].complete);
    return !!m.complete;
  } catch (e) { return false; }
}

// ── batch: rows in items.json order, each in its own process (a crash or a hang costs one row), the lock taken per row ──
async function batch() {
  const want = opt.all ? sections : sections.filter((s) => opt.sections.includes(s.id));
  const rows = []; for (const s of want) for (const r of s.rows) rows.push(r.id);
  console.log(`[${ts()}] batch: ${rows.length} rows in ${want.map((s) => s.id).join(',')}`);
  const T0 = Date.now(); let done = 0, failed = 0, skipped = 0;
  for (const id of rows) {
    if (!opt.force && isComplete(id, opt.only)) { skipped++; console.log(`[${ts()}] skip ${id} (complete)`); continue; }
    const t = Date.now();
    const args = [__filename, id, ...(opt.only ? ['--only', opt.only] : []), ...(opt.force ? ['--force'] : [])];
    const code = await new Promise((res) => {
      const p = spawn(process.execPath, args, { stdio: 'inherit', env: process.env });
      const kill = setTimeout(() => { console.log(`[${ts()}] ${id}: the row's process ran past 60 min — killed`); try { p.kill('SIGKILL'); } catch (e) { /* */ } }, 60 * 60000);
      p.on('exit', (c, sig) => { clearTimeout(kill); res(c == null ? sig : c); });
    });
    const ok = code === 0 && isComplete(id, opt.only);
    if (ok) done++; else failed++;
    console.log(`[${ts()}] row ${id} ${ok ? 'OK' : 'FAILED (exit ' + code + ')'} in ${((Date.now() - t) / 60000).toFixed(1)} min`);
  }
  console.log(`[${ts()}] batch over: ${done} ok, ${failed} failed, ${skipped} skipped, ${((Date.now() - T0) / 60000).toFixed(0)} min`);
}

// ── one row, inside the lock ──
async function runRow(id) {
  const { launch, newContext, load, PROFILES, BASE } = require('./lib/session.cjs');
  const { domDump, controlProbes } = require('./lib/probes.cjs');
  const { contactSheet } = require('./lib/sheet.cjs');
  const { makeCtx } = require('./lib/play.cjs');
  const drivers = require('./drivers/index.cjs');
  const f = findRow(id); if (!f) throw new Error('no row ' + id + ' in ' + ITEMS);
  const { row, section } = f;
  const dir = rowDir(id); fs.mkdirSync(dir, { recursive: true });
  const metaF = path.join(dir, 'meta.json');
  let old = null; try { old = JSON.parse(fs.readFileSync(metaF, 'utf8')); } catch (e) { /* */ }
  const profs = opt.only ? [opt.only] : ['pc', 'phone'];
  const drv = drivers.find(row, section);
  const T0 = Date.now(), log = (...a) => console.log(`[${ts()}] ${id} +${((Date.now() - T0) / 1000).toFixed(0)}s`, ...a);
  const meta = {
    rowId: id, name: row.n, section: section.id, sectionTitle: section.title, links: row.l.map(([label, hash]) => ({ label, hash })),
    base: BASE, startedAt: new Date().toISOString(), harness: 'tools/audit/capture.cjs', driver: drv ? drv.name : null,
    pacing: 'window.__START_PAUSED: the world runs in real time at 20 Hz (__T.simulate), a frame is drawn only for a still; no __FORCE_TIME, no __PROBE_FAST, quality is the game default for the UA, camera and HUD untouched',
    freshPlayer: 'localStorage cleared before every load',
    profiles: (old && old.profiles && opt.only) ? old.profiles : {}, levels: (old && old.levels && opt.only === 'pc') ? old.levels : [], complete: false, errors: [],
  };
  const save = () => { meta.ms = Date.now() - T0; fs.writeFileSync(metaF, JSON.stringify(meta, null, 1)); };
  // the row's hard limit: a partial meta, then out
  const wd = setTimeout(() => { meta.errors.push('row timeout after ' + ROW_TIMEOUT / 60000 + ' min'); meta.timedOut = true; save(); console.log(`[${ts()}] ${id} TIMEOUT`); process.exit(124); }, ROW_TIMEOUT);
  const left = () => ROW_TARGET - (Date.now() - T0);
  const browser = await launch();
  const isStage = !!(drv && drv.isStage && drv.isStage(row));
  try {
    for (const prof of profs) {
      const pdir = path.join(dir, prof); fs.mkdirSync(pdir, { recursive: true });
      for (const f0 of fs.readdirSync(pdir)) if (/\.jpg$/.test(f0)) fs.unlinkSync(path.join(pdir, f0));
      const P = PROFILES[prof];
      const shared = { n: 0, stills: [] };
      const M = (meta.profiles[prof] = { viewport: P.viewport, deviceScaleFactor: P.deviceScaleFactor, touch: P.hasTouch, userAgent: P.userAgent, stills: shared.stills, timings: {}, consoleErrors: [], pageErrors: [], complete: false });
      if (prof === 'phone') meta.levels = [];
      const ctx = await newContext(browser, prof);
      const hash0 = row.l[0][1];
      const tP = Date.now();
      // 1 · open / ready / dom / control probes
      let S = await load(ctx, prof, hash0, pdir, shared, log);
      M.timings.bootMs = S.bootMs; M.booted = S.booted;
      if (!S.booted) meta.errors.push(prof + ': the game did not boot (no __T.booted in 200 s)');
      M.quality = await S.ev(() => { try { return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 700 ? 'normal (mobile UA/screen)' : 'high (desktop)'; } catch (e) { return '?'; } }).catch(() => '?');
      await S.sleep(Math.max(0, 4000 - S.since()));
      await S.still('open', 'open');
      const rd = await waitReady(S, isStage, log); M.ready = rd; M.timings.readyMs = rd.ms;
      await S.still('ready', 'ready', { signal: rd.signal });
      M.dom = await domDump(S).catch((e) => ({ error: e.message }));
      try { M.controls = await controlProbes(S); } catch (e) { M.controls = { error: e.message }; meta.errors.push(prof + ' controls: ' + e.message); }
      collectErrs(M, S); await S.close(); save();
      // 2 · play from a clean reload
      S = await load(ctx, prof, hash0, pdir, shared, log);
      if (!isStage) { const r2 = await waitReady(S, false, log); M.timings.readyMs2 = r2.ms; }
      const budget = Math.max(30000, Math.min(isStage ? 95000 : +(process.env.AUDIT_PLAY_MS || 150000), left() - (prof === 'pc' && profs.includes('phone') ? 4.2 * 60000 : 75000)));
      M.play = await playWith(drv, S, { prof, hash: hash0, row, section, mode: 'full', budgetMs: budget, log, makeCtx });
      collectErrs(M, S); await S.close(); save();
      // 3 · the phone's other levels: open, ready, a play-mid where a driver exists
      if (prof === 'phone') {
        const rest = row.l.slice(1), maxL = +(process.env.AUDIT_MAX_LEVELS || 5);
        for (const [k, [label, hash]] of rest.entries()) {
          const L = { label, hash, stills: [] }; meta.levels.push(L);
          if (k >= maxL) { L.skipped = 'more than ' + maxL + ' extra links'; continue; }
          if (left() < 60000) { L.skipped = 'row time budget'; continue; }
          const n0 = shared.stills.length;
          S = await load(ctx, prof, hash, pdir, shared, log);
          L.bootMs = S.bootMs;
          await S.sleep(Math.max(0, 4000 - S.since()));
          await S.still('level-open', 'L' + (k + 2) + '-open');
          const r = await waitReady(S, false, log); L.ready = r;
          await S.still('level-ready', 'L' + (k + 2) + '-ready', { signal: r.signal });
          L.line = await S.ev(() => { const l = document.querySelector('.h109-line:not(.off)'); return l ? l.innerText.trim() : null; }).catch(() => null);
          if (drv && k < 2 && left() > 90000) L.play = await playWith(drv, S, { prof, hash, row, section, mode: 'mid', budgetMs: 40000, log, makeCtx, label: 'L' + (k + 2) });
          L.stills = shared.stills.slice(n0).map((s) => s.file);
          L.consoleErrors = S.errs.console.slice(0, 10); L.pageErrors = S.errs.page.slice(0, 10);
          await S.close(); save();
        }
      }
      M.ms = Date.now() - tP; M.complete = true;
      await ctx.close(); save();
    }
    for (const prof of ['pc', 'phone']) {
      const M = meta.profiles[prof]; if (!M || !M.stills || !M.stills.length) continue;
      try { M.sheet = await contactSheet(browser, M.stills, dir, path.join(dir, `sheet-${prof}.jpg`), `${id} · ${row.n} · ${prof} ${M.viewport.width}x${M.viewport.height}`, prof === 'pc' ? 3 : 3); } catch (e) { meta.errors.push('sheet ' + prof + ': ' + e.message); }
    }
    meta.complete = ['pc', 'phone'].every((p) => meta.profiles[p] && meta.profiles[p].complete);
    meta.stillCount = Object.values(meta.profiles).reduce((n, p) => n + (p.stills ? p.stills.length : 0), 0);
  } catch (e) {
    meta.errors.push('row failed: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); log('FAILED', e && e.message);
  } finally {
    meta.finishedAt = new Date().toISOString(); save(); clearTimeout(wd);
    await browser.close().catch(() => null);
  }
  log(`done in ${((Date.now() - T0) / 60000).toFixed(1)} min, ${meta.stillCount || 0} stills, complete ${meta.complete}`);
  if (!meta.complete && !opt.only) process.exitCode = 2;
  if (opt.only && !(meta.profiles[opt.only] && meta.profiles[opt.only].complete)) process.exitCode = 2;
}

function collectErrs(M, S) {
  for (const e of S.errs.console) if (M.consoleErrors.length < 30 && !M.consoleErrors.includes(e)) M.consoleErrors.push(e);
  for (const e of S.errs.page) if (M.pageErrors.length < 30 && !M.pageErrors.includes(e)) M.pageErrors.push(e);
}

// the moment the minigame waits for the player: the act landed (h109), the stage's walk, else 20 s; a modal on the way is
// recorded (with a still, once) and answered by a real tap on its button, as a child would
async function waitReady(S, isStage, log, maxMs = 50000) {
  const t = Date.now(), r = { signal: 'timeout', modals: [] };
  let actSeen = 0;
  while (Date.now() - t < maxMs) {
    const q = await S.ev(() => {
      const T = window.__T; if (!T || !T.game) return { game: false };
      const H = T.game.h109; if (!H) return { game: true, h109: false };
      const s = H.state(); return { game: true, h109: true, hint: !!(window.__audHint && window.__audHint()), phase: s.phase, started: s.started, mission: s.mission, act: !!s.act, landed: s.act ? s.act.landed : null, at: s.act ? +s.act.t || 0 : 0 };
    }).catch(() => ({}));
    const m = await S.modal();
    if (m && m.btn && r.modals.length < 3) { r.modals.push(m.text.slice(0, 200)); if (r.modals.length === 1) await S.still('ready', 'modal'); await S.tap(m.btn.x, m.btn.y); await S.sleep(600); continue; }
    if (q.h109 && !isStage && q.phase === 'act' && q.act) {
      if (q.landed === true) { r.signal = 'act.landed'; break; }
      actSeen = actSeen || Date.now();
      if (q.landed == null && (q.at > 2 || Date.now() - actSeen > 3000)) { r.signal = 'act'; break; }
      if (q.landed === false && Date.now() - actSeen > 15000) { r.signal = 'act (landed still false after 15 s)'; break; }
    }
    if (q.h109 && isStage && S.since() > 6000 && (q.phase === 'walk' || q.phase === 'act' || q.hint)) { r.signal = 'stage.' + q.phase + (q.hint ? '+hint' : ''); break; }
    if (q.h109 && !isStage && q.hint && S.since() > 15000) { r.signal = 'hint:' + q.phase; break; }
    if (!q.h109 && S.since() > 20000) { r.signal = 'fallback-20s'; break; }
    await S.sleep(400);
  }
  await S.sleep(1200);   // (the instruction line and the hand appear just after the landing)
  r.ms = S.since(); r.state = await S.st().then((s) => s && { phase: s.phase, mission: s.mission, act: s.act ? s.act.id || true : null }).catch(() => null);
  log('ready', r.signal, r.ms + 'ms');
  return r;
}

async function playWith(drv, S, o) {
  if (!drv) return { drivenBy: 'none', why: 'no driver for this family yet' };
  const ctx = o.makeCtx(S, o);
  const t = Date.now();
  try { await ctx.runWithBudget(() => drv.play(ctx)); } catch (e) { ctx.notes.error = String(e && e.message || e).slice(0, 300); }
  await ctx.finish();
  return { driver: drv.name, drivenBy: ctx.drivenBy, mode: o.mode, ms: Date.now() - t, budgetMs: o.budgetMs, timedOut: ctx.timedOut, ended: ctx.ended, internalCalls: !!ctx.internal, events: ctx.events.slice(0, 40), scriptLog: ctx.scriptLog.slice(-30), ...ctx.notes };
}

// ── entry ──
(async () => {
  if (opt.sections || opt.all) return batch();
  if (opt.rows.length !== 1) { console.log('usage: capture.cjs <rowId> [--only pc|phone] [--force] | --section s1 | --sections s0,s1 | --all'); process.exit(1); }
  const id = opt.rows[0];
  if (!process.env.AUDIT_LOCKED) {
    if (!opt.force && isComplete(id, opt.only)) { console.log(`[${ts()}] ${id} already complete (use --force)`); return; }
    // the lock: one rendering browser on this machine at a time; taken here, per row
    const p = spawn('flock', [LOCK, process.execPath, __filename, ...argv], { stdio: 'inherit', env: { ...process.env, AUDIT_LOCKED: '1' } });
    p.on('exit', (c) => process.exit(c == null ? 1 : c));
    return;
  }
  await runRow(id);
})().catch((e) => { console.error('capture failed', e); process.exit(1); });
