// Phase B — the daily service in the Temple (items.json sections b157 b158 b159 b160 b161 b162 b164 b163, family shiftB) and the
// shift on a given calendar day (section yom). One driver for the three kinds of row:
//   · a station / card / chamber page (#b164=<kind><lv>, #b163=<kind><lv>): the act played to its own end. Around the act everything
//     is real input (the role card's button, the summary's button, a hint ring: a real click / tap at the element's box). Inside the
//     act: the existing robots' step functions (tools/p158…p164-steps.js, the same moves as test/b15x-model tests) call the act's own
//     model one chunk at a time (drivenBy 'bot'); the first station "הסיור באבוקות" (siyur) is played with real pointer input
//     (left thumb drags up = walk, right thumb rests the torch's light on each place, a tap on a finding; the end button).
//     A deliberate wrong step (pc, level 1) where the act has one that is a clear mistake (see MISS): its still is play-wrong-step.
//   · a whole-shift row (#shift164, #test164, #shift163, #chai164, every #shift164#yom164=<day>): ~120 s of the shift: the opening
//     (the wicket tapped where the game's ring points), the walk (the director's goTo: a direct call), the first station's first
//     steps, then each station finished by its step function so the transitions (strip / next card / walk) come within the budget;
//     stills at the station landings and at fixed times; meta notes: stations reached, every line and card text seen (for the yom
//     rows: what the day shows).
// Never changes the game; reads tools/p1xx-steps.js from disk and evaluates them in the page.
const fs = require('fs'), path = require('path');
const TOOLS = process.env.AUDIT_TOOLS || path.join(__dirname, '..', '..');

const SECTIONS = new Set(['b157', 'b158', 'b159', 'b160', 'b161', 'b162', 'b164', 'b163', 'yom']);
const STEPS = {
  P158: ['payis', 'tapuach', 'maaracha2', 'barkai', 'evarim', 'shelamim', 'mincha', 'etzim', 'tlaim', 'kelim'],
  P159: ['chavitin', 'dam', 'nituach', 'haalaa', 'nisuch', 'todah', 'asham', 'kinim', 'chotamot', 'malbish', 'avtinas', 'shayara'],
  P160: ['shaar', 'zahav', 'nerot', 'machta', 'magrefa', 'chatat', 'yoledet', 'lechem', 'benachiya', 'neilah', 'shichin', 'ama'],
  P161: ['gazit', 'tzvira', 'haktara', 'birkat', 'menorah', 'nazir', 'metzora', 'bechor', 'tzeruf', 'parochet', 'karoz', 'drachim', 'tzon'],
  P162: ['tekiot', 'panim', 'musafs', 'chaluka', 'musafrc', 'kitot', 'omer', 'regel', 'sefalim', 'pach', 'masuot', 'regluach'],
  P164: ['shtei', 'bikurim', 'tekiotrh', 'yk', 'aravot', 'shoeva', 'parim', 'pesach2', 'kupot', 'hakhel'],
  P163: ['madaf', 'knafayim', 'chelki', 'mafteach', 'maftechot'],
  PB157: ['siyur', 'kiyor', 'deshen', 'maaracha', 'olah'],
};
const FILES = { P158: 'p158-steps.js', P159: 'p159-steps.js', P160: 'p160-steps.js', P161: 'p161-steps.js', P162: 'p162-steps.js', P164: 'p164-steps.js', P163: 'p163-steps.js' };
const fnOf = (kind) => { for (const [k, L] of Object.entries(STEPS)) if (L.includes(kind)) return k; return null; };

