1. רשימת בדיקה למשחקון אחד

התוכנית שלכם טובה לתיעוד, אבל חלשה כמדידת כיף. צילומים בשלבים קבועים לא רואים latency, תנועת מצלמה, עייפות בשליטה או תחושת „זה מגיב לי”. לכן כל בדיקה צריכה גם קריטריון מדיד, לא רק צילום.

קטגוריה	מה בודקים	עובר / נכשל מדיד
ליבת הכיף	האם הפעולה עצמה מהנה גם בלי פרסים	8/10 ילדים מבצעים שוב בלי בקשה; 3/3 בודקים מזהים את המטרה תוך 10 שניות
פידבק ו-Juice	תגובה לכל קלט, איפורמציה דו-ערוצית, עוצמה	תגובה ראשונה מתחת ל-100ms; הצלחה מייצרת לפחות 2 ערוצים (ויזואלי+סאונד); יש הבזק/חלקיקים/צליל/רעד מצלמה בעצמה מתאימה 
unpkg
‎+1

מראה ואמנות	פלייסהולדרים, מודלי 3D, קריאות בצללית	אפס פרימיטיבים חשופים או ספרייטים דו-ממדיים שמיועדים להיות תלת-ממדיים; הכלי מזוהה תוך שנייה גם ב-800×360
שליטה בנייד	גודל יעד, מרווח, אגודל, גרירה	יעד מגע לפחות 48dp, מרווח 8dp, כל הפעולה בטווח אגודל ימין; אפס צביטה חובה; פחות מ-5% נגיעות שגויות 
developers.google
‎+1

שליטה במחשב	עכבר, גלגלת, מקלדת, כפתור ימני	זום בגלגלת עובד, סיבוב/הזזה חלק, אין תלות בכפתור ימני בלי חלופה, מקלדת מכסה את כל הפעולות
מצלמה	זום החוצה, framing, reset, קליפינג	במצב „זום החוצה” כל המשימה והדמות נראים; כפתור איפוס; אין מעבר דרך קירות; no motion sickness
הבנה והדרכה	הוראה אחת, יד-רמז, טקסט	הוראה קצרה מ-8 מילים; ילד מצליח בלי הסבר אנושי; אותו רמז לא מופיע שוב אחרי הצלחה
קושי ורמות	הבדל אמיתי בין רמות	רמה 2 משנהmechanic או לחץ, לא רק מספר; פער הצלחה בין רמות לא עולה על 25%; אין קיר קושי
כישלון ותיקון	retry, אובדן התקדמות, שגיאה נראית בעולם	חזרה תוך 2 נגיעות; אובדן התקדמות מתחת ל-30 שניות; הכשל מוצג בעולם, לא בהודעת מערכת
סאונד	משוב, מיקס, השתנות	לכל פעולה משמעותית יש סאונד; יש mute; אין לופ מעייף; סאונד לא מסתיר הוראה
ביצועים	FPS, טעינה, זיכרון, חום	30fps מינימום באנדרואיד יעד, 60FPS במחשב; טעינה קרה מתחת ל-5 שניות; אין קריסה או stutter 
qawerk

נגישות	ניגודיות, גודל טקסט, צבע, פוטוסנסיטיביות	טקסט קריא, ניגודיות 4.5:1, אין מידע רק בצבע, אין הבהוב מעל 3Hz, אפשרות להאט 
gameaccessibilityguidelines

התאמה לילדים	בטיחות, פרטיות, עומס	אין קישורים חיצוניים בלי parental gate, אין צ׳אט, אין dark patterns, אין פרסומות מטעות
רצף עם העולם	פרס, כלים, חזרה	הפרס נכנס לעולם; הכלים והפיגומים יורדים בסוף; אין מעבר למסך מנותק

מה חסר בקטגוריות שלכם: שער הורים ופרטיות, מונטיזציה ופרסומות, שמירה והמשכיות, RTL ועברית, טלמטריה, אורך סשן ונקודות עצירה, replayability, כלכלה וקצב פרסים, תאימות למכשירים חלשים, מצב לא מקוון, רגרסיה בין גרסאות, ודיוק היסטורי. בדיקות אלו קריטיות במשחק ילדים מסחרי, במיוחד כשמדובר ב-241 משחקונים.

2. חלוקה לשלושה בודקים

