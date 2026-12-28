// カード：立体の札と、その表面の絵（絵の素材に、名前・数値・効果文を描き込む）
import {T,ADD,R,S,O,V,rnd,rand,uT,NOISE,tex,img,imgNow,tick,calmFX,TILT} from './core.js';
import {TYPE,NONE} from './stage.js';
import {DEPTH} from './depth.js';
const CW=1,CH=1.5,CR=.055,sh=new T.Shape();{const x=-CW/2,y=-CH/2,r=CR;sh.moveTo(x+r,y);sh.lineTo(x+CW-r,y);sh.quadraticCurveTo(x+CW,y,x+CW,y+r);sh.lineTo(x+CW,y+CH-r);sh.quadraticCurveTo(x+CW,y+CH,x+CW-r,y+CH);sh.lineTo(x+r,y+CH);sh.quadraticCurveTo(x,y+CH,x,y+CH-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y)}
const gFace=new T.ShapeGeometry(sh,8);{const p=gFace.attributes.position,u=gFace.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/CW+.5,p.getY(i)/CH+.5)}
const gBody=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:8});gBody.translate(0,0,-.062);
export {gFace,gBody};
// 標準の質感に「箔の虹」「光の帯」「焼け落ち」「暗く白黒」「水の縛り」「白く光る」を足す
function patch(s,c,foil,dep){Object.assign(s.uniforms,c,{uTime:uT,uFoil:{value:foil}});
 s.vertexShader='varying vec3 vL;varying vec3 vVw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;vVw=(modelViewMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader='varying vec3 vL;varying vec3 vVw;uniform float uTime,uFoil,uBurn,uHot,uDim,uBind,uWhite,uLit;uniform vec3 uCol;'+NOISE+'\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float bn=ns(vL.xy*7.)*.6+ns(vL.xy*19.)*.4;bn=mix(bn,vL.y/1.5+.5,.35);float bd=bn-uBurn*1.25+.12;if(uBurn>0.&&bd<0.)discard;
 if(uBind>0.){float cw=ns(vL.xy*5.+vec2(uTime*.5,uTime*.35));float cl=smoothstep(.07,0.,abs(cw-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1)))*vec3(.35,.75,1.25),uBind*.75)+vec3(.2,.6,.9)*cl*uBind*.8;}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(uFoil>0.){vec3 vd=normalize(-vVw);float an=dot(vd,normal);float ph=vL.x*1.6+vL.y*1.1+an*7.+vd.x*4.+uTime*.05;vec3 rb=.5+.5*cos(6.2832*(ph+vec3(0.,.33,.67)));float lu=dot(diffuseColor.rgb,vec3(.3,.6,.1));
  float ed=smoothstep(.43,.49,max(abs(vL.x),abs(vL.y)/1.5));totalEmissiveRadiance+=rb*(.012+.4*ed)*lu*uFoil;float sw=fract(uTime*.13+.31*uCol.r);float st=(vL.x*.8+vL.y*.45)/1.1-(sw*5.-1.4);totalEmissiveRadiance+=vec3(1.,.95,.8)*exp(-st*st*70.)*(.08+lu*lu)*.6*uFoil;}
 float e2=smoothstep(.3,.5,max(abs(vL.x),abs(vL.y)/1.5));totalEmissiveRadiance+=uCol*uHot*(.1+1.3*e2*(.5+ns(vL.xy*5.+uTime*3.)));totalEmissiveRadiance+=mix(vec3(1.,.95,.86),uCol,.35)*uWhite*.8;if(uBurn>0.)totalEmissiveRadiance+=mix(vec3(9.,2.4,.3),uCol*3.,.35)*smoothstep(.13,0.,bd);`)
 .replace('#include <opaque_fragment>',`
 // 絵の面は、照明で沈ませず、もとの絵の色をそのまま出す（箔や光の演出だけ上に足す）
 #ifdef USE_MAP
 outgoingLight=mix(outgoingLight,diffuseColor.rgb+totalEmissiveRadiance+reflectedLight.directSpecular*.3,uLit);
 #endif
 outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.3,.59,.11)))*vec3(.3,.31,.42),uDim*.86);
