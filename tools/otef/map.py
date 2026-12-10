# מפת עוטף ירושלים v1: צמתים, קשתות ואתרים. פלט: docs/specs/otef-map-v1.json + טבלה קצרה
import json, math
# id: (x, y, z, kind, region, terrain)   x,y באמות משחקיות (1 משבצת = 25); z = גובה הקרקע באמות יחסית לקרקע העזרה (J-city = 0, המחשה).
# עין עיטם (W1) = +23 (יומא לא, א). שאר הגבהים המחשה: העולים עולים לירושלים, ורק אזור המים גבוה ממנה.
N={
 'G-N':(500,120,-2,'gate','gates','rock'), 'G-S':(500,520,-2,'gate','gates','rock'), 'G-W':(380,320,-4,'gate','gates','rock'),
 'J-city':(500,320,0,'junction','gates','paved'),
 'O-N':(500,-600,-32,'origin','sheep','pasture'), 'O-W':(-700,320,-62,'origin','caravans','dirt'),
 'O-S':(450,1300,6,'origin','water','dirt'), 'O-SW':(-300,1100,-37,'origin','roads','dirt'),
 'S1':(500,-400,-28,'junction','sheep','pasture'), 'S2':(350,-250,-22,'spring','sheep','pasture'), 'S3':(650,-250,-20,'junction','sheep','pasture'),
 'S4':(500,-80,-12,'site','sheep','pasture'), 'S5':(300,-60,-16,'site','sheep','pasture'),
 'C1':(-450,320,-50,'khan','caravans','dirt'), 'C2':(-200,250,-40,'junction','caravans','dirt'), 'C3':(-200,420,-42,'site','caravans','mud'),
 'C4':(50,300,-30,'site','caravans','dirt'), 'C5':(200,330,-18,'woodChamber','caravans','paved'),
 'R1':(-200,900,-32,'junction','roads','dirt'), 'R2':(-50,750,-28,'site','roads','mud'), 'R3':(100,650,-24,'site','roads','wadi'),
 'R4':(200,560,-16,'site','roads','houses'), 'R5':(-100,600,-30,'site','roads','rock'),
 'W1':(450,1050,23,'spring','water','dirt'), 'W2':(450,850,19,'site','water','dirt'), 'W3':(520,700,8,'site','water','wadi'),
 'W4':(480,600,24,'site','water','dirt'), 'W5':(650,760,12,'site','water','dirt'),
 'Q1':(650,420,-8,'site','gates','houses'), 'Q2':(380,450,-8,'site','gates','houses'), 'Q3':(650,220,-4,'site','gates','houses'),
}
# קשתות: (a,b,surface,width) ; surface: dirt (דרך עפר של המערכת, קיימת מההתחלה) / none (תוואי אפשרי בלבד, אין מעבר עד שנבנה)
E=[
 ('O-N','S1','dirt',2),('S1','S2','none',2),('S1','S3','dirt',2),('S2','S5','none',2),('S3','S4','dirt',2),('S5','S4','none',1),('S4','G-N','dirt',2),('S3','Q3','none',2),('Q3','G-N','none',2),
 ('O-W','C1','dirt',3),('C1','C2','dirt',2),('C1','C3','none',2),('C2','C4','dirt',2),('C3','C4','none',2),('C4','C5','dirt',2),('C5','G-W','dirt',2),
 ('O-SW','R1','dirt',2),('R1','R2','dirt',2),('R2','R3','dirt',1),('R3','R4','dirt',2),('R1','R5','none',2),('R5','R3','none',2),('R4','Q2','none',2),('Q2','G-S','none',2),('R4','G-S','dirt',2),('R5','C3','none',1),
 ('O-S','W1','dirt',2),('W1','W2','dirt',2),('W2','W3','dirt',1),('W3','W4','dirt',2),('W4','G-S','dirt',2),('W2','W5','none',2),('W5','Q1','none',2),('Q1','G-S','none',2),('W3','R3','none',1),
 ('G-N','J-city','dirt',3),('G-S','J-city','dirt',3),('G-W','J-city','dirt',3),('Q1','J-city','none',2),
]
SPEED={'paved':1.0,'worn':0.8,'dirt':0.6,'mud':0.3}
CAP={1:1,2:2,3:3}
nodes=[{'id':k,'x':v[0],'y':v[1],'z':v[2],'kind':v[3],'region':v[4],'terrain':v[5]} for k,v in N.items()]
edges=[]
for i,(a,b,s,w) in enumerate(E):
    A,B=N[a],N[b]
    L=round(math.hypot(A[0]-B[0],A[1]-B[1]))
    edges.append({'id':f'e{i+1:02d}','a':a,'b':b,'length':L,'dz':B[2]-A[2],'width':w,'capacity':CAP[w],'surface':s,'oneway':False})
