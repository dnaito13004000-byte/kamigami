// 舞台：石と金の祭壇、嵐の空、神殿の柱、光。色は、向かい合う2柱の属性で変わる
import {T,ADD,R,S,O,V,rnd,rand,uT,NOISE,tex,post,calmFX,tick,view,clamp} from './core.js';
export const TYPE={'天象':{k:'sky',c:'#6f9bff',d:'#1a1f86',l:'#8fc0ff',s1:[.32,.5,1.5],s2:[.1,.09,.3],em:'raiga'},'烈火':{k:'fire',c:'#ff5a24',d:'#5c1318',l:'#ff6a24',s1:[1.5,.36,.07],s2:[.12,.06,.2],em:'kagura'},'奔流':{k:'water',c:'#2fbdf0',d:'#07406f',l:'#3fc8ff',s1:[.08,.62,1.05],s2:[.03,.12,.24],em:'hayate'},'大地':{k:'earth',c:'#8fd84f',d:'#17501f',l:'#b8e86a',s1:[.5,.72,.16],s2:[.05,.13,.1],em:'kodama'},'神秘':{k:'myst',c:'#b066ff',d:'#3c1274',l:'#b070ff',s1:[.72,.22,1.25],s2:[.12,.05,.24],em:'oboro'}};
export const NONE={k:'none',c:'#ffe2a0',d:'#2a2446',l:'#ffe2a0',s1:[.9,.7,.4],s2:[.1,.09,.2],em:'raiga'};
// 並びの位置（盤面の座標）
export const ROW={c:2.62,p:-.74},SHR={c:1.32,p:.56},SX=1.4,HS=1.24,MS=1.02,SS=.42,PX=1.78,MIDY=.94;
const BW=5,BH=10.4,BY=-.9;

{const s=new T.Scene(),b=(c,i,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);s.add(m)};
 s.add(new T.Mesh(new T.SphereGeometry(20,16,12),new T.MeshBasicMaterial({color:'#15133a',side:T.BackSide})));b('#ffe2b0',7,0,9,5,9,.4,4);b('#7fb4ff',6,-9,2,5,.4,8,5);b('#ff9a62',4,9,1,4,.4,7,4);b('#fff',3,2,-6,10,6,2,.3);
 const pm=new T.PMREMGenerator(R);S.environment=O.environment=pm.fromScene(s,.03).texture;S.environmentIntensity=.42;O.environmentIntensity=.75}
const sun=new T.DirectionalLight('#ffe9cf',1.75);sun.position.set(-3.5,4.5,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4,right:4,top:6,bottom:-6,near:1,far:22});sun.shadow.radius=5;sun.shadow.bias=-.0008;S.add(sun);
export const bolt=new T.PointLight('#8fc0ff',0,14,1.6),fire=new T.PointLight('#ff6a24',5,9,1.8);fire.position.set(0,4.5,1.6);S.add(bolt,fire);
export const osun=new T.DirectionalLight('#fff3dc',1.9),orim=new T.PointLight('#8fc0ff',0,30,1.2);osun.position.set(-2,3,6);orim.position.set(0,0,3.5);O.add(osun,orim);

