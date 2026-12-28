// ホームと相手えらび：神域に立つ神を左右で替え、画面下の「手札」で行き先を選ぶ
import {T,O,view,uT,tick,tex,img,rnd,clamp,oAt,oScale,anim,tw,wait,eo,ei,io,onSize,$} from './core.js';
import {TYPE} from './stage.js';
import {mkCard,drop,paint,colOf,FOIL,drawFull,godSrc} from './card.js';
import {se} from './fx.js';
import {world,eye} from './world.js';
import * as ui from './ui.js';
import {taleSub} from './tale.js';
export const GODS=[20,24,21,23,22,2,0,3,5,10];
const el=$('#home'),gl=$('#gl'),SER='Sh,"Hiragino Mincho ProN",serif',SAN='"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif';
let mode='',idx=0,foe=1,hand=[],open=()=>{},busy=0,out=0;
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:+v}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
idx=Math.max(0,GODS.indexOf(get('kamigami-b3-me',20)));foe=Math.max(0,GODS.indexOf(get('kamigami-b3-foe',24)));
export const me=()=>GODS[idx],foeId=()=>GODS[foe];
const cur=()=>GODS[mode==='foe'?foe:idx],nm=id=>GOD_CARDS[id].name;

// ---------- メニューの札 ----------
const ITEMS=[{k:'story',t:'ストーリー',a:2,c:['#2b4ea8','#101f52']},{k:'deck',t:'デッキ',a:3,c:['#1f7a74','#0a322f'],off:1},{k:'duel',t:'対戦',a:0,c:['#b3261c','#4a0b10'],big:1},{k:'pack',t:'パック',a:1,c:['#6a3bc0','#25104f']},{k:'album',t:'図鑑',a:4,c:['#8a6420','#33230a'],off:1}];
const sub=q=>q.off?'準備中':q.k==='story'?taleSub():q.k==='duel'?nm(me())+'で戦う':q.k==='pack'?(save.pending&&save.pending.length?'開封の途中':packsLeft()?'チケット'+packLabel()+'枚':'勝つともらえる'):'';
function drawItem(q){return (g,W)=>{const Hh=W*1.5,s=W/384,im=art;g.clearRect(0,0,W,Hh);g.fillStyle='#0e0b30';g.fillRect(0,0,W,Hh);if(im)g.drawImage(im,q.a*384,0,384,400,0,0,W,W*400/384);let z=g.createLinearGradient(0,270*s,0,410*s);z.addColorStop(0,'#0e0b3000');z.addColorStop(1,'#0e0b30');g.fillStyle=z;g.fillRect(0,270*s,W,142*s);
 // 名前の帯
 const y=356*s,h=122*s;z=g.createLinearGradient(0,y,0,y+h);z.addColorStop(0,q.c[0]);z.addColorStop(1,q.c[1]);g.fillStyle=z;g.beginPath();g.moveTo(8*s,y+h/2);g.lineTo(30*s,y);g.lineTo(W-30*s,y);g.lineTo(W-8*s,y+h/2);g.lineTo(W-30*s,y+h);g.lineTo(30*s,y+h);g.closePath();g.fill();g.strokeStyle='#f0cf7c';g.lineWidth=5*s;g.stroke();
 let fs=q.big?104*s:88*s;g.font=`800 ${fs}px ${SER}`;const mw=296*s,tw_=g.measureText(q.t).width;if(tw_>mw){fs*=mw/tw_;g.font=`800 ${fs}px ${SER}`}g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='#07051c';g.lineWidth=fs*.13;g.strokeText(q.t,W/2,y+h/2+2*s);z=g.createLinearGradient(0,y,0,y+h);z.addColorStop(.2,'#fffbe6');z.addColorStop(.8,'#f3cf78');g.fillStyle=z;g.fillText(q.t,W/2,y+h/2+2*s);
 g.font=`700 ${52*s}px ${SAN}`;const t=sub(q),w2=g.measureText(t).width;if(w2>338*s)g.font=`700 ${52*s*338*s/w2}px ${SAN}`;g.fillStyle='#efe8d6';g.fillText(t,W/2,526*s);
 if(q.off){g.fillStyle='#0b0a245c';g.fillRect(0,0,W,Hh)}
 g.strokeStyle='#e3b957';g.lineWidth=15*s;g.strokeRect(0,0,W,Hh);g.strokeStyle='#5d3f10';g.lineWidth=2.5*s;g.strokeRect(10*s,10*s,W-20*s,Hh-20*s);g.strokeStyle='#ffe9ab';g.lineWidth=2*s;g.strokeRect(15*s,15*s,W-30*s,Hh-30*s)}}
