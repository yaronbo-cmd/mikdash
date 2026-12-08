/* ── build 161 ── h161/m-common.js — wave 5's models share wave 4's base (the event list, 40/20/10, stars at 80%, the mid-shift
 * snapshot): h160/m-common.js, unchanged. */
export { base, grade, clamp } from '../h160/m-common.js';
/** 40 / 20 / 10 by a count of slips: none = 40, up to `ok` = 20, more = 10 */
export const by = (errs, ok = 1) => (errs <= 0 ? 40 : errs <= ok ? 20 : 10);
