import * as THREE from 'three';
import {mat,add,U,Q,V3} from './gfx.js';
import {J as LJ,A as LA} from './load.js';
import {mkHull,bake,DW,DH,NX,NY,NZ} from './crush.js';
export const CROWS=224,HULL={};const CW=40,DS=64,dfD=new Uint16Array(DW*DH*NZ*4),SF=[],SR=new Int16Array(DS);let dfT;for(let i=DS-1;i>=0;i--)SF.push(i);
export let CM;let CB,data,tex,plT;const G={},WG={};
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
export const PLN=64;
function plates(){
  const c=document.createElement('canvas');c.width=1024;c.height=2048;const x=c.getContext('2d'),L='ABCDEFGHJKLMNPRSTUVWXYZ',rnd=n=>Math.random()*n|0;const T=[];
  for(let i=0;i<PLN;i++){const X=i%4*256,Y=(i>>2)*128,sp=i<6;let t=sp?['VR 002','PSPD 11','PSPD 27','PSPD 40','PORT 01','SWAT 3'][i]:L[rnd(23)]+L[rnd(23)]+L[rnd(23)]+' '+(100+rnd(900));T.push(t);const g=x.createLinearGradient(0,Y,0,Y+128);if(sp&&i&&i!==4){g.addColorStop(0,'#eef1f4');g.addColorStop(1,'#d8dde2')}else{g.addColorStop(0,'#f4ead2');g.addColorStop(.62,'#efe6d2');g.addColorStop(1,'#d99a62')}x.fillStyle=g;x.fillRect(X,Y,256,128);
    x.fillStyle='#24506b';x.fillRect(X,Y,256,25);x.fillStyle='#f6efe0';x.font='700 17px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('P O R T   S A B L E',X+128,Y+14);
    x.fillStyle='#1b2f45';x.font='700 62px "Arial Narrow",Arial';x.save();x.translate(X+128,Y+70);const w=x.measureText(t).width;x.scale(Math.min(1,222/w),1);x.fillText(t,0,2);x.restore();x.font='600 13px Arial';x.fillText(sp&&i&&i!==4?'CITY OWNED':'WHERE THE TIDE PAYS',X+128,Y+115);x.strokeStyle='#8d8674';x.lineWidth=3;x.strokeRect(X+2,Y+2,252,124);x.fillStyle='#555';for(const s of[34,222]){x.beginPath();x.arc(X+s,Y+36,3.4,0,7);x.fill()}}
  plates.T=T;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.flipY=false;return t}
