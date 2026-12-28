// ストーリー：話えらび → 漫画 → 対戦（途中でコマが入る）→ 漫画。台本は eps.js
import {$,V,scr,calmFX,view} from './core.js';
import {num as pop} from './fx.js';
import {se} from './fx.js';
import * as vw from './view.js';
import {W,U_,heroU,lay,mid} from './view.js';
import * as ui from './ui.js';
import {EPS,CH} from './eps.js';
let L={};export const link=o=>{L=o};
const H=(s,c,h)=>{const e=document.createElement(s);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e},nap=ms=>new Promise(r=>setTimeout(r,ms)),root=$('#tale'),clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const XI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',BK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';

// ---------- 記録（save.s2 だけを使う）：done＝読み終えた話、at＝読みかけ、best・tier＝第3話で立っていられたターンとごほうび ----------
const sv=()=>{const s=save.s2&&typeof save.s2==='object'?save.s2:save.s2={};if(!s.done)s.done={};return s};
const all_=()=>{try{return devOK()&&SAVE_KEY==='kamigami-v1-admin'}catch(e){return false}};
const canOpen=i=>i===0||all_()||!!sv().done[EPS[i-1].k];
const nextI=()=>{const i=EPS.findIndex(e=>!sv().done[e.k]);return i<0?EPS.length-1:i};
export const taleSub=()=>{const s=sv(),i=nextI();return s.at?EPS.find(e=>e.k===s.at.k).no+'のつづき':EPS.every(e=>s.done[e.k])?EPS.length+'話まで読了':EPS[i].no+(i?'へ':'から')};

// ---------- 絵：Museの絵が入っていればそれ、なければ絵コンテ ----------
// 第1話には、描き直しをお願いしている前の絵が同じ名前で入っている。大きさが同じ間は前の絵とみなして、絵コンテを使う
const OLD={'ep1-01':280202,'ep1-02':145294,'ep1-03':97888,'ep1-04':49916,'ep1-05':271518,'ep1-06':211908,'ep1-07':208832,'ep1-09':246844,'ep1-10':305378,'ep1-11':99318,'ep1-12':142812};
const PIC=new Map(),NB=new Set(['ep1-08']);
const len=async u=>{try{const r=await Promise.race([fetch(u,{method:'HEAD',cache:'no-cache'}),new Promise((_,x)=>setTimeout(x,1600))]);return r.ok&&/^image/.test(r.headers.get('content-type')||'')?+(r.headers.get('content-length')||1):0}catch(e){return 0}};
const load=u=>new Promise(r=>{const i=new Image;i.decoding='async';i.src=u;(i.decode?i.decode():new Promise((a,b)=>{i.onload=a;i.onerror=b})).then(()=>r(i),()=>r(i.naturalWidth?i:null))});
const pic=(k,n)=>{const id=k+'-'+String(n).padStart(2,'0');if(!PIC.has(id))PIC.set(id,(async()=>{const b=`story2/${k}/board/${id}.jpg`,m=`story2/${k}/${id}.webp`;if(NB.has(id))return await load(m)||await load(b);const z=await len(m);if(z&&(OLD[id]?z>1&&z!==OLD[id]:1)){const i=await load(m+'?v='+z);if(i)return i}const i=await load(b);if(!i)PIC.delete(id);return i})());return PIC.get(id)};

// ---------- 音：太鼓・風など、効果音ファイルにない物はその場で作る ----------
const snd={g:null,kind:'',tm:0,nodes:[],
 ctx(){try{const x=bgmCtx(),s=soundCfg();if(!x||s.muted||!(s.volume>0)||document.hidden)return null;if(!this.g||this.g.context!==x){this.g=x.createGain();this.g.connect(x.destination)}this.g.gain.value=s.volume;return x}catch(e){return null}},
 taiko(v=1,at=0,far=0){const x=this.ctx();if(!x)return;const t=x.currentTime+.02+at,o=x.createOscillator(),g=x.createGain(),f=x.createBiquadFilter();f.type='lowpass';f.frequency.value=far?260:900;o.frequency.setValueAtTime(far?118:150,t);o.frequency.exponentialRampToValueAtTime(58,t+.16);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+(far?.55:.8));o.connect(g);g.connect(f);f.connect(this.g);o.start(t);o.stop(t+.9);
  const n=x.createBufferSource(),b=this.noise(x),h=x.createGain(),q=x.createBiquadFilter();q.type='bandpass';q.frequency.value=far?300:1100;n.buffer=b;h.gain.setValueAtTime(v*(far?.12:.35),t);h.gain.exponentialRampToValueAtTime(.001,t+.07);n.connect(q);q.connect(h);h.connect(this.g);n.start(t,Math.random());n.stop(t+.1)},
 noise(x){if(this.nb&&this.nb.sampleRate===x.sampleRate)return this.nb;const b=x.createBuffer(1,x.sampleRate*3,x.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.6+(Math.random()*2-1)*.4;d[i]=l}return this.nb=b},
 bed(k){if(k===this.kind)return;this.stop(.5);this.kind=k;const x=this.ctx();if(!x||!k||k==='none')return;
  if(k==='taiko'){const P=[0,.42,.84,1.05,1.68],go=()=>{if(this.kind!=='taiko')return;P.forEach((a,i)=>this.taiko(i===0?.2:.12,a,1));this.tm=setTimeout(go,2520)};this.tm=setTimeout(go,300)}
  if(k==='taiko'||k==='wind'||k==='low'){const n=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain(),o=x.createOscillator(),m=x.createGain();n.buffer=this.noise(x);n.loop=true;f.type=k==='taiko'?'bandpass':'lowpass';f.frequency.value=k==='wind'?420:k==='low'?120:620;f.Q.value=.6;g.gain.value=0;g.gain.linearRampToValueAtTime(k==='wind'?.11:k==='low'?.34:.045,x.currentTime+1.2);o.frequency.value=.17;m.gain.value=k==='wind'?190:k==='low'?30:120;o.connect(m);m.connect(f.frequency);n.connect(f);f.connect(g);g.connect(this.g);n.start();o.start();this.nodes.push({n,o,g,x})}},
 stop(d=.4){clearTimeout(this.tm);this.kind='';for(const q of this.nodes)try{const t=q.x.currentTime;q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,d/3);q.n.stop(t+d*1.6);q.o.stop(t+d*1.6)}catch(e){}this.nodes=[]}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)snd.stop(.1);else if(R)snd.bed(R.L[R.i].bg||'none')});
const sfxOf=k=>{if(k==='taiko')snd.taiko(.5);else if(k==='taiko3'){snd.taiko(.7);snd.taiko(.8,.3);snd.taiko(1,.62);setTimeout(()=>se('hit'),640)}else se(k,.8)};

