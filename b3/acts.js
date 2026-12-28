// ルール側とのつなぎ目：ルールの関数が動いた結果を受け取り、演出にする（ルールは変えない）
import {T,S,O,V,$,rnd,rand,clamp,TILT,uT,anim,tw,wait,eo,ei,io,eb,view,at,oAt,oScale,calmFX,clock} from './core.js';
import {ROW,SHR,SX,HS,MS,SS,PX,MIDY,TYPE,NONE,themes,turnGlow,stage,haloU} from './stage.js';
import {snapTo,mkCard,mkBack,drop,dropBack,paint,drawFull,drawField,setCol,colOf,typeOf,srcOf,godSrc,FOIL} from './card.js';
import {burst,plate,ring,light,flash,ribbon,kill,arc,sky,orb,lance,rocks,spikes,tidal,shatter,num,se} from './fx.js';
import * as vw from './view.js';
import {W,W_,U_,heroU,kindOf,lay,focus,unfocus,mid,rest,IMPACT,KC,hit,shieldBreak,burnOut,popText,breakShrine,enter,toLight,front,run,settled,schedule,diff,flush,syncStatic,layout,redraw,bigCard,bigPlace,bigDrop,big,veil,mkHand,nameOf,srcU} from './view.js';
import * as ui from './ui.js';
import {shuffle} from './shuffle.js';

const kF=f=>TYPE[GOD_CARDS[f.id].type]?TYPE[GOD_CARDS[f.id].type].k:'none',center=k=>V(0,ROW[k],.2);
const foeMark=f=>f===p?'c':'p',meMark=f=>f===p?'p':'c';

// 起きた効果を、操作の帯の上に短く出す（数字で見えている攻撃と反撃は省く）
const note=(kind,L0)=>{let t=String(latest||'');if(kind==='skill'&&L0&&t.startsWith(L0))t=t.slice(L0.length);let L=t.split('　').map(x=>x.trim()).filter(Boolean);if(kind!=='skill')L=L.slice(1);L=L.filter(x=>!/ダメージ・反撃|^神殿が/.test(x));if(L.length)ui.say(L.slice(-3).join('\n'),2400+L.length*600)};
// ---------- 攻撃 ----------
GX.strike=async(f,u,d,v)=>{const H0=vw.hold;await settled();H0.n++;let ok=0;/* GX.on○○ は、ストーリーで対戦の途中に漫画のコマを出す所 */
 try{const A=U_(u),B=v?U_(v):null,w=W_(d);if(!A||v&&!B){resolveStrike(f,u,d,v);ok=1}
  if(!ok)await run(async()=>{const c0=A.c,k=A.kind,col=KC[k],sh=v?null:w.shr[w.shr.length-1],T0=B?B.c.g.position.clone():sh?sh.g.position.clone():V(0,ROW[foeMark(f)],.15);A.c.rimT=0;ui.lite();
   const uh=u.hp,vh=v&&v.hp,shB=v?(v.shield||0):0,shA=u.shield||0;resolveStrike(f,u,d,v);const H=f.hitInfo||{},dv=v?(f.hitInfo?H.v:vh-v.hp):0,du=v?(f.hitInfo?H.u:uh-u.hp):0,fin=!!ending,over=f.overflowHit,th=f.thunderHit,sp=f.spearHit;f.thunderHit=f.spearHit=null;const why=zeroWhy;zeroWhy='';
   // 構える → 突っ込む
   c0.lock=1;const z=c0.g.position.clone(),dd=T0.clone().sub(z),dir=dd.clone().normalize();if(fin&&GX.onFin)await GX.onFin(f);focus(T0,fin?.34:.2);se('pick');if(f===c){c0.rimT=1;if(B)B.c.rimT=1;await wait(.26)}
   await tw(.24,t=>{const e=eo(t);c0.g.position.set(z.x-dir.x*.28*e,z.y-dir.y*.28*e,z.z+.8*e);c0.g.rotation.x=-dir.y*.3*e;c0.g.rotation.y=dir.x*.3*e;c0.u.uHot.value=.4*t});c0.rimT=0;if(B)B.c.rimT=0;se('dash',.8);
   const s=c0.g.position.clone(),e=T0.clone().sub(dir.clone().multiplyScalar(((A.slot?MS:HS)*.75+(B?(B.slot?MS:HS)*.75:.3))*(B?.82:.9)));e.z=.5;if(fin)clock.slow=.45;
   await tw(.15,t=>{c0.g.position.lerpVectors(s,e,ei(t));c0.g.rotation.x=-dir.y*(.3-.62*t);burst(c0.g.position,3,col,{w:.4,h:.5,v:.4,z:.4,i:4,s:.08,l:.35,gr:0})});
   const hp=T0.clone().sub(dir.clone().multiplyScalar(B?(B.slot?MS:HS)*.42:.12));hp.z=.5;const pw=clamp(.75+dv*.07,.8,1.35)*(fin?1.35:1);se('hit');
   plate('slash',hp,1.25*pw,.34,col,{z:hp.z+.25,rot:Math.atan2(dir.y,dir.x)-1.57+rnd(-.5,.5),ro:8});IMPACT[k](hp,pw);burst(hp,34,'#fff1cf',{v:3.2,i:8,s:.12,l:.45});ring(V(hp.x,hp.y,0),col,2.1*pw,.5);
   if(B){if((v.shield||0)<shB){B.shield=v.shield||0;shieldBreak(B)}hit(B,dv,{quiet:1,why:why||'影分身'});if((u.shield||0)<shA){A.shield=u.shield||0;shieldBreak(A)}const tp=B.c.g.position.clone();anim(.3,t=>{if(!B.c.lock)B.c.g.position.set(tp.x+dir.x*.17*Math.sin(t*3.14),tp.y+dir.y*.17*Math.sin(t*3.14),tp.z)})}
   else if(sh)await breakShrine(d,{short:1});
   if(fin){flash(.06,.4,'#fff0cc');await wait(.3);clock.slow=1}else await wait(.07);
   if(over){const O_=U_({uid:over.uid});if(O_&&over.n>0){await orb(hp,mid(O_),col,{d:.24});hit(O_,over.n,{kind:k})}}
   if(du>0){await wait(.16);hit(A,du,{kind:B.kind,big:.7})}
   const n=c0.g.position.clone(),rx=c0.g.rotation.x,ry=c0.g.rotation.y;await tw(.34,t=>{const q=io(t);c0.g.position.lerpVectors(n,z,q);c0.g.position.z+=Math.sin(t*3.14)*.4;c0.g.rotation.set(rx*(1-q),ry*(1-q),0);c0.u.uHot.value=.4*(1-t)});c0.lock=0;
   if(th){await wait(.12);sky(mid(A),1.05);hit(A,th.n,{why:'軽減'});await wait(.3)}
   if(sp){const S_=U_({uid:sp.uid});if(S_){await lance(V(z.x*.3,ROW[meMark(f)]*.6,6.5),mid(S_),'#ffe07a');IMPACT.earth(mid(S_),1);hit(S_,sp.n,{why:'軽減'});await wait(.3)}}
   await wait(.16);note('strike');await flush({src:null,kind:k});if(!fin)unfocus()})}
 finally{H0.n--;f.hitInfo=null}
 render();await shrineReveal(f,u,d);await shrineReveal(d,u,f)};

