/* ── m168n (build 168) ── game/olam/hamon.js — "עיר שוקקת" (ירון 16.12: "שיהיה תחושת עושר אנושי שיהיה עיר מגניבה ושוקקת";
 * short brainstorm docs/brainstorm/ir-shokeket: ChatGPT, Gemini and Perplexity all put the market's trade, the caravans and the
 * builders' crews first, and "every figure holds a thing or goes from A to B"). The people round the world's props, each doing
 * a real thing (no idle figures):
 *   · the market (BOOK.hamon): sellers behind the fish and pottery stalls and the grain sacks, offering and weighing; buyers
 *     walking the lane with a basket or a jar, stopping at a stall; women drawing water at the well; grinding at the big mill
 *     and at the village's hand mill; porters carrying sacks and jars between the cart and the stalls; villagers going between
 *     the houses and the lane.
 *   · the roads: from the market east past the pens toward the Mount's north, and along the Kidron road by the olives.
 *   · the city: the stepped street from Siloam up to the Chuldah plaza (city.js PLAN.STEPPED + OPHEL), pilgrims and townsfolk
 *     both ways, most of them in small groups (a family, two friends).
 *   · the builders' world while it is being built (life.phase 'build'): a supply train of ox carts always on its way (crews.js
 *     caravan 'wagons', restarted when it is back) — the player is never the only one building.
 * One actors.js instance (one draw call per dress kind in view + one for the items); the near ones are Meshy figures by
 * crowd-dmut (each person keeps the face chosen here: a.dmutId). Nobody by night but the well at dusk; groups on a lap fade in
 * at its start and out at its end. The ground under a path is read once from the world (the market's floor, the street's
 * steps) and kept. ?hamon=0 = the world as before. ── /m168n ── */
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-7 ──
import { GOVA1 } from '../dmuyot/gova.js'; import { duchanAt, leviId } from './leviim/duchan.js'; import { HARKEV } from './leviim/nagan.js';   // ── leviim ──
import { TZ5 } from './tnu-tzevet.js';   // ── tzevet-5 ── (one switch: ?tzevet=0 = as before)
import * as THREE from 'three';
import { BOOK } from '../world/grid.js';
import { OR } from './tnu-or.js';
import { dvarim, isKind } from './tnu-dvarim.js';   // ── tzevet-10 ── (each thing its own body)
import { createProps, MNOF } from './hamon-props.js';
import { PLAN } from '../../city.js';
import { terrainH } from '../../world.js';
import { ANASHIM as PEOPLE } from '../world/cast.js';
import { PROPS as PROPS5 } from '../world/ktovot.js';   // ── tzevet-5 ── (tested places of the machines)   // ── tzevet-4 ── the tables of 04-olam-male.md, section 6

