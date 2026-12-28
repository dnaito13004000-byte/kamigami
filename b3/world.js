// 神域：ホーム・相手えらび・パックの舞台になる、ひとつながりの3Dの世界。
// 水面の上に神が立ち、神の属性と出身で、空の色・並ぶ門・舞う粒が変わる
import {T,ADD,R,view,uT,NOISE,tick,tex,clamp,rnd,rand,anim,tw,eo,ei,io,onSize,V} from './core.js';
const H=new T.Scene(),root=new T.Group(),cam=new T.PerspectiveCamera(40,.5,.1,120);H.add(root);H.matrixWorldAutoUpdate=true;
const C3=h=>new T.Color(h),TYPES=['烈火','天象','奔流','大地','神秘'];
// 空の上・中ほど・地平・もや・水・光、舞う粒の種類
const MOOD={烈火:['#0d0410','#4a0f1c','#ff6f2c','#7a2414','#1a0509','#ff9a4a',0],天象:['#050722','#20297c','#a9b8ff','#3a4596','#060a26','#cfd8ff',1],奔流:['#021226','#0a4d70','#8ff2e6','#1d6a80','#021a28','#b8fff4',2],大地:['#06201a','#266b43','#f6e8a2','#5a8a52','#07231a','#fff0b8',3],神秘:['#0a041e','#3c1470','#e6a2ff','#4e2486','#0c0522','#f0c8ff',4]};
const KEYS=['top','mid','hor','fog','wat','lit'],P={};KEYS.forEach((k,i)=>P[k]={value:C3(MOOD['天象'][i])});const PT={};KEYS.forEach(k=>PT[k]=P[k].value.clone());
const U={t:uT,fl:{value:0},fy:{value:1},ac:{value:C3('#8fb0ff')},...P},acT=C3('#8fb0ff');
const GL='uniform float t,fl,fy;uniform vec3 top,mid,hor,fog,wat,lit,ac;'+NOISE;

