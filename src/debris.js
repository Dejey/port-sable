import * as THREE from 'three';
import {V3,Q,cam} from './gfx.js';
import {ground,G0,pushOut,addDyn,dropDyn,propBox} from './world.js';
import {inst,putI,mkItem,drawItem} from './props.js';
import {partBox,SPR} from './cargfx.js';
import {offAt} from './crush.js';
import {carTop} from './cars.js';
import {humans} from './human.js';
import {Kit} from './kit.js';
import {add} from './gfx.js';
import {part,spark,glass} from './fx.js';
import {g,on,emit,cl,rnd,hyp,PI,chance,pick} from './g.js';
export const deb=[];
const a=V3(),b=V3(),c=V3(),d=V3(),u=V3(),P2={x:0,z:0},qa=new THREE.Quaternion(),qi=new THREE.Quaternion(),mt=new THREE.Matrix4(),one=V3(1,1,1),sc=V3();
const box=h=>{const o=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])o.push([x*h[0],y*h[1],z*h[2]]);return o};
const S2=[-1,1],shape=(gr,h)=>{const[x,y,z]=h,o=[];if(gr<2)for(const a of S2)for(const b of S2)o.push([a*x,-y*.55,b*z],[a*x*.45,y,b*z*.5]);else if(gr<4){const f=gr===2?1:-1;for(const b of S2){for(const a of S2)o.push([a*x,b*y*.85,-f*z],[a*x*.62,b*y,f*z*.72]);o.push([0,b*y,f*z])}}else if(gr<6){const s=gr===4?1:-1;for(const a of S2)for(const b of S2)o.push([-s*x*.5,a*y,b*z],[s*x,a*y*.35-y*.25,b*z*.55])}else return null;return o};
export class Body{
  constructor(o){this.p=V3().copy(o.p);this.q=new THREE.Quaternion();if(o.q)this.q.copy(o.q);this.v=V3();if(o.v)this.v.copy(o.v);this.w=V3();if(o.w)this.w.copy(o.w);const m=this.m=o.m||10,h=this.h=o.h||[.2,.2,.2];this.R=o.whl?hyp(h[1],h[0]):hyp(...h);this.whl=o.whl?h[1]:0;this.pts=o.whl?null:o.pts||box(h);
    const X=Math.max(h[0],.05),Y=Math.max(h[1],.05),Z=Math.max(h[2],.05);this.ii=o.whl?[1/(.75*m*Y*Y),1/(.42*m*Y*Y),1/(.42*m*Y*Y)]:[3/(m*(Y*Y+Z*Z)),3/(m*(X*X+Z*Z)),3/(m*(X*X+Y*Y))];this.mu=o.mu??.5;this.e=o.e??.2;this.air=o.air||0;this.k=o.k||'metal';this.T=o.T||90;this.t=0;this.still=0;this.zz=false;this.src=o.src||null;this.ig=o.ig||null;this.draw=o.draw;this.free_=o.free;this.sp=o.sp||0;this.tr=o.tr||0;this.hum=o.hum??1;this.cl=0;
    const mx=Math.round(70*Math.max(.5,Q.fx));if(deb.length>=mx){let j=-1,s=-1;for(let i=0;i<deb.length;i++){const q=deb[i],k=(q.zz?60:0)+q.t+q.p.distanceTo(cam.position)*.4;if(k>s){s=k;j=i}}if(j>=0)deb[j].free()}deb.push(this)}
  free(){const i=deb.indexOf(this);if(i>=0)deb.splice(i,1);this.gone=1;this.free_&&this.free_()}
  wake(){this.zz=false;this.still=0}
  hit(x,y,z,ix,iy,iz){this.wake();this.v.x+=ix/this.m;this.v.y+=iy/this.m;this.v.z+=iz/this.m;d.set(x-this.p.x,y-this.p.y,z-this.p.z).cross(u.set(ix,iy,iz)).applyQuaternion(qi.copy(this.q).invert());d.set(d.x*this.ii[0],d.y*this.ii[1],d.z*this.ii[2]).applyQuaternion(this.q);this.w.add(d);if(this.w.lengthSq()>900)this.w.setLength(30)}}
