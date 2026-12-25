let P7,P5,PB,FB,OT,OS=0,VA;
const VS_='#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}';
const HD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D tS;uniform int uL,uE;out uvec4 o;`;
const F7=HD+`
vec3 en(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,c));}
vec4 c[16];int ix[16];const float W[16]=float[16](0.,4.,9.,13.,17.,21.,26.,30.,34.,38.,43.,47.,51.,55.,60.,64.);
ivec4 qz(vec4 e,out int p){ivec4 a=ivec4(clamp(floor(e*.5+.5),0.,127.)),b=ivec4(clamp(floor((e-1.)*.5+.5),0.,127.));vec4 da=vec4(a*2)-e,db=vec4(b*2+1)-e;if(dot(da,da)<dot(db,db)){p=0;return a;}p=1;return b;}
float fit(ivec4 A,int pa,ivec4 B,int pb){vec4 e=vec4(A*2+pa),d=vec4(B*2+pb)-e;float l=dot(d,d),r=0.;for(int i=0;i<16;i++){int k=l>0.?int(clamp(dot(c[i]-e,d)/l*15.+.5,0.,15.)):0;ix[i]=k;vec4 q=e+d*W[k]/64.-c[i];r+=dot(q,q);}return r;}
void main(){ivec2 b=ivec2(gl_FragCoord.xy)*4,m=textureSize(tS,uL)-1;vec4 a=vec4(0.),lo=vec4(999.),hi=vec4(-9.);
 for(int i=0;i<16;i++){vec4 t=texelFetch(tS,min(b+ivec2(i&3,i>>2),m),uL);if(uE>0)t.rgb=en(t.rgb);t*=255.;c[i]=t;a+=t;lo=min(lo,t);hi=max(hi,t);}a/=16.;
 vec4 r0=vec4(0.),r1=r0,r2=r0,r3=r0;for(int i=0;i<16;i++){vec4 d=c[i]-a;r0+=d*d.x;r1+=d*d.y;r2+=d*d.z;r3+=d*d.w;}
 vec4 x=hi-lo+vec4(.01,.013,.009,.001);if(r0.y+r1.z<0.)x.y=-x.y;for(int k=0;k<6;k++){x=vec4(dot(r0,x),dot(r1,x),dot(r2,x),dot(r3,x));float l=max(max(abs(x.x),abs(x.y)),max(abs(x.z),abs(x.w)));x=l>1e-6?x/l:vec4(1.);}x=normalize(x);
 float t0=1e9,t1=-1e9;for(int i=0;i<16;i++){float t=dot(c[i]-a,x);t0=min(t0,t);t1=max(t1,t);}
 vec4 e0=clamp(a+x*t0,0.,255.),e1=clamp(a+x*t1,0.,255.);int p0,p1;ivec4 A=qz(e0,p0),B=qz(e1,p1);float er=fit(A,p0,B,p1);int bx[16];for(int i=0;i<16;i++)bx[i]=ix[i];
 for(int k=0;k<2;k++){float aa=0.,ab=0.,bb=0.;vec4 u=vec4(0.),v=u;for(int i=0;i<16;i++){float w=W[ix[i]]/64.,z=1.-w;aa+=z*z;ab+=z*w;bb+=w*w;u+=c[i]*z;v+=c[i]*w;}float dt=aa*bb-ab*ab;if(abs(dt)<1e-4)break;
  ivec4 A2=qz(clamp((u*bb-v*ab)/dt,0.,255.),p0),B2=qz(clamp((v*aa-u*ab)/dt,0.,255.),p1);int q0=p0,q1=p1;float e=fit(A2,q0,B2,q1);if(e<er){er=e;A=A2*2+q0;B=B2*2+q1;p0=A.x&1;p1=B.x&1;A>>=1;B>>=1;for(int i=0;i<16;i++)bx[i]=ix[i];}else{p0=-1;break;}}
 if(p0<0){}
 ivec4 ea=A,eb=B;int pa=0,pb=0;float be=1e20;for(int k=0;k<4;k++){int q0=k&1,q1=k>>1;float e=fit(A,q0,B,q1);if(e<be){be=e;pa=q0;pb=q1;for(int i=0;i<16;i++)bx[i]=ix[i];}}
 if(bx[0]>7){ivec4 t=ea;ea=eb;eb=t;int q=pa;pa=pb;pb=q;for(int i=0;i<16;i++)bx[i]=15-bx[i];}
 uvec4 E=uvec4(ea),G=uvec4(eb);uvec4 w;w.x=64u|E.r<<7|G.r<<14|E.g<<21|(G.g&15u)<<28;w.y=G.g>>4|E.b<<3|G.b<<10|E.a<<17|G.a<<24|uint(pa)<<31;w.z=uint(pb)|uint(bx[0])<<1;w.w=0u;
 for(int i=1;i<8;i++)w.z|=uint(bx[i])<<(4*i);for(int i=8;i<16;i++)w.w|=uint(bx[i])<<(4*i-32);o=w;}`;
const F5=HD+`
uvec2 b4(float v[16]){float a=-1.,b=999.;for(int i=0;i<16;i++){a=max(a,v[i]);b=min(b,v[i]);}uint r0=uint(a+.5),r1=uint(b+.5);uvec2 w=uvec2(r0|r1<<8,0u);if(r0==r1)return w;float k=7./(a-b);
 for(int i=0;i<16;i++){int q=int((v[i]-b)*k+.5);uint c=q>=7?0u:q<=0?1u:uint(8-q);int s=16+3*i;if(i<5)w.x|=c<<s;else if(i==5){w.x|=(c&1u)<<31;w.y|=c>>1;}else w.y|=c<<(s-32);}return w;}
