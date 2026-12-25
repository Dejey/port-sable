export const LD={b:0,tot:5.05e7,on:null};
async function raw(f){let r;for(let i=0;;i++){try{r=await fetch(f);if(r.ok)break;throw new Error(r.status+' '+f)}catch(e){if(i>2)throw new Error('Could not download '+f+'. Check the connection and reload the page.');await new Promise(q=>setTimeout(q,500*(i+1)))}}
  if(!r.body||!LD.on){const b=await r.arrayBuffer();LD.b+=b.byteLength;return[b]}
  const L=[],rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;L.push(value);LD.b+=value.byteLength;LD.on(LD.b)}return L}
export const J=async f=>JSON.parse(await new Blob(await raw(f)).text());
export const F=async f=>new Blob(await raw(f));
export async function A(f){const b=await new Blob(await raw(f)).arrayBuffer(),h=new Uint8Array(b,0,2);if(h[0]!==0x1f||h[1]!==0x8b)return b;return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
