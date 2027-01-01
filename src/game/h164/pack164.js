/* ── build 164 ── h164/pack164.js — Phase B wave 8 (the last) = the rest of the year, as a pack for the stage director (the same
 * director as waves 1–7; spec docs/specs/shlav-b-he.md v4.4 §5.3–5.4, §13.1 item 8; the wave's detail docs/brainstorm/shlav-b-gal-8/,
 * tools 9.0–9.6, build conditions 07). Waves 1–7's packs stay as they were; this one is wave 6's superset (copied from pack162, its own
 * lines marked "164"): wave 8's ten day minigames, the day kinds of cal164.js (`#yom164=<kind>`), and the closing flight
 * "המקדש שלך חי" (condition 15: one flight over the Mount, a gold line "X שבנית / Y שעשית בו" from the child's real data, half a
 * minute; once, when rank 5 and a wave-8 festival was played; `#chai164` shows it at once). */
import { open7 } from '../olam/tnu-petach.js';   // ── tzevet-5 ──
import { knisa, KNISA, KNISA_LINK } from '../olam/knisa.js';   // ── knisa ── (the walk into the court at sunrise)
import { zman, zmanHold, setPlan } from '../olam/tnu-zman.js';   // ── tzevet-4 ── (the hour of each station; ?zman=0)
import { PLAN, TITLES, ICONS, ROLES, REQ, createH164, defaultRole, memuneOpen, rolesOpen, DAWN, LISHKOT, R2, R3, R4, R5, C5, L5, seals3, seals4, seals5, RANK, seqOf, YOMI, YOMI8, YREQ } from './plan164.js';   // 164
import { ACTS as A161 } from '../h161/pack161.js';   // 162
import { TEKIOT_ACT, PANIM_ACT, MUSAFS_ACT, CHALUKA_ACT } from '../h162/act-shabbat.js';
import { MUSAFRC_ACT, MASUOT_ACT, REGEL_ACT, REGLUACH_ACT } from '../h162/act-rc-regel.js';
import { KITOT_ACT, OMER_ACT, SEFALIM_ACT, PACH_ACT } from '../h162/act-chag.js';
import { boardOf, DAYS } from './cal164.js';   // 164
import { sync12, frame12 } from '../h162/world162.js';
import { SHTEI_ACT, BIKURIM_ACT, TEKIOTRH_ACT, YK_ACT, ARAVOT_ACT } from './act-moadim.js';   // 164
import { SHOEVA_ACT, PARIM_ACT, PESACH2_ACT, KUPOT_ACT, HAKHEL_ACT } from './act-shana.js';   // 164
import { initWorld, frameWorld, sync as syncWorld, helperLive, helperKohen } from '../h157/world157.js';
import { sync8, frame8, helperLive8 } from '../h158/world158.js';
import { sync9, frame9, helperLive9 } from '../h159/world159.js';
import { sync10, frame10, helperLive10 } from '../h160/world160.js';
import { sync11, frame11, helperLive11 } from '../h161/world161.js';
import { SB, FL, quiet } from '../h157/kit157.js';
import { BOOK } from '../world/grid.js';

