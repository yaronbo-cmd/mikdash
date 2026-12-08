# מקל — בנייה 164: שלב ב, גל 8 (האחרון) — שאר השנה, שנת השקל, הקהל, "המקדש שלך חי"

**ענף:** claude/project-thread-tyw00u (מוזגו אליו גל 7 = 0uq8ot וגל 5 = l4rwdi; גל 6 = ak7kth דרך גל 7). **אפיון:** docs/brainstorm/shlav-b-gal-8/01 + 04 + 06 (המאוחר גובר), תנאי בנייה ב־07. **כלל 67:** docs/brainstorm/build-164/.

## מה נבנה
- **אולם המשחקים, לשונית "חיי המקדש"** (src/game/ulam/: hayei.js, shearim/, shomrim/): שערי עולי הרגל (Mini Motorways), משמרות השומרים (Mini Metro). דפים #shearim, #shomrim. בדיקות test/u164-*.
- **נ.צ:** BOOK.sB8 ב־src/game/world/grid.js (shtei, bikurim, tokea, yk, arava, shoeva, parim, pesach2, kupot, hakhel, chai).
- **עשרה משחקוני מועד** (src/game/h164/): m-moadim.js + act-moadim.js (שתי הלחם, ביכורים, תקיעות ר"ה/תענית, יוה"כ בלי ניקוד, ערבות); m-shana.js + act-shana.js (בית השואבה, הפרים + שמיני עצרת בלי ניקוד, פסח שני, שלוש הקופות בשלושה מצבים, הקהל). בדיקות test/b164-moadim.test.mjs, test/b164-shana.test.mjs.
- **לוח השנה:** h164/cal164.js — סוגי ימים חדשים (shavuot, bikurim, rh, taanit, yk, sukkot מורחב, hoshana, shmini, pesachsheni, karoz, shulchani, truma, hakhel); יום מוסיף תחנה אחת; החג עצמו סגור → ערבו/למחרתו.
- **התוכנית:** h164/plan164.js — על־קבוצה של plan162, שמירה G.h164 (v 8), מעבר חד־פעמי מ־G.h162 (או G.h161), feed164, kupotOpen (הקופה הגלויה = התחלה הבאה), decor (קישוט הסל), chai.
- **החבילה:** h164/pack164.js — עותק של pack162 + עשרת המשחקונים + טיסת הסיום "המקדש שלך חי" (דרגה 5 + מועד אחד לפחות, פעם אחת).
- **דפים:** #shift164, #test164, #b164=<kind><lv>, #rank164, #yom164=<kind>, #chai164. **משבצת "משמרת במקדש" בבית מנגנת עכשיו את גל 8** (על־קבוצה של גל 6).
- **רובוט:** tools/p164-act.cjs + INIT tools/p164-steps.js: `INIT="$(cat tools/p164-steps.js)" node tools/probe138.cjs dist/temple3d.html OUT '#b164=kupot3' tools/p164-act.cjs`. כל 10 × 3 רמות + ימים מיוחדים מגיעים לסוף, 0 שגיאות.

## כלל 67
עבר בסבב 2: Gemini 9.0–9.3, ChatGPT 9.0–9.6, שניהם "כן" (docs/brainstorm/build-164/04).

## פתוח
- לבדוק בטלפון: קריאות הטקסטים בכל שלב, הכפתורים בפינות.
- ממשחקי האולם: מושלם לא נותן בחירה; פרסים חסרים.
- פרסום /v/164 רק אחרי לחיצה של ירון (דחיפת build-164 מפרסמת אוטומטית).
