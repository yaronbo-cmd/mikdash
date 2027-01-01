// The study house (items.json section `midrash`): the hub (#stage=1#midrash) as a DOM screen; the 12 knowledge groups (#shemot-G-1,
// #shearim-7-1, and their other games as the row's other links: mapa / shearim / midot / seder); the tools (bodek, tik, tsofe, eifo).
// A group row: level 1 entered by its link, questions answered by real taps — one right answer (still at its feedback), one wrong
// answer (still at its feedback: does it teach?), a still of each new question type in the first ~8 questions, the proof card
// ("מה למדנו") and the level's summary. WHICH card is right is read from the game's robot hook (__M147W_SHEMOT / _SHEARIM / _MIDOT …);
// the press itself is a real tap / click. notes.questionTypes: the types met in the first 8 questions and how many were the same.
const D = require('./_c/dom.cjs');
const X = require('./_c/explore.cjs');

const ev = (S, fn, a) => S.pg.evaluate(fn, a).catch((e) => ({ err: e.message }));

// in-page: what the study screen shows now, and the right / a wrong move for it
const LOOK = () => {
  const vis = window.__CD.vis;
  const scr = [...document.querySelectorAll('.mg-scr')].find(vis) || null;
  const proof = [...document.querySelectorAll('.mg-proof')].find(vis) || null;
  const sum = [...document.querySelectorAll('.b41-sum, .b41-sumL')].find(vis) || null;
  const main = scr && scr.querySelector('.mg-main');
  const first = main && main.firstElementChild;
  const type = !scr ? null : scr.querySelector('.ms-board') ? 'match-pairs (shemot)' : scr.querySelector('.mz-row') ? 'triples-to-gates (shearim)' : scr.querySelector('.md-add, .md-go') ? 'build-the-number (midot)' : scr.querySelector('.mm-r, svg') ? 'map-pick (mapa)' : scr.querySelector('.mq-gap') ? 'order-the-steps (seder)' : first ? 'other:' + String(first.className).slice(0, 30) : 'empty';
  const q = scr && scr.querySelector('.mg-q:not([hidden])');
  const msg = scr && scr.querySelector('.mg-msg:not([hidden])');
  return { scr: !!scr, proof: !!proof, sum: !!sum, type, q: q ? q.innerText.replace(/\s+/g, ' ').trim().slice(0, 140) : null, msg: msg ? { cls: msg.className, t: msg.innerText.replace(/\s+/g, ' ').trim().slice(0, 140) } : null, dots: scr ? [...scr.querySelectorAll('.mg-prog i')].map((i) => i.className || '-').join(',') : null };
};
const pt = (e) => { const p = window.__CD.hitPt(e); return [p.x, p.y]; };

