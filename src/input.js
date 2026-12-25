import {cl} from './g.js';
export const K={},M={dx:0,dy:0,l:0,r:0,w:0,lp:0,rp:0,mp:0,on:false},pad={on:false,lx:0,ly:0,rx:0,ry:0,lt:0,rt:0,b:[],p:[]};
const P=new Set();export const S={sens:1,inv:0,lock:true};let el=null;export const inp={ui:0,used:0};
export const hit=c=>P.has(c);export const eat=c=>P.delete(c);
export const down=c=>!!K[c];
export function initInput(cv,onLock){el=cv;const bad=e=>/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'');
  addEventListener('keydown',e=>{if(bad(e))return;if(['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','AltLeft','F1'].includes(e.code)||e.ctrlKey&&!['KeyR','KeyC'].includes(e.code)&&M.on)e.preventDefault();if(!K[e.code])P.add(e.code);K[e.code]=1;inp.used=0});
  addEventListener('keyup',e=>{K[e.code]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0;M.l=M.r=0});
  cv.addEventListener('mousedown',e=>{if(!M.on&&!inp.ui){lock();return}if(e.button===0){M.l=1;M.lp=1}if(e.button===2){M.r=1;M.rp=1}if(e.button===1){M.mp=1;e.preventDefault()}});
  addEventListener('mouseup',e=>{if(e.button===0)M.l=0;if(e.button===2)M.r=0});cv.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('mousemove',e=>{if(!M.on)return;const x=e.movementX,y=e.movementY;if(Math.abs(x)>420||Math.abs(y)>420)return;M.dx+=x;M.dy+=y;inp.used=0});addEventListener('wheel',e=>{if(M.on)M.w+=Math.sign(e.deltaY)},{passive:true});
  document.addEventListener('pointerlockchange',()=>{const o=document.pointerLockElement===cv;M.on=o;if(!o){M.l=M.r=0}onLock&&onLock(o)})}
export function lock(){if(!el||document.pointerLockElement===el)return;try{const p=el.requestPointerLock({unadjustedMovement:false});p&&p.catch&&p.catch(()=>{})}catch(e){try{el.requestPointerLock()}catch(e){}}}
export const unlock=()=>{if(document.pointerLockElement)document.exitPointerLock()};
const dz=v=>Math.abs(v)<.16?0:(v-Math.sign(v)*.16)/.84;
export function poll(){const G=navigator.getGamepads?navigator.getGamepads():[];let q=null;for(const p of G)if(p&&p.connected&&p.mapping==='standard'){q=p;break}if(!q){pad.on=false;pad.lx=pad.ly=pad.rx=pad.ry=pad.lt=pad.rt=0;return}pad.lx=dz(q.axes[0]);pad.ly=dz(q.axes[1]);pad.rx=dz(q.axes[2]);pad.ry=dz(q.axes[3]);pad.lt=q.buttons[6].value;pad.rt=q.buttons[7].value;for(let i=0;i<17;i++){const d=q.buttons[i]?.pressed?1:0;pad.p[i]=d&&!pad.b[i]?1:0;pad.b[i]=d;if(d)inp.used=1}if(Math.abs(pad.lx)+Math.abs(pad.ly)+Math.abs(pad.rx)+Math.abs(pad.ry)>.2)inp.used=1;pad.on=true}
export function endFrame(){P.clear();M.dx=M.dy=M.w=M.lp=M.rp=M.mp=0}
export const mv=()=>({x:cl((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+pad.lx,-1,1),y:cl((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-pad.ly,-1,1)});
export const B={jump:()=>hit('Space')||pad.p[0],jumpH:()=>down('Space')||pad.b[0],sprint:()=>down('ShiftLeft')||down('ShiftRight')||pad.b[10]||(pad.on&&pad.b[0]&&0),car:()=>hit('KeyF')||pad.p[3],use:()=>hit('KeyE')||pad.p[1],useH:()=>down('KeyE')||pad.b[1],reload:()=>hit('KeyR')||pad.p[2],crouch:()=>hit('KeyC')||hit('ControlLeft')||pad.p[11],fire:()=>M.l||pad.rt>.4,fireP:()=>M.lp||(pad.rt>.4&&!pad.rtp),aim:()=>M.r||pad.lt>.4,horn:()=>down('KeyH')||pad.b[10],hb:()=>down('Space')||pad.b[5]||pad.b[0],wheel:()=>down('Tab')||pad.b[4],map:()=>hit('KeyM')||pad.p[8],phone:()=>hit('KeyT')||pad.p[12],cam:()=>hit('KeyV')||pad.p[13],lights:()=>hit('KeyL')||pad.p[15],radio:()=>hit('KeyQ')||pad.p[14],back:()=>down('KeyB')||pad.b[11],walk:()=>down('AltLeft')};
