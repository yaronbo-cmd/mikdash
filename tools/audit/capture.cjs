#!/usr/bin/env node
// Audit capture harness — real in-game stills of one items.json row (or a batch of rows) on two device profiles.
//   node tools/audit/capture.cjs <rowId> [--only pc|phone] [--force]
//   node tools/audit/capture.cjs --section s1 | --sections s0,s1,... | --all   [--only ...] [--force]
//   … --supplement: only the v2 evidence (bursts, event log, load, HUD units, edge cases, exploits, 640×360) for rows with a complete v1 capture
// See tools/audit/README.md. Outputs: /home/user/audit/cap/<rowId with ':' → '_'>/{pc,phone}/NN-name.jpg, meta.json, sheet-*.jpg
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ITEMS = process.env.AUDIT_ITEMS || path.join(__dirname, '..', '..', 'docs', 'bdika-klalit', 'items.json');
const OUT = process.env.AUDIT_OUT || '/home/user/audit/cap';
const LOCK = process.env.AUDIT_LOCK || '/tmp/audit-gl.lock';
const ROW_TIMEOUT = +(process.env.AUDIT_ROW_TIMEOUT || 16 * 60000);
const ROW_TARGET = +(process.env.AUDIT_ROW_TARGET || 13.5 * 60000);   // (the row stops adding optional work past this)
const HARNESS = { file: 'tools/audit/capture.cjs', version: 2 };

const argv = process.argv.slice(2);
const opt = { only: null, force: false, rows: [], sections: null, all: false, child: false, supplement: false };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--only') opt.only = argv[++i];
  else if (a === '--force') opt.force = true;
  else if (a === '--supplement') opt.supplement = true;
  else if (a === '--all') opt.all = true;
  else if (a === '--section' || a === '--sections') opt.sections = (opt.sections || []).concat(argv[++i].split(',').filter(Boolean));
  else opt.rows.push(a);
}
const sections = JSON.parse(fs.readFileSync(ITEMS, 'utf8'));
const findRow = (id) => { for (const s of sections) for (const r of s.rows) if (r.id === id) return { row: r, section: s }; return null; };
const rowDir = (id) => path.join(OUT, id.replace(/:/g, '_'));
const ts = () => new Date().toISOString().slice(11, 19);

const readMeta = (id) => { try { return JSON.parse(fs.readFileSync(path.join(rowDir(id), 'meta.json'), 'utf8')); } catch (e) { return null; } };
const isV2 = (m) => !!(m && m.harness && m.harness.version >= 2 && m.v2 && m.v2.complete);
function isComplete(id, only) {
  const m = readMeta(id); if (!m) return false;
  if (opt.supplement) return isV2(m);
  if (only) return !!(m.profiles && m.profiles[only] && m.profiles[only].complete);
  return !!m.complete;
}
// --supplement works only on a row whose v1 capture is complete
const suppEligible = (id) => { const m = readMeta(id); return !!(m && m.complete); };

