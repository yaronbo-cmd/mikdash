/* ── u153 ── sefer/view.js — the book's screens (spec gal-4 §4): the contents (12 pages: 4 live, 8 silhouettes "בבנייה הבאה", the
 * fixed line about "אוסף", the wild card), a page with its mini-game, the album of the page's cards (silhouettes say how to get each
 * one), the back of a card (§4.7), the completion ceremony (§4.5) and the page challenge (§4.6, §10.3.1–2) with its result.
 *   playSefer({ root, S, level, sfx, haptic, save, viewer3d }) → Promise<{ outcome:'quit' } | { outcome:'challenge', page, grade,
 *   mistakes }>. S (the sefer save object) is changed in place; save() is called after every change. root.__sefer = the test hook. */
import { CARD, CARDS, PAGES, LIVE_PAGES, cardsOf, pageOf, achText } from './cards.js';
import { challengePlan, mapQuestion, displayQuestion, officialQuestion, placeForm, gradeOf } from './pages.js';
import { place, pageInfo, bookInfo, waiting, missing, grantWild, finishChallenge, runsOf } from './model.js';
import { drawSketch, drawMannequin, drawWork, drawPic, WEAR_ORDER } from './art.js';
import { el, esc, button, shake, liveCanvas, picCanvas, fireworks, wait, seferCss, placeFx } from './ui.js';
import { mapWidget } from './view-map.js';
import { displayWidget } from './view-display.js';
import { officialsWidget } from './view-officials.js';

const WIDGET = { map: mapWidget, display: displayWidget, officials: officialsWidget };
export const FIXED_LINE = 'כאן אוספים את המקדש. את הבגדים של הכהן שלך תמצא ב\'אוסף\' שבמסך הבית';
const GRADE_HE = { ok: 'רגיל', good: 'טוב', perfect: 'מושלם' };
const STARS = { ok: 1, good: 2, perfect: 3 };
/** ── u153 r1 ── what happens in the page challenge, in one line (the transition card and the end of the ceremony) */
export const challengeLine = (total) => `כל ${total} הקלפים יוצאים מהעמוד. מחזירים את כולם, אחד אחרי השני, לפי הסדר. כל טעות נספרת.`;

