/* ── ptach (30.12.2026) ── the loading page: there is no bar. A dark night on the Temple Mount and one ember on the altar; it catches, the courts come out of the dark in
 * the light of the fire, the sparks lay the House course after course as the game comes in, and the smoke of the Tamid goes up straight: how high it stands is how far the
 * loading is. At the end the sun comes down the gold of the front. ירון 30.12: "העזרות נראות קרטון אפור ולא בית מפואר... שיראו את העשן של התמיד עולה תוך כדי ההטענה... תסקרן אותי כשאני
 * רואה את זה בפעם הראשונה ושיהיה מעניין בפעם השנייה". So the next opening is another one: 0 dawn · 1 evening, and the lights of the feast · 2 a night of rain, the fire that
 * the rain does not put out and the pillar that the wind does not bend (Avot 5:5) · then again. ?ptach=0…2 = one of them.
 * The pictures are the game's own building, stone for stone, under real light (tools/ptach): one picture for each light, added together here, so every hour comes out of the same eight.
 * Put into page.html by build.mjs, before the game's script, so it runs while that one is still on its way. Old syntax on purpose. It draws in a worker, so it goes on while the
 * page is busy building; where there is no worker, in the page. ?teina=yashan = the bar of before. (The House of points of yesterday: src/teina-or.js.)
 *   window.__TEINA(p) — main.js says how far the building is, 0 … 1 */