// ---------- 札を使う ----------
// 手札（相手は裏向き）から、使う札を取り出す
function takeCard(f,k){const w=W_(f);if(f===p){const out=q=>{S.attach(q.g);return q};let i=lay.held?w.hand.indexOf(lay.held):-1;if(i<0||w.hand[i].key!==k)i=w.hand.findIndex(x=>x.key===k);lay.held=null;return i>=0?out(w.hand.splice(i,1)[0]):null}const b=w.hand.pop(),a=b?b.g.position.clone():V(0,4,1);if(b)dropBack(b);const c0=mkHand(k,1);c0.lock=1;c0.g.position.copy(a);c0.g.rotation.set(TILT,Math.PI,0);c0.g.scale.setScalar(.4);c0.foe=1;return c0}
// 呪文の札を中央に掲げる
async function present(f,c0,k,aimAt){if(!c0)return;const mine=f===p,a=c0.g.position.clone(),s0=c0.g.scale.x,r0=c0.g.rotation.clone(),F0=front(mine?.42:.37,view.w*(mine?.46:.54),3.1),z=F0.p,s1=F0.s;lay.hold=z;c0.lock=1;c0.rimT=0;c0.lift=0;se('gather',.8);ui.lite();const R_=['R','SR'].includes(cardRarity(isSum(k)?sumId(k):k));
 await tw(.36,t=>{const e=eo(t);c0.g.position.lerpVectors(a,z,e);c0.g.rotation.set(r0.x+(TILT-r0.x)*e,r0.y*(1-e),r0.z*(1-e));c0.g.scale.setScalar(s0+(s1-s0)*e)});
 plate('rays',V(z.x,z.y,z.z-.3),2.3,(mine?(R_?.34:.2):.95)+.45,c0.col,{z:z.z-.3,g:R_?1.1:.6});if(!mine)ui.caption(cardLabel(k),cardFull(isSum(k)?sumId(k):k));await wait(mine?(R_?.34:.2):.95);if(aimAt)focus(aimAt,.2);await toLight(c0,c0.col)}

