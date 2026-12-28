// นากเก็บหอย: เกมบุคคลที่สาม ใช้ three.js   โมเดล: walk.js (ยืนสี่ขา) และ model.js (นอนหงายว่ายน้ำ)
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const $=i=>document.getElementById(i),{sin,cos,PI,hypot,exp,min,max,atan2,abs,sqrt,acos}=Math,TAU=PI*2;
const cl=(v,a=0,b=1)=>max(a,min(b,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,ang=a=>atan2(sin(a),cos(a)),ease=(r,d)=>1-exp(-r*d);
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

// ---------- ฉาก ----------
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true});R.setPixelRatio(min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const HAZE=0xbfe3dc,S=new T.Scene();S.fog=new T.Fog(HAZE,45,150);
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.35;
const cam=new T.PerspectiveCamera(48,1,.1,400);
const SUN=new T.Vector3(-.55,.62,.45).normalize(),sun=new T.DirectionalLight(0xffdfae,3.3);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:90});sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;S.add(sun,sun.target,new T.HemisphereLight(0xd9f4ff,0x8a9a6a,1.45));
const sky=new T.Mesh(new T.SphereGeometry(300,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{s:{value:SUN}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 s;varying vec3 v;void main(){vec3 n=normalize(v);float y=max(n.y,0.);vec3 c=mix(vec3(.75,.89,.86),vec3(.16,.55,.72),pow(y,.55));float d=max(dot(n,s),0.);c+=vec3(1.,.7,.35)*(pow(d,8.)*.25+pow(d,600.)*2.);
 float cl=sin(n.x*7./(y+.25)+1.)*sin(n.z*5./(y+.25)+2.)+.5*sin(n.x*17./(y+.3))*sin(n.z*13./(y+.3)+.7);c=mix(c,vec3(1.,.97,.9),smoothstep(.45,1.1,cl)*smoothstep(.04,.2,y)*.6);gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-1;S.add(sky);

// ---------- เกาะ ----------
const HILL=[-8,-6],LAG=[13,9],ISL=[[60,-14],[-20,60]],EDGE=84;
const shore=a=>37+4*sin(2*a+1)+2.5*sin(3*a+.5)+1.2*sin(7*a),beach=(d,k)=>d>0?k*(1-exp(-d*.17/k)):max(-5,d*.17);
const G=(x,z)=>{const d=shore(atan2(z,x))-hypot(x,z);let h=beach(d,2.4)+ss(6,20,d)*(.5*sin(x*.21+1)*cos(z*.19)+.35*sin(x*.4+z*.33));
 h+=3.6*exp(-((x-HILL[0])**2+(z-HILL[1])**2)/110)-4.6*exp(-((x-LAG[0])**2+(z-LAG[1])**2)/60);
 for(const i of ISL)h=max(h,beach(9-hypot(x-i[0],z-i[1]),1.5));return h};
{const n=240,g=new T.PlaneGeometry(200,200,n,n).rotateX(-PI/2),p=g.attributes.position,c=new Float32Array(p.count*3),C=new T.Color(),col=h=>new T.Color(h),bed=col(0x4d8f86),wet=col(0xb98f5c),sand=col(0xf0d49a),gr=col(0x7fae4a),gd=col(0x4f8a3c);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=G(x,z);p.setY(i,h);const v=.5+.5*sin(x*.9+sin(z*.7)*2)*sin(z*.8+1);
  C.copy(bed).lerp(wet,ss(-2.2,-.1,h)).lerp(sand,ss(.05,.45,h)).lerp(gr,ss(1.15,1.65,h+v*.25)).lerp(gd,ss(1.8,4.5,h)*.7+v*.15*ss(1.6,2,h));C.toArray(c,i*3)}
 g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;S.add(m)}
// น้ำ: สีและฟองตามความลึก
const U={t:{value:0}};
{const n=200,g=new T.PlaneGeometry(200,200,n,n).rotateX(-PI/2),p=g.attributes.position,a=new Float32Array(p.count);for(let i=0;i<p.count;i++)a[i]=G(p.getX(i),p.getZ(i));g.setAttribute('ht',new T.BufferAttribute(a,1));
 const m=new T.MeshPhongMaterial({color:0xffffff,shininess:140,specular:0x665a44,transparent:true});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);const w='uniform float t;varying vec2 wp;varying float hh;float wh(vec2 p){return .05*sin(p.x*.9+t)+.045*sin(p.y*1.2-t*.8+p.x*.5)+.02*sin(p.x*2.7-p.y*2.1+t*1.7);}\n';
  s.vertexShader='attribute float ht;'+w+s.vertexShader.replace('#include <beginnormal_vertex>','vec2 q=position.xz;float e=.1;vec3 objectNormal=normalize(vec3(wh(q-vec2(e,0.))-wh(q+vec2(e,0.)),2.*e,wh(q-vec2(0.,e))-wh(q+vec2(0.,e))));').replace('#include <begin_vertex>','vec3 transformed=position;transformed.y+=wh(position.xz)*smoothstep(0.,1.,-ht);wp=position.xz;hh=ht;');
  s.fragmentShader='uniform float t;varying vec2 wp;varying float hh;\n'+s.fragmentShader.replace('#include <color_fragment>',`float D=max(-hh,0.);vec3 wc=mix(vec3(.05,.46,.47),vec3(.008,.17,.24),smoothstep(0.,4.5,D));
  float n=sin(wp.x*1.3+sin(wp.y*.9+t*.4)*1.6)*sin(wp.y*1.5-t*.3);float fo=smoothstep(.55,1.,sin(D*9.-t*1.5+n*1.3))*exp(-D*2.6)+smoothstep(.12,.0,D+.05*n);
  fo+=.25*smoothstep(.93,1.,sin(wp.x*1.7+sin(wp.y*1.1+t*.5)*2.)*sin(wp.y*2.1+sin(wp.x*.8-t*.4)*2.));diffuseColor.rgb=mix(wc,vec3(1.),clamp(fo,0.,.9));diffuseColor.a=clamp(.52+D*.2+fo*.5,0.,.95);`)};
 const w=new T.Mesh(g,m);S.add(w);
 const far=new T.Mesh(new T.RingGeometry(99,300,64).rotateX(-PI/2),new T.MeshStandardMaterial({color:new T.Color(.012,.2,.27),roughness:.3}));far.position.y=-.06;S.add(far)}

// ---------- ของบนเกาะ ----------
const paint=(g,h,f)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const c=new T.Color(h),p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=f?f(p.getX(i),p.getY(i),p.getZ(i)):1;a[i*3]=c.r*k;a[i*3+1]=c.g*k;a[i*3+2]=c.b*k}g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const vm=({roughness,...o}={})=>new T.MeshLambertMaterial({vertexColors:true,...o}),add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);S.add(o);return o};
const solids=[],pines=[],near=(x,z,l,r)=>l.some(q=>hypot(q[0]-x,q[1]-z)<r);
const treeG=(n,r,h,c1)=>{const a=[paint(new T.CylinderGeometry(r*.13,r*.2,h*.3,8).translate(0,h*.12,0),0x6b4632)];for(let i=0;i<n;i++){const t=i/n,q=r*(1-t*.72),k=h*.42;a.push(paint(new T.ConeGeometry(q,k,11).translate(0,h*(.2+t*.68)+k*.5,0),c1,(x,y)=>.72+.5*cl((y-h*(.2+t*.68))/k)))}return mergeGeometries(a)};
// หอย: [x,z,สูงพิเศษ]
const pol=(a,d)=>{const r=shore(a)-d;return[cos(a)*r,sin(a)*r]};
const SP=[[...pol(.1,5)],[...pol(1.45,4)],[...pol(2.5,6),1.9],[...pol(3.6,4)],[...pol(4.6,7)],[...pol(5.5,5),1.9],[-20,4],[...LAG],[...pol(2.05,-13)],[...pol(5.0,-12)],[...ISL[0]],[...ISL[1]]];
{const g=treeG(3,1.9,6.2,0x3d7d46),g2=treeG(4,1.6,7.4,0x2f6c48),m=vm({flatShading:true}),gm=vm({flatShading:true,transparent:true,opacity:.22,depthWrite:false});let k=0;
 while(pines.length<30&&k++<900){const x=rnd()*72-36,z=rnd()*72-36,h=G(x,z);if(h<1.5||near(x,z,[HILL],9)||near(x,z,SP,4)||near(x,z,pines,4.5)||hypot(x+2,z-22)<7)continue;const s=.8+rnd()*.55,o=add(rnd()<.5?g:g2,m,x,h-.15,z);o.scale.setScalar(s);o.rotation.y=rnd()*TAU;pines.push([x,z,o,m,gm]);solids.push([x,z,.55*s])}
 const rg=[0,1,2].map(i=>{const q=new T.IcosahedronGeometry(1,1),p=q.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=1+.17*sin(x*4+i*2)+.14*sin(y*5+z*3+i);p.setXYZ(j,x*f*1.1,y*f*.75,z*f)}return paint(q,[0x9aa4a0,0xb3a892,0x7f8f96][i],(x,y)=>.75+.35*cl(y+.4))}),rm=vm({flatShading:true});k=0;let c=0;
 while(c<34&&k++<900){const a=rnd()*TAU,[x,z]=pol(a,-9+rnd()*22),h=G(x,z),s=.5+rnd()*rnd()*1.7;if(near(x,z,SP,3.5)||hypot(x+2,z-22)<7||near(x,z,pines,2.5))continue;const o=add(rg[c%3],rm,x,h+s*.2,z);o.scale.setScalar(s);o.rotation.set(rnd()*.4,rnd()*TAU,rnd()*.4);if(h>-1.6)solids.push([x,z,s*1.02,h+s*.9]);c++}
 // หญ้าและดอกไม้
 const inst=(g,m,n,ok,f)=>{const I=new T.InstancedMesh(g,m,n),d=new T.Object3D();let i=0,t=0;while(i<n&&t++<n*20){const x=rnd()*76-38,z=rnd()*76-38,h=G(x,z);if(!ok(h))continue;d.position.set(x,h,z);d.rotation.set(0,rnd()*TAU,0);d.scale.setScalar(.6+rnd()*.8);d.updateMatrix();I.setMatrixAt(i++,d.matrix);if(f)I.setColorAt(i-1,f())}I.count=i;I.receiveShadow=true;S.add(I)};
 const bl=[];for(let i=0;i<5;i++){const a=i*1.3,b=new T.ConeGeometry(.055,.55+.12*(i%3),3).translate(0,.25,0).rotateX(.25+.1*(i%2)).rotateY(a).translate(sin(a)*.1,0,cos(a)*.1);bl.push(paint(b,0x7fae4a,(x,y)=>.6+y*1.1))}
 inst(mergeGeometries(bl),vm({side:T.DoubleSide}),1500,h=>h>1.45);
 const fl=[paint(new T.SphereGeometry(.07,6,5).translate(0,.4,0),0xffd35c),paint(new T.CylinderGeometry(.015,.015,.4,4).translate(0,.2,0),0x5c8a3c)];for(let i=0;i<5;i++)fl.push(paint(new T.SphereGeometry(.1,6,4).scale(1,.35,1).translate(.13,.4,0).rotateY(i/5*TAU),0xffffff));
 inst(mergeGeometries(fl),vm(),170,h=>h>1.6,()=>new T.Color([0xffffff,0xffb3a0,0xffe08a][rnd()*3|0]));
 // กอสาหร่ายลอยน้ำ
 const kp=[];for(let i=0;i<9;i++){const a=i/9*TAU,L=1+.5*sin(i*5);kp.push(paint(new T.SphereGeometry(1,8,5).scale(L,.035,.17).translate(L*.95,.0,0).rotateY(a),i%2?0x6d8a26:0x97a83a))}const kg=mergeGeometries(kp),km=vm({roughness:.5});for(let i=0;i<26;i++){const a=i<4?.0:rnd()*TAU,[x,z]=i<3?[SP[7+i][0]+1.4,SP[7+i][1]+1]:pol(a,-8-rnd()*24);if(G(x,z)<-1){const o=add(kg,km,x,.05,z);o.rotation.y=rnd()*6;o.castShadow=false}}}
