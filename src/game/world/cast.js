/* ── tzevet-5 ── world/cast.js — agent 11: who stands in each group, by name and not by lottery (docs/brainstorm/tzevet/11-higayon-anashim.md).
 * The fixed people first, "/" then the walkers. ANASHIM = agent 4's tables with agent 12's small moves and places and these bodies. */
import { PEOPLE } from './people.js';
import { GROUPS, FIX4, MEN } from './ktovot.js';
export const ID = { bc:'banai-chason', ub:'uman-bniya', na:'naar-avoda', nz:'naar-zakan-avoda', mg:'menahel-avoda', ga:'naara-avoda', so:'socher', or:'ole-regel', ok:'ole-regel-kehe', oz:'ole-regel-zaken',
  wo:'olat-regel', wi:'isha-ola-regel', wc:'naara-chag', ya:'yalda-a', yb:'yalda-b', bk:'yeled-kehe', kb:'kohen-tzair-bahir', kk:'kohen-tzair-kehe', ks:'kohen-shura', nk:'naar-kehuna', kz:'naar-zakan-kehuna', km:'kohen-memune', lm:'levi-meshorer', ls:'levi-shoer', zw:'isha-ola-regel+old' };
export const CITY = [
/*0 cloth*/'so wi wo', /*1 bread*/'wi or', /*2 jars*/'oz wo yb', /*3 oil*/'ok wi', /*4 doves*/'mg wo bk', /*5 sandals*/'so or', /*6 fruit*/'wo zw ya', /*7 lamps*/'oz wc', /*8 spices*/'ok wi or',
/*9 lane by the shops, 12*/'/ ok wi yb or oz bk wo bc na zw ya so', /*10 southward 12*/'/ or wo ya ok bk nz oz wi yb ub wc mg', /*11 pilgrims by the wall 10*/'/ ok wi bk oz zw or wo yb ya ls',
/*12 price*/'so ok', /*13 mother + 2 children*/'wi yb bk', /*14 porter*/'bc nz', /*15 water seller*/'na oz', /*16 hand on the stones*/'oz or wo', /*17 donkey + boy*/'ok bk', /*18 two women*/'wo zw',
/*19 blind man + coin*/'oz wc', /*20 children nuts*/'bk ya yb', /*21 scribe + woman*/'so wo', /*22 rest*/'or ok', /*23 weaver + buyer*/'mg wi', /*24 father, son, daughter*/'ok bk ya', /*25 ask a Levite*/'ls or wi',
/*26 foot of the stair 3+3*/'oz zw ya / ok wi yb', /*27 causeway in 8*/'/ ok bk wo yb or oz wi na', /*28 causeway out 6*/'/ oz ok zw ya bc or', /*29 xystus: elder + pupils*/'oz or ok bk', /*30 xystus 3+3*/'so mg or / ok wi wc',
/*31 valley street 8*/'/ ok ub wo ya oz bk wi so', /*32 cistern*/'wi wo yb', /*33 stall*/'ok wi or', /*34 potter smith buyer*/'nz bc or', /*35 two children + mother*/'bk ya wi', /*36 lane 4*/'/ wo zw or yb',
/*37 mikveh 3+5*/'or ok oz / or wi yb ok bk', /*38 dove seller*/'so wo ok', /*39 jars 3+4*/'wi wc or / oz zw ok ya', /*40 family eats*/'wo ok bk yb', /*41 man of Jerusalem + 5*/'mg or ok wo bk zw', /*42 bread and dates*/'wi or ya',
/*43 shepherd + buyer*/'ok or', /*44 three men, wet hair*/'or ok nz', /*45 old man, 2 grandchildren*/'oz bk ya', /*46 north road 8*/'/ ok bk wi yb or ub oz zw' ];
export const MARKET = [ /*0 fish*/'wo oz wc', /*1 pottery*/'or wi yb', /*2 grain*/'ok nz zw', /*3 well*/'wi wo yb wc ya', /*4 donkey drivers*/'ok na', /*5 eggs and herbs*/'wo zw or ya', /*6 elders talk*/'oz mg or', /*7 sheep*/'ok or bk',
  /*8 spinners*/'zw wi ya', /*9 camp store 4+1*/'ga ub nz mg / na', /*10 tents*/'wi bk', /*11 village lane 4*/'/ wo yb or zw', /*12 lane west 5*/'/ oz wi bk ok wc', /*13 lane east 5*/'/ or wo ya so nz', /*14 porters*/'/ bc na', /*15 water*/'/ wc wo' ];
