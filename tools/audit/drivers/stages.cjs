// Phase A stages (items.json sections s0 … s15: the stage minigames built on game.h109).
// Three ways to play, in this order:
//   1. a robot script already written for that minigame (tools/p140-*, probes165/*, robots146/*, p144-*, p145-*, probe133/*,
//      p134-* … p138-*), run with the harness's ctx in place of probe138's { pg, st, shot, log, wait, errs, unmodal };
//      on the phone its pg.mouse is the finger (CDP touch);
//   2. tools/h109bot.js (window.__BOT.next(), stages 05–09 and the old stage 01 acts) through lib/steps.cjs (real touch / mouse);
//   3. nothing: drivenBy 'none'.
// A whole-stage row (#stage=N) gets ~90 s of the stage's opening with h109bot walking him on, stills at fixed times.
const fs = require('fs'), path = require('path');
const stepRunner = require('../lib/steps.cjs');
const TOOLS = process.env.AUDIT_TOOLS || path.join(__dirname, '..', '..');   // (AUDIT_TOOLS: a copy of the harness outside the repository)

// [hash pattern, script (under tools/), how it plays: 'pointer' real mouse/touch through the act's screen points, 'bot' the act's own
//  functions called in the page (down/move/up or update(1/60) with the model's bot), env for the pc's run (a deliberate bad step)]
const SCRIPTS = [
  [/^#seker/, 'p140-seker.cjs', 'pointer'],
  [/^#gram/, 'p140-gram.cjs', 'pointer', { BAD: '1' }],
  [/^#kamut/, 'p140-kamut.cjs', 'pointer', { BAD: '1' }],
  [/^#ishur/, 'p140-ishur.cjs', 'pointer', { BAD: '1' }],
  [/^#bkia/, 'probes165/bkia.cjs', 'pointer'],
  [/^#hovala/, 'probes165/hovala.cjs', 'pointer'],
  [/^#choma/, 'probes165/choma.cjs', 'pointer'],
  [/^#miluy/, 'probes165/miluy.cjs', 'pointer'],
  [/^#menof/, 'robots146/menof.cjs', 'pointer'],
  [/^#zizim/, 'robots146/zizim.cjs', 'pointer'],
  [/^#mashkof/, 'robots146/mashkof.cjs', 'pointer'],
  [/^#gvul/, 'p145-gvul.cjs', 'pointer'],
  [/^#ot/, 'p145-ot.cjs', 'pointer'],
  [/^#(work=maalot|hishtachavaya)/, 'p145-short.cjs', 'pointer'],
  [/^#kanaf/, 'p144-kanaf.cjs', 'pointer', { BAD: '1' }],
  [/^#tliya/, 'p144-tliya.cjs', 'pointer'],
  [/^#bariach/, 'p144-bariach.cjs', 'pointer'],
  [/^#neila/, 'p144-neila.cjs', 'pointer'],
  [/^#(nail|malben)/, 'probe133/drive2.cjs', 'bot'],
  [/^#(kevesh|nima)/, 'probe133/drive.cjs', 'bot'],
  [/^#orez/, 'p134-orez.cjs', 'pointer'],
  [/^#chilutz/, 'p134-chilfast.cjs', 'bot'],
  [/^#chotem/, 'p134-chotem.cjs', 'bot'],
  [/^#dadim/, 'p135-dadim.cjs', 'bot'],
  [/^#mukhni/, 'p135-mukhni.cjs', 'bot'],
  [/^#hamshacha/, 'p135-hamshacha.cjs', 'bot'],
  [/^#(maltra|kelonsa|sharsheret)/, 'p136-bot.cjs', 'bot'],
  [/^#(taim|hakzaa|zahav)/, 'p137-bot.cjs', 'bot'],
  [/^#teivah/, 'p138-teivah.cjs', 'pointer'],
  [/^#parochot/, 'p138-parochot.cjs', 'pointer'],
];

function scriptFor(hash) { for (const [re, file, how, env] of SCRIPTS) if (re.test(hash)) return { file, how, env }; return null; }

async function runScript(ctx, sc, force) {
  const file = path.join(TOOLS, sc.file);
  ctx.notes.script = 'tools/' + sc.file;
  const env = force || (ctx.S.prof === 'pc' && ctx.mode === 'full' && sc.env ? sc.env : {});
  const cwd = process.cwd(); process.chdir(path.join(TOOLS, '..'));   // (scripts resolve src/… from the repository's root)
  const saved = {}; for (const k of Object.keys(env)) { saved[k] = process.env[k]; process.env[k] = env[k]; }
  if (Object.keys(env).length) ctx.notes.badStep = 'env ' + JSON.stringify(env) + ': the script plays one deliberate wrong step';
  ctx.drivenBy = sc.how;
  delete require.cache[require.resolve(file)];
  const fn = require(file);
  try { await fn(ctx.scriptCtx()); } finally { process.chdir(cwd); for (const k of Object.keys(saved)) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } }
}

async function runH109bot(ctx, opt = {}) {
  const S = ctx.S, pg = S.pg;
  const code = fs.readFileSync(path.join(TOOLS, 'h109bot.js'), 'utf8');
  await pg.evaluate(code);
  ctx.notes.script = 'tools/h109bot.js';
  const R = stepRunner(ctx);
  let acted = 0, noPlayer = null, last = '';
  try {
    while (!ctx.dead) {
      let a = await pg.evaluate('window.__BOT ? __BOT.next() : null').catch((e) => ({ wait: 500, note: 'BOTERR ' + e.message }));
      if (!a) { await ctx.wait(300); continue; }
      if (a.note && a.note !== last) { last = a.note; ctx.log('bot', a.note.slice(0, 200)); }
      if (a.note && /^no player for/.test(a.note)) { noPlayer = a.note; if (!opt.walkOnly) break; }
      if (a.done) break;
      if (['tap', 'tapAt', 'drag', 'dragAt', 'path', 'seq', 'fingers', 'hold', 'holdUntil', 'holdShot', 'holdShotAt', 'tapWhen', 'mouseDrag', 'mouseDragAt', 'when'].some((k) => a[k])) acted++;
      if (ctx.ended && !opt.walkOnly) { ctx.endT = ctx.endT || Date.now(); if (Date.now() - ctx.endT > 4000) break; }
      if (opt.walkOnly && a.shot) delete a.shot;
      await R.run(a);
    }
  } finally { await R.release(); }
  if (acted) ctx.drivenBy = ctx.internal ? 'pointer+bot' : 'pointer';
  else if (ctx.internal) ctx.drivenBy = 'bot';
  if (noPlayer) ctx.notes.h109bot = noPlayer;
  return { acted, noPlayer };
}

// the stage's opening as a child plays it: the hand hint (.h109-hand) tapped where it points (a real tap / click), a modal answered,
// and in the free walk tools/h109bot.js's next step (its walk is the director's goTo, a direct call)
async function stageOpening(ctx) {
  const S = ctx.S, pg = S.pg; let R = null, taps = 0, last = 0, botOn = false;
  ctx.notes.plan += '; the opening: taps on the hand hint where it shows';
  while (!ctx.dead) {
    if (await ctx.unmodal()) continue;
    const q = await pg.evaluate(() => {
      const H = window.__T && window.__T.game && window.__T.game.h109; const s = H ? H.state() : null;
      const h = window.__audHint ? window.__audHint() : null;
      return { h109: !!H, phase: s && s.phase, mission: s && s.mission, at: h && h.at, src: h && h.src };
    }).catch(() => ({}));
    if (q.at && q.phase !== 'act' && Date.now() - last > 2500 && q.at[0] > 0 && q.at[1] > 0 && q.at[0] < S.W && q.at[1] < S.H) { last = Date.now(); taps++; await S.tap(q.at[0], q.at[1]); ctx.drivenBy = 'pointer'; ctx.log('hint tap', q.phase, q.src, JSON.stringify(q.at)); await ctx.wait(800); continue; }
    if (q.h109 && q.phase === 'walk') {
      if (!botOn) { botOn = true; await pg.evaluate(fs.readFileSync(path.join(TOOLS, 'h109bot.js'), 'utf8')).catch(() => null); R = stepRunner(ctx); }
      const a = await pg.evaluate('window.__BOT ? __BOT.next() : null').catch(() => null);
      if (a && !a.done) { if (a.shot) delete a.shot; await R.run(a); if (a.eval) ctx.drivenBy = taps ? 'pointer+bot' : 'bot'; }
    }
    await ctx.wait(700);
  }
  if (R) await R.release();
  ctx.notes.hintTaps = taps;
}

module.exports = {
  name: 'stages',
  // v2 (the edge pass, phone): a clearly wrong step of its own — the robot script's deliberate bad step (env BAD=1) where it has one;
  // without one the harness's generic ladder of wrong gestures runs (lib/v2.cjs genericMiss)
  async miss(ctx) {
    const sc = scriptFor(ctx.hash);
    if (sc && sc.env && sc.env.BAD) { ctx.notes.miss = 'tools/' + sc.file + ' with BAD=1 (its own deliberate wrong step), by touch'; return runScript(ctx, sc, sc.env); }
    if (sc && sc.how === 'pointer') {
      // no wrong step of its own: the robot's hand made wrong — every drag goes 1.8× as far (too far / the wrong place), every tap
      // struck 4 times (too hard: over-driving), waits cut to 15 % (too fast)
      ctx.notes.miss = 'tools/' + sc.file + ' with a wrong hand: every drag overshoots ×1.8, every tap is struck 4 times, its waits are cut to 15 % (too far, too hard, too fast)';
      ctx.xform = { overshoot: 1.8, repeat: 4 }; ctx.waitScale = 0.15;
      return runScript(ctx, sc, {});
    }
    ctx.notes.miss = 'no wrong step of its own for ' + ctx.hash + (sc ? ' (its robot plays through the act\'s functions, not the pointer)' : '');
  },
  match(row, section) { return /^s([0-9]|1[0-5])$/.test(section.id); },
  // a whole-stage row: no full play, stills over the first ~90 s
  isStage(row) { return /^#stage=\d+$/.test(row.l[0][1]); },
  async play(ctx) {
    const hash = ctx.hash;
    if (/^#stage=\d+$/.test(hash)) {
      ctx.notes.plan = 'whole stage: ~90 s of the opening and the walk to the first station, stills at fixed times; h109bot walks him on (its goTo is a direct call)';
      ctx.schedule([20000, 45000, 70000, 90000].map((t) => ({ at: t, name: 'stage-' + t / 1000 + 's' })));
      ctx.budget(95000);
      return stageOpening(ctx);
    }
    const sc = scriptFor(hash);
    if (sc) return runScript(ctx, sc);
    const r = await runH109bot(ctx);
    if (!r.acted && r.noPlayer) { ctx.drivenBy = 'none'; ctx.notes.why = 'no robot script for this hash and h109bot has no player: ' + r.noPlayer; }
  },
};