// ต้นคริสต์มาสบนเนิน ไฟติดตามจำนวนหอย
const TY=G(...HILL),xm=new T.Group(),lamps=[];xm.position.set(HILL[0],TY-.2,HILL[1]);S.add(xm);solids.push([...HILL,1.15]);
{const t=new T.Mesh(treeG(5,3,10,0x2b7a4b),vm({flatShading:true}));t.castShadow=t.receiveShadow=true;xm.add(t);
 for(let i=0;i<12;i++){const l=(i+.4)/12,a=i*2.4,r=3.05*(1-l*.8),b=new T.Mesh(new T.SphereGeometry(.24,14,10),new T.MeshStandardMaterial({color:0x5b6b60,roughness:.3}));b.position.set(cos(a)*r,2.3+l*6.6,sin(a)*r);xm.add(b);lamps.push(b)}}
const starS=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+PI/2,r=i%2?.42:1;starS[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}
const star=new T.Mesh(new T.ExtrudeGeometry(starS,{depth:.2,bevelSize:.08,bevelThickness:.08,bevelSegments:2}).translate(0,0,-.1),new T.MeshStandardMaterial({color:0x8a7a4a,roughness:.35}));star.position.y=11.7;star.castShadow=true;xm.add(star);const glow=new T.PointLight(0xffc860,0,30,1.4);glow.position.y=10;xm.add(glow);
const LC=[0xff6b4a,0xffc24b,0x6fd6ff,0xff9ec2];
// หอยเชลล์
const shellG=(()=>{const n=28,m=10,h=s=>{const P=[],C=[],I=[],a=new T.Color(0xff7d5a),b=new T.Color(0xfff0dc),c=new T.Color();for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const u=(i/n*2-1),t=u*1.15,r=j/m,rb=cos(u*PI*7);P.push(sin(t)*r*.72,cos(t)*r*.8-.42+.03*rb*r*(j==m),s*(.2*sin(PI*min(1,r*.93+.03))*(1-u*u*.6)+.022*rb*r));c.copy(a).lerp(b,ss(-.1,.9,rb)*.8);c.toArray(C,C.length);if(i&&j){const q=j*(n+1)+i,w=[q-n-2,q-n-1,q,q-n-2,q,q-1];s>0?I.push(...w):I.push(w[0],w[2],w[1],w[3],w[5],w[4])}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g};return mergeGeometries([h(1),h(-1)])})();
const beamM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying float y,q;void main(){y=uv.y;vec4 v=modelViewMatrix*vec4(position,1.);q=smoothstep(5.,14.,length(v.xz));gl_Position=projectionMatrix*v;}',fragmentShader:'varying float y,q;void main(){gl_FragColor=vec4(1.,.5,.16,pow(1.-y,1.3)*.55*q);}'}),beamG=new T.CylinderGeometry(.42,.42,9,20,1,true).translate(0,3.6,0);
const shells=SP.map(([x,z,up=0],i)=>{const o=new T.Group(),m=new T.Mesh(shellG,vm({side:T.DoubleSide,roughness:.4,emissive:0xff8a50,emissiveIntensity:.12}));m.castShadow=true;m.scale.setScalar(1.25);o.add(m,new T.Mesh(beamG,beamM));o.position.set(x,max(G(x,z),-.1)+1+up,z);S.add(o);return{o,m,got:false,y:o.position.y,i}});
// ปู
const crabs=[.75,1.9,3.1,4.15,5.95].map((a,i)=>{const o=new T.Group(),red=0xe4573d,p=[paint(new T.SphereGeometry(.5,16,10).scale(1.15,.6,.85).translate(0,.5,0),red,(x,y)=>.6+y*.6)];
 for(const s of[-1,1]){p.push(paint(new T.SphereGeometry(.24,10,8).scale(1,.8,1.2).translate(s*.72,.62,.55),0xf06a48),paint(new T.CylinderGeometry(.07,.09,.5,6).rotateX(1.2).translate(s*.62,.52,.3),red),paint(new T.CylinderGeometry(.035,.035,.26,6).translate(s*.17,.88,.3),red),paint(new T.SphereGeometry(.1,10,8).translate(s*.17,1.03,.32),0xffffff),paint(new T.SphereGeometry(.055,8,6).translate(s*.17,1.04,.4),0x120808));for(let k=0;k<3;k++)p.push(paint(new T.CylinderGeometry(.045,.03,.62,5).rotateZ(s*.9).translate(s*.72,.28,-.32+k*.24),0xc4432f))}
 const m=new T.Mesh(mergeGeometries(p),vm({roughness:.5}));m.castShadow=true;o.add(m);const[x,z]=pol(a,4.5);o.position.set(x,G(x,z),z);S.add(o);return{o,m,h:[x,z],t:[x,z],flip:0,w:i*3}});
