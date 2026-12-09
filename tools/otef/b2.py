# ב2 אדריכל הבור: טבעת 12 מקומות; אבנים קצרות/ארוכות; מינימום תפרים
import itertools
RING="SSCSSCSSCSSC"     # S ישר, C פינה
SUPPLY={'S1':6,'S2':3,'C1':4}   # S1 ישרה קצרה, S2 ישרה ארוכה (2 מקומות S סמוכים), C1 פינה
N=len(RING)
best=None
pairs=[i for i in range(N) if RING[i]=='S' and RING[(i+1)%N]=='S']
for k in range(len(pairs)+1):
    for chosen in itertools.combinations(pairs,k):
        cells=set()
        ok=True
        for i in chosen:
            if i in cells or (i+1)%N in cells: ok=False;break
            cells|={i,(i+1)%N}
        if not ok or k>SUPPLY['S2']: continue
        s1=sum(1 for i in range(N) if RING[i]=='S' and i not in cells)
        c1=RING.count('C')
        if s1>SUPPLY['S1'] or c1>SUPPLY['C1']: continue
        stones=k+s1+c1
        if best is None or stones<best[0]: best=(stones,chosen,s1)
print('S-S pairs',pairs,'min stones = min seams',best)
