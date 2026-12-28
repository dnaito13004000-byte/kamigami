// 山札を切る：手前に大きく出して、二つに分け、反らせて噛み合わせ、アーチにして落とし、ひねって揃える
import {T,O,V,view,anim,tw,wait,oAt,oScale,clamp,scr,clock} from './core.js';
import {backTex} from './card.js';
import {plate,se} from './fx.js';
const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1),io=x=>x*x*(3-2*x),out=x=>1-(1-x)**3;
const L=1.2,B=.83,th=.0118;let geo=null;
function shape(){if(geo)return geo;const r=.07,xs=[];for(let i=0;i<=5;i++)xs.push(-L/2+r*(1-Math.cos(i/5*Math.PI/2)));for(let i=1;i<15;i++)xs.push(-L/2+r+(L-2*r)*i/15);for(let i=5;i>=0;i--)xs.push(L/2-r*(1-Math.cos(i/5*Math.PI/2)));
 const hw=x=>{const d=Math.min(x+L/2,L/2-x);return d>=r?B/2:B/2-r+Math.sqrt(Math.max(0,r*r-(r-d)*(r-d)))},P=[],N=[],U=[],gr=[],quad=(a,b,c,d,n)=>{for(const q of[a,b,c,a,c,d]){P.push(...q);N.push(...n);U.push(q[2]/B+.5,q[0]/L+.5)}};
 for(const top of[1,0]){const s0=P.length/3,y=top?th/2:-th/2,m=[0,top?1:-1,0];for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],p=[a,y,hw(a)],q=[b,y,hw(b)],u=[b,y,-hw(b)],v=[a,y,-hw(a)];top?quad(p,q,u,v,m):quad(v,u,q,p,m)}gr.push([s0,P.length/3-s0,0])}
 {const s0=P.length/3;for(const z of[1,-1])for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],m=[0,0,z],p=[a,-th/2,z*hw(a)],q=[b,-th/2,z*hw(b)],u=[b,th/2,z*hw(b)],v=[a,th/2,z*hw(a)];z>0?quad(p,q,u,v,m):quad(q,p,v,u,m)}
  for(const e of[-1,1]){const x=e*L/2,w=hw(x),m=[e,0,0],p=[x,-th/2,-w],q=[x,-th/2,w],u=[x,th/2,w],v=[x,th/2,-w];e<0?quad(p,q,u,v,m):quad(q,p,v,u,m)}gr.push([s0,P.length/3-s0,1])}
 return geo={P:new Float32Array(P),N:new Float32Array(N),U:new Float32Array(U),gr}}
