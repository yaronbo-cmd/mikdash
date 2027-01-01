/* ── tzevet-1 (24.12.2026) ── olam/tnu-kelim.js — the switch of the small repairs of tools and machines
 * (docs/brainstorm/tzevet/01-kelim.md, section 0). ?kelim=0 / #kelim=0 = everything as before. The old code stays beside the new. */
export const KELIM = (() => { try { return !/[?&#]kelim=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
