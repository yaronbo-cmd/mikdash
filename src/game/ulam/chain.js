/* ── u142 ── ulam/chain.js — the end chain (spec §1.3, copied from Brawl Stars' end of match). The payment is ALREADY saved when this
 * plays (index.js settles, adds the points and saves first); the chain only shows it, and "דלג" jumps to the buttons at any moment.
 *   1. the stamp in the middle: "רגיל" (silver), "טוב" (gold), "מושלם!" (full screen: a white-gold flash, rays, sparks, a small shake,
 *      the trumpets)
 *   2. the points fly to the purse at the top and count up; a closed dinar spins
 *   3. the crowns fly to the game's rank badge; a rank up swaps the badge in a flash ("עלית לזהב!"); an atara
 *   4. the crown road's bar fills; a prize reached: "פרס מחכה לך"
 *   5. three buttons: "שוב" (yellow, big), "לשלב הבא", "לאולם"
 *   after the sixth rewarded result of the day, instead of 2–4: "קיבלת את כל הפרסים של היום. ממשיכים לשיא!" and the personal best.
 * When the base's summary screen exists (base.js summary() is not null), steps 1–2 and 5 are the base's: the hall passes the crowns and
 * the crown road as its two `rows`.
 * ──────────────────────────────────────────────────────────────────────────── */
import { el, btn, esc, fmt, sleep, fxLayer, countUp, fly, center, rankBadge, CROWN, PICK, REDUCED } from './kit.js';
import { GRADE_HE, RANKS, ROAD_MAX, gi } from './model.js';
import * as B from './base.js';

const STAMP = { fail: ['כמעט!', 'fail'], ok: ['רגיל', 'silver'], good: ['טוב', 'gold'], perfect: ['מושלם!', 'perf'] };

/**
 * o = { host, game: { id, title }, levelTitle, rc (the receipt), result, before: { points, dinars, crowns (counter), rank, atara, road },
 *       after: { … }, roadNext: { next, prev, item }, best (display text), hasNext, prizes: [{ he }], extra: [lines] }
 * → Promise<'again' | 'next' | 'home'>
 */
export async function playChain(o) {
  const rc = o.rc || {}, grade = (o.result && o.result.grade) || 'fail';
  if (B.baseUp()) {
    // the hall's own full-screen moments still play first: "מושלם!" (§1.3 step 1) and "שיא חדש!" (§2.1); then the base's summary
    if (grade === 'perfect' || rc.newRecord) await celebrate(o, rc, grade);
    const rows = [];   // ("110 מתוך 200": in the base's RTL line "110 / 200" read "200 / 110")
    if (o.game.id === 'otzar' && o.result && +o.result.score > 0) rows.push({ label: 'ניקוד בלוח', value: fmt(o.result.score), gold: true });   /* (bodkim 22: 19,000 asked before the game, "200" at its end: the board's own count is said too) */
    if (rc.afterSix) rows.push({ label: 'קיבלת את כל הפרסים של היום. ממשיכים לשיא!', value: o.best || '', gold: true });
    rows.push({ label: 'כתרים', value: rc.crowns ? `+${rc.crowns} · ${RANKS[o.after.rank].he} ${o.after.crowns}` : `${RANKS[o.after.rank].he} ${o.after.crowns}`, gold: !!rc.crowns });
    rows.push({ label: 'דרך הכתרים', value: `${fmt(o.after.road)} מתוך ${fmt(o.roadNext.next)}${rc.road && rc.road.reached && rc.road.reached.length ? ' · פרס מחכה לך' : ''}`, gold: !!(rc.road && rc.road.reached && rc.road.reached.length) });
    if (o.before.rank !== o.after.rank) rows.push({ label: `עלית ל${RANKS[o.after.rank].he}!`, value: '⬆', gold: true });
    if (rc.crown && rc.crown.atara) rows.push({ label: 'עטרה! המונה מתחיל מחדש', value: `×${o.after.atara}`, gold: true });
    if (rc.newRecord) rows.push({ label: 'שיא חדש!', value: fmt(rc.record), gold: true });
    if (rc.pick) rows.push({ label: 'מכוש לחפירה', value: '+1', gold: true });
    for (const p of o.prizes || []) rows.push({ label: p.he, value: '✦', gold: true });
    const base = B.summary({
      game: 'ulam:' + o.game.id, title: o.game.title + (o.levelTitle ? ' · ' + o.levelTitle : ''), stars: gi(grade), pts: rc.pts | 0, perfect: grade === 'perfect',
      best: o.best || '', next: 'לשלב הבא', noNext: !o.hasNext || grade === 'fail', rows,   /* (bodkim 22: after a loss the big button is "again") */
      noWork: true, homeLabel: 'חזרה לאולם',   // ── u142 (base 1afca5a) ── a hall run is not a building work: no allowance, no seal run, no seal row
    });
    if (base) { try { const r = await base; return r === 'again' || r === 'next' ? r : 'home'; } catch (e) { /* our own chain */ } }
  }
  return ownChain(o, rc, grade);
}

