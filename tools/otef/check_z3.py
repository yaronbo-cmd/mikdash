# בדיקה עצמאית לז3 (בלי קוד משותף עם z3.py): BFS על מצב (צעד, התקדמות בכל פרויקט), כל חלוקה של 3 יחידות בכל צעד.
import itertools
def run(cost,gain,need,well,rain=True):
    P=list(cost); start=(0,)*len(P); best=None
    states={start:0}
    for t in range(1,5):
        nxt={}
        for st,used in states.items():
            for alloc in itertools.product(range(4),repeat=len(P)):
                if sum(alloc)>3: continue
                ns=tuple(min(cost[p],s+a) if s+a<=cost[p] else None for p,s,a in zip(P,st,alloc))
                if None in ns: continue
                # המרזב נותן רק אם הושלם עד סוף צעד 3: מסמנים השלמה מאוחרת כ"מבוזבזת" באמצעות ערך שלילי
                ns=list(ns)
                for i,p in enumerate(P):
                    if p=='marzev' and st[i]<cost[p] and ns[i]==cost[p] and t>3: ns[i]=-1
                ns=tuple(ns); u=used+sum(alloc)
                if ns not in nxt or u<nxt[ns]: nxt[ns]=u
        states=nxt
    for st,u in states.items():
        w=well+sum(gain[p] for p,s in zip(P,st) if s==cost[p] and (p!='marzev' or rain))
        if w>=need and (best is None or u<best): best=u
    return best
C={'bor':4,'shoev':3,'tzinor':3,'marzev':2}; G={'bor':8,'shoev':6,'tzinor':10,'marzev':4}
print('ייחוס',run(C,G,24,10)); print('בלי גשם',run(C,G,24,10,rain=False))
print('חבר פתח צינור',run({**C,'tzinor':2},G,24,10)); print('באר חלשה',run(C,G,24,4))
# חסם תחתון בלי חיפוש: היחס הטוב ביותר כדים ליחידה = 10/3 (צינור), ואחריו 4/2, 8/4, 6/3 = 2
print('חסם: ייחוס צריך 14 כדים: צינור (3 יח׳, 10) + עוד 4 כדים ביחס 2 לכל היותר ⇒ לפחות 3 + 2 = 5')
