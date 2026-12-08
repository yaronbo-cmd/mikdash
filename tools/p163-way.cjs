// probe163 way (build 163): the screens around the shift — the way picker, the friend's name and role, the bubbles' wheel, a shelf
// station in a friend shift. Run: node tools/probe138.cjs dist/temple3d.html OUT '#shift163' tools/p163-way.cjs
module.exports = async ({ pg, shot, log, errs }) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const D = (f, a) => Promise.race([pg.evaluate(f, a), new Promise((r) => setTimeout(() => r({ __to: 1 }), 20000))]);
  const click = (want) => D((w) => { const b = [...document.querySelectorAll('.h160-card button')].find((x) => !x.disabled && x.textContent.includes(w)); if (b) { b.click(); return b.textContent; } const c = [...document.querySelectorAll('.h160-card button')].find((x) => !x.disabled); if (c) { c.click(); return '(first) ' + c.textContent; } return null; }, want);
  for (let i = 0; i < 120; i++) { const ok = await D(() => !!(window.__B163 && window.__T.game.h109)); if (ok === true) break; await wait(1000); }
  const plan = (process.env.WAY || 'עם חבר,אבן גזית,יוצאים,התורם,רגילה,יוצאים,המקריב').split(',');
  let k = 0, wheel = false;
  for (let i = 0; i < 160 && k < 40; i++) {
    const s = await D(() => { const H = window.__T.game.h109; const q = (x) => document.querySelector(x); return { ph: H && H.phase(), m: H && H.state().mission, card: !!q('.h160-card'), bub: !!q('.h163-bub'), txt: (q('.h160-card') || {}).innerText || '' }; });
    if (s.__to) continue;
    if (s.card) { await shot('card' + k); log('card', s.txt.replace(/\s+/g, ' ').slice(0, 300)); const w = plan[k] || ''; log('click', await click(w)); k++; await wait(1400); continue; }
    if (s.bub && !wheel) { wheel = true; await D(() => { const el = document.querySelector('.h163-bub'); const r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.x + 10, clientY: r.y + 10 })); }); await wait(700); await shot('wheel'); await D(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('צריך')); if (!b) return; const r = b.getBoundingClientRect(); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.x + 30, clientY: r.y + 30 })); dispatchEvent(new PointerEvent('pointermove', { clientX: 420, clientY: 260 })); dispatchEvent(new PointerEvent('pointerup', { clientX: 420, clientY: 260 })); }); await wait(1600); await shot('need'); }
    if (s.ph === 'walk' && s.m) { log('walk', s.m, JSON.stringify(await D(() => { const M = window.__T.game.h109.model ? window.__T.game.h109.model() : null; return null; }))); await D(() => window.__T.game.h109.goTo()); await wait(2500); continue; }
    if (s.ph === 'act') { log('act', s.m); await wait(1800); await shot('act-' + s.m); break; }
    await wait(1500);
  }
  log('errs', errs.filter((e) => !/toNonIndexed|GPU stall|WebGL|GL_/.test(e)).slice(0, 12).join(' | '));
};