const all=(L,f,gap=.07)=>Promise.all(L.map((x,i)=>wait(i*gap).then(()=>f(x,i))));
const heroP=f=>{const h=heroU(f);return h?mid(h):center(meMark(f))},pileP=(f,g)=>{const w=W_(f),o=g?w.grave:w.deck;return V(o.p.x,o.p.y,.35)};
const oz=f=>(lay.hold||V(0,1,3.2)).clone();
const inferno=async(rows,n=9)=>{stage.dim=.35;se('ko',.7);for(let i=0;i<n;i++){const x=-2.1+4.2*i/(n-1);for(const r of rows){const a=V(x,ROW[r]+rnd(-.35,.35),.2);plate('blast',a,rnd(.9,1.25),.75,'#ff4a10',{z:.4});burst(a,16,'#ff8a30',{v:2.6,up:1.6,i:6,s:.09,gr:.8})}light(V(x,MIDY,1),'#ff6a24',40,.4);await wait(.045)}stage.dim=0};
// 札ごとの見せ方。D＝変わる所の一覧。着弾の直前まで
const deckRune=async(f,col)=>{const a=pileP(f);plate('rune',V(a.x,a.y,0),.75,1,col,{flat:1,z:.03,ro:2});burst(a,30,col,{v:.8,up:.8,i:4,s:.06});await wait(.22)};
const CAST={
 'sky-5':async(D,f)=>{await all(D.dmg,d=>{const a=mid(d.U);plate('pillar',V(a.x,a.y+1.1,0),2.4,.8,'#8fbcff',{z:.4});return wait(.12).then(()=>sky(a,.9))},.12)},
 'zs-s3':async(D,f,t)=>{const a=mid(U_(t)||heroU(foeOf(f)));await lance(V(a.x*.3,a.y-3.6,7),a,'#ffd27a',{w:.2});sky(a,1.6);await wait(.1)},
 'zs-s1':async(D,f,t)=>{for(const d of D.dmg)sky(mid(d.U),1.1);await wait(.12)},sun:async(D,f,t)=>{for(const d of D.dmg)sky(mid(d.U),d.n>=3?1.35:.9);await wait(.12)},
 'zs-s2':async(D,f)=>{const a=center(meMark(f));plate('pillar',V(0,a.y+1.2,0),3.2,1.1,'#ffe2a0',{z:.2});plate('rune',V(0,a.y,0),2.1,1.3,'#8fbcff',{flat:1,z:.03,ro:2});se('bless');await wait(.4)},
 'fire-5':async(D,f)=>{const h=heroU(foeOf(f)),a=mid(h);stage.dim=.4;const g=plate('blast',V(0,MIDY,5),.6,0,'#ff5a18',{ro:7});await tw(.55,t=>{g.scale.setScalar(.5+1*t);g.material.uniforms.k.value=.05+.2*t;g.position.lerpVectors(V(0,MIDY-.5,5),V(a.x,a.y,1),ei(t));burst(g.position,5,'#ff8a30',{v:.8,i:6,s:.1,l:.5,gr:.5})});g.userData.free();stage.dim=0;IMPACT.fire(a,1.8);flash(.16,.4,'#ff7a30');await wait(.05)},
 'lk-s3':async(D,f)=>inferno(['c','p'],10),
 'ps-s3':async(D,f)=>tidal(f===p,ROW[foeMark(f)],'#2fbdf0',1.15),
 'ps-s2':async(D,f,t)=>{const a=mid(U_(t)||heroU(foeOf(f)));await Promise.all([-.34,0,.34].map((x,i)=>wait(i*.05).then(()=>lance(oz(f).add(V(x*2,-1,0)),a.clone().add(V(x*.5,0,0)),'#5fdcff',{w:.12}))))},
 'water-8':async(D,f,t)=>{const U=D.leave[0];if(U){const a=mid(U);plate('vortex',a,1.35,.9,'#2fbdf0',{z:a.z+.2});se('cast',.7);await wait(.4)}},
 'od-s3':async(D,f,t)=>{const a=mid(U_(t)||heroU(foeOf(f)));plate('rays',V(0,f===p?-.4:3,4),2.6,.6,'#ffd97a',{z:4,g:1.6});await lance(V(a.x*.2,f===p?-2.6:5.6,7),a,'#ffd97a',{w:.26,d:.28});rocks(a,18,{v:3.4});flash(.14,.4,'#ffe2a0');IMPACT.earth(a,1.3)},
 'an-s2':async(D,f,t)=>{const a=mid(U_(t)||heroU(foeOf(f))),g=heroP(f);await all([0,1,2,3],i=>orb(g.clone().add(V(rnd(-.4,.4),rnd(-.3,.3),0)),a,'#c79bff',{d:.42,side:(i-1.5)*.9,s:.24}),.06);plate('vortex',a,1.3,.8,'#a64dff',{z:a.z+.2})},
 'mystic-5':async(D,f,t)=>{const a=mid(U_(t)||heroU(foeOf(f))),g=pileP(f,1);plate('rune',V(a.x,a.y,0),1.15,1.2,'#b066ff',{flat:1,z:.03,ro:2});await all([...Array(Math.min(6,Math.max(3,(f.grave||[]).length)))],(x,i)=>orb(g,a,'#c79bff',{d:.45,side:rnd(-1.4,1.4),s:.22}),.06);plate('vortex',a,1.45,.9,'#a64dff',{z:a.z+.2})},
 'lk-s1':async(D,f)=>{const a=center(meMark(f));for(const x of[-SX,SX])plate('blast',V(x,a.y,.2),.9,.6,'#ff5a18',{z:.3});await wait(.12)},
 seed:async(D,f)=>{const a=heroP(f);plate('leaf',a,1.3,.9,'#a8ff7a',{z:a.z+.2});rocks(a,5);await wait(.2)},mirror:async(D,f)=>{const a=heroP(f);plate('rays',a,1.8,1,'#ffe2a0',{flat:1,z:.06,g:1.4});se('bless');await wait(.3)},
};
for(const k of['rain','draw','od-s1','od-s2','ps-s1','water-5','an-s3','an-s1'])CAST[k]=(D,f)=>deckRune(f,colOf(k));
const byKind={sky:async(D,f)=>{await all(D.dmg,d=>{sky(mid(d.U),1);return wait(.08)},.1)},fire:async(D,f)=>{await all(D.dmg,d=>orb(oz(f),mid(d.U),'#ff6a24',{d:.32,s:.5,arc:.6}))},water:async(D,f)=>{await all(D.dmg,d=>orb(oz(f),mid(d.U),'#3fc8ff',{d:.34,s:.42,arc:.8,tr:{z:1,gr:-6}}))},earth:async(D,f)=>{await all(D.dmg,d=>orb(oz(f),mid(d.U),'#d8e86a',{d:.34}))},myst:async(D,f)=>{await all(D.dmg,d=>orb(oz(f),mid(d.U),'#b066ff',{d:.4}))},none:async(D,f)=>{await all(D.dmg,d=>orb(oz(f),mid(d.U),'#ffe2a0',{d:.34}))}};
async function castFx(f,k,t){const kd=kindOf(k),D=diff(),g=[...new Set([...D.gain,...D.heal].map(x=>x.U))];
 if(CAST[k])await CAST[k](D,f,t);else{if(g.length)await all(g,U=>orb(oz(f),mid(U),KC[kd],{d:.34,s:.4}));if(D.leave.length&&!g.length&&!D.dmg.length)await all(D.leave,U=>orb(oz(f),mid(U),KC[kd],{d:.34}));if(D.dmg.length)await(byKind[kd]||byKind.none)(D,f)}
 await flush({kind:kd,noImpact:['zs-s3','zs-s1','sun','sky-5','od-s3','fire-5'].includes(k)})}
async function playFx(f,k,t,c0){const w=W_(f);
 if(isSum(k)){const e=f.units[f.units.length-1],id=sumId(k),mk_=f.units.filter(x=>!x.hero&&x.id===id&&!w.units.has(x.uid))[0]||(!w.units.has(e.uid)?e:null);
  if(mk_){const U=vw.mkUnit(f,mk_),a=c0?c0.g.position.clone():null,s=c0?c0.g.scale.x:0,ry=c0?c0.g.rotation.y:0;const b=stats0(mk_);U.atk=b[0];U.hp=U.max=b[1];U.shield=0;U.marks=[];U.haste=1;redraw(U,1);if(c0)drop(c0);if(f===c)ui.caption(cardLabel(k),cardFull(id));focus(rest(U),.14);layout();await enter(U,{from:a,s0:s,back:f===c,read:f===c?.62:undefined});if(U.e.hp>0&&f.units.includes(U.e)&&U.e.max!==b[1]){U.hp=U.e.hp;U.max=U.e.max;redraw(U)}await wait(.08);note('play');const D=diff();await flush({src:D.dmg.length?U:null,kind:U.kind})}
  else{if(c0)drop(c0);await flush()}}
 else{const T_=t&&U_(t);await present(f,c0,k,T_?mid(T_):null);note('play');await castFx(f,k,t)}
 unfocus()}
