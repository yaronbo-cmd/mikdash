# ה3 בודק הגיל לקרבן. (1) מיון לפי ימים בלוח המשחק (30 יום לחודש, מודל משחקי). (2) וריאנט "שעות מונין לקדשים":
# שיבוץ כבשים לתור ההקרבה כך שכל כבש עדיין בן שנה בשעת הזריקה (רמב"ם מעשה הקרבנות א, יג). חיפוש מלא על כל הסדרים.
import itertools
def day(d,m,y): return (y-1)*360+(m-1)*30+d
def kind(age): return 'כבש' if age<=360 else ('פלגס' if age<=390 else 'איל')
TODAY=day(1,7,3)
REF=[(1,7,2),(30,6,2),(1,6,2),(30,5,2),(15,3,3),(1,7,1),(20,1,2),(10,8,2),(5,6,2),(25,12,1)]
ages=[TODAY-day(*b) for b in REF]
print('ייחוס:',[(a,kind(a)) for a in ages])
assert ages==[360,361,390,391,106,720,521,321,386,546]
print('משחק ריק: 0 בהמות במכלאות (נכשל); מיון אקראי: סיכוי 1 ל־3 בחזקת 10 ל־★★★')
# וריאנט שעות: (ימים מאז הלידה, שעת הלידה ביום 1–12). כבש כשר בתור h אם בשעת הזריקה (סוף השעה) עוד לא מלאה לו שנה:
# ימים < 360, או ימים = 360 והזריקה (h+1) ≤ שעת הלידה.
LAMBS={'א':(360,4),'ב':(360,10),'ג':(360,6),'ד':(200,7),'ה':(360,2),'ו':(359,1)}
SLOTS=[2,4,6,8]            # שעת השחיטה של כל תור; הזריקה בסוף אותה שעה (h+1)
def ok(l,h):
    d,bh=LAMBS[l]; return d<360 or (d==360 and h+1<=bh)
border=[l for l,(d,bh) in LAMBS.items() if d==360]
best=0; sols=[]
for perm in itertools.permutations(LAMBS,len(SLOTS)):
    if all(ok(l,h) for l,h in zip(perm,SLOTS)):
        n=len([l for l in perm if l in border])
        if n>best: best=n; sols=[perm]
        elif n==best: sols.append(perm)
print('וריאנט שעות: כבשי גבול (יום 360):',border,'| המרב שאפשר להקריב מהם היום:',best,'| סדרים שמשיגים זאת:',len(sols),sols[:4])
print('כבש שכבר עבר את שעתו בכל תור:',[l for l in LAMBS if not any(ok(l,h) for h in SLOTS)])
naive=tuple(sorted(LAMBS)[:4])
print('סדר "לפי הא־ב" (משחק בלי מחשבה):',naive,'כשר?',[ok(l,h) for l,h in zip(naive,SLOTS)])
assert best==3 and len(sols)==4 and all(p[0]=='א' and p[1]=='ג' for p in sols)
assert [l for l in LAMBS if not any(ok(l,h) for h in SLOTS)]==['ה']
assert not all(ok(l,h) for l,h in zip(naive,SLOTS))
print('OK h3')
