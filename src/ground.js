import * as THREE from 'three';
import {mat,U,Q,V3} from './gfx.js';
const u=v=>({value:v});
export const GU={uMk:u(null),uMkb:u(new THREE.Vector4()),uHMb:u(new THREE.Vector4(-1300,-1300,1/2604,1/2604)),uSea:u(new THREE.Vector4(0,0,0,0))};
const COM=`
float gG=0.,gP=.01;vec2 gF=vec2(.01),gW=vec2(.01);
vec4 N(vec2 p,float k){return textureLod(uNz,p*k,gG+log2(k));}
void foot(vec3 wp,vec2 r){vec2 a=dFdx(wp.xz),b=dFdy(wp.xz);float A=abs(a.x*b.y-a.y*b.x);gP=sqrt(A)+1e-5;gG=log2(gP*512.)+.35;gF=abs(dFdx(r))+abs(dFdy(r))+1e-4;gW=abs(a)+abs(b)+1e-4;}
void asph(inout Sf s,vec3 wp,vec4 n0,vec4 n1,vec4 n2,float old,float fd){vec4 n3=N(wp.xz,2.9);float ag=n3.a*.55+N(wp.xz,8.3).a*.45;
 vec3 a=mix(vec3(.062,.061,.061),vec3(.115,.111,.104),old);a*=(.74+.52*n0.r)*(.80+.40*n1.a);a*=mix(1.,.48+1.04*ag,.55*fd+.12);a+=vec3(.05,.048,.045)*smoothstep(.80,.93,n3.b)*fd*.8;
 float tk=abs(n1.r-.5),tw=gP*.11+.0045;float tar=smoothstep(tw,tw*.35,tk)*smoothstep(.50,.60,n0.a)*(.3+.7*fd);a=mix(a,vec3(.016),tar*.85);
 s.alb=a;s.ro=mix(.90,.80,ag);s.ro=mix(s.ro,.45,tar);s.n=normalize(s.gn+vec3(n3.a-.5,0.,n3.r-.5)*.16*fd);s.por=.9;}
void lawnS(inout Sf s,vec3 wp,vec4 n0,vec4 n1,float dry,float fd){vec4 n3=N(wp.xz*vec2(1.,1.2),1.9),n4=N(wp.xz,7.);float b=n3.a*.5+n4.a*.5;vec3 c=mix(vec3(.050,.082,.020),vec3(.115,.135,.040),sat(n0.r*1.5-.35+dry));c=mix(c,vec3(.19,.16,.085),smoothstep(.55,.85,n1.r*.7+dry*.6));c*=mix(1.,.35+1.3*b,.25+.65*fd);s.alb=c;s.ro=.95;s.spec=.5;s.sss=.35;s.n=normalize(s.gn+vec3(n4.a-.5,0.,n4.r-.5)*.55*fd);s.ao=mix(1.,.6+.6*b,.6);s.por=.4;}
float lf(float x,float w,float f){return smoothstep(w*.5+f*.7,w*.5-f*.5,abs(x));}
float bxs(vec2 p,vec2 h,vec2 f){vec2 d=smoothstep(h+f*.7,h-f*.5,abs(p));return d.x*d.y;}
vec3 pave(vec2 p,vec2 sz,float bond,vec2 fw,out float jt,out float id){vec2 g=p/sz;float r=floor(g.y);g.x+=bond*mod(r,2.)*.5;vec2 c=vec2(floor(g.x),r),f=(fract(g)-.5)*sz;vec2 e=sz*.5-abs(f);float w=min(sz.x,sz.y)*.012+.003;jt=1.-min(smoothstep(0.,w+fw.x,e.x-w*.3),smoothstep(0.,w+fw.y,e.y-w*.3));float fa=sat(1.4-max(fw.x/sz.x,fw.y/sz.y)*3.);jt*=fa;id=mix(.5,h21(c+3.),fa);return vec3(f,fa);}
`;
export const gGrp=t=>t===0||t===8?0:t===2||t===3?1:t===11||t===12||t===13||t===16?3:2;
export function groundMats(){
  const o={};
  const GP=`foot(wp,vR.xy);int ty=int(vK.x+.5),k=int(vK.y+.5);float ds=distance(wp,uCam),fd=sat(1.25-ds/38.),fm=sat(1.3-ds/110.);vec4 n0=N(wp.xz,.0131),n1=N(wp.xz,.071),n2=N(wp.xz,.63);float pud=n0.r*.55+n1.r*.45;`,GB={};
  GB[0]=`if(ty==0||ty==8){bool jn=k==9;float l=vR.x,s0=vR.y,L=vR.z,al=abs(l),sd=floor(vK.w+.5);asph(s,wp,n0,n1,n2,jn?.35:.18+.5*h11(sd*.37),fd);
    if(!jn){float hw=k==0?5.8:k==1?8.9:k==2?11.2:k==3?4.3:k==4?6.6:5.4;float wl=k==0?1.8:k==4?2.0:k==1?(al>3.45?5.1:1.8):k==2?(al>5.7?7.3:4.1):2.;float q=abs(al-wl);float tr=smoothstep(.42,.05,abs(q-.78))*(.55+.45*n1.a);s.alb*=1.-.20*tr;s.ro-=.10*tr;float oil=smoothstep(.55,.0,q)*(.25+.75*smoothstep(26.,2.,l>0.?L-s0:s0))*smoothstep(.35,.7,n2.r*.6+n1.a*.5);s.alb*=1.-.38*oil;
     vec4 n4=N(wp.xz,2.3);float wr=n1.a*.26+n2.a*.24+n4.a*.50+tr*.08;float pt=.25+.75*smoothstep(.70,.46,wr);pt*=.62+.38*smoothstep(.30,.50,n4.b+.35);vec3 W=vec3(.62,.62,.58),Y=vec3(.60,.36,.045);float w=0.,y=0.;
     int fl=int(vK.z+.5);bool xa=(fl&1)>0,xb=(fl&2)>0;float da=s0,db=L-s0,e=l>0.?db:da;bool xe=l>0.?xb:xa;float nr=min(xa?da:99.,xb?db:99.);
     float md=xe?step(5.4,e):1.;float mm=(xa?step(5.4,da):1.)*(xb?step(5.4,db):1.);
     if(k!=2)y=(lf(al-.13,.10,gF.x))*mm;else y=(lf(al-2.42,.10,gF.x))*mm;
     if(k==1)w=max(w,lf(al-3.45,.11,gF.x)*step(fract(s0/9.),.36)*md*(e<18.&&xe?0.:1.)+(e<18.&&xe?lf(al-3.45,.11,gF.x)*md:0.));
     if(k==2)w=max(w,lf(al-5.7,.11,gF.x)*step(fract(s0/9.),.36)*md*(e<18.&&xe?0.:1.)+(e<18.&&xe?lf(al-5.7,.11,gF.x)*md:0.));
     if(k==0||k==1||k==2){float pk=k==0?3.72:k==1?6.72:8.92;float a=step(9.,nr);w=max(w,a*lf(al-pk,.09,gF.x)*.9);w=max(w,a*bxs(vec2(al-(pk+hw)*.5,fract(s0/6.5+.5)*6.5-3.25),vec2((hw-pk)*.5,.05),gF)*.9);}
     if(k==3)w=max(w,lf(al-3.92,.11,gF.x));if(k==5)w=max(w,lf(al-4.55,.11,gF.x));
     if(nr<6.){float cw=smoothstep(.55,.62,nr)*smoothstep(3.5,3.43,nr);float zb=smoothstep(.0,.04,abs(fract(l/1.12)-.5)-.24);float ed=smoothstep(hw-.35,hw-.5,al);if(k==2)ed*=1.;w=max(w,cw*zb*ed);if(xe&&e<6.)w=max(w,smoothstep(4.55,4.6,e)*smoothstep(5.05,5.,e)*step(k==2?2.5:.2,al)*step(al,k==0?3.7:k==1?6.7:k==2?8.9:hw-.5));}
     if((k==1||k==2)&&xe&&e>8.&&e<14.){float lc=k==1?(al>3.45?5.1:1.8):(al>5.7?7.3:4.1);vec2 p=vec2((al-lc),e-11.);float st=bxs(p-vec2(0.,.5),vec2(.07,1.4),gF);float hd=step(abs(p.x),max(0.,(p.y+2.4)*.36))*step(p.y,-1.2)*step(-2.4,p.y);w=max(w,max(st,hd)*.95);}
     s.alb=mix(s.alb,W*(.72+.4*n2.a),w*pt);s.alb=mix(s.alb,Y*(.72+.4*n2.a),y*pt);s.ro=mix(s.ro,.62,max(w,y)*pt);
     if(k!=3&&k!=5){float g=smoothstep(hw-.44,hw-.42,al);vec3 cc=vec3(.215,.205,.188)*(.7+.5*n1.a)*(.8+.4*n2.a);float jt=lf(fract(s0/3.2+.5)*3.2-1.6,.012,gF.y);cc*=1.-.55*jt;s.alb=mix(s.alb,cc,g);s.alb*=1.-.45*smoothstep(hw-.10,hw,al)-.18*smoothstep(hw-1.2,hw-.4,al)*n2.r;
      float gr=fract(s0/38.+h11(sd)*.7);vec2 dp=vec2(al-(hw-.24),(gr-.5)*38.);float dr=bxs(dp,vec2(.17,.45),gF);if(dr>0.){float sl=step(.5,fract(dp.y/.075));s.alb=mix(s.alb,mix(vec3(.012),vec3(.07),sl),dr);s.ro=mix(s.ro,.5,dr);}
      vec2 mh=vec2(l-(h11(sd+3.)>.5?.62:-2.9),(fract(s0/47.+.31+h11(sd+9.)*.3)-.5)*47.);float r=length(mh),m=smoothstep(.36+gP,.36,r);if(m>0.){float rg=smoothstep(.02,.035,abs(r-.31));vec2 c=abs(fract(mh*vec2(9.))-.5);float tx2=smoothstep(.22,.30,max(c.x,c.y));s.alb=mix(s.alb,vec3(.085,.08,.075)*(.45+.55*rg)*(.6+.5*tx2),m);s.ro=mix(s.ro,.42,m);s.me=mix(s.me,.65,m);}
     }else if(k==3){float g=smoothstep(3.9,4.75,al+(n2.a-.5)*.7);vec3 gv=vec3(.17,.145,.11)*(.5+.9*n2.a)*(.7+.6*N(wp.xz,3.7).a);s.alb=mix(s.alb,gv,g);s.ro=mix(s.ro,.96,g);}
     pud+=.10*smoothstep(hw-1.6,hw-.2,al);
    }else s.alb*=1.-.22*smoothstep(.45,.75,n1.r*.5+n2.r*.5);
    if(uWet<.01){float sh=smoothstep(.72,.8,n1.r);s.ro-=.12*sh;}}`;
  GB[2]=`if(ty==2||ty==3){float la=vR.x,al=vR.y,w=max(vR.z,.5);int d=k;float jt=0.,id=.5;vec3 b=vec3(.30,.285,.262);vec2 p=vec2(al,la);
    if(ty==3){b=vec3(.27,.258,.236)*(.75+.5*n2.a);s.ro=.88;float j=lf(fract(al/2.4)*2.4-1.2,.012,gF.y);b*=1.-.5*j;s.alb=b*(.62+.38*smoothstep(-.17,.02,la));}
    else{float cb=smoothstep(.155,.165,la);vec3 cc=vec3(.32,.305,.28);
     if(d==1){pave(p,vec2(.42,.21),1.,gF.yx,jt,id);b=mix(vec3(.215,.18,.145),vec3(.33,.28,.225),id);}
     else if(d==3){pave(p,vec2(1.2,.6),1.,gF.yx,jt,id);b=mix(vec3(.225,.222,.22),vec3(.33,.325,.315),id);float bn=step(abs(la-w*.5),w*.12);b=mix(b,b*vec3(.55,.55,.57),bn);}
     else if(d==0){pave(p,vec2(1.5),0.,gF.yx,jt,id);b=mix(vec3(.44,.375,.31),vec3(.50,.43,.36),id);float bn=step(fract(al/9.),.055)+step(abs(la-1.55),.11);b=mix(b,vec3(.12,.23,.235),sat(bn)*.8);}
     else{pave(p,vec2(1.52),0.,gF.yx,jt,id);b=mix(vec3(.275,.262,.24),vec3(.335,.32,.295),id);if(d==4||d==5)b*=.82;}
     float cr=smoothstep(gP*.10+.0035,.0,abs(n1.r-.47))*smoothstep(.52,.64,n0.a);b*=1.-.55*cr*fd;
     b*=1.-.55*jt;s.ro=d==3?.55:.86;float gum=smoothstep(.16,.10,N(wp.xz,.055).g)*fm;b*=1.-.35*gum;b*=(.76+.48*n1.a)*(.86+.28*n2.a);b*=1.-.30*smoothstep(.5,.8,n0.r);
     b=mix(cc*(.75+.5*n2.a)*(1.-.5*lf(fract(al/2.4)*2.4-1.2,.012,gF.y)),b,cb);b*=1.-.45*lf(la-.16,.014,gF.x);
     if(d==6&&w<4.6){float g=smoothstep(.20,.24,la+(n2.a-.5)*.08)*smoothstep(1.72,1.66,la+(n2.a-.5)*.08);if(g>0.){Sf q=s;lawnS(q,wp,n0,n1,.12,fd);b=mix(b,q.alb,g);s.n=normalize(mix(s.n,q.n,g));s.ro=mix(s.ro,.95,g);}}
     b*=1.-.25*smoothstep(w*.93,w,la);vec4 n3=N(wp.xz,3.1);b*=.86+.28*n3.a*fd+.14*(1.-fd);s.n=normalize(s.n+vec3(n3.a-.5,0.,n3.r-.5)*.07*fd);s.alb=b;}
    s.por=.75;}`;
  GB[4]=`if(ty==4){asph(s,wp,n0,n1,n2,.75,fd);s.alb*=.86+.3*n2.r;float ok=smoothstep(.56,.80,N(wp.xz,.09).r*.7+n2.a*.3);s.alb*=1.-.26*ok;}`;
  GB[5]=`if(ty==5)lawnS(s,wp,n0,n1,.10,fd);`;
  GB[6]=`if(ty==6){float jt,id;pave(wp.xz,vec2(2.4),0.,gW,jt,id);s.alb=mix(vec3(.27,.258,.235),vec3(.33,.315,.29),id)*(.78+.44*n1.a)*(.88+.24*n2.a)*(1.-.5*jt);s.ro=.86;}`;
  GB[10]=`if(ty==10){vec4 n3=N(wp.xz,2.7);s.alb=mix(vec3(.175,.148,.112),vec3(.235,.21,.175),n1.r)*(.6+.8*n3.a)*(.8+.4*n0.r);s.alb=mix(s.alb,vec3(.055,.05,.045),smoothstep(.62,.78,n1.r*.6+n2.r*.4));s.ro=.95;s.n=normalize(s.gn+vec3(n3.a-.5,0.,n3.r-.5)*.4*fd);}`;
  GB[11]=`if(ty==11){float jt,id,j2,i2;vec2 q=wp.xz;vec2 c=floor(q/7.2);float ch=mod(c.x+c.y,2.);pave(ch>.5?q:q.yx,vec2(1.2,.6),1.,ch>.5?gW:gW.yx,jt,id);vec2 g=abs(fract(q/7.2)-.5)*7.2;float bd=step(3.25,max(g.x,g.y));s.alb=mix(vec3(.36,.335,.30),vec3(.43,.405,.365),id)*mix(1.,.45,bd);s.alb*=(1.-.5*jt)*(.8+.4*n1.a);s.ro=.55;s.por=.4;}`;
  GB[12]=`if(ty==12){s.alb=vec3(.045,.13,.16)*(.8+.4*n1.a)*(.9+.2*n2.a);s.ro=.8;}`;
  GB[13]=`if(ty==13){vec2 q=vK.z>.5?wp.zx:wp.xz;float w=.16,pl=floor(q.y/w),f=fract(q.y/w)*w,fw=vK.z>.5?gW.x:gW.y;float of=h11(pl)*3.6;float se=floor((q.x+of)/3.6),fx=fract((q.x+of)/3.6)*3.6;float hh=h21(vec2(pl,se));float g=textureLod(uNz,vec2(q.x*.12+hh*7.,q.y*2.2),gG+.2).a;float jt=(1.-smoothstep(.0,.008+fw,min(f,w-f)-.003))*sat(1.5-fw/w*2.5);jt=max(jt,1.-smoothstep(.0,.012,min(fx,3.6-fx)));s.alb=mix(vec3(.235,.195,.15),vec3(.36,.31,.25),hh)*(.6+.7*g)*(1.-.8*jt)*(.85+.3*n1.r);s.ro=.86;s.n=normalize(s.gn+(vK.z>.5?vec3(0.,0.,1.):vec3(1.,0.,0.))*0.+vec3(g-.5)*.12*fd);}`;
  GB[14]=`if(ty==14){float jt,id;pave(wp.xz,vec2(6.),0.,gW,jt,id);s.alb=mix(vec3(.20,.192,.178),vec3(.255,.245,.225),id)*(.7+.6*n1.a)*(.85+.3*n2.a)*(1.-.45*jt);s.alb=mix(s.alb,s.alb*.45,smoothstep(.60,.74,n1.r*.55+n0.r*.45));s.ro=.88;}`;
  GB[15]=`if(ty==15){vec4 n3=N(wp.xz,3.3);s.alb=vec3(.33,.265,.19)*(.72+.5*n3.a)*(.8+.4*n1.a);s.ro=.94;s.n=normalize(s.gn+vec3(n3.a-.5,0.,n3.r-.5)*.25*fd);}`;
  GB[16]=`if(ty==16){vec2 q=wp.xz;vec4 a=textureLod(uNz,q*.09+uTime*vec2(.012,.007),gG-3.5),b=textureLod(uNz,q*.31+uTime*vec2(-.021,.016),gG-1.7);s.n=normalize(vec3((a.r-.5)*.10+(b.r-.5)*.08,1.,(a.a-.5)*.10+(b.a-.5)*.08));float nv=sat(dot(s.n,normalize(uCam-wp)));float fr=.02+.98*pow(1.-nv,5.);s.alb=vec3(0.);s.em=vec3(.022,.095,.10)*(ambient(vec3(0.,1.,0.))+uSunC*max(uSun.y,0.)*.3*shadow(wp,s.gn))*(1.-fr);s.ro=.06;s.ref=fr;}`;
  o.gnd=[[0],[2],[4,5,6,10,14,15],[11,12,13,16]].map(L=>mat({u:GU,cast:false,vd:`in vec4 aR,aK;out vec4 vR;out vec4 vK;`,vs:`vR=aR;vK=aK;`,fd:`in vec4 vR,vK;${COM}`,fs:`${GP}
${L.map((k,i)=>(i?'else ':'')+GB[k]).join('\n')}
if(ty!=16)wetGround(s,wp,pud);`}));
  o.ter=mat({u:GU,cast:true,fd:`uniform sampler2D uMk;uniform vec4 uMkb;${COM}`,fs:`
   vec2 mu=(wp.xz-uMkb.xy)*uMkb.zw;if(mu.x>0.&&mu.y>0.&&mu.x<1.&&mu.y<1.&&texture(uMk,mu).r>.5)discard;
   foot(wp,wp.xz);float ds=distance(wp,uCam),fd=sat(1.25-ds/42.);vec4 n0=N(wp.xz,.0067),n1=N(wp.xz,.041),n2=N(wp.xz,.33),n3=N(wp.xz,1.9);float sl=1.-s.gn.y;
   float cw=-705.+36.*sin(wp.z*.0042+.5)+14.*sin(wp.z*.0107+2.);float bch=max(smoothstep(104.,86.,wp.x-cw+(n1.r-.5)*14.),smoothstep(2.1,.9,wp.y+(n1.r-.5)*.8));
   vec3 sd=mix(vec3(.475,.385,.27),vec3(.56,.47,.345),n1.r)*(.86+.28*n3.a)*(.93+.14*n2.a);float rp=sin(wp.x*2.1+n1.r*26.+n2.r*5.);s.n=normalize(s.gn+vec3(rp*.045+(n3.a-.5)*.25,0.,(n3.r-.5)*.25)*fd*bch);
   Sf g=s;lawnS(g,wp,n0,n1,.32+.25*n0.a,fd);g.alb=mix(g.alb,vec3(.055,.07,.022)*(.6+.8*n2.a),smoothstep(.50,.62,n1.a*.5+n2.r*.5)*.75);g.alb=mix(g.alb,vec3(.26,.20,.13)*(.6+.7*n3.a),smoothstep(.10,.24,sl+(n1.r-.5)*.16)*.85);
   vec3 ax=abs(s.gn);vec4 r1=ax.x>ax.z?texture(uNz,wp.zy*vec2(.05,.11)):texture(uNz,wp.xy*vec2(.05,.11)),r2=ax.x>ax.z?texture(uNz,wp.zy*.5):texture(uNz,wp.xy*.5);float st=fract(wp.y*.22+r1.r*1.3);vec3 rk=mix(vec3(.24,.20,.16),vec3(.36,.31,.25),r1.r)*(.55+.8*r2.a)*(.8+.3*smoothstep(.0,.25,st)*smoothstep(1.,.8,st));float kr=smoothstep(.22,.36,sl+(r2.r-.5)*.10);
   s.alb=mix(g.alb,sd,bch);s.alb=mix(s.alb,rk,kr);s.ro=.95;s.spec=.6;s.sss=mix(.35,0.,max(bch,kr));if(bch<.5)s.n=mix(s.n,g.n,1.-bch);if(kr>.0)s.n=normalize(s.n+vec3(r2.a-.5,(r2.r-.5),r2.a-.5)*.7*kr);
   float wt=smoothstep(.95,.35,wp.y+(n1.r-.5)*.35+.25*sin(uTime*.35));s.alb*=mix(1.,.42,wt);s.ro=mix(s.ro,.22,wt);if(wt>.02&&s.gn.y>.9){float nv=sat(dot(s.n,normalize(uCam-wp)));s.ref=wt*(.04+.96*pow(1.-nv,5.))*.8;}
   s.por=.7;if(wt<.02)wetGround(s,wp,n1.r*.6+.1);`});
  o.sea=mat({u:{...GU,uHM:U.uHM},cast:false,vd:`uniform sampler2D uHM;uniform vec4 uHMb;out float vH;
    float wv(vec2 p){float t=uTime;return .16*sin(p.x*.11+p.y*.05-t*.9)+.10*sin(-p.x*.07+p.y*.19-t*1.25+1.3)+.055*sin(p.x*.31-p.y*.23-t*1.9)+.03*sin(p.x*.53+p.y*.61-t*2.7);}`,
    vs:`p=vec3(position.x+uCam.x-mod(uCam.x,4.),0.,position.z+uCam.z-mod(uCam.z,4.));vec2 q=(p.xz-uHMb.xy)*uHMb.zw;float h=textureLod(uHM,q,0.).r;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)h=-13.;float am=smoothstep(0.,-3.5,h)*smoothstep(420.,120.,length(position.xz));p.y=wv(p.xz)*am*(p.z>470.&&p.x<950.&&p.z<1000.?.55:1.);vH=h;`,
    fd:`in float vH;uniform sampler2D uHM;uniform vec4 uHMb;${COM}
    vec3 wn(vec2 p,float ds){float t=uTime;vec2 g=vec2(0.);vec4 a=texture(uNz,p*.013+t*vec2(.0045,.0019)),b=texture(uNz,p*.047+t*vec2(-.009,.0065)),c=texture(uNz,p*.19+t*vec2(.021,-.017)),d=texture(uNz,p*.61+t*vec2(-.05,.043));float e=sat(1.4-ds/55.),f=sat(1.3-ds/260.);g=(a.ra-.5)*.16+(b.ra-.5)*.24*mix(.55,1.,f)+(c.ra-.5)*.24*f+(d.ra-.5)*.18*e;return normalize(vec3(g.x,1.,g.y));}`,
    fs:`float ds=distance(wp,uCam);vec2 q=(wp.xz-uHMb.xy)*uHMb.zw;float h=texture(uHM,q).r;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)h=-13.;float dp=max(wp.y-h,0.);vec3 V=normalize(uCam-wp);s.n=wn(wp.xz,ds);s.n=normalize(mix(vec3(0.,1.,0.),s.n,mix(1.,.55,sat(ds/900.))));s.gn=vec3(0.,1.,0.);
     float nv=max(dot(s.n,V),.02),ct=sqrt(1.-(1.-nv*nv)/1.777),pl=dp*(1./ct+.6);vec2 rf=wp.xz-V.xz/max(V.y,.12)*min(dp,3.)*.25+s.n.xz*dp*1.4;vec4 n1=texture(uNz,rf*.041),n2=texture(uNz,rf*.33);vec3 sd=mix(vec3(.40,.33,.225),vec3(.50,.42,.30),n1.r)*(.9+.2*n2.a)*.55;
     float ca=pow(sat(1.-abs(texture(uNz,rf*.13+uTime*.013).r-texture(uNz,rf*.17-uTime*.011).r)*7.),3.);sd*=1.+ca*1.1*smoothstep(.1,.9,dp)*exp(-dp*.5);
     float hb=smoothstep(425.,560.,wp.z)*smoothstep(1500.,1300.,wp.z)*smoothstep(-700.,-470.,wp.x);vec3 ab=mix(vec3(.48,.115,.085),vec3(.62,.34,.30),hb);vec3 T=exp(-ab*pl);vec3 sc=mix(vec3(.010,.072,.088),vec3(.018,.052,.050),hb);sc*=mix(.75,1.25,texture(uNz,wp.xz*.0021).r);
     float fr=.02+.98*pow(1.-nv,5.);vec3 irr=ambient(vec3(0.,1.,0.))+uSunC*max(uSun.y,0.)*.32*shadow(wp,s.gn);float gy;vec3 cl=uNight>.001?cityLight(wp,vec3(0.,1.,0.),gy)*uNight*.5:vec3(0.);s.em=(sd*T+sc*(1.-T))*(irr+cl)*(1.-fr);
     s.alb=vec3(0.);s.ro=mix(.055,.17,sat(ds/500.));s.ref=fr*sat(1.2-s.ro*1.2)*.0+fr*.92;
     float fo=0.;if(dp<2.6&&hb<.4){float wv=texture(uNz,wp.xz*.021).r;float ph=dp*1.55-uTime*.42+wv*5.;float b=fract(ph/2.4);float ft=texture(uNz,wp.xz*.55+uTime*.02).a*.55+texture(uNz,wp.xz*1.6-uTime*.03).a*.45;float br=smoothstep(.0,.10,b)*smoothstep(.55,.12,b)*smoothstep(2.6,.6,dp);fo=smoothstep(.52,.70,ft*.62+br*.62);fo=max(fo,smoothstep(.22,.0,dp)*smoothstep(.36,.55,ft)*.9);}
     else if(dp<.5)fo=smoothstep(.5,.62,texture(uNz,wp.xz*.8).a)*smoothstep(.5,.1,dp)*.5;
     s.alb=mix(s.alb,vec3(.78),fo);s.em*=1.-fo;s.ro=mix(s.ro,.8,fo);s.ref*=1.-fo;if(uRain>0.){Sf r=s;s.n=normalize(s.n+(texture(uNz,wp.xz*2.1+uTime*.7).rga-.5)*.35*uRain);}`});
  return o}
export const wave=(x,z,t)=>(.16*Math.sin(x*.11+z*.05-t*.9)+.10*Math.sin(-x*.07+z*.19-t*1.25+1.3)+.055*Math.sin(x*.31-z*.23-t*1.9)+.03*Math.sin(x*.53+z*.61-t*2.7))*(z>470&&x<950&&z<1000?.55:1);
export function seaGeo(){const R=[0,4,8,12,16,20,24,28,34,40,48,56,66,78,92,110,132,160,195,240,300,380,500,700,1000,1500,2200,3400],S=72,p=[0,0,0],I=[];for(let i=1;i<R.length;i++)for(let k=0;k<S;k++){const a=k/S*Math.PI*2;p.push(Math.cos(a)*R[i],0,Math.sin(a)*R[i])}for(let k=0;k<S;k++)I.push(0,1+(k+1)%S,1+k);for(let i=0;i<R.length-2;i++)for(let k=0;k<S;k++){const a=1+i*S+k,b=1+i*S+(k+1)%S,c=a+S,d=b+S;I.push(a,b,c,b,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(p.length).map((_,i)=>i%3===1?1:0),3));g.setIndex(I);g.boundingSphere=new THREE.Sphere(V3(),1e6);return g}