// ---------- 空 ----------
const skyU={...U,ip:{value:new T.Matrix4()},iv:{value:new T.Matrix4()}},sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:skyU,depthWrite:false,depthTest:false,vertexShader:'varying vec3 d;uniform mat4 ip,iv;void main(){vec4 q=ip*vec4(position.xy,1.,1.);d=mat3(iv)*(q.xyz/q.w);gl_Position=vec4(position.xy,.99999,1.);}',
 fragmentShader:'varying vec3 d;'+GL+`void main(){vec3 r=normalize(d);r.y*=fy;float y=max(r.y,0.);
 vec3 c=mix(hor*.55,mid*.9,smoothstep(.0,.13,y));c=mix(c,top,smoothstep(.08,.36,y));
 // 背に負う大きな日輪・月輪
 float m=acos(clamp(dot(r,normalize(vec3(.0,.150,-1.))),-1.,1.));c+=hor*(exp(-m*17.)*.42+exp(-m*5.)*.075);float ds=1.-smoothstep(.0885,.0905,m);vec2 mp=(r.xy/-r.z-vec2(0.,.150))*10.;c=mix(c,mix(hor,lit,.35)*(.95+.40*ns(mp*2.2+7.)-.30*ns(mp*5.)),ds*.90);c+=hor*exp(-max(0.,m-.09)*30.)*.42*(1.-ds);
 // 流れる雲（天象では中で稲光が走る）
 vec2 p=r.xz/(y+.20)*.85;p.x+=t*.016;float n=fb(p*1.15+3.),n2=fb(p*2.7+n*1.9-vec2(0.,t*.018));float cl=smoothstep(.44,.92,n*.62+n2*.55)*smoothstep(-.01,.13,y);vec3 cc=mix(mid*.55,hor*.55,smoothstep(.22,.01,y))+hor*exp(-m*9.)*.42;c=mix(c,cc,cl*.66);c+=lit*fl*(cl*.9+.12)*smoothstep(.5,.0,abs(r.x+.35*sin(floor(t*3.)*7.)));
 // 星
 vec2 g=r.xy/(abs(r.z)+.35)*46.;vec2 gi=floor(g);float h=h2(gi);vec2 gp=fract(g)-.5-(vec2(h2(gi+3.1),h2(gi+7.7))-.5)*.6;c+=lit*step(.90,h)*exp(-dot(gp,gp)*90.)*(.5+.5*sin(t*(1.+h*3.)+h*40.))*smoothstep(.12,.45,y)*(1.-cl)*1.6;
 gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sky.renderOrder=-10;root.add(sky);

// ---------- 門・柱・石 ----------
const parts=()=>({p:[],n:[],c:[]}),put=(A,g,col,m)=>{const q=(g.index?g.toNonIndexed():g).applyMatrix4(m),c=C3(col[0]!=='#'?'#fff':col);if(col[0]==='*'){c.set(col.slice(1));c.multiplyScalar(3.2)}A.p.push(...q.attributes.position.array);A.n.push(...q.attributes.normal.array);for(let i=0;i<q.attributes.position.count;i++)A.c.push(c.r,c.g,c.b);g.dispose()};
const M=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),typeof s==='number'?V(s,s,s):s);
const box=(A,w,h,d,x,y,z,col,rz=0,ry=0,rx=0)=>put(A,new T.BoxGeometry(w,h,d),col,M(x,y,z,rx,ry,rz)),cyl=(A,a,b,h,x,y,z,col,rz=0,sg=14)=>put(A,new T.CylinderGeometry(a,b,h,sg),col,M(x,y,z,0,0,rz));
const ZS=[-4.4,-9.0,-14.0,-19.6,-26.];
const lantern=(A,x,z,s=1)=>{const st='#6f7488';cyl(A,.05*s,.16*s,.10*s,x,.05*s,z,st);cyl(A,.055*s,.07*s,.62*s,x,.38*s,z,st,0,8);cyl(A,.17*s,.10*s,.07*s,x,.72*s,z,st,0,6);box(A,.17*s,.17*s,.17*s,x,.84*s,z,'*#ffb45a');for(const a of[-1,1])for(const b of[-1,1])box(A,.03*s,.19*s,.03*s,x+a*.10*s,.84*s,z+b*.10*s,st);cyl(A,.03*s,.25*s,.12*s,x,.99*s,z,st,0,6);cyl(A,.012*s,.04*s,.08*s,x,1.08*s,z,st,0,6)};
const SETS={
 torii(A,z,i){const v='#d8391c',k='#1c1420',W=1.82;for(const s of[-1,1]){cyl(A,.145,.185,4.5,s*(W-.03),2.25,z,v,s*.025);cyl(A,.215,.235,.42,s*W,.21,z,k)}box(A,4.5,.26,.17,0,3.55,z,v);box(A,.34,.62,.11,0,3.98,z,k);box(A,.24,.50,.13,0,3.98,z+.004,'#e2b04a');
  // 反りのある笠木
  for(let j=-6;j<=6;j++){const x=j*.42,y=4.48+x*x*.028,r=x*.056;box(A,.45,.22,.26,x,y,z,v,r);box(A,.47,.13,.44,x,y+.17,z,k,r)}
  if(!i){for(let j=-9;j<=9;j++){const x=j*.19;cyl(A,.075,.075,.23,x,3.24+x*x*.055-.10,z+.12,j&1?'#d9c08a':'#b99a62',1.57+x*.11,8)}for(const x of[-1.25,-.62,0,.62,1.25])for(let q=0;q<3;q++)box(A,.15,.17,.012,x+(q&1?.05:-.03),2.98+x*x*.055-q*.15,z+.16,'#f4f1ff',q&1?.35:-.35)}
  lantern(A,-1.12,z-1.5,.92);lantern(A,1.12,z-1.5,.92)},
 column(A,z,i){const c='#d9d2c6',g='#e2b04a';for(const s of[-1,1]){const h=[4.6,4.6,3.2,4.6,4.6][i]*(s>0&&i===1?.62:1),x=s*1.86;box(A,.72,.16,.72,x,.08,z,c);cyl(A,.30,.32,.12,x,.22,z,c,0,20);for(let j=0;j<12;j++){const a=j/12*6.283;cyl(A,.052,.062,h-.6,x+Math.cos(a)*.215,h/2,z+Math.sin(a)*.215,c,0,6)}cyl(A,.205,.235,h-.6,x,h/2,z,'#a9a296',0,12);if(h>4){cyl(A,.36,.24,.18,x,h-.2,z,c,0,20);box(A,.80,.12,.80,x,h-.05,z,c);box(A,.80,.03,.82,x,h+.02,z,g)}}
  if(i!==2&&i!==1){box(A,4.7,.30,.62,0,4.80,z,c);box(A,4.9,.07,.74,0,4.99,z,g);for(let j=-5;j<=5;j++)box(A,.16,.20,.66,j*.42,4.80,z,'#bdb5a8');for(const s of[-1,1])box(A,2.55,.12,.6,s*1.2,5.33,z,c,-s*.26)}},
 obelisk(A,z,i){const c='#a5814c',g='#ffcf5a';for(const s of[-1,1]){const x=s*1.8;put(A,new T.CylinderGeometry(.24,.42,4.1,4,1),c,M(x,2.15,z,0,.785,0));put(A,new T.ConeGeometry(.245,.42,4,1),'*#c8882a',M(x,4.41,z,0,.785,0));box(A,.86,.22,.86,x,.11,z,'#6e5434');for(let j=0;j<9;j++){const y=.75+j*.36,w=.30-.021*j;box(A,[.16,.09,.20,.12][j%4],.045,.02,x,y,z+.29-.0165*j*.9,g);box(A,.045,.14,.02,x+(j%3-1)*.07,y+.13,z+.28-.0165*j*.9,g)}
   if(i%2===0){box(A,.30,.34,1.05,s*1.04,.17,z+.5,'#6e5434');box(A,.18,.26,.72,s*1.04,.47,z+.42,'#17131f');box(A,.12,.34,.14,s*1.04,.70,z+.78,'#17131f',0,0,.2);box(A,.11,.12,.28,s*1.04,.92,z+.90,'#17131f');for(const e of[-1,1])put(A,new T.ConeGeometry(.032,.20,5),'#17131f',M(s*1.04+e*.035,1.06,z+.80));box(A,.13,.05,.16,s*1.04,.80,z+.80,g)}}},
 stone(A,z,i){const c='#6a7390',r=['*#7fd0ff','*#7fd0ff'];for(const s of[-1,1]){const x=s*1.8,h=3.9-(i%2)*.7;put(A,new T.CylinderGeometry(.22,.40,h,5,1),c,M(x,h/2,z,0,.4*s+i,s*.05,V(1.25,1,.62)));put(A,new T.ConeGeometry(.23,.55,5),c,M(x-s*.10,h+.2,z,0,.4*s+i,s*.18,V(1.25,1,.62)));for(let j=0;j<5;j++){const y=.8+j*.56;if(y>h-.4)break;const X=x-s*.02*j;box(A,.03,.34,.02,X,y,z+.245-.012*j,r[0]);box(A,.03,.20,.02,X+.06,y+[.08,-.04,.1][j%3],z+.245-.012*j,r[1],[.9,-.9,.7][j%3]);if(j%2)box(A,.03,.18,.02,X-.05,y-.05,z+.245-.012*j,r[1],-.8)}
   for(let j=0;j<3;j++)put(A,new T.DodecahedronGeometry(.16+.1*((j*7+i)%3)/2,0),'#4b5268',M(x+(j-1)*.42*s+.12,.05,z+.5-(j%2)*.7,j,i,j))}if(i%2===0){box(A,4.4,.30,.40,0,4.06,z,c,.02);}}
};
const propMat=new T.ShaderMaterial({uniforms:{...U},vertexColors:true,vertexShader:'varying vec3 w,n,c;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);c=color;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:'varying vec3 w,n,c;'+GL+`void main(){float e=smoothstep(1.2,2.6,max(c.r,max(c.g,c.b)));vec3 N=normalize(n),V=normalize(cameraPosition-w);N.y*=fy;float hy=w.y*fy;
 vec3 q=c*(mid*(.42+.34*N.y)+lit*.34*max(0.,dot(N,normalize(vec3(-.45,.55,.8))))+hor*.55*max(0.,dot(N,normalize(vec3(.2,.35,-1.))))+ac*.75*exp(-hy*1.1)*max(0.,.6+N.z*.4)*exp(w.z*.13));q+=hor*pow(1.-abs(dot(N,V)),3.)*.35;q=mix(q,c*(.85+.15*sin(t*2.+w.z*3.+w.x)),e);
 float ds=length(cameraPosition-w);q=mix(q,mix(fog*.8,hor*.45,smoothstep(3.6,.0,hy)*.40),(1.-exp(-max(0.,ds-7.5)*.062))*(1.-e*.7));gl_FragColor=vec4(q,1.);}`}),sets={};
const mkSet=k=>{if(sets[k])return sets[k];const A=parts();ZS.forEach((z,i)=>SETS[k](A,z,i));const g=new T.BufferGeometry();for(const [n,a] of[['position',A.p],['normal',A.n],['color',A.c]])g.setAttribute(n,new T.Float32BufferAttribute(a,3));const m=new T.Mesh(g,propMat);m.visible=false;m.frustumCulled=false;root.add(m);return sets[k]=m};
const SETOF={2:'torii',3:'torii',5:'torii',0:'torii',10:'torii',20:'column',21:'column',22:'obelisk',23:'stone',24:'stone'};let curSet=null;

// ---------- 背の光輪 ----------
const haU={...U,k:{value:0},a:{value:1}},halo=new T.Mesh(new T.PlaneGeometry(3.2,3.2),new T.ShaderMaterial({uniforms:haU,transparent:true,depthWrite:false,...ADD,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k,a;'+GL+`float sg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,w=p-a;return length(w-e*clamp(dot(w,e)/(dot(e,e)+1e-4),0.,1.));}
 void main(){float r=length(v),an=atan(v.y,v.x);float grow=smoothstep(0.,1.,k*1.3-r*.3);vec3 gold=mix(vec3(1.,.74,.32),lit,.25);float l=0.;
 l+=exp(-abs(r-.93)*190.)*.8+exp(-abs(r-.90)*320.)*.5+exp(-abs(r-.70)*240.)*.6;
 // 刻まれた文字の輪
 float A=an+t*.10,s=floor(A*36./6.2832);vec2 q=vec2(fract(A*36./6.2832)-.5,(r-.80)/.055);float h=h2(vec2(s,3.));q.x*=1.6;float x0=(floor(h*3.)-1.)*.2,d=sg(q,vec2(x0,-.8),vec2(x0,.8));for(int i=0;i<3;i++){float a1=h2(vec2(s+float(i)*7.3,4.)),a2=h2(vec2(s+float(i)*3.1,5.)),a3=h2(vec2(s+float(i)*5.7,6.));d=min(d,sg(q,vec2(x0,floor(a1*4.)*.5-.75),vec2((a2<.5?-1.:1.)*.4,floor(a3*4.)*.5-.75)));}l+=smoothstep(.14,.04,d)*.55*step(abs(q.y),1.15);
 // 外へ伸びる光条
 float B=an-t*.05;float ry=pow(abs(cos(B*12.)),60.)*smoothstep(1.,.93,r)*smoothstep(.62,.72,r)*0.+pow(abs(cos(B*8.)),220.)*smoothstep(1.,.5,r)*smoothstep(.30,.5,r)*.55;l+=ry;
 vec3 c=gold*l*(.85+.15*sin(t*1.4))+ac*exp(-pow((r-.80)*6.,2.))*.16+lit*exp(-r*r*5.)*.10;gl_FragColor=vec4(c*grow*a*smoothstep(1.,.985,r),1.);}`}));halo.position.set(0,2.06,-1.35);halo.renderOrder=1;root.add(halo);

// ---------- 神 ----------
const GN=[0,2,3,5,10,20,21,22,23,24],RT={0:.811,2:.811,3:.811,5:.811};
// 高さ・左右・上下の置き方（絵ごとに顔の位置が違うので合わせる）
const FIT={0:[3.1,-.10,0],2:[3.15,-.06,0],3:[3.2,-.10,0],5:[3.2,-.10,0],10:[2.95,.0,.06],20:[2.85,.16,.0],21:[3.65,.16,-.42],22:[3.05,.0,.02],23:[2.95,.02,.02],24:[2.9,.02,.0]};
const DT={value:null},gg=new T.PlaneGeometry(1,1,72,80);
const mkGod=()=>{const u={...U,m:{value:null},dt:DT,dr:{value:new T.Vector4(0,0,1,1)},k:{value:0},am:{value:.62},sd:{value:rnd(0,9)}};const m=new T.Mesh(gg,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
 vertexShader:'varying vec2 v;varying float z;uniform sampler2D dt;uniform vec4 dr;uniform float am,t;void main(){v=uv;float e=smoothstep(0.,.10,uv.x)*smoothstep(1.,.90,uv.x)*smoothstep(0.,.10,uv.y)*smoothstep(1.,.92,uv.y);z=texture2D(dt,dr.xy+clamp(uv,.01,.99)*dr.zw).r;vec3 p=position;p.y+=(uv.y*uv.y)*.006*sin(t*1.5);p.x+=(uv.y-.3)*.004*sin(t*.9);vec4 w=modelMatrix*vec4(p,1.);w.z+=(mix(.35,z,e)-.35)*am;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'varying vec2 v;varying float z;uniform sampler2D m;uniform float k,sd;'+GL+`void main(){vec2 u=v;float far=smoothstep(.30,.62,length((v-vec2(.5,.52))*vec2(1.,.9)))*(1.-smoothstep(.55,.95,z));u+=far*vec2(sin(t*1.25+v.y*7.+v.x*3.),cos(t*1.05+v.x*6.))*vec2(.0055,.0035);
 vec4 c=texture2D(m,u);float a=c.a;
 // 現れるとき：光の縁をひいて結ばれる
 float n=ns(v*7.+sd)*.55+ns(v*19.+sd)*.3+(1.-v.y)*.15;float b=k*1.35-n;a*=smoothstep(0.,.05,b);if(a<.004)discard;vec3 q=c.rgb;q+=mix(lit,ac,.5)*smoothstep(.22,0.,b)*(1.-smoothstep(.85,1.,k))*1.5;
 // 背の日輪からの逆光が輪郭にまわる
 float al=min(min(texture2D(m,u+vec2(.016,.004),2.5).a,texture2D(m,u+vec2(-.016,.004),2.5).a),texture2D(m,u+vec2(0.,.016),2.5).a);q+=mix(hor,lit,.4)*pow(1.-al,2.)*a*.42*smoothstep(.05,.3,v.y);
 // 足元は水煙に溶ける
 float w=smoothstep(.24,.02,v.y+.05*sin(v.x*9.+t*.7));q=mix(q,fog*1.1,w*.55);gl_FragColor=vec4(q,a);}`}));m.renderOrder=3;m.visible=false;m.frustumCulled=false;root.add(m);return m};
const gods=[mkGod(),mkGod()];let gi=0,cur=null;
const load=id=>tex('art/god/'+id+'.webp');
const place=(m,id)=>{const [h,x,y]=FIT[id],r=RT[id]||.953,i=GN.indexOf(id);m.scale.set(h*r,h,1);m.position.set(x,h/2-.20+y,0);m.userData.x=x;m.material.uniforms.dr.value.set((i%5)/5,1-(Math.floor(i/5)+1)/2,.2,.5)};

// ---------- 水面（映り込みは、上下を逆にした世界を先に描いて使う） ----------
const rf=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:0}),wU={...U,rf:{value:rf.texture},rs:{value:new T.Vector2(1,1)},rp:{value:new T.Vector3(0,0,-9)}};
const water=new T.Mesh(new T.PlaneGeometry(90,60),new T.ShaderMaterial({uniforms:wU,vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'varying vec3 w;uniform sampler2D rf;uniform vec2 rs;uniform vec3 rp;'+GL+`void main(){vec2 p=w.xz;float ds=length(cameraPosition-w);vec2 e=vec2(.05,0.);
 #define HH(q) (ns((q)*vec2(1.1,3.2)+vec2(t*.22,t*.42))*.6+ns((q)*vec2(3.1,8.)-vec2(t*.4,-t*.6))*.28)
 float h=HH(p);vec2 g=vec2(HH(p+e.xy)-h,HH(p+e.yx)-h)/e.x;
 // 神の足元から広がる波紋と、触れたところの波紋
 float r=length(p*vec2(1.,1.25));g+=normalize(p+1e-3)*cos(r*8.-t*2.4)*exp(-r*.75)*.42;float rr=length(p-rp.xy),ra=t-rp.z;g+=normalize(p-rp.xy+1e-3)*cos(rr*14.-ra*9.)*exp(-pow((rr-ra*1.5)*2.4,2.))*exp(-ra*1.3)*2.2;
 vec2 u=gl_FragCoord.xy/rs+g*vec2(.011,.017)/(1.+ds*.10);vec3 R=texture2D(rf,clamp(u,.002,.998)).rgb;vec3 V=normalize(cameraPosition-w);float f=mix(.50,1.,pow(1.-clamp(V.y,0.,1.),2.2));vec3 c=mix(wat,R,f);c+=lit*pow(clamp(.5+g.y*.35+g.x*.15,0.,1.),14.)*.50*exp(-ds*.05)*smoothstep(2.5,7.5,ds);c+=ac*exp(-r*r*.55)*.10;
 c=mix(c,hor*.36+fog*.2,1.-exp(-max(0.,ds-9.)*.045));gl_FragColor=vec4(c,1.);}`}));water.rotation.x=-Math.PI/2;water.position.z=-22;H.add(water);

// ---------- 水煙 ----------
const mist=[[0,.42,.75,7,1.5,.42],[0,.35,-1.0,9,1.7,.45],[0,.55,-5,16,2.6,.5]].map(([x,y,z,w,h,a],i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({uniforms:{...U,a:{value:a},s:{value:i*7.3}},transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float a,s;'+GL+'void main(){float n=fb(vec2(v.x*4.+s+t*.05,v.y*1.8-t*.03));float q=smoothstep(.28,.85,n)*smoothstep(1.,.35,v.y)*smoothstep(0.,.18,v.y)*smoothstep(0.,.2,v.x)*smoothstep(1.,.8,v.x);gl_FragColor=vec4(mix(fog,hor,.32)*.85,q*a);}'}));m.position.set(x,y,z);m.renderOrder=i?2:4;root.add(m);return m});

// ---------- 舞う粒 ----------
const PN=130,pu={...U,kd:{value:1},h:{value:600},a:{value:1}},pg=new T.BufferGeometry();{const a=new Float32Array(PN*4);for(let i=0;i<PN*4;i++)a[i]=rand();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(PN*3),3));pg.setAttribute('sd',new T.BufferAttribute(a,4))}
const pts=new T.Points(pg,new T.ShaderMaterial({uniforms:pu,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
 vertexShader:'attribute vec4 sd;varying vec4 q;uniform float kd,h;'+GL+`void main(){float s=sd.w,T1=t*(.05+.07*s);float up=kd<2.5||kd>3.5?1.:-1.;float f=fract(sd.y+up*T1*(kd<.5?1.5:kd<1.5?.45:kd<2.5?.8:kd<3.5?.75:.35));vec3 p=vec3((sd.x-.5)*7.5,f*5.2,mix(-6.,3.2,sd.z));
 p.x+=sin(t*(.5+s)+sd.x*40.)*(kd<.5?.30:kd>2.5&&kd<3.5?.7:.16);if(kd>2.5&&kd<3.5)p.x+=(1.-f)*1.4;p.z+=cos(t*.4+s*30.)*.2;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float z=kd<.5?.045+.05*s:kd<1.5?.03+.05*s:kd<2.5?.05+.11*s*s:kd<3.5?.11+.09*s:.05+.14*s*s;gl_PointSize=z*h/-m.z;q=vec4(smoothstep(0.,.08,f)*smoothstep(1.,.8,f)*smoothstep(-.6,-1.6,m.z),sd.x,s,t*(1.+s*2.)*(sd.x>.5?1.:-1.)+sd.y*20.);}`,
 fragmentShader:'varying vec4 q;uniform float kd,a;'+GL+`void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);vec4 o=vec4(0.);
 if(kd<.5)o=vec4(mix(vec3(1.,.32,.06),vec3(1.,.8,.35),q.z)*exp(-r*r*5.)*2.4*(.5+.5*sin(t*9.+q.y*50.)),0.);
 else if(kd<1.5)o=vec4(lit*exp(-r*r*6.)*1.7*pow(.5+.5*sin(t*(2.+q.z*4.)+q.y*60.),3.),0.);
 else if(kd<2.5){float e=smoothstep(1.,.86,r);float rim=smoothstep(.55,.95,r)*e;float hi=exp(-dot(p-vec2(-.35,-.4),p-vec2(-.35,-.4))*18.);o=vec4(lit*(rim*.55+hi*1.1+.05*e),rim*.12);}
 else if(kd<3.5){float c=cos(q.w),s=sin(q.w);p=mat2(c,s,-s,c)*p;p.y*=1.9+.9*sin(q.w*.7);float e=smoothstep(1.,.84,length(p)+.35*abs(p.x)*step(0.,p.x));vec3 g=mix(vec3(.20,.55,.12),vec3(.85,.85,.22),q.z)*(.65+.35*step(0.,p.y));o=vec4(g*e,e);}
 else o=vec4(mix(ac,lit,q.z)*exp(-r*r*4.)*.85*(.6+.4*sin(t*1.3+q.y*40.)),0.);
 gl_FragColor=o*q.x*a;}`}));pts.frustumCulled=false;pts.renderOrder=5;root.add(pts);

// ---------- 視点 ----------
export const eye={x:0,y:1.45,z:6.5,ty:1.13,yaw:0,pitch:0},aim={x:0,y:0};const HOME={x:0,y:1.45,z:6.5,ty:1.13};
const size=()=>{const q=view.q*.5;rf.setSize(Math.max(8,Math.round(view.w*q)),Math.max(8,Math.round(view.h*q)));wU.rs.value.set(Math.round(view.w*view.q),Math.round(view.h*view.q));cam.aspect=view.w/view.h;cam.fov=cam.aspect<.5?40+(.5-cam.aspect)*30:40;cam.updateProjectionMatrix();pu.h.value=view.h*view.q/(2*Math.tan(cam.fov*Math.PI/360))};onSize.push(()=>on&&size());
let on=0,lastQ=0,nextFl=4;
export const world={cam,root,get on(){return on},get id(){return cur},
 draw(rt){if(lastQ!==view.q){lastQ=view.q;size()}const px=eye.x+aim.x*1.0,py=eye.y+aim.y*.35;cam.position.set(px,py,eye.z);cam.lookAt(px*.18,eye.ty,0);cam.updateMatrixWorld();skyU.ip.value.copy(cam.projectionMatrixInverse);skyU.iv.value.copy(cam.matrixWorld);
  water.visible=false;root.scale.y=-1;U.fy.value=-1;R.setRenderTarget(rf);R.clear();R.render(H,cam);root.scale.y=1;U.fy.value=1;water.visible=true;R.setRenderTarget(rt);R.clear();R.render(H,cam)},
 async ready(){if(DT.value)return;const d=await tex('art/god/depth.webp',false);if(d){d.generateMipmaps=false;d.minFilter=T.LinearFilter;d.needsUpdate=true;DT.value=d}},
 show(v){on=v;view.world=v?world:null;if(v)size()},preload:load,
 mood(type,snap){const m=MOOD[type]||MOOD['天象'];KEYS.forEach((k,i)=>{PT[k].set(m[i]);if(snap)P[k].value.copy(PT[k])});world.part=m[6];if(snap)pu.kd.value=m[6];world.type=type},
 accent(c){acT.set(c)},
 gate(k,snap){const m=mkSet(k);if(curSet===m)return;const o=curSet;curSet=m;m.visible=true;if(snap){m.position.y=0;if(o)o.visible=false;return}m.position.y=-6;if(o)tw(.45,q=>o.position.y=-6*ei(q)).then(()=>{if(curSet!==o)o.visible=false});anim(.3,()=>{},()=>tw(.75,q=>{if(curSet===m)m.position.y=-6*(1-eo(q))}))},
 // 神を呼ぶ：dir は現れる向き（-1/1）、0 はその場で
 async god(id,dir=0,snap){const old=gods[gi];if(id==null){cur=null;if(old.visible){const u=old.material.uniforms;tw(.4,k=>u.k.value=1-k).then(()=>{if(cur==null)old.visible=false})}anim(.4,k=>haU.a.value=1-.55*k);return}
  if(cur===id)return;cur=id;const t=await load(id);if(cur!==id||!t)return;gi^=1;const m=gods[gi],u=m.material.uniforms;u.m.value=t;place(m,id);m.visible=true;u.sd.value=rnd(0,9);haU.a.value=1;if(snap){u.k.value=1;haU.k.value=1;if(old!==m)old.visible=false;return}
  if(old.visible&&old!==m){const o=old.material.uniforms,x0=old.position.x;tw(.34,k=>{o.k.value=1-k;old.position.x=x0-dir*1.4*ei(k)}).then(()=>{if(gods[gi]!==old)old.visible=false})}
  haU.k.value=0;u.k.value=0;tw(.9,k=>haU.k.value=k);await tw(.85,k=>{if(cur===id){u.k.value=k;m.position.x=m.userData.x+dir*1.1*(1-eo(k))}})},
 setGate:id=>world.gate(SETOF[id]||'torii'),ripple(x,z){wU.rp.value.set(x,z,uT.value)},home:HOME,
 async fly(to,d=.6,e=io){const a={...eye};await tw(d,k=>{const q=e(k);for(const n in to)eye[n]=a[n]+(to[n]-a[n])*q})}};
tick.push((dt,raw)=>{if(!on)return;const k=1-Math.exp(-raw*3.2);for(const n of KEYS)P[n].value.lerp(PT[n],k);U.ac.value.lerp(acT,k);if(pu.kd.value!==world.part){pu.a.value-=raw*3;if(pu.a.value<=0){pu.a.value=0;pu.kd.value=world.part}}else pu.a.value=Math.min(1,pu.a.value+raw*2);
 // 天象の空では、ときどき雲の奥が光る
 U.fl.value*=Math.exp(-raw*6);if(world.type==='天象'){nextFl-=raw;if(nextFl<0){U.fl.value=rnd(.5,1.1);nextFl=rand()<.4?.12:rnd(3,7)}}});
export {GN};
