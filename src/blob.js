import * as THREE from 'three';
import {mat,add,Q,cam} from './gfx.js';
import {actors,boneW} from './people.js';
import {ground} from './world.js';
import {g,cl} from './g.js';
const MX=420,W=10;let ib,geo,mesh,n=0;const o=[0,0,0],q=[0,0,0];
export function initBlobs(){
  geo=new THREE.InstancedBufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3));geo.setIndex([0,2,1,0,3,2]);ib=new THREE.InstancedInterleavedBuffer(new Float32Array(MX*W),W,1);ib.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('aA',new THREE.InterleavedBufferAttribute(ib,4,0));geo.setAttribute('aB',new THREE.InterleavedBufferAttribute(ib,4,4));geo.setAttribute('aC',new THREE.InterleavedBufferAttribute(ib,2,8));geo.instanceCount=0;
  const m=mat({trans:1,raw:1,cast:false,def:{NONORMAL:1},vd:'in vec4 aA,aB;in vec2 aC;out vec2 vU;flat out vec2 vS;',vs:'vU=position.xz;vS=vec2(aA.w,aB.w);float c=cos(aB.z),z=sin(aB.z);vec2 q=position.xz*aB.xy;q=vec2(q.x*c+q.y*z,-q.x*z+q.y*c);p=vec3(aA.x+q.x,aA.y+dot(q,aC)+.008,aA.z+q.y);',ve:'gl_Position.z-=.0005*gl_Position.w*min(1.,30./gl_Position.w);',fd:'in vec2 vU;flat in vec2 vS;',
   fs:'float a;if(vS.y<.5){float r=dot(vU,vU);a=r<1.?(1.-r)*(1.-r):0.;}else{vec2 d=max(abs(vU)-vec2(.60,.76),0.)/vec2(.40,.24);float r=length(d);a=r<1.?1.-r*r*(3.-2.*r):0.;}a*=vS.x;if(a<.004)discard;oC=vec4(0.,0.,0.,a);',x:{side:2}});
  mesh=new THREE.Mesh(geo,m);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=4;add(mesh,false)}
const put=(x,y,z,s,rx,rz,a,k,gx,gz)=>{if(n>=MX||s<.01)return;const d=ib.array,i=n++*W;d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=s;d[i+4]=rx;d[i+5]=rz;d[i+6]=a;d[i+7]=k;d[i+8]=gx;d[i+9]=gz};
export function tickBlobs(){
  if(!mesh)return;n=0;const cx=cam.position.x,cz=cam.position.z;
  for(const a of actors){if(a.row<0||!a.vis||a.seated)continue;const x=a.pos.x,z=a.pos.z,d=Math.hypot(x-cx,z-cz);if(d>48)continue;const f=1-cl((d-30)/18,0,1),b=a.fb||(a.fb=['L Foot','L Toe0','R Foot','R Toe0','Pelvis','Spine2']);let gx=0,gz=0,gy;
    if(a.rag){for(let i=4;i<6;i++){boneW(a,b[i],o);gy=ground(o[0],o[2],o[1]+.4);const h=o[1]-gy;put(o[0],gy,o[2],.62*f*cl(1-(h-.1)/.8,0,1),.42,.42,0,0,0,0)}continue}
    gy=ground(x,z,a.pos.y+.5);if(d<16){gx=cl((ground(x+.25,z,gy+.4)-ground(x-.25,z,gy+.4))*2,-.6,.6);gz=cl((ground(x,z+.25,gy+.4)-ground(x,z-.25,gy+.4))*2,-.6,.6)}
    const h0=a.pos.y-gy;put(x,gy,z,.30*f*cl(1-h0/1.2,0,1),.46,.46,0,0,gx,gz);
    for(let k=0;k<2;k++){boneW(a,b[k*2],o);boneW(a,b[k*2+1],q);const mx=o[0]*.45+q[0]*.55,mz=o[2]*.45+q[2]*.55,py=gy+(mx-x)*gx+(mz-z)*gz,h=Math.min(o[1]-.085*(a.sc||1),q[1]-.02)-py,s=cl(1-h/.22,0,1);put(mx,py,mz,.62*f*s*s,.115+.05*(1-s),.215+.05*(1-s),Math.atan2(q[0]-o[0],q[2]-o[2]),0,gx,gz)}}
  for(const c of g.cars){const G=c.g;if(!G.vis||G.dist>110||c.boat||c.gone)continue;const m=c.m,gy=ground(c.p.x,c.p.z,c.y+.6),h=c.y-gy;if(h>1.2)continue;const e=G.mat?G.mat.elements:null,f=1-cl((G.dist-80)/30,0,1);let gx=0,gz=0;if(e&&e[5]>.5){gx=-e[4]/e[5];gz=-e[6]/e[5]}else if(e)continue;put(c.p.x,gy,c.p.z,(c.bike?.4:.8)*f*cl(1-h/1.2,0,1),(m.W||1.8)/2*(c.bike?1.1:1.2),(m.L||4.5)/2*1.1,c.yaw,c.bike?0:1,gx,gz)}
  geo.instanceCount=n;if(n)ib.needsUpdate=true;void Q}