let art=null,sel=-1,D=null,sb=0;
const base=()=>{const W=Math.min(view.w,560),w=Math.min(W*.209,112);sb=parseFloat(getComputedStyle($('#safe')).paddingBottom)||0;return{w,o1:w*1.10,o2:w*2.0,y:view.h-Math.max(sb,6)-w*.75-9}};
const slot=i=>{const b=base(),j=i-2,a=Math.abs(j),big=i===2?1.30:1,w=b.w*big;return{x:view.w/2+Math.sign(j)*(a===2?b.o2:a?b.o1:0),y:b.y+a*a*2.2-(i===2?b.w*.225:0),w,r:-j*.055,z:.5-a*.16}};
function mkHand(){if(hand.length)return;hand=ITEMS.map((q,i)=>{const c=mkCard({scene:O,W:384,col:q.off?'#6f689c':'#ffd27a',foil:q.big?.45:.14});c.lock=1;c.q=q;c.i=i;c.off=1;paint(c,drawItem(q));return c})}
const repaint=()=>hand.forEach(c=>paint(c,drawItem(c.q)));
const at=(x,y)=>{let b=-1,m=1e9;hand.forEach((c,i)=>{const s=slot(i),dx=(x-s.x)/s.w,dy=(y-s.y)/(s.w*1.5);if(Math.abs(dx)<.56&&Math.abs(dy)<.56){const d=Math.abs(dx)-(i===2?.12:0);if(d<m){m=d;b=i}}});return b};
tick.push((dt,raw)=>{if(!hand.length)return;const k=1-Math.exp(-raw*13),n=uT.value;hand.forEach((c,i)=>{if(c.fly)return;const s=slot(i),g=c.g,hot=sel===i&&!out;const lift=hot?s.w*.34+(D&&D.k==='hand'?clamp(D.y0-D.y,0,90)*.55:0):0,z=hot?1.3:s.z,pf=1-z/10,p=oAt(s.x,s.y-lift+(out?s.w*2.2+Math.abs(i-2)*12:0)).multiplyScalar(pf),sc=oScale(s.w*(hot?1.22:1))*pf;if(c.off){c.off=0;g.position.set(p.x,p.y-3,s.z);g.scale.setScalar(sc);g.rotation.z=s.r}
  g.position.x+=(p.x-g.position.x)*k;g.position.y+=(p.y+Math.sin(n*1.1+i*.9)*.012-g.position.y)*k;g.position.z+=(z-g.position.z)*k;g.scale.setScalar(g.scale.x+(sc-g.scale.x)*k);g.rotation.z+=((hot?0:s.r)-g.rotation.z)*k;g.rotation.x=hot?-.10:0;g.rotation.y=Math.sin(n*.8+i)*.05;c.rimT=hot?1:i===2&&!out?.45:0;c.rim.material.uniforms.k.value+=(c.rimT*(.8+.2*Math.sin(n*3))-c.rim.material.uniforms.k.value)*k;c.rim.visible=c.rim.material.uniforms.k.value>.01})});

// ---------- 表示 ----------
// 縦書き（字形の寸法に左右されないよう、1字ずつ積む。長音は縦に）
const vert=t=>[...t].map(c=>`<b${c==='ー'?' class="ch"':/[ァィゥェォッャュョヮ]/.test(c)?' class="sm"':''}>${c}</b>`).join('');
const label=()=>{const id=cur(),s=stageOf(id,2).name,n=nm(id),e=s.endsWith(n)?s.slice(0,-n.length):s,ty=GOD_CARDS[id].type,c=TYPE[ty].c;el.style.setProperty('--c',c);el.querySelector('.nm').innerHTML=`<h1 aria-label="${s}">${vert(n)}</h1><p aria-hidden="true">${vert(e)}</p><i>${ty}</i>`;el.querySelector('.nm').classList.remove('in');void el.offsetWidth;el.querySelector('.nm').classList.add('in');world.mood(ty,world.fresh);world.accent(c);world.setGate(id)};
const wallet=()=>{el.querySelector('.wl').innerHTML=`<span aria-label="チケット">${TICKET}<b>${packLabel()}</b></span><span aria-label="神の欠片">${SHARD}<b>${save.shards||0}</b></span>`};
const pre=()=>{const L=GODS,i=L.indexOf(cur());for(const d of[1,-1])world.preload(L[(i+d+L.length)%L.length])};
export async function homeReady(){[art]=await Promise.all([img('art/menu.webp'),world.ready(),world.preload(me()),document.fonts.load('800 40px Sh','対戦ストーリーデッキパック図鑑').catch(()=>0)])}
export async function homeShow(v,first){if(!v){if(!mode)return;mode='';el.classList.remove('on');hand.forEach(drop);hand=[];sel=-1;D=null;world.show(0);view.over=0;return}
 await homeReady();mode='home';el.dataset.m='home';el.classList.add('on');view.keep=0;view.veil=view.veilT=0;view.over=1;world.fresh=1;world.show(1);out=0;Object.assign(eye,world.home);wallet();mkHand();repaint();label();world.fresh=0;foot();
 if(first){eye.z=11;eye.y=2.4;world.fly(world.home,1.5,eo);}world.god(me(),0);setTimeout(pre,600)}
