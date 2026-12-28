// 盤面の表示：ルール側の状態（p＝自分、c＝相手）を見比べて、変わった所だけを動かす
import {T,ADD,R,S,O,cam,ocam,view,V,$,rnd,rand,clamp,TILT,uT,ray,size,onSize,scr,at,oAt,oScale,img,imgFree,anim,tw,wait,eo,ei,io,eb,tick,clock,calmFX,rig,homeM,whenImg} from './core.js';
import {ROW,SHR,SX,HS,MS,SS,PX,MIDY,TYPE,NONE,theme,themes,turnGlow,stage,orim,fire} from './stage.js';
import {mkCard,mkBack,drop,dropBack,cards,backs,paint,drawFull,drawField,setCol,snapTo,colOf,typeOf,srcOf,godSrc,FOIL,edgeMat,cardMat} from './card.js';
import {burst,plate,ring,light,flash,ribbon,kill,arc,sky,orb,lance,rocks,spikes,tidal,shatter,num,se} from './fx.js';

export const ACT={busy:0};
const side=()=>({units:new Map(),shr:[],hand:[],deck:null,grave:null,sn:0,mp:0,max:0,dn:0,gn:0});
export const W={p:side(),c:side()};
export const W_=f=>f===p?W.p:W.c,U_=u=>u&&(W.p.units.get(u.uid)||W.c.units.get(u.uid)),sk=f=>f===p?'p':'c';
export const heroU=f=>{for(const U of W_(f).units.values())if(U.hero)return U};
export const kindOf=k=>(TYPE[typeOf(k)]||NONE).k;

// ---------- カメラと並び ----------
const home=V(),look=V(),camT={p:V(),l:V()},cl=V();export const lay={strip:0,handH:0,top:0,hw:0,safeB:0};
const setCam=(d,y)=>{look.set(0,y,0);home.set(0,y-Math.sin(TILT)*d,Math.cos(TILT)*d);cam.position.copy(home);cam.lookAt(look);cam.updateMatrixWorld()};
const probe=$('#safe');
function fit(){const w=view.w,h=view.h,cs=getComputedStyle(probe),sT=parseFloat(cs.paddingTop)||0,sB=parseFloat(cs.paddingBottom)||0;lay.safeB=sB;lay.handH=clamp(h*.245,122,210);lay.strip=h-sB-lay.handH-54;lay.top=sT+30;lay.hw=Math.min(w*.275,lay.handH*.6,128);
 const up=V(0,ROW.c+HS*.75+.08,.2),lo=V(0,ROW.p-HS*.75-.07,.15),ed=V(SX+MS/2+.06,ROW.p-.5,.15),B=lay.strip-3;let a=8,b=40;
 const ok=d=>{let y=0;for(let i=0;i<9;i++){setCam(d,y);const e=scr(lo)[1]-B;if(Math.abs(e)<.2)break;y-=e/(h/(2*Math.tan(cam.fov*Math.PI/360)*d))*1.05}return scr(up)[1]>=lay.top&&scr(ed)[0]<=w-5};
 for(let i=0;i<22;i++){const m=(a+b)/2;ok(m)?b=m:a=m}ok(b);
 // 縦に余ったら、少し上へ寄せて手札との間を空ける
 const ex=scr(up)[1]-lay.top;if(ex>14){const d=b,y=look.y-(ex*.42)/(h/(2*Math.tan(cam.fov*Math.PI/360)*d));setCam(d,y)}
 cam.updateMatrixWorld();homeM.copy(cam.matrixWorld).invert();camT.p.copy(home);camT.l.copy(look);cl.copy(look);document.documentElement.style.setProperty('--strip',lay.strip+'px');document.documentElement.style.setProperty('--sb',sB+'px');layout(true)}
