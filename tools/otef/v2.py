# ו2 בקר התנועה: רשת קבועה, חסימה, שלטים ושביל חצץ; חיפוש על לוחות זמנים של עד 3 שינויים
import itertools
from v1 import route
ORIG=['O1','O2','O3','O4']; GATES=['G1','G2']
NET=[('O1','J1'),('O2','J2'),('O3','J5'),('O4','J6'),('J1','J3'),('J2','J4'),('J5','J7'),('J6','J8'),('J7','G1'),('J8','G2'),('J3','G1'),('J4','G2'),('J1','J2'),('J3','J4')]
GRAVEL=('J3','J7')            # שביל חצץ: קיבולת 1, נפתח בפעולה
BLOCK=('J3','G1'); BLOCK_STEPS={3,4,5,6,7}; WARN=2
SPAWN_STEPS=4; PER=2; EDGE_CAP=2; GATE_CAP=4; LIMIT=25
# תצורה: (שלט ב־J3: None/'J4'/'J7', שלט ב־J1: None/'J2', חצץ פתוח)
CONFIGS=[(s3,s1,gv) for s3 in (None,'J4','J7') for s1 in (None,'J2') for gv in (False,True) if not (s3=='J7' and not gv)]
def ek(a,b): return tuple(sorted((a,b)))
def sim(schedule):  # schedule: dict step->config (persists)
    adj={}
    for a,b in NET: adj.setdefault(a,set()).add(b); adj.setdefault(b,set()).add(a)
    R={o:route(adj,o) for o in ORIG}
    cfg=CONFIGS[0]; groups=[]; gid=0; arrived=0; waits=0; maxrun=0
    for t in range(1,LIMIT+1):
        if t in schedule: cfg=schedule[t]
        s3,s1,gv=cfg
        if t<=SPAWN_STEPS:
            for o in ORIG:
                for k in range(PER): groups.append({'id':gid,'path':list(R[o]),'i':0,'run':0}); gid+=1
        use={}; gin={g:0 for g in GATES}
        for g in sorted(groups,key=lambda x:x['id']):
            v=g['path'][g['i']]
            # שלט: קבוצה בצומת עם שלט פונה לפיו וממשיכה משם במסלול הקצר
            sign={'J3':s3,'J1':s1}.get(v)
            if sign and g['path'][g['i']+1]!=sign:
                adj2={k:set(x) for k,x in adj.items()}
                if gv: adj2.setdefault('J3',set()).add('J7'); adj2.setdefault('J7',set()).add('J3')
                if sign in adj2.get(v,()):
                    rest=route({k:{w for w in x if w!=v} for k,x in adj2.items()},sign)
                    if rest: g['path']=g['path'][:g['i']+1]+list(rest)
            a,b=g['path'][g['i']],g['path'][g['i']+1]; e=ek(a,b)
            cap=1 if e==ek(*GRAVEL) else EDGE_CAP
            blocked=(e==ek(*BLOCK) and t in BLOCK_STEPS)
            if blocked or use.get(e,0)>=cap or (b in GATES and gin[b]>=GATE_CAP):
                waits+=1; g['run']+=1; maxrun=max(maxrun,g['run']); continue
            use[e]=use.get(e,0)+1; g['run']=0
            if b in GATES: gin[b]+=1
            g['i']+=1
        arrived+=sum(1 for g in groups if g['i']==len(g['path'])-1)
        groups=[g for g in groups if g['i']<len(g['path'])-1]
        if arrived==SPAWN_STEPS*PER*len(ORIG): return t,waits,maxrun
    return None
base=sim({})
print('no action:',base)
best=None; best_star2=None
for k in range(0,4):
    for steps in itertools.combinations(range(1,9),k):
        for cfgs in itertools.product(CONFIGS[1:] if k else [None],repeat=k):
            sch=dict(zip(steps,cfgs)) if k else {}
            r=sim(sch)
            if not r: continue
            if best is None or r[1]<best[0][1]: best=(r,sch)
            if r[2]<=2 and (best_star2 is None or r[1]<best_star2[0][1]): best_star2=(r,sch)
print('min total waits:',best)
print('min total waits with no group waiting >2 in a row:',best_star2)
