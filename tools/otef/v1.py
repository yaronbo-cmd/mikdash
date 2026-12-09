# ו1 בונה הרשת: חיפוש מלא לפי מספר מקטעים + סימולציה דטרמיניסטית
import itertools
from collections import deque
ORIG=['O1','O2','O3','O4']; GATES=['G1','G2']
MAND=[('O1','J1'),('O2','J2'),('O3','J5'),('O4','J6')]
CAND=[('J1','J2'),('J1','J3'),('J2','J4'),('J3','J4'),('J3','J7'),('J4','J8'),('J5','J6'),('J5','J7'),('J6','J8'),('J7','G1'),('J8','G2'),('J7','J8'),('J1','J5'),('J2','J6'),('J3','G1'),('J4','G2')]
SPAWN_STEPS=5; PER=2; EDGE_CAP=2; GATE_CAP=4; LIMIT=20; JAM=3
def route(adj,src):
    # BFS לשער הקרוב; שוויון: מסלול עם רצף שמות קטן לקסיקוגרפית
    best=None
    q=deque([(src,(src,))]); seen={src:0}
    paths=[]
    while q:
        v,p=q.popleft()
        if v in GATES: paths.append(p); continue
        for w in sorted(adj.get(v,())):
            if w not in seen or seen[w]==len(p):
                seen[w]=len(p); q.append((w,p+(w,)))
    if not paths: return None
    m=min(len(p) for p in paths)
    return min(p for p in paths if len(p)==m)
def sim(edges):
    adj={}
    for a,b in edges: adj.setdefault(a,set()).add(b); adj.setdefault(b,set()).add(a)
    R={o:route(adj,o) for o in ORIG}
    if any(R[o] is None for o in ORIG): return None
    groups=[]  # [id, path, idx]
    gid=0; arrived=0; jam=False; total_wait=0
    for t in range(1,LIMIT+1):
        if t<=SPAWN_STEPS:
            for o in ORIG:
                for k in range(PER): groups.append([gid,R[o],0]); gid+=1
        use={}; gate_in={g:0 for g in GATES}
        for g in sorted(groups,key=lambda x:x[0]):
            if g[2]==len(g[1])-1: continue
            a,b=g[1][g[2]],g[1][g[2]+1]; e=tuple(sorted((a,b)))
            if use.get(e,0)>=EDGE_CAP or (b in GATES and gate_in[b]>=GATE_CAP): total_wait+=1; continue
            use[e]=use.get(e,0)+1
            if b in GATES: gate_in[b]+=1
            g[2]+=1
        done=[g for g in groups if g[2]==len(g[1])-1]; arrived+=len(done)
        groups=[g for g in groups if g[2]<len(g[1])-1]
        cnt={}
        for g in groups: cnt[g[1][g[2]]]=cnt.get(g[1][g[2]],0)+1
        if any(c>JAM for c in cnt.values()): jam=True
        if arrived==SPAWN_STEPS*PER*len(ORIG): return (t,jam,total_wait)
    return ('late',jam,total_wait)
if __name__=='__main__':
    best=None; best_nojam=None
    for k in range(0,len(CAND)+1):
        for sub in itertools.combinations(CAND,k):
            r=sim(MAND+list(sub))
            if r is None or r[0]=='late': continue
            n=len(MAND)+k
            if best is None: best=(n,sub,r)
            if not r[1] and best_nojam is None: best_nojam=(n,sub,r)
        if best and best_nojam: break
    print('min segments success:',best)
    print('min segments with no jam:',best_nojam)
