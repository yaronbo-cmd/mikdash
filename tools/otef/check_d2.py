# בדיקה עצמאית לד2 (בלי קוד משותף עם d2.py): (1) מעקב אחרי פתרון הייחוס שבנספח, יחידה־יחידה; (2) DP על מצב
# (צעד, סאה, שאובים, אבוד, תעלה, פתח, סדק) שמוכיח: עם 0 שאובים אין כשר עם פחות מ־2 אבודים, ואבוד 0 בלתי אפשרי בכלל.
EVENTS=[['G'],['B'],['G'],['G','B'],['C','G'],['B'],['G'],['G','B'],['G'],['B'],['G'],['G']]
def apply(state,act,t):
    seah,drawn,lost,chan,opn,crack,res=state
    if res: return state
    divert=False
    if act=='chan': chan=1-chan
    elif act=='open': opn=1-opn
    elif act=='divert':
        if 'B' not in EVENTS[t]: return None
        divert=True
    elif act=='seal':
        if crack!=1: return None
        crack=2
    for e in EVENTS[t]:
        if e=='C': crack=1
        elif e=='G':
            if chan and opn: seah+=1
            else: lost+=1
        elif e=='B':
            if opn and not divert: drawn+=1
        if drawn>=3: return (seah,drawn,lost,chan,opn,crack,'pasul')
        if seah>=40 and crack!=1: return (seah,drawn,lost,chan,opn,crack,'kasher')
    if crack==1 and seah>0: seah-=1; lost+=1
    if seah>=40 and crack!=1: res='kasher'
    return (seah,drawn,lost,chan,opn,crack,res)
REF=['chan','open','open','divert',None,'divert','seal','divert',None,'open','open']
st=(34,0,0,0,1,0,'')
for t,a in enumerate(REF):
    st=apply(st,a,t); print('צעד',t+1,a or '—','→ סאה',st[0],'שאובים',st[1],'אבוד',st[2],st[6])
assert st[6]=='kasher' and st[:3]==(40,0,2)
states={(34,0,0,0,1,0,'')}
for t in range(12):
    nxt=set()
    for s in states:
        for a in (None,'chan','open','divert','seal'):
            n=apply(s,a,t)
            if n: nxt.add(n)
    states=nxt
kasher=sorted({(s[1],s[2]) for s in states if s[6]=='kasher'})
print('כשר: זוגות (שאובים, אבוד) אפשריים, הקטנים:',kasher[:6])
assert min(l for d,l in kasher if d==0)==2 and min(l for d,l in kasher)>=1