export const setOpen=f=>open=f;
function turn(d){if(busy)return;if(mode==='foe')foe=(foe+d+10)%10;else idx=(idx+d+10)%10;if(mode==='foe'&&foe===idx)foe=(foe+d+10)%10;put('kamigami-b3-me',me());put('kamigami-b3-foe',foeId());se('flip',.7);label();world.god(cur(),d);if(mode==='home')paint(hand[2],drawItem(ITEMS[2]));foot();setTimeout(pre,500)}
// 相手えらびの足元：能力と、決めるボタン
function foot(){const f=el.querySelector('footer');if(mode!=='foe'){f.innerHTML='';return}const id=foeId();f.innerHTML=`<p class="tx">${stageText(id,0).replace(/<[^>]+>/g,'')}</p><div><button class="rn">おまかせ</button><button class="on go">この神と戦う</button></div><p class="me">あなた：${stageOf(me(),2).name}</p>`;f.querySelector('.rn').onclick=()=>{se('press');const L=GODS.filter(x=>x!==me());start_(L[Math.floor(Math.random()*L.length)])};f.querySelector('.go').onclick=()=>{se('press');start_(foeId())}}
let fight=()=>{};export const setFight=f=>fight=f;
async function start_(id){if(busy)return;busy=1;se('dash',.9);world.fly({z:3.0,y:1.7,ty:1.7},.42,ei);await wait(.30);busy=0;fight(me(),id)}
// 対戦：門をくぐって、相手の神の前へ
export async function toFoe(){busy=1;out=1;sel=-1;el.classList.add('mv');se('dash',.8);const fd=$('#fade');world.fly({z:2.4,y:1.6,ty:1.6},.46,ei);await wait(.30);fd.classList.add('on');await wait(.20);if(!mode)return;mode='foe';el.dataset.m='foe';if(foe===idx)foe=(foe+1)%10;Object.assign(eye,{z:10.5,y:2.1,ty:1.3});world.fresh=1;label();world.fresh=0;foot();world.god(null);await wait(.12);fd.classList.remove('on');el.classList.remove('mv');world.fly({...world.home,ty:1.02},1.0,eo);world.god(foeId(),0);busy=0;pre()}
export async function toMe(){if(busy)return;busy=1;el.classList.add('mv');mode='home';el.dataset.m='home';label();foot();world.god(me(),-1);world.fly(world.home,.5);out=0;await wait(.3);el.classList.remove('mv');busy=0;pre()}
// 札を場に出すと、その画面へ進む
async function use(i){const c=hand[i];if(!c||busy)return;if(c.q.off){se('press',.6);sel=-1;if(PUBLIC_SITE)ui.oldSite(c.q.t+'は、いま作っています');else ui.say2(c.q.t+'は、いま作っています');return}busy=1;c.fly=1;c.rim.visible=false;$('#say').classList.remove('on');se('pick');const g=c.g,a=g.position.clone(),s=g.scale.x,p=oAt(view.w/2,view.h*.42),S1=oScale(Math.min(view.w*.5,230));sel=-1;out=1;el.classList.add('mv');world.god(null);tw(.34,k=>{const e=io(k);g.position.lerpVectors(a,p,e);g.position.z=a.z+(2-a.z)*e;g.scale.setScalar(s+(S1-s)*e);g.rotation.z*=1-e;c.u.uWhite.value=1.1*Math.max(0,k-.55)});await wait(.34);se('cast',.6);tw(.26,k=>{g.scale.setScalar(S1*(1+.5*k));c.u.uBurn.value=k});await wait(.12);busy=0;el.classList.remove('mv');if(c.q.k==='duel'){await wait(.05);toFoe();anim(.35,()=>{},()=>{c.fly=0;c.u.uBurn.value=0;c.u.uWhite.value=0;c.off=1})}else open(c.q.k)}
export const openItem=k=>use(ITEMS.findIndex(q=>q.k===k));

