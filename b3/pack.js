// パック開封：パックを選ぶ → 封をなぞって切る → 1枚ずつめくる → 結果。10連は10個まとめて切る
import {T,ADD,O,V,view,back,anim,tw,wait,eo,ei,io,tick,uT,NOISE,tex,img,imgFree,rnd,clamp,oAt,oScale,onSize,clock,$} from './core.js';
import {TYPE,orim} from './stage.js';
import {mkCard,drop,paint,drawFull,colOf,typeOf,srcOf,godSrc,FOIL,backTex} from './card.js';
import {plate,ribbon,kill,se,flash} from './fx.js';
import {oBurst,oZig} from './ofx.js';
import {kindOf} from './view.js';
import {THUMB} from './thumbs.js';
import * as ui from './ui.js';
import {world,eye} from './world.js';
const el=$('#pack'),gl=$('#gl'),FORM={N:0,R:1,SR:2};
const PK=[{no:1,body:'art/pack3d-body.webp?v=2',col:'#a98bff',sub:'第1弾'},{no:2,body:'art/pack3d-body-2.webp?v=2',col:'#5fd0e0',sub:'第2弾'}];
const DK=.16;let on=0,mode='',sel=0,x=0,rx=0,ry=0,aim={x:0,y:0},G=null,PM=[],shown=[],pk=0,pkT=0,d=null,busy=0,gen=0,nav=()=>{};
export const setNav=f=>nav=f;
const isHero=q=>!!(GOD_CARDS[q[0]]&&HERO_IDS.includes(q[0])),rankOf=q=>isHero(q)?(heroForm(q)==='SR'?'SR':heroForm(q)==='R'?'HR':'H'):cardRarity(q[0]);
const keyOf=q=>typeof q[0]==='number'?'g'+q[0]:q[0],nameOf=q=>isHero(q)?stageOf(q[0],FORM[heroForm(q)]).name:cardLabel(keyOf(q));
const RK={N:'ノーマル',U:'アンコモン',R:'レア',H:'主神',HR:'主神　レア',SR:'主神　スーパーレア'};
const drawQ=(q,o={})=>(g,w)=>isHero(q)?drawFull(g,w,q[0],{st:FORM[heroForm(q)],...o}):drawFull(g,w,q[0],o);
const srcQ=q=>isHero(q)?godSrc(q[0],FORM[heroForm(q)],1):srcOf(q[0]);
const foilQ=q=>({SR:1,HR:.45,H:.14,R:.45,U:.14,N:0})[rankOf(q)];

// ---------- パックの形 ----------
// 封と封のあいだの表紙はカードと同じ 2:3。カードはパックの幅の IN 倍で中に入っていて、出てくるときも同じ大きさ
const PKD=.1,PKR=.07,W3=3,HB=W3*1740/1080,HT=W3*130/1080,SEAL=HB*120/1740,FY=-HT/2+SEAL/2,IN=.93,PH=1870/1080;
function packGeo(w,h,seal,sg){const cut=(L,r0,r1,n)=>{const a=[];for(let i=0;i<=8;i++)a.push(r0*(1-Math.cos(i/8*Math.PI/2)));for(let i=1;i<n;i++)a.push(r0+(L-r0-r1)*i/n);for(let i=8;i>=0;i--)a.push(L-r1*(1-Math.cos(i/8*Math.PI/2)));return a};
 const rt=.12,X=cut(w,PKR,PKR,6),Y=[0,seal*.5,...cut(h-seal,rt,rt,8).map(y=>y+seal)],P=[],U=[],I=[],nx=X.length,q=(d,r)=>{const t=Math.min(1,Math.max(0,d/r));return Math.sqrt(1-(1-t)*(1-t))};
 for(const y of Y)for(const x of X){const z=y<=seal?0:q(Math.min(x,w-x),PKR)*q(Math.min(y-seal,h-y),rt)*PKD;P.push(x-w/2,y-h/2,(z+.002)*sg);U.push(x/w,y/h)}
 for(let j=0;j<Y.length-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,e=c+1;sg>0?I.push(a,b,e,a,e,c):I.push(a,e,b,a,c,e)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<3;j++)for(let i=0;i<nx;i++)n.setXYZ(j*nx+i,0,0,sg);return g}
let gF=null,gB=null,gT=null;
const PF=`varying vec2 u;varying vec3 nw,nl;uniform sampler2D m;uniform float t,sel,strip,sr;uniform vec3 c;
void main(){vec4 a=texture2D(m,u);if(a.a<.5)discard;vec3 n=normalize(nw);float f=smoothstep(.2,.7,abs(nl.z));float s=clamp(1.+1.2*(-.42*n.x+.5*n.y+.76*n.z-.76),.35,1.3);
 // 側面は藍の無地。表は絵のまま、金の封は筋に沿って光る
 vec3 side=vec3(.035,.026,.16)*(.5+1.6*max(0.,-n.x)+.9*max(0.,n.y))+vec3(.5,.5,.8)*pow(max(0.,-n.x*.72+n.z*.69),14.)*.3;vec3 q=mix(side,a.rgb*s,f);
 float gold=max(strip,smoothstep(.0712,.0662,u.y));float rg=abs(fract(u.x*46.)-.5)*2.;q+=gold*vec3(1.,.80,.42)*pow(max(0.,1.-abs(n.x*2.2+(rg-.5)*.55+.18*sin(t*.7))),7.)*.5*f;
 float ph=u.x*1.3+u.y*.9+n.x*4.2+n.y*2.;vec3 rb=.5+.5*cos(6.2832*(ph+vec3(0.,.33,.67)));float gl=exp(-pow((u.x+u.y*.5-.75-n.x*2.4-n.y*.8)*4.2,2.));q+=(rb*.55+.45)*gl*(.13+.25*dot(a.rgb,vec3(.33)))*f;
 q=mix(vec3(dot(q,vec3(.3,.59,.11)))*.35,q,sel);gl_FragColor=vec4(q,0.);}`;