const S6 = BOOK.sB6, S5 = BOOK.sB5, S4 = BOOK.sB4, S3 = BOOK.sB3, S2 = BOOK.sB2;
export const ENV = { test: false, lv: null, start: null, setTime: null, restoreTime: null, from158: null, from159: null, from160: null, from161: null, from162: null, yom: null, chai: false };   // 164
const NT = { t: 0, off: false };
export const ACTS = {
  ...Object.fromEntries(Object.entries(A161).filter(([k]) => !k.startsWith('__'))),
  tekiot: TEKIOT_ACT, panim: PANIM_ACT, musafs: MUSAFS_ACT, chaluka: CHALUKA_ACT, musafrc: MUSAFRC_ACT, masuot: MASUOT_ACT,   // 162
  regel: REGEL_ACT, regluach: REGLUACH_ACT, kitot: KITOT_ACT, omer: OMER_ACT, sefalim: SEFALIM_ACT, pach: PACH_ACT,
  shtei: SHTEI_ACT, bikurim: BIKURIM_ACT, tekiotrh: TEKIOTRH_ACT, yk: YK_ACT, aravot: ARAVOT_ACT,   // 164
  shoeva: SHOEVA_ACT, parim: PARIM_ACT, pesach2: PESACH2_ACT, kupot: KUPOT_ACT, hakhel: HAKHEL_ACT,   // 164
  __init(X) { initWorld(X); },
  __frame(dt, X) { frameWorld(dt, X); frame8(); frame9(); frame10(); frame11(); frame12(); NT.t -= dt; if (NT.t <= 0 && !NT.off) { NT.t = 2; night(); } },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// ── knisa ── once in a shift, before the first station that is not night work: the sun rises and he walks into the court; ?knisa=0 = without
const KN = { link: KNISA_LINK, was: false };
const dawnDue = (M, k) => { try { const s = M.shift(); if (!KNISA || !s || s.kind === 'lishka' || s.knisa || ENV.test || ENV.start) return false; return ['dawn', 'noon'].includes(zman('nightd')) && !!k; } catch (e) { return false; } };
async function dawnWalk(X, M) {
  const s = M.shift && M.shift(); if (s) s.knisa = 1; NT.off = true; let ok = false; const st = M.st || {};
  try { const p = knisa(X, { short: !KN.link && !!st.knisa }); zmanHold('zricha'); ok = await p; } catch (e) { /* the shift goes on */ }
  zmanHold(null); NT.off = false; KN.link = false; if (ok) st.knisa = (st.knisa | 0) + 1; night(); try { X.save && X.save(); } catch (e) { /* */ }
}
// ── /knisa ──
const beat = (X, ms) => (X && X.wait ? X.wait(ms / 1000) : sleep(ms));
const night = () => { try { ENV.setTime && ENV.setTime(zman(LISH.night ? 'nightd' : LISH.on && !LISH.dark ? 'noon' : LISH.eve ? 'dusk' : 'nightd')); } catch (e) { /* */ } };   // (build 161: the evening's menorah at dusk)   // (the locking is night work)
// a chamber's visit is day work (the probe: the chambers at night were black rooms with gray dots): the time follows it
const LISH = { on: false };
const lishOf = (M) => { try { const s = M.shift(), k = M.nowK ? M.nowK() : null; LISH.on = !!(s && s.kind === 'lishka' && !s.done) || LISHKOT.includes(k) || (YOMI.includes(k) && !['tekiot', 'kitot', 'omer'].includes(k));   /* 162: the day's work is day work */ LISH.dark = (k || (s && s.seq && s.seq[0])) === 'neilah'; LISH.eve = k === 'menorah' || k === 'tekiot' || !!(s && s.role === 'erev'); LISH.night = ['masuot', 'omer', 'kitot', 'shoeva'].includes(k);   /* 164: the water-drawing's night */   /* 162: the blasts at dusk; the masuot and the omer at night */ } catch (e) { LISH.on = false; } };
const near = (X, on) => { try { if (X.view && X.view.closeCam) X.view.closeCam(!!on, 'h164-film'); } catch (e) { /* */ } };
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
    const el = document.createElement('div'); el.className = 'h109-ui h157-card h160-card h161-card h162-card h164-card';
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
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h159-bolt';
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
  const T = X.THREE, gO = new T.Group(); gO.name = 'h164-open'; initWorld(X).add(gO);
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
  await dayBoard(X, M);   // 162: the day's board, two seconds
  let role = null, kind = 'regular';
  if ((st.learned | 0) < 2) role = defaultRole(st);
  else if (ENV.test) role = 'memune';
  else if (st.peak === 1) { role = 'ketoret'; X.line('הבוקר הקטורת שלכם: בעל הקטורת', 2600); await beat(X, 1600); }
  else {
    const mo = memuneOpen(st), rk = st.rank | 0 || 1, open = rolesOpen(st);
    const B = [];
    for (const r of ['ketoret', 'shomer', 'torem', 'molich', 'makriv', 'segan', 'madshen', 'machtah', 'erev']) if (open.includes(r)) B.push({ label: `${ROLE_IC[r]} ${ROLES[r].name}  ${board(st, r)}`, v: r });
    B.push({ label: mo ? '⭐ הממונה' : '🔒 הממונה', v: 'memune', off: !mo, gold: mo });
    if (st.req) B.push({ label: `📜 ${TITLES[st.req]}`, v: 'lishka:' + st.req, bubble: true });
    { const y = M.yreq && M.yreq(); if (y) B.push({ label: `${ICONS[y]} ${TITLES[y]}`, v: 'lishka:' + y, bubble: true }); }   // 162: the day's request
    const sockets = rk === 4 ? `<div style="margin-top:6px;font-size:15px">חותמות מצטיין: ${[0, 1, 2].map((i) => (i < seals5(st).length ? '🏅' : '◯')).join(' ')} · כוכבים ${Math.min(st.stars | 0, RANK.STARS5)}/${RANK.STARS5}</div>` : rk === 3 ? `<div style="margin-top:6px;font-size:15px">חותמות מומחה: ${[0, 1, 2].map((i) => (i < seals4(st).length ? '🏅' : '◯')).join(' ')} · כוכבים ${Math.min(st.stars | 0, RANK.STARS4)}/${RANK.STARS4}</div>` : rk === 2 ? `<div style="margin-top:6px;font-size:15px">חותמות ותיק: ${[0, 1, 2].map((i) => (i < seals3(st).length ? '🏅' : '◯')).join(' ')} · כוכבים ${Math.min(st.stars | 0, RANK.STARS3)}/${RANK.STARS3}</div>` : '';
    const head = `<div style="font-size:20px;font-weight:800">לוח התפקידים בבית המוקד</div><div style="margin-top:4px;font-size:14px;opacity:.9">${['', 'דרגה: מתחיל ⭐', 'דרגה: מיומן ⭐⭐', 'דרגה: ותיק ⭐⭐⭐', 'דרגה: מומחה ⭐⭐⭐⭐', 'דרגה: מצטיין המשמרת ⭐⭐⭐⭐⭐'][rk] || ''} · כוכבים ${st.stars | 0}</div>${sockets}<div style="margin-top:4px;font-size:12px;opacity:.75">זהב = עשית ב־3 כוכבים · כסף = עוזר ההר</div>${st.req ? `<div style="margin-top:6px;font-size:14px;color:#CFF0C0">📜 בקשה: ${REQ[st.req]}</div>` : ''}${M.yreq && M.yreq() ? `<div style="margin-top:4px;font-size:14px;color:#CFF0C0">${ICONS[M.yreq()]} ${REQ[M.yreq()]}</div>` : ''}<div style="margin-top:6px;font-size:15px;color:#FFE9A0">📅 ${boardOf(M.date(), M.yomNow()).big}</div>`;   // 162
    role = await card(head, B);
    if (String(role).startsWith('lishka:')) { M.begin(role, 'lishka', new Date().toISOString().slice(0, 10)); X.save(); LISH.on = true; night(); return; }
    st.choice.role = role;
    if (rk >= 2 && role !== 'memune') {
      const R = ROLES[role], seq = seqOf(R, rk).filter((k) => DAWN.includes(k));
      kind = await card(`<b style="font-size:20px;color:#FFE9A0">${R.name}</b><div style="margin-top:6px;font-size:15px">משמרת רגילה או קצרה?</div>`, [
        { label: `רגילה · ${seq.map((k) => ICONS[k]).join(' ')} + כרטיס`, v: 'regular', gold: true },
        ...seq.map((k) => ({ label: `קצרה · ${ICONS[k]} ${TITLES[k]} + כרטיס`, v: 'short:' + k })),
      ]);
      if (String(kind).startsWith('short:')) { st.choice.short = kind.slice(6); kind = 'short'; }
    }
  }
  M.begin(role, kind, new Date().toISOString().slice(0, 10));
  try { const r0 = SB.route[0], r1 = SB.route[1]; X.hero.setPos(r0[0] - 3, r0[1], Math.atan2(r1[0] - r0[0], r1[1] - r0[1])); } catch (e) { /* */ }
  { const s0 = M.shift(), R = ROLES[role] || { name: '' }, L = s0.link || {};
    const from = [L.etzim ? '🪵 עצים בדוקים' : '', L.tlaim ? '🐏 טלה בדוק' : '', L.kelim ? '🏺 הכלים בעמדות' : '', L.nesachim ? '🔖 הנסכים מוכנים' : '', L.begged ? '👘 בגד חדש' : '', L.caravan ? '🫏 עצי השיירה' : '', L.lechem ? '🍞 לחם הפנים על השולחן' : '', L.healed ? '🍷 יין טוב לכהנים' : '', L.locked ? '🔐 השערים ננעלו' : '', L.wells ? '⛲ הבורות מלאים' : '', L.flow ? '💧 האמה זורמת' : '', L.mended ? '🧵 הפרוכת תוקנה' : '', L.called ? '📢 הכרוז קרא' : '', L.roadsOk ? '🛣 הדרכים מתוקנות' : '', L.flock ? '🐑 טלאים בשער הצאן' : ''].filter(Boolean);
    await card(`<b style="font-size:22px;color:#FFE9A0">${R.name}${s0.kind === 'short' ? ' · קצרה' : ''}</b><div style="margin-top:8px;font-size:30px;letter-spacing:6px">${s0.seq.map((k) => ICONS[k]).join(' ')}</div>${s0.helper.length ? `<div style="margin-top:6px;font-size:14px;opacity:.8">עוזר ההר: ${s0.helper.map((k) => ICONS[k]).join(' ')}</div>` : ''}${s0.seq.some((k) => YOMI.includes(k)) ? `<div style="margin-top:6px;font-size:15px;color:#FFE9A0">📅 ${DAYS[s0.yom] ? DAYS[s0.yom].he : ''}: ${s0.seq.filter((k) => YOMI.includes(k)).map((k) => ICONS[k] + ' ' + TITLES[k]).join(' · ')}</div>` : ''}${from.length ? `<div style="margin-top:6px;font-size:14px;color:#CFF0C0">מהלשכות אתמול: ${from.join(' · ')}</div>` : ''}`, [{ label: 'יוצאים לעבודה', v: 1, gold: true }]); }
  X.save();
}
const ROLE_IC = { shomer: '🔥', torem: '⚱', molich: '☝', makriv: '🏺', segan: '🎺', madshen: '🕎', machtah: '📣', ketoret: '💨', erev: '🌇' };
/** a role's stations on the board: gold = this child did it at 3★, silver = עוזר ההר did it (round 2 §9) */
function board(st, r) { const R = ROLES[r], rk = st.rank | 0 || 1, seq = seqOf(R, rk); return seq.map((k) => `${ICONS[k]}${Object.values(st.s3[k] || {}).some((n) => (n | 0) > 0) ? '🟡' : '⚪'}`).join(''); }
async function testPick(X, M) {
  night(); M.st.intro = 1; M.st.learned = Math.max(2, M.st.learned | 0); M.st.rank = 5;
  await dayBoard(X, M);
  const b = [{ label: `⭐ משמרת שלמה של היום (${DAYS[M.yomNow()].he})`, v: 'all', gold: true }];
  for (const k of [...YOMI8, ...YOMI.filter((q) => !YOMI8.includes(q)), ...YREQ]) for (const lv of [1, 2, 3]) b.push({ label: `${ICONS[k]} ${TITLES[k].replace('כרטיס ציבור: ', '')} ${'אבג'[lv - 1]}`, v: k + ':' + lv });
  const v = await card('<div style="font-size:20px;font-weight:800">מצב בדיקה — גל 8: שאר השנה</div><div style="font-size:14px;opacity:.85">משחקוני גל 8 בכל הרמות · #yom164=truma וכו\' לכל יום · #chai164 = מסך הסיום</div>', b);
  if (v === 'all') M.begin('memune', 'regular', new Date().toISOString().slice(0, 10));
  else { const [k, lv] = v.split(':'); LISH.on = true; night(); M.autoTo((m) => m.k === k && m.lv === (lv | 0)); }
  X.save();
}
/** THE DAY'S BOARD (item א): the camera at the wooden board, one line and the small one — two seconds, a tap skips */
async function dayBoard(X, M) {
  try {
    const bd = boardOf(M.date(), M.yomNow()); sync12(X, M, bd);
    const L = S6.luach; X.shot(L.cam.eye, L.cam.aim, 0.9);
    X.line(`📅 ${bd.big}`, 0); await tapOr(X, 2000); X.line('');
  } catch (e) { /* */ }
}
async function helperClips(X, M, list) {
  for (const h of list) {
    X.line(`עוזר ההר: ${TITLES[h]}`, 0);
    try { if (R5.includes(h)) await helperLive11(X, M, h, (ms) => beat(X, ms)); else if (R4.includes(h)) await helperLive10(X, M, h, (ms) => beat(X, ms)); else if (R3.includes(h)) await helperLive9(X, M, h, (ms) => beat(X, ms)); else if (R2.includes(h)) await helperLive8(X, M, h, (ms) => beat(X, ms)); else await helperLive(X, M, h, (ms) => beat(X, ms)); } catch (e) { await beat(X, 2600); }
    M.helped(h); try { syncWorld(X, M); sync8(X, M); sync9(X, M); sync10(X, M); sync11(X, M); } catch (e) { /* */ }
  }
  X.line('');
}
/** the sudar: a white cloth at world point p; the child swipes it UP (≥ 110 dp) — station 23's own gesture, by his own hand */
function sudar(X, p) {
  return new Promise((res) => {
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h159-sudar';
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:56;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); const g = cv.getContext('2d'); let raf = 0, lift = 0, hold = null, done = false; const t0 = performance.now();
    const draw = () => {
      const t = (performance.now() - t0) / 1000, dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * dpr)) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      const q = X.view.project(p.x, p.y + 2, p.z), y = q.y - lift;
      g.fillStyle = '#F6F2E6'; g.beginPath(); g.moveTo(q.x - 40, y); g.quadraticCurveTo(q.x, y - 20 + 8 * Math.sin(t * 6), q.x + 40, y); g.lineTo(q.x + 34, y + 60); g.quadraticCurveTo(q.x, y + 48, q.x - 34, y + 60); g.closePath(); g.fill(); g.strokeStyle = '#E9C46A'; g.lineWidth = 3; g.stroke();
      g.font = '800 16px Heebo, system-ui'; g.fillStyle = '#FFF6E0'; g.textAlign = 'center'; g.fillText('הניפו את הסודרין ⇡', q.x, q.y + 96);
      if (!hold) { g.font = '34px system-ui'; g.fillText('👆', q.x + 26, q.y + 70 + 6 * Math.sin(t * 5)); }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    cv.addEventListener('pointerdown', (e) => { hold = { y: e.clientY, l: lift }; });
    cv.addEventListener('pointermove', (e) => { if (!hold || done) return; lift = Math.max(0, Math.min(140, hold.l + (hold.y - e.clientY))); if (lift >= 110) { done = true; cancelAnimationFrame(raf); cv.remove(); try { X.play('fanfare'); X.haptic && X.haptic([20, 30, 40]); X.sparks(p.x, p.y + 3, p.z, 30); } catch (er) { /* */ } res(); } });
    cv.addEventListener('pointerup', () => { hold = null; });
    setTimeout(() => { if (!done) { done = true; cancelAnimationFrame(raf); cv.remove(); res(); } }, 45000);
  });
}
/** THE CEREMONY "ותיק": the sudar at the SW corner by his own hand, the five new stations lighting one by one */
async function rite159(X) {
  const R = S3.rankUp, c = R.corner;
  X.shot([c.x - 10, c.y + 8, c.z + 14], [c.x, c.y + 1, c.z], 1.6);
  X.line('הממונה מוסר לכם את הסודרין: "מעתה אתה ותיק". הניפו אותו בעצמכם', 0);
  await beat(X, 1400);
  await sudar(X, c);
  try { X.perfect('ותיק!', { x: c.x, y: c.y + 3, z: c.z }); } catch (e) { /* */ }
  await beat(X, 900);
  const names = ['🫓 החביתין', '🏺 הדם', '💧 הניתוח וההדחה', '🔥 האברים למזבח', '🎺 הניסוך והשיר'];
  for (let i = 0; i < R.tour.length; i++) {
    const p = R.tour[i];
    X.shot([p[0] + 16, p[1] + 18, p[2] + 18], p, 1.1); X.line(`נפתח: ${names[i]}`, 0);
    await beat(X, 1150);
    try { X.sparks(p[0], p[1] + 2, p[2], 30); X.play('starPop'); X.haptic && X.haptic(20); } catch (e) { /* */ }
    await beat(X, 500);
  }
  try { await X.perfectScreen('תפקידים חדשים: המקריב והסגן · תודה, אשם, קינים · שלוש לשכות ושיירת העצים', 'ותיק!'); } catch (e) { /* */ }
  X.line('');
}
/** the key in the great gate (Tamid 3:6–7): the child pushes it in and turns it (a drag down then sideways) — station 10's gesture */
function gateKey(X, p) {
  return new Promise((res) => {
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h160-key';
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:56;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); const g = cv.getContext('2d'); let raf = 0, depth = 0, turn = 0, hold = null, done = false; const t0 = performance.now();
    const draw = () => {
      const t = (performance.now() - t0) / 1000, dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * dpr)) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      const q = X.view.project(p.x, p.y + 3, p.z);
      g.fillStyle = 'rgba(10,8,4,.85)'; g.fillRect(q.x - 22, q.y - 70, 44, 140); g.fillStyle = `rgba(255,210,90,${0.4 + 0.6 * depth})`; g.fillRect(q.x - 6, q.y - 64, 12, 128 * depth);
      g.save(); g.translate(q.x, q.y - 70 + 128 * depth); g.rotate(turn * Math.PI / 2); g.font = '44px system-ui'; g.textAlign = 'center'; g.fillText('🗝', 0, 0); g.restore();
      g.font = '800 16px Heebo, system-ui'; g.fillStyle = '#FFF6E0'; g.textAlign = 'center'; g.fillText(depth < 1 ? 'גררו למטה: המפתח נכנס ⇣' : 'גררו לצד: סובבו ⟳', q.x, q.y + 100);
      if (!hold) { g.font = '34px system-ui'; g.fillText('👆', q.x + 30, q.y + 60 + 6 * Math.sin(t * 5)); }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    cv.addEventListener('pointerdown', (e) => { hold = { x: e.clientX, y: e.clientY, d: depth, r: turn }; });
    cv.addEventListener('pointermove', (e) => { if (!hold || done) return; if (depth < 1) { depth = Math.max(0, Math.min(1, hold.d + (e.clientY - hold.y) / 140)); if (depth >= 1) { hold = { x: e.clientX, y: e.clientY, d: 1, r: turn }; try { X.play('pop'); X.haptic && X.haptic(20); } catch (er) { /* */ } } } else { turn = Math.max(0, Math.min(1, hold.r + Math.abs(e.clientX - hold.x) / 120)); if (turn >= 1) { done = true; cancelAnimationFrame(raf); cv.remove(); try { X.play('creak'); X.haptic && X.haptic([20, 30, 60]); X.sparks(p.x, p.y + 3, p.z, 30); } catch (er) { /* */ } res(); } } });
    cv.addEventListener('pointerup', () => { hold = null; });
    setTimeout(() => { if (!done) { done = true; cancelAnimationFrame(raf); cv.remove(); res(); } }, 45000);
  });
}
/** THE CEREMONY "מומחה": the memune hands the two keys of the Heichal; the child opens the great gate; the five new stations light */
async function rite(X) {
  const R = S4.rankUp, c = R.gate;
  X.shot([c.x + 8, c.y + 4, c.z + 7], [c.x - 6, c.y + 3, c.z], 1.6);
  X.line('הממונה מוסר לכם את שני המפתחות של ההיכל: "מעתה אתה מומחה". פתחו בעצמכם (תמיד ג, ו)', 0);
  await beat(X, 1400);
  await gateKey(X, { x: c.x - 6, y: c.y, z: c.z });
  try { X.perfect('מומחה!', { x: c.x - 6, y: c.y + 3, z: c.z }); } catch (e) { /* */ }
  await beat(X, 900);
  const names = ['🗝 השער הגדול', '✨ מזבח הזהב', '🕎 הטבת הנרות', '🔥 המחתה', '📣 המגרפה'];
  for (let i = 0; i < R.tour.length; i++) {
    const p = R.tour[i];
    X.shot(i < 3 ? [p[0] + 5, p[1] + 3, p[2] + 4] : [p[0] + 16, p[1] + 18, p[2] + 18], p, 1.1); X.line(`נפתח: ${names[i]}`, 0);
    await beat(X, 1150);
    try { X.sparks(p[0], p[1] + 1, p[2], 30); X.play('starPop'); X.haptic && X.haptic(20); } catch (e) { /* */ }
    await beat(X, 500);
  }
  try { await X.perfectScreen('תפקידים חדשים: המדשן ובעל המחתה · חטאת, יולדת · שלוש לשכות ועבודות המים', 'מומחה!'); } catch (e) { /* */ }
  X.line('');
}
/** the spoon and the bazach at world point p: the child lifts them himself (a swipe up ≥ 110 dp) — station 20's own hands */
function spoon(X, p) {
  return new Promise((res) => {
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h161-spoon';
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:56;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); const g = cv.getContext('2d'); let raf = 0, lift = 0, hold = null, done = false; const t0 = performance.now();
    const draw = () => {
      const t = (performance.now() - t0) / 1000, dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * dpr)) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      const q = X.view.project(p.x, p.y + 2, p.z), y = q.y - lift;
      g.fillStyle = '#C9A23A'; g.beginPath(); g.ellipse(q.x - 30, y, 34, 14, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#FFE27A'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.ellipse(q.x + 34, y + 6, 22, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = `rgba(240,240,245,${0.2 + 0.2 * Math.sin(t * 3)})`; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(q.x - 30 + 6 * Math.sin(t * 2 + i), y - 20 - i * 16, 6 + i * 2, 0, Math.PI * 2); g.fill(); }
      g.font = '800 16px Heebo, system-ui'; g.fillStyle = '#FFF6E0'; g.textAlign = 'center'; g.fillText('הרימו את הכף והבזך ⇡', q.x, q.y + 70);
      if (!hold) { g.font = '34px system-ui'; g.fillText('👆', q.x + 26, q.y + 46 + 6 * Math.sin(t * 5)); }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    cv.addEventListener('pointerdown', (e) => { hold = { y: e.clientY, l: lift }; });
    cv.addEventListener('pointermove', (e) => { if (!hold || done) return; lift = Math.max(0, Math.min(140, hold.l + (hold.y - e.clientY))); if (lift >= 110) { done = true; cancelAnimationFrame(raf); cv.remove(); try { X.play('fanfare'); X.haptic && X.haptic([20, 30, 60]); X.sparks(p.x, p.y + 3, p.z, 36); } catch (er) { /* */ } res(); } });
    cv.addEventListener('pointerup', () => { hold = null; });
    setTimeout(() => { if (!done) { done = true; cancelAnimationFrame(raf); cv.remove(); res(); } }, 45000);
  });
}
/** THE CEREMONY "מצטיין המשמרת": in the Gazit the lot's count goes round the circle and stops on the child; the memune hands him the
 *  spoon and the bazach; he lifts them; the five new stations light one by one */
