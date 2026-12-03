/* ── build 145 ── h145/cam.js — the low eye of stage 03 (spec §3.1: the eye two amot over the floor, one tefach after the beam's
 * start). The director's camera (h109 camStep) and main.js clampCam lift the camera to stages.camFloor — 7 over the Mount's level
 * everywhere once the Mount is done — so the sighting eye could never stand at 2. While a stage-03 act runs, inside the soreg's
 * band (the strip along the line, both long sides, and the east), the floor is the ground + 1; everywhere else the old floor
 * stands. The old function is kept and put back on dispose (old code is never deleted). */
/** the soreg's whole ring (build 145, the full stage): a strip 14 amot each side of the middle line, and the flight's place */
export const ringBand = (x, z) => x > -228 && x < 182 && Math.abs(z) < 108 && (Math.abs(z) > 77 || x > 150 || x < -197);
export function lowEye(X, band = (x, z) => Math.abs(z) > 80 && Math.abs(z) < 104 && x > -230 && x < 140) {
  // (the game's world is Object.create(stages) — main.js avodahWorld: the floor is patched on the object that owns it, the one
  //  main.js clampCam reads at every render; on the child alone the director's camera stood at 2 and the frame was drawn from 7)
  let S0 = X && X.stages; while (S0 && !Object.prototype.hasOwnProperty.call(S0, 'camFloor')) S0 = Object.getPrototypeOf(S0);
  if (!S0 || typeof S0.camFloor !== 'function' || S0.camFloor.__h145) return () => {};
  const prev = S0.camFloor;
  const low = function (x, z) {
    if (band(x, z)) { let g = 0; try { g = S0.groundAt ? S0.groundAt(x, z) : 0; } catch (e) { /* */ } return (Number.isFinite(g) ? g : 0) + 1; }
    return prev(x, z);
  };
  low.__h145 = true; S0.camFloor = low;
  return () => { if (S0.camFloor === low) S0.camFloor = prev; };
}
/** the floor the soreg stands on: the Mount's paving (X.ground / stages.groundAt). act3d's shownGround also takes the hill's mesh
 *  height, which under the finished paving still answers up to ~8 amot over it along the soreg's line: the beam, the pole and the
 *  gold line floated 8 amot over the floor (the eye, 2 over the paving, saw them only as a band above). */
export function floorAt(X, x, z) {
  let y = NaN; try { y = X.stages && X.stages.groundAt ? X.stages.groundAt(x, z) : X.ground(x, z); } catch (e) { /* */ }
  if (!Number.isFinite(y)) { try { y = X.ground(x, z); } catch (e) { y = 0; } }
  return Number.isFinite(y) ? y : 0;
}
