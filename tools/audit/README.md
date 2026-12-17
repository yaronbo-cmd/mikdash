# tools/audit — screenshot capture for the general audit

Real in-game stills of every row of `docs/bdika-klalit/items.json`, on a PC profile and a phone profile, with a `meta.json` per row
for the auditors. It never changes the game: it only loads `dist/play.html#<hash>` and plays it like a player.

## CLI

```
node tools/audit/capture.cjs <rowId> [--only pc|phone] [--force]          # one row, e.g. s1:bkia1
node tools/audit/capture.cjs --section s1 [--only ...] [--force]            # a section, rows in items.json order
node tools/audit/capture.cjs --sections s0,s1,s2 | --all
```

* Rows already complete (`meta.json` `complete: true`, or that profile's `complete` with `--only`) are skipped unless `--force`.
* A batch runs each row in its own process: a crash or hang costs one row, the batch goes on.
* The GL lock: every row runs under `flock /tmp/audit-gl.lock` (taken inside the harness, per row), so only one rendering browser
  runs on the machine at a time. Hard limit per row 12 min (`AUDIT_ROW_TIMEOUT` ms): a partial meta with `timedOut: true`.
* Env: `AUDIT_BASE` (default `http://localhost:8168/play.html`), `AUDIT_OUT` (default `/home/user/audit/cap`), `AUDIT_PLAY_MS`
  (the level-1 play budget, default 150000), `AUDIT_MAX_LEVELS` (other links per row, default 5), `AUDIT_ITEMS`.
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

Then on the phone only, each other link (levels 2, 3…, at most 5): `Lk-open`, `Lk-ready`, and for the first two a `Lk-play-mid`
25 s into the driver's play.

### Pacing (important)
The container has no GPU (SwiftShader, ~1 frame/s at 1280×720). The game is loaded with `window.__START_PAUSED` (the tests' own
switch in `src/main.js`): the world runs in real time at 20 Hz through `__T.simulate` without drawing, and one frame is drawn
for each still (`__T.render()`), which pauses the world for the ~2–4 s the still takes. Nothing else is forced: no
`__FORCE_TIME`, no `__PROBE_FAST`, no camera move, the HUD as it is, the default quality, `localStorage` cleared before every load.

Feedback detection is runtime instrumentation in the page (never the game's code): `__BH_PARTS.juice.hit` is wrapped and the
director's `__H109_LOG` lines `quick` / `loss` / `perfect screen` / `end` are read into `window.__AUD.ev`.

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

`drivenBy`: `pointer` = real mouse (pc) / CDP touch (phone) at points the act reports; `bot` = the act's own functions called in the
page (its down/move/up or update(1/60) fed by its model's bot) — the controls were not exercised; `none` = no driver.

## Drivers

`tools/audit/drivers/<family>.cjs`, loaded by `drivers/index.cjs` in file-name order; the first whose `match` is true plays the row.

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
* `await ctx.shot(name)` a named still (max 4 per play); `ctx.still(step, name)` an unconditional one.
* `ctx.schedule([{at: msSinceBoot, name}])` fixed-time stills instead of event stills; `ctx.budget(ms)`.
* Set `ctx.drivenBy` ('pointer' | 'bot' | 'pointer+bot'), `ctx.internal = true` when you call game functions, `ctx.notes.x = ...`
  for anything the auditor should read (it lands in `meta.play`).
* `ctx.scriptCtx()` → `{ pg, st, shot, log, wait, errs, unmodal }`, the argument of the old `tools/probe138.cjs` robot scripts:
  its `pg.mouse` is a finger on the phone, its `pg.waitForTimeout` is `ctx.wait`.
* `lib/steps.cjs` runs `tools/h109bot.js` style steps (`tap`, `drag`, `path`, `seq`, `fingers`, `holdUntil`, …).

Existing: `drivers/stages.cjs` (Phase A, sections s0–s15): the robot script per hash (table `SCRIPTS`), else `tools/h109bot.js`,
else none; `#stage=N` rows: ~90 s of the opening with stills at 20/45/70/90 s.