#include <opaque_fragment>
 #ifdef USE_MAP
 gl_FragColor.a=1.-uLit;
 #endif`);
 // 絵の奥行き：見る角度に合わせて、手前の物ほど大きくずらす
 if(dep){Object.assign(s.uniforms,dep);s.vertexShader='varying vec3 vCamL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCamL=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;');
  s.fragmentShader='varying vec3 vCamL;uniform sampler2D uDT;uniform vec4 uDR;uniform float uDK;float dz(vec2 p){p=clamp(p,vec2(.012),vec2(.988));return texture2D(uDT,uDR.xy+p*uDR.zw).r-.5;}\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 mu=vMapUv;{vec2 q=vec2(mu.x,1.-mu.y);float m=smoothstep(.055,.24,q.x)*smoothstep(.945,.76,q.x)*smoothstep(.03,.14,q.y)*smoothstep(.655,.50,q.y)*smoothstep(.09,.22,length((q-vec2(.086,.06))*vec2(1.,1.5)))*smoothstep(.09,.22,length((q-vec2(.914,.06))*vec2(1.,1.5)));float K=uDK*m;if(K>.001){vec3 cv=normalize(vCamL);vec2 dr=cv.xy/max(.8,cv.z)*vec2(1.,.6667)*K;float z=.5,pz=.5,ph=0.,h=0.;vec2 p0=mu;for(int i=0;i<9;i++){vec2 w=p0+dr*z;h=dz(w);if(h>=z)break;pz=z;ph=h;z-=.125;}float a1=h-z,a2=pz-ph;z=mix(z,pz,clamp(a1/max(1e-4,a1+a2),0.,1.));mu=p0+dr*z;}}
 vec4 sampledDiffuseColor=texture2D(map,mu);diffuseColor*=sampledDiffuseColor;`)}}
const mkU=col=>({uBurn:{value:0},uHot:{value:0},uDim:{value:0},uBind:{value:0},uWhite:{value:0},uLit:{value:1},uCol:{value:new T.Color(col)}});
export function cardMat(o,c,foil,dep){const m=new T.MeshStandardMaterial(o);m.onBeforeCompile=s=>patch(s,c,foil,dep);m.customProgramCacheKey=()=>dep?'kcardD':'kcard';return m}
// 絵の奥行きの一覧（全部の札を1枚の画像にまとめたもの）
const DT={value:null};tex('b3/depth.webp',false).then(t=>{if(t){t.generateMipmaps=false;t.minFilter=T.LinearFilter;DT.value=t}});
const depOf=src=>{const k=String(src||'').replace(/^cards\//,'').replace(/\.webp.*/,'').replace(/^hd\/(.*)$/,(m,n)=>n==='asura'?'kagura/05-asura-SR':n+'/03-final-SR'),i=DEPTH.m[k];if(i==null)return null;return new T.Vector4((i%DEPTH.c)/DEPTH.c,1-(Math.floor(i/DEPTH.c)+1)/DEPTH.r,1/DEPTH.c,1/DEPTH.r)};
const NU=mkU('#6f9bff');export const backMat=cardMat({color:'#ffffff',roughness:.5,metalness:.25,envMapIntensity:.5},NU,.25),edgeMat=cardMat({color:'#c9a45a',metalness:1,roughness:.32},NU,0);
export let backTex=null;tex('cards/card_back.webp').then(t=>{if(!t)return;t.repeat.set(.889,1);t.offset.set(.0555,0);backMat.map=backTex=t;backMat.needsUpdate=true});
export const backReady=()=>tex('cards/card_back.webp');

// ---------- 表面を描く ----------
const F='Sh,"Hiragino Mincho ProN",serif',G='"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif';
export const colOf=k=>{try{const t=typeof k==='number'&&GOD_CARDS[k]?GOD_CARDS[k].type:colorOf(k)||colorOf(sumId(k));return (TYPE[t]||NONE).c}catch(e){return NONE.c}};
export const typeOf=k=>{try{return typeof k==='number'&&GOD_CARDS[k]?GOD_CARDS[k].type:colorOf(k)||colorOf(sumId(k))||''}catch(e){return ''}};
const HD={20:'zeus',21:'poseidon',22:'anubis',23:'odin',24:'loki',2:'raiga',3:'hayate',5:'kodama',10:'oboro',0:'kagura'};
export const godSrc=(id,st,hd)=>hd&&HD[id]&&(st===2||st===4)?'hd/'+(st===4?'asura':HD[id])+'.webp':cardImg(id,st);
export const srcOf=k=>{if(typeof k==='number')return GOD_CARDS[k]?cardImg(k,0):'cards/expansion/g'+k+'.webp'+CARD_V;if(EXP_CARDS[k])return 'cards/expansion/'+k+'.webp'+CARD_V;const m=/^g(\d+)$/.exec(k);if(m)return GOD_CARDS[+m[1]]?cardImg(+m[1],0):'cards/expansion/'+k+'.webp'+CARD_V;return 'cards/starter/'+STARTER_ART[k]+'.webp'+CARD_V};
// 効果文：意味の切れ目で折り返し、枠いっぱいの大きさにする
const LC=new Map();
function lines(g,t,W,H,wt){const key=t+'|'+(W/H).toFixed(2)+'|'+Math.round(W);if(LC.has(key))return LC.get(key);const pts=breakPoints(t).filter(q=>!/^(し|しも)$/.test(t.slice(t.lastIndexOf('しもべ',q.i),q.i))),font=wt+' 100px '+G,LH=1.26;g.font=font;let best=null;const mw=s=>g.measureText(s).width/100;
 const go=(cuts,pen)=>{const L=[];let p=0;for(const c of cuts){L.push(t.slice(p,c));p=c}L.push(t.slice(p));const fs=Math.min(W/Math.max(...L.map(mw)),H/(L.length*LH)),sc=fs*pen;if(!best||sc>best.sc)best={sc,fs,L}},P=[0,.85,.95,1];go([],1);
 for(const a of pts){go([a.i],P[a.s]);for(const b of pts){if(b.i<=a.i+1)continue;go([a.i,b.i],P[a.s]*P[b.s]*.98);for(const c of pts)if(c.i>b.i+1)go([a.i,b.i,c.i],P[a.s]*P[b.s]*P[c.s]*.97)}}
 best.fs=Math.min(best.fs,H*.42);LC.set(key,best);return best}
const plain=t=>String(t||'').replace(/<br\s*\/?>/g,'').replace(/<[^>]+>/g,'');
function para(g,t,x,y,W,H){t=plain(t);const {fs,L}=lines(g,t,W*.98,H*.96,700),lh=fs*1.26;g.textBaseline='middle';g.textAlign='left';L.forEach((l,i)=>{g.font=`700 ${fs}px ${G}`;const ps=(window.kwFace?kwFace(l):l).split(/(<b[^>]*>|<\/b>)/);let w=g.measureText(l).width,px=x+(W-w)/2,on=0;const py=y+H/2+(i-(L.length-1)/2)*lh;for(const s of ps){if(!s)continue;if(s[0]==='<'){on=s[1]!=='/';continue}g.fillStyle=on?'#ffdb7d':'#f8f1e2';g.fillText(s,px,py);px+=g.measureText(s).width}})}
const num=(g,t,x,y,fs,col='#fff',lw=.16)=>{g.font=`800 ${fs}px ${F}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='#05041a';g.lineWidth=fs*lw;g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)};
// 札の全体（手札・詳細・開封）。k：カードの番号　o:{st,atk,hp,max,cost,src}
export function drawFull(g,W,k,o={}){const H=W*1.5,s=W/591,god=typeof k==='number'&&GOD_CARDS[k],st=o.st||0,im=o.im||imgNow(o.src||(god?cardImg(k,st):srcOf(k)));g.clearRect(0,0,W,H);if(im)g.drawImage(im,0,0,W,H);else{g.fillStyle='#17143f';g.fillRect(0,0,W,H)}
 const E=CARD_LAYOUT.safeTextBoundsPx,B=E.evolution,id=god?k:sumId(k),ally=!god&&isSum(typeof k==='number'?'g'+k:k),e=EXP_CARDS[k];
 const band=god?ruleText(st):bandText(cardColorName(id),ally);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f0d48a';let fs=20*s;g.font=`700 ${fs}px ${G}`;const bw=g.measureText(band).width;if(bw>B[2]*s)g.font=`700 ${fs*B[2]*s/bw}px ${G}`;g.fillText(band,(B[0]+B[2]/2)*s,(B[1]+B[3]/2)*s);
 const tx=god?stageText(k,st):e?e.text:o.full||(CARD_TABLE[id]||{}).full&&!ally?CARD_TABLE[id].full:cardShort(id);para(g,tx,E.effect[0]*s,E.effect[1]*s,E.effect[2]*s,E.effect[3]*s);
 if(!god)num(g,k==='scroll'?'X':o.cost!=null?o.cost:cardCost(id),51*s,52*s,60*s,o.no?'#ff8a76':'#fff');
 if(god||ally){const b=god?stageOf(k,st):null,a=o.atk!=null?o.atk:b?b.atk:gods[id][0],h=o.hp!=null?o.hp:b?b.hp:gods[id][1];num(g,a,65*s,811*s,54*s);num(g,h,526*s,808*s,54*s,o.max!=null&&h<o.max?'#ff9a86':'#fff')}}