const stats0=e=>gods[e.id]||[e.atk,e.max];
// ---------- 重ね召喚：下の札の力が上の札へ流れこみ、その席へ降りる ----------
async function stackFx(f,R_,U0,c0){const e=R_.u,w=W_(f);if(!e||!U0){if(c0)drop(c0);await flush();return}
 const mine=f===p,id=e.id,o0=U0.c,cA=U0.col,q=rest(U0),b=stats0(e);w.units.delete(U0.e.uid);const U=vw.mkUnit(f,e),c1=U.c;U.atk=b[0];U.hp=U.max=b[1];U.shield=0;U.marks=[];U.haste=1;redraw(U,1);o0.lock=c1.lock=1;o0.rimT=o0.dimT=0;o0.lift=0;
 const a=c0?c0.g.position.clone():V(q.x,q.y+(mine?-1.2:1.2),5),s0=c0?c0.g.scale.x:MS*.8,ry=c0?c0.g.rotation.y:0;if(c0)drop(c0);ui.lite();if(!mine)ui.caption(cardLabel(R_.k),cardFull(id));layout();
 const F0=front(mine?.4:.36,view.w*(mine?.42:.48),3,q.x*18),h=F0.p,s1=F0.s;c1.g.position.copy(a);c1.g.scale.setScalar(s0);c1.g.rotation.set(TILT,ry,0);stage.dim=.4;focus(q,.16);se('draw',.7);
 // 上の札が前へ、下の札は光って浮く
 plate('rune',V(q.x,q.y,0),1.2,1.5,U.col,{flat:1,z:.03,ro:2});const z0=o0.g.position.clone();
 await tw(mine?.32:.42,t=>{const k=eo(t);c1.g.position.lerpVectors(a,h,k);c1.g.rotation.set(TILT,mine?Math.PI*2*k:ry*(1-k),0);c1.g.scale.setScalar(s0+(s1-s0)*k);o0.g.position.set(q.x,q.y,z0.z+(.95-z0.z)*k);o0.u.uHot.value=1.2*t});
 ui.cut('重ね召喚',U.col,!mine,'up');se('gather',.9);const m=V(q.x,q.y,1);
 for(let i=0;i<3;i++)wait(i*.07).then(()=>orb(m.clone(),h.clone(),cA,{d:.3,side:(i-1)*.9,s:.3}));
 await tw(mine?.42:.7,t=>{o0.u.uWhite.value=ei(t)*1.5;o0.g.scale.setScalar(MS*(1-.12*t));c1.u.uHot.value=.9*Math.max(0,t-.3);burst(V(q.x+rnd(-.35,.35),q.y+rnd(-.5,.5),1),2,cA,{v:.2,z:.6,i:5,s:.07,l:.45,gr:0,to:h})});
 // 降りて、ひとつになる
 const p1=c1.g.position.clone(),s2=c1.g.scale.x;se('dash',.8);await tw(.17,t=>{const k=ei(t);c1.g.position.lerpVectors(p1,q,k);c1.g.rotation.set(TILT*(1-t),0,0);c1.g.scale.setScalar(s2+(MS-s2)*t);o0.g.position.z=.95-(.95-.02)*k});
 drop(o0);stage.dim=0;se('land');const g=V(q.x,q.y,.2);IMPACT[U.kind](g,.95);plate('pillar',V(q.x,q.y+1,0),2,.8,U.col,{z:.25});ring(V(q.x,q.y,0),U.col,2.5,.75);ring(V(q.x,q.y,0),'#fff0c8',1.8,.55);light(q,U.col,34,.5);burst(q,60,'#fff1cf',{w:.5,h:.7,v:3.4,i:5,s:.08,l:.5});
 anim(.45,t=>{c1.u.uWhite.value=1.1*(1-t);c1.u.uHot.value=1.2*(1-t)},()=>{c1.u.uWhite.value=c1.u.uHot.value=0});
 if(!U0.e.tok)orb(g.clone(),pileP(f,1),cA,{d:.42,s:.22,arc:.9});
 c1.lock=0;if(R_.ready||hasteOf(f,e))popText(U,'すぐ攻撃できる','up');
 if(e.hp>0&&f.units.includes(e)&&e.max!==b[1]){U.hp=e.hp;U.max=e.max;redraw(U)}await wait(.42);note('play');const D=diff();await flush({src:D.dmg.length?U:null,kind:U.kind});unfocus()}
GX.stack=async(f,i,m)=>{const H0=vw.hold;await settled();if(GX.onPlay)await GX.onPlay(f,f.hand[i]);const k=f.hand[i],U0=U_(m);H0.n++;try{const r=stackPlay(f,i,m);if(!r){lay.held=null;return false}await run(async()=>stackFx(f,r,U0,takeCard(f,k)))}finally{H0.n--}
 render();await shrineReveal(f,null,foeOf(f));await shrineReveal(foeOf(f),null,f);return true};
GX.freeStack=async(f,k,m)=>{const H0=vw.hold;await settled();const U0=U_(m);H0.n++;try{f.hand.push(k);const r=stackPlay(f,f.hand.length-1,m,1);if(!r){f.hand.pop();return false}await run(async()=>{const c0=mkHand(k,1);c0.lock=1;c0.g.position.copy(lay.brk&&lay.brk.at||V(0,MIDY,1));c0.g.scale.setScalar(.5);c0.g.rotation.set(TILT,Math.PI,0);await stackFx(f,r,U0,c0)})}finally{H0.n--}render();return true};
GX.doPlay=async(f,i,t)=>{const H0=vw.hold;await settled();const k=f.hand[i];if(GX.onPlay)await GX.onPlay(f,k);H0.n++;try{if(!play(f,i,t)){if(f===p){latest='その対象には使えません';ui.say(latest)}lay.held=null;return false}await run(async()=>playFx(f,k,t,takeCard(f,k)));if(GX.onDone)await GX.onDone(f,k)}finally{H0.n--}
 render();await shrineReveal(f,null,foeOf(f));await shrineReveal(foeOf(f),null,f);return true};

// ---------- 神殿が割れたとき（破殿解放） ----------
GX.freeUse=async(f,k,t)=>{const H0=vw.hold;await settled();H0.n++;try{f.hand.push(k);const i=f.hand.length-1;f.mp+=costOf(k);const ok=play(f,i,t);if(!ok){f.mp-=costOf(k);return false}latest='破殿解放！ '+latest;if(GX.onFree)await GX.onFree(f,k);
  await run(async()=>{const c0=mkHand(k,1);c0.lock=1;const b=lay.brk&&lay.brk.at||V(0,MIDY,1);c0.g.position.copy(b);c0.g.scale.setScalar(.5);c0.g.rotation.set(TILT,Math.PI,0);if(isSum(k)){await playFx(f,k,t,c0)}else{c0.free=1;await playFx(f,k,t,c0)}})}finally{H0.n--}render();return true};