export const OUTX = { P2:'or wi bk ya', P6:'wi ga ub na', P8:'oz wo yb ok', P10:'ok wi yb bk', P11:'wo ga bc nz', P13:'mg so', P15:'oz mg' };
export const DAY = [ /*0 ma'amad 24, men only*/'or ok oz so or ok mg oz or so ok or oz ok or mg so or ok oz or ok so or', /*1 duchan 12*/'lm lm lm lm lm lm lm lm lm lm lm lm', /*2 lamb 6*/'ks kz nk kk kz ks', /*3 rinse*/'nk ks kz', /*4 limbs 6*/'ks kk nk kz ks nk', /*5 altar top 4*/'kz ks kk nk',
  /*6 laver*/'nk ks', /*7 salt, rinse*/'kz nk ks', /*8 gatekeepers 8*/'ls ls ls ls ls ls ls ls', /*9 wood, blemish 6*/'ks kz nk ks kz km', /*10 nazirites cook 4*/'ok or nz or', /*11 wine and oil 3+1 (kohanim)*/'kz ks nk / kk', /*12 lepers*/'or ok oz',
  /*13 women court north 7*/'wo ya or zw wi bk ok', /*14 south 6*/'wi yb wc zw wo oz', /*15 in by the east gate 8*/'/ or wo ya ok bk zw oz wi', /*16 out 5*/'/ oz ok wi yb or', /*17 round the Mount 24*/'/ or wo ya ok bk oz zw or wi yb so ok wc wo oz or bk ok wi ya or nz zw ok',
  /*18 elder, 3 children... boys*/'oz bk na nk ok', /*19 family looks up*/'or wi bk ya', /*20 women at the steps*/'wo wi zw yb wc', /*21 owners of offerings*/'or ok so wo', /*22 bird-pair chest*/'wi wo wc', /*23 two Levites*/'ls lm', /*24 nazirites*/'nz or ok',
  /*25 rest*/'or wo ok oz', /*26 grandmother + 2 girls*/'zw ya yb', /*27 wood 2+4*/'ks kz / bc na nz ub', /*28 owners go up 3 (men)*/'/ or ok oz', /*29 trumpets*/'ks kz', /*30 waiting kohanim*/'nk ks kz', /*31 sandals off*/'ok or wo bk', /*32 Levite asks a man and his son*/'ls or bk',
  /*33 family with a lamb*/'ok wi bk yb', /*34 pilgrims from the south gates*/'oz or wo ya', /*35 three women*/'wi wo zw', /*36 scholars*/'oz mg or bk', /*37 elder teaching*/'oz or ok so bk' ];

/* agent 12's new groups: the market by its theme, the rest by who they are */
const NEW = {
  'M-sell-fish': 'so', 'M-buy-fish': 'wo oz wc', 'M-sell-jars': 'mg', 'M-buy-jars': 'or wi yb', 'M-elders': 'oz mg or', 'M-sheep': 'ok or bk', 'M-spin': 'zw wi ya', 'M-yard': 'ga ub nz mg ub na', 'M-tents': 'wi bk',
  'M-eggs': 'wo zw or ya', 'M-drivers': 'ok na nz', 'M-carter': 'ok', 'M-lane-village': '/ wo yb or zw', 'M-lane-west': '/ oz wi bk ok wc', 'M-lane-east': '/ or wo ya so nz', 'M-porters': '/ bc na', 'M-water': '/ wc wo', 'M-yard-road': '/ nz ub',
  'P-doves': 'so wo ok', 'P-jars': 'mg wi or', 'P-bread': 'wi or ya', 'P-fest-lambs': 'so ok bk', 'P-fest-doves': 'mg zw or', 'P-fest-fruit': 'wo ok yb', 'P-way-east': '/ ok wi bk oz',
  'R-shepherd': 'ok', 'R-north': '/ ok bk wi yb or ub oz zw', 'R-kidron': '/ or wo ya oz ok wc nz so', 'L-ELDERS-1': 'oz mg oz or', 'L-ELDERS-8': 'oz mg oz or', 'L-FAMILY': 'or wc ya', 'L-SCHOOL': 'oz bk ya yb', 'L-WELL2': 'wi wc',
};
/* groups of one hour or one day (dusk, Shabbat, a festival) wait for their own switch: always there, they would tell a wrong story */
const HOUR = /^(L-WAGE|L-HOME|L-SHGATE|L-SHABBAT|L-WELL2|P-fest)/;
const KIDS = { ya: 0.72, yb: 0.66, bk: 0.74, nz: 0.92, na: 0.9 };
const bodies = (t) => t.replace('/', ' ').trim().split(/\s+/).map((k) => [ID[k].replace('+old', ''), KIDS[k]]);
const move = (key, g) => {
  const f = FIX4[key]; if (!f) return g; const [dx, dz] = f.d || [0, 0], o = { ...(g[4] || {}) };
  if (o.o) o.o = o.o.map((q) => [q[0], q[1] + dx, q[2] + dz, ...q.slice(3)]);
  return [g[0] + dx, g[1] + dz, g[2].map((m) => [m[0] + dx, m[1] + dz, ...m.slice(2)]), f.lap || (g[3] && g[3].map((q) => [q[0] + dx, q[1] + dz])), o];
};
const put = (g, t) => (t ? [g[0], g[1], g[2], g[3], { ...(g[4] || {}), cast: bodies(t) }] : g);
const list = (name, L, C) => L.map((g, i) => put(move(name === 'city' ? 'C' + i : name + '#' + i, g), C && C[i]));
const S = {}; for (const k of ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's12', 's13', 's14', 's15']) S[k] = list(k, PEOPLE[k]);
const CITY_OUT = [38, 39, 42, 46];   // (their places in agent 12's table: P- and R-)
const extra = Object.entries(GROUPS).filter(([k]) => !HOUR.test(k)).map(([k, g]) => [...put(g.slice(0, 5), NEW[k]), g[5]]);
export const ANASHIM = { ...PEOPLE, ...S,
  OUT: Object.fromEntries(Object.entries(PEOPLE.OUT).map(([k, g]) => [k, put(move(k, g), OUTX[k])])),
  day: list('day', PEOPLE.day, DAY),
  city: list('city', PEOPLE.city, CITY).filter((g, i) => !CITY_OUT.includes(i)),
  market: extra.filter((g) => /^[02]1?2?3456789abcdef/.test(g[5])).map((g) => { const o = { ...g[4], late: g[5][0] === '2' }; return [g[0], g[1], g[2], g[3], o]; }),
  crews: [...extra.filter((g) => !/^[02]1?2?3456789abcdef/.test(g[5])), ...MEN().map(([, g, st]) => [...g, st])],
};