const near=[];
function pt(o,rx,ry,rz,gy,cx,cz,n){
  const v=o.v,w=o.w,pn=gy-(o.p.y+ry);if(pn<=0)return 0;const vx=v.x+w.y*rz-w.z*ry-cx,vy=v.y+w.z*rx-w.x*rz,vz=v.z+w.x*ry-w.y*rx-cz;
  const ap=(x,y,z)=>{d.set(ry*z-rz*y,rz*x-rx*z,rx*y-ry*x).applyQuaternion(qi);d.set(d.x*o.ii[0],d.y*o.ii[1],d.z*o.ii[2]).applyQuaternion(o.q)};
  ap(0,1,0);const kn=1/o.m+d.z*rx-d.x*rz;const j=Math.max(0,(-vy*(1+(vy<-1.2?o.e:0))+Math.min(pn*7,1.6))/kn)/n*1.0;if(j<=0)return pn;v.y+=j/o.m;w.addScaledVector(d,j);
  const vt=hyp(vx,vz);if(vt>1e-3){const tx=-vx/vt,tz=-vz/vt;ap(tx,0,tz);const kt=1/o.m+(d.y*rz-d.z*ry)*tx+(d.x*ry-d.y*rx)*tz,jt=Math.min(o.mu*j,vt/kt/n);v.x+=tx*jt/o.m;v.z+=tz*jt/o.m;w.addScaledVector(d,jt)}
  if(-vy>2.2&&g.t>o.cl){o.cl=g.t+.14;emit('clank',{x:o.p.x,y:o.p.y,z:o.p.z,v:-vy,k:o.k,m:o.m});if(o.k==='metal'&&-vy>3&&chance(.7))spark(o.p.x+rx,gy+.03,o.p.z+rz,4,v.x*.5,1.2,v.z*.5)}
  if(o.k==='metal'&&vt>4&&chance(.16))spark(o.p.x+rx,gy+.02,o.p.z+rz,2,vx*.5,.8,vz*.5);return pn}
function step(o,h){
  const p=o.p,v=o.v,w=o.w,q=o.q;v.y-=9.81*h;if(o.air){const s=v.length();if(s>2){a.set(0,1,0).applyQuaternion(q);const k=Math.abs(a.dot(v))/s,f=Math.min(.5,o.air*s*(.15+k)*h);v.multiplyScalar(1-f);w.x+=rnd(-1,1)*s*.012*o.air*8*h*30;w.z+=rnd(-1,1)*s*.012*o.air*8*h*30}}
  p.addScaledVector(v,h);let wl=w.length();if(wl>30){w.multiplyScalar(30/wl);wl=30}if(wl>1e-5)q.premultiply(qa.setFromAxisAngle(a.copy(w).multiplyScalar(1/wl),wl*h)).normalize();w.multiplyScalar(Math.exp(-h*.25));
  const g0=ground(p.x,p.z,p.y+.35,.3);let any=0,mp=0;qi.copy(q).invert();const nc=near.length&&o.nc;
  const top=(X,Y,Z)=>{let gy=o.R>.6?ground(X,Z,Y+.45,.3):g0,cx=0,cz=0;if(nc)for(const k of near){const dx=X-k.p.x,dz=Z-k.p.z;if(dx*dx+dz*dz>k.r*k.r)continue;const s=Math.sin(k.yaw),e=Math.cos(k.yaw),t=carTop(k,dx*e-dz*s,dx*s+dz*e);if(t>0&&Y>k.y+t-.35&&k.y+t>gy){gy=k.y+t;cx=k.v.x;cz=k.v.z}}return[gy,cx,cz]};
  if(p.y-o.R<g0+.05||nc){
    if(o.whl){a.set(1,0,0).applyQuaternion(q);b.set(-a.y*a.x,1-a.y*a.y,-a.y*a.z);const l=b.length();if(l>1e-4)b.multiplyScalar(o.whl/l);else b.set(o.whl,0,0);const n=Math.abs(a.y)>.94?0:1;for(let s=-1;s<2;s+=2){const L=[[-b.x+a.x*o.h[0]*s,-b.y+a.y*o.h[0]*s,-b.z+a.z*o.h[0]*s]];if(!n){c.crossVectors(a,b);for(const k of[-1,1])L.push([c.x*k+a.x*o.h[0]*s,c.y*k+a.y*o.h[0]*s,c.z*k+a.z*o.h[0]*s]);L.push([b.x+a.x*o.h[0]*s,b.y+a.y*o.h[0]*s,b.z+a.z*o.h[0]*s])}for(const r of L){const t=top(p.x+r[0],p.y+r[1],p.z+r[2]),e=pt(o,r[0],r[1],r[2],t[0],t[1],t[2],n?1.5:3);if(e>0){any++;mp=Math.max(mp,e)}}}if(any&&n){const rs=Math.exp(-h*.22);v.x*=rs;v.z*=rs}}
    else{const L=o.pts;let n=0;const G=o.g_||(o.g_=[]);for(let i=0;i<L.length;i++){const e=L[i];c.set(e[0],e[1],e[2]).applyQuaternion(q);const r=G[i]||(G[i]=[0,0,0,0,0,0]);r[0]=c.x;r[1]=c.y;r[2]=c.z;const t=top(p.x+c.x,p.y+c.y,p.z+c.z);r[3]=t[0];r[4]=t[1];r[5]=t[2];if(t[0]-p.y-c.y>0)n++}if(n)for(let i=0;i<L.length;i++){const r=G[i];const e=pt(o,r[0],r[1],r[2],r[3],r[4],r[5],Math.max(1,n*.62));if(e>0){any++;mp=Math.max(mp,e)}}}}
  if(mp>.004)p.y+=Math.min(mp-.004,.25)*.35;if(any){const k=Math.exp(-h*(any>2?1.4:.5));w.multiplyScalar(k)}o.on=any;
  if(p.y<-.3&&g0<-.5){v.multiplyScalar(Math.exp(-h*4));w.multiplyScalar(Math.exp(-h*3));if(!o.wt){o.wt=1;emit('splash',{x:p.x,z:p.z,k:cl(o.R,.3,1)})}if(p.y<-6)o.t=1e9}}