GX.breachOne=async(f,k)=>{await settled();await gaugeUp(f);const mine=f===p&&!window.__autoP&&!window.__autoBattle,can=freeLegal(f,k),st=!can&&STACK.breach?stackList(f,k,1):[];
 if(!mine){let t,B=null;if(st.length){f.hand.push(k);B=stackBest(f,1,f.hand.length-1);f.hand.pop()}if(can&&SP[k]&&SP[k].tgt){t=aiTarget(f,k);if(!t||t==='none')t=spTargets(f,k)[0]}await settled();
  await ui.reveal(f,k,can,!!B);if(!(B?await GX.freeStack(f,k,B.m):can&&await freeUse(f,k,t))){f.hand.push(k);if(f===p)lay.reveal={key:k,at:V(0,MIDY,3)}}render();return}
 await settled();const ch=await ui.breach(f,k,can,st);
 if(ch[0]==='use'&&await freeUse(f,k,ch[1])||ch[0]==='stack'&&await GX.freeStack(f,k,ch[1])){await waitAsk()}else{f.hand.push(k);lay.reveal={key:k,at:V(0,MIDY,3)};latest=cardLabel(k)+'を手札に加えた';render()}};

// ---------- 神力に置く ----------
GX.chargeUI=async(f,i)=>{const H0=vw.hold;if(f.charged||i<0||i>=f.hand.length)return;await settled();const k=f.hand[i];H0.n++;try{charge(f,i);await run(async()=>{const c0=takeCard(f,k),mine=f===p,[x,y]=ui.manaAt(f),to=at(x,y,mine?1.6:1.2);c0.lock=1;const a=c0.g.position.clone(),s=c0.g.scale.x,r=c0.g.rotation.clone();se('charge',.7);const col='#7fc0ff';
  await tw(mine?.38:.42,t=>{const e=io(t);c0.g.position.lerpVectors(a,to,e);c0.g.position.z+=Math.sin(t*3.14)*.8;c0.g.rotation.set(r.x+(TILT-r.x)*e,mine?Math.PI*2*e:Math.PI,r.z*(1-e));c0.g.scale.setScalar(s*(1-.82*e));c0.u.uHot.value=2*t;burst(c0.g.position,2,col,{v:.4,i:4,s:.06,l:.5})});
  drop(c0);burst(to,46,col,{v:2,i:5,s:.06});W_(f).mp=f.mp;W_(f).max=f.max;ui.hud();ui.pulseMana(f);await flush()})}finally{H0.n--}render()};

// ---------- 進化・覚醒 ----------
GX.ascend=async f=>{const H0=vw.hold;if(!(canEvolve(f)||canAwaken(f))||(f===p&&busy))return;await settled();const wb=busy,U=heroU(f);if(!U)return;const from=U.src||srcU(f,U.e);ascend(f);busy=true;attacker=-1;skillMode=null;H0.n++;ui.lite();ui.hud();
 try{await run(()=>f.stage===1?evolve(f,U):awaken(f,U))}finally{H0.n--;busy=wb&&f!==p||f===c}render()};
const newFace=(f,U)=>{U.src=null;U.hp=U.e.hp;U.max=U.e.max;U.atk=atkOf(U.e);U.shield=U.e.shield||0;const r=['N','R','SR','R','SR'][routeStage(f)];setCol(U.c,U.col,FOIL[r]);const m=U.c;S.remove(m.g);const n=mkCard({col:U.col,foil:FOIL[r]});n.p.copy(m.p);n.s=m.s;n.lock=1;n.field=1;n.g.position.copy(m.g.position);n.g.rotation.copy(m.g.rotation);n.g.scale.copy(m.g.scale);n.u.uHot.value=m.u.uHot.value;n.u.uWhite.value=m.u.uWhite.value;n.U=U;U.c=n;drop(m);redraw(U,1)};
async function evolve(f,U){const col=U.col,q=rest(U),F0=front(f===p?.42:.36,view.w*.42,3),up=F0.p,us=F0.s;stage.dim=.7;focus(q,.24);se('evolve');U.c.lock=1;plate('rune',V(q.x,q.y,0),1.7,2.1,col,{flat:1,z:.03,ro:2});
 await tw(.75,t=>{const e=io(t);U.c.g.position.lerpVectors(q,up,e);U.c.g.rotation.set(TILT*e,Math.PI*2*ei(t),0);U.c.g.scale.setScalar(HS+(us-HS)*e);U.c.u.uWhite.value=ei(t)*1.6;U.c.u.uHot.value=t;const a=rnd(0,6.28),r=rnd(1.4,2.4);burst(V(up.x+Math.cos(a)*r,up.y+Math.sin(a)*r*.8,up.z),2,col,{v:.1,z:.1,i:6,s:.07,l:.6,gr:0,to:up})});
 if(GX.onEvo)await GX.onEvo(f);newFace(f,U);plate('pillar',V(up.x,up.y+1,up.z),3,1,col,{z:up.z-.2});plate('rays',up,2.8,1.3,col,{z:up.z-.25,g:1.7});burst(up,130,col,{v:4.6,i:7,s:.09});burst(up,40,'#fff6dc',{v:3,i:8,s:.13,l:.6});flash(.1,.45,'#fff0d0');light(up,col,50,.6);ui.banner(stageOf(f.id,routeStage(f)).name,'進化',col);
 anim(.5,t=>{U.c.u.uWhite.value=1.6*(1-t);U.c.u.uHot.value=1-t});await tw(1.05,t=>{U.c.g.rotation.set(TILT+Math.sin(t*3.14)*.12,Math.sin(t*6.28)*.2,0);U.c.g.scale.setScalar(us*(1+.18*eo(Math.min(1,t*3))))});await slam(f,U,up,q)}