export function hamonOn() { try { return !/[?&#]hamon=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } }

const PIL = ['#8C5A3C', '#3F5F8C', '#7A3E3E', '#C9A66B', '#556B3A', '#E0D7C5', '#6B4E7A', '#B55A3A', '#D8C9A8', '#9E7B4F'];
const SELLERS = ['socher', 'ole-regel-zaken', 'menahel-avoda'];
const PORTERS = ['banai-tzair-yarok', 'ole-regel-kehe', 'uman-bniya', 'banai-chason'];
const KOHEN_IDS = ['kohen-tzair-bahir', 'kohen-tzair-kehe', 'kohen-shura', 'naar-kehuna', 'kohen-zaken'];   // ── tzevet-4 ──
const CREW_IDS = ['banai-tzair', 'uman-bniya', 'banai-tzair-kachol', 'banai-chason', 'banai-tzair-adom', 'naar-avoda', 'banai-tzair-yarok', 'banai-zaken']   /* (menahel-avoda's striped robe read as a pilgrim) */;   // ── prusa1 ── (work clothes only: the robed pilgrims' faces read as passers-by in the quarry) ── /prusa1 ──   // ── m168n ── (stage 1's crews: the builders' faces)

export function createHamon({ scene, camera: cam0, life, crews, createActors }) {
  let camera = cam0;
  if (!hamonOn() || !BOOK.hamon || !createActors) return null;
  const H = BOOK.hamon;
  const NEWP = (() => { try { return !/[?&#](olam=old|tnufa=0)\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();   // ── tzevet-4 ── ?olam=old = the people of BOOK.hamon as before
  // the ground under a point, as the world draws it (the market's floor, the street's steps), cached on a 2-amah grid
  const FEET = (() => { try { return !/[?&#]feet=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();   // ── tzevet-2 ── (feet on the ground: ?feet=0 = as before)
  const gcache = new Map();
  const ground = (x, z) => {
    const k = Math.round(x / 2) * 100000 + Math.round(z / 2);
    let y = gcache.get(k);
    if (y === undefined) {
      try { const f = globalThis.__OLAM && globalThis.__OLAM.floor ? globalThis.__OLAM.floor(x, z) : null; if (FEET && !Number.isFinite(f)) return terrainH(x, z); y = Number.isFinite(f) ? f : terrainH(x, z); } catch (e) { y = terrainH(x, z); }   // ── tzevet-2 ── (D2-154: before the floor reader starts the valley's −50 came back and was remembered for 20 s: every man stood 50 under the ground) ──
      gcache.set(k, y);
    }
    return y;
  };
  if (TZ5) setInterval(() => { let n = Math.ceil(gcache.size / 20); for (const k of [...gcache.keys()]) { if (n-- <= 0) break; gcache.delete(k); } }, 1000); else   // ── tzevet-5 ── (R07: every 20 s all floors were read again in one frame: the whole world stuttered)
  setInterval(() => gcache.clear(), 20000);   // (the stages cut and fill the hill as they open: read it again now and then)
  const actors = createActors({ scene, camera, ground, max: 240, maxItems: 72, dmutMax: 90 });   // ── tnufa ── (was 96 / 40: the builders' gangs)
  let seed = 3131;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const people = [], acts = [];
  const person = (kind, x, z, o = {}) => {
    const a = actors.add(kind, x, z, { yaw: o.yaw || 0, item: o.item, col: o.col || (kind === 'pilgrim' || kind === 'woman' ? pick(PIL) : undefined), col2: o.col2, scale: o.scale, fadeIn: true });
    if (o.id) a.dmutId = o.id;
    people.push(a); return a;
  };
  // a lap along a path, both ways or one way, fading at the ends; `pre` starts the first lap partway, already in view
  const lap = (a, pts, speed, o = {}) => {
    a.hamonLap = true;
    const L = { st: 'wait', t: o.delay || 0, back: !!o.back };
    acts.push({ a, update(dt) {
      if (L.st === 'wait') {
        L.t -= dt; if (L.t > 0 || a.s1off) return;
        let P = o.both && L.back ? o.back2 || pts.slice().reverse() : pts;
        if (o.pre !== undefined) { const i = Math.max(1, Math.min(P.length - 1, Math.round(o.pre * (P.length - 1)))); P = P.slice(i - 1); o.pre = undefined; a.vis = 1; }
        a.x = P[0][0]; a.z = P[0][1]; a.yaw = Math.atan2(P[1][0] - P[0][0], P[1][1] - P[0][1]); a.visT = 1; L.st = 'walk';
        actors.walk(a, P.slice(1), speed * (0.9 + rnd() * 0.2)).then(() => {
          if (!a.alive) return;
          if (o.stopAt) { L.st = 'stop'; L.t = 2 + rnd() * 3; actors.pose(a, 'offer'); return; }
          L.st = 'out'; a.visT = 0; L.t = 0.8;
        });
      } else if (L.st === 'stop') { L.t -= dt; if (L.t <= 0) { actors.pose(a, 'stand'); L.st = 'out'; a.visT = 0; L.t = 0.8; } }
      else if (L.st === 'out') { L.t -= dt; if (L.t <= 0) { L.back = !L.back; L.st = 'wait'; L.t = (o.gap || 3) * (0.5 + rnd()); } }
    } });
  };
  // ── tzevet-4 ── a road cut into steps of 6 amot, so that n walkers start evenly spread along it and not at its few corners
  const dense = (P) => { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
  // everyone keeps to his right hand: those who go and those who come pass each other 1.2 to 2.2 amot apart; one carrier alone walks in the middle (narrow doors); equal speed in equal lanes, so nobody walks through a man before him
  const side = (P, s) => (s ? P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / L * s, p[1] + (b[0] - a[0]) / L * s]; }) : P);
  const road = (a, P0, v, k, n, one, gap) => { const D = dense(P0), j = one ? k % 3 : (k >> 1) & 1, w = n < 2 ? 0 : one ? (j - 1) * 0.6 : 0.6 + 0.5 * j; lap(a, side(D, w), v + 0.2 * j, { both: !one, back: !one && k % 2 === 1, back2: one ? null : side(D.slice().reverse(), w), pre: (k + 0.5) / n, gap }); };
  // a figure at work in one place: a cycle of poses (the seller offering and weighing, the woman drawing, the miller grinding)
  const work = (a, cycle, every = 2.4) => {
    let t = rnd() * every, i = 0;
    acts.push({ a, update(dt) { t -= dt; if (t > 0) return; t = every * (0.7 + rnd() * 0.6); i = (i + 1) % cycle.length; const c = cycle[i]; if (c.look !== undefined) a.yaw = c.look; actors.pose(a, c.pose || 'stand'); } });
  };

  /* ── the market ── */
  (NEWP ? [] : H.sell).forEach(([x, z, yaw], i) => { const a = person('pilgrim', x, z, { yaw, id: SELLERS[i % SELLERS.length], item: i === 2 ? 'bowl' : null }); a.dmutAct = 'idle'; work(a, [{ pose: 'offer' }, { pose: 'talk', look: yaw + 0.5 }, { pose: 'stand', look: yaw }, { pose: 'point' }, { pose: 'offer', look: yaw - 0.4 }]); });
  (NEWP ? [] : H.well).forEach(([x, z, yaw], i) => { const a = person('woman', x, z, { yaw, item: 'jar' }); a.dmutAct = i === 0 ? 'pull' : 'idle'; work(a, [{ pose: 'lift' }, { pose: 'carry' }, { pose: 'bow' }], 2.0); });
  H.mill.forEach(([x, z, yaw], i) => { const a = person(i === 0 ? 'worker' : 'woman', x, z, { yaw, id: i === 0 ? 'banai-chason' : undefined }); a.dmutAct = i === 0 ? 'push' : 'kneel'; work(a, i === 0 ? [{ pose: 'carry' }, { pose: 'lean' }] : [{ pose: 'sit' }, { pose: 'kneel' }], 1.3); });
  if (!NEWP) for (let k = 0; k < 6; k++) { const a = person(k % 3 === 2 ? 'woman' : 'pilgrim', H.buy[0][0], H.buy[0][1], { item: pick(['bowl', 'jar', 'bread', null]) }); a.visT = 0; a.vis = 0; lap(a, H.buy, 2.1, { both: true, delay: k * 2.4, pre: k / 6, stopAt: k % 2 === 0, gap: 4 }); }
  if (!NEWP) for (let k = 0; k < 3; k++) { const a = person('worker', H.porter[0][0], H.porter[0][1], { id: PORTERS[k], item: k === 1 ? 'jar' : 'log' }); a.visT = 0; a.vis = 0; a.dmutAct = 'carry'; lap(a, H.porter, 1.8, { both: true, delay: k * 3.5, pre: k / 3, gap: 2.5 }); }
  if (!NEWP) for (let k = 0; k < 3; k++) { const a = person(k === 1 ? 'woman' : 'pilgrim', H.village[0][0], H.village[0][1], { item: k === 2 ? 'bowl' : null, scale: k === 0 ? 0.78 : undefined }); a.visT = 0; a.vis = 0; if (k === 0) a.young = true; lap(a, H.village, k === 0 ? 3.2 : 2.0, { both: true, delay: k * 4, pre: k / 3, gap: 5 }); }
  /* ── the roads ── */
  if (!NEWP) for (let k = 0; k < 6; k++) { const a = person(k % 2 ? 'woman' : 'pilgrim', H.north[0][0], H.north[0][1], { item: pick(['bowl', 'jar', null]) }); a.visT = 0; a.vis = 0; lap(a, H.north, 2.3, { both: true, delay: k * 5, pre: k / 6, gap: 4 }); }
  for (let k = 0; k < 8; k++) { const a = person(k % 4 === 3 ? 'worker' : k % 3 === 1 ? 'woman' : 'pilgrim', H.kidron[0][0], H.kidron[0][1], { item: pick(['bowl', 'jar', null]), id: k % 4 === 3 ? 'ole-regel-kehe' : undefined }); a.visT = 0; a.vis = 0; lap(a, H.kidron, 2.2, { both: true, delay: k * 4, pre: k / 8, gap: 4 }); }
  (NEWP ? [] : H.tents).forEach(([x, z, yaw], i) => { const a = person(i ? 'woman' : 'pilgrim', x, z, { yaw, item: i ? 'bread' : 'jar' }); work(a, [{ pose: 'sit' }, { pose: 'offer' }, { pose: 'talk' }], 3); });
  // ── tzevet-4 ── the city and the market (tables C and M): fixed places and lanes, by day, in every stage and in Phase B
  if (NEWP) for (const G of [...PEOPLE.city, ...PEOPLE.market]) {
    const w = G[4].who || 'F', late = !!G[4].late || (G[0] < -295 && G[0] > -400), CB = G[4].cast, idc = (i, d) => (CB ? CB[i % CB.length][0] : d), scc = (i, d) => (CB ? CB[i % CB.length][1] : d);   // (the Herodian street and the causeway lie on the western fill: not in stages 0-1)
    const body = (i) => (w === 'W' ? 'worker' : w === 'F' && i % 3 !== 1 ? 'woman' : 'pilgrim');
    G[2].forEach(([x, z, yaw, act], i) => { const a = person(body(i), x, z, { yaw, id: idc(i, w === 'W' ? CREW_IDS[i % CREW_IDS.length] : undefined), scale: scc(i, w === 'F' && i % 3 === 2 ? 0.72 : undefined) }); a.dmutAct = act === 'sell' ? 'idle' : act; if (act === 'sell') work(a, [{ pose: 'offer' }, { pose: 'talk', look: yaw + 0.5 }, { pose: 'stand', look: yaw }, { pose: 'point' }, { pose: 'offer', look: yaw - 0.4 }]); a.late = late; });
    for (let k = 0; k < (G[3] ? G[4].n : 0); k++) { const a = person(body(k), G[3][0][0], G[3][0][1], { id: idc(G[2].length + k, undefined), scale: scc(G[2].length + k, undefined), item: pick(['bowl', 'jar', null]) }); a.visT = 0; a.vis = 0; a.late = late; road(a, G[3], 1.7, k, G[4].n, !!G[4].one, 3); }
  }
  /* ── the city: the stepped street up from Siloam to the Chuldah plaza, in small groups ── */
  const street = [...(PLAN.STEPPED || [])].reverse().concat(PLAN.OPHEL || []);
  if (street.length > 2) for (let g = 0; g < 9; g++) {
    const n = 1 + (g % 3), delay = g * 6;
    for (let k = 0; k < n; k++) {
      const off = (k - (n - 1) / 2) * 1.4, P = street.map(([x, z]) => [x + off, z + off * 0.3]);
      const a = person(k === n - 1 && g % 2 ? 'woman' : 'pilgrim', P[0][0], P[0][1], { item: k === 0 ? pick(['bowl', 'jar', null]) : null, scale: g === 1 && k === 1 ? 0.78 : undefined });
      if (g === 1 && k === 1) a.young = true;
      a.visT = 0; a.vis = 0; lap(a, P, 2.4, { both: true, delay, pre: g / 9, gap: -3 });
    }
  }

  /* ── the builders' world: a supply train always on its way while the Temple is being built ── */
  let trainT = 0, trainOn = false;
  const train = (dt) => {
    if (!crews || typeof crews.caravan !== 'function') return;
    const now = performance.now(); if (now < trainT) return; trainT = now + 5000;
    const build = life && life.phase === 'build';
    const st = crews.stats && crews.stats.trains && crews.stats.trains.wagons ? crews.stats.trains.wagons.status : 'none';
    if (!build) { if (trainOn && st !== 'none') crews.caravan('wagons', 'none'); trainOn = false; return; }
    if (st === 'none' || st === 'collected') { trainOn = true; crews.caravan('wagons', { status: 'out', left: 240000, total: 240000, site: 'har' }); }
    else if (trainOn && st === 'back') { trainT = now + 40000; crews.caravan('wagons', 'collected'); }   // (it unloads at the yard, then goes again)
  };

  /* ── stage 1's crews (BOOK.hamon.s1): stage 1 (build 165's v7 behind stage 0) has no crews of its own (its pack names none, unlike
     stages 2+), so the child cleared the Mount alone. ירון 16.12: "צוותים מקבילים של המחשב… שהשחקן לא ירגיש שהוא בונה לבד" → the
     computer's crews work the other stations beside him: cutters on the quarry's steps, a team pulling a sled down the road, masons
     on the walls, diggers at the fill; a carrier between heap and work. Never inside his own minigame (hidden within 45 amot of it),
     only while stage 1 is the director's (not during stage 0's survey), gone after. ── */
  // the work in their hands: a rough block before each mason, a heap before each digger, a block on a sled behind the rope team
  // (one instanced mesh, 24 at most; scale 0 = off)
  const STONE = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.95, flatShading: true }), 1400);
  STONE.count = 0; STONE.castShadow = STONE.receiveShadow = true; STONE.frustumCulled = false; scene.add(STONE);
  const sM = new THREE.Matrix4(), sQ = new THREE.Quaternion(), sP = new THREE.Vector3(), sS = new THREE.Vector3(), sUp = new THREE.Vector3(0, 1, 0);
  const DV = OR ? dvarim(scene, 420) : null;
  const stoneSet = (i, on) => { const t = STONE.userData[i]; if (!t) return; sQ.setFromAxisAngle(sUp, t.yaw); sP.set(t.x, ground(t.x, t.z) + t.h / 2 - 0.05, t.z); sS.set(on ? t.w : 1e-4, on ? t.h : 1e-4, on ? t.d : 1e-4); sM.compose(sP, sQ, sS); if (t.e) { DV.set(t.e, sM); return; } STONE.setMatrixAt(i, sM); STONE.instanceMatrix.needsUpdate = true; };
  const TINT = { beam: '#8A5A34', board: '#A8743F', trestle: '#A8743F', frame: '#8A5A34', beamonblocks: '#8A5A34', sledbeam: '#8A5A34', logs: '#7A5230', trough: '#8A5A34', scaletable: '#8A5A34', plantable: '#8A5A34', lavermodel: '#A8743F', pail: '#6E4A2C', baskets: '#B58A4A', sack: '#B79C6A', fodder: '#C9A94E', metal: '#B8862F', basin: '#B8862F', bowls: '#C9CBD0', jar: '#B5653A', pot: '#9A4F2E', tiles: '#B0573A', oven: '#9A6A48', cloth: '#E8E2D2', plan: '#E8DFC6', sandheap: '#D9BE86', slab: '#E9E6DE' }, tintC = new THREE.Color();   // ── tzevet-4 ──
  const stoneAdd = (x, z, yaw, w, h, d, tint, kd) => { const i = STONE.count; if (i >= 1400) return -1; STONE.setColorAt(i, tintC.set(tint || '#CDBB92')); STONE.userData[i] = { x, z, yaw, w, h, d, e: DV && kd && isKind(kd) ? DV.add(kd) : null }; if (STONE.userData[i].e) { STONE.setMatrixAt(i, sM.makeScale(1e-4, 1e-4, 1e-4)); } STONE.count = i + 1; stoneSet(i, false); return i; };
  // ── tnufa ── (ירון 23.12: "חסר פועלים ברקע… אין תנופת בנייה… והכול בנ.צ") the same fixed crews for stage 0 (BOOK.hamon.s0) and for
  //  stage 2 (BOOK.hamon.s2): each group carries the stages it works in ('0', '1', '2'); stage 1's own list keeps '1', and the quarry
  //  groups of stage 1 already work in stage 0 ('01'). ?tnufa=0 = stage 1's crews only, as before. ── /tnufa ──
  const TNUFA = (() => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } })();
  const HP = NEWP ? PROPS5 : H.props;
  const PROPS = TNUFA ? createProps(scene, ground, HP, camera) : null;   // ── tnufa ── the machines and stores (hamon-props.js)
  // ── ayin-b ── (the physics eye, 24.12: "a crane's stone hangs directly above a worker" in stage 6) the ground under each crane's hanging
  //  stone (5 amot round its hook, hamon-props.js local z 14) is kept clear of the city's walkers and of the fixed crews. ?tnufa=0 = old. ── /ayin-b ──
  const HOOKS = TNUFA ? (HP || []).filter((p) => p[1] === 'crane').map(([st, , x, z, yaw]) => { const s = Math.sin(yaw || 0), c = Math.cos(yaw || 0), k = MNOF ? 10 : 14, e = MNOF ? 0.95 : 0; return { st, x: x + k * s + e * c, z: z + k * c - e * s }; }) : [];
  let hookStg = '';
  const underHook = (x, z) => { for (const k of HOOKS) if (k.st.includes(hookStg) && Math.hypot(x - k.x, z - k.z) < 5) return true; return false; };
  // ── tzevet-5 ── what the people of the city and the market work with (tables, jars, baskets): laid once the ground answers, there always
  if (NEWP) { const L = [];
    for (const G of [...PEOPLE.city, ...PEOPLE.market]) for (const [kd, ox, oz, oy, w, h, d] of G[4].o || []) if (kd !== 'curtain' && kd !== 'rope') L.push([stoneAdd(ox, oz, oy, w, h, d, TINT[kd], kd), !!G[4].late || (G[0] < -295 && G[0] > -400)]);
    setInterval(() => { const early = /^[01]$/.test(hookStg); for (const [i, late] of L) stoneSet(i, !(late && early)); }, 6000); }
  const GONE = [[60, -470], [0, 392], [245, 100], [-292, 340], [-291, 334], [0, 362], [265, 97], [-247, 342]];   // (stage 1's groups that stand in walls: PEOPLE.s1 takes their place)
  const listNew = () => {   // a group is written once and carries the letters of its stages: '1'…'9', 'a' = 10 … 'f' = 15
    const M = new Map(), put = (L, st) => (L || []).forEach((g) => { const e = M.get(g); if (e) { if (!e[4].includes(st)) e[4] += st; } else M.set(g, [g[0], g[1], g[2], g[3], st, g[4] || {}]); });
    put(PEOPLE.s1, '1'); put(PEOPLE.s2, '2'); put(PEOPLE.s3, '3'); put(PEOPLE.s4, '4'); put(PEOPLE.s5, '5'); put(PEOPLE.s6, '6'); put(PEOPLE.s7, '7'); for (const c of '89ab') put(PEOPLE.s8, c); if (/[?&#]sof=1\b/.test(String(location.search) + String(location.hash))) { put(PEOPLE.s12, 'c'); put(PEOPLE.s13, 'd'); put(PEOPLE.s14, 'e'); put(PEOPLE.s15, 'f'); }   /* (the people of the last four stages wait for the owner's word) */
    put(Object.keys(PEOPLE.OUT).filter((k) => k !== 'G').map((k) => PEOPLE.OUT[k]), '3'); for (const c of '456789abcdef') put(Object.values(PEOPLE.OUT), c); put(['O1', 'O3', 'O4', 'O5', 'O7', 'O8'].map((k) => PEOPLE.OUT[k]), '2');
    put(PEOPLE.day, 'B'); put(PEOPLE.night.slice(0, -1), 'B'); put(PEOPLE.night.slice(-1), '6789abcdef');   // 'B' = the finished Temple
    const old = (H.s1 || []).filter((q) => !GONE.some((g) => g[0] === q[0] && g[1] === q[1])).map((q) => [q[0], q[1], q[2], q[3], q[1] < -395 ? '01' : '1', {}]);
    for (const g of PEOPLE.crews) M.set(g, g.length > 5 ? [g[0], g[1], g[2], g[3], g[5], g[4]] : g);
    return old.concat((H.s0 || []).map((q) => [q[0], q[1], q[2], q[3], '0', {}]), [...M.values()]);
  };
  const ALL = NEWP ? listNew() : [...(H.s1 || []).map((q) => [q[0], q[1], q[2], q[3], q[4] || (TNUFA && q[1] < -395 ? (TZ5 ? '01' : '012345') : '1')])].concat(TNUFA ? [...(H.s0 || []).map((q) => [q[0], q[1], q[2], q[3], '0']), ...(H.s2 || []).map((q) => [q[0], q[1], q[2], q[3], '2']), ...(H.s3 || []).map((q) => [q[0], q[1], q[2], q[3], '3']), ...(H.s4 || []).map((q) => [q[0], q[1], q[2], q[3], '4']), ...(H.s5 || []).map((q) => [q[0], q[1], q[2], q[3], '5']), ...(H.s6 || []).map((q) => [q[0], q[1], q[2], q[3], '6']), ...(H.s7 || []).map((q) => [q[0], q[1], q[2], q[3], '7']), ...(H.s8 || []).map((q) => [q[0], q[1], q[2], q[3], '8'])] : []);
  // ── tnufa ── (ירון 23.12 06:35: "והפועלים הרבים ותחושת הבנייה איפה") every crew grows to a gang like build 68's: a rope team of 8 on
  //  one line, masons in a row of 7 each at his own block, 6 diggers; the new men stand on the group's own line, at fixed places.
  const grow = (men) => {
    if (!TNUFA || !men.length) return men;
    const kind = men[0][3], want = kind === 'pull' ? 8 : kind === 'hammer' ? 7 : 6, out = men.slice();
    const [x0, z0, yaw] = men[0], last = men[men.length - 1];
    let dx = last[0] - x0, dz = last[1] - z0, L = Math.hypot(dx, dz);
    if (L < 1) { dx = Math.cos(yaw); dz = -Math.sin(yaw); L = 1; }
    dx /= L; dz /= L; const step = kind === 'pull' ? 3 : 3.6;
    for (let k = 1; out.length < want; k++) {
      const side = k % 2 ? 1 : -1, n = Math.ceil(k / 2), b = side > 0 ? last : men[0];
      out.push([b[0] + side * dx * step * n, b[1] + side * dz * step * n, yaw, kind === 'dig' && k % 3 === 0 ? 'hammer' : kind]);
    }
    return out;
  };
  // ── tzevet-10 ── (what is before them says what is in their hands: a rake for lime, a rammer for a slab, nothing where the hands themselves work)
  const toolFor = (o) => { const k = o.map((q) => q[0]); return k.some((q) => q === 'trough' || q === 'limepit' || q === 'sandheap') ? 'x-maroch' : k.includes('slab') ? 'x-mekosh' : k.some((q) => q === 'rope' || q === 'cord' || q === 'trestle' || q === 'lavermodel' || q === 'cloth') ? null : '26-makosh-v4'; };
  const S1 = ALL.map(([ax, az, men0, carry, st, opt], g) => {
    const men = opt ? men0 : st === '1' && !/0|2/.test(st) && ax > -300 && g % 2 ? men0 : grow(men0);
    const G = { ax, az, on: false, men: [], stones: [], tick: 0, st: TNUFA ? st : '1', opt: opt || null };
    const WHO = { K: ['kohen', KOHEN_IDS], Lg: ['levite', ['levi-shoer']], Ls: ['levite', ['levi-meshorer']], I: ['pilgrim', null], F: ['pilgrim', null] }[opt && opt.who] || ['worker', CREW_IDS], body = (i) => (opt && opt.who === 'F' && i % 3 !== 1 ? 'woman' : WHO[0]);
    const CB = opt && opt.cast, idOf = (i, d) => (CB ? CB[i % CB.length][0] : d), scOf = (i) => (CB ? CB[i % CB.length][1] : undefined);   // ── tzevet-5 ── (which body stands where: by name)
    const LV = GOVA1 && opt && opt.who === 'Ls' && men.length && !/overseer/.test(opt.t || '') ? (ax === -12 && men.length === 12 ? 'duchan' : 'chazara') : GOVA1 && opt && opt.who === 'K' && ax === -51 && az === 24 ? 'chalavim' : null;   // ── leviim ── (on the duchan · Levites who tune and rehearse · the two trumpets at the table of the fats)
    men.forEach(([x, z, yaw, act], i) => {
      if (LV === 'duchan') [x, z] = duchanAt(i);
      const f = act === 'pull' ? -4.2 : 1.5, sx = x + Math.sin(yaw) * f, sz = z + Math.cos(yaw) * f;
      if (opt && opt.only) { /* everything they work on is in opt.o */ }
      else if (act === 'hammer') G.stones.push(stoneAdd(sx, sz, yaw + 0.2 * i, 1.9, 0.95, 1.2, null, 'mason'));
      else if (act === 'dig') G.stones.push(stoneAdd(sx, sz, yaw + 0.7, 1.4, 0.45, 1.4, null, 'dug'));
      if (act === 'pull') (G.pull = G.pull || []).push([x, z, yaw]);   // ── prusa1 ── (the rope: see ropeOf) ── /prusa1 ──
      const a = person(body(i), x, z, { yaw, id: LV === 'chalavim' ? ['kohen-shura', 'kohen-tzair-kehe'][i] : LV ? leviId(i, g) : idOf(i, WHO[1] ? WHO[1][(g * 3 + i) % WHO[1].length] : undefined), scale: scOf(i), item: null }   /* ── prusa1 ── (no old-rig item beside a Meshy body: it was drawn where the old hand would be, a pale ghost; the rope is ropeOf's) */);
      if (act === 'pull') (G.pullA = G.pullA || []).push(a);   // ── ayin ── (the rope follows the man himself: see ropeOf) ── /ayin ──
      if (opt) a.cast = true;   // (every place of the tables is tested by numbers: PERCH leaves him)
      if (LV) a.neg = LV === 'chalavim' ? { kind: 'chatzotzra', auto: { rest: 24 } } : LV === 'duchan' ? { kind: HARKEV[12][i], duchan: true, song: (t) => (t / 64) % 1 < 0.8 } : { kind: ['nevel', 'kinor', 'metziltayim', 'kinor', 'shir', 'nevel'][i % 6], song: (t) => (t / (11 + i * 2.3) + i * 0.37) % 1 < 0.6 };
      a.dmutAct = TNUOT ? (act === 'unload' ? 'bent' : act) : act === 'dig' || act === 'unload' ? 'push' : act; if (act === 'hammer') a.dmutTool = i % 2 ? '24-makevet-v4' : '23-patish-v4'; else if (TNUOT && act === 'dig') a.dmutTool = OR && opt && opt.o ? toolFor(opt.o) : '26-makosh-v4'; if (act === 'pull') a.team7 = -0.02 * G.pullA.length; a.visT = 0; a.vis = 0; a.s1 = true; G.men.push(a);
      work(a, act === 'pull' ? [{ pose: 'lean' }, { pose: 'lift' }] : act === 'dig' ? [{ pose: 'lift' }, { pose: 'bow' }, { pose: 'carry' }] : [{ pose: 'lift' }, { pose: 'lean' }, { pose: 'lift' }], act === 'hammer' ? 0.9 : 1.6);
    });
    for (const [kd, ox, oz, oy, w, h, d] of (opt && opt.o) || []) if (kd !== 'curtain' && kd !== 'rope') G.stones.push(stoneAdd(ox, oz, oy, w, h, d, TINT[kd], kd));   // (first as plain coloured blocks; table T names the model for each kind)
    if (opt && G.pull && opt.o && opt.o.length) G.load = [opt.o[0][1], opt.o[0][2], G.pull[0][2]];
    if (G.pull && G.pull.length > 2 && !G.load) {   // ── prusa1 ── the load they pull: a block on its sled IN FRONT of the team (they face it and lean back), 7 amot ahead of its middle
      const n = G.pull.length, cx = G.pull.reduce((t, q) => t + q[0], 0) / n, cz = G.pull.reduce((t, q) => t + q[1], 0) / n, yw = G.pull[0][2];
      const ahead = FEET ? 3.5 + Math.max(0, ...G.pull.map((q) => (cx - q[0]) * Math.sin(yw) + (cz - q[1]) * Math.cos(yw))) : 7; if (FEET) G.far = ahead * 2 + 6;   // ── tzevet-2 ── (D2-79: grow() made the row 21 long: the block 7 ahead of its middle lay between the men) ──
      G.load = [cx - Math.sin(yw) * ahead, cz - Math.cos(yw) * ahead, yw];   // (a Meshy figure faces −yaw's way here: the load is before its eyes)
      if (MNOF) {   // ── tzevet-10 ── (R47: it lies on a sledge: two runners and two cross pieces)
        const s = Math.sin(yw), c = Math.cos(yw), at = (u, v, w, h, d) => G.stones.push(stoneAdd(G.load[0] + u * c + v * s, G.load[1] - u * s + v * c, yw, w, h, d, '#7A5230'));
        at(-1.25, 0.3, 0.34, 0.42, 4.4); at(1.25, 0.3, 0.34, 0.42, 4.4); at(0, 2.0, 2.9, 0.5, 0.34); at(0, -1.5, 2.9, 0.5, 0.34);
      }
      G.stones.push(stoneAdd(G.load[0], G.load[1], yw, 2.2, 1.2, 1.6, null, 'mason'));   // ── bitul 0–2 ── (the physics eye 23.12: the team's ropes ran to a point in the air — the block they pull had fallen into the comment above) ── /bitul ──
    }
    if (carry) { G.lapPts = carry; G.laps = []; const nc = (opt && opt.n) || 1; for (let k = 0; k < nc; k++) { const a = person(body(k), carry[0][0], carry[0][1], { id: idOf(men.length + k, WHO[1] ? WHO[1][(g + 5 + k) % WHO[1].length] : undefined), scale: scOf(men.length + k), item: null }); a.dmutAct = opt && /[IF]/.test(opt.who || '') ? null : 'carry'; a.visT = 0; a.vis = 0; a.s1 = true; a.s1lap = true; a.nightP = !!(opt && opt.night); G.men.push(a); G.laps.push(a); } G.lapA = G.laps[0]; }
    return G;
  });
  // ── prusa1 ── (ירון 22.12: a rope team with no rope reads as men raising their hands) one rope per pull team: from the block on its
  //  sled behind the first man, through every man's hands, a little past the last; drawn while the team is on ── /prusa1 ──
  const ROPE_M = new THREE.MeshStandardMaterial({ color: '#8A6A42', roughness: 0.9 });
  const ropeGeo = new THREE.CylinderGeometry(0.09, 0.09, 1, 5, 1); ropeGeo.translate(0, 0.5, 0); ropeGeo.rotateX(Math.PI / 2);
  function ropeOf(G) {
    if (!G.pull || !G.load) return;
    if (!G.ropes) G.ropes = G.pull.map(() => { const m = new THREE.Mesh(ropeGeo, ROPE_M); m.castShadow = true; m.frustumCulled = false; if (FEET) m.userData.kli = true;   /* ── tzevet-2 ── (D2-79: a rope is no floor: the men climbed on their own ropes, 17 amot in 5 minutes) ── */ scene.add(m); return m; });
    const [lx, lz, yw] = G.load, dx = Math.sin(yw), dz = Math.cos(yw), gy = ground(lx, lz);
    const b = new THREE.Vector3(lx + dx * 1.0, gy + 0.8, lz + dz * 1.0);
    if (TNUOT && G.pullA && G.pullA.length === G.pull.length) {   // ── tzevet-7 ── (T3-92) ONE rope: from the block through the hands of every man, nearest first
      const O = G.pullA.map((P, k) => [P, k, Math.hypot(P.x - lx, P.z - lz)]).sort((p, q) => p[2] - q[2]); let from = b;
      for (const [P] of O) if (!P.path) P.yaw = Math.atan2(lx - P.x, lz - P.z);   // (they face the load and lean back from it)
      for (const [P, k] of O) { const m = G.ropes[k], w = P.yaw, [x0, z0] = G.pull[k]; m.userData.off = !!(P.keepOff || P.vis < 0.01 || Math.hypot(P.x - x0, P.z - z0) > 2.5);
        const a = new THREE.Vector3(P.x + Math.sin(w) * 0.55, ground(P.x, P.z) + 2.05, P.z + Math.cos(w) * 0.55); if (m.userData.off) continue; m.position.copy(a); m.scale.set(0.6, 0.6, Math.max(0.01, a.distanceTo(from))); m.lookAt(from); from = a; }
      if (MNOF && O.length) {   // ── tzevet-10 ── (R47: the loose end hangs from the last man's hand and lies on the ground behind him)
        const m = G.tail || (G.tail = new THREE.Mesh(ropeGeo, ROPE_M)), P = O[O.length - 1][0]; if (!m.parent) { m.frustumCulled = false; m.userData.kli = true; scene.add(m); }
        m.userData.off = !!G.ropes[O[O.length - 1][1]].userData.off; const x = P.x - Math.sin(P.yaw) * 2.6, z = P.z - Math.cos(P.yaw) * 2.6, a = new THREE.Vector3(x, ground(x, z) + 0.06, z);
        m.position.copy(a); m.scale.set(0.6, 0.6, Math.max(0.01, a.distanceTo(from))); m.lookAt(from); if (!G.ropes.includes(m)) G.ropes.push(m);
      }
      return;
    }
    G.pull.forEach(([x0, z0, w], k) => {   // ── ayin ── (the physics eye 24.12: a fan of ropes from the block to empty floor, the men pushed aside by keep-off or
      //  separate(), or hidden: the rope now runs to the man where he stands, and is not drawn when he is not seen or has walked off) ── /ayin ──
      const m = G.ropes[k], P = TNUFA && G.pullA && G.pullA[k], x = P && Number.isFinite(P.x) ? P.x : x0, z = P && Number.isFinite(P.z) ? P.z : z0;
      const a = new THREE.Vector3(x - Math.sin(w) * 0.7, ground(x, z) + 1.7, z - Math.cos(w) * 0.7); m.position.copy(a); m.scale.set(1, 1, a.distanceTo(b)); m.lookAt(b);
      m.userData.off = !!(P && (P.keepOff || P.vis < 0.01 || Math.hypot(x - x0, z - z0) > 2.5 || a.distanceTo(b) > (G.far || 14))); });
  }
  let s1T = 0, crewsOff = false;
  const s1Sync = () => {
    const now = performance.now(); if (now < s1T) return; s1T = now + 700;   // (wall time: a slow frame's capped dt must not stretch the wait)
    let want = false, act = false, tx = 0, tz = 0, stg = '1';
    try {
      const H9 = globalThis.__T && __T.game && __T.game.h109;
      if (H9 && H9.owns && H9.owns() && H9.site === 'har') { const pk = H9.pack; want = !(pk && (pk.name === 'התכנון' || pk.crews)); act = !!(H9.acting && H9.acting()); if (pk && pk.name === 'התכנון') { want = TNUFA; stg = '0'; } }
      // the later stages whose director pack names no crews of its own (02–04 rebuilt, the chambers, the altar, the laver, the Ulam,
      // the Heichal): three of the computer's crews at the stage's own site (crews.js SITES: its stands, pile and crane, built for
      // that stage), as the packs of the wall, the soreg, the gates and the women's court do. Not in the Holy of Holies (its
      // builders came down in boxes, Middot 4:5: no crew stands there), not in the Phase B shift. A hired crew wins.
      else if (H9 && H9.owns && H9.owns() && crews && crews.setCrews && !/^(har|kodesh|mishmar)$/.test(H9.site)) {
        const pk = H9.pack, s = crews.stats && crews.stats.sites && crews.stats.sites[H9.site];
        if (!(pk && Array.isArray(pk.crews)) && (!s || !s.crews)) crews.setCrews(H9.site, 3, [0, 1, 2]);
        { const SG = { wall: '2', sorag: '3', gates: '4', nashim: '5', nikanor: '6', lishka: '7', yesod: '8', ...(NEWP ? { sovev: '9', guf: 'a', karnot: 'b', kiyor: 'c', ulam: 'd', heichal: 'e' } : {}) }[H9.site]; if (TNUFA && SG) { want = true; stg = SG; act = !!(H9.acting && H9.acting()); } }   // ── tnufa ── (stages 2–5: their fixed crews)
      }
      if (NEWP && !want) { const own = !!(H9 && H9.owns && H9.owns()); if (own && H9.site === 'kodesh') { want = true; stg = 'f'; act = !!(H9.acting && H9.acting()); } else if ((own && H9.site === 'mishmar') || (life && life.phase === 'complete' && !own)) { want = true; stg = 'B'; act = !!(own && H9.acting && H9.acting()); } }   // ── tzevet-4 ── stage 15: the crews stand outside the House; B: the finished Temple
      const c = globalThis.__T && __T.controls; if (c) { tx = c.target.x; tz = c.target.z; }
    } catch (e) { /* */ }
    // ── tnufa ── (ירון 23.12: "האבן נוחתת על שיירת שוורים… ואז על בקתת המשחקים") while a stage-2 act runs, crews.js's random-placed crews and
    //  its ox train along the courts' north side are off: the fixed crews (s2) and the act's own crew are the work round the child
    if (PROPS) PROPS.sync(want && !night, stg);
    globalThis.__HAMON_STG = want ? stg : (life && life.phase === 'complete') ? 'B' : '';   // ── tzevet-5 ── (olam.js: which carts and stalls stand now)
    if (hookStg !== (want ? stg : '')) { if (NEWP) gcache.clear(); hookStg = want ? stg : ''; globalThis.__HAMON_HOOKS = HOOKS.filter((k) => hookStg && k.st.includes(hookStg)).map((k) => [k.x, k.z]); }   // ── ayin-b ── (actors.js reads them too: the Meshy passers-by)
    { const off = TNUFA && /[2-5]/.test(stg) && act; if (crews && crews.setEnabled && off !== crewsOff) { crewsOff = off; if (NEWP && crews.setGangOnly) crews.setGangOnly(off); crews.setEnabled(!off); } }   // ── tnufa 6–8 ── (not 6–8: their acts' own people — the Gazit's court — are crews.js's actors, X.actors(); off, none was drawn) ── /tnufa ──
    for (const G of S1) {
      if (G.on && !(++G.tick % 8)) { if (NEWP) for (const a of G.men) if (!a.s1lap) a.y = ground(a.x, a.z); for (const i of G.stones) stoneSet(i, true); ropeOf(G); for (const m of G.ropes || []) m.visible = !m.userData.off; }   // (the ground read again: the world's floor comes in late)
      const K = act && globalThis.__H109_KEEP, inK = (x, z) => !!K && x > K[0] && x < K[2] && z > K[1] && z < K[3] && !(NEWP && stg === '0' && [K[0] + 16, K[2] - 16].every((cx) => [K[1] + 16, K[3] - 16].every((cz) => Math.hypot(x - cx, z - cz) > 14)));   // ── tzevet-10 ── (stage 0: no stone hangs there, and the box from the child to the far stake emptied half the hill: only who stands by either goes)   // ── bitul 0–2 ── (a crew with a man in the act's ground goes for the act: nobody under the stone) ── /bitul ──
      if (G.opt && NEWP) {   // ── tzevet-4 ── G8: the act's ground takes the MAN, not his crew
        const on = want && G.st.includes(stg) && !!night === !!G.opt.night;
        for (const a of G.men) if (!a.s1lap) a.visT = on && !roomOf(a.x, a.z) && !(K && inK(a.x, a.z)) && !(hookStg && underHook(a.x, a.z)) ? 1 : 0;
        if (on && G.laps) G.laps.forEach((a, k) => { if (!a.hamonLap) road(a, G.lapPts, 1.6, k, G.laps.length, !!G.opt.one, 2); });
        for (const a of G.laps || []) a.s1off = !on;
        if (on !== G.on) { G.on = on; if (on) for (const a of G.men) if (!a.s1lap) a.y = ground(a.x, a.z); for (const i of G.stones) stoneSet(i, on); if (G.pull) { ropeOf(G); for (const m of G.ropes || []) m.visible = on && !m.userData.off; } }
        continue;
      }
      const on = want && G.st.includes(stg) && !night && !(act && Math.hypot(G.ax - tx, G.az - tz) < 12) && !(K && G.men.some((a) => inK(a.x, a.z))) && !(hookStg && G.men.some((a) => underHook(a.x, a.z)));   // ── ayin-b ── (+ nobody under a crane's stone)   // ── prusa1 ── (was 45: the crews stay in sight around his act; only one standing in his own work goes) ── /prusa1 ──
      if (on === G.on) continue;
      G.on = on;
      for (const a of G.men) if (!a.s1lap) a.visT = on ? 1 : 0;
      for (const i of G.stones) stoneSet(i, on);
      if (G.pull) { ropeOf(G); for (const m of G.ropes || []) m.visible = on && !m.userData.off; }   // ── prusa1 ──
      if (on && G.lapA && !G.lapA.hamonLap) lap(G.lapA, G.lapPts, 1.7, { both: true, gap: 2 });
      if (G.lapA) G.lapA.s1off = !on;
    }
  };

  // ── bitul 0–2 ── (the physics eye, 23.12: a pilgrim walked through the giant stone's landing while the child lowered it) the city's
  //  walkers keep 70 amot clear of a running act's ground; they come back when it ends. The crews have their own rule (s1Sync). ── /bitul ──
  // ── knisa ── (the child's walk at sunrise, olam/knisa.js: nobody stands on his way, before the eye or in the ring of light at its end)
  const roomOf = (x, z) => { const R = globalThis.__KNISA_ROOM; return !!R && R.some((r) => x > r[0] && z > r[1] && x < r[2] && z < r[3]); };
  let keepT = 0; const kept = new Set();
  const keepPass = () => {
    const now = performance.now(); if (now < keepT) return; keepT = now + 500;
    let K = null; try { const H9 = globalThis.__T && __T.game && __T.game.h109; if (H9 && H9.acting && H9.acting()) K = globalThis.__H109_KEEP || null; } catch (e) { /* */ }
    const m = 70;
    const early = NEWP && /^[01]$/.test(hookStg);
    for (const a of people) {
      if (a.s1) continue; if (a.late) a.s1off = early;
      const inK = (!!K && a.x > K[0] - m && a.x < K[2] + m && a.z > K[1] - m && a.z < K[3] + m) || (!!hookStg && underHook(a.x, a.z)) || (early && a.late) || roomOf(a.x, a.z);   // ── ayin-b ── (or under a crane's stone)
      if (inK && !kept.has(a)) { kept.add(a); a.visT = 0; }
      else if (!inK && kept.has(a)) { kept.delete(a); if (!night) a.visT = 1; }
    }
  };
  let night = false;
  const near2 = (H.near || 260) ** 2;
  function update(dt) {
    const n = !!(life && life.night);
    if (n !== night) { night = n; for (const a of people) if (night) a.visT = 0; else if (!a.hamonLap && !a.s1) a.visT = 1; }
    train(dt); s1Sync(); keepPass(); if (PROPS) PROPS.update(dt);
    if (night) { if (NEWP) for (const A of acts) if (A.a.nightP) A.update(dt); actors.update(dt); return; }
    // only the people near enough to matter are moved (the far city is quiet to the CPU): within `near` of the camera
    const c = camera.position;
    for (const A of acts) { const a = A.a, dx = a.x - c.x, dz = a.z - c.z; if (dx * dx + dz * dz < near2 * 4) A.update(dt); }
    actors.update(dt);
  }
  const api = { update, setCamera(c) { camera = c || cam0; actors.setCamera(camera); }, get stats() { return { people: people.length, shown: people.filter((a) => a.vis > 0.5).length, night, groups: S1.map((G) => G.st + (G.on ? '+' : '-')).join(' ') }; }, _actors: actors, _stone: STONE };
  globalThis.__HAMON = api;
  return api;
}
