import {Q,R,setQ,osize,size} from './gfx.js';
export const LV={low:{msaa:0,sh:1024,taps:4,ao:1,ssr:0,bloom:1,mblur:0,env:8,dist:.55,px:1.4e6},medium:{msaa:0,sh:1536,taps:5,ao:1,ssr:1,bloom:1,mblur:1,env:4,dist:.75,px:2.2e6},high:{msaa:0,sh:2048,taps:8,ao:1,ssr:1,bloom:1,mblur:1,env:2,dist:1,px:3.7e6},ultra:{msaa:0,sh:3072,taps:8,ao:2,ssr:1,bloom:1,mblur:1,env:1,dist:1.4,px:8.3e6}};
const FX=.55,LN=['low','medium','high','ultra'],ST=[1,.9,.8,.72,.65,.58,.52,.46,.41,.36];
export const A={lvl:'auto',scale:'auto',fps:60,show:0,cur:'medium',gpu:0,cpu:0,hz:0,sc:.72,name:''};
let dry=0,ext=null,gl=null,qs=[],free=[],act=null,acc=[],ft=[],hold=0,up=0,bad=0,tl=0,min=.36,flip=0,warm=0,stk=0;
const key='portsable.gfx';
const put=(l,s)=>{A.cur=l;A.sc=s;setQ({...LV[l],scale:s},innerWidth,innerHeight);acc.length=0;ft.length=0;warm=8};
export function initAuto(){
  gl=R.getContext();ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');const e=gl.getExtension('WEBGL_debug_renderer_info'),n=e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'';A.name=n;
  try{Object.assign(A,JSON.parse(localStorage.getItem(key)||'{}'))}catch(x){}
  const weak=/Intel|Iris|UHD|Mali|Adreno|PowerVR|SwiftShader|Basic Render|llvmpipe/i.test(n)&&!/Arc/i.test(n),good=/NVIDIA|GeForce|RTX|GTX|Quadro|Radeon (RX|Pro)|Apple M/i.test(n);
  A.guess=weak?'low':good?'high':'medium';const px=innerWidth*innerHeight*Math.min(devicePixelRatio||1,1.5)**2/1e6;
  const l=A.lvl==='auto'?A.guess:A.lvl;let s=A.scale==='auto'?(weak?Math.sqrt(.62/px):good?Math.sqrt(2.4/px):Math.sqrt(1.1/px)):A.scale;if(A.scale==='auto')s=snap(s);put(l,s)}
const snap=s=>{for(const x of ST)if(x<=s+.001)return x;return ST[ST.length-1]};
export const save=()=>{try{localStorage.setItem(key,JSON.stringify({lvl:A.lvl,scale:A.scale,fps:A.fps,show:A.show}))}catch(e){}};
export function setLevel(l){A.lvl=l;flip=0;put(l==='auto'?A.guess:l,A.scale==='auto'?snap(l==='auto'?A.sc:Math.min(1,A.sc)):A.scale);save()}
export function setScale(s){A.scale=s;flip=0;put(A.cur,s==='auto'?snap(A.sc):s);save()}
export function begin(){if(!ext||act)return;if(qs.length>4){if(++stk>40){for(const q of qs)gl.deleteQuery(q);qs.length=0;stk=0}return}act=free.pop()||gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,act)}
export function end(){if(!act)return;gl.endQuery(ext.TIME_ELAPSED_EXT);qs.push(act);act=null;if(stk>40)return;while(qs.length&&gl.getQueryParameter(qs[0],gl.QUERY_RESULT_AVAILABLE)){stk=0;const q=qs.shift(),t=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;free.push(q);if(!gl.getParameter(ext.GPU_DISJOINT_EXT)&&t>.05&&t<400){if(warm>0)warm--;else acc.push(t)}}}
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]||0};
export function tickAuto(now,cpu,iv){
  A.cpu=A.cpu*.95+cpu*.05;if(iv>700&&!(acc.length&&med(acc)>300)){ft.length=0;acc.length=0;dry=0;tl=now+900;hold=Math.max(hold,now+1500);return}ft.push(iv);if(ft.length>90)ft.shift();if(now-tl<700)return;tl=now;const f=med(ft);A.hz=f?1000/f:0;let g=acc.length>5?med(acc):0;if(!g&&(!ext||++dry>3))g=Math.max(1,f>1080/A.fps?f*.95:f*.6);if(!g)return;if(acc.length>5)dry=0;A.gpu=g;acc.length=0;
  if(A.scale!=='auto'&&A.lvl!=='auto')return;const B=1000/A.fps*.88;
  if(now<hold)return;
  if(g>B*1.04){bad++;if(bad<2&&g<B*1.6)return;bad=0;up=0;const k=Math.sqrt(Math.max(.12,(B*.94-g*FX)/(g*(1-FX))));let s=A.scale==='auto'?snap(Math.max(min,A.sc*Math.min(.97,k))):A.scale;
    if(A.scale==='auto'&&s<A.sc-.001){put(A.cur,s);hold=now+1200;flip++;return}
    if(A.lvl==='auto'){const i=LN.indexOf(A.cur);if(i>0){put(LN[i-1],A.sc);hold=now+1500;return}}}
  else{bad=0;if(g<B*.70){up++;const need=5+flip*4;if(up<need)return;up=0;const i=ST.indexOf(A.sc);if(A.scale==='auto'&&i>0&&g*(FX+(1-FX)*(ST[i-1]/A.sc)**2)<B*.95){put(A.cur,ST[i-1]);hold=now+2500}
      else if(A.lvl==='auto'&&A.sc>.88&&g<B*.45){const j=LN.indexOf(A.cur);if(j<2){put(LN[j+1],A.scale==='auto'?.8:A.scale);hold=now+3000}}}else up=0}}
export const info=()=>{const[a,b]=size(),[c,d]=osize();return`${Math.round(A.hz)} fps   gpu ${A.gpu.toFixed(1)} ms   cpu ${A.cpu.toFixed(1)} ms   ${a}x${b} > ${c}x${d}   ${A.cur}`};void Q;
