# מקל: בנייה 153 (אולם המשחקים, גל 4)
3.12.2026. ענף `claude/project-thread-af1r90` (PR #35, טיוטה). אפיון: `docs/specs/mischakei-beinayim-gal-4-he.md` v3 + §11 (שינויים בבנייה).

## מה נבנה
- **ארבע בנדבך** `src/game/ulam/arba/`: 60 תחנות (אי־זוגי משחק, זוגי חידה), בוסים 11/23/35/47/59, שליפה מ־25, בנאי 10 דרגות (negamax + bitboard), 30 חידות שנבדקו בפותר נפרד (`tools/p153-arba-solve.mjs`), חידות חופשיות, דו־קרב. בדיקות `test/u153-arba.test.mjs` (20). כיול `docs/brainstorm/build-153/arba-calib.md`.
- **מרוץ המעלות** `src/game/ulam/maalot/`: סימולציה דטרמיניסטית 1/60, 30 שלבים ב־5 פרקים, 3 טיפוסי יריבים, אמצעי מעבר, המעלות האמיתיות 12/15/12. בדיקות `test/u153-maalot.test.mjs` (26). כיול `docs/brainstorm/build-153/maalot-calib.md`: **רצועת המושלם עומדת רק ב־4/30** (סיבה ותיקון מוצע: §11.3.6).
- **ספר המקדש** `src/game/ulam/sefer/`: 4 עמודים, 35 קלפים, 3 סוגי עמודים, אתגר העמוד, קלף פרא מדרך הכתרים. בדיקות `test/u153-sefer.test.mjs` (14).
- **שילוב:** `ulam/model.js`, `hall.js`, `index.js` (קלפי הספר אחרי כל תוצאה, נקודה אדומה, שמירת `G.ulam.arba`), `daily/tasks.js` (SWITCH4 = 4.12.2026, G11, POOL אחרי `tools/p153-daily-check.mjs`), `base141/catalog.js` (+12). בדיקות `test/u153-core.test.mjs` (16); כל בדיקות 142/143/148/153/b141: 335/335.
- **רובוט שילוב** `tools/p153-integ.cjs` (בונה מ־dist): 25/25 בשני הגדלים; צילומים `docs/brainstorm/build-153/screens/`, סיכום `integ.md`.

## מה נשאר
1. פרסום `/v/153/` (מחכה לאישור ירון לענף build-153).
2. ביקורת כלל 67 ב־ChatGPT וב־Gemini (Browser 1), תיקונים, ומסירה עם קישורים `#ulam`, `#arba`, `#maalot`, `#sefer`.
3. הערות הטלפון של ירון; כיול המושלם במרוץ אחרי שישחק.
