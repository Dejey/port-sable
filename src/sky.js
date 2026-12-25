import * as THREE from 'three';
import {U,FX,mat,add,V3,skyLut,sun} from './gfx.js';
const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,smo=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function atmo(rx,ry,rz,s,I){const Rp=6371e3,Ra=6471e3,o=Rp+120;ry=Math.max(ry,0);let l=Math.hypot(rx,ry,rz);rx/=l;ry/=l;rz/=l;const b=o*ry,c=o*o-Ra*Ra,t=-b+Math.sqrt(b*b-c),mu=rx*s.x+ry*s.y+rz*s.z,g=.78,pr=3/(16*PI)*(1+mu*mu),pm=3/(8*PI)*((1-g*g)*(1+mu*mu))/(Math.pow(1+g*g-2*mu*g,1.5)*(2+g*g)),bR=[5.5e-6,13e-6,22.4e-6],bO=[.65e-6,1.88e-6,.085e-6],bM=9e-6,tr=[0,0,0],tm=[0,0,0];let od=0,om=0;
  for(let i=0;i<16;i++){const a0=i*i/256*t,a1=(i+1)*(i+1)/256*t,ds=a1-a0,m=a0+ds/2,px=rx*m,py=o+ry*m,pz=rz*m,h=Math.hypot(px,py,pz)-Rp,hr=Math.exp(-h/8e3)*ds,hm=Math.exp(-h/1.2e3)*ds;od+=hr;om+=hm;const jb=px*s.x+py*s.y+pz*s.z,jc=px*px+py*py+pz*pz-Ra*Ra,jd=(-jb+Math.sqrt(jb*jb-jc))/6;let jr=0,jm=0,sh=0;for(let j=0;j<6;j++){const k=(j+.5)*jd,e=Math.hypot(px+s.x*k,py+s.y*k,pz+s.z*k)-Rp;if(e<-2000)sh=1;jr+=Math.exp(-Math.max(e,0)/8e3)*jd;jm+=Math.exp(-Math.max(e,0)/1.2e3)*jd}if(sh)continue;for(let q=0;q<3;q++){const at=Math.exp(-(bM*1.1*(jm+om)+(bR[q]+bO[q]*.6)*(jr+od)));tr[q]+=hr*at;tm[q]+=hm*at}}
  return[0,1,2].map(q=>I*(pr*bR[q]*tr[q]+pm*bM*tm[q]))}