function walls(o,h){P2.x=o.p.x;P2.z=o.p.z;const r=Math.min(o.R*.6,.5),y=o.p.y;if(!pushOut(P2,r,y-.1,y+.15,true))return;const nx=P2.x-o.p.x,nz=P2.z-o.p.z,l=hyp(nx,nz);if(l<1e-5)return;const x=nx/l,z=nz/l,vn=o.v.x*x+o.v.z*z;o.p.x=P2.x;o.p.z=P2.z;if(vn<0){o.v.x-=x*vn*(1.25+o.e);o.v.z-=z*vn*(1.25+o.e);o.v.multiplyScalar(.86);if(vn<-1.5){o.w.x+=rnd(-1,1)*vn*.7;o.w.y+=rnd(-1,1)*vn*.7;o.w.z+=rnd(-1,1)*vn*.7;if(g.t>o.cl){o.cl=g.t+.14;emit('clank',{x:o.p.x,y,z:o.p.z,v:-vn,k:o.k,m:o.m})}}}void h}
function cars(o){for(const k of near){if(k===o.ig&&o.t<.35)continue;const dx=o.p.x-k.p.x,dz=o.p.z-k.p.z;if(dx*dx+dz*dz>(k.r+o.R)**2)continue;const s=Math.sin(k.yaw),e=Math.cos(k.yaw),x=dx*e-dz*s,z=dx*s+dz*e,R=Math.min(o.R*.55,.45),y=o.p.y-k.y;if(y>k.m.H*.95||y<-.4)continue;const A=k.hw+R-Math.abs(x),B=k.z1+R-z,D=z-k.z0+R;if(A<=0||B<=0||D<=0)continue;const tp=carTop(k,cl(x,-k.hw,k.hw),cl(z,k.z0,k.z1));if(tp>0&&y>tp-.3)continue;
    const cv=k.spd;if(y<.24&&o.R<1.3&&o.h[1]<.3){if(cv>3&&!o.whl&&g.t>o.cl){o.cl=g.t+.2;o.wake();o.v.x+=(k.v.x-o.v.x)*.35;o.v.z+=(k.v.z-o.v.z)*.35;o.v.y+=rnd(.4,1.4);o.w.set(rnd(-4,4),rnd(-5,5),rnd(-4,4));emit('clank',{x:o.p.x,y:o.p.y,z:o.p.z,v:cv*.4,k:o.k,m:o.m});if(o.m>5&&k.on>2){k.v.y+=Math.min(.5,cv*.02);k.w.x+=rnd(-.2,.2)}}continue}
    if(cv<.2&&o.zz)continue;let nx,nz,pen;if(A<B&&A<D){const q=Math.sign(x);nx=q*e;nz=-q*s;pen=A}else if(B<D){nx=s;nz=e;pen=B}else{nx=-s;nz=-e;pen=D}o.p.x+=nx*pen;o.p.z+=nz*pen;const rv=(k.v.x-o.v.x)*nx+(k.v.z-o.v.z)*nz;if(rv>0){o.wake();const f=k.M/(k.M+o.m);o.v.x+=nx*rv*1.25*f;o.v.z+=nz*rv*1.25*f;if(rv>2){o.v.y+=rv*rnd(.05,.24);o.w.x+=rnd(-1,1)*rv*.6;o.w.y+=rnd(-1,1)*rv*.6;o.w.z+=rnd(-1,1)*rv*.6}const im=rv*o.m/(k.M+o.m);k.v.x-=nx*im;k.v.z-=nz*im;if(o.m>14&&rv>5&&g.t>o.cl){k.g.dent(cl(x,-k.hw,k.hw),cl(y,.35,.8),cl(z,k.z0,k.z1),cl(rv*.006,.03,.12));emit('clank',{x:o.p.x,y:o.p.y,z:o.p.z,v:rv,k:o.k,m:o.m});o.cl=g.t+.2}}}}
