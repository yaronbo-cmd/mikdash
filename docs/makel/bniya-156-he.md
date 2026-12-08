# מקל: בנייה 156 (שלב ג, ניהול הבנייה, גל 4: הגל האחרון בלי שרת)

## איפה
- ענף `claude/project-thread-b101bu` (= בנייה 155 + גל 4). PR טיוטה #41 (מכוון לענף של 155, לא למזג).
- **build-156 עוד לא נדחף**: דחיפה לענף `build-*` מתפרסמת לבד בהרצה השעתית, ולכן מחכים ללחיצה של ירון על כרטיס.
- דף בדיקה: `#stage=6#w156-open#norest155`. האשים: `#boq156` `#yafo156` `#sea156` `#rope156` `#lime156` `#need156=<k>:<sid|chevel>`.

## מה נבנה
- קוד `src/game/nihul156/`: `model.js` (טהור, G.n156), `index.js` (ממשק, עוטף את השער של 155 שעוטף את של 154), `yafo-game.js`, `rope-game.js`.
- נגיעות מגודרות `b156`: `nihul155/index.js` (הרחבות E.view/sup/mats/dot/click/title/backTo/add), `minigames/index.js`, `main.js`.
- הערת הגל: `docs/specs/nihul-gal-4-he.md` (סעיף 8 = מה נשאר ודורש שרת).
- בדיקות: `test/b156-model.test.mjs` (11), יחד עם 154+155: 29 עוברות. רובוטים `tools/p156-wave4.cjs`, `tools/p156-rec.cjs`.
- "באג" החוזה החוזר בדפדפן היה רק איטיות של דפדפן בלי מסך: בדיקה עם המתנה הראתה שהלולאה מסמנת אותו.

## כלל 67
- סבב 1: Gemini 8.5/7.5/8.5/8.0, ChatGPT 8.7/8.1/8.4/8.8, לא עבר. קבצים `docs/brainstorm/build-156/01–02`.
- תיקונים (קומיט 2c87621): ראו `03-sevev-2-tikunim-he.md`.
- סבב 2 (6.12): **עבר בשניהם.** ChatGPT 9.3/9.2/9.2/9.4 (חלק 3 עלה מ-8.8 אחרי תיקון החצר, dff09d3), Gemini 9.0/9.0/9.2/9.0. קובץ `04-sevev-2-tshuvot-he.md`.
- `index.html` בשורש = הבנייה (`LINE=new FILM=1 node build.mjs && cp dist/temple3d.html index.html`).

## הלאה
2. כרטיס לירון: לפרסם את /v/156 (`git push origin HEAD:refs/heads/build-156` + workflow pages.yml על main).
3. אחרי 156: לפי ירון (5.12) עוברים לשלב ב. השרת והקניות רק בסוף, עם רשימת הקניות.
