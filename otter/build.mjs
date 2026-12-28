// ปั้นนากทะเลจาก SDF -> mesh -> otter.glb + model.js   (node build.mjs)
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
// head frame: f = หน้า, u = กระหม่อม
const HS=1.17,H=V(1.5,.56,0),F=nrm(V(-.80,.60,0)),U=nrm(V(.60,.80,0)),loc=p=>{const q=add(p,H,-1);return[q[2]/HS,dot(q,U)/HS,dot(q,F)/HS]},wor=(s,u,f)=>{const q=add(add(H,U,u*HS),F,f*HS);return[q[0],q[1],q[2]+s*HS]};
const headD=q=>{const a=[Math.abs(q[0]),q[1],q[2]];let d=ell(a,[0,.03,0],[.57,.49,.50]);
 d=smin(d,ell(a,[.27,-.13,.2],[.29,.26,.27]),.16);d=smin(d,ell(a,[0,-.03,.40],[.2,.17,.17]),.12);
 d=smin(d,ell(a,[.115,-.12,.46],[.155,.125,.13]),.05);d=smin(d,ell(a,[0,-.25,.38],[.14,.1,.12]),.06);
 return smin(d,ell(a,[.47,.31,-.02],[.115,.125,.07]),.04)};
const SH=[.78,.22,.5],EL=[.28,.36,.64],WR=[.02,.70,.33];
const armD=(p,a)=>{let d=smin(cone(a,SH,EL,.2,.165),smin(cone(a,EL,WR,.165,.13),ell(a,[.0,.73,.27],[.15,.14,.13]),.08),.1);for(let i=0;i<4;i++)d=smin(d,cone(a,[-.02,.76,.25],[-.115+.062*i,.845-.012*Math.abs(i-1.5),.165+.012*i],.05,.038),.035);return d};
const AN=[-1.62,.3,.42],DR=nrm([-.28,.9,.2]),LT=nrm([0,-.2,.95]);
const footD=a=>{let d=cone(a,[-1.15,.05,.36],AN,.3,.17);for(let i=-2;i<=2;i++){const tip=add(add(AN,DR,.66-.045*i*i),LT,i*.15);d=smin(d,cone(a,add(AN,LT,i*.04),tip,.085,.078),.075)}return d};
const tailD=p=>cone([p[0],p[1]*1.5,p[2]],[-1.2,-.12,0],[-2.75,.12,0],.36,.13);
const bodyD=p=>{let d=ell(p,[.45,0,0],[.98,.62,.68]);d=smin(d,ell(p,[-.65,-.03,0],[1.02,.66,.73]),.3);d=smin(d,cone(p,[.9,.12,0],[1.3,.32,0],.52,.44),.25);return smin(d,tailD(p),.25)};
const fur=p=>{const a=[p[0],p[1],Math.abs(p[2])];let d=smin(bodyD(p),footD(a),.12);d=smin(d,headD(loc(p))*HS,.14);d=smin(d,len(add(a,SH,-1))-.2,.16);
 return furry(p,d)};
