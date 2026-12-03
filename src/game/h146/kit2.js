/* ── build 146 ── h146/kit2.js — what the acts of the new stage 02 share beyond h139/act3d.js: the Hebrew words of their damage, a drain
 * that takes only the damage of a model whose points are not this visit's (a crane that lowers a lintel's ascent stone, the rain's re-seat:
 * "a re-seated stone does not score its placement again", spec v5 §3.4), the world's sound names. */
export const WORD = {
  propCrack: 'התומכת נסדקה', chip: 'שבב בפינת המשקוף', fastLand: 'האבן נחתה חזק: פינה נסדקה', rub: 'האבן שפשפה את השכנה',
  scratchMargin: 'האזמל החליק: שריטה בשוליים', gouge: 'גומה מתחת למישור', scratch: 'שריטה', cornerBreak: 'הפינה נשברה',
};
/** the act's damage in Hebrew (act3d's labels are stage 01's) */
export function hebrew(A) {
  const d0 = A.damage;
  A.damage = (level, why, at) => d0(level, WORD[why] || why, at);
  return A;
}
/** only the damage of a model (its score events are someone else's): ref = { ev: 0 } kept by the caller */
export function drainDamage(A, model, ref, at) {
  if (!model) return;
  for (; ref.ev < model.events.length; ref.ev++) { const e = model.events[ref.ev]; if (e.k === 'damage') A.damage(e.level, e.why, at || A.at()); }
}
/** the world's sounds (audio.js KIT) by what happens */
export const SND = { seat: 'thud', ui: 'ui', gold: 'chime', good: 'ui', rope: 'rope', pawl: 'ui', chisel: 'chisel', hammer: 'hammer', crack: 'crack', creak: 'creak', knock: 'strike', grind: 'grind', settle: 'settle', joint: 'joint', plumb: 'plumb', rain: 'splash' };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