export function playSefer(o) {
  return new Promise((resolve) => {
    seferCss();
    const { root, S } = o, sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {}), save = () => { try { o.save && o.save(S); } catch (e) { /* */ } };
    const box = el('div', 'sf', null, { dir: 'rtl', lang: 'he', 'data-sefer': '1' });
    root.appendChild(box);
    let screen = 'toc', curPage = null, widget = null, over = null, done = false, ch = null, cleanups = [];
    const H = { get screen() { return screen; } };

    const finish = (r) => { if (done) return; done = true; teardown(); try { box.remove(); } catch (e) { /* */ } try { delete root.__sefer; } catch (e) { root.__sefer = undefined; } resolve(r); };
    function teardown() { closeOver(); if (widget) { widget.destroy(); widget = null; } for (const f of cleanups.splice(0)) { try { f(); } catch (e) { /* */ } } box.replaceChildren(); box.className = 'sf'; }
    function closeOver() { if (over) { try { over.destroy && over.destroy(); } catch (e) { /* */ } over.el.remove(); over = null; } }
    function overlay(cls, onClose) {
      closeOver(); const e = el('div', 'sf-over'), sh = el('div', 'sf-sheet ' + (cls || ''));
      e.appendChild(sh); box.appendChild(e);
      if (onClose !== false) sh.appendChild(button('sf-x', '✕', () => { closeOver(); if (onClose) onClose(); }, { id: 'over-close', label: 'סגור', sfx }));
      e.addEventListener('click', (ev) => { if (ev.target === e && onClose !== false) { closeOver(); if (onClose) onClose(); } });
      over = { el: e, sheet: sh, destroy: null }; return over;
    }
    function head(title, num, left = [], right = []) {
      const h = el('div', 'sf-head');
      for (const b of right) h.appendChild(b);
      h.appendChild(el('h1', '', esc(title)));
      if (num != null) h.appendChild(el('span', 'sf-num', esc(num)));
      h.appendChild(el('span', 'sf-sp'));
      for (const b of left) h.appendChild(b);
      return h;
    }

    /** ── u153 r1 ── a card placed right: it flies in and snaps (ui.js placeFx) */
    function fx(id, x, y, from) { try { const c = CARD[id]; placeFx(box, x, y, { pic: c && c.pic, label: c && (c.label || c.name), from, sfx }); } catch (e) { /* the reward never breaks the page */ } }

    /* ── the contents ── */
    function toc() {
      teardown(); screen = 'toc'; curPage = null;
      const bk = bookInfo(S);
      box.appendChild(head('ספר המקדש', `${bk.placed} / ${bk.total} · ${bk.pct}%`, [button('sf-ghost', '✕', () => finish({ outcome: 'quit' }), { id: 'close', label: 'סגור', sfx })]));
      box.appendChild(el('div', 'sf-line', esc(FIXED_LINE)));
      const body = el('div', 'sf-body'); box.appendChild(body);
      if (S.wild > 0 && missing(S).length) {
        const w = el('div', 'sf-wild', `<span>${S.wild > 1 ? `${S.wild} קלפי פרא!` : 'קלף פרא!'} בחר בעצמך קלף שחסר לך</span>`);
        w.appendChild(button('', 'לבחירה', () => wildPicker(), { id: 'wild', sfx })); body.appendChild(w);
      }
      const grid = el('div', 'sf-toc'); body.appendChild(grid);
      for (const p of PAGES) {
        if (!p.live) {
          const t = button('sf-tile future', `<small>עמוד ${p.n}</small><span style="opacity:.5;font-size:26px">▢</span><b>${esc(p.he)}</b><small>בבנייה הבאה</small>`, () => shake(t), { id: 'page-' + p.n, sfx });
          grid.appendChild(t); continue;
        }
        const inf = pageInfo(S, p.n), wN = waiting(S, p.n).length;
        const t = button('sf-tile' + (S.gold[p.n] ? ' gold' : ''), '', () => openPage(p.n), { id: 'page-' + p.n, sfx });
        t.appendChild(el('small', '', `עמוד ${p.n}`));
        const ps = (box.clientHeight || innerHeight) < 400 ? 30 : 42;   // 640×360: the two rows of tiles fit without a scroll
        const cv = el('div', ''); cv.style.cssText = `position:relative;width:56px;height:${ps}px;flex:0 0 auto;display:flex;justify-content:center`; t.appendChild(cv);
        const c0 = cardsOf(p.n)[0]; cv.appendChild(picCanvas(c0.pic, ps, inf.placed ? {} : { sil: true, silCol: '#8A7A60' }));
        t.appendChild(el('b', '', esc(p.he)));
        t.appendChild(el('span', 'sf-bar', `<i style="width:${inf.pct}%"></i>`));
        t.appendChild(el('small', '', inf.complete ? (S.gold[p.n] ? 'מושלם · זהב' : 'שלם · אתגר פתוח') : `${inf.placed} / ${inf.total} · ${inf.pct}%`));
        if (wN) t.appendChild(el('span', 'sf-dot', String(wN)));
        grid.appendChild(t);
      }
    }

    /* ── a page (placement) ── */
    function openPage(n) {
      teardown(); screen = 'page'; curPage = n;
      const p = pageOf(n), inf = pageInfo(S, n);
      if (S.gold[n]) box.classList.add('sf-goldpage');
      const btns = [button('sf-ghost', 'קלפים', () => album(n), { id: 'album', sfx })];
      if (inf.complete) btns.unshift(button('', 'אתגר העמוד', () => startChallenge(n), { id: 'challenge', sfx }));
      box.appendChild(head(p.he, `${inf.placed} / ${inf.total}`, btns, [button('sf-ghost', '→', () => toc(), { id: 'back', label: 'חזרה', sfx })]));
      const stage = el('div', 'sf-stage'); box.appendChild(stage);
      widget = WIDGET[p.type](stage, {
        page: n, S, sfx, haptic, gold: () => !!S.gold[n], viewer3d: o.viewer3d || null,
        right: (id) => { if (place(S, id)) save(); const num = box.querySelector('.sf-head .sf-num'); if (num) { const i = pageInfo(S, n); num.textContent = `${i.placed} / ${i.total}`; } },
        wrong: () => {}, next: () => nextPlacement(n), showBack: (id) => showBack(id), fx,
        idleText: () => { const i = pageInfo(S, n); return i.complete ? 'העמוד שלם! אפשר לשחק את "אתגר העמוד" שוב ושוב.' : `חסרים כאן ${i.total - i.got} קלפים. בכפתור "קלפים" כתוב איך משיגים כל אחד.`; },
      });
      nextPlacement(n);
    }
    function nextPlacement(n) {
      if (done || screen !== 'page' || curPage !== n || !widget) return;
      const w = waiting(S, n), inf = pageInfo(S, n);
      if (!w.length) {
        widget.idle();
        if (inf.complete && !S.seen[n]) ceremony(n);
        return;
      }
      const k = inf.placed, form = placeForm(n, k), type = pageOf(n).type;
      const q = type === 'map' ? mapQuestion(n, w, form, k) : type === 'display' ? displayQuestion(w[0], k) : officialQuestion(n, w[0], form, k);
      widget.ask(q, false);
    }

    /* ── the album of a page, and a card's back ── */
    function album(n) {
      const ov = overlay('sf-albumsheet'), p = pageOf(n);
      ov.sheet.appendChild(el('h2', '', `${esc(p.he)} · ${pageInfo(S, n).placed} / ${cardsOf(n).length}`));
      ov.sheet.appendChild(el('div', 'sf-src', esc(FIXED_LINE)));
      const g = el('div', 'sf-album'); ov.sheet.appendChild(g);
      for (const c of cardsOf(n)) {
        const st = S.got[c.id];
        const b = button('sf-slotc' + (st === 'placed' ? ' placed' + (S.gold[n] ? ' goldf' : '') : st === 'wait' ? ' wait' : ''), '', () => { if (st === 'placed') showBack(c.id); else shake(b); }, { id: 'slot-' + c.id, sfx });
        b.appendChild(picCanvas(c.pic, 44, st === 'placed' ? {} : { sil: true, silCol: '#5A5070' }));
        b.appendChild(el('b', '', esc(c.name)));
        if (st === 'wait') b.appendChild(el('span', '', 'מחכה להצבה'));
        else if (!st) b.appendChild(el('span', '', c.ways.map((a) => esc(achText(a))).join('<br>או: ')));
        else if (c.common) b.appendChild(el('span', 'sf-badge', 'גם כהן הדיוט'));
        g.appendChild(b);
      }
    }
    function showBack(id) {
      const c = CARD[id], gold = !!S.gold[c.page], ov = overlay('sf-backsheet');
      const wrap = el('div', 'sf-back'), left = el('div', ''); left.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
      const cv = el('div', ''); cv.style.cssText = 'position:relative;width:110px;height:110px;border-radius:12px;overflow:hidden;background:' + (gold ? '#5A3A12' : '#F4EEDF') + ';border:3px solid ' + (gold ? '#F2C230' : '#C9A86A');
      left.append(cv, el('span', 'sf-illus', 'ציור: המחשה'));
      const lc = liveCanvas(cv, (g, w, h, t) => { g.clearRect(0, 0, w, h); if (c.official) drawWork(g, c.official.work, w, h, t, { gold }); else drawPic(g, c.pic, w / 2, h / 2, w * 0.4, {}, t); });
      const f = el('div', 'sf-facts');
      f.appendChild(el('h2', '', esc(c.name) + (c.common ? ' <span class="sf-badge">גם כהן הדיוט</span>' : '')));
      f.appendChild(el('div', 'sf-fact', `<b>${esc(c.fact.he)}</b> <span class="sf-src">(${esc(c.fact.src)})</span>`));
      if (gold) f.appendChild(el('div', 'sf-fact', `✦ ${esc(c.fact2.he)} <span class="sf-src">(${esc(c.fact2.src)})</span>`));
      else f.appendChild(el('div', 'sf-lockline', 'עובדה נוספת נפתחת כשמסיימים את "אתגר העמוד" בלי טעות.'));
      const from = S.from[id];
      f.appendChild(el('div', 'sf-src', from ? `הושג: ${esc(from === 'wild' ? 'קלף פרא' : achText(from))}` : ''));
      wrap.append(left, f); ov.sheet.appendChild(wrap);
      ov.destroy = () => lc.stop();
    }
    function wildPicker() {
      const ov = overlay('', () => toc());
      ov.sheet.appendChild(el('h2', '', 'קלף פרא: בחר קלף שחסר לך'));
      for (const n of LIVE_PAGES) {
        const miss = cardsOf(n).filter((c) => !S.got[c.id]); if (!miss.length) continue;
        ov.sheet.appendChild(el('div', 'sf-src', esc(pageOf(n).he)));
        const row = el('div', 'sf-row'); row.style.justifyContent = 'flex-start';
        for (const c of miss) { const b = button('sf-ghost', '', () => { const r = grantWild(S, c.id); if (r.ok) { save(); sfx('card'); closeOver(); toc(); } }, { id: 'wild-' + c.id, sfx }); b.style.color = '#3A2304'; b.style.borderColor = '#8A7A60'; b.append(picCanvas(c.pic, 26, { sil: true }), el('span', '', esc(c.name))); row.appendChild(b); }
        ov.sheet.appendChild(row);
      }
    }

    /* ── the completion ceremony (§4.5): full screen, one small action per page ── */
    function ceremony(n) {
      closeOver();
      const e = el('div', 'sf-cere'), art = el('div', 'sf-art'); box.appendChild(e);
      over = { el: e, destroy: null };
      const p = pageOf(n);
      e.append(el('h2', '', `העמוד שלם: ${esc(p.he)}!`), art);
      const say = el('p', ''); e.appendChild(say);
      const act = el('div', 'sf-row'); e.appendChild(act);
      let fx = 0, wear = new Set(), lc = null;
      const all = new Set(cardsOf(n).filter((c) => c.map).map((c) => c.map.spot));
      if (n === 1 || p.type === 'map' && n !== 2) {
        lc = liveCanvas(art, (g, w, h, t) => { drawSketch(g, n, w, h, all, { t: t * (1 + fx * 3), gold: true }); if (fx) for (let i = 0; i < 14; i++) { const k = ((t / 1200) + i / 14) % 1; g.fillStyle = `rgba(240,240,245,${0.6 * (1 - k)})`; g.beginPath(); g.arc(w * 0.73 + Math.sin(i * 2 + t / 400) * 10, h * 0.5 - k * h * 0.5, 6 + k * 18, 0, 7); g.fill(); } });
        say.textContent = 'הקש כדי להעלות עשן מהמזבח';
        act.appendChild(button('', 'העלה עשן מהמזבח', (ev) => { fx = 1; ev.currentTarget.disabled = true; sfx('whoosh'); opened(); }, { id: 'cere-act', sfx }));
      } else if (n === 2) {
        let open = 0;
        lc = liveCanvas(art, (g, w, h, t) => { g.fillStyle = '#2A1A0C'; g.fillRect(0, 0, w, h); drawPic(g, 'nikanor', w / 2, h / 2, h * 0.46, {}, t); if (open < 1 && fx) open = Math.min(1, open + 0.02); if (open > 0) { g.fillStyle = 'rgba(255,230,160,' + open * 0.9 + ')'; const dw = h * 0.46 * 0.78 * open; g.fillRect(w / 2 - dw / 2, h / 2 - h * 0.46 * 0.35, dw, h * 0.46 * 1.05); } });
        say.textContent = 'פתח את שער ניקנור';
        act.appendChild(button('', 'פתח את השער', (ev) => { fx = 1; ev.currentTarget.disabled = true; sfx('wood'); opened(); }, { id: 'cere-act', sfx }));
      } else if (n === 3) {
        lc = liveCanvas(art, (g, w, h, t) => { const ww = Math.min(w, h * 0.72); g.clearRect(0, 0, w, h); g.save(); g.translate((w - ww) / 2, 0); drawMannequin(g, ww, h, wear.size === 8 ? Math.floor(t / 400) % 8 : 0, wear, { t, gold: wear.size === 8 }); g.restore(); });
        say.textContent = 'הלבש את הבובה של הכהן הגדול בשמונה הבגדים (רק כאן, לא את הכהן שלך)';
        for (const k of WEAR_ORDER) { const c = cardsOf(3).find((x) => x.pic === k); const b = button('sf-ghost', esc(c.name), () => { wear.add(k); b.disabled = true; sfx('card'); if (wear.size === 8) opened(); }, { id: 'cere-' + k, sfx }); act.appendChild(b); }
      } else {
        let shout = 0;
        lc = liveCanvas(art, (g, w, h, t) => { drawWork(g, 'crier', w, h, t * (1 + shout * 2), { gold: !!shout }); });
        say.textContent = 'הכרז כמו גביני הכרוז';
        act.appendChild(button('', 'הכרז!', (ev) => { shout = 1; ev.currentTarget.disabled = true; sfx('fanfare'); say.innerHTML = '״עמדו כהנים לעבודתכם ולוים לדוכנכם וישראל למעמדכם״ <span class="sf-src" style="color:#E8DCC0">(יומא כ, ב)</span>'; opened(); }, { id: 'cere-act', sfx }));
      }
      over.destroy = () => lc && lc.stop();
      let was = false;
      async function opened() {
        if (was) return; was = true; S.seen[n] = true; save(); haptic(40); sfx('perfect');
        await fireworks(e, 1600, true);
        if (done || !over || over.el !== e) return;
        act.replaceChildren(); if (n !== 4) say.remove();
        e.insertBefore(el('h2', '', 'אתגר העמוד נפתח!'), act);
        e.insertBefore(el('p', 'sf-next', esc(challengeLine(cardsOf(n).length))), act);
        act.append(button('', 'לאתגר', () => startChallenge(n), { id: 'cere-go', sfx }), button('sf-ghost', 'המשך', () => { closeOver(); openPage(n); }, { id: 'cere-done', sfx }));
      }
    }

    /* ── the page challenge (§4.6): all the cards leave; they come back in the fixed order; mistakes add up ── */
    function startChallenge(n) {
      teardown(); screen = 'challenge'; curPage = n;
      const p = pageOf(n), run = runsOf(S, n), plan = challengePlan(n, run), total = cardsOf(n).length;
      const hidden = new Set(cardsOf(n).map((c) => c.id));
      ch = { page: n, idx: 0, mistakes: 0, plan, hidden, started: false };
      if (S.gold[n]) box.classList.add('sf-goldpage');
      const mist = el('span', 'sf-mist', 'טעויות: 0'), cnt = el('span', 'sf-num', `0 / ${total}`);
      const hd = head(`אתגר העמוד: ${p.he}`, null, [mist, cnt], [button('sf-ghost', '✕', () => finish({ outcome: 'quit' }), { id: 'close', label: 'יציאה', sfx })]);
      box.appendChild(hd);
      const stage = el('div', 'sf-stage'); box.appendChild(stage);
      widget = WIDGET[p.type](stage, {
        page: n, S, sfx, haptic, gold: () => !!S.gold[n], hidden: () => hidden, viewer3d: o.viewer3d || null,
        right: (id) => { hidden.delete(id); cnt.textContent = `${total - hidden.size} / ${total}`; },
        wrong: () => { ch.mistakes++; mist.textContent = `טעויות: ${ch.mistakes}`; },
        next: () => { ch.idx++; if (ch.idx < plan.length) widget.ask(plan[ch.idx], true); else end(); },
        fx, showBack: () => {}, idleText: () => 'כל הקלפים יצאו מהעמוד. החזר אותם אחד אחד: בלי טעות = מושלם, עד 2 טעויות = טוב.',
      });
      widget.idle();
      // ── u153 r1 ── (ChatGPT, Gemini) the transition card: what happens now, in one line and three pictured steps, so a child
      // understands alone that the collecting is over and the challenge begins
      const ov = overlay('sf-intro', () => finish({ outcome: 'quit' }));
      const pics = cardsOf(n).slice(0, 3).map((c) => c.pic);
      const mini = () => pics.map((k) => picCanvas(k, 30));
      ov.sheet.append(el('h2', '', 'אתגר העמוד'), el('div', 'sf-pg', esc(p.he)), el('p', 'sf-lead', esc(challengeLine(total))));
      const steps = el('div', 'sf-steps');
      const s1 = el('div', 'sf-step'), i1 = el('div', 'sf-sicon'); i1.append(...mini()); s1.append(i1, el('span', '', 'הקלפים יוצאים מהעמוד'));
      const s2 = el('div', 'sf-step back'), i2 = el('div', 'sf-sicon'); i2.append(...mini()); s2.append(i2, el('span', '', `מחזירים את כל ${total}, לפי הסדר`));
      const s3 = el('div', 'sf-step'); s3.append(el('div', 'sf-sicon', '<span class="sf-sstars">★★★</span>'), el('span', '', 'בלי טעות = מושלם'), el('small', '', 'עד 2 טעויות = טוב · אין שעון'));
      steps.append(s1, s2, s3); ov.sheet.appendChild(steps);
      ov.sheet.appendChild(button('sf-go', 'התחל', () => { closeOver(); ch.started = true; sfx('start'); widget.ask(plan[0], true); }, { id: 'start', sfx }));
      async function end() {
        const grade = gradeOf(ch.mistakes); finishChallenge(S, n, grade); save();
        const r = { outcome: 'challenge', page: n, grade, mistakes: ch.mistakes };
        if (grade === 'perfect') box.classList.add('sf-goldpage');
        const o2 = overlay('', false);
        o2.sheet.style.textAlign = 'center';
        o2.sheet.append(el('div', 'sf-stars', '★'.repeat(STARS[grade]) + '☆'.repeat(3 - STARS[grade])), el('h2', '', `${GRADE_HE[grade]}!`), el('p', '', `טעויות: ${ch.mistakes}`));
        if (grade === 'perfect') { o2.sheet.appendChild(el('p', '', 'העמוד קיבל תאורת ערב וזהב, מסגרות זהב לקלפים, ועובדה נוספת על כל קלף.')); sfx('perfect'); haptic(60); fireworks(box, 2200, true); }
        else o2.sheet.appendChild(el('p', '', 'אפשר לשחק שוב תמיד. בלי טעות = מושלם.'));
        o2.sheet.appendChild(button('', 'סיום', () => finish(r), { id: 'end', sfx }));
        ch.result = r;
      }
    }

    /* ── the test hook (robots): read the screen, answer right or wrong through the real handlers ── */
    root.__sefer = {
      get state() { return S; }, get screen() { return over && over.el.classList.contains('sf-cere') ? 'ceremony' : screen; }, get page() { return curPage; },
      get mistakes() { return ch ? ch.mistakes : 0; }, get question() { return widget ? widget.question : null; },
      targets: () => (widget ? widget.targets() : []),
      answer: (ok = true) => (widget ? widget.answer(ok) : false),
      open: (n) => openPage(n), toc: () => toc(), challenge: (n) => startChallenge(n),
      start: () => { const b = box.querySelector('[data-sf=start]'); if (b) b.click(); return !!b; },
      ceremony: () => { const a = box.querySelector('[data-sf=cere-act]'); if (a) { a.click(); return true; } const bs = [...box.querySelectorAll('[data-sf^=cere-]')].filter((b) => !b.disabled); for (const b of bs) b.click(); return bs.length > 0; },
      end: () => { const b = box.querySelector('[data-sf=end]'); if (b) b.click(); return !!b; },
      quit: () => finish({ outcome: 'quit' }),
      get result() { return ch && ch.result ? ch.result : null; },
    };

    try {
      const lv = o.level, n = Number(lv);
      if (Number.isInteger(n) && LIVE_PAGES.includes(n)) { if (pageInfo(S, n).complete) startChallenge(n); else openPage(n); }
      else toc();
    } catch (e) { finish({ outcome: 'quit', error: String((e && e.message) || e) }); }
  });
}
export { CARDS };
