import * as THREE from 'three';
import {F as LF} from './load.js';
import {canBC,bcAlloc,bcPut} from './bc.js';
import {HEAD,VERT,LIGHT,SKYF,NL} from './glsl.js';
export const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const u=v=>({value:v}),v4=()=>new THREE.Vector4();
export const Q={scale:1,px:3.7e6,msaa:0,sh:2048,taps:8,ao:1,ssr:1,bloom:1,mblur:1,env:2,dist:1,grass:1,peds:30,cars:22,fx:1,tex:1};
export const U={uTime:u(0),uBias:u(0),uPxS:u(1),uFr:u(0),uWet:u(0),uNight:u(0),uRain:u(0),uBolt:u(0),uCam:u(V3()),uNz:u(null),uEnvI:u(1),uExpo:u(1),uSun:u(V3(.5,.6,.4).normalize()),uSunC:u(V3(3,2.8,2.5)),uAmbU:u(V3(.3,.4,.6)),uAmbH:u(V3(.4,.45,.5)),uAmbG:u(V3(.2,.18,.15)),uFogC:u(V3(.6,.7,.8)),uFogS:u(V3(1,.9,.7)),uFog:u(new THREE.Vector4(.0006,.006,1,.6)),uShT:u(null),uShM:u([new THREE.Matrix4(),new THREE.Matrix4(),new THREE.Matrix4()]),uShS:u(new THREE.Vector4(16,64,240,.0004)),uShB:u(new THREE.Vector4(.012,.05,.18,0)),uEnv:u(null),uCL:u(null),uCLb:u(new THREE.Vector4(-1100,-1100,1/2200,1/2200)),uLP:u(Array.from({length:NL},v4)),uLC:u(Array.from({length:NL},v4)),uLD:u(Array.from({length:NL},v4)),uLN:u(0),uTap:u(8),uHM:u(null),uSunR:u(V3(0,1,0)),uCloud:u(.45),uWind:u(new THREE.Vector4(.7,.3,1,0))};
export let R,cam,scene;
export const DEF={};
const tb=s=>{let o='',i=0;for(;;){const k=s.indexOf('texture(',i);if(k<0)return o+s.slice(i);if(k&&/[\w.]/.test(s[k-1])){o+=s.slice(i,k+8);i=k+8;continue}let d=0,c=0,j=k+8;for(;j<s.length;j++){const h=s[j];if(h==='('||h==='[')d++;else if(h===')'||h===']'){if(!d)break;d--}else if(h===','&&!d)c++}o+=s.slice(i,k)+'texture('+tb(s.slice(k+8,j))+(c===1?',uBias)':c===2?'+uBias)':')');i=j+1}};
const FS0=o=>`${HEAD}${LIGHT}in vec3 vW;in vec3 vN;out vec4 oC;${tb(o.fd||'')}\n`;
export function mat(o){
  const vs=(d,sh)=>`${HEAD}${VERT}${o.vd||''}out vec3 vW;out vec3 vN;\n${sh?'#define SHADOWPASS\n':''}void main(){vec3 p=position,n=${o.def?.NONORMAL?'vec3(0.,1.,0.)':'normal'};mat4 M=modelMatrix;${o.vs||''}
    vec4 w=M*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(M)*n+vec3(0.,1e-5,0.));${o.vw||''}gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);${sh?'':o.ve||''}}`;
  const fs=FS0(o)+`void main(){Sf s;s.alb=vec3(.5);s.n=s.gn=normalize(vN)${o.two?'*(gl_FrontFacing?1.:-1.)':''};s.em=vec3(0.);s.ro=.8;s.me=0.;s.ao=1.;s.coat=0.;s.sss=0.;s.spec=1.;s.ref=0.;s.por=.6;s.a=1.;s.glow=0.;vec3 wp=vW;{${tb(o.fs||'')}}
    ${o.raw?'':`vec4 c=shade(s,wp);${o.fe||''}${o.trans?'oC=c;':'oC=vec4(min(c.rgb,vec3(60.)),s.ref);'}`}}`;
  const mk=(v,f,x)=>{const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:v,fragmentShader:f,uniforms:{...U,...o.u},defines:{...DEF,...o.def},side:o.two?2:0,...x});return m};
  const m=mk(vs(0),fs,{transparent:!!o.trans,depthWrite:o.dw??!o.trans,alphaToCoverage:!!o.a2c,polygonOffset:!!o.po,polygonOffsetFactor:o.po||0,polygonOffsetUnits:o.po||0,...(o.trans?{blending:THREE.CustomBlending,blendSrc:o.add?THREE.OneFactor:THREE.SrcAlphaFactor,blendDst:o.add?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor}:{}),...o.x});
  if(o.cast!==false&&!o.trans)m.userData.depth=mk(vs(0,1),`${HEAD}in vec3 vW;in vec3 vN;out vec4 oC;${o.sd||''}\nvoid main(){${o.ss||''}oC=vec4(1.);}`,{side:o.sside??(o.two?2:0),colorWrite:false});
  return m}
