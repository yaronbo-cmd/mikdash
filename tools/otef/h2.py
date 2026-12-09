# ה2 מתכנן המרעה: 5 אזורים בשורה; כל קבוצה מקבלת את משאבי האזור שלה ושל שכניו הצמודים
import itertools
RES=[{'w'},{'p'},{'s','p'},{'w','p'},{'s'}]   # Z1..Z5: מים / מרעה / צל+מרעה / מים+מרעה / צל
CAP=[6,8,10,8,6]
GROUPS=[7,6,5,4,3]          # ראשים בקבוצות ק1..ק5; כולן מתחילות בשער (מרחק לאזור i = i+1)
def ok_zone(z):
    r=set()
    for j in (z-1,z,z+1):
        if 0<=j<5: r|=RES[j]
    return {'w','p','s'}<=r
valid=[z for z in range(5) if ok_zone(z)]
best=None; nsol=0
for assign in itertools.product(range(5),repeat=len(GROUPS)):
    if any(z not in valid for z in assign): continue
    load=[0]*5
    for g,z in zip(GROUPS,assign): load[z]+=g
    if any(load[i]>CAP[i] for i in range(5)): continue
    nsol+=1
    dist=sum(z+1 for z in assign)
    if best is None or dist<best[0]: best=(dist,assign)
print('valid zones',[v+1 for v in valid],'solutions',nsol,'min total distance',best[0],'assign',[z+1 for z in best[1]])