function trans(s){const Rp=6371e3,Ra=6471e3,o=Rp+120,y=Math.max(s.y,-.02),b=o*y,c=o*o-Ra*Ra,t=-b+Math.sqrt(b*b-c),h=Math.sqrt(1-y*y);let r=0,m=0;for(let i=0;i<24;i++){const a0=i*i/576*t,a1=(i+1)*(i+1)/576*t,q=(a0+a1)/2,e=Math.hypot(h*q,o+y*q)-Rp;r+=Math.exp(-Math.max(e,0)/8e3)*(a1-a0);m+=Math.exp(-Math.max(e,0)/1.2e3)*(a1-a0)}return[5.5,13,22.4].map((k,i)=>Math.exp(-((k+[.65,1.88,.085][i]*.6)*1e-6*r+9.9e-6*m)))}
export let sky;
export function initSky(){
  const g=new THREE.SphereGeometry(1,48,24);
  sky=new THREE.Mesh(g,mat({raw:1,cast:false,def:{NOSHADOW:1},u:{tSky:FX.tSky,uSunR:U.uSunR,uCloud:U.uCloud,uSunK:{value:1},uMoon:{value:V3(0,1,0)},uCC:{value:V3(1,1,1)},uCD:{value:V3(.4,.45,.5)}},vs:'p=p*3000.;',vw:'vW=p+cameraPosition;',ve:'gl_Position.z=gl_Position.w*.9999995;',x:{side:1,depthWrite:false},
   fd:`uniform sampler2D tSky;uniform vec3 uSunR,uMoon,uCC,uCD;uniform float uCloud,uSunK;float fb(vec2 p){return textureLod(uNz,p,0.).r*.6+textureLod(uNz,p*2.13+.3,0.).r*.27+textureLod(uNz,p*5.7+.7,0.).a*.13;}`,
   fs:`vec3 d=normalize(vW-uCam);float el=max(d.y,0.);vec2 sh=normalize(uSunR.xz+1e-5),dh=normalize(d.xz+1e-5);float az=acos(clamp(dot(sh,dh),-1.,1.))/PI;vec3 c=texture(tSky,vec2(az,sqrt(asin(el)/(PI*.5)))).rgb;c+=vec3(.0016,.0028,.0062)*uNight*(1.2-el*.5);
   float sd=dot(d,uSunR);vec3 sc=uSunC*uSunK;c+=sc*(smoothstep(.99985,.99995,sd)*38.+pow(max(sd,0.),900.)*1.1)*step(0.,d.y)*(1.-uNight);
   if(uNight>0.&&d.y>0.){vec3 g=floor(d*210.),r=h33(g);float st=step(.9955,r.x)*smoothstep(.30,.0,length(fract(d*210.)-.5))*(.4+.6*sin(uTime*(1.+r.y*4.)+r.z*40.));c+=vec3(.8,.9,1.)*st*uNight*sat(d.y*3.-.15)*.30;float md=dot(d,uMoon);float mm=smoothstep(.99968,.99974,md);c=mix(c,vec3(1.1,1.12,1.05)*(.55+.45*texture(uNz,d.xy*9.).r),mm*uNight);c+=vec3(.05,.07,.1)*pow(max(md,0.),300.)*uNight;}
   if(d.y>.012){vec2 u=d.xz/(d.y+.12)*.16+uTime*vec2(.0011,.0005);float n=fb(u),cv=mix(.72,.3,uCloud),k=smoothstep(cv,cv+.26,n);if(k>.001){vec2 so=(uSunR.xz/(abs(uSunR.y)+.25))*.02;float n2=fb(u+so),dn=sat((n-cv)*2.6),li=exp(-max(n2-cv+.06,0.)*5.);vec3 cc=mix(uCD,uCC,li);cc+=sc*pow(max(sd,0.),18.)*(1.-dn)*.55*(1.-uNight);float f=smoothstep(.012,.16,d.y);c=mix(c,cc,k*f*mix(.75,.97,dn));}
    vec2 w=d.xz/(d.y+.25)*.05+uTime*.0004;float ci=texture(uNz,w*vec2(1.,3.4)).a;c+=(uCC*.35)*smoothstep(.5,.95,ci)*.22*(1.-uCloud*.6)*smoothstep(.05,.4,d.y);}
   c+=uBolt*vec3(1.2,1.4,2.)*(.25+.75*texture(uNz,d.xz*.6).r)*smoothstep(0.,.3,d.y+.1);if(d.y<.02)c=mix(c,uFogC,smoothstep(.02,-.03,d.y));oC=vec4(min(c,vec3(60.)),0.);`}),false);
  sky.frustumCulled=false;sky.renderOrder=50;sky.layers.enable(2);add(sky,false);return sky}