// หยดน้ำและฝุ่น
const N=140,drop=new T.InstancedMesh(new T.SphereGeometry(.06,8,6),new T.MeshStandardMaterial({color:0xffffff,roughness:.2}),N),Dp=Array.from({length:N},()=>({l:0,p:new T.Vector3(0,-9,0),v:new T.Vector3(),g:0,s:1})),M4=new T.Matrix4(),v3=new T.Vector3(),CW=new T.Color(0xe6fbff),CS=new T.Color(0xf0d49a);let di=0;drop.frustumCulled=false;for(let i=0;i<N;i++)drop.setColorAt(i,CW);S.add(drop);
const spray=(x,y,z,n,f,c=CW)=>{while(n--){const i=di++%N,d=Dp[i];d.l=1;d.s=.6+Math.random();d.p.set(x+(Math.random()-.5)*.8,y,z+(Math.random()-.5)*.8);d.v.set((Math.random()-.5)*f,(.6+Math.random())*f,(Math.random()-.5)*f);d.g=min(y-.4,-.1);drop.setColorAt(i,c)}drop.instanceColor.needsUpdate=true};

// ---------- เสียง ----------
let ac=null,mute=false;const tone=(f,d=.15,o={})=>{if(!ac||mute)return;const t=ac.currentTime+(o.at||0),g=ac.createGain(),s=ac.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(o.v||.12,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(g).connect(ac.destination);s.start(t);s.stop(t+d)};
const wash=(d=.4,v=.16)=>{if(!ac||mute)return;const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.value=1500;g.gain.value=v;s.buffer=b;s.connect(f).connect(g).connect(ac.destination);s.start()};

// ---------- นาก ----------
const P={x:-2,y:0,z:22,yaw:.6,sp:0,vy:0,swim:false,ground:true,ph:0,mv:0,run:0,air:0,up:0,upT:0,pit:0,rol:0,enter:0,inv:0,kx:0,kz:0,idle:0},C={yaw:.6,pit:.3,d:9.5,drag:0,y:0};P.y=G(P.x,P.z);
const W={g:new T.Group(),J:{},rest:{}},O={g:new T.Group(),J:{},A:{}};S.add(W.g,O.g);W.g.rotation.order=O.g.rotation.order='YZX';
const LEG=[['arm_L','fore_L','paw_L',[.72,.86],[.58,.47],[.74,.15],.25,.5],['arm_R','fore_R','paw_R',[.72,.86],[.58,.47],[.74,.15],.75,.62],['leg_L','shin_L','foot_L',[-.8,.84],[-.52,.5],[-.92,.17],0,0],['leg_R','shin_R','foot_R',[-.8,.84],[-.52,.5],[-.92,.17],.5,.12]].map(([a,b,c,A,K,F,w,r],i)=>{const t=(p,q)=>atan2(q[1]-p[1],q[0]-p[0]),l=(p,q)=>hypot(q[1]-p[1],q[0]-p[0]);return{a,b,c,A,F,w,r,f:i<2,l1:l(A,K),l2:l(K,F),a1:t(A,K),a2:t(K,F),s:Math.sign(ang(t(A,K)-t(A,F)))}});
const inv=(p,c,t,r)=>{const x=p[0]-c[0]-t[0],y=p[1]-c[1]-t[1];return[x*cos(r)+y*sin(r)+c[0],-x*sin(r)+y*cos(r)+c[1]]},RP=[-.7,.95],CP=[0,1];
function pose(d){const J=W.J,t=U.t.value,m=P.mv,r=P.run,a=P.air,e=P.up,ph=P.ph,w=TAU*ph,br=sin(t*2.1);
 const duty=mix(.62,.42,r),step=mix(.72,1.0,r)*m,lift=mix(.2,.34,r)*m;
 const ty=-.07*m-.03*(1-m)+.012*br+m*(.03*(1-r)*sin(w*2)+.09*r*sin(w+.6))-.12*e,pr=m*r*.1*sin(w+1.2)*(1-a)+.98*e+a*cl(P.vy*.03,-.2,.25),pc=m*r*.2*sin(w-.4)*(1-a)-.1*e;
 J.root.position.set(W.rest.root.x,W.rest.root.y+ty,0);J.root.rotation.set(m*(1-r)*.06*sin(w),m*(1-r)*.07*sin(w),pr);J.chest.rotation.set(0,-m*(1-r)*.12*sin(w),pc);J.chest.scale.set(1,1+.012*br,1+.015*br);
 for(const L of LEG){const u=(ph+mix(L.w,L.r,r))%1;let x,y,k=0;if(u<duty){x=.5-u/duty;y=0}else{const v=(u-duty)/(1-duty);x=ss(0,1,v)-.5;y=sin(PI*v);k=-.7*sin(PI*min(1,v*1.4))}
  let fx=L.F[0]+x*step,fy=L.F[1]+y*lift;fx=mix(fx,L.F[0]+(L.f?.32:-.4),a);fy=mix(fy,L.F[1]+(L.f?.3:.16),a);k=mix(k*m,-.6,a);
  let q=inv([fx,fy],RP,[0,ty],pr);if(L.f)q=inv(q,CP,[0,0],pc);if(L.f&&e){q=[mix(q[0],L.A[0]+.42,e),mix(q[1],L.A[1]-.42,e)]}
  const dx=q[0]-L.A[0],dy=q[1]-L.A[1],D=cl(hypot(dx,dy),.2,L.l1+L.l2-.004),b=atan2(dy,dx),u1=b+L.s*acos(cl((L.l1**2+D*D-L.l2**2)/(2*L.l1*D),-1,1)),kx=cos(u1)*L.l1,ky=sin(u1)*L.l1,u2=atan2(sin(b)*D-ky,cos(b)*D-kx),r1=ang(u1-L.a1),r2=ang(u2-L.a2);
  J[L.a].rotation.set(0,0,r1);J[L.b].rotation.set(0,0,r2-r1);J[L.c].rotation.set(0,0,mix(k-r2-pr-(L.f?pc:0),-.4,L.f?e:0));
  if(L.f&&e){const z=L.a=='arm_L'?1:0;J[L.a].rotation.x=z*-.55*e;J[L.a].rotation.z+=z*1.5*e;J[L.b].rotation.z+=z*(.35+.45*sin(t*11))*e}}
 const lk=(1-m)*(1-e);J.neck.rotation.set(0,lk*.3*sin(t*.6)*ss(0,2,P.idle),-(pr+pc)*.45-.03*m*sin(w*2));J.head.rotation.set(lk*.12*sin(t*.43)+e*.12*sin(t*5),lk*.35*sin(t*.6-.3)*ss(0,2,P.idle),-(pr+pc)*.45+.05-.12*r*m);
 const tw=m?sin(w):0;J.tail1.rotation.set(0,.14*tw*m+.1*sin(t*1.1)*(1-m),.25*r*m+.3*a-.8*e);J.tail2.rotation.set(0,.2*sin(w-.8)*m+.14*sin(t*1.1-.7)*(1-m),.12*r*m-.05*e);J.tail3.rotation.set(0,.24*sin(w-1.6)*m+.18*sin(t*1.1-1.4)*(1-m),.1*m);
 const bk=max(...[1.7,4.4,4.68].map(q=>exp(-(((t%6-q)/.06)**2))),P.inv>1?1:0);J.eye_L.scale.y=J.eye_R.scale.y=1-.88*bk}
const LOW=/^(leg|ankle|toes|tail|breath|kelp_)/;let mx,upper,act=null,sw=0;
const play=n=>{if(!mx||act&&n!='Juggle')return;const a=O.A[n];if(a===act)return;(act||upper).fadeOut(.2);a.stopFading();a.reset().fadeIn(.2).play();act=a};
const load=(file,key)=>(async()=>{for(let i=0;i<4&&!window[key];i++)await new Promise(ok=>{const e=document.createElement('script');e.src=file+(i?'?r='+i:'');e.onload=e.onerror=ok;document.head.append(e)});if(!window[key])throw Error(file);const b=Uint8Array.from(atob(window[key]),c=>c.charCodeAt(0));window[key]=1;return new Promise((ok,no)=>new GLTFLoader().parse(b.buffer,'',ok,no))})();
const adopt=(g,o)=>{g.scene.traverse(m=>{if(m.isMesh){m.castShadow=m.name!='whiskers';m.receiveShadow=true;m.frustumCulled=false}else o.J[m.name]=m});o.g.add(g.scene)};
const ready=Promise.all([load('walk.js','WALK'),load('model.js','OTTER')]).then(([a,b])=>{adopt(a,W);W.rest.root=W.J.root.position.clone();adopt(b,O);O.g.visible=false;const kelp=O.g.getObjectByName('kelp_mesh');if(kelp)kelp.visible=false;
 mx=new T.AnimationMixer(b.scene);const c=Object.fromEntries(b.animations.map(q=>[q.name,q])),part=(q,l)=>new T.AnimationClip(q.name+l,q.duration,q.tracks.filter(k=>LOW.test(k.name)==l));
 upper=mx.clipAction(part(c.Idle,false)).play();O.A.idle=mx.clipAction(part(c.Idle,true)).play();O.A.swim=mx.clipAction(part(c.Swim,true)).play();for(const n of['Juggle','Roll']){const q=O.A[n]=mx.clipAction(part(c[n],false));q.setLoop(T.LoopOnce);q.clampWhenFinished=true}
 mx.addEventListener('finished',e=>{if(e.action!==act)return;act.fadeOut(.25);upper.reset().fadeIn(.25);act=null});$('go').disabled=false;$('go').textContent='เริ่มเล่น'}).catch(e=>{console.error(e);$('go').textContent='โหลดไม่สำเร็จ ลองรีเฟรชหน้า'});

// ---------- การควบคุม ----------
const K={},joy={x:0,y:0},MOVE={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
let state='menu',time=0,got=[],best=null,wantJump=0,wantAct=false;try{best=+localStorage.getItem('otter-best')||null}catch{}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||state!='play')return;if(e.target.tagName=='BUTTON'&&(e.code=='Space'||e.code=='Enter'))return;if(MOVE[e.code]||e.code=='Space')e.preventDefault();if(!e.repeat){if(e.code=='Space')wantJump=.15;if(e.code=='KeyE')wantAct=true}K[e.code]=true});
addEventListener('keyup',e=>K[e.code]=false);addEventListener('blur',()=>{for(const k in K)K[k]=false;joy.x=joy.y=0});
const setTouch=()=>document.body.classList.add('touch');if(matchMedia('(pointer:coarse)').matches)setTouch();addEventListener('touchstart',setTouch,{once:true,passive:true});
const cv=$('c');let dr=null;cv.addEventListener('pointerdown',e=>{dr=[e.pointerId,e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!dr||dr[0]!=e.pointerId||state!='play')return;C.yaw-=(e.clientX-dr[1])*.006;C.pit=cl(C.pit+(e.clientY-dr[2])*.004,.06,1.15);C.drag=1.6;dr=[e.pointerId,e.clientX,e.clientY]});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>dr=null);cv.addEventListener('wheel',e=>{C.d=cl(C.d+e.deltaY*.008,5.5,16);e.preventDefault()},{passive:false});
{const s=$('stick'),n=$('nub');let id=null;const mv=e=>{const b=s.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1,l=max(1,hypot(x,y));joy.x=x/l;joy.y=-y/l;n.style.transform=`translate(${joy.x*38}px,${-joy.y*38}px)`},end=e=>{if(e.pointerId!=id)return;id=null;joy.x=joy.y=0;n.style.transform=''};
 s.addEventListener('pointerdown',e=>{id=e.pointerId;s.setPointerCapture(id);mv(e)});s.addEventListener('pointermove',e=>e.pointerId==id&&mv(e));s.addEventListener('pointerup',end);s.addEventListener('pointercancel',end)}
