// 操作とボタン：指の動き、神力・神の効果・ターン終了、札の詳細、選ぶ画面
import {T,V,$,cam,ray,view,rnd,clamp,TILT,scr,at,anim,tw,wait,eo,tick,uT,clock,calmFX} from './core.js';
import {ROW,SHR,SS,HS,MS,MIDY,TYPE,themes,stage} from './stage.js';
import {drawFull,srcOf,godSrc,colOf,typeOf,FOIL} from './card.js';
import {ribbon,kill,se,burst} from './fx.js';
import * as vw from './view.js';
import {W,W_,U_,heroU,lay,layout,mid,bigCard,bigPlace,bigDrop,big,veil,nameOf,textOf,srcU,focus,unfocus} from './view.js';

const H=(s,c,h)=>{const e=document.createElement(s);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e},root=$('#hud'),esc=t=>String(t).replace(/[&<>]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[x]);
let locked=0;export const lock=v=>{locked=v;document.body.classList.toggle('locked',!!v);hud()};
export const mine=()=>p&&c&&turn===p&&!busy&&!ending&&!locked&&!window.__autoBattle&&!pickM;
let sayT=0;export const say=(t,ms=2600)=>{const e=$('#msg');e.textContent=t||'';e.classList.toggle('on',!!t);clearTimeout(sayT);if(t&&ms)sayT=setTimeout(()=>{e.classList.remove('on')},ms)};
export const cut=(t,col,foe,cls)=>{const e=$('#cut');e.textContent=t;e.style.setProperty('--c',col);e.className=cls||(foe?'foe':'');anim(1.15,k=>{e.style.opacity=k<.1?k*10:k>.72?(1-k)/.28:1;e.style.transform=`scale(${k<.14?1.45-k/.14*.45:1+.03*k})`},()=>e.style.opacity=0)};
export const banner=(t,sub,col,d=1.7)=>{const e=$('#banner');e.innerHTML=`<small>${sub}</small><b>${esc(t)}</b>`;e.style.setProperty('--c',col);anim(d,k=>{e.style.opacity=k<.1?k*10:k>.82?(1-k)/.18:1;e.style.transform=`translateY(${(1-eo(Math.min(1,k*5)))*26}px)`},()=>e.style.opacity=0)};
export const turnBanner=(me,r)=>{const e=$('#turnb');e.innerHTML=`<b>${me?'あなたの番':'相手の番'}</b><small>第${r}ターン</small>`;e.className=me?'me':'foe';anim(1.15,k=>{e.style.opacity=k<.12?k/.12:k>.72?(1-k)/.28:1;e.style.clipPath=`inset(0 ${50*(1-eo(Math.min(1,k*4)))}%)`},()=>e.style.opacity=0)};
let capA=0;export const caption=(n,t)=>{const e=$('#cap');e.innerHTML=`<small>相手</small><b>${esc(n)}</b><p>${kw(t)}</p>`;e.classList.add('on');clearTimeout(capA);capA=setTimeout(()=>e.classList.remove('on'),2300/clock.speed)};
const kw=t=>{t=esc(String(t||'').replace(/<br\s*\/?>/g,'\n').replace(/<[^>]+>/g,''));return(window.kwFace?kwFace(t):t).replace(/\n/g,'<br>')};
export const versus=v=>{const e=$('#vs');e.classList.toggle('on',!!v);if(v)e.innerHTML=`<p class="b">${esc(stageOf(p.id,0).name)}</p><b>対</b><p class="t">${esc(stageOf(c.id,0).name)}</p>`};
export const manaAt=f=>{const r=(f===p?$('#mana'):$('#fmana')).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
export const pulseMana=f=>{const e=f===p?$('#mana'):$('#fmana');e.classList.remove('pulse');void e.offsetWidth;e.classList.add('pulse')};
export const lite=()=>{tipOff();if(!pickM)say('')};

// ストーリーの案内中は、教えている操作だけを受け付ける（ok＝やってよいか、see＝光らせるか。b3/tale.js が決める）
const ok_=(...a)=>!GX.gate||GX.gate(...a),see=(...a)=>!GX.see||GX.see(...a);
// ---------- 数字とボタン ----------
// 重ね召喚：場がいっぱいでも、しもべに重ねれば出せる札
const stacks=k=>legal(p,k)?[]:stackList(p,k),playable=k=>legal(p,k)||stackList(p,k).length>0,noWhy=k=>playable(k)?'':stackWhy(p,k)||whyNot(p,k),payOf=(k,L)=>{const a=L.map(m=>stackPay(k,m)),x=Math.min(...a),y=Math.max(...a);return x===y?'神力'+x:'神力'+x+'〜'+y};
const canAct=u=>u&&!u.used&&u.hp>0&&!sickOf(p,u)&&(foesOf(u).length>0||shrineOK(u));
const foesOf=u=>c.units.filter(v=>v.hp>0&&(v.hero?!heroLocked(p,u,c)&&firstHit(u):!(v.dodge&&!u.hero))),shrineOK=u=>c.shrines.length>0&&firstHit(u);
const skName=k=>k.kind==='asura'?'修羅の力':k.name;
let hinted=0;
export function hud(){if(!p||!c||!GX.on)return;const m=turn===p&&!busy&&!ending&&!locked,my=m&&!pickM&&!window.__autoBattle;
 $('#mana b').textContent=p.mp;$('#mana i').textContent='/'+p.max;$('#mana').classList.toggle('can',my&&!p.charged&&p.hand.length>0&&see('mana'));$('#fmana b').textContent=c.mp;$('#fmana i').textContent='/'+c.max;
 for(const [f,id] of[[p,'#soul'],[c,'#fsoul']]){const e=$(id),n=f.souls||0,on=n>0||f.id===22;e.hidden=!on;if(on)e.querySelector('b').textContent=n}
 const k=skillOf(p),s=$('#skill');s.hidden=!k;if(k){const ok=my&&canSkill(p)&&see('skill');s.disabled=!ok;s.classList.toggle('on',ok);s.querySelector('span').textContent=skName(k);s.querySelector('small').textContent=p.skillUsed?'使用済み':k.cost?'神力'+k.cost:'神力なし'}
 const a=$('#asc'),ev=p.stage===0&&p.gauge>=ASCEND.evolve.gauge,aw=p.stage===1&&p.shrineBroken&&!GX.tale;a.hidden=!(ev||aw);if(!a.hidden){const co=ev?ASCEND.evolve.cost:ASCEND.awaken.cost,ok=my&&(ev?canEvolve(p):canAwaken(p))&&see('asc');a.disabled=!ok;a.classList.toggle('on',ok);a.querySelector('span').textContent=ev?'進化':'覚醒';a.querySelector('small').textContent=p.mp<co?'神力'+co+'が必要':'神力'+co}
 const t=$('#turn'),rest_=my&&(p.units.some(canAct)||p.hand.some(playable)||canSkill(p)||!p.charged&&p.hand.length>0);t.disabled=!my||!see('end');t.classList.toggle('on',my&&(GX.see?see('end'):!rest_));t.textContent=turn===p&&!ending?'ターン終了':'相手の番';
 document.body.classList.toggle('acting',turn===p&&!my&&!pickM);$('#auto').hidden=!window.__autoBattle;document.body.classList.toggle('mine',my);rims();if(my&&!hinted&&!GX.tale&&!D&&!pk&&p.hand.some(k=>stacks(k).length)){hinted=1;P_('kamigami-b3-stack',1);say('場がいっぱいでも、しもべは重ねて出せます\n手札から、重ねたいしもべまで引く',6000)}}
// 明るさ：いま使える手札・動ける味方をはっきり明るく、使えない手札は少し沈める
function rims(){const my=mine(),own=turn===p&&!ending&&!window.__autoBattle;for(const U of W.p.units.values()){U.c.rimT=pickM?pickM.has(U.e)?1:0:sel===U.e?1.3:my&&canAct(U.e)&&see('atk',U.e)?.5:0;U.c.dimT=pickM&&!pickM.has(U.e)?1:0;U.c.lift=sel===U.e?.35:U.c.lift>0&&!D?0:U.c.lift||0}
 const su=sel||D&&D.k==='atk'&&D.go&&D.u;for(const U of W.c.units.values()){const ok=pickM?pickM.has(U.e):su?foesOf(su).includes(U.e):false;U.c.rimT=ok?(D&&D.t===U?1.7:1):0;U.c.dimT=(pickM||su)&&!ok?1:0;}
 const so=su&&!pickM&&shrineOK(su);for(const s of W.c.shr)s.rimT=so?(D&&D.t==='shrine'?1.7:.9):.16;for(const s of W.p.shr)s.rimT=.16;stage.dim=pickM?.65:su?.35:stage.dim===.65||stage.dim===.35?0:stage.dim;
 W.p.hand.forEach(x=>{const ok=own&&playable(x.key)&&see('card',x.key);x.rimT=ok&&!pickM&&!sel&&!locked?.5:0;x.dimT=pickM?x!==pickM.card?.8:0:x===pk||ok||!own?0:.26;x.up=ok&&!pickM?.07:0})}
export const refresh=()=>{hud()};vw.onSync(()=>hud());
let sel=null;const unsel=()=>{if(sel){const U=U_(sel);if(U)U.c.lift=0;sel=null;say('')}};
export const act=async f=>{if(!mine())return;unsel();busy=true;hud();try{await f();await waitAsk()}catch(e){console.error(e)}finally{busy=false;render()}};

// ---------- 対象を選ぶ ----------
let pickM=null;
export function pick(list,prompt,o={}){return new Promise(res=>{unsel();const S_=new Set(list.map(u=>u.uid));pickM={has:u=>S_.has(u.uid),list,skill:o.skill,card:o.card,done:v=>{pickM=null;$('#pick').hidden=true;document.body.classList.remove('picking');say('');hud();res(v)}};$('#pick').hidden=o.force;document.body.classList.add('picking');say(prompt,0);hud()})}
$('#pick').onclick=()=>{se('press');pickM&&pickM.done(null)};

// ---------- 神の効果 ----------
export const wantSkill=()=>ok_('skill')&&act(async()=>{const k=skillOf(p);if(!k||!canSkill(p))return;busy=false;const alive=L=>L.filter(u=>u.hp>0),P=await(async()=>{
 if(k.kind==='grow')return{};if(k.kind==='asura'){const m=await choose('修羅の力',[{t:'修羅滅天',d:'このターン、相手のしもべを倒すたびに、もう1回攻撃できる',v:1},{t:'金剛不壊',d:'次の相手のターン、このカードが受けるダメージを1度だけ0にする',v:2}],'やめる');return m?{mode:m}:null}
 if(k.kind==='sac'){const m=await pick(mates(p),'生贄にする味方のしもべをタップ',{skill:1});if(!m)return null;const t=await pick(alive(c.units),'ダメージを与える敵をタップ',{skill:1});return t?{mate:m,t}:null}
 if(k.kind==='doom'){const t=await pick(mates(c),'破壊する敵のしもべをタップ',{skill:1});return t?{t}:null}
 if(k.kind==='barrier'){const t=await pick(alive(p.units),'シールドを付ける味方をタップ',{skill:1});return t?{t}:null}
 if(k.kind==='bind'){const t=await pick(alive(c.units),'足止めする敵をタップ',{skill:1});return t?{t}:null}
 if(k.kind==='p2'){if(k.p2==='zeus'){const t=await pick(alive(c.units),'落雷を落とす敵をタップ',{skill:1});return t?{t}:null}if(k.p2==='anu'){const L=mates(c).filter(u=>u.hp<=(p.souls||0));if(!L.length)return{rev:1};const t=await pick(L,'破壊する敵のしもべをタップ（体力'+(p.souls||0)+'以下）',{skill:1});return t?{t}:null}if(k.p2==='loki'&&k.x.feast)return{feast:1};return{}}
 return null})();if(!P)return;busy=true;hud();await runSkill(p,k,P)});

// ---------- 手札を使う ----------
async function useCard(c0,t){const k=c0.key,i=handIdx(c0);if(i<0||!ok_('use',k))return;const s=SP[k],L=stacks(k);if(L.length)return useStack(c0,t,L);
 if(!legal(p,k)){say(noWhy(k)||'いまは使えません');return}
 if(!isSum(k)&&s&&s.tgt&&!t){t=await pick(spTargets(p,k),{foe:'対象の敵をタップ',foeMate:'対象の敵のしもべをタップ',ally:'対象の味方をタップ',allyMate:'対象の味方のしもべをタップ'}[s.tgt],{card:c0});if(!t)return}
 const j=handIdx(c0);if(j<0)return;lay.held=c0;await act(async()=>{if(t)await castSpell(p,j,t);else await doPlay(p,j)});lay.held=null}
async function useStack(c0,t,L){const k=c0.key;if(!t)t=await pick(L,'重ねる味方のしもべをタップ'+payAsk(k,L),{card:c0});if(!t)return;const j=handIdx(c0);if(j<0)return;lay.held=c0;await act(async()=>stackCast(p,j,t));lay.held=null}
// 同じ名前の札が2枚あるときも、触った札の番号を返す
const handIdx=c0=>{const w=W.p.hand,n=w.slice(0,w.indexOf(c0)).filter(x=>x.key===c0.key).length;let q=-1;if(w.indexOf(c0)<0)return -1;for(let i=0,m=0;i<p.hand.length;i++)if(p.hand[i]===c0.key){if(m++===n){q=i;break}q=i}return q};
const chargeCard=c0=>{if(!ok_('mana',c0.key))return;if(p.charged){say('神力に置けるのは、1ターンに1枚まで');return}const i=handIdx(c0);if(i<0)return;lay.held=c0;act(async()=>chargeUI(p,i))};

const payAsk=(k,L)=>{const a=[...L].sort((x,y)=>U_(x).slot-U_(y).slot),n=a.map(m=>stackPay(k,m));return n.length>1&&n[0]!==n[1]?`\n左は神力${n[0]}、右は神力${n[1]}`:`（神力${n[0]}）`};
const STX='場のしもべに重ねて出す',stackSay=(k,m)=>`重ね召喚　神力${stackPay(k,m)}\n${stackReady(p,m)||hasteOf(p,{id:sumId(k)})?'出てすぐ攻撃できる':'攻撃は次の番から'}`;
// ---------- 指 ----------
let D=null,arrow=null,press=0;const hw3=c0=>c0.g.position;
const drawAim=(a,b,col,ok)=>{if(arrow)kill([arrow]);arrow=null;if(!a)return;const L=[],m=a.clone().lerp(b,.5);m.z+=1.5;for(let i=0;i<=26;i++){const t=i/26;L.push(a.clone().multiplyScalar((1-t)**2).add(m.clone().multiplyScalar(2*t*(1-t))).add(b.clone().multiplyScalar(t*t)))}L.reverse();arrow=ribbon(L,ok?.17:.12,col,ok?2:.9,9)};
const rayAt=(x,y,L)=>{ray.setFromCamera(new T.Vector2(x/view.w*2-1,1-y/view.h*2),cam);return ray.intersectObjects(L)[0]};
function under(x,y){const L=[],M=new Map();const add=(o,v)=>{if(o.g.visible&&!o.dead){L.push(o.f);M.set(o.f,v)}};for(const k of'pc'){for(const U of W[k].units.values())add(U.c,{k:'unit',U});for(const s of W[k].shr)add(s,{k:'shrine',s:k});if(W[k].grave)add(W[k].grave,{k:'grave',s:k});if(W[k].deck)add(W[k].deck,{k:'deck',s:k})}const h=rayAt(x,y,L);return h?M.get(h.object):null}
const nearFoe=(x,y,ok)=>{let b=null,m=70;for(const U of W.c.units.values()){if(!ok(U.e))continue;const [u,v]=scr(U.c.g.position),d=Math.hypot(u-x,(v-y)*.72);if(d<m){m=d;b=U}}return b},nearMine=(x,y,ok)=>{let b=null,m=74;for(const U of W.p.units.values()){if(!ok(U.e))continue;const [u,v]=scr(U.c.g.position),d=Math.hypot(u-x,(v-y)*.72);if(d<m){m=d;b=U}}return b};
const nearShrine=(x,y)=>{for(const s of W.c.shr){const [u,v]=scr(s.g.position);if(Math.hypot(u-x,(v-y)*.8)<42)return 'shrine'}return null};
const handAt=(x,y)=>{const L=W.p.hand;if(!L.length||y<L[0].hy-lay.hw*.86)return null;const r=rayAt(x,y,L.map(q=>q.f));if(r)return r.object.userData.c;return null},handNear=x=>{let b=null,m=1e9;for(const q of W.p.hand){const d=Math.abs(q.hx-x+ (W.p.hand.length>1?-(W.p.hand[1].hx-W.p.hand[0].hx)*.2:0));if(d<m){m=d;b=q}}return b};
const gl=$('#gl');
gl.addEventListener('pointerdown',e=>{if(D||!GX.on||locked||!p||big.c)return;const x=e.clientX,y=e.clientY;clearTimeout(press);
 if(pickM){const u=under(x,y),U=u&&u.k==='unit'?u.U:nearFoe(x,y,pickM.has)||nearMine(x,y,pickM.has);if(U&&pickM.has(U.e)){se('pick');pickM.done(U.e)}return}
 const h=handAt(x,y);D={id:e.pointerId,x,y,x0:x,y0:y,t0:performance.now(),vx:0,vy:0};try{gl.setPointerCapture(e.pointerId)}catch(_){}
 if(h){unsel();D.k='hand';D.c=h;se('pick',.8);peek(h);return}
 const u=under(x,y);if(!u){D.k='none';if(sel){const f=nearFoe(x,y,v=>foesOf(sel).includes(v));if(f)D.hitF=f}return}
 D.u0=u;D.k='tap';if(u.k==='unit'&&u.U.f===p&&mine()&&canAct(u.U.e)){D.k='atk';D.u=u.U.e}
 if(u.k==='unit')press=setTimeout(()=>{if(D&&!D.go){const U=D.u0.U;D=null;unsel();inspectUnit(U)}},430)});
addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;D.vx=e.clientX-D.x;D.vy=e.clientY-D.y;const x=D.x=e.clientX,y=D.y=e.clientY,far=Math.hypot(x-D.x0,y-D.y0)>9;
 if(D.k==='hand'){const c0=D.c,lim=lay.strip+30;if(!D.out){if(y<lim&&D.y0-y>26){D.out=1;tipOff();document.body.classList.add('drag');c0.lift=0;unpeek(c0);const s=SP[c0.key];D.tg=!isSum(c0.key)&&s&&s.tgt?spTargets(p,c0.key):null;if(D.tg&&legal(p,c0.key)){D.pin=1}const L=mine()?stacks(c0.key):[];if(L.length){D.tg=L;D.pin=D.st=1;say(STX,0)}se('draw',.5)}else if((Math.abs(x-D.x0)>8||D.sl)&&(D.ly??D.y0)-y<12){D.sl=1;const n=handNear(x);if(n&&n!==D.c){unpeek(D.c);D.c=n;D.ly=y;peek(n);se('press',.5)}}}
  else if(y>lim+34){D.out=0;if(D.st){D.st=0;say('')}D.y0=D.ly=y;D.x0=x;D.pin=0;D.t=null;drawAim();document.body.classList.remove('drag');peek(c0);hud()}
  if(D.out){const [mx,my]=manaAt(p);D.ch=!p.charged&&mine()&&Math.hypot(x-mx,y-my)<54;$('#mana').classList.toggle('hot',!!D.ch);
   if(D.pin&&!D.ch){const f=D.tg.some(u=>u.uid!=null&&c.units.includes(u))?nearFoe(x,y,u=>D.tg.includes(u)):nearMine(x,y,u=>D.tg.includes(u));if(D.st&&f!==D.t){if(f)se('press',.6);say(f?stackSay(c0.key,f.e):STX,0)}D.t=f;D.p=at(view.w/2,lay.strip+lay.hw*.95,2.6);const a=D.c.g.position;drawAim(a,f?mid(f):at(x,y,.4),f?'#ffd27a':'#7fa8ff',!!f);for(const U of[...W.p.units.values(),...W.c.units.values()]){const ok=D.tg.includes(U.e);U.c.rimT=ok?U===f?1.7:.9:0;U.c.dimT=ok?0:1}}
   else{drawAim();const q=at(x,y,2.5);q.y+=.5;D.p=q}}}
 if(D.k==='atk'&&(D.go||far)){if(!D.go){D.go=1;clearTimeout(press);unsel();se('pick');const U=U_(D.u);if(U)U.c.lift=.4;hud()}const f=nearFoe(x,y,v=>foesOf(D.u).includes(v))||(shrineOK(D.u)?nearShrine(x,y):null);if(f!==D.t){D.t=f;if(f)se('press',.6);hud()}const U=U_(D.u);if(U)drawAim(mid(U),f==='shrine'?W.c.shr.length?W.c.shr[W.c.shr.length-1].g.position.clone():at(x,y,.4):f?mid(f):at(x,y,.4),f?'#ffb060':'#7fa8ff',!!f)}
 if(D.k==='tap'&&far)clearTimeout(press)});