export const env={h:17.6,cloud:.42,rain:0,wet:0,fog:0,exp:{key:.21,min:.35,max:2.6,th:1.3}};
let lastH=-9,lastC=-9;
export function setSky(dt,force){
  const h=env.h,a=(h-6.1)/12.6*PI,lat=.5;const s=sun.dir.set(Math.cos(a)*.92,Math.sin(a)*.86,.18+Math.sin(a)*lat).normalize();U.uSunR.value.copy(s);
  const ms=((h+12)%24-6.1)/12.6*PI,mo=V3(Math.cos(ms)*.8,Math.max(.25,Math.sin(ms)*.75),-.45).normalize();sky.material.uniforms.uMoon.value.copy(mo);
  U.uWet.value=env.wet;U.uRain.value=env.rain;U.uCloud.value=env.cloud;
  if(!force&&Math.abs(lastH-h)<.004&&Math.abs(lastC-env.cloud-env.fog*3)<.004)return;lastH=h;lastC=env.cloud+env.fog*3;
  const night=smo(.06,-.1,s.y),T0=trans(s),TL=T0[0]*.3+T0[1]*.59+T0[2]*.11,T=T0.map((x,i)=>x*.72+TL*.28*[1.12,1,.84][i]),cv=env.cloud,sk=smo(-.055,.05,s.y)*(1-smo(.62,1,cv)*.93);U.uNight.value=night;
  const day=s.y>-.03||night<.5;const E=20;
  if(day){U.uSun.value.copy(s);if(s.y<.045){U.uSun.value.y=.045;U.uSun.value.normalize()}U.uSunC.value.set(T[0]*E,T[1]*E,T[2]*E).multiplyScalar(sk)}else{U.uSun.value.copy(mo);U.uSunC.value.set(.085,.11,.17).multiplyScalar(night*(1-smo(.6,1,cv)*.8))}
  const sm=(x,y,z)=>atmo(x,y,z,s,24),hx=Math.hypot(s.x,s.z)||1,fx=s.x/hx,fz=s.z/hx,z=sm(0,1,0),A=sm(fx*.7,.7,fz*.7),C=sm(-fx*.7,.7,-fz*.7),sd=sm(-fz*.7,.7,fx*.7),h1=sm(fx,.06,fz),h2=sm(-fx,.06,-fz),h3=sm(-fz,.06,fx);
  const av=(...L)=>[0,1,2].map(i=>L.reduce((p,q)=>p+q[i],0)/L.length),nb=[.0045,.0068,.0125],g=v=>v[0]*.3+v[1]*.59+v[2]*.11,ov=smo(.55,1,cv);
  const gr=(c,k)=>{const l=g(c);return c.map(x=>x*(1-k)+l*k)};let up=av(z,A,C,sd),hr=av(h1,h2,h3,sd);up=gr(up,ov*.8).map((x,i)=>x*(1-ov*.35)*3.05+nb[i]*night*2.2);hr=gr(hr,ov*.8).map((x,i)=>x*(1-ov*.35)*2.2+nb[i]*night*2);
  const sc=U.uSunC.value,bn=[.2,.18,.15];U.uAmbU.value.set(...up);U.uAmbH.value.set(...hr.map((x,i)=>x*.62+up[i]*.3+[sc.x,sc.y,sc.z][i]*.012));U.uAmbG.value.set(...bn.map((b,i)=>b*(up[i]*.55+[sc.x,sc.y,sc.z][i]*Math.max(.1,s.y)*.3)));
  const fc=gr(av(h2,h3,h3),ov*.85),fs=gr(h1,ov*.9);U.uFogC.value.set(...fc.map((x,i)=>x*(1-ov*.3)*1.0+nb[i]*night*.9));U.uFogS.value.set(...fs.map((x,i)=>Math.min(x,3.2)*(1-ov*.5)*.8+nb[i]*night*.9));
  U.uFog.value.set(.00042+env.fog*.012+env.rain*.0011+ov*.0003,.0075-env.fog*.004,1,1-ov);
  const cc=sky.material.uniforms,su=[sc.x,sc.y,sc.z];cc.uCC.value.set(...su.map((x,i)=>(day?x*.062*(1-ov*.55):0)+up[i]*.36*(1-ov*.25)+nb[i]*night*.8));cc.uCD.value.set(...up.map((x,i)=>x*(.24-ov*.05)+su[i]*.004*(day?1:0)+nb[i]*night*.35));cc.uSunK.value=day?1:0;
  env.exp.key=.2-.1*night+.02*ov;env.exp.min=.3;env.exp.max=night>.5?7.5:4.2;env.exp.th=7-night*6.1;skyLut()}