שלושה סוכני AI עם אותו פרומפט כמעט זהים לא באמת indépendent. הם יטו לאותם ממצאים. צריך לתת להם תפקיד, ראיות ושאלות שונות.

בודק א׳ — ילד בן 9 בנייד: מסלול ראשון, הבנה בלי הסבר, טווח אגודל, נגיעות שגויות, תסכול, האם הוא רוצה לשחק שוב. בודק בעיקר את 10 השניות הראשונות ואת הכישלון.

בודק ב׳ — שחקן מחשב: עכבר, גלגלת, מקלדת, זום, מצלמה, קריאות ב-1600×900, ביצועים ויציבות. בודק אם המשחק מרגיש כמו משחק PC ולא כמו אפליקציית מובייל מוגדלת.

בודק ג׳ — מעצב משחקים/QA: קוד, איפיון, לופ, כלכלה, קושי, edge cases, טלמטריה, רצף עם העולם. בודק אם המשחקון בכלל שייך למשחק.

כולם בודקים: ליבת הכיף, פידבק, מצלמה, כישלון, התאמה לילדים, ורצף עם העולם. כדי לשמור עצמאות: כל בודק כותב לפני שהוא רואה את האחרים, מסדר המשחקונים שונה, וכל אחד מקבל סט ראיות שונה במקצת. תוסיפו „סט זהב” של 10 משחקונים עם בעיות ידועות כדי לבדוק אם הבודקים מזהים אותן.

3. מה אפשר מתיעוד ומה חייב אדם

מתמונות: פלייסהולדרים, קריאות, גודל טקסט, עומס HUD, framing, מסך סיום, הבדלי רמות, נוכחות פידבק ויזואלי.

מקוד: מיפוי קלט, זום, hitboxes, משך אנימציה, שמירה, טלמטריה, תנאי מעבר, נוסחאות קושי, קריאות רספונסיביות.

מנתונים: נטישה, זמן לפעולה ראשונה, שיעור טעויות, rage taps, מעבר בין רמות, FPS, זמני טעינה.

חייב ילד אמיתי או וידאו: תחושת latency, „feel”, תנועת מצלמה וגוער, עייפות אגודל, עוצמת סאונד, מיקרו-סטוטרים, תסכול, סקרנות, והאם בכלל כיף. מחקרי playability קובעים שבדיקת משתמשים היא אמת המידה, כי מעצב לא יכול לחזות התנהגות.
eng.auburn

הכי קל לפספס בלי משחק חי: שהמשחק מגיב „מת”, שהמצלמה גורמת לסחרחורת, שסאונד חלש, שכפתור נוח בגודל אבל לא בטווח האגודל, ושהקושי מרגיש הוגן אבל בשקט משעמם. הפיצוי: הקלטת מסך 60fps עם שכבת קלט, טלמטריה ברזולוציית אירוע, ו-5 ילדים אמיתיים לכל שכבת גיל. בלי זה, שלושה סוכנים רואים תמונות יפות ומפספסים משחק לא כיף.

4. בדיקות רוחביות

עקביות: אותו מבט מצלמה, אותו פידבק, אותו פונט, אותו צבע הצלחה, אותה שפת סאונד. ילד שמזהה „מושלם!” במשחקון אחד צריך לזהות אותו בכל האחרים.

מעברים: כניסה ויציאה מתחת ל-1 שנייה, בלי הבהוב, בלי איבוד התמצאות, שמירת מצב.

מסך הבית: כפתור המשך אחד ברור, התקדמות גלויה, בלי מבוך תפריטים.

שמירה: אחרי כל פעולה משמעותית, אחרי יציאה, אחרי קריסה, אחרי רענון. בדיקת שחזור מלאה.

זמן טעינה: קר בטלפון יעד מתחת ל-5 שניות; מעבר סצנה מתחת ל-2 שניות.

עקומת קושי: מיפוי 241 המשחקונים לפי זמן, שיעור הצלחה ומספר ניסיונות. אסור שיהיו שלושה קירות קושי ברצף או 20 משחקונים זהים.

חזרתיות: בדיקת „אותו verb, סקין אחר”. אם 60% מהמשחקונים הם אותה גרירה עם מסיך שונה, זה לא 241 משחקונים, זה 12 משחקונים ו-229 וריאציות.

כלכלה ומוטיבציה: האם הפרסים מרגישים שווים, האם יש אינפלציה, האם יש סיבה לחזור.

