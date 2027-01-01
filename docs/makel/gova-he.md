# מקל: בדיקת גובה הדמויות (27.12.2026)

**מה נבדק:** כל 241 השורות של docs/bdika-klalit/items.json, בענף claude/project-thread-8d9o63 (בנייה מקומית). כל דמות Meshy על המסך נמדדה (תיבת הגוף בתנוחה הנוכחית ואורך שרשרת העצמות, שאינו תלוי בתנוחה).

**תוצאה:** אין חריגה. הילד של השחקן 3.72 בכל מקום (יעד 3.75, gova.js HERO_K 0.86). גברים 3.25–3.65 (חציון 3.44, יעד 3.5 עם גיוון של 5%), נשים חציון 3.24 (יעד 3.3), ילדים 2.43 (יעד 2.2–2.9), כבשים 1.78. לא שונה קוד.

**המקום היחיד לגבהים:** src/game/dmuyot/gova.js (ADAM, HERO_K, WOMAN, BEAST, bodyH). world/scale.js של בנייה 167 לא הגיע לקו הזה.

**לא נמדד:** סצנות עם renderer משלהן (הספינה ב־h128/sea3d, golah3d, תצוגת התפריט, הבודק של בית המדרש). הן משתמשות באותה מערכת גבהים (crowd-dmut מגביל 0.965–1.035 מגבר).

**הרובוט:** tools/gova/measure.cjs (playwright, מריץ dist/play.html על localhost:8168):
`PART=0/2 node tools/gova/measure.cjs <outDir> [section|rowId...]`, `KMAP=tools/gova/kmap.json` לתוויות גובה עמידה. ניתוח: `python3 tools/gova/analyze.py <outDir>`. ~35 שניות לשורה בשני תהליכים.

**דוח לירון:** https://claude.ai/artifact/3x88DrtS2nB7Xk9WjVactb (תמונה לכל שלב).
