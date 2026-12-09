# ז3 הלילה של המחסור: חיפוש מלא על צירופים ולוחות זמנים (3 יחידות לצעד, 4 צעדים), לכל וריאנט.
import itertools
BASE={'bor':(4,8),'shoev':(3,6),'tzinor':(3,10),'marzev':(2,4)}
def solve(name,opt=BASE,need=24,well=10,cap=30,rain=True):
    best=None; names=list(opt)
    for sub in itertools.chain.from_iterable(itertools.combinations(names,k) for k in range(0,5)):
        units=sum(opt[n][0] for n in sub)
        if units>12: continue
        for order in itertools.permutations(sub):
            seq=[n for n in order for _ in range(opt[n][0])]
            water=well; done=set(); left={n:opt[n][0] for n in sub}
            for t in range(1,5):
                for u in seq[(t-1)*3:t*3]: left[u]-=1
                for n in sub:
                    if left[n]==0 and n not in done:
                        done.add(n)
                        if n=='marzev' and (t>3 or not rain): continue
                        water=min(cap,water+opt[n][1])
            if water>=need and (best is None or units<best[0]): best=(units,order)
    print(f'{name}: אופטימום {best[0]} יחידות {best[1]} | ★★ ≤ {best[0]+1} | משחק ריק: {well} כדים מתוך {need} (נכשל)')
    return best
assert solve('ייחוס')[0]==5
solve('לילה בלי גשם',rain=False)
solve('חבר פתח צינור (הצינור 2 יחידות)',opt={**BASE,'tzinor':(2,10)})
solve('באר חלשה (4 כדים)',well=4)
# וריאנט "ענן בשמיים": אם ירד גשם מתגלה רק בתחילת צעד 2. אסטרטגיה = מה עושים בצעד 1, ואז המשך מיטבי לפי הגילוי.
def best_after(first,rain):
    # first: הקצאת 3 היחידות של צעד 1 (מילון). מחזיר את מינימום סך היחידות כדי להגיע ל־24.
    best=None
    for sub in itertools.chain.from_iterable(itertools.combinations(BASE,k) for k in range(0,5)):
        if any(first.get(n,0)>0 and n not in sub for n in BASE if first.get(n,0)>0 and False): pass
        for order in itertools.permutations(sub):
            left={n:BASE[n][0]-first.get(n,0) for n in sub}
            if any(v<0 for v in left.values()): continue
            seq=[n for n in order for _ in range(left[n])]
            if len(seq)>9: continue
            water=10; done=set(); l2=dict(left)
            for n in sub:
                if l2[n]==0: done.add(n); water+= (BASE[n][1] if (n!='marzev' or rain) else 0)
            for t in range(2,5):
                for u in seq[(t-2)*3:(t-1)*3]: l2[u]-=1
                for n in sub:
                    if l2[n]==0 and n not in done:
                        done.add(n)
                        if n=='marzev' and (t>3 or not rain): continue
                        water+=BASE[n][1]
            if water>=24:
                units=sum(first.values())+len(seq)
                if best is None or units<best: best=units
    return best
firsts=[{'tzinor':3},{'marzev':2,'tzinor':1},{'marzev':2,'shoev':1},{'bor':3},{'shoev':3}]
for f in firsts:
    print('ענן בשמיים, צעד 1 =',f,'→ סך יחידות אם ירד גשם:',best_after(f,True),'| אם לא ירד:',best_after(f,False))