/** the full-screen "מושלם!" (a white-gold flash, rays, sparks, a small shake, the trumpets) and "שיא חדש!" before the base's summary;
 *  a tap skips it */
function celebrate(o, rc, grade) {
  css();
  return new Promise((resolve) => {
    const host = o.host, sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
    const L = el('div', `u-chain u-screen u-cele${grade === 'perfect' ? ' perfect' : ''}`); host.appendChild(L);
    const fx = fxLayer(L);
    let skipped = false, ended = false;
    const end = () => { if (ended) return; ended = true; fx.destroy(); L.classList.add('out'); setTimeout(() => L.remove(), 180); resolve(); };
    L.addEventListener('pointerdown', () => { skipped = true; end(); });
    const wait = (ms) => (skipped ? Promise.resolve() : sleep(ms));
    L.appendChild(el('div', 'u-chead', `<div class="u-cgame">${esc(o.game.title)}${o.levelTitle ? ' · ' + esc(o.levelTitle) : ''}</div>`));
    (async () => {
      if (grade === 'perfect') {
        const stamp = el('div', 'u-stamp perf', `<span>${STAMP.perfect[0]}</span>`); L.appendChild(stamp);
        sfx('fanfare'); await wait(60); stamp.classList.add('on');
        const fl = el('div', 'u-flash'); L.appendChild(fl); setTimeout(() => fl.remove(), 800);
        fx.rays(true); const [x, y] = center(stamp); fx.burst(x, y, { n: 70, v: 9, s: 7, life: 1.6 });
        setTimeout(() => !skipped && fx.burst(x - 120, y + 20, { n: 30 }), 250); setTimeout(() => !skipped && fx.burst(x + 120, y + 20, { n: 30 }), 420);
        L.classList.add('u-shake'); haptic(60); await wait(1100); L.classList.remove('u-shake'); await wait(REDUCED ? 100 : 500);
      }
      if (rc.newRecord && !skipped) {
        const f = el('div', 'u-bigrec', '<span>שיא חדש!</span>'); L.appendChild(f); fx.rays(true); const [x, y] = center(f); fx.burst(x, y, { n: 60, v: 8 }); sfx('fanfare'); await wait(1300); f.remove();
      }
      end();
    })();
  });
}

