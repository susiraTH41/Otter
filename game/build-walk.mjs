// นากท่ายืนสี่ขา สำหรับเดินในเกม -> walk.js   (node build-walk.mjs) ใช้หน้า สี และขนชุดเดียวกับ otter/build.mjs
import fs from 'fs';
const V=(x,y,z)=>[x,y,z],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=a=>Math.hypot(...a),nrm=a=>{const l=len(a)||1;return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mix=(a,b,t)=>a+(b-a)*t,cl=t=>Math.max(0,Math.min(1,t)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4};
const ell=(p,c,r)=>{const x=(p[0]-c[0]),y=(p[1]-c[1]),z=(p[2]-c[2]),k0=Math.hypot(x/r[0],y/r[1],z/r[2]),k1=Math.hypot(x/r[0]**2,y/r[1]**2,z/r[2]**2);return k1?k0*(k0-1)/k1:-Math.min(...r)};
const cone=(p,a,b,r1,r2)=>{const ab=add(b,a,-1),ap=add(p,a,-1),t=cl(dot(ap,ab)/dot(ab,ab));return len(add(ap,ab,-t))-mix(r1,r2,t)};
const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647-9973);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k);let s=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)s+=hash(i+a,j+b,k+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return s*2-1};
const hex=h=>[16,8,0].map(s=>{const c=((h>>s)&255)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});
// หัว: ใช้หน้าเดิม แต่หันไปข้างหน้า (+x) กระหม่อมชี้ขึ้น (+y) พื้นอยู่ที่ y=0
const HS=1.17,H=V(1.62,1.5,0),F=V(1,0,0),U=V(0,1,0),loc=p=>{const q=add(p,H,-1);return[q[2]/HS,q[1]/HS,q[0]/HS]},wor=(s,u,f)=>[H[0]+f*HS,H[1]+u*HS,H[2]+s*HS];
const headD=q=>{const a=[Math.abs(q[0]),q[1],q[2]];let d=ell(a,[0,.03,0],[.57,.49,.50]);
 d=smin(d,ell(a,[.27,-.13,.2],[.29,.26,.27]),.16);d=smin(d,ell(a,[0,-.03,.40],[.2,.17,.17]),.12);
 d=smin(d,ell(a,[.115,-.12,.46],[.155,.125,.13]),.05);d=smin(d,ell(a,[0,-.25,.38],[.14,.1,.12]),.06);
 return smin(d,ell(a,[.47,.31,-.02],[.115,.125,.07]),.04)};
