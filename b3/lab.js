// 試し遊びの入口：神を選ぶ → 対戦 → 決着。ゲーム本体に組み込むときは、この部分だけ差し替える
import {T,R,S,O,V,$,view,size,setQ,step,draw,clock,tex,img,rnd,clamp,anim,tw,wait,eo,tick,uT,oAt,oScale,calmFX,cam} from './core.js';
import {TYPE,theme,themes,turnGlow,stage,orim} from './stage.js';
import {mkCard,drop,paint,drawFull,colOf,typeOf,godSrc,FOIL,backReady} from './card.js';
import {plate,burst,warmFx,se,flash} from './fx.js';
import * as vw from './view.js';
import {build,assets,clearBoard,layout,veil,bigCard,bigPlace,bigDrop,big,heroU} from './view.js';
import * as ui from './ui.js';
import {resetEnd,opening} from './acts.js';
import {GODS,homeReady,homeShow,toFoe,setOpen,setFight,_h} from './home.js';
import {packReady,packShow,setNav,_p} from './pack.js';
import * as tale from './tale.js';
window.B3VER='12/29 04:50';

GX.gen=0;GX.speed=ui.speed0();GX.fixBroken=true;
const loadEl=$('#load'),bar=$('#bar');let shown=true;const loading=(on,t)=>{shown=on;if(on){bar.style.width='0';loadEl.firstChild.data=t||'神々の一手'}loadEl.classList.toggle('off',!on)};
const all=async(L,cap=20000)=>{let n=0;await Promise.race([Promise.all(L.map(q=>q.then(()=>bar.style.width=++n/L.length*100+'%'))),new Promise(r=>setTimeout(r,cap))])};
// 記録は前の版（v1）と同じ場所を使う。前の版だけが使う項目（デッキ・最初の配布の印）は、この版で変えても元の値のまま書き戻す
{const OLD=['deck','starterPending','starterDeckDone','pack2Open'],get=()=>OLD.map(k=>[k,k in save,save[k]]),put=L=>L.forEach(([k,has,v])=>{if(has)save[k]=v;else delete save[k]}),kept=get(),ps=persist;
 persist=function(){const now=get();put(kept);try{return ps.apply(this,arguments)}finally{put(now)}};try{localStorage.setItem('kamigami-v1-split','1')}catch(e){}}
// はじめてのときは、パックを試せるようにチケットを配る
save.starterPending=false;save.starterDeckDone=true;delete save.deck;save.pack2Open=true;window.__noIntro=true;if(!save.b3){save.b3=1;save.tickets=Math.max(save.tickets||0,13)}persist();

// ---------- 画面の行き来 ----------
const fadeEl=$('#fade');let scene='',last={me:20,foe:24};
async function go_(name,f){if(go_.b)return;go_.b=1;try{fadeEl.classList.add('on');await new Promise(r=>setTimeout(r,scene?190:0));homeShow(0);await packShow(0);$('#end').classList.remove('on');scene=name;tale.hide();await f()}catch(e){console.error(e)}finally{go_.b=0;fadeEl.classList.remove('on')}}
const toHome=first=>go_('home',()=>homeShow(1,first===1)),toPack=()=>go_('pack',()=>packShow(1)),toStory=()=>go_('story',()=>tale.menu()),toDuel=async()=>{await toHome();await toFoe()};
setOpen(k=>{if(k==='pack')toPack();if(k==='story')toStory()});setFight((a,b)=>fight(a,b));setNav(k=>k==='home'?toHome():toDuel());$('#pack .bk').onclick=()=>{se('press');toHome()};$('#pack .tk').innerHTML=TICKET+'<b></b>';