// 盤面の札：絵を大きく切り、下に攻撃力と体力を大きく出す
const CUT=.792,ICON={縛:['#9fe4ff','#0b3c66'],守:['#e3c6ff','#3a1463'],隠:['#d5d2f2','#2a2750'],剛:['#ffe9a8','#5a3a08'],速:['#ffd0b0','#6a1e08'],弱:['#ffb3b3','#571018'],貫:['#b8f0ff','#0c4a5c']};
export function drawField(g,W,o){const H=W*1.5,s=W/640,im=imgNow(o.src);g.clearRect(0,0,W,H);const y=W*1.5015*CUT;if(im)g.drawImage(im,0,0,im.width,im.height*CUT,0,0,W,y);else{g.fillStyle='#17143f';g.fillRect(0,0,W,H)}
 const q=g.createLinearGradient(0,y,0,H);q.addColorStop(0,'#1a1546');q.addColorStop(1,'#07061a');g.fillStyle=q;g.fillRect(0,y-2,W,H-y+2);g.strokeStyle='#e2b75c';g.lineWidth=7*s;g.strokeRect(4*s,y,W-8*s,H-y-5*s);g.beginPath();g.moveTo(W/2,y+22*s);g.lineTo(W/2,H-26*s);g.lineWidth=2.5*s;g.stroke();
 const my=(y+H)/2+3*s,ic=(x,f)=>{g.save();g.translate(x*s,my);g.scale(s,s);f();g.restore()};
 ic(82,()=>{g.rotate(.78);g.fillStyle='#dfe6ff';g.beginPath();g.moveTo(-9,28);g.lineTo(-9,-44);g.lineTo(0,-62);g.lineTo(9,-44);g.lineTo(9,28);g.fill();g.fillStyle='#e2b75c';g.fillRect(-27,26,54,10);g.fillRect(-6,36,12,24)});
 ic(396,()=>{g.fillStyle='#ff3a52';g.beginPath();g.moveTo(0,42);g.bezierCurveTo(-74,-8,-40,-58,0,-22);g.bezierCurveTo(40,-58,74,-8,0,42);g.fill()});
 num(g,o.atk,206*s,my+4*s,(o.atk>9?118:138)*s,o.atk>o.atk0?'#ffe07a':o.atk<o.atk0?'#a9b4e8':'#fff',.1);const hp=Math.max(0,o.hp);num(g,hp,532*s,my+4*s,(hp>9?122:138)*s,hp<o.max?'#ff8a76':o.max>o.max0?'#b9f59a':'#fff',.1);
 if(o.cost!=null)num(g,o.cost,55*s,57*s,62*s);
 if(o.gauge!=null){const n=o.gaugeMax;for(let i=0;i<n;i++){const x=(W/s/2+(i-(n-1)/2)*74),yy=y/s,on=i<o.gauge;g.save();g.translate(x*s,yy*s);g.rotate(.785);g.scale(s,s);g.fillStyle='#0a0826';g.fillRect(-25,-25,50,50);g.strokeStyle='#e2b75c';g.lineWidth=6;g.strokeRect(-25,-25,50,50);if(on){const z=g.createLinearGradient(-18,-18,18,18);z.addColorStop(0,'#fffbe0');z.addColorStop(1,'#ffb52e');g.fillStyle=z;g.fillRect(-15,-15,30,30)}g.restore()}}
 if(o.shield>0){g.save();g.translate(W/2,4*s);g.scale(s,s);const z=g.createLinearGradient(0,0,0,140);z.addColorStop(0,'#f2fbff');z.addColorStop(1,'#6fb6ff');g.fillStyle=z;g.strokeStyle='#0c2b5c';g.lineWidth=10;g.beginPath();g.moveTo(-62,16);g.lineTo(62,16);g.lineTo(56,98);g.lineTo(0,142);g.lineTo(-56,98);g.closePath();g.stroke();g.fill();g.restore();g.font=`800 ${84*s}px ${F}`;g.fillStyle='#0c2350';g.textAlign='center';g.textBaseline='middle';g.fillText(o.shield,W/2,76*s)}
 (o.marks||[]).forEach((m,i)=>{const [a,b]=ICON[m]||['#fff','#222'],x=66*s,yy=(176+i*112)*s;g.beginPath();g.arc(x,yy,48*s,0,7);g.fillStyle=b;g.fill();g.lineWidth=6*s;g.strokeStyle=a;g.stroke();g.font=`800 ${60*s}px ${F}`;g.fillStyle=a;g.textAlign='center';g.textBaseline='middle';g.fillText(m,x,yy+3*s)})}