// ข้อต่อขา (ฝั่ง +z)
const A0=[.72,.86,.4],A1=[.58,.47,.5],A2=[.74,.15,.5],L0=[-.8,.84,.4],L1=[-.52,.5,.56],L2=[-.92,.17,.56];
const armD=a=>{let d=smin(cone(a,A0,A1,.25,.18),cone(a,A1,A2,.17,.135),.1);d=smin(d,ell(a,[.84,.1,.5],[.2,.1,.17]),.08);for(let i=-1.5;i<2;i++)d=smin(d,ell(a,[1.0-.02*i*i,.07,.5+i*.078],[.075,.062,.048]),.03);return d};
const legD=a=>{let d=smin(cone(a,L0,L1,.38,.25),cone(a,L1,L2,.23,.14),.12);for(let i=-2;i<=2;i++)d=smin(d,cone(a,[-.9,.11,.56+i*.05],[-.34-.035*i*i,.065,.58+i*.125],.085,.062),.07);return d};
const tailD=p=>cone([p[0],p[1],p[2]*.72],[-1.35,.84,0],[-2.85,.32,0],.33,.11);
const trunk=p=>{let d=ell(p,[.45,.98,0],[.95,.6,.63]);d=smin(d,ell(p,[-.62,1.0,0],[1.02,.68,.72]),.3);return smin(d,cone(p,[.85,1.12,0],[1.4,1.36,0],.53,.44),.25)};
const bodyD=p=>smin(trunk(p),tailD(p),.25);
const fur=p=>{const a=[p[0],p[1],Math.abs(p[2])];let d=smin(bodyD(p),Math.min(armD(a),legD(a)),.14);return furry(p,smin(d,headD(loc(p))*HS,.14))};
function furry(p,d){if(d<.1)d+=.011*noise(p[0]*6,p[1]*15,p[2]*15)+.006*noise(p[0]*13,p[1]*24,p[2]*24);return d}
const DK=hex(0x3f291f),MD=hex(0x6b4632),CR=hex(0xc79d6c),WH=hex(0xffeccb),PAW=hex(0x2f1c15),PAD=hex(0x8a5a4a);
const furC=p=>{const a=[p[0],p[1],Math.abs(p[2])],q=loc(p),st=noise(p[0]*7,p[1]*22,p[2]*22);
 let c=mix3(MD,DK,ss(.5,1.35,p[1])*.85);const hd=headD(q),bd=Math.min(bodyD(p),armD(a));
 c=mix3(c,CR,ss(-.18,.16,bd-hd+(q[1]<-.2?-.02:.04)+st*.03));
 if(hd<.04){c=mix3(c,WH,(1-ss(.1,.42,Math.hypot(q[0]*.9,q[1]+.14)))*ss(.2,.4,q[2]));c=mix3(c,MD,ss(.3,.52,q[1])*.45);c=mix3(c,DK,ss(.44,.5,Math.abs(q[0]))*ss(.16,.24,q[1])*.85)}
 c=mix3(c,CR,(1-ss(.42,.7,p[1]))*ss(.02,-.06,trunk(p)-Math.min(armD(a),legD(a)))*.45);
 c=mix3(c,PAW,(1-ss(.16,.42,p[1]))*.85*ss(-2,-1.5,p[0]));
 return c.map(v=>v*(1+st*.16))};
function nets(f,lo,hi,h){const n=lo.map((l,i)=>Math.ceil((hi[i]-l)/h)+1),[X,Y,Z]=n,g=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k),P=[],I=[],m=new Int32Array(X*Y*Z).fill(-1);
 const B=5;for(let K=0;K<Z;K+=B)for(let J=0;J<Y;J+=B)for(let I0=0;I0<X;I0+=B){const q=f([lo[0]+(I0+2)*h,lo[1]+(J+2)*h,lo[2]+(K+2)*h]),far=Math.abs(q)>h*9;for(let k=K;k<Math.min(K+B,Z);k++)for(let j=J;j<Math.min(J+B,Y);j++)for(let i=I0;i<Math.min(I0+B,X);i++)g[id(i,j,k)]=far?q:f([lo[0]+i*h,lo[1]+j*h,lo[2]+k*h])}
 const E=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))E.push([a,a|b]);
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const v=[];let s=0;for(let a=0;a<8;a++){v[a]=g[id(i+(a&1),j+(a>>1&1),k+(a>>2))];if(v[a]<0)s++}if(!s||s==8)continue;
  const c=[0,0,0];let q=0;for(const[a,b]of E)if(v[a]<0!=v[b]<0){const t=v[a]/(v[a]-v[b]);for(let d=0;d<3;d++)c[d]+=mix(a>>d&1,b>>d&1,t);q++}
  m[id(i,j,k)]=P.length;P.push([lo[0]+(i+c[0]/q)*h,lo[1]+(j+c[1]/q)*h,lo[2]+(k+c[2]/q)*h])}
 const S=[1,X,X*Y];for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const o=id(i,j,k);for(let d=0;d<3;d++){const A=g[o]<0,B=g[o+S[d]]<0;if(A==B)continue;const u=S[(d+1)%3],w=S[(d+2)%3],q=[m[o-u-w],m[o-w],m[o],m[o-u]];A?I.push(q[0],q[1],q[2],q[0],q[2],q[3]):I.push(q[0],q[2],q[1],q[0],q[3],q[2])}}
 return{P,I}}