// ---------- 対戦 ----------
// 試作の対戦は、全部の札を持っているものとして標準デッキを組む（集めた札の記録には触らない）
const full=f=>{const own=save.cards,ps=persist;save.cards=[];SET_ALL.cards.forEach(k=>save.cards.push([k,'N'],[k,'N']));persist=()=>{};try{f()}finally{save.cards=own;persist=ps}};
let warmed=0;
// opt（ストーリーの対戦）：{foe:相手の設定, setup:盤面を作る, tale:コマと案内}
export async function fight(me,foe,opt){if(foe==null){const L=GODS.filter(x=>x!==me);foe=L[Math.floor(Math.random()*L.length)]}if(!opt)last={me,foe};GX.tale=opt?opt.tale:null;window.__storyBattle=opt?{b3:1}:null;loading(true,'対戦の準備中');await new Promise(r=>setTimeout(r,60));homeShow(0);await packShow(0);endFx();$('#end').classList.remove('on');bigDrop();ui.reset();resetEnd();GX.gen++;vw.hold.n=1;window.__autoBattle=false;attackMode=false;pendingAsk=null;breaching=false;
 GX.on=true;scene='battle';view.keep=0;ending='';delete save.deck;full(()=>{window.__storyFoe={id:foe,stage:0,shrines:3,deck:standardDeck(foe)};start(me);if(opt)opt.setup()});await all([...assets().map(u=>img(u)),backReady(),theme(GOD_CARDS[me].type,GOD_CARDS[foe].type),document.fonts.load('800 40px Sh','神力').catch(()=>0)]);
 build();turnGlow(null);document.body.classList.add('battle');vw.hold.n=0;clearTimeout(vw.sched);vw.unfocus();
 if(!warmed){warmed=1;const u=warmFx();view.veil=view.veilT=.5;step(.016);draw();u()}view.veil=view.veilT=0;step(.016);draw();const f0=S.children.length;ui.lock(1);loading(false);
 try{if(!GX.skipOpening)await opening()}catch(e){console.error(e)}ui.lock(0);clock.speed=GX.speed;turnGlow(true);ui.turnBanner(true,1);se('flip',.6);ambOn(GOD_CARDS[c.id].type);render();if(opt)opt.begin();else if(round===1)ui.say('手札は上へ引き出す。攻撃は敵へ指を引く',4200)}
GX.fight=fight;
// 会場の音：相手の属性に合わせて、音楽の下で小さく流す
let amb=null;const ambOff=()=>{if(!amb)return;const q=amb;amb=null;try{q.g.gain.setTargetAtTime(0,q.ctx.currentTime,.25)}catch(e){}setTimeout(()=>{try{q.kill();q.g.disconnect()}catch(e){}},1200)},ambOn=ty=>{ambOff();try{if(!V3.amb.on())return;const ctx=bgmCtx();if(!ctx||!bgm.gain)return;const g=ctx.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.42,ctx.currentTime+2.2);g.connect(bgm.gain);amb={ctx,g,kill:V3.amb.make(ctx,g,ty)}}catch(e){}};
const quit=()=>{GX.tale=null;window.__storyBattle=null;endFx();ambOff();GX.on=false;GX.gen++;window.__autoBattle=false;try{if(bgm.el)bgm.el.pause();bgm.want=null;bgm.mode=''}catch(e){}bigDrop();ui.reset();clearBoard();document.body.classList.remove('battle','locked');$('#end').classList.remove('on');p=c=null;ending='';clock.speed=1;clock.slow=1;stage.dim=0;view.veil=view.veilT=0};
GX.quit=()=>{quit();toHome()};
// ---------- 決着 ----------
let rays=null;const endFx=()=>{if(rays){rays.userData.free();rays=null}};
const rw=()=>{const r=lastReward||{};return r.tickets?`<p class="rw">${TICKET}パックチケット <b>+${r.tickets}</b></p>`:r.shards?`<p class="rw">${SHARD}神の欠片 <b>+${r.shards}</b></p>`:''};
ui.setResult(()=>{ambOff();if(GX.tale){GX.tale.end(ending==='勝利');return}const won=ending==='勝利',st=routeStage(p),id=p.id,e=heroU(p),k=GOD_CARDS[id].type,col=TYPE[k].c;GX.on=false;clock.speed=1;bigCard({W:896,col,dep:godSrc(id,st,1),foil:won?1:0,draw:(g,w)=>drawFull(g,w,id,{st,src:godSrc(id,st,1)})});const w=Math.min(view.w*.72,(view.h-372)/1.5),cy=104+(view.h-372)/2;bigPlace(view.w/2,cy,Math.max(120,w));veil(1);const s=big.s,B=big.c;B.u.uDim.value=won?0:.75;const q=big.home,o={scene:O,flat:1,front:1};se(won?'finUp':'place');
 if(won){rays=plate('rays',V(q.x,q.y,-.7),4.6,0,'#ffc860',{...o,front:0,z:-.7,g:.5,ro:-5});plate('ring',V(q.x,q.y,-.3),4,1.1,'#ffe9b8',{...o,z:-.3})}tw(.5,t=>{B.g.scale.setScalar(s*(1.35-.35*eo(t)));B.u.uWhite.value=(won?1.4:.4)*(1-t)});
 const E=$('#end');E.className='on'+(won?'':' lose');E.innerHTML=`<b>${won?'勝利':'敗北'}</b><footer><p>${stageOf(id,st).name}　第${round}ターン</p>${rw()}<button class="on">もう一度戦う</button><div><button>パック開封${packsLeft()?`<small>チケット${packLabel()}枚</small>`:''}</button><button>ホーム</button></div></footer>`;const [a,q1,b]=E.querySelectorAll('button');a.onclick=()=>{se('press');fight(last.me,last.foe)};q1.disabled=!packsLeft();q1.onclick=()=>{se('press');quit();toPack()};b.onclick=()=>{se('press');quit();toHome()}});

