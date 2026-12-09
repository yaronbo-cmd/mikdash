# א1 העמסה: פותר מלא (כל הסידורים של הגזרים על עגלה 4x3)
import itertools, math, json
W,H=4,3
LOGS=[(3,4),(3,1),(2,4),(1,4),(1,1),(1,2)]
def placements(L):
    out=[]
    for r in range(H):
        for c in range(W-L+1): out.append(tuple((c+i,r) for i in range(L)))
    if L>1:
        for c in range(W):
            for r in range(H-L+1): out.append(tuple((c,r+i) for i in range(L)))
    return out
best=None; count=0; ok05=0; ok01=0; tilts=[]
order=sorted(range(len(LOGS)),key=lambda i:-LOGS[i][0])
def rec(k,used,assign):
    global best,count,ok05,ok01
    if k==len(order):
        sw=sum(w for _,w in LOGS); x=y=0
        for i,cells in assign.items():
            L,w=LOGS[i]
            for (c,r) in cells: x+=w/L*(c+0.5); y+=w/L*(r+0.5)
        x/=sw;y/=sw; T=math.hypot(x-2,y-1.5); count+=1
        if T<=0.5+1e-9: ok05+=1
        if T<=0.1+1e-9: ok01+=1
        if best is None or T<best[0]: best=(T,dict(assign),x,y)
        return
    i=order[k]; L,_=LOGS[i]
    for p in placements(L):
        if any(cell in used for cell in p): continue
        assign[i]=p; rec(k+1,used|set(p),assign); del assign[i]
rec(0,frozenset(),{})
T,a,x,y=best
print('arrangements',count,'T<=0.5',ok05,'T<=0.1',ok01,'minT',round(T,4),'cm',round(x,3),round(y,3))
grid=[['.']*W for _ in range(H)]
for i,cells in a.items():
    for c,r in cells: grid[r][c]=str(i+1)
for row in grid: print(' '.join(row))