const grad=(f,p,e=.012)=>nrm([0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return f(a)-f(b)}));
const M=()=>({P:[],N:[],C:[],I:[],J:[]});
let SK=()=>[['root',1]];// ตัวกำหนดว่าจุดไหนตามกระดูกท่อนไหน
const sdf=(m,f,lo,hi,h,col)=>{const r=nets(f,lo,hi,h),o=m.P.length;for(const p of r.P){m.P.push(p);m.N.push(grad(f,p,h*.6));m.C.push(typeof col=='function'?col(p):col);m.J.push(SK(p))}for(const i of r.I)m.I.push(i+o)};
const ball=(m,c,r,col,h)=>{const R=Math.max(...r)+h*3;sdf(m,p=>ell(p,c,r),c.map(v=>v-R),c.map(v=>v+R),h,col)};
const tube=(m,pts,rad,col,seg=7)=>{const o=m.P.length;pts.forEach((p,i)=>{const t=nrm(add(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)],-1)),a=nrm(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0])),b=cross(t,a);for(let j=0;j<seg;j++){const w=j/seg*Math.PI*2,n=add(a.map(v=>v*Math.cos(w)),b,Math.sin(w));m.P.push(add(p,n,rad(i/(pts.length-1))));m.N.push(n);m.C.push(col);m.J.push(SK(p));if(i){const x=o+(i-1)*seg+j,y=o+(i-1)*seg+(j+1)%seg;m.I.push(x,y,x+seg,y,y+seg,x+seg)}}})};
const face=(s,u,off=0)=>{let f=1.2;while(f>-.5&&headD([s,u,f])>0)f-=.003;return wor(s,u,f+off)};
const skin=p=>{const a=[p[0],p[1],Math.abs(p[2])],q=loc(p),S=p[2]>=0?'_L':'_R',bD=bodyD(p),hD=headD(q)*HS;
 let w=ss(-.14,.2,bD-hD);w=Math.max(w,ss(.12,.34,q[2])*ss(-.5,-.3,q[1])*ss(-.06,.04,bD-hD));if(p[0]<.9)w=0;
 const hw=ss(.35,1,w),nk=ss(0,.5,w)-hw,o=1-ss(0,.5,w),fr=p[0]>0,D=fr?armD(a):legD(a);
 const l=ss(-.12,.16,bD-D)*(p[0]>-1.35||p[1]<.3?1:0),[P0,P1,P2]=fr?[A0,A1,A2]:[L0,L1,L2],k=ss(-.13,.13,cone(a,P0,P1,0,0)-cone(a,P1,P2,0,0)),f=k*(fr?ss(.26,.12,p[1]):ss(.27,.13,p[1])),n=fr?['arm','fore','paw']:['leg','shin','foot'];
 const T1=1-ss(-1.7,-1.2,p[0]),T2=1-ss(-2.05,-1.75,p[0]),T3=1-ss(-2.5,-2.2,p[0]),r=o*(1-l),ch=ss(-.45,.45,p[0]);
 return[['head',hw],['neck',nk],[n[0]+S,o*l*(1-k)],[n[1]+S,o*l*(k-f)],[n[2]+S,o*l*f],['tail1',r*T1*(1-T2)],['tail2',r*T2*(1-T3)],['tail3',r*T3],['chest',r*(1-T1)*ch],['root',r*(1-T1)*(1-ch)]]};
