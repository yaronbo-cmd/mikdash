# סבב 2: בדיקה חוזרת של תיאורי הדגמים אחרי התיקונים

זו גרסה 2 של תיאורי הדגמים למשחק על בית המקדש השני (כלי תמונה לתלת ממד, סגנון low-poly לילדים). תיקנו לפי ההערות שלך ושל שני כלים נוספים. בבקשה: (1) ציון 1 עד 10 לגרסה 2, (2) רק טעויות שנשארו מול המקורות או תיאורים שעדיין ייכשלו, עם נוסח מתוקן, (3) אם הציון מתחת ל-9, מה בדיוק חסר ל-9. תשובה קצרה, בעברית.

## מה ביקשתם ומה נעשה
- מכנסיים חסרים, "as in 3": כל כהן מתואר במלואו, ארבעה בגדים (רמב"ם כלי המקדש ח, א).
- כהן גדול: שמונה בגדים מלאים, אפוד עם כתפות, אבני שוהם וחשב, מצנפת רחבה, ציץ חלק.
- חפץ אחד בכל דגם: כף ובזך פוצלו; גורלות, אתרוג, לחם הפנים, בזיכים, להבה ושרטוט המגילה נעשים בקוד.
- בלי מספרים מדויקים בתיאור; בדיקה בעין אחרי ההפקה.
- מזרק בלי בסיס שטוח (פסחים ה, ה); טני כתרקב גדול וכוז כקיתון גדול (תמיד ג, ו); מגרפת דשן (תמיד ב, א); צלוחית הזהב של ניסוך המים במקום "קסוות" (סוכה ד, ט); קלפי של עץ (יומא לט ע"א).
- מקורות שהם המחשה שלנו מסומנים כך (בגדי עבודה, צורת שופר הנדבה, לבוש הלוויים).
- מזבח העולה, הכבש והפרוכת קיימים במשחק ונבנים בקוד לפי מידות, לכן אינם ברשימה.

## מה לא שינינו, ולמה
- האבנט נשאר בגובה המרפקים ולא על המותניים: רמב"ם כלי המקדש י, א "חוגר את האבנט כנגד אצילי ידיו", י, ב "לא יחגרו ביזע"; זבחים יח ע"ב.
- לבזך יש כיסוי: תמיד ה, ד "וכיסוי היה לו".
- שלוש רגליים למנורה: רמב"ם בית הבחירה ג, ב.
- המנהל והסוחר נשארים: שלב הניהול קיים במשחק. 12 הצביעות וכהן השורה נשארים: בעל המשחק ביקש מגוון פרצופים.
- המנורה תופק לפי הצורה שכבר במשחק, לשמור המשכיות.

---

# תיאורי הדגמים להפקה ב-Meshy Premium, גרסה 2 (10.12.2026)

אושר על ידי בעל המשחק 10.12.2026 17:37 UTC (רשימה ו-60 שקל חד־פעמי). רשימת האב: מסמך "רשימת הפקה לחודש Meshy". הסיעור: docs/brainstorm/dmuyot/. גרסה 2 = אחרי סבב הבדיקה של שלושת הכלים (docs/dmuyot/04-bikoret-totzaot-he.md).

**סך הכול: 75 דגמים + 12 צביעות = 2,745 נקודות מתוך 3,000. רזרבה 255.**

## כללים לכל דגם
- **סגנון משותף לדמות:** `stylized low-poly 3D game character, cute friendly face with big warm eyes, soft rounded shapes, clean flat colors, warm golden light, full body, A-pose, plain light grey background, no text, no logo`
- **סגנון משותף לכלי:** `stylized low-poly 3D game prop, clean flat colors, single object centered, plain light grey background, no text`
- **חפץ אחד בכל דגם.** שני חפצים באותו תיאור נדבקים זה לזה. מה שנלווה (אתרוג, גורלות, לחמים, להבה, שרטוט על מגילה) נעשה בקוד.
- **בלי מספרים מדויקים בתיאור** (12 אבנים, 22 גביעים). הכלי לא סופר. בודקים בעין אחרי ההפקה, ומה שלא יצא נכון מתקנים בצבע או נשאר הדגם שבקוד.
- תיאור קצר: צורה, חומר, צבע. בלי "as in 3": כל תיאור עומד בפני עצמו.
- דמות: תמונה (מלפנים, A-pose) → תלת־ממד → צבע → רשת 10,000 משולשים → שלד → תנועות. כלי: רשת 1,500 עד 3,000 משולשים, בלי שלד.
- גובה אדם במשחק 3.5 אמות (world/scale.js). קנה המידה נקבע בקוד, לא ב-Meshy.
- אין כיתוב על שום דגם. על הציץ אין כתב (כלל הפרויקט; במקור היה כתוב עליו, שמות כח, לו).
- כל כלי מקדש נבדק מול המקור שבטבלה לפני שנכנס למשחק. לא מדויק = נשאר הדגם שבקוד.
- איורי מכון המקדש: רק להשוואה בעין. לא מעלים אותם לכלי.

## מה נשאר בקוד ולא מופק ב-Meshy
מזבח העולה והכבש (נבנים לפי מידות, מידות ג, א–ג), הפרוכת (יריעה שטוחה עם ציור), המוכני של הכיור (אין תיאור צורה במקור), לחם הפנים והבזיכים שעל השולחן, האתרוג, הגורלות, הלהבות.

## א. דמות השחקן
| # | קובץ | תיאור (אנגלית, אחרי הסגנון המשותף) | מקור והערות |
|---|---|---|---|
| 1 | naar-avoda | young man about 18, beardless youthful face, dark wavy hair under a simple wrapped cloth head covering, knee-length off-white work tunic with short sleeves, dark turquoise cloth work belt tied flat at the back, leather tool pouch on the back of the belt, leather sandals, slightly broad shoulders, large hands | בגדי העבודה הם המחשה שלנו. ההיגיון: בגדי כהונה נלבשים רק בשעת העבודה במקדש (רמב"ם כלי המקדש ח, יא–יב). כהנים בנו בעצמם: אלף כהנים הוכשרו כסתתים וכנגרים (יוסף בן מתתיהו, קדמוניות טו, יא, ב). גוף +5%, כתפיים +8% |
| 2 | naara-avoda | young woman about 18, kind youthful face, long dark braid down the back, light head scarf, ankle-length off-white work dress with sleeves to the elbow, dark turquoise cloth belt tied at the back, small tool pouch, sandals | אותו שלד כמו 1; צללית משלה מאחור (צמה, בגד ארוך). המחשה |
| 3 | naar-kehuna | same young man, age 20, ordinary priest in white linen: ankle-length white tunic with long narrow sleeves, white linen breeches under it, long woven sash in white blue purple and crimson wound several times around the body at elbow height above the waist with ends hanging in front, tall white wrapped linen cap, barefoot | ארבעה בגדים: כתונת, מכנסיים, אבנט, מגבעת (רמב"ם כלי המקדש ח, א–ב). צבעי האבנט: שם ח, א. מקום החגירה "כנגד אצילי ידיו", כלומר בגובה המרפקים ולא על המותניים (שם י, א–ב; זבחים יח ע"ב). מידות האבנט: שם ח, יט. יחף |
| 4 | naara-chag | same young woman, festive ankle-length dress in soft blue with a white mantle, head scarf, long braid, sandals, empty hands | אורגת הפרוכת (כתובות קו ע"א; תוספתא שקלים ב, ו). הלבוש: המחשה |

## ב. פרצופים
- צביעה מחדש של 1–4 (12 צביעות): (ב1) blond hair, fair skin · (ב2) dark brown skin, black curly hair · (ב3) light brown or red hair, freckles.
- 5 `naar-zakan-avoda`: התיאור המלא של 1 + `short dark beard`. 6 `naar-zakan-kehuna`: התיאור המלא של 3 + `short dark beard`.

## ג. שאר הדמויות
| # | קובץ | תיאור | מקור והערות |
|---|---|---|---|
| 7 | kohen-gadol-zahav | dignified older man with grey beard, High Priest in golden garments: white linen tunic and breeches, woven sash in white blue purple and crimson, sleeveless blue robe with small golden bells and pomegranates along the hem, embroidered ephod in gold blue purple and crimson worn over the robe with two shoulder straps each holding a dark onyx stone and a woven band tied at the front, square breastplate on the chest with rows of separate colored square stones, wide white wrapped linen turban, plain blank golden plate on the forehead tied with a blue cord, no letters, barefoot | שמונה בגדים (שמות כח; רמב"ם כלי המקדש ח, ב; ט). האפוד: כתפות וחשב (שמות כח, ו–יד). 12 האבנים והפעמונים: בודקים בעין. הציץ בלי כתב |
| 8 | kohen-gadol-lavan | same older man, four plain white linen garments: white tunic, white breeches, plain white sash at elbow height, wide white wrapped turban, barefoot | בגדי לבן ביום הכיפורים (יומא ג, ו; רמב"ם כלי המקדש ח, ג) |
| 9 | kohen-memune | senior priest about 50, full dark beard with grey, calm face, ordinary priest in white linen: ankle-length white tunic, white breeches, woven sash in white blue purple and crimson at elbow height, tall white wrapped cap, barefoot | הממונה (תמיד א, ב; ג, א) |
| 10 | kohen-shura | priest about 30, short brown beard, ordinary priest in white linen: ankle-length white tunic, white breeches, woven sash in white blue purple and crimson at elbow height, tall white wrapped cap, barefoot | שותף לעבודה, לא דמות עומדת |
| 11 | levi-meshorer | Levite man about 35, beard, plain long cream robe with a simple sash, small cap, barefoot | לבוש הלוויים אינו מתואר במקורות: המחשה (ערכין ב, ג–ו; תמיד ז, ג) |
| 12 | levi-shoer | Levite gatekeeper, sturdy man with beard, plain long cream robe, sash, empty hands | המחשה (מידות א, א–ב). המפתח: כלי נפרד בקוד |
| 13 | uman-bniya | stone mason about 45, strong build, beard, short brown work tunic, leather apron, head cloth, sandals | עשרת אלפים פועלים מיומנים (יוסף בן מתתיהו, קדמוניות טו, יא, ב); המחשה |
| 14 | menahel-avoda | building overseer about 50, beard, long striped robe, head cloth, sandals | המחשה; שלב הניהול (קיים במשחק) |
| 15 | socher | merchant about 40, beard, colorful long robe and mantle, money pouch on belt, sandals | המחשה; שלב הניהול (קיים במשחק) |
| 16 | ole-regel | pilgrim man about 30, beard, tunic and mantle with corner tassels, head cloth, barefoot | ציצית (במדבר טו, לח); יחף בהר הבית (ברכות ט, ה) |
| 17 | olat-regel | pilgrim woman about 30, long dress and mantle, head veil, barefoot | כנ"ל |

## ד. בעלי חיים
18 `keves` one-year-old white lamb · 19 `par` young bull · 20 `sair` male goat · 21 `tor` turtledove · 22 `shor-masa` draft ox with wooden yoke. סגנון: `stylized low-poly 3D game animal, standing, side view`. שלד ותנועות לבעלי חיים: לבדוק ביום הראשון.

## ו. כלי בנייה (23–42)
פטיש סתתים: mason's hammer, iron head, wooden handle · מקבת עץ: wooden mallet · אזמל: iron stone chisel · מכוש: two-handed quarry pick · מסור: two-man frame saw · גרזן: felling axe · קנה מידה: long wooden measuring rod with plain notches (יחזקאל מ, ה: המחשה) · אנך: plumb line with bronze weight · חבל מדידה: coiled measuring cord with knots · מנוף: long wooden lever pole · טריז: one iron-tipped wooden wedge · סל: woven basket · כד מים: clay water jar · סולם: wooden ladder · אלונקת משא: two-pole stone carrier · גלגלת: wooden pulley block with rope · כף טייחים: plasterer's trowel · את: wooden spade with iron edge · מגילת תוכנית: rolled blank parchment scroll, no lines, no letters (השרטוט נעשה בקוד) · מטה: overseer's staff.

הערה: כלי ברזל מותרים בחציבה ובסיתות מחוץ להר; על אבני המזבח לא מניפים ברזל (מידות ג, ד).

## ז. כלי שרת ביד (43–65)
| כלי | תיאור | מקור |
|---|---|---|
| מזרק | golden basin with a wide rim and a rounded bottom, no flat base | תמיד ד, א; בלי שוליים, שלא יניחוהו ויקרש הדם (פסחים ה, ה) |
| מחתת כסף | silver fire-pan shovel with a long handle | יומא ד, ד; תמיד ה, ה |
| מחתת זהב | golden fire-pan shovel with a long handle | יומא ד, ד |
| כף | large golden ladle-shaped bowl | תמיד ה, ד |
| בזך | small golden cup with a lid | תמיד ה, ד: "וכיסוי היה לו" |
| טני | large golden vessel shaped like a big grain measure, open top | תמיד ג, ו: "דומה לתרקב גדול של זהב" |
| כוז | large golden pitcher with a handle | תמיד ג, ו: "דומה לקיתון גדול של זהב" |
| צלוחית הזהב | small golden flask | ניסוך המים: צלוחית של זהב, שלושה לוגים (סוכה ד, ט) |
| כד שמן | small clay oil jar with a seal | המחשה (נס פך השמן, שבת כא ע"ב) |
| מלקחיים | golden tongs | שמות כה, לח |
| פסכתר | large bronze pot | תמיד ה, ה |
| מגרפה | long-handled bronze ash rake | גריפת דשן המזבח (תמיד ב, א); החומר: המחשה |
| סכין | long slaughter knife with plain handle | זבחים ג; צורה: המחשה |
| קלפי | closed wooden lottery box with a plain lid | יומא ג, ט; הקלפי של עץ: יומא לט ע"א. הגורלות (של זהב, יומא ג, ט) בקוד, בלי כתב |
| חצוצרת כסף | long straight silver trumpet | במדבר י, ב; תמיד ז, ג |
| שופר | ram's horn | ראש השנה ג, ג–ד |
| כינור | small ancient lyre | ערכין ב, ג |
| נבל | ancient harp | ערכין ב, ג |
| מצלתיים | pair of bronze cymbals | ערכין ב, ה; תמיד ז, ג |
| חליל | reed flute | ערכין ב, ג; ביכורים ג, ג |
| אבוקה | unlit wooden torch | סוכה ה, ד. הלהבה בקוד |
| לולב | single bound palm branch with myrtle and willow twigs tied together | סוכה ג, ד. האתרוג בקוד |
| סל ביכורים | wicker basket filled with figs, grapes and pomegranates | ביכורים ג, ח |

## ח. כלי מקדש גדולים ומתקנים (66–75)
| כלי | תיאור | מקור לבדיקה |
|---|---|---|
| מנורה | tall golden seven-branched lampstand, six branches rising from a central shaft to one equal height, decorated with cups knobs and flowers, base with three legs | שמות כה, לא–מ; מנחות כח ע"ב (גובה 18 טפחים); שלוש רגליים: רמב"ם בית הבחירה ג, ב. צורת הקנים (ישרים או מעוגלים): לפי הדגם שכבר במשחק, לשמור המשכיות |
| שולחן לחם הפנים | golden table with four legs and a decorated raised frame around the top, empty | שמות כה, כג–ל. הלחמים והבזיכים בקוד (מנחות יא, ה) |
| מזבח הזהב | small square golden altar, one cubit wide, one cubit deep, two cubits high, four small horns on the corners, decorated rim | שמות ל, א–ג |
| כיור וכנו | one bronze water basin joined to its bronze stand as a single object, with spouts around it | שמות ל, יח; 12 דדים (יומא ג, י): בודקים בעין |
| שולחן שיש | white marble table | שקלים ו, ד; תמיד ג, ה |
| דוכן | stone platform with three steps | מידות ב, ו |
| נול | large upright wooden loom with threads in blue, purple, crimson and white | שקלים ח, ה. היריעה הנארגת בקוד |
| מנוף עץ גדול | large wooden crane with treadwheel, ropes and pulley | המחשה; שלב הבנייה |
| עגלת משא | heavy wooden ox cart for stone blocks | המחשה |
| שופר נדבה | bronze horn-shaped donation chest, narrow at the top and wide at the base | 13 שופרות (שקלים ו, ה). הצורה לפי המפרשים (ברטנורא שם); החומר: המחשה |

## תנועות
רשימת התנועות במסמך האב, סעיף ה. בוחרים מספריית Meshy; ארבע נבנות בעצמנו: נשיאת כפיים, קידוש ידיים ורגליים, סמיכה, אריגה.
