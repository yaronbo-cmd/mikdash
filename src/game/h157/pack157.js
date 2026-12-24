/* ── build 157 ── h157/pack157.js — Phase B wave 1: ONE SHIFT in the Temple at night, as a pack for the stage director (h109/director.js
 * `pack`; spec docs/specs/shlav-b-he.md v4.4 §13.2 + test mode §13.1 item 0; detail docs/brainstorm/shlav-b-gal-1/, tools 9.0–9.5).
 *  · THE OPENING (בית המוקד, 20–30 s; a tap skips after the first time): night; the memune knocks (Tamid 1:2 "בא הממונה ודפק עליהן");
 *    the child taps the wicket and slides its bolt → the gold flash "הפשפש שבנית" (stage 04's wicket). Then the shift's card: its role
 *    and its stations. After the two learning shifts: the roles board (השומר / התורם / הממונה when it opened).
 *  · THE SHIFT: one stake at a time (the plan's open()); the stations עוזר ההר does run before theirs, ≤ 3 s each, as clips the child
 *    sees (§1.1: in the dawn's order). What the child did stays in the world (world157.js): the ash, the pyre his card burns on.
 *  · A SHIFT STOPPED MID-WAY goes on where it stopped (the save: the director's, st.shift + each station's mid()).
 *  · THE FINALE (~15 s): the fire runs along the logs, the camera pulls back over the whole Temple, "שלום, הכל שלום" in two voices,
 *    the sky from blue to dawn, three gold stars, gold-and-tekhelet fireworks with a buzz on each, the next shift's peek. */
import { open7 } from '../olam/tnu-petach.js';   // ── tzevet-5 ──
import { zman, setPlan } from '../olam/tnu-zman.js';   // ── tzevet-4 ── (the hour of each station; ?zman=0)
import { PLAN, TITLES, ICONS, ROLES, createH157, defaultRole, memuneOpen, STATIONS } from './plan157.js';
import { SIYUR_ACT } from './act-siyur.js';
import { KIYOR_ACT } from './act-kiyor.js';
import { DESHEN_ACT } from './act-deshen.js';
import { MAARACHA_ACT } from './act-maaracha.js';
import { OLAH_ACT } from './act-olah.js';
import { initWorld, frameWorld, sync as syncWorld, helperLive, helperKohen } from './world157.js';
import { SB, FL, TOP, quiet } from './kit157.js';