const armF=p=>furry(p,armD(p,[p[0],p[1],Math.abs(p[2])]));
function furry(p,d){if(d<.1)d+=.011*noise(p[0]*6,p[1]*15,p[2]*15)+.006*noise(p[0]*13,p[1]*24,p[2]*24);return d}
const DK=hex(0x3f291f),MD=hex(0x6b4632),CR=hex(0xc79d6c),WH=hex(0xffeccb),PAW=hex(0x2f1c15),PAD=hex(0x8a5a4a);
const furC=(p,arm)=>{const a=[p[0],p[1],Math.abs(p[2])],q=loc(p),st=noise(p[0]*7,p[1]*22,p[2]*22);
 let c=mix3(DK,MD,ss(.1,.65,p[1])*.75);const hd=headD(q),bd=Math.min(bodyD(p),armD(p,a));
 c=mix3(c,CR,ss(-.18,.16,bd-hd+(q[1]<-.2?-.02:.04)+st*.03));
 if(hd<.04){c=mix3(c,WH,(1-ss(.1,.42,Math.hypot(q[0]*.9,q[1]+.14)))*ss(.2,.4,q[2]));c=mix3(c,MD,ss(.3,.52,q[1])*.45);c=mix3(c,DK,ss(.44,.5,Math.abs(q[0]))*ss(.16,.24,q[1])*.85)}
 if(arm)c=mix3(c,PAW,ss(.45,.68,p[1])*.8);
 const t=dot(add(a,AN,-1),DR);if(footD(a)<.03&&p[0]<-1.4){c=mix3(c,PAW,ss(0,.3,t));const l=dot(add(a,add(AN,DR,.25),-1),LT);const fr=add(a,add(AN,DR,.24),-1),nn=cross(LT,DR);if(Math.abs(dot(fr,nn))>.03&&dot(fr,nn)*nn[0]>0)c=mix3(c,PAD,1-ss(.12,.17,Math.hypot(l,(t-.24)*1.1)))}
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
const skinBody=p=>{const a=[p[0],p[1],Math.abs(p[2])],q=loc(p),S=p[2]>=0?'_L':'_R',bD=bodyD(p),hD=headD(q)*HS;
 let w=ss(-.14,.2,bD-hD);w=Math.max(w,ss(.12,.34,q[2])*ss(-.5,-.3,q[1])*ss(-.06,.04,bD-hD));if(p[0]<.5)w=0;
 const hw=ss(.35,1,w),nk=ss(0,.5,w)-hw,o=1-ss(0,.5,w),L=p[0]<-.95?ss(-.1,.14,bD-footD(a)):0,t=dot(add(a,AN,-1),DR),an=ss(-.1,.12,t),to=ss(.2,.42,t);
 const T1=1-ss(-1.5,-1.05,p[0]),T2=1-ss(-1.95,-1.6,p[0]),T3=1-ss(-2.5,-2.15,p[0]),r0=o*(1-L),br=.8*ss(0,.45,p[1])*ss(-1.1,-.6,p[0])*(1-ss(.5,.95,p[0]));
 return[['head',hw],['neck',nk],['leg'+S,o*L*(1-an)],['ankle'+S,o*L*an*(1-to)],['toes'+S,o*L*an*to],['tail1',r0*T1*(1-T2)],['tail2',r0*T2*(1-T3)],['tail3',r0*T3],['breath',r0*(1-T1)*br],['root',r0*(1-T1)*(1-br)]]};
const skinArm=p=>{const a=[p[0],p[1],Math.abs(p[2])],S=p[2]>=0?'_L':'_R',se=add(EL,SH,-1),ew=add(WR,EL,-1),t1=dot(add(a,SH,-1),se)/dot(se,se),t2=dot(add(a,EL,-1),ew)/dot(ew,ew);
 const lo=ss(-.11,.11,cone(a,SH,EL,0,0)-cone(a,EL,WR,0,0)),pw=lo*ss(.72,1.02,t2),r0=(1-lo)*(1-ss(-.25,.2,t1));return[['root',r0],['arm'+S,1-lo-r0],['fore'+S,lo-pw],['paw'+S,pw]]};
const body=M(),arms=M(),gloss=M(),stone=M(),kelp=M(),wh=M();
SK=skinBody;sdf(body,fur,[-3.05,-.85,-1.05],[2.2,1.35,1.05],.025,p=>furC(p));
SK=skinArm;sdf(arms,armF,[-.35,-.1,-.95],[1.1,1.05,.95],.019,p=>furC(p,1));
const EY=[1,-1].map(s=>face(s*.235,.07,-.02));
for(const s of[-1,1]){const e=face(s*.235,.07,-.02);SK=()=>[[s>0?'eye_L':'eye_R',1]];ball(gloss,e,[.098,.106,.095],hex(0x0d0808),.012);
 const g=add(add(e,F,.084),U,.042);ball(gloss,add(g,[0,0,-.022]),[.026,.026,.026],[1,1,1],.005);
 SK=()=>[['head',1]];const L=(q)=>tube(gloss,q,()=>.0085,hex(0x2a1510));L(Array.from({length:12},(_,i)=>{const w=i/11*Math.PI;return face(s*(.075-.075*Math.cos(w)),-.135-.055*Math.sin(w),.003)}));
 for(let i=0;i<5;i++){const b=face(s*(.17+.02*(i%2)),-.07-.035*i,-.01),d=[s*.55,-.09*(i-1.2),.03];tube(wh,Array.from({length:9},(_,k)=>{const t=k/8;return add(add(add(b,[0,0,d[0]*t]),U,d[1]*t*1.3-.1*t*t),F,.1*t*(1-t)*2)}),t=>.0062*(1-t*.8),hex(0xfffaf0),5)}}
{const n=face(0,.035,-.015);const f=p=>{const q=add(p,n,-1),a=[Math.abs(q[2]),dot(q,U),dot(q,F)];return smin(ell(a,[.04,.015,0],[.075,.05,.055]),ell(a,[0,-.025,.005],[.045,.045,.05]),.03)};sdf(gloss,f,n.map(v=>v-.16),n.map(v=>v+.16),.01,hex(0x1d1010));
 tube(gloss,[0,1,2,3,4].map(i=>face(0,-.02-.029*i,.003)),()=>.0085,hex(0x2a1510))}
SK=()=>[['stone',1]];
{const f=p=>ell(p,[-.03,.76,0],[.2,.19,.225])+.012*noise(p[0]*5,p[1]*5,p[2]*5);sdf(stone,f,[-.35,.45,-.35],[.3,1.1,.35],.018,p=>mix3(hex(0x7f97a3),hex(0xdfe8e6),ss(.02,.05,.06-Math.abs(p[1]-.84+.25*p[0]+.02*Math.sin(p[2]*14)))).map(v=>v*(1+.12*noise(p[0]*30,p[1]*30,p[2]*30))))}
// สาหร่าย: แถบพาดพุง ไหลลงน้ำสองข้าง
const ribbon=(pts,side,w,c1,c2)=>{const o=kelp.P.length,n=pts.length;pts.forEach((p,i)=>{const t=nrm(add(pts[Math.min(i+1,n-1)],pts[Math.max(i-1,0)],-1)),nn=nrm(cross(t,side(i))),b=nrm(cross(nn,t)),W=w(i/(n-1));for(let j=0;j<5;j++){const v=j/2-1;kelp.P.push(add(add(p,b,v*W),nn,.02*(1-v*v)+.014*Math.sin(i*.9+v*2)*Math.abs(v)));kelp.N.push(nn);{const k=kelp.P[kelp.P.length-1],w=ss(.72,1.1,Math.abs(k[2]));kelp.J.push([['kelp',1-w],[k[2]>0?'kelp_L':'kelp_R',w]])}kelp.C.push(mix3(c2,c1,Math.abs(v)));if(i&&j){const a=o+(i-1)*5+j-1;kelp.I.push(a,a+1,a+5,a+1,a+6,a+5)}}})};
const K1=hex(0x5f7a1f),K2=hex(0xa9b53a),leaf=(b,d,L,W)=>ribbon(Array.from({length:16},(_,i)=>{const t=i/15;return[b[0]+d[0]*L*t,b[1]+.05*Math.sin(t*5)*t,b[2]+d[2]*L*t]}),()=>nrm(cross([0,1,0],d)),t=>W*Math.sin(Math.PI*Math.min(1,.06+t*.94))**.7+.004,K1,K2);
for(const[x0,sl,wd]of[[-.42,.22,.1],[-.8,-.16,.085]]){const pts=[];for(let i=0;i<=44;i++){const w=mix(-.02,Math.PI+.02,i/44),d=[0,Math.sin(w),Math.cos(w)],x=x0+sl*Math.cos(w)+.03*Math.sin(w*5);let r=1.3;while(r>.2&&Math.min(bodyD([x-wd*.8,r*d[1],r*d[2]]),bodyD([x,r*d[1],r*d[2]]),bodyD([x+wd*.8,r*d[1],r*d[2]]))>.045)r-=.004;pts.push([x,r*d[1],r*d[2]])}
 for(const s of[1,-1]){const e=s>0?pts[0]:pts[pts.length-1],ex=[];for(let i=1;i<=18;i++){const t=i/18;ex.push([e[0]+s*sl*t*1.5+.08*Math.sin(t*6),.09+.02*Math.sin(t*9),e[2]+s*t*.95])}s>0?pts.unshift(...ex.reverse()):pts.push(...ex)}
 ribbon(pts,()=>[1,0,0],t=>wd*Math.min(1,.15+6*Math.min(t,1-t)),K1,K2);
 for(const s of[1,-1])for(const[k,a,L]of[[5,.9,.6],[9,-.8,.55],[14,.7,.45]]){const p=s>0?pts[k]:pts[pts.length-1-k];leaf([p[0],.1,p[2]],nrm([a,0,s*.6]),L,.085)}}
// ---------- โครงกระดูก ----------
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qa=(ax,t)=>{const n=nrm(ax),k=Math.sin(t/2);return[n[0]*k,n[1]*k,n[2]*k,Math.cos(t/2)]},qi=q=>[-q[0],-q[1],-q[2],q[3]],Q0=[0,0,0,1],X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const qb=(x,y,z)=>{const t=x[0]+y[1]+z[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4]}else if(x[0]>y[1]&&x[0]>z[2]){const s=Math.sqrt(1+x[0]-y[1]-z[2])*2;q=[s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s]}else if(y[1]>z[2]){const s=Math.sqrt(1+y[1]-x[0]-z[2])*2;q=[(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s]}else{const s=Math.sqrt(1+z[2]-x[0]-y[1])*2;q=[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s]}const l=Math.hypot(...q);return q.map(v=>v/l)};
const mir=(v,s)=>[v[0],v[1],v[2]*s],HP=[1.3,.38,0],ST=[-.03,.76,0],EQ=qb([0,0,1],U,F),TO=add(AN,DR,.32);
const J=[['root',null,[0,0,0]],['breath','root',[-.1,0,0]],['neck','root',[.98,.16,0]],['look','neck',HP],['head','look',HP],['eye_L','head',EY[0],EQ],['eye_R','head',EY[1],EQ],['stone','root',ST],['tail1','root',[-1.2,-.1,0]],['tail2','tail1',[-1.75,-.04,0]],['tail3','tail2',[-2.3,.04,0]],['kelp',null,[0,0,0]],['kelp_L','kelp',[-.5,.1,.75]],['kelp_R','kelp',[-.5,.1,-.75]]];
for(const[S,s]of[['_L',1],['_R',-1]])J.push(['arm'+S,'root',mir(SH,s)],['fore'+S,'arm'+S,mir(EL,s)],['paw'+S,'fore'+S,mir(WR,s)],['leg'+S,'root',mir([-1.15,.05,.36],s)],['ankle'+S,'leg'+S,mir(AN,s)],['toes'+S,'ankle'+S,mir(TO,s)]);
const JI=Object.fromEntries(J.map((j,i)=>[j[0],i])),JP=n=>J[JI[n]][2];
const local=j=>j[1]?add(j[2],JP(j[1]),-1):j[2]; // eye joints are leaves, so parents never carry a rest rotation
// แขนสองท่อน: บอกแค่ว่าอุ้งมือไปไหน แล้วคำนวณไหล่กับศอกให้
const l1=len(add(EL,SH,-1)),l2=len(add(WR,EL,-1)),frame=(S,E,W)=>{const u=nrm(add(E,S,-1)),v=nrm(add(W,E,-1)),n=nrm(cross(u,v));return[qb(u,cross(n,u),n),qb(v,cross(n,v),n)]};
const ik=(s,W,hint)=>{const S=mir(SH,s),d=add(W,S,-1),D=Math.min(Math.max(len(d),.2),l1+l2-.01),u=nrm(d),c=(l1*l1+D*D-l2*l2)/(2*l1*D),h=nrm(add(hint,u,-dot(hint,u))),E=add(add(S,u,l1*c),h,l1*Math.sqrt(Math.max(0,1-c*c))),r=frame(S,mir(EL,s),mir(WR,s)),n=frame(S,E,add(S,u,D)),q1=qm(n[0],qi(r[0])),q2=qm(n[1],qi(r[1]));return[q1,qm(qi(q1),q2)]};
const HR=add(EL,SH,-1),TAU=Math.PI*2,env=(t,D,a,b)=>ss(0,a,t)*(1-ss(D-b,D,t)),S1=Math.sin;
const setArm=(P,s,W,hint=HR,paw=Q0)=>{const S=s>0?'_L':'_R',[a,b]=ik(s,mir(W,s),mir(hint,s));P['arm'+S]={r:a};P['fore'+S]={r:b};P['paw'+S]={r:paw}};
const eyes=(P,c)=>{P.eye_L=P.eye_R={s:[1+.12*c,1-.88*c,1-.1*c]}},blink=(t,a)=>Math.exp(-(((t-a)/.06)**2));
const base=t=>{const w=TAU*t/6,b=S1(w*2),P={breath:{s:[1,1+.028*b,1+.01*b]},root:{t:[0,.03*S1(w),0],r:qa(X,.014*S1(w+1))},kelp:{t:[0,.03*S1(w),0],s:[1,1,1]},stone:{t:[0,.012*b,0],r:Q0},neck:{r:qa(Z,.02*b)},head:{r:qm(qa(F,.06*S1(w)),qa(Z,.05*S1(w+2)))},
  tail1:{r:qa(Y,.12*S1(w))},tail2:{r:qa(Y,.17*S1(w-.8))},tail3:{r:qa(Y,.22*S1(w-1.6))},kelp_L:{r:qa(Y,.07*S1(w+.5))},kelp_R:{r:qa(Y,.07*S1(w+2.6))}};
 for(const[S,s]of[['_L',1],['_R',-1]]){const wig=S1(w*2+s)*.5+S1(w*4+s*2)*.18;P['leg'+S]={r:qa(Z,.05*wig)};P['ankle'+S]={r:qa(X,s*.05*wig)};P['toes'+S]={r:qa(Z,.22*wig)};setArm(P,s,add(WR,[0,.012*b,0]))}
 eyes(P,Math.max(blink(t,1.7),blink(t,4.4),blink(t,4.68)));return P};
const clips={
 Idle:[6,base],
 // โยนหินสามรอบ
 Juggle:[3.7,t=>{const P=base(t),A=.35,T=.95,FL=.65,yh=.96;let y,op=0,rot=Q0,air=0,x=ss(0,A,t)*(1-ss(3.25,3.7,t))*.14;
  if(t<A)y=mix(.76,yh,ss(0,A,t));else if(t>=A+3*T)y=mix(yh,.76,ss(A+3*T,3.65,t));else{const k=Math.floor((t-A)/T),u=(t-A)-k*T;if(u<FL){const v=u/FL;y=yh+.66*4*v*(1-v);op=S1(Math.PI*v);air=op;rot=qa(k==1?X:Z,TAU*ss(0,1,v)*(k==2?-1:1))}else y=yh-.13*S1(Math.PI*(u-FL)/(T-FL))}
  P.stone={t:[x,y-.76,0],r:rot};const hy=op?yh-.12*op:y;for(const s of[1,-1])setArm(P,s,[WR[0]+x,hy-.06,WR[2]+.1*op],[-.5,.05,.5]);
  P.head={r:qa(Z,(.24-.36*air)*env(t,3.7,.3,.4))};eyes(P,0);return P}],
 // โบกมือ
 Wave:[2.9,t=>{const P=base(t),e=env(t,2.9,.5,.55),w=S1(TAU*1.7*(t-.45))*ss(.35,.7,t)*(1-ss(2.1,2.5,t)),W=mix3(WR,[.34+.25*w,1.0-.05*Math.abs(w),1.08],e);W[2]+=.12*S1(Math.PI*e);
  setArm(P,1,W,mix3(HR,[-.35,-.5,.8],e),qa(Z,-.3*w*e));P.head={r:qm(qa(F,.17*e+.05*w),qa(Y,.12*e))};P.root={t:[0,0,0],r:qa(X,.07*e)};eyes(P,Math.max(blink(t,1.1),blink(t,1.35)));return P}],
 // ถูแก้ม
 RubFace:[3.6,t=>{const P=base(t),e=env(t,3.6,.6,.6),f=ss(.5,.8,t)*(1-ss(2.8,3.1,t));for(const s of[1,-1]){const w=TAU*2*t+(s>0?0:Math.PI*.6),c=face(.4+.04*Math.cos(w)*f,-.2+.11*S1(w)*f,.09),W=mix3(WR,[c[0],c[1],c[2]],e);W[1]+=.2*S1(Math.PI*e);W[2]+=.1*S1(Math.PI*e);setArm(P,s,W,mix3(HR,[-.6,.15,.75],e))}
  P.head={r:qa(F,.09*S1(TAU*2*t)*f)};eyes(P,ss(.45,.65,t)*(1-ss(2.95,3.15,t)));return P}],
 // ตีขาว่ายน้ำ (วน)
 Swim:[1.2,t=>{const P=base(0),w=TAU*t/1.2;for(const[S,s]of[['_L',0],['_R',Math.PI]]){P['leg'+S]={r:qa(Z,.3+.3*S1(w+s))};P['ankle'+S]={r:qa(Z,.22+.3*S1(w+s-.9))};P['toes'+S]={r:qa(Z,.3*S1(w+s-1.7))}}
  P.tail1={r:qa(Z,.1*S1(w))};P.tail2={r:qa(Z,.16*S1(w-.9))};P.tail3={r:qa(Z,.2*S1(w-1.8))};P.root={t:[.03*S1(w*2),.012*S1(w*2+1),0],r:qa(X,.03*S1(w))};P.kelp={t:P.root.t,s:[1,1,1]};P.kelp_L={r:qa(Y,.28+.05*S1(w))};P.kelp_R={r:qa(Y,-.28+.05*S1(w))};return P}],
 // กลิ้งตัว
 Roll:[2,t=>{const P=base(t),e=ss(0,1,t/2),h=S1(Math.PI*e);P.root={t:[0,-.1*h,0],r:qa(X,TAU*e)};P.kelp={t:[0,-.1*h,0],s:[1,1+.2*h,1+.08*h]};P.head={r:qa(Z,.1*h)};eyes(P,ss(.25,.45,t)*(1-ss(1.5,1.75,t)));return P}]
};
// ---------- GLB ----------
const parts=[['fur',body,.86,0],['arms',arms,.86,0],['gloss',gloss,.12,0],['stone_mesh',stone,.6,0],['kelp_mesh',kelp,.7,1],['whiskers',wh,.5,0]],bin=[],views=[],acc=[];let off=0;
const NC={SCALAR:1,VEC3:3,VEC4:4,MAT4:16},push=(arr,type,ct,target,mm)=>{const b=Buffer.from(arr.buffer);views.push({buffer:0,byteOffset:off,byteLength:b.length,...(target?{target}:{})});acc.push({bufferView:views.length-1,componentType:ct,count:arr.length/NC[type],type,...mm});bin.push(b);off+=b.length;return acc.length-1};
const g={asset:{version:'2.0',generator:'otter build.mjs'},scene:0,scenes:[{nodes:[0]}],nodes:[],meshes:[],materials:[],skins:[],animations:[]};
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
const glb=Buffer.concat([top,hd(j.length,0x4E4F534A),j,hd(off,0x004E4942),...bin]);fs.writeFileSync('otter.glb',glb);fs.writeFileSync('model.js','window.OTTER="'+glb.toString('base64')+'"');console.log(J.length,'joints',Object.keys(clips).join(' '),(glb.length/1e6).toFixed(1)+' MB');
