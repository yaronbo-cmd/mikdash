# tools/audit — screenshot capture for the general audit

Real in-game stills of every row of `docs/bdika-klalit/items.json`, on a PC profile and a phone profile, with a `meta.json` per row
for the auditors. It never changes the game: it only loads `dist/play.html#<hash>` and plays it like a player.

## CLI

```
node tools/audit/capture.cjs <rowId> [--only pc|phone] [--force]          # one row, e.g. s1:bkia1
node tools/audit/capture.cjs --section s1 [--only ...] [--force]            # a section, rows in items.json order
node tools/audit/capture.cjs --sections s0,s1,s2 | --all
node tools/audit/capture.cjs <rowId> | --section X | --all --supplement      # v2: only the new evidence, for rows with a complete v1 capture
```

* **v2** (harness version 2, from build 17 Dec): every new full capture includes everything below in one pass (`meta.harness =
  { file, version: 2, supplement: false }`). `--supplement` adds ONLY the v2 evidence (bursts, event log, load, HUD units, edge
  cases, exploits, 640×360) to a row whose v1 capture is complete, keeps its v1 stills and fields, numbers its new stills after the
  old ones (`v2: true` on each), redraws the sheets and sets `meta.harness = { file, version: 2, supplement: true, v1 }`. A row whose
  `meta.v2.complete` is true is skipped by `--supplement` unless `--force`. Budget: a full v2 row ~8–13 min, a supplement ~4–6 min.

