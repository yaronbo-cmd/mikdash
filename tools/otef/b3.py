# ב3 משק המים: דייקסטרה על (סבב, מפלסים, שערים) למינימום החלפות שער
import heapq, itertools
SPRING=[6,2,8,0,6,4]; CAP=10; START=5; CH=3
GATES=['g1','g2','g3','g4','g5']  # g1 M->B1, g2 M->B2, g3 B1->B3, g4 B2->B4, g5 B2->B3
DEM={'B3':2,'B4':1,'B1':1}        # עיר מ־B3, מקווה מ־B4, שדה מ־B1
def step(t,lv,gs):
    # סדר צעד (v3.1): (1) מים מהמעיין נכנסים מיד ל־B1/B2; (2) העברות לפי הסדר g3, g4, g5, כל אחת מיד;
    # (3) בור מעל 10 = הצפה; (4) צרכנים. תעלה שמקבלת מעל 3 = הצפה.
    lv=list(lv); flood=0
    B={'B1':0,'B2':1,'B3':2,'B4':3}
    outs=[g for g in ('g1','g2') if gs[GATES.index(g)]]
    if outs:
        q,r=divmod(SPRING[t],len(outs))
        for j,g in enumerate(outs):
            amt=q+(r if j==0 else 0)
            if amt>CH: flood+=1; amt=CH
            lv[0 if g=='g1' else 1]+=amt
    for g,src,dst in (('g3','B1','B3'),('g4','B2','B4'),('g5','B2','B3')):
        if gs[GATES.index(g)]:
            m=min(CH,lv[B[src]]); lv[B[src]]-=m; lv[B[dst]]+=m
    for i in range(4):
        if lv[i]>CAP: flood+=1; lv[i]=CAP
    for b,d in DEM.items():
        if lv[B[b]]<d: return None
        lv[B[b]]-=d
    return tuple(lv),flood
def solve(min_level=0):
    start=(0,(START,)*4,(0,)*5)
    pq=[(0,start)]; seen={}
    while pq:
        cost,(t,lv,gs)=heapq.heappop(pq)
        if t==len(SPRING): return cost
        if seen.get((t,lv,gs),1e9)<=cost: continue
        seen[(t,lv,gs)]=cost
        for ng in itertools.product((0,1),repeat=5):
            tog=sum(a!=b for a,b in zip(gs,ng))
            r=step(t,lv,ng)
            if r is None: continue
            nl,fl=r
            if fl: continue
            if min(nl)<min_level: continue
            heapq.heappush(pq,(cost+tog,(t+1,nl,ng)))
    return None

def path(min_level=0):
    start=(0,(START,)*4,(0,)*5)
    pq=[(0,start,())]; seen={}
    while pq:
        cost,(t,lv,gs),hist=heapq.heappop(pq)
        if t==len(SPRING): return cost,hist
        if seen.get((t,lv,gs),1e9)<=cost: continue
        seen[(t,lv,gs)]=cost
        for ng in itertools.product((0,1),repeat=5):
            r=step(t,lv,ng)
            if r is None or r[1] or min(r[0])<min_level: continue
            heapq.heappush(pq,(cost+sum(a!=b for a,b in zip(gs,ng)),(t+1,r[0],ng),hist+((''.join(map(str,ng)),r[0]),)))
if __name__=='__main__':
    for m in (0,1,2,3): print('min level',m,'->',path(m))
