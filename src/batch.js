import * as THREE from 'three';
import {add,V3} from './gfx.js';
const TH=[2.4,1.5,1,.65,.42,.27,.17,.1,.055,0],NT=TH.length,CELL=44;
export const batches=[];
const GR=new Map();
export function put(o,m,cast,env,k){let e=GR.get(k);if(!e)GR.set(k,e={m,cast,env,k,L:[]});e.L.push(o)}
export function putG(o,L,mats){let e=GR.get('gnd');if(!e)GR.set('gnd',e={mats,k:'gnd',L:[]});e.L.push({o,L})}
function verts(L){
  let nv=0;for(const o of L)nv+=o.a.position[0].length/3;const A={},F=L[0].a;
  for(const n in F){const[a,s,z]=F[n];A[n]=[new a.constructor(nv*s),s,z]}
  const base=[];let v=0;for(const o of L){base.push(v);for(const n in F)A[n][0].set(o.a[n][0],v*F[n][1]);v+=o.a.position[0].length/3}
  const T={};for(const n in A)T[n]=new THREE.BufferAttribute(...A[n]);if(T.normal&&T.normal.itemSize===4)T.aN=T.normal;return{T,base,nv}}
function comps(P,I){
  const nv=P.length/3,nt=I.length/3,hs=1<<Math.ceil(Math.log2(nv*2)),H=new Int32Array(hs).fill(-1),W=new Int32Array(nv),X=new Int32Array(nv*3);
  for(let i=0;i<nv*3;i++)X[i]=Math.round(P[i]*400);
  for(let i=0;i<nv;i++){const a=X[i*3],b=X[i*3+1],c=X[i*3+2];let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))&(hs-1);for(;;){const j=H[h];if(j<0){H[h]=i;W[i]=i;break}if(X[j*3]===a&&X[j*3+1]===b&&X[j*3+2]===c){W[i]=j;break}h=(h+1)&(hs-1)}}
  const U=new Int32Array(nv);for(let i=0;i<nv;i++)U[i]=i;const fi=i=>{while(U[i]!==i){U[i]=U[U[i]];i=U[i]}return i};
  for(let t=0;t<nt;t++){const a=fi(W[I[t*3]]),b=fi(W[I[t*3+1]]);if(a!==b)U[b]=a;const c=fi(W[I[t*3+2]]);const d=fi(a);if(c!==d)U[c]=d}
  const id=new Int32Array(nv).fill(-1),tc=new Int32Array(nt);let n=0;for(let t=0;t<nt;t++){const r=fi(W[I[t*3]]);if(id[r]<0)id[r]=n++;tc[t]=id[r]}
  const B=new Float32Array(n*6);for(let i=0;i<n;i++){B[i*6]=B[i*6+1]=B[i*6+2]=1e9;B[i*6+3]=B[i*6+4]=B[i*6+5]=-1e9}
  for(let t=0;t<nt;t++){const o=tc[t]*6;for(let k=0;k<3;k++){const v=I[t*3+k]*3;for(let a=0;a<3;a++){const p=P[v+a];if(p<B[o+a])B[o+a]=p;if(p>B[o+3+a])B[o+3+a]=p}}}
  const A=new Float32Array(n);for(let t=0;t<nt;t++){const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];A[tc[t]]+=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2}
  return{n,tc,B,A}}
function lodRanges(P,I){
  const{n,tc,B,A}=comps(P,I),nt=I.length/3,sz=new Float32Array(n),key=new Int32Array(n),cnt=new Int32Array(n);for(let t=0;t<nt;t++)cnt[tc[t]]++;
  for(let i=0;i<n;i++){const o=i*6,e=[B[o+3]-B[o],B[o+4]-B[o+1],B[o+5]-B[o+2]].sort((a,b)=>b-a);sz[i]=Math.min(e[1],A[i]/2.4/Math.max(e[0],.01));key[i]=Math.floor((B[o]+B[o+3])/2/CELL+512)*1024+Math.floor((B[o+2]+B[o+5])/2/CELL+512)}
  const ord=Array.from({length:n},(_,i)=>i).sort((a,b)=>key[a]-key[b]||sz[b]-sz[a]),at=new Int32Array(n);let p=0;const R=[];let r=null;
  for(const c of ord){if(!r||r.key!==key[c]){r={key:key[c],s:p,n:new Int32Array(NT),b:[1e9,1e9,1e9,-1e9,-1e9,-1e9]};R.push(r)}at[c]=p;p+=cnt[c]*3;for(let k=0;k<NT;k++)if(sz[c]>=TH[k])r.n[k]=p-r.s;for(let a=0;a<3;a++){r.b[a]=Math.min(r.b[a],B[c*6+a]);r.b[a+3]=Math.max(r.b[a+3],B[c*6+3+a])}}
  for(const q of R)for(let k=1;k<NT;k++)q.n[k]=Math.max(q.n[k],q.n[k-1]);
  const O=new Uint32Array(I.length);for(let t=0;t<nt;t++){const c=tc[t],q=at[c];O[q]=I[t*3];O[q+1]=I[t*3+1];O[q+2]=I[t*3+2];at[c]=q+3}
  return{I:O,R}}