const body=M(),gloss=M(),wh=M();
SK=skin;sdf(body,fur,[-3.1,-.08,-1.1],[2.45,2.3,1.1],.029,furC);
const EY=[1,-1].map(s=>face(s*.235,.07,-.02));
for(const s of[-1,1]){const e=face(s*.235,.07,-.02);SK=()=>[[s>0?'eye_L':'eye_R',1]];ball(gloss,e,[.098,.106,.095],hex(0x0d0808),.012);
 const g=add(add(e,F,.084),U,.042);ball(gloss,add(g,[0,0,-.022]),[.026,.026,.026],[1,1,1],.005);
 SK=()=>[['head',1]];const L=(q)=>tube(gloss,q,()=>.0085,hex(0x2a1510));L(Array.from({length:12},(_,i)=>{const w=i/11*Math.PI;return face(s*(.075-.075*Math.cos(w)),-.135-.055*Math.sin(w),.003)}));
 for(let i=0;i<5;i++){const b=face(s*(.17+.02*(i%2)),-.07-.035*i,-.01),d=[s*.55,-.09*(i-1.2),.03];tube(wh,Array.from({length:9},(_,k)=>{const t=k/8;return add(add(add(b,[0,0,d[0]*t]),U,d[1]*t*1.3-.1*t*t),F,.1*t*(1-t)*2)}),t=>.0062*(1-t*.8),hex(0xfffaf0),5)}}
{const n=face(0,.035,-.015);const f=p=>{const q=add(p,n,-1),a=[Math.abs(q[2]),dot(q,U),dot(q,F)];return smin(ell(a,[.04,.015,0],[.075,.05,.055]),ell(a,[0,-.025,.005],[.045,.045,.05]),.03)};sdf(gloss,f,n.map(v=>v-.16),n.map(v=>v+.16),.01,hex(0x1d1010));
 tube(gloss,[0,1,2,3,4].map(i=>face(0,-.02-.029*i,.003)),()=>.0085,hex(0x2a1510))}
const J=[['root',null,[-.7,.95,0]],['chest','root',[0,1,0]],['neck','chest',[.95,1.15,0]],['head','neck',[1.4,1.4,0]],['eye_L','head',EY[0]],['eye_R','head',EY[1]],['tail1','root',[-1.35,.84,0]],['tail2','tail1',[-1.9,.65,0]],['tail3','tail2',[-2.4,.48,0]]];
for(const[S,s]of[['_L',1],['_R',-1]]){const m=v=>[v[0],v[1],v[2]*s];J.push(['arm'+S,'chest',m(A0)],['fore'+S,'arm'+S,m(A1)],['paw'+S,'fore'+S,m(A2)],['leg'+S,'root',m(L0)],['shin'+S,'leg'+S,m(L1)],['foot'+S,'shin'+S,m(L2)])}
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const JI=Object.fromEntries(J.map((j,i)=>[j[0],i])),JP=n=>J[JI[n]][2];
const local=j=>j[1]?add(j[2],JP(j[1]),-1):j[2]; // eye joints are leaves, so parents never carry a rest rotation
const clips={};
// ---------- GLB ----------
const parts=[['fur',body,.86,0],['gloss',gloss,.12,0],['whiskers',wh,.5,0]],bin=[],views=[],acc=[];let off=0;
const NC={SCALAR:1,VEC3:3,VEC4:4,MAT4:16},push=(arr,type,ct,target,mm)=>{const b=Buffer.from(arr.buffer);views.push({buffer:0,byteOffset:off,byteLength:b.length,...(target?{target}:{})});acc.push({bufferView:views.length-1,componentType:ct,count:arr.length/NC[type],type,...mm});bin.push(b);off+=b.length;return acc.length-1};
const g={asset:{version:'2.0',generator:'otter build.mjs'},scene:0,scenes:[{nodes:[0]}],nodes:[],meshes:[],materials:[],skins:[]};
g.nodes.push({name:'SeaOtter',children:[]});const jn=i=>i+1;
J.forEach((j,i)=>{g.nodes.push({name:j[0],translation:local(j),...(j[3]?{rotation:j[3]}:{})});if(j[1]){const p=g.nodes[jn(JI[j[1]])];(p.children??=[]).push(jn(i))}else g.nodes[0].children.push(jn(i))});
const ibm=J.flatMap(j=>{const p=j[2],R=j[3]?[[0,0,1],U,F]:[X,Y,Z];return[R[0][0],R[1][0],R[2][0],0,R[0][1],R[1][1],R[2][1],0,R[0][2],R[1][2],R[2][2],0,-dot(R[0],p),-dot(R[1],p),-dot(R[2],p),1]});
g.skins.push({name:'OtterRig',joints:J.map((_,i)=>jn(i)),inverseBindMatrices:push(new Float32Array(ibm),'MAT4',5126)});
parts.forEach(([name,m,ro,ds],i)=>{const P=new Float32Array(m.P.flat()),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];m.P.forEach(p=>p.forEach((v,d)=>{mn[d]=Math.min(mn[d],Math.fround(v));mx[d]=Math.max(mx[d],Math.fround(v))}));
 const ji=new Uint8Array(m.P.length*4),jw=new Float32Array(m.P.length*4);m.J.forEach((l,v)=>{const k=l.filter(x=>x[1]>1e-4).sort((a,b)=>b[1]-a[1]).slice(0,4),t=k.reduce((a,x)=>a+x[1],0);if(!(t>0))throw Error('no weight '+name);k.forEach((x,q)=>{ji[v*4+q]=JI[x[0]];jw[v*4+q]=x[1]/t})});
 g.nodes[0].children.push(g.nodes.length);g.nodes.push({name,mesh:i,skin:0});g.materials.push({name,doubleSided:!!ds,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:ro}});
 g.meshes.push({name,primitives:[{material:i,attributes:{POSITION:push(P,'VEC3',5126,34962,{min:mn,max:mx}),NORMAL:push(new Float32Array(m.N.flat()),'VEC3',5126,34962),COLOR_0:push(new Float32Array(m.C.flat().map(cl)),'VEC3',5126,34962),JOINTS_0:push(ji,'VEC4',5121,34962),WEIGHTS_0:push(jw,'VEC4',5126,34962)},indices:push(new Uint32Array(m.I),'SCALAR',5125,34963)}]});console.log(name,m.P.length,'verts',m.I.length/3,'tris',m.J.length==m.P.length?'':'BAD SKIN')});
