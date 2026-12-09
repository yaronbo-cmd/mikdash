# א3 פיקוד השיירה: BFS מלא על ימי מסע
import itertools
from collections import deque
E={('K','A'),('A','L'),('K','B'),('B','C'),('C','D'),('D','L'),('A','B')}
E|={(b,a) for a,b in E}
BLOCK=('A','L'); BLOCK_FROM=2   # מוכרזת ביום 1, חוסמת מתחילת יום 2
CAP=3; WOOD=9; KITS=1           # ערכת תיקון = 3 מקומות
def ekey(a,b): return tuple(sorted((a,b)))
def solve(use_system=True, use_repair=True, friend=False):
    carts=['T1','T2','T3']+(['S'] if use_system else [])+(['F'] if friend else [])
    avail={'T1':1,'T2':1,'T3':1,'S':2,'F':1}
    best=None
    # הקצאה: כמה עץ לכל עגלה, ומי נושאת ערכת תיקון
    n=len(carts)
    for kit_holder in ([None]+carts if use_repair else [None]):
        caps=[CAP-(3 if c==kit_holder else 0) for c in carts]
        for alloc in itertools.product(*[range(cp+1) for cp in caps]):
            if sum(alloc)!=WOOD: continue
            # BFS: מצב = (מיקומים, תוקן?)
            start=(tuple('K' for _ in carts),False)
            day=0; frontier={start}; seen={start}
            while frontier and day<12:
                day+=1; nxt=set()
                for pos,fixed in frontier:
                    opts=[]
                    for i,c in enumerate(carts):
                        o=[('stay',pos[i])]
                        if day>=avail[c] and pos[i]!='L':
                            for (a,b) in E:
                                if a!=pos[i]: continue
                                blocked=(ekey(a,b)==ekey(*BLOCK) and day>=BLOCK_FROM and not fixed)
                                if not blocked: o.append(('mv',b,ekey(a,b)))
                            if c==kit_holder and not fixed and day>=BLOCK_FROM and pos[i] in BLOCK:
                                o.append(('fix',pos[i]))
                        opts.append(o)
                    for combo in itertools.product(*opts):
                        used=[x[2] for x in combo if x[0]=='mv']
                        if len(used)!=len(set(used)): continue   # קיבולת: עגלה אחת לקשת ליום
                        np=tuple(x[1] for x in combo); nf=fixed or any(x[0]=='fix' for x in combo)
                        st=(np,nf)
                        if st in seen: continue
                        seen.add(st); nxt.add(st)
                        done=all(np[i]=='L' or alloc[i]==0 for i in range(n))
                        if done:
                            if best is None or day<best[0]: best=(day,alloc,kit_holder)
                frontier=nxt
                if best and best[0]<=day: break
    return best

if __name__=='__main__':
    print('solo full',solve()); print('no repair',solve(use_repair=False)); print('no system cart',solve(use_system=False))