$('jump').addEventListener('pointerdown',()=>wantJump=.15);$('act').addEventListener('pointerdown',()=>wantAct=true);
$('mute').onclick=()=>{mute=!mute;$('mute').setAttribute('aria-pressed',mute);$('mute').textContent=mute?'เปิดเสียง':'ปิดเสียง';$('mute').blur()};
let tt=0;const toast=(s,d=2.4)=>{$('toast').textContent=s;$('toast').classList.add('on');tt=d};
const fmt=s=>(s/60|0)+':'+String(s%60|0).padStart(2,'0');
const count=()=>{$('cnt').textContent=got.length+' / 12';lamps.forEach((l,i)=>{const on=i<got.length,c=LC[i%4];l.material.color.set(on?c:0x5b6b60);l.material.emissive.set(on?c:0);l.material.emissiveIntensity=1.1})};
const lit=on=>{star.material.color.set(on?0xffd257:0x8a7a4a);star.material.emissive.set(on?0xffb020:0);star.material.emissiveIntensity=1.3;glow.intensity=on?120:0};
function start(){Object.assign(P,{x:-2,z:22,yaw:.6,sp:0,vy:0,swim:false,ground:true,up:0,upT:0,inv:0,kx:0,kz:0,enter:0});P.y=G(P.x,P.z);Object.assign(C,{yaw:PI/2+.25,pit:.3,drag:0});P.yaw=C.yaw;got=[];time=0;shells.forEach(s=>{s.got=false;s.o.visible=true});count();lit(false);state='play';$('menu').hidden=true;$('hud').hidden=$('side').hidden=$('touch').hidden=false;
 try{ac??=new AudioContext();ac.resume()}catch{}toast('มองหาแสงสีส้ม หอยอยู่ตรงนั้น',3.5)}
