// audit harness: the step runner for tools/h109bot.js (window.__BOT.next() returns one step at a time) — a port of the steps of
// tools/probe109.cjs. Every gesture is a real input: CDP touch on the phone; on the pc the first finger is the left mouse button
// (as probe109's MOUSE=1), a second finger the right button.
module.exports = function stepRunner(ctx) {
  const S = ctx.S, pg = S.pg, cdp = S.cdp, MOUSE = S.prof === 'pc';
  let mdown = false;
  const send = async (o) => {
    if (!MOUSE) return cdp.send('Input.dispatchTouchEvent', o);
    const p = o.touchPoints && o.touchPoints[0];
    if (o.type === 'touchStart' && p && !mdown) { await pg.mouse.move(p.x, p.y); await pg.mouse.down(); mdown = true; }
    else if (o.type === 'touchMove' && p && mdown) await pg.mouse.move(p.x, p.y);
    else if (o.type === 'touchEnd' && mdown) { await pg.mouse.up(); mdown = false; FGM.left = false; }
  };
  const touch = (type, pts) => send({ type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: 7 + i, radiusX: 6, radiusY: 6, force: 1 })) });
  const end = () => send({ type: 'touchEnd', touchPoints: [] }).catch(() => null);
  const W = (ms) => ctx.wait(ms);
  const E = (js) => pg.evaluate(js);
  const FG = [null, null], FGM = { left: false, right: false };
  async function fingersSet(want) {
    const W2 = [0, 1].map((i) => (want && Array.isArray(want[i]) ? [Math.round(want[i][0]), Math.round(want[i][1])] : null));
    if (MOUSE) {
      const [a, b] = W2;
      if (!b && FGM.right) { await pg.mouse.up({ button: 'right' }); FGM.right = false; }
      if (a) { if (!FGM.left) { await pg.mouse.move(a[0], a[1]); await pg.mouse.down({ button: 'left' }); FGM.left = true; } else if (!b) await pg.mouse.move(a[0], a[1]); }
      else if (FGM.left) { await pg.mouse.up({ button: 'left' }); FGM.left = false; }
      if (b && !FGM.right) { await pg.mouse.move(b[0], b[1]); await pg.mouse.down({ button: 'right' }); FGM.right = true; } else if (b) await pg.mouse.move(b[0], b[1]);
      FG[0] = a; FG[1] = b; return;
    }
    const pts = (L) => L.map((p, i) => (p ? { x: p[0], y: p[1], id: 20 + i, radiusX: 6, radiusY: 6, force: 1 } : null)).filter(Boolean);
    const now = W2.filter(Boolean).length, newOne = W2.some((p, i) => p && !FG[i]), gone = FG.some((p, i) => p && !W2[i]);
    if (gone) { const keep = W2.map((p, i) => (p && FG[i] ? FG[i] : null)), off = FG.map((p, i) => (p && !W2[i] ? p : null)); const q = (o) => cdp.send('Input.dispatchTouchEvent', o).catch(() => null); if (keep.some(Boolean)) await q({ type: 'touchEnd', touchPoints: pts(off) }); else await q({ type: 'touchEnd', touchPoints: [] }); }
    if (now) await cdp.send('Input.dispatchTouchEvent', { type: newOne ? 'touchStart' : 'touchMove', touchPoints: pts(W2) }).catch(async () => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(W2) }).catch(() => null); });
    FG[0] = W2[0]; FG[1] = W2[1];
  }
  const interp = (P, k, i) => { const f = (i / k) * (P.length - 1), j = Math.min(P.length - 2, Math.floor(f)), u = f - j; return [P[j][0] + (P[j + 1][0] - P[j][0]) * u, P[j][1] + (P[j + 1][1] - P[j][1]) * u]; };
  async function run(s) {
    if (!s || ctx.dead) return;
    if (s.wait) await W(s.wait);
    if (s.eval) { ctx.internal = true; await E(s.eval).catch(() => null); }
    if (s.until) { const t = Date.now(); while (Date.now() - t < (s.max || 60000)) { if (await E(s.until).catch(() => false)) break; await W(300); } }
    if (s.tap) { await touch('touchStart', [s.tap]); await S.sleep(70); await end(); }
    if (s.hold) { const [x, y, ms] = s.hold; await touch('touchStart', [[x, y]]); await W(ms); await end(); }
    if (s.tapAt) { const v = await E(s.tapAt).catch(() => null); if (v) { await touch('touchStart', [v]); await S.sleep(50); await end(); } }
    if (s.dragAt) { const v = await E(s.dragAt).catch(() => null); if (v) await run({ drag: v }); }
    if (s.tapWhen) { const [x, y, cond, max = 8000] = s.tapWhen; const t = Date.now(); let ok = false; while (Date.now() - t < max) { if (await E(cond).catch(() => false)) { ok = true; break; } await S.sleep(8); } if (ok) { await touch('touchStart', [[x, y]]); await S.sleep(40); await end(); } }
    if (s.holdShotAt) { const [js, ms, name] = s.holdShotAt; const v = await E(js).catch(() => null); if (v) await run({ holdShot: [v[0], v[1], ms, name] }); }
    if (s.holdShot) { const [x, y, ms, name] = s.holdShot; await touch('touchStart', [[x, y]]); await W(ms); await ctx.shot(name); await end(); }
    if (s.holdUntil) { const [x, y, cond, max = 20000] = s.holdUntil; await touch('touchStart', [[x, y]]); const t = Date.now(); while (Date.now() - t < max) { if (await E(cond).catch(() => false)) break; await S.sleep(25); } await end(); }
    if (s.mouseDragAt) { const v = await E(s.mouseDragAt).catch(() => null); if (v) await run({ mouseDrag: v }); }
    if (s.mouseDrag) { const [x0, y0, x1, y1, ms = 300, bt = 'left'] = s.mouseDrag; await S.drag(x0, y0, x1, y1, ms, bt); }
    if (s.drag) { const [x0, y0, x1, y1, ms = 400] = s.drag; const k = Math.max(4, Math.round(ms / 40)); await touch('touchStart', [[x0, y0]]); for (let i = 1; i <= k; i++) { await S.sleep(ms / k); await touch('touchMove', [[x0 + ((x1 - x0) * i) / k, y0 + ((y1 - y0) * i) / k]]); } await end(); }
    if (s.shot) await ctx.shot(s.shot);
    if (s.path) {
      const P = s.path, ms = s.ms || 600, k = Math.max(P.length - 1, Math.round(ms / 40));
      await touch('touchStart', [P[0]]);
      for (let i = 1; i <= k; i++) { await S.sleep(ms / k); await touch('touchMove', [interp(P, k, i)]); }
      if (s.pathUntil) { const t1 = Date.now(); while (Date.now() - t1 < (s.pathMax || 20000) && !ctx.dead && !(await E(s.pathUntil).catch(() => true))) for (let i = 1; i <= k; i++) { await S.sleep(ms / k); await touch('touchMove', [interp(P, k, i)]); } }
      if (s.keep) { const t = Date.now(); while (Date.now() - t < s.keep) { if (s.release && await E(s.release).catch(() => false)) break; await S.sleep(20); } }
      if (s.after) { const A = [P[P.length - 1], ...s.after], m2 = s.afterMs || 400, k2 = Math.max(4, Math.round(m2 / 40)); for (let i = 1; i <= k2; i++) { await S.sleep(m2 / k2); await touch('touchMove', [interp(A, k2, i)]); } }
      await S.sleep(60); await end();
    }
    if (s.seq) {
      let n0 = 0; const ms = s.ms || 50, t0 = Date.now();
      for (let fi = 0; fi < s.seq.length && !ctx.dead; fi++) {
        const fr = s.seq[fi]; const pts = [];
        for (const q of fr || []) { if (typeof q === 'string') { const v = await E(q).catch(() => null); if (v) pts.push(v); } else pts.push(q); }
        if (fi === s.seq.length - 1 && s.seqUntil && Date.now() - t0 < (s.seqMax || 20000) && !(await E(s.seqUntil).catch(() => true))) fi = (s.seqLoop || 1) - 1;
        if (!pts.length) { if (n0) await end(); }
        else if (MOUSE) await touch(n0 ? 'touchMove' : 'touchStart', pts.slice(0, 1));
        else if (pts.length < n0) await touch('touchMove', pts);
        else await touch(pts.length > n0 ? 'touchStart' : 'touchMove', pts);
        n0 = pts.length; await S.sleep(ms);
        if (s.seqShot && fi === s.seqShot[0] && !s.seqShotDone) { s.seqShotDone = 1; await ctx.shot(s.seqShot[1]); }
      }
      if (n0) await end();
    }
    if (s.fingers || s.fingersOff) await fingersSet(s.fingersOff ? [null, null] : s.fingers);
    if (s.fingers && s.tap1 && s.fingers[1]) { await S.sleep(40); await fingersSet([s.fingers[0], null]); }
    if (s.when) { const t = Date.now(); while (Date.now() - t < (s.max || 4000)) { if (await E(s.when).catch(() => false)) break; await S.sleep(8); } if (s.then) await run(s.then); }
  }
  async function release() { if (FG[0] || FG[1] || FGM.left || FGM.right) await fingersSet([null, null]).catch(() => null); if (mdown) await end(); }
  return { run, release };
};