let mats=null;const mat=()=>mats||(mats=[new T.MeshStandardMaterial({map:backTex,metalness:.25,roughness:.42,envMapIntensity:.6}),new T.MeshStandardMaterial({color:'#e9dfc8',metalness:.1,roughness:.6})].map(m=>{m.onBeforeCompile=q=>{q.vertexShader='attribute vec2 aB;\n'+q.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat bq=aB.x*(position.x-aB.y);objectNormal=vec3(objectNormal.x*cos(bq)-objectNormal.y*sin(bq),objectNormal.x*sin(bq)+objectNormal.y*cos(bq),objectNormal.z);').replace('#include <begin_vertex>','vec3 transformed=position;if(abs(aB.x)>.001){transformed.x=aB.y+sin(bq)/aB.x-position.y*sin(bq);transformed.y=(1.-cos(bq))/aB.x+position.y*cos(bq);}')};m.customProgramCacheKey=()=>'bendy';return m}));
const ob=new T.Object3D();
function deck(n){const s=shape(),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(s.P,3));g.setAttribute('normal',new T.BufferAttribute(s.N,3));g.setAttribute('uv',new T.BufferAttribute(s.U,2));s.gr.forEach(q=>g.addGroup(...q));const ab=new T.InstancedBufferAttribute(new Float32Array(n*2),2);ab.setUsage(T.DynamicDrawUsage);g.setAttribute('aB',ab);const m=new T.InstancedMesh(g,mat(),n);m.frustumCulled=false;const G=new T.Group();G.add(m);O.add(G);
 return{G,n,put(i,x,y,z,yaw,b,pv){ob.position.set(x,y,z);ob.rotation.set(0,yaw,0);ob.updateMatrix();m.setMatrixAt(i,ob.matrix);ab.setXY(i,b,pv)},done(){m.instanceMatrix.needsUpdate=ab.needsUpdate=true},free(){O.remove(G);g.dispose();m.dispose()}}}
// u：秒。切る動きそのもの（いまのゲームの切り方と同じ）
function pose(d,u){const n=d.n,h2=n/2,H=th*1.14,sp=io(seg(u,.46,.76)),bd=io(seg(u,.72,.98)),pu=io(seg(u,1.66,1.86)),tw_=Math.sin(Math.PI*seg(u,2.24,2.62));
 for(let i=0;i<n;i++){const lf=i%2===0,s=lf?-1:1,j=i>>1,r=out(seg(u,1+.58*i/n,1.1+.58*i/n)),y0=(lf?j:h2+j)*H,y1=j*H;let x=s*L*.53*sp,y=y0+(y1-y0)*sp+Math.sin(sp*Math.PI)*(lf?0:.28),b=1.25/L*bd*(1-r),pv=s*L/2;
  if(u>=1){x=s*(L*.53+(L*.36-L*.53)*r);y=y1+(i*H-y1)*r}
  if(u>=1.66){x=s*L*.36*(1-pu);y=i*H;const a=io(seg(u,1.84,2))*(1-out(seg(u,2.02+.2*i/n,2.1+.2*i/n)));b=-1.5/L*a;pv=0;if(a>0)y+=(1-Math.cos(.75*a))/(1.5/L*a)}
  d.put(i,x,y,(lf?-1:1)*.012*(1-pu),((i/n-.5)*2.6)*tw_+s*-.1*sp*(1-r)*(u<1.66?1:0),b,pv)}d.done()}
const SND=[[0,'shLift'],[.46,'shSplit'],[.72,'shBend'],[1,'shRiffle'],[1.66,'shPush'],[1.84,'shFall'],[2.24,'shTwist']];
// mine・foe：それぞれの山札が最後に収まる場所（盤面の座標）と色
export async function shuffle(mine,foe,cols){const END=2.66,W0=view.w,H0=view.h,base=Math.min(1,oScale(W0*.93)/(L*2.12)),D=[{d:deck(36),p:mine,c:cols[0],y:.6,s:base,dl:0,v:1,from:1},{d:deck(24),p:foe,c:cols[1],y:.2,s:base*.56,dl:.1,v:.0,from:-1}];
 for(const o of D){o.at=oAt(W0/2,H0*o.y);o.off=V(0,o.from*-3.4,0);const c=new T.Color(o.c).multiplyScalar(.55);plate('rune',V(o.at.x,o.at.y-.1*o.s,-1.2),1.42*o.s,2.9,c,{scene:O,flat:1,z:-1.2,ro:-5})}
 view.veilT=1;let k0=0;await tw(END,k=>{const t=k*END;while(k0<SND.length&&t>=SND[k0][0]){se(SND[k0][1],1);k0++}
  for(const o of D){const u=Math.max(0,t-o.dl),e=io(seg(u,0,.44));pose(o.d,u);o.d.G.position.copy(o.at).addScaledVector(o.off,1-e);o.d.G.position.y-=.12*o.s;o.d.G.rotation.set(.78,(1-e)*1.9,0,'XYZ');o.d.G.scale.setScalar(o.s)}});
 // 切り終えたら、盤面の置き場所へ
 view.veilT=0;se('dash',.5);await tw(.36,k=>{const e=io(k);for(const o of D){const [x,y]=scr(o.p),q=oAt(x,y);o.d.G.position.lerpVectors(o.at,q,e);o.d.G.rotation.set(.78+(1.05-.78)*e,Math.PI/2*e,0,'XYZ');o.d.G.scale.setScalar(o.s+(oScale(W0*.11)/B*.98-o.s)*e)}});D.forEach(o=>o.d.free())}