// ---------- 札そのもの ----------
export const cards=new Set();
const rimV='varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',rimF='varying vec2 v;uniform float t,k;uniform vec3 c;'+NOISE+'void main(){vec2 q=abs(v)-vec2(.46,.71);float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.05;float n=ns(v*6.+vec2(0.,-t*2.2));float g=exp(-abs(d)*26.)*1.5+smoothstep(.2,0.,d)*step(0.,d)*n*.9;gl_FragColor=vec4(c*g*k*1.7,1.);}',gRim=new T.PlaneGeometry(1.5,2);
export function mkCard(o={}){const col=o.col||'#6f9bff',foil=o.foil||0,W=o.W||512,sc=o.scene||S;
 const c={g:new T.Group(),p:V(),r:V(),s:1,k:13,rimT:0,dimT:0,litT:1,seed:rnd(0,9),u:mkU(col),W,col,foil,...o};c.u.uLit.value=c.litT;
 c.cv=document.createElement('canvas');c.cv.width=W;c.cv.height=W*1.5;c.x=c.cv.getContext('2d');c.tx=new T.CanvasTexture(c.cv);c.tx.colorSpace=T.SRGBColorSpace;c.tx.anisotropy=8;if(W>=800){c.tx.generateMipmaps=false;c.tx.minFilter=T.LinearFilter}
 const dr=sc===O&&o.dep?depOf(o.dep):null;if(dr)c.d={uDT:DT,uDR:{value:dr},uDK:{value:.17}};c.f=new T.Mesh(gFace,cardMat({map:c.tx,roughness:.6,metalness:0,envMapIntensity:.4},c.u,foil,c.d));c.b=new T.Mesh(gBody,cardMat({color:foil>=.4?'#e6bd62':'#8d8a9c',metalness:1,roughness:.28},c.u,0));c.bk=new T.Mesh(gFace,backMat);c.bk.rotation.y=Math.PI;c.bk.position.z=-.0765;c.f.position.z=.0015;c.b.castShadow=sc===S;c.f.receiveShadow=sc===S;
 c.rim=new T.Mesh(gRim,new T.ShaderMaterial({uniforms:{t:uT,k:{value:0},c:{value:new T.Color(col)}},transparent:true,depthWrite:false,...ADD,vertexShader:rimV,fragmentShader:rimF}));c.rim.position.z=-.07;c.rim.visible=false;
 c.g.add(c.b,c.f,c.bk,c.rim);c.f.userData.c=c;sc.add(c.g);if(sc===S)cards.add(c);return c}