// one question's move: returns a list of points to tap (in order) and what it is
const MOVE = ([mode, k]) => {
  const vis = window.__CD.vis; const pt = (e) => { const p = window.__CD.hitPt(e); return [p.x, p.y]; };
  const scr = [...document.querySelectorAll('.mg-scr')].find(vis); if (!scr) return null;
  // shemot: a question card and its answer card
  if (scr.querySelector('.ms-board')) {
    const qs = [...scr.querySelectorAll('.ms-c.q')].filter((b) => vis(b) && !b.classList.contains('ok') && !b.classList.contains('gone'));
    const as = [...scr.querySelectorAll('.ms-c.a')].filter((b) => vis(b) && !b.classList.contains('ok') && !b.classList.contains('gone'));
    const qc = qs[0]; if (!qc || !qc._q) return { wait: 1 };
    const right = qc._q.a[qc._q.ok];
    const ac = mode === 'bad' ? as.find((a) => a.dataset.text !== right) : as.find((a) => a.dataset.text === right);
    if (!ac) return { wait: 1 };
    return { taps: [pt(qc), pt(ac)], what: `pair "${qc.dataset.text.slice(0, 40)}" ↔ "${ac.dataset.text.slice(0, 30)}"`, key: 'q:' + qc.dataset.q };
  }
  // shearim: each card of the triple to its gate, then submit
  if (scr.querySelector('.mz-row')) {
    const H = window.__M147W_SHEARIM; const cols = [...scr.querySelectorAll('.mz-col')].filter(vis);
    const taps = []; let i = 0;
    for (const c of cols) {
      const gates = H && H.gates && H.gates.get ? H.gates.get(c.dataset.q) : null;
      let k = gates ? gates.findIndex((g) => g.ok) : 0; if (mode === 'bad' && i === 0) k = gates ? gates.findIndex((g) => !g.ok) : 1;
      const b = c.querySelectorAll('.mz-gate')[Math.max(0, k)]; if (b && !b.classList.contains('in') && !c.classList.contains('lock')) taps.push(pt(b)); i++;
    }
    const go = scr.querySelector('.mz-go'); if (go) taps.push(pt(go));
    return { taps, what: (mode === 'bad' ? 'one card to a wrong gate, ' : 'every card to its gate, ') + 'submit', key: 'tri:' + cols.map((c) => c.dataset.q).join(',') };
  }
  // midot: + blocks up to the number, then "בנו"
  if (scr.querySelector('.md-go')) {
    const H = window.__M147W_MIDOT; if (!H) return { wait: 1 };
    const need = H.target(H.qs[H.qi]) + (mode === 'bad' ? 1 : 0); let v = H.val; const taps = [];
    if (v > need) { const clr = scr.querySelector('.md-clr'); if (clr) taps.push(pt(clr)); v = 0; }
    for (const u of [100, 10, 1]) { const b = scr.querySelector('.md-add.md-b' + u); while (b && v + u <= need && taps.length < 40) { taps.push(pt(b)); v += u; } }
    taps.push(pt(scr.querySelector('.md-go')));
    return { taps, what: `build ${need}` + (mode === 'bad' ? ' (one too many)' : ''), key: 'mid:' + H.qi };
  }
  // anything else (mapa / seder / tools): a visible option in the main area, at random
  const opts = [...scr.querySelectorAll('.mg-main button, .mg-main [data-k], .mg-main .mm-r')].filter((b) => vis(b) && !/book|mg-x/.test(b.className));
  if (!opts.length) return { wait: 1 };
  const b = opts[Math.floor(Math.random() * opts.length)];
  return { taps: [pt(b)], what: 'an option: ' + (b.innerText || b.getAttribute('aria-label') || b.className).replace(/\s+/g, ' ').slice(0, 40), key: 'opt:' + document.querySelector('.mg-q') && document.querySelector('.mg-q').innerText.slice(0, 30), generic: true };
};

async function study(ctx, opts = {}) {
  const S = ctx.S;
  ctx.notes.plan = 'level 1 by its link; right / wrong answers by real taps at the cards the game\'s robot hook names; a still per new question type; the proof card; the summary; back to the hub';
  // the study screen must open (the hash plays it)
  let L = null; const t = Date.now();
  while (Date.now() - t < 30000) { await D.inject(S); L = await ev(S, LOOK); if (L && (L.scr || L.sum)) break; await ctx.unmodal(); await ctx.wait(600); }
  if (!L || !L.scr) { ctx.notes.why = 'no study screen (.mg-scr) in 30 s'; await ctx.still('play', 'no-screen'); return; }
  const types = []; const typeShot = new Set(); let nQ = 0, lastQ = null, rightDone = false, wrongDone = false, moves = 0;
  ctx.notes.questionTypes = types;
  while (!ctx.dead) {
    L = await ev(S, LOOK); if (!L || L.err) { await ctx.wait(400); continue; }
    if (L.proof) { await ctx.wait(700); await ctx.shot('proof'); const b = await D.tapMatch(S, /mg-pgo|המשך/, '.mg-proof'); ctx.log('proof', !!b); await ctx.wait(1200); continue; }
    if (L.sum) {
      if (!ctx.done.end) { await ctx.wait(1000); ctx.done.end = 1; ctx.ended = true; await ctx.still('play', 'end', { event: 'the level summary' }); }
      let h = null;
      for (let i = 0; i < 8 && !h; i++) { const sk = await D.tapMatch(S, /data-a=skip|דלג/, null); if (sk) { await ctx.wait(900); continue; } h = await D.tapMatch(S, /data-a=home|לבית המדרש/, null); if (!h) await ctx.wait(700); }
      ctx.log('summary → home', !!h); await ctx.wait(1500);
      break;
    }
    if (!L.scr) { await ctx.wait(500); continue; }
    const m = await ev(S, MOVE, [opts.miss || (!wrongDone && rightDone) ? 'bad' : 'good', nQ]);
    if (!m || m.err || m.wait) { await ctx.wait(500); continue; }
    // a new question: its type
    if (m.key !== lastQ) { lastQ = m.key; nQ++; if (nQ <= 8) types.push(L.type); if (!typeShot.has(L.type) && typeShot.size < 4) { typeShot.add(L.type); if (typeShot.size > 1) await ctx.shot('type-' + L.type.split(' ')[0]); } }
    const bad = !!opts.miss || (!wrongDone && rightDone);
    for (const [x, y] of m.taps) { await S.tap(x, y); await ctx.wait(260); }
    ctx.drivenBy = 'pointer'; moves++;
    if (moves < 30) ctx.log(bad ? 'WRONG' : 'right', m.what);
    if (opts.miss) { await ctx.wait(700); const L3 = await ev(S, LOOK); ctx.notes.miss = 'a wrong answer on purpose: ' + m.what + (L3 && L3.msg ? ' · msg: ' + L3.msg.t : ''); await ctx.wait(2000); return; }
    await ctx.wait(450);
    const L2 = await ev(S, LOOK);
    if (!m.generic) {
      if (!bad && !rightDone) { rightDone = true; ctx.done.hit = 1; await ctx.still('play', 'hit', { event: 'right: ' + m.what + (L2 && L2.msg ? ' · msg: ' + L2.msg.t : '') }); }
      else if (bad) { wrongDone = true; ctx.done.miss = 1; ctx.notes.wrongFeedback = L2 && L2.msg; await ctx.still('play', 'miss', { event: 'wrong on purpose: ' + m.what + (L2 && L2.msg ? ' · msg: ' + L2.msg.t : ' · no message line') }); }
    } else if (!ctx.done.hit) { ctx.done.hit = 1; await ctx.still('play', 'hit', { event: 'a tap: ' + m.what + (L2 && L2.msg ? ' · msg: ' + L2.msg.t : '') }); }
    await ctx.wait(300);
  }
  const cnt = {}; for (const x of types) cnt[x] = (cnt[x] || 0) + 1;
  ctx.notes.questionTypesSummary = { seen: Object.keys(cnt), first8: types.length, sameAsMost: Math.max(0, ...Object.values(cnt)), counts: cnt };
}