function folk(o){const s=o.v.length();if(s<5.5||o.m<4||!o.hum||o.t>8)return;for(const h of humans){if(h.gone||h.car||h.dead&&!h.a.rag)continue;const p=h.a.pos,dx=p.x-o.p.x,dz=p.z-o.p.z,R=.25+Math.min(o.R*.7,.6);if(dx*dx+dz*dz>R*R)continue;const y=o.p.y-p.y;if(y<-.3||y>1.9)continue;if(h.dbT>g.t)continue;h.dbT=g.t+.6;const E=.5*o.m*s*s,k=Math.min(1,o.m/(o.m+45)*2.2);h.knock(a.set(o.v.x*k,1.2+s*.06,o.v.z*k),{top:y>1?.5:-.2});h.hurt(cl(E/26,6,140),{kind:'debris',src:o.src,x:p.x,y:p.y+1,z:p.z,dx:o.v.x/s,dy:.1,dz:o.v.z/s});o.v.multiplyScalar(.55);emit('punch',{x:p.x,y:p.y+1.1,z:p.z,k:'body'})}}
export function blast(x,y,z,r,pw=1){for(const o of deb){const dx=o.p.x-x,dy=o.p.y-y+.5,dz=o.p.z-z,l=hyp(dx,dy,dz);if(l>r)continue;const k=(1-l/r)*pw*Math.min(1,40/o.m)*13;o.wake();o.v.x+=dx/(l+.3)*k;o.v.y+=(dy/(l+.3)*.7+.6)*k;o.v.z+=dz/(l+.3)*k;o.w.set(rnd(-9,9),rnd(-9,9),rnd(-9,9))}}
export function tickDebris(dt){
  const n=dt>.02?2:1,h=dt/n,cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;
  for(const o of deb.slice()){o.t+=dt;const p=o.p,D=hyp(p.x-cx,p.y-cy,p.z-cz);o.D=D;if(o.t>1e8||D>(o.zz?170:260)||o.t>o.T&&D>30){o.free();continue}
    near.length=0;let mv=0;for(const k of g.cars){if(k.gone||k.bike||k.g.dist>200)continue;const x=k.p.x-p.x,z=k.p.z-p.z,r=k.r+o.R+k.spd*dt+.2;if(x*x+z*z<r*r){near.push(k);if(k.spd>.4)mv=1}}
    if(o.zz){if(mv){cars(o)}continue}o.nc=near.some(k=>p.y>k.y+.35);for(let s=0;s<n;s++)step(o,h);walls(o,dt);if(near.length)cars(o);folk(o);o.tick&&o.tick(o,dt);
    const e=o.v.lengthSq()+o.w.lengthSq()*.12;if(o.on&&o.whl&&e<1.2){a.set(1,0,0).applyQuaternion(o.q);if(Math.abs(a.y)<.86){if(!o.tip)o.tip=pick([-1,1]);b.set(-a.z,0,a.x).normalize();o.w.addScaledVector(b,o.tip*dt*5.5)}}if(o.on>=(o.whl?2:3)&&e<.05&&(!o.whl||Math.abs(a.set(1,0,0).applyQuaternion(o.q).y)>.86)){o.still+=dt;if(o.still>.55){o.zz=true;o.v.set(0,0,0);o.w.set(0,0,0);o.draw&&o.draw(o,1)}}else o.still=e<.4?o.still:0;if(o.t>12&&e<.6&&o.on){o.v.multiplyScalar(.9);o.w.multiplyScalar(.9)}}
  for(const o of deb)if(!o.zz&&o.draw)o.draw(o);litter(dt)}