* Rows already complete (`meta.json` `complete: true`, or that profile's `complete` with `--only`) are skipped unless `--force`.
* A batch runs each row in its own process: a crash or hang costs one row, the batch goes on.
* The GL lock: every row runs under `flock /tmp/audit-gl.lock` (taken inside the harness, per row), so only one rendering browser
  runs on the machine at a time. Hard limit per row 16 min (`AUDIT_ROW_TIMEOUT` ms): a partial meta with `timedOut: true`
  (`meta.v2.timedOut` in a supplement); past 13.5 min (`AUDIT_ROW_TARGET`) the optional parts are skipped and say so.
* Env: `AUDIT_BASE` (default `http://localhost:8168/play.html`), `AUDIT_OUT` (default `/home/user/audit/cap`), `AUDIT_PLAY_MS`
  (the level-1 play budget, default 150000), `AUDIT_MAX_LEVELS` (other links per row, default 5), `AUDIT_ITEMS`.
* `AUDIT_TOOLS`: the `tools/` folder the stage robots are read from (default: next to the harness) — for a copy of the harness.
* Serve the build first: `cd dist && nohup python3 -I -m http.server 8168 &`. Run node from `/home/user/audit` (playwright).

## What a row gets

Output: `/home/user/audit/cap/<rowId with ':' → '_'>/`: `pc/NN-name.jpg`, `phone/NN-name.jpg` (JPEG q80), `sheet-pc.jpg`,
`sheet-phone.jpg` (contact sheets, 1600 px wide, each still labelled), `meta.json`.

Profiles: **pc** 1600×900, mouse, desktop Chrome UA (the game picks quality *high*); **phone** 800×360 landscape, DPR 2, touch,
Android Chrome UA (quality *normal*).

For the row's first link, on both profiles:
1. `open` (4 s after `__T.booted`), `ready` (the act landed: `h109.state().phase === 'act' && act.landed`; a whole stage: its
   walk; no h109: 20 s). A modal on the way gets one still (`modal`) and is answered by a real tap on its button.
2. `dom` (no still): visible interactive elements, text, CSS box, font size, flags; Hebrew text on screen; overflow.
3. Control probes, camera before/after each and a still: pc wheel out ×5 / back, right drag, left drag on the right side, keys
   (arrows, WASD, space, Escape); phone two-finger pinch (fingers closing = zoom out) / back, one-finger drag on the right half.
4. A reload, then the play through the family's driver: `play-early`, `hit` (first success feedback), `miss` (first failure),
   `play-mid`, `end` (result / perfect screen), `after-end`, plus up to 4 of the driver script's own named stills (`play-<name>`).
5. Console and page errors, timings.

v2 adds, inside the play load (both profiles, not `#stage=N` rows): the world FREEZES (simulate off, in the page, synchronously)
at the first success, the first failure and the end; the harness claims the frozen moment and takes
* a **burst**: 8 frames, 2 ticks (100 ms) of game time apart, one `__T.render()` each → `NN-burst-hit-1..8.jpg`,
  `NN-burst-end-1..8.jpg`, and one strip per burst in the row folder: `burst-hit-pc.jpg`, `burst-end-pc.jpg`, `burst-hit-phone.jpg`…
  (frame 1 = the moment of the feedback call; CSS animations are held while a frame is shot, so the HUD's floats advance with the
  game; the juice's own requestAnimationFrame timers are not held);
* the **miss pair**: `miss` at the failure feedback, `miss-2s` after 2 s of game time;
* the renderer's **load** at ready, play-mid and end;
and the play's budget does not run while it does. On the phone's play page, after the end: the **re-entry** (the same hash again with
the save kept, a still `reentry`, then a 45 s replay by the driver, `reentry-replay`). Then a phone **edge pass** (one more page):
the input-lock probe, 20 rapid taps, a drag released / cancelled mid-way, a reload mid-play (save kept), a miss on purpose, the exploit
attempts (stills `lock-probe`, `edge-rapid-taps`, `edge-release-mid-drag`, `edge-cancel-mid-drag`, `edge-reload`, `miss`, `miss-2s`
or `edge-no-miss`, `exploit-after`); and a **640×360** phone pass, DOM only (`phone640/01-open.jpg`, `02-ready.jpg`).
Sheets past 24 stills are split: `sheet-pc-1.jpg`, `sheet-pc-2.jpg` (`M.sheet` is then a list).

Then on the phone only, each other link (levels 2, 3…, at most 5): `Lk-open`, `Lk-ready`, and for the first two a `Lk-play-mid`
25 s into the driver's play.

### Pacing (important)
The container has no GPU (SwiftShader, ~1 frame/s at 1280×720). The game is loaded with `window.__START_PAUSED` (the tests' own
switch in `src/main.js`): the world runs in real time at 20 Hz through `__T.simulate` without drawing, and one frame is drawn
for each still (`__T.render()`), which pauses the world for the ~2–4 s the still takes. Nothing else is forced: no
`__FORCE_TIME`, no `__PROBE_FAST`, no camera move, the HUD as it is, the default quality, `localStorage` cleared before every load.

Feedback detection is runtime instrumentation in the page (never the game's code): `__BH_PARTS.juice.hit` is wrapped and the
director's `__H109_LOG` lines `quick` / `loss` / `perfect screen` / `end` are read into `window.__AUD.ev`.
v2 (lib/session.cjs INIT): `__H109_LOG` is created by the harness as an array whose `push` reports each line as it is written;
`juice.hit/result/big`, `game.sfx.play`, `AudioContext` (instances), `AudioScheduledSourceNode.start` (a count), `navigator.vibrate`
and `__T.game.frame` are wrapped at load; a fault sound (`crack`, `shatter`, `m3bad`, `m3fail`, `*Bad`: an act's damage voice)
counts as a miss (v1 missed the light damages, a soft word + its fault voice). **The game clock**: `tGame` = the sum of the dt the
director computes from `game.frame(ms)` (clamped 0…250 ms like the director's own), so it stops while a still is shot; `tWall` =
`performance.now()`. Bursts step it exactly: `__AUD.step(n)` runs n ticks of the simulate loop, each fed a virtual `ms` 50 ms on.
Edge-case reloads keep the save once (`sessionStorage.__audKeep`); every other load still starts from an empty `localStorage`.

## meta.json

```
rowId, name, section, sectionTitle, links[{label,hash}], base, harness, driver, pacing, freshPlayer,
startedAt, finishedAt, ms, complete, timedOut?, stillCount, errors[],
profiles: { pc|phone: {
  viewport, deviceScaleFactor, touch, userAgent, quality, booted, complete, ms, sheet,
  timings: { bootMs, readyMs, readyMs2 },          // ms from navigation to boot; from boot to ready (1st and play load)
  ready: { signal: 'act.landed'|'act'|'stage.walk'|'fallback-20s'|'timeout', ms, modals[], state },
  stills: [{ file, step, name, hash, tBootMs, shotMs, bytes, suspectBlank?, cam:{pos,dist,fov}, signal?/event? }],
  dom: { viewport, controls[{tag,cls,text,box:[x,y,w,h],font,flags?:['small-target'|'small-font'|'covered'|'off-screen'],coveredBy?}],
         texts[{text,box,font,cls,flags?}], line, modal, overflow[], docOverflow, smallTargets, smallFonts },
  controls: { before, after, probes[{ name, before, after, change:{moved,turnDeg,distRatio,centerHitRatio,fovRatio,look,zoomOut,lookAround},
              stateKept, still, modalOpened?, backWayShown?, backToStart? }],
              keys[{group,change,stateKept,feedbackEvents,modal,reacted}] (pc), escapeOpens?,
              zoomOutWorks, lookAroundWorks, stateLost, stateBefore, stateAfter, cameraReturned, backToWork, canvasOverlay, pageErrorsDuring },
  play: { driver, drivenBy:'pointer'|'bot'|'pointer+bot'|'none', mode, ms, budgetMs, timedOut, ended, internalCalls,
          events[{t,k:'hit'|'miss'|'soft'|'end'|'modal',src,text,grade}], scriptLog[], script?, badStep?, why?, error?, h109bot?, plan? },
  consoleErrors[], pageErrors[] } },
levels: [{ label, hash, stills[], bootMs, ready, line, play?, skipped?, consoleErrors, pageErrors }]   // phone, links 2…
```

### v2 fields

```
harness: { file, version: 2, supplement, v1? }
v2: { startedAt, finishedAt, ms, supplement, complete, timedOut?, errors[], burst:{frames,stepMs,clock}, pcPlay?/phonePlay? (supplement) }
profiles.pc|phone:
  stills[].viewportCss [w,h], .dpr, .tGame, .v2 (a v2 still), .burst/.k/.gameSinceEventMs (a burst frame), .frozen
  bursts: { hit|end: { kind, at:{kind,why,tWall,tGame,lateWallMs}, clock, stepMs, frames[file], steps[{tGame,dGameMs,dWallMs}], strip, note } }
  miss: { at, stills:[miss, miss-2s], step, snap }                    // the first failure of the play, if any
  freezes[{kind,why,tGame,lateWallMs}]
  load: [{ at:'ready'|'play-mid'|'end'|…, tGame, calls, sceneCalls, triangles, geometries, textures, programs, pixelRatio, drawingBuffer }]
         // calls/triangles: one whole frame, scene + post (__T.drawCalls(), the tests' own count); memory and programs: renderer.info
  eventLog: { clocks, inputCount,
    inputs[{ i, pointer, x, y, target, probe?, input:{tWall,tGame}, takenByGame: false | 'stopped (…)' | 'prevented (…)',
             firstStateChange:{tWall,tGame,dWallMs,dGameMs,what[keys],clock}, firstFeedback:{kind,name,tWall,tGame,dWallMs,dGameMs,clock,note},
             animationEnd:{tWall,tGame,dWallMs,dGameMs,clock:'wall (CSS animations)',note:'estimate without GPU'} }],
    sounds[{tWall,tGame,name,running,moment:'touch'|'success'|'perfect'|'miss'|'end'|'soft'|'other'}], soundsByMoment{moment:[names]},
    audioContext[states], audioNodeStarts, soundNote, vibrate[{tWall,tGame,pattern,moment}], feedback[…], freezes, endClock }
  hud: { viewportCss, devicePixelRatio, units, smallTargets[], tightGaps[{a,b,gap,overlap}], smallEssentialText[], smallText[], counts, rules }
  dom.controls[].flags += 'tight-gap' | 'overlap'; dom.texts[].flags += 'small-essential-text'; dom.gaps[], dom.dpr; 'small-target' is now < 48 px
profiles.phone640: { viewport, stills[open, ready], ready, dom, hud, bootMs, complete }   // DOM only, no play
edge: { profile:'phone', hash, ready, workPoint,
  lock: { lockMs (game ms from the first success to the first probe the game took, or '>2500 …'), clock:'game', probes[{k,gameSinceHitMs,at,taken,how}], method, still },
  cases: [ { case:'rapid-taps'|'release-mid-drag'|'cancel-mid-drag'|'reload-mid-play'|'miss-on-purpose', what, before, after, delta,
             stepCompleted?, stuck?:{pointersStillDown,nextTapTaken,state}, scoreKept?, progressKept?, restartedClean?, doubled?, offered?,
             pair?:{stills:[miss,miss-2s]}, how?, still, errors } ],
  miss: { found, how, stills },
  reentry: { what, before, after, reload, ready, offered:{buttons,modal,line,level2Words}, scoreKept, progressKept, still,
             replay:{budgetMs,delta,ended}, rewardAgain, coinsAgain, replayStill, firstPlay:{start,end,delta} },
  consoleErrors, pageErrors }
exploit: { profile:'phone', attempts[{ name:'spam-taps'|'drag-outside'|'cancel-mid-action'|'camera-during-action'|'driver', what,
           before, after, delta, stepCompleted, gained, errors }], anyGain, still, ms, reentry:'see edge.reentry' }
```
A snapshot (`before`/`after`): `{ tGame, score, dinars (count), phase, mission, i, n, progress, act, actT, saveBytes, events, hits,
misses, ends, pointersDown, modal, line }`. Every duration names its clock; anything that depends on drawing says "estimate without
GPU" (the container renders with SwiftShader at ~1 frame/s, so no pixel-timing claim is made).

Not measured (and why): the time until the pixels show (no GPU, no real frame clock); the juice's requestAnimationFrame animations'
own end (only CSS animations are tracked); sounds the game plays through a direct `sfx(name)` call (only `sfx.play` is wrapped);
whether a sound is audible (headless: only what the game asked for); `lockMs` only from the phone's edge page, and a probe that is
not taken may be a wrong place rather than a lock (see `probes[].how`); a `bot`-driven play makes no pointer events (empty `inputs`).

`drivenBy`: `pointer` = real mouse (pc) / CDP touch (phone) at points the act reports; `bot` = the act's own functions called in the
page (its down/move/up or update(1/60) fed by its model's bot) — the controls were not exercised; `none` = no driver.

## Drivers

`tools/audit/drivers/<family>.cjs`, every `*.cjs` in the folder found by `drivers/index.cjs` itself (no list to edit), asked in file-name order; the first whose `match` is true plays the row.

```js
module.exports = {
  name: 'family',
  match(row, section) { return section.id === 'b157'; },   // row = items.json row {id,n,l}, section = {id,title,rows}
  isStage(row) { return false; },                         // optional: true → no ready wait before play, no event stills
  async play(ctx) { ... },
};
```

`ctx` (lib/play.cjs):
* `ctx.S` the Session (lib/session.cjs): `pg`, `cdp`, `prof` ('pc'|'phone'), `W`, `H`, `st()` (h109 state), `cam()`, `tap(x,y)`,
  `drag(x0,y0,x1,y1,ms,button)` (touch on the phone, mouse on the pc), `touch(type, pts)`, `modal()`, `unmodal()`, `since()`.
* `ctx.hash`, `ctx.row`, `ctx.section`, `ctx.mode` ('full' level 1 | 'mid' other levels: stop after `play-mid`), `ctx.budgetMs`.
* `await ctx.wait(ms)` — ALWAYS wait through this: the event stills (hit / miss / end / early / mid) are taken inside it, and it
  throws once the budget is over (that is how a play is stopped).
* `await ctx.shot(name)` a named still (max 4 per play); `ctx.still(step, name)` an unconditional one (none in a supplement run).
* v2, optional: `async miss(ctx)` — one clearly wrong step of the family's own (the edge pass, phone; stopped at the first failure;
  set `ctx.notes.miss` to say what it did); `async exploit(ctx)` — the family's own attempts to gain score without the skill
  (≤ 45 s, set `ctx.notes.exploit`). Without them the generic ladder / attempts run (lib/v2.cjs, lib/edge.cjs).
  `ctx.mode` is then `'edge'` (no stills of its own).
* `ctx.schedule([{at: msSinceBoot, name}])` fixed-time stills instead of event stills; `ctx.budget(ms)`.
* Set `ctx.drivenBy` ('pointer' | 'bot' | 'pointer+bot'), `ctx.internal = true` when you call game functions, `ctx.notes.x = ...`
  for anything the auditor should read (it lands in `meta.play`).
* `ctx.scriptCtx()` → `{ pg, st, shot, log, wait, errs, unmodal }`, the argument of the old `tools/probe138.cjs` robot scripts:
  its `pg.mouse` is a finger on the phone, its `pg.waitForTimeout` is `ctx.wait`.
* `lib/steps.cjs` runs `tools/h109bot.js` style steps (`tap`, `drag`, `path`, `seq`, `fingers`, `holdUntil`, …).

Existing: `drivers/stages.cjs` (Phase A, sections s0–s15): the robot script per hash (table `SCRIPTS`), else `tools/h109bot.js`,
else none; `#stage=N` rows: ~90 s of the opening with stills at 20/45/70/90 s.