async function slam(f,U,up,q){const s=U.c.g.scale.x,rx=U.c.g.rotation.x,ry=U.c.g.rotation.y;se('dash',.9);await tw(.2,t=>{U.c.g.position.lerpVectors(up,q,ei(t));U.c.g.rotation.set(rx*(1-t),ry*(1-t),0);U.c.g.scale.setScalar(s+(HS-s)*t)});stage.dim=0;U.c.lock=0;se('land');IMPACT[U.kind](V(q.x,q.y,.2),1.2);ring(V(q.x,q.y,0),U.col,3.2,.8);ring(V(q.x,q.y,0),'#fff0c8',2.4,.6);
 // まわりの札が、風圧で一度だけ浮く
 for(const w of[W.p,W.c])for(const x of w.units.values())if(x!==U){const d=x.c;anim(.5,t=>d.lift=Math.sin(t*3.14)*.35,()=>d.lift=0)}await wait(.45);unfocus();syncStatic()}
async function awaken(f,U){const q=rest(U),st=routeStage(f),col=U.col,k=U.kind;stage.dim=.8;U.c.lock=1;se('gather');focus(q,.26);const a=U.c.g.position.clone(),F0=front(f===p?.44:.37,view.w*.44,3),up=F0.p;
 await tw(.6,t=>{const e=io(t);U.c.g.position.lerpVectors(a,up,e);U.c.g.rotation.set(TILT*e,0,0);U.c.g.scale.setScalar(HS+(F0.s-HS)*e);U.c.u.uWhite.value=ei(t)*2;U.c.u.uHot.value=t*1.5;burst(V(up.x+rnd(-1.8,1.8),up.y+rnd(-1.6,1.6),up.z),3,col,{v:.1,i:6,s:.07,l:.5,gr:0,to:up})});flash(.2,.45,'#fff');
 let mv=false;if(GX.onAwk&&await GX.onAwk(f));else if(!calmFX&&!GX.fast){GX.pause=1;try{if(f.id===0&&f.route==='asura'){await playAsuraVideo();mv=true}else if(SR_VIDEO[f.id])mv=await playSrVideo(f.id)}catch(e){console.error(e)}GX.pause=0}
 // 手前に大きく：顕現した姿
 newFace(f,U);U.c.g.visible=false;const src=godSrc(f.id,st,1),s=stageOf(f.id,st),e=U.e;bigCard({W:896,col,foil:1,dep:src,draw:(g,w)=>drawFull(g,w,f.id,{st,src,hp:e.hp,atk:atkOf(e)})});const w0=Math.min(view.w*.8,(view.h*.68)/1.5);bigPlace(view.w/2,view.h*.45,w0);veil(1);ui.banner(s.name,'覚醒',col,2.1);se('awaken');const B=big.c,home=big.home.clone(),o={scene:O,flat:1,front:1};
 plate('rays',V(0,0,-.6),4.4,2.1,col,{...o,front:0,z:-.6,g:.8,ro:-5});plate('blast',V(0,0,-.4),3.6,1,k==='fire'?'#ff5a18':col,{...o,front:0,z:-.4,ro:-4});if(k==='myst')plate('vortex',V(0,0,-.5),3.8,1.8,col,{...o,front:0,z:-.5,ro:-4});
 B.u.uWhite.value=2;await tw(1.75,t=>{B.u.uWhite.value=2*Math.max(0,1-t*3.4);B.g.scale.setScalar(big.s*(1.22-.22*eo(Math.min(1,t*2.2))));big.ry=.38*(1-eo(Math.min(1,t*1.6)));B.g.position.y=home.y+.18*t});
 veil(0);await tw(.22,t=>{B.g.scale.setScalar(big.s*(1-.5*t));B.g.position.y=home.y-(f===p?1.2:-1.4)*t;B.u.uWhite.value=t});bigDrop();U.c.g.visible=true;U.c.u.uWhite.value=0;U.c.g.position.copy(up);await slam(f,U,up,q);if(k==='sky')sky(q,1.2)}
GX.chain=async(f,run0)=>{const H0=vw.hold;await settled();const h=heroU(f),d=foeOf(f);H0.n++;try{const r=await run0();await run(async()=>{const D=diff();if(h&&D.dmg.length){se('dash');await Promise.all(D.dmg.map(x=>lance(mid(h),mid(x.U),'#ff6a24',{w:.12,d:.2})))}await flush({kind:'fire'})});return r}finally{H0.n--;render()}};