onSize.push(fit);
export const focus=(v,k=.2)=>{if(calmFX)return;const y=clamp(v.y,-.2,2.2);camT.p.copy(home).lerp(V(v.x*.35,home.y+(y-look.y)*.3,home.z*.87),k*2);camT.l.copy(look).lerp(V(v.x,y,0),k*.45)},unfocus=()=>{camT.p.copy(home);camT.l.copy(look)};
tick.push((dt,raw)=>{const k=1-Math.exp(-raw*4.5*clock.speed);cam.position.lerp(camT.p,k);cl.lerp(camT.l,k);cam.lookAt(cl);cam.updateMatrixWorld();rig.matrix.multiplyMatrices(cam.matrixWorld,homeM);rig.matrixWorldNeedsUpdate=true});
// 画面の位置と横幅（px）で、手前に掲げる場所を決める
export const front=(py,wpx,z=3.1,dx=0)=>{const x=view.w/2+dx,y=view.h*py,a=at(x-wpx/2,y,z),b=at(x+wpx/2,y,z);return{p:at(x,y,z),s:a.distanceTo(b)}};
const atHome=f=>{const a=cam.position.clone(),q=cam.quaternion.clone();cam.position.copy(home);cam.lookAt(look);cam.updateMatrixWorld();try{return f()}finally{cam.position.copy(a);cam.quaternion.copy(q);cam.updateMatrixWorld()}};
const slotX=[0,-SX,SX];
export function slotPos(k,U){return V(slotX[U.slot],ROW[k]+(U.slot?(k==='p'?.02:-.04):0),.15)}
export function layout(snap){for(const k of 'pc'){const w=W[k];for(const U of w.units.values()){const c=U.c;c.p.copy(slotPos(k,U));c.r.set(0,0,0);c.s=U.slot?MS:HS;c.field=1;if(snap&&!c.lock)snapTo(c)}
  w.shr.forEach((s,i)=>{s.p.set((i-1)*.6,SHR[k],.09);s.r.set(0,0,0);s.s=SS;if(snap&&!s.lock)snapTo(s)});
  const dk=k==='p'?1:-1;if(w.deck){const n=clamp(w.dn,0,24),z=1+n*.16;w.deck.b.scale.z=z;w.deck.p.set(PX*dk,SHR[k],.045+.062*SS*z);w.deck.s=SS;if(!w.deck.lock)w.deck.g.visible=w.dn>0;if(snap)snapTo(w.deck)}
  if(w.grave){const z=1+clamp(w.gn,0,24)*.12;w.grave.b.scale.z=z;w.grave.p.set(-PX*dk,SHR[k],.045+.062*SS*z);w.grave.s=SS;w.grave.g.visible=w.gn>0;if(snap)snapTo(w.grave)}}
 atHome(()=>{const n=W.p.hand.length,hw=lay.hw,sp=n>1?Math.min(hw*.8,(view.w-20-hw)/(n-1)):0,cy=view.h-lay.safeB-lay.handH*.5+2;W.p.hand.forEach((c,i)=>{const k=i-(n-1)/2,px=view.w/2+k*sp,arcK=n>1?k/(n/2):0,py=cy+arcK*arcK*9;const z=2+i*.022;c.p.copy(at(px,py,z));const a=at(px-hw/2,py,z),b=at(px+hw/2,py,z);c.r.set(TILT,0,-arcK*.09);c.s=a.distanceTo(b);c.hx=px;c.hy=py;if(snap&&!c.lock)snapTo(c)});
  const m=W.c.hand.length,sw=30,q=m>1?Math.min(17,110/(m-1)):0;W.c.hand.forEach((c,i)=>{const k=i-(m-1)/2,px=view.w/2+k*q,py=lay.top-23+Math.abs(k)*-1.2,z=.9+i*.02;c.p.copy(at(px,py,z));c.r.set(TILT,0,Math.PI+k*.07);c.s=at(px-sw/2,py,z).distanceTo(at(px+sw/2,py,z));if(snap)snapTo(c)})})}

// ---------- 札の絵 ----------
const atk0=e=>e.hero?stageOf(e.id,routeStage(ownerOf(e))).atk:(gods[e.id]||[0,0])[0],max0=e=>e.hero?stageOf(e.id,routeStage(ownerOf(e))).hp:(gods[e.id]||[0,0])[1];
export const srcU=(f,e)=>e.hero?godSrc(e.id,routeStage(f)):srcOf(e.id);
function marks(f,e){const m=[];if(e.bindNext||e.bound)m.push('縛');if(e.kongo)m.push('剛');if(e.saveToHand)m.push('守');if(e.dodge)m.push('隠');if(e.pierce)m.push('貫');return m.slice(0,3)}
export function redraw(U,force){const f=U.f,e=U.e;let o;try{o={src:U.src||(U.src=srcU(f,e)),atk:U.atk,atk0:atk0(e),hp:U.hp,max:U.max,max0:max0(e),shield:U.shield,cost:e.hero||e.tok?null:cardCost(e.id),gauge:e.hero&&f.stage===0?f.gauge:null,gaugeMax:ASCEND.evolve.gauge,marks:U.marks}}catch(x){return}
 const s=JSON.stringify(o);if(s===U.sig&&!force)return;U.sig=s;paint(U.c,(g,w)=>drawField(g,w,o))}