// ---------- ページの上の動き（光・火の粉・紙きれ・稲妻） ----------
const SPR=new Map(),spr=col=>{if(!SPR.has(col)){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),q=g.createRadialGradient(48,48,0,48,48,48);q.addColorStop(0,col);q.addColorStop(.35,col+'88');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(0,0,96,96);SPR.set(col,c)}return SPR.get(col)};
const rr=(a,b)=>a+Math.random()*(b-a),dot=(g,col,x,y,r,a)=>{g.globalAlpha=clampN(a,0,1);g.drawImage(spr(col),x-r,y-r,r*2,r*2)},parts=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const quad=(g,x,y,s,a,sq,col,al)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(1,sq);g.globalAlpha=al;g.fillStyle=col;g.fillRect(-s/2,-s*.7,s,s*1.4);g.restore()};
const FX={
 lamp:P=>(g,m,t)=>{g.globalCompositeOperation='lighter';P.forEach(([x,y],i)=>{const [a,b]=m(x,y);dot(g,'#ffb04a',a,b,m.s*.12,.30+.12*Math.sin(t*1.5+i*1.7)+.05*Math.sin(t*7+i*3))})},
 glow:P=>(g,m,t)=>{g.globalCompositeOperation='lighter';P.forEach(([x,y,r,c],i)=>{const [a,b]=m(x,y);dot(g,c,a,b,m.s*r*(1+.05*Math.sin(t*1.7+i)),.36+.18*Math.sin(t*2.1+i))})},
 ember:()=>{const L=parts(26,()=>[rr(0,1),rr(0,1),rr(.004,.011),rr(.02,.055),rr(0,6)]);return(g,m,t)=>{g.globalCompositeOperation='lighter';for(const [x,y,r,v,p]of L){const Y=1-((1-y)+t*v)%1,[a,b]=m(x+Math.sin(t*.7+p)*.025,Y);dot(g,'#ffc46a',a,b,m.s*r,.75*Math.sin(Y*3.14))}}},
 dust:()=>{const L=parts(24,()=>[rr(0,1),rr(0,1),rr(.004,.013),rr(-.012,.012),rr(-.02,-.004),rr(0,6)]);return(g,m,t)=>{g.globalCompositeOperation='lighter';for(const [x,y,r,u,v,p]of L){const [a,b]=m((x+t*u+2)%1,(y+t*v+20)%1);dot(g,'#fff2d8',a,b,m.s*r,.30+.25*Math.sin(t*1.1+p))}}},
 spark:()=>{const L=parts(12,i=>[rr(.05,.95),rr(.05,.95),rr(.012,.03),i*.37]);return(g,m,t)=>{g.globalCompositeOperation='lighter';g.fillStyle='#fff8dc';for(const [x,y,r,p]of L){const k=Math.max(0,Math.sin(t*2.2+p*6)),[a,b]=m(x,y),q=m.s*r*k;g.globalAlpha=k;g.beginPath();g.moveTo(a,b-q*1.7);g.quadraticCurveTo(a,b,a+q,b);g.quadraticCurveTo(a,b,a,b+q*1.7);g.quadraticCurveTo(a,b,a-q,b);g.quadraticCurveTo(a,b,a,b-q*1.7);g.fill()}}},
 star:()=>{const L=parts(34,()=>[rr(0,1),rr(0,.45),rr(.003,.008),rr(0,6)]);return(g,m,t)=>{g.globalCompositeOperation='lighter';for(const [x,y,r,p]of L){const [a,b]=m(x,y);dot(g,'#dbe8ff',a,b,m.s*r,.45+.45*Math.sin(t*1.6+p))}}},
 paper:()=>{const L=parts(13,()=>[rr(0,1),rr(0,1),rr(.012,.03),rr(.03,.08),rr(-2,2),rr(0,6)]);return(g,m,t)=>{g.globalCompositeOperation='source-over';for(const [x,y,s,v,w,p]of L){const Y=(y+t*v)%1.1-.05,[a,b]=m(x+Math.sin(t*.8+p)*.05,Y);quad(g,a,b,m.s*s,p+t*w*.5,.25+.75*Math.abs(Math.cos(t*w+p)),'#f3efff',.85)}}},
 flake:()=>{const L=parts(13,()=>[rr(0,1),rr(0,1),rr(.008,.02),rr(.03,.07),rr(-2,2),rr(0,6)]);return(g,m,t)=>{g.globalCompositeOperation='source-over';for(const [x,y,s,v,w,p]of L){const X=1.1-(x+t*v)%1.2,[a,b]=m(X,(y+t*v*.35)%1);quad(g,a,b,m.s*s,p+t*w*.4,.3+.7*Math.abs(Math.cos(t*w+p)),'#c79bff',.8)}}},
 whirl:([cx,cy])=>{const L=parts(30,i=>[rr(0,6.28),.16+i*.021,rr(.018,.045),rr(0,6)]);return(g,m,t)=>{g.globalCompositeOperation='source-over';for(const [a0,r,s,p]of L){const a=a0-t*.42/(.4+r*2.2),[x,y]=m(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.62);quad(g,x,y,m.s*s*(.55+r),a+p,.3+.7*Math.abs(Math.cos(t*.7+p)),'#e9e2ff',.18+r*.75)}}},
 swirl:([cx,cy])=>{const L=parts(9,i=>[rr(0,6.28),rr(.25,.6),rr(.9,1.6),rr(.5,1.1),i%2]);return(g,m,t)=>{g.globalCompositeOperation='lighter';g.lineCap='round';for(const [a0,r,v,l,k]of L)for(let j=0;j<9;j++){const a=a0+t*v+j*l/9,b=a+l/9*1.05,[x,y]=m(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.36),[u,w]=m(cx+Math.cos(b)*r,cy+Math.sin(b)*r*.36);g.globalAlpha=.42*Math.sin((j+.5)/9*3.14);g.strokeStyle=k?'#7fd8ff':'#ffffff';g.lineWidth=m.s*.012*Math.sin((j+.5)/9*3.14);g.beginPath();g.moveTo(x,y);g.lineTo(u,w);g.stroke()}}},
 fw:P=>{const S=parts(3,i=>({t0:.3+i*.9,p:P[i%P.length],c:['#ffd98a','#ff9ad8','#9fd8ff'][i],a:parts(44,j=>[j/44*6.28+rr(-.05,.05),rr(.7,1)])}));return(g,m,t)=>{g.globalCompositeOperation='lighter';for(const s of S){const k=((t-s.t0)%3.6)/1.7;if(k<0||k>1)continue;const e=1-(1-k)**3,[x,y]=m(...s.p);for(const [a,v]of s.a){const r=m.s*.20*e*v;dot(g,s.c,x+Math.cos(a)*r,y+Math.sin(a)*r+m.s*.05*k*k,m.s*.013*(1-k*.5),(1-k)*1.1)}if(k<.12)dot(g,'#ffffff',x,y,m.s*.12,1-k/.12)}}},
 bolt:(P,col)=>{let next=.35,pts=null,t1=0;const jag=(a,b,n)=>{let L=[a,b],d=Math.hypot(b[0]-a[0],b[1]-a[1])*.16;for(let i=0;i<n;i++){const Q=[L[0]];for(let j=1;j<L.length;j++){const [x,y]=L[j-1],[u,v]=L[j],nx=-(v-y),ny=u-x,q=Math.hypot(nx,ny)||1,k=rr(-d,d);Q.push([(x+u)/2+nx/q*k,(y+v)/2+ny/q*k],L[j])}L=Q;d*=.52}return L};
  return(g,m,t)=>{if(t>next){pts=[jag(P[0],P[1],5),jag(P[0],P[1],5)];t1=t;next=t+rr(1.1,2.3)}const k=(t-t1)/.26;if(!pts||k>1)return;g.globalCompositeOperation='lighter';g.lineJoin='round';pts.forEach((L,i)=>{for(const [w,c,a]of[[.030,col,.28],[.012,col,.7],[.0045,'#ffffff',1]]){g.globalAlpha=a*(1-k)*(i?.5:1);g.strokeStyle=c;g.lineWidth=m.s*w*(i?.6:1);g.beginPath();L.forEach((p,j)=>{const q=m(...p);j?g.lineTo(...q):g.moveTo(...q)});g.stroke()}})}}};
