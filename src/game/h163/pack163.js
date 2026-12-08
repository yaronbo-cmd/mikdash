/* ── build 163 ── h163/pack163.js — wave 7's director pack: wave 5's pack (h161/pack161.js, unchanged) runs the shift, its world, its
 * rites and its finale; this one wraps it with the way picker before the shift (לבד / עם חבר על המכשיר / יש לי צרור), the friend's
 * role, the bubbles during the shift, the five together acts, the week's locked chamber and the keys journey as one-station visits, and
 * the shared summary after the shift (with the flag on Friday). One save, G.h163 (wave 5's save + its `y` part). */
import { makePack161 } from '../h161/pack161.js';
import { PLAN, TITLES, ICONS, T7, createH163, isFriday, neulaOf } from './plan163.js';
import { ROLES, rolesOpen, openAt, seqOf as seqOfRole } from '../h161/plan161.js';
import { initWorld, helperKohen } from '../h157/world157.js';
import { ACTS7, S7 } from './act-yachad.js';
import { wayPick, friendRole, bubbles, summary, bundleIn, card } from './ui163.js';

export const ENV = { test: false, lv: null, start: null, code: null, from161: null, setTime: null, restoreTime: null };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const beat = (X, ms) => (X && X.wait ? X.wait(ms / 1000) : sleep(ms));
const day = () => new Date().toISOString().slice(0, 10);
/** the partner's answer as a gesture in the world (rule 67 r1, after Sky's mutual gestures): a figure beside the child — a bow for a
 *  thanks, coming over for a "need", a raised hand for the rest; a little light; gone after two seconds */
function gestureOf(X) {
  return async (k, ans) => {
    try {
      const T = X.THREE, h = X.hero && X.hero.xyz && X.hero.xyz(); if (!h) return;
      const hx = Array.isArray(h) ? h[0] : h.x, hy = Array.isArray(h) ? h[1] : h.y, hz = Array.isArray(h) ? h[2] : h.z;
      const g = helperKohen(T); g.name = 'h163-gesture'; initWorld(X).add(g);
      const far = k === 'need' ? 6 : 2.2, N = 24;
      for (let i = 0; i <= N; i++) {
        const u = i / N, d = k === 'need' ? far - (far - 1.8) * Math.min(1, u * 1.6) : far;
        g.position.set(hx + d, hy, hz + 0.8); g.rotation.y = -Math.PI / 2;
        g.rotation.z = ans === 'bravo' || k === 'thanks' ? 0.35 * Math.max(0, Math.sin(u * Math.PI * 3)) : 0;
        g.position.y = hy + (ans === 'coming' || ans === 'ready' ? 0.35 * Math.max(0, Math.sin(u * Math.PI * 2)) : 0);
        await beat(X, 80);
      }
      try { X.sparks(hx + 1.8, hy + 2.6, hz + 0.8, 10); X.play('chime'); } catch (e) { /* */ }
      await beat(X, 400);
      g.parent && g.parent.remove(g);
    } catch (e) { /* */ }
  };
}
const NAMES = Object.fromEntries(Object.entries(ROLES).map(([k, R]) => [k, R.name]));
/** the symbols this shift gives the seven-keys puzzle [מח]: the bowl by the blood's stars, the lamps by the lamps', the column by the
 *  ketoret's, the west lamp by the evening menorah's (a station עוזר ההר did gives his — always the same, he tells it) */
function symsFrom(res = {}) {
  const st = (k) => (res[k] ? res[k].stars | 0 : null);
  return { mizrak: st('dam') == null ? 1 : st('dam') % 3, five: st('nerot') == null ? 3 : Math.min(5, st('nerot') + 2), column: st('haktara') == null ? true : st('haktara') >= 2, west: st('menorah') == null ? true : st('menorah') >= 2 };
}