const rankOf=(f,e)=>e.hero?['N','R','SR','R','SR'][routeStage(f)]:cardRarity(e.id)||'N';
export function mkUnit(f,e,quiet){const w=W_(f),used=new Set([...w.units.values()].map(x=>x.slot)),slot=e.hero?0:!used.has(1)?1:!used.has(2)?2:1;
 const c=mkCard({col:colOf(e.id),foil:FOIL[rankOf(f,e)]??0});const U={c,e,f,hero:!!e.hero,slot,hp:e.hp,max:e.max,atk:atkOf(e),shield:e.shield||0,marks:marks(f,e),bind:!!(e.bindNext||e.bound),col:colOf(e.id),kind:kindOf(e.id)};c.U=U;w.units.set(e.uid,U);c.p.copy(slotPos(sk(f),U));c.s=slot?MS:HS;c.u.uBind.value=U.bind?1:0;redraw(U,1);whenImg(U.src,()=>!U.c.dead&&redraw(U,1));return U}
const rmUnit=U=>{for(const w of[W.p,W.c])if(w.units.get(U.e.uid)===U)w.units.delete(U.e.uid)};
export function mkHand(k,free){const id=isSum(k)?sumId(k):k,c=mkCard({col:colOf(id),foil:FOIL[cardRarity(id)]??0});c.key=k;c.hand=1;const f=()=>!c.dead&&paint(c,(g,w)=>drawFull(g,w,isSum(k)?id:k));f();whenImg(srcOf(id),f);if(!free)rig.add(c.g);return c}
const mkFoeHand=()=>{const c=mkBack();rig.add(c.g);return c};
const mkGrave=()=>{const c=mkCard({W:256,foil:0});c.g.visible=false;return c};
function drawGrave(w,L){const k=L[L.length-1];if(!k||w.gk===k)return;w.gk=k;const id=isSum(k)?sumId(k):k,f=()=>w.gk===k&&!w.grave.dead&&paint(w.grave,(g,s)=>drawFull(g,s,id));f();whenImg(srcOf(id),f);setCol(w.grave,colOf(isSum(k)?sumId(k):k));w.grave.dimT=.25}

// ---------- 見せ方の小道具 ----------
export const mid=U=>U.c.g.position.clone().add(V(0,.12,.14));
export const rest=U=>slotPos(sk(U.f),U);
const heat=(U,k=1.5,d=.35)=>anim(d,t=>U.c.u.uHot.value=(1-t)*k,()=>U.c.u.uHot.value=0);
// 属性ごとの着弾
export const IMPACT={
 sky(a,b=1){arc(a.clone().add(V(rnd(-1,1),1.1,1.6)),a,{w:.05,j:.4,d:.26,f:1});burst(a,50*b,'#8fbcff',{v:4.6,i:6,s:.07});plate('crack',a,.95*b,1.2,'#5f9bff',{flat:1,z:.02,ro:2});light(a,'#8fc0ff',17*b)},
 fire(a,b=1){plate('blast',a,1.05*b,.62,'#ff5a18',{z:a.z+.25});burst(a,70*b,'#ff7a2a',{v:4.4,i:6.5,s:.085,up:1.2,gr:.5});burst(a,18,'#ffe7b0',{v:2.6,i:7,s:.12,l:.5});plate('crack',a,1*b,1.6,'#ff4a10',{flat:1,z:.02,ro:2});light(a,'#ff7a30',22*b,.45)},
 water(a,b=1){plate('splash',a,1.15*b,.7,'#2fbdf0',{z:a.z+.2});burst(a,60*b,'#8fe4ff',{v:3.4,i:3.4,s:.075,z:5,gr:-13,l:.8,d:.8});ring(a,'#4fd0ff',1.7*b,.6);light(a,'#4fd0ff',15*b,.4)},
 earth(a,b=1){rocks(a,12*b|0,{s:b});spikes(a,8,.5,.8*b);burst(a,34*b,'#ffd98a',{v:3,i:3.6,s:.07});plate('crack',a,1.15*b,1.5,'#ffb84a',{flat:1,z:.02,ro:2});light(a,'#ffd98a',15*b,.4)},
 myst(a,b=1){plate('vortex',a,1.15*b,.85,'#a64dff',{z:a.z+.25});burst(a,50*b,'#c08aff',{v:2.8,i:5,s:.08,gr:.6,l:1});plate('smoke',a,1*b,.9,'#5a2a9a',{z:a.z+.1});light(a,'#b070ff',18*b,.5)},
 none(a,b=1){burst(a,60*b,'#ffe2a0',{v:4,i:6,s:.075});light(a,'#ffe2a0',28*b)}};
