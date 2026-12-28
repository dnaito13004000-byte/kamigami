// 描画の土台：描画器・仕上げ（にじみ・ぼかし・色）・時間・乱数
import * as T from './three.module.min.js';
export {T};
// 光を足す描き方。絵の目印（アルファ）には触らない
export const ADD={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
export const $=s=>document.querySelector(s),calmFX=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 見た目用の乱数。ルールが使う Math.random とは別にして、演出で勝負の流れが変わらないようにする
let sd=(Date.now()^0x9e3779b9)>>>0;export const rand=()=>{sd=sd+0x6d2b79f5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const rnd=(a,b)=>a+rand()*(b-a),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;

export const canvas=$('#gl');
export const R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;R.autoClear=false;
// S：盤面　O：手前に大きく見せるカード（盤面をぼかして重ねる）
export const S=new T.Scene(),cam=new T.PerspectiveCamera(34,.5,.1,90);S.background=new T.Color('#0b0a24');
export const O=new T.Scene(),ocam=new T.PerspectiveCamera(30,.5,.1,60);ocam.position.set(0,0,10);
export const TILT=.52,uT={value:0};
// 手札はカメラと一緒に動く台に載せる（寄りの演出でも、手元の位置が変わらない）
export const rig=new T.Group(),homeM=new T.Matrix4();rig.matrixAutoUpdate=false;S.add(rig);
// q：盤面を描く細かさ（重い端末では自動で下げる）　o：画面そのものと、手前の大きな札の細かさ
export const view={w:0,h:0,q:Math.min(2,devicePixelRatio||1),o:Math.min(3,devicePixelRatio||1),veil:0,veilT:0,fps:0,keep:0,world:null,over:0,flash:0,sat:1,hi:1};

const hf={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};
const rtA=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),rtO=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:2}),B=[0,1,2,3].map(()=>[new T.WebGLRenderTarget(4,4,hf),new T.WebGLRenderTarget(4,4,hf)]),D=[new T.WebGLRenderTarget(4,4,hf),new T.WebGLRenderTarget(4,4,hf)];
const fs=new T.Mesh(new T.PlaneGeometry(2,2)),fsS=new T.Scene().add(fs),fsC=new T.OrthographicCamera(-1,1,1,-1,0,1);fs.frustumCulled=false;
const pass=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f});
const mBright=pass({t:{value:null}},'uniform sampler2D t;void main(){vec4 q=texture2D(t,v);vec3 c=min(q.rgb,vec3(24.));c=mix(max(c-1.08,0.),c,clamp(q.a,0.,1.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,1.7,l),1.);}');
const mBlur=pass({t:{value:null},d:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
// 手前の場面の背景：ぼかして暗くした盤面。ほかの物より先に、1枚の板として描く
// 背景だけを暗くする量 dk と、背景に足す光 w（手前の札にはかからない）
export const back={dk:{value:0},low:{value:0},w:{value:0},wc:{value:new T.Color('#ffe9b8')}};
const mVeil=pass({s:{value:rtA.texture},t:{value:D[0].texture},k:{value:0},...back},'uniform sampler2D s,t;uniform float k,dk,low,w;uniform vec3 wc;void main(){vec4 a4=texture2D(s,v);vec3 a=a4.rgb,c=texture2D(t,v).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(.7,.75,1.2),.45)*.3;vec2 p=(v-.5)*2.;gl_FragColor=vec4(mix(a,c,k)*(1.-clamp(dk+low*smoothstep(.0,-1.,p.y),0.,1.))+wc*w*(.35+.65*exp(-dot(p,p)*.6)),mix(a4.a,1.,k));}');
{const m=new T.Mesh(new T.PlaneGeometry(2,2),mVeil);m.frustumCulled=false;m.renderOrder=-999;O.add(m)}
export const post={flash:{value:0},tint:{value:new T.Color('#8fb4ff')}};
const mOut=pass({t:{value:null},a:{value:null},b:{value:null},c:{value:null},e:{value:null},flash:post.flash,tint:post.tint,sat:{value:1.14},time:{value:0}},`uniform sampler2D t,a,b,c,e;uniform float flash,time,sat;uniform vec3 tint;
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
// カードの絵は目印（アルファ0）が付いているので、仕上げの色調整を通さず、もとの色のまま出す
void main(){vec4 T=texture2D(t,v);vec3 h=T.rgb,gl=texture2D(a,v).rgb*.35+texture2D(b,v).rgb*.32+texture2D(c,v).rgb*.3+texture2D(e,v).rgb*.3;vec3 d=h+gl*.7+tint*flash*.8;h+=gl+tint*flash;
float q=length((v-.5)*vec2(1.,.92));h*=1.-smoothstep(.45,.9,q)*.34;h=film(h*.82);h=mix(vec3(dot(h,vec3(.3,.59,.11))),h,sat);d=mix(d,1.-.06*exp(-(d-.94)/.06),step(.94,d));d=mix(vec3(dot(d,vec3(.3,.59,.11))),d,sat/1.14);h=mix(d,h,clamp(T.a,0.,1.));h=clamp(h,0.,1.);h=pow(h,vec3(1./2.2));h+=(fract(sin(dot(v*913.+time,vec2(12.99,78.23)))*43758.5)-.5)*.012;gl_FragColor=vec4(h,1.);}`);
function blit(m,t){fs.material=m;R.setRenderTarget(t);R.render(fsS,fsC)}
function blur(p,q){for(const [s,d,x,y] of[[p,q,1,0],[q,p,0,1]]){mBlur.uniforms.t.value=s.texture;mBlur.uniforms.d.value.set(x/p.width,y/p.height);blit(mBlur,d)}}
let still=false;
export function draw(){let src=rtA;const full=view.veil>=1;
 // 手前の場面が完全に覆っている間は、後ろの盤面を描き直さない
 if(!(full&&still)){if(view.world)view.world.draw(rtA);else{R.setRenderTarget(rtA);R.clear();R.render(S,cam)}}
 if(view.veil>.004||view.over){if(!(full&&still)){mBlur.uniforms.t.value=rtA.texture;mBlur.uniforms.d.value.set(0,0);blit(mBlur,D[0]);blur(D[0],D[1]);blur(D[0],D[1])}still=full;mVeil.uniforms.k.value=Math.min(1,view.veil);R.setRenderTarget(rtO);R.clear();R.render(O,ocam);src=rtO}else still=false;
 mBright.uniforms.t.value=src.texture;blit(mBright,B[0][0]);
 B.forEach(([p,q],i)=>{if(i){mBlur.uniforms.t.value=B[i-1][0].texture;mBlur.uniforms.d.value.set(0,0);blit(mBlur,p)}blur(p,q)});
 const u=mOut.uniforms;u.t.value=src.texture;u.a.value=B[0][0].texture;u.b.value=B[1][0].texture;u.c.value=B[2][0].texture;u.e.value=B[3][0].texture;u.time.value=uT.value%7;u.sat.value=1.14*view.sat;blit(mOut,null)}
export const onSize=[];
export function setQ(q){view.q=q;still=false;const W=Math.round(view.w*q),H=Math.round(view.h*q);rtA.setSize(W,H);B.forEach((b,i)=>b.forEach(t=>t.setSize(Math.max(2,W>>i+1),Math.max(2,H>>i+1))));D.forEach(t=>t.setSize(Math.max(2,W>>2),Math.max(2,H>>2)))}
export function size(){const w=view.w=innerWidth,h=view.h=innerHeight,o=view.o;R.setPixelRatio(o);R.setSize(w,h,false);rtO.setSize(Math.round(w*o),Math.round(h*o));setQ(view.q);
 cam.aspect=ocam.aspect=w/h;cam.updateProjectionMatrix();ocam.updateProjectionMatrix();ocam.updateMatrixWorld();onSize.forEach(f=>f())}

export const NOISE=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}`;

// ---------- 時間 ----------
const A=[];export let now=0;export const clock={speed:1,slow:1,busy:()=>A.length};
export const anim=(d,f,end)=>{const a={t:0,d:Math.max(.001,d),f,end};A.push(a);return a},tw=(d,f)=>new Promise(r=>anim(d,f,r)),wait=d=>tw(d,()=>{});
export const stopAnim=a=>{const i=A.indexOf(a);if(i>=0)A.splice(i,1)};
export const eo=t=>1-(1-t)**3,ei=t=>t*t*t,io=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,eb=t=>1+2.2*(t-1)**3+1.2*(t-1)**2;
export const tick=[];
export function step(raw){const dt=raw*clock.speed*clock.slow;now+=dt;uT.value=now;
 for(const a of [...A]){a.t+=dt;const k=Math.min(1,a.t/a.d);try{a.f(k,dt)}catch(e){console.error(e);a.t=a.d}if(k>=1){const i=A.indexOf(a);if(i>=0)A.splice(i,1);try{a.end&&a.end()}catch(e){console.error(e)}}}
 view.veil+=(view.veilT-view.veil)*(1-Math.exp(-raw*11));if(Math.abs(view.veilT-view.veil)<.004)view.veil=view.veilT;
 for(const f of tick)f(dt,raw)}
export const slowmo=async(k,sec)=>{clock.slow=k;await new Promise(r=>{let t=0;const f=(d,raw)=>{t+=raw*clock.speed;if(t>=sec){tick.splice(tick.indexOf(f),1);clock.slow=1;r()}};tick.push(f)})};

// 画面の点（CSSのpx）⇔ 盤面
const plane=new T.Plane(),ray=new T.Raycaster(),hp=V();export {ray};
export const scr=(v,k=cam)=>{const q=v.clone().project(k);return[(q.x+1)/2*view.w,(1-q.y)/2*view.h]};
export const at=(px,py,z=0)=>{ray.setFromCamera(new T.Vector2(px/view.w*2-1,1-py/view.h*2),cam);plane.set(V(0,0,1),-z);return ray.ray.intersectPlane(plane,hp)?hp.clone():V()};
// 手前の場面：画面の点と、横幅px から位置と大きさを出す（z=0の面）
export const oAt=(px,py)=>{const h=10*Math.tan(ocam.fov*Math.PI/360);return V((px/view.w*2-1)*h*ocam.aspect,(1-py/view.h*2)*h,0)},oScale=wpx=>wpx/view.w*2*10*Math.tan(ocam.fov*Math.PI/360)*ocam.aspect;

const TL=new T.TextureLoader(),TX=new Map();
export const tex=(u,srgb=true)=>{if(!TX.has(u))TX.set(u,new Promise(ok=>TL.load(u,t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;ok(t)},undefined,()=>ok(null))));return TX.get(u)};
const IM=new Map();
export const img=u=>{if(!IM.has(u)){const i=new Image();i.decoding='async';i.src=u;const p=(i.decode?i.decode():new Promise((r,j)=>{i.onload=r;i.onerror=j})).then(()=>i,()=>i.naturalWidth?i:null);p.i=i;IM.set(u,p);p.then(v=>{p.v=v;if(!v)IM.delete(u)})}return IM.get(u)};
export const imgNow=u=>{const p=IM.get(u);return p&&p.v||null};
export const imgFree=keep=>{for(const k of [...IM.keys()])if(!keep.has(k))IM.delete(k)};

// 絵がまだ届いていなければ、届いてから描き直す
export const whenImg=(u,f)=>{if(!imgNow(u))img(u).then(v=>v&&f())};