export function shed(k,gr,o={}){
  const G=k.g,wh=gr===99,i=o.wi||0;if(wh?(G.wo>>i&1):(G.hid>>gr&1))return null;let cx,cy,cz,hh,q=qa.copy(k.q);
  if(wh){const w=k.W[i];cx=w.x;cy=k.m.wr;cz=w.z;hh=[k.m.ww*.5,k.m.wr*.985,k.m.wr*.985]}else{const B=partBox(k.type,gr);if(!B)return null;const s=offAt(k,B.c[0],B.c[2]);cx=B.c[0];cy=B.c[1];cz=B.c[2];hh=B.h;b.set(cx,cy,cz);
    let hx=0,hy=0,hz=0,ax=null,an=0;if(gr===4||gr===5){const s_=gr===4?1:-1,H=k.m.hinge?k.m.hinge[0]:[k.hw,.7,.9];hx=Math.abs(H[0])*s_;hy=H[1];hz=H[2];ax=[0,1,0];an=-s_*k.dt[gr-4]*1.12}else if(gr===0&&k.m.hood){hy=k.m.hood[0];hz=k.m.hood[1];ax=[1,0,0];an=-G.get(34,2)}else if(gr===1&&k.m.trunk){hy=k.m.trunk[0];hz=k.m.trunk[1];ax=[1,0,0];an=G.get(34,3)}
    if(ax&&Math.abs(an)>.002){qi.setFromAxisAngle(c.set(...ax),an);b.sub(d.set(hx,hy,hz)).applyQuaternion(qi).add(d);q.multiply(qi)}b.x+=s[0];b.z+=s[1];cx=b.x;cy=b.y;cz=b.z}
  const R=G.split(gr,i);if(!R)return null;if(wh){G.wo|=1<<i;k.W[i].lost=1}else{G.hide(gr);if(gr===4)G.hide(6);if(gr===5)G.hide(7)}
  const p=k.loc(cx,cy,cz,V3()),v=V3().copy(k.v);a.copy(p).sub(k.p);v.add(b.crossVectors(k.w,a));if(o.v)v.add(o.v);const w=V3().copy(k.w).multiplyScalar(.8);if(o.w)w.add(o.w);if(wh){const y=b.set(1,0,0).applyQuaternion(k.q);w.addScaledVector(y,k.W[i].w/k.m.wr*.8)}
  const B=wh?null:partBox(k.type,gr),q0=new THREE.Quaternion().copy(q);if(wh&&i%2)q0.multiply(qi.setFromAxisAngle(c.set(0,1,0),PI));
  const cc=wh?null:V3(...B.c);if(cc){const s=offAt(k,cc.x,cc.z),f=1-(SPR[gr]||0);cc.x+=s[0]*f;cc.z+=s[1]*f}
  const M=wh?k.m.wr*66:[17,14,8,8,29,29,1.3,1.3][gr];
  return new Body({p,q:q0,v,w,m:M,h:wh?hh:hh.map(x=>Math.max(.03,x*.96)),pts:wh?null:shape(gr,hh),whl:wh?1:0,e:wh?.46:.16,mu:wh?.85:gr===2||gr===3?.42:.38,air:gr===0||gr===1?.030:gr>=4&&gr<6?.010:0,k:wh?'wheel':gr===2||gr===3||gr>5&&gr<9?'plastic':'metal',src:o.src||k.drvH||null,ig:k,T:gr>5&&gr<9?40:120,hum:gr<6||wh?1:0,
    draw(o){R.quat.copy(o.q);if(cc)R.pos.copy(cc).applyQuaternion(o.q).negate().add(o.p);else R.pos.copy(o.p);R.dist=hyp(o.p.x-cam.position.x,o.p.y-cam.position.y,o.p.z-cam.position.z)},free(){R.free()}})}
