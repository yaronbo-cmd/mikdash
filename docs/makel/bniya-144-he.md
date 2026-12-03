# מקל · בנייה 144 · שלב 4 שערי העזרה

**מצב (3.12):** נבנה כולו לפי האפיון נוסח 7. ענף עבודה claude/project-thread-nmsk43, ענף גרסה build-144, PR טיוטה #29. קישור https://yaronbo-cmd.github.io/mikdash/v/144/#stage=4 (משחקונים #kanaf1–3, #tliya1–3, #bariach1–3, #neila).

## מה יש
- src/game/h144/: plan4.js (22 ביקורים, אירועים, רמות), m-kanaf / m-swing / m-tliya / m-bariach (מודלים טהורים, test/h144-models.test.mjs), world4.js (שערים, כנפיים, נגר, טבלה, רצפת הניצוץ; FLOOR נקרא מהעולם), act4.js (ערכה משותפת, loupeAt), act-kanaf / act-tliya / act-bariach / act-neila, pack4.js (הבמאי: פתיח, אירועי סוף ביקור, בונוס 100 לשער, סיום).
- index.js: makePack144 בקו החדש; ?h144=0 מחזיר את h113 הישן.
- BOOK.s04 ב־grid.js; ספר הכתובות התעדכן (tools/book-table.mjs).
- עומד על בנייה 146 (מוזג): פתחים רגל 16 ראש 36, אבני העלייה של g2 על המשקוף ב־y 38.

## בדיקות
- רובוטים בעכבר (node tools/probe138.cjs dist/temple3d.html OUT '#hash' tools/p144-X.cjs; SHOTS=1 לתמונות): kanaf 160/320/480, tliya 220/240 · 220/280 · 120/120, bariach 120×3, neila 280/280. הרובוט איטי (headless): 2–9 דקות לרמה; להריץ אחד אחרי השני.
- 68 הכללים: docs/brainstorm/build-144/00-klalim-he.md.

## הבא
1. כלל 67: התדריך docs/brainstorm/build-144/01-brief-bikoret-he.md (עם תמונות ב־raw של build-144) ל־Gemini ול־ChatGPT בכרום של ירון, **אחרי שבנייה 146 גומרת איתו**.
2. תיקונים לפי הביקורת, ענף build-144 מחדש (LINE=new FILM=1, index.html), מסירה לירון.
3. פתוח: השלב כולו ברצף 22 עבודות לא נבדק ברובוט (רק פתיחה ומעבר לעבודה הראשונה); שתי דמויות בסגול עומדות בחצר בדרך אל העבודה הראשונה (מהעולם, לא משלב 4) לבדוק מול כלל 5.