for(const[name,[D,fn]]of Object.entries(clips)){const n=Math.round(D*24),ts=Array.from({length:n+1},(_,i)=>i/n*D),ps=ts.map(fn),time=push(new Float32Array(ts),'SCALAR',5126,0,{min:[0],max:[Math.fround(D)]}),a={name,samplers:[],channels:[]};
 for(const jn_ of Object.keys(ps[0]))for(const k of['t','r','s']){if(!ps[0][jn_][k])continue;const j=J[JI[jn_]],o=ps.flatMap(p=>{const v=p[jn_][k];if(v.some(z=>!Number.isFinite(z)))throw Error(name+' '+jn_);return k=='t'?add(local(j),v):v});
  a.channels.push({sampler:a.samplers.length,target:{node:jn(JI[jn_]),path:{t:'translation',r:'rotation',s:'scale'}[k]}});a.samplers.push({input:time,output:push(new Float32Array(o),k=='r'?'VEC4':'VEC3',5126),interpolation:'LINEAR'})}g.animations.push(a)}
g.bufferViews=views;g.accessors=acc;g.buffers=[{byteLength:off}];let j=Buffer.from(JSON.stringify(g));j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);const hd=(n,t)=>{const b=Buffer.alloc(8);b.writeUInt32LE(n,0);b.writeUInt32LE(t,4);return b},top=Buffer.alloc(12);top.write('glTF');top.writeUInt32LE(2,4);top.writeUInt32LE(28+j.length+off,8);
const glb=Buffer.concat([top,hd(j.length,0x4E4F534A),j,hd(off,0x004E4942),...bin]);fs.writeFileSync('walk.js','window.WALK="'+glb.toString('base64')+'"');console.log(J.length,'joints',Object.keys(clips).join(' '),(glb.length/1e6).toFixed(1)+' MB');
