# ביקורת בנייה 153: הגל הרביעי של אולם המשחקים (משחקיות ופאן)

זו הבנייה של האפיון שאישרתם (ChatGPT 9.3/9.2/9.0, Gemini 9.3/9.2/9.1). עכשיו מבקשים ביקורת על **מה שנבנה בפועל**, בדגש על משחקיות ופאן לילד בטלפון לרוחב, לפני שזה מגיע לבעל המשחק. בבקשה: ציון 1–10 לכל אחד מארבעת החלקים (האולם ואתגר היום, ארבע בנדבך, מרוץ המעלות, ספר המקדש), ולכל חלק שמתחת ל־9 עד שלושה תיקונים קונקרטיים, מסודרים לפי פאן לכל שעת עבודה. בלי משחקים חדשים ובלי שינוי כללי הניקוד שאושרו. בסוף שורה בנוסח הזה בדיוק: "עובר לבעל המשחק: כן" או "עובר לבעל המשחק: לא".

הדף החי (אם יש לך גלישה): https://yaronbo-cmd.github.io/mikdash/v/153/#stage=1#ulam , וישירות: #arba , #maalot , #sefer .

תמונות (640×360, המסך הקטן ביותר שאנחנו תומכים בו):
- האולם: https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-01-hall.png · https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-03-catalog.png · https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-13-hall-sefer-dot.png
- ארבע בנדבך: https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-15-arba-screen.png · https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-16-arba-puzzle.png · https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-17-arba-win.png · https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-19-arba-chain.png
- מרוץ המעלות: https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-21-maalot-screen.png · https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-22-maalot-play.png · https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-23-maalot-finale.png
- ספר המקדש: https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-26-sefer-screen.png · https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-27-sefer-challenge.png · https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-28-sefer-answering.png · https://raw.githubusercontent.com/yaronbo-cmd/mikdash/claude/project-thread-af1r90/docs/brainstorm/build-153/screens/640x360-29-sefer-result.png

## 1. האולם ואתגר היום
13 כרטיסים. ארבע בנדבך נפתח ב־700 כתרים ומרוץ המעלות ב־800 (הפרס בשורה נשאר, ונוספת התווית "ולפתיחת…"); ספר המקדש פתוח מההתחלה. בכרטיס הספר: "הספר: X%" ומספר הקלפים שמחכים להצבה, עם נקודה אדומה. אחרי כל תוצאה בכל משחק נבדק אם הגיע קלף חדש לספר (שיא, דרגה, שלב בנייה), והוא מופיע בשרשרת הפרסים. "קלף אוסף" בדרך הכתרים = קלף פרא בספר. אתגר היום עובר ל־11 משחקים מ־4.12 (מחזור 55 יום, הארכיון לא משתנה). 30 המשימות של שני המשחקים החדשים נבדקו מול הבוטים, ו־19 הוחלפו כדי להיכנס לרצועות.

## 2. ארבע בנדבך (ארבע בשורה, PopOut, חידות)
מסע של 60 תחנות: משחק מול "הבנאי" וחידה לסירוגין. בוס (הטוב משלושה) בתחנות 11/23/35/47/59. שליפה (PopOut) מתחנה 25 עם כרטיס "חוק חדש". הבנאי: 10 דרגות אסטרטגיה (negamax עם לוח ביטים, בלי מזל), דרגה 10 = חיפוש 12 מהלכים. 30 חידות בארבעה סוגים, כל אחת נבדקה בפותר נפרד שהפתרון יחיד וכפוי. רמז מסמן עמודה (3 רמזים). מספר יעד לכל תחנה מוצג מראש. הפסד = כרטיס "עוד פעם" גדול. חידות חופשיות ודו־קרב על טלפון אחד (בלי נקודות).
מה נמדד: 26 מ־30 תחנות המשחק ברצועות. תחנות 1–5 בדרגה 3 ו־7, 9 בדרגה 4 (דרגות נמוכות יותר הפסידו תמיד או היו זהות). בוסים של שליפה 47, 59 קצת קשים: 36% ו־43%.

## 3. מרוץ המעלות (Bridge Race)
מבט 3/4 מלמעלה, ג'ויסטיק צף ביד אחת. אוספים אבנים בצבע שלך (ערמה מתנדנדת על הגב, עד 20), ובונים מעלות; מי שנושא יותר מפיל עד 2 אבנים, ואז 2 שניות הילה. החלפת מעלה של יריב (רק מעלות שהוא עוד לא עבר). סולם, גשרון, שער קיצור, רצפת האצה, תיבה משתלשלת, עגלה על נתיב מקווקו. 3 טיפוסי יריבים (אוסף, קצר, שומר) עם צבע, צורה וסמל. 30 שלבים ב־5 פרקים. הקומה האחרונה = מעלות אמיתיות 12/15/12 עם מקור. שער נפתח, צליל מיתר קצר, מסך מלא על מושלם.
מה נמדד ומה שונה: מעלות רגילות 14–18 כדי שהשלב יימשך קרוב ל־1–2 דקות. "רגיל" ברצועה ב־21/30. **"מושלם" (5 מעלות לפני השני) קל מדי לשחקן טוב: ברצועה רק ב־4/30.** 15/30 שלבים באורך 60–120 שניות (הראשונים קצרים).

## 4. ספר המקדש (אלבום Monopoly GO, Pokédex, המוזיאון של Animal Crossing)
4 עמודים, 35 קלפים, בלי הגרלה ובלי כפולים. כל קלף מהישג ידוע מראש (כתוב על הצללית), לקלף קשה שתי דרכים. שלושה סוגי עמוד: מפה (שלושה עיגולים זוהרים ורמז מהמקור, טעות לא עולה כלום), תצוגה (ארון לכל פריט, סיבוב דו־ממדי), ממונים (גוררים כל ממונה לתפקידו, משנה שקלים ה, א). עמוד שלם = טקס ופעולה קטנה; ואז "אתגר העמוד": 9 הקלפים יוצאים ומחזירים אותם בסדר קבוע; 0 טעויות = מושלם ומסגרת זהב, עד 2 = טוב.
מה שונה: אין עדיין מציג תלת־ממד; עמוד השערים הוא מפה סכמטית מסומנת "המחשה".

## מה לא נבדק
מגע אמיתי בטלפון (רק רובוט, 25/25 בדיקות בשני גדלי מסך), ותחושת הקושי בידיים של ילד.