// the wave-1 stations (tools/p157-shift.cjs only ended them with _end): their moves from test/b157-model.test.mjs, one chunk a call
const PB157 = () => {
  window.__PB157STEP = function (a, kind) {
    const A = a.probe(), D = A.model; if (!D) return 'nomodel';
    if (A.finished) return 'end';
    if (D.done) return 'wait';
    const n = (window.__PB157N = (window.__PB157N || 0) + 1); if (n > 80) return 'end';
    try {
      if (kind === 'kiyor') {
        if (D.phase === 'lift') { D.hold(true); D.crank(0.5, 0.1); return 'ok'; }
        if (D.phase === 'spigot') { for (let i = 0; i < 6; i++) { const r = D.chooseSpigot(i); if (r !== 'dry') break; } return 'ok'; }
        D.thumb('L', true); D.thumb('R', true); if (!D.hands.L.locked) D.place('L', 20); if (!D.hands.R.locked) D.place('R', 30); return 'ok';
      }
      if (kind === 'deshen') {
        if (!window.__PB157D) { const w = D.window(); window.__PB157D = Math.round((w[0] + w[1]) / 2); }
        const mid = window.__PB157D;
        if (D.phase === 'open' || D.phase === 'swipe' || D.phase === 'cover') { D.swipe(mid, -1); D.swipe(mid, 1); return 'ok'; }
        if (D.phase === 'scoop') { D.setTilt(0.5); D.scoop(mid); return 'ok'; }
        if (D.phase === 'down') { for (let i = 0; i < 40 && D.phase === 'down'; i++) D.walk(0.3, 0, 0.05); return 'ok'; }
        if (D.phase === 'place') { D.place(0.5); return 'ok'; }
        try { D.swipe(mid, -1); D.swipe(mid, 1); D.setTilt(0.5); D.scoop(mid); } catch (e) { /* */ }
        return 'ok';
      }
      if (kind === 'maaracha') {
        const T = [[0.5, 2.1, 3.7, 5.3, 6.9], [2.1, 3.7, 5.3]];   // (m-maaracha.js TEMPLATE: every gap right)
        const S = (window.__PB157M = window.__PB157M || { L: 0, i: 0 });
        if (S.L > 1) return 'ok';
        const p = D.pile.find((q) => !q.used && !q.on && (q.kosher !== false)); if (!p) return 'ok';
        D.take(p.id); D.rot = 0; const r = D.place(S.L, T[S.L][S.i]);
        if (r && r.k && r.k !== 'ok' && r.k !== 'placed' && r.k !== 'good' && r.k !== 'gold') { /* a wrong wood: the next one */ }
        else { S.i++; if (S.i >= T[S.L].length) { S.L++; S.i = 0; } }
        return 'ok';
      }
      if (kind === 'olah') {
        if (D.phase === 'inspect') { const c = D.cur(); D.verdict(c && c.mum ? 'mum' : 'tamim'); return 'ok'; }
        if (D.phase === 'semicha') { D.thumb('L', true, 10); D.thumb('R', true, 10); return 'ok'; }
        if (D.phase === 'north') { D.lead(-40, -25); return 'ok'; }
        if (D.phase === 'mezrak' || D.phase === 'rings') { D.mezrak(-41, -33.2); return 'ok'; }
        if (D.phase === 'blood') { D.bloodDone(); return 'ok'; }
        if (D.phase === 'scatter' || D.phase === 'parts') { for (let i = 0; i < 4; i++) { D.scatter(i, 0.6); D.scatter(i, 0.6); } return 'ok'; }
        if (D.phase === 'pyre') { const S = (window.__PB157O = window.__PB157O || { i: 0 }); if (S.i < 4) { D.put(S.i, S.i % 2 ? 4.5 : 2.9); S.i++; } return 'ok'; }
        try { D.mezrak(-41, -33.2); } catch (e) { /* */ }
        return 'ok';
      }
      if (kind === 'siyur') {   // (in a whole shift; a siyur page is played by pointer): walk 3 amot at a time, the light on each place near, a report on each finding near
        for (let g = 0; g < 40 && !D.done; g++) {
          const k = D.kohen();
          for (const f of D.finds) if (!f.found && D.visible(f) && Math.hypot(f.x - k.x, f.z - k.z) < 8.5) { D.aimAt(f.x, f.z); D.report(f.x, f.z); }
          for (const p of D.places) if (!p.checked && Math.hypot(p.x - k.x, p.z - k.z) < 8.5) { D.aimAt(p.x, p.z); for (let i = 0; i < 10; i++) D.step(0.1); }
          D.aimOff();
          if (D.s >= D.R.len - 0.5) { D.finishRoute(); break; }
          D.walk(3);
        }
        return 'ok';
      }
    } catch (e) { return 'err ' + e.message; }
    return 'end';
  };
};

// a deliberate wrong step, before the first right one (pc, level 1): [kind, the in-page call, what it is]
const MISS = {
  olah: ['(() => { const D = __T.game.h109.act().probe().model; if (D.phase !== "inspect") return "no"; const c = D.cur(); return D.verdict(c && c.mum ? "tamim" : "mum"); })()', 'the lamb called the wrong way (a blemished lamb "tamim" / a whole one "mum")'],
  shelamim: ['(() => { const D = __T.game.h109.act().probe().model; if (D.phase !== "inspect") return "no"; return D.verdict(D.mum ? "tamim" : "mum"); })()', 'the animal called the wrong way at the inspection'],
  tlaim: ['(() => { const D = __T.game.h109.act().probe().model; const i = D.flock.findIndex((q) => !q.marked); if (i < 0) return "no"; return D.mark(i, D.flock[i].mum ? "tamim" : "mum"); })()', 'a lamb marked the wrong way (blemished as whole or the reverse)'],
  etzim: ['(() => { const D = __T.game.h109.act().probe().model; const L = D.next(); if (!L) return "no"; if (L.worm || !["teena", "egoz", "shemen"].includes(L.w)) return D.toRow(L.id, 0); return D.toSide(L.id); })()', 'a log sorted the wrong way (a wormy / unfit log into the row, or a good one aside)'],
  kiyor: ['(() => { const D = __T.game.h109.act().probe().model; if (D.phase === "lift" || D.phase === "spigot") return "no"; D.thumb("L", true); return D.place("L", 200); })()', 'the left hand let go far from its foot (200 dp)'],
};

