# מקל: אפיון תוכן סבב 2 (קבוצות 4, 5, 7, 11)

**מצב (2.12.2026):** אושר בסיעור ואושר על ידי ירון (05:51 UTC). לא קוד.

## מה יש
- אפיון: docs/specs/tochen-sevev-2-he.md (גרסה 3).
- נתונים: docs/specs/tochen-sevev-2/tochen-sevev-2.json · טבלאות: tavlaot.md · מקורות: mekorot.json (154 קטעים, Sefaria-Export).
- 174 פריטים, 231 שאלות. כל רמה: 9–13 פריטים, 11–19 שאלות, 2 סוגי ידע לפחות.
- בנייה ובדיקה: `cd docs/specs/tochen-sevev-2 && python3 build.py` (עם `--snapshot <תיקיית ספריא>` כשמוסיפים מקור).
- סיעור: docs/brainstorm/tochen-sevev-2/ (תדריכים 01a/01b, 04a/04b; תשובות 05).

## ציונים סופיים
ChatGPT ‏9.4 / 9.3 / 9.4 / 9.5, Gemini ‏9.1 / 9.2 / 9.2 / 9.1 (קבוצות 4, 5, 7, 11). כולם ״מאשר: כן״.

## מה הלאה
1. אישור ירון.
2. סבב 3 של התוכן: קבוצה 3 (באותה שיטה: מקורות מספריא, build.py, סיעור 9–9.5).
3. המשחקים עצמם לפי אפיון בית המדרש (docs/specs/beit-midrash-he.md).

## טיפים טכניים לסיעור
- להעביר טקסט ארוך לצ'אט בלי לוח העתקה: לפתוח את הקובץ הגולמי באותו טאב, `window.name=document.body.innerText`, לחזור לצ'אט, ו־`execCommand('insertText',false,window.name)`. הלוח לא עובד כשהחלון של Chrome לא בפוקוס.
- Gemini: עד ~32K תווים בהודעה. ChatGPT: עד ~20K.
