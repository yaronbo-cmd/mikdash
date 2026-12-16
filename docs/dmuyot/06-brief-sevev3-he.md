# סבב 3: גרסה 2.2 של תיאורי הדגמים, לאישור סופי

זו גרסה 2.2 של תיאורי הדגמים למשחק על בית המקדש השני (כלי תמונה לתלת ממד, low-poly לילדים). תוקנה לפי ההערות של שלושה כלים. בבקשה תשובה קצרה בעברית: (1) ציון 1 עד 10, (2) רק טעות שנשארה מול מקור או תיאור שעדיין ייכשל, עם נוסח מתוקן, (3) האם הרשימה מאושרת להפקה. אם הציון מתחת ל-9, מה בדיוק חסר ל-9.

## מה תוקן מאז הגרסה הקודמת
- מגבעת הכהן ההדיוט: כובע צמוד ומעוגל, "כמין כובע" (רמב"ם כלי המקדש ח, ב). מכנסיים עד הברך.
- כהן גדול: מעיל בלי בית יד עד הקרסול (שם ט, ג), פעמונים ורימונים לסירוגין, אבני שוהם במשבצות זהב, ציץ חלק.
- הכף אינה מצקת: כלי עמוק כתרקב גדול (תמיד ה, ד). הבזך בנפרד עם כיסוי.
- נוסף ספל ניסוך של כסף (סוכה ד, ט) לצד צלוחית הזהב. פסכתר עם שתי שרשרות (תמיד ה, ה).
- שופר של יעל פשוט, פיו מצופה זהב (ראש השנה ג, ג).
- מטה הממונה נמחק: אין נכנסים להר הבית במקל (ברכות ט, ה). כף הטייחים מעץ (מידות ג, ד).
- ציצית על ארבע כנפות. פר במקום פר צעיר. בן יונה: אותו דגם בצביעה אחרת.
- תיאורים חיוביים בלי מילות שלילה; בלי מספרי אמות; דיסק מצלתיים אחד (משוכפל בקוד); עול, אתרוג, גורלות, לחמים, להבה בקוד.
- אור ניטרלי במקום אור זהוב. אותן פנים: תמונות המקור של 3, 5, 6 נעשות בעריכת תמונת 1.
- כל צורה או חומר שאינם במקור מסומנים "המחשה" (נול, דוכן, מנוף, כינור, נבל, מגרפה, סכין, לבוש הלוויים והפועלים).

## נשאר כפי שהוא, עם מקור
- אבנט בגובה המרפקים (רמב"ם כלי המקדש י, א–ב). שלוש רגליים למנורה (רמב"ם בית הבחירה ג, ב). קלפי של עץ (יומא לט ע"א). כיסוי לבזך (תמיד ה, ד).
- הציץ ושופר הנדבה בלי כתב: כלל הפרויקט, סטייה מכוונת ומסומנת.
- המנוף הגדול, המנהל והסוחר נשארים: משמשים במשחק ומסומנים כהמחשה.

---

# תיאורי הדגמים להפקה ב-Meshy Premium, גרסה 2.2 (10.12.2026)

אושר על ידי בעל המשחק 10.12.2026 17:37 UTC (רשימה ו-60 שקל חד־פעמי). רשימת האב: מסמך "רשימת הפקה לחודש Meshy". הסיעור: docs/brainstorm/dmuyot/. גרסה 2 = אחרי סבב הבדיקה של שלושת הכלים (docs/dmuyot/04-bikoret-totzaot-he.md).

**סך הכול: 75 דגמים + 12 צביעות = 2,745 נקודות מתוך 3,000. רזרבה 255.**

**אותן פנים בכל הלבושים:** תמונות המקור של 3, 5 ו-6 נעשות בעריכה של תמונת המקור של 1 (אותן פנים, בגד או זקן אחר), ולא בהגרלה חדשה. כך גם 4 מתוך 2, ו-8 מתוך 7.

## כללים לכל דגם
- **סגנון משותף לדמות:** `stylized low-poly 3D game character, cute friendly face with big warm eyes, soft rounded shapes, clean flat colors, neutral soft studio lighting, natural garment colors, full body, A-pose, plain light grey background, no text, no logo`
- **סגנון משותף לכלי:** `stylized low-poly 3D game prop, clean flat colors, single object centered, plain light grey background, no text`
- **חפץ אחד בכל דגם.** שני חפצים באותו תיאור נדבקים זה לזה. מה שנלווה (אתרוג, גורלות, לחמים, להבה, שרטוט על מגילה) נעשה בקוד.
- **בלי מספרים מדויקים בתיאור** (12 אבנים, 22 גביעים). הכלי לא סופר. בודקים בעין אחרי ההפקה, ומה שלא יצא נכון מתקנים בצבע או נשאר הדגם שבקוד.
- תיאור קצר וחיובי: צורה, חומר, צבע. בלי מילות שלילה (no, not), כי הכלי מתבלבל מהן. בלי "as in 3": כל תיאור עומד בפני עצמו.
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
| 3 | naar-kehuna | same young man, age 20, ordinary priest in white linen: ankle-length white tunic with long narrow sleeves, knee-length white linen breeches under it, long woven sash in white blue purple and crimson wound several times around the body at elbow height above the waist with ends hanging in front, white linen cap wound close to the head with a rounded crown, barefoot | ארבעה בגדים: כתונת, מכנסיים, אבנט, מגבעת (רמב"ם כלי המקדש ח, א–ב). המגבעת "כמין כובע" ולא מצנפת גבוהה (שם ח, ב). צבעי האבנט: שם ח, א. מקום החגירה "כנגד אצילי ידיו", כלומר בגובה המרפקים ולא על המותניים (שם י, א–ב; זבחים יח ע"ב). מידות האבנט: שם ח, יט. יחף |
| 4 | naara-chag | same young woman, festive ankle-length dress in soft blue with a white mantle, head scarf, long braid, sandals, empty hands | אורגת הפרוכת (כתובות קו ע"א; תוספתא שקלים ב, ו). הלבוש: המחשה |

## ב. פרצופים
- צביעה מחדש של 1–4 (12 צביעות): (ב1) blond hair, fair skin · (ב2) dark brown skin, black curly hair · (ב3) light brown or red hair, freckles.
- 5 `naar-zakan-avoda`: התיאור המלא של 1 + `short dark beard`. 6 `naar-zakan-kehuna`: התיאור המלא של 3 + `short dark beard`.

## ג. שאר הדמויות
| # | קובץ | תיאור | מקור והערות |
|---|---|---|---|
| 7 | kohen-gadol-zahav | dignified older man with grey beard, High Priest in golden garments: white linen tunic and knee-length breeches, woven sash in white blue purple and crimson at elbow height, long blue robe without sleeves reaching to the ankles, alternating small golden bells and small colored pomegranates along the hem, embroidered ephod in gold blue purple and crimson worn over the robe with two shoulder straps each holding a shoham stone in a gold setting and a woven band tied at the front, square breastplate on the chest with rows of separate colored square stones, wide white wrapped linen turban, smooth blank golden plate on the forehead tied with a blue cord, barefoot | שמונה בגדים (שמות כח; רמב"ם כלי המקדש ח, ב; ט). המעיל בלי בית יד (שם ט, ג). האפוד: כתפות וחשב (שמות כח, ו–יד). 12 האבנים והפעמונים: בודקים בעין. הציץ בלי כתב |
| 8 | kohen-gadol-lavan | same older man, four plain white linen garments: white tunic, white breeches, plain white sash at elbow height, wide white wrapped turban, barefoot | בגדי לבן ביום הכיפורים (יומא ג, ו; רמב"ם כלי המקדש ח, ג) |
| 9 | kohen-memune | senior priest about 50, full dark beard with grey, calm face, ordinary priest in white linen: ankle-length white tunic, white breeches, woven sash in white blue purple and crimson at elbow height, white linen cap wound close to the head with a rounded crown, barefoot | הממונה (תמיד א, ב; ג, א) |
| 10 | kohen-shura | priest about 30, short brown beard, ordinary priest in white linen: ankle-length white tunic, white breeches, woven sash in white blue purple and crimson at elbow height, white linen cap wound close to the head with a rounded crown, barefoot | שותף לעבודה, לא דמות עומדת |
| 11 | levi-meshorer | Levite man about 35, beard, plain long cream robe with a simple sash, small cap, barefoot | לבוש הלוויים אינו מתואר במקורות: המחשה (ערכין ב, ג–ו; תמיד ז, ג) |
| 12 | levi-shoer | Levite gatekeeper, sturdy man with beard, plain long cream robe, sash, empty hands | המחשה (מידות א, א–ב). המפתח: כלי נפרד בקוד. בלי מקל: אין נכנסים להר הבית במקל (ברכות ט, ה) |
| 13 | uman-bniya | stone mason about 45, strong build, beard, short brown work tunic, leather apron, head cloth, sandals | עשרת אלפים פועלים מיומנים (יוסף בן מתתיהו, קדמוניות טו, יא, ב); המחשה |
| 14 | menahel-avoda | building overseer about 50, beard, long striped robe, head cloth, sandals | המחשה; שלב הניהול (קיים במשחק) |
| 15 | socher | merchant about 40, beard, colorful long robe and mantle, money pouch on belt, sandals | המחשה; שלב הניהול (קיים במשחק) |
| 16 | ole-regel | pilgrim man about 30, beard, simple tunic and a four-cornered outer mantle with a tassel on each of its four corners, head cloth, barefoot | ציצית (במדבר טו, לח); יחף בהר הבית (ברכות ט, ה) |
| 17 | olat-regel | pilgrim woman about 30, long dress and mantle, head veil, barefoot | כנ"ל |

## ד. בעלי חיים
18 `keves` one-year-old male lamb, white wool · 19 `par` strong bull · 20 `sair` male goat · 21 `tor` turtledove (בן יונה: אותו דגם בצביעה אחרת) · 22 `shor-masa` strong draft ox (העול בקוד). סגנון: `stylized low-poly 3D game animal, standing, side view`. שלד ותנועות לבעלי חיים: לבדוק ביום הראשון.

## ו. כלי בנייה (23–41)
פטיש סתתים: mason's hammer, iron head, wooden handle · מקבת עץ: solid wooden mallet (המחשה) · אזמל: iron stone chisel · מכוש: two-handed quarry pick · מסור: two-man frame saw · גרזן: felling axe · קנה מידה: long wooden measuring rod with plain notches (יחזקאל מ, ה: המחשה) · אנך: plumb line with bronze weight · חבל מדידה: coiled measuring cord with knots · מנוף: long wooden lever pole · טריז: one iron-tipped wooden wedge · סל: woven basket · כד מים: clay water jar · סולם: wooden ladder · אלונקת משא: two-pole stone carrier · גלגלת: wooden pulley block with rope · כף טייחים: wooden plastering float with a flat wooden blade (עץ ולא ברזל, שיתאים גם למזבח: מידות ג, ד) · את: wooden spade with iron edge · מגילת תוכנית: rolled blank parchment scroll (השרטוט נעשה בקוד).

הערה: כלי ברזל מותרים בחציבה ובסיתות מחוץ להר; על אבני המזבח לא מניפים ברזל (מידות ג, ד).

## ז. כלי שרת ביד (42–65)
| כלי | תיאור | מקור |
|---|---|---|
| מזרק | golden basin with a wide rim and a rounded underside | תמיד ד, א; בלי שוליים, שלא יניחוהו ויקרש הדם (פסחים ה, ה) |
| מחתת כסף | silver fire-pan shovel with a long handle | יומא ד, ד; תמיד ה, ה |
| מחתת זהב | golden fire-pan shovel with a long handle | יומא ד, ד |
| כף | large deep golden vessel shaped like a big grain measure with a wide open top | תמיד ה, ד: "דומה לתרקב גדול של זהב, מחזיק שלושת קבים". לא מצקת |
| בזך | small golden bowl with a fitted lid | תמיד ה, ד: "וכיסוי היה לו". יושב בתוך הכף, ההרכבה בקוד |
| טני | large golden vessel shaped like a big grain measure, open top | תמיד ג, ו: "דומה לתרקב גדול של זהב" |
| כוז | large golden pitcher with a handle | תמיד ג, ו: "דומה לקיתון גדול של זהב" |
| צלוחית הזהב | small golden flask with a rounded body and a narrow neck | ניסוך המים: צלוחית של זהב, שלושה לוגים (סוכה ד, ט) |
| ספל ניסוך | shallow silver bowl with a small spout at the bottom | שני ספלים של כסף, מנוקבים (סוכה ד, ט). דגם אחד, משוכפל בקוד |
| כד שמן | small clay oil jar with a seal | המחשה (נס פך השמן, שבת כא ע"ב) |
| מלקחיים | golden tongs | שמות כה, לח |
| פסכתר | very large plain metal vessel with two long chains | תמיד ה, ה: כלי גדול מחזיק לתך, ושתי שרשרות היו בו. סוג המתכת: המחשה |
| מגרפה | long-handled metal ash rake with a broad head | גריפת דשן המזבח (תמיד ב, א); הצורה והחומר: המחשה |
| סכין | straight slaughter knife with plain handle | זבחים ג; צורה: המחשה |
| קלפי | closed wooden lottery box with a plain lid | יומא ג, ט; הקלפי של עץ: יומא לט ע"א. הגורלות (של זהב, יומא ג, ט) בקוד, בלי כתב |
| חצוצרת כסף | long straight silver trumpet | במדבר י, ב; תמיד ז, ג |
| שופר | straight ibex horn with a gold-covered mouthpiece | ראש השנה ג, ג: "של יעל פשוט ופיו מצופה זהב" |
| כינור | small ancient lyre | ערכין ב, ג; הצורה: המחשה |
| נבל | ancient harp, larger than the lyre | ערכין ב, ג; הצורה: המחשה |
| מצלתיים | one round bronze cymbal disc with a center handle | ערכין ב, ה; תמיד ז, ג. הדגם משוכפל בקוד לזוג |
| חליל | reed flute | ערכין ב, ג; ביכורים ג, ג |
| אבוקה | unlit wooden torch | סוכה ה, ד. הלהבה בקוד |
| לולב | one tall closed palm frond with short leafy twigs bound at its base | סוכה ג, ד. האתרוג בקוד |
| סל ביכורים | woven basket of peeled willow twigs filled with stylized fruit | סל נצרים של ערבה קלופה (ביכורים ג, ח); הפירות משבעת המינים (ביכורים א, ג) |

## ח. כלי מקדש גדולים ומתקנים (66–75)
| כלי | תיאור | מקור לבדיקה |
|---|---|---|
| מנורה | tall golden seven-branched lampstand, six branches rising from a central shaft to one equal height, decorated with cups knobs and flowers, base with three legs | שמות כה, לא–מ; מנחות כח ע"ב (גובה 18 טפחים); שלוש רגליים: רמב"ם בית הבחירה ג, ב. צורת הקנים (ישרים או מעוגלים): לפי הדגם שכבר במשחק, לשמור המשכיות |
| שולחן לחם הפנים | golden table with four legs, a decorated raised frame and a bare top | שמות כה, כג–ל: עץ שיטים מצופה זהב, לכן נראה זהב. הלחמים והבזיכים בקוד (מנחות יא, ה) |
| מזבח הזהב | small square golden altar, clearly taller than wide, four small horns on the corners, decorated rim | שמות ל, א–ג: עץ שיטים מצופה זהב; אמה על אמה, גובה אמתיים. המידה נקבעת בקוד |
| כיור וכנו | one bronze water basin joined to its bronze stand as a single object, with spouts around it | שמות ל, יח; 12 דדים (יומא ג, י): בודקים בעין |
| שולחן שיש | white marble table | שולחן השיש שבמערב הכבש, שעליו נותנים את האיברים (שקלים ו, ד) |
| דוכן | stone platform with three steps | שלוש מעלות (מידות ב, ו); החומר: המחשה |
| נול | large upright wooden loom with threads in blue, purple, crimson and white | שקלים ח, ה. צורת הנול: המחשה. היריעה הנארגת בקוד |
| מנוף עץ גדול | large wooden crane with treadwheel, ropes and pulley | המחשה לפי טכניקת הבנייה של התקופה, אינו מתואר במקורות המקדש |
| עגלת משא | heavy wooden wagon with sturdy wheels | עגלות להובלת האבנים (יוסף בן מתתיהו, קדמוניות טו, יא, ב) |
| שופר נדבה | upright metal donation chest shaped like a hollow horn, narrow opening at the top, wide base | 13 שופרות (שקלים ו, ה). הצורה לפי המפרשים (ברטנורא שם); החומר: המחשה |

## תנועות
רשימת התנועות במסמך האב, סעיף ה. בוחרים מספריית Meshy; ארבע נבנות בעצמנו: נשיאת כפיים, קידוש ידיים ורגליים, סמיכה, אריגה.
