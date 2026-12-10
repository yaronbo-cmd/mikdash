# ג2 מהנדס הגבהים: תכנות דינמי על (צומת, ירידה מצטברת בחצאי אמה)
LEN=[60,80,40,100,60,120,80,40,60,100,80]          # אורך 11 המקטעים באמות (מקטע j בין צומת j ל־j+1)
GROUND=[23,22,24,27,21,14,10,13,9,4,2,0]            # גובה הקרקע בצומת, באמות מעל מפלס הבריכה
TOTAL=46                                            # 23 אמות = 46 חצאים
import math
MIN=[max(1,math.ceil(0.1*L/10/0.5-1e-9)) for L in LEN]  # שיפוע מינימלי 0.1 אמה ל־10 אמות, מעוגל מעלה לחצאים
def kind(j,cum):
    w=23-cum/2; d=w-GROUND[j]
    return 'bridge' if d>3 else ('tunnel' if d<-3 else 'ok')
INF=10**9
dp=[{0:(0,None)}]
for j in range(1,12):
    cur={}
    for cum,(c,_) in dp[-1].items():
        for drop in range(MIN[j-1],TOTAL+1):
            n=cum+drop
            if n>TOTAL: break
            if j==11 and n!=TOTAL: continue
            cost=c+(kind(j,n)!='ok')
            if n not in cur or cost<cur[n][0]: cur[n]=(cost,cum)
    dp.append(cur)
best=dp[11][TOTAL][0]
# שחזור
path=[TOTAL]
for j in range(11,0,-1): path.append(dp[j][path[-1]][1])
path=path[::-1]
print('MIN drops (half-amot):',MIN,'sum',sum(MIN))
print('optimum structures:',best)
for j,c in enumerate(path): print(j,'water',23-c/2,'ground',GROUND[j],kind(j,c))
print('drops',[ (path[j+1]-path[j])/2 for j in range(11)])
