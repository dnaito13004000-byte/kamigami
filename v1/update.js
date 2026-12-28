// ==== 2026-12-23 ホーム画面に入れた版のための仕組み ====
// 1) 保存係（一つ上の sw.js）が、一度読んだ絵やプログラムを端末に残し、次からは取り直さない
// 2) 開きっぱなしの古い版に気づいたら、ホームにいるときに自動で最新版へ切り替える
(function(){
// 保存係（sw.js）は1つ上の新しい版のものがここにも効くので、ここでは登録しない
// 新しい版へもどる入口をホームに出す
const back=()=>{const h=document.querySelector('.home4');if(!h||h.querySelector('.to-new'))return;const a=document.createElement('a');a.className='to-new';a.href='../';a.textContent='新しい版へもどる';a.style.cssText='position:absolute;z-index:30;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 58px);padding:9px 18px;border-radius:99px;background:#120e34e6;border:1px solid #e9c46a;color:#ffe9b8;font:700 13px/1.2 sans-serif;text-decoration:none;white-space:nowrap';h.append(a)};
const vers=t=>[...t.matchAll(/(?:src|href)="([\w./-]+\?v=\w+)"/g)].map(m=>m[1]).sort().join();
let mine='';addEventListener('DOMContentLoaded',()=>{mine=vers([...document.querySelectorAll('script[src],link[href]')].map(e=>e.src?'src="'+e.getAttribute('src')+'"':'href="'+e.getAttribute('href')+'"').join(' '))}); // 全部の部品が並んでから控える
let last=Date.now(),old=false,busyChk=false;
const atHome=()=>!!document.querySelector('.home4')&&!document.querySelector('.settings-modal,.pmenu');
function swap(){if(!old||!atHome())return;let t=0;try{t=+sessionStorage.getItem('kamigami-swap')||0;if(Date.now()-t<6e5)return;sessionStorage.setItem('kamigami-swap',Date.now())}catch(e){return}location.reload()}
async function check(){if(busyChk||document.hidden||Date.now()-last<3e5||!mine)return;busyChk=true;last=Date.now();
 try{let r=await fetch(location.pathname,{cache:'no-store'});if(r.ok){let v=vers(await r.text());if(v&&v!==mine){old=true;swap()}}}catch(e){}busyChk=false}
document.addEventListener('visibilitychange',()=>setTimeout(check,300));addEventListener('pageshow',e=>{if(e.persisted)setTimeout(check,300)});
{const h=home;home=function(){let r=h.apply(this,arguments);back();setTimeout(()=>{back();swap();check()},50);return r}}
})();