// a tool (bodek / tik / tsofe / eifo): its own screens; buttons pressed as a child would, stills along the way
async function tool(ctx) {
  const S = ctx.S; ctx.notes.plan = 'a tool screen: the options pressed by tap (no answer key used), the screens it leads to, stills on the way';
  const ok = await X.waitScreen(ctx, { ms: 30000 }); if (!ok) { ctx.notes.why = 'no screen'; return; }
  await ctx.wait(1200);
  const m0 = await X.measure(ctx); ctx.notes.open = X.strip(m0);
  let n = 0; const seen = [];
  while (!ctx.dead && n < 14) {
    const L = await D.list(S); const arr = Array.isArray(L) ? L.filter((b) => !b.disabled && !D.CLOSE_RE.test([b.text, b.data, b.cls].join(' ')) && !/book|📖/.test(b.cls + b.text)) : [];
    if (!arr.length) { await ctx.wait(700); n++; continue; }
    const go = arr.find((b) => /המשך|התחל|הבנתי|go|cta|pgo|start/.test(b.text + ' ' + b.cls));
    const b = go || arr[Math.floor(Math.random() * arr.length)];
    const s0 = await D.sig(S); await D.press(S, b); ctx.drivenBy = 'pointer'; n++; await ctx.wait(1100); const s1 = await D.sig(S);
    seen.push(D.short(b));
    if (n === 2 && !ctx.done.hit) { ctx.done.hit = 1; await ctx.still('play', 'hit', { event: D.short(b) + ' → ' + X.diff(s0, s1).slice(0, 100) }); }
    if (n === 6) await ctx.shot('n6');
    const sum = await ev(S, () => !!document.querySelector('.b41-sum, .b41-sumL'));
    if (sum === true) { ctx.done.end = 1; ctx.ended = true; await ctx.still('play', 'end', { event: 'summary' }); await D.tapMatch(S, /data-a=home/); await ctx.wait(1200); break; }
  }
  ctx.notes.pressed = seen.slice(0, 20);
}

module.exports = {
  name: 'midrash',
  match(row, section) { return section.id === 'midrash'; },
  async play(ctx) {
    const S = ctx.S; await D.inject(S);
    const h = ctx.hash;
    if (/#midrash$/.test(h)) {
      return X.explore(ctx, { plan: 'the hub by tap: open, a game / group card (where it leads), a tab, a scroll, leave', prefer: /m147|card|group|קבוצה|רמה|play|שחק/ });
    }
    if (/#(shemot|mapa|seder|shearim|midot)-\d+-\d/.test(h)) return study(ctx);
    return tool(ctx);
  },
  async miss(ctx) {
    await D.inject(ctx.S);
    if (/#(shemot|mapa|seder|shearim|midot)-\d+-\d/.test(ctx.hash)) return study(ctx, { miss: true });
    ctx.notes.miss = 'no wrong move of its own for this screen';
  },
};