export const KC={sky:'#8fbcff',fire:'#ff6a24',water:'#3fc8ff',earth:'#c8e86a',myst:'#b066ff',none:'#ffe2a0'};
export function hit(U,n,o={}){const a=mid(U);U.hp-=n;redraw(U);if(n>0){num(a,'−'+n,n>=5?'big':'');heat(U);if(!o.quiet)se(n>=4?'hit':'hitS',.9)}else{num(a,o.why||'0','txt guard');se('guard')}
 if(o.kind)IMPACT[o.kind](a,o.big||clamp(.7+n*.08,.7,1.25))}
export function shieldBreak(U){plate('shield',mid(U),1.55,.45,'#9fd8ff',{z:mid(U).z+.2});burst(mid(U),26,'#cfeaff',{v:3.4,i:4,s:.06});se('guard',.9)}
export async function burnOut(L){if(!L.length)return;se('ko',.85);const A=Promise.all(L.map(U=>{const c=U.c,o=c.g.position.clone(),col=U.col;c.lock=1;c.rimT=0;rmUnit(U);let e=0;return tw(U.hero?1.6:.95,t=>{c.u.uBurn.value=t;c.g.position.z+=.006;if((e+=1)%2===0)burst(V(o.x,o.y-.6+t*1.3,o.z),5,col,{w:.5,h:.12,v:.7,up:1.1,z:1.2,i:5,s:.06,l:1.1,gr:.6,d:.6})}).then(()=>{if(!U.hero&&!U.e.tok){const w=W_(U.f),g=w.grave&&w.grave.p;if(g)burst(o,10,col,{v:.6,i:4,s:.06,l:.7,to:V(g.x,g.y,.25)})}drop(c)})}));await(L.some(U=>U.hero)?A:wait(.5))}
export const popText=(U,t,cls='')=>num(mid(U),t,'txt '+cls);
// 神殿が1枚砕ける
export async function breakShrine(f,o={}){const w=W_(f),s=w.shr.pop();if(!s)return;w.sn=w.shr.length;s.lock=1;s.rimT=0;const col=themes()[f===p?0:1].c,a=s.g.position.clone(),z0=a.z;se('shLift',.7);
 await tw(.26,k=>{s.g.position.z=z0+.55*eo(k);s.g.rotation.x=.35*eo(k);s.g.scale.setScalar(SS*(1+.35*eo(k)));if(rand()<.8)burst(s.g.position,3,col,{w:.25,h:.35,v:.3,i:5,s:.06,l:.4})});await wait(.05);
 const b=s.g.position.clone();s.g.visible=false;se('shrine',.95);shatter(b,SS*1.35,col);ring(V(a.x,a.y,0),col,1.7,.7);burst(b,90,col,{v:4.2,i:6,s:.075});burst(b,26,'#fff3cf',{v:2.4,i:7,s:.12,l:.55});plate('crack',V(a.x,a.y,0),1.2,1.8,col,{flat:1,z:.02,ro:2});light(b,col,44,.5);lay.brk={f,at:b};dropBack(s);layout();await wait(o.short?.22:.42);if(GX.onShr)await GX.onShr(f)}
// 場に出る
export async function enter(U,o={}){const c=U.c,q=U.c.p.clone(),k=U.kind,mine=U.f===p,big=o.big||rankOf(U.f,U.e)==='R'||rankOf(U.f,U.e)==='SR';c.lock=1;const from=o.from||V(q.x,q.y+(mine?-1.2:1.2),5),Fh=front(mine?.44:.37,view.w*(o.back?.5:.4),3,q.x*18),h=Fh.p,s2=o.fast?c.s:Fh.s,rx=o.rx??TILT;c.g.position.copy(from);c.g.rotation.set(rx,o.ry??0,0);c.g.scale.setScalar(o.s0||c.s*.8);se('draw',.7);
 if(!o.fast){plate('rune',V(q.x,q.y,0),1.05,1.15,U.col,{flat:1,z:.03,ro:2});await tw(o.back?.42:.34,t=>{const e=eo(t);c.g.position.lerpVectors(from,h,e);c.g.rotation.set(rx+(TILT-rx)*e,(o.back?Math.PI:0)*(1-e)+(o.back?0:Math.PI*2*e),0);c.g.scale.setScalar((o.s0||c.s*.8)+(s2-(o.s0||c.s*.8))*e)});await wait(o.read??(big?.26:.1))}
 const a=c.g.position.clone(),s=c.g.scale.x,r=c.g.rotation.x;await tw(.19,t=>{c.g.position.lerpVectors(a,q,ei(t));c.g.rotation.set(r*(1-t),0,0);c.g.scale.setScalar(s+(c.s-s)*t)});
 se('land',.9);ring(V(q.x,q.y,0),U.col,2,.7);burst(q,70,U.col,{w:.45,h:.7,v:3.4,z:1,i:2.6,s:.055});if(big){plate('pillar',V(q.x,q.y+.9,0),1.5,.7,U.col,{z:.25,sx:.8});light(q,U.col,30,.45)}else light(q,U.col,14,.4);
 if(k==='fire')plate('blast',q,1,.5,'#ff5a18',{flat:1,z:.1,ro:2});else if(k==='water')plate('splash',q,1.3,.6,'#2fbdf0',{flat:1,z:.1,ro:2});else if(k==='earth')rocks(q,6,{v:3});else if(k==='myst')plate('smoke',q,1.3,.9,'#6a30b0',{flat:1,z:.08,ro:2});else if(k==='sky')arc(V(q.x+rnd(-1,1),q.y+2,3.6),q,{w:.06,j:.5,d:.3});c.lock=0;U.fresh=0}