const up=e=>{if(!D||e.pointerId!==D.id)return;const d=D;D=null;clearTimeout(press);drawAim();document.body.classList.remove('drag');$('#mana').classList.remove('hot');const tap=!d.go&&!d.out&&!d.sl&&performance.now()-d.t0<520&&Math.hypot(d.x-d.x0,d.y-d.y0)<12;
 if(d.k==='hand'){tipOff();unpeek(d.c);for(const U of[...W.p.units.values(),...W.c.units.values()])U.c.dimT=0;hud();if(e.type==='pointercancel')return;
  if(d.out){if(d.ch)return chargeCard(d.c);if(!mine()){if(turn!==p)say('相手の番です');return}if(d.st)say('');if(d.pin){if(d.t)useCard(d.c,d.t.e);else say(d.st?'重ねるしもべの上まで引いてください':'対象まで引いてください');return}if(d.y<lay.strip-6)useCard(d.c);return}if(tap)inspectCard(d.c);return}
 if(d.k==='atk'){const U=U_(d.u);if(U)U.c.lift=0;hud();if(e.type==='pointercancel')return;if(d.go){if(d.t)attack(d.u,d.t==='shrine'?null:d.t.e);return}if(tap){if(sel===d.u){unsel();hud()}else{unsel();sel=d.u;se('pick');say('攻撃する相手をタップ',0);hud()}}return}
 if(!tap)return;const u=d.u0;if(sel&&(d.hitF||u)){const v=d.hitF?d.hitF.e:u.k==='unit'&&u.U.f===c?u.U.e:null;if(v){if(foesOf(sel).includes(v)){const s=sel;unsel();attack(s,v)}else say(whyLocked(sel,v));return}if(u&&u.k==='shrine'&&u.s==='c'){if(shrineOK(sel)){const s=sel;unsel();attack(s,null)}else say('2回目の攻撃は、相手のしもべだけを狙えます');return}}
 if(sel){unsel();hud()}if(!u)return;if(u.k==='unit')inspectUnit(u.U);else if(u.k==='grave')graveList(u.s==='p'?p:c);else if(u.k==='shrine')say('神殿：残り'+W[u.s].shr.length+'枚')};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