function livery(){const c=document.createElement('canvas');c.width=1024;c.height=2048;const x=c.getContext('2d'),row=(i,f)=>{x.save();x.beginPath();x.rect(0,i*256,1024,256);x.clip();x.translate(0,i*256);f();x.restore()},tx=(t,X,Y,s,col,font='900 italic',al='center',w)=>{x.font=font+' '+s+'px "Arial Black",Arial';x.textAlign=al;x.textBaseline='middle';x.fillStyle=col;x.fillText(t,X,Y,w)};
  row(0,()=>{tx('POLICE',512,118,190,'#101722','900','center',820);x.fillStyle='#b8862b';x.fillRect(60,222,904,14);tx('PORT SABLE',512,205,30,'#101722','700')});
  row(1,()=>{x.fillStyle='#e8641b';x.beginPath();x.moveTo(40,196);x.lineTo(984,196);x.lineTo(960,232);x.lineTo(16,232);x.fill();tx('VANCE',512,70,130,'#14202c','900 italic','center',760);tx('RECOVERY',512,160,74,'#14202c','900 italic','center',760);tx('MISS A PAYMENT, MEET US',512,215,28,'#fff','700')});
  row(2,()=>{for(let i=0;i<40;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#10151a':'#f3efe4';x.fillRect(i*26,196+j*26,26,26)}tx('SABLE CAB',512,110,120,'#f3efe4','900 italic','center',800)});
  row(3,()=>{tx('QUAYLINE',560,90,130,'#17466b','900 italic','center',720);tx('FREIGHT & PARCEL',560,185,54,'#e8641b','700','center',640);x.strokeStyle='#17466b';x.lineWidth=16;x.beginPath();x.arc(110,120,62,.6,5.6);x.stroke()});
  row(4,()=>{tx('BRINELL',512,95,140,'#e9e2cf','900','center',760);tx('SECURE TRANSPORT',512,195,52,'#c9a24a','700','center',760)});
  row(5,()=>{tx('LUCKY OYSTER',512,95,110,'#b3261c','900 italic','center',880);tx('RAW BAR  -  WE COME TO YOU',512,190,44,'#17466b','700','center',800)});
  row(6,()=>{tx('TIDEWATER POWER',512,120,96,'#1d5a44','900','center',900)});
  row(7,()=>{x.fillStyle='#d8dde2';for(let i=0;i<2;i++)x.fillRect(0,96+i*40,1024,22)});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.flipY=false;return t}
export const plateText=i=>plates.T[i];
const VD=`in vec4 aT;in vec2 uv;in float aI;uniform sampler2D uCT;uniform highp sampler3D uDf;out vec3 vO;out vec2 vUv;out vec2 vA;flat out ivec3 vK;out float vD;
vec4 cx(int i,int r){return texelFetch(uCT,ivec2(i,r),0);}
vec3 rY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}vec3 rX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
vec3 rZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
vec4 dfm(vec3 p,vec3 n,int row,vec4 L,vec4 b,bool dn,float hk,vec2 hh){vec4 d=vec4(0.);
 if(dn)for(int i=0;i<6;i++){vec4 e=cx(8+i,row);if(e.w<=0.)continue;vec3 q=p-e.xyz;q.y*=.8;float R=.30+e.w*1.5,k=smoothstep(R,0.,length(q));if(k<=0.)continue;d.xyz-=normalize(vec3(e.x,e.y*.25,e.z*.55)+1e-4)*k*e.w;d.w=max(d.w,k*min(1.,e.w*4.));}
 if(L.x>-.5){int s=int(L.x+.5);vec3 t=clamp(vec3((p.x+L.y)/(2.*L.y),p.y/L.z,(p.z-b.x)/(b.y-b.x)),0.,1.);vec4 q=textureLod(uDf,(vec3(float(s%8)*8.,float(s/8)*5.,0.)+.5+t*vec3(7.,4.,17.))/vec3(64.,40.,18.),0.)*(1.-b.z);float w=q.w;
  if(w>.004){float z=textureLod(uNz,p.zx*.31+p.y*.23+L.w,2.).r,f=abs(fract(p.z*3.9+p.y*2.1+z*3.1)-.5)*4.-1.,g=abs(fract(p.x*3.1-p.y*3.7+z*4.7+.3)-.5)*4.-1.;q.xyz+=n*w*(f*.026+g*.018);}
  if(hk>0.){float u=clamp((p.z-hh.y)/max(b.y-.35-hh.y,.2),0.,1.);q.y+=hk*(1.-abs(u*2.-1.));}d+=q;}
 return d;}
`;
const VBODY=`int row=int(aI+.5),pt=int(aT.y+.5);vK=ivec3(int(aT.x+.5),pt,row);vUv=uv*3.999878;vA=aT.zw/255.;vO=p;vD=0.;
 vec4 p4=cx(34,row),p5=cx(35,row),Lt=cx(36,row),h8=cx(38,row);int gr=pt==20?0:pt==21?1:pt==22?2:pt==23?3:pt==1||pt==11?4:pt==2||pt==12?5:pt==26?6:pt==27?7:-1,hd=int(p4.x+.5),ol=int(p4.y+.5)-1;
 if(gr>=0&&((hd>>gr)&1)==1||ol>=0&&gr!=ol&&!(ol==4&&gr==6)&&!(ol==5&&gr==7)){p=vec3(0.,-80.,0.);pt=0;}
 else{bool dn=cx(14,row).w>.5;if(pt!=3&&(dn||Lt.x>-.5)){vec4 b=cx(37,row);float hk=pt==20?p5.z:0.;vec3 q0=p;vec4 d=dfm(q0,n,row,Lt,b,dn,hk,h8.xy);
#ifndef SHADOWPASS
  vec3 a=normalize(cross(abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),n)),c=cross(n,a),e1=a*.045+dfm(q0+a*.045,n,row,Lt,b,dn,hk,h8.xy).xyz-d.xyz,e2=c*.045+dfm(q0+c*.045,n,row,Lt,b,dn,hk,h8.xy).xyz-d.xyz,m=cross(e1,e2);float l=length(m);if(l>1e-7)n=m/l;
#endif
  p+=d.xyz;vD=d.w;}
 if(pt==20&&p4.z>.0005){vec3 o=vec3(0.,h8.x,h8.y);p=rX(p-o,-p4.z)+o;n=rX(n,-p4.z);}
 if(pt==21&&p4.w>.0005){vec3 o=vec3(0.,h8.z,h8.w);p=rX(p-o,p4.w)+o;n=rX(n,p4.w);}
 if(pt==22||pt==23){float a=pt==22?p5.x:p5.y;if(abs(a)>.0005){vec3 o=vec3(-sign(a)*.72*Lt.y,.56,0.);p=rZ(p-o,-a)+o;n=rZ(n,-a);p.z+=abs(a)*(pt==22?.3:-.3);}}}
 if(pt==1||pt==11||pt==26||pt==2||pt==12||pt==27){vec4 h=cx(22,row);bool l=pt==1||pt==11||pt==26;vec3 o=vec3(l?h.x:-h.x,h.y,h.z);float a=l?-cx(6,row).z:cx(6,row).w;p=rY(p-o,a)+o;n=rY(n,a);if(pt==11||pt==12){float w=l?cx(14,row).y:0.;p.y-=w*.36;}}
 if(pt==3){vec4 h=cx(23,row);float a=cx(14,row).x;vec3 q=rX(p-h.xyz,h.w);float c=cos(a),z=sin(a);q=vec3(q.x*c-q.y*z,q.x*z+q.y*c,q.z);p=rX(q,-h.w)+h.xyz;vec3 m=rX(n,h.w);m=vec3(m.x*c-m.y*z,m.x*z+m.y*c,m.z);n=rX(m,-h.w);}
 if(pt==4){vec4 h=cx(23,row);float a=cx(14,row).x;p=rX(rY(rX(p-h.xyz,h.w),a),-h.w)+h.xyz;n=rX(rY(rX(n,h.w),a),-h.w);}if(pt==5){vec4 h=cx(23,row);float a=cx(14,row).x;p=rY(p-h.xyz,a)+h.xyz;n=rY(n,a);}if(pt==6){vec4 h=cx(22,row);float a=cx(14,row).x*5.;p=rX(p-h.xyz,a)+h.xyz;n=rX(n,a);}
 vec4 r0=cx(0,row),r1=cx(1,row),r2=cx(2,row);M=transpose(mat4(r0,r1,r2,vec4(0.,0.,0.,1.)));`;
const VWHEEL=`int iw=int(aI+.5),row=iw/4,wi=iw%4,pt=int(aT.y+.5);vK=ivec3(int(aT.x+.5),pt+100,row);vUv=uv;vA=aT.zw/255.;vD=0.;vec4 g=cx(16+wi,row),sc=cx(21,row);p*=vec3(sc.y,sc.x,sc.x);vO=p;float sd=(wi%2==1)?-1.:1.,st=cx(20,row)[wi];
 if(pt==0){p=rX(p,g.w*sd);n=rX(n,g.w*sd);}if(sd<0.){p.xz=-p.xz;n.xz=-n.xz;}{float cb=cx(39,row)[wi];p=rZ(rY(p,st),cb)+g.xyz;n=rZ(rY(n,st),cb);}if(p.y<g.y-sc.z&&pt==0){p.y=g.y-sc.z;}
 vec4 r0=cx(0,row),r1=cx(1,row),r2=cx(2,row);M=transpose(mat4(r0,r1,r2,vec4(0.,0.,0.,1.)));`;
const FD=`uniform sampler2D uCT,uPl,uLv;in vec3 vO;in vec2 vUv;in vec2 vA;flat in ivec3 vK;in float vD;
vec4 cx(int i){return texelFetch(uCT,ivec2(i,vK.z),0);}
float seg(vec2 p,vec4 s){vec2 a=p-s.xy,b=s.zw-s.xy;return length(a-b*sat(dot(a,b)/max(dot(b,b),1e-6)));}
vec2 hex(vec2 p){vec2 r=vec2(1.,1.7320508),h=r*.5,a=mod(p,r)-h,b=mod(p-h,r)-h;vec2 g=dot(a,a)<dot(b,b)?a:b;g=abs(g);return vec2(max(dot(g,vec2(.5,.8660254)),g.x),0.);}
vec3 pv(vec3 n,vec3 wp,vec2 u){mat3 T=cot(n,wp-uCam,u);vec3 V=normalize(uCam-wp);return vec3(dot(V,T[0]),dot(V,T[1]),max(dot(V,n),.22));}
vec3 egrad(float e,vec3 n,vec3 wp){vec3 dx=dFdx(wp),dy=dFdy(wp),a=cross(dy,n),b=cross(n,dx);float d=dot(dx,a);vec3 g=(a*dFdx(e)+b*dFdy(e))*sign(d);return g/max(length(g),1e-6);}
float edst(float e,vec3 n,vec3 wp){vec3 dx=dFdx(wp),dy=dFdy(wp),a=cross(dy,n),b=cross(n,dx);float d=dot(dx,a);return e/max(length(a*dFdx(e)+b*dFdy(e))/max(abs(d),1e-12),.05);}
`;
const FS=`int m=vK.x;float e=vA.y,ao=vA.x,px=max(length(fwidth(wp))*.6,1e-5),d=edst(e,s.gn,wp);d=e>.997?1.:d;vec3 O=vO;vec4 c0=cx(3),c1=cx(4),X=cx(7),Y=cx(15);float side=O.x>0.?1.:0.;vec3 gx=dFdx(O),gy=dFdy(O),wx=dFdx(wp),wy=dFdy(wp);s.ao=.28+.72*ao;
 vec4 nz=texture(uNz,(O.xz+O.y*vec2(.7,.3))*.9),n2=texture(uNz,(O.zy+O.x)*3.1);float dirt=c1.w*sat((.75-O.y)*1.15+.12+(nz.r-.5)*1.2)*(.55+.9*n2.a);
 if(m==0||m==1||m==22){vec3 P=m==0?c0.rgb:c1.rgb;float fl=c0.w;if(vK.y<100&&abs(O.x)>.6){vec4 lv=cx(32),lw=cx(33);if(lw.x>=0.){vec2 q=vec2((lv.x-O.z)*sign(O.x),O.y-lv.y)/lv.zw;if(abs(q.x)<1.&&abs(q.y)<1.){vec4 t=texture(uLv,vec2((q.x*.5+.5),(lw.x+.5-q.y*.5)/8.));P=mix(P,t.rgb,t.a);fl*=1.-t.a;}}}s.me=fl*.62;s.ro=mix(.5,.36,fl);s.coat=Y.x>.5?0.:1.;if(Y.x>.5)s.ro=.58;s.alb=P;if(fl>0.){float sp=h21(floor(O.zy*420.)+floor(O.x*420.));s.alb*=1.+fl*(sp-.5)*.16*sat(1.-px*260.);}s.spec=.6;
  if(vK.y<100){float gp=sat((.0021-d)/px+.5)*min(1.,.0034/px);vec3 g=e<.999?egrad(e,s.gn,wp):vec3(0.);float bv=exp(-max(d-.0021,0.)/.0022)*(e<.999?1.:0.)*sat(1.-px*160.);s.gn=s.n=normalize(s.gn-g*bv*.75);s.alb=mix(s.alb,vec3(.004),gp);s.coat*=1.-gp;s.me*=1.-gp;s.ao*=1.-.7*gp;}
  if(vD>.012){vec3 on=abs(cross(gx,gy));bool py=on.y>max(on.x,on.z),pX=!py&&on.x>on.z;vec2 q=py?O.xz:pX?O.zy:O.xy,q1=py?gx.xz:pX?gx.zy:gx.xy,q2=py?gy.xz:pX?gy.zy:gy.xy;vec3 a1=cross(wy,s.gn),a2=cross(s.gn,wx),T=a1*q1.x+a2*q2.x,B=a1*q1.y+a2*q2.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-18));float k=sat(vD*1.3),fk=sat(1.4-px*55.);
   vec2 g=vec2(0.);float cr=0.;for(int o=0;o<2;o++){float S=o==0?2.6:6.2;vec2 z=vec2(q.x*.94+q.y*.34,q.y*.94-q.x*.34)*vec2(S,S*.7)+float(o)*7.3,i=floor(z),f=z-i,ia=i,ib=i;float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=vec2(float(x),float(y)),r=c+h22(i+c)-f;float d=dot(r,r);if(d<a){b=a;ib=ia;a=d;ia=i+c;}else if(d<b){b=d;ib=i+c;}}float ed=sqrt(b)-sqrt(a),w=smoothstep(0.,.34,ed);vec2 A=h22(ia+31.)-.5,Bq=h22(ib+31.)-.5;g+=mix((A+Bq)*.5,A,w)*(o==0?1.15:.62);cr=max(cr,smoothstep(.12,.0,ed)*(o==0?1.:.55));}
   cr*=fk;s.n=s.gn=normalize(s.gn+(T*g.x+B*g.y)*im*k*fk);float st=texture(uNz,q*vec2(.55,7.)+3.1).r,ch=n2.a*.60+cr*.16*k+k*.16,sr=smoothstep(.62,.74,st*.75+k*.18)*smoothstep(.35,.75,k),pr=max(smoothstep(.66,.72,ch),sr*.75),sc=max(smoothstep(.73,.79,ch),sr*smoothstep(.60,.70,n2.r));s.alb=mix(s.alb,s.alb*.55+vec3(.10),pr*.8);s.alb=mix(s.alb,vec3(.21,.21,.22),sc);s.me=mix(s.me,.8,sc);s.ro=mix(s.ro,.44,max(sc,pr*.6));s.coat*=1.-max(sc,pr*.7);s.ao*=1.-.42*k*cr-.10*k;}
  dirt=min(dirt,.95);s.alb=mix(s.alb,vec3(.13,.108,.082),dirt);s.me*=1.-dirt;s.ro=mix(s.ro,.85,dirt);s.coat*=1.-dirt*.93;s.coat*=mix(1.,.9,nz.a);
  if(uWet>0.){s.ro*=1.-.3*uWet;s.coat=max(s.coat,uWet*.7);}}
 else if(m==5){s.alb=vec3(.012,.014,.016);s.ro=.05;s.spec=1.3;s.coat=.8;s.ao=1.;if(e<.6)s.alb=vec3(.008);}
 else if(m==6||m==7||m==20||m==8){vec3 t=pv(s.gn,wp,vUv);vec2 q=vUv-t.xy/t.z*.035;vec4 L=cx(5);float in2=side>.5?L.z:L.w;float ed=smoothstep(0.,.7,e);int lk=int(cx(35).w+.5),lb=O.z>0.?(side>.5?1:2):(side>.5?4:8);
  if((lk&lb)!=0){vec2 z=vUv*vec2(26.,26.),i=floor(z);float h=h21(i+float(lb)*9.),h2=texture(uNz,vUv*1.7).r;s.alb=mix(vec3(.012),m==6?vec3(.35):vec3(.25,.006,.006),step(.72,h)*step(.45,h2))*(.4+h);s.ro=.25+.5*h;s.me=m==6?.4*step(.8,h):0.;s.coat=0.;s.ao=.35;s.n=normalize(s.gn+vec3(h-.5,h21(i+3.)-.5,h21(i+7.)-.5)*.9);}
  else if(m==6){vec4 a=cx(24),b=cx(25);vec3 H=vec3(.10+.03*sin(q.x*260.)*sat(1.-px*200.));s.alb=H*.35;s.me=.75;s.ro=.26;s.coat=1.;s.ao=.35+.4*ed;float on=L.x;
   for(int i=0;i<2;i++){vec4 g=i==0?a:b;if(g.z<=0.)continue;float r=length((q-g.xy)*vec2(1.,g.w>0.?g.w:1.));float k=smoothstep(g.z+px*2.,g.z,r),rg=smoothstep(g.z*1.28+px*2.,g.z*1.28,r)-k;s.alb=mix(s.alb,vec3(.5),rg);s.alb=mix(s.alb,vec3(.018,.02,.026),k);s.me*=1.-k;s.ro=mix(s.ro,.08,k);vec2 h=(q-g.xy)/g.z;s.em+=k*(on>1.5?vec3(1.,.95,.86)*(9.+16.*exp(-dot(h,h)*2.2)):vec3(.05,.055,.07)*exp(-dot(h-vec2(-.3,.35),h-vec2(-.3,.35))*7.));}
   float l=min(seg(q,cx(26)),seg(q,cx(27))),k=smoothstep(.0052+px,.0045-px*.5,l);s.alb=mix(s.alb,vec3(.62),k);s.me*=1.-k;vec3 dc=mix(vec3(.95,.98,1.)*7.*step(.5,on),vec3(1.,.34,.02)*9.*step(.5,in2*step(.5,fract(uTime*1.6))),step(.5,in2));s.em+=dc*k+dc*.03*exp(-l*60.);s.alb=mix(vec3(.01),s.alb,sat(e*3.));}
  else if(m==7){float br=L.y,on=step(.5,L.x)*.55*step(1.5,L.x);s.alb=vec3(.13,.004,.005);s.ro=.12;s.coat=1.;s.ao=.5+.5*ed;vec2 c=abs(fract(q*vec2(46.,46.))-.5);float cell=smoothstep(.5,.32,max(c.x,c.y));s.alb*=.8+.25*cell;float l=min(seg(q,cx(28)),seg(q,cx(29))),k=smoothstep(.0125+px,.0085,l);s.alb=mix(s.alb,vec3(.42,.02,.02),k);vec3 rd=vec3(1.,.022,.012);s.em+=(rd*(on*3.2+br*11.)*k*(.7+.5*cell)+rd*(on*.10+br*.9)*exp(-l*26.))*mix(1.,.5,uNight);if(in2>.5&&fract(uTime*1.6)>.5){float k2=smoothstep(.0125+px,.0085,seg(q,cx(29)));s.em=mix(s.em,vec3(1.,.36,.02)*9.,k2);}float rv=cx(6).x;if(rv>.5)s.em+=vec3(1.,.97,.9)*5.*k*step(l+.0001,.0125)*step(seg(q,cx(29)),.009);s.alb=mix(vec3(.01),s.alb,sat(e*3.));}
  else if(m==8){s.alb=vec3(.5,.16,.01);s.ro=.15;s.coat=1.;s.em+=vec3(1.,.36,.02)*9.*step(.5,in2*step(.5,fract(uTime*1.6)));}
  else{s.alb=vec3(.5);s.ro=.15;s.coat=1.;s.em+=vec3(1.,.97,.9)*8.*cx(6).x;}}
 else if(m==9||m==23||m==24){vec3 t=pv(s.gn,wp,vUv);vec2 q=vUv-t.xy/t.z*.02;float k,f;if(m==24){vec2 z=q/.0235;float h=hex(z).x;f=sat(px*2./.0235*3.);k=mix(smoothstep(.33,.43,hex(vUv/.0235).x),.35,f);}else{float w=m==9?.0265:.031,z=m==9?q.y:q.x,z0=m==9?vUv.y:vUv.x;f=sat(px*3./w*2.2);k=mix(smoothstep(.2,.30,abs(fract(z0/w)-.5)),.45,f);}s.alb=mix(vec3(.004),m==24?vec3(.022):mix(vec3(.05),vec3(.5),Y.y),k);s.me=k*Y.y*(m==24?0.:.9);s.ro=mix(.9,.28,k);s.ao*=.25+.75*k;s.spec=k;s.alb=mix(s.alb,s.alb*.3,1.-smoothstep(0.,.8,e));}
 else if(m==4){s.alb=vec3(.72,.73,.75);s.me=1.;s.ro=.12;if(Y.z>.5){s.alb=vec3(.018);s.me=0.;s.ro=.18;s.coat=1.;}s.ao*=ao;s.alb=mix(s.alb,vec3(.13,.108,.082),dirt*.6);s.me*=1.-dirt*.6;}
 else if(m==2){s.alb=vec3(.021);s.ro=.62;s.alb*=.8+.4*n2.a;s.alb=mix(s.alb,vec3(.13,.108,.082)*.8,dirt*.8);}
 else if(m==30){vec2 z=vec2(O.x/.118+.5,O.z/.74),f=abs(fract(z)-.5);float k=smoothstep(.34,.24,f.x)*smoothstep(.47,.42,f.y),ed=k*(1.-k)*4.,ru=smoothstep(.60,.80,nz.r*.55+n2.a*.5);s.alb=mix(vec3(.050,.048,.045),vec3(.078,.075,.070),k)*(.65+.7*nz.r);s.alb=mix(s.alb,vec3(.13,.108,.082)*.9,sat(.22+dirt*.6)*n2.a);s.alb=mix(s.alb,vec3(.13,.058,.030),ru*.55);s.ro=.86;s.spec=.4;s.ao*=1.-.5*ed;}
 else if(m==3){s.alb=vec3(.008);s.ro=.13;s.coat=.7;}
 else if(m==10||m==27){float r=length(O.yz),a=atan(O.y,O.z);s.alb=vec3(.018);s.ro=.78;float R=.335*cx(21).x,q=smoothstep(R-.018,R-.006,r);if(m==27){float x=O.x/cx(21).y;float gr=smoothstep(.0045,.0025,min(abs(abs(x)-.022),abs(abs(x)-.062)));float bl=smoothstep(.12,.04,abs(fract(a*11.+x*22.*sign(x))-.5))*smoothstep(.05,.075,abs(x));float t=max(gr,bl)*q*sat(1.-px*0.-fwidth(r)*90.);s.alb*=1.-.8*t;s.ao*=1.-.5*t;float lt=smoothstep(.75,.85,texture(uNz,vec2(a*1.4,r*9.)).a)*smoothstep(R-.075,R-.065,r)*smoothstep(R-.03,R-.04,r)*step(.0,x);s.alb+=lt*.02;s.alb=mix(s.alb,vec3(.09,.08,.068),(.04+.5*c1.w)*(.4+n2.a*.6)*(.35+.65*q));}}
 else if(m==11){vec3 rc=cx(30).rgb;s.alb=rc;s.me=.8;s.ro=.24+.1*nz.a;s.coat=.8;s.alb=mix(s.alb,vec3(.09,.075,.06),c1.w*.45*n2.a);s.ao*=ao;}
 else if(m==12){float r=length(O.yz);s.alb=vec3(.42,.41,.40);s.me=.9;s.ro=.34+.12*sin(r*900.)*sat(1.-px*0.-fwidth(r)*300.);s.ao*=.6;}
 else if(m==13){s.alb=vec3(.028,.028,.031)*(.8+.4*n2.a);s.ro=.72;s.spec=.5;}
 else if(m==14){s.alb=cx(31).rgb*(.85+.3*n2.a);s.ro=.55;s.spec=.6;}
 else if(m==15){float i=X.y;vec2 q=vec2(vUv.x,1.-vUv.y);s.alb=texture(uPl,(vec2(mod(i,4.),floor(i/4.))+clamp(q,.01,.99))/vec2(4.,16.)).rgb*.8;s.ro=.4;s.em=s.alb*step(1.5,cx(5).x)*mix(.3,.05,uNight)*step(O.z,0.);}
 else if(m==16){s.alb=vec3(.33,.32,.30);s.ro=.95;s.spec=.3;}
 else if(m==17){s.alb=vec3(.72);s.me=1.;s.ro=.16;vec2 q=vK.y>=100?O.yz/.03:vUv;}
 else if(m==18){s.alb=vec3(.33,.33,.34)*(.7+.5*nz.r);s.me=.75;s.ro=.42+.25*n2.a;float ru=smoothstep(.62,.75,nz.r*.6+n2.a*.45);s.alb=mix(s.alb,vec3(.16,.07,.035),ru*.8);s.me*=1.-ru;s.ro=mix(s.ro,.9,ru);if(vK.y<100){float lo=smoothstep(.62,.34,O.y);s.alb*=mix(1.,.30,lo);s.me*=mix(1.,.45,lo);s.ro=mix(s.ro,.74,lo);s.alb=mix(s.alb,vec3(.075,.058,.042),lo*(.25+.5*n2.a));}}
 else if(m==19){float on=cx(6).y;vec3 rd=O.x>0.?vec3(1.,.02,.03):vec3(.03,.12,1.);float t=uTime*5.2+(O.x>0.?0.:1.57);float f=step(.0,sin(t))*(.35+.65*step(.0,sin(t*6.)));s.alb=rd*.25+.02;s.ro=.1;s.coat=1.;s.em=rd*f*on*mix(20.,4.2,uNight)*mix(.35,1.,smoothstep(2.,10.,distance(uCam,wp)));}
 else if(m==21){s.alb=vec3(.4,.02,.02);s.ro=.2;s.coat=1.;}
 else if(m==25){vec2 q=vUv;s.alb=vec3(.01);s.ro=.1;s.coat=.6;if(q.x<1.5){vec2 a=(q-vec2(.27,.5))*vec2(3.6,1.35),b=(q-vec2(.73,.5))*vec2(3.6,1.35);float ra=length(a),rb=length(b);float g=smoothstep(.03,.0,abs(ra-.56))+smoothstep(.03,.0,abs(rb-.56));float an=atan(a.y,a.x);g+=step(.42,ra)*step(ra,.52)*step(.8,fract(an*3.2))*.6+step(.42,rb)*step(rb,.52)*step(.8,fract(atan(b.y,b.x)*3.2))*.6;float nd=2.6-Y.w*4.;vec2 nv=vec2(cos(nd),sin(nd));float nn=smoothstep(.03,.01,abs(a.x*nv.y-a.y*nv.x))*step(0.,dot(a,nv))*step(ra,.46);s.em=(vec3(.7,.85,1.)*g+vec3(1.,.3,.08)*nn*1.6)*.55;}else{q.x-=2.;float rd=smoothstep(.02,.0,abs(q.y-.42-.18*sin(q.x*5.)))+smoothstep(.02,.0,abs(q.x-.38))+smoothstep(.012,.0,abs(q.x+q.y*.4-.9));s.em=(vec3(.05,.10,.14)+vec3(.3,.42,.5)*rd+vec3(1.,.38,.08)*smoothstep(.05,.03,length((q-vec2(.5,.5))*vec2(1.6,1.))))*.5;}s.em*=mix(1.,.35,uNight)*step(.5,cx(5).x+.0)*1.6;}
 else if(m==26){s.alb=vec3(.32,.03,.02);s.ro=.4;s.coat=.5;}
 else if(m==28){s.alb=vec3(.23,.14,.075)*(.7+.5*texture(uNz,vec2(O.x*4.,O.z*.3)).a);s.ro=.8;}
 else if(m==29){s.alb=vec3(.8,.62,.2);s.ro=.3;s.coat=1.;s.em=vec3(1.,.72,.25)*mix(.3,2.6,uNight)*Y.w;}
 if(X.w>0.){float b=X.w*(.8+.4*n2.a);b=sat(b);s.alb=mix(s.alb,vec3(.018,.015,.013)+vec3(.09,.05,.03)*smoothstep(.55,.8,nz.r),b);s.me*=1.-b;s.ro=mix(s.ro,.92,b);s.coat*=1.-b;s.em*=1.-b;}
 `;
const GF=`float px=length(fwidth(vO));int m=vK.x;int pn=vK.y>9?vK.y-10:0;vec4 X=cx(7);int br=int(X.x+.5);float e=vA.y;s.alb=vec3(.010,.012,.013);s.ro=.03;s.spec=1.2;s.coat=0.;s.ao=1.;s.a=.30+cx(14).z;
 float fr=smoothstep(.62,.55,e);if(((br>>pn)&1)==1){vec2 q=vO.zy*vec2(6.,6.)+vO.x*4.;float c=texture(uNz,q*.11).g;float ed=smoothstep(.12,.0,e-.35*texture(uNz,q*.3).a);if(ed<.5)discard;s.a=.6;}
 if(((br>>(pn+8))&1)==1){vec4 W=cx(23);vec2 h=h22(vec2(float(vK.z)*3.7+1.,float(pn)*5.1));vec2 q=pn<2?vec2(vO.x-(h.x-.5)*.7,(vO.y-W.y-.28-(h.y-.5)*.12)*1.8):vec2(vO.z-W.z+.45+(h.x-.5)*.2+(pn>3?1.:0.),vO.y-W.y-.28-(h.y-.5)*.1);float r=length(q),a=atan(q.y,q.x)*2.38732+.12*sin(r*23.+h.x*20.),id=floor(a),f=fract(a)-.5,j=(h11(id+h.x*50.+40.)-.5)*.6,w=.0010+px*.6,k=smoothstep(w,w*.3,abs(f-j)*r*.41888)*step(r,.16+.8*h11(id*1.7+h.y*30.+60.)),ch=r*(1.+.10*abs(f-j)),lr=log(max(ch,.012)/.012)*2.4,rd=floor(lr);k+=smoothstep(w,w*.3,abs(fract(lr)-.5)*.41667*ch)*step(h21(vec2(id,rd)+h*9.+70.),.62-.5*r)*step(r,.5);k=sat(k)*min(1.,.0016/w+.35)+exp(-r*38.)*.8;vec2 fc=(h22(vec2(id,rd)+93.)-.5)*.07*step(r,.55);s.n=normalize(s.n+vec3(fc.x,fc.y,(fc.x+fc.y)*.5));s.alb=mix(s.alb,vec3(.5,.55,.56),sat(k));s.a=max(s.a,sat(k)*.8);s.ro=mix(s.ro,.35,sat(k));}
 if(X.w>.4)discard;if(!gl_FrontFacing)s.n=s.gn=-s.n;s.alb=mix(s.alb,vec3(.006),fr);s.a=max(s.a,fr);`;
let M0,MG,MW;
function mats(){const u={uCT:{value:tex},uDf:{value:dfT},uPl:{value:plT},uLv:{value:livery()}};M0=mat({u,vd:VD,vs:VBODY,fd:FD,fs:FS,x:{side:0},sside:2});MW=mat({u,vd:VD,vs:VWHEEL,fd:FD,fs:FS,x:{side:0},sside:0});
  MG=mat({u,vd:VD,vs:VBODY,fd:FD,fs:GF,fe:`float fz=pow(1.-abs(dot(s.n,normalize(uCam-wp))),5.);c.a=max(c.a,sat(.05+.95*fz));`,trans:1,x:{side:0,blendSrc:THREE.OneFactor}})}
function geo(e,a,n,m,ix){const g=new THREE.InstancedBufferGeometry(),P=new Uint16Array(CB,e.p,e.nv*4);let at=e.at;if(!at){const p=new Float32Array(e.nv*3);for(let i=0;i<e.nv;i++)for(let k=0;k<3;k++)p[i*3+k]=e.mn[k]+P[i*4+k]/65535*(e.mx[k]-e.mn[k]);at=e.at={position:new THREE.BufferAttribute(p,3),normal:new THREE.BufferAttribute(new Int8Array(CB,e.n,e.nv*4),4,true),aT:new THREE.BufferAttribute(new Uint8Array(CB,e.a,e.nv*4),4),uv:new THREE.BufferAttribute(new Int16Array(CB,e.u,e.nv*2),2,true)}}
  for(const k in at)g.setAttribute(k,at[k]);g.setIndex(new THREE.BufferAttribute(ix||(e.w===4?new Uint32Array(CB,e.i+a*4,n):new Uint16Array(CB,e.i+a*2,n)),1));const ia=new THREE.InstancedBufferAttribute(new Float32Array(16),1);ia.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aI',ia);g.instanceCount=0;const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.matrixAutoUpdate=false;return o}
export async function loadCars(){
  [CM,CB]=await Promise.all([LJ('assets/cars.json'),LA('assets/cars.bin')]);
  data=new Float32Array(CROWS*CW*4);tex=new THREE.DataTexture(data,CW,CROWS,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;dfT=new THREE.Data3DTexture(dfD,DW,DH,NZ);dfT.format=THREE.RGBAFormat;dfT.type=THREE.HalfFloatType;dfT.minFilter=dfT.magFilter=THREE.LinearFilter;dfT.unpackAlignment=4;dfT.needsUpdate=true;plT=plates();mats();
  for(const k in CM.cars){const c=CM.cars[k];G[k]=c.l.map((e,i)=>{const o=[];SG[k]=SG[k]||[];if(i>0)SG[k].push(twin(geo(e,0,e.ni,M0.userData.depth)));if(i===0){o.push(add(geo(e,0,e.ni,M0),false));const g=geo(e,e.ni,e.ng,MG);g.renderOrder=60;add(g,false);o.push(g)}else o.push(add(geo(e,0,e.ni+e.ng,M0),false));o[0].renderOrder=-7;if(i===2)o[0].layers.enable(2);return o});const A=(c.l[1]||c.l[0]).at;HULL[k]=mkHull(c,A.position.array,A.aT.array,!!c.hood);PB[k]=boxes(A.position.array,A.aT.array)}
  for(const k in CM.wheels){WG[k]=CM.wheels[k].l.map((e,i)=>add(geo(e,0,e.ni+e.ng,MW),false));const e=CM.wheels[k].l[1]||CM.wheels[k].l[0];SW[k]=twin(geo(e,0,e.ni+e.ng,MW.userData.depth))}}
const PB={},PG={},PL=[],SP=[],grp=pt=>pt===20?0:pt===21?1:pt===22?2:pt===23?3:pt===1||pt===11?4:pt===2||pt===12?5:pt===26?6:pt===27?7:-1;
function boxes(P,T){const b=[];for(let i=0;i<P.length/3;i++){const g=grp(T[i*4+1]);if(g<0)continue;const q=b[g]||(b[g]=[9,9,9,-9,-9,-9]);for(let k=0;k<3;k++){q[k]=Math.min(q[k],P[i*3+k]);q[k+3]=Math.max(q[k+3],P[i*3+k])}}return b.map(q=>({c:[0,1,2].map(k=>(q[k]+q[k+3])/2),h:[0,1,2].map(k=>Math.max(.035,(q[k+3]-q[k])/2))}))}
export const partBox=(t,g)=>PB[t][g];export const SPR=[.12,.15,.72,.72,.12,.12,.5,.5];
export function partGeo(t,gr){const key=t+gr;if(PG[key])return PG[key];const l=[0,1].map(li=>{const e=CM.cars[t].l[li],aT=e.at.aT.array,I=e.w===4?new Uint32Array(CB,e.i,e.ni+e.ng):new Uint16Array(CB,e.i,e.ni+e.ng),A=[],B=[],X=e.w===4?Uint32Array:Uint16Array;for(let q=0;q<I.length;q+=3){const g=grp(aT[I[q]*4+1]);if(g===gr||gr===4&&g===6||gr===5&&g===7)(q<e.ni||li?A:B).push(I[q],I[q+1],I[q+2])}const o=[add(geo(e,0,0,M0,new X(A)),false)];o[0].renderOrder=-7;if(B.length){const g=add(geo(e,0,0,MG,new X(B)),false);g.renderOrder=60;o.push(g)}if(li===1){const s=twin(geo(e,0,0,M0.userData.depth,new X(A)));SP.push(s);TWN=null;o.s=s}PL.push(...o);return o});return PG[key]={l,s:l[1].s}}
const SG={},SW={},twin=o=>{o.layers.set(1);o.userData.sc=[0,0,0];return add(o,false)},twins=()=>[...Object.values(SG).flat(),...Object.values(SW),...SP];let TWN=null;
export function carPass(c,kind,q){if(kind!==1)return;for(const m of TWN||(TWN=twins())){const n=m.userData.sc[q];m.geometry.instanceCount=n;m.visible=n>0}}
const free=[];for(let i=CROWS-1;i>=0;i--)free.push(i);
export const carG=new Set();const tm=new THREE.Matrix4(),one=V3(1,1,1);
export class CarGfx{
  constructor(type,o={}){this.type=type;this.m=CM.cars[type];this.row=free.length?free.pop():-1;this.pos=V3();this.quat=new THREE.Quaternion();this.vis=true;this.dist=0;this.mat=new THREE.Matrix4();this.nd=0;this.o=o;if(this.row>=0)data.fill(0,this.row*CW*4,(this.row+1)*CW*4);carG.add(this);
    const m=this.m;this.wk=o.wheel||m.rimk||'sport';this.set(3,...lin(o.paint||'#7a8086'),o.fl??.6);this.set(4,...lin(o.paint2||o.paint||'#7a8086'),o.dirt??.15);this.set(7,0,o.plate??6+(Math.random()*(PLN-6)|0),o.lamp||0,0);this.set(15,o.matte?1:0,o.grch??m.grch??.4,o.dark?1:0,0);this.set(14,0,0,o.tint??0,0);
    this.set(22,...(m.hinge?m.hinge[0]:[0,0,0]),0);this.set(23,...(m.wheel?m.wheel.c:[0,0,0]),m.wheel?m.wheel.t:0);const L=m.lamp||{};this.set(24,...(L.a||[0,0,0,1]));this.set(25,...(L.b||[0,0,0,1]));this.set(26,...(L.d||[9,9,9,9]));this.set(27,...(L.e||[9,9,9,9]));this.set(28,...(L.t||[0,0,0,0]));this.set(29,...(L.u||[9,9,9,9]));
    this.set(30,...lin(o.rim||'#b9bcc0'),0);this.set(31,...lin(o.seat||'#2a2624'),0);const lv=o.livery??-1;this.set(32,...(m.liv||o.lrect||[0,.8,1,.25]));this.set(33,lv,0,0,0);const w=m.wr/.335,ww=m.ww/.23;this.set(21,w,ww,m.wr*.985,0);
    const ax=m.axles,wx=m.wx;for(let i=0;i<4;i++){const x=m.nw===2?0:(i%2?-1:1)*(Array.isArray(wx)?wx[i>>1]:wx);this.set(16+i,x,m.wr,ax[m.nw===2?i&1:i>>1],Math.random()*6)}
    const H=HULL[type];this.slot=-1;this.hid=0;this.set(36,-1,H.hx,H.h,Math.random()*7);this.set(37,H.b0,H.b1,0,0);this.set(38,...(m.hood||[0,0]),...(m.trunk||[0,0]))}
  grab(){if(this.slot<0){if(!SF.length){let b=null;for(const c of carG)if(c.slot>=0&&c.only===undefined&&c!==this&&(!b||c.dist>b.dist))b=c;if(b)b.drop()}if(SF.length){this.slot=SF.pop();SR[this.slot]=1;this.put(36,0,this.slot)}}return this.slot>=0}
  drop(){if(this.slot>=0){if(--SR[this.slot]<=0)SF.push(this.slot);this.slot=-1;if(this.row>=0)this.put(36,0,-1)}}
  crush(c){if(this.grab()){bake(c,dfD,this.slot);dfT.needsUpdate=true}}
  hide(g){this.hid|=1<<g;this.put(34,0,this.hid)}
  split(g,wi=0){if(!free.length)return null;const o=Object.create(CarGfx.prototype);o.type=this.type;o.m=this.m;o.wk=this.wk;o.row=free.pop();o.pos=V3();o.quat=new THREE.Quaternion();o.mat=new THREE.Matrix4();o.vis=true;o.dist=this.dist;o.only=g;o.slot=-1;o.hid=this.hid&~(g===99?0:1<<g);const a=this.row*CW*4,b=o.row*CW*4;data.copyWithin(b,a,a+CW*4);o.set(5,0,0,0,0);o.set(6,0,0,0,0);o.set(39,0,0,0,0);
    if(g===99){o.set(16,0,0,0,this.get(16+wi,3));o.set(20,0,0,0,0);o.put(21,2,9);o.put(36,0,-1)}else{o.set(34,o.hid,g+1,0,0);o.put(35,0,0);o.put(35,1,0);o.put(37,2,SPR[g]||0);if(this.slot>=0){o.slot=this.slot;SR[this.slot]++}partGeo(this.type,g)}carG.add(o);return o}
  set(i,a,b,c,d){if(this.row<0)return;const k=(this.row*CW+i)*4;data[k]=a;data[k+1]=b;data[k+2]=c;data[k+3]=d}
  put(i,j,v){if(this.row>=0)data[(this.row*CW+i)*4+j]=v}
  get(i,j){return data[(this.row*CW+i)*4+j]}
  paint(c,f){const l=lin(c);this.set(3,...l,f??this.get(3,3))}
  sync(){if(this.row<0)return;const e=this.mat.compose(this.pos,this.quat,one).elements;const k=this.row*CW*4;for(let r=0;r<3;r++)for(let c=0;c<4;c++)data[k+r*4+c]=e[c*4+r]}
  dent(x,y,z,a){let b=-1,mn=9;for(let i=0;i<6;i++){const w=this.get(8+i,3);if(w>0&&Math.hypot(this.get(8+i,0)-x,this.get(8+i,1)-y,this.get(8+i,2)-z)<.45){this.put(8+i,3,Math.min(.28,w+a*.6));return}if(w<mn){mn=w;b=i}}this.set(8+b,x,y,z,Math.min(.28,a));this.put(14,3,1)}
  fix(){for(let i=8;i<14;i++)this.set(i,0,0,0,0);this.put(14,3,0);this.put(7,0,0);this.put(7,3,0);this.drop();this.hid=0;this.wo=0;this.set(34,0,0,0,0);this.set(35,0,0,0,0);this.set(39,0,0,0,0)}
  brk(i,full){const v=this.get(7,0)|0;this.put(7,0,v|1<<(i+(full?0:8)))}
  free(){this.drop();if(this.row>=0)free.push(this.row);this.row=-1;carG.delete(this)}}
export function drawCars(){
  for(const k in G)for(const l of G[k])for(const m of l)m.geometry.instanceCount=0;for(const k in WG)for(const m of WG[k])m.geometry.instanceCount=0;for(const m of PL)m.geometry.instanceCount=0;const D=Q.dist;
  const push=(m,v)=>{const g=m.geometry;let i=g.instanceCount,at=g.attributes.aI;if(i>=at.array.length){const n=new THREE.InstancedBufferAttribute(new Float32Array(at.array.length*2),1);n.array.set(at.array);n.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aI',n);at=n}at.array[i]=v;g.instanceCount=i+1};
  TWN=TWN||twins();for(const m of TWN)m.geometry.instanceCount=0;const V=[];for(const c of carG)if(c.row>=0&&c.vis)V.push(c);V.sort((a,b)=>a.dist-b.dist);let ph=0;const mark=()=>{for(const m of TWN)m.userData.sc[ph]=m.geometry.instanceCount;ph++};
  for(const c of V){const d=c.dist,l=d<(c.close?30:Math.max(9.5,11*D))?0:d<46*D?1:2;while(ph<2&&d>(ph?105:36))mark();if(c.only!==undefined){if(d>120)continue;if(c.only===99){push(WG[c.wk][l],c.row*4);if(d<60)push(SW[c.wk],c.row*4)}else{const P=PG[c.type+c.only];for(const m of P.l[l?1:0])push(m,c.row);if(d<60)push(P.s,c.row)}continue}for(const m of G[c.type][l])push(m,c.row);const S=SG[c.type];if(S.length&&d<190)push(S[Math.min(d<16*D||c.close?0:1,S.length-1)],c.row);if(c.m.nw!==0){const n=c.m.nw||4;for(let w=0;w<n;w++)if(!(c.wo>>w&1)){push(WG[c.wk][l],c.row*4+w);if(d<60)push(SW[c.wk],c.row*4+w)}}}while(ph<3)mark();
  const up=m=>{const n=m.geometry.instanceCount;m.visible=n>0;if(n)m.geometry.attributes.aI.needsUpdate=true};for(const k in G)for(const l of G[k])l.forEach(up);for(const k in WG)WG[k].forEach(up);PL.forEach(up);TWN.forEach(m=>{if(m.geometry.instanceCount)m.geometry.attributes.aI.needsUpdate=true;m.visible=false});tex.needsUpdate=true}
