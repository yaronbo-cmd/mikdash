/* ── madregot (1.1.2027) ── h145/madregot-on.js — the switch of the NEW STAIRS WORK of stage 3 (ירון 31.12: stones were not laid by hand; "איך עובד היום ג'ויסטיק של
 * מחפר … בנה אותו דבר בדיוק"). ?madregot=0 (or #madregot=0) = the old work (act-maalot.js). Pure: no THREE, no DOM. */
export const MADREGOT = (() => { try { return !/[?&#]madregot=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
/** the two stones of step k: [middle z, length] from the flight's middle; the joint moves from step to step, so that a stone lies over the joint below it */
export const stonesOf = (k) => { const W = 7.94, a = k % 2 ? 3.4 : 4.54, b = W - a; return [[-W / 2 + a / 2, a - 0.03], [W / 2 - b / 2, b - 0.03]]; };
/** ירון 1.1.2027: "תפצל את המשחק לארבע השלבים. שאשחק כל שלב בנפרד": ?shlav=1 the measure, 2 the cart and the tongs, 3 the wheel, 4 down to its place. 0 = the whole work. */
export const SHLAV = (() => { try { const m = /[?&#]shlav=([1-4])\b/.exec(String(location.search) + String(location.hash)); return MADREGOT && m ? +m[1] : 0; } catch (e) { return 0; } })();
