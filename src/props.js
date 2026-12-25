import {J as LJ,A as LA} from './load.js';
import * as THREE from 'three';
import {mat,add,drop,U,Q,V3} from './gfx.js';
import {Kit} from './kit.js';
const VD=`in vec4 aC;in float aO;in vec4 aM0,aM1,aM2,aT;out vec4 vC;out float vO;flat out vec4 vT;out vec3 vP;`;
const VS=`M=transpose(mat4(aM0,aM1,aM2,vec4(0.,0.,0.,1.)));vC=vec4(pow(aC.rgb,vec3(2.2)),aC.a*255.);vO=aO;vT=aT;if(aT.w>19.)p.y=max(p.y,aT.w-20.);else if(aT.w>9.)p.y=max(p.y,aT.w-10.);
#ifdef SHADOWPASS
else if(aT.w<-9.&&p.y>-aT.w-10.)p=vec3(0.,-aT.w-10.,0.);
#endif
vP=p;`;
const FD=`in vec4 vC;in float vO;flat in vec4 vT;in vec3 vP;`;
const FS=`float tw=vT.w;if(tw<-9.){if(vP.y>-tw-10.)discard;tw=-1.;}else if(tw>19.)tw=1.;else if(tw>9.)tw=-1.;int mb=int(vC.a+.5),ty=mb&15;s.alb=vC.rgb;s.ro=float(mb>>4)/15.;s.ao=.25+.75*vO;float nz=texture(uNz,vP.xz*3.+vP.y*2.3).a;
 if(ty==1){s.me=1.;s.ro=clamp(s.ro+(nz-.5)*.14,.08,1.);s.spec=1.;}
 else if(ty==4){s.alb*=vT.rgb;s.coat=.8;s.alb*=.94+.12*nz;}
 else if(ty==5){s.alb*=vT.rgb;s.alb*=.85+.3*nz;}
 else if(ty==2){s.em=vC.rgb*vT.rgb*6.*max(tw,0.);}
 else if(ty==3){s.em=vC.rgb*vT.rgb*max(tw,0.)*mix(.0,9.,uNight);s.ro=.2;}
 else if(ty==6){s.coat=1.;s.ro=.08;}
 else if(ty==7){float q7=texture(uNz,vec2(vP.z*.37+vP.x*.29,vP.y*.33+vT.r*3.)).r*.55+texture(uNz,vec2((vP.z+vP.x)*2.1,vP.y*.31)).r*.45,h7=vP.y/2.6,r=smoothstep(.645,.74,q7+.055*smoothstep(.16,.0,h7)+.03*smoothstep(.9,1.,h7));s.alb=mix(s.alb*vT.rgb*mix(.78,1.1,texture(uNz,vec2((vP.z+vP.x)*.19,vP.y*.07+.3)).r),vec3(.13,.056,.028),r*.85);s.ro=mix(s.ro,.92,r);s.me=(1.-r)*.25;}
 else if(ty==8){float me=vC.r<.5?0.:vC.g>.2?1.:2.;float on=1.-step(.5,abs(tw-me));s.alb=vC.rgb*.05;s.em=vC.rgb*on*mix(7.,5.,uNight);s.ro=.12;s.coat=1.;}
 else if(ty==9){bool wk=tw>1.5;vec2 q=vP.zy;s.alb=vec3(.02);s.em=(wk?vec3(.9,.95,1.):vC.rgb)*mix(2.6,2.,uNight)*step(length(vec2(q.x,(q.y-2.55)*.8)),wk?.075:.085)*step(-.5,tw);s.ro=.2;}
 else if(ty==10){if(tw<.5||ign(gl_FragCoord.xy)>.42)discard;s.alb=vC.rgb*.04;s.ro=.05;s.spec=2.;}
 else s.alb*=.9+.2*nz;
 if(uWet>0.&&ty!=2&&ty!=3&&ty!=8)s.ro=mix(s.ro,s.ro*.45,uWet*sat(s.gn.y*.6+.4));`;
let M0;export const propMat=()=>M0||(M0=mat({vd:VD,vs:VS,fd:FD,fs:FS,sside:2,two:0}));
export function inst(g,cap,m=propMat()){const G=new THREE.InstancedBufferGeometry();for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);if(g.index)G.setIndex(g.index);const d=new Float32Array(cap*16),b=new THREE.InstancedInterleavedBuffer(d,16,1);b.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<3;i++)G.setAttribute('aM'+i,new THREE.InterleavedBufferAttribute(b,4,i*4));G.setAttribute('aT',new THREE.InterleavedBufferAttribute(b,4,12));G.instanceCount=0;const o=new THREE.Mesh(G,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.userData.ib=b;return o}
export function putI(o,i,m,r=1,g=1,b=1,a=1){const d=o.userData.ib.array,k=i*16,e=m.elements;for(let R=0;R<3;R++)for(let c=0;c<4;c++)d[k+R*4+c]=e[c*4+R];d[k+12]=r;d[k+13]=g;d[k+14]=b;d[k+15]=a}
export const items={};const CAP=48;
export async function loadItems(){const[J,B]=await Promise.all([LJ('assets/items.json'),LA('assets/items.bin')]);
  for(const k in J)items[k]=J[k].map(e=>{const P=new Uint16Array(B,e.p,e.nv*4),p=new Float32Array(e.nv*3),n=new Int8Array(B,e.n,e.nv*4),a=new Uint8Array(e.nv);for(let i=0;i<e.nv;i++){for(let c=0;c<3;c++)p[i*3+c]=e.mn[c]+P[i*4+c]/65535*(e.mx[c]-e.mn[c]);a[i]=n[i*4+3]*2}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,4,true));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(B,e.c,e.nv*4),4,true));g.setAttribute('aO',new THREE.BufferAttribute(a,1,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(B,e.i,e.ni),1));const m=add(inst(g,CAP),true);m.visible=false;return m})}
export function mkItem(k,fn){items[k]=[0,2].map(q=>{const t=new Kit(q);fn(t);const o=t.out(),g=new THREE.BufferGeometry();for(const n in o.a)g.setAttribute(n,new THREE.BufferAttribute(...o.a[n]));g.setIndex(new THREE.BufferAttribute(o.I,1));const m=add(inst(g,CAP),true);m.visible=false;return m})}
export function beginItems(){for(const k in items)for(const m of items[k])m.geometry.instanceCount=0}
export function drawItem(k,m,d=0,r=1,g=1,b=1,a=1){const o=items[k][d>7*Q.dist?1:0],i=o.geometry.instanceCount;if(i>=CAP)return;putI(o,i,m,r,g,b,a);o.geometry.instanceCount=i+1}
export function endItems(){for(const k in items)for(const m of items[k]){const n=m.geometry.instanceCount;m.visible=n>0;if(n){const b=m.userData.ib;b._updateRange.offset=0;b._updateRange.count=n*16;b.needsUpdate=true}}}