async function rite161(X) {
  const R = S5.rankUp, c = R.gazit;
  X.shot([c.x, c.y + 24, c.z - 12], [c.x, c.y + 1, c.z], 1.6);
  X.line('לשכת הגזית. הממונה: "חדשים לקטורת, באו והפיסו" (תמיד ה, ב)', 0);
  await beat(X, 1600);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; try { X.sparks(c.x + Math.cos(a) * 5, c.y + 2, c.z + Math.sin(a) * 5, 6); X.play(i === 8 ? 'starPop' : 'pop'); X.haptic && X.haptic(8); } catch (e) { /* */ } await beat(X, i < 6 ? 260 : 420 + (i - 6) * 160); }
  X.line('הספירה נעצרה עליכם: "זכית בקטורת". הממונה מוסר לכם את הכף והבזך', 0);
  await beat(X, 1200);
  await spoon(X, { x: c.x, y: c.y, z: c.z });
  try { X.perfect('מצטיין המשמרת!', { x: c.x, y: c.y + 3, z: c.z }); } catch (e) { /* */ }
  await beat(X, 900);
  const names = ['🎲 לשכת הגזית', '🟠 צבירת הגחלים', '💨 הקטרת הקטורת', '🙌 ברכת כהנים', '🕯 המנורה בערב'];
  for (let i = 0; i < R.tour.length; i++) {
    const p = R.tour[i];
    X.shot(i === 0 ? [p[0], p[1] + 20, p[2] - 14] : [p[0] + 6, p[1] + 3, p[2] + 5], p, 1.1); X.line(`נפתח: ${names[i]}`, 0);
    await beat(X, 1150);
    try { X.sparks(p[0], p[1] + 1, p[2], 30); X.play('starPop'); X.haptic && X.haptic(20); } catch (e) { /* */ }
    await beat(X, 500);
  }
  try { await X.perfectScreen('תפקידים חדשים: בעל הקטורת ובין הערביים · נזיר, מצורע, בכור ומעשר, צירופים · הפרוכות, הכרוז, הדרכים והצאן', 'מצטיין המשמרת!'); } catch (e) { /* */ }
  X.line('');
}
/* (rank 1 → 2 inside wave 3's pack: wave 2's own rite, copied unchanged) */
/** THE CEREMONY "מיומן": the key, the bolt of the wood chamber's door by his own hand, the five new stations lighting one by one */
async function rite158(X) {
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
const DELIV = {
  etzim: ['העצים הבדוקים מחכים ליד הכבש: מחר במערכה בלי זית וגפן', [[-14, 26, 56], [-24, 16, 44]]],
  tlaim: ['הטלה הבדוק בדיר: מחר בתחנת ברקאי — טלה אחד פחות לבדוק', [[S2.tlaim.x + 14, 24, S2.tlaim.z + 12], [S2.tlaim.x + 6, 16, S2.tlaim.z]]],
  kelim: ['הכלים בעמדות: מחר כל תחנה מוצאת את הכלי שלה', [[-20, 34, 40], [-38, 18, 10]]],
  chotamot: ['הנסכים מוכנים: הכרטיס הבא מתחיל איתם במקום', [[-12, 26, 26], [-24, 16, 14]]],
  malbish: ['הכהן חוזר לתחנה בבגד חדש; מהבלוי — פתילות לשמחת בית השואבה', [[S3.malbish.x + 12, 26, S3.malbish.z + 14], [S3.malbish.x + 2, 17, S3.malbish.z + 3]]],
  avtinas: ['הקטורת בכלי המלאי של הלשכה: הוא מתמלא מביקור לביקור', [[S3.avtinas.door.x + 10, 26, S3.avtinas.door.z + 12], [S3.avtinas.door.x + 2, 17, S3.avtinas.door.z + 1]]],
  lechem: ['לחם הפנים מסודר בשתי מערכות על השולחן בהיכל', [[S4.shulchan.x + 5, S4.hfloor + 4, S4.shulchan.z - 4], [S4.shulchan.x, S4.hfloor + 1, S4.shulchan.z]]],
  benachiya: ['המדף של בן אחיה נשמר: הכדים שמיינתם מחכים לפעם הבאה', [[S4.benachiya.door.x + 10, 26, S4.benachiya.door.z + 12], [S4.benachiya.door.x, 17, S4.benachiya.door.z + 1]]],
  neilah: ['כל השערים נעולים; המפתחות על השלשלת בבית המוקד עד הבוקר', [S4.neilah.cam.night.eye, S4.neilah.cam.night.aim]],
  shichin: ['הבורות מלאים לעולי הרגל; התעלות שלכם נשארות על המפה', [S4.mayim.cam.eye, S4.mayim.cam.aim]],
  ama: ['המים זורמים באמה מעיטם אל העזרה', [S4.mayim.cam.eye, S4.mayim.cam.aim]],
  shayara: ['העצים נערמים בלשכת העצים: המערכה של מחר טובה. הדרך שלכם נשארת על המפה', [[-14, 26, 56], [-27, 16, 44]]],
  parochet: ['הפרוכת שלמה: הקרע נסגר, לא רואים איפה היה', [S5.parochet.cam.eye, S5.parochet.cam.aim]],
  karoz: ['כולם במקומם: הכהנים בעבודתם, הלויים על הדוכן, ישראל במעמדם', [S5.karoz.cam.eye, S5.karoz.cam.aim]],
  drachim: ['הדרכים מתוקנות והקברות מצוינים: עולי הרגל הולכים בטהרה', [S5.map.cam.eye, S5.map.cam.aim]],
  masuot: ['ראש חודש מקודש: האש קפצה מהר להר, וכל הגולה יודעת', [S6.map.cam.eye, S6.map.cam.aim]],   // 162
  regluach: ['המשפחה חוגגת את כל הרגל: בכל יום בשר שמחה, ובשבת — מנוחה', [S6.regel.cam.eye, S6.regel.cam.aim]],   // 162
  tzon: ['הטלאים בשער הצאן, בלי מום: מחר — לתמיד', [[S5.map.sheepGate.x + 14, 30, S5.map.sheepGate.z + 16], [S5.map.sheepGate.x, 16, S5.map.sheepGate.z]]],
};
/* ── 164: "המקדש שלך חי" (condition 15) — one flight over the Mount; at each place one gold line, "X שבנית" and beside it "Y שעשית בו",
 * from the child's REAL data (the save of the build: stages done; the shift's save: plays, lamps, feats). No minigame; ~30 s; a tap
 * goes on. Then the game goes on as usual. */
const C8 = BOOK.sB8.chai;
function chaiLines(M) {
  const st = M.st, P = st.plays || {}, n = (k) => Object.entries(P).filter(([id]) => id.replace(/\d+$/, '') === k).reduce((a, [, v]) => a + (v | 0), 0);
  const tamid = n('olah') + n('haalaa') + n('evarim'), menorah = n('nerot') + n('menorah'), shoeva = n('shoeva'), ket = n('haktara');
  const fest = YOMI8.filter((k) => n(k) > 0).map((k) => TITLES[k].split(':')[0]);
  return [
    ['השערים שבנית', (st.shifts | 0) > 1 ? `${st.shifts} משמרות שעברו בהם` : 'המשמרת שעברה בהם'],
    ['המזבח שבנית', tamid ? `${tamid} פעמים שהעלית עליו` : 'האש שבערה עליו בכל בוקר'],
    ['ההיכל שבנית', ket ? `${ket} פעמים שהקטרת בו` : menorah > 1 ? `${menorah} פעמים שהיטבת בו את הנרות` : 'הנרות שהיטבת בו'],
    ['עזרת הנשים שבנית', shoeva ? 'האור של בית השואבה' : 'העם שעלה לרגל'],
    ['המקדש שבנית', fest.length ? `השנה שעשית בו: ${fest.slice(0, 3).join(', ')}` : 'השנה כולה'],
  ];
}
async function chai(X, M) {
  const L = chaiLines(M), path = C8.path, aim = C8.aim;
  try { ENV.setTime && ENV.setTime('dusk'); } catch (e) { /* */ }
  X.line('המקדש שלך חי', 0); try { X.play('bell'); } catch (e) { /* */ }
  for (let i = 0; i < path.length; i++) {
    X.shot(path[i], aim, i ? 4.2 : 2.6);
    const l = L[Math.min(i, L.length - 1)];
    X.line(`✨ ${l[0]} · ${l[1]}`, 0);
    try { X.sparks(aim[0] + (i - 2) * 25, 30, aim[2] + (i % 2 ? 18 : -18), 24); } catch (e) { /* */ }
    if (await tapOr(X, 5200) && i < path.length - 1) continue;
  }
  { const l = L[L.length - 1]; X.line(`✨ ${l[0]} · ${l[1]}`, 0); }
  await beat(X, 3000);
  try { await X.perfectScreen('🔥 🕎 🎺 🌿 📜', 'המקדש שלך חי'); } catch (e) { /* */ }
  X.line('');
}
export function makePack164(env = {}) {
  Object.assign(ENV, env);
  let X0 = null;
  const P = {
    time: env,
    id: 'mishmar', key: 'h164', name: 'משמרת במקדש', PLAN, ACTS, icon: '🔥',
    create(save) {
      const M = createH164(save, { test: !!ENV.test, lv: ENV.lv, from161: ENV.from161, from162: ENV.from162, yom: ENV.yom || null });   // 164
      if (M.finished()) M.close();
      if (ENV.start && !P._started) { P._started = 1; const { k, lv } = ENV.start; LISH.on = LISHKOT.includes(k) || YOMI.includes(k) || YREQ.includes(k); LISH.dark = k === 'neilah'; night(); M.st.intro = 1; M.st.learned = Math.max(2, M.st.learned | 0); M.autoTo((m) => m.k === k && m.lv === (lv || 1)); }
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
    sync(M, S0, instant, X) { if (!X) return; X0 = X; setPlan(M); lishOf(M); night(); try { syncWorld(X, M); sync8(X, M); sync9(X, M); sync10(X, M); sync11(X, M); sync12(X, M, null); } catch (e) { /* */ } },
    before(m, X, M) {
      if (m) return null;
      if (!M.shift()) return ENV.test ? testPick(X, M) : KN.link ? dawnWalk(X, M).then(() => opening(X, M)) : opening(X, M);   // ── knisa ── (#knisa: straight to it)
      const k = M.nowK(); if (!k) return null;
      const list = M.helperBefore(k), walk = dawnDue(M, k); if (!list.length) return walk ? dawnWalk(X, M) : null;   // ── knisa ──
      return walk ? helperClips(X, M, list).then(() => dawnWalk(X, M)) : helperClips(X, M, list);
    },
    async finale(X, M) {
      const s = M.shift(); const res = (s && s.res) || {};
      try { syncWorld(X, M); sync8(X, M); sync9(X, M); sync10(X, M); sync11(X, M); } catch (e) { /* */ }
      if (s && s.kind === 'lishka') {
        const k = s.seq[0], r = res[k] || {}, d = DELIV[k] || DELIV.kelim;
        X.shot(d[1][0], d[1][1], 1.6);
        X.line(d[0], 0);
        await beat(X, 2600);
        try { await X.perfectScreen(`${ICONS[k]} ${'★'.repeat(r.stars | 0)}`, 'נמסר!'); } catch (e) { /* */ }
        M.close(); LISH.on = false; X.line(''); return;
      }
      quiet(true, null, 0.35);
      if (s && s.yom === 'erev') {   // 162: Friday ends with the six blasts — the city of candles, quiet
        const T = S6.tekiot; X.shot(T.over.eye, T.over.aim, 2.4); X.line('העיר כולה נרות בחלונות. שבת שלום. המשמרת שלכם שמורה', 0);
        for (let i = 0; i < 10; i++) { try { X.sparks(T.over.aim[0] + (i % 5) * 18 - 36, 30 + (i % 3) * 6, T.over.aim[2] + Math.floor(i / 5) * 20 - 10, 6); } catch (e) { /* */ } await beat(X, 260); }
        await beat(X, 1600);
      }
      if (ENV.chai || M.chaiDue()) { ENV.chai = false; await chai(X, M); M.chaiSeen(); }   // 164: the closing flight, once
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
      if (sum && sum.rankUp) { NT.off = false; night(); if (sum.rank >= 5) await rite161(X); else if (sum.rank >= 4) await rite(X); else if (sum.rank >= 3) await rite159(X); else await rite158(X); }
      const st = M.st;
      const peek = !sum ? '' : sum.rankUp ? (sum.rank >= 5 ? 'מחר: הקטורת הראשונה שלכם, ובקשה ראשונה מלשכת הפרוכות' : sum.rank >= 4 ? 'מחר: המדשן ובעל המחתה, ובקשה ראשונה מבית גרמו' : sum.rank >= 3 ? 'מחר: המקריב והסגן, ובקשה ראשונה מלשכת החותמות' : 'מחר: תפקיד המוליך, ובקשה ראשונה מלשכת העצים') : sum.opened.includes('roles') ? 'נפתח: לוח התפקידים — השומר, התורם' : sum.opened.includes('memune') ? 'נפתח: תפקיד הממונה — כל התחנות במשמרת אחת' : sum.opened.length ? 'נפתחה רמה חדשה: ' + sum.opened.filter((q) => q.includes(':')).map((q) => TITLES[q.split(':')[0]] + ' ' + 'אבג'[(q.split(':')[1] | 0) - 1]).join(', ') : st.req ? `בלוח התפקידים מחכה בקשה: ${TITLES[st.req]}` : (st.rank | 0) < 2 ? `לדרגת מיומן: ${Math.max(0, 15 - (st.stars | 0))} כוכבים עוד, ו־3 כוכבים בשלוש תחנות` : (st.rank | 0) < 3 ? `לדרגת ותיק: ${Math.max(0, RANK.STARS3 - (st.stars | 0))} כוכבים עוד, וחותמות ותיק ${seals3(st).length}/3` : (st.rank | 0) < 5 && (st.rank | 0) >= 4 ? `למצטיין המשמרת: ${Math.max(0, RANK.STARS5 - (st.stars | 0))} כוכבים עוד, וחותמות מצטיין ${seals5(st).length}/3` : (st.rank | 0) < 4 ? `לדרגת מומחה: ${Math.max(0, RANK.STARS4 - (st.stars | 0))} כוכבים עוד, וחותמות מומחה ${seals4(st).length}/3` : st.lamps ? `הערב: ${st.lamps.filter(Boolean).length} נרות שהטבתם דולקים` : 'מחר: משמרת חדשה';
      X.line(peek, 3600);
      await beat(X, 2600);
      try { ENV.restoreTime && ENV.restoreTime(); } catch (e) { /* */ } NT.off = false; quiet(false);
    },
    rest() {},
    dispose() {},
  };
  return P;
}