function playFx(cv,list,B){if(calmFX||!list||!list.length)return()=>{};const g=cv.getContext('2d'),w=cv.width=Math.round(cv.clientWidth),h=cv.height=Math.round(cv.clientHeight),m=(x,y)=>[B.x+x*B.W,B.y+y*B.H];m.s=B.W;const F=list.map(([k,...a])=>FX[k](...a)),t0=performance.now();let on=1,last=0;const f=n=>{if(!on)return;requestAnimationFrame(f);if(n-last<30||document.hidden)return;last=n;g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);for(const q of F){g.save();q(g,m,(n-t0)/1000);g.restore()}};requestAnimationFrame(f);return()=>{on=0}}

// ---------- 吹き出し ----------
const stageBox=()=>{const h=innerHeight,w=Math.min(innerWidth,Math.round(h*.68));return{w,h}};
const NS='http://www.w3.org/2000/svg',sd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77);
// 吹き出しの形。w,h＝字の入る大きさ、tx,ty＝口の方向（中心から）
function shape(k,w,h,fs,tx,ty){const P=[],shout=k==='s',n=shout?22:72,e=shout?2.3:2.7,a=w/2,b=h/2,tl=tx!=null&&k!=='t'&&k!=='m',ang=tl?Math.atan2(ty/b,tx/a):9,hw=shout?.16:clampN(fs*.62/Math.min(a,b),.10,.24);
 const at=q=>{const c=Math.cos(q),s=Math.sin(q),r=(Math.abs(c)**e+Math.abs(s)**e)**(-1/e);return[c*r*a,s*r*b]};let tip=null;
 if(tl){const [x,y]=at(ang),d=Math.hypot(tx,ty),d0=Math.hypot(x,y),l=Math.min(Math.max(0,d-d0)*.82,fs*(shout?3.4:2.8));tip=[tx/d*(d0+l),ty/d*(d0+l)]}
 let done=0;for(let i=0;i<n;i++){const q=-Math.PI+i/n*Math.PI*2;let df=Math.abs(q-ang);if(df>Math.PI)df=Math.PI*2-df;if(tl&&df<hw){if(!done){done=1;P.push(at(ang-hw),tip,at(ang+hw))}continue}let [x,y]=at(q);if(shout){const o=i%2?1+.10+sd()*.13:.97;x*=o;y*=o}P.push([x,y])}
 if(tl&&!done)P.push(at(ang-hw),tip,at(ang+hw));
 let d='M'+P.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z',x='';
 if(k==='t'&&tx!=null){const g=Math.atan2(ty,tx),[u,v]=at(Math.atan2(ty/b,tx/a));x=[[.7,.36],[1.6,.24],[2.3,.15]].map(([o,r])=>`<circle cx="${(u+Math.cos(g)*fs*o).toFixed(1)}" cy="${(v+Math.sin(g)*fs*o).toFixed(1)}" r="${(fs*r).toFixed(1)}"/>`).join('')}
 return`<path d="${d}"/>${x}`}