(function () {
  var box = document.getElementById('load'), cv = document.getElementById('lor'), LEN = +'__LEN__' || 0;
  if (!box || !cv || /[?&#]teina=yashan\b/.test(location.search + location.hash)) return;
  var still = false; try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* */ }
  function painter(raf) {
    var c = null, g = null, W = 1, H = 1, D = 1, goal = 0, P = 0, end = 0, t0 = 0, last = 0, mode = 0, still = false, U = {}, pr, pp, T = [], ok = [], vb, N = 0, HB, T0, Q = 1, slow = 0, fr = 0, next = 0, seed = 1, fl = 0, flT = 3, smoke = 0, B = -0.08, tx = 0, fu = 0;
    var A = 2240 / 1032, KEYS = [], CF = null,
      // the three eyes (tools/ptach/lay.py): where the altar's fire stands in the picture, how big it is there and how far (30 / amot), the horizon, the middle for a tall page, the lamps, the sun that sets
      CFG = [{ k: ['fire0', 'moon0', 'map', 'fire1', 'moon1', 'fire', 'moon', 'sky', 'east'], first: 3, all: 8, FP: [0.5746, 0.770, 0.80, 0.2055], HZ: 0.20, cx: 0.40 },
        { k: ['fire', 'moon', 'map', 'sky', 'west', 'la0', 'la1', 'la2', 'la3', 'win'], first: 5, all: 5, FP: [0.4011, 0.6631, 0.645, 0.1256], HZ: 0.177, cx: 0.34, LP: [0.5430, 0.6729, 0.6124, 0.5636, 0.6556, 0.7357, 0.7044, 0.6007], LS: [0.75, 0.58, 0.80, 0.60], SU: [0.09, 0.145] },
        { k: ['fire0', 'moon0', 'map', 'fire', 'moon', 'sky', 'east'], first: 3, all: 6, FP: [0.5634, 0.8315, 0.76, 0.2087], HZ: 0.225, cx: 0.44 }];
    var VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var FS = `#version 300 es
precision highp float;out vec4 O;uniform sampler2D fire0,moon0,fire1,moon1,map,fire,moon,sky,east,west,la0,la1,la2,la3,win;
uniform vec4 R,V;uniform vec3 cF,cM,cS,cE,cW,cL,s0,s1,s2,cSm,cSl;uniform float B,SH,F,SL,ST,CL,RN,FL,RB,SS,MO,Z,WD,TX,GL,FU,HZ,WN;uniform vec2 PX;uniform vec4 FP,LI;uniform vec4 LP[2],LS;uniform vec2 SU;
const float A=2.17054;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float fb3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
vec3 de(vec3 c){c=pow(c,vec3(2.2));return c/max(1.-c,.012);}
vec3 tm(vec3 x){return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
// the pillar: x across it, y up from the fire
float pil(vec2 q){float w=.014+.060*pow(max(q.y,0.),.8);float up=q.y*4.4-R.z*.40;vec2 u=vec2(q.x/w,up);u.x+=(fb3(vec2(q.x*30.+3.,up*1.7))-.44)*1.5;float n=fb(vec2(u.x*1.05+9.,up*2.0)+.5*fb3(vec2(u.x*2.1,up*3.6)));float e=1.-smoothstep(.10,1.35,abs(u.x)+(.5-n)*.9);return e*smoothstep(.10,.80,n+.30*e);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),i=(px-V.xy)/V.zw;float t=R.z;
  // near things move more than far ones: the eye goes a little forward and to the side
  vec2 j=i;for(int k=0;k<4;k++){float d=texture(map,clamp(j,.002,.998)).r;j=i-(d-.12)*PX-(i-vec2(.47,.62))*(d-.12)*Z;}
  vec2 u=clamp(j,vec2(.001),vec2(.999));bool out1=j.y<0.;
  vec4 m=texture(map,u),f=texture(fire,u);float al=f.a,bu=1.,hh=max(m.g,m.b),dp=m.r;vec3 edge=vec3(0.);
  float fk=F*(1.+.10*sin(t*11.3)*sin(t*7.1)+.10*(n2(vec2(t*6.,3.))-.5));vec3 mo=cM+FL*vec3(.55,.62,.85),fr=de(f.rgb),ml=de(texture(moon,u).rgb);
#if MODE!=1
  // the House is laid course after course: first the Heichal (m.g, narrow), then the Ulam before it (m.b, wide): "narrow behind and wide in front, like a lion", Middot 4:7
  vec4 f0=texture(fire0,u);float d0=(m.a-.5)*2.,e1=9.,e2=9.,b1=1.,b2=1.,r1=0.,r2=0.;
  if(m.b>.004){float c=floor(m.b*46.)/46.;r2=h1(vec2(floor(u.x*90.+mod(floor(m.b*46.),2.)*.5),c*46.));e2=B-(MODE==0?.54+(c+r2*.05)*.5:c+r2*.05);b2=smoothstep(-.005,.005,e2);}else b2=MODE==0?smoothstep(.62,1.05,B):smoothstep(.1,.95,B);
  vec3 fq=de(f0.rgb),mq=de(texture(moon0,u).rgb);float aq=f0.a;
#if MODE==0
  if(m.g>.004){float c=floor(m.g*46.)/46.;r1=h1(vec2(floor(u.x*90.+mod(floor(m.g*46.),2.)*.5),c*46.+7.));e1=B-(c+r1*.05)*.48;b1=smoothstep(-.005,.005,e1);}else b1=smoothstep(.12,.5,B);
  b1*=FU;vec4 f1=texture(fire1,u);fq=mix(fq,de(f1.rgb),b1);mq=mix(mq,de(texture(moon1,u).rgb),b1);aq=mix(aq,f1.a,b1);
#endif
  b2*=FU;fr=mix(fq,fr,b2);ml=mix(mq,ml,b2);al=mix(aq,al,b2);bu=m.b>.004?(MODE==0&&m.g>.004?max(b1*.9,b2):b2):MODE==0&&m.g>.004?b1:1.;hh=m.b>.004&&b2>.5?m.b:MODE==0?max(m.g,m.b*b2):m.b;dp=mix(d0,m.r,max(b2,m.g>.004?b1:0.));
  edge=vec3(1.,.52,.14)*1.5*(exp(-abs(e2-.007)*110.)*step(-.004,e2)*(.5+r2)+exp(-abs(e1-.007)*110.)*step(-.004,e1)*(.5+r1)*(1.-b2))*step(B,1.08);
#endif
  if(out1)al=0.;
  vec3 L=fr*cF*fk+ml*mo+de(texture(sky,u).rgb)*cS*mix(mix(.95,.3,smoothstep(.02,.2,dp)),1.,bu)+edge;
#if MODE==1
  L+=de(texture(west,u).rgb)*cW+cL*(de(texture(la0,u).rgb)*LI.x+de(texture(la1,u).rgb)*LI.y+de(texture(la2,u).rgb)*LI.z+de(texture(la3,u).rgb)*LI.w)+de(texture(win,u).rgb)*vec3(1.6,.8,.28)*WN;
#else
  float sl=SL>=1.?0.:smoothstep(SL-.01,SL+.10,hh>.004?hh:mix(.0,.32,1.-u.y)-.02);L+=de(texture(east,u).rgb)*cE*sl;
#endif
  L+=vec3(1.,.55,.2)*exp(-abs((hh>.004?hh:9.)-SL-.03)*40.)*GL;
  // the sky, from the horizon (y .5 of the picture) up
  float y=clamp((HZ-i.y)/(HZ*1.1+.16),0.,1.);vec3 S=mix(s2,s1,smoothstep(0.,.36,y));S=mix(S,s0,smoothstep(.22,1.,y));vec2 q=vec2(i.x*A,i.y);
  vec2 sg=floor(q*95.);float sr=h1(sg);vec2 so=(fract(q*95.)-.5)-(vec2(h1(sg+3.),h1(sg+8.))-.5)*.7;float star=step(.935,sr)*exp(-dot(so,so)*(90.-sr*20.))*(.55+.45*sin(t*(1.+3.*h1(sg+1.))+sr*90.))*(.3+3.*pow(h1(sg+5.),4.));
  float mw=exp(-pow((q.x*.55+q.y-.95)*3.4,2.))*fb3(q*5.);S+=ST*(vec3(.85,.9,1.)*star*1.4+vec3(.10,.12,.2)*mw*.42);
  if(MO>0.){vec2 mp=vec2(.13*A,.17);float r=length(q-mp);S+=MO*(vec3(1.,.96,.85)*smoothstep(.034,.0315,r)*(1.05-.35*fb3(q*60.))+vec3(.42,.5,.75)*(exp(-r*9.)*.30+exp(-r*2.6)*.08));}
  float su=length((q-vec2(SU.x*A,SU.y))*vec2(1.,1.5));S+=SS*(vec3(1.,.42,.12)*exp(-su*3.2)*1.2+vec3(1.,.75,.4)*exp(-su*11.)*2.);
  float cl=0.;if(CL>0.){vec2 cq=vec2(q.x*1.1+t*.010*(1.+6.*RN),q.y*3.3/(1.+.8*q.y));float n=fb(cq*1.7+4.+.6*fb3(cq*2.6-t*.01));cl=smoothstep(mix(.60,.30,CL),mix(.86,.66,CL),n);float ed=clamp(n-fb3(cq*1.7+vec2(4.02,3.84)),-.3,.3);S=mix(S,mix(cSl,s1*.8+cSl*.15,smoothstep(.1,.95,cl))*(1.+ed)+FL*vec3(.5,.55,.8)*(.4+cl),cl*.86);}
  if(RB>0.){float r=length((q-vec2(1.36,.72)));float k=(r-.60)/.06;if(k>0.&&k<1.){vec3 rb=clamp(vec3(1.5-abs(k*4.-3.6),1.4-abs(k*4.-2.1),1.5-abs(k*4.-.7)),0.,1.);S+=rb*RB*.30*smoothstep(0.,.2,k)*smoothstep(1.,.8,k)*smoothstep(HZ+.03,HZ-.05,i.y);}}
  vec3 C=mix(S,L,al);
  // a breath of haze over the far city
  float dz=al*(1.-smoothstep(.012,.062,dp));C=mix(C,s2*.9,dz*.40);
  // the smoke: lit from below by the fire, from the side by the hour
  vec2 z=vec2((i.x-FP.x)*A,FP.y-i.y)/FP.z;float oc=1.-smoothstep(1.03,1.06,m.r/FP.w);   // (what stands nearer than the altar hides its fire)
  if(z.y>0.&&abs(z.x)<.035+.17*z.y&&SH>0.){float d=pil(z);float tp=1.-smoothstep(SH-.10-.05*n2(z*30.),SH,z.y);d*=tp*smoothstep(0.,.05,z.y)*oc;float e=pil(z+vec2(.012,.006))*tp;float li=clamp(.5+(d-e)*1.3,0.,1.6);
    vec3 sc=cSm*(.35+li)+vec3(1.,.40,.10)*F*(1.5*exp(-z.y*7.)+.12*exp(-z.y*1.6))*(.5+li)+FL*vec3(.4,.45,.6);C=mix(C,sc,clamp(d*.80,0.,.86)*mix(1.,.72,smoothstep(.3,1.2,z.y)));}
  // the fire
  vec2 w=vec2(z.x,z.y+.012);if(abs(w.x)<.09&&w.y>-.03&&w.y<.24){float hgt=.050+.055*F;vec2 k=vec2(w.x/.030,w.y/hgt);float n=fb(vec2(k.x*1.5,k.y*1.6-t*2.6));float n3=fb3(vec2(k.x*3.+5.,k.y*2.2-t*4.));float s=1.-abs(k.x)*(.72+.6*k.y)-k.y*.72+(n-.46)*1.5*(.25+k.y)+(n3-.45)*.5;s*=smoothstep(-.16,.04,k.y)*oc;float a=smoothstep(.08,.55,s)*F;C+=(vec3(1.,.22,.03)*a+vec3(1.,.55,.10)*smoothstep(.3,.85,s)*F+vec3(1.,.85,.5)*smoothstep(.65,1.2,s)*F)*1.7;}
  float r=length(vec2(z.x,(z.y-.02)*1.05));C+=vec3(1.,.40,.10)*F*oc*(exp(-r*26.)*.55+exp(-r*6.5)*.13)*(1.-.75*smoothstep(0.,.6,cS.r));
  // the ember, before it catches
  C+=vec3(1.,.3,.05)*exp(-pow(length(vec2(z.x,z.y))*150.,1.3))*WD*oc;
#if MODE==1
  // the lamps of the women's court, one after another
  for(int k=0;k<4;k++){vec2 lp=k==0?LP[0].xy:k==1?LP[0].zw:k==2?LP[1].xy:LP[1].zw;float li=LI[k];if(li>0.){vec2 g=(vec2((i.x-lp.x)*A,i.y-lp.y+.012*LS[k]))/LS[k];g.x*=1.-.35*smoothstep(0.,.03,abs(g.x));float r=length(g);C+=vec3(1.,.55,.18)*li*(exp(-r*46.)*1.5+exp(-r*9.)*.16)*(1.+.08*sin(t*(9.+float(k)*2.)));}}
#endif
  if(RN>0.){vec2 a=vec2(q.x+q.y*.13,q.y);float s=0.;for(int k=0;k<3;k++){float fk2=float(k),sc=55.+38.*fk2;float rx=a.x*sc,rc=h1(vec2(floor(rx),fk2*7.+2.));vec2 rq=vec2(rx,a.y*(2.6+fk2+1.4*rc)+rc*37.-mod(t,60.)*(5.+1.6*fk2+2.*rc));vec2 ri=floor(rq);float r2=h1(vec2(rc*91.7+fk2*3.1,mod(ri.y,59.)*.731+rc*13.));float rw=clamp(1.25*sc/R.y,.22,.5);s+=step(.74,r2)*(.22/rw)*smoothstep(rw,rw*.2,abs(fract(rq.x)-.5))*smoothstep(0.,.5,fract(rq.y))*smoothstep(1.,.6,fract(rq.y))*(.5-.12*fk2);}C+=s*RN*(vec3(.10,.13,.2)+cF*F*.10*exp(-r*3.)+FL*.5);}
  // a quiet place for the words
  vec2 sp=px/R.xy;float tz=R.w>.5?smoothstep(1.,0.,length((sp-vec2(.81,.48))/vec2(.31,.85))):smoothstep(.42,.72,sp.y);C*=1.-TX*tz*(R.w>.5?.74:.93);if(R.w<.5)C+=TX*tz*vec3(.004,.007,.02);
  if(R.w<.5)C*=1.-.96*smoothstep(.86,1.,i.y);vec2 v=sp-.5;C*=(1.-.42*dot(v,v))*smoothstep(-.05,.4,t);O=vec4(tm(C)+(h1(px+fract(t))-.5)/200.,1.);}`;
    var PV = `#version 300 es
in vec4 a;uniform vec4 R,V,FP;uniform vec2 PX;uniform float Z,D;out float al;out float ht;
// a: where it goes (picture), its own number, when it left the fire
void main(){float t=R.z,s=a.z,u=(t-a.w);vec2 f=FP.xy-vec2(0.,.012),i;float A=2.17054;
 if(s<2.){float T=1.5+1.1*fract(s*7.),k=clamp(u/T,0.,1.),e=k*k*(3.-2.*k),w=1.-e;float g=6.283*fract(s*13.)+t*2.+k*5.;vec2 up=f+vec2(sin(g)*(.012+.05*k),-(.22+.5*fract(s*31.))*sin(k*1.57))*FP.z;i=mix(up,a.xy,e*e);al=u<0.||k>=1.?0.:min(k*8.,1.)*(1.-.5*e)*(1.-smoothstep(.93,1.,k));ht=1.-e*.6;}
 else{float n=s-2.,T=1.6+2.2*fract(n*17.),k=fract(t/T+n*37.),b=floor(t/T+n*37.),r=fract(sin(b*12.9+n*78.2)*4375.5);i=f+FP.z*vec2((r-.5)*.05+sin(t*2.+n*40.+k*6.)*.02*k+(r-.5)*.10*k,-k*(.18+.34*fract(r*9.)));al=(1.-k)*a.w*(.4+.6*fract(r*5.));ht=1.-k*.7;}
 i+=.10*PX;vec2 p=V.xy+i*V.zw;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);gl_PointSize=D*(s<2.?5.2:3.6)*(.7+.6*fract(s*51.));}`;
    var PF = `#version 300 es
precision mediump float;in float al;in float ht;out vec4 O;void main(){float r=length(gl_PointCoord-.5)*2.;float g=exp(-r*r*5.)*al;O=vec4(mix(vec3(1.,.38,.06),vec3(1.,.82,.45),ht)*g*1.2,g*.0);}`;
    function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    function sm(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
    function mix(a, b, k) { var o = [], i; for (i = 0; i < a.length; i++) o.push(a[i] + (b[i] - a[i]) * k); return o; }
    function prog(v, f, at) { var p = g.createProgram(); [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].forEach(function (x) { var s = g.createShader(x[0]); g.shaderSource(s, x[1]); g.compileShader(s); g.attachShader(p, s); if (!g.getShaderParameter(s, g.COMPILE_STATUS) && self.console) console.warn('ptach', g.getShaderInfoLog(s)); }); g.bindAttribLocation(p, 0, at); g.linkProgram(p); var n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS), i, o = {}; for (i = 0; i < n; i++) { var a = g.getActiveUniform(p, i); o[a.name] = [g.getUniformLocation(p, a.name), a.type]; } return { p: p, u: o }; }
    function set(q, k, v) { var u = q.u[k]; if (!u) return; if (typeof v === 'number') g.uniform1f(u[0], v); else g['uniform' + v.length + 'fv'](u[0], v); }
    // the hours: the colour of every light, and of the sky from above down to the houses
    var lit = [];
    var NIGHT = { M: [0.05, 0.07, 0.135], S: [0.012, 0.018, 0.04], s0: [0.002, 0.004, 0.018], s1: [0.006, 0.014, 0.05], s2: [0.016, 0.035, 0.095], sm: [0.05, 0.065, 0.11], cl: [0.012, 0.02, 0.05], ST: 1 };
    var PRE = { M: [0.02, 0.03, 0.06], S: [0.13, 0.14, 0.26], s0: [0.02, 0.045, 0.17], s1: [0.16, 0.13, 0.32], s2: [0.62, 0.27, 0.24], sm: [0.20, 0.17, 0.27], cl: [0.50, 0.20, 0.24], ST: 0.25 };
    var DAY = { M: [0, 0, 0], S: [0.27, 0.29, 0.40], s0: [0.10, 0.24, 0.62], s1: [0.38, 0.47, 0.76], s2: [1.0, 0.66, 0.46], sm: [0.62, 0.56, 0.58], cl: [1.15, 0.74, 0.56], ST: 0 };
    var GOLD = { M: [0, 0, 0], S: [0.30, 0.25, 0.34], s0: [0.07, 0.12, 0.38], s1: [0.50, 0.27, 0.35], s2: [1.25, 0.50, 0.17], sm: [0.52, 0.34, 0.33], cl: [1.1, 0.42, 0.22], ST: 0 };
    var RAIN = { M: [0.03, 0.04, 0.07], S: [0.035, 0.045, 0.075], s0: [0.004, 0.007, 0.018], s1: [0.012, 0.019, 0.036], s2: [0.03, 0.043, 0.072], sm: [0.09, 0.105, 0.14], cl: [0.035, 0.045, 0.07], ST: 0 };
    function between(a, b, k) { var o = {}; for (var i in a) o[i] = typeof a[i] === 'number' ? a[i] + (b[i] - a[i]) * k : mix(a[i], b[i], k); return o; }
    function draw(now) {
      raf(draw); if (!g || !N) return; for (var q0 = 0, need = CF.first; q0 < need; q0++) if (!ok[q0]) return; if (now - last < 15) return; var dt = Math.min(0.1, (now - last) / 1000), i; last = now; now /= 1000; if (!t0) { t0 = now; dt = 0.016; } var t = now - t0;
      // (where the machine is slow it draws fewer points of the picture)
      if (t > 1 && !end) { slow += dt; if (++fr >= 20) { if (slow / fr > 0.045 && Q > 0.5) { Q *= 0.8; size(); } slow = fr = 0; } }
      if (goal >= 1) { end = end || t; P = Math.min(1, P + dt * Math.max(0.8, (1 - P) * 3)); } else { P += Math.max(0, goal - P) * Math.min(1, dt * 1.4); if (P < goal + 0.08 && P < 0.96) P += dt * 0.008; }
      var full = true; for (q0 = 0; q0 <= CF.all && q0 < KEYS.length; q0++) if (!ok[q0]) full = false; var F = still ? 1 : sm(0.9, 1.5, t) * (1 + 0.9 * Math.exp(-Math.pow((t - 1.55) * 3.2, 2))), h, u = { WD: (sm(0, 0.5, t) * (0.65 + 0.35 * Math.sin(t * 9)) + 1.6 * sm(0.55, 0.95, t)) * (1 - sm(1, 1.4, t)), CL: 0.3, RN: 0, RB: 0, SS: 0, MO: 0, SL: 1, E: 0, W: 0, L: [0, 0, 0], GL: 0 }, fast = end ? sm(0, 1.25, t - end) : 0;
      var want = 1.12 * sm(0.03, 0.66, P); if (mode === 1) want = 1.2;
      if (!full) want = 0; B += Math.max(0, want - B) * Math.min(1, dt * (end ? 5 : 1.3)); if (mode === 1 && full) B = 1.2;
      if (mode === 0) { h = between(NIGHT, PRE, sm(0.45, 0.8, P)); h = between(h, DAY, Math.max(0.55 * sm(0.78, 1, P), fast)); u.SL = 1 - 1.25 * Math.max(fast, 0.42 * sm(0.80, 0.99, P)); u.E = 1; u.CL = 0.34; u.GL = u.SL < 1 && u.SL > -0.1 ? 0.8 : 0; }
      else if (mode === 1) { h = between(GOLD, PRE, sm(0.1, 0.42, P)); h.s2 = mix(GOLD.s2, h.s2, 0.6 + 0.4 * (1 - sm(0.1, 0.5, P))); h = between(h, NIGHT, sm(0.38, 0.72, P)); u.W = 1 - sm(0.02, 0.36, P); u.SS = 1 - sm(0.05, 0.5, P); u.CL = 0.42 * (1 - 0.5 * sm(0.4, 0.8, P)); 
        // (the full moon of the feast comes up in the east, behind whoever looks: one sees its light on the front, not itself. The four lamps are lit one after another, Sukka 5:2, the last when all is loaded)
        h.M = mix(h.M, [0.11, 0.14, 0.24], sm(0.5, 0.85, P)); var la = 0, q4; u.LI = [0, 0, 0, 0]; for (i = 0; i < 4; i++) { q4 = i < 3 ? P > [0.42, 0.60, 0.78][i] : end && t > end + 0.1; if (q4 && !lit[i]) lit[i] = t; if (lit[i]) { u.LI[i] = sm(0, i < 3 ? 0.5 : 0.7, t - lit[i]) * (1 + 0.9 * Math.exp(-Math.pow((t - lit[i] - 0.45) * 3, 2))); la += u.LI[i] * (i < 3 ? 0.18 : 0.5); } }
        u.L = [1.25, 0.60, 0.20]; u.WN = 0.35 * sm(0.4, 0.8, P) + (lit[3] ? 1.5 * sm(0.35, 1.2, t - lit[3]) : 0); h.s2 = mix(h.s2, [0.13, 0.065, 0.075], Math.min(1, la) * 0.8); }
      else { var cr = Math.max(0.5 * sm(0.80, 0.98, P), fast); h = between(RAIN, DAY, cr); u.CL = 0.95 - 0.5 * cr; u.RN = sm(0, 0.6, t) * (1 - fast) * (1 - 0.6 * sm(0.8, 1, P)); u.RB = fast; u.SL = 1 - 1.25 * fast; u.E = 1; u.GL = fast > 0 && fast < 0.95 ? 0.6 : 0; if (t > flT && !fast && !still) { fl = 1; flT = t + 3.5 + 5 * rnd(); } fl *= Math.pow(0.0025, dt); if (fl > 0.25 && fl < 0.36) fl = 0.75 * (rnd() < 0.5 ? 1 : 0.4); }
      var day = mode === 1 ? 0 : fast, cF = [1.25, 0.50, 0.135].map(function (x) { return x * (1 - 0.72 * day) * (mode === 1 ? 0.45 + 0.55 * sm(0.1, 0.5, P) : 1); });
      smoke += ((sm(1.2, 3.2, t) * 0.22 + 1.35 * P) - smoke) * Math.min(1, dt * (end ? 2.2 : 0.9));
      // the picture on the page: a wide page sees all of it across, a tall one comes near to the House and has the words under it
      var wide = W > H * 1.05, zo = still ? 1 : 1 + 0.045 * sm(0, 14, t) + 0.03 * fast, w, hh, x, y; if (wide) { hh = Math.max(H / 0.985, W / A); w = hh * A; if (w > W * 1.0) { if (W / H < 1.95) { hh = Math.min(hh, Math.max(W * 0.60, H * 0.92)); w = hh * A; } } w *= zo; hh *= zo; x = Math.max(W - w, Math.min(0, -(w - W) * 0.62)); y = H - hh * (hh > H ? 1 - 0.75 * (hh - H) / hh : 1); } else { hh = Math.min(W * 1.0, H * 0.56) * zo; w = hh * A; x = W * 0.5 - CF.cx * w; y = H * 0.12; }
      var full4 = [W, H, t, wide ? 1 : 0], V = [x, y, w, hh], sway = still ? 0 : 1, PX = [0.020 * Math.sin(t * 0.22) * sway, 0.006 * Math.sin(t * 0.17 + 1) * sway];
      tx += end && t > end + 0.3 ? -tx * Math.min(1, dt * 5) : (1 - tx) * Math.min(1, dt * 0.9);   // (dark behind the words, as long as there are words)
      g.viewport(0, 0, c.width, c.height); g.disable(g.BLEND); g.useProgram(pr.p); g.bindBuffer(g.ARRAY_BUFFER, vb[0]); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      for (i = 0; i < KEYS.length; i++) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, T[i]); if (pr.u[KEYS[i]]) g.uniform1i(pr.u[KEYS[i]][0], i); }
      var dim = sm(0, 1.4, t), k3 = function (a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }, un = { R: [c.width, c.height, t, wide ? 1 : 0], V: V.map(function (q) { return q * c.width / W; }), cF: cF, cM: k3(h.M, 0.35 + 0.65 * dim), cS: h.S, cE: k3([1.25, 0.66, 0.29], u.E), cW: k3([1.5, 0.56, 0.2], u.W), cL: u.L, s0: h.s0, s1: h.s1, s2: h.s2, cSm: h.sm, cSl: h.cl, B: B, SH: smoke, F: F, SL: u.SL, ST: h.ST, CL: u.CL, RN: u.RN, FL: mode === 2 ? fl : 0, RB: u.RB, SS: u.SS, MO: u.MO, Z: 0.05 * sm(0, 16, t) * sway, WD: u.WD, TX: tx, FU: fu = full ? (mode === 1 ? 1 : Math.min(1, fu + dt * 2.5)) : 0, GL: u.GL, FP: CF.FP, HZ: CF.HZ, WN: u.WN || 0, LI: u.LI || [0, 0, 0, 0], LS: CF.LS || [1, 1, 1, 1], SU: CF.SU || [0, 0], PX: PX };
      for (i in un) set(pr, i, un[i]); if (CF.LP && pr.u['LP[0]']) g.uniform4fv(pr.u['LP[0]'][0], CF.LP); g.drawArrays(g.TRIANGLES, 0, 3);
      // the sparks: those that build, and those that only rise
      if (F > 0.2) { var lead = B + 0.05, chg = false; if (mode !== 1) while (next < N && HB[next] < lead) { T0[next * 4 + 3] = t + rnd() * 0.25 - (end ? 0.8 : 0); next++; chg = true; } g.useProgram(pp.p); g.bindBuffer(g.ARRAY_BUFFER, vb[1]); for (i = N; i < N + 90; i++) T0[i * 4 + 3] = Math.min(1.2, F) * (mode === 2 ? 0.7 : 1); g.bufferSubData(g.ARRAY_BUFFER, 0, T0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); for (i in un) set(pp, i, un[i]); set(pp, 'D', Math.min(c.width, c.height) / 420 * (wide ? 1 : 1.1)); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.POINTS, 0, N + 90); }
    }
    function tex(k, im) { g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, T[k]); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); ok[k] = 1; if (im.close) im.close(); }
    function pic(k, d, then) { function done(im) { try { tex(k, im); } catch (e) { /* */ } then(); } try { var b = atob(d), u = new Uint8Array(b.length), i; for (i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); createImageBitmap(new Blob([u], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(done, then); } catch (e) { if (typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { done(im); }; im.src = 'data:image/webp;base64,' + d; } } }
    function size() { if (!c) return; var k = Math.min(1, 1500 / Math.max(W, H)) * Q; c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k)); }
    return function (m) {
      if (m.c) { c = m.c; g = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) return; mode = m.mode; CF = CFG[mode]; KEYS = CF.k; pr = prog(VS, FS.replace('es\n', 'es\n#define MODE ' + mode + '\n'), 'p'); pp = prog(PV, PF, 'a'); if (mode === 1) tx = 0.8; still = !!m.still; seed = m.seed || 7;
        var i, b = atob(m.d), v = function (o) { return (b.charCodeAt(o) | b.charCodeAt(o + 1) << 8) / 65535; }; N = b.length / 6; T0 = new Float32Array((N + 90) * 4); HB = new Float32Array(N);
        for (i = 0; i < N + 90; i++) { if (i < N) { T0[i * 4] = v(i * 6); T0[i * 4 + 1] = v(i * 6 + 2); HB[i] = v(i * 6 + 4) * 1.05; } T0[i * 4 + 2] = i < N ? 0.001 + 0.998 * rnd() : 2 + 0.998 * rnd(); T0[i * 4 + 3] = i < N ? 1e6 : 1; }
        vb = [g.createBuffer(), g.createBuffer()]; g.bindBuffer(g.ARRAY_BUFFER, vb[0]); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, vb[1]); g.bufferData(g.ARRAY_BUFFER, T0, g.DYNAMIC_DRAW);
        KEYS.forEach(function (n, k) { T[k] = g.createTexture(); g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, T[k]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); [[g.TEXTURE_MIN_FILTER, n === 'map' ? g.NEAREST : g.LINEAR], [g.TEXTURE_MAG_FILTER, n === 'map' ? g.NEAREST : g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(function (q) { g.texParameteri(g.TEXTURE_2D, q[0], q[1]); }); });
        // (first the three that the first second needs, then the others one by one)
        var n0 = CF.first, k0 = n0, left = n0, one = function () { if (k0 < KEYS.length) { var k = k0++; pic(k, m.i[k], one); } }; for (i = 0; i < n0; i++) pic(i, m.i[i], function () { if (!--left) one(); }); size(); raf(draw); }
      if (m.w) { W = m.w; H = m.h; size(); last = 0; }
      if (m.p != null && m.p > goal) goal = m.p;
      if (m.off && g) { var x = g.getExtension('WEBGL_lose_context'); g = null; if (x) x.loseContext(); }
    };
  }
  // which opening this is: another one each time
  var mode = 0, mq = /[?&#]ptach=(\d)/.exec(location.search + location.hash); if (mq) mode = +mq[1] % 3; else try { mode = (+localStorage.getItem('mikdash_ptach') || 0) % 3; localStorage.setItem('mikdash_ptach', String((mode + 1) % 3)); } catch (e) { /* storage */ }
  box.className += ' p' + mode;
  var DATA = '', PICS = null, send = null, wait = [], wk = null, url = '';
  function say(m) { if (send) send(m); else wait.push(m); }
  function size() { var r = Math.min(window.devicePixelRatio || 1, 2); say({ w: Math.max(1, Math.round(innerWidth * r)), h: Math.max(1, Math.round(innerHeight * r)) }); }
  function go(f, c, t) { if (send) return; send = f; var m = { c: c, d: DATA, i: PICS, still: still, mode: mode, seed: 1 + Math.floor(Math.random() * 1e6) }; if (t) wk.postMessage(m, [c]); else f(m); DATA = ''; PICS = null; for (var i = 0; i < wait.length; i++) f(wait[i]); wait = []; }
  function here() { if (!send) go(painter(function (f) { if (box.isConnected !== false) requestAnimationFrame(f); }), cv, false); }
  size(); addEventListener('resize', size);
  // (the pictures of this opening lie after this script, each opening by itself: it begins as soon as its own have come)
  (function wait4() { var el = document.getElementById('pt' + mode), a; if (!el || (!el.nextSibling && document.readyState === 'loading')) { if (document.getElementById('load')) setTimeout(wait4, 25); return; } a = el.textContent.split(' '); DATA = a[0]; PICS = a.slice(1); el.textContent = ''; start(); })();
  function start() {
  // (the worker first says that it is alive, and can draw: a canvas once given cannot be had back)
  try {
    if (!cv.transferControlToOffscreen || !window.Worker) throw 0;
    url = URL.createObjectURL(new Blob(['var f=(' + painter + ')(function(k){self.requestAnimationFrame?requestAnimationFrame(k):setTimeout(function(){k(performance.now())},33)});onmessage=function(e){f(e.data)};var o=0;try{var q=new OffscreenCanvas(1,1).getContext("webgl2");o=q?1:0;if(q){q=q.getExtension("WEBGL_lose_context");if(q)q.loseContext()}}catch(e){}postMessage(o)'], { type: 'text/javascript' }));
    wk = new Worker(url); wk.onerror = function () { here(); };
    wk.onmessage = function (e) { if (send) return; if (!e.data) { here(); return; } try { go(function (m) { wk.postMessage(m); }, cv.transferControlToOffscreen(), true); } catch (x) { here(); } };
    setTimeout(here, 1500);
  } catch (e) { here(); }
  }
  // how much of the game has come: the length of its script, that grows here as it comes; the first half of the House is this, the second is the building itself
  var far = 0; function tell(p) { if (p > far) { far = p; say({ p: p }); } }
  var iv = setInterval(function () {
    var s = document.getElementById('app'), k, L = 0; if (s) for (k = s.firstChild; k; k = k.nextSibling) L += k.length || 0; if (LEN) tell(0.5 * Math.min(1, L / LEN));
    if (!document.getElementById('load')) { clearInterval(iv); removeEventListener('resize', size); say({ off: 1 }); if (wk) setTimeout(function () { wk.terminate(); }, 200); if (url) URL.revokeObjectURL(url); }
  }, 150);
  window.__TEINA = function (p) { tell(0.5 + 0.5 * p); };
  /* ── uvdot (30.12.2026) ── true facts, already while the game is on its way. ירון 30.12: "אני צריך מאות כאלה טקסטי מידע מאומתים שיהיה מעניין ולא יחזור על עצמו".
   * All of content/facts.json (tools/uvdot.py). What was shown is kept in this browser under one name for every build and link (SEEN, also read by the game's own
   * facts, src/game/facts.js): nothing comes twice until all of them were seen. */
  var FX = '__UVDOT__', SEEN = 'mikdash_uvdot';
  try { FX = JSON.parse(FX); } catch (e) { FX = []; }
  function fact() {
    var el = document.getElementById('load'), i, a, seen = [], has = {}, left = []; if (!el || !FX.length || /\bgone\b/.test(el.className)) return;
    try { seen = JSON.parse(localStorage.getItem(SEEN) || '[]'); if (!Array.isArray(seen)) seen = []; } catch (e) { seen = fact.mem || []; }
    for (i = 0; i < seen.length; i++) has[seen[i]] = 1;
    for (i = 0; i < FX.length; i++) if (!has[FX[i][0]]) left.push(FX[i]);
    if (!left.length) { seen = seen.slice(-60); has = {}; for (i = 0; i < seen.length; i++) has[seen[i]] = 1; for (i = 0; i < FX.length; i++) if (!has[FX[i][0]]) left.push(FX[i]); if (!left.length) left = FX; }   // (all were seen: over again, the last ones last)
    a = left[Math.floor(Math.random() * left.length)]; if (!fact.on) { fact.on = 1; for (i = 0; i < left.length; i++) if (left[i][0] === ['u_s023', 'f_nashim_light', 'f_karnot_smoke'][mode]) a = left[i]; }   /* (the first one tells what is seen behind it, once) */ seen.push(a[0]); fact.mem = seen; try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) { /* storage */ }
    window.__UVDA = { id: a[0], he: a[1], ref: a[2] };
    var inn = el.querySelector('.inner'), b = inn.querySelector('.fx-boot'), first = !b; if (first) { b = document.createElement('div'); b.className = 'fx-boot'; inn.appendChild(b); }
    function put() { b.textContent = ''; [['b', 'פרט אמיתי · טיוטה'], ['span', a[1]], ['small', a[2]]].forEach(function (k) { var e = document.createElement(k[0]); e.textContent = k[1]; b.appendChild(e); }); b.style.opacity = 1; }
    if (first) put(); else { b.style.opacity = 0; setTimeout(put, 450); }
    setTimeout(fact, 5000 + 380 * a[1].split(' ').length);   // (time to read it, for a child)
  }
  fact();
  box.className += ' or'; var lt = document.getElementById('lt'); if (lt) lt.textContent = 'הבונים מתאספים…';
})();