export const paint=(c,f)=>{f(c.x,c.W);c.tx.needsUpdate=true};
export const setCol=(c,col,foil)=>{c.col=col;c.u.uCol.value.set(col);c.rim.material.uniforms.c.value.set(col);if(foil!=null){c.foil=foil;c.b.material.color.set(foil>=.4?'#e6bd62':'#8d8a9c')}};
export function drop(c){if(!c||c.dead)return;c.dead=1;cards.delete(c);c.g.parent&&c.g.parent.remove(c.g);c.tx.dispose();[c.f,c.b,c.rim].forEach(m=>m.material.dispose());c.cv.width=c.cv.height=1}
export const FOIL={SR:1,R:.45,U:.14,N:0};
// 裏向きの札（相手の手札・山札・神殿）
export function mkBack(edge=edgeMat){const c={g:new T.Group(),p:V(),r:V(),s:1,k:12,seed:rnd(0,9)};const f=new T.Mesh(gFace,backMat),b=new T.Mesh(gBody,edge);f.position.z=.0015;b.castShadow=true;c.g.add(b,f);S.add(c.g);backs.add(c);c.f=f;c.b=b;return c}
export const backs=new Set(),dropBack=c=>{if(c.dead)return;c.dead=1;backs.delete(c);c.g.parent&&c.g.parent.remove(c.g);c.rim&&c.rim.material.dispose()};
export function snapTo(c){c.g.position.copy(c.p);c.g.rotation.set(c.r.x,c.r.y,c.r.z);c.g.scale.setScalar(c.s)}
const q=V();
tick.push((dt,raw)=>{const now=uT.value;
 for(const L of[cards,backs])for(const c of L){if(c.rim&&c.rim.material.uniforms){const m=c.rim.material.uniforms.k,k=1-Math.exp(-raw*13);m.value+=((c.rimT||0)*(.8+.2*Math.sin(now*4+c.seed))-m.value)*k;c.rim.visible=m.value>.01;if(c.u){c.u.uDim.value+=((c.dimT||0)-c.u.uDim.value)*k;c.u.uLit.value+=(c.litT-c.u.uLit.value)*k}}
  if(c.lock)continue;const k=1-Math.exp(-raw*c.k),g=c.g,b=c.field&&!calmFX?1:0;q.copy(c.p);if(c.up){q.y+=c.up*c.s*Math.cos(c.r.x);q.z+=c.up*c.s*Math.sin(c.r.x)}q.z+=(c.lift||0)+b*Math.sin(now*1.3+c.seed)*.012;g.position.lerp(q,k);g.rotation.x+=(c.r.x+b*Math.sin(now*.8+c.seed)*.03-g.rotation.x)*k;g.rotation.y+=(c.r.y+b*Math.cos(now*.7+c.seed)*.045-g.rotation.y)*k;g.rotation.z+=(c.r.z-g.rotation.z)*k;g.scale.setScalar(g.scale.x+(c.s-g.scale.x)*k)}});