export const rowSync=()=>{for(const o of deb)if(o.zz&&o.draw)o.draw(o)};
export function knockProp(p,o={}){
  const B=propBox(p);if(!B)return null;const s=p.s,h=[(B[3]-B[0])/2*s,(B[4]-B[1])/2*s,(B[5]-B[2])/2*s],cc=V3((B[0]+B[3])/2*s,(B[1]+B[4])/2*s,(B[2]+B[5])/2*s);if(o.cc)cc.set(...o.cc).multiplyScalar(s);if(o.h){h[0]=o.h[0]*s;h[1]=o.h[1]*s;h[2]=o.h[2]*s}
  const q=new THREE.Quaternion().setFromAxisAngle(c.set(0,1,0),p.yaw),pp=V3().copy(cc).applyQuaternion(q).add(a.set(p.x,p.y+(o.up||0),p.z)),M=new THREE.Matrix4(),D=addDyn(p.k,M,p.t),S=V3(s,s,s);
  const bd=new Body({p:pp,q,v:o.v,w:o.w,m:o.m||30,h,pts:o.pts&&o.pts.map(e=>[e[0]*s-cc.x,e[1]*s-cc.y,e[2]*s-cc.z]),whl:o.whl,e:o.e??.22,mu:o.mu??.55,k:o.k||'metal',src:o.src,ig:o.ig,T:o.T||120,hum:o.hum,draw(b_){a.copy(cc).applyQuaternion(b_.q).negate().add(b_.p);M.compose(a,b_.q,S)},free(){dropDyn(D)}});bd.draw(bd);bd.D_=D;bd.pk=p.k;return bd}
export function piece(it,o){const s=o.s||1,C=o.c||[1,1,1],B=new Body({...o,draw:null,free:o.free});B.it=it;B.s_=s;B.C_=C;return B}
const LT={},LC=420;let LN=0;
export function initDebris(){
  const mk=(k,fn)=>{const t=new Kit(0);fn(t);const o=t.out(),ge=new THREE.BufferGeometry();for(const n in o.a)ge.setAttribute(n,new THREE.BufferAttribute(...o.a[n]));ge.setIndex(new THREE.BufferAttribute(o.I,1));const m=add(inst(ge,LC),true);m.visible=false;LT[k]={m,L:[],n:0}};
  const pn=Math.round(.35*15)*16+4,pl=Math.round(.75*15)*16+5,me=Math.round(.42*15)*16+1,gl=Math.round(.1*15)*16+6;
  const shard=(t,P,th,mt_)=>{const n=P.length,T=P.map(([x,z,y=0])=>[x,y+th,z]),B=P.map(([x,z,y=0])=>[x,y-th,z]);for(let i=1;i<n-1;i++){t.quad(T[0],T[i+1],T[i],T[i],'#ffffff',mt_);t.quad(B[0],B[i],B[i+1],B[i+1],'#8a8a8a',mt_)}for(let i=0;i<n;i++){const j=(i+1)%n;t.quad(B[i],T[i],T[j],B[j],'#b0b0b0',mt_)}};
  mk('pnl',t=>shard(t,[[-1,-.5,.10],[-.2,-.72,-.05],[.8,-.5,.12],[1,.1,-.06],[.3,.62,.08],[-.7,.55,-.04]],.03,pn));
  mk('pls',t=>shard(t,[[-1,-.2,.05],[-.3,-.42],[1,-.3,.16],[.72,.2,.05],[-.1,.36,-.06],[-.84,.25]],.05,pl));
  mk('mtl',t=>{t.tube([[-1,0,0],[-.35,.14,.1],[.3,-.04,-.08],[1,.12,.12]],[.09,.12,.12,.07],'#c8ccd0',me,5);t.box([.3,.05,0],[.16,.10,.14],'#9aa0a4',me)});
  mk('gls',t=>{for(let i=0;i<13;i++){const r=.95*Math.sqrt((i+.5)/13),q=i*2.4;t.box([Math.cos(q)*r,.05,Math.sin(q)*r],[.075,.05,.06],'#cfe6e2',gl,{r:i*1.3})}});
  mk('con',t=>shard(t,[[-1,-.6,.1],[.1,-.95,-.1],[1,-.3,.14],[.8,.62,-.12],[-.2,.9,.12],[-.9,.4,-.08]],.42,Math.round(.95*15)*16+5));
  mk('wod',t=>{t.box([0,0,0],[1,.055,.13],'#ffffff',Math.round(.85*15)*16+5);t.box([.96,.02,.05],[.13,.03,.05],'#e8d0a8',Math.round(.9*15)*16+5,{r:.2})});
  mk('brk',t=>t.box([0,0,0],[1,.5,.48],'#ffffff',Math.round(.95*15)*16+5));
  mkItem('bag_',t=>{const m=Math.round(.9*15)*16;t.lathe([[0,-.55],[.45,-.5],[.82,-.28],[1,0],[.82,.28],[.45,.5],[0,.55]],[0,0,0],'#e9e7df',m,20,{sm:1});for(const s of[-1,1])t.lathe([[.38,s*.53],[.42,s*.545],[.46,s*.51]],[0,0,0],'#b8b6ae',m,20)});
  on('items',()=>{for(const o of deb)if(o.it){sc.setScalar(o.s_);drawItem(o.it,mt.compose(o.p,o.q,sc),o.D||9,o.C_[0],o.C_[1],o.C_[2])}})}
