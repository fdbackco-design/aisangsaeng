(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,26724,e=>{"use strict";var t=e.i(88177),a=e.i(92347),o=e.i(67565);let i=`
precision highp float; precision highp int;
uniform float uTime; uniform vec3 uCam; uniform sampler2D uLmG; uniform vec4 uFrame; uniform vec2 uC0; uniform float uHalf; uniform float uFogK; uniform float uPx; uniform sampler2D uCityL; uniform vec3 uCityB;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h31(vec3 q){ q=fract(q*.1031); q+=dot(q,q.zyx+31.32); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s; }
// 짙은 남색 하늘 + 지평선 도시빛(서쪽 국제업무지구가 가장 밝다)
vec3 skyBase(vec3 d){
  float h=max(d.y,0.); h=sqrt(h*h+.0025)-.05; vec2 a=normalize(d.xz+1e-5);   // 지평선에서 기울기가 0이라 꺾인 띠가 생기지 않는다
  float city=.5+.5*dot(a,normalize(vec2(-.95,-.25))); city=.42+.58*city*city;
  vec3 c=mix(vec3(.0145,.0320,.0600),vec3(.0050,.0108,.0275),smoothstep(0.,.75,pow(h,.7)));
  float hi=smoothstep(230.,900.,uCam.y); c*=1.-.30*hi; c+=vec3(.014,.034,.050)*exp(-h*mix(6.5,11.,hi))*city*(1.-.62*hi); c+=vec3(.046,.035,.016)*exp(-h*24.)*city*(1.-.60*hi);   // 높이 오르면 지평선이 맑고 어둡다
  return c;
}
vec3 sky(vec3 d,out float veil){
  vec3 c=skyBase(d); veil=0.;
  if(d.y>.012){ vec2 p=d.xz/(d.y+.16); float n=fbm(p*1.15+vec2(uTime*.0016,3.)), m=smoothstep(.46,.84,n+.22*fbm(p*3.9+7.));
    float lo=exp(-d.y*2.6); c=mix(c,c*.72+vec3(.019,.027,.038)*(.35+lo),m*.62*smoothstep(.0,.30,d.y)); veil=m; }
  return c;
}
// 지평선 아래 먼 곳을 채우는 공기 빛. 높이 오르면 지평선 위아래가 같은 모양으로 옅어진다
vec3 airCol(vec3 d){ d.y=d.y<0.?-d.y*.60*smoothstep(150.,900.,uCam.y):d.y; return skyBase(normalize(d)); }
// 공기층을 지나 남는 빛의 비율. 높이 100m마다 옅어지는 공기를 시선을 따라 더한 값이라 높이 올라가면 저절로 맑아진다
float fogT(vec3 w){ float hA=uCam.y, hB=w.y, H=100., dh=hB-hA; float k=abs(dh)<1.?exp(-hA/H):(exp(-hA/H)-exp(-hB/H))*H/dh; return exp(-pow(length(w-uCam)*uFogK*max(k,0.),1.75)); }
vec3 fogged(vec3 c, vec3 w){ vec3 v=w-uCam; return mix(airCol(v/max(length(v),1e-3)),c,fogT(w)); }
// 카메라가 첫 화면 높이(215m)보다 올라간 정도 0~1
float aerial(){ return smoothstep(230.,900.,uCam.y); }
// 전역 빛 지도: 거리와 상가에서 땅에 고인 빛
vec3 cityLight(vec3 w,float lod){ vec2 u=(vec2(w.x,-w.z)-uCityB.xy)/uCityB.z; float e=smoothstep(1.,.96,max(abs(u.x),abs(u.y))); return textureLod(uCityL,u*.5+.5,lod).rgb*e; }
// 자세한 단지의 바닥빛: 첫 화면 높이(215m)까지는 0이라 구운 빛 그대로이고, 올라가면 바깥 단지와 같은 밝기가 된다
vec3 yardLight(vec3 w){ float k=smoothstep(215.,420.,uCam.y); if(k<=0.) return vec3(0.); vec2 u=(vec2(w.x,-w.z)-uCityB.xy)/uCityB.z; return vec3(1.8,1.5,1.13)*textureLod(uCityL,clamp(u*.5+.5,0.,1.),0.).a*k; }
vec3 roadCol(float k){ return k<.5?vec3(1.,.68,.38):k<1.5?vec3(1.,.70,.40):k<2.5?vec3(1.,.78,.50):k<3.5?vec3(1.,.84,.60):k<4.5?vec3(1.,.70,.40):k<5.5?vec3(1.,.74,.45):vec3(.62,.42,.23); }
vec2 uvOf(vec3 w){ vec2 p=vec2(w.x,-w.z)-uC0; return vec2(dot(p,uFrame.xy),dot(p,uFrame.zw)); }
// IT센터 점등: uIt 0→1이면 아래층에서 위층으로 번지며 켜진다. h는 방마다 다른 난수(0~1). uHall은 유리 로비와 저층부.
uniform float uIt,uHall,uWelcome; uniform vec2 uGoal;
float itRise(float y,float h){ float a=clamp((y-22.)/118.,0.,1.)*.74+h*.16; return smoothstep(a,a+.10,uIt); }
// 구운 빛 가운데 IT센터 몫: 본체와 저층부 안쪽만 점등에 맞춰 어두워진다
float itBaked(vec3 w){ vec2 p=uvOf(w); bool a=p.x>-67.&&p.x<-11.&&p.y>-71.&&p.y<49., b=p.x>-20.&&p.x<62.&&p.y>0.&&p.y<57.; if(!a&&!b) return 1.; return mix(.10,1.,w.y<22.?uHall:itRise(w.y,.5)); }
// 로비 앞 광장: 길 빛이 닿기 전에는 어둡고, 닿으면 밝아진다
float hallNear(vec3 w){ vec2 d=vec2(w.x,-w.z)-uGoal; return exp(-dot(d,d)/(2.*26.*26.)); }
vec3 dec(vec3 c){ return pow(c,vec3(2.4))*LMAX; }
vec3 groundLight(vec3 w,float lod){ vec2 u=uvOf(w)/(2.*uHalf)+.5; vec3 far=cityLight(w,1.)+mix(vec3(.010,.012,.017),vec3(.040,.047,.062),aerial()); vec2 e=smoothstep(vec2(0.),vec2(.03),u)*smoothstep(vec2(0.),vec2(.03),1.-u);
  return mix(far,dec(textureLod(uLmG,clamp(u,0.,1.),lod).rgb),e.x*e.y)+yardLight(w); }
`,l=`
uniform float uWin;
float pulse(float x,float P,float a,float b,float w){ w=max(w,1e-4); float x0=x-.5*w,x1=x+.5*w; float i0=floor(x0/P)*(b-a)+clamp(mod(x0,P)-a,0.,b-a), i1=floor(x1/P)*(b-a)+clamp(mod(x1,P)-a,0.,b-a); return clamp((i1-i0)/w,0.,1.); }
float band(float x,float a,float b,float w){ w=max(w,1e-4); return clamp((min(x+.5*w,b)-max(x-.5*w,a))/w,0.,1.); }
vec3 tempCol(float t,float r){ vec3 cool=vec3(.80,.93,1.), neu=vec3(1.,.955,.86), warm=vec3(1.,.76,.47); float k=clamp(t+(r-.42)*1.05,0.,1.); return k<.5?mix(cool,neu,k*2.):mix(neu,warm,k*2.-1.); }
// 점등: uWin을 0→1로 올리면 방마다 고정 난수 h의 차례에 켜진다. uWin=1이면 모두 1
// gIt이 참인 벽(IT센터)은 높이 gY에 맞춰 아래층에서 위층으로 켜진다
bool gIt=false; float gY=0.; float lit(float h){ return gIt?itRise(gY,h):smoothstep(h*.85,h*.85+.15,uWin); }
// 벽 좌표(m) → 화면 화소 변환. 비스듬히 스치는 벽에서 터지지 않게 막는다
mat2 pixInv(vec2 dx,vec2 dy){ mat2 J=mat2(dx,dy); float d=determinant(J); d=abs(d)<1e-5?(d<0.?-1e-5:1e-5):d; return mat2(J[1][1],-J[0][1],-J[1][0],J[0][0])/d; }
// 창이 한 화소보다 작아지면 창을 2,4,8…칸씩 묶어 묶음마다 불빛 점 하나를 남긴다. 점은 실제 창 자리에 박혀 있고 크기는 늘 한 화소 남짓이며,
// 밝기는 묶음 전체의 평균을 지킨다. 가로와 세로를 따로 묶고 단계 사이는 섞어 넘긴다
vec4 dotCell(vec2 q,mat2 Ji,float apx,vec2 w0,vec2 org,vec2 lv,float sd,float occ){ vec2 n=exp2(lv), c=n*w0, g=floor((q-org)/c); vec3 id=vec3(g+lv*vec2(37.,71.),sd); float h=h31(id), po=mix(occ,.58,clamp((lv.x+lv.y)*.4,0.,1.)); if(h>po) return vec4(0.); vec2 r=h22(id.xy*1.7+sd*1.3); vec2 p=org+(g*n+floor(mix(vec2(.18),vec2(.82),r)*n)+.5)*w0, d=Ji*(q-p); float e=exp(-dot(d,d)*1.05); float u=h/po, b=.30+2.8*u*u*u; return vec4(min(e*b*c.x*c.y*apx/(2.99*po),24.),fract(h*57.),fract(h*131.),1.); }
vec3 winDots(vec2 q,mat2 Ji,float apx,vec2 fw,vec2 w0,vec2 org,float sd,float mean,float warm,float occ){ vec2 l=max(log2(3.1*fw/w0),0.), l0=floor(l), t=smoothstep(.25,.75,l-l0); vec3 s=vec3(0.);
  for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1), w=mix(1.-t,t,o); float k=w.x*w.y; if(k<.02) continue; vec4 d=dotCell(q,Ji,apx,w0,org,l0+o,sd,occ); vec3 t_=tempCol(warm,d.y); s+=t_*t_*1.12*lit(d.z)*d.x*k; } return s*mean; }
// 먼 창 불빛의 세기: 첫 화면 높이에서는 눌러 앞 건물을 살리고, 높이 오르면 도시가 드러나게 올린다
float farLow(){ return mix(.34,1.45,aerial()); }
vec3 farWin(vec2 q,mat2 Ji,float apx,vec2 fw,float bay,float FH,float y0,float sd,float occ,float cov,float bright,float warm){ return winDots(q,Ji,apx,fw,vec2(bay,FH),vec2(0.,y0),sd,occ*cov*bright*.46*farLow(),warm,occ); }
float signDots(vec2 q,mat2 Ji,float apx,vec2 fw,vec2 w0,float sd,float mean){ vec2 l=max(log2(3.1*fw/w0),0.), l0=floor(l); return dotCell(q,Ji,apx,w0,vec2(0.),l0,sd+5.,.4).x*mean*uWin; }
vec3 signCol(float h){ return h<.46?vec3(1.,.95,.86):h<.66?vec3(1.,.74,.40):h<.77?vec3(1.,.20,.12):h<.86?vec3(.30,.55,1.):h<.94?vec3(.25,.95,.55):vec3(1.,.35,.75); }
float wallLamp(vec2 q,mat2 Ji,float sd,float pr){ vec2 w0=vec2(19.,1e3), g=floor(q/w0); float h=h21(g+sd); if(h>pr) return 0.; vec2 p=vec2((g.x+.3+.4*fract(h*31.))*w0.x,5.2), v=q-p, d=Ji*v; float s=length(Ji*vec2(.5,.5)); float R=max(1.05/max(s*s,1.),.002); return exp(-dot(d,d)*min(R,1.05))*clamp(s*s*1.6,.25,2.2)+exp(-(v.x*v.x+max(v.y,0.)*max(v.y,0.)*3.+min(v.y,0.)*min(v.y,0.)*.5)/9.)*.10; }
`,v=`
attribute vec2 lm; attribute vec2 info; attribute vec3 tint; varying vec2 vUv2, vLm, vInfo; varying vec3 vW, vN, vCol;
void main(){ vUv2=uv; vLm=lm; vInfo=info; vCol=tint; vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }
`,r=`
uniform sampler2D uLm; uniform samplerCube uEnv; uniform float uEnvOn, uProbe; uniform vec4 uTw; uniform vec4 uP[NSTYLE*4]; varying vec2 vUv2, vLm, vInfo; varying vec3 vW, vN, vCol;
float slow(float h,float on){ if(h>.955){ float T=46.+fract(h*571.)*70.; float s=sin(6.2832*(uTime/T+fract(h*93.))); return mix(1.-on,on,smoothstep(-.03,.03,s)); } return on; }
// 방 안쪽: 시선이 천장\xb7바닥\xb7벽에 닿는 점을 풀어 천장등과 깊이를 만든다
vec3 room(vec3 D,float x,float y,float x0,float x1,float H,float depth,float seed,vec3 lc,float px,float open_){
  vec3 inv=1./(abs(D)+1e-5); float tz=depth*inv.z; float tx=(D.x>0.?(x1-x):(x-x0))*inv.x; float ty=(D.y>0.?(H-y):y)*inv.y; float t=min(tz,min(tx,ty));
  vec3 p=vec3(x,y,0.)+vec3(D.x,D.y,abs(D.z))*t; float fall=1./(1.+.03*p.z*p.z); vec3 c; float ft=px*(1.+t*.12);
  if(t==ty&&D.y>0.){ float gx=1.5+step(.5,fract(seed*7.3))*.9, gz=1.8+step(.6,fract(seed*3.7)); float w=.62, l=step(.35,fract(seed*5.1))>.5?1.2:.6;
    float lx=pulse(p.x-x0+.3,gx*1.3,.3,.3+l,ft), lz=pulse(p.z,gz,.55,.55+w*.55,ft*2.2); c=vec3(.50)+vec3(5.2)*lx*lz; }
  else if(t==ty){ c=vec3(.16,.15,.14)*(.7+.5*h21(floor(p.xz*vec2(.9,1.1))+seed*31.)); }
  else if(t==tz){ float q=h21(vec2(floor(p.x/1.7),seed*17.)); c=vec3(.50,.49,.46)*(.72+.5*q); if(p.y<1.9&&q>.62) c*=.42; if(q<.16) c=vec3(.30,.24,.18); }
  else { c=vec3(.52,.51,.48)*(.8+.2*smoothstep(0.,2.5,p.y)); }
  if(t!=ty||D.y<0.){ float dk=h21(vec2(floor(p.x/1.35),floor(p.z/1.9)+seed*41.)); float top=.55+.75*dk; c*=mix(1.,.34,step(p.y,top)*step(.28,dk)*open_); }
  return c*lc*(.45+.75*fall);
}
// 맞은편 타워가 유리에 비치는지: 두 타워를 상자로 보고 반사 방향과 직접 교차시킨다
vec4 twin(vec3 w,vec3 R){ vec2 p=uvOf(w); vec2 r=vec2(dot(vec2(R.x,-R.z),uFrame.xy),dot(vec2(R.x,-R.z),uFrame.zw)); vec4 best=vec4(0.); float bt=1e5;
  for(int i=0;i<2;i++){ vec2 c=i==0?uTw.xy:uTw.zw; vec2 q=p-c; if(max(abs(q.x),abs(q.y))<24.) continue; vec2 iv=1./(r+vec2(1e-5)); vec2 a=(-20.5*sign(iv)-q)*iv,b=(20.5*sign(iv)-q)*iv; float t0=max(a.x,a.y),t1=min(b.x,b.y); float z=w.y+R.y*t0; if(t0>0.&&t0<t1&&t0<bt&&z>23.&&z<139.){ bt=t0; float f=floor((z-24.2)/4.05), y=fract((z-24.2)/4.05); float m=smoothstep(.12,.32,y)*smoothstep(.95,.75,y); best=vec4(vec3(.012,.026,.031)+vec3(.085,.082,.074)*m*step(z,129.)*itRise(z,.5),smoothstep(0.,.12,min(t1-t0,30.)/30.)); } }
  return best; }
void main(){
  int st=int(floor(vInfo.x)); float seed=fract(vInfo.x)*997.; vec2 q=vUv2; mat2 Ji=pixInv(dFdx(q),dFdy(q)); vec3 N=normalize(vN); vec3 V=vW-uCam; float dist=length(V); vec3 D=V/dist;
  if(dot(N,D)>0.) discard; if(N.y>.5){ gl_FragColor=vec4(fogged(vec3(.018,.021,.027),vW),1.); return; }  vec4 p0=uP[st*4],p1=uP[st*4+1],p2=uP[st*4+2],p3=uP[st*4+3];
  vec2 fw=max(fwidth(q),vec2(1e-3)); float fl=max(fw.x,fw.y);
  vec3 T=normalize(vec3(N.z,0.,-N.x)); vec3 L=vec3(dot(D,T),D.y,-dot(D,N));
  float FHt=p0.x, bay=p0.z; float fi=floor((q.y-p0.y)/FHt), fy=mod(q.y-p0.y,FHt); float bi=floor(q.x/bay), bx=q.x-bi*bay; float s=q.x; float sd=floor(seed);
  gIt=st==S_TOWER||st==S_CORE||st==S_TEAL; gY=vW.y; vec3 lm=dec(texture2D(uLm,vLm).rgb); lm*=itBaked(vW);
  float wx0=p1.x,wx1=p1.y,wz0=p1.z,wz1=p1.w; float occ=p2.x,warm=p2.y,zb=p2.z,depth=p2.w; float spG=p3.x,mw=p3.y,bright=p3.z,refl=p3.w;
  { float b1=h11(sd*1.7+3.), b2=h11(sd*2.3+11.); if(st!=S_TOWER&&st!=S_CORE){ occ*=mix(.55,1.35,b1); warm=clamp(warm+(b2-.5)*.36,0.,1.); zb=max(1.,floor(zb*mix(.6,1.6,h11(sd*3.1+5.))+.5)); } }
  vec3 wall=vCol; vec3 glow=vec3(0.); float solidGlass=0.; float bh=h21(vec2(bi,fi)+sd);
  // 양식별 창 배치
  if(st==S_APT){ float k=mod(bi,3.); if(k<.5){wx0=.45;wx1=3.55;wz0=.55;} else if(k<1.5){wx0=1.2;wx1=2.6;wz0=1.05;} else {wx0=.7;wx1=3.2;wz0=.8;} }
  if(st==S_BTWALL){ float r=h21(vec2(bi,fi*3.+sd)); if(r<.18){wx0=9.;wx1=9.;} else if(r<.55){wx0=.9;wx1=1.7;} else {wx0=.45;wx1=2.15;} }
  if(st==S_SLIT){ float r=h21(vec2(bi,sd)); wx0=2.;wx1=2.6; if(r<.22){wz0=0.;wz1=FHt;wx0=1.5;wx1=2.7;} else if(r>.62&&h21(vec2(bi,fi+sd))>.4){wx0=9.;wx1=9.;} }
  if(st==S_SPG){ float r=h21(vec2(floor(q.x/27.),sd)); if(h21(vec2(bi,fi)+sd*3.)>.93){wx0=9.;wx1=9.;} }
  float slotGlow=0., slotDark=0.;
  if(st==S_SHARP){ float r=h21(vec2(bi,sd)); float off=floor(h21(vec2(bi,sd+3.))*3.); float g=floor((fi+off)/2.); float k=h21(vec2(bi,g*7.+sd)); 
    if(k<.42){ float y2=q.y-p0.y-(g*2.-off)*FHt; float a=band(bx,.55,2.65,fw.x)*band(y2,.35,2.*FHt-.3,fw.y); slotDark=a; float e=exp(-max(bx-.55,0.)*3.2)*step(.2,fract(k*37.)); slotGlow=a*e*(.55+.45*smoothstep(0.,5.,y2)); wx0=1.35;wx1=2.55;wz0=.75;wz1=2.35; }
    else if(k<.6){wx0=.35;wx1=1.7;} else {wx0=1.;wx1=2.75;} }
  float cx=0.; if(wx1<8.) cx=pulse(q.x,bay,wx0,wx1,fw.x); if(st==S_APT||st==S_BTWALL||st==S_SLIT||st==S_SHARP||st==S_SPG){ cx=wx1<8.?band(bx,wx0,wx1,fw.x):0.; cx=mix(cx,.42,smoothstep(1.2,3.,fw.x)); }
  float cz=pulse(q.y-p0.y,FHt,wz0,wz1,fw.y); if(st==S_APT||st==S_SLIT||st==S_SHARP) { cz=band(fy,wz0,wz1,fw.y); cz=mix(cz,.5,smoothstep(1.,2.6,fw.y)); }
  float win=cx*cz; float above=step(0.,fi); 
  float mull=p0.w>0.?pulse(q.x+mw*.5,p0.w,0.,mw,fw.x):0.;
  if(st==S_CORE){ // 가운데 세로 띠: 밝은 격자 유리와 계단창
    float c=5.4+(mod(fi,2.)<.5?-.35:.35); win=band(s,c-1.25,c+1.25,fw.x)*band(fy,.7,3.5,fw.y); mull=max(pulse(q.x+.05,1.8,0.,.1,fw.x),pulse(q.y-p0.y,FHt*.5,0.,.1,fw.y)); wx0=0.; }
  if(st==S_TOWER&&(q.y>TOPZ||q.y<F0Z)) win=0.;
  // 켜진 방: 층 → 구역(여러 칸) → 창
  float fg=(st!=S_TOWER&&h11(sd*5.3+1.)>.55)?floor(fi*.5):fi; float zi=floor(bi/zb), j0=floor(h21(vec2(zi,fi*1.7+sd))*zb*.8); float z=bi<zi*zb+j0?zi-1.:zi; float jz=floor(h21(vec2(z,fi*1.7+sd))*zb*.8), j1=floor(h21(vec2(z+1.,fi*1.7+sd))*zb*.8);
  float x0=(z*zb+jz)*bay, x1=((z+1.)*zb+j1)*bay; float hz=h31(vec3(z,fg,sd)), hf=h21(vec2(fi,sd+11.)), hw=h31(vec3(bi,fi,sd+5.));
  float fo=hf<.035?.92:occ*(hf<.17?1.7:hf<.46?.35:1.); float on=step(hz,fo); on=slow(h31(vec3(z,fi,sd+77.)),on); 
  if(st==S_TOWER&&q.y>129.4) on=0.;   // 간판 뒤 최상층은 끈다
  float lev=h31(vec3(z,fi,sd+53.)); lev=st==S_CORE?.8:lev<.30?.16+lev*.5:lev<.72?.34+(lev-.3)*.7:.78+(lev-.72)*1.6;
  if(st==S_CORE){ on=step(hf,.80); x0=2.6;x1=8.2; hz=.4; depth=3.2; warm=.0; }
  on*=lit(h31(vec3(z,fg,sd+131.)));
  vec3 lc=tempCol(warm,h31(vec3(z,fi,sd+31.)))*bright*lev*1.12;
  vec3 inside=vec3(0.); float det=1.-smoothstep(.45,1.5,fl);
  if(win>.001&&on>.001){
    vec3 avg=vec3(.62)*lc; vec3 r=avg;
    if(det>.01){ r=room(L,q.x,fy-.15,x0,x1,FHt-.75,depth,hz*13.+hw*.0,lc,fl,st==S_CORE?0.:1.); 
      float bl=hw<.42?0.:(hw-.42)*1.15; float yb=wz1-bl*(wz1-wz0); float cb=smoothstep(yb-fw.y,yb+fw.y,fy)*step(.001,bl); vec3 bc=lc*(.40+.12*sin(fy*62.)*(1.-smoothstep(.01,.05,fw.y))); r=mix(r,bc,cb*.86); r=mix(avg,r,det); }
    inside=r*on;
  }
  // 창이 한 화소보다 작아지는 거리: 불빛 점으로 넘어간다
  float lod=log2(max(fl/.95,1.)), farK=smoothstep(0.,.6,lod); vec3 dots=vec3(0.); inside*=1.-farK;
  if(farK>0.&&p1.y<8.) dots=farWin(q,Ji,abs(determinant(Ji)),fw,bay,FHt,p0.y,sd,occ,clamp((p1.y-p1.x)/bay,0.,1.)*clamp((p1.w-p1.z)/FHt,0.,1.),bright,warm)*(st==S_TOWER?step(q.y,129.4)*step(F0Z,q.y):above)*farK;
  // 유리와 벽
  float cosI=clamp(-dot(N,D),0.,1.); float F=refl+(1.-refl)*pow(1.-cosI,5.); bool tower=st==S_TOWER; vec2 cell=vec2(tower&&p0.w>0.?floor(q.x/p0.w):bi,fi*2.+step(wz1,fy)); vec2 pj=h22(cell+sd)-.5; float pv=h21(cell*1.7+sd*3.); vec3 Np=normalize(N+(T*pj.x+vec3(0,1,0)*pj.y)*(tower?.030:.016)*det); float pr=tower?mix(1.,(.68+.64*pv)*(pv>.95?1.25:pv<.05?.70:1.),det):1.; vec3 R=reflect(D,Np); vec3 env;
  if(uEnvOn>.5){ vec3 B=vec3(300.,420.,300.), C=vec3(50.,60.,0.); vec3 o=vW-C; vec3 tt=(sign(R)*B-o)/(R+sign(R)*1e-4); float t=min(min(tt.x,tt.y),tt.z); vec3 dir=o+R*max(t,1.); env=textureLod(uEnv,normalize(dir),.6+lod).rgb; env=min(env,vec3(1.4)); vec4 tw=twin(vW,R); env=mix(env,tw.rgb,tw.a); } else env=skyBase(R); env*=pr;
  vec3 glassTint=vec3(.84,.92,.90); float up=smoothstep(12.,146.,vW.y); bool teal=st==S_TOWER||st==S_CORE||st==S_LOUVER||st==S_DARK||st==S_TEAL||st==S_BTFIN;
  vec3 body=(teal?vec3(.0062,.0170,.0205):vec3(.0060,.0115,.0185))*(.62+.95*up); float pane=mix(1.,.66+.68*h21(vec2(bi,fi)+sd*2.),det*.8+.2);
  vec3 sheen=pr*skyBase(normalize(vec3(R.x,abs(R.y)*.7+.05+.22*up+(tower?pj.y*.10*det:0.),R.z)))*(.10+.38*up+1.5*F)*(teal?vec3(.72,1.12,.92):vec3(1.)); vec3 dark=body*pane+sheen;
  vec3 glass=inside*glassTint*(1.-F)+env*F*1.15+dark*.80*(1.-.6*clamp(max(inside.r,inside.b)*3.,0.,1.)); vec3 col;
  vec3 wl=lm+vec3(.006,.007,.010); if((st==S_ATGRID||st==S_BTWALL||st==S_SHARP||st==S_SHARPW||(st==S_PANEL&&vCol.r>.7))) wl+=vec3(.076,.081,.090);   // 흰 외벽은 도시빛을 받아 밝은 회색으로 읽힌다
   float wn=.97+.06*h21(floor(vec2(q.x/1.2,q.y/.9))+sd)*det;
  if(spG>.5){ // 커튼월: 층 사이 유리판도 하늘을 비춘다
    vec3 sp=env*F+vec3(.05,.085,.088)*lm*1.3+dark*1.22+inside*.04*glassTint; col=mix(sp,glass,win); vec3 mc=vec3(.42,.50,.50)*wl*.7+dark*1.5+vec3(.016,.030,.033)*(.5+up); float tr=max(pulse(q.y-p0.y,FHt,0.,.16,fw.y),.7*pulse(q.y-p0.y-wz1,FHt,0.,.10,fw.y)); col=mix(col,mc,clamp(mull*.62+tr*.85,0.,1.)); 
    if(st==S_CORE){ col=mix(env*F+vec3(.12,.16,.16)*lm*1.6+dark*1.9,glass*1.25,win); col=mix(col,vec3(.56,.62,.60)*wl+dark*2.6,mull*.8); }
  } else { col=wall*wl*wn; float jn=max(pulse(q.x,bay,0.,.035,fw.x),pulse(q.y,FHt*.5,0.,.035,fw.y)); col*=1.-.35*jn; col=mix(col,vec3(.045,.047,.05)*wl,slotDark); vec3 g=mix(glass,vec3(.30)*wl,mull*.8); col=mix(col,g,win*above); col+=vec3(1.,.80,.52)*slotGlow*.80*(1.-win)*uWin; }
  if(st==S_LOUVER){ float pn=pulse(q.y-p0.y,FHt,.10,3.18,fw.y); float sl=pulse(q.y,.16,0.,.1,fw.y); float v=pulse(q.x,1.9,0.,.09,fw.x); vec3 br=vec3(.55,.465,.37)*(wl*1.2+vec3(.088,.086,.088)*(.75+.5*up))*(.74+.26*sl)*(1.-.35*v); col=mix(env*F+dark*.7,br,pn); }
  if(st==S_DARK){ col=env*F+vec3(.04,.05,.055)*wl+dark*.7; col=mix(col,vec3(.3)*wl+dark*1.4,.6*pulse(q.y-p0.y,FHt,0.,.12,fw.y)); }
  if(st==S_STRIPE){ float row=floor(q.y/.66); float a=mod(row,2.); a=mix(a,.5,smoothstep(.5,1.3,fw.y)); vec3 be=vec3(.50,.435,.31), gr=vec3(.125,.115,.105); float jx=pulse(q.x,3.1,0.,.05,fw.x),jy=pulse(q.y,.66,0.,.035,fw.y); col=mix(gr,be,a)*wl*wn*(1.-.4*max(jx,jy)); }
  if(st==S_SLAT||st==S_PERF){ bool west=st==S_PERF; float diag=west?(s<0.?1.:smoothstep(-.02,.02,s-22.)):smoothstep(-.1,.1,(q.y-3.)*.95-(s-6.)*1.02+(seed>200.?-8.:0.));
    float lt=(.35+.65*h21(vec2(floor(s/7.),floor(q.y/4.6)+sd))); vec3 deck=west?vec3(0.):vec3(.80,.92,1.)*lt*exp(-pow((mod(q.y,4.6)-3.7)*1.1,2.))*.42*step(q.y,14.5);
    float P=west?.21:.62, sl=pulse(q.y,P,0.,P*.6,fw.y); vec3 slat=mix(vec3(.010)+deck,vec3(.50,.48,.45)*wl,sl);
    vec2 g=mod(q,.36)-.18; float ho=1.-smoothstep(.10-fl*.5,.10+fl*.5,length(g)); ho=mix(ho,.24,smoothstep(.08,.3,fl)); vec3 perf=mix(vec3(.44,.44,.43)*wl*(1.-.25*max(pulse(q.x,2.4,0.,.04,fw.x),pulse(q.y,2.4,0.,.04,fw.y))),vec3(.008)+deck*1.2,ho); col=mix(slat,perf,diag);
    if(west&&s>=0.){ float hv=smoothstep(-fw.y,fw.y,q.y-13.1); float b=pulse(q.y-13.1,.44,.17,.44,fw.y); col=mix(col,mix(vec3(.007),vec3(.40,.385,.36)*wl*1.1,b),hv); } if(!west&&q.y>16.8) col=slat; }
  if(st==S_BTFIN){ float cn=floor(q.x/1.7), od=mod(cn,2.), x=q.x-cn*1.7, y=mod(q.y-p0.y+od*2.03,4.06); float av=smoothstep(.32,1.0,fl); float tip=mix(band(y,3.02,3.24,fw.y)*band(x,.25,1.35,fw.x),.035,av); float fin=mix(band(y,1.05,3.02,fw.y)*band(x,.25,.42,fw.x)*clamp((y-.9)/2.1,0.,1.),.022,av); col=col*.85+vec3(1.,.93,.78)*(tip*1.75+fin*.42)*uWin; }
  if(st==S_TRIPLE){ float up=smoothstep(9.8,10.,q.y); vec3 pan=vec3(.62,.62,.61)*wl*(1.-.35*pulse(q.y,.95,0.,.09,fw.y)); col=mix(col,pan,up); }
  if(st==S_YG){ float r=h21(floor(vec2(q.x/5.6,(q.y)/3.8))+sd); if(r>.74) col=mix(vec3(.45,.45,.44)*wl,col,.08); }
  if(st==S_GRID){ float hz2=pulse(q.y-p0.y,FHt*.5,0.,.12,fw.y); col=mix(col,vec3(.16)*wl,hz2*win); }
  // 거리에서 올라온 빛이 벽 아래쪽을 물들인다(광맵이 거친 곳 보완)
  col=col*mix(1.,.72,farK*aerial())+dots+glow; gl_FragColor=vec4(fogged(min(col,vec3(7.)),vW),1.);
}
`,c=`
attribute vec2 lm; attribute vec3 tint; varying vec2 vLm; varying vec3 vW,vN,vCol; void main(){ vLm=lm; vCol=tint; vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,n=`
uniform sampler2D uLm; uniform float uLobby; uniform float uGain; varying vec2 vLm; varying vec3 vW,vN,vCol;
void main(){ vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 lm=dec(texture2D(uLm,vLm).rgb)*itBaked(vW); vec3 c=vCol*(lm*uGain+vec3(.020,.024,.031));
  if(uLobby<.5) c*=.93+.14*vn(vW.xz*.9+vW.y*.7);
  if(uLobby>.5){ if(N.y<-.5){ vec2 g=uvOf(vW); vec2 k=mod(g,3.1)-1.55; vec2 id=floor(g/3.1); float r=length(k+(h22(id)-.5)*1.5); float fw=length(fwidth(g)); float a=smoothstep(.15+fw,.09,r)*min(1.,.05/(fw*fw+.05)); c+=vec3(1.,.95,.80)*a*4.6*step(.25,h21(id))*uHall; c*=1.+.25*exp(-r*1.4); } }
  else if(N.y>.5&&vCol.g>vCol.r*1.25&&vCol.b<vCol.g*.6){ c*=.7+.6*vn(vW.xz*3.); }
  gl_FragColor=vec4(fogged(min(c,vec3(7.)),vW),1.); }`,f=`
uniform float uGain; varying vec2 vLm; varying vec3 vW,vN,vCol; void main(){ gl_FragColor=vec4(fogged(vCol*uGain,vW),1.); }`,s=`
varying vec2 vQ; varying vec3 vW,vN; void main(){ vQ=uv; vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,m=`
uniform samplerCube uEnv; uniform float uEnvOn; varying vec2 vQ; varying vec3 vW,vN;
float pulse(float x,float P,float a,float b,float w){ w=max(w,1e-4); float x0=x-.5*w,x1=x+.5*w; float i0=floor(x0/P)*(b-a)+clamp(mod(x0,P)-a,0.,b-a), i1=floor(x1/P)*(b-a)+clamp(mod(x1,P)-a,0.,b-a); return clamp((i1-i0)/w,0.,1.); }
void main(){ vec3 N=normalize(vN); vec3 D=normalize(vW-uCam); if(dot(N,D)>0.) discard; vec2 fw=fwidth(vQ); float g=max(pulse(vQ.x,2.25,0.,.035,fw.x),pulse(vQ.y,2.2,0.,.035,fw.y)); vec2 k=mod(vQ+vec2(1.125,1.1),vec2(2.25,2.2))-vec2(1.125,1.1); float sp=smoothstep(.09+fw.x*.7,.05,length(k))*min(1.,.05/max(fw.x,1e-3)); g=max(g,sp*.8);
  float c=clamp(-dot(N,D),0.,1.); float F=.05+.95*pow(1.-c,5.); vec3 R=reflect(D,N); vec3 e=uEnvOn>.5?min(textureLod(uEnv,R,1.).rgb,vec3(1.2)):skyBase(R); vec3 col=e*F+vec3(.10,.115,.105)*g*.6; float a=clamp(F+g*.75+.10,0.,1.); gl_FragColor=vec4(fogged(col,vW),a); }`,u=`
uniform sampler2D uReg,uRefl; uniform float uReflOn,uProbe; varying vec3 vW; varying vec4 vC;
float sh(float v,float w){ return smoothstep(.5-w,.5+w,v); }
void main(){ if(uProbe>.5){ gl_FragColor=vec4(fogged(vec3(.012,.012,.014),vW),1.); return; }   // 반사용 화면의 지면은 불빛 없는 어두운 면
  vec2 q=uvOf(vW); vec3 V=vW-uCam; float dist=length(V); vec3 D=V/dist; vec2 u=q/(2.*uHalf)+.5; float fw=length(fwidth(q)); float nearM=step(abs(q.x),uHalf-1.)*step(abs(q.y),uHalf-1.);
  vec3 r=texture2D(uReg,u).rgb; float w=clamp(fw*2.2,.06,.5); vec3 m=vec3(sh(r.r,w),sh(r.g,w),sh(r.b,w)); m*=nearM;   // 자세한 구역 바깥의 도로\xb7녹지\xb7물은 city.js가 따로 그린다
  float det=1.-smoothstep(.04,.22,fw), mid=1.-smoothstep(.3,1.6,fw);
  float n1=vn(q*.35), n2=vn(q*2.1), n3=h21(floor(q*38.));
  vec2 pv=q/vec2(.6,.3); pv.x+=.5*mod(floor(pv.y),2.); float jt=max(smoothstep(.92,.98,fract(pv.x)),smoothstep(.86,.96,fract(pv.y))); vec3 pave=vec3(.205,.195,.18)*(.82+.3*h21(floor(pv)))*(1.-.45*jt); vec3 paveA=vec3(.185,.177,.165); vec3 bl=paveA*(.85+.3*h21(floor(q/2.4)));
  vec3 alb=mix(mix(paveA,bl,mid),pave,det);
  vec3 grass=vec3(.040,.058,.022)*(.55+.9*mix(.5,n1,mid)*mix(1.,.6+.8*n2,mid))*(1.+.5*det*(h21(floor(q*22.))-.5)); 
  vec3 road=vec3(.088,.088,.092)*(.86+.28*mix(.5,n1,mid))*(1.+det*(n3-.5)*.5); vec3 red=vec3(.24,.085,.065)*(.85+.3*n2);
  if(nearM<.5){ float bu=smoothstep(.015,.075,dot(cityLight(vW,4.),vec3(.33))); vec3 wild=mix(vec3(.098,.090,.074),vec3(.050,.060,.036),smoothstep(.40,.58,fbm(q*.007)))*(.45+1.1*vn(q*.05)); alb=mix(wild,alb*(.62+.55*vn(q*.028)),bu); }   // 건물도 길도 없는 바깥 땅은 흙과 풀
  alb=mix(alb,grass,m.g); alb=mix(alb,road,m.r); alb=mix(alb,red,m.b); 
  vec3 L=groundLight(vW,0.);
  float hn=hallNear(vW); L=L*mix(1.,mix(.35,1.,uHall),hn)+vec3(1.,.94,.84)*uWelcome*hn;
  vec3 c=alb*(L*1.0+vec3(.004,.005,.007));
  // 노면 반사: 거칠기에 따라 세로로 번진 반사상
  float gloss=mix(.04,.085,m.r)*(1.-m.g*.97); float cosI=clamp(-D.y,0.,1.); float F=(.028+.80*pow(1.-cosI,4.2))*gloss;
  vec3 R=vec3(D.x,-D.y,D.z); vec3 e=skyBase(normalize(R));
  if(uReflOn>.001){ vec2 sc=vC.xy/vC.w*.5+.5; float lod=4.4; vec3 a=vec3(0.); float ws=0.; for(int i=-3;i<=3;i++) for(int j=-2;j<=2;j++){ float k=float(i),l=float(j); float g=exp(-k*k*.13-l*l*.32); a+=min(textureLod(uRefl,clamp(sc+vec2(l*.034,k*.042),0.,1.),lod+.6).rgb,vec3(1.3))*g; ws+=g; } e=mix(e,a/ws,uReflOn*nearM); }
  c+=e*F*1.15;
  gl_FragColor=vec4(fogged(c,vW),1.); }`,p=`
attribute vec4 iP; attribute vec2 iQ; attribute float leaf; attribute vec3 cn; varying vec2 vU; varying vec3 vW,vL; varying float vLeaf,vSh; 
void main(){ float a=iQ.x,s=iP.w; mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a)); vec3 p=position; vec3 n=cn; p.xz=m*p.xz; n.xz=m*n.xz; float sw=sin(uTime*.9+iP.x*.3+p.y)*.012*p.y*leaf; p.x+=sw; vec3 w=p*s+iP.xyz; vW=w; vU=uv; vLeaf=leaf;
  vec3 g0=groundLight(vec3(iP.x,0.,iP.z),1.), g1=groundLight(vec3(w.x+n.x*2.2,0.,w.z+n.z*2.2),1.); float hy=w.y; float roof=step(3.,iP.y); float up=exp(-max(hy-7.5,0.)*.16); vec3 gard=vec3(1.,.84,.62)*(.85+.45*fract(iP.x*3.7+iP.z*1.9))*exp(-max(hy-iP.y,0.)*.30); vec3 lamp=mix((g1*.75+g0*.25)*up,gard,roof)*(.55+.45*clamp(.45-n.y*.35+length(n.xz)*.35,0.,1.));
  float ll=dot(lamp,vec3(.30,.59,.11)); lamp=mix(vec3(ll),lamp,.42)/(1.+1.1*ll);   // 등 가까운 잎이 노랗게 타지 않게 채도와 세기를 누른다
  vec3 amb=vec3(.020,.028,.047)*(.45+.55*clamp(n.y*.5+.5,0.,1.)); vL=lamp*1.25+amb; vSh=.55+.45*smoothstep(.2,1.,length(cn)); vSh*=.72+.5*fract(iP.x*7.3+iP.z*3.1); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,x=`
uniform sampler2D uLeaf; uniform vec3 uLeafCol; varying vec2 vU; varying vec3 vW,vL; varying float vLeaf,vSh;
void main(){ vec3 c; float a=1.; if(vLeaf>.5){ vec4 t=texture2D(uLeaf,vU); a=t.a; float w=fwidth(a); a=clamp((a-.42)/max(w,.0001)+.5,0.,1.); if(a<.02) discard; c=uLeafCol*(.55+.9*t.g)*vL*vSh; } else c=vec3(.13,.105,.08)*vL; gl_FragColor=vec4(fogged(c,vW),a); }`,d=`
uniform float uHide; attribute vec4 iP; attribute vec3 iC; attribute vec2 part; varying vec3 vW,vN,vC2; varying vec2 vPart; varying vec3 vG;
void main(){ float a=iP.w; vec3 p=position; vec3 f=vec3(cos(a),0.,-sin(a)), r=vec3(sin(a),0.,cos(a)); vec3 w=iP.xyz+f*p.x+r*p.z+vec3(0,p.y,0); vN=f*normal.x+r*normal.z+vec3(0,normal.y,0); vW=w; vC2=iC; vPart=part; vG=groundLight(vec3(iP.x,0.,iP.z),1.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); if(length(iP.xyz-uCam)<uHide) gl_Position=vec4(2.,2.,2.,1.); }`,w=`
uniform float uMove; varying vec3 vW,vN,vC2; varying vec2 vPart; varying vec3 vG;
void main(){ vec3 N=normalize(vN), D=normalize(vW-uCam); float F=.04+.96*pow(1.-clamp(-dot(N,D),0.,1.),5.); vec3 R=reflect(D,N); vec3 e=skyBase(normalize(vec3(R.x,abs(R.y),R.z)))*1.2+vG*.10*smoothstep(.2,.9,R.y); vec3 alb=vPart.x<.5?vC2:vec3(.012); vec3 L=vG*(.35+.65*clamp(N.y*.6+.5,0.,1.))+vec3(.008,.010,.016); vec3 c=alb*L+e*(vPart.x<.5?F*.8+.03:F+.06);
  if(vPart.x>1.5&&vPart.x<2.5) c=vPart.y>.5?vec3(4.5,4.3,3.9)*uMove+vec3(.05):vec3(.2)*L; if(vPart.x>2.5) c=vec3(2.6,.10,.06)*uMove+vec3(.05,.004,.003); gl_FragColor=vec4(fogged(c,vW),1.); }`,y=`
attribute vec4 iP; attribute float em; varying vec3 vW; varying float vE; varying vec3 vN,vG; uniform vec3 uLc; varying vec3 vLc;
void main(){ float a=iP.w; vec3 p=position; vec3 f=vec3(cos(a),0.,-sin(a)), r=vec3(sin(a),0.,cos(a)); vec3 w=iP.xyz+f*p.x+r*p.z+vec3(0,p.y,0); vN=f*normal.x+r*normal.z+vec3(0,normal.y,0); vW=w; vE=em; vLc=uLc; vG=groundLight(vec3(iP.x,0.,iP.z)+f*2.,1.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,h=`
attribute vec3 gc; attribute vec3 gs; uniform float uBlink; varying vec3 vC2; varying float vH; 
void main(){ vec4 mv=viewMatrix*vec4(position,1.); float d=-mv.z; float s=gs.x*uPx/max(d,.5); float m=max(s,2.6); float k=(s*s)/(m*m); vec3 w=position; float dir=1.; if(gs.z>-900.){ vec3 v=normalize(uCam-w); vec3 f=vec3(cos(gs.z),0.,-sin(gs.z)); dir=smoothstep(-.05,.75,dot(v,f)); dir=dir*dir; }
  float bl=gs.y<0.?mix(1.,pow(.5+.5*sin(uTime*2.1-gs.y),3.),uBlink):1.; float L=length(uCam-w); 
#ifdef CITY
  float air=fogT(w)*(1.+1.3*aerial());
#else
  float air=mix(exp(-pow(L*uFogK*.8,1.75)),fogT(w)*(1.+1.3*aerial()),smoothstep(215.,420.,uCam.y));   // 첫 화면 높이까지는 처음 값 그대로
#endif
  vC2=gc*max(k,.02)*dir*bl*air; gl_PointSize=min(m,220.); gl_Position=projectionMatrix*mv; if(dir*bl<.003) gl_Position=vec4(2.,2.,2.,1.); }`,g="varying vec3 vC2; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); if(r>1.) discard; float c=exp(-r*r*26.)*1.6+exp(-r*4.6)*.34*(1.-r); gl_FragColor=vec4(vC2*c,1.); }",b=`uniform float uProbe; varying vec3 vD;
void main(){ vec3 d=normalize(vD); vec2 g=d.xz/(max(d.y,0.)+1.)*150.; mat2 J=mat2(dFdx(g),dFdy(g)); float veil; vec3 c=d.y<0.?airCol(d):sky(d,veil);
  // 별은 화소 거리로 그려 방향과 화각에 상관없이 작고 둥글다
  float dt=determinant(J); if(d.y>.15&&uProbe<.5&&abs(dt)>1e-7){ vec2 i=floor(g); float r=h21(i); if(r>.991){ float k=fract(r*917.); vec2 q=inverse(J)*(fract(g)-.5-(h22(i)-.5)*.6); float R=(.62+.5*k*k)*max(uPx/1180.,.75); c+=vec3(.78,.84,1.)*(1.-smoothstep(R-.5,R+.5,length(q)))*(.07+.42*k*k)*smoothstep(.18,.6,d.y)*(1.-veil); } }
  gl_FragColor=vec4(c,1.); }`,z=`precision highp float; varying vec2 vU; uniform sampler2D tA; uniform vec2 px; uniform float first; vec3 S(vec2 o){ vec3 c=min(texture2D(tA,vU+o*px).rgb,vec3(12.)); if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.75,1.9,l); c/=1.+.12*l; } return c; }
void main(){ vec3 a=S(vec2(-2,2)),b=S(vec2(0,2)),c=S(vec2(2,2)),d=S(vec2(-2,0)),e=S(vec2(0)),f=S(vec2(2,0)),g=S(vec2(-2,-2)),h=S(vec2(0,-2)),i=S(vec2(2,-2)),j=S(vec2(-1,1)),k=S(vec2(1,1)),l=S(vec2(-1,-1)),m=S(vec2(1,-1)); gl_FragColor=vec4(e*.125+(a+c+g+i)*.03125+(b+d+f+h)*.0625+(j+k+l+m)*.125,1.); }`,C=`precision highp float; varying vec2 vU; uniform sampler2D tA,tB; uniform float uBloom,uExp,uSeed,uAsp;
vec3 aces(vec3 v){ v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081; v=a/b; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.); }
float hh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ vec3 c=texture2D(tA,vU).rgb+texture2D(tB,vU).rgb*uBloom; vec2 p=(vU-.5)*vec2(uAsp,1.); c*=1.-.20*smoothstep(.35,1.1,length(p)); c=aces(c*uExp); c=mix(c,c*c*(3.-2.*c),.12); c=pow(c,vec3(1./2.2)); float n=hh(gl_FragCoord.xy+uSeed)+hh(gl_FragCoord.xy+uSeed+37.)-1.; c+=n/255.*1.1; gl_FragColor=vec4(c,1.); }`,q=`
attribute vec2 info; attribute vec3 tint; varying vec2 vUv2; varying vec2 vInfo; varying vec3 vW, vN, vCol;
void main(){ vUv2=uv; vInfo=info; vCol=tint; vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,S=`
uniform vec4 uP[NSTYLE*4]; varying vec2 vUv2, vInfo; varying vec3 vW, vN, vCol;
void main(){
  vec2 q=vUv2, dx=dFdx(q), dy=dFdy(q); vec3 N=normalize(vN), V=vW-uCam; float dist=length(V); vec3 D=V/dist; if(dot(N,D)>0.) discard;
  float seed=fract(vInfo.x)*997., sd=floor(seed), aer=aerial(); int st=int(floor(vInfo.x));
  if(N.y>.7){   // 지붕: 하늘빛과 거리에서 올라온 빛
    float n=h21(floor(vW.xz/3.)+sd), big=h11(sd*1.9+2.), fr=1.-smoothstep(1.5,5.,length(fwidth(vW.xz))); vec3 rc=mix(vec3(.30),vCol,.55)*(.55+.7*big)*(1.-.25*fr*step(.86,n));
    vec3 c=rc*(vec3(.040,.050,.070)*mix(1.,.85,aer)+cityLight(vW,3.)*.20); gl_FragColor=vec4(fogged(c,vW),1.); return; }
  vec4 p0=uP[st*4],p1=uP[st*4+1],p2=uP[st*4+2],p3=uP[st*4+3]; vec2 fw=max(abs(dx)+abs(dy),vec2(1e-3)); mat2 Ji=pixInv(dx,dy); float apx=abs(determinant(Ji));
  float b1=h11(sd*1.7+3.), b2=h11(sd*2.3+11.), b3=h11(sd*4.1+7.); float FH=p0.x, bay=p0.z, warm=clamp(p2.y+(b2-.5)*.40,0.,1.), occ=min(p2.x*mix(.50,1.35,b1),.9), bright=p3.z, zb=max(1.,floor(p2.z*mix(.6,1.6,b3)+.5));
  float fi=floor((q.y-p0.y)/FH), bi=floor(q.x/bay), above=step(0.,fi);
  vec3 street=cityLight(vW+N*5.,2.)*exp(-vW.y/11.)*1.15;   // 가로등 빛은 벽 아래쪽만 물들인다
  vec3 amb=mix(vec3(.066,.072,.089),vec3(.040,.048,.066),aer)*(.75+.25*smoothstep(0.,60.,vW.y)); vec3 col=vCol*(amb+street);
  bool glassy=p3.x>.5; vec3 R=reflect(D,N); vec3 sk=skyBase(normalize(vec3(R.x,abs(R.y)*.6+.08,R.z))); float F=p3.w+(1.-p3.w)*pow(1.-clamp(-dot(N,D),0.,1.),5.);
  vec3 dark=vec3(.0040,.0078,.0125)+sk*(F*1.2+.16); if(glassy) col=mix(col*.35+dark,dark*1.7,.65);
  float r=max(fw.x/bay,fw.y/FH), far=smoothstep(.30,.56,r); float cov=0.;
  if(p1.y<8.){ cov=clamp((p1.y-p1.x)/bay,0.,1.)*clamp((p1.w-p1.z)/FH,0.,1.); float low=farLow(); float win=pulse(q.x,bay,p1.x,p1.y,fw.x)*pulse(q.y-p0.y,FH,p1.z,p1.w,fw.y)*above; col=mix(col,dark,win*(glassy?.35:.80));
    float fl=h21(vec2(fi,sd+11.)); 
    if(far<1.){ float z=floor((bi+floor(h21(vec2(fi,sd))*zb))/zb), h=h31(vec3(z,fi,sd)), o=occ*(glassy?(fl<.17?1.7:fl<.46?.35:1.):1.); float lev=.30+1.15*h31(vec3(z,fi,sd+53.)); lev*=.75+.5*h31(vec3(bi,fi,sd+5.));
      col+=tempCol(warm,h31(vec3(z,fi,sd+31.)))*bright*lev*.62*low*step(h,o*mix(.80,1.,aer))*lit(h31(vec3(z,fi,sd+131.)))*win*(1.-far); }
    if(far>0.) col+=farWin(q,Ji,apx,fw,bay,FH,p0.y,sd,occ,cov,bright,warm)*far*above;
    if(st==S_APT){   // 계단실: 층마다 켜진 작은 등이 세로로 늘어선다
      float sx=mod(q.x-7.,24.)-12.; float w=max(fw.x*.9,.9), y=mod(q.y-p0.y,FH); float a=band(sx,-.45,.45,w)*mix(band(y,1.1,2.0,fw.y),.30,smoothstep(.35,.7,fw.y/FH)); col+=vec3(1.,.88,.66)*a*.30*uWin*step(1.,fi)*step(26.,vInfo.y); } }
  // 상가 간판: 아래 네 층
  if((st==S_RETAIL||st==S_RIBBON||st==S_OFFICE||st==S_HOUSE)&&q.y<16.5){ float dens=st==S_RETAIL?.42:st==S_HOUSE?.05:.20; vec2 w0=vec2(5.2,3.9); vec2 g=floor(q/w0); float h=h31(vec3(g,sd+7.)); vec2 e=q-g*w0; float r2=max(fw.x/w0.x,fw.y/w0.y), f2=smoothstep(.30,.56,r2);
    float a=band(e.x,.5,4.6,fw.x)*band(e.y,2.7,3.6,fw.y)*step(h,dens); vec3 sc=signCol(fract(h*61.)); col+=sc*(a*(.55+.7*fract(h*17.))*(1.-f2)*uWin+f2*signDots(q,Ji,apx,fw,w0,sd,dens*.13))*smoothstep(16.5,12.,q.y); }
  // 공장\xb7창고: 벽등 몇 개
  if(st==S_PANEL||st==S_SPG||st==S_LAB){ col+=vec3(1.,.90,.72)*wallLamp(q,Ji,sd,st==S_PANEL?.50:.28)*(1.+.9*aer)*uWin; }
  gl_FragColor=vec4(fogged(min(col,vec3(6.)),vW),1.); }`,W=`varying vec3 vW; varying float vK;
void main(){ vec2 q=uvOf(vW); float fw=length(fwidth(q)); if(max(abs(q.x),abs(q.y))<uHalf-1.) discard; int k=int(vK+.5); vec3 V=vW-uCam; vec3 D=normalize(V); vec3 c;
  if(k==0||k==6){   // 물: 하늘 + 물가 불빛이 시선 방향으로 길게 늘어진 상
    float wa=.06*exp(-fw*.5); vec2 rp=vec2(vn(q*.21+uTime*.10)-.5,vn(q*.21+40.-uTime*.08)-.5); vec3 wn=normalize(vec3(rp.x*wa,1.,rp.y*wa)); vec3 R=reflect(D,wn); R.y=abs(R.y); float F=.022+.978*pow(1.-max(dot(-D,wn),0.),5.); float aer=aerial(); c=skyBase(R)*F*1.1+mix(vec3(.0020,.0040,.0070),vec3(.0052,.0105,.0175),aer);
    vec2 h=normalize(D.xz+rp*.16); float tn=max(-D.y,.02)/max(length(D.xz),.05); vec3 a=vec3(0.); float t=9.; for(int i=0;i<6;i++){ a+=cityLight(vW+vec3(h.x,0.,h.y)*t,float(i)*.55)*exp(-t*tn/34.)*(i<2?.35:1.); t*=2.05; } a/=1.+3.*dot(a,vec3(.33)); c+=a*(.030+min(F,.16))*(.62+1.1*aer)*(.72+.56*vn(q*vec2(.055,.055)+9.)); }
  else { vec3 L=cityLight(vW,0.)+yardLight(vW)+mix(vec3(.010,.012,.017),vec3(.040,.047,.062),aerial()); float a=vn(q*.030), b=vn(q*.11), cc=vn(q*.45), mid=1.-smoothstep(.8,4.,fw); vec3 alb;
    if(k==5||k==4){ float tr=k==5?smoothstep(.34,.62,mix(.5,b,.75)*.6+a*.5):.25*b; vec3 g=vec3(.040,.056,.024)*(.6+.8*mix(.5,cc,mid)); vec3 cr=vec3(.022,.032,.014)*(.5+1.1*mix(.5,cc,mid)); alb=mix(g,cr,tr); }
    else if(k==3) alb=vec3(.105,.094,.076)*(.35+1.3*a*mix(.5,b,.6))*(.85+.3*mix(.5,cc,mid));
    else if(k==1) alb=mix(vec3(.150,.143,.130),vec3(.050,.066,.034),smoothstep(.42,.60,vn(q*.075+31.)));
    else alb=vec3(.155,.148,.138)*(.75+.5*a);
    c=alb*L; }
  gl_FragColor=vec4(fogged(c,vW),1.); }`,P=`attribute vec3 rn; attribute vec4 rd; varying vec4 vR; varying vec3 vW; varying float vH;
void main(){ float px=length(uCam-position)/uPx; float he=max(rd.x,.8*px); vH=he; float w=he+px*1.5; vR=vec4(rn.z*w,rd.y,rd.z,rd.x); vW=position+vec3(rn.x,0.,rn.y)*rn.z*w; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,L=`uniform float uDeck; varying vec4 vR; varying vec3 vW; varying float vH;
float lamp(float ds,float dl){ float k=1.+(ds*ds+dl*dl)/95.; return 1./(k*k); }
void main(){ float aw=fwidth(vR.x), fs=fwidth(vR.y); vec2 q=uvOf(vW); if(uDeck<.5&&max(abs(q.x),abs(q.y))<uHalf-1.) discard; float e=abs(vR.x), a=1.-smoothstep(vH-aw*.5,vH+aw*.5,e); if(a<.004) discard; a*=vR.w/vH;
  float cl=floor(vR.z+.01), one=step(.3,fract(vR.z+.01)), hw=vR.w, lat=vR.x*hw/vH, sp=cl<5.5?36.:32.; float u=vR.y/sp, f=(fract(u)-.5)*sp, L; float sd=mod(floor(u),2.)*2.-1.;
  if(hw>7.) L=lamp(f,abs(lat)-hw)+lamp(f-sp,abs(lat)-hw)+lamp(f+sp,abs(lat)-hw)+lamp(f,abs(lat)+hw); else L=lamp(f,lat-sd*hw)+lamp(f-sp,lat+sd*hw)+lamp(f+sp,lat+sd*hw);
  L=mix(L,.42,smoothstep(sp*.05,sp*.20,fs)); vec3 lc=roadCol(cl); vec3 li=lc*L*1.25+vec3(.010,.012,.017);
  float n=vn(q*.35); vec3 alb=vec3(.088,.088,.092)*(.88+.24*n); float lw=max(aw,.16); float mk=0.; 
  if(cl<5.5){ mk=(one>.5?0.:band(abs(lat),.10,.32,aw)*.9); float ln=mod(abs(lat)+(one>.5?1.65:0.),3.3); mk+=band(ln,1.57,1.73,aw)*(1.-smoothstep(1.5,6.,fs))*step(.62,fract(vR.y/8.)) *step(abs(lat),hw-1.6)*step(1.9,abs(lat)); mk+=band(abs(lat),hw-.75,hw-.55,aw)*.8; }
  vec3 c=alb*li+vec3(.55,.52,.44)*min(mk,1.)*li*.55; float aer=aerial(); c+=lc*.052*aer*(cl<4.5?1.:.60); gl_FragColor=vec4(fogged(c,vW)*a,a); }`,F=`uniform float uKind; varying float vL,vHw; varying vec4 vRd; void main(){ if(uKind<.5){ float e=max(abs(vL)-vHw*.7,0.); float cl=floor(vRd.z+.01); gl_FragColor=vec4(roadCol(cl)*vRd.w*(.40*exp(-pow(e/9.,1.3))+.075*exp(-e/24.)),0.); } else { float e=max(vL,0.); if(vRd.y<0.){ gl_FragColor=vec4(0.,0.,0.,vRd.w*exp(-e/20.)); return; }   // 자세한 단지의 바닥빛은 알파에 따로 담는다
 gl_FragColor=vec4(mix(vec3(1.,.90,.74),vec3(1.,.78,.52),vRd.z)*(vRd.y*exp(-e/7.)+vRd.w*exp(-e/20.)),0.); } }`,k=`uniform highp sampler2D uPath; uniform float uStep; attribute vec4 fa; attribute vec3 fb; varying vec3 vC2;
vec4 at(float i){ return texelFetch(uPath,ivec2(int(mod(i,256.)),int(i/256.)),0); }
void main(){ float len=fa.y*uStep, s=mod(fa.z+uTime*abs(fa.w),len); float k=fa.w<0.?len-s:s, i=min(floor(k/uStep),fa.y-1.), f=k/uStep-i; vec4 a=at(fa.x+i), b=at(fa.x+i+1.); vec3 w=mix(a.xyz,b.xyz,f); vec2 d=normalize(b.xz-a.xz+1e-5)*sign(fa.w); w+=vec3(-d.y,0.,d.x)*fb.x; w.y+=.8; float vis=min(a.w,b.w)*smoothstep(0.,25.,min(s,len-s));
  vec3 v=uCam-w; float L=length(v), c=dot(normalize(v.xz+1e-4),d); vec3 col=mix(vec3(1.,.075,.035)*1.5,vec3(1.,.93,.80)*3.0,smoothstep(-.25,.25,c)); vec4 mv=viewMatrix*vec4(w,1.); float sz=1.9*uPx/max(L,1.), m=max(sz,2.2), g=sz*sz/(m*m); float aer=aerial(); vC2=col*max(g,.03)*(1.+2.6*aer)*vis*fb.y*fogT(w); gl_PointSize=min(m,40.); gl_Position=projectionMatrix*mv; if(vis<.01) gl_Position=vec4(2.,2.,2.,1.); }`;var R=e.i(5758);let _={walk:[1.4,1.1,.7],west:[.64,.83,1],east:[.64,.83,1]},M=`#define CORE .62
#define HALFW 9.0
attribute vec2 aSide; attribute float aS; uniform vec2 uRes; varying vec3 vW; varying float vS,vQ,vH,vM;
void main(){
  vec4 a=projectionMatrix*viewMatrix*vec4(position,1.), b=projectionMatrix*viewMatrix*vec4(position+vec3(aSide.x,0.,aSide.y),1.);
  float px=a.w>2.&&b.w>2.?length((b.xy/b.w-a.xy/a.w)*uRes*.5):uPx/2.;   // 길 옆으로 1m가 화면에서 몇 화소인지
  vH=max(CORE,1.0/max(px,1e-3)); vM=max(1.,vH); float hw=HALFW*vM;       // 멀어도 심이 두 화소보다 가늘어지지 않는다
  vW=position+vec3(aSide.x*hw*uv.x,min(length(position-uCam)*6e-4,3.),aSide.y*hw*uv.x); vQ=hw*uv.x; vS=aS; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); // 멀수록 조금 띄워 길바닥과 겹쳐 떨리지 않게 한다
}`,H=`#define CORE .62
#define HALFW 9.0
uniform vec3 uCol; uniform float uFrom,uLen,uHead,uRun,uKeep,uFlow,uFlowOn,uGain; uniform vec2 uText,uUnder; varying vec3 vW; varying float vS,vQ,vH,vM;
void main(){
  float thin=CORE/vH, core=exp(-vQ*vQ/(vH*vH))*mix(thin,1.,.35), soft=exp(-vQ*vQ/(9.*vM*vM)), wide=exp(-vQ*vQ/(36.*vM*vM));
  float d=uHead-vS, lit=smoothstep(-1.5,1.5,d)*smoothstep(uFrom-2.,uFrom+36.,vS)*smoothstep(uLen+3.,uLen-3.,vS);
  float near=mix(.45,1.,smoothstep(6.,70.,uLen-vS));                      // 세 길이 모이는 곳이 하얗게 타지 않게
  float tail=exp(-max(d,0.)/(75.*vM))*uRun; vec3 c=uCol*lit*near*(core*(1.35*uKeep+1.6*tail)+soft*(.36*uKeep+.36*tail)+wide*(.13*uKeep+.12*tail));
  float f=uFlow-vS, ft=step(0.,f)*exp(-max(f,0.)/42.)*uFlowOn; c+=uCol*lit*near*(core*1.0*ft+soft*.16*ft);
  float e=(d*d+vQ*vQ)/(2.*vM*vM), r1=exp(-e/(3.2*3.2)), r2=exp(-e/(1.5*1.5)); c+=mix(uCol,vec3(1.),.5)*(r1*.9+r2*3.4)*uRun*smoothstep(uFrom-2.,uFrom+8.,vS);
  float g1=exp(-(f*f+vQ*vQ)/(2.*2.4*2.4)); c+=mix(uCol,vec3(1.),.4)*g1*1.3*uFlowOn*near*smoothstep(uFrom,uFrom+30.,vS);
  c*=smoothstep(HALFW,HALFW*.7,abs(vQ)/vM);
  // 글 열 뒤에서는 끄고 오른쪽에서 서서히 켠다. 내려오는 동안(uUnder.y)에는 글 아래쪽을 지나는 빛도 보인다
  c*=max(smoothstep(uText.x,uText.y,gl_FragCoord.x),uUnder.y*smoothstep(uUnder.x,uUnder.x*.8,gl_FragCoord.y));
  gl_FragColor=vec4(c*uGain*fogT(vW),1.);
}`;var T=e.i(37800),D=e.i(5080);let E=Object.entries(T.n).map(([e,t])=>`#define ${e} ${T.o.indexOf(t)}`).join("\n")+`
#define NSTYLE ${T.o.length}
#define LMAX 8.0
#define TOPZ 137.5
#define F0Z 24.2
`+i,A={main:{type:o.HalfFloatType,samples:4},flat:{type:o.HalfFloatType,depthBuffer:!1}},O=e=>({A:Float32Array,n:e}),N=e=>({...O(e),each:!0}),j={position:O(3),normal:O(3),uv:O(2)},I={...j,lm:O(2),info:O(2),tint:{A:Uint16Array,n:4,unit:!0}},B={...j,lm:O(2),tint:O(3)},G={position:O(3),rn:O(3),rd:O(4)},U={position:O(3),gc:O(3),gs:O(3)},K={position:O(3),normal:{A:Int8Array,n:4,unit:!0},uv:O(2),info:O(2),tint:{A:Uint8Array,n:4,unit:!0}},{DoubleSide:V,BackSide:J,CustomBlending:Q,AddEquation:Y,OneFactor:Z,OneMinusSrcAlphaFactor:$}=o,X={transparent:!0,depthWrite:!1,blending:Q,blendSrc:Z,blendDst:Z,blendEquation:Y},ee={transparent:!1,blending:Q,blendSrc:Z,blendDst:$,blendEquation:Y},et=e=>({polygonOffset:!0,polygonOffsetFactor:-e,polygonOffsetUnits:-2*e});var ea=e.i(38934);let{smoothstep:eo}=t.rB;e.s(["makeNight",0,function(e,i){let Q=e.R,Y=e.S,Z=e.C,$=[];Q.autoClear=!1,Q.info.autoReset=!1,Q.outputColorSpace=t.Rg,Q.toneMapping=t.rK,Q.debug.checkShaderErrors=!1,Q.capabilities.getMaxAnisotropy(),Y.matrixWorldAutoUpdate=!1;let ei=e=>($.push(e),e),{U:el,look:ev,post:er,list:ec}=function(){let e=e=>({value:e}),t={uTime:e(0),uCam:e(new o.Vector3),uPx:e(1e3),uBlink:e(1),uProbe:e(0),uWin:e(1),uHide:e(0),uFogK:e(1/R.m.fog),uFrame:e(new o.Vector4),uC0:e(new o.Vector2),uHalf:e(1),uGoal:e(new o.Vector2),uLm:e(null),uLmG:e(null),uCityL:e(null),uCityB:e(new o.Vector3(...D.r)),uEnv:e(null),uEnvOn:e(0),uTw:e(new o.Vector4(-37.77,-14.9,37.18,28.12)),uIt:e(1),uHall:e(1),uWelcome:e(0),uP:e(T.o.flatMap(e=>[0,4,8,12].map(t=>new o.Vector4(...T.D[e].slice(t,t+4)))))},a=[];function i(e,{shapes:t,points:o=!1,into:l=["main"]}){let v={proto:e(),shapes:t,points:o,into:l,done:null};return a.push(v),v}function _(a,l,v,r={},c={}){let n=(i,v)=>new o.ShaderMaterial({vertexShader:E+a,fragmentShader:E+l,uniforms:{...t,...Object.fromEntries(Object.entries(r).map(([t,a])=>[t,e(a)])),...i},...c,...v}),f=i(n,v);return Object.assign((e,t)=>{let a=n(e,t);return a.userData.look=f,a},{done:()=>f.done})}let A=(e,t,a="flat")=>i(()=>new o.ShaderMaterial({vertexShader:"varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1}),{shapes:[{position:O(3)}],into:[a]}).proto;return{U:t,list:a,look:{facade:_(v,l+r,{shapes:[I]}),city:_(q,l+S,{shapes:[K]}),ground:_("varying vec3 vW; varying vec4 vC; void main(){ vW=(modelMatrix*vec4(position,1.)).xyz; vC=projectionMatrix*viewMatrix*vec4(vW,1.); gl_Position=vC; }",u,{shapes:[j]},{uReg:null,uRefl:null,uReflOn:0}),sky:_("varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }",b,{shapes:[j]},{},{side:J,depthWrite:!1,depthFunc:o.LessEqualDepth}),lightmap:_("attribute vec3 rn; attribute vec4 rd; uniform float uSpread; varying float vL,vHw; varying vec4 vRd; void main(){ vRd=rd; if(rd.w<=0.) vRd.w=1./(1.+position.y*.16); float w=rd.x+uSpread; vL=rn.z*w; vHw=rd.x; vec2 p=vec2(position.x+rn.x*rn.z*w,-(position.z+rn.y*rn.z*w)); gl_Position=vec4((p-uCityB.xy)/uCityB.z,0.,1.); }",F,{shapes:[G],into:["flat"]},{uKind:0,uSpread:70},{...X,depthTest:!1,side:V}),land:_("attribute float kind; varying vec3 vW; varying float vK; void main(){ vW=position; vK=kind; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",W,{shapes:[{position:O(3),kind:O(1)}]},{},{depthTest:!1,depthWrite:!1}),road:_(P,l+L,{shapes:[G]},{uDeck:0},{...ee,side:V}),solid:_(c,n,{shapes:[I]},{uLobby:0,uGain:1},{side:V}),emit:_(c,f,{shapes:[I,B]},{uGain:1},{side:V}),glass:_(s,m,{shapes:[I]},{},{transparent:!0,depthWrite:!1}),mark:_("attribute float kind; varying vec3 vW; varying float vK; void main(){ vW=position; vK=kind; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }","varying vec3 vW; varying float vK; void main(){ float d=length(vW-uCam); float a=.86*(.72+.28*vn(vW.xz*3.5)); a*=1.-smoothstep(500.,900.,d); vec3 c=(vK<.5?vec3(.60,.60,.58):vec3(.55,.36,.07))*(groundLight(vW,0.)+vec3(.004)); gl_FragColor=vec4(fogged(c,vW),a); }",{shapes:[{position:O(3),kind:O(1)}]},{},{transparent:!0,depthWrite:!1,side:V,...et(2)}),tree:_(p,x,{shapes:[{...j,leaf:O(1),cn:O(3),iP:N(4),iQ:N(2)}]},{uLeaf:null,uLeafCol:new o.Color},{side:V,alphaToCoverage:!0}),pole:_(y,"varying vec3 vW,vN,vG,vLc; varying float vE; void main(){ vec3 c=vec3(.30,.31,.32)*(vG*(.6-.4*normalize(vN).y)+vec3(.012,.015,.022)); c=mix(c,vLc*5.5,step(.5,vE)); gl_FragColor=vec4(fogged(c,vW),1.); }",{shapes:[{...j,em:O(1),iP:N(4)}]},{uLc:new o.Vector3},{side:V}),car:_(d,w,{shapes:[{...j,part:O(2),iP:N(4),iC:N(3)}]},{uMove:0},{side:V}),pool:_("attribute vec4 iP; attribute vec3 iC; varying vec2 vP; varying vec3 vW; varying float vF; void main(){ float a=iP.w; vec3 f=vec3(cos(a),0.,-sin(a)), r=vec3(sin(a),0.,cos(a)); vP=position.xz; vF=iC.x; vec3 w=iP.xyz+f*(position.x*17.+2.)+r*position.z*4.6; w.y=iP.y+.05; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }","varying vec2 vP; varying vec3 vW; varying float vF; void main(){ float x=vP.x; float a=smoothstep(0.,.12,x)*exp(-x*3.)*smoothstep(1.,0.,abs(vP.y)/(.25+.75*x)); gl_FragColor=vec4(vec3(1.,.95,.84)*a*.12*mix(exp(-length(vW-uCam)*uFogK),fogT(vW),smoothstep(215.,420.,uCam.y)),1.); }",{shapes:[{...j,iP:N(4),iC:N(3)}]},{},{...X,side:V,...et(3)}),way:_(M,H,{shapes:[{position:O(3),aSide:O(2),uv:O(2),aS:O(1)}]},{uText:new o.Vector2,uUnder:new o.Vector2(1,0),uRes:new o.Vector2(1,1),uCol:new o.Color,uKeep:0,uRun:0,uLen:0,uFrom:0,uHead:0,uFlow:0,uFlowOn:0,uGain:1},{...X,side:V,...et(4)}),skirt:_("varying vec3 vW; void main(){ vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }","varying vec3 vW; void main(){ vec3 c=vec3(.30,.30,.29)*(cityLight(vW,1.)*.45+vec3(.030,.036,.050)); gl_FragColor=vec4(fogged(c,vW),1.); }",{shapes:[{position:O(3)}]},{},{side:V}),glow:_(h,g,{shapes:[U],points:!0},{},X),cityGlow:_(h,g,{shapes:[U],points:!0},{},{...X,defines:{CITY:1}}),flow:_(k,g,{shapes:[{position:O(3),fa:O(4),fb:O(3)}],points:!0},{uPath:null,uStep:1},X)},post:{copy:A("precision highp float; varying vec2 vU; uniform sampler2D tA; void main(){ gl_FragColor=texture2D(tA,vU); }",{tA:e(null)}),down:A(z,{tA:e(null),px:e(new o.Vector2),first:e(0)}),up:A("precision highp float; varying vec2 vU; uniform sampler2D tA,tB; uniform vec2 px; uniform float k; void main(){ vec3 s=vec3(0.); for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){ float w=(x==0?2.:1.)*(y==0?2.:1.); s+=texture2D(tA,vU+vec2(x,y)*px*1.2).rgb*w; } gl_FragColor=vec4(texture2D(tB,vU).rgb+s/16.*k,1.); }",{tA:e(null),tB:e(null),px:e(new o.Vector2),k:e(.85)}),out:A(C,{tA:e(null),tB:e(null),uBloom:e(.075),uExp:e(1),uSeed:e(0),uAsp:e(1)},"screen")}}}(),en=(0,ea.T)(Q.getContext(),i),ef=(e,a,o,i)=>new t.qL(e,a,{...o,...i}),es={generateMipmaps:!0,minFilter:t.Q4},em=(e,a,o=0)=>{let i=new(a.userData.look.points?t.sy:t.kE)(e,a);return i.frustumCulled=!1,i.renderOrder=o,Y.add(i),i},eu=ei(ef(960,540,A.main,es)),ep={value:0},ex={value:null},ed=em(new t.CQ(84e3,84e3,48,48).rotateX(-Math.PI/2),ev.ground({uReg:ex,uRefl:{value:eu.texture},uReflOn:ep}),-5),ew=em(new t.Gu(1,48,32),ev.sky(),-3),ey={value:1},eh=[ed],eg=[ew],eb=null,ez=null;function eC(e){let t={facade:ev.facade(),solid:ev.solid(),lobby:ev.solid({uLobby:{value:1}}),lobbyglass:ev.glass(),emissive:ev.emit({uGain:{value:1.5}}),sign:ev.emit(),signIt:ev.emit({uGain:ey})};return Object.entries(e).map(([e,a])=>{let o=em(a,t[/^sign_[MS]/.test(e)?"signIt":e.startsWith("sign_")?"sign":e],20*("lobbyglass"===e));return("facade"===e||"lobbyglass"===e)&&eg.push(o),o})}function eq([e,a]){ez=e.traffic,el.uFrame.value.set(...e.frame.eu,...e.frame.ev),el.uC0.value.set(...e.frame.c0),el.uHalf.value=e.frame.half,a.forEach(ei);let o=em(e.marks,ev.mark(),-4),i=em(ez.pool,ev.pool(),-2);return eh.push(o,i),[o,i,...e.trees.map(({kind:e,g:o})=>em(o,ev.tree({uLeaf:{value:a[e]},uLeafCol:{value:e?new t.Es(.066,.08,.046):new t.Es(.088,.094,.052)}}))),...e.poles.map(({color:e,g:t})=>em(t,ev.pole({uLc:{value:e}}))),em(e.glow,ev.glow(),30),em(e.parked,ev.car()),em(ez.body,ev.car({uMove:{value:1}})),em(ez.glow,ev.glow(),31)]}let eS=null;function eW(e){let a,o,i,l,v,r;return el.uGoal.value.set(...e.arrive),a={value:new t.wq(-2,-1)},o={value:new t.wq(1,0)},i={value:new t.wq(1,1)},l=[],v=e.list.map((e,v)=>{let r=function({path:e,S:a}){let o=e.length,i=[],l=(e,t)=>{let a=t[0]-e[0],o=t[1]-e[1],i=Math.hypot(a,o)||1;return[a/i,o/i]},v=l(e[0],e[1]),r=l(e[o-2],e[o-1]);i.push([e[0][0]-10*v[0],e[0][1]-10*v[1],-10,v,e[0][2]]),e.forEach((t,v)=>i.push([t[0],t[1],a[v],l(e[Math.max(0,v-1)],e[Math.min(o-1,v+1)]),t[2]])),i.push([e[o-1][0]+10*r[0],e[o-1][1]+10*r[1],a[o-1]+10,r,e[o-1][2]]);let c=[],n=[],f=[],s=[],m=[];i.forEach(([e,t,a,o,i],l)=>{for(let l of[-1,0,1])c.push(e,.07+i,-t),n.push(-o[1],-o[0]),f.push(l,0),s.push(a);if(l){let e=3*l-3,t=3*l;m.push(e,e+1,t,t,e+1,t+1,e+1,e+2,t+1,t+1,e+2,t+2)}});let u=new t.ld;return u.setAttribute("position",new t.ki(c,3)),u.setAttribute("aSide",new t.ki(n,2)),u.setAttribute("uv",new t.ki(f,2)),u.setAttribute("aS",new t.ki(s,1)),u.setIndex(m),u}(e),{id:c}=e,n=e.S[e.S.length-1],f={uText:a,uUnder:o,uRes:i,uKeep:{value:0},uRun:{value:0},uCol:{value:new t.Es(..._[c])},uLen:{value:n},uFrom:{value:0},uHead:{value:-99},uFlow:{value:-999},uFlowOn:{value:0}},s=(e,t,a)=>{l.push(em(r,ev.way({...f,uGain:{value:e}},{depthFunc:t}),a))};return s(1,t.WO,6),s(.09,t.fu,7),{id:c,len:n,u:f,i:v,left:function(e){let t=e.length,a=[],o=[];for(let o=0;o<t-1;o++)a.push((e[o+1][1]-e[o][1])/(e[o+1][0]-e[o][0]));for(let e=0;e<t;e++)o.push(0===e?a[0]:e===t-1?a[t-2]:2*a[e-1]*a[e]/(a[e-1]+a[e]));return a=>{if(a<=e[0][0])return e[0][1];if(a>=e[t-1][0])return e[t-1][1];let i=0;for(;a>e[i+1][0];)i++;let l=e[i+1][0]-e[i][0],v=(a-e[i][0])/l,r=1-v;return e[i][1]*(1+2*v)*r*r+o[i]*l*v*r*r+e[i+1][1]*v*v*(3-2*v)-o[i+1]*l*v*v*r}}(R.m.lights[c]),start:R.m.lights[c][0][0]}}),r=(e,t,a)=>{let o=Math.min(1,Math.max(0,(a-e)/(t-e)));return o*o*(3-2*o)},eb={meshes:l,text(e,t,i,l){a.value.set(e,t),o.value.set(i,l)},tick(e,t,a,o,c,n){for(let e of(i.value.set(o,c),l))e.visible=t>.003;let{arrive:f,flow:s}=R.m,m=r(f,f+1.3,e);for(let o of v){let i=o.start;o.u.uKeep.value=e<i?0:t,o.u.uRun.value=t*r(i,i+.25,e)*(1-m),o.u.uHead.value=o.len-o.left(e)+60*m;let l=a?-1:e-R.m.intro-o.i*(s.every/v.length),c=l<0?9:l%s.every/s.last;o.u.uFlowOn.value=c<1?t*r(0,.12,c)*(1-r(.93,1,c)):0;let f=n[o.id]?.from??0;o.u.uFlow.value=f+(o.len-f)*Math.min(1,c)}}},eh.push(...eb.meshes),eb.meshes}let eP={main:ei(ef(64,64,A.main)),flat:ei(ef(64,64,A.flat)),screen:null};function eL(e){let t=e.shapes.map(t=>(function({proto:e,points:t},a){let i=Object.values(a).some(e=>e.each),l=i?new o.InstancedBufferGeometry:new o.BufferGeometry;for(let[e,{A:t,n:v,unit:r,each:c}]of(i&&(l.instanceCount=1),Object.entries(a)))l.setAttribute(e,new(c?o.InstancedBufferAttribute:o.BufferAttribute)(new t(3*v),v,r));let v=t?new o.Points(l,e):new o.Mesh(l,e);return v.frustumCulled=!1,v})(e,t));Q.compile(t[0],Z);let a=Q.properties.get(e.proto).currentProgram;return e.ready=en.until(()=>a.isReady()),e.done=e.ready.then(()=>Promise.all(e.into.flatMap(e=>t.map(t=>en(()=>{Q.setRenderTarget(eP[e]),Q.render(t,Z)}))))).then(()=>t.forEach(e=>e.geometry.dispose())),e.done}let eF=async(e,a,{mip:o=!0,sharp:i=8}={})=>{await Promise.race(ec.map(e=>e.ready));let l=ei(new t.Sk(a));return l.flipY=!1,l.colorSpace=t.Ik,l.generateMipmaps=o,l.minFilter=o?t.Q4:t.VV,l.anisotropy=i,l.needsUpdate=!0,en(()=>{Q.initTexture(l),e.value=l})},ek=async e=>{await Promise.all(e.map(e=>e.material.userData.look.done)),await en(()=>{Q.setRenderTarget(eP.main),e.forEach(e=>Q.render(e,Z))})};async function eR(e){let t;await ev.lightmap.done(),await en(()=>{el.uCityL.value=(0,D.c)(e,{look:ev,keep:ei,renderer:Q,format:A.flat})}),await ek((eS=(t=(0,D.L)(e,{look:ev,add:em,keep:ei})).far,eh.push(...t.flat),t.flat))}async function e_(e){await Promise.all([...ec.map(eL),ek([ed,ew]),e.light.then(e=>eF(el.uLm,e,{mip:!1,sharp:1})),e.lightGround.then(e=>eF(el.uLmG,e)),e.ground.then(e=>eF(ex,e,{sharp:16})),e.model.then(eC).then(ek),Promise.all([e.site,e.leaf]).then(eq).then(ek),e.city.then(eR),e.roads.then(eW).then(ek)]),await en(eV),await en(()=>e$(0))}let eM=new t.kE(ei(new t.ld)),eH=new t.VT,{copy:eT,down:eD,up:eE,out:eA}=er;eM.geometry.setAttribute("position",new t.f5(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),eM.frustumCulled=!1;let eO=(e,t,a)=>{eM.material=e,Q.setRenderTarget(t,a),Q.render(eM,eH)},eN=null,ej=[],eI=[],eB="",eG=()=>{eN?.dispose(),[...ej,...eI].forEach(e=>e.dispose())},eU=ei(new a.P(512,{...A.flat,...es})),eK=new t.pg(2,12e3,eU);function eV(){el.uTime.value=18,el.uCam.value.copy(eK.position),el.uProbe.value=1,el.uPx.value=256;let e=Y.children.filter(e=>e.visible&&e!==ew&&e!==ed&&e!==eS);e.forEach(e=>{e.visible=!1});let t=ef(512,512,A.main);Q.setClearColor(0,1),eK.children.forEach((e,a)=>{Q.setRenderTarget(t),Q.clear(),Q.render(Y,e),eU.texture.generateMipmaps=5===a,eT.uniforms.tA.value=t.texture,eO(eT,eU,a)}),t.dispose(),e.forEach(e=>{e.visible=!0}),el.uProbe.value=0,el.uEnv.value=eU.texture,el.uEnvOn.value=1}eK.position.set(50.4,60,-44),eK.coordinateSystem=Q.coordinateSystem,eK.updateCoordinateSystem(),eK.updateMatrixWorld(!0);let eJ=new t.zm;eJ.matrixAutoUpdate=!1;let eQ=new t.nd().makeScale(1,-1,1),eY=e=>{for(let t of eg)t.matrixWorld.elements[0]=e?-1:1},eZ=0;function e$(a){!function(){let{w:t,h:a,dpr:o}=e.size,i=Math.round(t*o),l=Math.round(a*o);if(eB!==i+"x"+l){eB=i+"x"+l,eG(),eN=ef(i,l,A.main),ej=[],eI=[];for(let e=1;e<=6;e++){let t=Math.max(2,i>>e),a=Math.max(2,l>>e);ej.push(ef(t,a,A.flat)),eI.push(ef(t,a,A.flat))}eu.setSize(i>>1,l>>1),eA.uniforms.uAsp.value=t/a}}(),el.uTime.value=18+a,ez.move(18+a,eZ);let o=el.uPx.value=Z.projectionMatrix.elements[5]*eN.height/2;if(Q.info.reset(),ep.value=e.level>1?0:Math.max(0,Math.min(1,(95-Z.position.y)/45)),ep.value>0){let e,a,i,l,v;el.uPx.value=.5*o,eJ.matrixWorld.copy(eQ).multiply(Z.matrixWorld),eJ.matrixWorldInverse.copy(Z.matrixWorldInverse).multiply(eQ),eJ.projectionMatrix.copy(Z.projectionMatrix),e=new t._m(new t.cE(0,1,0),-.02).applyMatrix4(eJ.matrixWorldInverse),a=new t.$i(e.normal.x,e.normal.y,e.normal.z,e.constant),i=eJ.projectionMatrix,l=new t.$i((Math.sign(a.x)+i.elements[8])/i.elements[0],(Math.sign(a.y)+i.elements[9])/i.elements[5],-1,(1+i.elements[10])/i.elements[14]),a.multiplyScalar(2/a.dot(l)),i.elements[2]=a.x,i.elements[6]=a.y,i.elements[10]=a.z+1,i.elements[14]=a.w,eJ.projectionMatrixInverse.copy(i).invert(),el.uCam.value.setFromMatrixPosition(eJ.matrixWorld),v=eh.map(e=>e.visible),eh.forEach(e=>{e.visible=!1}),Q.setRenderTarget(eu),Q.clear(),eY(!0),Q.render(Y,eJ),eY(!1),eh.forEach((e,t)=>{e.visible=v[t]}),el.uPx.value=o}el.uCam.value.setFromMatrixPosition(Z.matrixWorld),Q.setRenderTarget(eN),Q.setClearColor(0,1),Q.clear(),Q.render(Y,Z);let i=eN;ej.forEach((e,t)=>{eD.uniforms.tA.value=i.texture,eD.uniforms.px.value.set(1/i.width,1/i.height),eD.uniforms.first.value=+(0===t),eO(eD,e),i=e});for(let e=ej.length-2;e>=0;e--)eE.uniforms.tA.value=(e===ej.length-2?ej[e+1]:eI[e+1]).texture,eE.uniforms.tB.value=ej[e].texture,eE.uniforms.px.value.set(1/ej[e+1].width,1/ej[e+1].height),eO(eE,eI[e]);eA.uniforms.uExp.value=2.15*(1+.28*eo(Z.position.y,230,900)),eA.uniforms.tA.value=eN.texture,eA.uniforms.tB.value=eI[0].texture,eA.uniforms.uSeed.value=e.reduce?0:61*a%97,eO(eA,null)}return{prepare:e_,draw:e$,get ways(){return eb},set(e){el.uIt.value=e.it,el.uHall.value=e.hall,el.uWelcome.value=e.welcome,ey.value=Math.min(1,Math.max(.03,(e.it-.86)/.12)),eZ=el.uHide.value=e.hide},dispose(){eG(),$.forEach(e=>e.dispose()),ec.forEach(e=>e.proto.dispose())}}}],26724)}]);