import {C,propsNear} from './world.js';
import {at} from './layout.js';
import {mE,mS,sigFor,distAt,from,nearRoad} from './traffic.js';
import {g,cl,lerp,hyp,rnd,chance} from './g.js';
export const NV={hs:[],seats:[],zones:[]};
const CW=2.02;
export const sp=(h,s,l,o={})=>{at(h,s,o);o.x-=o.dz*l;o.z+=o.dx*l;return o};
export const loc=(h,s,x,z,o={})=>{for(let i=0;i<2;i++){at(h,s,o);s=cl(s+(x-o.x)*o.dx+(z-o.z)*o.dz,0,h.e.L)}at(h,s,o);o.s=s;o.l=-(x-o.x)*o.dz+(z-o.z)*o.dx;return o};
export function initNav(){
  const L=C.L,o={};NV.hs.length=0;for(const f of L.faces)for(const h of f.h){h.nx.pv=h;h.fc=f}
  for(const f of L.faces)for(const h of f.h){if(!(h.sw>0))continue;const e=h.e,hw=e.C.hw;at(h,e.L/2,o);h.mx=o.x;h.mz=o.z;h.ds=f.outer?distAt(o.x,o.z):f.dist||distAt(o.x,o.z);
    h.l0=hw+(h.sw<3?1.12:h.ds==='resi'?2.02:e.c==='av'||e.c==='bl'?2.25:1.72);h.l1=hw+h.sw-(h.sw>=8?2.3:.52);if(h.l1<h.l0+.25)h.l1=h.l0+.25;h.s0=h.t0+.6;h.s1=e.L-h.t1-.6;h.ob=[];if(h.s1-h.s0<4)continue;
    const seen=new Set();for(let s=h.s0;s<h.s1;s+=4.5){sp(h,s,hw+h.sw/2,o);const x=o.x,z=o.z;propsNear(x,z,h.sw/2+3,p=>{if(seen.has(p)||!(p.r>0))return;seen.add(p);const q=loc(h,s,p.x,p.z,{});if(q.l>hw+.1&&q.l<hw+h.sw+.3)h.ob.push({s:q.s,l:q.l,r:p.k==='table'?.82:p.r,p})})}
    h.ob.sort((a,b)=>a.s-b.s);NV.hs.push(h)}
  NV.seats.length=0;const add=(p,x,y,z,yw,k,grp,back)=>{const c=Math.cos(p.yaw),s=Math.sin(p.yaw);NV.seats.push({x:p.x+x*c+z*s,y:p.y+y,z:p.z-x*s+z*c,yaw:p.yaw+yw,k,grp,p,used:null,back,fx:0})};
  let G=1;for(const p of C.props){if(p.k==='bench'){for(const x of[-.43,.43])add(p,x,.446,-.10,0,'bench',G,1);G++}else if(p.k==='table'){for(const s of[-1,1])add(p,s*.72-s*.06,.462,.05*s,s>0?-Math.PI/2:Math.PI/2,'table',G,1);G++}else if(p.k==='bus'){for(const x of[-1.15,-.35,.45])add(p,x,.482,-.34,0,'bus',G,0);G++}}
  const S=C.spots,Z=(q,r,n,o={})=>{if(q)NV.zones.push({x:q.x,z:q.z,y:q.y,r,n,...o})};NV.zones.length=0;Z(S.fount,13,7,{cam:1});Z(S.pond,20,6);Z(S.pier,22,8,{rx:70,rz:9,cam:1,out:1});Z(S.marina,16,4);Z(S.hall,10,3);Z(S.hotel,8,3);if(S.wheelp)Z(S.wheelp,10,5)}