function mkSay(b,B,st,host){const k=b.k||'b',e=H('div','sy '+k),t=H('span','tx');t.textContent=b.t;const fs=clampN(B.W*.0475,15.5,27)*(b.s||1)*({s:1.2,n:1.06,m:.9,q:1.16,v:2.5,c:1}[k]||1);e.style.fontSize=(k==='c'?B.W*.27:fs)+'px';e.append(t);host.append(e);
 if(k==='v')t.innerHTML=[...b.t].map((c,i)=>`<i style="animation-delay:${i*.26}s">${c}</i>`).join('');
 const tw=t.offsetWidth,th=t.offsetHeight,sq=k==='n'||k==='q'||k==='v'||k==='c',f=fs,w=sq?tw+f*.9:Math.max(tw*1.20+f*.95,f*2.7),h=sq?th+f*1.0:th*1.13+f*1.35,mg=k==='c'?0:7,top=k==='c'?0:Math.max(52,(parseFloat(getComputedStyle($('#safe')).paddingTop)||0)+48),bot=(parseFloat(getComputedStyle($('#safe')).paddingBottom)||0)+12;
 const x=clampN(B.x+b.x*B.W,w/2+mg,st.w-w/2-mg),y=clampN(B.y+b.y*B.H,Math.min(top,st.h*.1+40)+h/2,st.h-bot-h/2);e.style.left=x+'px';e.style.top=y+'px';
 if(!sq){const tx=b.to?B.x+b.to[0]*B.W-x:null,ty=b.to?B.y+b.to[1]*B.H-y:null,s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',`${-w} ${-h} ${w*2} ${h*2}`);s.style.cssText=`width:${w*2}px;height:${h*2}px;left:${-w}px;top:${-h}px`;s.innerHTML=shape(k,w,h,f,tx,ty);e.prepend(s);if(tx!=null)e.style.transformOrigin=`${clampN(tx,-w/2,w/2)}px ${clampN(ty,-h/2,h/2)}px`}else if(k==='n'){e.style.setProperty('--w',w+'px');e.style.setProperty('--h',h+'px')}
 return e}

// ---------- 1ページ ----------
function mkPage(ep,pg,o={}){const st=stageBox(),e=H('div','pg'),im=H('div','im'),cv=H('canvas','fx'),bb=H('div','bb'),s=Math.max(st.w/1080,st.h/1920),fy=pg.fy??.42,B={W:1080*s,H:1920*s};B.x=(st.w-B.W)/2;B.y=(st.h-B.H)*fy;im.style.cssText=`left:${B.x}px;top:${B.y}px;width:${B.W}px;height:${B.H}px`;e.append(im,cv,bb);
 const P={e,B,st,pg,n:0,stopFx:()=>{},on:0};P.ready=pic(ep.k,pg.n).then(i=>{if(!i){e.classList.add('no');return}const q=i.cloneNode();q.alt='';im.append(q);P.img=q;if(P.on)P.move()});
 P.move=()=>{if(!P.img||P.mv||calmFX)return;const [a,b,x,y]=pg.mv||[1.06,1,.5,.5];P.img.style.transformOrigin=`${x*100}% ${y*100}%`;P.mv=P.img.animate([{transform:`scale(${a})`},{transform:`scale(${b})`}],{duration:o.quick?2600:8500,easing:'cubic-bezier(.2,.6,.3,1)',fill:'both'})};
 P.start=()=>{if(P.on)return;P.on=1;P.move();P.stopFx=playFx(cv,pg.fx,B)};P.stop=()=>{P.on=0;P.stopFx()};
 P.say=q=>{const b=pg.say[P.n++];if(b.rep)bb.replaceChildren();const x=mkSay(b,B,st,bb);if(!q){x.classList.add('in');if(b.se)sfxOf(b.se);if(b.hush)snd.stop(.25);if(b.k==='s'&&!b.se)se('pick',.7)}return b};P.full=()=>{while(P.n<pg.say.length)P.say(1)};return P}

// ---------- 漫画を読む ----------
// もどり値：'end' 最後まで読んだ／'skip' 飛ばした／'quit' やめた
let R=null;
function read(ep,LL,o={}){return new Promise(res=>{root.className='on rd';root.innerHTML='';const st=H('div','st'),{w}=stageBox();st.style.width=w+'px';const bar=H('header','rb',`<button class="x" aria-label="ストーリーへもどる">${XI}</button><span></span><button class="sk">${o.skip||'スキップ'}</button>`),hint=H('p','ht','タップで進む');root.append(st,bar,hint);
 const r=R={ep,L:LL,i:-1,P:new Map(),busy:0,at:0},done=v=>{if(R!==r)return;R=null;clearTimeout(r.tm);snd.stop(.6);r.P.forEach(p=>p.stop());res(v)};
 const page=i=>{if(i<0||i>=LL.length)return null;if(!r.P.has(i))r.P.set(i,mkPage(ep,LL[i]));return r.P.get(i)};
 const count=()=>{bar.querySelector('span').textContent=`${r.i+1} / ${LL.length}`};
 const auto=()=>{const p=page(r.i),b=p.pg.say[p.n];clearTimeout(r.tm);if(b)r.tm=setTimeout(()=>{if(R===r&&!drag)speak()},b.d??(p.n?900:520))};
 const speak=()=>{const p=page(r.i);clearTimeout(r.tm);if(p.n>=p.pg.say.length)return false;const b=p.say();r.at=performance.now();if(b.k==='c')r.tm=setTimeout(()=>speak(),1300);else if(p.pg.say[p.n]&&(b.k==='m'||p.pg.say[p.n].d!=null&&p.pg.say[p.n].auto))auto();return true};
 const enter=(i,q)=>{const old=r.P.get(r.i),p=page(i);if(old&&old!==p)old.stop();r.i=i;count();if(o.mark)o.mark(i);p.start();if(!q&&p.pg.in)sfxOf(p.pg.in);snd.bed(p.pg.bg||'none');if(p.pg.hush)snd.stop(.2);for(const [k,x]of r.P)if(Math.abs(k-i)>1){x.stop();x.e.remove();r.P.delete(k)}page(i+1);r.at=performance.now();if(!q)auto();hint.classList.toggle('on',i===0&&!o.quiet)};
 const E='cubic-bezier(.22,.7,.2,1)',an=(e,k,d,ez=E)=>e.animate(k,{duration:calmFX?1:d,easing:ez,fill:'both'}).finished.catch(()=>{});
 const go=async(i,from=null)=>{if(r.busy)return;const p=page(i),old=r.P.get(r.i);if(!p)return;r.busy=1;clearTimeout(r.tm);const fw=i>r.i;await Promise.race([p.ready,nap(2500)]);if(R!==r)return;if(!fw)p.full();st.append(p.e);p.e.style.zIndex=2;if(old)old.e.style.zIndex=1;const tr=from!=null?'slide':fw?p.pg.tr||'slide':'slide',s=fw?-1:1;let A=[];hint.classList.remove('on');
  if(!old||calmFX)A=[an(p.e,[{opacity:0},{opacity:1}],420,'linear')];
  else if(tr==='slide'){se('flip',.5);const x=from||0;A=[an(p.e,[{transform:`translateX(${s*w+x}px)`},{transform:'none'}],from!=null?260:380),an(old.e,[{transform:`translateX(${x}px)`,filter:'brightness(1)'},{transform:`translateX(${-s*w*.32}px)`,filter:'brightness(.45)'}],from!=null?260:380)]}
  else if(tr==='fade')A=[an(p.e,[{opacity:0},{opacity:1}],760,'ease-in-out')];
  else if(tr==='drop'){se('dash',.6);A=[an(p.e,[{transform:'translateY(-100%)'},{transform:'none'}],300,'cubic-bezier(.5,0,.8,.5)')]}
  else if(tr==='slit')A=[an(p.e,[{clipPath:'polygon(56% 0,57% 0,45% 100%,44% 100%)'},{clipPath:'polygon(50% 0,64% 0,52% 100%,38% 100%)',offset:.3},{clipPath:'polygon(-30% 0,150% 0,130% 100%,-50% 100%)'}],620,'ease-in')];
  else if(tr==='wipe'){const g='linear-gradient(to top,#000 34%,#0000 66%)';Object.assign(p.e.style,{webkitMaskImage:g,maskImage:g,webkitMaskSize:'100% 300%',maskSize:'100% 300%',webkitMaskRepeat:'no-repeat',maskRepeat:'no-repeat'});A=[an(p.e,[{webkitMaskPosition:'0 0',maskPosition:'0 0'},{webkitMaskPosition:'0 100%',maskPosition:'0 100%'}],1700,'linear').then(()=>{p.e.style.webkitMaskImage=p.e.style.maskImage='none'})]}
  if(fw)enter(i);await Promise.all(A);if(R!==r)return;if(!fw)enter(i,1);if(old){for(const x of old.e.getAnimations())x.cancel();old.e.remove()}for(const x of p.e.getAnimations())x.cancel();r.busy=0};
 const next=()=>{if(r.busy)return;const p=page(r.i),t=performance.now()-r.at;if(p.n<p.pg.say.length){if(t>140)speak();return}if(p.pg.rest&&t<p.pg.rest||t<220)return;if(r.i<LL.length-1)go(r.i+1);else done('end')};
 // 指：タップで次、右へ引くと次のページ、左へ引くと前のページ（漫画の本と同じ向き）
 let drag=null;st.addEventListener('pointerdown',e=>{if(drag||r.busy)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,t:performance.now()};try{st.setPointerCapture(e.pointerId)}catch(_){}});
 st.addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;d.dx=e.clientX-d.x;if(!d.on&&Math.abs(d.dx)>12&&Math.abs(d.dx)>Math.abs(e.clientY-d.y))d.on=1;if(!d.on)return;const n=d.dx>0?page(r.i+1):page(r.i-1),c=page(r.i);if(d.nb&&d.nb!==n){d.nb.e.remove()}d.nb=n;if(n){if(!n.e.isConnected){if(d.dx<0)n.full();n.e.style.zIndex=2;st.append(n.e)}n.e.style.transform=`translateX(${d.dx+(d.dx>0?-w:w)}px)`}c.e.style.transform=`translateX(${d.dx*(n?1:.25)}px)`});
 const up=e=>{const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;const c=page(r.i);if(d.on){const v=d.dx/(performance.now()-d.t),n=d.nb,ok=n&&e.type!=='pointercancel'&&(Math.abs(d.dx)>w*.24||Math.abs(v)>.45);c.e.style.transform='';if(n)n.e.style.transform='';if(ok)go(r.i+(d.dx>0?1:-1),d.dx);else{if(n)n.e.remove();c.e.animate([{transform:`translateX(${d.dx*(n?1:.25)}px)`},{transform:'none'}],{duration:180,easing:'ease-out'});if(!n&&d.dx>w*.24&&r.i===LL.length-1&&c.n>=c.pg.say.length)done('end');else auto()}return}if(e.type!=='pointercancel')next()};
 st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);r.next=next;
 bar.querySelector('.x').onclick=()=>done('quit');bar.querySelector('.sk').onclick=()=>done('skip');
 root.tabIndex=-1;root.focus({preventScroll:true});go(clampN(o.from||0,0,LL.length-1))})}
