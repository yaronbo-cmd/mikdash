# ז3 הלילה של המחסור: חיפוש מלא על צירופים ולוחות זמנים (3 יחידות לצעד, 4 צעדים), לכל וריאנט.
# סדר העדכון כמו במודל: פרויקט שהושלם נותן את המים בסוף הצעד שבו הושלם; המרזב נותן בסוף צעד 3 (צעד הגשם), ורק אם הושלם עד אז וירד גשם.
import itertools
BASE={'bor':(4,8),'shoev':(3,6),'tzinor':(3,10),'marzev':(2,4)}
def water_after(opt,seq,well,rain):
    # seq: רשימת יחידות לפי סדר (3 לצעד). מחזיר את המים בסוף צעד 4.
    left={n:opt[n][0] for n in opt}; water=well; done=set()
    for t in range(1,5):
        for u in seq[(t-1)*3:t*3]: left[u]-=1
        for n in opt:
            if left[n]==0 and n not in done:
                done.add(n)
                if n!='marzev': water+=opt[n][1]
        if t==3 and 'marzev' in done and rain: water+=opt['marzev'][1]
    return water
def solve(name,expect,opt=BASE,need=24,well=10,rain=True):
    best=None
    for k in range(0,5):
        for sub in itertools.combinations(opt,k):
            units=sum(opt[n][0] for n in sub)
            if units>12: continue
            for order in itertools.permutations(sub):
                seq=[n for n in order for _ in range(opt[n][0])]
                if water_after(opt,seq,well,rain)>=need and (best is None or units<best[0]): best=(units,frozenset(sub))
    empty=water_after(opt,[],well,rain)
    print(f'{name}: אופטימום {best[0]} יחידות {sorted(best[1])} | ★★ ≤ {best[0]+1} | משחק ריק: {empty} כדים מתוך {need} (נכשל)')
    assert best[0]==expect[0] and best[1]==frozenset(expect[1]) and empty<need
    return best
S=[solve('ייחוס',(5,{'tzinor','marzev'})),
   solve('לילה בלי גשם',(6,{'tzinor','shoev'}),rain=False),
   solve('חבר פתח צינור (הצינור 2 יחידות)',(4,{'tzinor','marzev'}),opt={**BASE,'tzinor':(2,10)}),
   solve('באר חלשה (4 כדים)',(8,{'tzinor','shoev','marzev'}),well=4)]
assert len(set(S))==4, 'חתימת החלטה (יחידות, קבוצת הפרויקטים) שונה בכל וריאנט'
print('OK z3 (וריאנט הענן נבדק ב־check_z3.py בחיפוש מלא)')
