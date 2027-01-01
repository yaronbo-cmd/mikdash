/* ── 1.1.2027 ── world/mekomot.js — the address book's page for the places that single minigames used to type in their own code (rule 65; ירון 1.1:
 * "הנ.צ. הכול בספר הנ.צ. כן?"). Numbers only, no imports; grid.js hangs it on the book as BOOK.mk. Nothing moved: these are the same numbers. */
export const MK = Object.freeze({
  kelonsa: { x: -86.5 },                                   // stage 13: the line of the poles
  miluy: { e: 271, s: 396, sw: -296 },                     // stage 1, the fill: the three edges of the work
  kanaf: { seat: -67.9, wall: -70.5, stand: -60, beam: -67.5 },   // stage 4, the north gate (z)
  rings: Object.freeze({ x: -41, z: -33.5, NORTH_Z: -17 }),   // the slaughter rings north of the altar (BOOK.sB.olah.rings)
  ramp: { x: -38, z: 14 },                                 // the kohen on the altar's ramp
  sovev: { x: -38, z: -3.5 },                              // the altar's ledge (the cards' picture)
  cards3: [{ x: -38, z: 18 }, { x: -50.4, z: 18.6 }],      // the cards' table, before and after the director's move
  tanur: { x: -46, z: -34 },                               // the oven of the two loaves
  sefel: [61, 55.3, 26],                                   // the east bowl of the women's court menorah (x, y, z)
  gvulC: { x: -214, z: 46, face: [-211, 50] },             // the old fence game: the closing
  proto1: { x: 122, z: -88 }, proto2: { x: 40, z: -96 },   // stage 3's two trials
  pegs: [{ x: -120, z: 120 }, { x: 80, z: -150 }, { x: 200, z: 30 }],   // stage 0, the plan: pegs of nothing
  // who stands round the stations: [x, z, turn, kind, act]
  ezrach: { kiyor: { m: [[-58.4, 25.6, -2.3, 'K', 'stand'], [-54.6, 25.2, -2.1, 'K', 'talk'], [-66.5, 27.2, 2.7, 'K', 'stand']] }, bikurim: { m: [[-57.2,21.6,1.3,'I','stand'],[-58.6,23.4,1.2,'IW','talk'],[-41.6,45.5,-2.6,'K','stand']] }, lechem: { m: [[-152.4,-54.6,1.5,'K','stand'],[-155.4,-55.2,1.1,'K','talk']] }, regel: { m: [[4.5,-4.2,-1.5,'IW','stand'],[6.2,-3.4,-1.6,'I','stand'],[6.8,3.6,-1.6,'I','talk'],[5,4.4,-1.2,'C','stand']] }, hakhel: { m: [[58.4,7.9,2.7,'I','stand'],[68.4,-6.6,-0.9,'K','blow'],[69.2,6.4,-2.2,'K','blow']] }, pach: { m: [[24.5, 40.5, -2.4, 'K', 'stand'], [22.6, 42, 0.9, 'K', 'talk']] }, sefalim: { m: [[-54,53,2,'I','stand'],[-51.4,55,2,'I','stand'],[-56.5,56,2,'I','stand'],[-49,52.6,2.4,'I','stand'],[-27,52.6,-2.4,'I','stand'],[-24.6,55,-2,'I','stand'],[-22,52.4,-2,'I','stand'],[-20,55.4,-2,'C','stand']] }, musafs: { m: [[-50.4, 52, 3.0, 'K', 'stand'], [-47.6, 54, 3.1, 'K', 'stand']] }, musafrc: { m: [[-47.6, 37, 1.9, 'K', 'blow'], [-47.8, 33.6, 1.7, 'K', 'blow']] }, haalaa: { m: [[-39.8, -8.2, 1.1, 'KM', 'stand'], [-40.6, 2.6, 1.7, 'K', 'stand']], top: 1 }, dam: { m: [[-48.9, -33, 1.4, 'K', 'kneel work']] },
  nituach: { m: [[-45.2, -57.7, 0.1, 'K', 'bent work'], [-30.4, -57.7, -0.1, 'K', 'bent work'], [-41.5, -61, 0.3, 'KM', 'stand']] }, chavitin: { m: [[-13.6, 9.2, 1.1, 'K', 'talk'], [-11.4, 9.4, -1.2, 'K', 'stand']] },
  todah: { m: [[-14.2, 9.6, -1.2, 'IW', 'stand'], [-21.1, 12.1, 1.19, 'K', 'talk']] }, malbish: { m: [] }, nazir: { m: [[124.2, 47.6, -1, 'I', 'stand'], [124.9, 50.4, -1.5, 'I', 'stand']] }, metzora: { m: [[2.6, -2.6, -1.4, 'IW', 'stand'], [-1.2, -3.9, -0.4, 'I', 'stand']] }, tzeruf: { m: [[-1.4, -3.4, -0.9, 'I', 'stand']] }, neilah: { m: [] }, yoledet: { m: [[0.2, -3.6, -1.57, 'IW', 'stand'], [3.6, 3.4, -1.8, 'IW', 'stand']] }, mincha: { m: [[-23.6, 18.4, 1.6, 'I', 'stand']] }, avtinas: { m: [[-40.6, 61.1, 2.1, 'K', 'signal']] } },
  // the director's cameras (h109/bimui.js)
  bimui: [
  // [the act's shot: eye, aim]            [taken from: eye, aim]
  [[-37, 32, 8], [34, 3, -1], [-30, 25, 4.6], [3, 16, 0.8]],                 // capstan: behind the men at the bars, the sledge beyond them through the gate
  [[-21, 27, 0], [9, 18, 0], [-13.5, 22.2, 0], [9, 17.6, 0]],            // the great leaves shut: close behind the men who push
  [[-37, 47, 35], [-37, 17, -17], [-37, 36, 17], [-37, 19, -14]],            // the altar's fill
  [[-38, 60, 0], [-38, 22, -3.5], [-38, 41, 17.5], [-38, 22.5, -4]],         // the frame of planks: it was straight down on their turbans
  [[-5, 26, 34], [-38, 20, 26], [-14, 25, 33], [-36.5, 20.5, 25.6]],         // the ramp
  [[-26, 28, 40], [-38, 16, -2], [-29.5, 25, 28], [-38, 16, -2]],            // the four timbers
  [[-42, 46, 42.5], [-64.5, 16, 42.5], [-44.5, 38, 42.5], [-64.5, 16, 42.5]],   // the channel
],
});