const castL=[];
export function add(mesh,cast=true,parent=scene){if(cast&&mesh.material.userData.depth){mesh.layers.enable(1);mesh.userData.m=mesh.material;mesh.userData.d=mesh.material.userData.depth;castL.push(mesh)}parent.add(mesh);return mesh}
export function drop(mesh){const i=castL.indexOf(mesh);if(i>=0)castL.splice(i,1);mesh.removeFromParent()}
export function noiseTex(){
  const S=512,d=new Uint8Array(S*S*4);let sd=7;const rnd=()=>{sd=sd*16807%2147483647;return sd/2147483647};
  const grid=n=>{const g=new Float32Array(n*n);for(let i=0;i<n*n;i++)g[i]=rnd();return g},val=(g,n,x,y)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,h=y-b,s=f*f*(3-2*f),t=h*h*(3-2*h),i0=((a%n)+n)%n,i1=(i0+1)%n,j0=((b%n)+n)%n,j1=(j0+1)%n;return(g[j0*n+i0]*(1-s)+g[j0*n+i1]*s)*(1-t)+(g[j1*n+i0]*(1-s)+g[j1*n+i1]*s)*t};
  const O=[4,8,16,32,64,128].map(n=>[n,grid(n)]),P=[16,32,64,128,256].map(n=>[n,grid(n)]),wn=24,wp=Array.from({length:wn*wn},()=>[rnd(),rnd()]);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){let a=0,w=.5,b=0,q=.5;for(const[n,g]of O){a+=val(g,n,x/S*n,y/S*n)*w;w*=.52}for(const[n,g]of P){b+=val(g,n,x/S*n,y/S*n)*q;q*=.55}
    const wx=x/S*wn,wy=y/S*wn,cx=Math.floor(wx),cy=Math.floor(wy);let m=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=wp[((cy+j+wn)%wn)*wn+(cx+i+wn)%wn],dx=cx+i+k[0]-wx,dy=cy+j+k[1]-wy;m=Math.min(m,dx*dx+dy*dy)}
    const i=(y*S+x)*4;d[i]=Math.min(255,a/.99*255);d[i+1]=Math.min(255,Math.sqrt(m)*230);d[i+2]=rnd()*255;d[i+3]=Math.min(255,b/1.1*255)}
  const t=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));tri.boundingSphere=new THREE.Sphere(V3(),1e9);
const pCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pScene=new THREE.Scene(),pMesh=new THREE.Mesh(tri);pMesh.frustumCulled=false;pScene.add(pMesh);pScene.matrixWorldAutoUpdate=false;
export function pass(m,rt,vp){pMesh.material=m;rt&&rt.t?R.setRenderTarget(rt.t,rt.i):R.setRenderTarget(rt);if(vp)R.setViewport(...vp);R.render(pScene,pCam)}
const pm=(f,un={},x={},mr=0)=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{...U,...un},vertexShader:'in vec3 position;out vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:HEAD+(mr?'in vec2 vU;layout(location=0) out vec4 oC;layout(location=1) out vec4 oD;':'in vec2 vU;out vec4 oC;')+f,...x});
const HF=THREE.HalfFloatType,rtO=(o={})=>({type:HF,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,...o});
export const P={},pre=[],velL=[],post=[];let W=1,H=1,OW=1,OH=1,rt,mvT,bxT,hA,hB,hOk=false,jn=0,shRT,envRT,envCams,skyRT,expA,expB,bl=[],aoA,aoB,ssrT,ldr,first=true;
export const sun={dir:V3(0,1,0),t:17.5,cloud:.42};
const PU={tC:u(null),tD:u(null),tA:u(null),tB:u(null),tS:u(null),tE:u(null),tM:u(null),uPI:u(new THREE.Matrix4()),uP:u(new THREE.Matrix4()),uV:u(new THREE.Matrix4()),uVI:u(new THREE.Matrix4()),uPV:u(new THREE.Matrix4()),uTx:u(new THREE.Vector2()),uDt:u(.016),uMB:u(0),uGrade:u(new THREE.Vector4(1.06,1.03,1,1)),uFx:u(new THREE.Vector4(0,0,0,0)),uKeep:u(6),uFar:u(3000)};
export const FX=PU;
const VP=`uniform sampler2D tC,tD,tA,tB,tS,tE,tM;uniform mat4 uPI,uP,uV,uVI,uPV;uniform vec2 uTx;uniform float uDt,uMB,uKeep;uniform vec4 uGrade,uFx;
vec3 vpos(vec2 v,float d){vec4 q=uPI*vec4(v*2.-1.,d*2.-1.,1.);return q.xyz/q.w;}
`;
export function initGfx(canvas,s,c){
  scene=s;cam=c;R=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false,depth:false});R.autoClear=false;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.toneMapping=THREE.NoToneMapping;R.info.autoReset=false;R.sortObjects=true;
  scene.matrixWorldAutoUpdate=false;U.uNz.value=noiseTex();
  const one=new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1);one.needsUpdate=true;U.uCL.value=one;U.uHM.value=one;
  envRT=new THREE.WebGLCubeRenderTarget(128,{type:HF,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true});U.uEnv.value=envRT.texture;
  envCams=new THREE.CubeCamera(.4,1600,envRT);envCams.matrixWorldAutoUpdate=true;for(const k of envCams.children){k.layers.set(2)}
  skyRT=new THREE.WebGLRenderTarget(160,96,rtO({wrapS:THREE.ClampToEdgeWrapping}));PU.tSky=u(skyRT.texture);U.tSky=PU.tSky;
  P.sky=pm(`uniform vec3 uSunR;${SKYF}void main(){float az=vU.x*PI,v=vU.y*vU.y,el=v*PI*.5;vec2 s=normalize(vec2(length(uSunR.xz)+1e-5,uSunR.y));vec3 S=vec3(s.x,s.y,0.),d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az));vec3 c=atmo(d,S,24.);oC=vec4(c,1.);}`);
  P.ao=pm(VP+`void main(){float d=textureLod(tD,vU,0.).r;if(d>=1.){oC=vec4(1.);return;}vec3 p=vpos(vU,d);if(-p.z>110.){oC=vec4(1.,1.,1.,1.);return;}
   vec2 e=uTx;float dl=textureLod(tD,vU-vec2(e.x,0.),0.).r,dr=textureLod(tD,vU+vec2(e.x,0.),0.).r,dd=textureLod(tD,vU-vec2(0.,e.y),0.).r,du=textureLod(tD,vU+vec2(0.,e.y),0.).r;
   vec3 px=abs(dr-d)<abs(d-dl)?vpos(vU+vec2(e.x,0.),dr)-p:p-vpos(vU-vec2(e.x,0.),dl),py=abs(du-d)<abs(d-dd)?vpos(vU+vec2(0.,e.y),du)-p:p-vpos(vU-vec2(0.,e.y),dd);vec3 n=normalize(cross(px,py));
   float a=h21(gl_FragCoord.xy+uFr*1.7)*6.283,rad=mix(.55,1.6,sat(-p.z/60.)),sr=rad*uP[1][1]*.5/-p.z;sr=clamp(sr,uTx.y*3.,.16);float o=0.,w=0.;const int N=AOT;
   for(int i=0;i<N;i++){float f=(float(i)+.5)/float(N),r=f*sr,t=a+f*float(N)*2.4;vec2 q=vU+vec2(cos(t)*uP[0][0]/uP[1][1],sin(t))*r;float z=textureLod(tD,q,0.).r;vec3 v=vpos(q,z)-p;float l2=dot(v,v),l=sqrt(l2);float k=sat(dot(v,n)/(l+.001)-.09-.002*-p.z);o+=k*sat(1.-l2/(rad*rad*2.2));w+=1.;}
   oC=vec4(sat(1.-o/w*2.1),0.,0.,1.);}`,PU,{defines:{AOT:12}});
  P.aob=pm(VP+`void main(){float d0=texture(tD,vU).r,z0=vpos(vU,d0).z,o=0.,w=0.;for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec2 q=vU+(vec2(x,y)+.5)*uTx;float z=vpos(q,texture(tD,q).r).z,k=exp(-abs(z-z0)*6./(1.-z0*.05));o+=texture(tA,q).r*k;w+=k;}oC=vec4(o/w,0.,0.,1.);}`,PU);
  P.ssr=pm(VP+`uniform samplerCube uEnv;uniform float uEnvI;void main(){float m=texture(tC,vU).a;float d=textureLod(tD,vU,0.).r;if(m<.004||d>=1.){oC=vec4(0.);return;}vec3 p=vpos(vU,d),wp=(uVI*vec4(p,1.)).xyz;vec3 V=normalize(wp-uCam);vec2 nq=(textureLod(uNz,wp.xz*.11+uTime*.015,0.).ra-.5)*(textureLod(uNz,wp.xz*.03,0.).r)*.05;vec3 N=normalize(vec3(nq.x,1.,nq.y));vec3 r=reflect(V,N);r.y=abs(r.y);vec3 rv=mat3(uV)*r;
   float j=ign(gl_FragCoord.xy),st=.12+.012*-p.z,t=st*(.4+j);vec3 hit=vec3(0.);float ok=0.;vec2 lu=vU;
   for(int i=0;i<30;i++){vec3 q=p+rv*t;if(q.z>-.1)break;vec4 c=uP*vec4(q,1.);vec2 v=c.xy/c.w*.5+.5;if(v.x<0.||v.x>1.||v.y>1.||v.y<0.)break;float z=vpos(v,textureLod(tD,v,0.).r).z,df=z-q.z;if(df>0.&&df<st*2.6+.5){float a=t-st,b=t;for(int k=0;k<4;k++){float g=(a+b)*.5;vec3 q2=p+rv*g;vec4 c2=uP*vec4(q2,1.);vec2 v2=c2.xy/c2.w*.5+.5;float z2=vpos(v2,textureLod(tD,v2,0.).r).z;if(z2>q2.z)b=g;else a=g;v=v2;}vec2 e=smoothstep(vec2(0.),vec2(.09),v)*smoothstep(vec2(1.),vec2(.91),v);ok=e.x*e.y;hit=min(textureLod(tC,v,0.).rgb,vec3(18.));break;}st*=1.17;t+=st;}
   vec3 ev=min(textureLod(uEnv,r,.6).rgb*uEnvI,vec3(20.));oC=vec4(mix(ev,hit,ok)*m,1.);}`.replace('void main(){float m=','float ign(vec2 p){return fract(52.9829189*fract(dot(p+uFr,vec2(.06711056,.00583715))));}void main(){float m='),{...PU});
  P.comb=pm(VP+`void main(){vec4 c=texture(tC,vU);float a=1.;
   #ifdef AO
   a=texture(tA,vU).r;c.rgb*=mix(1.,a,.85*(1.-sat(c.a*2.)));
   #endif
   #ifdef SSR
   if(c.a>.004){vec3 s=vec3(0.);for(int i=-2;i<=2;i++)s+=texture(tS,vU+vec2(0.,float(i))*uTx*2.).rgb;c.rgb+=s*.2;}
   #endif
   #ifdef MB
   if(uMB>0.){vec2 v=textureLod(tM,vU,0.).xy*uMB;float l=length(v);if(l>.0015){v*=min(l,.04)/l;float j=h21(gl_FragCoord.xy+uFr)-.5;vec3 s=c.rgb;float n=1.;for(int i=1;i<7;i++){vec2 k=vU+v*((float(i)+j)/6.-.5);float g=step(.3*l,length(textureLod(tM,k,0.).xy)*uMB);s+=min(texture(tC,k).rgb,vec3(20.))*g;n+=g;}c.rgb=s/n;}}
   #endif
   oC=vec4(max(c.rgb,0.),1.);}`,PU,{defines:{}});
  P.down=pm(VP+`uniform float uTh;void main(){vec2 e=uTx;vec3 a=texture(tC,vU).rgb*4.;vec3 b=texture(tC,vU+vec2(-e.x,-e.y)).rgb+texture(tC,vU+vec2(e.x,-e.y)).rgb+texture(tC,vU+vec2(-e.x,e.y)).rgb+texture(tC,vU+e).rgb;vec3 c=(a+b)/8.;if(uTh>0.){c=min(c,vec3(30.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh*.45,uTh*2.4,l);}oC=vec4(c,1.);}`,{...PU,uTh:u(0)});
  P.up=pm(VP+`uniform float uK;void main(){vec2 e=uTx;vec3 c=texture(tC,vU).rgb*4.+(texture(tC,vU+vec2(e.x,0.)).rgb+texture(tC,vU-vec2(e.x,0.)).rgb+texture(tC,vU+vec2(0.,e.y)).rgb+texture(tC,vU-vec2(0.,e.y)).rgb)*2.+texture(tC,vU+e).rgb+texture(tC,vU-e).rgb+texture(tC,vU+vec2(e.x,-e.y)).rgb+texture(tC,vU+vec2(-e.x,e.y)).rgb;oC=vec4(c/16.*uK,1.);}`,{...PU,uK:u(1)},{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
  P.exp=pm(VP+`uniform vec4 uEx;void main(){float s=0.;for(int y=0;y<6;y++)for(int x=0;x<8;x++){vec2 q=(vec2(x,y)+.5)/vec2(8.,6.);float w=1.-.6*length(q-.5);s+=log(max(dot(texture(tC,q).rgb,vec3(.2126,.7152,.0722)),1e-4))*w;}float a=exp(s/36.);float t=clamp(uEx.x/a,uEx.y,uEx.z),o=texture(tE,vec2(.5)).r;oC=vec4(uEx.w>0.?t:mix(o,t,1.-exp(-uDt*1.6)),0.,0.,1.);}`,{...PU,uEx:u(new THREE.Vector4(.22,.5,3,1))});
  P.fin=pm(VP+`vec3 aces(vec3 v){mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=a*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return sat(b*v);}
   void main(){vec2 q=vU-.5;float ca=uFx.x*.012;vec3 c;vec2 k=q*dot(q,q)*ca*8.;c.r=texture(tC,vU-k).r;c.g=texture(tC,vU).g;c.b=texture(tC,vU+k).b;
   #ifdef BLOOM
   c=mix(c,c+texture(tB,vU).rgb,1.);
   #endif
   c*=texture(tE,vec2(.5)).r*uGrade.w;c=aces(c*1.12);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uGrade.x*(1.-uFx.y));c=(c-.5)*uGrade.y+.5;c+=(vec3(.012,.004,-.012)*(l-.35))*uGrade.z;
   c*=1.-dot(q,q)*(.42+uFx.z*1.6);c=mix(c,c*vec3(1.1,.55,.5),uFx.z*sat(dot(q,q)*3.));c=mix(c,vec3(0.),uFx.w);oC=vec4(sat(c)+(h21(gl_FragCoord.xy+uFr*3.1)-.5)/255.,1.);}`,PU,{defines:{}});
  P.vel=pm(VP+`uniform mat4 uRe,uWJ,uPp;uniform vec2 uJ;uniform int uMN;uniform vec4 uMA[72],uMC[72];
   void main(){ivec2 i=ivec2(gl_FragCoord.xy),m=textureSize(tD,0)-1,b=i;float d=texelFetch(tD,i,0).r;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=clamp(i+ivec2(x,y),ivec2(0),m);float z=texelFetch(tD,q,0).r;if(z<d){d=z;b=q;}}
   vec2 v=(vec2(b)+.5)*uTx,cu=v-uJ*uTx;vec4 n=vec4(v*2.-1.,d*2.-1.,1.),w=uWJ*n,p=vec4(w.xyz/w.w,1.),q=uRe*n;float dy=0.;
   if(d<1.)for(int k=0;k<uMN;k++){int o=k*3;vec3 l=abs(vec3(dot(uMA[o],p),dot(uMA[o+1],p),dot(uMA[o+2],p)));if(max(l.x,max(l.y,l.z))<1.){q=uPp*vec4(dot(uMC[o],p),dot(uMC[o+1],p),dot(uMC[o+2],p),1.);dy=1.;break;}}
   vec2 o=q.xy/q.w*.5+.5;oC=vec4(cu-o,dy,q.w<=0.?1.:0.);}`,{...PU,uRe:u(new THREE.Matrix4()),uWJ:u(new THREE.Matrix4()),uPp:u(new THREE.Matrix4()),uJ:u(new THREE.Vector2()),uMN:u(0),uMA:u(Array.from({length:72},v4)),uMC:u(Array.from({length:72},v4))});
  const TY=`vec3 Y(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 iY(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}`;
  P.box=pm(VP+`uniform vec2 uOut;${TY}
   void main(){ivec2 i=ivec2(gl_FragCoord.xy),m=textureSize(tC,0)-1;vec3 K[9];vec3 m1=vec3(0.),m2=vec3(0.),lo=vec3(9.),hi=vec3(-9.);int n=0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 k=Y(texelFetch(tC,clamp(i+ivec2(x,y),ivec2(0),m),0).rgb);m1+=k;m2+=k*k;lo=min(lo,k);hi=max(hi,k);K[n++]=k;}
    vec4 v=texelFetch(tM,i,0);vec3 mn=m1/9.,sd=sqrt(max(m2/9.-mn*mn,0.));float st=(1.-sat(length(v.xy*uOut)*.7-.03))*(1.-v.z),g=mix(1.,1.7,st);vec3 a=max(lo,mn-g*sd)-.0022,b=min(hi,mn+g*sd)+.0022;
    float x=K[4].x,t=.045;bool rg=(x-max(K[3].x,K[5].x)>t)||(x-max(K[1].x,K[7].x)>t)||(min(K[3].x,K[5].x)-x>t)||(min(K[1].x,K[7].x)-x>t)||(x-max(K[0].x,K[8].x)>t)||(x-max(K[2].x,K[6].x)>t)||(min(K[0].x,K[8].x)-x>t)||(min(K[2].x,K[6].x)-x>t);
    oC=vec4(a.x,a.yz+.5,rg?1.:0.);oD=vec4(b.x,b.yz+.5,st);}`,{...PU,uOut:u(new THREE.Vector2())},{},1);
  P.taa=pm(VP+`uniform sampler2D tH;uniform vec2 uIn,uOut,uJ;uniform vec4 uTa;${TY}
   vec4 cub(vec2 uv){vec2 s=uv*uOut,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,t0=(c-1.)/uOut,t3=(c+2.)/uOut,t1=(c+w2/w)/uOut;float a=w.x*w0.y,b=w0.x*w.y,m=w.x*w.y,g=w3.x*w.y,h=w.x*w3.y;
    return(textureLod(tH,vec2(t1.x,t0.y),0.)*a+textureLod(tH,vec2(t0.x,t1.y),0.)*b+textureLod(tH,t1,0.)*m+textureLod(tH,vec2(t3.x,t1.y),0.)*g+textureLod(tH,vec2(t1.x,t3.y),0.)*h)/(a+b+m+g+h);}
   void main(){vec2 s=vU*uIn+uJ,c=floor(s),f=c+.5-s;ivec2 i=clamp(ivec2(c),ivec2(0),ivec2(uIn)-1);vec3 cs=textureLod(tC,s/uIn,0.).rgb;vec4 v=texelFetch(tM,i,0);vec2 uv=vU-v.xy;
    if(uTa.x>.5||uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.||v.w>.5){oC=vec4(cs,.4);return;}
    float wm=exp(-dot(f,f)*uTa.y),sp=length(v.xy*uOut);vec3 cc=mix(cs,texelFetch(tC,i,0).rgb,sat(wm*2.5));vec4 h=sp<.02?texelFetch(tH,ivec2(gl_FragCoord.xy),0):cub(uv),a=texelFetch(tA,i,0),b=texelFetch(tB,i,0);a.yz-=.5;b.yz-=.5;
    vec3 H=Y(h.rgb),e=(b.xyz-a.xyz)*.5+1e-4,q=(a.xyz+b.xyz)*.5,d=H-q,r=abs(d/e);float st=b.w,N=clamp(h.a,.2,16.),k=max(r.x,max(r.y,r.z));vec3 C=k>1.?q+d/k:H;float dl=abs(H.x-C.x)+.5*length(H.yz-C.yz);
    float so=st*smoothstep(4.,9.,N)*.88;N-=sat(dl*5.-.05)*1.3*st;N+=2.2*st*a.w;H=mix(C,H,so);float cap=mix(4.,uTa.w,st);N=clamp(N,.2,cap);float al=wm/(N+wm);al=mix(al,max(al,.5),sat(1.-N));
    oC=vec4(mix(iY(H),cc,al),min(N+wm,cap));}`,{...PU,tH:u(null),uIn:u(new THREE.Vector2()),uOut:P.box.uniforms.uOut,uJ:P.vel.uniforms.uJ,uTa:u(new THREE.Vector4(1,2.3,1,12))});
  P.out=pm(VP+`uniform vec2 uSg;void main(){ivec2 i=ivec2(gl_FragCoord.xy),m=textureSize(tC,0)-1;
   #define T(a,b) texelFetch(tC,clamp(i+ivec2(a,b),ivec2(0),m),0).rgb
   vec3 e=T(0,0),b=T(0,-1),d=T(-1,0),f=T(1,0),h=T(0,1),mn=min(min(b,d),min(f,h)),mx=max(max(b,d),max(f,h)),hm=min(mn,e)/(4.*mx+1e-4),hx=(1.-max(mx,e))/(4.*mn-4.0001),l=max(-hm,hx);float lb=max(-.1875,min(max(l.r,max(l.g,l.b)),0.))*uSg.x;
   vec3 c=(lb*(b+d+f+h)+e)/(4.*lb+1.);oC=vec4(c+(h21(gl_FragCoord.xy+fract(uTime)*431.)-.5)*uSg.y,1.);}`,{...PU,uSg:u(new THREE.Vector2(.5,.016))});
  shadowInit();expA=new THREE.WebGLRenderTarget(1,1,rtO({minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}));expB=expA.clone()}
let dt0;function shadowInit(){shRT?.dispose();const S=Q.sh*2;dt0=new THREE.DepthTexture(S,S,THREE.UnsignedIntType);dt0.compareFunction=THREE.LessEqualCompare;dt0.minFilter=dt0.magFilter=THREE.LinearFilter;shRT=new THREE.WebGLRenderTarget(S,S,{format:THREE.RedFormat,type:THREE.UnsignedByteType,depthTexture:dt0,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});U.uShT.value=dt0;U.uShS.value.w=.9/S;shN=0}
export function resize(w,h){
  const dp=Math.min(window.devicePixelRatio||1,1.5);let ow=Math.max(2,Math.round(w*dp)),oh=Math.max(2,Math.round(h*dp));const lm=Math.sqrt(Q.px/(ow*oh));if(lm<1){ow=Math.round(ow*lm);oh=Math.round(oh*lm)}
  if(!hA||ow!==OW||oh!==OH){OW=ow;OH=oh;R.setPixelRatio(1);R.setSize(OW,OH,false);hA?.dispose();hB?.dispose();hA=new THREE.WebGLRenderTarget(OW,OH,rtO());hB=hA.clone();hOk=false}
  W=Math.max(2,Math.round(OW*Q.scale));H=Math.max(2,Math.round(OH*Q.scale));U.uTap.value=Q.taps;U.uBias.value=Math.log2(Q.scale)*.8-.25;U.uPxS.value=.3+.7*Q.scale;
  for(const t of[rt,rt&&rt.depthTexture,aoA,aoB,ssrT,ldr,mvT,bxT,P.cb,...bl])t?.dispose();const d=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);d.minFilter=d.magFilter=THREE.NearestFilter;
  rt=new THREE.WebGLRenderTarget(W,H,{type:HF,samples:Q.msaa,depthTexture:d,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});const h2=[Math.ceil(W/2),Math.ceil(H/2)];
  aoA=new THREE.WebGLRenderTarget(...h2,rtO({type:THREE.UnsignedByteType,format:THREE.RedFormat}));aoB=aoA.clone();ssrT=new THREE.WebGLRenderTarget(...h2,rtO());ldr=new THREE.WebGLRenderTarget(W,H,rtO({type:THREE.UnsignedByteType}));bxT=new THREE.WebGLMultipleRenderTargets(W,H,2,{type:THREE.UnsignedByteType,depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});for(const t of bxT.texture){t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false}mvT=new THREE.WebGLRenderTarget(W,H,rtO({minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}));P.cb=new THREE.WebGLRenderTarget(W,H,rtO());bl.push&&(bl=[]);let a=W,b=H;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);bl.push(new THREE.WebGLRenderTarget(a,b,rtO()))}
  cam.aspect=w/h;cam.updateProjectionMatrix();setDefs()}
