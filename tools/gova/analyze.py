import json,glob,collections,statistics as st,sys
d={}
for f in glob.glob(sys.argv[1]+'/all*.json'): d.update(json.load(open(f)))
by=collections.defaultdict(list)
for k,v in d.items():
  for f in v.get('figs',[]):
    if f.get('L'): by[f['id']].append(f['L'])
med={i:st.median(l) for i,l in by.items()}
print('rows',len(d))
# id table
for i in sorted(by): print(f"  {i:24s} n={len(by[i]):4d} Lmed {med[i]:.3f}")
print('--- outliers (L off the id median by >8%) / hero off ---')
bad=collections.defaultdict(list)
for k,v in d.items():
  for f in v.get('figs',[]):
    if not f.get('L'): 
      bad[k].append(('noL',f['h'],f['names'][:3])); continue
    r=f['L']/med[f['id']]
    if f['id']=='HERO':
      if abs(f['h']-3.74)>0.2 and f['onScreen']: bad[k].append(('hero',f['h'],f['L']))
    elif abs(r-1)>0.08: bad[k].append((f['id'],round(r,2),f['h'],f['onScreen'],f['names'][-2:]))
for k,l in bad.items(): print(k, d[k].get('ready'), l[:6], len(l))
