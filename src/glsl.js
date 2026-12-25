export const NL=12;
export const HEAD=`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;precision highp samplerCube;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
uniform float uTime,uWet,uNight,uRain,uBolt,uBias,uPxS,uFr;uniform vec3 uCam;uniform sampler2D uNz;
#define fwidth(x) (fwidth(x)*uPxS)
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
`;
export const VERT=`uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec3 cameraPosition;
in vec3 position;
#ifndef NONORMAL
in vec3 normal;
#endif
`;
export const LIGHT=`
uniform float uEnvI,uExpo;uniform vec3 uSun,uSunC,uAmbU,uAmbH,uAmbG,uFogC,uFogS;uniform vec4 uFog;
uniform sampler2DShadow uShT;uniform mat4 uShM[3];uniform vec4 uShS,uShB;uniform int uTap;uniform samplerCube uEnv;uniform sampler2D uCL;uniform vec4 uCLb;
uniform vec4 uLP[${NL}],uLC[${NL}],uLD[${NL}];uniform int uLN;
float gSh=1.;
struct Sf{vec3 alb,n,gn,em;float ro,me,ao,coat,sss,spec,ref,por,a,glow;
#ifdef PPL
vec3 hd;float mt,thin,fz;
#endif
};
const vec2 PD[8]=vec2[8](vec2(-.326,-.406),vec2(-.84,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.48),vec2(.519,.767),vec2(.185,-.893));
float ign(vec2 p){p+=uFr;return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shadow(vec3 wp,vec3 n){
#ifdef NOSHADOW
 return 1.;
#else
 float d=distance(wp,uCam);int c=d<uShS.x?0:d<uShS.y?1:2;if(d>uShS.z)return 1.;
 float nl=sat(dot(n,uSun)),bias=c==0?uShB.x:c==1?uShB.y:uShB.z;vec3 p=wp+n*bias*(1.6-nl)+uSun*bias*.6;vec4 q=uShM[c]*vec4(p,1.);
 float r=(c==0?1.7:c==1?1.25:1.)*uShS.w,a=ign(gl_FragCoord.xy)*6.2831853;mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a))*r;float s=0.;
 for(int i=0;i<uTap;i++)s+=textureLod(uShT,vec3(q.xy+m*PD[i],q.z),0.);
 s/=float(uTap);return mix(s,1.,smoothstep(uShS.z*.86,uShS.z,d));
#endif
}
float cloudSh(vec3 wp){vec2 p=(wp.xz+uSun.xz/max(uSun.y,.2)*300.)*.00042+uTime*.0011;float c=textureLod(uNz,p,2.).r*.65+textureLod(uNz,p*2.7,2.).r*.35;return mix(1.,smoothstep(.66,.4,c)*.62+.38,uFog.w);}
vec3 ambient(vec3 n){float y=n.y;return (y>0.?mix(uAmbH,uAmbU,y*(1.6-.6*y)):mix(uAmbH,uAmbG,sat(-y*1.5)))+uBolt*vec3(1.1,1.3,1.8)*(.35+.65*sat(y));}
vec3 envSpec(vec3 r,float ro){  return textureLod(uEnv,vec3(r.x,r.y,r.z),ro*(1.7-.7*ro)*6.).rgb*uEnvI;}
vec2 brdfA(float ro,float nv){vec4 r=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;return vec2(-1.04,1.04)*a+r.zw;}
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d+1e-6);}
float vis(float nl,float nv,float a){return .5/(mix(2.*nl*nv,nl+nv,a)+1e-4);}

#ifdef PPL
float spc(Sf s,float nh,float nl,float nv,float r){float a=max(r*r,.003);return ggx(nh,a)*vis(nl,nv,a);}
vec3 lit1(Sf s,vec3 V,vec3 L,vec3 C,vec3 sh,float nv){
 vec3 H=normalize(V+L);float nl=sat(dot(s.n,L)),nh=sat(dot(s.n,H)),lh=sat(dot(L,H)),fr=pow(1.-lh,5.);vec3 d=s.alb/PI;
 if(s.mt>.5&&s.mt<1.5){vec3 a=normalize(mix(s.n,s.gn,.78)),b=normalize(mix(s.n,s.gn,.42)),k=vec3(dot(a,L),dot(b,L),dot(s.n,L)),w=vec3(.17,.085,.045);k=sat((k+w)/((1.+w)*(1.+w*.45)));
  vec3 S=vec3(mix(sh.x,sqrt(sh.x),.24),mix(sh.x,sqrt(sh.x),.10),sh.x);float F=.028+.972*fr,sp=(spc(s,nh,nl,nv,s.ro)*.78+spc(s,nh,nl,nv,s.ro*.52)*.22)*F*nl*s.spec;vec3 o=d*k*S*(1.-F)+sp*sh.x;
  if(s.thin>.01)o+=d*vec3(1.,.27,.13)*s.thin*(.2+.8*sat(dot(V,-L)))*sat(.35-dot(s.gn,L))*1.1*mix(.14,1.,sh.x);return o*C;}
 if(s.mt>1.5&&s.mt<2.5){vec3 T=s.hd;float q=dot(s.gn,L),w=sat((q+.3)/1.3);vec3 T1=normalize(T+s.gn*(.10+s.fz)),T2=normalize(T-s.gn*(.16-s.fz));float a=dot(T1,H),b=dot(T2,H),x=pow(max(1.-a*a,0.),46.),y=pow(max(1.-b*b,0.),12.),tl=dot(T,L);
  return(d*w*(.35+.65*sqrt(max(1.-tl*tl,0.)))+(vec3(.05)*x+(s.alb*.12+.004)*y)*s.spec*sat(q*3.+.45)*(.2+.8*w))*sh.x*C;}
 if(s.mt>2.5){float F=.03+.97*fr;return(d*sat((nl+.18)/1.18)*(1.-F)+F*spc(s,nh,nl,nv,s.ro)*nl*s.spec)*sh.x*C;}
 vec3 f0=mix(vec3(.04*s.spec),s.alb,s.me);vec3 F=f0+(1.-f0)*fr;float rl=dot(s.n,L),df=sat((rl+.09)/1.09);float vz=pow(1.-nv,3.5)*s.fz;
 return(d*(1.-s.me)*df*(1.-F.g)+F*spc(s,nh,nl,nv,s.ro)*nl*s.spec+(sqrt(s.alb)*.12+.01)*vz*sat(rl+.25))*sh.x*C;}

#else
vec3 lit1(Sf s,vec3 V,vec3 L,vec3 C,vec3 f0,float nv){
 float rl=dot(s.n,L),nl=sat(rl),w=s.sss>0.?sat((rl+.35)/1.35):nl;vec3 H=normalize(V+L);float nh=sat(dot(s.n,H)),lh=sat(dot(L,H)),a=max(s.ro*s.ro,.003);
 vec3 F=f0+(1.-f0)*pow(1.-lh,5.);vec3 d=s.alb*(1.-s.me)/PI;vec3 dif=d*(s.sss>0.?mix(vec3(nl),vec3(w)*vec3(1.,.72,.62)+vec3(nl)*vec3(0.,.28,.38),s.sss):vec3(nl));
 vec3 o=dif*(1.-F)+F*ggx(nh,a)*vis(nl,nv,a)*nl*s.spec;
 if(s.coat>0.){float nc=sat(dot(s.gn,H)),nlc=sat(dot(s.gn,L)),fc=(.04+.96*pow(1.-lh,5.))*s.coat;o=o*(1.-fc)+fc*ggx(nc,.022)*vis(nlc,sat(dot(s.gn,V))+.01,.03)*nlc;}
 return o*C;}

#endif
vec3 fogged(vec3 c,vec3 wp){vec3 d=wp-uCam;float L=length(d);d/=max(L,1e-3);float b=uFog.y,k=b*d.y*L,h=abs(k)>1e-4?(1.-exp(-k))/k:1.;float f=1.-exp(-uFog.x*exp(-b*max(uCam.y,0.))*h*L);float s=max(dot(d,uSun),0.);vec3 fc=mix(uFogC,uFogS,pow(s,6.)*.75+pow(s,64.)*.25);return mix(c,fc,sat(f));}
vec3 cityLight(vec3 wp,vec3 n,out float gy){vec2 u=(wp.xz+n.xz*1.6-uCLb.xy)*uCLb.zw;vec4 t=textureLod(uCL,u,0.);gy=t.a;float h=wp.y-t.a;return t.rgb*exp(-max(h-5.5,0.)*.28)*(.42+.58*sat(n.y*.8+.35));}

#ifdef PPL
vec4 shade(Sf s,vec3 wp){
 vec3 V=normalize(uCam-wp);float nv=min(abs(dot(s.n,V))+1e-3,1.);float sh=gSh>0.?shadow(wp,s.gn)*cloudSh(wp)*gSh:0.;vec3 c=lit1(s,V,uSun,uSunC,vec3(sh),nv);
 bool sk=s.mt>.5&&s.mt<1.5,hr=s.mt>1.5&&s.mt<2.5;vec3 na=sk?normalize(mix(s.n,s.gn,.45)):hr?s.gn:s.n;vec3 a0=ambient(na),e5=textureLod(uEnv,na,5.4).rgb*uEnvI,am=mix(a0,min(e5,a0*1.9+.02),.7);float gy=0.;vec3 cl=uNight>.001?cityLight(wp,na,gy)*uNight:vec3(0.);
 vec3 ao=sk?pow(vec3(s.ao),vec3(.72,1.,1.12)):vec3(s.ao);c+=s.alb*(1.-s.me)*(am*ao+cl*(.45+.55*ao));
 vec3 f0=mix(vec3(sk?.028:.04*s.spec),s.alb,s.me),N=hr?normalize(cross(cross(s.hd,V),s.hd)*.7+s.gn*.5):s.n;vec3 R=reflect(-V,N);float ro=s.mt<.5?max(s.ro,.3):s.ro;vec2 ab=brdfA(ro,hr?.6:nv);float so=sat(s.ao*1.5-.32)*sat(1.+dot(R,s.gn)*2.2)*(s.mt<.5?mix(1.,.45,pow(1.-nv,2.)):1.);
 vec3 sp=hr?(s.alb*.32+.011)*s.spec:(f0*ab.x+ab.y*s.spec*(sk?.75:1.));c+=(envSpec(R,ro)+cl*.35)*sp*so*(1.-s.ref);
 if(s.mt<.5&&s.fz>0.)c+=(sqrt(s.alb)*.32+.012)*pow(1.-nv,3.)*s.fz*am*s.ao;
 for(int i=0;i<uLN;i++){vec3 d=uLP[i].xyz-wp;float r2=dot(d,d),rg=uLP[i].w;if(r2>rg*rg)continue;float l=sqrt(r2);vec3 L=d/l;float at=sat(1.-r2/(rg*rg));at*=at/(1.+r2*.25);float ct=uLD[i].w;if(ct>-1.){float k=dot(-L,uLD[i].xyz);at*=smoothstep(ct,mix(ct,1.,.55),k);}if(at<.0008)continue;c+=lit1(s,V,L,uLC[i].rgb*at,vec3(1.),nv);}
 c+=s.em;return vec4(fogged(c,wp),s.a);}

#else
vec4 shade(Sf s,vec3 wp){
 vec3 V=normalize(uCam-wp);float nv=abs(dot(s.n,V))+1e-3;vec3 f0=mix(vec3(.04*s.spec),s.alb,s.me);
 float sh=gSh>0.?shadow(wp,s.gn)*cloudSh(wp)*gSh:0.;vec3 c=lit1(s,V,uSun,uSunC*sh,f0,nv);
 vec3 am=ambient(s.n);float gy=0.;vec3 cl=uNight>.001?cityLight(wp,s.n,gy)*uNight:vec3(0.);
 c+=s.alb*(1.-s.me)*(am*s.ao+cl*(.6+.4*s.ao));
 vec3 R=reflect(-V,s.n);vec2 ab=brdfA(s.ro,nv);float so=sat(s.ao*1.35-.18)*sat(1.+R.y*1.6+s.me*.5);vec3 sp=f0*ab.x+ab.y*s.spec;
 c+=(envSpec(R,s.ro)+cl*.35)*sp*so*(1.-s.ref);
 if(s.coat>0.){vec3 R2=reflect(-V,s.gn);float f=(.04+.96*pow(1.-sat(dot(s.gn,V)),5.))*s.coat;c=c*(1.-f)+(envSpec(R2,.03)+cl*.2)*f*so;}
 for(int i=0;i<uLN;i++){vec3 d=uLP[i].xyz-wp;float r2=dot(d,d),rg=uLP[i].w;if(r2>rg*rg)continue;float l=sqrt(r2);vec3 L=d/l;float at=sat(1.-r2/(rg*rg));at*=at/(1.+r2*.25);float ct=uLD[i].w;if(ct>-1.){float k=dot(-L,uLD[i].xyz);at*=smoothstep(ct,mix(ct,1.,.55),k);}if(at<.0008)continue;c+=lit1(s,V,L,uLC[i].rgb*at,f0,nv);}
 c+=s.em;return vec4(fogged(c,wp),s.a);}

#endif
void wetGround(inout Sf s,vec3 wp,float pudd){if(uWet<=0.)return;float up=smoothstep(.55,.95,s.gn.y),w=uWet*up;float p=smoothstep(.62-.34*uWet,.72-.2*uWet,pudd)*up*smoothstep(.15,.6,uWet);s.alb*=mix(1.,.42,w*s.por);s.ro=mix(s.ro,mix(.34,.05,p),w);vec3 rn=vec3(0.,1.,0.);
 if(uRain>0.){vec2 g=wp.xz*2.6;for(int k=0;k<2;k++){vec2 c=floor(g),f=fract(g)-.5;vec2 r=h22(c+float(k)*17.);float t=fract(uTime*1.7+r.x*9.);vec2 o=(r-.5)*.5;float d=length(f-o),q=sin((d-t*.5)*42.)*smoothstep(.12,0.,abs(d-t*.5))*(1.-t);rn.xz+=normalize(f-o+1e-4)*q*.35*uRain;g=g*1.31+7.3;}}
 s.n=normalize(mix(s.n,rn,p*.93+w*.25));float nv=sat(dot(s.n,normalize(uCam-wp)));s.ref=w*mix(.32,1.,p)*(.05+.95*pow(1.-nv,5.))*1.15;}
mat3 cot(vec3 n,vec3 p,vec2 u){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(u),d=dFdy(u);vec3 bp=cross(b,n),ap=cross(n,a);vec3 T=bp*c.x+ap*d.x,B=bp*c.y+ap*d.y;float m=inversesqrt(max(dot(T,T),dot(B,B))+1e-20);return mat3(T*m,B*m,n);}
`;
export const SKYF=`
vec3 atmo(vec3 r,vec3 s,float I){
 const float Rp=6371e3,Ra=6471e3;vec3 o=vec3(0.,Rp+120.,0.);r.y=max(r.y,.0);r=normalize(r);
 float b=dot(o,r),c=dot(o,o)-Ra*Ra,t=-b+sqrt(b*b-c);const int N=16;float ds=t/float(N),x=0.;vec3 tr=vec3(0.),tm=vec3(0.);float odr=0.,odm=0.;
 float mu=dot(r,s),g=.78,pr=3./(16.*PI)*(1.+mu*mu),pm=3./(8.*PI)*((1.-g*g)*(1.+mu*mu))/(pow(1.+g*g-2.*mu*g,1.5)*(2.+g*g));
 vec3 bR=vec3(5.5e-6,13.0e-6,22.4e-6);float bM=9e-6;vec3 bO=vec3(.65e-6,1.88e-6,.085e-6);
 for(int i=0;i<N;i++){float q0=float(i)/float(N),q1=float(i+1)/float(N);float a0=q0*q0*t,a1=q1*q1*t;ds=a1-a0;vec3 p=o+r*(a0+ds*.5);float h=length(p)-Rp,hr=exp(-h/8e3)*ds,hm=exp(-h/1.2e3)*ds;odr+=hr;odm+=hm;
  float jb=dot(p,s),jc=dot(p,p)-Ra*Ra,jt=-jb+sqrt(jb*jb-jc),jd=jt/6.,jr=0.,jm=0.;bool sh=false;for(int j=0;j<6;j++){vec3 k=p+s*(float(j)+.5)*jd;float e=length(k)-Rp;if(e<-2000.){sh=true;}jr+=exp(-max(e,0.)/8e3)*jd;jm+=exp(-max(e,0.)/1.2e3)*jd;}
  if(sh)continue;vec3 at=exp(-(bM*1.1*(jm+odm)+(bR+bO*.6)*(jr+odr)));tr+=hr*at;tm+=hm*at;}
 return I*(pr*bR*tr+pm*bM*tm);}
`;