ALLOWED={'woodChamber':['awning'],'khan':['court','awning','cistern'],'spring':['cistern','trough','regulator'],'site':None,'junction':['cistern','trough'],'gate':[],'origin':[]}
SITE_BY_TERRAIN={'pasture':['pen','trough','cistern'],'dirt':['cistern','court','awning'],'mud':['cistern','mikveh'],'wadi':['bridge','cistern','regulator'],'houses':['court','awning','mikveh','cistern'],'rock':['cistern','mikveh'],'paved':['awning']}
sites=[]
for n in nodes:
    al=ALLOWED[n['kind']]
    if al is None: al=SITE_BY_TERRAIN[n['terrain']]
    if al: sites.append({'id':'site-'+n['id'],'node':n['id'],'allowed':al,'footprint':'3x3','occupiedBy':None})
data={'version':1,'units':{'xy':'אמה משחקית','z':'אמה; גובה הקרקע יחסית לקרקע העזרה (J-city = 0). W1 = +23 (יומא לא, א); השאר המחשה'},'nodes':nodes,'edges':edges,'sites':sites,
 'origins':{'O-N':{'groupsPerWindow':4},'O-W':{'groupsPerWindow':6},'O-S':{'groupsPerWindow':6},'O-SW':{'groupsPerWindow':4}},
 'gates':{'G-N':{'capacityPerStep':4},'G-S':{'capacityPerStep':6},'G-W':{'capacityPerStep':4}},
 'springs':{'S2':{'jarsPerStep':3},'W1':{'jarsPerStep':4}},
 'speed':SPEED,'baseStepAmot':200,'aqueduct':{'from':'W1','to':'J-city','sourceZ':23,'targetZ':0,'totalDrop':23,'route':['W1','W2','W3','W4','G-S','J-city'],'waterZ':[23,20,16,12,3,0],'minSlopePer10':0.1},'lookouts':['W4','R5','Q3']}
import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','docs','specs','otef-map-v1.json')
json.dump(data,open(OUT,'w'),ensure_ascii=False,indent=1)
print(len(nodes),'nodes',len(edges),'edges',len(sites),'sites')
for e in edges: print(e['id'],e['a'],e['b'],e['length'],e['dz'],e['width'],e['surface'])

# בדיקת האמה: מפלס המוצא פחות מפלס היעד = totalDrop, והקרקע בתוואי מאפשרת ירידה רציפה עם גשר/מנהרה
aq=data['aqueduct']; zz={n['id']:n['z'] for n in nodes}
assert zz[aq['from']]-zz[aq['to']]==aq['totalDrop']==23
# פרופיל האמה: מפלס המים בכל צומת בתוואי יורד תמיד, ובכל מקטע לפחות השיפוע המינימלי; סוג המבנה לפי מים פחות קרקע (כמו ג2)
elen={frozenset((e['a'],e['b'])):e['length'] for e in edges}
prof=[]
for i,n in enumerate(aq['route']):
    w=aq['waterZ'][i]; d=w-zz[n]
    prof.append({'node':n,'ground':zz[n],'water':w,'structure':'bridge' if d>3 else ('tunnel' if d<-3 else 'channel')})
    if i:
        L=elen[frozenset((aq['route'][i-1],n))]; drop=aq['waterZ'][i-1]-w
        assert drop>=aq['minSlopePer10']*L/10,(n,drop,L)
assert aq['waterZ'][0]==aq['sourceZ'] and aq['waterZ'][-1]==aq['targetZ']
data['aqueduct']['profile']=prof
json.dump(data,open(OUT,'w'),ensure_ascii=False,indent=1)
print('aqueduct profile:',[(p['node'],p['ground'],p['water'],p['structure']) for p in prof])