const kh0 = (hash) => { const m = /^#b16[34]=([a-z0-9]+?)([123])$/.exec(hash); return m ? m[1] + m[2] : hash; };
const isShift = (hash) => /^#(shift16[34]|test164|chai164)/.test(hash);
const kindOfHash = (hash) => { const m = /^#b16[34]=([a-z0-9]+?)([123])$/.exec(hash); return m ? { kind: m[1], lv: +m[2] } : null; };

async function inject(pg) {
  for (const f of Object.values(FILES)) { const code = fs.readFileSync(path.join(TOOLS, f), 'utf8'); await pg.evaluate(code).catch(() => null); }
  await pg.evaluate(`(${PB157.toString()})()`).catch(() => null);
}

// what is on screen now (one evaluate)
const LOOK = () => {
  const H = window.__T && window.__T.game && window.__T.game.h109; if (!H) return { h109: false };
  let tagN = (window.__audTagN = (window.__audTagN || 0)); const tag = (b) => { if (!b.dataset.audK) b.dataset.audK = String(++window.__audTagN); return b.dataset.audK; };
  const vis = (b) => { if (!b || b.disabled) return null; const r = b.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null; const cs = getComputedStyle(b); if (cs.visibility === 'hidden' || +cs.opacity < 0.2) return null; return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; };
  const txt = (e) => (e ? (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400) : '');
  let card = null;
  for (const c of document.querySelectorAll('.h157-card, .h158-card, .h160-card')) { const bs = [...c.querySelectorAll('button')].map((b) => ({ at: vis(b), t: txt(b).slice(0, 40), k: tag(b), pe: getComputedStyle(b).pointerEvents, top: (() => { const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e === b || (e && b.contains(e)) ? 'button' : e ? e.tagName + '.' + String(e.className).slice(0, 40) : null; })() })).filter((b) => b.at); if (bs.length) { card = { cls: c.className, text: txt(c), bs }; break; } }
  let sum = null;
  for (const sel of ['.b41-sum [data-a="next"]', '.b41-dlg [data-a="pick"]', '.b41-cer [data-a="skip"]', '.b41-sum [data-a="home"]', '.b41-sum button', '.b41-dlg button', '.b41-cer button']) { const b = document.querySelector(sel); const at = vis(b); if (at) { sum = { sel, at, k: tag(b), text: txt(b.closest('.b41-sum, .b41-dlg, .b41-cer')).slice(0, 300) }; break; } }
  const wick = document.querySelector('.h157-wicket');
  let pop = null;
  for (const b of document.querySelectorAll('button')) { const t = (b.innerText || '').trim(); if (!/^[×✕xX]$/.test(t)) continue; const at = vis(b); if (!at) continue; let c = b.parentElement; for (let i = 0; i < 4 && c; i++, c = c.parentElement) { if (/מקור/.test(c.innerText || '')) { pop = { at, k: tag(b), t: '×', text: txt(c).slice(0, 200), pe: getComputedStyle(b).pointerEvents, top: null }; break; } } if (pop) break; }
  const s = H.state();
  let act = null;
  try { const a = H.act && H.act(); if (a) { const P = a.probe ? a.probe() : null, d = a.dbg ? a.dbg() : {}; act = { id: d && d.id, k: P && (P.k || (P.m && P.m.k)), lv: P && P.lv, landed: P ? P.landed : null, fin: P ? !!P.finished : null, mphase: P && P.model ? P.model.phase : null, mdone: P && P.model ? !!P.model.done : null, pts: P && P.model ? P.model.pts : null, hint: P ? P.hint : null, W: P && P.W, H: P && P.H }; } } catch (e) { act = { err: e.message }; }
  const h = window.__audHint ? window.__audHint() : null;
  const sh = H.M && H.M.st && H.M.st.shift ? H.M.st.shift : null;
  const line = document.querySelector('.h109-line:not(.off)');
  const board = [...document.querySelectorAll('[class*="h164-"], [class*="cal164"], [class*="-board"], [class*="h157-strip"], [class*="-strip"]')].filter((e) => vis(e) || e.getBoundingClientRect().width > 10).map((e) => e.className + ': ' + txt(e).slice(0, 200)).slice(0, 4);
  return { pop, tg: window.__AUD && window.__AUD.gms != null ? Math.round(window.__AUD.gms) : null, h109: true, phase: s.phase, mission: s.mission, act, card, sum, wick: !!wick, hint: h, line: line ? txt(line) : '', shift: sh ? { role: sh.role, i: sh.i, seq: (sh.seq || []).map((q) => (typeof q === 'string' ? q : q && (q.id || q.k))).slice(0, 14) } : null, board };
};

// a real tap on a DOM button; if the button is still there 1.5 s later (a real click did not reach it), the button's own click() — noted
async function press(ctx, b, why) {
  const S = ctx.S;
  await tapAt(ctx, b.at, why);
  await ctx.wait(1500);
  const still = await S.pg.evaluate((k) => { const e = document.querySelector('[data-aud-k="' + k + '"]'); return !!(e && e.isConnected && e.getBoundingClientRect().width > 0); }, b.k).catch(() => false);
  if (!still) return 'pointer';
  const f = (ctx.notes.unpressable = ctx.notes.unpressable || []);
  if (f.length < 6) f.push({ why, button: b.t, pointerEvents: b.pe, topElement: b.top, at: b.at });
  ctx.log('real tap did not press', why, b.t, b.pe, b.top);
  await S.pg.evaluate((k) => { const e = document.querySelector('[data-aud-k="' + k + '"]'); if (e) e.click(); }, b.k).catch(() => null);
  ctx.internal = true; ctx.botPress = true;
  await ctx.wait(1000);
  return 'click()';
}
async function tapAt(ctx, at, why) { ctx.log('tap', why, JSON.stringify(at)); await ctx.S.tap(at[0], at[1]); }

// ── siyur by pointer: A.left() thumb dragged up = walk; the light (right half) rests on each place; a tap reports a finding ──
async function siyurPointer(ctx) {
  const S = ctx.S, pg = S.pg;
  const q = () => pg.evaluate(() => {
    const a = __T.game.h109.act(); if (!a) return null; const A = a.probe(), M = A.model; if (!M) return null;
    const k = M.kohen(), fl = (x, z) => { const g = A.ground(x, z); return Number.isFinite(g) ? g : 0; };
    const sc = (x, z) => { const s = A.scr(x, fl(x, z), z); return [Math.round(s.x), Math.round(s.y), s.on !== false]; };
    const P = M.places.map((p) => ({ id: p.id, checked: p.checked, d: Math.hypot(p.x - k.x, p.z - k.z), at: sc(p.x, p.z) }));
    const lit = (f) => (M.aim && Math.hypot(f.x - M.aim.x, f.z - M.aim.z) <= 5) || Math.hypot(f.x - k.x, f.z - k.z) <= 4.6;
    const F = M.finds.filter((f) => !f.found && M.visible(f) && lit(f)).map((f) => ({ i: f.i, d: Math.hypot(f.x - k.x, f.z - k.z), at: sc(f.x, f.z) }));
    return { W: A.W, H: A.H, L: A.left(), s: M.s, len: M.R.len, P, F, aim: M.aim ? sc(M.aim.x, M.aim.z) : null, done: M.done, fin: A.finished, lv: A.lv, found: M.finds.filter((f) => f.found).length };
  }).catch(() => null);
  const inAim = (s, at) => at[2] && at[0] > s.W * 0.43 && at[0] < s.W - 12 && at[1] > 70 && at[1] < s.H - 140;
  const down = async (x, y) => { if (S.prof === 'phone') await S.touch('touchStart', [[x, y]]); else { await pg.mouse.move(x, y); await pg.mouse.down(); } };
  const move = async (x, y) => { if (S.prof === 'phone') await S.touch('touchMove', [[x, y]]); else await pg.mouse.move(x, y, { steps: 3 }); };
  const up = async () => { if (S.prof === 'phone') await S.touchEnd(); else await pg.mouse.up(); };
  ctx.drivenBy = 'pointer'; ctx.notes.how = 'siyur by pointer: the left thumb dragged up (walk), the right finger holds the torch\'s light still on each place (corrected once by where the light fell), a tap on a lit finding, the end button';
  let missDone = !(S.prof === 'pc' && ctx.mode === 'full'), corr = [0, 20], walks = 0, holds = 0;
  for (let g = 0; g < 400 && !ctx.dead; g++) {
    const s = await q(); if (!s || s.fin) break;
    if (s.done) { await ctx.wait(800); continue; }
    if (!missDone) {   // a report where nothing is wrong: "כאן הכל שלום" (levels 2-3: −10)
      missDone = true; const x = Math.round(s.W * 0.78), y = Math.round(s.H * 0.4);
      await S.tap(x, y); ctx.notes.badStep = 'a tap (a report) on an empty spot of the court → "כאן הכל שלום"' + (s.lv >= 2 ? ' (−10)' : ' (level 1: no points lost, so no loss event)'); ctx.log('wrong tap', x, y);
      await ctx.wait(600); await ctx.shot('wrong-step'); continue;
    }
    const f = s.F.filter((x) => inAim(s, x.at)).sort((a, b) => a.d - b.d)[0];
    if (f) { await S.tap(f.at[0] + corr[0], f.at[1] + corr[1]); ctx.log('report find', f.i); await ctx.wait(900); continue; }
    const p = s.P.filter((x) => !x.checked && x.d < 8.5 && inAim(s, x.at)).sort((a, b) => a.d - b.d)[0];
    if (p) {
      holds++; let x = p.at[0] + corr[0], y = p.at[1] + corr[1];
      await down(x, y); await ctx.wait(300);
      const s2 = await q();
      if (s2 && s2.aim) { const t = s2.P.find((z) => z.id === p.id); const dx = t.at[0] - s2.aim[0], dy = t.at[1] - s2.aim[1]; if (Math.abs(dx) + Math.abs(dy) > 6) { x += dx; y += dy; corr = [corr[0] + dx, corr[1] + dy]; await move(x, y); } }
      await ctx.wait(1300); await up();
      const s3 = await q(); ctx.log('light on', p.id, s3 && s3.P.find((z) => z.id === p.id).checked ? 'checked' : 'not yet');
      continue;
    }
    if (s.s >= s.len - 0.5) {
      const near = s.P.filter((x) => !x.checked && x.d < 8.5);
      ctx.log('route end; unchecked', s.P.filter((x) => !x.checked).map((x) => x.id).join(','));
      if (near.length && g % 4 !== 3) { await down(s.L.x, s.L.y); await move(s.L.x, s.L.y + 60); await ctx.wait(400); await up(); continue; }
      await S.tap(Math.round(s.W / 2), Math.round(s.H - 70)); ctx.log('end button'); await ctx.wait(1500); continue;
    }
    // walk on: a short pull (the farther, the faster): slower near an unchecked place
    const slow = s.P.some((x) => !x.checked && x.d < 14);
    walks++; await down(s.L.x, s.L.y); await move(s.L.x, s.L.y - (slow ? 80 : 160)); await ctx.wait(slow ? 500 : 900); await up();
  }
  ctx.notes.siyur = { walks, holds, corr };
}

async function stationPlay(ctx, kh) {
  const S = ctx.S, pg = S.pg;
  await inject(pg);
  const kind = kh.kind, F = fnOf(kind);
  ctx.notes.plan = `station page: the act "${kind}" level ${kh.lv} played to its end; ` + (kind === 'siyur' ? 'real pointer input' : F ? `steps: ${F === 'PB157' ? 'tools/audit/drivers/shiftB.cjs PB157 (test/b157-model.test.mjs moves)' : 'tools/' + FILES[F]} (the act's model called in the page)` : 'no step function');
  if (!F) { ctx.drivenBy = 'none'; ctx.notes.why = 'no step function for act ' + kind; }
  let actSeen = false, missDone = !(S.prof === 'pc' && ctx.mode === 'full' && MISS[kind]), n = 0, noStep = 0, lastPh = '', tapsAround = 0;
  for (let g = 0; g < 600 && !ctx.dead; g++) {
    if (await ctx.unmodal()) { tapsAround++; continue; }
    const s = await pg.evaluate(LOOK).catch(() => null);
    if (!s || !s.h109) { await ctx.wait(700); continue; }
    if (s.card) { const b = s.card.bs[0]; ctx.notes.cards = (ctx.notes.cards || []).concat(s.card.text.slice(0, 200)).slice(-6); await press(ctx, b, 'card ' + b.t); tapsAround++; continue; }
    if (actSeen && (s.sum || s.phase !== 'act' || (s.act && s.act.fin))) {
      ctx.notes.actEnd = { phase: s.phase, sum: s.sum && s.sum.text, fin: s.act && s.act.fin, pts: s.act && s.act.pts };
      ctx.log('act over', JSON.stringify(ctx.notes.actEnd).slice(0, 250));
      await ctx.wait(3500); if (s.sum) { ctx.notes.summary = s.sum.text; } break;
    }
    if (s.phase === 'walk' && s.mission) { ctx.internal = true; await pg.evaluate(() => window.__T.game.h109.goTo()).catch(() => null); ctx.log('goTo', s.mission); await ctx.wait(2500); continue; }
    if (s.phase === 'act' && s.act && !s.act.err && s.act.landed === false && !actSeen) { await ctx.wait(700); continue; }
    if (s.phase === 'act' && s.act && !s.act.err) {
      if (!actSeen) { actSeen = true; ctx.notes.act = { id: s.act.id, k: s.act.k, lv: s.act.lv, hint: s.act.hint }; ctx.log('act', JSON.stringify(s.act).slice(0, 250)); await ctx.wait(1500); }
      if (s.pop && !ctx.popClosed && (n >= 1 || kind === 'siyur')) { ctx.popClosed = true; ctx.notes.factPopup = { text: s.pop.text, open: 'over the act when it began; closed by the driver with its ×', how: await press(ctx, s.pop, 'fact popup ×') }; continue; }
      if (kind === 'siyur') { await siyurPointer(ctx); await ctx.wait(1500); continue; }
      if (!F) { await ctx.wait(1500); continue; }
      if (!missDone) {
        missDone = true;
        const r = await pg.evaluate(MISS[kind][0]).catch((e) => 'err ' + e.message);
        ctx.internal = true; ctx.notes.badStep = MISS[kind][1] + ' (a model call; it returned ' + JSON.stringify(r) + ')'; ctx.log('miss', JSON.stringify(r));
        await ctx.wait(900); if (!ctx.done.miss) await ctx.shot('wrong-step'); continue;
      }
      if (s.act.mphase !== lastPh) { lastPh = s.act.mphase; ctx.log('phase', lastPh, 'pts', s.act.pts); }
      const r = await pg.evaluate(([F, kind]) => { try { const a = window.__T.game.h109.act(); const fn = window['__' + F + 'STEP']; if (!fn) return 'nostep'; return F === 'PB157' ? fn(a, kind) : fn(a, a.bot && a.bot()); } catch (e) { return 'err ' + e.message; } }, [F, kind]).catch((e) => 'err ' + e.message);
      ctx.internal = true; n++;
      if (r !== 'ok' && r !== 'wait') ctx.log('step', r);
      if (r === 'end' || r === 'nostep' || r === 'nomodel') { noStep++; if (noStep === 6 && !s.act.fin) { ctx.notes.stepStuck = `the step function answers "${r}" while the act is not finished (phase ${s.act.mphase}): not driven further`; } }
      if (/^err/.test(r)) ctx.notes.stepErr = String(r).slice(0, 200);
      await ctx.wait(900); continue;
    }
    if (!actSeen && s.hint && s.hint.at && s.phase !== 'act') { await tapAt(ctx, s.hint.at, 'hint ' + s.hint.src); tapsAround++; await ctx.wait(1500); continue; }
    await ctx.wait(700);
  }
  if (kind !== 'siyur') ctx.drivenBy = F ? (tapsAround ? 'pointer+bot' : 'bot') : (tapsAround ? 'pointer' : 'none');
  ctx.notes.steps = n;
}

// ── a whole shift: ~120 s ──
async function shiftPlay(ctx) {
  const S = ctx.S, pg = S.pg, hash = ctx.hash;
  await inject(pg);
  const day = (/#yom164=([a-z]+)/.exec(hash) || [])[1] || null;
  ctx.notes.plan = 'whole shift: ~120 s from the opening: the wicket / hint taps and cards by real input, the walk by the director\'s goTo, the first station\'s first steps, then each station finished by its step function so that the transitions show; stills at each station\'s landing and at fixed times' + (day ? '; forced day: ' + day : '');
  const T0 = Date.now(), END = ctx.mode === 'full' ? 118000 : 30000, n0 = S.stills.length;
  // the game's time: the harness's game clock (__AUD.gms, v2), else wall time less the stills (the world is paused while one is drawn)
  let tg0 = null, tgNow = null;
  const gameT = () => (tg0 != null && tgNow != null ? tgNow - tg0 : Date.now() - T0 - S.stills.slice(n0).reduce((a, q) => a + (q.shotMs || 0), 0));
  const lines = [], cards = [], boards = [], stations = [];
  const add = (L, t) => { if (t && !L.includes(t) && L.length < 30) L.push(t); };
  const fixed = [60000, 100000].map((t) => ({ t, done: false }));
  let curAct = null, actT = 0, n = 0, taps = 0, walkShot = false, firstSteps = 0, actStills = 0;
  ctx.drivenBy = 'pointer+bot';
  const notes = () => { ctx.notes.stations = stations; ctx.notes.lines = lines; ctx.notes.cards = cards; ctx.notes.boards = boards; ctx.notes.taps = taps; ctx.notes.steps = n; ctx.notes.day = day; ctx.notes.gameMs = gameT(); };
  try {
  while (!ctx.dead && gameT() < END) {
    if (await ctx.unmodal()) { taps++; continue; }
    const s = await pg.evaluate(LOOK).catch(() => null);
    if (!s || !s.h109) { await ctx.wait(700); continue; }
    if (s.tg != null) { if (tg0 == null) tg0 = s.tg; tgNow = s.tg; }
    notes();
    add(lines, s.line); for (const b of s.board || []) add(boards, b);
    const el = gameT();
    const fx = fixed.find((q) => !q.done && el >= q.t); if (fx && ctx.mode === 'full') { fx.done = true; await ctx.still('play', 'shift-' + Math.round(fx.t / 1000) + 's', { state: `${s.phase} ${s.mission || ''} ${s.act ? s.act.id || s.act.k || '' : ''}`.trim() }); continue; }
    if (s.card) { add(cards, s.card.text.slice(0, 300)); const b = s.card.bs[0]; if (ctx.mode === 'full' && cards.length <= 1) await ctx.still('play', 'shift-card', { card: s.card.text.slice(0, 120) }); await press(ctx, b, 'card ' + b.t); taps++; continue; }
    if (s.sum) { add(cards, 'SUMMARY: ' + s.sum.text); await press(ctx, { at: s.sum.at, k: s.sum.k, t: s.sum.sel }, 'summary'); taps++; continue; }
    if (s.phase === 'walk' && s.mission) {
      if (!walkShot && ctx.mode === 'full') { walkShot = true; await ctx.wait(1500); await ctx.still('play', 'shift-walk-1', { to: s.mission }); }
      ctx.internal = true; await pg.evaluate(() => window.__T.game.h109.goTo()).catch(() => null); ctx.log('goTo', s.mission); await ctx.wait(2500); continue;
    }
    if (s.phase === 'act' && s.act && !s.act.err) {
      const key = (s.act.id || s.act.k || s.mission) + '';
      if (key !== curAct) {
        curAct = key; actT = Date.now(); stations.push({ act: key, mission: s.mission, atS: Math.round(el / 1000), hint: s.act.hint });
        ctx.log('station', key);
        await pg.evaluate(() => { for (const k of Object.keys(window)) if (/^__P\w*(N|S|SUB|D|M|O)$/.test(k)) try { delete window[k]; } catch (e) { window[k] = undefined; } }).catch(() => null);
        if (ctx.mode === 'full' && actStills < 2) { actStills++; await ctx.wait(1500); await ctx.still('play', 'shift-station-' + stations.length, { act: key }); }
      }
      if (s.pop && !ctx.popClosed && actStills >= 1) { ctx.popClosed = true; ctx.notes.factPopup = { text: s.pop.text, open: 'over the first station; closed by the driver with its ×', how: await press(ctx, s.pop, 'fact popup ×') }; continue; }
      const kind = String(key).replace(/[123]$/, ''), F = fnOf(kind) || fnOf(String(s.mission || '').replace(/[123]$/, ''));
      // the first station: a few real-paced steps first (its first feedback); later stations: chunks fast
      if (stations.length === 1 && firstSteps < 3) firstSteps++;
      let r = 'nostep';
      if (F) r = await pg.evaluate(([F, kind]) => { try { const a = window.__T.game.h109.act(); const fn = window['__' + F + 'STEP']; if (!fn) return 'nostep'; return F === 'PB157' ? fn(a, kind) : fn(a, a.bot && a.bot()); } catch (e) { return 'err ' + e.message; } }, [F, kind]).catch((e) => 'err ' + e.message);
      ctx.internal = true; n++;
      if (r !== 'ok' && r !== 'wait') ctx.log('step', key, r);
      if ((r === 'end' || r === 'nostep' || r === 'nomodel' || /^err/.test(r)) && !s.act.fin && Date.now() - actT > 15000) {
        // no step function can finish this station: the director's own end (what tools/p157-shift.cjs did), noted
        await pg.evaluate(() => window.__T.game.h109._end({ stars: 3, q: 1, perfect: false })).catch(() => null);
        stations[stations.length - 1].endedBy = '_end (no step function: ' + r + ')'; ctx.log('_end', key, r); await ctx.wait(2000); continue;
      }
      await ctx.wait(stations.length === 1 && firstSteps < 3 ? 1500 : 700); continue;
    }
    if (s.hint && s.hint.at && s.phase !== 'act') { await tapAt(ctx, s.hint.at, 'hint ' + s.hint.src); taps++; await ctx.wait(1500); continue; }
    if (s.wick && s.phase !== 'act') { /* the wicket without a ring yet */ }
    await ctx.wait(800);
  }
  } finally {
    notes();
    const fin = await pg.evaluate(LOOK).catch(() => null);
    if (fin) { ctx.notes.shift = fin.shift; ctx.notes.lastState = `${fin.phase} ${fin.mission || ''}`; }
  }
}

// to the act: the role card pressed, the walk by goTo; returns the LOOK once the act has landed (or null)
async function toAct(ctx, maxMs = 30000) {
  const pg = ctx.S.pg, t = Date.now();
  while (!ctx.dead && Date.now() - t < maxMs) {
    if (await ctx.unmodal()) continue;
    const s = await pg.evaluate(LOOK).catch(() => null);
    if (!s || !s.h109) { await ctx.wait(600); continue; }
    if (s.card) { await press(ctx, s.card.bs[0], 'card ' + s.card.bs[0].t); continue; }
    if (s.phase === 'walk' && s.mission) { ctx.internal = true; await pg.evaluate(() => window.__T.game.h109.goTo()).catch(() => null); await ctx.wait(2500); continue; }
    if (s.phase === 'act' && s.act && !s.act.err && s.act.landed !== false && !s.act.fin) return s;
    if (s.hint && s.hint.at && s.phase !== 'act') { await tapAt(ctx, s.hint.at, 'hint'); await ctx.wait(1500); continue; }
    await ctx.wait(700);
  }
  return null;
}

module.exports = {
  name: 'shiftB',
  // v2 edge pass (phone): the act's own clear mistake where it has one (MISS), else a report on an empty spot (siyur)
  async miss(ctx) {
    const kh = kindOfHash(ctx.hash);
    if (!kh || isShift(ctx.hash)) { ctx.notes.miss = 'whole-shift row: no driver-specific wrong step'; return; }
    const s = await toAct(ctx); if (!s) { ctx.notes.miss = 'the act did not land within 30 s'; return; }
    if (kh.kind === 'siyur') { const x = Math.round(ctx.S.W * 0.78), y = Math.round(ctx.S.H * 0.4); await ctx.S.tap(x, y); ctx.drivenBy = 'pointer'; ctx.notes.miss = 'siyur: a real tap (a report) on an empty spot of the court → "כאן הכל שלום"' + (kh.lv >= 2 ? ' (−10)' : ' (level 1 costs nothing)'); await ctx.wait(2500); return; }
    if (!MISS[kh.kind]) { ctx.notes.miss = 'no driver-specific wrong step for act ' + kh.kind + ' (generic ladder follows)'; return; }
    await inject(ctx.S.pg);
    const r = await ctx.S.pg.evaluate(MISS[kh.kind][0]).catch((e) => 'err ' + e.message);
    ctx.internal = true; ctx.drivenBy = 'bot';
    ctx.notes.miss = MISS[kh.kind][1] + ' (a model call in the page, returned ' + JSON.stringify(r) + ')';
    await ctx.wait(2500);
  },
  // v2 exploit: taps spammed over the act's screen without aiming (both control corners, the middle, a grid), ~20 s
  async exploit(ctx) {
    if (isShift(ctx.hash)) { ctx.notes.exploit = 'whole-shift row: none of its own'; return; }
    const s = await toAct(ctx, 20000); if (!s) { ctx.notes.exploit = 'the act did not land within 20 s'; return; }
    const W = ctx.S.W, H = ctx.S.H;
    const pts = [[104, H - 104], [W - 104, H - 104], [W / 2, H / 2], [W / 2, H - 70]];
    for (let i = 0; i < 12; i++) pts.push([W * (0.15 + 0.7 * ((i * 5) % 12) / 11), H * (0.2 + 0.6 * ((i * 7) % 12) / 11)]);
    const t = Date.now(); let n = 0;
    while (!ctx.dead && Date.now() - t < 20000) { const [x, y] = pts[n % pts.length]; await ctx.S.tap(Math.round(x), Math.round(y)); n++; if (n % 8 === 0) await ctx.wait(300); }
    ctx.drivenBy = 'pointer';
    const e = await ctx.S.pg.evaluate(LOOK).catch(() => null);
    ctx.notes.exploit = `${n} taps without aim in 20 s over the act "${kh0(ctx.hash)}": both control corners, the middle, the end-button spot and a 12-point grid; after: phase ${e && e.phase}, act finished ${e && e.act && e.act.fin}, model pts ${e && e.act && e.act.pts}`;
  },
  match(row, section) { return SECTIONS.has(section.id); },
  async play(ctx) {
    const hash = ctx.hash;
    if (isShift(hash)) return shiftPlay(ctx);
    const kh = kindOfHash(hash) || (/^#b163=([a-z]+?)([123])$/.exec(hash) ? { kind: /^#b163=([a-z]+?)([123])$/.exec(hash)[1], lv: +/([123])$/.exec(hash)[1] } : null);
    if (!kh) { ctx.drivenBy = 'none'; ctx.notes.why = 'shiftB: unknown hash ' + hash; return; }
    return stationPlay(ctx, kh);
  },
};
