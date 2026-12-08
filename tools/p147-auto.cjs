// p147 — plays whatever בית המדרש game is on screen, right every time (for the memune's mixed tests): שמות, מפת העזרה, סדר העבודה,
// השערים, בנה במידות; taps "המשך" on proof cards. Stops when no game screen is left (or after `max` steps).
module.exports = async (pg, wait, max = 400) => {
  const ev = (f, a) => pg.evaluate(f, a);
  for (let i = 0; i < max; i++) {
    const k = await ev(() => (document.querySelector('.mg-proof') ? 'proof' : document.querySelector('.ms-board') ? 'shemot' : document.querySelector('.mm-svg') ? 'mapa' : document.querySelector('.mq-row') ? 'seder' : document.querySelector('.mz-row') ? 'shearim' : document.querySelector('.md-wrap') ? 'midot' : null));
    if (!k) return i;
    if (k === 'proof') { await ev(() => document.querySelector('.mg-proof .mg-pgo').click()); await wait(400); continue; }
    if (k === 'shemot') {
      const P = await ev(() => { const X = globalThis.__M147W_SHEMOT; return X.boards[X.bi].map((q) => [q.id, X.answerOf(q)]); });
      for (const [id, t] of P) { await ev(([id, t]) => { const q = document.querySelector(`.ms-c.q[data-q="${id}"]:not(.ok)`); const a = [...document.querySelectorAll('.ms-c.a:not(.ok):not(.gone)')].find((b) => b.dataset.text === t); if (q && a) { q.click(); a.click(); } }, [id, t]); await wait(200); }
      await wait(1800); continue;
    }
    if (k === 'mapa') { await ev(() => { const X = globalThis.__M147W_MAPA; const r = document.querySelector(`.mm-r[data-k="${X.tasks[X.ti].Q.ok}"]`); r && r.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await wait(900); await ev(() => document.querySelector('.mm-next, .mg-pgo')?.click()); await wait(400); continue; }
    if (k === 'seder') { const st = await ev(() => { const X = globalThis.__M147W_SEDER; return { placed: X.placed, k: X.deck[0] }; }); if (st.k == null) { await wait(400); continue; } let g = 0; while (g < st.placed.length && st.placed[g] < st.k) g++; await pg.click(`.mq-gap[data-gap="${g}"]`); await wait(300); continue; }
    if (k === 'shearim') {
      const T = await ev(() => { const X = globalThis.__M147W_SHEARIM; return X.triples[X.ti].map((q) => ({ id: q.id, ok: X.gates.get(q.id).findIndex((g) => g.ok) })); });
      for (const c of T) await ev((c) => document.querySelector(`[data-u="shearim-${c.id}-${c.ok}"]`).click(), c);
      await ev(() => document.querySelector('[data-u="shearim-go"]').click()); await wait(1500); continue;
    }
    if (k === 'midot') {
      const need = await ev(() => { const X = globalThis.__M147W_MIDOT; return X.target(X.qs[X.qi]); });
      await ev((n) => { globalThis.__M147W_MIDOT.val = n; document.querySelector('[data-u="midot-go"]').click(); }, need); await wait(1500); continue;
    }
  }
  return max;
};