const boardMat=new T.MeshStandardMaterial({roughness:.62,metalness:1}),board=new T.Mesh(new T.PlaneGeometry(BW,BH),boardMat);board.position.set(0,BY,0);board.receiveShadow=true;S.add(board);
{const e=new T.Mesh(new T.BoxGeometry(BW+.24,BH+.24,.5),new T.MeshStandardMaterial({color:'#8a6a33',metalness:1,roughness:.35}));e.position.set(0,BY,-.262);S.add(e)}
const skyU={t:uT,fl:post.flash,c1:{value:new T.Color()},c2:{value:new T.Color()}};
const sky=new T.Mesh(new T.PlaneGeometry(18,11),new T.ShaderMaterial({uniforms:skyU,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t,fl;uniform vec3 c1,c2;'+NOISE+`
 void main(){vec2 p=(v-vec2(.5,.38))*vec2(8.,6.);float w=fb(p*.7+vec2(t*.03,0.));float c=fb(p+vec2(w*2.4-t*.05,w*1.6));float d=smoothstep(.3,.74,c);float g=exp(-dot(p*vec2(.45,1.),p*vec2(.45,1.))*.5);
 vec3 o=mix(vec3(.012,.01,.05),c2,d);o+=c1*g*(.1+d*d*1.3);o+=c1.gbr*pow(d,3.)*.16;o+=vec3(.5,.7,1.6)*fl*9.*d;gl_FragColor=vec4(o*o*1.1+o*.16,1.);}`}));sky.position.set(0,7.6,-2.4);sky.rotation.x=1;sky.renderOrder=-9;S.add(sky);
tex('b3/sky.webp').then(t=>{const bg=new T.Mesh(new T.SphereGeometry(42,32,16),new T.MeshBasicMaterial({map:t,side:T.BackSide,color:'#4a4a7c',fog:false}));bg.rotation.set(1.2,0,0);bg.renderOrder=-10;S.add(bg)});
{const st=new T.MeshStandardMaterial({color:'#7d6f86',roughness:.85}),go=new T.MeshStandardMaterial({color:'#caa050',metalness:1,roughness:.35});
 for(const [x,y,h] of[[-2.05,5.05,2.5],[2.05,5.05,2.5],[-1.2,6,2.2],[1.2,6,1.25]]){const q=new T.Group(),sp=new T.Shape();for(let i=0;i<=64;i++){const a=i/64*6.2832,r=.235-.022*Math.abs(Math.sin(a*8));sp[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  q.add(new T.Mesh(new T.ExtrudeGeometry(sp,{depth:h,bevelEnabled:false}),st));const add=(z,w,t,m)=>{const e=new T.Mesh(new T.BoxGeometry(w,w,t),m);e.position.z=z;q.add(e)};add(.02,.66,.16,st);add(.14,.56,.08,go);if(h>2){add(h,.56,.07,go);add(h+.12,.68,.16,st)}q.position.set(x,y,-.9);S.add(q)}}
// 中央の紋：脈打つ光。手番の側の色に寄る
export const haloU={t:uT,k:{value:1},c:{value:new T.Color('#5a8cff')},s:{value:0}};
const halo=new T.Mesh(new T.PlaneGeometry(4.3,4.3),new T.ShaderMaterial({uniforms:haloU,transparent:true,depthWrite:false,...ADD,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t,k,s;uniform vec3 c;void main(){float r=length(v),a=atan(v.y,v.x);float g=exp(-abs(r-.89)*52.)+.45*exp(-abs(r-.55)*66.);g*=.5+.5*sin(a*3.+t*1.1);float h=.35+.9*smoothstep(-.35,.35,-v.y*s);g*=h;gl_FragColor=vec4(c*g*k*.95,1.);}'}));halo.position.set(0,MIDY,.012);S.add(halo);

let A=NONE,F=NONE,haloC=new T.Color('#5a8cff');
function paint(me,foe,e1,e2){const w=1024,h=Math.round(w*BH/BW),mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},C=mk(),M=mk(),g=C.getContext('2d'),m=M.getContext('2d');
 const X=x=>(x/BW+.5)*w,Y=y=>(BY+BH/2-y)/BH*h,K=w/BW,q=g.createLinearGradient(0,0,0,h),mid=Y(MIDY)/h;
 q.addColorStop(0,foe.d);q.addColorStop(mid-.1,foe.d);q.addColorStop(mid,'#16125a');q.addColorStop(mid+.1,me.d);q.addColorStop(1,'#0c0a38');g.fillStyle=q;g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=`rgba(${rand()<.5?'0,0,12':'170,165,230'},${rnd(.015,.055)})`;const r=rnd(1,26);g.beginPath();g.ellipse(rnd(0,w),rnd(0,h),r,r*rnd(.2,.8),rnd(0,3),0,7);g.fill()}
 g.strokeStyle='rgba(160,165,240,.14)';for(let i=0;i<38;i++){let x=rnd(0,w),y=rnd(0,h);g.lineWidth=rnd(.6,2);g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++)g.lineTo(x+=rnd(-50,50),y+=rnd(-50,50));g.stroke()}
 m.fillStyle='#00b000';m.fillRect(0,0,w,h);
 const both=f=>{g.strokeStyle='#d9a94e';g.fillStyle='#d9a94e';f(g);m.strokeStyle='#0046ff';m.fillStyle='#0046ff';f(m)};
 both(c=>{c.lineWidth=9;c.strokeRect(26,26,w-52,h-52);c.lineWidth=3;c.strokeRect(46,46,w-92,h-92);
  const cx=w/2,cy=Y(MIDY),r1=2.02*K*.98;c.lineWidth=7;c.beginPath();c.arc(cx,cy,r1,0,7);c.stroke();c.lineWidth=2.5;c.beginPath();c.arc(cx,cy,r1-22,0,7);c.stroke();c.beginPath();c.arc(cx,cy,1.18*K,0,7);c.stroke();
  for(let i=0;i<60;i++){const a=i/60*6.2832,l=i%5?14:38;c.lineWidth=i%5?2:5;c.beginPath();c.moveTo(cx+Math.cos(a)*(r1-28),cy+Math.sin(a)*(r1-28));c.lineTo(cx+Math.cos(a)*(r1-28-l),cy+Math.sin(a)*(r1-28-l));c.stroke()}
  c.lineWidth=3;c.beginPath();c.moveTo(60,cy);c.lineTo(cx-r1-14,cy);c.moveTo(cx+r1+14,cy);c.lineTo(w-60,cy);c.stroke();
  for(const x of[60,w-60]){c.beginPath();c.moveTo(x,cy-13);c.lineTo(x+13,cy);c.lineTo(x,cy+13);c.lineTo(x-13,cy);c.fill()}
  for(const [x,y,s,t] of[[46,46,1,1],[w-46,46,-1,1],[46,h-46,1,-1],[w-46,h-46,-1,-1]]){c.lineWidth=4;for(const r of[60,92,124]){c.beginPath();c.arc(x,y,r,s>0?(t>0?0:-1.5708):(t>0?1.5708:3.1416),s>0?(t>0?1.5708:0):(t>0?3.1416:4.7124));c.stroke()}}
  // カードを置く場所の枠
  c.globalAlpha=.55;c.lineWidth=2.5;const box=(x,y,s)=>{const W=s*K*1.08,H=s*1.5*K*1.06,k=W*.13,L=X(x)-W/2,T0=Y(y)-H/2;c.beginPath();c.moveTo(L+k,T0);c.lineTo(L+W-k,T0);c.lineTo(L+W,T0+k);c.lineTo(L+W,T0+H-k);c.lineTo(L+W-k,T0+H);c.lineTo(L+k,T0+H);c.lineTo(L,T0+H-k);c.lineTo(L,T0+k);c.closePath();c.stroke()};
  for(const s of 'cp'){box(0,ROW[s],HS);box(-SX,ROW[s],MS);box(SX,ROW[s],MS)}c.globalAlpha=1});
 g.globalAlpha=.34;if(e2)g.drawImage(e2,w/2-130,Y(4.35)-10,260,260);g.globalAlpha=.4;if(e1)g.drawImage(e1,w/2-230,Y(-3.1)-230,460,460);
 return[C,M]}
export async function theme(me,foe){A=TYPE[me]||NONE;F=TYPE[foe]||NONE;const [e1,e2]=await Promise.all([A,F].map(x=>tex('art/emblem_'+x.em+'.webp').then(t=>t&&t.image)));const [C,M]=paint(A,F,e1,e2);
 for(const k of ['map','roughnessMap'])if(boardMat[k])boardMat[k].dispose();const a=new T.CanvasTexture(C),b=new T.CanvasTexture(M);a.colorSpace=T.SRGBColorSpace;a.anisotropy=8;b.anisotropy=4;boardMat.map=a;boardMat.roughnessMap=boardMat.metalnessMap=b;boardMat.needsUpdate=true;R.initTexture(a);R.initTexture(b);[C,M].forEach(c=>c.width=c.height=1);
 skyU.c1.value.setRGB(...F.s1);skyU.c2.value.setRGB(...F.s2);fire.color.set(F.l)}
export const turnGlow=mine=>{haloC.set(mine===null?'#c9a45a':mine?A.c:F.c);haloU.s.value=mine===null?0:mine?1:-1};
export const themes=()=>[A,F];
let dimK=0;export const stage={dim:0};
tick.push(dt=>{haloU.c.value.lerp(haloC,1-Math.exp(-dt*4));dimK+=(stage.dim-dimK)*(1-Math.exp(-dt*10));const k=1-.72*dimK;sun.intensity=1.75;boardMat.color.setScalar(k);boardMat.envMapIntensity=k;haloU.k.value=k;fire.intensity=(5+Math.sin(uT.value*9)*.8+Math.sin(uT.value*23)*.5)*k});
