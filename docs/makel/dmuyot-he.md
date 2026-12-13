# מקל: בניה 168 — הדמויות והכלים של Meshy בתוך המשחק

ענף claude/project-thread-bpnj1c (על בניה 166), PR טיוטה #56. לא לדחוף build-168 ולא לפרסם /v/168 בלי לחיצה של ירון.

## מה נבנה
- tools/meshy-pack.mjs: דוחס דמות Meshy (13MB) ל־~240KB (צבע בלבד 512 WebP, חצי משולשים, מפתח כל שני, meshopt). גם כלים וחיות (52 מודלים = 2.4MB).
- assets/dmuyot/*.glb (17 דמויות, 12 תנועות), assets/kelim/*.glb (מנורה, שולחן, מזבח הזהב, כיור, כבש, פר, בן יונה, שור משא).
- src/game/dmuyot/: index.js (טעינה, תנועות, createDmut, קו אור + צל עגול), gova.js (הגובה ממקום אחד; ?dmutH=, ?dmut=0), files.js (רק main.js מייבא), hero-dmut.js (גוף השחקן עוקב אחרי השלד הישן), hero35-dmut.js, crowd-dmut.js (10 קרובים), kelim.js (כלים: kliMesh לפי פסים נמדדים; ?kelim=0).
- sanctuary.js: מנורה עגולה עם בסיס משושה (הגביעים על הנרות), מזבח הזהב עם קרנות, שולחן Meshy מתחת לקנים/סניפין/לחם של המשחק.
- kit157 lambMesh: כבש Meshy; { old: true } במעשי בדיקת מום (olah, lishkot, shelamim, barkai); { kind: 'par' } ב־act-rc-regel.
- stages.js: ווי הכלים התלויים נמשכים פנימה לגוף הצר (__DMUT_HANGX/Z).

## בדיקות
- node --test: 1680/1688 (8 הנכשלות = הבסיס של 166).
- רובוט tools/p168/: look.cjs, lab.cjs (הכהן בפעולות), heichal.cjs (כלי ההיכל ישן/חדש), perf.cjs (קריאות ציור: +3%, משולשים +2%).
- דף תמונות לביקורת: https://claude.ai/artifact/6fmUc2NtQ57wMrBma2RXYd

## כלל 67
- סבב 1: Gemini 5.5–7.5, ChatGPT 7.5–8.8. תוקן: rim + צל, שולחן משולב, ווים.
- סבב 2: נשלח 13.12 ~18:10 UTC (ChatGPT בלי תמונות: מגבלת קבצים עד 14.12 19:52).

## פתוח
- 21-tor הוא עז ולא תור (לבקש מחדש מ־Meshy); 26-makosh יצא עם ידיים.
- כבש Meshy עם סימוני מום; כלים קטנים (מחתה, מזרק וכו') לא מחוברים עדיין.
- הגובה (3.5/3.9 אמה) עדיין לא נבחר ע"י ירון; ברירת מחדל 3.9.
