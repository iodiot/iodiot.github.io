// The avatar as a relief of brush strokes. Each stroke drifts along the direction of the paint under it.
(async()=>{
const cv=document.getElementById('c'),gl=cv.getContext('webgl2',{antialias:true,alpha:false});
// Kuzmich sits on the shoulder: centre and width in painting units (0..1). The link over him follows the layout.
const CAT={u:.715,v:.735,w:.165},cat=document.querySelector('.cat');
const place=A=>{const tall=A<.9,S=tall?A*1.36:1.1;return{tall,S,O:tall?[0,1-S*.72]:[Math.max(A-S*.93,S*.2),0]}};
const seat=()=>{const W=cv.clientWidth,H=cv.clientHeight,A=W/H,{S,O}=place(A),k=3/(3-.27*S);
 cat.style.left=((CAT.u-.5)*2*S*k+O[0]+A)/(2*A)*W+'px';cat.style.top=(1-(.5-CAT.v)*2*S*k-O[1])/2*H+'px';cat.style.width=CAT.w*S*k*H+'px'};
seat();addEventListener('resize',seat);
const kz=new Image();kz.src='assets/kuzmich-badge.webp';
const img=new Image();img.src='assets/mike-avatar.jpg';await img.decode();
if(!gl)return;   // the still picture behind the canvas stays
const N=240,o=new OffscreenCanvas(N,N).getContext('2d');o.drawImage(img,0,0,N,N);const px=o.getImageData(0,0,N,N).data;
const L=new Float32Array(N*N);for(let i=0;i<N*N;i++)L[i]=(px[i*4]*.5+px[i*4+1]*.4+px[i*4+2]*.1)/255;
let xx=new Float32Array(N*N),yy=new Float32Array(N*N),xy=new Float32Array(N*N);
for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x,gx=L[i+1]-L[i-1],gy=L[i+N]-L[i-N];xx[i]=gx*gx;yy[i]=gy*gy;xy[i]=gx*gy}
const blur=(s,r)=>{for(const st of[1,N]){const d=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0,c=0;for(let k=-r;k<=r;k++){const q=(st==1?x:y)+k;if(q<0||q>=N)continue;v+=s[y*N+x+k*st];c++}d[y*N+x]=v/c}s=d}return s};
xx=blur(xx,4);yy=blur(yy,4);xy=blur(xy,4);
const small=matchMedia('(max-width:800px)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const M=small?14000:34000,K=small?3200:7000,C=M+K,F=14,B=new Float32Array(C*F);let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
const fig=(u,v)=>{const h=((u-.51)/.17)**2+((v-.47)/.25)**2<1;return h?2:(v>.6&&Math.abs(u-.5)<.13+(v-.6)*.55?1:0)};
const tri=(x,w)=>{x=((x%(2*w))+2*w)%(2*w);return x>w?[2*w-x,-1]:[x,1]};
for(let n=0;n<M;n++){let u,v;const k=n/M;                       // under-painting, then sky and fjord, then the figure
 if(k<.3){u=R()*2.6-1.3;v=R()*1.1-.05}
 else if(k<.68){u=R()*2.9-1.5;v=R()*1.1-.05}
 else do{u=.26+R()*.5;v=.18+R()*.82}while(!fig(u,v));
  let su=u,sv=v,f=1,deck=0;if(u<0){su=R()*.07;sv=v-u*.8+su*.8;deck=sv>.97}   // left of the picture the railing simply carries on
 else if(u>1){const t=tri(u-1,.2);su=1-t[0];f=-t[1]}
 const X=Math.min(N-1,su*N|0),Y=Math.max(0,Math.min(N-1,sv*N|0)),i=Y*N+X,g=k>=.3?fig(u,v):0;
 let ang=-(Math.atan2(2*xy[i],xx[i]-yy[i])/2+Math.PI/2);if(f<0)ang=-ang;if(deck)ang=-.67;ang+=(R()-.5)*.3;
 const s=k<.3?2.1:g==2?.42:g?.8:1,j=(.9+R()*.22),w=deck?[.075+R()*.05,.08+R()*.04,.09+R()*.05]:[px[i*4]/255*j,px[i*4+1]/255*j,px[i*4+2]/255*j];
 B.set([(u-.5)*2,(.5-v)*2,g==2?.2+R()*.05:g?.12:(L[i]-.5)*.16-R()*.1,ang,...w,(.035+R()*.04)*s,(.0065+R()*.006)*s*(k<.3?1.5:1),R(),.05+R()*.09,k<.3?0:g?.25:1,g==2?.45:1,R()],n*F)}
// The cat: strokes sampled from his portrait. Its old teal outline is cut away and a warm rim is painted instead.
await kz.decode();{const Q=168,o=new OffscreenCanvas(Q,Q).getContext('2d');o.imageSmoothingQuality='high';o.drawImage(kz,0,0,Q,Q*88/84*.954);const p=o.getImageData(0,0,Q,Q).data;
 const ok=(x,y)=>{if(x<0||y<0||x>=Q||y>=Q)return 0;const i=(y*Q+x)*4;return p[i+3]>200&&!(p[i+1]>p[i]+22&&p[i+2]>p[i]+14)};
 const body=new Uint8Array(Q*Q);for(let y=0;y<Q;y++)for(let x=0;x<Q;x++)body[y*Q+x]=ok(x,y)&&ok(x-3,y)&&ok(x+3,y)&&ok(x,y-3)&&ok(x,y+3)?1:0;
 const lum=(x,y)=>{const i=(Math.max(0,Math.min(Q-1,y))*Q+Math.max(0,Math.min(Q-1,x)))*4;return p[i]+p[i+1]+p[i+2]},at=(x,y)=>x<0||y<0||x>=Q||y>=Q?0:body[y*Q+x];
 const edge=[],fill=[];for(let y=0;y<Q;y++)for(let x=0;x<Q;x++){if(!at(x,y))continue;fill.push([x,y]);if(!at(x-2,y)||!at(x+2,y)||!at(x,y-2)||!at(x,y+2))edge.push([x,y])}
 const rim=[[.96,.42,.16],[.93,.65,.24],[.95,.82,.5]];
 for(let n=0;n<K;n++){const t=n/K,e=t<.16,[x,y]=(e?edge:fill)[R()*(e?edge:fill).length|0],i=(y*Q+x)*4;let gx=0,gy=0;
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const l=e?at(x+a*2,y+b*2)*400:lum(x+a,y+b);gx+=a*l;gy+=b*l}
  const flat=Math.hypot(gx,gy)<900,ang=flat?-Math.atan2(y-Q*.5,x-Q*.5)+(R()-.5)*.5:-(Math.atan2(gy,gx)+Math.PI/2)+(R()-.5)*.3,j=.92+R()*.18;
  const ox=e?-gx/(Math.hypot(gx,gy)||1)*2.6:0,oy=e?-gy/(Math.hypot(gx,gy)||1)*2.6:0,col=e?rim[R()*3|0]:[p[i]/255*j*1.04,p[i+1]/255*j*.95,p[i+2]/255*j*.76],fine=t>.6?.62:1;
  const u=CAT.u+((x+ox)/Q-.5)*CAT.w,v=CAT.v+((y+oy)/Q-.5)*CAT.w;
  B.set([(u-.5)*2,(.5-v)*2,.27+R()*.02,ang,...col,(e?.02:.015+R()*.01)*fine,(e?.0042:.0034+R()*.0024)*fine,R(),.05+R()*.06,t<.45?0:.045,.35,R()],(M+n)*F)}}
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x};
const pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`#version 300 es
layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 c;layout(location=3)in vec4 d;layout(location=4)in vec2 e;
uniform float T,S,A,I;uniform vec2 O,M,K;uniform float V;out vec3 vc;out vec2 vq;out float va,vs;
void main(){float fl=d.w;float f=fract(T*d.z+d.y);vec2 dir=vec2(cos(a.w),sin(a.w));
 vec3 p=a.xyz;p.xy+=dir*(fl>0.?(f-.5)*.16*fl:sin(T*.6+d.y*6.28)*.008);
 p.xy+=.012*vec2(sin(T*.5+a.y*3.),cos(T*.43+a.x*3.))*fl;
 float inn=smoothstep(0.,1.,clamp(I*1.7-e.y*.7,0.,1.));p.xy+=(1.-inn)*(dir*1.2+vec2(e.y-.5,d.y-.5)*1.6);p.z+=(1.-inn)*.9;
 p*=S;float cy=cos(K.x),sy=sin(K.x),cx=cos(K.y),sx=sin(K.y);
 p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
 float w=3./(3.-p.z);vec2 s=p.xy*w+O;vec2 m=s-M;float g=exp(-dot(m,m)/.075)*V*e.x;
 s+=normalize(m+1e-4)*g*.09+vec2(-m.y,m.x)*g*.9;float r=a.w+g*1.5;
 vec2 o=vec2(q.x*c.w,q.y*d.x)*S*w*(1.+g*.4);s+=mat2(cos(r),sin(r),-sin(r),cos(r))*o;
 gl_Position=vec4(s.x/A,s.y,0,1);vc=c.rgb*(1.+g*.35);vq=q;vs=d.y*91.;va=(fl>0.?sin(3.1416*f):1.)*inn;}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec3 vc;in vec2 vq;in float va,vs;out vec4 o;float h(float n){return fract(sin(n*127.1+vs)*43758.5);}
void main(){float b=floor((vq.y+1.)*3.5),n=h(b),m=h(b+17.);float end=smoothstep(1.,.86,abs(vq.x)+n*.32);
 float a=end*smoothstep(1.,.75,abs(vq.y));if(m>.82&&vq.x>.0)a*=.35;o=vec4(vc*(.86+.26*n),a*min(1.,va*1.6));}`));