// 盤面や札の外を触って画面が切り替わったあと、同じ場所に出てきたボタンまで押されてしまうのを防ぐ
for(const e of[gl,$('#sheet')])e.addEventListener('touchend',v=>{if(v.cancelable&&!(v.target.closest&&v.target.closest('button')))v.preventDefault()},{passive:false});
const whyLocked=(u,v)=>v.hero?(c.shrines.length&&!t_pierce(p,u)?'神殿が残っている間は、主神を狙えません':mates(c).length?'しもべがいる間は、主神を狙えません':'2回目の攻撃は、相手のしもべだけを狙えます'):'狙われない効果がついています';
const attack=(u,v)=>ok_('atk',u,v||null)&&act(()=>strike(p,u,c,v||undefined));
// 手札をのぞく：押した札が大きく持ち上がり、上に効果が出る
let pk=null;
function peek(c0){pk=c0;if(!pickM)say('');document.body.classList.add('peek');const w=Math.min(view.w*.46,lay.handH*1.02,196),py=view.h-lay.safeB-w*.75-8,px=clamp(c0.hx,w/2+6,view.w-w/2-6),z=3.1,a=at(px-w/2,py,z),b=at(px+w/2,py,z);c0.pp=at(px,py,z);c0.ps=a.distanceTo(b);c0.pinned=1;const k=c0.key,why=mine()?noWhy(k):'',L=mine()?stacks(k):[];$('#tip').innerHTML=`<b>${esc(cardLabel(k))}</b><small>${isSum(k)?'しもべ':'呪文'}　コスト${k==='scroll'?'X':cardCost(isSum(k)?sumId(k):k)}</small><p>${kw(cardFull(isSum(k)?sumId(k):k))}</p>${why?`<em>${esc(why)}</em>`:L.length?`<em class="st">場のしもべに重ねて出せる（${payOf(k,L)}）</em>`:''}`;$('#tip').style.bottom=(view.h-py+w*.75+10)+'px';$('#tip').classList.add('on');rims()}
const unpeek=c0=>{c0.pinned=0;if(pk===c0)pk=null},tipOff=()=>{$('#tip').classList.remove('on');document.body.classList.remove('peek')};
tick.push((dt,raw)=>{for(const c0 of W.p.hand){if(c0.lock)continue;const g=c0.g,k=1-Math.exp(-raw*20);if(D&&D.c===c0&&D.out&&D.p){const c1=v=>clamp(v,-.55,.55);g.position.lerp(D.p,1-Math.exp(-raw*(D.pin?14:28)));g.rotation.x+=(TILT+c1(D.vy*.03)-g.rotation.x)*k;g.rotation.y+=(c1(D.vx*.04)-g.rotation.y)*k;g.rotation.z+=(0-g.rotation.z)*k;const s=c0.s*(D.pin?1.05:1.25);g.scale.setScalar(g.scale.x+(s-g.scale.x)*k);D.vx*=.86;D.vy*=.86}
 else if(c0.pinned){g.position.lerp(c0.pp,k);g.rotation.x+=(TILT-g.rotation.x)*k;g.rotation.y+=(0-g.rotation.y)*k;g.rotation.z+=(0-g.rotation.z)*k;g.scale.setScalar(g.scale.x+(c0.ps-g.scale.x)*k)}}});