function ownChain(o, rc, grade) {
  css();
  return new Promise((resolve) => {
    const host = o.host, sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
    const L = el('div', 'u-chain u-screen'); host.appendChild(L);
    const fx = fxLayer(L);
    let skipped = false, ended = false;
    const wait = (ms) => (skipped ? Promise.resolve() : sleep(ms));
    // the purse at the top (the points fly to it)
    const purse = el('div', 'u-cpurse u-dark', `<span class="u-cp-coin">◉</span><b class="u-cp-n">${fmt(o.before.points)}</b><span class="u-cp-l">נקודות</span><span class="u-cp-sep"></span><span class="u-cp-dinar">◎</span><b class="u-cp-d">${fmt(o.before.dinars)}</b><span class="u-cp-l">דינרים</span>`);
    L.appendChild(purse);
    const skip = btn('u-skip u-dark', 'דלג', () => { skipped = true; skip.remove(); }, { sfx, id: 'skip' }); L.appendChild(skip);
    const head = el('div', 'u-chead', `<div class="u-cgame">${esc(o.game.title)}${o.levelTitle ? ' · ' + esc(o.levelTitle) : ''}</div>`);
    const stamp = el('div', `u-stamp ${STAMP[grade][1]}`, `<span>${STAMP[grade][0]}</span>`);
    const rows = el('div', 'u-crows'), foot = el('div', 'u-cfoot');
    L.append(head, stamp, rows, foot);
    const finish = () => {
      if (ended) return; ended = true; skip.remove();
      // the final state of every row (also after "דלג")
      purse.querySelector('.u-cp-n').textContent = fmt(o.after.points); purse.querySelector('.u-cp-d').textContent = fmt(o.after.dinars);
      fillRows(true);
      foot.innerHTML = '';
      const again = btn('u-yellow u-again', grade === 'fail' ? 'שוב!' : 'שוב', () => done('again'), { sfx, id: 'again' });
      const next = o.hasNext && grade !== 'fail' ? btn('u-stone u-next', 'לשלב הבא ‹', () => done('next'), { sfx, id: 'next' }) : null;
      const home = btn('u-tek u-home', 'לאולם', () => done('home'), { sfx, id: 'home' });
      foot.append(home); if (next) foot.append(next); foot.append(again);
      foot.classList.add('on');
    };
    const done = (v) => { fx.destroy(); L.classList.add('out'); setTimeout(() => L.remove(), 180); resolve(v); };
    let built = false;
    function fillRows(final) {
      if (built && !final) return;
      if (built) { for (const f of rows.querySelectorAll('[data-final]')) f.textContent = f.dataset.final; for (const b of rows.querySelectorAll('.u-bar i[data-w]')) b.style.width = b.dataset.w; return; }
      built = true;
      if (rc.afterSix) {
        rows.appendChild(el('div', 'u-crow six', `<b>קיבלת את כל הפרסים של היום. ממשיכים לשיא!</b><span>${esc(o.best || '')}</span>`));
      } else {
        const ptsRow = el('div', 'u-crow pts', `<span class="u-ci">◉</span><b class="u-cv" data-final="+${fmt(rc.pts)}">+0</b><span>נקודות</span>${rc.mult > 1 && rc.pts ? `<em class="u-mult">×${rc.mult} רצף מושלם</em>` : ''}${!rc.paid ? `<small>${grade === 'fail' ? 'ניסיון נוסף תמיד בחינם' : 'שפר את התוצאה כדי לקבל עוד'}</small>` : ''}`);
        const R0 = o.before.rank, R1 = o.after.rank, nx = RANKS[R1 + 1] ? RANKS[R1 + 1].at : 1000, pr = RANKS[R1].at;
        const crRow = el('div', 'u-crow cr', `<span class="u-cbadge">${rankBadge(R0, 40, o.before.atara)}</span><div class="u-cmid"><div class="u-cline"><b class="u-cv" data-final="+${rc.crowns | 0}">+0</b>${CROWN(18)}<span>${esc(RANKS[R1].he)} <b data-final="${o.after.crowns}">${o.before.crowns}</b></span></div><div class="u-bar rank"><i data-w="${Math.round(100 * (o.after.crowns - pr) / Math.max(1, nx - pr))}%" style="width:${Math.round(100 * Math.max(0, o.before.crowns - pr) / Math.max(1, nx - pr))}%"></i></div></div>`);
        const rn = o.roadNext, rf = (v) => Math.round(100 * Math.max(0, Math.min(1, (v - rn.prev) / Math.max(1, rn.next - rn.prev))));
        const roadRow = el('div', 'u-crow road', `${CROWN(26)}<div class="u-cmid"><div class="u-cline"><span>דרך הכתרים</span><b data-final="${fmt(o.after.road)}">${fmt(o.before.road)}</b><small>/ ${fmt(rn.next)}</small></div><div class="u-bar road"><i data-w="${rf(o.after.road)}%" style="width:${rf(Math.max(rn.prev, o.before.road))}%"></i></div></div>${rc.road && rc.road.reached && rc.road.reached.length ? '<em class="u-waits">פרס מחכה לך!</em>' : ''}`);
        rows.append(ptsRow, crRow, roadRow);
      }
      const extra = [];
      if (rc.newRecord) extra.push(`<span class="u-chip rec">שיא חדש! ${fmt(rc.record)}</span>`);
      if (rc.pick) extra.push(`<span class="u-chip pick">${PICK(16)} +1 מכוש</span>`);
      for (const p of o.prizes || []) extra.push(`<span class="u-chip prize">✦ ${esc(p.he)}</span>`);
      if (rc.crown && rc.crown.atara) extra.push('<span class="u-chip atara">עטרה!</span>');
      if (extra.length) rows.appendChild(el('div', 'u-crow chips', extra.join('')));
    }
    (async () => {
      // 1. the stamp
      sfx(grade === 'perfect' ? 'fanfare' : grade === 'fail' ? 'm3fail' : 'win3');
      await wait(60);
      stamp.classList.add('on');
      if (grade === 'perfect') {
        L.classList.add('perfect'); const fl = el('div', 'u-flash'); L.appendChild(fl); setTimeout(() => fl.remove(), 800);
        fx.rays(true); const [x, y] = center(stamp); fx.burst(x, y, { n: 70, v: 9, s: 7, life: 1.6 }); setTimeout(() => !skipped && fx.burst(x - 120, y + 20, { n: 30 }), 250); setTimeout(() => !skipped && fx.burst(x + 120, y + 20, { n: 30 }), 420);
        L.classList.add('u-shake'); haptic(60); await wait(1100); L.classList.remove('u-shake');
      } else if (grade !== 'fail') { const [x, y] = center(stamp); fx.burst(x, y, { n: grade === 'good' ? 26 : 14, v: 5, cols: grade === 'good' ? ['#FFF6C8', '#FFD45A', '#F2A81D'] : ['#FFFFFF', '#D9E0EA', '#A9B4C2'] }); haptic(20); await wait(650); }
      else await wait(450);
      stamp.classList.add('small');
      fillRows(false);
      await wait(260);
      if (!rc.afterSix && !skipped) {
        // 2. the points
        const pv = rows.querySelector('.pts .u-cv');
        if (rc.pts > 0 && pv) {
          await countUp(pv, 0, rc.pts, 500, () => sfx('coin')); pv.textContent = '+' + fmt(rc.pts);
          const [x0, y0] = center(pv), [x1, y1] = center(purse.querySelector('.u-cp-n'));
          await Promise.all([1, 2, 3].map((q) => sleep(q * 70).then(() => fly(L, '<span class="u-ficon">◉</span>', x0, y0, x1, y1, 520))));
          await countUp(purse.querySelector('.u-cp-n'), o.before.points, o.after.points, 600, () => sfx('coin'));
          purse.classList.remove('u-pop'); void purse.offsetWidth; purse.classList.add('u-pop');
          if (o.after.dinars > o.before.dinars) { const d = purse.querySelector('.u-cp-dinar'); d.classList.add('spin'); sfx('coin'); purse.querySelector('.u-cp-d').textContent = fmt(o.after.dinars); const [dx, dy] = center(d); fx.burst(dx, dy, { n: 24, v: 4 }); await wait(700); }
        }
        // 3. the crowns
        const cv = rows.querySelector('.cr .u-cv'), badge = rows.querySelector('.u-cbadge');
        if (rc.crowns > 0 && cv && !skipped) {
          await countUp(cv, 0, rc.crowns, 400, () => sfx('ui')); cv.textContent = '+' + rc.crowns;
          const [x0, y0] = center(cv), [x1, y1] = center(badge);
          await Promise.all([0, 1, 2].map((q) => sleep(q * 90).then(() => fly(L, CROWN(22), x0, y0, x1, y1, 480))));
          sfx('pb');
          const cnt = rows.querySelector('.cr .u-cline span b'); await countUp(cnt, o.before.crowns, o.after.crowns, 500);
          const bar = rows.querySelector('.u-bar.rank i'); bar.style.width = bar.dataset.w;
          if (o.after.rank !== o.before.rank || (rc.crown && rc.crown.atara)) {
            await wait(300);
            badge.innerHTML = rankBadge(o.after.rank, 40, o.after.atara); badge.classList.add('up');
            const [bx, by] = center(badge); fx.burst(bx, by, { n: 40, v: 7 }); haptic(40); sfx('fanfare');
            const t = el('div', 'u-rankup', rc.crown && rc.crown.atara ? 'עטרה! המונה מתחיל מחדש' : `עלית ל${esc(RANKS[o.after.rank].he)}!`); rows.appendChild(t);
            await wait(900);
          }
        }
        // 4. the crown road
        const rb = rows.querySelector('.u-bar.road i');
        if (rb && rc.crowns > 0 && !skipped) {
          rb.style.width = rb.dataset.w; const rn = rows.querySelector('.road .u-cline b'); await countUp(rn, o.before.road, o.after.road, 600);
          if (rc.road && rc.road.reached && rc.road.reached.length) { const w = rows.querySelector('.u-waits'); if (w) w.classList.add('on'); sfx('chime'); const [x, y] = center(rb); fx.burst(x, y, { n: 30 }); await wait(700); }
        }
        if (rc.newRecord && !skipped) { const f = el('div', 'u-bigrec', '<span>שיא חדש!</span>'); L.appendChild(f); fx.rays(true); const [x, y] = center(f); fx.burst(x, y, { n: 60, v: 8 }); sfx('fanfare'); await wait(1200); f.remove(); fx.rays(false); }
      }
      fx.rays(false);
      finish();
    })();
  });
}