addEventListener('keydown',e=>{if(!R)return;if(e.key==='Escape')root.querySelector('.rb .x').click();else if([' ','Enter','ArrowLeft'].includes(e.key)&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();R.next()}});

// ---------- 対戦の途中のコマ ----------
const kEl=$('#koma');
async function koma(ep,d){const st=stageBox(),P=mkPage(ep,d,{quick:1}),k=H('div','km'+(d.band?' bd':''));await Promise.race([P.ready,nap(1200)]);if(!P.img)return;if(d.hush)try{SE.duck(0,.12)}catch(e){}
 kEl.innerHTML='';kEl.append(k);k.style.width=st.w+'px';if(d.band){const hh=Math.round(st.h*d.band),top=Math.round(st.h*.24);k.style.top=top+'px';k.style.height=hh+'px';P.e.style.height=st.h+'px';P.e.style.top=-Math.round(P.B.y+P.B.H*.40-hh/2)+'px';P.B.y+=0}k.append(P.e);kEl.className='on'+(d.band?' band':'');let skip=0,wake=()=>{};const sk=()=>{skip=1;wake()};kEl.onpointerdown=sk;
 const hold=ms=>skip?0:Promise.race([nap(ms),new Promise(r=>wake=r)]),q={duration:calmFX?1:d.band?210:260,easing:'cubic-bezier(.3,.6,.2,1)',fill:'both'};P.start();if(d.in)sfxOf(d.in);else se('dash',.7);
 await k.animate(d.band?[{transform:'translateX(100%)'},{transform:'none'}]:[{clipPath:'polygon(62% 0,64% 0,38% 100%,36% 100%)'},{clipPath:'polygon(-30% 0,150% 0,130% 100%,-50% 100%)'}],q).finished.catch(()=>{});
 let t=0;for(const b of d.say){const w=b.d??90;t+=w;await hold(w);P.say()}skip=0;await hold(Math.max(500,d.ms-t));if(d.hush)try{SE.duck(1,.7)}catch(e){}
 await k.animate(d.band?[{transform:'none'},{transform:'translateX(-100%)'}]:[{opacity:1},{opacity:0}],{...q,duration:calmFX?1:220}).finished.catch(()=>{});P.stop();kEl.className='';kEl.innerHTML='';kEl.onpointerdown=null}