function setDefs(){const s=(m,o)=>{const k=JSON.stringify(o);if(m.userData.k!==k){m.defines=o;m.needsUpdate=true;m.userData.k=k}};s(P.comb,{...(Q.ao?{AO:1}:{}),...(Q.ssr?{SSR:1}:{}),...(Q.mblur?{MB:1}:{})});s(P.fin,Q.bloom?{BLOOM:1}:{});s(P.ao,{AOT:Q.ao>1?16:10})}
export function setQ(o,w,h){const sh=o.sh&&o.sh!==Q.sh;Object.assign(Q,o);if(sh)shadowInit();resize(w,h)}
const sCam=new THREE.OrthographicCamera(-1,1,1,-1,.1,900);sCam.layers.set(1);const sm=new THREE.Matrix4(),bi=new THREE.Matrix4(),cen=V3(),vd=V3(),up=V3(0,1,0),sq=new THREE.Matrix4();let shN=0;
export function shadows(){
  const S=Q.sh,n=castL.length;if(U.uSunC.value.x+U.uSunC.value.y<.002)return;for(let i=0;i<n;i++)castL[i].material=castL[i].userData.d;cam.getWorldDirection(vd);
  R.setRenderTarget(shRT);if(shN===0)R.clear(true,true,false);const far=[U.uShS.value.x,U.uShS.value.y,U.uShS.value.z];
  for(let c=0;c<3;c++){if(shN>2&&((c===1&&shN%2)||(c===2&&shN%4!==2)))continue;const nr=c?far[c-1]:0,r=c===0?far[0]*.78:c===1?far[1]*.74:far[2]*.74,x=(c%2)*S,y=(c>>1)*S;cen.copy(cam.position).addScaledVector(vd,(nr+far[c])*.5*(c===2?.55:.72));
    const L=U.uSun.value;sCam.up.copy(Math.abs(L.y)>.98?vd.set(1,0,0):up);sCam.position.copy(L).multiplyScalar(420);sCam.lookAt(0,0,0);sCam.updateMatrixWorld();sm.copy(sCam.matrixWorld).invert();cen.applyMatrix4(sm);const tx=2*r/S;cen.x=Math.round(cen.x/tx)*tx;cen.y=Math.round(cen.y/tx)*tx;cen.applyMatrix4(sCam.matrixWorld);sCam.position.copy(cen).addScaledVector(L,420);sCam.left=sCam.bottom=-r;sCam.right=sCam.top=r;sCam.near=1;sCam.far=840;sCam.updateProjectionMatrix();sCam.updateMatrixWorld();
    shRT.viewport.set(x,y,S,S);shRT.scissor.set(x,y,S,S);shRT.scissorTest=true;R.setRenderTarget(shRT);R.clear(true,true,false);for(const f of pre)f(sCam,1,c);R.render(scene,sCam);
    bi.set(.25,0,0,.25+.5*(c%2),0,.25,0,.25+.5*(c>>1),0,0,.5,.5,0,0,0,1);U.uShM.value[c].copy(bi).multiply(sCam.projectionMatrix).multiply(sCam.matrixWorldInverse);cam.getWorldDirection(vd)}
  shRT.scissorTest=false;shN++;for(let i=0;i<n;i++)castL[i].material=castL[i].userData.m;for(const f of pre)f(cam,3,0)}
