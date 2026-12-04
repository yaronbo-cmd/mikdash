// ── u143 ── the integration robot's players for the wave-2 games inside the built page, with real mouse events (shared by the phases):
//   kela(o, tag, { waste })   — the "new" cards answered; `waste` throws first that hit nothing (a short pull), then the bot's throws
//                                (no noise) dragged from a press point off the buttons; an ability tap in the air at the plan's point
//   migdal(o, tag, { waste }) — `waste` stones first dropped off the platform, then the look-ahead bot's places: taps on the field to
//                                turn, a drag to move, "הנח" to drop, "חיזוק" when the bot asks
//   hooks(o) — records sfx names, haptic calls and whether the game root was empty when the hall removed it
module.exports = {
  async hooks(o) {
    await o.pg.evaluate(() => {
      if (window.__H143) return;
      const H = window.__H143 = { sfx: [], hap: 0, roots: [] };
      try { const s = window.__T.game.sfx; if (s && s.play) { const p = s.play.bind(s); s.play = (n, x) => { H.sfx.push(n); return p(n, x); }; } } catch (e) { /* */ }
      try { const v = navigator.vibrate ? navigator.vibrate.bind(navigator) : null; navigator.vibrate = (ms) => { H.hap++; return v ? v(ms) : true; }; } catch (e) { /* */ }
      const rm = Element.prototype.remove;
      Element.prototype.remove = function () { if (this.classList && this.classList.contains('u142-run')) H.roots.push(this.children.length); return rm.call(this); };
    });
  },
  async takeHooks(o) { return o.pg.evaluate(() => { const H = window.__H143; const r = { sfx: [...new Set(H.sfx)], hap: H.hap, roots: H.roots.slice() }; H.sfx = []; H.hap = 0; H.roots = []; return r; }); },

  async kela(o, tag, { waste = 0, shots = true, maxThrows = 12, naive = false } = {}) {
    const { pg, wait, shot } = o;
    const st = () => pg.evaluate(() => window.__KB.st());
    for (let i = 0; i < 80 && !(await st()); i++) await wait(150);
    let s = await st(); if (!s) throw new Error('kela did not start');
    let cards = 0;
    for (let k = 0; k < 6 && s && s.card; k++) {
      if (shots && !cards) await shot(tag + '-card');
      const b = await pg.evaluate(() => { const e = [...document.querySelectorAll('.kl-ov.on .kl-btn')].pop(); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      if (b) { await pg.mouse.click(b.x, b.y); cards++; } await wait(400); s = await st();
    }
    await wait(500); if (shots) await shot(tag + '-intro'); await wait(2200);
    const vw = pg.viewportSize().width, vh = pg.viewportSize().height;
    const press = { x: Math.round(s.root.x + s.root.w * 0.62), y: Math.round(s.root.y + s.root.h * 0.55) };
    let throws = 0, wasted = 0, taps = 0;
    for (let guard = 0; guard < 3000 && throws < maxThrows; guard++) {
      s = await st(); if (!s || s.over) break;
      if (!s.ready) { await wait(60); continue; }
      let pull, plan = null;
      if (wasted < waste) { pull = { x: 24, y: 2 }; wasted++; }
      else { plan = await pg.evaluate((nv) => (nv ? window.__NAIVE.kela() : window.__KB.plan()), naive); if (!plan) break; pull = plan.pull; }
      await pg.mouse.move(press.x, press.y); await pg.mouse.down();
      for (let k = 1; k <= 8; k++) { await pg.mouse.move(press.x + (pull.x * k) / 8, press.y + (pull.y * k) / 8); await wait(14); }
      if (shots && plan && throws === waste) { await wait(150); await shot(tag + '-aim'); }
      await pg.mouse.up(); throws++;
      if (plan && plan.tapX != null) {
        for (let k = 0; k < 250; k++) { const q = await st(); if (!q || q.over) break; if (q.canTap && q.curX != null && q.curX <= plan.tapX) { await pg.mouse.click(press.x - 40, press.y - 60); taps++; break; } if (q.curX == null && k > 40) break; await wait(8); }
      }
      if (shots && plan && throws === waste + 1) { await wait(650); await shot(tag + '-impact'); }
      await wait(120);
    }
    void vw; void vh;
    return { throws, wasted, taps, cards };
  },

  async migdal(o, tag, { waste = 0, raceOver = 0, shots = true, maxStones = 60, naive = false } = {}) {
    const { pg, wait, shot } = o;
    const st = () => pg.evaluate(() => window.__MB.st());
    for (let i = 0; i < 80 && !(await st()); i++) await wait(150);
    let s = await st(); if (!s) throw new Error('migdal did not start');
    let cards = 0;
    for (let k = 0; k < 8; k++) {
      const b = await pg.evaluate(() => { const e = document.querySelector('.mg-ov.on .mg-btn'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      if (!b) break;
      if (shots && !cards) await shot(tag + '-card');
      await pg.mouse.click(b.x, b.y); cards++; await wait(380);
    }
    await wait(400); if (shots) await shot(tag + '-start');
    let stones = 0, wasted = 0, helps = 0, turns = 0;
    while (stones < maxStones) {
      for (let k = 0; k < 500; k++) { s = await st(); if (!s || s.status !== 'play' || s.can) break; await wait(50); }
      if (!s || s.status !== 'play') break;
      let m;
      let w = wasted < waste;
      if (raceOver) {   // (a race: the stones used decide the grade — waste now only when the bot's finish after it falls inside the wanted range)
        const lo = s.def[raceOver] + 1, hi = raceOver === 'P' ? s.def.G : 1e9;
        const nd = await pg.evaluate(() => window.__MB.need());
        if (nd.status === 'won' && nd.used < lo) { const wt = await pg.evaluate(() => window.__MB.wasteThen()); w = !!wt && wt.status === 'won' && wt.used >= lo && wt.used <= hi || (!!wt && wt.status === 'won' && wt.used < lo); } else w = false;
      }
      if (w) { m = await pg.evaluate(() => window.__MB.waste()); if (m) wasted++; else m = await pg.evaluate(() => window.__MB.pick()); }
      else m = await pg.evaluate((nv) => (nv ? window.__NAIVE.migdal() : window.__MB.pick()), naive);
      if (!m) break;
      if (m.reinforce) { await pg.mouse.click(s.L.help.x, s.L.help.y); helps++; await wait(150); continue; }
      const field = { x: s.L.fx0, y: s.root.y + s.L.H * 0.62 };
      for (let k = 0; k < 4; k++) {
        const need = await pg.evaluate((rot) => { const z = window.__MB.st(); const h = z && z.hang; if (!h) return false; const same = ['I', 'S', 'Z'].includes(h.key) ? (h.rot % 2) === (rot % 2) : h.key === 'O' || h.rot === rot; return !same; }, m.rot);
        if (!need) break;
        await pg.mouse.click(field.x + 30, field.y); turns++; await wait(90);
      }
      const cur = (await st()).hang;
      const dx = (m.left - cur.left) * s.L.s;
      if (Math.abs(dx) > 0.5) {
        const x0 = field.x - dx / 2;
        await pg.mouse.move(x0, field.y); await pg.mouse.down();
        for (let k = 1; k <= 8; k++) { await pg.mouse.move(x0 + (dx * k) / 8, field.y); await wait(14); }
        await pg.mouse.up();
      }
      const got = (await st()).hang;
      if (!got || got.left !== m.left) o.log(`  ${tag}: stone ${stones + 1}: the drag put it at ${got && got.left}, wanted ${m.left}`);
      if (shots && stones === waste) { await wait(60); await shot(tag + '-hang'); }
      await pg.mouse.click(s.L.drop.x, s.L.drop.y); stones++;
      if (shots && stones === waste + 3) { await wait(300); await shot(tag + '-tower'); }
    }
    return { stones, wasted, helps, turns, cards };
  },
};
