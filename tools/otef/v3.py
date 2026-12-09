# ו3 מנצח התנועה: תזמון מחסומי ויסות; תכנות דינמי על (צעד, תור1, תור2)
S1=[2,1,3,1,1,2,1,0,0,0,0,0,0,0]
S2=[1,3,1,2,2,1,0,0,0,0,0,0,0,0]
S3=[1,1,1,2,1,1,0,0,0,0,0,0,0,0]   # זרם 3 מצטרף לתור הקצר (שוויון: שער 1)
GATE=3; STREET=4; LIMIT=14
TOTAL=sum(S1)+sum(S2)+sum(S3)
def solve(qmax):
    # מצב אחרי צעד: (q1,q2) ; מחזיר הצעד המוקדם ביותר שבו כל הקבוצות עברו, בלי דוחק ובלי תור > qmax
    states={(0,0):0}  # -> passed
    for t in range(LIMIT):
        nxt={}
        for (q1,q2),passed in states.items():
            q1+=S1[t]; q2+=S2[t]
            if q1<=q2: q1+=S3[t]
            else: q2+=S3[t]
            for o1 in (0,1):
                for o2 in (0,1):
                    a1=min(GATE,q1) if o1 else 0; a2=min(GATE,q2) if o2 else 0
                    if a1+a2>STREET: continue      # דוחק ברחוב = אסור (כישלון)
                    n1,n2=q1-a1,q2-a2
                    if max(n1,n2)>qmax: continue
                    p=passed+a1+a2
                    if p==TOTAL: return t+1
                    k=(n1,n2)
                    if k not in nxt or nxt[k]<p: nxt[k]=p
        states=nxt
    return None
print('total groups',TOTAL)
for qm in (99,6,5,4,3): print('max queue',qm,'-> finish step',solve(qm))