// 札が消えて、力になる（呪文）
export async function toLight(c,col){c.lock=1;const b=c.g.position.clone();tw(.42,k=>{c.u.uBurn.value=k}).then(()=>drop(c));burst(b,60,col,{w:c.g.scale.x*.5,h:c.g.scale.x*.7,v:1.2,i:5});await wait(.14)}

// ---------- 状態の差を出す ----------
export let sched=0,hold={n:0},lock=Promise.resolve();
export const newHold=()=>{hold={n:0}};
export const run=f=>{const g=GX.gen,r=lock.then(()=>g===GX.gen?f():0);lock=r.catch(e=>console.error(e));return r};
export async function settled(){while(lay.reading)await new Promise(r=>setTimeout(r,60));for(let i=0;i<20;i++){if(sched){clearTimeout(sched);sched=0;await run(flush)}const l=lock;await l;if(l===lock&&!sched)return}}
export function schedule(){if(sched||hold.n)return;sched=setTimeout(()=>{sched=0;if(!hold.n)run(flush)},0)}
export function diff(){const D={dmg:[],heal:[],gain:[],gone:[],leave:[],fresh:[],subs:[]};if(!p||!c)return D;const subs=subLog;
 for(const f of[p,c]){const w=W_(f);for(const U of w.units.values()){const e=U.e,inn=f.units.includes(e),sb=subs.find(s=>s.uid===e.uid),d=e.hp-U.hp,dm=e.max-U.max;
   if(sb&&!U.sub){D.dmg.push({U,n:Math.max(1,U.hp),sub:1});D.subs.push(U)}else if(dm>0&&inn&&!U.hero){D.gain.push({U,k:'hp',n:dm});if(d-dm>0)D.heal.push({U,n:d-dm});else if(d-dm<0)D.dmg.push({U,n:dm-d})}else if(d<0)D.dmg.push({U,n:-d});else if(d>0&&inn)D.heal.push({U,n:d});
   if(!inn)(e.hp<=0?D.gone:D.leave).push(U);else{const a=atkOf(e);if(a>U.atk&&!U.evo)D.gain.push({U,k:'atk',n:a-U.atk});else if(a<U.atk&&(e.weak||0)>(U.weak||0))D.gain.push({U,k:'weak',n:U.atk-a});U.weak=e.weak||0;
    if((e.shield||0)>U.shield)D.gain.push({U,k:'shield',n:(e.shield||0)-U.shield});if((e.bindNext||e.bound)&&!U.bind)D.gain.push({U,k:'bind'});for(const m of marks(f,e))if(m!=='縛'&&!U.marks.includes(m))D.gain.push({U,k:m});if((e.extraAtt||0)>(U.ex||0))D.gain.push({U,k:'ex'});U.ex=e.extraAtt||0;if(e.haste&&!U.haste&&!U.e.tok)D.gain.push({U,k:'haste'});U.haste=e.haste}}
  for(const e of f.units)if(!w.units.has(e.uid)&&!(e.hp<=0&&!e.hero))D.fresh.push([f,e])}return D}
