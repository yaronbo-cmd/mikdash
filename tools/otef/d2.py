# ד2 מקווה (שיטת חכמים, מקוואות ב, ד): BFS על כל רצפי הפעולות
SCRIPT={1:['R'],2:['P'],3:['R'],4:['R','P'],5:['CRACK','R'],6:['P'],7:['R'],8:['R','P'],9:['R'],10:['P'],11:['R'],12:['R']}
START=34; STEPS=12
ACTS=['none','toggle_channel','toggle_opening','divert','seal']
def run(seq):
    lv=START; pumped=0; lost=0; ch=False; opening=True; crack=None
    for t in range(1,STEPS+1):
        a=seq[t-1]; div=False
        if a=='toggle_channel': ch=not ch
        elif a=='toggle_opening': opening=not opening
        elif a=='divert':
            if 'P' not in SCRIPT.get(t,[]): return None
            div=True
        elif a=='seal':
            if crack!='open': return None
            crack='sealed'
        for ev in SCRIPT.get(t,[]):
            if ev=='CRACK': crack='open'
            elif ev=='R':
                if ch and opening: lv+=1
                else: lost+=1
            elif ev=='P':
                if opening and not div: pumped+=1
            if pumped>=3: return ('pasul',t,lv,pumped,lost)
            if lv>=40 and crack!='open': return ('kasher',t,lv,pumped,lost)
        if crack=='open' and lv>0: lv-=1; lost+=1   # סדק: סאה אחת יוצאת בסוף כל צעד
        if lv>=40 and crack!='open': return ('kasher',t,lv,pumped,lost)
    return ('notfull',STEPS,lv,pumped,lost)
import itertools
best={}
cnt=0
for seq in itertools.product(ACTS,repeat=STEPS):
    r=run(seq)
    if r is None: continue
    cnt+=1
    if r[0]=='kasher':
        key=(r[3],r[4])
        if key not in best: best[key]=seq
print('valid sequences',cnt)
for k in sorted(best): print('pumped,lost',k,best[k])
