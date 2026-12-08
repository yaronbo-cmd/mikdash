/* ── u164 ── shearim/levels.js — "שערי עולי הרגל" (copied from Mini Motorways): the fixed levels. Pure data, no DOM.
 *  gates: the entry gates open in the level ('cw' חולדה מערב · 'ce' חולדה מזרח · 'kp' קיפונוס); טדי (north) and the eastern gate
 *    are always drawn and always closed to pilgrims.
 *  days: per day { n: pilgrim groups, m: mourner groups, rush: a festival peak (the groups come denser) }; a day lasts dayT seconds.
 *  dests: the destinations open on day 1 (one more opens each new day, in DEST_ORDER).
 *  ropes: the rope pieces at the start (one piece = one stretch between two neighbouring points of the plaza).
 *  The grade is by the pilgrims who went up (people, not groups), as a share of everyone who came that run's days: GOAL_FR. */
export const DEST_ORDER = ['court', 'oil', 'nazir', 'wood', 'leper'];
export const GOAL_FR = { ok: 0.5, good: 0.7, perfect: 0.88 };
export const LEVELS = [
  { id: 1, short: 'א', title: 'בוקר ראשון', gates: ['cw'], dests: 3, ropes: 15, dayT: 75, days: [{ n: 11, m: 0 }], seed: 16401,
    intro: 'עולי הרגל באים בשער חולדה. משכו חבל מהשער אל המקום שהם נושאים אליו — סל ביכורים או כבש לעזרה, כד שמן ללשכת השמנים, נזיר ללשכת הנזירים.' },
  { id: 2, short: 'ב', title: 'שני שערי חולדה', gates: ['cw', 'ce'], dests: 3, ropes: 17, dayT: 70, days: [{ n: 10, m: 1 }, { n: 12, m: 2 }, { n: 13, m: 2 }], seed: 16402,
    intro: 'שני שערי חולדה פתוחים. אבלים בבגדים כהים הולכים שמאלה, נגד הזרם — תנו להם דרך משלהם. בסוף כל יום בוחרים שדרוג.' },
  { id: 3, short: 'ג', title: 'שער קיפונוס', gates: ['cw', 'ce', 'kp'], dests: 3, ropes: 22, dayT: 70, days: [{ n: 11, m: 1 }, { n: 13, m: 2 }, { n: 15, m: 2 }], seed: 16403,
    intro: 'גם שער קיפונוס במערב פתוח. מי שנכנס בו פונה ימינה — דרומה. השערים הצרים של עזרת הנשים נתקעים כששני זרמים נפגשים בהם.' },
  { id: 4, short: 'ד', title: 'יום הרגל', gates: ['cw', 'ce', 'kp'], dests: 3, ropes: 19, dayT: 70, days: [{ n: 12, m: 1 }, { n: 14, m: 2 }, { n: 15, m: 2 }, { n: 22, m: 3, rush: 1 }], seed: 16404,
    intro: 'כל שערי הכניסה, מעט חבלים, ויום רביעי של רגל — ההר מתמלא. תכננו מי עובר איפה.' },
];
export function levelOf(id) {
  const n = Math.max(1, Math.min(LEVELS.length, parseInt(id, 10) || 1));
  return LEVELS[n - 1];
}
