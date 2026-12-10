# ז2 הפינה המוצלת: כל מיקומי היריעה. צל = טביעת היריעה מוזזת ב־shadowShift (ייחוס: עמודה אחת מזרחה, שמש אחר הצהריים ממערב).
A={(0,0),(0,1),(0,2)}; B={(1,0),(1,1),(1,2)}; PATH={(2,1),(2,2)}
def solve(name,shift=(1,0),sheets=((3,2),(2,3)),fixed_pole=None):
    res=[]
    for (w,h) in sheets:
        for x in range(-1,4-w):          # נקודות מוט מותרות: x מ־−1 עד 3
            for y in range(0,4-h):       # y מ־0 עד 3
                cloth={(x+i,y+j) for i in range(w) for j in range(h)}
                shade={(c[0]+shift[0],c[1]+shift[1]) for c in cloth}
                poles={(x,y),(x+w,y),(x,y+h),(x+w,y+h)}
                parts=11-(1 if fixed_pole in poles else 0) if fixed_pole else 11
                res.append(((w,h),(x,y),len(shade&A),len(shade&B),len(shade&PATH),parts))
    ok=[r for r in res if r[2]>=2 and r[3]>=2]
    top=max(r[4] for r in ok) if ok else None
    print(f'{name}: {len(res)} מיקומים; {len(ok)} נותנים לכל משפחה ≥ 2; מרב משבצות שביל = {top}:',[r for r in ok if r[4]==top])
    return res,ok
res,ok=solve('ייחוס (אחר הצהריים, הזזה 1,0)')
assert len(res)==7 and len(ok)==3 and len([r for r in ok if r[4]==2])==1
r1,o1=solve('שמש בצהריים (הזזה 0,0)',shift=(0,0)); assert len(o1)==5 and [r[:2] for r in o1 if r[4]==2]==[((3,2),(0,1))]
r2,o2=solve('קיץ לפנות ערב (השמש בצפון־מערב: הזזה 1,1)',shift=(1,1)); assert len(o2)==2, len(o2); assert [r[:2] for r in o2 if r[4]==2]==[((3,2),(-1,0))]
# חתימת החלטה = (יריעה, מיקום) של הפתרון היחיד ל־★★★; שונה בכל וריאנט
sigs=[[r for r in ok if r[4]==2][0][:2],[r for r in o1 if r[4]==2][0][:2],[r for r in o2 if r[4]==2][0][:2]]
assert len(set(sigs))==3
print('OK z2',sigs)