const PVX=s=>'varying vec2 u;varying vec3 nw,nl;uniform float k;void main(){u=uv;nl=normal;vec3 p=position,n=normal;'+(s?'float q=max(0.,k*1.05-uv.x);p.x+=q*q*.9;p.y+=q*q*1.5+q*.12;p.z+=q*1.15*sin(min(2.4,q*3.2));n=normalize(vec3(-q*1.6,-q*.5,1.));':'')+'nw=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
function mkPack(i,tb,tt){const g=new T.Group(),U=()=>({m:{value:tb},t:uT,k:{value:0},sel:{value:1},strip:{value:0},sr:{value:0},c:{value:new T.Color(PK[i].col)}}),M=(o,s)=>new T.ShaderMaterial({uniforms:Object.assign(U(),o),vertexShader:PVX(s),fragmentShader:PF,side:s?T.DoubleSide:T.FrontSide});
 const f=new T.Mesh(gF,M({})),b=new T.Mesh(gB,M({})),st=new T.Mesh(gT,M({m:{value:tt},strip:{value:1}},1));f.position.y=b.position.y=-HT/2;st.position.y=HB/2-.004;st.frustumCulled=false;g.add(f,b,st);const c={g,f,b,st,i,k:0,mats:[f,b,st].map(q=>q.material),sel(v){this.mats.forEach(m=>m.uniforms.sel.value=v)},cut(v){this.k=v;st.material.uniforms.k.value=v},free(){O.remove(g);this.mats.forEach(m=>m.dispose())}};O.add(g);return c}