const GT={守:'守護',隠:'狙われない',剛:'金剛不壊',貫:'すり抜け'};
export async function flush(o={}){if(!p||!c||!GX.on)return;let D=diff();const q=o.quiet;
 // すでに力尽きて見えている札は、先に燃え落ちる
 const first=D.gone.filter(U=>U.hp<=0);let src=o.src||null;if(first.length){if(!src&&D.dmg.length)src=first[0];await burnOut(first)}
 // 良い変化
 if(D.gain.length||D.heal.length){let any=0;for(const {U,k,n} of D.gain){any=1;const a=mid(U),z=a.z+.22;if(k==='shield'){U.shield=U.e.shield;plate('shield',a,1.6,.9,'#8fd0ff',{z});popText(U,'シールド'+U.shield,'guard');se('guard',.7)}else if(k==='atk'){plate('rune',V(a.x,a.y,0),1,.9,'#ffb040',{flat:1,z:.04,ro:2});burst(a,26,'#ffc860',{w:.4,h:.6,v:.4,up:1.4,i:4.5,s:.06,gr:1.4});popText(U,'攻撃力+'+n,'up');se('bless',.6)}else if(k==='hp'){popText(U,'体力+'+n,'up')}else if(k==='weak'){plate('smoke',a,1,.8,'#6a3fb0',{z});popText(U,'攻撃力−'+n,'down')}else if(k==='bind'){U.bind=true;plate('splash',a,1.15,.75,'#2fbdf0',{z});ring(V(a.x,a.y,0),'#4fd0ff',1.4,.8);popText(U,'足止め','guard');se('cast',.45);anim(.6,t=>U.c.u.uBind.value=t)}else if(k==='ex')popText(U,'もう1回攻撃','up');else if(k==='haste')popText(U,'すぐ攻撃できる','up');else if(GT[k]){plate('shield',a,1.6,.9,k==='剛'?'#ffd36a':'#c79bff',{z});popText(U,GT[k],k==='剛'?'up':'guard');se('guard',.7)}
   U.atk=atkOf(U.e);U.marks=marks(U.f,U.e);if(k==='hp'){U.max=U.e.max;U.hp+=n}redraw(U)}
  for(const {U,n} of D.heal){any=1;const a=mid(U);U.hp+=n;U.max=U.e.max;plate('leaf',a,1,.8,'#8ff07a',{z:a.z+.2});burst(a,30,'#a8ff8a',{w:.4,h:.6,v:.3,up:1.2,i:3.6,s:.07,gr:1.2,l:1});num(a,'+'+n,'heal');se('bless',.6);redraw(U)}
  if(any)await wait(D.dmg.length||D.fresh.length?.34:.46)}
 // ダメージ
 if(D.dmg.length){if(src){const a=src.x!=null?src:mid(src),k=o.kind||src.kind||'none';se('cast',.5);await Promise.all(D.dmg.map((d,i)=>wait(i*.05).then(()=>orb(a,mid(d.U),KC[k],{d:.34}))))}
  D.dmg.forEach((d,i)=>{const h=U=>hit(U,d.n,{kind:o.noImpact?null:o.kind||(src&&src.kind)||'none',quiet:i>0});if((d.U.e.shield||0)<d.U.shield){d.U.shield=d.U.e.shield||0;shieldBreak(d.U)}h(d.U)});await wait(o.after??.44)}
 // 主神の身代わりに、神殿が砕ける
 if(D.subs.length){for(const U of D.subs){U.sub=1;await breakShrine(U.f,{short:1});const a=mid(U);plate('pillar',V(a.x,a.y+.9,0),2,.9,'#ffe2a0',{z:.3});ring(V(a.x,a.y,0),'#ffe2a0',2,.7);anim(.6,t=>U.c.u.uWhite.value=(1-t)*.9,()=>U.c.u.uWhite.value=0);U.hp=U.e.hp;U.max=U.e.max;U.sub=0;num(a,'全回復','txt heal');se('bless',.7);redraw(U);await wait(.4)}subLog=subLog.filter(s=>!D.subs.some(U=>U.e.uid===s.uid))}
 const late=D.gone.filter(U=>W_(U.f).units.get(U.e.uid)===U);if(ending){const h=late.find(U=>U.hero);if(h)late.splice(late.indexOf(h),1)}await burnOut(late);
 // 神殿の枚数
 for(const f of[p,c]){const w=W_(f);while(w.shr.length>f.shrines.length)await breakShrine(f)}
 // 場を離れる（手札へ戻る・墓地へ送る）
 const flew=[];await Promise.all(D.leave.map(async U=>{const w=W_(U.f),k=handKey(U.e.id),back=U.f.hand.filter(x=>x===k).length>w.hand.filter(x=>x.key===k).length||U.f!==p&&U.f.hand.length>w.hand.length;rmUnit(U);const c0=U.c;c0.lock=1;const a=c0.g.position.clone();
   if(back||!U.e.tok&&!(U.f.grave||[]).includes(k)){se('draw',.8);popText(U,'手札へ','guard');plate('splash',a,1.1,.6,'#2fbdf0',{z:a.z});const h=U.f===p?at(view.w/2,view.h-lay.handH*.5,2.4):at(view.w/2,lay.top-20,1.4);await tw(.5,t=>{const e=io(t);c0.g.position.lerpVectors(a,h,e);c0.g.position.z+=Math.sin(t*3.14)*1.2;c0.g.rotation.set(TILT*e,(U.f===p?2:1)*Math.PI*e,0);c0.g.scale.setScalar(c0.s*(1-.45*e))});flew.push([U.f,k,h]);drop(c0)}
   else{se('ko',.6);plate('vortex',a,1.1,.8,'#a64dff',{z:a.z+.2});const g=w.grave.p;await tw(.5,t=>{const e=ei(t);c0.u.uBurn.value=t*.8;c0.g.position.lerpVectors(a,V(g.x,g.y,.4),e);c0.g.scale.setScalar(c0.s*(1-.6*e))});drop(c0)}}));
 // 新しく出る
 for(const [f,e] of D.fresh){if(!f.units.includes(e))continue;const U=mkUnit(f,e);if(q){snapTo(U.c);continue}const g=W_(f).grave,fromG=!e.tok&&(f.grave||[]).length<W_(f).gn;await enter(U,fromG?{from:g.p.clone(),s0:SS,rx:0,read:.05}:e.tok?{fast:0,from:o.src?(o.src.x!=null?o.src:mid(o.src)):mid(heroU(f)||U),s0:.2,read:0}:{})}
 syncStatic();await syncPiles(q,flew);layout();unready()}