// ---------- 主神の技 ----------
const SKILL={
 barrier:async(D,f,P)=>{const a=mid(U_(P.t)||heroU(f));plate('rune',V(a.x,a.y,0),1.15,1,'#8fbcff',{flat:1,z:.03,ro:2});await orb(heroP(f),a,'#8fc0ff',{d:.3})},
 bind:async(D,f,P)=>{const a=mid(U_(P.t));await orb(heroP(f),a,'#3fc8ff',{d:.36,s:.5});IMPACT.water(a,1.1)},
 grow:async(D,f)=>{const a=heroP(f);plate('pillar',V(a.x,a.y+1,0),2,1.1,'#a8ff7a',{z:.2});plate('leaf',a,1.5,1,'#a8ff7a',{z:a.z+.25});rocks(a,6);se('bless');await wait(.35);ui.pulseMana(f)},
 sac:async(D,f,P)=>{const m=U_(P.mate),t=U_(P.t),h=heroP(f);if(m){const a=mid(m);plate('vortex',a,1.2,.9,'#a64dff',{z:a.z+.2});plate('blast',a,.8,.7,'#9a3cff',{z:a.z+.1})}await wait(.22);if(m&&t)await all([0,1,2],i=>orb(mid(m),mid(t),'#b066ff',{d:.36,side:(i-1)*.9,s:.3}),.05)},
 doom:async(D,f,P)=>{const t=U_(P.t);if(t){const a=mid(t);stage.dim=.7;focus(a,.25);plate('rune',V(a.x,a.y,0),1.5,1.7,'#b066ff',{flat:1,z:.03,ro:2});plate('vortex',a,1.7,1.5,'#a64dff',{z:a.z+.25});se('gather');await wait(.75);stage.dim=0;flash(.12,.4,'#b070ff')}},
 asura:async(D,f,P)=>{const h=heroU(f),a=mid(h);stage.dim=.5;plate('rays',a,2.6,1.2,P.mode===2?'#ffd36a':'#ff3a18',{flat:1,z:.06,g:1.4});plate('rune',V(a.x,a.y,0),1.6,1.3,P.mode===2?'#ffd36a':'#ff4a18',{flat:1,z:.03,ro:2});if(P.mode!==2){plate('blast',a,1.5,.8,'#ff4a10',{z:a.z+.1});h.c.u.uHot.value=0;anim(.8,t=>h.c.u.uHot.value=2*(1-t))}await wait(.55);stage.dim=0},
 zeus:async(D,f)=>{const h=heroU(f);focus(center(foeMark(f)),.2);anim(.5,t=>h&&(h.c.u.uHot.value=t<.99?t:0));for(let i=0;i<3;i++){arc(heroP(f).add(V(rnd(-1,1),rnd(-1,1),0)),heroP(f).add(V(rnd(-1,1),rnd(.6,1.6),1)),{w:.05,d:.3,f:1})}await wait(.42);const L=D.dmg;for(let i=0;i<L.length;i++){sky(mid(L[i].U),i?1:1.3);await wait(.14)}},
 pos:async(D,f)=>{focus(center(foeMark(f)),.14);await tidal(f===p,ROW[foeMark(f)],'#1fa8e8',1.35);for(const d of D.dmg)IMPACT.water(mid(d.U),1)},
 anu:async(D,f,P)=>{if(P.rev){const g=pileP(f,1);plate('rune',V(g.x,g.y,0),.8,1.2,'#ffd36a',{flat:1,z:.03,ro:2});plate('pillar',V(g.x,g.y+.8,0),1.5,1,'#c79bff',{z:.2});se('gather');await wait(.45)}else{const U=U_(P.t)||D.gone[0];if(U){const a=mid(U);stage.dim=.6;focus(a,.24);plate('pillar',V(a.x,a.y+1.3,0),2.6,1,'#ffd36a',{z:.4});plate('rune',V(a.x,a.y,0),1.3,1.4,'#ffd36a',{flat:1,z:.03,ro:2});se('cast');await wait(.6);plate('vortex',a,1.5,1,'#a64dff',{z:a.z+.25});stage.dim=0;await wait(.12)}}},
 odin:async(D,f)=>{const a=heroP(f);plate('rune',V(a.x,a.y,0),1.5,1.4,'#7fd8ff',{flat:1,z:.03,ro:2});plate('rays',a,1.9,1,'#bfe8ff',{flat:1,z:.06,g:1.2});se('bless');await deckRune(f,'#7fd8ff')},
 loki:async(D,f,P)=>{if(P.feast){const h=heroU(foeOf(f)),L=D.leave.concat(D.gone).filter(U=>U.e.tok);stage.dim=.6;focus(h?mid(h):center(foeMark(f)),.2);for(const U of L){U.c.lock=1;anim(.35,t=>{U.c.g.position.z+=.02;U.c.u.uHot.value=3*t})}se('gather');await wait(.36);await all(L,async U=>{const a=mid(U);vw.W_(U.f).units.delete(U.e.uid);drop(U.c);IMPACT.fire(a,.8);if(h){await orb(a,mid(h),'#ff5a18',{d:.4,s:.7,arc:2.2,g:2.6});IMPACT.fire(mid(h),1.4)}},.16);stage.dim=0;flash(.16,.4,'#ff7a30')}else{const a=heroP(f);plate('blast',a,.7,.5,'#ff5a18',{z:a.z+.1});await wait(.12)}}};
let post=null;
{const rs=runSkill;runSkill=async function(f,k,P){if(!GX.on)return rs.apply(this,arguments);const H0=vw.hold,L0=latest;await settled();P=P||{};const h=heroU(f),kd=k.kind==='p2'?k.p2:k.kind;let done=0;H0.n++;
 const mine_=post=async()=>{if(done)return;done=1;H0.n++;try{await run(async()=>{ui.lite();if(h){plate('rune',V(rest(h).x,rest(h).y,0),1.15,.9,h.col,{flat:1,z:.03,ro:2});h.c.rimT=1}ui.cut(k.kind==='asura'?(P.mode===2?'金剛不壊':'修羅滅天'):k.name,h?h.col:'#ffe2a0',f!==p);se('gather',.7);await wait(f===p?.42:.7);if(h)h.c.rimT=0;note('skill',L0);const D=diff();if(SKILL[kd])await SKILL[kd](D,f,P);await flush({kind:kF(f),noImpact:['zeus','pos','loki'].includes(kd)});unfocus()})}finally{H0.n--}};
 try{const r=await rs.apply(this,arguments);if(post===mine_)post=null;await mine_();return r}finally{post=null;H0.n--;stage.dim=0;render()}}}
{const sr=shrineReveal;shrineReveal=async function(){if(!GX.on)return sr.apply(this,arguments);const H0=vw.hold;if(post){const f=post;post=null;H0.n--;try{await f();await sr.apply(this,arguments)}finally{H0.n++}return}if([p,c].some(s=>s&&s.broken&&s.broken.length))await settled();return sr.apply(this,arguments)}}
{const rs=runSkill;runSkill=async function(f,k,P){const r=await rs.apply(this,arguments);if(GX.on&&GX.fixBroken&&!ending&&[p,c].some(s=>s&&s.broken&&s.broken.length))await shrineReveal(f,null,foeOf(f));return r}}
{const ac=asuraChain;asuraChain=function(f){return GX.on?GX.chain(f,()=>ac.apply(this,arguments)):ac.apply(this,arguments)}}

// ---------- 番の切り替え・決着 ----------
GX.turnCut=async side=>{await new Promise(r=>setTimeout(r,0));clearTimeout(vw.sched);await run(async()=>{const mine=side===p;turnGlow(mine);ui.hud();ui.turnBanner(mine,round);se('flip',.6);await wait(mine?.62:.72)});await run(flush);await settled()};
let fin=0;export const resetEnd=()=>{fin=0;post=null;vw.newHold()};
export async function finish(){if(fin)return;fin=1;const g=GX.gen;for(;;){await new Promise(r=>setTimeout(r,20));if(g!==GX.gen)return;if(!vw.hold.n){await settled();if(!vw.hold.n)break}}
 await run(async()=>{ui.lock(1);await flush();const won=ending==='勝利',L=heroU(won?c:p),dead=L&&L.e.hp<=0;
  if(dead){stage.dim=.75;const q=mid(L);focus(q,.34);se('finEnd');clock.slow=.6;plate('rays',V(q.x,q.y,.1),3.2,2,L.col,{flat:1,z:.06,g:1.4});for(let i=0;i<4;i++){burst(q.clone().add(V(rnd(-.5,.5),rnd(-.7,.7),.1)),40,L.col,{v:3.6,i:7,s:.09});light(q,L.col,50,.3);if(i===1)flash(.15,.6,'#fff3d8');await wait(.17)}await burnOut([L]);clock.slow=1;IMPACT[L.kind](q,1.6);ring(V(q.x,q.y,0),'#fff0c8',4.4,1);await wait(.4)}
  stage.dim=0;unfocus()});if(g===GX.gen)ui.result()}
