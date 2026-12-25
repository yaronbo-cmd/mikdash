/* ── tzevet-5 ── world/ktovot.js — the tested address table of agent 12 (docs/brainstorm/tzevet/12-mikumim.md): every line passed
 * docs/brainstorm/tzevet/patch/bdikat-ktovot.mjs in every stage of its life. ?olam=old = the addresses of BOOK as before.
 *   OLAM      = BOOK.olam lists: [model, x, z, height, yaw, stages, extra] (the last two are new: without them = always)
 *   PROPS     = BOOK.hamon.props: [stages, kind, x, z, yaw]
 *   GROUPS    = the crews format of agent 4: key: [anchor x, z, men [[x, z, yaw, act]], path | null, { n walkers, who, t what they do, o things }, stages]
 *   FOREMAN, MERCHANT = fixed addresses in place of the formulas campAt() (nihul154/index.js:104) and merchAt() (nihul155/index.js:445)
 *   FLAGS     = the flags of NIHUL_FLAGS that must move
 * 1 = 1 amah, +x east, +z south; yaw 0 looks south, 3.14 north, 1.57 east, -1.57 west. Stages 0…9, a…f = 10…15, B = the finished House. */
const PI = Math.PI, A = '0123456789abcdefB', A2 = '23456789abcdefB', BLD = '0123456789abcdef';   // always · from the finished Mount on · while building
export const OLAM = {
  /* THE NORTH MARKET: a street from west to east (the lane z −520.5 … −514.5 stays open, 6 wide). North row looks south, fronts at
   * z −525; south row looks north, fronts at z −511. awn = the dealers' awning of src/pens.js (own code, nothing to buy) */
  shuk: [
    ['k01-duchan-dagim', -30, -529, 5.5, 0, A, { t: 'fish' }], ['k02-duchan-kadim', -13, -527.3, 5.5, 0, A, { t: 'jars and bowls' }], ['k17-sakei-tvua', -1, -527.5, 1.4, 0.6, A, { t: 'grain' }],
    ['awn-lechem', -27, -509, 5, PI, A, { t: 'bread' }], ['awn-peirot', -18, -509, 5, PI, A, { t: 'vegetables and figs' }], ['awn-bad', -9, -509, 5, PI, A, { t: 'cloth and rope' }],
    ['k04-agalat-shvarim-katzir', -49.5, -529.2, 3.6, 0, A, { t: 'ox cart, out of the lane' }], ['k13-chamor-ritma', -55.5, -524.6, 2.7, 1.4, A], ['k12-chamor', 5, -511.5, 2.7, -1.2, A], ['k14-chamor-masa', 9, -523.4, 2.9, -1.9, A],
    ['k06-kad-cheres-atik', -6.6, -523.9, 1.6, 0.4, A], ['k09-sal-netzarim', -24.2, -525.4, 0.8, 1.2, A], ['k07-klei-cheres', -18.4, -526, 1.3, 0.2, A], ['k08-kad-mechuse', -34.4, -509, 1.6, 2.1, A], ['k06-kad-cheres-atik', -32.6, -508, 1.5, 0.9, A], ['k18-sak', 1.6, -510.6, 1.3, 0.3, A],
  ],
  /* THE BUILDERS' YARD: today inside the fortress Antonia, on its roof. New place: the open ground between the market and the fortress */
  camp: [
    ['k03-beit-melacha', -112, -520, 8, PI, A, { t: 'the carpenters\' workshop' }], ['k10-sal-gavoha', -103.6, -514, 1.6, 0.5, A], ['k10-sal-gavoha', -102, -515.6, 1.5, 2.2, A], ['k18-sak', -100.6, -512.6, 1.3, 1.1, A], ['k18-sak', -99.2, -513.8, 1.25, 2.4, A], ['k08-kad-mechuse', -105.4, -511.6, 1.6, 0.2, A], ['k07-klei-cheres', -120.6, -513, 1.2, 1.4, A], ['k05-agalat-shvarim-etzim', -88, -519, 3.6, PI / 2, A, { t: 'ox cart with cedar logs' }],
  ],
  /* carts, oxen, donkeys and sheep that stand (c75 = 75-agala-v4 without oxen, c7o = the same with two of 22-shor-masa-v3, sho = 22-shor-masa-v3, kev = 18-keves) */
  agalot: [
    ['k05-agalat-shvarim-etzim', 100, -150, 3.6, PI / 2, A2.replace('B', ''), { t: 'ox cart with stones, waiting (O1)' }], ['k05-agalat-shvarim-etzim', 207, -106, 3.6, PI / 2, '3456789abcdef', { t: 'ox cart being loaded (O2)' }], ['c75-agala', 197.5, 17.2, 3, 0, '3456789abcdef', { t: 'cart being unloaded by the east gap (O6)' }],
    ['c7o-agala-shvarim', -46, -138, 3, -PI / 2, '4567def', { t: 'ox cart with cedar beams from Jaffa' }], ['log-arazim', -36.6, -137.5, 1.4, PI / 2, '4567def', { t: 'cedar beams' }],
    ['c7o-agala-shvarim', 34, -400, 3, -0.9, '2345', { t: 'quarry: ox cart being loaded' }], ['c7o-agala-shvarim', 84, -398, 3, -0.9, '2345', { t: 'quarry: second ox cart being loaded' }],
  ],
  chayot: [
    ['sho-shor', -217, -133, 3, 0.6, '23456789abcdef', { t: 'ox at the manger (O8)' }], ['sho-shor', -212, -131, 3, 0.2, '23456789abcdef'], ['sho-shor', -194, -151, 3, -2.2, '23456789abcdef'], ['sho-shor', -190, -146, 3, -1.8, '23456789abcdef'],
    ['k14-chamor-masa', 107, 107, 2.9, -0.8, '23456789abcdef', { t: 'donkey with water jars (O7)' }], ['k14-chamor-masa', -236, 32, 2.9, 1.2, '23456789abcdef', { t: 'donkey with sacks of lime (O5)' }], ['k13-chamor-ritma', 71, 134, 2.7, -2.4, '23456789abcdef', { t: 'donkey at the plank yard (O4)' }],
    ['k12-chamor', -316, 72, 2.7, 2.4, A2, { t: 'donkey tied by the jar shop' }], ['k14-chamor-masa', -316, 232, 2.9, 0.8, A2, { t: 'donkey tied by the fruit shop' }], ['k14-chamor-masa', -315.6, 122.4, 2.9, 0.1, A2, { t: 'donkey, its load being tied' }], ['k14-chamor-masa', -477, 65, 2.9, 0.4, A, { t: 'donkey drinking at the cistern' }],
    ...[[238, -508], [241, -511], [244, -507.5], [236, -512], [247, -511.5], [239, -515], [244.5, -515], [250, -508.5]].map(([x, z]) => ['kev-keves', x, z, 1.7, 0, A, { t: 'sheep by the Sheep Gate road' }]),
    ['kev-keves', 35.6, 11.4, 1.7, -1.5, 'B', { t: 'the lamb of a pilgrim, women\'s court' }], ['kev-keves', 222.4, 35.6, 1.7, -1.5, 'B', { t: 'the lamb of a pilgrim, on the Mount' }],
    ...[[83, 460.4, 0.6], [85, 461.4, -0.4], [87.4, 460, -1.4]].map(([x, z, y]) => ['kev-keves', x, z, 1.7, y, A2, { t: 'lamb of the shepherd on the plaza' }]),
    ...[[39.5, -532.6], [41.3, -530.4], [42.6, -528.2], [42.2, -533.4], [44.6, -530.6], [46.2, -532.6], [38.4, -530.6], [45.8, -529.4]].map(([x, z], i) => ['kev-keves', x, z, 1.7, i * 1.3, BLD, { t: 'sheep market (8 of the 14 stand, 6 lie)' }]),
  ],
  kfar: [
    ['k19-beer-even', -42, -514, 1.6, 0.3, A, { t: 'the well' }], ['k37-rechayim-gdolot', 7, -532, 3.6, 1.1, A, { t: 'the big mill' }], ['k20-bayit-even', -32, -561, 8.5, PI, A], ['k21-bayit-chatzer', -4, -564, 9, PI, A], ['k38-rechayim-yad', -16, -553, 1.1, 0.6, A],
    ['k39-ohel-pasim', 346, -212, 5, PI / 2, A, { t: 'pilgrims\' tent' }], ['k41-ohel-shachor', 346, -188, 3.8, PI / 2, A, { t: 'pilgrims\' tent' }],
  ],
};
/** stalls, awnings, houses and tents stand square to their street: fix = no random turn and no random size (src/game/dmuyot/olam.js:27-28 gives both to every thing) */
for (const L of Object.values(OLAM)) for (const q of L) if (/^(awn|k01|k02|k03|k20|k21|k39|k41)/.test(q[0])) q[6] = { ...(q[6] || {}), fix: 1 };
export const PROPS = [
  ['3', 'crane', 171, -55, 0], ['3', 'crane', 173, 50, 0], ['3', 'crane', -100, -104, 1.57], ['3', 'beams', -54, -95, 0], ['3', 'beams', 60, -100, 0], ['3', 'cart', 140, 100, 1.57], ['3', 'cart', -140, -100, 1.57], ['3', 'cart', 200, 30, 0],
  ['4', 'crane', -80, -104, 1.57], ['4', 'beams', -84, -81, 0], ['4', 'beams', -54, -77, 0], ['4', 'cart', 20, 44, 1.57],
  ['5', 'beams', 128, -36, 0], ['5', 'beams', 60, -44, 1.57], ['5', 'beams', 92, 56, 0], ['5', 'beams', 92, -56, 0], ['5', 'cart', 126, 16, 1.57],
  ['6', 'crane', 76, -36, -1.57], ['6', 'crane', 51, 41, PI], ['6', 'beams', 70, 18, 0], ['6', 'cart', 84, 0, 1.57],
  ['7', 'crane', -114, 41, -1.57], ['7', 'beams', -98, 54, 0], ['7', 'cart', -60, 48, 1.57],
  ['8', 'crane', -33, 41, PI], ['8', 'beams', -68, 30, 0], ['8', 'cart', -20, -40, -1.57], ['8', 'cart', -24, 28, 1.57],
  ['23456789abcdef', 'kiln', 152, -552, 0.35],   // the lime kiln in the open field north of the Mount, down the wind from the market (object 89; not on the holy mountain)
];
/** the men of every machine, by agent 1's rule (01-kelim.md, table F): crane = the rope man at its side (6.6, 10) and the signaller (-7, 5);
 *  cart = its driver (3.4, 9). They move with the machine: change PROPS and they follow */