// ---------- 案内（ゼウスの言葉と、指の動き） ----------
const gEl=$('#gd');gEl.innerHTML='<div class="bx"><img alt=""><p></p><i></i></div><svg class="ln"><path/></svg><div class="fg"></div><div class="sd"></div>';const gb=gEl.querySelector('.bx'),fg=gEl.querySelector('.fg'),ln=gEl.querySelector('.ln path');
const NM={zeus:'ゼウス',saku:'朔',yuma:'悠真'};let say0=0,step=null,raf=0;
function talk(who,t,ms){clearTimeout(say0);const i=gb.querySelector('img');i.src=`art/st/${who}.webp`;i.alt=NM[who.split('-')[0]];gb.className='bx on '+who;gb.querySelector('p').innerHTML=t;gb.querySelector('i').hidden=true;if(!calmFX)gb.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'});if(ms)say0=setTimeout(hush,ms)}
const hush=()=>{clearTimeout(say0);gb.classList.remove('on')};
const pos=q=>q&&q.c?scr(q.c.g.position):null,hc=k=>W.p.hand.find(x=>x.key===k),btn=s=>{const r=$(s).getBoundingClientRect();return r.width?[r.left+r.width/2,r.top+r.height/2]:null};
const path=s=>{try{if(s.w==='mana'){const h=hc(s.key);return h&&[[h.hx-10,h.hy-20],ui.manaAt(p)]}if(s.w==='use'){const h=hc(s.key);return h&&[[h.hx-10,h.hy-20],[view.w/2,lay.strip-90]]}if(s.w==='atk'){const a=pos(U_(s.u())),v=s.v&&s.v(),b=v?pos(U_(v)):W.c.shr.length?scr(W.c.shr[W.c.shr.length-1].g.position):null;return a&&b&&[a,b]}if(s.w==='end')return[btn('#turn')];if(s.w==='asc')return[btn('#asc')];if(s.w==='btn'){const e=document.querySelector(s.sel);if(!e)return null;const r=e.getBoundingClientRect();return[[r.left+r.width/2,r.top+r.height/2]]}if(s.pt){const q=s.pt();return q&&[q]}}catch(e){}return null};
const busyHand=()=>/drag|peek/.test(document.body.className);
function finger(t){raf=requestAnimationFrame(finger);const s=step,P=s&&!s.did&&!busyHand()?path(s):null;if(!P||!P[0]){fg.style.opacity=0;ln.setAttribute('d','');return}
 if(P.length<2){fg.className='fg tp';fg.style.opacity=1;fg.style.transform=`translate(${P[0][0]}px,${P[0][1]}px)`;ln.setAttribute('d','');return}
 const k=(t-s.t0)%2100/2100,[a,b]=P,e=clampN((k-.14)/.5,0,1),q=e*e*(3-2*e),mx=(a[0]+b[0])/2+(b[1]-a[1])*.10,my=(a[1]+b[1])/2,x=(1-q)**2*a[0]+2*q*(1-q)*mx+q*q*b[0],y=(1-q)**2*a[1]+2*q*(1-q)*my+q*q*b[1];fg.className='fg';fg.style.opacity=k<.1?k*10:k>.82?Math.max(0,(1-k)/.18-.2):1;fg.style.transform=`translate(${x}px,${y}px) scale(${k<.14?1.35-k*2.5:1})`;ln.setAttribute('d',`M${a[0]} ${a[1]}Q${mx} ${my} ${b[0]} ${b[1]}`)}
let gen=0;
const idle=()=>p&&turn===p&&!busy&&!vw.hold.n&&!ending&&!kEl.className&&!document.body.classList.contains('locked');
async function until(f,g){while(g===gen&&!f())await nap(70);return g===gen}
const match=(s,k,a,b)=>s&&!s.did&&(s.w==='mana'?k==='mana'&&a===s.key:s.w==='use'?k==='use'&&a===s.key:s.w==='atk'?k==='atk'&&a===s.u()&&(b||null)===(s.v?s.v():null):k===s.w);
async function lead(S){const g=gen;GX.gate=(k,a,b)=>{if(match(step,k,a,b)){step.did=1;hush();return true}if(step&&!step.did&&step.w){ui.say('光っている所をさわってね',1500);gb.animate([{filter:'brightness(1)'},{filter:'brightness(1.6)'},{filter:'brightness(1)'}],{duration:420})}return false};
 GX.see=(k,a)=>{const s=step;if(!s||s.did)return false;if(k==='card')return(s.w==='use'||s.w==='mana')&&a===s.key;if(k==='atk')return s.w==='atk'&&a===s.u();return k===s.w};cancelAnimationFrame(raf);raf=requestAnimationFrame(finger);
 for(const s of S){if(!await until(s.on||idle,g))return;if(s.wait)await nap(s.wait);if(g!==gen)return;step=s;s.did=0;s.t0=performance.now();ui.say('');ui.refresh();talk(s.who||'zeus',s.t);
  if(!s.w){const i=gb.querySelector('i');i.hidden=false;gEl.classList.add('tap');await nap(260);await new Promise(r=>{const f=e=>{if(e){const m=$('#menu').getBoundingClientRect();if(e.clientX>m.left&&e.clientY<m.bottom){se('press');ui.menu();return}}gEl.removeEventListener('pointerdown',f);r()};gEl.addEventListener('pointerdown',f);const q=setInterval(()=>{if(g!==gen){clearInterval(q);f()}else if(step!==s)clearInterval(q)},200)});if(g!==gen)return;gEl.classList.remove('tap');se('press',.6);s.did=1;hush();step=null;continue}
  if(s.w==='btn'){if(!await until(()=>!document.querySelector(s.sel),g))return;hush();step=null;continue}
  if(!await until(()=>s.did,g))return;ui.refresh();if(s.w==='end')await until(()=>turn!==p||ending,g);else{await nap(120);if(!await until(()=>ending||idle(),g))return}step=null}
 step=null;/* 案内が終わっても決着していなければ、あとは自由に戦える */if(!ending){GX.gate=GX.see=null;ui.refresh()}}
function stopGuide(){gen++;step=null;hush();cancelAnimationFrame(raf);fg.style.opacity=0;ln.setAttribute('d','');gEl.classList.remove('tap');gEl.querySelector('.sd').textContent='';for(const k of['gate','see','onFin','onPlay','onDone','onFree','onEvo','onAwk','onShr'])GX[k]=null;BT=null}

// ---------- 対戦 ----------
// 名なしの影：絵は story2/ep1/ep1-card.webp をカードの枠に入れた物
if(!GOD_CARDS[90]){const s={rank:'N',name:'名なしの影',atk:2,hp:5,skill:'',fx:{},text:'名前も顔もない影。'};GOD_CARDS[90]={key:'kage',name:'名なしの影',type:'神秘',stages:[s,s,s]};names[90]='名なしの影';titles[90]='';const f=cardImg;cardImg=(id,st)=>f(id,id===90?0:st)}
let BT=null;const me=()=>heroOf(p),foe=()=>heroOf(c),mine=id=>()=>p.units.find(u=>u.id===id&&u.hp>0);
// 決まった盤面を作る：t 番の数, mp 神力, g 進化ゲージ, hp 主神の体力, h 手札, d 山札（右から引く）, s 神殿（左から割れる）
function board(a,b){const f1=(f,o)=>{f.stage=0;f.turns=o.t;f.max=f.mp=o.mp;f.gauge=o.g||0;f.hand=[...o.h];f.deck=[...o.d];f.grave=[];f.shrines=[...o.s];f.shrineBroken=false;f.finalShown=false;f.charged=false;f.skillUsed=false;f.spells=0;f.firstMpBonus=false;f.mpBonusOn=false;const h=mk(f,f.id);h.bornTurn=-5;if(o.hp)h.hp=h.max=o.hp;f.units=[h]};f1(p,a);f1(c,b);round=1;turn=p;sel=-1;attacker=-1;skillMode=null}
const hitBy=async(u,v)=>{if(u&&!ending){await strike(c,u,p,v||null);render()}};
const F3=['sun','rain','draw'],DP=['sky-4','zs-s1','sky-8','sun','rain','sky-1','draw'],DC=['mystic-4','mystic-8','mystic-3','mystic-7','mystic-4'];
const B_={
ep1:{me:2,foe:90,quiet:1,
 setup:()=>board({t:2,mp:2,h:['sun','sky-7','zs-3'],d:DP,s:F3},{t:1,mp:1,h:['mystic-4','mystic-8'],d:DC,s:['mystic-7']}),
 turn:()=>hitBy(foe(),mine('sky-7')()),
 hook(K){let a=0,b=0;GX.onDone=async(f,k)=>{if(f===p&&k==='sky-7'&&!a){a=1;await K('out')}};GX.onShr=async f=>{if(f===c&&!b){b=1;await K('voice')}};GX.onFin=async f=>{if(f===p)await K('fin')}},
 steps:[
  {wait:700,t:'悠真、札を動かして！　<b>ぼくの言うとおり</b>にね'},
  {w:'mana',key:'sun',t:'まずは<b>神力</b>！　いらない札を引いて、ここに置いて'},
  {w:'use',key:'sky-7',t:'神力が3になった！　札を<b>上に引き出して</b>、呼んでみて！'},
  {w:'end',t:'出たばかりの子は、次の番まで待っててね。<b>ターン終了</b>！'},
  {wait:350,t:'いたた……でも、まだ立ってる！　ぶつかると、<b>相手の体力も減る</b>んだ',pt:()=>pos(U_(foe()))},
  {w:'atk',u:mine('sky-7'),t:'主神を守っているのが<b>神殿</b>。霙神から指を引いて、割っちゃおう！'},
  {who:'yuma',wait:300,t:'……いまの声'},
  {who:'zeus-sad',t:'…………'},
  {w:'atk',u:me,v:foe,t:'守りがなくなった！　<b>ライガ</b>で、影に<b>とどめ</b>だ！'}]},
ep2:{me:2,foe:3,quiet:1,
 setup:()=>board({t:2,mp:3,g:1,h:['zs-4','sky-2'],d:DP,s:['sky-6','draw','rain']},{t:2,mp:3,hp:6,h:['water-3','water-4','water-5'],d:['water-3','water-4','water-3'],s:['g4','g4']}),
 turn:()=>hitBy(foe(),null),
 hook(K){let a=0;GX.onShr=async f=>{if(f===p&&!a){a=1;await K('shr')}};GX.onFree=async f=>{if(f===p)await K('free')};GX.onEvo=async f=>{if(f===p)await K('evo')}},
 steps:[
  {wait:700,t:'まん中の札が<b>神殿</b>。ぜんぶ割られると、<b>ライガがねらわれる</b>よ',pt:()=>scr(W.p.shr[1].g.position)},
  {w:'atk',u:me,t:'先手必勝！　<b>ライガ</b>で、先輩の神殿を割ろう'},
  {w:'end',t:'手札は、まだ神力が足りないね。<b>ターン終了</b>！'},
  {on:()=>!!document.querySelector('#sheet.on .bt button.on'),wait:350,w:'btn',sel:'#sheet.on .bt button.on',t:'割れた神殿の札は、<b>神力なしで使える</b>んだ！'},
  {wait:350,t:'攻撃を当てたり、神殿が割れたりして、<b>進化ゲージが3つ</b>たまった！',pt:()=>pos(U_(me()))},
  {w:'asc',t:'ゲージ3つと神力3で、ライガが変わる。<b>進化</b>を押して！'},
  {w:'atk',u:me,t:'すごい、攻撃力が<b>4</b>になった！　最後の神殿を割ろう'},
  {w:'atk',u:mine('sky-6'),v:foe,t:'いまなら届く！　<b>嵐呼の雷獣</b>で、とどめだ！'}]},
ep3:{me:2,foe:10,free:1,setup:()=>{},
 hook(K){let a=0,w=0;const B=BT;GX.onPlay=async f=>{if(f===p&&!a){a=1;await K('see')}};GX.onAwk=async f=>{if(f!==c)return false;B.aw=c.turns;await K('awk');return true}},
 begin(){talk('zeus','勝たなくていい。……<b>立ってて</b>、悠真',4200);stand()},
 // 朔の番の前に：3ターン目に進化、5ターン目に覚醒できるようにそろえる
 pre(){const n=(c.turns||0)+1,B=BT;c.max=Math.max(c.max,Math.min(n,8));if(n>=3&&c.stage===0)c.gauge=3;if((n>=5||B.force)&&c.stage===1){c.shrineBroken=true;c.max=Math.max(c.max,5)}
  if(c.stage<2&&n%2===0&&p.hand.length){const k=p.hand[(n*7)%p.hand.length];talk('saku',`……<b>${cardLabel(k)}</b>、まだ持ってるんだ`,3600)}else if(c.stage===2&&B.aw)talk('saku',p.shrines.length?'その神殿も、<b>白紙</b>にしてあげる':'もう、守る物もないね',3400)},
 post(){stand()}}};
const stand=()=>{gEl.querySelector('.sd').innerHTML=`立っている<b>${round}</b>ターン`};
// 決まった動きの対戦では、相手は自分で考えず、台本どおりに動く
const sc=f=>f===c&&BT&&BT.B.turn;
{const a=aiPlay;aiPlay=async function(f,post){if(sc(f))return;if(BT&&BT.k==='ep3'&&f===c&&!post&&!ending&&c.stage===2&&BT.aw!==c.turns&&BT.wt!==c.turns){BT.wt=c.turns;await white()}if(ending)return;return a.apply(this,arguments)}}
{const a=aiSkillPlan;aiSkillPlan=function(f){return sc(f)?null:a.apply(this,arguments)}}
// ライガの覚醒は、物語のもっと先で起きる。第1章の対戦では出さない
{const a=canAwaken;canAwaken=function(f){return BT&&f===p?false:a.apply(this,arguments)}}
{const a=chargeUI;chargeUI=async function(f){if(sc(f))return;return a.apply(this,arguments)}}
{const a=aiAttack;aiAttack=async function(f){const B=sc(f)&&BT;if(!B)return a.apply(this,arguments);if(B.did===c.turns)return;B.did=c.turns;await B.B.turn()}}
{const a=GX.breachOne;GX.breachOne=async function(f,k){if(BT&&BT.B.quiet&&f===c){f.hand.push(k);return}return a.apply(this,arguments)}}
{const a=enemyTurn;enemyTurn=async function(){const B=BT;if(B&&B.B.pre&&turn===p&&!busy&&!ending)B.B.pre();const r=await a.apply(this,arguments);if(B&&B===BT&&B.B.post&&!ending&&turn===p)B.B.post();return r}}
// 第3話：朔には勝てない。オボロの体力がなくなりそうになったら、闇をまとって全回復する
{const a=settle;settle=function(){if(BT&&BT.k==='ep3'&&c&&!ending){const h=heroOf(c);if(h&&h.hp<=0&&!c.shrines.length){h.hp=h.max;BT.force=1;latest+='　オボロが闇をまとって回復した';talk('saku','……<b>むだだよ</b>',2800)}}return a.apply(this,arguments)}}
// 覚醒のあと、朔の番のはじめに、神殿が1枚ずつ白紙になる。なくなったら、主神が3ダメージを受ける
async function white(){const H0=vw.hold;await vw.settled();H0.n++;try{if(p.shrines.length){const k=p.shrines.shift();p.shrineBroken=true;p.grave.push(k);latest='神殿が1枚、白紙になった';await vw.run(async()=>{ui.cut('白紙','#b066ff',1);se('gather');await nap(520);await vw.breakShrine(p);await vw.flush()})}else{const h=me();h.hp-=3;latest='白紙の闇が、主神に3ダメージ';if(h.hp<=0){h.hp=0;ending='敗北';lastReward=grantReward(false)}await vw.run(async()=>{ui.cut('白紙','#b066ff',1);se('gather');await nap(520);await vw.flush({kind:'myst'})})}}finally{H0.n--}render()}

const komaKeys=ep=>Object.values(ep.koma);
async function battle(ep,only){hide();const B=B_[ep.k];if(!only)keep(ep,{ph:'f'});for(const d of komaKeys(ep))pic(ep.k,d.n);pic(ep.k,ep.after[0].n);stopGuide();BT={k:ep.k,B};const K=n=>koma(ep,ep.koma[n]);
 const T={async end(won){const n=round;if(B.free||won){await nap(260);if(ep.k==='ep3'&&BT&&!BT.aw)await K('awk');L.fade(async()=>{L.quit();stopGuide();if(only)return finish(ep,n,1);await after(ep,n)})}else L.fade(async()=>{L.quit();stopGuide();menu(ep.k)})},
  quit(again){L.fade(async()=>{L.quit();stopGuide();again?battle(ep,only):menu(ep.k)})}};
 await L.fight(B.me,B.foe,{tale:T,setup(){B.setup();B.hook(K)},begin(){if(B.begin)B.begin();if(B.steps)lead(B.steps)}})}

// ---------- 流れ ----------
// 読みかけの場所は、まだ読み終えていない話だけ覚える（読み返しでは変えない）
const keep=(ep,o)=>{const s=sv();if(s.done[ep.k])return;s.at={k:ep.k,...o};persist()};
async function before(ep,from=0){hide();GX.pause=1;const r=await read(ep,ep.before,{from,skip:'対戦へ',mark:i=>keep(ep,{ph:'b',i})});if(r==='quit')return menu(ep.k);root.classList.add('out');GX.pause=0;battle(ep)}
async function after(ep,n,from=0){hide();GX.pause=1;keep(ep,{ph:'a',i:from,n});const r=await read(ep,ep.after,{from,quiet:1,skip:'スキップ',mark:i=>keep(ep,{ph:'a',i,n})});if(r==='quit')return menu(ep.k);finish(ep,n)}
const tierOf=n=>n>=8?3:n>=6?2:1;
function finish(ep,n,only){GX.pause=1;const s=sv(),i=EPS.indexOf(ep),first=!s.done[ep.k];let tk=0;if(!only){s.done[ep.k]=1;if(s.at&&s.at.k===ep.k)s.at=null}if(ep.k==='ep3'&&n){const t=tierOf(n);tk=Math.max(0,t-(s.tier||0));s.tier=Math.max(t,s.tier||0);s.best=Math.max(n,s.best||0)}else if(first&&!only)tk=1;if(tk)save.tickets=(save.tickets||0)+tk;persist();
 root.className='on dn '+ep.k;root.innerHTML='';const nx=EPS[i+1],bg=H('div','bg'),b=H('div','bd',`<small>${ep.no}</small><h2>${ep.t}</h2><p class="od">${only?'対戦おわり':'おわり'}</p>${ep.k==='ep3'&&n?`<p class="st3">${n}ターン、立っていた${n>=(s.best||0)&&n>1?'<em>最高記録</em>':`<em>最高 ${s.best}ターン</em>`}</p>`:''}${tk?`<p class="rw">${TICKET}パックチケット <b>+${tk}</b></p>`:''}${first&&!only?`<p class="it">ゼウスが <b>${ep.item}</b> を拾った</p>`:''}`),f=H('footer');pic(ep.k,(only?ep.koma:0)?ep.key:ep.after[ep.after.length-1].n).then(q=>{if(q){const c=q.cloneNode();c.alt='';bg.append(c)}});
 const add=(t,on,g)=>{const e=H('button',on?'on':'',t);e.onclick=()=>{se('press');g()};f.append(e)};if(only)add('もう一度戦う',1,()=>L.fade(async()=>battle(ep,1)));else if(nx)add(nx.no+'へ',1,()=>L.fade(async()=>before(nx)));else if(ep.k==='ep3')add('もう一度戦う',1,()=>L.fade(async()=>battle(ep,1)));add('ストーリーへ',0,()=>L.fade(async()=>menu(nx&&!only?nx.k:ep.k)));if(!nx&&!only)b.append(H('p','nt','第4話から先は、いま作っています'));root.append(bg,b,f)}

// 話えらび：絵を左右にすべらせて選ぶ
export function menu(k){GX.pause=1;const s=sv();let i=k?EPS.findIndex(e=>e.k===k):s.at?EPS.findIndex(e=>e.k===s.at.k):nextI();if(!canOpen(i))i=nextI();root.className='on mn';root.innerHTML=`<div class="bg"></div><header><button class="bk" aria-label="ホームへもどる">${BK}<span>ホーム</span></button></header><h2><small>${CH.t}</small>${CH.n}</h2><div class="cr"></div><p class="dt">${EPS.map(()=>'<i></i>').join('')}</p><p class="ld"></p><footer></footer>`;
 const cr=root.querySelector('.cr'),bg=root.querySelector('.bg');cr.append(H('span'));EPS.forEach((e,j)=>{const op=canOpen(j),a=H('button','ep'+(op?'':' lk')+(s.done[e.k]?' dn':''),`<span class="ph"></span><span class="ti"><small>${e.no}</small><b>${op?e.t:'？？？'}</b></span>${s.done[e.k]?'<em>読了</em>':''}${op?'':`<span class="lt">${EPS[j-1].no}を読むと開きます</span>`}`);a.setAttribute('aria-label',e.no+' '+(op?e.t:'まだ開いていません'));pic(e.k,e.key).then(q=>{if(q){const c=q.cloneNode();c.alt='';c.style.objectPosition=`50% ${e.fy*100}%`;a.querySelector('.ph').append(c)}});a.onclick=()=>{if(j!==i)to(j);else if(op)play(e)};cr.append(a)});cr.append(H('span'));
 const cards=[...cr.querySelectorAll('.ep')],to=(j,q)=>{const a=cards[j];cr.scrollTo({left:a.offsetLeft+a.offsetWidth/2-cr.clientWidth/2,behavior:q||calmFX?'auto':'smooth'})};
 const play=e=>{se('cast',.6);const a=s.at&&s.at.k===e.k?s.at:null;L.fade(async()=>{if(a&&a.ph==='a')after(e,a.n||1,a.i||0);else if(a&&a.ph==='f')battle(e);else before(e,a?a.i||0:0)})};
 const set=j=>{i=j;const e=EPS[j],op=canOpen(j),at=s.at&&s.at.k===e.k;cards.forEach((c,q)=>c.classList.toggle('on',q===j));root.querySelectorAll('.dt i').forEach((d,q)=>d.classList.toggle('on',q===j));root.querySelector('.ld').textContent=op?e.lead:'';const f=root.querySelector('footer');f.innerHTML='';const m=H('button','on',op?at?s.at.ph==='f'?'対戦からつづける':'つづきから':s.done[e.k]?'もう一度読む':'読む':EPS[j-1].no+'を先に読もう');m.disabled=!op;m.onclick=()=>play(e);f.append(m);if(op&&at){const r=H('button','','はじめから');r.onclick=()=>{se('press');s.at=null;persist();L.fade(async()=>before(e))};f.append(r)}else if(s.done[e.k]){const r=H('button','',e.k==='ep3'&&s.best?`対戦だけ<small>最高 ${s.best}ターン</small>`:'対戦だけ');r.onclick=()=>{se('press');L.fade(async()=>battle(e,1))};f.append(r)}
  pic(e.k,e.key).then(q=>{if(q&&i===j&&root.classList.contains('mn')){const c=q.cloneNode();c.alt='';bg.append(c);while(bg.children.length>2)bg.firstChild.remove()}})};
 cr.addEventListener('scroll',()=>{const x=cr.scrollLeft+cr.clientWidth/2;let b=0,m=1e9;cards.forEach((a,j)=>{const d=Math.abs(a.offsetLeft+a.offsetWidth/2-x);if(d<m){m=d;b=j}});if(b!==i){se('flip',.4);set(b)}},{passive:true});
 root.querySelector('.bk').onclick=()=>{se('press');L.home()};set(i);to(i,1);requestAnimationFrame(()=>to(i,1))}
export function hide(){if(R){const r=R;R=null;clearTimeout(r.tm);r.P.forEach(p=>p.stop())}snd.stop(.3);root.className='';root.innerHTML='';GX.pause=0}
export const _t={EPS,koma,talk,get step(){return step},get R(){return R},get BT(){return BT},battle:(k,o)=>battle(EPS.find(e=>e.k===k),o),before:(k,i)=>before(EPS.find(e=>e.k===k),i),after:(k,n,i)=>after(EPS.find(e=>e.k===k),n,i),finish:(k,n,o)=>finish(EPS.find(e=>e.k===k),n,o),menu};