const ok=q=>q&&q.sw>0;
function corner(a,r,rev){const c=a.c;if(!c||!c.arc.length)return[];const n=c.arc.length,I=n>4?[0,(n-1)>>2,(n-1)>>1,(n-1)*3>>2,n-1]:[...Array(n).keys()],o=I.map(i=>({x:lerp(c.arc[i][0],c.inn[i][0],r),z:lerp(c.arc[i][1],c.inn[i][1],r)}));return rev?o.reverse():o}
const cross=(X,s,arr,o)=>{const hw=X.e.C.hw,a=sp(X,s,hw+.5+rnd(.9)),m=sp(X,s,0),b=sp(X,s,-(hw+1.05));return[{x:a.x,z:a.z,w:1,arr,mx:m.x,mz:m.z,T:(2*hw+1.6)/1.45,tx:b.x,tz:b.z},{x:b.x,z:b.z,x1:1,...o}]};
export const lat=(h,r=Math.random())=>lerp(h.l0,h.l1,r);
export function route(q,thr){
  const H=q.h,D=q.dir,E=H.e,n=D>0?H.to:from(H),X=D>0?H.nx:H.pv,r=cl((q.lat-E.C.hw)/H.sw,.3,.78),O=[],cw=n.e.length>=3&&n.e.every(h=>h.e.c!=='br'),wp=[];
  const f=q.force;q.force=null;if(ok(X))O.push({k:'a',w:cw?.62:1,h:X});if(cw&&X){if(ok(X.tw)&&ok(X))O.push({k:'b',w:1.25,h:X.tw});if(ok(H.tw))O.push({k:'c',w:q.lc==='c'?.02:.26,h:H.tw})}
  if(!O.length){q.dir=-D;return wp}
  let b=O.find(o=>o.k===f);if(thr){let m=-1e9;for(const o of O){const d=hyp(o.h.mx-thr.x,o.h.mz-thr.z)*(o.k==='c'?.7:1)+rnd(14);if(d>m){m=d;b=o}}}else if(!b){let s=0;for(const o of O)s+=o.w;let k=rnd(s);for(const o of O){k-=o.w;if(k<=0){b=o;break}}b=b||O[0]}
  q.lc=b.k;const j=rnd(-.95,.95),end=(h,s,d,force)=>({end:1,h,s:cl(s,0,h.e.L),d,force});
  if(b.k==='a'){for(const p of corner(D>0?H:X,r,D<0))wp.push(p);const L=wp[wp.length-1],e=D>0?end(X,X.t0+.4,1):end(X,X.e.L-X.t1-.4,-1);if(L)Object.assign(L,e);else{const p=sp(X,e.s,lat(X));wp.push({x:p.x,z:p.z,...e})}return wp}
  if(b.k==='b'){for(const p of corner(D>0?H:X,r,D<0))wp.push(p);if(D>0){const s=mS(X)+CW+j,on=chance(.78);wp.push(...cross(X,s,X.tw,end(X.tw,X.e.L-s,on?1:-1,on?'a':null)))}else{const s=X.e.L-mE(X)-CW+j,on=chance(.78);wp.push(...cross(X,s,X,end(X.tw,X.e.L-s,on?-1:1,on?'a':null)))}return wp}
  if(D>0){const s=E.L-mE(H)-CW+j,on=chance(.6);wp.push(...cross(H,s,H,end(H.tw,E.L-s,on?-1:1,on?'a':null)))}else{const s=mS(H)+CW+j,on=chance(.6);wp.push(...cross(H,s,H.tw,end(H.tw,E.L-s,on?1:-1,on?'a':null)))}return wp}
export function mayGo(w,t,jay){const q=w.arr,n=q.to;let near=false;for(const c of g.cars){if(c.gone||c.sleep)continue;const v=hyp(c.v.x,c.v.z);if(v<1.2)continue;const dx=w.mx-c.p.x,dz=w.mz-c.p.z,d=hyp(dx,dz);if(d>42)continue;if((dx*c.v.x+dz*c.v.z)/(v*d||1)>.8&&d<v*3+5){near=true;break}}
  if(n.sig){if(sigFor(q)===2&&sigFor(q,g.t+w.T*.72)===2)return!near||t>1.2;return jay&&!near&&t>2.5}return!near||t>8}
export function attach(q,x,z,max=45){const r=nearRoad(x,z,max,e=>e.C.sw>0);if(!r)return false;let h=r.h;if(!(h.sw>0))h=h.tw;if(!(h.sw>0)||!h.ob)return false;const o=loc(h,h===r.h?r.hs:h.e.L-r.hs,x,z,{});q.h=h;q.s=o.s;q.dir=chance(.5)?1:-1;q.lat=lat(h);q.dl=0;q.wp=[];return true}
export const nearEnd=q=>{const h=q.h,L=h.e.L;return q.dir>0?q.s>Math.min(h.s1,L-mE(h)-CW-3.6):q.s<Math.max(h.s0,mS(h)+CW+3.6)};