// ---------- 札の詳細 ----------
const sheet=$('#sheet');let shClose=null;
sheet.addEventListener('pointerdown',e=>{if(e.target.closest('.in'))return;big.drag={x:e.clientX,y:e.clientY,m:0}});sheet.addEventListener('pointermove',e=>{const d=big.drag;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.m=Math.max(d.m,Math.hypot(dx,dy));big.ty=clamp(dx*.007,-1,1);big.tx=clamp(dy*.006,-.8,.8)});
const upS=()=>{const d=big.drag;if(!d)return;big.drag=null;if(d.m<8&&shClose)shClose()};sheet.addEventListener('pointerup',upS);sheet.addEventListener('pointercancel',()=>big.drag=null);
// 大きい札＋説明＋ボタン。押したボタンの番号を返す
export function show(o){return new Promise(res=>{const c0=bigCard({col:o.col,foil:o.foil,draw:o.draw,W:o.W,src:o.src});sheet.innerHTML='';const box=H('div','in');box.innerHTML=(o.head?`<p class="hd">${o.head}</p>`:'')+`<h3>${esc(o.name)}</h3><p class="kd">${o.kind}</p>`+(o.stat&&o.stat.length?`<ul>${o.stat.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'')+`<p class="tx">${kw(o.text)}</p>`+(window.kwList&&o.kw!==0?kwList(o.text):'')+'<div class="bt"></div>';const bt=box.querySelector('.bt');let done=0;const end=v=>{if(done)return;done=1;shClose=null;sheet.classList.remove('on');const B=big.c;if(B&&!o.keep){const s=B.g.scale.x;tw(.16,t=>{B.g.scale.setScalar(s*(1-.25*t));B.u.uWhite.value=0}).then(()=>{if(big.c===B)bigDrop()})}veil(0);document.body.classList.remove('sheet');res(v)};
  for(const b of o.btns||[]){const e=H('button',b.gold?'on':'',b.t);e.disabled=!!b.off;e.onclick=()=>{se('press');end(b.v)};bt.append(e)}if(o.why)bt.append(H('small','why'+(o.good?' ok':''),esc(o.why)));shClose=o.force?null:()=>end(null);sheet.append(box);sheet.classList.add('on');document.body.classList.add('sheet');
  // 札は、説明の上に入る大きさで置く
  const bh=Math.min(box.offsetHeight,view.h*.56),top=lay.top-18,room=view.h-bh-top-lay.safeB-26,w=Math.max(120,Math.min(view.w*.74,room/1.5));box.style.maxHeight=(view.h-top-w*1.5-lay.safeB-24)+'px';bigPlace(view.w/2,top+Math.min(room,w*1.5)/2+4,w);veil(1);const s=big.s;c0.g.scale.setScalar(s*.7);if(o.from){const y=o.from;anim(.42,t=>{c0.g.scale.setScalar(s*(.35+.65*eo(t)));big.ry=Math.PI*(1-eo(t));c0.u.uWhite.value=.8*(1-t)})}else anim(.22,t=>c0.g.scale.setScalar(s*(.8+.2*eo(t))))})}
const kindT=(k,mine_)=>{const id=isSum(k)?sumId(k):k;return `${isSum(k)?'しもべ':'呪文'}　${typeOf(id)||'色なし'}　コスト${k==='scroll'?'X':cardCost(id)}`};
export const optCard=k=>{const id=isSum(k)?sumId(k):k;return{name:cardLabel(k),kind:kindT(k),text:cardFull(id),col:colOf(id),foil:FOIL[cardRarity(id)]??0,src:srcOf(id),draw:(g,w)=>drawFull(g,w,isSum(k)?id:k)}};
// 読んでいる間は、相手の次の動きを待たせる
const read=async o=>{lay.reading=1;try{return await show(o)}finally{lay.reading=0}},ready=async()=>{for(let i=0;i<100&&!mine()&&turn===p&&!ending;i++)await new Promise(r=>setTimeout(r,40));return mine()};
async function inspectCard(c0){const k=c0.key,m=turn===p&&!ending&&!window.__autoBattle&&!pickM,L=m?stacks(k):[],ok=m&&playable(k),why=m?noWhy(k)||(L.length?'場のしもべに重ねて出します（'+payOf(k,L)+'）':''):turn!==p?'相手の番です':'',b=[{t:L.length?'重ねて召喚する':isSum(k)?'召喚する':'使う',v:'use',gold:1,off:!ok}];if(m&&!p.charged)b.push({t:'神力に置く',v:'mana'});b.push({t:'閉じる',v:null});const r=await read({...optCard(k),btns:b,why,good:ok});if(!r||!await ready())return;if(r==='use')useCard(c0);else if(r==='mana')chargeCard(c0)}
async function inspectUnit(U){const f=U.f,e=U.e;if(!e)return;se('flip',.6);const id=e.id,st=e.hero?routeStage(f):0;let L=[];try{L=unitStatus(f,e)}catch(x){}
 const o={name:nameOf(f,e),kind:(f===p?'自分':'相手')+'の'+(e.hero?'主神　'+typeOf(id):'しもべ　'+(typeOf(id)||'色なし')+'　コスト'+cardCost(id)),text:textOf(f,e)+(e.hero&&f.stage<2?'\n'+ruleText(f.stage):''),stat:L,col:colOf(id),foil:e.hero?FOIL[['N','R','SR','R','SR'][st]]:FOIL[cardRarity(id)]??0,draw:(g,w)=>drawFull(g,w,e.hero?id:id,{st,src:e.hero?godSrc(id,st,1):null,atk:atkOf(e),hp:Math.max(0,e.hp),max:e.max}),W:e.hero&&(st===2||st===4)?896:832,src:e.hero?godSrc(id,st,1):srcOf(id),btns:[{t:'閉じる',v:null}]};const can=f===p&&mine()&&canAct(e);if(can)o.btns.unshift({t:'攻撃する',v:'atk',gold:1});const r=await read(o);if(r==='atk'&&mine()){sel=e;say('攻撃する相手をタップ',0);hud()}}

// ---------- 選ぶ画面 ----------
export const modal=(cls,html)=>{const m=H('div','modal '+cls,html);document.body.append(m);requestAnimationFrame(()=>m.classList.add('on'));const g=m.querySelector('.gh');if(g)g.onclick=()=>{se('press');close(m)};return m},close=m=>{m.classList.remove('on');setTimeout(()=>m.remove(),180)};
export const choose=(title,L,skip)=>new Promise(res=>{const m=modal('ch',`<div class="box"><h3>${esc(title)}</h3></div>`),b=m.firstChild;L.forEach(x=>{const e=H('button','opt',`<b>${esc(x.t)}</b>${x.d?`<small>${esc(x.d)}</small>`:''}`);e.onclick=()=>{se('press');close(m);res(x.v)};b.append(e)});if(skip){const e=H('button','gh',skip);e.onclick=()=>{se('press');close(m);res(null)};b.append(e)}});
export async function ask(title,msg,opts,skip){if(ending||!opts.length)return null;await vw.settled();const flag=H('i','handzoom ask');flag.hidden=true;document.body.append(flag);try{const v0=opts[0].value;
  if(v0&&typeof v0==='object'&&v0.uid!=null){const b=busy;const r=await pick(opts.map(o=>o.value),String(msg).replace(/<[^>]+>/g,''),{force:!skip});return r||null}
  return await new Promise(res=>{const m=modal('cards',`<div class="box"><h3>${esc(title)}</h3><p>${esc(String(msg).replace(/<[^>]+>/g,''))}</p><div class="row"></div></div>`),r=m.querySelector('.row');opts.forEach(o=>{const k=o.value,e=H('button','cd',`<img src="${srcOf(isSum(k)?sumId(k):k)}" alt=""><b>${esc(cardLabel(k))}</b>`);e.onclick=()=>{se('press');close(m);res(k)};r.append(e)});if(skip){const e=H('button','gh',skip);e.onclick=()=>{close(m);res(null)};m.firstChild.append(e)}})}finally{flag.remove()}}
export const branch=f=>new Promise(res=>{const m=modal('cards two',`<div class="box"><h3>進化先を選ぶ</h3><p>選んだ道は、この試合のあいだ変わりません</p><div class="row"></div></div>`),r=m.querySelector('.row');for(const b of BRANCHES[f.id]){const s=stageOf(f.id,b.st),e=H('button','cd',`<img src="${cardImg(f.id,b.st)}" alt=""><b>${esc(s.name)}</b><small>攻${s.atk}　体${s.hp}</small><small class="ds">${esc(stageText(f.id,b.st).replace(/<[^>]+>/g,''))}</small>`);e.onclick=()=>{se('press');close(m);res(b.route)};r.append(e)}const e=H('button','gh','やめる');e.onclick=()=>{close(m);res(null)};m.firstChild.append(e)});
const graveList=f=>{const g=f.grave||[];const m=modal('cards gv',`<div class="box"><h3>${f===p?'自分':'相手'}の墓地</h3><p>${g.length?g.length+'枚':'まだカードはありません'}</p><div class="row"></div></div>`),r=m.querySelector('.row');[...g].reverse().forEach(k=>{const e=H('button','cd',`<img src="${srcOf(isSum(k)?sumId(k):k)}" alt=""><b>${esc(cardLabel(k))}</b>`);e.onclick=()=>{close(m);show({...optCard(k),btns:[{t:'閉じる',v:null}]})};r.append(e)});const e=H('button','gh','閉じる');e.onclick=()=>close(m);m.firstChild.append(e)};
// 神殿から出た札を見せる
export async function breach(f,k,can,st=[]){se('awaken',.5);const o=optCard(k),why=st.length?'場のしもべに重ねて、コストなしで出せます':can?'':freeWhy(f,k);for(;;){const r=await show({...o,from:1,head:'破殿解放',kind:'割れた神殿の札　'+o.kind,force:1,good:st.length>0,btns:[{t:st.length?'重ねて出す':'コストなしで使う',v:'use',gold:1,off:!can&&!st.length},{t:'手札に加える',v:'hand',off:!see('hand')}],why});if(r!=='use')return['hand'];if(st.length){const m=await pick(st,'重ねる味方のしもべをタップ');if(!m)continue;return['stack',m]}if(SP[k]&&SP[k].tgt){const t=await pick(spTargets(f,k),SP[k].tgt.startsWith('foe')?'対象の敵をタップ':'対象の味方をタップ');if(!t)continue;return['use',t]}return['use']}}
export async function reveal(f,k,can,st){const o=optCard(k);se('flip');bigCard(o);const w=Math.min(view.w*.56,view.h*.4/1.5);bigPlace(view.w/2,view.h*.4,w);const s=big.s,B=big.c;veil(.8);const e=$('#rv');e.innerHTML=`<small>破殿解放</small><b>${esc(cardLabel(k))}</b><p>${kw(o.text)}</p><em>${st?'しもべに重ねて出す':f===p?(can?'そのまま使う':'手札に加える'):can?'相手はそのまま使う':'相手の手札に加わる'}</em>`;e.classList.add('on');await tw(.4,t=>{B.g.scale.setScalar(s*(.35+.65*eo(t)));big.ry=Math.PI*(1-eo(t));B.u.uWhite.value=.8*(1-t)});await wait(1.35);e.classList.remove('on');veil(0);await tw(.18,t=>{B.g.scale.setScalar(s*(1-.4*t));B.u.uWhite.value=t});bigDrop()}

// ---------- ボタン ----------
$('#skill').onclick=()=>{se('press');wantSkill()};
$('#asc').onclick=()=>{se('press');if(!mine()||!ok_('asc'))return;unsel();ascendUI(p)};
$('#turn').onclick=async()=>{se('press');if(!mine()||!ok_('end'))return;unsel();if(!GX.see&&p.units.some(canAct)){const r=await choose('まだ攻撃できる味方がいます',[{t:'もどる',v:0},{t:'ターンを終了する',v:1}]);if(!r||!mine())return}enemyTurn()};
$('#menu').onclick=()=>{se('press');menu()};$('#auto').onclick=()=>{window.__autoBattle=false;hud()};
const G_=k=>{try{return localStorage.getItem(k)}catch(e){return null}},P_=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
hinted=G_('kamigami-b3-stack')?1:0;
export const speed0=()=>+(G_('kamigami-b3-speed')||1);
// 画面のまんなか下に出す、ひとこと
let s2=0;export const say2=t=>{const e=$('#say');e.textContent=t;e.classList.add('on');clearTimeout(s2);s2=setTimeout(()=>e.classList.remove('on'),1900)};
// 前の版（公開サイトだけにある）。カードやチケットの記録は同じものを使う
export const oldSite=async t=>{if(await choose(t,[{t:'前の版であそぶ',d:'デッキ・図鑑は、前の版で遊べます。カードの記録は同じです',v:1}],'もどる'))location.href='v1/'};
// ホームの設定
export function settings(){const s=soundCfg(),m=modal('ch mn',`<div class="box"><h3>設定</h3><label>音の大きさ<input type="range" min="0" max="100" value="${Math.round((s.muted?0:s.volume)*100)}" aria-label="音の大きさ"></label><button class="opt sp"></button>${PUBLIC_SITE?'<button class="opt ov"><b>前の版であそぶ</b><small>デッキ・図鑑・前のストーリーはこちら</small></button>':''}<button class="gh">閉じる</button><small class="fps">動き：毎秒${view.fps?Math.round(view.fps):'--'}コマ　細かさ：${view.q.toFixed(2)}${view.lite?'（軽め）':''}<br>版 ${window.B3VER||''}</small></div>`),q=x=>m.querySelector(x),sp=()=>q('.sp').innerHTML=`<b>対戦の演出の速さ：${GX.speed>1?'はやい':'ふつう'}</b>`;sp();if(q('.ov'))q('.ov').onclick=()=>{location.href='v1/'};q('input').oninput=e=>{s.volume=e.target.value/100;s.muted=!(s.volume>0);persist();try{bgmApply()}catch(x){}};q('.sp').onclick=()=>{GX.speed=GX.speed>1?1:1.5;P_('kamigami-b3-speed',GX.speed);sp()}}
export function menu(){const s=soundCfg(),m=modal('ch mn',`<div class="box"><h3>メニュー</h3><label>音の大きさ<input type="range" min="0" max="100" value="${Math.round((s.muted?0:s.volume)*100)}" aria-label="音の大きさ"></label><button class="opt sp"></button><button class="opt lg"><b>対戦の記録</b></button><button class="opt au"><b>オートで進める</b><small>自分の番も自動で動く。画面のボタンで止まる</small></button><button class="opt gv"><b>この試合をやめる</b></button><button class="gh">対戦にもどる</button><small class="fps">動き：毎秒${view.fps?Math.round(view.fps):"--"}コマ　細かさ：${view.q.toFixed(2)}${view.lite?"（軽め）":""}</small></div>`),q=x=>m.querySelector(x),sp=()=>q('.sp').innerHTML=`<b>演出の速さ：${GX.speed>1?'はやい':'ふつう'}</b>`;sp();
 q('input').oninput=e=>{s.volume=e.target.value/100;s.muted=!(s.volume>0);persist();try{bgmApply()}catch(x){}};q('.sp').onclick=()=>{GX.speed=GX.speed>1?1:1.5;clock.speed=GX.speed;P_('kamigami-b3-speed',GX.speed);sp()};
 q('.lg').onclick=()=>{close(m);const l=modal('cards',`<div class="box"><h3>対戦の記録</h3><ol>${BLOG.length?[...BLOG].reverse().map(e=>`<li><small>${e.r}ターン目　${e.who}</small>${esc(e.t)}</li>`).join(''):'<li>まだ記録はありません</li>'}</ol></div>`),b=H('button','gh','閉じる');b.onclick=()=>close(l);l.firstChild.append(b)};
 q('.au').onclick=()=>{close(m);if(ending)return;window.__autoBattle=true;hud()};q('.gv').onclick=async()=>{close(m);if(await choose('この試合をやめますか？',[{t:'対戦にもどる',v:0},{t:'やめて、神を選び直す',v:1}]))GX.quit()};q('.gh').onclick=()=>close(m);
 // ストーリーの対戦では、やめた先がストーリーの画面になる
 if(GX.tale){q('.au').hidden=true;q('.gv').onclick=async()=>{close(m);const r=await choose('この対戦をやめますか？',[{t:'対戦にもどる',v:0},{t:'対戦を最初から',v:1},{t:'ストーリーへもどる',v:2}]);if(r&&GX.tale)GX.tale.quit(r===1)}}}
export let result=()=>{};export const setResult=f=>result=f;
export const reset=()=>{D=null;lay.reading=0;sel=null;if(pickM)pickM=null;drawAim();$('#pick').hidden=true;document.body.classList.remove('picking','drag','sheet');sheet.classList.remove('on');document.querySelectorAll('.modal,.handzoom.ask').forEach(x=>x.remove());say('');$('#cap').classList.remove('on')};
