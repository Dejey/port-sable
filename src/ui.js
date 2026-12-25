import {g} from './g.js';
import {lock,S,inp} from './input.js';
import {A,setLevel,setScale,save,info} from './auto.js';
const CSS=`#ui{position:fixed;inset:0;font-family:Bahnschrift,"DIN Alternate","Barlow Condensed","Arial Narrow",Arial,sans-serif;font-stretch:condensed;color:#efe9dc;pointer-events:none;user-select:none;z-index:20}
#ui *{box-sizing:border-box}
#mn{position:absolute;inset:0;display:none;pointer-events:auto;background:linear-gradient(90deg,rgba(12,18,27,.93) 0,rgba(12,18,27,.86) 420px,rgba(12,18,27,.25) 760px,rgba(12,18,27,.12));overflow:hidden auto;scrollbar-width:none}#mn::-webkit-scrollbar{display:none}
#mn.on{display:block}#mn .in{width:min(440px,92vw);padding:clamp(22px,6vh,64px) 0 28px clamp(20px,4.5vw,64px)}
#mn h1{margin:0;font-size:clamp(44px,8.5vh,76px);line-height:.88;font-weight:700;letter-spacing:.01em;font-stretch:condensed}#mn h1 b{display:block;color:#ff7a2f}
#mn .tag{margin:12px 0 26px;font-size:17px;color:#b9b8b0}
#mn .go{display:block;width:100%;text-align:left;border:0;background:#ff7a2f;color:#14181f;font:inherit;font-weight:700;font-size:23px;padding:13px 18px;cursor:pointer;margin-bottom:24px}#mn .go:hover,#mn .go:focus-visible{background:#ff9450;outline:0}
#mn .rw{display:flex;align-items:center;justify-content:space-between;height:42px;border-top:1px solid rgba(239,233,220,.14);font-size:18px}#mn .rw:last-of-type{border-bottom:1px solid rgba(239,233,220,.14)}
#mn .rw span{color:#cfccc2}#mn .st{display:flex;align-items:center}#mn .st button{width:38px;height:38px;border:0;background:none;color:#ff7a2f;font:inherit;font-size:24px;line-height:1;cursor:pointer}#mn .st button:hover,#mn .st button:focus-visible{background:rgba(255,122,47,.18);outline:0}#mn .st i{font-style:normal;min-width:104px;text-align:center;font-weight:600;font-variant-numeric:tabular-nums}
#mn .nt{font-size:15px;line-height:1.4;color:#a5a59f;margin:10px 0 24px;min-height:42px}
#mn .ky{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:5px 14px;font-size:15px;color:#cfccc2;width:min(520px,92vw)}#mn .ky b{color:#efe9dc;font-weight:600}
#fps{position:absolute;right:12px;top:10px;font-size:14px;color:#efe9dc;text-shadow:0 1px 2px #000,0 0 3px #000;font-variant-numeric:tabular-nums;white-space:pre}`;
const E=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;p&&p.appendChild(e);return e};
let root,mn,fps,rows=[],go,tag,nt,started=false,ftk=0;export const ui={get open(){return mn&&mn.classList.contains('on')},root:null,mv:0};
const SC=['auto',1,.9,.8,.72,.65,.58,.52,.46,.41,.36],LV=['auto','low','medium','high','ultra'],FP=[30,45,60,90,120,144];
const step=(L,v,d)=>L[(Math.max(0,L.indexOf(v))+d+L.length)%L.length],cap=s=>s[0].toUpperCase()+s.slice(1);
const OPT=[
  ['Graphics',()=>A.lvl==='auto'?'Auto, '+A.cur:cap(A.lvl),d=>setLevel(step(LV,A.lvl,d)),'Auto picks the best look your graphics chip can handle.'],
  ['Render resolution',()=>A.scale==='auto'?'Auto, '+Math.round(A.sc*100)+'%':Math.round(A.scale*100)+'%',d=>setScale(step(SC,A.scale,d)),'The 3D world is drawn smaller, then sharpened up to fill the screen. Lower is faster and softer. Text stays crisp.'],
  ['Frame rate goal',()=>A.fps+' fps',d=>{A.fps=step(FP,A.fps,d);save()},'Auto resolution moves up and down to hold this.'],
  ['Show frame rate',()=>A.show?'On':'Off',()=>{A.show=A.show?0:1;save()},'Frame rate, graphics time and the resolution being drawn.'],
  ['Mouse speed',()=>S.sens.toFixed(1),d=>{S.sens=Math.min(3,Math.max(.2,Math.round((S.sens+d*.1)*10)/10));svS()},'How fast the camera turns.'],
  ['Invert look',()=>S.inv?'On':'Off',()=>{S.inv=S.inv?0:1;svS()},'Flips looking up and down.']];
const svS=()=>{try{localStorage.setItem('portsable.input',JSON.stringify({sens:S.sens,inv:S.inv}))}catch(e){}};
const KY=[['W A S D','Move'],['Shift','Sprint'],['Space','Jump, vault, climb'],['C','Crouch'],['F','Get in or out of a car'],['Right mouse','Aim'],['Left mouse','Punch or shoot'],['Wheel, 1 to 8','Change weapon'],['R','Reload'],['M','Map'],['V','Camera'],['Esc','This menu']];
const paint=()=>rows.forEach(r=>r.v.textContent=r.o[1]());
export function initUI(){
  try{Object.assign(S,JSON.parse(localStorage.getItem('portsable.input')||'{}'))}catch(e){}
  for(const e of['mousemove','mousedown','keydown'])addEventListener(e,()=>{ui.mv=performance.now()});ui.mv=performance.now()+4000;
  E('style',null,document.head,CSS);root=ui.root=E('div',null,document.body);root.id='ui';fps=E('div',null,root);fps.id='fps';mn=E('div',null,root);mn.id='mn';const n=E('div','in',mn),h=E('h1',null,n,'PORT');E('b',null,h,'SABLE');tag=E('p','tag',n,'Everybody owes somebody.');
  go=E('button','go',n,'Play');go.onclick=()=>resume();
  for(const o of OPT){const r=E('div','rw',n);E('span',null,r,o[0]);const s=E('div','st',r),a=E('button',null,s,'\u2039'),v=E('i',null,s),b=E('button',null,s,'\u203a');a.setAttribute('aria-label',o[0]+' down');b.setAttribute('aria-label',o[0]+' up');a.onclick=()=>{o[2](-1);paint()};b.onclick=()=>{o[2](1);paint()};r.onmouseenter=()=>{nt.textContent=o[3]};rows.push({v,o})}
  nt=E('p','nt',n,'Hover a setting to see what it does.');const k=E('div','ky',n);for(const[a,b]of KY){E('b',null,k,a);E('span',null,k,b)}paint()}
export function openMenu(){if(!mn||ui.open)return;go.textContent=started?'Resume':'Play';mn.classList.add('on');g.pause=1;inp.ui=1;ui.mv=performance.now();paint()}
export function resume(){started=true;inp.ui=0;lock();closeMenu()}
export function closeMenu(){mn.classList.remove('on');g.pause=0;inp.ui=0}
export function onLock(o){if(o){started=true;closeMenu()}else if(!g.map)openMenu()}
export function tickUI(now){if(now-ftk<400)return;ftk=now;fps.textContent=A.show?info():'';if(ui.open)paint()}