let on = false;
function css() {
  if (on) return; on = true;
  const s = document.createElement('style'); s.id = 'u142-chain-css';
  s.textContent = `
.u142 .u-chain{z-index:40;align-items:center;justify-content:flex-start;padding:calc(10px*var(--k)) 16px calc(10px*var(--k));background:radial-gradient(ellipse at 50% 38%,rgba(90,58,20,.94),rgba(24,14,6,.97) 70%);animation:u-inr .22s ease-out}
.u142 .u-chain.out{opacity:0;transition:opacity .18s}
.u142 .u-chain.perfect{background:radial-gradient(ellipse at 50% 40%,rgba(255,226,140,.96),rgba(200,120,20,.95) 45%,rgba(60,30,6,.98) 85%)}
.u142 .u-cpurse{position:absolute;top:calc(8px*var(--k));left:calc(10px*var(--k));display:flex;align-items:center;gap:6px;padding:4px 12px;font-size:calc(15px*var(--k));z-index:45}
.u142 .u-cpurse b{font-size:calc(18px*var(--k));color:#FFE58A;min-width:3ch;text-align:center}
.u142 .u-cp-l{font-size:calc(12px*var(--k));opacity:.8}.u142 .u-cp-sep{width:1px;height:18px;background:rgba(255,220,150,.35);margin:0 4px}
.u142 .u-cp-coin,.u142 .u-cp-dinar,.u142 .u-ficon{display:inline-grid;place-items:center;width:calc(22px*var(--k));height:calc(22px*var(--k));border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF6C0,#F2C230 55%,#9A6008);color:#7A4A06;font-size:calc(13px*var(--k));box-shadow:0 1px 3px rgba(0,0,0,.5)}
.u142 .u-ficon{width:28px;height:28px}
.u142 .u-cp-dinar.spin{animation:u-spin .8s cubic-bezier(.3,1.4,.5,1)}
@keyframes u-spin{0%{transform:rotateY(0) scale(1)}50%{transform:rotateY(540deg) scale(1.6)}100%{transform:rotateY(720deg) scale(1)}}
.u142 .u-skip{position:absolute;top:calc(8px*var(--k));right:calc(10px*var(--k));padding:6px 18px;font-weight:800;font-size:calc(15px*var(--k));z-index:45}
.u142 .u-chead{margin-top:calc(6px*var(--k));font-weight:800;font-size:calc(15px*var(--k));opacity:.9;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.u142 .u-stamp{margin:calc(6px*var(--k)) 0;transform:scale(2.6) rotate(-8deg);opacity:0;transition:transform .42s cubic-bezier(.2,1.6,.4,1),opacity .2s,margin .3s;font-family:"Frank Ruhl Libre","Heebo",serif;font-weight:900}
.u142 .u-stamp span{display:inline-block;padding:calc(4px*var(--k)) calc(26px*var(--k));border-radius:calc(16px*var(--k));font-size:calc(52px*var(--k));line-height:1.1;border:calc(4px*var(--k)) solid;box-shadow:0 8px 24px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.6)}
.u142 .u-stamp.on{transform:scale(1) rotate(-4deg);opacity:1}
.u142 .u-stamp{position:relative}
.u142 .u-stamp:before{content:"";position:absolute;left:50%;top:50%;width:calc(260px*var(--k));height:calc(260px*var(--k));margin:calc(-130px*var(--k)) 0 0 calc(-130px*var(--k));z-index:-1;border-radius:50%;opacity:0;transition:opacity .4s;
  background:repeating-conic-gradient(from 0deg,rgba(255,236,160,.32) 0 10deg,rgba(255,236,160,0) 10deg 22deg);-webkit-mask:radial-gradient(circle,#000 30%,transparent 70%);mask:radial-gradient(circle,#000 30%,transparent 70%);animation:u-rot 14s linear infinite}
.u142 .u-stamp.gold:before,.u142 .u-stamp.perf:before{opacity:1}
.u142 .u-stamp.silver:before{opacity:.45}
@keyframes u-rot{to{transform:rotate(360deg)}}
.u142 .u-stamp.small span{font-size:calc(36px*var(--k))}
.u142 .u-stamp.silver span{color:#3A4350;background:linear-gradient(180deg,#FFFFFF,#D9E0EA 55%,#A9B4C2);border-color:#E9EEF4}
.u142 .u-stamp.gold span{color:#5A3204;background:linear-gradient(180deg,#FFF6C8,#FFD45A 55%,#E8A317);border-color:#FFF1B0}
.u142 .u-stamp.perf span{color:#5A2004;background:linear-gradient(180deg,#FFFFFF,#FFF1A8 25%,#FFC83A 60%,#E07A10);border-color:#fff;text-shadow:0 2px 0 rgba(255,255,255,.7);font-size:calc(62px*var(--k))}
.u142 .u-stamp.perf.small span{font-size:calc(40px*var(--k))}
.u142 .u-stamp.fail span{color:#FFF1DA;background:linear-gradient(180deg,#B07A4A,#7A4A24);border-color:#E0B080}
.u142 .u-crows{display:flex;flex-direction:column;gap:calc(6px*var(--k));width:min(560px,100%);flex:0 1 auto;min-height:0}
.u142 .u-crow{display:flex;align-items:center;gap:10px;padding:calc(5px*var(--k)) 14px;background:linear-gradient(180deg,rgba(255,248,230,.14),rgba(255,248,230,.05));border:1px solid rgba(255,220,150,.28);border-radius:calc(14px*var(--k));font-size:calc(15px*var(--k));animation:u-inl .24s ease-out both}
.u142 .u-crow:nth-child(2){animation-delay:.06s}.u142 .u-crow:nth-child(3){animation-delay:.12s}
.u142 .u-crow .u-cv{font-size:calc(24px*var(--k));color:#FFE58A;min-width:3.2ch;text-shadow:0 2px 3px rgba(0,0,0,.5)}
.u142 .u-crow small{opacity:.8;font-size:calc(12px*var(--k))}
.u142 .u-ci{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF6C0,#F2C230 55%,#9A6008);color:#7A4A06}
.u142 .u-mult{font-style:normal;background:linear-gradient(180deg,#FF9A6A,#D8401A);color:#fff;padding:1px 8px;border-radius:9px;font-weight:800;font-size:calc(12px*var(--k))}
.u142 .u-cmid{flex:1;min-width:0}.u142 .u-cline{display:flex;align-items:center;gap:6px}
.u142 .u-bar{height:calc(10px*var(--k));border-radius:6px;background:rgba(0,0,0,.45);overflow:hidden;margin-top:3px;box-shadow:inset 0 1px 2px rgba(0,0,0,.6)}
.u142 .u-bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(180deg,#FFF1A8,#FFC83A 50%,#D88A10);transition:width .6s cubic-bezier(.3,1,.4,1);box-shadow:0 0 8px rgba(255,210,80,.7)}
.u142 .u-bar.road i{background:linear-gradient(180deg,#BDE6FF,#5AA9E6 50%,#2F6FB5);box-shadow:0 0 8px rgba(120,190,255,.7)}
.u142 .u-cbadge.up{animation:u-pop .5s cubic-bezier(.3,1.8,.5,1)}
.u142 .u-rankup{align-self:center;font-weight:900;font-size:calc(22px*var(--k));color:#FFE58A;text-shadow:0 2px 6px rgba(0,0,0,.6);animation:u-pop .4s}
.u142 .u-waits{font-style:normal;font-weight:800;color:#3A2304;background:linear-gradient(180deg,#FFF3A0,#F2A81D);padding:2px 10px;border-radius:10px;opacity:0;transform:scale(.6);transition:all .3s cubic-bezier(.3,1.8,.5,1)}
.u142 .u-waits.on{opacity:1;transform:scale(1);animation:u-beat 1.4s ease-in-out infinite .3s}
.u142 .u-crow.six{flex-direction:column;align-items:center;text-align:center;font-size:calc(17px*var(--k));padding:12px}
.u142 .u-crow.chips{justify-content:center;flex-wrap:wrap;background:none;border:0;padding:0}
.u142 .u-chip{display:inline-flex;align-items:center;gap:4px;padding:3px 12px;border-radius:12px;font-weight:800;font-size:calc(14px*var(--k));background:linear-gradient(180deg,#FFF6DE,#E9D3A2);color:#3A2304;box-shadow:0 2px 6px rgba(0,0,0,.35);animation:u-pop .4s}
.u142 .u-chip.rec{background:linear-gradient(180deg,#FFD0E8,#D35AA8);color:#fff}.u142 .u-chip.atara{background:linear-gradient(180deg,#D8F5C8,#5AAA4A);color:#fff}
.u142 .u-cfoot{display:flex;gap:calc(12px*var(--k));align-items:center;justify-content:center;margin-top:auto;padding-top:calc(6px*var(--k));opacity:0;transform:translateY(20px);transition:all .25s cubic-bezier(.2,1.4,.4,1)}
.u142 .u-cfoot.on{opacity:1;transform:none}
.u142 .u-cfoot .u-btn{min-height:max(44px,calc(48px*var(--k)));padding:0 calc(18px*var(--k));font-size:calc(17px*var(--k))}
.u142 .u-cfoot .u-again{min-height:max(52px,calc(58px*var(--k)));padding:0 calc(42px*var(--k));font-size:calc(24px*var(--k))}
.u142 .u-bigrec{position:absolute;inset:0;display:grid;place-items:center;z-index:52;pointer-events:none}
.u142 .u-bigrec span{font:900 calc(64px*var(--k)) "Frank Ruhl Libre","Heebo",serif;color:#fff;text-shadow:0 0 30px #FFC83A,0 4px 0 #A8650A;animation:u-pop .5s}
`;
  document.head.appendChild(s);
}
export { REDUCED, GRADE_HE, ROAD_MAX };