$('go').onclick=()=>{$('go').blur();start()};$('again').onclick=()=>{$('again').blur();start()};
function win(){state='win';lit(true);P.upT=6;[523,659,784,1047,1319].forEach((f,i)=>tone(f,.5,{at:i*.13,type:'triangle'}));const rec=!best||time<best;if(rec){best=time;try{localStorage.setItem('otter-best',time)}catch{}}
 setTimeout(()=>{if(state!='win')return;$('mt').textContent='ดาวติดแล้ว!';$('ms').textContent=`ใช้เวลา ${fmt(time)} ${rec?'เป็นสถิติใหม่ของนาย':'สถิติดีที่สุดคือ '+fmt(best)}`;$('go').textContent='เล่นอีกรอบ';$('menu').hidden=false;$('hud').hidden=$('side').hidden=$('touch').hidden=true},3200)}

// ---------- แผนที่ ----------
const mc=$('map').getContext('2d'),mb=document.createElement('canvas');mb.width=mb.height=256;{const q=mb.getContext('2d'),im=q.createImageData(256,256);for(let j=0;j<256;j++)for(let i=0;i<256;i++){const h=G((i-128)/128*EDGE,(j-128)/128*EDGE),c=h<-1?[12,90,105]:h<0?[52,150,150]:h<1.3?[240,212,154]:[120,168,74];im.data.set([...c,255],(j*256+i)*4)}q.putImageData(im,0,0)}
const drawMap=()=>{mc.drawImage(mb,0,0);const m=v=>128+v/EDGE*128,dot=(x,z,r,c)=>{mc.beginPath();mc.arc(m(x),m(z),r,0,TAU);mc.fillStyle=c;mc.fill()};for(const s of shells)if(!s.got){dot(...[s.o.position.x,s.o.position.z],8,'#fff6e3');dot(s.o.position.x,s.o.position.z,6,'#f0552b')}
 mc.save();mc.translate(m(HILL[0]),m(HILL[1]));mc.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,r=i%2?5:12;mc.lineTo(cos(a)*r,sin(a)*r)}mc.fillStyle=got.length==12?'#ffd257':'#1f6b40';mc.fill();mc.restore();
 mc.save();mc.translate(m(P.x),m(P.z));mc.rotate(-P.yaw);mc.beginPath();mc.moveTo(14,0);mc.lineTo(-9,9);mc.lineTo(-5,0);mc.lineTo(-9,-9);mc.fillStyle='#3f291f';mc.strokeStyle='#fff6e3';mc.lineWidth=3;mc.closePath();mc.stroke();mc.fill();mc.restore()};