// 切る位置を示す光の線
const seam=new T.Mesh(new T.PlaneGeometry(W3*1.12,.5),new T.ShaderMaterial({uniforms:{t:uT,k:{value:0},a:{value:0}},transparent:true,depthTest:false,depthWrite:false,...ADD,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t,k,a;void main(){float x=(v.x-.5)*1.12+.5,y=(v.y-.5)*2.;float in_=smoothstep(0.,.03,x)*smoothstep(1.,.97,x);float run=fract(t*.55);float hd=exp(-pow((x-run*1.3+.15)*7.,2.));float l=exp(-y*y*90.)*(.42+1.5*hd)+exp(-y*y*7.)*hd*.55;gl_FragColor=vec4(vec3(1.,.88,.55)*l*in_*step(k,x)*a,1.);}'}));seam.renderOrder=12;seam.visible=false;O.add(seam);

// ---------- 背景（神域）。暗くするのも光らせるのも背景だけ ----------
const BU={a:{value:null},b:{value:null},dk:back.dk,w:back.w};

export async function packReady(){const [a,b,t]=await Promise.all([...PK.map(q=>tex(q.body)),tex('art/pack3d-top.webp')]);if(!a||!b||!t)return false;if(!gF){BU.a.value=a;BU.b.value=b;gF=packGeo(W3,HB,SEAL,1);gB=packGeo(W3,HB,SEAL,-1);gT=new T.PlaneGeometry(W3,HT,48,3)}return true}

// ---------- 出入り ----------
const freeCards=()=>{shown.forEach(q=>drop(q.c));shown=[]};
const clear=()=>{gen++;halo(0);next=null;skip=0;cur=-1;PM.forEach(q=>q.free());PM=[];freeCards();seam.visible=false;plates.forEach(q=>q.userData.free());plates=[];if(deckM){deckM.free();deckM=null}busy=0;BU.dk.value=on?DK:0;BU.w.value=0;back.low.value=on?.45:0;$('#ten').classList.remove('on')};
let plates=[],deckM=null;const keepPlate=q=>{plates.push(q);return q};
export async function packShow(v){if(!v){if(on){world.show(0);view.over=0}on=0;clear();el.classList.remove('on');back.dk.value=back.low.value=back.w.value=0;return}
 if(!await packReady())return;on=1;el.classList.add('on');view.keep=0;view.veil=view.veilT=0;view.over=1;await world.ready();world.god(null);world.show(1);try{sel=+localStorage.getItem('kamigami-packno')===2?1:0}catch(e){}x=sel;clear();sky(1);Object.assign(eye,{x:0,y:2.2,z:8.5,ty:2.9});world.fly({y:1.7,z:7.2,ty:2.35},1.2,eo);if((save.pending||[]).length){lastPack=[];reveal(1).catch(e=>console.error(e));return}pick()}
// 選んだパックに合わせて、空と門を替える
const sky=snap=>{const q=[['天象','#a98bff','torii'],['奔流','#5fd0e0','column']][sel];world.mood(q[0],snap);world.accent(q[1]);world.gate(q[2],snap)};
const packW=()=>mode==='pick'?Math.min(view.w*.60,(view.h-330)/PH,300):Math.min(stackAt().w/IN,(view.h-250)/PH);

// ---------- 選ぶ ----------
const btns=L=>{const b=el.querySelector('.bt');b.innerHTML='';for(const q of L){const e=document.createElement('button');e.innerHTML=q.t;if(q.gold)e.className='on';if(q.cls)e.className+=' '+q.cls;e.disabled=!!q.off;e.onclick=()=>{se('press');q.f()};b.append(e)}},head=h=>el.querySelector('.hd').innerHTML=h,info=h=>el.querySelector('.if').innerHTML=h;
const tk=()=>{el.querySelector('.tk b').textContent=packLabel()};
function pick(){clear();mode='pick';el.dataset.m='pick';aim={x:0,y:0};PM=[0,1].map(i=>mkPack(i,[BU.a,BU.b][i].value,tex('art/pack3d-top.webp').v||null));tex('art/pack3d-top.webp').then(t=>PM.forEach(q=>q.st.material.uniforms.m.value=t));label();x=sel}
function label(){tk();const P=window.PACKS[sel],n=packsLeft();head(`<small>${PK[sel].sub}</small><h1>${P.name}</h1>`);info(`<p>5枚入り　主神がかならず1枚</p><button class="tx">出やすさを見る</button>`);el.querySelector('.if .tx').onclick=()=>{se('press');odds()};
 btns(n?[{t:'1パック開ける<small>チケット1枚</small>',gold:1,f:toTear},{t:'10連で開ける<small>チケット10枚</small>',off:!can10_(),f:ten}]:[{t:'対戦してチケットをもらう',gold:1,f:()=>nav('duel')}]);el.querySelectorAll('.dot i').forEach((q,i)=>q.classList.toggle('on',i===sel));try{localStorage.setItem('kamigami-packno',String(sel+1))}catch(e){}}
const can10_=()=>packsLeft()>=10;
function odds(){const P=window.PACKS[sel],h=HERO_FORM_RATES,r=RARITY_RATES;ui.modal('od',`<div class="box"><h3>出やすさ</h3><p>1パック5枚。主神がかならず1枚入ります。</p><table><tr><th>主神</th><td>N ${h.N}%</td><td>R ${h.R}%</td><td>SR ${h.SR}%</td></tr><tr><th>ほか4枚</th><td>N ${r.N}%</td><td>U ${r.U}%</td><td>R ${r.R}%</td></tr></table><p>全${P.heroes.length+P.allies.length+P.spells.length}種。同じ形態の主神は、2枚目から神の欠片5個になります。</p><button class="gh">閉じる</button></div>`)}
const setSel=i=>{if(i===sel||i<0||i>1)return;sel=i;se('press',.7);sky();label()};

// ---------- 封を切る ----------
function toTear(){if(busy||!packsLeft())return;mode='tear';el.dataset.m='tear';pk=pkT=0;x=sel;head('');info('<p class="hint">光る線を、横になぞって開ける</p>');btns([{t:'もどる',f:()=>{pick()}}]);se('rise',.6)}
async function open1(){if(busy)return;busy=1;const G0=gen,c=PM[sel];mode='open';el.dataset.m='open';info('');btns([]);seam.visible=false;
 if(!UNLIMITED_PACKS)save.tickets--;save.pending=rollPack();lastPack=[];persist();tk();save.pending.forEach(q=>img(srcQ(q)));navigator.vibrate?.(25);
 se('shFall',.9);se('cast',.7);const s=c.g.scale.x,top=c.g.localToWorld(V(0,HB/2,.2)),st=c.st,p0=st.position.clone();
 // 切れた封が飛び、口から光があふれる
 tw(.7,k=>{st.position.set(p0.x+k*2.2,p0.y+k*2.2-k*k*1.4,k*2);st.rotation.set(k*2.4,k*1.2,-k*3.2)}).then(()=>st.visible=false);
 const o={scene:O,flat:1,front:1};plate('pillar',V(top.x,top.y+s*1.5,top.z),s*2.2,1.1,'#e8b860',{...o,front:0,z:top.z-.7,ro:-2});plate('glow',top,s*1.9,.55,'#ffe2a0',{...o,z:top.z+.1,g:.9,ro:13});oBurst(top,150,'#ffdf8a',{v:4.2,up:2.6,w:s*1.2,a:1.57,sp:1.1,i:4,s:.12,l:1.3,gr:-3.2});tw(.5,k=>BU.w.value=.30*Math.sin(k*3.1416));
 // 5枚がせり上がり、パックは下へ
 await makeCards(save.pending);if(gen!==G0)return;const cw=s*W3*IN;const g0=c.g.position.clone(),r0=c.g.rotation.clone();shown.forEach((q,i)=>{q.c.g.visible=true;q.c.g.scale.setScalar(cw);q.c.g.position.set(g0.x,g0.y+FY*s,g0.z-.24-i*.012);q.c.g.rotation.set(r0.x,r0.y+Math.PI,0)});
 se('dash',.7);
 // 口から少しせり上がり、パックが下へ抜けて、中の5枚があらわれる。扇に開くのは抜けたあと
 await tw(.85,k=>{const u=io(clamp(k/.42,0,1)),f=ei(clamp((k-.18)/.62,0,1)),e=io(clamp((k-.55)/.45,0,1));shown.forEach((q,i)=>{const z=i-2;q.c.g.position.set(g0.x+z*.16*s*e,g0.y+FY*s+.62*s*u-Math.abs(z)*.07*s*e,g0.z-.24-i*.012+e*.7);q.c.g.rotation.set(r0.x,r0.y+Math.PI,-z*.06*e)});c.g.position.y=g0.y-f*9*s;c.g.position.z=g0.z+f*.4;c.g.rotation.x=r0.x+f*.35});if(gen!==G0)return;c.g.visible=false;
 reveal(0)}
async function makeCards(L){freeCards();for(const q of L)shown.push({q,c:null});await Promise.race([Promise.all(L.map(q=>img(srcQ(q)))),new Promise(r=>setTimeout(r,2500))]);for(const s of shown){const q=s.q,src=srcQ(q),c0=s.c=mkCard({scene:O,W:768,col:colOf(q[0]),foil:foilQ(q),dep:src});c0.lock=1;c0.g.visible=false;const dr=drawQ(q,{src});paint(c0,dr);img(src).then(()=>!c0.dead&&paint(c0,dr))}}

// ---------- 1枚ずつめくる ----------
const stackAt=()=>{const w=Math.min(view.w*.68,(view.h-330)/1.5,330);return{y:58+Math.max(w*.77,(view.h-58-236)/2),w}},slotAt=i=>{const w=Math.min(56,view.w*.135),g=w*1.16;return{p:oAt(view.w/2+(i-2)*g,view.h-88-w*.75),s:oScale(w)}};
let cur=-1,next=null;const swing={x:0,y:0,tx:0,ty:0};
async function reveal(resume){const G0=gen;busy=1;mode='flip';el.dataset.m='flip';head('');tk();if(resume){await makeCards(save.pending);if(gen!==G0)return}const base=5-shown.length,A=stackAt(),P0=oAt(view.w/2,A.y),S0=oScale(A.w),from=shown.map(q=>[q.c.g.position.clone(),q.c.g.rotation.clone(),q.c.g.scale.x]);se('shPush',.8);
 // 山にまとめて、画面のまんなかへ
 await tw(resume?.01:.42,k=>{const e=io(k);shown.forEach((q,i)=>{const [p,r,s]=from[i],g=q.c.g;g.visible=true;g.position.set(p.x+(P0.x-p.x)*e,p.y+(P0.y+i*.012-p.y)*e,p.z+(-i*.05-p.z)*e);g.rotation.set(r.x*(1-e),r.y+(Math.PI-r.y)*e,r.z*(1-e)+(i%2?1:-1)*.012*i*e);g.scale.setScalar(s+(S0-s)*e)})});if(gen!==G0)return;
 for(let i=0;i<shown.length;i++){cur=i;const s=shown[i],q=s.q;head(`<p class="n">${base+i+1}<i>/5</i></p>`);info('');el.querySelector('.rs').innerHTML='';
  btns([{t:'まとめて開く',cls:'gh',f:()=>{skip=1;next&&next()}}]);if(!skip)await wait(i?.05:.12);if(gen!==G0)return;await flip(s,q,P0,S0);if(gen!==G0)return;
  // 記録（いまのゲームと同じ決まり：同じ形態の主神は神の欠片5個に）
  const hero=isHero(q),isNew=hero?!ownForm(q[0],heroForm(q)):!save.cards.some(z=>z[0]===q[0]);save.pending.shift();if(hero&&!isNew){save.shards=(save.shards||0)+5;s.dup=1;lastPack.push([q,false,true])}else{save.cards.push(q);s.nw=isNew;lastPack.push([q,isNew])}persist();
  tagOf(s);if(!skip){info('<p class="hint">タップで次へ</p>');await new Promise(r=>next=r);next=null}else await wait(.12);if(gen!==G0)return;el.querySelector('.rs').innerHTML='';halo(0);tw(.25,t=>{BU.dk.value+=(DK-BU.dk.value)*t;plates.forEach(q=>q.material.uniforms.k.value+=.12)}).then(()=>{plates.forEach(q=>q.userData.free());plates=[]});
  const t=slotAt(base+i),a=s.c.g.position.clone(),z=s.c.g.scale.x,r=s.c.g.rotation.clone();cur=-1;se('place',.6);tw(skip?.16:.3,k=>{const e=io(k);s.c.g.position.lerpVectors(a,t.p,e);s.c.g.rotation.set(r.x*(1-e),r.y*(1-e),0);s.c.g.scale.setScalar(z+(t.s-z)*e)});await wait(skip?.06:.16)}
 skip=0;await wait(.3);if(gen===G0)summary()}
let skip=0;
const tagOf=s=>{const k=rankOf(s.q);el.querySelector('.rs').innerHTML=`<p class="rk ${k}">${RK[k]}</p>${s.dup?'<p class="dp">すでに持っているので　神の欠片 +5</p>':s.nw?'<p class="nw">はじめて手に入れた！</p>':''}`};
let haloP=[];const halo=v=>{haloP.forEach(q=>q.userData.free());haloP=[]};
// めくる動きはどの札も同じ。表が見えてから、珍しさに合わせて光る
async function flip(s,q,P0,S0){const g=s.c.g,a=g.position.clone(),fast=skip,k0=rankOf(q),col=s.c.col;s.flip=1;se('flip',.9);swing.x=swing.y=swing.tx=swing.ty=0;
 await tw(fast?.2:.46,k=>{const e=io(k);g.position.set(a.x,a.y+Math.sin(k*3.1416)*.12,a.z+(1.1-a.z)*e);g.rotation.set(Math.sin(k*3.1416)*.16,Math.PI*(1-e),0);g.scale.setScalar(S0*(1+.03*e))});s.flip=0;
 if(fast&&k0!=='SR'&&k0!=='R'&&k0!=='HR')return;await glory(s,k0,col,fast)}
async function glory(s,k,col,fast){const g=s.c.g,p=g.position.clone(),S1=g.scale.x,o={scene:O,flat:1,ro:-3},bz=p.z-.6,u=s.c.u;
 if(k==='N'){plate('ring',p,S1*1.5,.55,col,{...o,z:bz});oBurst(p,22,col,{v:2.2,w:S1*.4,h:S1*.6,i:2.2,z0:-.4});return}
 if(k==='U'){plate('ring',p,S1*1.8,.65,'#cfe0ff',{...o,z:bz});oBurst(p,46,'#cfe0ff',{v:2.8,w:S1*.4,h:S1*.6,i:2.6,z0:-.4});se('gather',.5);return}
 if(k==='H'){se('rise',.9);plate('rune',p,S1*1.05,1.6,new T.Color(col).multiplyScalar(.45),{...o,z:bz-.2});plate('ring',p,S1*2,.7,col,{...o,z:bz});oBurst(p,70,col,{v:3,w:S1*.4,h:S1*.6,i:3,z0:-.4});tw(.4,t=>u.uWhite.value=.9*(1-t));return}
 const gold=k==='R'||k==='HR';
 if(gold){se('summonHit',.8);haloP=[plate('rays',p,S1*1.9,0,'#e0a03c',{...o,z:bz-.3,g:.32,ro:-5})];for(let i=0;i<2;i++)anim(.01+i*.14,()=>{},()=>plate('ring',p,S1*(1.9+i*.5),.8,new T.Color('#ffc860').multiplyScalar(.4),{...o,z:bz}));oBurst(p,140,'#ffd070',{v:4,w:S1*.4,h:S1*.65,i:4,s:.12,z0:-.4,l:1.2});flash(.05,.4,'#ffe2a0');await tw(.45,t=>{u.uWhite.value=1.3*(1-t);g.scale.setScalar(S1*(1+.10*Math.sin(t*3.1416)))});return}
 // SR：暗くなり、光が集まり、はじける。虹の光のなかに主神が立つ
 const kd=kindOf(s.q[0]);se('gather',1);tw(.5,t=>BU.dk.value=DK+(.72-DK)*t);keepPlate(plate('rune',p,S1*1.3,0,new T.Color(col).multiplyScalar(.28),{...o,z:bz-.4}));const ru=plates[plates.length-1];
 for(let i=0;i<14;i++){const an=i/14*6.283;anim(.06*i,()=>{},()=>oBurst(V(p.x+Math.cos(an)*S1*1.3,p.y+Math.sin(an)*S1*1.7,0),9,'#ffffff',{a:an+3.1416,sp:.25,v:5,d:.6,gr:0,hue:1,i:4,l:.6}))}
 await tw(fast?.5:1.0,t=>{ru.material.uniforms.k.value=.2+.25*t;ru.scale.setScalar(S1*(1.7-.45*t));u.uHot.value=2.6*t*t;g.scale.setScalar(S1*(1-.07*t));g.rotation.z=0});
 se('awaken',1);se('finUp',.8);flash(.5,.7,'#ffffff');tw(.7,t=>BU.w.value=.55*(1-t));haloP=[plate('rays',p,S1*2.4,0,col,{...o,z:bz-.35,g:.5,ro:-5})];for(const [i,c]of['#ff9ac8','#ffe28a','#8affc8','#8ac8ff'].entries())plate('ring',p,S1*(2+i*.55),.9+i*.15,new T.Color(c).multiplyScalar(.45),{...o,z:bz});
 oBurst(p,260,'#ffffff',{v:6,hue:1,w:S1*.3,h:S1*.5,i:4.5,s:.13,z0:-.3,l:1.7,gr:-1.1,z:2});if(kd==='sky')for(let i=0;i<5;i++)anim(.05+i*.11,()=>{},()=>{const a=V(p.x+rnd(-1.6,1.6),p.y+4,-.4),b=V(p.x+rnd(-1,1)*S1*.6,p.y+rnd(-.6,.6)*S1,-.4),M=[ribbon(oZig(a,b,.8),.09,'#8fb8ff',4,0,O),ribbon(oZig(a,b,1.1),.05,'#cfe0ff',4,0,O)];anim(.28,t=>M.forEach(m=>m.material.uniforms.k.value=4*(1-t)),()=>kill(M))});
 await tw(.55,t=>{u.uHot.value=2.6*(1-t);u.uWhite.value=2.2*(1-t);g.scale.setScalar(S1*(1.13-.11*eo(t)))});const G0=gen;(async()=>{while(gen===G0&&haloP.length){oBurst(V(p.x+rnd(-1,1)*S1*.7,p.y-S1*.9,-.3),3,'#fff',{hue:1,a:1.57,sp:.5,v:1.8,gr:.5,d:.7,i:3,l:1.8,s:.09});await wait(.07)}})();await wait(.25)}

// ---------- 結果 ----------
const grid=n=>{const top=96,bot=view.h-190,W=view.w-28,rows=2,cw=Math.min(W/3-10,(bot-top)/2/1.62,150);return i=>{const r=i<3?0:1,c=r?i-3:i,m=r?2:3;return{x:view.w/2+(c-(m-1)/2)*(cw+12),y:(top+bot)/2+(shown.length>3?r?.5:-.5:0)*(cw*1.5+22),w:cw}}};
async function summary(){const G0=gen;mode='sum';el.dataset.m='sum';busy=0;tw(.3,t=>BU.dk.value+=(DK-BU.dk.value)*t);plates.forEach(q=>q.userData.free());plates=[];head('<h1>今回のパック</h1>');tk();info('');el.querySelector('.rs').innerHTML='';const full=lastPack.length;const at=grid();
 if(shown.length<full){const have=shown.length;const L=lastPack.slice(0,full-have).map(z=>z[0]);const keep=shown;shown=[];await makeCards(L);shown=[...shown,...keep];if(gen!==G0)return;shown.forEach((q,i)=>{if(i<L.length){const t=slotAt(i);q.c.g.position.copy(t.p);q.c.g.scale.setScalar(t.s);q.c.g.rotation.set(0,0,0);q.c.g.visible=true;q.nw=lastPack[i][1];q.dup=lastPack[i][2]}})}
 try{packResult()}catch(e){console.error(e)}tk();const n=packsLeft();btns([n?{t:`もう1パック<small>チケット残り${packLabel()}枚</small>`,gold:1,f:()=>{pick();toTear()}}:{t:'対戦してチケットをもらう',gold:1,f:()=>nav('duel')},{t:'パックをえらぶ',f:pick},{t:'ホーム',f:()=>nav('home')}]);
 shown.forEach((q,i)=>{const g=q.c.g,a=g.position.clone(),s=g.scale.x,t=at(i),p=oAt(t.x,t.y),z=oScale(t.w);tw(.36+i*.05,k=>{const e=io(k);g.position.lerpVectors(a,p,e);g.scale.setScalar(s+(z-s)*e);g.rotation.set(0,Math.PI*2*e,0)}).then(()=>{g.rotation.y=0;if(gen!==G0)return;q.rest={p,s:z};const e=document.createElement('i');if(q.nw||q.dup){e.className=q.dup?'dup':'new';e.textContent=q.dup?'欠片+5':'NEW';e.style.left=t.x+'px';e.style.top=t.y-t.w*.75+'px';el.querySelector('.rs').append(e)}})});se('draw',.8)}
const detail=async q=>{const src=srcQ(q),h=isHero(q),st=h?FORM[heroForm(q)]:0,vis=shown.map(z=>z.c&&z.c.g.visible);shown.forEach(z=>z.c&&(z.c.g.visible=false));el.classList.add('off');const T1=$('#ten').classList.contains('on');if(T1)$('#ten').classList.remove('on');
 await ui.show({...(h?{name:nameOf(q),kind:'主神　'+(typeOf(q[0])||'色なし')+'　'+heroForm(q),text:stageText(q[0],st),col:colOf(q[0]),draw:drawQ(q,{src})}:ui.optCard(keyOf(q))),foil:foilQ(q),src,W:896,btns:[{t:'閉じる',v:null}]});el.classList.remove('off');if(T1)$('#ten').classList.add('on');shown.forEach((z,i)=>z.c&&!z.c.dead&&(z.c.g.visible=vis[i]))};

// ---------- 10連 ----------
let tenRes=null;
async function ten(){if(busy||!can10_())return;clear();const G0=gen;busy=1;mode='ten';el.dataset.m='tear';head('');info('<p class="hint">横にひとなぞりで、10パックまとめて開ける</p>');btns([{t:'もどる',f:()=>{pick()}}]);
 const tb=[BU.a,BU.b][sel].value,tt=await tex('art/pack3d-top.webp');PM=Array.from({length:10},(_,i)=>{const q=mkPack(sel,tb,tt);q.n=i;return q});const w=Math.min(view.w*.30,150,(view.h-300)/2/1.62),gx=Math.min((view.w-w-14)/4,w*.95),cy=view.h*.43;
 const at=i=>{const r=i>4?1:0,c=i%5-2;return{p:oAt(view.w/2+c*gx,cy+(r?1:-1)*w*.84+Math.abs(c)*w*.06),s:oScale(w)/W3,z:-c*.055}};PM.forEach((q,i)=>{const t=at(i);q.t=t;q.g.position.set(t.p.x,t.p.y-9,(i%5)*.06);q.g.scale.setScalar(t.s);q.g.rotation.set(.05,.16,t.z);wait(.05*i).then(()=>tw(.42,k=>q.g.position.y=t.p.y-9*(1-eo(k))));q.g.position.z=(i%5)*.08+(i>4?.5:0)});se('shRiffle',.9);await wait(.6);if(gen!==G0)return;busy=0;pk=pkT=0;tenPk=0}
let tenPk=0;
async function rip(i,sr){const q=PM[i];if(!q||q.done)return;q.done=1;se('shLift',.7);if(sr)navigator.vibrate?.([20,40,60]);const st=q.st,s=q.t.s,top=q.g.localToWorld(V(0,HB/2,.2)),p0=st.position.clone(),c=sr?'#ffffff':'#ffe2a0';tw(.22,k=>q.cut(k)).then(()=>tw(.5,k=>{st.position.set(p0.x+k*2,p0.y+k*2.4-k*k,k*2);st.rotation.set(k*2.6,k,-k*3)}).then(()=>st.visible=false));await wait(.14);plate('glow',top,s*2.2,sr?1.3:.7,sr?'#ff9ae0':'#ffe9b8',{scene:O,flat:1,front:1,z:top.z+.1,g:sr?2:1.2,ro:13});oBurst(top,sr?90:34,c,{v:sr?4:2.8,a:1.57,sp:.9,w:s,hue:sr,i:4,s:sr?.12:.08,gr:-2.4,l:1.1})}
async function open10(){if(busy)return;busy=1;const G0=gen;info('');btns([]);if(!UNLIMITED_PACKS)save.tickets-=10;const packs=[];for(let i=0;i<10;i++)packs.push(rollPack());
 // 記録は先にすませる（途中で閉じても、出た札は残る）
 const res=tenRes=packs.map(P=>P.map(q=>{const hero=isHero(q),nw=hero?!ownForm(q[0],heroForm(q)):!save.cards.some(z=>z[0]===q[0]);if(hero&&!nw){save.shards=(save.shards||0)+5;return{q,dup:1}}save.cards.push(q);return{q,nw}}));persist();tk();const all=res.flat(),best=all.filter(z=>rankOf(z.q)==='SR');all.filter(z=>rankOf(z.q)==='SR').forEach(z=>img(srcQ(z.q)));
 for(let i=0;i<10;i++){const j=(i%2)*5+(i>>1);rip(j,packs[j].some(q=>rankOf(q)==='SR'));await wait(.085)}await wait(.55);if(gen!==G0)return;
 // 50枚が舞い上がって、ひとつの山になる
 const N=50,geo=new T.PlaneGeometry(1,1.5),mt=new T.MeshBasicMaterial({map:backTex,side:T.DoubleSide}),M=new T.InstancedMesh(geo,mt,N),ob=new T.Object3D();M.frustumCulled=false;O.add(M);deckM={free(){O.remove(M);M.dispose();geo.dispose();mt.dispose()}};const A=stackAt(),c0=oAt(view.w/2,A.y),cs=oScale(A.w),F=Array.from({length:N},(_,i)=>({a:PM[i/5|0].t,r:rnd(0,6.28),h:rnd(.6,1.5)}));se('dash',.9);se('shRiffle',.8);
 await tw(1.5,k=>{F.forEach((f,i)=>{const e=clamp((k-i*.006)/.68,0,1),q=io(e),an=f.r+e*7,R=(1-q)*Math.sin(e*3.1416)*2.0*f.h,s=f.a.s*2.2+(cs-f.a.s*2.2)*q;ob.position.set(f.a.p.x+(c0.x-f.a.p.x)*q+Math.cos(an)*R,f.a.p.y+(c0.y-f.a.p.y)*q+Math.sin(an)*R*1.2+Math.sin(e*3.1416)*.8,1+i*.008);ob.rotation.set((1-q)*an*.6,(1-q)*an,(1-q)*an*.4);ob.scale.setScalar(e<=0?0:s);ob.updateMatrix();M.setMatrixAt(i,ob.matrix)});M.instanceMatrix.needsUpdate=true;PM.forEach((q,i)=>{q.g.position.y=q.t.p.y-9*ei(clamp(k*1.6-.3,0,1))})});if(gen!==G0)return;
 flash(.25,.5,'#ffe9b8');se('land',.8);oBurst(c0,160,'#ffe2a0',{v:5,i:4,s:.11});await tw(.3,k=>{M.position.z=k*.5;BU.w.value=.3*(1-k)});deckM.free();deckM=null;PM.forEach(q=>q.free());PM=[];
 // SRは1枚ずつ
 for(const z of best){await makeCards([z.q]);if(gen!==G0)return;const s=shown[0],P0=c0;s.nw=z.nw;s.dup=z.dup;s.c.g.position.copy(P0);s.c.g.rotation.set(0,Math.PI,0);s.c.g.scale.setScalar(cs);s.c.g.visible=true;cur=0;mode='flip';el.dataset.m='flip';await flip(s,z.q,P0,cs);if(gen!==G0)return;tagOf(s);info('<p class="hint">タップで次へ</p>');await new Promise(r=>next=r);next=null;if(gen!==G0)return;halo(0);cur=-1;info('');el.querySelector('.rs').innerHTML='';plates.forEach(q=>q.userData.free());plates=[];tw(.3,t=>BU.dk.value+=(DK-BU.dk.value)*t);await tw(.2,k=>s.c.g.scale.setScalar(cs*(1-k)));freeCards()}
 list10()}
const AT={};const atlas=n=>AT[n]||(AT[n]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='cards/t-atlas-'+n+'.webp'}));
async function list10(){const G0=gen;mode='list';el.dataset.m='list';busy=0;try{lastPack=[];packResult()}catch(e){}tk();const L=tenRes.flat(),sr=L.filter(z=>rankOf(z.q)==='SR').length,nw=L.filter(z=>z.nw).length,sh=L.filter(z=>z.dup).length*5;head('<h1>10連の結果</h1>');info('');btns([...(can10_()?[{t:`もう10連<small>チケット残り${packLabel()}枚</small>`,gold:1,f:()=>{$('#ten').classList.remove('on');ten()}}]:[]),{t:'パックをえらぶ',f:pick},{t:'ホーム',f:()=>nav('home')}]);
 const t=$('#ten');t.innerHTML=`<p>SR <b>${sr}</b>枚　はじめて <b>${nw}</b>枚${sh?`　神の欠片 <b>+${sh}</b>`:''}</p><div></div>`;t.classList.add('on');t.scrollTop=0;const box=t.lastChild;
 for(const z of L){const k=rankOf(z.q),b=document.createElement('button');b.className='c '+k;b.setAttribute('aria-label',nameOf(z.q)+'をくわしく見る');const cv=document.createElement('canvas');cv.width=180;cv.height=270;b.append(cv);if(z.nw||z.dup)b.insertAdjacentHTML('beforeend',z.dup?'<i class="dup">欠片+5</i>':'<i class="new">NEW</i>');b.onclick=()=>{se('press');detail(z.q)};box.append(b);
  const p=(isHero(z.q)?cardImg(z.q[0],FORM[heroForm(z.q)]):srcOf(z.q[0])).replace(/^cards\//,'').replace(/\?.*/,''),a=THUMB[p];const go=im=>{if(gen!==G0||!im)return;const c2=document.createElement('canvas');c2.width=a[3];c2.height=a[4];c2.getContext('2d').drawImage(im,a[1],a[2],a[3],a[4],0,0,a[3],a[4]);drawQ(z.q,{im:c2})(cv.getContext('2d'),180)};if(a)atlas(a[0]).then(go);else{const im=new Image();im.onload=()=>{if(gen===G0)drawQ(z.q,{im})(cv.getContext('2d'),180)};im.src='cards/'+p}}}

// ---------- 指の動き ----------
gl.addEventListener('pointerdown',e=>{if(!on||d)return;d={id:e.pointerId,x:e.clientX,y:e.clientY,x0:x,m:0,a:{...aim},k:pkT};try{gl.setPointerCapture(e.pointerId)}catch(_){}});
gl.addEventListener('pointermove',e=>{if(!on||!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.m=Math.max(d.m,Math.hypot(dx,dy));
 if(mode==='pick'){x=d.x0-dx/(view.w*.8);x=clamp(x,-.35,1.35);aim.y=clamp(-dy*.004,-.35,.35)}
 else if(mode==='tear'){const k=clamp(Math.abs(dx)/(packW()*.86),0,1);if(k>pkT){pkT=k;spark(dx<0)}if(pkT>=1){d=null;open1()}}
 else if(mode==='ten'&&!busy){const k=clamp(Math.abs(dx)/(view.w*.55),0,1);tenPk=k;PM.forEach((q,i)=>q.cut(clamp((k*1.6-(i%5)*.16)*.35,0,.35)));if(k>=1){d=null;open10()}}
 else if(mode==='flip'&&cur>=0){swing.ty=clamp(dx*.006,-.5,.5);swing.tx=clamp(dy*.005,-.38,.38)}});
const upP=e=>{if(!d||e.pointerId!==d.id)return;const q=d;d=null;if(!on||e.type==='pointercancel')return;const dx=e.clientX-q.x,dy=e.clientY-q.y,tap=q.m<9;swing.tx=swing.ty=0;
 if(mode==='pick'){if(tap){const r=e.clientX>view.w*.80&&sel===0?1:e.clientX<view.w*.20&&sel===1?0:-1;if(r>=0)setSel(r);else if(Math.abs(e.clientY-packY())<packW()*.9&&packsLeft())toTear()}else if(Math.abs(dx)>34)setSel(clamp(sel+(dx<0?1:-1),0,1));return}
 if(mode==='tear'){if(tap)autoTear();else pkT=0;return}
 if(mode==='ten'&&!busy){if(tap)open10();else{PM.forEach(q=>{const a=q.k;tw(.2,k=>!q.done&&q.cut(a*(1-k)))})}return}
 if(mode==='flip'&&next&&(tap||dy<-50)){next();return}
 if(mode==='sum'&&tap){let b=null;shown.forEach(s=>{if(s.rest){const w=s.rest.s,p=oAt(e.clientX,e.clientY);if(Math.abs(p.x-s.rest.p.x)<w/2&&Math.abs(p.y-s.rest.p.y)<w*.75)b=s}});if(b){se('pick');detail(b.q)}}};
gl.addEventListener('pointerup',upP);gl.addEventListener('pointercancel',upP);
const packY=()=>mode==='pick'?96+(view.h-96-218)/2:view.h*.46;
async function autoTear(){if(busy)return;const G0=gen,a=pkT;await tw(.5,k=>{if(gen===G0&&mode==='tear'){pkT=Math.max(pkT,a+(1-a)*k*.98);spark()}});if(gen===G0&&mode==='tear')open1()}
let spN=0;const spark=()=>{if(++spN%2)return;const c=PM[sel];if(!c)return;const p=c.g.localToWorld(V((pk-.5)*W3,HB/2,.15));oBurst(p,9,'#ffe2a0',{v:2.6,up:.8,i:4,s:.08,gr:-4,l:.55});if(spN%6===0)se('shTwist',.35)};

tick.push((dt,raw)=>{if(!on)return;const k=1-Math.exp(-raw*10),n=uT.value;
 if((mode==='pick'||mode==='tear'||mode==='open')&&PM.length===2){if(!d&&mode==='pick'){x+=(sel-x)*k;aim.y+=(0-aim.y)*k}const T_=mode!=='pick',w=packW(),s=oScale(w)/W3;rx+=((T_?.10:.09+Math.sin(n*.8)*.05-aim.y)-rx)*k;ry+=((T_?-.10+pk*.16+Math.sin(n*.9)*.04:.28+Math.sin(n*.62)*.16)-ry)*k;pk+=(pkT-pk)*(1-Math.exp(-raw*16));
  PM.forEach((q,i)=>{const off=i-x,a=Math.min(1,Math.abs(off));if(mode==='open'&&i===sel){q.cut(Math.min(1.6,q.k+raw*4));return}const hide=T_&&i!==sel;q.g.visible=!hide;const p=oAt(view.w/2+off*view.w*.62,packY());q.g.position.lerp(V(p.x,p.y+Math.sin(n*1.1+i)*.03,-a*1.6),q.init?k:1);q.init=1;q.g.scale.setScalar(q.g.scale.x===1?s:q.g.scale.x+(s-q.g.scale.x)*k);q.g.rotation.set(rx,ry-off*.5-(mode==='pick'&&d?(x-d.x0)*.6:0),0);q.sel(1-.45*a);q.cut(i===sel&&T_?pk:0)});
  seam.visible=mode==='tear';if(seam.visible){const q=PM[sel];seam.position.copy(q.g.localToWorld(V(0,HB/2-HT*.02,.16)));seam.rotation.copy(q.g.rotation);seam.scale.setScalar(q.g.scale.x);seam.material.uniforms.k.value=pk;seam.material.uniforms.a.value+=(1.2-seam.material.uniforms.a.value)*k*.4}else seam.material.uniforms.a.value=0}
 if(mode==='flip'){swing.x+=(swing.tx-swing.x)*k;swing.y+=(swing.ty-swing.y)*k;const s=shown[cur];if(s&&s.c&&!s.flip&&next){s.c.g.rotation.set(swing.x+Math.sin(n*.8)*.07,swing.y+Math.cos(n*.7)*.17,0)}}
 if(mode==='sum')shown.forEach((q,i)=>{if(q.rest)q.c.g.rotation.set(Math.sin(n*.7+i)*.05,Math.cos(n*.6+i*1.3)*.12,0)})});
onSize.push(()=>{if(on&&mode==='sum'){const at=grid();shown.forEach((q,i)=>{const t=at(i),p=oAt(t.x,t.y),s=oScale(t.w);q.rest={p,s};q.c.g.position.copy(p);q.c.g.scale.setScalar(s)})}});
export const _p={get s(){return{mode,busy,sel,cur,pk,next:!!next,shown:shown.length}},setPk:v=>pkT=v,get shown(){return shown}};
