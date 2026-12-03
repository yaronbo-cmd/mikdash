# בנייה 153: רובוט השילוב (tools/p153-integ.cjs)

נוצר אוטומטית ע״י `node tools/p153-integ.cjs` (2026-12-03) על `dist/temple3d.html` (`LINE=new FILM=1 node build.mjs`), Playwright chromium, deviceScaleFactor 1, שמירה חדשה לכל גודל. צילומים: `docs/brainstorm/build-153/screens/`.

## 640x360: 25/25 עוברים

| בדיקה | תוצאה | פרט |
|---|---|---|
| #stage=1#ulam opens the hall | OK |  |
| 13 cards in the order of §1.1 | OK | daily,otzar,kela,gazit,chevel,shir,migdal,regel,shayara,arba,maalot,chafira,sefer |
| arba locked "נפתח ב־700", maalot locked "נפתח ב־800" (a fresh save) | OK | ארבע בנדבךנפתח ב־700 כתרים0 / 700 / מרוץ המעלותנפתח ב־800 כתרים0 / 800 |
| sefer open, "הספר מלא ב־0%", no red dot | OK | ספר המקדשהספר מלא ב־0%חדש |
| road strip (0 crowns): the next game is חבל המידה | OK | ◔עוד 100 כתרים: חבל המידה |
| catalog: "13 באולם · 3 בבניות הבאות", 16 tiles, 3 soon | OK | {"head":"13 באולם · 3 בבניות הבאות","tiles":16,"soon":["Wordle של המקדש","שותפים","אתגרי צוות"]} |
| link #arba: the arba screen | OK | תחנה 1: משחק מול הבנאירגיללנצח את הבנאיטובלנצח בתוך 9 מהלכים שלךמושלם!לנצח בתוך 6 מהלכים שלךשחק |
| link #maalot: the maalot screen | OK | שלב 1: הרחבהרגיללהגיע ראשון לשערטובראשון, ובלי להיתקע במעלה בלי אבניםמושלם!טוב, ובשער לכל יריב נשארו |
| link #sefer: the sefer screen | OK | הספררגילמציבים את הקלפים שהושגוטובמושלם!שחק |
| link #stage=1#arba2: the arba screen | OK | תחנה 2: חידה: השלםרגיללפתור את החידהטובלפתור בלי רמזמושלם!לפתור בניסיון הראשון ובלי רמזשחק |
| link #stage=1#maalot1: the maalot screen | OK | שלב 1: הרחבהרגיללהגיע ראשון לשערטובראשון, ובלי להיתקע במעלה בלי אבניםמושלם!טוב, ובשער לכל יריב נשארו |
| link #sefer2: the sefer screen | OK | עמוד 2: שערי הר הבית והעזרהרגילהחזר את כל הקלפים של העמודטובעד 2 טעויותמושלם!בלי טעות: תאורת זהב ועו |
| road strip (650 crowns): "עוד 50 כתרים: ארבע בנדבך" | OK | ◫עוד 50 כתרים: ארבע בנדבך |
| road: "נפתח: ארבע בנדבך" (700) and "נפתח: מרוץ המעלות" (800) | OK |  |
| road 500 claimed → the book has a wild card | OK | {"claimed":["r:400","r:500"],"wild":1} |
| sefer card: the red dot and "3 מחכים להצבה" (the wild card + the cards the crowns earned) | OK | ספר המקדשהספר מלא ב־0% · 3 מחכים להצבהחדש |
| 820 crowns: arba and maalot open | OK |  |
| arba 2: a result through root.__arba (the move taken, grade perfect) | OK | {"grade":"perfect","score":100} |
| arba 2: the hall paid (best perfect, 12 crowns, points) and came back | OK | end base, points +400, crowns 12 |
| arba 2: G.ulam.arba kept (next station 3) and the inner score | OK | {"arba":{"st":3,"puzzles":{},"duel":{}},"scores":{"2":100}} |
| maalot 1: a result through root.__maalot (the bot) | OK | world over: win; result {"grade":"perfect","score":12} |
| maalot 1: the hall paid and came back | OK | end base, grade perfect, best {"1":"perfect"}, crowns 12, points +600 |
| sefer page 2: a result through root.__sefer (perfect, 0 mistakes) | OK | {"outcome":"challenge","page":2,"grade":"perfect","mistakes":0} |
| sefer page 2: the hall paid (best["2"] perfect, crowns, points), the page gilded, and came back | OK | end base, points +800, crowns 12 |
| no console errors | OK |  |

