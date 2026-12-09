# ז3 הלילה של המחסור: חיפוש מלא על לוחות זמנים (3 יחידות לצעד, 4 צעדים)
import itertools
OPT={'bor':(4,8),'shoev':(3,6),'tzinor':(3,10),'marzev':(2,4)}
NEED=24; WELL=10; CAP=30
best=None
names=list(OPT)
for sub in itertools.chain.from_iterable(itertools.combinations(names,k) for k in range(1,5)):
    units=sum(OPT[n][0] for n in sub)
    # לוח זמנים: סדר מילוי חמדני בסדר שמסיים את המרזב ראשון; בדיקה מלאה על כל הסדרים
    for order in itertools.permutations(sub):
        seq=[n for n in order for _ in range(OPT[n][0])]
        water=WELL; done=set(); left={n:OPT[n][0] for n in sub}
        for t in range(1,5):
            for u in seq[(t-1)*3:t*3]: left[u]-=1
            for n in sub:
                if left[n]==0 and n not in done:
                    done.add(n)
                    if n=='marzev' and t>3: continue
                    water=min(CAP,water+OPT[n][1])
        if water>=NEED and (best is None or units<best[0]): best=(units,order)
print(best)
