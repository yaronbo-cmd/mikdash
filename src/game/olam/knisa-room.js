/* ── knisa (27.12.2026) ── the room round the child on his walk at sunrise (olam/knisa.js): whoever of the day's people and beasts stands or
 * passes in it is not drawn while the walk lasts. Asked by actors.js and animals.js; null = nobody is asked to leave. */
let R = null;
export const setRoom = (r) => { R = r; };
export const inRoom = (a) => R !== null && R.some((r) => a.x > r[0] && a.z > r[1] && a.x < r[2] && a.z < r[3]);