// 数値と印だけの書き直し
export function syncStatic(){for(const f of[p,c])for(const U of W_(f).units.values()){const e=U.e;if(!f.units.includes(e))continue;U.hp=e.hp;U.max=e.max;U.atk=atkOf(e);U.shield=e.shield||0;U.marks=marks(f,e);const b=!!(e.bindNext||e.bound);if(U.bind&&!b)anim(.4,t=>U.c.u.uBind.value=1-t);U.bind=b;redraw(U)}}
async function syncPiles(q,flew=[]){const P=[];
 for(const f of[p,c]){const w=W_(f),mine=f===p,G=(f.grave||[]).length,gotG=G<w.gn;
  // 手札：順番どおりに見比べ、なくなった札と増えた札を分ける
  if(mine){const keep=[],old=[...w.hand];for(const k of f.hand){const i=old.findIndex(x=>x.key===k);if(i>=0)keep.push(old.splice(i,1)[0]);else keep.push(null)}old.forEach(c0=>{c0.lock=1;const a=c0.g.position.clone();P.push(tw(.25,t=>{c0.g.position.z=a.z+t;c0.u.uBurn.value=t}).then(()=>drop(c0)))});
   let n=0;f.hand.forEach((k,i)=>{if(keep[i])return;const c0=mkHand(k);c0.isNew=1;keep[i]=c0;const fl=flew.find(x=>x[0]===f&&x[1]===k),rv=lay.reveal&&lay.reveal.key===k?lay.reveal:null;c0.lock=1;c0.from=fl?fl[2]:rv?rv.at:gotG?w.grave.p.clone():V(w.deck.p.x,w.deck.p.y,.6);if(rv)lay.reveal=null;c0.dl=n++;c0.flip=!fl&&!rv&&!gotG});w.hand=keep}
  else{while(w.hand.length>f.hand.length){const c0=w.hand.pop();dropBack(c0)}let n=0;while(w.hand.length<f.hand.length){const c0=mkFoeHand();c0.lock=1;c0.isNew=1;c0.dl=n++;c0.from=V(w.deck.p.x,w.deck.p.y,.6);w.hand.push(c0)}}
  w.dn=f.deck.length;w.gn=G;drawGrave(w,f.grave||[]);w.mp=f.mp;w.max=f.max}
 layout();
 for(const w of[W.p,W.c])for(const c0 of w.hand)if(c0.isNew){c0.isNew=0;if(q){c0.lock=0;snapTo(c0);continue}const mine=w===W.p,a=c0.from;c0.g.position.copy(a);c0.g.scale.setScalar(SS);P.push(wait(c0.dl*.09).then(()=>{se('draw',mine?.8:.4);return tw(mine?.42:.32,t=>{const e=io(t);c0.g.position.lerpVectors(a,c0.p,e);c0.g.position.z+=Math.sin(t*3.14)*1.5;c0.g.rotation.set(c0.r.x*e,(c0.flip?Math.PI:0)*(1-e),c0.r.z*e);c0.g.scale.setScalar(SS+(c0.s-SS)*e)})}).then(()=>{c0.lock=0}))}
 await Promise.all(P)}