let envF=0,fN=0;
export function envStep(all){if(!envCams)return;envCams.position.copy(U.uCam.value);envCams.position.y+=.6;envCams.updateMatrixWorld(true);if(envCams.coordinateSystem!==R.coordinateSystem){envCams.coordinateSystem=R.coordinateSystem;envCams.updateCoordinateSystem();envCams.updateMatrixWorld(true)}const g=envRT.texture.generateMipmaps,old=U.uEnv.value;for(let k=0;k<(all?6:1);k++){const last=envF===5;envRT.texture.generateMipmaps=last;U.uEnv.value=null;R.setRenderTarget(envRT,envF);R.clear(true,true,false);const ec=envCams.children[envF];ec.updateWorldMatrix(true,false);ec.matrixWorldInverse.copy(ec.matrixWorld).invert();for(const f of pre)f(ec,2,envF);R.render(scene,ec);envF=(envF+1)%6}U.uEnv.value=old;envRT.texture.generateMipmaps=g;R.setRenderTarget(null)}
export function skyLut(){pass(P.sky,skyRT)}
const M4=THREE.Matrix4,pvc=new M4(),pvp=new M4(),pj=new M4(),im=new M4(),tm=new M4(),pos0=V3(),fwd0=V3(),fw=V3(),one=V3(1,1,1),hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
export const TA={on:1,cut:0,sharp:.55,grain:.014,mv:[]};
export function mover(o,p,q,cx,cy,cz,hx,hy,hz,d){let m=o.$m;if(!m)m=o.$m={c:new M4(),p:new M4(),f:-9,b:[cx,cy,cz,hx,hy,hz],d:0};if(m.f===fN)return;if(m.f===fN-1)m.p.copy(m.c);m.c.compose(p,q,one);if(m.f!==fN-1)m.p.copy(m.c);m.f=fN;m.d=d;TA.mv.push(m)}
function movers(){const u=P.vel.uniforms,A=u.uMA.value,C=u.uMC.value,L=TA.mv;L.sort((a,b)=>a.d-b.d);let n=0;for(const m of L){if(n>=24)break;const c=m.c.elements,p=m.p.elements;let e=0;for(let i=0;i<16;i++)e=Math.max(e,Math.abs(c[i]-p[i]));if(e<5e-4)continue;im.copy(m.c).invert();const I=im.elements,b=m.b;tm.multiplyMatrices(m.p,im);const T=tm.elements;for(let r=0;r<3;r++){const k=1/b[3+r];A[n*3+r].set(I[r]*k,I[4+r]*k,I[8+r]*k,(I[12+r]-b[r])*k);C[n*3+r].set(T[r],T[4+r],T[8+r],T[12+r])}n++}u.uMN.value=n;L.length=0}
export function frame(dt,ex){
  R.info.reset();U.uCam.value.copy(cam.position);cam.updateMatrixWorld();cam.getWorldDirection(fw);const cutNow=TA.cut||first||cam.position.distanceToSquared(pos0)>16||fw.dot(fwd0)<.8;pos0.copy(cam.position);fwd0.copy(fw);TA.cut=0;pvp.copy(pvc);pvc.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(cutNow){pvp.copy(pvc);hOk=false}
  U.uFr.value=TA.on?5.588238*(fN%64):0;const mk=P.mk;mk&&mk('shadow');shadows();mk&&mk('env');if(first||Q.env&&fN%Q.env===0)envStep(first);
  const E=cam.projectionMatrix.elements,e8=E[8],e9=E[9],L=Math.min(48,Math.max(8,Math.round(8/(Q.scale*Q.scale))));jn=(jn+1)%L;const jx=TA.on?hal(jn+1,2)-.5:0,jy=TA.on?hal(jn+1,3)-.5:0;E[8]-=2*jx/W;E[9]-=2*jy/H;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  mk&&mk('main');R.setRenderTarget(rt);R.clear(true,true,false);for(const f of pre)f(cam,0,0);R.render(scene,cam);mk&&mk('vel');
  PU.uDt.value=dt;PU.uP.value.copy(cam.projectionMatrix);PU.uPI.value.copy(cam.projectionMatrixInverse);PU.uV.value.copy(cam.matrixWorldInverse);PU.uVI.value.copy(cam.matrixWorld);
  PU.tC.value=rt.texture;PU.tD.value=rt.depthTexture;PU.uTx.value.set(1/W,1/H);
  const v=P.vel.uniforms;v.uJ.value.set(jx,jy);v.uWJ.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);v.uRe.value.multiplyMatrices(pvp,v.uWJ.value);v.uPp.value.copy(pvp);movers();pass(P.vel,mvT);if(velL.length){R.setRenderTarget(mvT);pj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);for(const f of velL)f(R,cam,pj,pvc,pvp,rt.depthTexture)}PU.tM.value=mvT.texture;fN++;
  if(Q.ao){mk&&mk('ao');pass(P.ao,aoA);PU.tA.value=aoA.texture;PU.uTx.value.set(2/W,2/H);pass(P.aob,aoB);PU.tA.value=aoB.texture}
  if(Q.ssr&&(U.uWet.value>0||Q.ssr>1)){mk&&mk('ssr');PU.uTx.value.set(2/W,2/H);pass(P.ssr,ssrT);PU.tS.value=ssrT.texture}
  PU.uTx.value.set(1/W,1/H);const lite=!Q.ao&&!Q.ssr&&!Q.mblur,CB=lite?rt:P.cb;mk&&mk('comb');if(!lite)pass(P.comb,P.cb);mk&&mk('bloom');
  let src=CB;P.down.uniforms.uTh.value=0;
  for(let i=0;i<6;i++){PU.tC.value=src.texture;PU.uTx.value.set(1/src.width,1/src.height);P.down.uniforms.uTh.value=i===0&&Q.bloom?ex.th:0;if(i===0&&!Q.bloom)P.down.uniforms.uTh.value=0;pass(P.down,bl[i]);src=bl[i]}
  PU.tC.value=CB.texture;PU.tE.value=expA.texture;P.exp.uniforms.uEx.value.set(ex.key,ex.min,ex.max,first?1:0);pass(P.exp,expB);[expA,expB]=[expB,expA];PU.tE.value=expA.texture;
  if(Q.bloom){for(let i=5;i>0;i--){PU.tC.value=bl[i].texture;PU.uTx.value.set(1/bl[i].width,1/bl[i].height);P.up.uniforms.uK.value=.82;pass(P.up,bl[i-1])}PU.tB.value=bl[0].texture}
  PU.tC.value=CB.texture;PU.uTx.value.set(1/W,1/H);mk&&mk('fin');pass(P.fin,ldr);mk&&mk('box');
  const t=P.taa.uniforms,k=.35+.65*Q.scale;PU.tC.value=ldr.texture;t.uIn.value.set(W,H);t.uOut.value.set(OW,OH);pass(P.box,bxT);mk&&mk('taa');PU.tA.value=bxT.texture[0];PU.tB.value=bxT.texture[1];t.tH.value=hA.texture;t.uTa.value.set(hOk&&TA.on?0:1,2.29/(k*k),Q.scale,12);pass(P.taa,hB);[hA,hB]=[hB,hA];hOk=true;
  mk&&mk('out');PU.tC.value=hA.texture;P.out.uniforms.uSg.value.set(TA.sharp+.35*(1-Q.scale),TA.grain);pass(P.out,null,[0,0,OW,OH]);mk&&mk(null);
  E[8]=e8;E[9]=e9;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();first=false;for(const f of post)f()}
