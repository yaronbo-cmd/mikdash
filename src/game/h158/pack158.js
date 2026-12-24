/* ── build 158 ── h158/pack158.js — Phase B wave 2 = rank 2 "מיומן", as a pack for the stage director (the same director as wave 1;
 * spec docs/specs/shlav-b-he.md v4.4 §13.1 item 2; the wave's detail docs/brainstorm/shlav-b-gal-2/, tools 9.0–9.5). Wave 1's pack
 * (h157/pack157.js) stays as it was and is still played at #shift157; this one is its superset.
 *  · THE OPENING in בית המוקד as wave 1 (the memune knocks, the child opens the wicket). Then the ROLES BOARD: השומר / התורם / (rank 2)
 *    המוליך / הממונה, and at rank 2 "short or regular" (round 2, both tools: short = one station + a card, 3–5 min; regular = the role's
 *    stations + a card, 7–9 min). A chamber's REQUEST hangs on the board as a bubble ("📜 לשכת העצים: …") — a tap opens that chamber's
 *    short visit instead of a shift (one request at a time).
 *  · THE SHIFT: the dawn's order; עוזר ההר's stations SEEN before each (≤ 3 s); the card of the day's queue last.
 *  · THE FINALE as wave 1; and when the rank opens, THE CEREMONY "מיומן" (round 2, ChatGPT's physical rite): the memune hands the key,
 *    the child SLIDES THE BOLT of לשכת העצים's door himself, and the camera passes over the five new stations as they light one by one.
 *  · A CHAMBER'S VISIT ends with its delivery seen where it goes (the wood by the kevesh, the lamb in the pen, the vessels at stations). */
import { open7 } from '../olam/tnu-petach.js';   // ── tzevet-5 ──
import { zman, setPlan } from '../olam/tnu-zman.js';   // ── tzevet-4 ── (the hour of each station; ?zman=0)
import { PLAN, TITLES, ICONS, ROLES, REQ, createH158, defaultRole, memuneOpen, rolesOpen, DAWN, LISHKOT, R2 } from './plan158.js';
import { ACTS as A157 } from '../h157/pack157.js';
import { PAYIS_ACT } from './act-payis.js';
import { TAPUACH_ACT } from './act-tapuach.js';
import { MAARACHA2_ACT } from './act-maaracha2.js';
import { BARKAI_ACT } from './act-barkai.js';
import { EVARIM_ACT } from './act-evarim.js';
import { SHELAMIM_ACT } from './act-shelamim.js';
import { MINCHA_ACT } from './act-mincha.js';
import { ETZIM_ACT, TLAIM_ACT, KELIM_ACT } from './act-lishkot.js';
import { initWorld, frameWorld, sync as syncWorld, helperLive, helperKohen } from '../h157/world157.js';
import { sync8, frame8, helperLive8 } from './world158.js';
import { SB, FL, quiet } from '../h157/kit157.js';
import { BOOK } from '../world/grid.js';