שגיאות קונסולה: 0

צילומים: `640x360-01-hall.png`, `640x360-02-hall-end.png`, `640x360-03-catalog.png`, `640x360-04-link-arba.png`, `640x360-05-link-maalot.png`, `640x360-06-link-sefer.png`, `640x360-07-link-stage1arba2.png`, `640x360-08-link-stage1maalot1.png`, `640x360-09-link-sefer2.png`, `640x360-10-hall-650.png`, `640x360-11-road-700.png`, `640x360-12-road-500-claimed.png`, `640x360-13-hall-sefer-dot.png`, `640x360-14-hall-820.png`, `640x360-15-arba-screen.png`, `640x360-16-arba-puzzle.png`, `640x360-17-arba-win.png`, `640x360-18-arba-base-ceremony.png`, `640x360-19-arba-chain.png`, `640x360-20-arba-hall-after.png`, `640x360-21-maalot-screen.png`, `640x360-22-maalot-play.png`, `640x360-23-maalot-finale.png`, `640x360-24-maalot-chain.png`, `640x360-25-maalot-hall-after.png`, `640x360-26-sefer-screen.png`, `640x360-27-sefer-challenge.png`, `640x360-28-sefer-answering.png`, `640x360-29-sefer-result.png`, `640x360-30-sefer-chain.png`, `640x360-31-sefer-hall-after.png`

## 844x390: 25/25 עוברים

| בדיקה | תוצאה | פרט |
|---|---|---|
| #stage=1#ulam opens the hall | OK |  |
| 13 cards in the order of §1.1 | OK | daily,otzar,kela,gazit,chevel,shir,migdal,regel,shayara,arba,maalot,chafira,sefer |
| arba locked "נפתח ב־700", maalot locked "נפתח ב־800" (a fresh save) | OK | ארבע בנדבךנפתח ב־700 כתרים0 / 700 / מרוץ המעלותנפתח ב־800 כתרים0 / 800 |
| sefer open, "הספר מלא ב־0%", no red dot | OK | ספר המקדשהספר מלא ב־0%חדש |
| road strip (0 crowns): the next game is חבל המידה | OK | ◔עוד 100 כתרים: חבל המידה |
| catalog: "13 באולם · 3 בבניות הבאות", 16 tiles, 3 soon | OK | {"head":"13 באולם · 3 בבניות הבאות","tiles":16,"soon":["Wordle של המקדש","שותפים","אתגרי צוות"]} |
| link #arba: the arba screen | OK | תחנה 1: משחק מול הבנאירגיללנצח את הבנאיטובלנצח בתוך 9 מהלכים שלךמושלם!לנצח בתוך 6 מהלכים שלךשחק |
| link #maalot: the maalot screen | OK | שלב 1: הרחבהרגיללהגיע ראשון לשערטובראשון, ובלי להיתקע במעלה בלי אבניםמושלם!טוב, ובשער לכל יריב נשארו |
| link #sefer: the sefer screen | OK | הספררגילמציבים את הקלפים שהושגוטובמושלם!שחק |
| link #stage=1#arba2: the arba screen | OK | תחנה 2: חידה: השלםרגיללפתור את החידהטובלפתור בלי רמזמושלם!לפתור בניסיון הראשון ובלי רמזשחק |
| link #stage=1#maalot1: the maalot screen | OK | שלב 1: הרחבהרגיללהגיע ראשון לשערטובראשון, ובלי להיתקע במעלה בלי אבניםמושלם!טוב, ובשער לכל יריב נשארו |
| link #sefer2: the sefer screen | OK | עמוד 2: שערי הר הבית והעזרהרגילהחזר את כל הקלפים של העמודטובעד 2 טעויותמושלם!בלי טעות: תאורת זהב ועו |
| road strip (650 crowns): "עוד 50 כתרים: ארבע בנדבך" | OK | ◫עוד 50 כתרים: ארבע בנדבך |
| road: "נפתח: ארבע בנדבך" (700) and "נפתח: מרוץ המעלות" (800) | OK |  |
| road 500 claimed → the book has a wild card | OK | {"claimed":["r:400","r:500"],"wild":1} |
| sefer card: the red dot and "3 מחכים להצבה" (the wild card + the cards the crowns earned) | OK | ספר המקדשהספר מלא ב־0% · 3 מחכים להצבהחדש |
| 820 crowns: arba and maalot open | OK |  |
| arba 2: a result through root.__arba (the move taken, grade perfect) | OK | {"grade":"perfect","score":100} |
| arba 2: the hall paid (best perfect, 12 crowns, points) and came back | OK | end base, points +400, crowns 12 |
| arba 2: G.ulam.arba kept (next station 3) and the inner score | OK | {"arba":{"st":3,"puzzles":{},"duel":{}},"scores":{"2":100}} |
| maalot 1: a result through root.__maalot (the bot) | OK | world over: win; result {"grade":"perfect","score":12} |
| maalot 1: the hall paid and came back | OK | end base, grade perfect, best {"1":"perfect"}, crowns 12, points +600 |
| sefer page 2: a result through root.__sefer (perfect, 0 mistakes) | OK | {"outcome":"challenge","page":2,"grade":"perfect","mistakes":0} |
| sefer page 2: the hall paid (best["2"] perfect, crowns, points), the page gilded, and came back | OK | end base, points +800, crowns 12 |
| no console errors | OK |  |

