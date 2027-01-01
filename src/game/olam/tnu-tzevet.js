/* ── tzevet-5 (24.12.2026) ── olam/tnu-tzevet.js — the switch of the small cures of batch 1 (docs/brainstorm/tzevet/05-reshima-meuchedet.md).
 * ?tzevet=0 / #tzevet=0 = everything as before. The old code stays beside the new. */
export const TZ5 = (() => { try { return !/[?&#]tzevet=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
/** is this building stage over? ids: har wall sorag gates nashim nikanor lishka yesod sovev guf karnot kiyor ulam heichal kodesh */
export const over = (X, id) => { try { return TZ5 && X.stages._dbg.ST[id].status === 'done'; } catch (e) { return false; } };
