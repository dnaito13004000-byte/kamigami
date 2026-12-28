// 公開サイト用。1) 保存係（sw.js）を置く 2) 開きっぱなしの古い画面を、ホームにいるときに新しくする 3) 開けなかったときの案内を出す
(function(){
const web=/^http/.test(location.protocol);
if('serviceWorker' in navigator&&web)addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}),2500));

// 新しい版が出たかは、ページの更新時刻でわかる
let mine=0,last=Date.now(),busy=0;const stamp=async()=>{const r=await fetch(location.pathname,{method:'HEAD',cache:'no-store'});return r.ok?Date.parse(r.headers.get('last-modified'))||0:0};
const atHome=()=>{const h=document.querySelector('#home');return h&&h.classList.contains('on')&&h.dataset.m==='home'&&!h.classList.contains('mv')&&!document.querySelector('.modal')&&!document.body.classList.contains('sheet')};
addEventListener('load',()=>{mine=Date.parse(document.lastModified)||0});
async function check(){if(busy||!mine||document.hidden||Date.now()-last<3e5||!atHome())return;busy=1;last=Date.now();try{const t=await stamp();if(t>mine+1000&&atHome())location.reload()}catch(e){}busy=0}
document.addEventListener('visibilitychange',()=>setTimeout(check,300));addEventListener('pageshow',e=>{if(e.persisted)setTimeout(check,300)});

// 3Dを描けない端末や、読み込みの失敗で止まったとき
let shown=0;const help=()=>{if(shown||window.__ready)return;shown=1;const d=document.createElement('div');d.id='nogo';d.innerHTML='<p>うまく開けませんでした</p><button>もう一度ひらく</button><a href="v1/">前の版であそぶ</a>';d.querySelector('button').onclick=()=>location.reload();document.body.append(d);const t=setInterval(()=>{if(window.__ready){d.remove();clearInterval(t)}},1000)};
let gl=0;try{const c=document.createElement('canvas');gl=!!c.getContext('webgl2');const x=c.getContext('webgl2');x&&x.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}
addEventListener('DOMContentLoaded',()=>{if(!gl)help()});addEventListener('error',e=>{if(e.error||(e.target&&e.target.type==='module'))setTimeout(help,4000)},true);setTimeout(help,60000);
})();
