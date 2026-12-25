import * as THREE from 'three';
import {mat,add,U,cam,FX,size} from './gfx.js';
import {ray,ground} from './world.js';
import {g,damp,rnd,chance} from './g.js';
import {part} from './fx.js';
import {env} from './sky.js';
let mesh,m,cov=1,ct=0,sp=0;
export function initRain(){const N=1500,ge=new THREE.InstancedBufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));ge.setIndex([0,1,2,0,2,3]);const r=new Float32Array(N*4);for(let i=0;i<r.length;i++)r[i]=Math.random();ge.setAttribute('aR',new THREE.InstancedBufferAttribute(r,4));ge.instanceCount=N;
  m=mat({trans:1,cast:false,raw:1,def:{NONORMAL:1},u:{uPx:{value:.002},uAmt:{value:0},uWd:{value:new THREE.Vector3(.8,-9.5,.4)}},vd:`in vec4 aR;out vec3 vR;uniform float uPx;uniform vec3 uWd;`,vs:`vec3 B=vec3(17.,11.,17.);vec3 v=uWd*(.85+.3*aR.w),c=aR.xyz*B+v*uTime;c=mod(c-uCam,B)-B*.5+uCam;vec3 d=normalize(v),f=c-uCam;float l=length(f);vec3 s=normalize(cross(f,d));float wi=max(.0028,l*uPx*.62);p=c+d*(position.y-.5)*(.42+.3*aR.w)+s*position.x*wi;vR=vec3(position.x,position.y,.0028/wi*smoothstep(8.5,5.5,l)*smoothstep(.35,1.1,l));`,
   fd:`in vec3 vR;uniform float uAmt;`,fs:`float a=(1.-vR.x*vR.x)*smoothstep(0.,.3,vR.y)*smoothstep(1.,.6,vR.y)*vR.z*uAmt;vec3 L=uAmbU*.75+uAmbH*.5+uSunC*.05+uBolt*2.;for(int i=0;i<uLN;i++){vec3 e=uLP[i].xyz-vW;float q=dot(e,e);L+=uLC[i].rgb*.05/(1.+q)*sat(1.-q/(uLP[i].w*uLP[i].w+.01));}a=min(a*1.5,.75);oC=vec4(L*1.25*a,a*.55);`,x:{side:2,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}});
  mesh=new THREE.Mesh(ge,m);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=72;mesh.visible=false;add(mesh,false)}
export function tickRain(dt){const r=env.rain;mesh.visible=r>.02;if(!mesh.visible)return;const p=cam.position;ct-=dt;if(ct<0){ct=.25;sp=ray(p.x,p.y,p.z,0,1,0,18,{})<17.5?0:1}cov=damp(cov,sp,5,dt);m.uniforms.uAmt.value=r*(.25+.75*cov);mesh.geometry.instanceCount=Math.round(1500*Math.min(1,.25+r*.8));m.uniforms.uPx.value=2*Math.tan(cam.fov*Math.PI/360)/Math.max(200,size()[1]||500);
  const P=g.pl;if(!P||r<.3)return;for(let i=0;i<3;i++)if(chance(dt*26*r)){const a=rnd(6.28),d=rnd(1.5,9),x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d,y=ground(x,z,P.y+1);if(y>-.5)part('water',x,y+.03,z,{s:.03,gs:.16,l:.18,a:.35,vy:.35,r:.8,G:.85,b:.9})}}