const MENFIX = {   // three cranes stand by a lane or a wall: their men have a place of their own
  'X-3-crane-2': [[-92, -108.6, 0, 'pull'], [-95, -97, 2.52, 'point']], 'X-4-crane-6': [[-72, -108.6, 0, 'pull'], [-75, -97, 2.52, 'point']], 'X-6-crane-10': [[47.5, 27, 0.7, 'pull'], [53.6, 25, -0.5, 'point']],
};
export const MEN = () => PROPS.filter((p) => p[1] !== 'beams').map(([st, k, x, z, y], i) => {
  const w = (u, v, f, a) => [+(x + u * Math.cos(y) + v * Math.sin(y)).toFixed(1), +(z - u * Math.sin(y) + v * Math.cos(y)).toFixed(1), +(y + f).toFixed(2), a];
  const key = 'X-' + st + '-' + k + '-' + i;
  return [key, [x, z, MENFIX[key] || (k === 'kiln' ? [w(1.6, 7.4, PI + 0.2, 'dig'), w(-6, 3.6, PI, 'hammer'), w(6.4, 4.4, PI, 'dig')] : k === 'crane' ? [w(6.6, 10, -1.57, 'pull'), w(-7, 5, 0.95, 'point')] : [w(3.4, 9, 0, 'idle')]), null, { who: 'W', t: k === 'kiln' ? 'the lime burners: one feeds the fire, one breaks the stone, one rakes the lime' : k === 'crane' ? 'the rope man and the signaller of the crane' : 'the driver of the cart' }], st];
});
/** the animal market of the finished House (src/pens.js people): the dealers turn to their tables (today they look north, away from them, with a
 *  buyer 1 amah beside them); buyers 4 -> 9 as agent 11 counts: before the table, never behind it. Each row: [stall, seller, buyers] */