export function makePack163(env = {}) {
  Object.assign(ENV, env);
  const P161 = makePack161({ test: false, lv: ENV.lv, setTime: ENV.setTime, restoreTime: ENV.restoreTime, icons: ICONS });
  let X0 = null;
  const P = Object.assign({}, P161, {
    id: 'mishmar', key: 'h163', name: 'משמרת במקדש', PLAN, icon: '🔥',
    ACTS: { ...P161.ACTS, ...ACTS7 },
    create(save) {
      const M = createH163(save, { test: !!ENV.test, lv: ENV.lv, from161: ENV.from161 });
      if (M.finished()) M.close();
      if (ENV.start && !P._started) { P._started = 1; const { k, lv } = ENV.start; M.st.intro = 1; M.st.learned = Math.max(2, M.st.learned | 0); M.autoTo((m) => m.k === k && m.lv === (lv || 1)); }
      return M;
    },
    noSum(m, M, res, stars) {
      const s = M.shift && M.shift(); if (!s || M.finished()) return false;
      const nk = M.nowK();
      const F = `${M.Y.friend.sym} ${M.Y.friend.nick}`, who = s.way === 'friend' && s.owner ? (s.owner[nk] ? ` · התור של ${F} · אתם עוזרים 🤚` : ` · התור שלכם · ${F} עוזר 🤚`) : '';   // (no kid waits: the other one is the second hand)
      try { X0 && X0.line(`${ICONS[m.k] || ''} ${'★'.repeat(stars | 0)}${'☆'.repeat(3 - (stars | 0))} · הלאה: ${TITLES[nk] || ''}${who}`, 2600); } catch (e) { /* */ }
      return true;
    },
    sync(M, S0, instant, X) { if (X) X0 = X; return P161.sync(M, S0, instant, X); },
    before(m, X, M) {
      if (m) return null;
      X0 = X;
      if (!M.shift()) return ENV.test ? testPick(X, M) : open(X, M);
      const k = M.nowK();
      if (k === 'shaar' && M.Y.keysHeld) { const mine = openAt(M.st.rank | 0 || 1).includes('shaar'); try { X.line(mine ? '🗝 המפתחות מחילוף המשמרת: אתם פותחים בהם את השער הגדול' : '🗝 המפתחות מחילוף המשמרת: עוזר ההר פותח בהם את השער בשבילכם', 2600); } catch (e) { /* */ } M.Y.keysHeld = false; }
      bubbles(M, true, gestureOf(X));
      return P161.before(m, X, M);
    },
    async finale(X, M) {
      const s = M.shift(); const res = (s && s.res) || {};
      bubbles(M, false);
      if (s && s.kind === 'lishka' && T7.includes(s.seq[0])) {
        const k = s.seq[0], r = res[k] || {};
        if (k === 'mafteach') { const c = S7.tavla.cam; X.shot(c.eye, c.aim, 1.4); X.line(r.out && r.out.opened ? `נפתח! הלשכה הנעולה של השבוע — ${S7.neula[neulaOf(M.Y)].name}` : 'הטבלה חזרה למקומה. מחר שוב', 0); }
        else { const c = S7.chilufa.cam; X.shot(c.eye, c.aim, 1.4); X.line('הטבעת על הוו: המשמרת הבאה פותחת בה את השער הגדול', 0); }
        await beat(X, 2400);
        try { await X.perfectScreen(`${ICONS[k]} ${'★'.repeat(r.stars | 0)}`, k === 'mafteach' ? 'פתחנו!' : 'נמסר!'); } catch (e) { /* */ }
        M.close(); X.line(''); return;
      }
      if (s) { M.Y.lastSyms = symsFrom(res); for (const inv of (M.Y.invites || []).slice()) if (res[inv.st]) { M.inviteDone(inv.id); M.Y.didFor = { st: inv.st, from: inv.from }; } }
      const c0 = M.close; let sum = null; M.close = function () { sum = c0.call(M); return sum; };
      try { await P161.finale(X, M); } finally { M.close = c0; }
      const raised = isFriday() ? M.raise() : null;
      if (raised) { const c = S7.mot.cam; X.shot(c.eye, c.aim, 1.6); X.line('יום שישי, אחרי שש התקיעות: הדגל עולה על המוט', 0); try { X.play('fanfare'); X.sparks(S7.mot.x, S7.mot.y + S7.mot.h, S7.mot.z, 30); } catch (e) { /* */ } await beat(X, 2200); }
      try { await summary(M, sum, raised); } catch (e) { console.warn('[h163] summary', e && e.message); }
      X.save && X.save();
    },
    dispose() { bubbles(null, false); try { P161.dispose && P161.dispose(); } catch (e) { /* */ } },
  });
  /** before the shift: a bundle in the link first, then the way, then wave 5's opening (the roles board), then the friend's role */
  async function open(X, M) {
    if (ENV.code) { const c = ENV.code; ENV.code = null; try { await bundleIn(M, c); } catch (e) { /* */ } try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* */ } }
    const way = await wayPick(M);
    if (way === 'mafteach' || way === 'maftechot') { M.begin('lishka:' + way, 'lishka', day()); X.save && X.save(); return; }
    if (way === 'friend') await friendRole(M, rolesOpen(M.st), NAMES, (r) => (ROLES[r] ? seqOfRole(ROLES[r], M.st.rank | 0 || 1) : []));
    await P161.before(null, X, M);
    M._roleB = null;
    bubbles(M, true, gestureOf(X));
  }
  /** #test163: every together act at every level; a whole shift with a friend */
  async function testPick(X, M) {
    M.st.intro = 1; M.st.learned = Math.max(2, M.st.learned | 0); M.st.rank = 5;
    const b = [{ label: '👫 משמרת עם חבר (תורם + מקריב)', v: 'friend', gold: true }, { label: '🧑 משמרת לבד (המדשן)', v: 'solo' }];
    for (const k of T7) for (const lv of [1, 2, 3]) b.push({ label: `${ICONS[k]} ${TITLES[k]} ${'אבג'[lv - 1]}`, v: k + ':' + lv });
    const v = await card('<div style="font-size:19px;font-weight:800">בדיקת גל 7: יחד</div>', b);
    if (v === 'friend' || v === 'solo') { M.Y.way = v; M.st.rank = 3; M.begin(v === 'friend' ? 'torem' : 'madshen', 'regular', day(), v === 'friend' ? 'makriv' : null); bubbles(M, true, gestureOf(X)); X.save && X.save(); return; }
    const [k, lv] = String(v).split(':'); M.autoTo((m) => m.k === k && m.lv === (lv | 0)); X.save && X.save();
  }
  return P;
}