// ---------- เดินเกม ----------
function step(d){const t=U.t.value+=d;let ix=0,iy=0,run=false;
 if(state=='play'){time+=d;for(const k in MOVE)if(K[k]){ix+=MOVE[k][0];iy+=MOVE[k][1]}const l=hypot(ix,iy);if(l){ix/=l;iy/=l}run=K.ShiftLeft||K.ShiftRight;if(hypot(joy.x,joy.y)>.18){ix=joy.x;iy=joy.y;run=hypot(ix,iy)>.93}}
 else if(state=='menu'){iy=.9;C.yaw+=d*.32}
 const mag=min(1,hypot(ix,iy)),fast=P.swim?(run?7.2:4.6):(run?7:2.9),busy=P.upT>0&&state!='win';if(mag&&busy)P.upT=0;
 if(mag){const cy=state=='menu'?C.yaw+PI/2:C.yaw,wx=cos(cy)*iy+sin(cy)*ix,wz=-sin(cy)*iy+cos(cy)*ix;P.yaw+=ang(atan2(-wz,wx)-P.yaw)*ease(P.swim?4:run?6:8,d)}
 P.sp+=((state=='win'?0:mag*fast)-P.sp)*ease(P.ground||P.swim?7:2,d);if(P.sp<.02)P.sp=0;P.kx*=exp(-5*d);P.kz*=exp(-5*d);
 let nx=P.x+(cos(P.yaw)*P.sp+P.kx)*d,nz=P.z+(-sin(P.yaw)*P.sp+P.kz)*d;
 for(const s of solids){const top=s[3]??99;if(P.y>top)continue;for(const f of P.swim?[0]:[0,.95]){const cx=nx+cos(P.yaw)*f,cz=nz-sin(P.yaw)*f,q=hypot(cx-s[0],cz-s[1]),r=s[2]+.55;if(q<r&&q>1e-4){nx+=(cx-s[0])/q*(r-q);nz+=(cz-s[1])/q*(r-q)}}}
 const er=hypot(nx,nz);if(er>EDGE){nx*=EDGE/er;nz*=EDGE/er;if(state=='play'&&tt<=0)toast('ไกลไปแล้ว ว่ายกลับเข้าเกาะกัน')}
 P.x=nx;P.z=nz;let g=G(nx,nz);for(const s of solids)if(s[3]&&P.y>=s[3]-.05&&hypot(nx-s[0],nz-s[1])<s[2]+.4)g=max(g,s[3]);
 wantJump-=d;const surf=.05*sin(nx*.9+t)+.045*sin(nz*1.2-t*.8+nx*.5);
 if(P.swim){P.y+=(surf-P.y)*ease(9,d);if(g>-.6){P.swim=false;P.ground=true;P.vy=0;P.y=g;P.enter=.35;spray(P.x,.1,P.z,16,2.6);wash(.35)}else if(wantJump>0&&state=='play'){wantJump=0;play('Roll');P.sp+=2;spray(P.x,.1,P.z,14,2.4);wash(.4)}}
 else{if(wantJump>0&&P.ground&&state=='play'){wantJump=0;P.vy=7;P.ground=false;P.upT=0;tone(300,.16,{to:560,v:.07})}
  if(P.ground){if(P.y-g>.45)P.ground=false,P.vy=0;else P.y=mix(P.y,g,ease(22,d))}else{P.vy-=16*d;P.y+=P.vy*d;if(P.y<=g&&P.vy<=0){P.y=g;P.ground=true;if(g>-.2){spray(P.x,g+.1,P.z,8,1.5,CS);tone(130,.1,{to:70})}}}
  if(g<-.8&&P.y<-.35){P.swim=true;P.ground=false;P.enter=.55;act=act;spray(P.x,.1,P.z,34,3.6);wash(.6,.24)}}
 if(wantAct){wantAct=false;if(P.swim)play('Juggle');else if(P.ground&&P.sp<1){P.upT=2.6;tone(700,.12,{to:1100,v:.06});tone(800,.14,{to:1300,at:.16,v:.06})}}
 // ท่าทาง
 P.upT-=d;P.inv-=d;P.enter-=d;P.idle=P.sp<.1?P.idle+d:0;const L=mix(.72/.62,1/.42,P.run);P.ph=(P.ph+P.sp*d/L)%1;P.mv+=((P.sp>.15?1:0)-P.mv)*ease(9,d);P.run+=(ss(3.4,5.6,P.sp)-P.run)*ease(8,d);P.air+=((P.ground?0:1)-P.air)*ease(12,d);P.up+=((P.upT>0&&P.ground?1:0)-P.up)*ease(7,d);
 const fx=cos(P.yaw),fz=-sin(P.yaw),pt=P.ground?atan2(G(nx+fx*.8,nz+fz*.8)-G(nx-fx*.9,nz-fz*.9),1.7):P.pit*.9,rl=P.ground?atan2(G(nx-fz*.5,nz+fx*.5)-G(nx+fz*.5,nz-fx*.5),1):0;P.pit+=(cl(pt,-.6,.6)-P.pit)*ease(9,d);P.rol+=(cl(-rl,-.4,.4)-P.rol)*ease(9,d);
 if(mx){W.g.visible=!P.swim;O.g.visible=P.swim;const bl=P.inv>0&&(t*12|0)%2;
  if(P.swim){O.g.position.set(P.x,P.y+.02,P.z);O.g.rotation.set(PI*ss(0,.55,P.enter),P.yaw,0);sw+=((P.sp>.5?1:0)-sw)*ease(4,d);O.A.swim.setEffectiveWeight(sw);O.A.idle.setEffectiveWeight(1-sw);O.A.swim.timeScale=.7+P.sp*.13;mx.update(d);if(P.sp>1&&Math.random()<d*P.sp*2.2)spray(P.x-fx*2,.08,P.z-fz*2,2,1.5);if(bl)O.g.visible=false}
  else{W.g.position.set(P.x,P.y,P.z);W.g.rotation.set(P.rol,P.yaw,P.pit);pose(d);if(bl)W.g.visible=false;if(P.run>.6&&P.ground&&P.y>.1&&Math.random()<d*14)spray(P.x-fx,P.y+.05,P.z-fz,1,1.1,CS);if(P.ground&&P.y<-.05&&P.sp>.5&&Math.random()<d*12)spray(P.x,.05,P.z,2,1.6)}}
 // หอย
 for(const s of shells)if(!s.got){s.m.rotation.y=t*1.6+s.i;s.o.position.y=s.y+.12*sin(t*2+s.i);if(state=='play'&&hypot(s.o.position.x-P.x-fx*.6,s.o.position.z-P.z-fz*.6)<1.7&&abs(s.y-P.y-1)<1.15){s.got=true;s.o.visible=false;got.push(s.i);count();const n=got.length;tone(520+n*35,.12,{type:'triangle'});tone(780+n*50,.3,{at:.09,type:'triangle'});spray(P.x+fx,P.y+1,P.z+fz,12,2.6,CS);if(P.swim)play('Juggle');toast(n==12?'ครบแล้ว! พานากกลับไปที่ต้นคริสต์มาสบนเนิน':'ได้หอยตัวที่ '+n,n==12?5:1.5)}}
 if(state=='play'&&got.length==12&&hypot(P.x-HILL[0],P.z-HILL[1])<5&&P.ground)win();
 // ปู
 for(const c of crabs){c.o.visible=state!='menu';const o=c.o.position,dx=P.x-o.x,dz=P.z-o.z,q=hypot(dx,dz);c.flip-=d;if(c.flip<=0){const hunt=state=='play'&&!P.swim&&q<7&&P.inv<=0&&hypot(P.x-c.h[0],P.z-c.h[1])<11;if(!hunt&&hypot(c.t[0]-o.x,c.t[1]-o.z)<.4){const a=Math.random()*TAU,r=1+Math.random()*4;c.t=[c.h[0]+cos(a)*r,c.h[1]+sin(a)*r]}
   const tx=hunt?P.x:c.t[0],tz=hunt?P.z:c.t[1],l=hypot(tx-o.x,tz-o.z)||1,v=hunt?2.3:1.1,x=o.x+(tx-o.x)/l*v*d,z=o.z+(tz-o.z)/l*v*d;if(G(x,z)>-.15){o.x=x;o.z=z}else c.t=[...c.h];c.o.rotation.y+=ang(atan2(tx-o.x,tz-o.z)+(hunt?0:PI/2)-c.o.rotation.y)*ease(6,d);c.m.rotation.set(0,0,.07*sin(t*14+c.w));c.m.position.y=.04*abs(sin(t*14+c.w))}
  else{c.m.rotation.set(0,t*1.5,PI);c.m.position.y=.95}o.y=G(o.x,o.z);
  if(state=='play'&&!P.swim&&c.flip<=0&&q<1.35){if(!P.ground&&P.vy<0&&P.y>o.y+.3){c.flip=6;P.vy=6;tone(240,.2,{to:90,type:'square',v:.05});toast('ปูหงายท้อง!',1.4)}
   else if(P.inv<=0&&P.y<o.y+.8){P.inv=2;const k=q||1;P.kx=dx/k*11;P.kz=dz/k*11;tone(200,.3,{to:80,type:'sawtooth',v:.07});const i=got.pop();if(i!=null){shells[i].got=false;shells[i].o.visible=true;count();toast('โดนปูหนีบ! หอยตัวล่าสุดกลับไปที่เดิม')}else toast('โดนปูหนีบ! กระโดดเหยียบมันได้นะ')}}}
 // อนุภาค ดาว ข้อความ
 Dp.forEach((w,i)=>{if(w.l){w.v.y-=7*d;w.p.addScaledVector(w.v,d);if(w.p.y<w.g){w.l=0;w.p.y=-9}}drop.setMatrixAt(i,M4.makeScale(w.s,w.s,w.s).setPosition(w.p))});drop.instanceMatrix.needsUpdate=true;
 star.rotation.y=t*(state=='win'?2:.4);if(tt>0&&(tt-=d)<=0)$('toast').classList.remove('on');if(state=='play'){$('time').textContent=fmt(time);drawMap()}
 // กล้อง
 C.drag-=d;if(state=='play'&&mag&&C.drag<=0&&!dr)C.yaw+=sin(P.yaw-C.yaw)*1.15*d;if(state=='win')C.yaw+=d*.5;
 const dist=(state=='menu'?7.5:state=='win'?14:C.d)*(cam.aspect<.8?1.3:1),pi=state=='menu'?.2:state=='win'?.35:C.pit;C.y=mix(C.y,P.y+1.2+(state=='win'?3:0),ease(state=='menu'?20:7,d));
 let cx=P.x-cos(C.yaw)*cos(pi)*dist,cz=P.z+sin(C.yaw)*cos(pi)*dist,cy=max(C.y+sin(pi)*dist,max(G(cx,cz),0)+.7);cam.position.set(cx,cy,cz);cam.lookAt(P.x,C.y+(state=='menu'?-.4:.35),P.z);
 sky.position.copy(cam.position);sun.position.copy(SUN).multiplyScalar(45).add(v3.set(P.x,0,P.z));sun.target.position.set(P.x,0,P.z);
 for(const p of pines){const ax=P.x-cx,az=P.z-cz,u=cl(((p[0]-cx)*ax+(p[1]-cz)*az)/(ax*ax+az*az)),q=hypot(p[0]-cx-ax*u,p[1]-cz-az*u);p[2].material=q<1.9&&u<.93?p[4]:p[3]}}
const size=()=>{const w=innerWidth,h=innerHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?58:48;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
// เครื่องช้า: ลดความละเอียดทีละขั้น
const PM=min(devicePixelRatio,1.75);let pr=PM,ups=0,ft=0,fn=0;const tune=d=>{if(d>.25)return;ft+=d;if(++fn<45)return;const a=ft/fn;ft=fn=0;if(a>.027&&pr>.6){pr=max(.6,pr*.84);R.setPixelRatio(pr);size()}else if(a<.0125&&pr<PM&&ups<4){ups++;pr=min(PM,pr*1.1);R.setPixelRatio(pr);size()}};
const ck=new T.Clock();R.setAnimationLoop(()=>{const raw=ck.getDelta(),d=min(raw,.05);if(state!='menu'||!$('go').disabled)tune(raw);if(!window.HOLD)step(d);R.render(S,cam)});
ready.then(()=>window.game={P,C,K,G,shells,crabs,SP,solids,start,step,O,W,act:()=>act,got:()=>got,state:()=>state,snap:()=>R.render(S,cam),info:()=>R.info.render,pr:()=>pr});