function mk(T,I,R,m,cast,env,k,lod){
  const g=new THREE.BufferGeometry();for(const n in T)g.setAttribute(n,T[n]);g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(V3(),3000);
  const n=R.length,e=new THREE.Mesh(g,m);e.frustumCulled=false;e.matrixAutoUpdate=false;e.isBatchedMesh=true;e._multiDrawStarts=new Int32Array(n);e._multiDrawCounts=new Int32Array(n);e._multiDrawCount=0;e.userData.k=k;e.renderOrder={wall:-6,tile:-5,det:-4,rail:-3,ter:0}[k]??-1;if(env)e.layers.enable(2);
  const BB=new Float32Array(n*6),S=new Int32Array(n),N=new Int32Array(n*(lod?NT:1));R.forEach((r,i)=>{BB.set(r.b,i*6);S[i]=r.s*4;if(lod)N.set(r.n,i*NT);else N[i]=r.n});
  add(e,cast);const b={e,n,BB,S,N,lod,k,far:1e9,D:new Float32Array(n),L:[]};batches.push(b);return b}
export function build(){
  for(const g of GR.values()){
    if(g.k==='gnd'){const{T,base}=verts(g.L.map(q=>q.o));for(let n=0;n<4;n++){const R=[];let c=0;g.L.forEach(q=>c+=q.L[n].length);if(!c)continue;const I=new Uint32Array(c);c=0;g.L.forEach((q,i)=>{const l=q.L[n];if(!l.length)return;const s=c,P=q.o.a.position[0],b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const v of l){I[c++]=v+base[i];for(let a=0;a<3;a++){const p=P[v*3+a];if(p<b[a])b[a]=p;if(p>b[a+3])b[a+3]=p}}R.push({s,n:l.length,b})});mk(T,I,R,g.mats[n],false,true,'g'+n,false)}continue}
    const{T,base}=verts(g.L);let c=0;for(const o of g.L)c+=o.I.length;const I=new Uint32Array(c);c=0;const R=[];g.L.forEach((o,i)=>{const s=c,b=base[i];for(let q=0;q<o.I.length;q++)I[c++]=o.I[q]+b;R.push({s,n:o.I.length,b:o.bx})});
    if(g.k==='det'||g.k==='rail'){const l=lodRanges(T.position.array,I);mk(T,l.I,l.R,g.m,g.cast,g.env,g.k,true)}else{const b=mk(T,I,R,g.m,g.cast,g.env,g.k,false);if(g.k==='sign')b.far=420}}
  GR.clear()}
const pm=new THREE.Matrix4(),PL=new Float32Array(24);
function planes(c){const m=pm.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).elements;for(let i=0;i<3;i++)for(let s=0;s<2;s++){const o=(i*2+s)*4,k=s?-1:1;for(let a=0;a<4;a++)PL[o+a]=m[a*4+3]+k*m[a*4+i]}}
export function cull(c,o){
  const cm=c.matrixWorld.elements,x=cm[12],y=cm[13],z=cm[14],bit=o.layer,ort=o.size!==undefined;planes(c);let st=0;
  for(const b of batches){const e=b.e;if(!(e.layers.mask&1<<bit)){continue}const BB=b.BB,D=b.D,L=b.L;let n=0;const far=b.far*(o.dist||1),f2=far*far;
    for(let i=0;i<b.n;i++){const q=i*6,x0=BB[q],y0=BB[q+1],z0=BB[q+2],x1=BB[q+3],y1=BB[q+4],z1=BB[q+5];let ok=true;
      for(let p=0;p<24;p+=4){const A=PL[p],B=PL[p+1],C=PL[p+2];if(A*(A>0?x1:x0)+B*(B>0?y1:y0)+C*(C>0?z1:z0)+PL[p+3]<0){ok=false;break}}if(!ok)continue;
      const dx=x<x0?x0-x:x>x1?x-x1:0,dy=y<y0?y0-y:y>y1?y-y1:0,dz=z<z0?z0-z:z>z1?z-z1:0,d2=dx*dx+dy*dy+dz*dz;if(!ort&&d2>f2)continue;D[i]=d2;L[n++]=i}
    L.length=n;if(!ort&&n>1)L.sort((a,b_)=>D[a]-D[b_]);const S=e._multiDrawStarts,N=e._multiDrawCounts;let m=0;
    for(let j=0;j<n;j++){const i=L[j];let k=b.N[i];if(b.lod){const s=ort?o.size:Math.sqrt(D[i])*o.px;let t=0;while(TH[t]>s)t++;k=b.N[i*NT+t]}if(!k)continue;S[m]=b.S[i];N[m++]=k;st+=k}
    e._multiDrawCount=m;e.visible=m>0}
  return st/3}
export const showAll=()=>{for(const b of batches)b.e.visible=true};