רגרסיה אוטומטית: smoke test לכל 241 בכל build: טעינה, כניסה, פעולה ראשונה, יציאה. זה תופס שבירות מהר יותר מ-723 ביקורות.

5. ציון וחומרה

ציון 100 למשחקון:

רכיב	משקל
ליבה וכיף	18
פידבק ו-Juice	15
מראה וקריאות	15
שליטה בנייד	10
שליטה במחשב	5
מצלמה	5
הבנה והדרכה	10
קושי ורמות	6
כישלון ותיקון	5
סאונד	3
ביצועים	3
נגישות והתאמה לילדים	3
רצף עם העולם	2

רף שחרור מסחרי: 85 ומעלה, בלי ממצא P0 או P1. משחק דגל: 90 ומעלה. מתחת ל-75: לא משחררים, חוזרים לשולחן. ציון גבוה עם ליבה משעממת הוא עדיין כישלון.

חומרה:

P0 — חוסם: קריסה, אובדן שמירה, חשיפה לפרטיות, ילד לא יכול להמשיך.

P1 — מערכתי: פלייסהולדר, שליטה שבורה, פידבק מת, מצלמה לא שמישה. מופיע ב-3+ משחקונים = מחלת מערכת, לא באג.

P2 — מהותי: קושי לא הוגן, הוראה מבלבלת, רמה 2 לא שונה.

P3 — ליטוש: סאונד חלש, אנימציה לא חלקה, טקסט קטן.

P4 — שיפור: רעיון ליופי או נוחות.

סדר התיקונים: P0 בכל המשחקים, אחר כך P1 מערכתי, אחר כך P2 שמופיע בהרבה משחקונים, ורק בסוף P3 מקומי. אל תתקנו 241 מקרים נקודתיים לפני שתיקנתם את מנוע הפידבק והמצלמה.

6. מה אולפנים אמיתיים עושים

אולפנים גדולים לא מלטשים 241 משחקונים אחד-אחד. הם בונים שכבות משותפות ומחילים אותן על כולם.

Vertical slice: קודם משחקון אחד שמייצג את כל החוויה, עד שהוא מרגיש מעולה. רק אחר כך מרחיבים.

Juice Kit מרכזי: מחלקה אחת של פידבק — hitstop, צליל, חלקיקים, רעד, אנימציית UI, haptics — שכל המשחקונים צורכים ממנה. כך „מושלם!” מרגיש אותו דבר בכל מקום.
unpkg

ארט דיירקשן וקיט מודולרי: פלטת חומרים, מודלי כלים, טיפוגרפיה, תאורה ו-LOD אחידים. פלייסהולדר אסור לעבור review.

מצלמה וקלט משותפים: rig אחד לנייד ולמחשב, זום החוצה, איפוס, החלפת קלט. לא 241 מימושים שונים.

Playtest עם ילדים 3–4 פעמים בפיתוח: Toca Boca בודקת אבות-טיפוס מנייר, אחר כך דיגיטליים, וגם זורקת אם זה לא כיף.
pocketgamer

Soft launch ומדדים: Supercell מריצה בטא/soft launch, בוחנת שימור וממשיכה או הורגת לפי נתונים, לא לפי תחושה.
corporate-rebels

Prototype → polish → safety review: נינטנדו מריצה אבות-טיפוס, בודקת תחושה, ומעבירה סקירות איכות ובטיחות לפני שחרור.
nintendo.co
‎+1

המסקנה: אל תתחילו ב-241 תיקונים. התחילו ב-12 משחקונים מייצגים, תקנו את המערכת, ואז הריצו את כל 241 דרך אותה מערכת.

7. עשרת הדברים שהכי חשוב לבדוק

האם הפעולה עצמה מהנה ב-10 השניות הראשונות, בלי פרס ובלי הסבר.

זמן תגובה ופידבק תלת-ערוצי: ויזואלי, סאונד, ולפעמים רטט. מתחת ל-100ms.

פלייסהולדרים: אם זה נראה כמו אבטיפוס אפור, הילד מרגיש שזה לא משחק.

שליטה בטווח אגודל: גודל יעד, מרווח, נגיעות שגויות, וגרירה חלקה.

זום החוצה ואיפוס מצלמה: הילד חייב לראות את כל המשימה ואת הדמות.

הוראה אחת ורמז ויזואלי: אם צריך להסביר בטקסט, ההבנה נכשלה.