void main(){ivec2 b=ivec2(gl_FragCoord.xy)*4,m=textureSize(tS,uL)-1;float x[16],y[16];for(int i=0;i<16;i++){vec4 t=texelFetch(tS,min(b+ivec2(i&3,i>>2),m),uL)*255.;x[i]=t.r;y[i]=t.g;}o=uvec4(b4(x),b4(y));}`;
const prog=(gl,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS_],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return{p,s:gl.getUniformLocation(p,'tS'),l:gl.getUniformLocation(p,'uL'),e:gl.getUniformLocation(p,'uE')}};
export const canBC=gl=>!!(gl.getExtension('EXT_texture_compression_bptc')&&gl.getExtension('EXT_texture_compression_rgtc')&&(gl.getExtension('WEBGL_compressed_texture_s3tc')||1));
export function bcAlloc(gl,S,n,kind){const T=gl.TEXTURE_2D_ARRAY,tx=gl.createTexture(),lv=Math.log2(S)-1,f=kind==='n'?0x8DBD:kind==='s'?0x8E8D:0x8E8C;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,tx);gl.texStorage3D(T,lv,f,S,S,n);gl.texParameteri(T,gl.TEXTURE_MAX_LEVEL,lv-1);return{tx,S,n,lv,f,kind}}
export function bcPut(gl,A,i,im){
  const S=A.S,T=gl.TEXTURE_2D_ARRAY;if(!VA){VA=gl.createVertexArray();P7=prog(gl,F7);P5=prog(gl,F5);PB=gl.createBuffer();FB=gl.createFramebuffer()}
  if(OS!==S){if(OT)gl.deleteTexture(OT);OS=S;OT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,OT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32UI,S/4,S/4);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,PB);gl.bufferData(gl.PIXEL_PACK_BUFFER,S*S*2,gl.STREAM_READ)}
  gl.activeTexture(gl.TEXTURE0);const s=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,s);gl.texStorage2D(gl.TEXTURE_2D,Math.log2(S)+1,A.kind==='s'?gl.SRGB8_ALPHA8:gl.RGBA8,S,S);gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,null);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,S,S,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,FB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,OT,0);const p=A.kind==='n'?P5:P7;gl.useProgram(p.p);gl.bindVertexArray(VA);gl.uniform1i(p.s,0);if(p.e)gl.uniform1i(p.e,A.kind==='s'?1:0);for(const c of[gl.BLEND,gl.DEPTH_TEST,gl.CULL_FACE,gl.SCISSOR_TEST,gl.STENCIL_TEST])gl.disable(c);gl.colorMask(true,true,true,true);gl.bindSampler(0,null);gl.pixelStorei(gl.PACK_ALIGNMENT,4);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER,PB);let o=0;const L=[];for(let l=0;l<A.lv;l++){const z=S>>l,w=z/4;gl.viewport(0,0,w,w);gl.uniform1i(p.l,l);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,w,w,gl.RGBA_INTEGER,gl.UNSIGNED_INT,o);L.push([l,z,w*w*16,o]);o+=w*w*16}
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,PB);gl.bindTexture(T,A.tx);for(const[l,z,n,q]of L)gl.compressedTexSubImage3D(T,l,0,0,i,z,z,1,A.f,n,q);gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,null);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteTexture(s)}
export function bcEnd(gl){if(!VA)return;gl.deleteTexture(OT);gl.deleteBuffer(PB);gl.deleteFramebuffer(FB);gl.deleteVertexArray(VA);gl.deleteProgram(P7.p);gl.deleteProgram(P5.p);VA=P7=P5=PB=FB=OT=null;OS=0}
