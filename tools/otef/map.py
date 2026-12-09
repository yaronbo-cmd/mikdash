# מפת עוטף ירושלים v1: צמתים, קשתות ואתרים. פלט: docs/specs/otef-map-v1.json + טבלה קצרה
import json, math
# id: (x, y, z, kind, region, terrain)   x,y באמות משחקיות (1 משבצת = 25), z באמות
N={
 'G-N':(500,120,40,'gate','gates','rock'), 'G-S':(500,520,36,'gate','gates','rock'), 'G-W':(380,320,38,'gate','gates','rock'),
 'J-city':(500,320,42,'junction','gates','paved'),
 'O-N':(500,-600,10,'origin','sheep','pasture'), 'O-W':(-700,320,-20,'origin','caravans','dirt'),
 'O-S':(450,1300,30,'origin','water','dirt'), 'O-SW':(-300,1100,5,'origin','roads','dirt'),
 'S1':(500,-400,14,'junction','sheep','pasture'), 'S2':(350,-250,20,'spring','sheep','pasture'), 'S3':(650,-250,22,'junction','sheep','pasture'),
 'S4':(500,-80,30,'site','sheep','pasture'), 'S5':(300,-60,26,'site','sheep','pasture'),
 'C1':(-450,320,-8,'khan','caravans','dirt'), 'C2':(-200,250,2,'junction','caravans','dirt'), 'C3':(-200,420,0,'site','caravans','mud'),
 'C4':(50,300,12,'site','caravans','dirt'), 'C5':(200,330,24,'woodChamber','caravans','paved'),
 'R1':(-200,900,10,'junction','roads','dirt'), 'R2':(-50,750,14,'site','roads','mud'), 'R3':(100,650,18,'site','roads','wadi'),
 'R4':(200,560,26,'site','roads','houses'), 'R5':(-100,600,12,'site','roads','rock'),
 'W1':(450,1050,32,'spring','water','dirt'), 'W2':(450,850,28,'site','water','dirt'), 'W3':(520,700,20,'site','water','wadi'),
 'W4':(480,600,30,'site','water','dirt'), 'W5':(650,760,24,'site','water','dirt'),
 'Q1':(650,420,34,'site','gates','houses'), 'Q2':(380,450,34,'site','gates','houses'), 'Q3':(650,220,38,'site','gates','houses'),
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
data={'version':1,'units':{'xy':'אמה משחקית','z':'אמה, מעל מפלס עזרה = 0 בערך'},'nodes':nodes,'edges':edges,'sites':sites,
 'origins':{'O-N':{'groupsPerWindow':4},'O-W':{'groupsPerWindow':6},'O-S':{'groupsPerWindow':6},'O-SW':{'groupsPerWindow':4}},
 'gates':{'G-N':{'capacityPerStep':4},'G-S':{'capacityPerStep':6},'G-W':{'capacityPerStep':4}},
 'springs':{'S2':{'jarsPerStep':3},'W1':{'jarsPerStep':4}},
 'speed':SPEED,'baseStepAmot':200,'aqueduct':{'from':'W1','to':'J-city','totalDrop':23}}
json.dump(data,open('../../docs/specs/otef-map-v1.json','w'),ensure_ascii=False,indent=1)
print(len(nodes),'nodes',len(edges),'edges',len(sites),'sites')
for e in edges: print(e['id'],e['a'],e['b'],e['length'],e['dz'],e['width'],e['surface'])
