import {V3} from './gfx.js';
export const g={t:0,dt:0,play:false,pl:null,cars:[],peds:[],cops:[],slow:1,diff:1,noise:[],rain:0};
const ev={};export const on=(n,f)=>{(ev[n]=ev[n]||[]).push(f);return()=>{const i=ev[n].indexOf(f);if(i>=0)ev[n].splice(i,1)}};export const emit=(n,a)=>{const L=ev[n];if(L)for(const f of L.slice())f(a)};
export const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smo=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot,PI=Math.PI,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],wrap=a=>{a=(a+PI)%(2*PI);if(a<0)a+=2*PI;return a-PI},turn=(a,b,m)=>{const d=wrap(b-a);return a+cl(d,-m,m)},damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),dampA=(a,b,k,dt)=>a+wrap(b-a)*(1-Math.exp(-k*dt));
export const d2=(a,b)=>{const x=a.x-b.x,z=a.z-b.z;return x*x+z*z},dist=(a,b)=>Math.sqrt(d2(a,b));
export const chance=p=>Math.random()<p;export const hash=n=>{n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);return((n^n>>>15)>>>0)/4294967296};
const tm=[];export const after=(s,f,tag)=>{const o={t:g.t+s,f,tag};tm.push(o);return o},clearTag=t=>{for(let i=tm.length-1;i>=0;i--)if(tm[i].tag===t)tm.splice(i,1)};export const runTimers=()=>{for(let i=tm.length-1;i>=0;i--)if(tm[i].t<=g.t){const o=tm.splice(i,1)[0];o.f()}};
export const UP=V3(0,1,0);
export const HOOK={};