let unready=()=>{};export const onSync=f=>unready=f;

// ---------- 対戦の用意 ----------
export function clearBoard(){for(const c0 of[...cards])drop(c0);for(const c0 of[...backs])dropBack(c0);W.p=side();W.c=side();lay.brk=lay.reveal=null;stage.dim=0;unfocus()}
export function build(){clearBoard();for(const f of[p,c]){const w=W_(f);w.deck=mkBack();w.deck.pile=f===p?'p':'c';w.grave=mkGrave();w.grave.pile=w.deck.pile+'g';for(let i=0;i<f.shrines.length;i++){const s=mkBack(cardMat({color:'#e0b45a',metalness:1,roughness:.3},{uBurn:{value:0},uHot:{value:0},uDim:{value:0},uBind:{value:0},uWhite:{value:0},uLit:{value:0},uCol:{value:new T.Color('#ffd27a')}},0));s.shr=f===p?'p':'c';
   s.rim=new T.Mesh(new T.PlaneGeometry(1.5,2),new T.ShaderMaterial({uniforms:{t:uT,k:{value:0},c:{value:new T.Color(themes()[f===p?0:1].c)}},transparent:true,depthWrite:false,...ADD,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t,k;uniform vec3 c;void main(){vec2 q=abs(v)-vec2(.46,.71);float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.05;float g=exp(-abs(d)*18.)*1.6;gl_FragColor=vec4(c*g*k*1.7,1.);}'}));s.rim.position.z=-.05;s.rim.visible=false;s.g.add(s.rim);w.shr.push(s)}
  w.sn=w.shr.length;w.dn=f.deck.length;w.gn=(f.grave||[]).length;for(const e of f.units)mkUnit(f,e,1);
  if(f===p)f.hand.forEach(k=>w.hand.push(mkHand(k)));else f.hand.forEach(()=>w.hand.push(mkFoeHand()));w.mp=f.mp;w.max=f.max}
 layout(true)}
export function assets(){const L=new Set();for(const f of[p,c]){for(const k of[...f.deck,...f.hand,...f.shrines])L.add(srcOf(isSum(k)?sumId(k):k));for(const st of f.id===0?[0,1,2,3,4]:[0,1,2])L.add(cardImg(f.id,st));if(f.id===24)L.add(srcOf('lk-t'));for(const st of f.id===0?[2,4]:[2])L.add(godSrc(f.id,st,1))}imgFree(L);return [...L]}

// ---------- 手前に大きく見せる ----------
export const big={c:null,rx:0,ry:0,tx:0,ty:0};
export function bigCard(o){bigDrop();const c0=mkCard({scene:O,dep:o.dep||o.src,W:o.W||832,col:o.col,foil:o.foil});c0.lock=1;paint(c0,o.draw);if(o.src)whenImg(o.src,()=>!c0.dead&&paint(c0,o.draw));big.c=c0;big.rx=big.ry=big.tx=big.ty=0;orim.color.set(o.col);orim.intensity=14;return c0}
export function bigPlace(px,py,wpx){const c0=big.c,q=oAt(px,py);big.home=q;big.s=oScale(wpx);c0.g.position.copy(q);c0.g.scale.setScalar(big.s)}
export function bigDrop(){if(big.c){const x=big.c;big.c=null;drop(x)}}
tick.push((dt,raw)=>{const c0=big.c;if(!c0||c0.free)return;const k=1-Math.exp(-raw*10);if(!big.drag){big.tx*=1-k*.35;big.ty*=1-k*.35}big.rx+=(big.tx-big.rx)*k;big.ry+=(big.ty-big.ry)*k;c0.g.rotation.set(big.rx+Math.sin(uT.value*.8)*.04,big.ry+Math.cos(uT.value*.6)*.07,0)});
// ホームやパックの間は、盤面をずっと隠しておく（view.keep）
export const veil=k=>{view.veilT=Math.max(k,view.keep||0);document.body.classList.toggle('cine',k>0)};
// 札の説明（ルール側の文章をそのまま使う）
export const nameOf=(f,e)=>e.hero?stageOf(e.id,routeStage(f)).name:cardLabel(handKey(e.id));
export const textOf=(f,e)=>e.hero?stageText(e.id,routeStage(f)):cardFull(e.id);
