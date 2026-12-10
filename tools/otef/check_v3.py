# בדיקה עצמאית לו3 מצב א (בלי קוד משותף עם v3.py): חיפוש לעומק על בחירת המחסומים, ומעקב מלא של לוח הייחוס
S1=[2,1,3,1,1,2,1]; S2=[1,3,1,2,2,1,0]; S3=[1,1,1,2,1,1,0]
def arrive(t,q1,q2):
    a1=S1[t] if t<7 else 0; a2=S2[t] if t<7 else 0; a3=S3[t] if t<7 else 0
    q1+=a1; q2+=a2
    if q1<=q2: q1+=a3
    else: q2+=a3
    return q1,q2
def dfs(t,q1,q2,left,qmax,plan,limit):
    if left==0: return plan
    if t==limit: return None
    q1,q2=arrive(t,q1,q2)
    for o1,o2 in ((1,1),(1,0),(0,1),(0,0)):
        r1=min(3,q1) if o1 else 0; r2=min(3,q2) if o2 else 0
        if r1+r2>4: continue
        n1,n2=q1-r1,q2-r2
        if max(n1,n2)>qmax: continue
        res=dfs(t+1,n1,n2,left-r1-r2,qmax,plan+[(o1,o2,q1,q2,r1,r2,n1,n2)],limit)
        if res: return res
    return None
for qmax in (5,4):
    best=None
    for limit in range(1,15):
        best=dfs(0,0,0,28,qmax,[],limit)
        if best: break
    print('qmax',qmax,'->','steps',len(best) if best else None)
    if best:
        for i,(o1,o2,q1,q2,r1,r2,n1,n2) in enumerate(best,1):
            print(f' step {i}: gates {"open" if o1 else "shut"}/{"open" if o2 else "shut"} queues after arrivals {q1}/{q2} released {r1}+{r2} end {n1}/{n2}')