export function lit(k,x,y,z,o={}){const T=LT[k];if(!T||Q.fx<.3&&chance(.5))return;if(T.L.length>=LC-2){T.L.splice(0,40);T.all=1}T.L.push({x,y,z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,q:new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(6.3),rnd(6.3),rnd(6.3))),ax:V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),w:rnd(6,22),s:o.s||.06,r:o.r??1,G:o.g??1,b:o.b??1,t:0,z_:0,mv:1,e:o.e??.32,T:o.T||140,fl:o.fl??1});LN++}
const lp=V3(),ls=V3(),yq=new THREE.Quaternion();
function litter(dt){const X=cam.position.x,Z=cam.position.z;for(const k in LT){const T=LT[k],L=T.L;let ch=T.all||0;T.all=0;for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t>p.T&&hyp(p.x-X,p.z-Z)>22||hyp(p.x-X,p.z-Z)>150){L.splice(i,1);ch=1;continue}if(!p.mv)continue;ch=1;p.vy-=10*dt;const f=Math.exp(-dt*.5);p.vx*=f;p.vz*=f;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.q.premultiply(qa.setFromAxisAngle(p.ax,p.w*dt));const gy=ground(p.x,p.z,p.y+.4,.3)+p.s*.08;if(p.y<gy){p.y=gy;const v=-p.vy;if(v>1.1){p.vy=v*p.e;p.vx*=.66;p.vz*=.66;p.w*=.7;if(v>2.4&&chance(.25))emit('tink',{x:p.x,y:p.y,z:p.z,k,v})}else{p.vy=0;const s=Math.exp(-dt*7);p.vx*=s;p.vz*=s;p.w*=s;if(p.fl){lp.set(0,1,0).applyQuaternion(p.q);yq.setFromUnitVectors(lp,a.set(0,lp.y>=0?1:-1,0));yq.multiply(p.q);p.q.slerp(yq,1-Math.exp(-dt*16))}if(hyp(p.vx,p.vz)<.12&&(p.z_+=dt)>.3){p.mv=0}}}
      else if(p.vx*p.vx+p.vz*p.vz>4&&(p.wk=!p.wk)){P2.x=p.x;P2.z=p.z;if(pushOut(P2,.05,p.y-.03,p.y+.06,false)){p.vx*=-.3;p.vz*=-.3;p.x=P2.x;p.z=P2.z}}}
    if(ch){const m=T.m,n=Math.min(L.length,LC);for(let i=0;i<n;i++){const p=L[i];putI(m,i,mt.compose(lp.set(p.x,p.y,p.z),p.q,ls.setScalar(p.s)),p.r,p.G,p.b,1)}m.geometry.instanceCount=n;m.visible=n>0;m.userData.ib._updateRange.offset=0;m.userData.ib._updateRange.count=n*16;m.userData.ib.needsUpdate=true}}}
export function sweep(x,z,r,vx,vz){for(const k in LT)for(const p of LT[k].L){const dx=p.x-x,dz=p.z-z;if(dx*dx+dz*dz<r*r){p.mv=1;p.z_=0;p.vx+=vx*rnd(.3,.9);p.vz+=vz*rnd(.3,.9);p.vy+=rnd(.6,2.4);p.w=rnd(6,18)}}}
export function clearDebris(){for(const o of deb.slice())o.free();for(const k in LT){LT[k].L.length=0;LT[k].all=1}}
export const counts=()=>[deb.length,...Object.keys(LT).map(k=>LT[k].L.length)];
void G0;void part;void glass;void pick;