// ── batch: rows in items.json order, each in its own process (a crash or a hang costs one row), the lock taken per row ──
async function batch() {
  const want = opt.all ? sections : sections.filter((s) => opt.sections.includes(s.id));
  const rows = []; for (const s of want) for (const r of s.rows) rows.push(r.id);
  console.log(`[${ts()}] batch: ${rows.length} rows in ${want.map((s) => s.id).join(',')}`);
  const T0 = Date.now(); let done = 0, failed = 0, skipped = 0;
  const tried = new Set();
  for (let pass = 0; pass < (opt.supplement ? 2 : 1); pass++) for (const id of rows) {
    if (tried.has(id)) continue;
    if (opt.supplement && !suppEligible(id)) { if (pass === 1) { skipped++; console.log(`[${ts()}] skip ${id} (no complete v1 capture)`); } continue; }
    tried.add(id);
    if (!opt.force && isComplete(id, opt.only)) { skipped++; console.log(`[${ts()}] skip ${id} (complete${opt.supplement ? ' v2' : ''})`); continue; }
    const t = Date.now();
    const args = [__filename, id, ...(opt.only ? ['--only', opt.only] : []), ...(opt.force ? ['--force'] : []), ...(opt.supplement ? ['--supplement'] : [])];
    const code = await new Promise((res) => {
      const p = spawn(process.execPath, args, { stdio: 'inherit', env: process.env });
      const kill = setTimeout(() => { console.log(`[${ts()}] ${id}: the row's process ran past 60 min — killed`); try { p.kill('SIGKILL'); } catch (e) { /* */ } }, 60 * 60000);
      p.on('exit', (c, sig) => { clearTimeout(kill); res(c == null ? sig : c); });
    });
    const ok = code === 0 && (isComplete(id, opt.only) || (opt.supplement && opt.force && isV2(readMeta(id))));
    if (ok) done++; else failed++;
    console.log(`[${ts()}] row ${id} ${ok ? 'OK' : 'FAILED (exit ' + code + ')'} in ${((Date.now() - t) / 60000).toFixed(1)} min`);
  }
  console.log(`[${ts()}] batch over: ${done} ok, ${failed} failed, ${skipped} skipped, ${((Date.now() - T0) / 60000).toFixed(0)} min`);
}