const S2 = BOOK.sB2;
export const ENV = { test: false, lv: null, start: null, setTime: null, restoreTime: null, from157: null };
const NT = { t: 0, off: false };
export const ACTS = {
  siyur: A157.siyur, kiyor: A157.kiyor, deshen: A157.deshen, maaracha: A157.maaracha, olah: A157.olah,
  payis: PAYIS_ACT, tapuach: TAPUACH_ACT, maaracha2: MAARACHA2_ACT, barkai: BARKAI_ACT, evarim: EVARIM_ACT,
  shelamim: SHELAMIM_ACT, mincha: MINCHA_ACT, etzim: ETZIM_ACT, tlaim: TLAIM_ACT, kelim: KELIM_ACT,
  __init(X) { initWorld(X); },
  __frame(dt, X) { frameWorld(dt, X); frame8(); NT.t -= dt; if (NT.t <= 0 && !NT.off) { NT.t = 2; night(); } },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const beat = (X, ms) => (X && X.wait ? X.wait(ms / 1000) : sleep(ms));
const night = () => { try { ENV.setTime && ENV.setTime(zman(LISH.on ? 'noon' : 'nightd')); } catch (e) { /* */ } };
// a chamber's visit is day work (the probe: the chambers at night were black rooms with gray dots): the time follows it
const LISH = { on: false };
const lishOf = (M) => { try { const s = M.shift(), k = M.nowK ? M.nowK() : null; LISH.on = !!(s && s.kind === 'lishka' && !s.done) || LISHKOT.includes(k); } catch (e) { LISH.on = false; } };
const near = (X, on) => { try { if (X.view && X.view.closeCam) X.view.closeCam(!!on, 'h158-film'); } catch (e) { /* */ } };
function tapOr(X, ms) {
  return new Promise((res) => {
    let done = false; const f = () => { if (done) return; done = true; removeEventListener('pointerdown', f, true); res(true); };
    setTimeout(() => addEventListener('pointerdown', f, true), 300);
    beat(X, ms).then(() => { if (!done) { done = true; removeEventListener('pointerdown', f, true); res(false); } });
  });
}
/** a DOM card over the world (the roles board, the shift's card); resolves with the button's value */
function card(html, buttons) {
  return new Promise((res) => {
    const el = document.createElement('div'); el.className = 'h109-ui h157-card h158-card';
    el.style.cssText = 'position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(5,10,25,.55);direction:rtl;font-family:Heebo,system-ui,sans-serif';
    el.innerHTML = `<div style="background:linear-gradient(#2A2140,#17122A);border:2px solid #E9C46A;border-radius:22px;padding:16px 20px;max-width:min(94vw,640px);max-height:92vh;overflow:auto;color:#FFF6E0;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.6)">${html}<div class="b" style="display:flex;gap:10px;justify-content:center;margin-top:12px;flex-wrap:wrap"></div></div>`;
    const B = el.querySelector('.b');
    for (const b of buttons) { const x = document.createElement('button'); x.textContent = b.label; x.disabled = !!b.off; if (b.v != null) x.dataset.v = String(b.v); x.style.cssText = `min-width:112px;min-height:56px;border-radius:16px;border:2px solid ${b.off ? '#666' : b.bubble ? '#9FD08A' : '#FFE9A0'};background:${b.off ? '#333' : b.gold ? '#C08A1A' : b.bubble ? '#2E5A3A' : '#3A2E5A'};color:${b.off ? '#999' : '#FFF'};font:800 16px Heebo,system-ui,sans-serif;padding:6px 12px`; x.onclick = () => { el.remove(); res(b.v); }; B.appendChild(x); }
    document.body.appendChild(el);
  });
}
function wicket(X, first) {
  return new Promise((res) => {
    const w = SB.moked.wicket, cv = document.createElement('canvas'); cv.className = 'h109-ui h157-wicket';
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:55;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); const g = cv.getContext('2d'); let raf = 0, t = 0, done = false; const t0 = performance.now();
    const draw = () => {
      t = (performance.now() - t0) / 1000; const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * dpr)) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      const q = X.view.project(w.x, FL + 3, w.z);
      g.beginPath(); g.arc(q.x, q.y, 40 + 5 * Math.sin(t * 6), 0, Math.PI * 2); g.lineWidth = 5; g.strokeStyle = '#FFD24A'; g.stroke();
      g.font = '34px system-ui'; g.textAlign = 'center'; g.fillText('👆', q.x + 26, q.y + 50 + 6 * Math.sin(t * 5));
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    cv.addEventListener('pointerdown', (e) => {
      if (done) return; const q = X.view.project(w.x, FL + 3, w.z);
      if (t < 12 && Math.hypot(e.clientX - q.x, e.clientY - q.y) > 110) return;
      done = true; cancelAnimationFrame(raf); cv.remove();
      try { X.play('creak'); X.haptic && X.haptic(20); X.sparks(w.x, FL + 2.5, w.z, 16); } catch (er) { /* */ }
      if (first) { try { X.perfect('הפשפש שבנית', { x: w.x, y: FL + 3, z: w.z }); } catch (er) { /* */ } }
      res();
    });
  });
}
/** the bolt of a door at world point p: the child drags it sideways (≥ 120 dp) — the rank-up's own hand (ChatGPT r2) */
function bolt(X, p) {
  return new Promise((res) => {
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h158-bolt';
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:56;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); const g = cv.getContext('2d'); let raf = 0, off = 0, hold = null, done = false; const t0 = performance.now();
    const draw = () => {
      const t = (performance.now() - t0) / 1000, dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * dpr)) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      const q = X.view.project(p.x, p.y + 3, p.z);
      g.fillStyle = 'rgba(60,40,20,.85)'; g.fillRect(q.x - 90, q.y - 14, 180, 28);
      g.fillStyle = '#E9C46A'; g.beginPath(); g.arc(q.x - 60 + off, q.y, 26, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#FFF6E0'; g.lineWidth = 3; g.stroke();
      g.font = '800 16px Heebo, system-ui'; g.fillStyle = '#FFF6E0'; g.textAlign = 'center'; g.fillText('גררו את הבריח ⟵⟶', q.x, q.y + 54);
      if (!hold) { g.font = '34px system-ui'; g.fillText('👆', q.x - 60 + 26, q.y + 36 + 6 * Math.sin(t * 5)); }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    cv.addEventListener('pointerdown', (e) => { hold = { x: e.clientX, o: off }; });
    cv.addEventListener('pointermove', (e) => { if (!hold || done) return; off = Math.max(0, Math.min(120, hold.o + Math.abs(e.clientX - hold.x))); if (off >= 118) { done = true; cancelAnimationFrame(raf); cv.remove(); try { X.play('creak'); X.haptic && X.haptic([20, 30, 40]); X.sparks(p.x, p.y + 2.5, p.z, 26); } catch (er) { /* */ } res(); } });
    cv.addEventListener('pointerup', () => { hold = null; });
    setTimeout(() => { if (!done) { done = true; cancelAnimationFrame(raf); cv.remove(); res(); } }, 45000);
  });
}
async function opening(X, M) {
  const st = M.st, first = !st.intro;
  night(); initWorld(X);
  near(X, true);
  const c = SB.moked.cam; X.shot(c.eye, c.aim, first ? 2.4 : 1.2);
  X.line(first ? 'בית המוקד, לפני עלות השחר. הכהנים ישנים סביב האש (תמיד א, א)' : 'בית המוקד. משמרת חדשה', 0);
  if (first) await tapOr(X, 3200);
  const T = X.THREE, gO = new T.Group(); gO.name = 'h158-open'; initWorld(X).add(gO);
  const w = SB.moked.wicket, O7 = open7(X, gO, w, FL, helperKohen);   // ── tzevet-5 ── (R29: the small gate seen from the court, real men; ?pB=0 = below)
  if (O7) {
    X.line('הממונה דופק: "מי שטבל יבוא". הקישו על הפשפש ופתחו אותו', 0); O7.knock();
    await Promise.race([wicket(X, first), sleep(60000)]);
    X.line('הכהנים שהתעוררו יוצאים לעבודה', 0); await O7.out(); O7.stop();
  } else {
    const mem = helperKohen(T); mem.position.set(w.x + 1.6, FL, w.z - 1.6); gO.add(mem);
  let knock = true; (async () => { for (let i = 0; knock && i < 40; i++) { mem.rotation.z = 0.15; try { X.play('thud'); } catch (e) { /* */ } await beat(X, 220); mem.rotation.z = 0; try { if (i % 2 === 0) X.play('thud'); } catch (e) { /* */ } await beat(X, i % 2 ? 1400 : 260); } })();
  X.line('הממונה דופק: "מי שטבל יבוא". הקישו על הפשפש ופתחו אותו', 0);
  await Promise.race([wicket(X, first), sleep(60000)]);
  knock = false; X.line('הכהנים שהתעוררו יוצאים לעבודה', 0);
  const out = [0, 1, 2].map(() => { const k = helperKohen(T); k.position.set(w.x, FL, w.z); k.visible = false; gO.add(k); return k; });
  for (let i = 0; i <= 24; i++) { out.forEach((k, j) => { const u = Math.max(0, Math.min(1, (i - j * 5) / 14)); k.visible = u > 0; k.position.set(w.x + 2 + 7 * u, FL, w.z - 1 - 6 * u + j * 2); k.rotation.y = -0.6; }); await beat(X, 70); }
  }
  try { initWorld(X).remove(gO); } catch (e) { /* */ }
  X.line(''); near(X, false);
  st.intro = 1;
  let role = null, kind = 'regular';
  if ((st.learned | 0) < 2) role = defaultRole(st);
  else if (ENV.test) role = 'memune';
  else {
    const mo = memuneOpen(st), rk = st.rank | 0 || 1, open = rolesOpen(st);
    const B = [{ label: '🔥 השומר', v: 'shomer' }, { label: '⚱ התורם', v: 'torem' }];
    if (open.includes('molich')) B.push({ label: '☝ המוליך', v: 'molich' });
    B.push({ label: mo ? '⭐ הממונה' : '🔒 הממונה', v: 'memune', off: !mo, gold: mo });
    if (st.req) B.push({ label: `📜 ${TITLES[st.req]}`, v: 'lishka:' + st.req, bubble: true });
    const head = `<div style="font-size:20px;font-weight:800">לוח התפקידים בבית המוקד</div><div style="margin-top:4px;font-size:14px;opacity:.9">${rk >= 2 ? 'דרגה: מיומן ⭐⭐' : 'דרגה: מתחיל ⭐'} · כוכבים ${st.stars | 0}</div>${st.req ? `<div style="margin-top:6px;font-size:14px;color:#CFF0C0">📜 בקשה מהלשכה: ${REQ[st.req]}</div>` : ''}`;
    role = await card(head, B);
    if (String(role).startsWith('lishka:')) { M.begin(role, 'lishka', new Date().toISOString().slice(0, 10)); X.save(); LISH.on = true; night(); return; }
    st.choice.role = role;
    if (rk >= 2 && role !== 'memune') {
      const R = ROLES[role], seq = (R.seq2 || R.seq).filter((k) => DAWN.includes(k));
      kind = await card(`<b style="font-size:20px;color:#FFE9A0">${R.name}</b><div style="margin-top:6px;font-size:15px">משמרת רגילה או קצרה?</div>`, [
        { label: `רגילה · ${seq.map((k) => ICONS[k]).join(' ')} + כרטיס`, v: 'regular', gold: true },
        ...seq.map((k) => ({ label: `קצרה · ${ICONS[k]} ${TITLES[k]} + כרטיס`, v: 'short:' + k })),
      ]);
      if (String(kind).startsWith('short:')) { st.choice.short = kind.slice(6); kind = 'short'; }
    }
  }
  M.begin(role, kind, new Date().toISOString().slice(0, 10));
  try { const r0 = SB.route[0], r1 = SB.route[1]; X.hero.setPos(r0[0] - 3, r0[1], Math.atan2(r1[0] - r0[0], r1[1] - r0[1])); } catch (e) { /* */ }
  { const s0 = M.shift(), R = ROLES[role] || { name: '' }; await card(`<b style="font-size:22px;color:#FFE9A0">${R.name}${s0.kind === 'short' ? ' · קצרה' : ''}</b><div style="margin-top:8px;font-size:30px;letter-spacing:6px">${s0.seq.map((k) => ICONS[k]).join(' ')}</div>${s0.helper.length ? `<div style="margin-top:6px;font-size:14px;opacity:.8">עוזר ההר: ${s0.helper.map((k) => ICONS[k]).join(' ')}</div>` : ''}${s0.link.etzim || s0.link.tlaim || s0.link.kelim ? `<div style="margin-top:6px;font-size:14px;color:#CFF0C0">מהלשכה אתמול: ${[s0.link.etzim ? '🪵 עצים בדוקים' : '', s0.link.tlaim ? '🐏 טלה בדוק' : '', s0.link.kelim ? '🏺 הכלים בעמדות' : ''].filter(Boolean).join(' · ')}</div>` : ''}`, [{ label: 'יוצאים לעבודה', v: 1, gold: true }]); }
  X.save();
}
async function testPick(X, M) {
  night(); M.st.intro = 1; M.st.learned = Math.max(2, M.st.learned | 0); M.st.rank = 2;
  const b = [{ label: '⭐ משמרת שלמה (ממונה)', v: 'all', gold: true }, { label: '⭐ טקס מיומן', v: 'rite' }];
  for (const k of [...R2, 'shelamim', 'mincha', ...LISHKOT]) for (const lv of [1, 2, 3]) b.push({ label: `${ICONS[k]} ${TITLES[k].replace('כרטיס: ', '')} ${'אבג'[lv - 1]}`, v: k + ':' + lv });
  for (const k of ['siyur', 'kiyor', 'deshen', 'maaracha', 'olah']) b.push({ label: `${ICONS[k]} ${TITLES[k].replace('כרטיס: ', '')} (גל 1)`, v: k + ':1' });
  const v = await card('<div style="font-size:20px;font-weight:800">מצב בדיקה — גל 2</div><div style="font-size:14px;opacity:.85">כל התחנות, הכרטיסים והלשכות בכל הרמות</div>', b);
  if (v === 'all') M.begin('memune', 'regular', '');
  else if (v === 'rite') { await rite(X); M.begin('memune', 'regular', ''); }
  else { const [k, lv] = v.split(':'); LISH.on = LISHKOT.includes(k); night(); M.autoTo((m) => m.k === k && m.lv === (lv | 0)); }
  X.save();
}
async function helperClips(X, M, list) {
  for (const h of list) {
    X.line(`עוזר ההר: ${TITLES[h]}`, 0);
    try { if (R2.includes(h)) await helperLive8(X, M, h, (ms) => beat(X, ms)); else await helperLive(X, M, h, (ms) => beat(X, ms)); } catch (e) { await beat(X, 2600); }
    M.helped(h); try { syncWorld(X, M); sync8(X, M); } catch (e) { /* */ }
  }
  X.line('');
}
/** THE CEREMONY "מיומן": the key, the bolt of the wood chamber's door by his own hand, the five new stations lighting one by one */
async function rite(X) {
  const R = S2.rankUp, d = R.door;
  X.shot([d.x + 10, d.y + 8, d.z + 12], [d.x, d.y + 2, d.z], 1.6);
  X.line('הממונה מוסר לכם מפתח: "מעתה אתה מיומן". פתחו בעצמכם את דלת לשכת העצים', 0);
  await beat(X, 1400);
  await bolt(X, d);
  try { X.perfect('הלשכה נפתחה', { x: d.x, y: d.y + 3, z: d.z }); } catch (e) { /* */ }
  await beat(X, 900);
  const names = ['☝ תרגיל הפיס', '⛰ האפר לתפוח', '🔥 המערכה השנייה', '🌄 ברקאי והטלה', '🦴 האברים לכבש'];
  for (let i = 0; i < R.tour.length; i++) {
    const p = R.tour[i];
    X.shot([p[0] + 16, p[1] + 18, p[2] + 18], p, 1.1); X.line(`נפתח: ${names[i]}`, 0);
    await beat(X, 1150);
    try { X.sparks(p[0], p[1] + 2, p[2], 30); X.play('starPop'); X.haptic && X.haptic(20); } catch (e) { /* */ }
    await beat(X, 500);
  }
  try { await X.perfectScreen('תפקיד חדש: המוליך · שלמים ומנחה · שלוש לשכות', 'מיומן!'); } catch (e) { /* */ }
  X.line('');
}
export function makePack158(env = {}) {
  Object.assign(ENV, env);
  let X0 = null;
  const P = {
    time: env,
    id: 'mishmar', key: 'h158', name: 'משמרת במקדש', PLAN, ACTS, icon: '🔥',
    create(save) {
      const M = createH158(save, { test: !!ENV.test, lv: ENV.lv, from157: ENV.from157 });
      if (M.finished()) M.close();
      if (ENV.start && !P._started) { P._started = 1; const { k, lv } = ENV.start; LISH.on = LISHKOT.includes(k); night(); M.st.intro = 1; M.st.learned = Math.max(2, M.st.learned | 0); M.autoTo((m) => m.k === k && m.lv === (lv || 1)); }
      return M;
    },
    count: (M) => M.count(),
    noSum(m, M, res, stars) {
      const s = M.shift && M.shift(); if (!s || M.finished()) return false;
      const nk = M.nowK();
      try { X0 && X0.line(`${ICONS[m.k] || ''} ${'★'.repeat(stars | 0)}${'☆'.repeat(3 - (stars | 0))} · הלאה: ${TITLES[nk] || ''}`, 2600); } catch (e) { /* */ }
      return true;
    },
    freeFilms: true,
    workLinks: false,
    endTitle: 'המשמרת הושלמה!',
    endSub: 'שלום, הכל שלום (תמיד א, ג)',
    film: [],
    sync(M, S0, instant, X) { if (!X) return; X0 = X; setPlan(M); lishOf(M); night(); try { syncWorld(X, M); sync8(X, M); } catch (e) { /* */ } },
    before(m, X, M) {
      if (m) return null;
      if (!M.shift()) return ENV.test ? testPick(X, M) : opening(X, M);
      const k = M.nowK(); if (!k) return null;
      const list = M.helperBefore(k); if (!list.length) return null;
      return helperClips(X, M, list);
    },
    async finale(X, M) {
      const s = M.shift(); const res = (s && s.res) || {};
      try { syncWorld(X, M); sync8(X, M); } catch (e) { /* */ }
      if (s && s.kind === 'lishka') {
        const k = s.seq[0], r = res[k] || {};
        const where = k === 'etzim' ? [[-14, 26, 56], [-24, 16, 44]] : k === 'tlaim' ? [[S2.tlaim.x + 14, 24, S2.tlaim.z + 12], [S2.tlaim.x + 6, 16, S2.tlaim.z]] : [[-20, 34, 40], [-38, 18, 10]];
        X.shot(where[0], where[1], 1.6);
        X.line(k === 'etzim' ? 'העצים הבדוקים מחכים ליד הכבש: מחר במערכה בלי זית וגפן' : k === 'tlaim' ? 'הטלה הבדוק בדיר: מחר בתחנת ברקאי — טלה אחד פחות לבדוק' : 'הכלים בעמדות: מחר כל תחנה מוצאת את הכלי שלה', 0);
        await beat(X, 2600);
        try { await X.perfectScreen(`${ICONS[k]} ${'★'.repeat(r.stars | 0)}`, 'נמסר!'); } catch (e) { /* */ }
        M.close(); LISH.on = false; X.line(''); return;
      }
      quiet(true, null, 0.35);
      const F = SB.finale;
      X.shot(F.eye, F.aim, 3.4);
      X.line('"שלום, הכל שלום"', 0); try { X.play('bell'); } catch (e) { /* */ }
      await beat(X, 3400);
      NT.off = true; try { ENV.setTime && ENV.setTime('dawn'); } catch (e) { /* */ }
      X.line('עלה ברקאי: השמיים מאירים במזרח', 0);
      for (let w = 0; w < 2; w++) {
        for (let i = 0; i < 4; i++) { const x = -150 + (i + w * 0.5) * 40, z = (i % 2 ? -1 : 1) * 30, y = 70 + ((i + w) % 3) * 10; try { X.sparks(x, y, z, 40); X.sparks(x, y + 2, z, 20); } catch (e) { /* */ } }
        try { X.play(w ? 'starPop' : 'pop'); X.haptic && X.haptic(30); } catch (e) { /* */ }
        await beat(X, 700);
      }
      await beat(X, 600);
      const all = s ? s.seq.map((k) => (res[k] ? res[k].stars | 0 : 0)) : [];
      const stars = all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : 3;
      try { await X.perfectScreen(s ? s.seq.map((k) => `${ICONS[k]} ${'★'.repeat((res[k] && res[k].stars) | 0)}`).join('  ') : '', stars >= 3 ? 'משמרת מושלמת!' : 'המשמרת הושלמה'); } catch (e) { /* */ }
      const sum = M.close();
      if (sum && sum.rankUp) { NT.off = false; night(); await rite(X); }
      const st = M.st;
      const peek = !sum ? '' : sum.rankUp ? 'מחר: תפקיד המוליך, ובקשה ראשונה מלשכת העצים' : sum.opened.includes('roles') ? 'נפתח: לוח התפקידים — השומר, התורם' : sum.opened.includes('memune') ? 'נפתח: תפקיד הממונה — כל התחנות במשמרת אחת' : sum.opened.length ? 'נפתחה רמה חדשה: ' + sum.opened.filter((q) => q.includes(':')).map((q) => TITLES[q.split(':')[0]] + ' ' + 'אבג'[(q.split(':')[1] | 0) - 1]).join(', ') : st.req ? `בלוח התפקידים מחכה בקשה: ${TITLES[st.req]}` : (st.rank | 0) < 2 ? `לדרגת מיומן: ${Math.max(0, 15 - (st.stars | 0))} כוכבים עוד, ו־3 כוכבים בשלוש תחנות` : 'מחר: משמרת חדשה';
      X.line(peek, 3600);
      await beat(X, 2600);
      try { ENV.restoreTime && ENV.restoreTime(); } catch (e) { /* */ } NT.off = false; quiet(false);
    },
    rest() {},
    dispose() {},
  };
  return P;
}