export const PENS = [
  ['dove 0', [100.9, -512, -1.57], [[96.9, -512.6, 1.6]]], ['dove 1', [100.9, -525, -1.57], [[96.9, -524.3, 1.7]]], ['dove 2', [114.9, -514, -1.57], [[110.9, -513.5, 1.7]]],
  ['dealer 0', [126, -516, 0], [[124.9, -513.2, 2.8], [128.4, -508.2, 2.9]]], ['dealer 1', [140, -516, 0], [[138.9, -513.2, 2.8], [141.2, -513.1, -2.8]]], ['dealer 2', [133, -530.5, 0], [[131.9, -527.7, 2.8], [134.2, -527.6, -2.8]]],
];
/** trees that stand in a road today */
export const TREES = { 'peirot:1': [306, 34] };
export const FLAGS = { 'sw:wall': [-286, 332], 'road:bend': [-230, -92] };
export const FOREMAN = { 1: [33, -396, 0], 2: [-205, -46, 1.57], 3: [172, -39, 1.57], 4: [-66, -82, 0], 5: [40, -36, 0], 6: [50, 12, 0], 7: [-84, 44, 0], 8: [-56, -22, 0] };
export const MERCHANT = {
  1: { man: [17, -394.4, 0], stones: [20, -396], cedars: [13.6, -396] }, 2: { man: [-203, 40, 0], stones: [-200, 38.4], cedars: [-206.6, 38.4] }, 3: { man: [133.5, 97, 0], stones: [136.5, 95.4], cedars: [130, 95.4] }, 4: { man: [16, 36, 0], stones: [19, 34.4], cedars: [12.6, 34.4] },
  5: { man: [109, 19, 0], stones: [112, 17.4], cedars: [105.6, 17.4] }, 6: { man: [83, -13, 0], stones: [86, -14.6], cedars: [79.6, -14.6] }, 7: { man: [-46, 47, 0], stones: [-43, 45.4], cedars: [-49.4, 45.4] }, 8: { man: [-30, -44, 0], stones: [-27, -45.6], cedars: [-33.4, -45.6] },
};
/** the child's builders' camp (BOOK.camp): the whole camp 30 east and 30 south, off the columns of the west and north porticoes:
 *  X0 -296 -> -266, X1 -228 -> -198, Z0 -476 -> -446, Z1 -312 -> -282 */