render=function(){if(!GX.on)return;try{blogNote()}catch(e){}ui.hud();if(ending){finish();return}schedule()};
finalCheck=function(){for(const s of[p,c])if(s&&!ending&&!s.shrines.length)s.finalShown=true};
askChoice=(t,m,o,s)=>GX.on?ui.ask(t,m,o,s):Promise.resolve(null);
branchPick=f=>{if(isAI(f)||window.__epBattle||window.__epTut)return Promise.resolve((window.__epBattle||window.__epTut)?'god':(Math.random()<.5?'god':'asura'));return ui.branch(f)};

// ---------- 対戦の始まり ----------
export async function opening(){const me=heroU(p),fo=heroU(c);ui.lock(1);clock.speed=1;let skip=0;const sk=()=>{skip=1;clock.speed=7};addEventListener('pointerdown',sk,{once:true});
 const all_=[W.p,W.c].flatMap(w=>[...w.shr,...w.hand,w.deck]);for(const x of all_){x.lock=1;x.g.visible=false}for(const U of[me,fo]){U.c.lock=1;U.c.g.visible=false}layout();
 // 向かい合う2柱
 const mk=(f,sd)=>{const c0=mkCard({scene:O,W:640,col:colOf(f.id),foil:FOIL[['N','R','SR'][f.stage]]});c0.lock=1;paint(c0,(g,w)=>drawFull(g,w,f.id,{st:routeStage(f)}));return c0},A=mk(p),B=mk(c);view.veil=view.veilT=1;const wpx=Math.min(view.w*.56,view.h*.42/1.5),s=oScale(wpx),a1=oAt(view.w*.36,view.h*.68),b1=oAt(view.w*.64,view.h*.3);for(const x of[A,B])x.g.scale.setScalar(s);const a0=a1.clone().add(V(-6,-.6,1)),b0=b1.clone().add(V(6,.6,1));ui.versus(1);
 const o={scene:O,flat:1,front:1};se('dash',.8);
 await tw(.45,t=>{const e=eo(t);A.g.position.lerpVectors(a0,a1,e);B.g.position.lerpVectors(b0,b1,e);A.g.rotation.set(0,.5*(1-e)+.16,-.05);B.g.rotation.set(0,-.5*(1-e)-.16,.05)});se('hit');plate('ring',V(0,0,.4),3.4,.7,'#ffe9b8',{...o,z:.4});plate('rays',V(0,0,-.8),4.6,1.8,'#ffcf80',{...o,front:0,z:-.8,g:.55,ro:-5});flash(.12,.4,'#fff0d0');
 await tw(1.15,t=>{const e=Math.sin(t*1.57);A.g.position.x=a1.x+.12*e;B.g.position.x=b1.x-.12*e;A.g.rotation.y=.16-.1*e;B.g.rotation.y=-.16+.1*e});ui.versus(0);se('dash',.9);
 await tw(.3,t=>{for(const x of[A,B]){x.u.uWhite.value=t*1.5;x.g.scale.setScalar(s*(1-.55*ei(t)))}A.g.position.lerpVectors(a1,V(0,-1.2,0),ei(t));B.g.position.lerpVectors(b1,V(0,1.4,0),ei(t));view.veilT=0});drop(A);drop(B);
 for(const U of[fo,me]){const q=rest(U),z=V(q.x,q.y+(U===me?-1:.6),6);U.c.g.visible=true;U.c.g.position.copy(z);se('dash',.6);tw(.24,t=>{U.c.g.position.lerpVectors(z,q,ei(t));U.c.g.rotation.set(TILT*(1-t),0,0);U.c.g.scale.setScalar(HS*(1.6-.6*t))}).then(()=>{U.c.lock=0;se('land',.8);IMPACT[U.kind](V(q.x,q.y,.2),1.1);ring(V(q.x,q.y,0),U.col,2.6,.8)});await wait(.24)}await wait(.3);
 // 山札を切って、置き場所へ
 await shuffle(W.p.deck.p,W.c.deck.p,[me.col,fo.col]);
 for(const w of[W.p,W.c]){w.deck.g.visible=true;snapTo(w.deck);w.deck.lock=0}se('place',.8);await wait(.1);
 // 神殿・手札を配る
 for(let i=0;i<3;i++){for(const w of[W.c,W.p]){const x=w.shr[i];if(!x)continue;const a=w.deck.p.clone();x.g.visible=true;x.g.position.copy(a);tw(.3,t=>{const e=io(t);x.g.position.lerpVectors(a,x.p,e);x.g.position.z+=Math.sin(t*3.14)*.8;x.g.rotation.y=Math.PI*2*e}).then(()=>{x.g.rotation.y=0;x.lock=0;se('place',.5)})}await wait(.1)}await wait(.2);
 const n=Math.max(W.p.hand.length,W.c.hand.length);for(let i=0;i<n;i++){for(const w of[W.p,W.c]){const x=w.hand[i];if(!x)continue;const a=w.deck.p.clone(),m=w===W.p;x.g.visible=true;x.g.position.copy(a);x.g.scale.setScalar(SS);tw(.36,t=>{const e=io(t);x.g.position.lerpVectors(a,x.p,e);x.g.position.z+=Math.sin(t*3.14)*1.3;x.g.rotation.set(x.r.x*e,m?Math.PI*(1-e):0,x.r.z*e);x.g.scale.setScalar(SS+(x.s-SS)*e)}).then(()=>x.lock=0)}se('draw',.6);await wait(.08)}await wait(.34);
 removeEventListener('pointerdown',sk);clock.speed=GX.speed||1;ui.lock(0)}
