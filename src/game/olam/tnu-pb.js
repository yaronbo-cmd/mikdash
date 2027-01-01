/* ── tzevet-5 (24.12.2026) ── olam/tnu-pb.js — batch 2: every man of a Phase B station stands on the floor under him and looks at his work.
 * (docs/brainstorm/tzevet/05-reshima-meuchedet.md R22, 02-dmuyot.md table 3a and D2-89.) ?pB=0 = as before.
 * kit157 kohenMesh / lambMesh register themselves (stand(A, g)); act3d calls feet(A) after the act's build and after its every frame.
 * A figure that is above the floor on purpose sets g.userData.freeY. */
import { PB } from '../world/grid.js';
export { PB };
/** the floor of the women's court for the stations that work there (the old code put them at the priests' court's 16) */
export const NASHIM = PB ? 6 : 16;
export const stand = (A, g) => { if (PB) (A.feetOf || (A.feetOf = [])).push(g); };
// (only the open courts, the altar, the ramp, the Ulam's steps: inside the House and in the chambers the world's ground gives the roof)
const open = (p) => p.x > -92 && Math.abs(p.z) < 67.5;
export function feet(A) {
  if (!PB || !A.feetOf) return;
  for (const g of A.feetOf) {
    const p = g.position, u = g.userData; if (!g.visible || u.freeY || g.parent !== A.G || !open(p)) continue;
    if (u.fx !== p.x || u.fz !== p.z) { const y = A.ground(p.x, p.z); if (!Number.isFinite(y)) continue; u.fx = p.x; u.fz = p.z; u.fy = y; }
    p.y = u.fy;
  }
}
/** once, after the build: whoever the act did not turn looks at the act's own work */
export function face(A, at) {
  if (!PB || !A.feetOf || !at) return;
  for (const g of A.feetOf) {
    if (g.userData.ears || g.rotation.y !== 0) continue;
    const dx = at.x - g.position.x, dz = at.z - g.position.z;
    if (Math.hypot(dx, dz) > 0.4) g.rotation.y = Math.atan2(dx, dz);
  }
}