שגיאות קונסולה: 0

צילומים: `844x390-01-hall.png`, `844x390-02-hall-end.png`, `844x390-03-catalog.png`, `844x390-04-link-arba.png`, `844x390-05-link-maalot.png`, `844x390-06-link-sefer.png`, `844x390-07-link-stage1arba2.png`, `844x390-08-link-stage1maalot1.png`, `844x390-09-link-sefer2.png`, `844x390-10-hall-650.png`, `844x390-11-road-700.png`, `844x390-12-road-500-claimed.png`, `844x390-13-hall-sefer-dot.png`, `844x390-14-hall-820.png`, `844x390-15-arba-screen.png`, `844x390-16-arba-puzzle.png`, `844x390-17-arba-win.png`, `844x390-18-arba-base-ceremony.png`, `844x390-19-arba-chain.png`, `844x390-20-arba-hall-after.png`, `844x390-21-maalot-screen.png`, `844x390-22-maalot-play.png`, `844x390-23-maalot-finale.png`, `844x390-24-maalot-chain.png`, `844x390-25-maalot-hall-after.png`, `844x390-26-sefer-screen.png`, `844x390-27-sefer-challenge.png`, `844x390-28-sefer-answering.png`, `844x390-29-sefer-result.png`, `844x390-30-sefer-chain.png`, `844x390-31-sefer-hall-after.png`

## הערות (נכתב ביד אחרי הריצה)
- ב־640×360 השורה בכרטיס ספר המקדש ("הספר מלא ב־0% · 3 מחכים להצבה") נשברת לשתי שורות (צילום `640x360-13-hall-sefer-dot.png`); קריא, אבל צפוף.
- בקטלוג "כל המשחקים" אריח ספר המקדש מציג דרגת כתרים ("ארד 0") ולא את אחוז הספר כמו בכרטיס האולם.
- בריצה של ארבע בנדבך הבסיס פתח טקס פתיחה (פרס "ביחד") בתוך הסיכום; הרובוט עונה עליו כמו ילד (הקשה על המנעול / "דלג", "אחר כך").
- מרוץ המעלות שוחק על ידי הבוט של המשחק עצמו (`maalot/bot.js`, פרופיל `exact`, זרע 1) דרך `root.__maalot` (step / W); ספר המקדש: הקלפים של עמוד 2 סומנו "הוצבו" ישירות בשמירה כדי שאתגר העמוד ייפתח, וכל התשובות דרך `root.__sefer.answer(true)`.