// ---------- 毎フレーム ----------
let lt=0,act=0,nf=0;for(const e of['pointerdown','pointermove','keydown'])addEventListener(e,()=>act=performance.now(),{passive:true,capture:true});
function loop(t){requestAnimationFrame(loop);if(window.__hold||document.hidden||GX.pause){lt=t;return}const real=t-lt;
 // 120コマの画面でも60コマまで。何も動いていない間は30コマに落とし、影も間引いて、電池と熱をおさえる
 if(real<10.5)return;if(clock.busy()||view.veil!==view.veilT)act=t;const idle=t-act>1100;if(idle&&real<28)return;
 lt=t;R.shadowMap.autoUpdate=!idle||(nf++&3)===0;step(Math.min(.045,real/1000||.016));draw();
 if(idle||real>=200)return;view.fps+=(1000/real-view.fps)*(view.fps?.03:1);
 // 重い端末では、描く細かさと粒の数を自動で下げる（対戦とそれ以外で別々に見る）
 if(shown||go_.b)return;const bt=GX.on;if(bt?view.veil>0:real>90)return;(bt?adB:adM)(real)}
// 90コマずつ平均を見て、遅ければ1段下げる。下げても速くならないとき（省電力で30コマに抑えられている等）は元に戻して終わり
const adapt=(get,set,low,step_,end)=>{let n=0,sum=0,was=0,old=0,done=0;return ms=>{if(done)return;sum+=ms;if(++n<90)return;const a=sum/90;sum=n=0;if(was){if(a>was*.93){set(old);done=1;return}was=0}if(a>22){const v=get();if(v>low){was=a;old=v;set(Math.max(low,v-step_))}else{done=1;end&&end()}}}};
const setO=v=>{view.o=v;size();draw()},adB=adapt(()=>view.q,setQ,1.25,.25,()=>{view.lite=1;setO(Math.min(view.o,2))}),adM=adapt(()=>view.o,setO,1.5,.75,()=>{view.lite=1});
const resize=()=>{size();step(0);draw()};addEventListener('resize',resize);size();
tale.link({fight,quit,home:()=>toHome(),menu:()=>toStory(),fade:f=>go_('story',async()=>{f()})});
window.__gx={tale:tale._t,step,draw,vw,ui,cam,view,S,O,R,clock,get W(){return vw.W}};
await all([homeReady(),backReady(),document.fonts.load('800 40px Sh','神').catch(()=>0),theme('天象','烈火')]);
await toHome(1);step(.016);draw();requestAnimationFrame(loop);loading(false);window.__ready=1;Object.assign(window.__gx,{pack:_p,home:_h,to:{home:toHome,pack:toPack,duel:toDuel}});
// 落ち着いてから、次に開きそうな画面の絵を先に読む
setTimeout(packReady,1500);
