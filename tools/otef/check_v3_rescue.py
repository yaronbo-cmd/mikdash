# מבחן החילוץ של ו3 מצב ב: סימולציה על **גרף הניווט הדו־ממדי של שלב הייחוס**, הנטען מ־docs/specs/otef-rescue-v3-1.json
# (אותו קובץ שהמנוע טוען כשדה rescue). מיקום = (קשת, מרחק מתחילתה); מרחקים = מסלול קצר על הגרף (דייקסטרה), לא קו אווירי.
import json, math, os, heapq
HERE=os.path.dirname(os.path.abspath(__file__))
M=json.load(open(os.path.join(HERE,'..','..','docs','specs','otef-rescue-v3-1.json'),encoding='utf-8'))
N={k:tuple(v) for k,v in M['nodes'].items()}
E=[tuple(e) for e in M['edges']]
def elen(e): return math.dist(N[e[0]],N[e[1]])
ADJ={n:[] for n in N}
for a,b in E: ADJ[a].append((b,elen((a,b)))); ADJ[b].append((a,elen((a,b))))
def node_dist(src):
    d={src:0.0}; pq=[(0.0,src)]
    while pq:
        c,u=heapq.heappop(pq)
        if c>d[u]: continue
        for v,w in ADJ[u]:
            if c+w<d.get(v,1e18): d[v]=c+w; heapq.heappush(pq,(c+w,v))
    return d
ND={n:node_dist(n) for n in N}
assert abs(ND['X'][M['gate']]-M['shortest'])<1e-9          # המסלול הקצר X→שער = 46
DT=0.05
def pos(edge,at): return (tuple(edge),float(at))
def ends(p):
    (a,b),t=p; return ((a,t),(b,elen((a,b))-t))
def dist(p,q):
    if p[0]==q[0]: return abs(p[1]-q[1])
    if p[0]==(q[0][1],q[0][0]): return abs(p[1]-(elen(q[0])-q[1]))
    return min(dp+ND[np_][nq]+dq for np_,dp in ends(p) for nq,dq in ends(q))
def at_node(n):
    for e in E:
        if e[0]==n: return (e,0.0)
        if e[1]==n: return (e,elen(e))
def route(p,q):
    # המסלול הקצר מ־p אל q כרשימת קטעים (קשת, מ־t, עד t)
    if p[0]==q[0]: return [(p[0],p[1],q[1])]
    if p[0]==(q[0][1],q[0][0]): return [(p[0],p[1],elen(q[0])-q[1])]
    best=None
    for np_,dp in ends(p):
        for nq,dq in ends(q):
            c=dp+ND[np_][nq]+dq
            if best is None or c<best[0]: best=(c,np_,nq)
    _,np_,nq=best
    segs=[(p[0],p[1],0.0 if p[0][0]==np_ else elen(p[0]))]
    u=np_
    while u!=nq:                                # הולכים על הצמתים לפי מרחקי דייקסטרה
        v=min((v for v,w in ADJ[u] if abs(w+ND[v][nq]-ND[u][nq])<1e-9),key=str)
        e=(u,v) if (u,v) in E else (v,u)
        segs.append((e,0.0,elen(e)) if e[0]==u else (e,elen(e),0.0)); u=v
    segs.append((q[0],0.0 if q[0][0]==nq else elen(q[0]),q[1]))
    return segs
def step_toward(p,q,amount):
    for e,t0,t1 in route(p,q):
        L=abs(t1-t0)
        if amount>=L-1e-12: amount-=L; p=(e,t1)
        else: return (e,t0+(amount if t1>t0 else -amount))
    return p
GATE=at_node(M['gate']); VP=M['playerSpeed']; VG=M['groupSpeed']
def sim(bot,maxt=600):
    player=pos(M['playerStart']['edge'],M['playerStart']['at']); group=pos(M['groupStart']['edge'],M['groupStart']['at'])
    walked=0.0; t=0.0; stuck=False; log=[]
    while t<maxt:
        if dist(group,GATE)<=M['arriveGap']: return round(walked,1),round(t,1),log
        target,speed,call=bot(player,group,stuck)
        new=step_toward(player,target,speed*DT); walked+=dist(player,new); player=new
        d=dist(player,group)
        if d>M['stopGap']+1e-9 and not stuck: stuck=True; log.append(('הקבוצה נעצרה',round(t,1),round(walked,1)))
        if stuck and call and d<=M['stopGap']: stuck=False; log.append(('קרא להם',round(t,1)))
        if not stuck and d>M['followGap']: group=step_toward(group,player,min(VG*DT,d-M['followGap']))
        t+=DT
    return None,round(t,1),log
def bot_pace(p,g,stuck): return GATE,VG,False
st2={'ph':0}; DEAD=at_node('D')
def bot_deadend(p,g,stuck):
    if st2['ph']==0:
        if dist(p,DEAD)<1e-6: st2['ph']=1
        return DEAD,VG,False
    return GATE,VG,False
st3={'ph':0}
def bot_run(p,g,stuck):
    if st3['ph']==0:
        if dist(p,GATE)<1e-6: st3['ph']=1
        return GATE,VP,False
    if st3['ph']==1:
        if dist(p,g)<=9.0: st3['ph']=2; return p,0.0,True
        return g,VP,False
    if stuck: return g,VP,True
    return GATE,VG,False
X=M['expected']; res={}
for key,name,b in (('pace','בוט 1: בקצב הקבוצה, דרך קצרה',bot_pace),('deadEnd','בוט 2: סמטה ללא מוצא ואז לשער',bot_deadend),('runAlone','בוט 3: רץ לבד לשער',bot_run)):
    w,t,log=sim(b); res[key]=(w,log)
    print(name,'→ הליכת השחקן',w,'אמה | ★★★ (≤',M['threeStarWalk'],'):',w is not None and w<=M['threeStarWalk'],'|',log)
    assert w is not None and abs(w-X[key])<=X['tolerance'],(key,w)
assert res['pace'][0]<=M['threeStarWalk']<res['deadEnd'][0]<res['runAlone'][0]
assert res['runAlone'][1] and res['runAlone'][1][0][0]=='הקבוצה נעצרה' and not res['pace'][1]
assert M['threeStarWalk']==math.floor(1.2*M['shortest'])
print('OK check_v3_rescue')