gl.linkProgram(pr);gl.useProgram(pr);
const buf=(d)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW)};
buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
buf(B);[[1,4,0],[2,4,4],[3,4,8],[4,2,12]].forEach(([l,s,of])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,F*4,of*4);gl.vertexAttribDivisor(l,1)});
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.051,.063,.075,1);
const U=n=>gl.getUniformLocation(pr,n),u={T:U('T'),S:U('S'),A:U('A'),I:U('I'),O:U('O'),M:U('M'),K:U('K'),V:U('V')};
cv.addEventListener('webglcontextlost',()=>{dead=true;cv.classList.remove('on')});   // back to the still picture
let dead=false,m=[9,9],t=[9,9],k=[0,0],kt=[0,0],v=0,vt=0,vis=true,A=1;
const fit=()=>{const d=Math.min(devicePixelRatio,small?1.75:2);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;A=cv.width/cv.height;gl.viewport(0,0,cv.width,cv.height);seat();if(dead)return;if(still){draw(3000);cv.classList.add('on')}};
const hero=cv.parentElement;
hero.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;t=[x*A,y];if(!vt)m=[...t];vt=1;kt=[x*.16,-y*.09]});
hero.addEventListener('pointerleave',()=>{vt=0;kt=[0,0]});
function draw(ms){const T=ms/1000;for(const i of[0,1]){m[i]+=(t[i]-m[i])*.14;k[i]+=(kt[i]-k[i])*.05}v+=(vt-v)*.07;
 const {S,O}=place(A);
 gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(u.T,T);gl.uniform1f(u.S,S);gl.uniform1f(u.A,A);gl.uniform1f(u.I,still?1:Math.min(1,.5+T/3.2));gl.uniform2f(u.O,...O);gl.uniform2f(u.M,...m);gl.uniform2f(u.K,k[0]+Math.sin(T*.3)*.03,k[1]);gl.uniform1f(u.V,v);
 gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,C)}
addEventListener('resize',fit);fit();
if(!still){draw(0);let t0=0;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);const loop=n=>{t0||=n;if(dead)return;if(vis){draw(n-t0);if(n-t0>60)cv.classList.add('on')}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
})();