export const CAMP = { dx: 30, dz: 30 };
/** crews.js SITES (the hired crews): what must move. men: [from, to] */
export const SITEFIX = {
  sorag: { saw: [191, 9, PI / 2] }, gates: { pile: [171, 9.5], drop: [156, 1], men: [[[165, 12], [170, 14]]] }, nashim: { pile: [57, -9], drop: [96, -22], men: [[[57, -24], [64, -19]]] }, kodesh: { pile: [-184, -57], saw: [-150, -56, 0] },
};
/** stages.js DEF: the old site cranes that stand on the steps of the duchan and on the ox carts' lane */
export const OLDCRANES = { yesod: [-17, -31], sovev: [-17, -33], guf: [-17, -31], karnot: [-17, -31], kiyor: [-64, 30] };
const q = (x, z, y, a = 'idle') => [x, z, y, a];
export const GROUPS = {
  /* ── the north market (agent 4's M, moved where the stalls ask for it) ── */
  'M-sell-fish': [-30, -526, [q(-35.6, -526.4, 0.8, 'sell')], null, { who: 'I', t: 'fish seller at the end of his table' }, A],
  'M-buy-fish': [-30, -522, [q(-32.6, -522.4, PI), q(-29.2, -522, 2.9), q(-26.6, -522.6, -2.7)], null, { who: 'F', t: 'buyers at the fish: one smells a fish, one counts coins' }, A],
  'M-sell-jars': [-13, -526, [q(-8.2, -526.6, -0.75, 'sell')], null, { who: 'I', t: 'potter at the end of his table' }, A],
  'M-buy-jars': [-13, -522, [q(-15.2, -522.4, 2.8), q(-12.2, -522, PI), q(-9.6, -522.5, -2.6)], null, { who: 'F', t: 'buyers at the jars: one knocks on a jar, a mother and her child' }, A],
  'M-grain': [-1, -522, [q(-1, -524.3, 2.83, 'sell'), q(-3.9, -524.7, 2.2), q(2.6, -524.7, -2.5, 'kneel'), q(2.3, -530.9, -0.6)], null, { who: 'I', t: 'grain: the seller fills the measure, one holds the sack open', o: [['sack', 1.76, -525.9, -2.5, 0.9, 1, 0.9]] }, A],
  'M-miller': [7, -528, [q(7, -528.3, PI, 'grind')], null, { who: 'I', t: 'the miller turns the big mill' }, A],
  'M-miller-hand': [-16, -551.4, [q(-16, -551.4, PI, 'grind')], null, { who: 'F', t: 'a woman at the hand mill' }, A],
  'M-bread': [-27, -513, [q(-27, -508.8, PI, 'sell'), q(-28.6, -513.4, 0.2), q(-25.8, -513.7, -0.2)], null, { who: 'F', t: 'bread: seller behind his table, two buyers', stall: 'shuk:3' }, A],
  'M-veg': [-18, -513, [q(-18, -508.8, PI, 'sell'), q(-19.4, -513.6, 0.2), q(-16.6, -513.3, -0.3)], null, { who: 'F', t: 'vegetables and figs: seller, two buyers', stall: 'shuk:4' }, A],
  'M-cloth': [-9, -513, [q(-9, -508.8, PI, 'sell'), q(-10.6, -513.4, 0.2), q(-7.6, -513.7, -0.2)], null, { who: 'F', t: 'cloth and rope: seller, two buyers', stall: 'shuk:5' }, A],
  'M-well': [-42, -514, [q(-38, -514.6, -1.7, 'pull'), q(-44.8, -510.2, 2.4), q(-39.2, -509.9, -2.5), q(-46.2, -508.6, 2.3), q(-48, -507.3, 2.2)], null, { who: 'F', t: 'the well: ONE draws with the rope, two wait beside, two in line with their jars' }, A],
  'M-drivers': [6, -513, [q(7.6, -511.4, -1.57), q(12, -522.4, -1.8), q(-53, -522.6, -2.2)], null, { who: 'I', t: 'donkey drivers: one ties the load, one leads, one gives water' }, A],
  'M-carter': [-49.5, -525, [q(-49.5, -525.2, PI)], null, { who: 'I', t: 'the driver of the ox cart hands down a sheaf' }, A],
  'M-eggs': [18, -521, [q(16, -523.5, 0.4, 'kneel'), q(18.6, -526.4, 0, 'kneel'), q(17.4, -519.6, PI), q(14.4, -520.8, 2.4)], null, { who: 'F', t: 'two women on the ground with baskets of eggs and herbs, two buyers', o: [['baskets', 16.55, -522.21, 0.4, 0.9, 0.5, 0.9], ['baskets', 18.6, -525, 0, 0.9, 0.5, 0.9]] }, A],
  'M-elders': [-62, -517, [q(-60.6, -516.6, -0.6), q(-64, -518, 1.4), q(-62.6, -513.6, PI)], null, { who: 'I', t: 'three elders at the end of the lane talk business' }, A],
  'M-sheep': [40, -530, [q(38, -528, 1), q(44, -533.5, -0.7), q(47.6, -527.4, -1.5)], null, { who: 'I', t: 'sheep market: a shepherd with 14 sheep (x 38…47.6, z -533.5…-527.4), a pilgrim feels a back, his son holds the rope' }, BLD],
  'M-spin': [-27, -551, [q(-28.4, -551.4, 0.5, 'kneel'), q(-25.4, -550.8, -0.7, 'kneel'), q(-23.4, -553.4, -1.2)], null, { who: 'F', t: 'the village: two women spin wool, a girl brings a basket', o: [['baskets', -27.73, -550.17, 0.5, 0.9, 0.5, 0.9], ['baskets', -26.3, -549.73, -0.7, 0.9, 0.5, 0.9]] }, A],
  'M-yard': [-104, -511, [q(-106.4, -509.4, 0.3, 'kneel'), q(-101.8, -510.6, -2.7), q(-97.6, -512.4, -1.2), q(-88, -512.6, PI), q(-110, -511, PI, 'hammer'), q(-114.5, -510.6, PI, 'dig')], null, { who: 'W', t: 'the builders\' yard: one stirs the pot, two count sacks, the ox driver, two carpenters at the open front', o: [['jar', -105.9, -507.9, 0.3, 0.8, 1.2, 0.8]] }, A],
  'M-tents': [346, -200, [q(345.4, -199.2, 2.6, 'kneel'), q(343, -202.6, 1.2)], null, { who: 'F', t: 'the two tents on the valley floor: she bakes, her son brings twigs' }, A],
  'M-lane-village': [-20, -540, [], [[-18.8, -549.6], [-21, -536], [-21, -521.5], [-5, -518.5]], { n: 4, who: 'F', t: 'village lane between the two houses' }, A],
  'M-lane-west': [-20, -519, [], [[18.4, -518.8], [-6, -519.4], [-36, -520.4], [-56, -520.8]], { n: 5, who: 'F', one: 1, t: 'the lane, going west; one leads a donkey' }, A],
  'M-lane-east': [-20, -517, [], [[-56, -518.6], [-36, -518.4], [-24, -517], [-2, -516.6], [14, -516.6], [19, -515.6]], { n: 5, who: 'F', one: 1, t: 'the lane, going east' }, A],
  'M-porters': [-46, -526, [], [[-46.6, -525], [-37.6, -523.6], [-36.8, -521.2], [-24, -520.8]], { n: 2, who: 'I', t: 'porters from the ox cart to the stalls: sack on the back' }, A],
  'M-water': [-45, -535, [], [[-47.2, -512], [-57, -512.6], [-60, -526], [-46.2, -548]], { n: 2, who: 'F', t: 'water from the well to the village, jar on the shoulder' }, A],
  'M-yard-road': [-80, -514, [], [[-97, -510.6], [-88, -510], [-76, -513], [-66, -520.6], [-57, -520.6]], { n: 2, who: 'W', t: 'bread and jars from the market to the builders\' yard' }, A],
  /* ── the Chuldah plaza: three stalls in one row on its south edge, six before a pilgrim festival; the stairs and 30 amot before them stay free ── */
  'P-doves': [-52, 466, [q(-52, 468.6, PI, 'sell'), q(-53.4, 463.6, 0.2), q(-50.4, 463.2, -0.2)], null, { who: 'F', t: 'dove seller and two buyers', o: [['stallyonim', -52, 466.4, 0, 3, 1.1, 1.2]] }, A2],
  'P-jars': [-40, 466, [q(-40, 468.6, PI, 'sell'), q(-41.4, 463.2, 0.2), q(-38.4, 463.6, -0.2)], null, { who: 'F', t: 'water jars: seller and two buyers', o: [['stallkadim', -40, 466.4, 0, 3, 1.1, 1.2]] }, A2],
  'P-bread': [-28, 466, [q(-28, 468.6, PI, 'sell'), q(-29.4, 463.6, 0.2), q(-26.4, 463.2, -0.2)], null, { who: 'F', t: 'bread and dates: seller and two buyers', o: [['stalllechem', -28, 466.4, 0, 3, 1.1, 1.2]] }, A2],
  'P-fest-lambs': [10, 466, [q(10, 468.6, PI, 'sell'), q(8.6, 463.4, 0.2), q(11.6, 463.2, -0.2)], null, { who: 'I', t: 'before a pilgrim festival: lambs, seller and two buyers' }, 'B'],
  'P-fest-doves': [22, 466, [q(22, 468.6, PI, 'sell'), q(20.6, 463.4, 0.2), q(23.6, 463.2, -0.2)], null, { who: 'F', t: 'before a pilgrim festival: second dove seller', o: [['stallyonim', 22, 466.4, 0, 3, 1.1, 1.2]] }, 'B'],
  'P-fest-fruit': [34, 466, [q(34, 468.6, PI, 'sell'), q(32.6, 463.4, 0.2), q(35.6, 463.2, -0.2)], null, { who: 'F', t: 'before a pilgrim festival: fruit', o: [['stallpri', 34, 466.4, 0, 3, 1.1, 1.2]] }, 'B'],
  'P-way-east': [44, 456, [], [[60, 472], [44, 456], [34, 440], [31, 433]], { n: 4, who: 'F', t: 'pilgrims to the eastern Chuldah gate' }, A2],
  /* the nine shops of the Herodian street (agent 4's C0-C8) have a seller and buyers but no table: one counter each, along the shop front */
  'S-counters': [-319.5, 140, [], null, { who: 'I', t: 'the counters of the nine shops of the street', o: [-20, 20, 60, 100, 140, 180, 220, 260, 300].map((z, i) => [['stallpri', 'stallkadim', 'stallbad', 'stalllechem', 'scaletable'][i % 5], -319.5, z, 1.57, 2.6, 1.1, 1]) }, A2],
  /* ── roads ── */
  'R-shepherd': [253, -513, [q(253, -513, -1.2)], null, { who: 'I', t: 'the shepherd of the eight sheep by the Sheep Gate road' }, A],
  'R-north': [150, -500, [], [[17.6, -515.5], [18.4, -502.6], [90, -499], [180, -498], [262, -500]], { n: 8, who: 'F', t: 'the north road along the wall to the Sheep Gate corner' }, A],
  'R-kidron': [300, 0, [], [[300, -260], [296, -200], [292, -120], [300, -40], [300, 40], [302, 120], [298, 200], [306, 280]], { n: 8, who: 'F', t: 'the Kidron road' }, A],
  /* ── agent 11's new groups ── */
  'L-ELDERS-1': [-222, 372, [q(-222, 372, -1.9), q(-219.4, 373.6, -1.9), q(-223.4, 375, -2.2), q(-220.6, 370, -1.7)], null, { who: 'I', t: 'old people who saw the first House weep (Ezra 3:12)' }, '1'],
  'L-ELDERS-8': [28, 8, [q(28, 8, -1.57), q(30.4, 9.6, -1.7), q(29.6, 6.2, -1.5), q(32, 7.4, -1.6)], null, { who: 'I', t: 'old people who saw the first House weep, before the Nikanor gate' }, '8'],
  'L-FAMILY': [-60, 389, [q(-60, 389, 0, 'hammer'), q(-57.6, 389.4, -0.4, 'kneel'), q(-62.4, 389.6, 0.4)], null, { who: 'F', t: 'a father and his two daughters lay a stone of the wall (Neh 3:12)', o: [['block', -59.6, 391.4, 0, 1.6, 0.8, 1]] }, '1'],
  'L-WAGE': [198, -14, [q(192, -15.6, 1.2, 'kneel'), q(190.6, -13, 1.57), q(194.4, -14, -1.57), q(196.6, -14, -1.57), q(198.8, -14, -1.57), q(201, -14, -1.57), q(203.2, -14, -1.57), q(205.4, -14, -1.57)], null, { who: 'W', t: 'dusk: the wages are paid on the same day (Deut 24:15), a scribe, the foreman, six in line' }, '3456789abcdef'],
  'L-HOME': [120, 120, [], [[152, 0], [176, 2], [190, 60], [186, 150], [60, 280], [31, 296]], { n: 12, who: 'W', t: 'dusk: the workers go home, tools on the shoulder, by the Chuldah gate; dawn: back' }, '3456789abcdef'],
  'L-QLOAD': [60, -404, [q(30.4, -393.3, -0.9), q(37.6, -405.6, 2.2, 'dig'), q(40.6, -401.4, -2.2, 'dig'), q(80.4, -391.3, -0.9), q(87.6, -403.6, 2.2, 'dig'), q(90.6, -399.4, -2.2, 'dig')], null, { who: 'W', t: 'the quarry: two ox carts being loaded, two drivers and four loaders' }, '2345'],
  'L-SCHOOL': [-540, -26, [q(-540, -29, 0), q(-542, -25.4, 2.6, 'kneel'), q(-540, -24.6, PI, 'kneel'), q(-538, -25.4, -2.6, 'kneel')], null, { who: 'F', t: 'mornings: a teacher and three children on the xystus' }, A2],
  'L-SHGATE-S': [-101, 434, [q(-110.4, 434.4, 0), q(24, 434.4, 0)], null, { who: 'Lg', t: 'Shabbat: a Levite at each Chuldah gate, no loads go in (Neh 13:19-22)' }, 'B'],
  'L-SHGATE-N': [256, -494, [q(252, -495, 0), q(256, -495, 0)], null, { who: 'Lg', t: 'Shabbat: two Levites at the Sheep Gate corner' }, 'B'],
  'L-SHABBAT-1': [-90, 455, [], [[-150, 456], [-100, 448], [-94, 436]], { n: 12, who: 'F', t: 'Shabbat: families without loads, up to the Chuldah gate' }, 'B'],
  'L-SHABBAT-2': [-60, 220, [], [[-101, 298], [-66, 230], [-70, 176], [-38, 104]], { n: 12, who: 'F', t: 'Shabbat: families without loads, from the Chuldah gate to the courts' }, 'B'],
  /* two Levite overseers beside the biggest work of each stage (Ezra 3:8-9) */
  'L-LEVI-1': [-272, 352, [q(-272, 352, -1.9), q(-272.5, 353.6, -2.1)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, '1'],
  'L-LEVI-2': [-206, -30, [q(-206, -30, 1.2), q(-205.4, -31.6, 1.0)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, '2'],
  'L-LEVI-3': [144, 12, [q(144, 12, 1.2), q(144.6, 10.4, 1.0)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, '3'],
  'L-LEVI-4': [-100, -103, [q(-100, -103, 0.4), q(-98.4, -103.7, 0.2)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, '4'],
  'L-LEVI-5': [80, -29, [q(80, -29, 2.6), q(78.5, -29.9, 2.4)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, '5'],
  'L-LEVI-6': [19, -13, [q(19, -13, -1.2), q(19.6, -11.4, -1.4)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, '6'],
  'L-LEVI-7': [-90, 44, [q(-90, 44, 0.6), q(-88.6, 43.0, 0.4)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, '7'],
  'L-LEVI-89ab': [-58, -10, [q(-58, -10, 1.5), q(-57.9, -11.7, 1.3)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, '89ab'],
  'L-LEVI-c': [-46, 43, [q(-46, 43, -1.2), q(-45.4, 44.6, -1.4)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, 'c'],
  'L-LEVI-d': [-40, -22, [q(-40, -22, -1.5), q(-39.9, -20.3, -1.7)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, 'd'],
  'L-LEVI-e': [-93, -38, [q(-93, -38, -1.6), q(-93.0, -36.3, -1.8)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, 'e'],
  'L-LEVI-f': [-140, -46, [q(-140, -46, -1.2), q(-139.4, -44.4, -1.4)], null, { who: 'Ls', t: 'two Levite overseers beside the biggest work (Ezra 3:8-9)' }, 'f'],
  /* the stone's way from the quarry to the yards once the Mount is flat (stage 1 keeps the quarry road, BOOK.s01.site.road): right-hand lanes */
  'L-QROAD-down': [-8, -330, [], [[24, -388], [-8, -330], [-12, -230], [-30, -133]], { n: 1, who: 'W', wide: 2.4, one: 1, t: 'an ox cart comes down with a stone, a driver beside the left ox' }, '2345'],
  'L-QROAD-up': [-2, -330, [], [[-24, -133], [-6, -230], [-2, -330], [30, -388]], { n: 1, who: 'W', wide: 2.4, one: 1, t: 'an ox cart goes up empty' }, '2345'],
  'L-QDON': [8, -330, [], [[44, -386], [8, -330], [4, -230], [-10, -133]], { n: 2, who: 'W', wide: 0.9, t: 'a string of three donkeys with sand and lime, two drivers' }, '2345'],
  'L-JAFFA-yard': [-46, -138, [q(-53, -134.6, -1.57), q(-41.2, -141.4, -1.2, 'unload'), q(-41.2, -134.6, -1.9, 'unload'), q(-34.2, -141, -1.57, 'unload')], null, { who: 'W', t: 'cedar from Jaffa (Ezra 3:7) comes off the cart: a driver, three unload; the carts come by the causeway and the Kiponus gate on the supply lane' }, '4567def'],
  'L-WELL2': [-36, -511, [q(-36.4, -512, -2), q(-36.2, -506, -2.4)], null, { who: 'F', t: 'dusk: two more women come out to draw (Gen 24:11)' }, A],
};
/** small moves for groups of agent 4's file (04-olam-male.md section 6): d = the whole group with its things by [dx, dz]; lap = a new path */
export const FIX4 = {
  P12: { d: [14, 1] }, 's5#2': { d: [-5, 0] }, 's13#2': { d: [-4, 2] }, 's14#10': { d: [6, 8] }, 's15#3': { d: [-2, 2] }, O2: { d: [0, -2] }, C43: { d: [-1.4, 0] }, 'day#27': { d: [-6, 0] }, 's14#14': { d: [0, -1] }, 's15#7': { d: [0, -1] }, 's6#8': { d: [0, -1] }, 's7#9': { d: [0, -2] }, 's8#17': { d: [0, -2] },
  's1#5': { d: [0, -1] }, 's1#9': { d: [1, -1] },
  'day#17': { lap: [[31, 312], [120, 300], [215, 240], [215, 0], [215, -300], [0, -330], [-180, -300], [-190, -250], [-235, -190], [-235, 0], [-230, 250], [-101, 312]] },
  C30: { lap: [[-535, 24], [-520, 24], [-492, 24], [-476, 24]] },
};
/* ── batim ── the houses of Jerusalem (src/batim.js). seed = all the houses built there stand by it, the same in every run. models = the approved
 * models, a fixed address each: [model, x, z, yaw (its door's side), width, depth, height]; found once by tools/batim-ktovot.mjs, tested against
 * the walls, streets, roads, pools and every address above. ⚑ illustration */
export const BATIM = {
  seed: 7311,
  models: [
    ['koma', -290.8, 996.4, -1.564, 15.3, 15.5, 13.2],
    ['koma', -347.1, 559.9, 1.678, 18.5, 15.5, 13.2],
    ['chanut', -333.6, 705.7, 1.642, 8.8, 7.2, 8.2],
    ['chanut', -334.3, 696.8, 1.642, 8.8, 7.2, 8.7],
    ['chanut', -329.9, 1149.2, 1.544, 8.2, 7.2, 8.2],
    ['chanut', -329.7, 1140.9, 1.544, 8.2, 7.2, 8.7],
    ['koma', -309.5, 550.1, -1.463, 18.5, 15.5, 13.2],
    ['koma', -330.6, 861.6, 1.577, 18.5, 15.2, 13.2],
    ['chanut', -325.8, 992.3, 1.577, 9.5, 7.2, 8.2],
    ['chanut', -325.9, 982.7, 1.577, 9.5, 7.2, 8.7],
    ['chanut', -304.7, 675, -1.499, 9.3, 7.2, 8.2],
    ['chanut', -304, 684.4, -1.499, 9.3, 7.2, 8.7],
    ['koma', -353.1, 509.9, 1.678, 15.8, 15.5, 13.2],
    ['chanut', -327.6, 829.1, 1.617, 9.4, 7.2, 8.2],
    ['chanut', -328.1, 819.6, 1.617, 9.4, 7.2, 8.7],
    ['chanut', -317.9, 506.4, -1.463, 8.3, 7.2, 8.2],
    ['chanut', -317, 514.7, -1.463, 8.3, 7.2, 8.7],
    ['chanut', -325.8, 1033.6, 1.544, 9.1, 7.2, 8.2],
    ['chanut', -325.6, 1024.4, 1.544, 9.1, 7.2, 8.7],
    ['koma', -334.4, 1179.8, 1.527, 15.6, 15.5, 13.2],
    ['koma', -306.9, 589.5, -1.499, 18.5, 15.5, 13.2],
    ['koma', -340.1, 667.3, 1.642, 17.3, 15.5, 13.2],
    ['koma', -291, 1035, -1.597, 18, 15.5, 13.2],
    ['koma', -348.6, -264.4, 0.152, 14.8, 15.5, 13.2],
    ['chanut', -349, 150.5, 3.211, 13.9, 7.2, 8.2],
    ['koma', -291.6, 885.3, -1.564, 18.5, 15.5, 13.2],
    ['chanut', -300.7, 730.6, -1.524, 8.1, 7.2, 8.2],
    ['chanut', -300.3, 738.8, -1.524, 8.1, 7.2, 8.7],
    ['chanut', -340.5, 601.3, 1.642, 8.2, 7.2, 8.2],
    ['chanut', -341.1, 593, 1.642, 8.2, 7.2, 8.7],
    ['koma', -351.1, -401.4, 0.244, 18.5, 15.5, 13.2],
    ['koma', -378.4, 479.3, 3.136, 13, 13, 13.2],
    ['chatzer', -352.5, -300.3, 3.281, 15.4, 14, 7.4],
    ['koma', -352.7, 58.1, 3.116, 15, 14.3, 13.2],
    ['koma', -332.6, 1109.9, 1.544, 16.3, 15.5, 13.2],
    ['chanut', -354.1, 96.6, 0.008, 14.2, 7.2, 8.2],
    ['chatzer', -274.3, 713.5, -0.067, 15.2, 14, 7.4],
    ['koma', -350.2, -501.2, 0.325, 13, 13, 13.2],
    ['koma', -354.7, 20.7, 3.119, 15.1, 13.9, 13.2],
    ['koma', -355.3, 194.9, 3.261, 14.4, 15.5, 13.2],
    ['koma', -355.1, -172.7, 0.305, 15.6, 15.5, 13.2],
    ['chatzer', -355.6, -105.2, 0.33, 20.1, 14, 7.4],
    ['koma', -357.7, -336.7, 0.155, 16.2, 15.5, 13.2],
    ['chatzer', -358.4, 130.4, 0.067, 13.8, 14, 7.4],
    ['chatzer', -358.3, -437.7, 0.293, 18.5, 14, 7.4],
    ['koma', -359.3, -15.1, 0.014, 15.1, 15.5, 13.2],
    ['chanut', -357.1, 235.3, 3.271, 7.5, 7.2, 8.2],
    ['chanut', -364.6, 236.2, 3.271, 7.5, 7.2, 8.7],
    ['koma', -362, 319.6, 0.053, 15.5, 15.5, 13.2],
    ['koma', -285.9, 529.7, -0.174, 16.4, 15.3, 13.2],
    ['chanut', -325.9, 903.3, 1.577, 10, 7.2, 8.2],
    ['chanut', -326, 893.2, 1.577, 10, 7.2, 8.7],
    ['koma', -362.3, 276.4, 0.106, 15.5, 15.5, 13.2],
    ['koma', -363.1, -215.1, 0.268, 15, 15.5, 13.2],
    ['koma', -284.3, 499.2, 2.928, 13, 13, 13.2],
    ['koma', -365.1, -473, 3.472, 18.5, 15.5, 13.2],
    ['koma', -382.3, 564.6, 0.072, 14.2, 15.5, 13.2],
    ['chanut', -325.8, 953.6, 1.577, 8.6, 7.2, 8.2],
    ['chanut', -325.9, 945, 1.577, 8.6, 7.2, 8.7],
    ['chatzer', -379.8, 519.9, 3.193, 14.6, 14, 7.4],
    ['koma', -367.8, -148.2, 0.352, 18.5, 15.5, 13.2],
    ['koma', -334.6, 754.5, 1.617, 16.7, 15.4, 13.2],
    ['chanut', -275.4, 671.3, -0.045, 7.5, 7.2, 8.2],
    ['chanut', -267.8, 671.6, -0.045, 7.5, 7.2, 8.7],
    ['chatzer', -270.4, 552.1, 2.972, 15.2, 14, 7.4],
    ['chanut', -307, 640.4, -1.499, 8.2, 7.2, 8.2],
    ['chanut', -306.4, 648.6, -1.499, 8.2, 7.2, 8.7],
    ['chatzer', -371.9, 391.2, 3.114, 15.1, 14, 7.4],
    ['chatzer', -385.8, 451.9, 0.053, 18.7, 14, 7.4],
    ['koma', 174.8, 478.9, 3.146, 15.2, 15.5, 13.2],
    ['koma', 119.2, 480.3, 3.108, 16.3, 15.5, 13.2],
    ['koma', 241.8, 481.3, -0.018, 18.5, 15.5, 13.2],
    ['koma', -336.5, 1214.6, 1.527, 18.5, 15.5, 13.2],
    ['chatzer', -248.2, 688.7, -0.066, 20.2, 14, 7.4],
    ['chatzer', 81.2, 488.3, -0.074, 17.1, 14, 7.4],
    ['chatzer', -236.2, 1158.5, 2.962, 14.7, 14, 7.4],
    ['chatzer', 198.2, 494.5, 3.131, 19.6, 14, 7.4],
    ['chatzer', -232.7, 710.9, 3.058, 14.2, 14, 7.4],
    ['chatzer', -389.4, -529.4, 0.389, 16, 14, 7.4],
    ['chatzer', 262.8, 503.4, 3.106, 15.3, 14, 7.4],
    ['chatzer', -246.1, 647.1, 3.06, 20.2, 14, 7.4],
    ['chatzer', -39.1, 505.5, 3.098, 19.7, 14, 7.4],
    ['chatzer', -2.2, 514.9, -0.039, 13.8, 14, 7.4],
    ['chatzer', -146.6, 516, 3.005, 19.3, 14, 7.4],
    ['chatzer', -230, 518.2, 2.903, 14.4, 14, 7.4],
    ['chatzer', 133.8, 517.9, 3.077, 15.7, 14, 7.4],
    ['chatzer', -217.6, 1118.7, 3.024, 17.9, 14, 7.4],
    ['chatzer', 126.7, -603.5, 3.111, 21, 14, 7.4],
    ['chatzer', -220, 953.3, -0.225, 18.9, 14, 7.4],
    ['chatzer', 78.6, 523.4, -0.065, 17.3, 14, 7.4],
    ['chatzer', -227.7, 586.5, 2.948, 14.4, 14, 7.4],
    ['chatzer', -213.1, 691.6, -0.106, 19.3, 14, 7.4],
    ['chatzer', -125.7, -606.4, -0.102, 21, 14, 7.4],
    ['chatzer', 157.4, 534.5, -0.07, 20.2, 14, 7.4],
  ],
};