export const ENV = { test: false, lv: null, start: null, setTime: null, restoreTime: null };
const NT = { t: 0, off: false };   // (the night re-asserted every 2 s while the shift plays; off in the finale's dawn)
export const ACTS = {
  siyur: SIYUR_ACT, kiyor: KIYOR_ACT, deshen: DESHEN_ACT, maaracha: MAARACHA_ACT, olah: OLAH_ACT,
  __init(X) { initWorld(X); },
  __frame(dt, X) { frameWorld(dt, X); NT.t -= dt; if (NT.t <= 0 && !NT.off) { NT.t = 2; night(); } },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const beat = (X, ms) => (X && X.wait ? X.wait(ms / 1000) : sleep(ms));
const night = () => { try { ENV.setTime && ENV.setTime(zman('nightd')); } catch (e) { /* */ } };   // (main.js polish23: the Temple day's dark night — the moon a pale edge, the fire and the torches the lights)
const near = (X, on) => { try { if (X.view && X.view.closeCam) X.view.closeCam(!!on, 'h157-film'); } catch (e) { /* */ } };
function tapOr(X, ms) {
  return new Promise((res) => {
    let done = false; const f = () => { if (done) return; done = true; removeEventListener('pointerdown', f, true); res(true); };
    setTimeout(() => addEventListener('pointerdown', f, true), 300);
    beat(X, ms).then(() => { if (!done) { done = true; removeEventListener('pointerdown', f, true); res(false); } });
  });
}
/** a DOM card over the world (the shift's card, the roles board); resolves with the button's value */
function card(html, buttons) {
  return new Promise((res) => {
    const el = document.createElement('div'); el.className = 'h109-ui h157-card';
    el.style.cssText = 'position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(5,10,25,.55);direction:rtl;font-family:Heebo,system-ui,sans-serif';
    el.innerHTML = `<div style="background:linear-gradient(#2A2140,#17122A);border:2px solid #E9C46A;border-radius:22px;padding:18px 22px;max-width:min(92vw,560px);color:#FFF6E0;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.6)">${html}<div class="b" style="display:flex;gap:12px;justify-content:center;margin-top:14px;flex-wrap:wrap"></div></div>`;
    const B = el.querySelector('.b');
    for (const b of buttons) { const x = document.createElement('button'); x.textContent = b.label; x.disabled = !!b.off; x.style.cssText = `min-width:120px;min-height:56px;border-radius:16px;border:2px solid ${b.off ? '#666' : '#FFE9A0'};background:${b.off ? '#333' : b.gold ? '#C08A1A' : '#3A2E5A'};color:${b.off ? '#999' : '#FFF'};font:800 17px Heebo,system-ui,sans-serif;padding:6px 14px`; x.onclick = () => { el.remove(); res(b.v); }; B.appendChild(x); }
    document.body.appendChild(el);
  });
}
/** the wicket (Middot 1:7; Tamid 1:3 "נטל את המפתח ופתח את הפשפש"): a gold ring on it; a tap slides the bolt. After 12 s any tap. */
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
const roleLine = (role) => { const R = ROLES[role]; return `<b style="font-size:22px;color:#FFE9A0">${R.name}</b><div style="margin-top:8px;font-size:16px">${R.seq.map((k) => `${ICONS[k]} ${TITLES[k]}`).join(' · ')}</div>`; };
void roleLine;
/** the opening of a shift in בית המוקד; then the role (two learning shifts first; then the board) and the shift begins */
async function opening(X, M) {
  const st = M.st, first = !st.intro;
  night(); initWorld(X);
  near(X, true);
  const c = SB.moked.cam; X.shot(c.eye, c.aim, first ? 2.4 : 1.2);
  X.line(first ? 'בית המוקד, לפני עלות השחר. הכהנים ישנים סביב האש (תמיד א, א)' : 'בית המוקד. משמרת חדשה', 0);
  if (first) await tapOr(X, 3200);
  // rule 67 r1 (ChatGPT): the moment is SEEN — the memune knocks at the wicket (a wooden knock, twice, his arm swinging), and when the
  // child opens it the kohanim who woke come out by it into the night; then they walk off to their work (no idle figures)
  const T = X.THREE, gO = new T.Group(); gO.name = 'h157-open'; initWorld(X).add(gO);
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
  let role = null;
  if ((st.learned | 0) < 2) role = defaultRole(st);
  else if (ENV.test) role = 'memune';
  else {
    const mo = memuneOpen(st);
    role = await card('<div style="font-size:20px;font-weight:800">לוח התפקידים בבית המוקד</div><div style="margin-top:6px;font-size:15px">באיזו עבודה תשמשו הבוקר?</div>', [
      { label: '🔥 השומר', v: 'shomer' }, { label: '⚱ התורם', v: 'torem' }, { label: mo ? '⭐ הממונה' : '🔒 הממונה', v: 'memune', off: !mo, gold: mo },
    ]);
    st.choice.role = role;
  }
  M.begin(role, 'regular', new Date().toISOString().slice(0, 10));
  try { const r0 = SB.route[0], r1 = SB.route[1]; X.hero.setPos(r0[0] - 3, r0[1], Math.atan2(r1[0] - r0[0], r1[1] - r0[1])); } catch (e) { /* */ }
  // (rule 67 r1, ChatGPT: less reading — the role's name and its icons; the helper's part as icons only)
  { const s0 = M.shift(), R = ROLES[role]; await card(`<b style="font-size:22px;color:#FFE9A0">${R.name}</b><div style="margin-top:8px;font-size:30px;letter-spacing:6px">${s0.seq.map((k) => ICONS[k]).join(' ')}</div>${s0.helper.length ? `<div style="margin-top:6px;font-size:14px;opacity:.8">עוזר ההר: ${s0.helper.map((k) => ICONS[k]).join(' ')}</div>` : ''}`, [{ label: 'יוצאים לעבודה', v: 1, gold: true }]); }
  X.save();
}
/** the test mode (§13.1 item 0): every station at every level, or a whole shift as the memune */
async function testPick(X, M) {
  night(); M.st.intro = 1; M.st.learned = Math.max(2, M.st.learned | 0);
  const b = [{ label: '⭐ משמרת שלמה (ממונה)', v: 'all', gold: true }];
  for (const k of ['siyur', 'kiyor', 'deshen', 'maaracha', 'olah']) for (const lv of [1, 2, 3]) if (k !== 'olah' || lv === 1) b.push({ label: `${ICONS[k]} ${TITLES[k].replace('כרטיס: ', '')} ${k === 'olah' ? '' : 'אבג'[lv - 1]}`, v: k + ':' + lv });
  const v = await card('<div style="font-size:20px;font-weight:800">מצב בדיקה</div><div style="font-size:14px;opacity:.85">כל התחנות בכל הרמות</div>', b);
  if (v === 'all') M.begin('memune', 'regular', '');
  else { const [k, lv] = v.split(':'); M.autoTo((m) => m.k === k && m.lv === (lv | 0)); }
  X.save();
}
/** עוזר ההר's stations before the next one: ≤ 3 s each, the child sees what waits for him (§1.1) */
async function helperClips(X, M, list) {
  for (const h of list) {
    X.line(`עוזר ההר: ${TITLES[h]}`, 0);
    try { await helperLive(X, M, h, (ms) => beat(X, ms)); } catch (e) { await beat(X, 2600); }
    M.helped(h); syncWorld(X, M);
  }
  X.line('');
}
export function makePack157(env = {}) {
  Object.assign(ENV, env);
  let X0 = null;
  const P = {
    time: env,
    id: 'mishmar', key: 'h157', name: 'משמרת במקדש', PLAN, ACTS, icon: '🔥',
    create(save) {
      const M = createH157(save, { test: !!ENV.test, lv: ENV.lv });
      if (M.finished()) M.close();
      if (ENV.start && !P._started) { P._started = 1; const { k, lv } = ENV.start; M.st.intro = 1; M.autoTo((m) => m.k === k && m.lv === (lv || 1)); }
      return M;
    },
    count: (M) => M.count(),
    /** rule 67 r1 (ChatGPT): inside a shift no full summary between stations — a strip with the stars, and on to the next */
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
    sync(M, S0, instant, X) { if (!X) return; X0 = X; setPlan(M); night(); try { syncWorld(X, M); } catch (e) { /* */ } },
    before(m, X, M) {
      if (m) return null;
      if (!M.shift()) return ENV.test ? testPick(X, M) : opening(X, M);
      const k = M.nowK(); if (!k) return null;
      const list = M.helperBefore(k); if (!list.length) return null;
      return helperClips(X, M, list);
    },
    /** the shift's end (~15 s) */
    async finale(X, M) {
      const s = M.shift(); const res = (s && s.res) || {};
      try { syncWorld(X, M); } catch (e) { /* */ }
      quiet(true, null, 0.35);   // the world's old altar fire + smoke were a white glare over the child's pyre
      const F = SB.finale;
      // rule 67 r1 (Gemini: three clean beats, Journey / GRIS): 1 the fire and the bell as the camera pulls back over the Temple;
      // 2 the dawn breaks with the gold bursts all together; 3 the stars of every station
      // rule 67 r2 (Gemini: Journey / Monument Valley — ONE calm moment, ~4 s, then straight to the stars): the camera pulls back over the
      // Temple with the bell, and in the same breath the dawn breaks and the gold bursts rise; then the stars of every station
      X.shot(F.eye, F.aim, 3.6);
      X.line('"שלום, הכל שלום" · עלה ברקאי', 0); try { X.play('bell'); } catch (e) { /* */ }
      await beat(X, 1200);
      NT.off = true; try { ENV.setTime && ENV.setTime('dawn'); } catch (e) { /* */ }
      for (let w = 0; w < 2; w++) {
        for (let i = 0; i < 4; i++) { const x = -150 + (i + w * 0.5) * 40, z = (i % 2 ? -1 : 1) * 30, y = 70 + ((i + w) % 3) * 10; try { X.sparks(x, y, z, 40); X.sparks(x, y + 2, z, 20); } catch (e) { /* */ } }
        try { X.play(w ? 'starPop' : 'pop'); X.haptic && X.haptic(30); } catch (e) { /* */ }
        await beat(X, 900);
      }
      await beat(X, 500);
      const all = s ? s.seq.map((k) => res[k] ? res[k].stars | 0 : 0) : [];
      const stars = all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : 3;
      try { await X.perfectScreen(s ? s.seq.map((k) => `${ICONS[k]} ${'★'.repeat((res[k] && res[k].stars) | 0)}`).join('  ') : '', stars >= 3 ? 'משמרת מושלמת!' : 'המשמרת הושלמה'); } catch (e) { /* */ }
      const sum = M.close();
      const peek = !sum ? '' : sum.opened.includes('roles') ? 'נפתח: לוח התפקידים — השומר, התורם' : sum.opened.includes('memune') ? 'נפתח: תפקיד הממונה — כל התחנות במשמרת אחת' : sum.opened.length ? 'נפתחה רמה חדשה: ' + sum.opened.filter((q) => q.includes(':')).map((q) => TITLES[q.split(':')[0]] + ' ' + 'אבג'[(q.split(':')[1] | 0) - 1]).join(', ') : (M.st.learned | 0) < 2 ? 'מחר: משמרת הלימוד השנייה — התורם' : 'מחר: רוח מערבית על המזבח';
      X.line(peek, 3600);
      await beat(X, 2600);
      try { ENV.restoreTime && ENV.restoreTime(); } catch (e) { /* */ } NT.off = false; quiet(false);
      void FL; void STATIONS;
    },
    rest() {},
    dispose() {},
  };
  return P;
}
