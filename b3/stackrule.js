// ==== 重ね召喚（ルール） ====
// 場のしもべが2体いるときだけ、手札のしもべを場のしもべ1体に重ねて出せる。
// ・払う神力は差額（新しい札のコスト − 下になる札のコスト。最低1）
// ・下になった札は墓地へ。倒されたわけではないので、断末魔は出ない
// ・下の札がこの番まだ攻撃できる状態なら、出た札もすぐ攻撃できる
// ・自分の神殿から出たしもべも、場がいっぱいなら重ねて出せる（コストなし）
window.STACK={on:true,breach:true};
function stackPay(k,m){const c=costOf(k);return m.tok?c:Math.max(Math.min(1,c),c-costOf(handKey(m.id)))}
function stackList(f,k,free){return !STACK.on||!f||!k||!isSum(k)||f.units.length<3?[]:mates(f).filter(m=>m.hp>0&&(free||stackPay(k,m)<=f.mp))}
function stackReady(f,m){return turn===f&&!m.used&&!(m.att>0)&&!m.bound&&!sickOf(f,m)}
// 使えない理由（場がいっぱいのとき）
function stackWhy(f,k){if(!STACK.on||!isSum(k)||f.units.length<3||stackList(f,k).length)return '';const L=mates(f).map(m=>stackPay(k,m)-f.mp);return L.length?'重ねて出すには、神力があと'+Math.min(...L)+'足りない':''}
// 重ねて出す。成功したら {u:出たしもべ, old:下になったしもべ, ready, pay}
function stackPlay(f,i,m,free){const k=f.hand[i];if(!stackList(f,k,free).includes(m))return null;
 const pay=free?0:stackPay(k,m),ready=stackReady(f,m),at=f.units.indexOf(m),mp0=f.mp,had=new Set(f.units);
 f.units.splice(at,1);if(!m.tok)(f.grave=f.grave||[]).push(handKey(m.id));f.mp+=costOf(k)-pay;
 if(!play(f,i)){f.mp=mp0;f.units.splice(at,0,m);if(!m.tok)f.grave.splice(f.grave.lastIndexOf(handKey(m.id)),1);return null}
 const u=f.units.find(x=>!had.has(x)&&!x.hero&&x.id===sumId(k))||null;if(u&&ready)u.bornTurn=(f.turns||0)-1;
 latest=(free?'破殿解放！ ':'')+latest.replace(cardLabel(k)+'を召喚！',cardLabel(handKey(m.id))+'に重ねて、'+cardLabel(k)+'を召喚！');
 return{u,old:m,ready,pay,k}}
async function stackCast(f,i,m){if(window.GX&&GX.on)return GX.stack(f,i,m);if(!stackPlay(f,i,m))return false;render();await shrineReveal(f,null,foeOf(f));await shrineReveal(foeOf(f),null,f);return true}
// ---- 相手の考え方：強さの上がり幅が、払う神力に見合う組み合わせを選ぶ ----
function stackBest(f,free,only){let B=null;f.hand.forEach((k,i)=>{if(only!=null&&i!==only)return;const id=sumId(k);for(const m of stackList(f,k,free)){const g=gods[id][0]+gods[id][1]+costOf(k)*.5-atkOf(m)-Math.max(0,m.hp)+(stackReady(f,m)?.5:0),c=free?1:Math.max(.5,stackPay(k,m));if(g>0&&(!B||g/c>B.s))B={i,m,k,g,s:g/c}}});return B}
{const ap=aiPlay;aiPlay=async function(f,post){const r=await ap.apply(this,arguments);for(let n=0;n<4&&!ending;n++){const B=stackBest(f);if(!B)break;if(!await stackCast(f,B.i,B.m))break;await pause(calm()?0:240)}return r}}