export const size=()=>[W,H],osize=()=>[OW,OH];
export async function layerTex(files,size,fmt,srgb,on){
  const n=files.length,rg=fmt==='rg',gl=R.getContext(),bc=canBC(gl),t=new THREE.DataArrayTexture(null,size,size,n);t.format=rg?THREE.RGFormat:THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t.generateMipmaps=false;
  if(!bc&&size>1024)size=1024;const lv=Math.log2(size)|0,T=gl.TEXTURE_2D_ARRAY;let A,tx;if(bc){A=bcAlloc(gl,size,n,rg?'n':srgb?'s':'c');tx=A.tx}else{tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,tx);gl.texStorage3D(T,lv+1,rg?gl.RG8:srgb?gl.SRGB8_ALPHA8:gl.RGBA8,size,size,n)}
  gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const ex=gl.getExtension('EXT_texture_filter_anisotropic');if(ex)gl.texParameterf(T,ex.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ex.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  R.state.reset();
  const q=files.map((f,i)=>[f,i]);await Promise.all([0,1,2,3,4,5].map(async()=>{while(q.length){const[f,i]=q.shift();const b=await LF(f),im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none',resizeWidth:size,resizeHeight:size,resizeQuality:'high'});if(bc)bcPut(gl,A,i,im);else{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,tx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texSubImage3D(T,0,0,0,i,size,size,1,rg?gl.RG:gl.RGBA,gl.UNSIGNED_BYTE,im)}R.state.reset();im.close();on&&on()}}));
  if(!bc){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,tx);gl.generateMipmap(T)}R.state.reset();const p=R.properties.get(t);p.__webglTexture=tx;p.__webglInit=true;p.__version=t.version;return t}