// ---------- 指 ----------
gl.addEventListener('pointerdown',e=>{if(!mode||D||busy||document.body.classList.contains('sheet'))return;const x=e.clientX,y=e.clientY,i=mode==='home'?at(x,y):-1;D={id:e.pointerId,k:i>=0?'hand':'god',x,y,x0:x,y0:y,m:0,t:performance.now()};if(i>=0){sel=i;se('pick',.6)}else if(y>view.h*.72)world.ripple((x/view.w-.5)*3,1.4+(1-y/view.h)*-4);try{gl.setPointerCapture(e.pointerId)}catch(_){}});
gl.addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id){if(mode&&!D&&e.pointerType==='mouse'){tilt.x=(e.clientX/view.w-.5)*1.0;tilt.y=(.5-e.clientY/view.h)*.8;if(mode==='home'){const i=at(e.clientX,e.clientY);if(i!==sel){sel=i;gl.style.cursor=i>=0?'pointer':''}}}return}D.x=e.clientX;D.y=e.clientY;D.m=Math.max(D.m,Math.hypot(D.x-D.x0,D.y-D.y0));if(D.k==='hand'){if(D.y0-D.y<30){const i=at(D.x,Math.max(D.y,slot(2).y));if(i>=0&&i!==sel){sel=i;se('press',.5)}}}else tilt.x=clamp((D.x0-D.x)/view.w*2.2,-1.3,1.3),tilt.y=clamp((D.y-D.y0)/view.h*2,-.9,.9)});
const tilt={x:0,y:0},up=e=>{if(!D||e.pointerId!==D.id)return;const d=D;D=null;const dx=d.x-d.x0,dy=d.y-d.y0;if(d.k==='hand'){const i=sel;if(e.type==='pointercancel'||dy>40){sel=-1;return}if(i>=0)use(i);if(e.pointerType!=='mouse'&&!busy)sel=-1;return}if(e.pointerType!=='mouse')tilt.x=tilt.y=0;if(e.type==='pointercancel')return;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*.8){turn(dx<0?1:-1);return}if(d.m<9){if(d.x<56&&d.y<view.h*.7)turn(-1);else if(d.x>view.w-56&&d.y<view.h*.7)turn(1);else if(d.y<view.h*.72)info()}};
gl.addEventListener('pointerup',up);gl.addEventListener('pointercancel',up);
// 神をタップ：能力を札で読む
let st=0;async function info(){const id=cur();st=2;se('flip',.6);out=1;el.classList.add('mv');const s=stageOf(id,st),f=['N','R','SR'][st];const hide=()=>hand.forEach(c=>c.g.visible=false);const T0=setTimeout(hide,160);const src=godSrc(id,st,1);await img(src);await ui.show({name:s.name,kind:'主神　'+GOD_CARDS[id].type+'　最終形態',text:'はじめ：'+stageText(id,0)+'\n最終形態：'+stageText(id,2),col:colOf(id),foil:FOIL[f]||1,src,W:896,draw:(g,w)=>drawFull(g,w,id,{st,src}),btns:[{t:'閉じる',v:null}]});clearTimeout(T0);hand.forEach(c=>c.g.visible=true);el.classList.remove('mv');out=mode==='home'?0:1}
import {aim} from './world.js';
tick.push((dt,raw)=>{if(!mode)return;const n=uT.value,k=1-Math.exp(-raw*4.5);aim.x+=(tilt.x+Math.sin(n*.33)*.34-aim.x)*k;aim.y+=(tilt.y+Math.sin(n*.27+1)*.22-aim.y)*k});
// 読み上げ・キーボード用のボタン（見た目は手札が受け持つ）
{const nav=el.querySelector('nav');ITEMS.forEach(q=>{const b=document.createElement('button');b.textContent=q.t+(q.off?'（準備中）':'');b.onclick=()=>use(ITEMS.indexOf(q));b.onfocus=()=>{if(b.matches(':focus-visible'))sel=ITEMS.indexOf(q)};b.onblur=()=>sel=-1;nav.append(b)})}
el.querySelector('.pv').onclick=()=>turn(-1);el.querySelector('.nx').onclick=()=>turn(1);el.querySelector('.gear').onclick=()=>{se('press');ui.settings()};el.querySelector('.bk').onclick=()=>{se('press');toMe()};
export const _h={get s(){return{mode,me:me(),foe:foeId(),busy,sel,out}},slot,turn};