// ── one row, inside the lock ──
async function runRow(id) {
  const { launch, newContext, load, PROFILES, BASE } = require('./lib/session.cjs');
  const { domDump, controlProbes } = require('./lib/probes.cjs');
  const { contactSheet, burstStrip } = require('./lib/sheet.cjs');
  const { makeCtx } = require('./lib/play.cjs');
  const V2 = require('./lib/v2.cjs'), EDGE = require('./lib/edge.cjs');
  const drivers = require('./drivers/index.cjs');
  const f = findRow(id); if (!f) throw new Error('no row ' + id + ' in ' + ITEMS);
  const { row, section } = f;
  const dir = rowDir(id); fs.mkdirSync(dir, { recursive: true });
  const metaF = path.join(dir, 'meta.json');
  let old = null; try { old = JSON.parse(fs.readFileSync(metaF, 'utf8')); } catch (e) { /* */ }
  const SUPP = opt.supplement;
  if (SUPP && !(old && old.complete)) { console.log(`[${ts()}] ${id}: --supplement needs a complete v1 capture`); process.exitCode = 2; return; }
  const profs = opt.only ? [opt.only] : ['pc', 'phone'];
  const drv = drivers.find(row, section);
  const T0 = Date.now(), log = (...a) => console.log(`[${ts()}] ${id} +${((Date.now() - T0) / 1000).toFixed(0)}s`, ...a);
  const meta = SUPP ? old : {
    rowId: id, name: row.n, section: section.id, sectionTitle: section.title, links: row.l.map(([label, hash]) => ({ label, hash })),
    base: BASE, startedAt: new Date().toISOString(), harness: { ...HARNESS, supplement: false }, driver: drv ? drv.name : null,
    pacing: 'window.__START_PAUSED: the world runs in real time at 20 Hz (__T.simulate), a frame is drawn only for a still; no __FORCE_TIME, no __PROBE_FAST, quality is the game default for the UA, camera and HUD untouched',
    freshPlayer: 'localStorage cleared before every load (except the v2 edge cases\' reloads, which keep the save on purpose)',
    profiles: (old && old.profiles && opt.only) ? old.profiles : {}, levels: (old && old.levels && opt.only === 'pc') ? old.levels : [], complete: false, errors: [],
  };
  if (SUPP) { meta.harness = { ...HARNESS, supplement: true, v1: typeof old.harness === 'string' ? old.harness : old.harness }; meta.errors = meta.errors || []; }
  const V = (meta.v2 = { startedAt: new Date().toISOString(), supplement: SUPP, complete: false, errors: [], burst: { frames: V2.BURST_N, stepMs: V2.BURST_TICKS * 50, clock: 'game' } });
  const save = () => { if (SUPP) V.ms = Date.now() - T0; else meta.ms = Date.now() - T0; fs.writeFileSync(metaF, JSON.stringify(meta, null, 1)); };
  // the row's hard limit: a partial meta, then out
  const wd = setTimeout(() => { (SUPP ? V.errors : meta.errors).push('row timeout after ' + ROW_TIMEOUT / 60000 + ' min'); if (SUPP) V.timedOut = true; else meta.timedOut = true; save(); console.log(`[${ts()}] ${id} TIMEOUT`); process.exit(124); }, ROW_TIMEOUT);
  const left = () => ROW_TARGET - (Date.now() - T0);
  const browser = await launch();
  const isStage = !!(drv && drv.isStage && drv.isStage(row));
  const hash0 = row.l[0][1];
  const firstPlay = {};
  let ctxPhone = null, phoneShared = null;
  // the v2 extras of one play: bursts, the miss pair, the load, the event log
  const v2Play = async (M, S, play) => {
    if (play && play.v2) { M.bursts = play.v2.bursts; if (play.v2.miss) M.miss = play.v2.miss; M.freezes = play.v2.freezes; M.load = (M.load || []).concat(play.v2.load); delete play.v2; }
    M.eventLog = await V2.eventLog(S);
  };
  try {
    for (const prof of profs) {
      const pdir = path.join(dir, prof); fs.mkdirSync(pdir, { recursive: true });
      const P = PROFILES[prof];
      let M, shared;
      if (SUPP) {
        M = meta.profiles[prof];
        // a supplement run again: the earlier supplement's stills out
        const isNew = (x) => x.v2 || x.step === 'burst' || x.step === 'edge' || /-2s$/.test(x.name);   // (also a full v2 capture's own)
        for (const s0 of M.stills.filter(isNew)) { try { fs.unlinkSync(path.join(dir, s0.file)); } catch (e) { /* */ } }
        M.stills = M.stills.filter((x) => !isNew(x));
        for (const k of ['bursts', 'miss', 'freezes', 'load', 'eventLog', 'hud']) delete M[k];
        const nn = M.stills.map((x) => +(x.file.split('/').pop().slice(0, 2)) || 0).concat(fs.readdirSync(pdir).map((x) => +x.slice(0, 2) || 0));
        shared = { n: Math.max(0, ...nn), stills: M.stills };
      } else {
        for (const f0 of fs.readdirSync(pdir)) if (/\.jpg$/.test(f0)) fs.unlinkSync(path.join(pdir, f0));
        shared = { n: 0, stills: [] };
        M = (meta.profiles[prof] = { viewport: P.viewport, deviceScaleFactor: P.deviceScaleFactor, touch: P.hasTouch, userAgent: P.userAgent, stills: shared.stills, timings: {}, consoleErrors: [], pageErrors: [], complete: false });
        if (prof === 'phone') meta.levels = [];
      }
      M.consoleErrors = M.consoleErrors || []; M.pageErrors = M.pageErrors || [];
      const ctx = await newContext(browser, prof);
      const tP = Date.now();
      let S;
      if (!SUPP) {
        // 1 · open / ready / dom / control probes
        S = await load(ctx, prof, hash0, pdir, shared, log);
        M.timings.bootMs = S.bootMs; M.booted = S.booted;
        if (!S.booted) meta.errors.push(prof + ': the game did not boot (no __T.booted in 200 s)');
        M.quality = await S.ev(() => { try { return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 700 ? 'normal (mobile UA/screen)' : 'high (desktop)'; } catch (e) { return '?'; } }).catch(() => '?');
        await S.sleep(Math.max(0, 4000 - S.since()));
        await S.still('open', 'open');
        const rd = await waitReady(S, isStage, log); M.ready = rd; M.timings.readyMs = rd.ms;
        await S.still('ready', 'ready', { signal: rd.signal });
        M.load = [await S.loadInfo('ready')];
        M.dom = await domDump(S).catch((e) => ({ error: e.message }));
        M.hud = hudOf(M.dom);
        try { M.controls = await controlProbes(S); } catch (e) { M.controls = { error: e.message }; meta.errors.push(prof + ' controls: ' + e.message); }
        collectErrs(M, S); await S.close(); save();
      }
      // 2 · play from a clean reload (supplement: the only load of this profile; its new stills only)
      S = await load(ctx, prof, hash0, pdir, shared, log); if (SUPP) S.v2tag = true;
      if (!isStage) { const r2 = await waitReady(S, false, log); if (!SUPP) M.timings.readyMs2 = r2.ms; else V[prof + 'Ready'] = r2.signal; }
      if (SUPP) { M.load = [await S.loadInfo('ready')]; M.hud = hudOf(await domDump(S).catch((e) => ({ error: e.message }))); }
      const reserve = (prof === 'pc' && profs.includes('phone') ? 4.2 * 60000 : 75000) + (SUPP ? 0 : 3.5 * 60000);
      const budget = SUPP && isStage ? 30000 : Math.max(30000, Math.min(isStage ? 95000 : +(process.env.AUDIT_PLAY_MS || 150000), left() - reserve));   // (a whole-stage row's supplement: 30 s of its opening for the event log)
      firstPlay[prof] = { start: await S.snap() };
      const play = await playWith(drv, S, { prof, hash: hash0, row, section, mode: 'full', budgetMs: budget, log, makeCtx, v2: !isStage, noV1: SUPP, stopAfterEnd: SUPP, ...(SUPP && isStage ? { capMs: 30000 } : {}) });
      firstPlay[prof].end = await S.snap(); firstPlay[prof].delta = V2.delta(firstPlay[prof].start, firstPlay[prof].end);
      if (SUPP) { V[prof + 'Play'] = { drivenBy: play.drivenBy, ms: play.ms, ended: play.ended, events: (play.events || []).length }; }
      else M.play = play;
      if (!isStage) await v2Play(M, S, play); else { delete play.v2; M.eventLog = await V2.eventLog(S); }
      if (!M.load.some((x) => x.at === 'play-mid')) M.load.push(await S.loadInfo(play.ended ? 'after-end (no play-mid moment)' : 'play-mid (the play\'s last moment)'));
      // (c) the re-entry after the end, on the phone's play page
      if (prof === 'phone' && !isStage && left() > 5 * 60000) {
        try { (meta.edge = meta.edge || {}).reentry = await EDGE.reentry(S, { waitReady, log, drv, makeCtx, hash: hash0, row, section, firstPlay: firstPlay.phone, replayMs: left() > 7 * 60000 ? (SUPP ? 30000 : 45000) : 0 }); } catch (e) { V.errors.push('reentry: ' + e.message); }
      }
      collectErrs(M, S); await S.close(); save();
      // 3 · the phone's other levels (v1 only): open, ready, a play-mid where a driver exists
      if (prof === 'phone' && !SUPP) {
        const rest = row.l.slice(1), maxL = +(process.env.AUDIT_MAX_LEVELS || 5);
        for (const [k, [label, hash]] of rest.entries()) {
          const L = { label, hash, stills: [] }; meta.levels.push(L);
          if (k >= maxL) { L.skipped = 'more than ' + maxL + ' extra links'; continue; }
          if (left() < 60000 + 4 * 60000) { L.skipped = 'row time budget'; continue; }
          const n0 = shared.stills.length;
          S = await load(ctx, prof, hash, pdir, shared, log);
          L.bootMs = S.bootMs;
          await S.sleep(Math.max(0, 4000 - S.since()));
          await S.still('level-open', 'L' + (k + 2) + '-open');
          const r = await waitReady(S, false, log); L.ready = r;
          await S.still('level-ready', 'L' + (k + 2) + '-ready', { signal: r.signal });
          L.line = await S.ev(() => { const l = document.querySelector('.h109-line:not(.off)'); return l ? l.innerText.trim() : null; }).catch(() => null);
          if (drv && k < 2 && left() > 90000 + 4 * 60000) L.play = await playWith(drv, S, { prof, hash, row, section, mode: 'mid', budgetMs: 40000, log, makeCtx, label: 'L' + (k + 2) });
          L.stills = shared.stills.slice(n0).map((s) => s.file);
          L.consoleErrors = S.errs.console.slice(0, 10); L.pageErrors = S.errs.page.slice(0, 10);
          await S.close(); save();
        }
      }
      if (!SUPP) { M.ms = Date.now() - tP; M.complete = true; } else V[prof + 'Ms'] = Date.now() - tP;
      if (prof === 'phone') { ctxPhone = ctx; phoneShared = shared; } else await ctx.close();
      save();
    }
    // 4 · v2: the edge cases and the exploit attempts (phone), the 640×360 DOM pass
    if (profs.includes('phone') && !isStage && ctxPhone) {
      if (left() > 150000) {
        try {
          const r = await EDGE.edgePass({ load, ctxPhone, hash: hash0, pdir: path.join(dir, 'phone'), shared: phoneShared, log, drv, row, section, waitReady, makeCtx, left });
          meta.edge = { ...r.edge, ...(meta.edge && meta.edge.reentry ? { reentry: meta.edge.reentry } : {}) }; meta.exploit = r.exploit;
        } catch (e) { V.errors.push('edge: ' + e.message); }
      } else V.errors.push('edge cases skipped: row time budget');
      save();
    } else if (isStage) { meta.edge = { skipped: 'a whole-stage row (#stage=N): no single minigame to probe' }; meta.exploit = { skipped: 'a whole-stage row' }; }
    if (ctxPhone) await ctxPhone.close();
    if (!opt.only || opt.only === 'phone') {
      if (left() > 50000) { try { meta.profiles.phone640 = await EDGE.phone640Pass({ browser, newContext, load, hash: hash0, dir, log, waitReady, domDump }); meta.profiles.phone640.hud = hudOf(meta.profiles.phone640.dom); } catch (e) { V.errors.push('phone640: ' + e.message); } }
      else V.errors.push('phone640 skipped: row time budget');
      save();
    }
    // 5 · sheets (split past 24 stills) and the burst strips
    for (const prof of ['pc', 'phone', 'phone640']) {
      const M = meta.profiles[prof]; if (!M || !M.stills || !M.stills.length) continue;
      try { M.sheet = await contactSheet(browser, M.stills, dir, path.join(dir, `sheet-${prof}.jpg`), `${id} · ${row.n} · ${prof} ${M.viewport.width}x${M.viewport.height}`, 3); } catch (e) { (SUPP ? V.errors : meta.errors).push('sheet ' + prof + ': ' + e.message); }
      for (const [k, B] of Object.entries(M.bursts || {})) {
        if (!B || !B.frames || !B.frames.length) continue;
        const recs = B.frames.map((f) => M.stills.find((s) => s.file === f)).filter(Boolean);
        try { B.strip = await burstStrip(browser, recs, dir, path.join(dir, `burst-${k}-${prof}.jpg`), `${id} · ${prof} · burst at the first ${k}: ${recs.length} frames, ${V2.BURST_TICKS * 50} ms of game time apart · ${B.at && B.at.why || ''}`); } catch (e) { V.errors.push('strip ' + k + ' ' + prof + ': ' + e.message); }
      }
    }
    if (!SUPP) meta.complete = ['pc', 'phone'].every((p) => meta.profiles[p] && meta.profiles[p].complete);
    meta.stillCount = Object.values(meta.profiles).reduce((n, p) => n + (p.stills ? p.stills.length : 0), 0);
    V.complete = (SUPP || meta.complete) && profs.every((p) => meta.profiles[p] && meta.profiles[p].eventLog) && (isStage || !!meta.edge);
  } catch (e) {
    (SUPP ? V.errors : meta.errors).push('row failed: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); log('FAILED', e && e.message);
  } finally {
    V.finishedAt = new Date().toISOString(); V.ms = Date.now() - T0;
    if (!SUPP) meta.finishedAt = V.finishedAt;
    save(); clearTimeout(wd);
    await browser.close().catch(() => null);
  }
  log(`done in ${((Date.now() - T0) / 60000).toFixed(1)} min, ${meta.stillCount || 0} stills, complete ${meta.complete}, v2 ${V.complete}${SUPP ? ' (supplement)' : ''}`);
  if (SUPP) { if (!V.complete) process.exitCode = 2; return; }
  if (!meta.complete && !opt.only) process.exitCode = 2;
  if (opt.only && !(meta.profiles[opt.only] && meta.profiles[opt.only].complete)) process.exitCode = 2;
}

// v2: the HUD in CSS px, flagged: touch targets under 48 px, targets closer than 8 px or overlapping, essential text under 16 px
// (phone), any text under 12 px
function hudOf(d) {
  if (!d || d.error) return { error: d && d.error };
  const fl = (x, f) => x.filter((c) => c.flags && c.flags.includes(f)).map((c) => ({ text: c.text, box: c.box, font: c.font, cls: c.cls }));
  return {
    viewportCss: d.viewport, devicePixelRatio: d.dpr, units: 'CSS logical px',
    smallTargets: fl(d.controls, 'small-target').slice(0, 20), tightGaps: (d.gaps || []).slice(0, 20),
    smallEssentialText: fl(d.texts, 'small-essential-text').slice(0, 20), smallText: fl(d.controls.concat(d.texts), 'small-font').slice(0, 20),
    counts: { controls: d.controls.length, smallTargets: d.smallTargets, tightOrOverlapping: d.tightOrOverlapping, smallEssentialText: d.smallEssentialTexts, smallText: d.smallFonts },
    rules: 'touch target ≥ 48 px each side (touch profiles); ≥ 8 px between targets, no overlap; essential text ≥ 16 px (phone); any text ≥ 12 px',
  };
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
  if (!drv) return { drivenBy: 'none', why: 'no driver for this family yet', v2: o.v2 ? { bursts: {}, miss: null, freezes: [], load: [] } : undefined };
  const ctx = o.makeCtx(S, o);
  const t = Date.now();
  try { await ctx.runWithBudget(() => drv.play(ctx)); } catch (e) { ctx.notes.error = String(e && e.message || e).slice(0, 300); }
  await ctx.finish();
  const r = { driver: drv.name, drivenBy: ctx.drivenBy, mode: o.mode, ms: Date.now() - t, budgetMs: o.budgetMs, timedOut: ctx.timedOut, ended: ctx.ended, internalCalls: !!ctx.internal, events: ctx.events.slice(0, 40), scriptLog: ctx.scriptLog.slice(-30), ...ctx.notes };
  if (ctx.v2) { r.v2 = { bursts: ctx.bursts, miss: ctx.miss, freezes: ctx.freezes, load: ctx.load }; r.pausedForEvidenceMs = ctx.pausedMs; }
  return r;
}

// ── entry ──
(async () => {
  if (opt.sections || opt.all) return batch();
  if (opt.rows.length !== 1) { console.log('usage: capture.cjs <rowId> [--only pc|phone] [--force] [--supplement] | --section s1 | --sections s0,s1 | --all'); process.exit(1); }
  const id = opt.rows[0];
  if (!process.env.AUDIT_LOCKED) {
    if (!opt.force && isComplete(id, opt.only)) { console.log(`[${ts()}] ${id} already complete${opt.supplement ? ' with v2' : ''} (use --force)`); return; }
    if (opt.supplement && !suppEligible(id)) { console.log(`[${ts()}] ${id}: no complete v1 capture to supplement`); process.exitCode = 2; return; }
    // the lock: one rendering browser on this machine at a time; taken here, per row
    const p = spawn('flock', [LOCK, process.execPath, __filename, ...argv], { stdio: 'inherit', env: { ...process.env, AUDIT_LOCKED: '1' } });
    p.on('exit', (c) => process.exit(c == null ? 1 : c));
    return;
  }
  await runRow(id);
})().catch((e) => { console.error('capture failed', e); process.exit(1); });