כישלון שמרגיש הוגן: retry מהיר, בלי לאבד התקדמות, והטעות נראית בעולם.

הבדל אמיתי בין רמות: לא רק „עוד 10% קושי”, אלא mechanic חדש או לחץ חדש.

רצף עם העולם: הפרס, הכלי והדמות חייבים לחזור לעולם. משחקון מנותק הוא מיני-משחק, לא בניין.

חזרתיות מערכתית ובטיחות ילדים: 241 משחקונים הם יתרון רק אם הם לא אותו דבר; ובמשחק ילדים, פרטיות, פרסומות ושער הורים הם לא „נחמד שיהיה” אלא תנאי סף.

הדבר שהכי שוכחים: לבדוק אם המשחק כיף כשהוא לא מצליח. ילדים לא זוכרים את מסך הניצחון; הם זוכרים את הרגע שבו לא הבינו מה לעשות וסגרו את האפליקציה.

60 מקורות
Checklist: UX and game-feel audit for kids' mobile mini-games — touch targets, juice, latency tolerance, and cognitive load guidelines
Computer
בוא ניקח משחקון לדוגמה ונריץ עליו את הבדיקה הזו
איך בודקים בפועל את סעיף ליבת הכיף עם ילדים בגיל הרך
מהם המדדים הקריטיים ביותר מתוך הרשימה הזו לשלב ה-Alpha
איך מתקנים קיר קושי במשחקון ילדים בלי לפגוע באתגר
מקורות
unpkg
P11 · Polish & Juice Checklist
> *"Juice is the non-essential visual, audio, and haptic feedback that makes a game feel incredible."* This checklist is your polish-phase companion. Work through it systematically after your core gameplay loop is solid. ... Juice is the feedback layer between player input and game response. ... Pillar What It Does Example Visual Feedback Shows the player something happened White flash, particles, squash/stretch ... 1. Record 10 seconds of core gameplay with ALL juice disabled (no shake, no...
skillsmp
game-feel Agent Skill | rbergm/dark-matt~0x3rfeq | SkillsMP
Juice, feedback layering, screen shake/particles/sound timing, the perception-action cycle, and 'why does this feel bad?' diagnostics. Use when implemen...
developers.google
Designing engaging apps | Building for kids | Google for Developers
The best apps for kids combine elements of design to create delightful, enriching experiences that are age-appropriate and parents can feel good about.
gameaccessibilityguidelines
Basic – Game Accessibility Guidelines
Simple considerations or design decisions that apply to most game mechanics. Not every guideline will apply to your game, but those that do will benefit large numbers of gamers, and are easy to implement if thought about early enough. If you’re looking for a few quick ideas of what to get started with, the four […]
qawerk
Mobile Game Testing: Detailed QA Checklist - QAwerk
Discover time-proven mobile game testing techniques compiled into an actionable mobile game testing checklist!
eng.auburn
Using Heuristics to Evaluate the Playability of Games
... This report introduces Heuristic Evaluation for Playability (HEP), a comprehensive set of heuristics for playability, based on the literature on productivity and playtesting heuristics that were specifically tailored to evaluate video, computer, and board games. ... Table 1. Heuristics for Evaluating Playability (HEP) ... Game Play 1 Player’s fatigue is minimized by varying activities and pacing during game play. ... Usability 1 Provide immediate feedback for user actions. ... User testing...
pocketgamer
Child's play: Free-to-play is a no-no when it comes to apps for kids, says Toca Boca's Emil Ovemar
The launch of a new 'kids' section on the App Store for iOS 7 undoubtedly demonstrates the increasing importance of children's apps within the mobile development scene. But with that importance com...
corporate-rebels
Celebrate Learning From Failures (With Champagne!)
We recently held a brainstorming session at our office for the newest on-demand course for the Academy —one about the concept of Psychological Safety.…
nintendo.co
Consumers: Working to create products that can be enjoyed with peace of mind. | Sustainability | Nintendo Co., Ltd.
This page introduces a variety of initiatives for consumers’ peace of mind and satisfaction.
⠸
שדרג כדי לקבל מסגרת QA חדה לכל 241 המשחקונים
השתמש במודלים חזקים יותר כדי לבנות צ׳ק-ליסט מדיד, לחלק תפקידי בודקים, ולזהות מה אי אפשר להסיק מתמונות בלבד.
שדרגו ל-Pro




שאל שאלת המשך
חיפוש
Computer
מודל