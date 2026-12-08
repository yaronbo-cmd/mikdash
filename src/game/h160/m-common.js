/* ── build 160 ── h160/m-common.js — what every wave-4 model shares: the event list, the 40/20/10 grade, the stars at 80%, the
 * mid-shift snapshot (plain data only). Pure. */
export const grade = (k) => (k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok');
export function base(o, extra) {
  const M = { lv: o.lv | 0 || 1, n: o.n | 0, events: [], pts: 0, done: false, feat: true, ...extra };
  M.emit = (e) => { M.events.push(e); return e; };
  M.add = (k, why) => { if (o.scoreless) return; M.pts += k; M.emit({ k: 'score', grade: grade(k), n: k, why }); if (k < 40) M.feat = false; };
  M.finish = () => { M.done = true; M.phase = 'end'; M.emit({ k: 'done' }); return 'done'; };
  M.result = () => { const share = M.max ? Math.min(1, M.pts / M.max) : 1; return { stars: share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: M.light | 0, medium: M.medium | 0 }, out: { q: share, feat: !!M.feat && M.pts >= M.max, ...(M.out ? M.out() : {}) } }; };
  M.snapshot = () => (M.done ? null : JSON.parse(JSON.stringify({ ...M, events: [] }, (k, v) => (typeof v === 'function' ? undefined : v))));
  M.restore = (s) => { if (!s) return; for (const k of Object.keys(s)) if (typeof M[k] !== 'function' && k !== 'events') M[k] = s[k]; };
  return M;
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
