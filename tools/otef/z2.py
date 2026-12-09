# ז2 הפינה המוצלת: כל מיקומי היריעה; צל = טביעת היריעה מוזזת עמודה אחת מזרחה (שמש אחר הצהריים ממערב)
A={(0,0),(0,1),(0,2)}; B={(1,0),(1,1),(1,2)}; PATH={(2,1),(2,2)}
res=[]
for (w,h) in ((3,2),(2,3)):
    for x in range(-1,3):          # עמודים מותרים מעמודה -1 (רחוב) עד 3
        for y in range(0,3-h+1+0):
            cloth={(x+i,y+j) for i in range(w) for j in range(h)}
            if any(c[0]>2 or c[0]<-1 for c in cloth): continue
            shade={(c[0]+1,c[1]) for c in cloth}
            a=len(shade&A); b=len(shade&B); p=len(shade&PATH)
            res.append(((w,h),(x,y),a,b,p))
ok=[r for r in res if r[2]>=2 and r[3]>=2]
print('placements',len(res),'both families >=2:',ok)
print('also path 2:',[r for r in ok if r[4]==2])
