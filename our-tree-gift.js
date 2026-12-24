// 礼盒：把拍立得/贺卡装进盒子、挂上树、点开再看
// 盒子的包装纸和卡片同一套颜色花纹；系盒子的还是那根红线。图存在 IndexedDB cardmaker/kv 的 gift:<id>
// 支持传入临时预览配置（previewStyle + previewBlob）不入库预览，以及随时跳过动画、返回修改、外部取消中止旧回调。
import * as T from './lib/three/three.module.min.js';
const P=window.cardPaper,LS='ourtree.gifts',ease=t=>1-Math.pow(1-t,3),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
export const meta=()=>{try{return JSON.parse(localStorage.getItem(LS))||{}}catch{return{}}};
const blob=id=>new Promise(ok=>{try{const r=indexedDB.open('cardmaker',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=()=>ok(null);
 r.onsuccess=()=>{const q=r.result.transaction('kv').objectStore('kv').get('gift:'+id);q.onsuccess=()=>{r.result.close();ok(q.result||null)};q.onerror=()=>ok(null)}}catch{ok(null)}});
const W=1.5,HH=1.0,TH=.045,LH=.27;
function paper(m,side,rep){const S=512,k=document.createElement('canvas');k.width=k.height=S;const g=k.getContext('2d'),base=side=='lid'?m.b:m.a;g.fillStyle=base;g.fillRect(0,0,S,S);
 if(side!='lid')P.paintPat(g,m.pa,0,0,S,S,P.patInk(base,m.p),(m.pa=='half'?1.3:1.55)*(m.dens||1),1);
 const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep);t.anisotropy=4;return t}
const tube=(pts,r,mat,closed=false,seg=90)=>{const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed,'centripetal'),seg,r,10,closed),mat);o.castShadow=true;return o};

/* 一只盒子：盒身空心，盖子单独一组，红线三段（两圈加一个结） */
export function makeBox(m){
 const mat=(o)=>new T.MeshStandardMaterial({roughness:.72,envMapIntensity:.8,...o}),body=mat({map:paper(m,'body',[1,HH/W])}),inn=mat({color:P.mixc(m.a,'#ffffff',.45)}),lid=mat({color:m.b}),linn=mat({color:P.mixc(m.b,'#ffffff',.25)});
 const box=new T.Group(),cap=new T.Group(),line=new T.Group(),add=(g,w,h,d,x,y,z,mt)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 for(const s of[-1,1]){const out=s>0?[body,inn]:[inn,body];add(box,TH,HH,W,s*(W-TH)/2,HH/2,0,[out[0],out[1],inn,inn,inn,inn]);add(box,W-TH*2,HH,TH,0,HH/2,s*(W-TH)/2,[inn,inn,inn,inn,out[0],out[1]])}
 for(const s of[-1,1]){const f=new T.Mesh(new T.PlaneGeometry(W,HH),body);f.position.set(0,HH/2,s*(W/2+.002));if(s<0)f.rotation.y=Math.PI;f.castShadow=true;f.receiveShadow=true;box.add(f)}
 add(box,W-TH,TH,W-TH,0,TH/2,0,inn);
 const L=W+.09;add(cap,L,TH,L,0,LH-TH/2,0,[lid,lid,lid,linn,lid,lid]);for(const s of[-1,1]){add(cap,TH,LH,L,s*(L-TH)/2,LH/2,0,s>0?[lid,linn,lid,lid,lid,lid]:[linn,lid,lid,lid,lid,lid]);add(cap,L-TH*2,LH,TH,0,LH/2,s*(L-TH)/2,s>0?[lid,lid,lid,lid,lid,linn]:[lid,lid,lid,lid,linn,lid])}
 cap.position.y=HH-LH+TH;
 const red=mat({color:'#c4141f',roughness:.6}),h=L/2+.018,top=HH+TH+.02,bot=-.012,r=.026,c=.035;
 const ring=a=>{const q=[[0,top],[h-c,top],[h,top-c],[h,HH/2],[h,bot+c],[h-c,bot],[0,bot],[-h+c,bot],[-h,bot+c],[-h,HH/2],[-h,top-c],[-h+c,top]];return tube(q.map(([u,y])=>a?[0,y,u]:[u,y,0]),r,red,true,160)};
 const bow=new T.Group();bow.add(tube([[0,0,0],[-.2,.2,.05],[-.47,.21,.09],[-.5,.05,.09],[-.24,-.0,.04],[0,0,0]],r,red),tube([[0,0,0],[.2,.22,.05],[.46,.24,.08],[.5,.07,.08],[.24,.0,.04],[0,0,0]],r,red),tube([[0,.01,0],[-.1,.02,.2],[-.26,-.0,.36],[-.3,.02,.5]],r,red,false,40),tube([[0,.01,0],[.12,.03,.18],[.2,-.0,.36],[.34,.02,.46]],r,red,false,40));
 const kn=new T.Mesh(new T.SphereGeometry(.055,18,14),red);kn.scale.y=.8;bow.add(kn);bow.position.y=top+.02;line.add(ring(0),ring(1),bow);
 const all=new T.Group();all.add(box,cap,line);all.userData={cap,line,bow,rings:[line.children[0],line.children[1]],capY:cap.position.y};return all}

/* 挂在树上的小盒子，环顶在 y=0 */
export const ornament=(m,hang)=>{const b=makeBox(m),g=new T.Group();b.scale.setScalar(.44);b.position.y=-.28;b.rotation.y=.5;g.add(b);return hang(g,.29)};

/* 一张透明底的图 → 带白边、有厚度的小饼干。返回一个造挂件的函数，贴图共用 */
export function cookie(img){
 const E=15,k=420/Math.max(img.width,img.height),w=Math.round(img.width*k),h=Math.round(img.height*k),mk=()=>{const c=document.createElement('canvas');c.width=w+E*2+4;c.height=h+E*2+4;return c};
 const sil=mk(),g=sil.getContext('2d');for(let i=0;i<28;i++){const a=i/28*Math.PI*2;g.drawImage(img,E+2+Math.cos(a)*E,E+2+Math.sin(a)*E,w,h)}g.drawImage(img,E+2,E+2,w,h);
 const d=g.getImageData(0,0,sil.width,sil.height),p=d.data;for(let i=3;i<p.length;i+=4){p[i-3]=p[i-2]=p[i-1]=255;p[i]=p[i]>215?255:0}g.putImageData(d,0,0);
 const art=mk(),q=art.getContext('2d');q.drawImage(sil,0,0);q.globalCompositeOperation='source-atop';q.drawImage(img,E+2,E+2,w,h);
 const tx=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t},A=tx(art),S=tx(sil),W=sil.width/Math.max(sil.width,sil.height),Hh=sil.height/Math.max(sil.width,sil.height),geo=new T.PlaneGeometry(W,Hh);
 const M=(map,color)=>new T.MeshStandardMaterial({map,color,roughness:.85,envMapIntensity:.35,alphaTest:.5}),f=M(A,'#ffffff'),b=M(S,'#dfe6ef');
 return()=>{const o=new T.Group();for(let i=0;i<7;i++){const m=new T.Mesh(geo,b);m.position.z=-.036+i*.012;m.castShadow=i==3;o.add(m)}const a=new T.Mesh(geo,f),z=new T.Mesh(geo,f);a.position.z=.062;z.position.z=-.062;z.rotation.y=Math.PI;a.receiveShadow=true;o.add(a,z);b.side=T.DoubleSide;const s=new T.Group();s.add(o);o.position.y=.385-Hh/2;s.scale.setScalar(1.3);return s}}

let ui,R0,sc,cam,cur=null,opening=false,closing=false,closeTimer=0;
export function releaseBox(box){
 const materials=new Set();
 box.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of [].concat(o.material))materials.add(m)});
 for(const m of materials){m.map?.dispose();m.dispose()}
}

function stage(){
 if(ui)return;ui=document.createElement('div');ui.id='pack';ui.hidden=true;ui.innerHTML='<canvas></canvas><p></p><div class="b"></div>';document.body.append(ui);
 const st=document.createElement('style');st.textContent=`#pack{position:fixed;inset:0;z-index:25;opacity:0;transition:opacity .22s ease;background:#cbd6e3f2}.night #pack{background:#0c1424f2}#pack[hidden]{display:none}#pack.on{opacity:1}#pack canvas{position:absolute;touch-action:none}
 #pack p{position:absolute;left:20px;right:20px;bottom:calc(92px + env(safe-area-inset-bottom));background:#ffffffed;color:#33475f;border-radius:24px;padding:11px 18px;width:fit-content;margin:0 auto;text-align:center;font-size:15px;letter-spacing:.05em;pointer-events:none;transition:opacity .2s}
 .night #pack p{background:#1f2e47ed;color:#dce6f4}
 #pack .b{position:absolute;left:16px;right:16px;bottom:calc(24px + env(safe-area-inset-bottom));display:flex;justify-content:center;flex-wrap:wrap;gap:10px;transition:opacity .2s}
 #pack .b button{height:46px;padding:0 20px;border-radius:23px;font-size:15px;background:#fff;color:#2c425b;box-shadow:0 4px 14px rgba(38,60,86,.16)}
 #pack .b button.primary{background:#b4232f;color:#fff}
 .night #pack .b button{background:#22314b;color:#dce6f4}
 .night #pack .b button.primary{background:#b4232f;color:#fff}
 #pack .b:empty{pointer-events:none}#pack p:empty{display:none}`;document.head.append(st);
 R0=new T.WebGLRenderer({canvas:ui.firstChild,antialias:true,alpha:true});R0.shadowMap.enabled=true;R0.shadowMap.type=T.PCFSoftShadowMap;R0.toneMapping=T.ACESFilmicToneMapping;R0.toneMappingExposure=1.08;
 sc=new T.Scene();cam=new T.PerspectiveCamera(28,1,.1,40);
 const e=new T.Scene();e.background=new T.Color('#a9b9cd');for(const[c,i,x,y,z,w,h]of[['#ffffff',4,-5,6,4,4,4],['#dbe8ff',2,6,2,2,2,6],['#ffe2cf',1.6,3,1,-6,5,3]]){const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));o.position.set(x,y,z);o.lookAt(0,0,0);e.add(o)}
 sc.environment=new T.PMREMGenerator(R0).fromScene(e,.03).texture;sc.environmentIntensity=.75;
 const l=new T.DirectionalLight('#fff7ef',2.3);l.position.set(-3,6.5,4.5);l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-3,right:3,top:4,bottom:-2});l.shadow.radius=6;l.shadow.normalBias=.03;sc.add(l,new T.HemisphereLight('#f1f5ff','#b2bccb',.9));
 const f=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({opacity:.2}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;sc.add(f);
}
function fit(){const w=innerWidth,h=innerHeight,c=ui.firstChild;R0.setPixelRatio(Math.min(devicePixelRatio||1,3));R0.setSize(w,h);cam.aspect=w/h;const v=Math.tan(cam.fov*Math.PI/360),d=Math.max(5.0/2/v,2.7/2/v/cam.aspect);cam.position.set(0,2.0+d*.17,d);cam.lookAt(0,1.62,0);cam.updateProjectionMatrix();c.style.inset='0'}
const say=(t='')=>{const p=ui.children[1];p.style.opacity=t?1:0;if(t)p.textContent=t};
const btns=a=>{const b=ui.children[2];b.innerHTML='';for(const item of a){const[t,f,cls]=item;const x=document.createElement('button');x.type='button';x.textContent=t;if(cls)x.className=cls;x.onclick=f;b.append(x)}};

async function begin(id,override){
 if(cur||opening||closing)return null;
 opening=true;
 try{return await setup(id,override)}finally{opening=false}
}

async function setup(id,override){
 stage();fit();
 const m=override?.style||meta()[id];if(!m)return null;
 const j=override?.blob!==undefined?override.blob:(override?.imgUrl?null:await blob(id));
 let tex;
 if(override?.imgUrl){
  try{tex=await new T.TextureLoader().loadAsync(override.imgUrl)}catch{}
 }else if(j){
  const u=URL.createObjectURL(j);try{tex=await new T.TextureLoader().loadAsync(u)}catch{}setTimeout(()=>URL.revokeObjectURL(u),4000);
 }
 if(!tex){const k=document.createElement('canvas');k.width=600;k.height=798;const g=k.getContext('2d');g.fillStyle=m.a;g.fillRect(0,0,600,798);g.fillStyle='#fff';g.textAlign='center';g.font='italic 44px Georgia,serif';g.fillText(m.t1||'',300,400,540);g.font='22px Georgia,serif';g.fillText(m.t2||'',300,450);tex=new T.CanvasTexture(k)}
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;   // 卡片上有小字，缩小贴图会糊
 const card=new T.Mesh(new T.PlaneGeometry(...(q=>q>2.0/2.66?[2.0,2.0/q]:[2.66*q,2.66])(tex.image.width/tex.image.height)),new T.MeshBasicMaterial({map:tex,toneMapped:false,side:2,transparent:true,alphaTest:.03}));
 card.castShadow=true;card.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.5});
 const box=makeBox(m);box.rotation.y=.42;sc.add(box,card);
 cur={id,style:m,box,card,u:box.userData,blob:j,tw:[],alive:true,aborted:false,onAbort:null};
 ui.hidden=false;ui.offsetWidth;ui.classList.add('on');
 let last=performance.now();
 const owner=cur;
 const loop=now=>{
  if(owner!==cur||!owner.alive)return;
  if(!cur.tw.length&&now-last<32){requestAnimationFrame(loop);return}
  const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
  for(const t of[...cur.tw]){
   t.t+=dt;const k=cl((t.t-t.d)/t.n);
   if(t.t>=t.d)t.f(k);
   if(k>=1){const i=cur.tw.indexOf(t);if(i>=0)cur.tw.splice(i,1);t.ok(true)}
  }
  cur.idle&&cur.idle(now/1000);
  R0.render(sc,cam);
  requestAnimationFrame(loop);
 };
 requestAnimationFrame(loop);
 return cur;
}

const tw=(owner,n,f,d=0)=>new Promise(ok=>{
 if(!owner||!owner.alive||owner.aborted){ok(false);return}
 owner.tw.push({t:0,n,d,f,ok});
});

function clearTweens(owner){
 if(!owner)return;
 const list=owner.tw.splice(0);
 for(const t of list)t.ok(false);
}

function end(){
 if(!cur)return;
 const c=cur;c.alive=false;cur=null;
 clearTweens(c);
 const el=ui.firstChild;el.onpointerdown=el.onpointermove=el.onpointerup=el.onpointercancel=null;
 closing=true;ui.classList.remove('on');btns([]);say();
 clearTimeout(closeTimer);
 closeTimer=setTimeout(()=>{
  ui.hidden=true;sc.remove(c.box,c.card);
  c.card.material.map.dispose();c.card.geometry.dispose();c.card.material.dispose();c.card.customDepthMaterial.dispose();
  releaseBox(c.box);R0.clear();closing=false;
 },220);
}

export function cancel(){
 if(!cur)return false;
 const c=cur;
 c.aborted=true;
 const fn=c.onAbort;c.onAbort=null;
 clearTweens(c);
 end();
 if(fn)fn();
 return true;
}

const thread=(owner,k)=>{const u=owner.u;u.line.visible=k>0;u.rings.forEach((r,i)=>{const n=r.geometry.index.count,q=cl(k*2.6-i*.7);r.geometry.setDrawRange(0,Math.floor(n*q/3)*3)});const b=ease(cl((k-.68)/.32));u.bow.scale.setScalar(Math.max(.001,b))};
const IN={y:.5,s:.36},UP={y:2.72,s:.86};
const put=(owner,y,s,z=0,r=0)=>{const c=owner.card;c.position.set(0,y,z);c.scale.setScalar(s);c.rotation.set(0,r,0)};
const lid=(owner,k)=>{const c=owner.u.cap,a=Math.sin(k*Math.PI);c.position.set(mix(-1.18,0,k)-a*.12,mix(.60,owner.u.capY,k)+a*1.0,mix(-.42,0,k));c.rotation.set(0,mix(-.12,0,k),mix(1.12,0,k))};

/* 预览/装盒动画：支持随时「返回修改」与「跳过动画」，取消或跳过时立刻中止旧回调 */
export async function pack(id,opt={}){
 const c=await begin(id,opt.override);if(!c)return'busy';
 thread(c,0);lid(c,0);put(c,UP.y+1.6,UP.s);c.box.position.y=0;
 let arrived=false,outcome=null,skipping=false;
 const finishNow=(res)=>{
  if(outcome)return;
  outcome=res;
  c.aborted=true;
  clearTweens(c);
  if(goWait)goWait();
  end();
 };
 c.onAbort=()=>{if(!outcome){outcome='back';if(goWait)goWait()}};

 say(opt.previewOnly?'轻点或下滑预览装盒 · 随时可退回修改':'轻点或下滑，把作品放进礼盒');
 tw(c,.32,k=>{if(!arrived&&c.alive)put(c,UP.y+1.6*(1-ease(k)),UP.s);if(k===1)arrived=true});

 const el=ui.firstChild;let y0=null,p=0,goWait=null;
 const wait=new Promise(k=>goWait=k);
 const showActionBtns=(stageName)=>{
  if(stageName==='wait'){
   btns([
    ['返回修改',()=>finishNow('back')],
    [opt.previewOnly?'直接完成预览':'跳过动画',()=>finishNow('skip'),'primary']
   ]);
  }else{
   btns([
    ['返回修改',()=>finishNow('back')],
    ['跳过动画',()=>finishNow('skip')]
   ]);
  }
 };
 showActionBtns('wait');

 const at=v=>{const k=io(v);put(c,mix(UP.y,IN.y,k),mix(UP.s,IN.s,cl(v*1.25)),0,mix(0,.42,k))};
 c.idle=t=>{if(arrived&&y0==null&&p==0&&c.alive)c.card.position.y=UP.y+Math.sin(t*2)*.035};
 el.onpointerdown=e=>{if(!e.isPrimary||!c.alive)return;arrived=true;at(0);p=0;y0=e.clientY;try{el.setPointerCapture(e.pointerId)}catch{}};
 el.onpointermove=e=>{if(y0==null||!c.alive)return;p=cl((e.clientY-y0)/(innerHeight*.38));at(p)};
 el.onpointerup=e=>{
  if(y0==null||!c.alive)return;
  const d=e.clientY-y0;y0=null;
  if(p>.3||Math.abs(d)<7){el.onpointerdown=el.onpointermove=el.onpointerup=el.onpointercancel=null;goWait()}
  else{const f=p;c.tw.push({t:0,n:.25,d:0,f:k=>{if(y0==null&&c.alive){p=f*(1-ease(k));at(p)}},ok(){p=0}})}
 };
 el.onpointercancel=()=>{y0=null;p=0;if(c.alive)at(0)};

 await wait;
 if(outcome||!c.alive)return outcome||'back';
 say('');showActionBtns('anim');
 const f=p;c.idle=null;
 if(!await tw(c,.29*(1-f)+.07,k=>at(mix(f,1,k)))||outcome||!c.alive)return outcome||'back';
 tw(c,.35,k=>{const q=Math.sin(k*Math.PI)*.06*(1-k);c.box.scale.set(1+q,1-q*1.6,1+q)});
 if(!await tw(c,.30,k=>lid(c,io(k)))||outcome||!c.alive)return outcome||'back';
 c.card.visible=false;
 tw(c,.3,k=>{const q=Math.sin(k*Math.PI)*.05;c.box.scale.set(1+q,1-q*1.5,1+q)});
 if(!await tw(c,.48,k=>thread(c,k))||outcome||!c.alive)return outcome||'back';
 if(!await tw(c,.24,k=>{c.box.position.y=Math.sin(k*Math.PI)*.22;c.box.rotation.y=.42+Math.sin(k*Math.PI)*.12})||outcome||!c.alive)return outcome||'back';
 if(opt.previewOnly){
  say('包装好了，随时可以回去再调');
  let doneWait;
  const p2=new Promise(k=>doneWait=k);
  c.onAbort=()=>{if(!outcome){outcome='back';doneWait()}};
  btns([
   ['返回修改',()=>{outcome='back';doneWait()}],
   ['就按这样包',()=>{outcome='confirm';doneWait()},'primary']
  ]);
  await p2;
  end();
  return outcome||'back';
 }
 if(!await tw(c,.24,k=>{const q=io(k);c.box.scale.setScalar(1-q*.72);c.box.position.y=-q*1.1})||outcome||!c.alive)return outcome||'back';
 end();
 return'done';
}

/* 拆：线散开，盖子掀到一边，卡升起来 */
export async function unpack(id,opt={}){
 const c=await begin(id,opt.override);if(!c)return;
 c.onAbort=()=>{opt.onClose?.()};
 thread(c,1);lid(c,1);put(c,IN.y,IN.s,0,.42);c.card.visible=false;
 btns([['关闭',()=>{cancel()}]]);
 if(!await tw(c,.24,k=>{const q=ease(k);c.box.scale.setScalar(mix(.3,1,q));c.box.rotation.y=mix(-.5,.42,q)})||!c.alive)return;
 if(!await tw(c,.28,k=>thread(c,1-k))||!c.alive)return;
 c.card.visible=true;
 if(!await tw(c,.28,k=>lid(c,1-io(k)))||!c.alive)return;
 if(!await tw(c,.44,k=>{const q=io(k);put(c,mix(IN.y,2.22,q),mix(IN.s,1.0,q),mix(0,1.5,q),mix(.42,0,q));c.box.position.set(0,-q*.25,-q*.6)})||!c.alive)return;
 c.idle=t=>{if(c.alive)c.card.rotation.y=Math.sin(t*.9)*.05};
 const extra=(opt.more||[]).map(([t,fn,cls])=>[t,()=>{c.onAbort=null;end();setTimeout(fn,230)},cls]);
 btns([
  ...extra,
  ['存图',async()=>{
   const im=c.card?.material?.map?.image;
   if(!im)return;
   const k=document.createElement('canvas');k.width=im.width;k.height=im.height;
   const g=k.getContext('2d');g.fillStyle=P.mixc('#eef1f4',c.style.b,.16);g.fillRect(0,0,k.width,k.height);g.drawImage(im,0,0);
   const J=await new Promise(o=>k.toBlob(o,'image/jpeg',.93)),f=new File([J],'card.jpg',{type:'image/jpeg'});
   try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name=='AbortError')return}
   const a=document.createElement('a');a.href=URL.createObjectURL(J);a.download='card.jpg';a.click();
  }],
  ['收回去',async()=>{
   btns([]);c.idle=null;c.onAbort=null;
   if(await tw(c,.30,k=>{const q=io(1-k);put(c,mix(IN.y,2.22,q),mix(IN.s,1.0,q),mix(0,1.5,q),mix(.42,0,q));c.box.position.set(0,-q*.25,-q*.6)})){
    if(await tw(c,.22,k=>lid(c,io(k)))){
     c.card.visible=false;
     await tw(c,.22,k=>thread(c,k));
    }
   }
   end();opt.onClose?.();
  },'primary']
 ]);
}

export const busy=()=>!!cur||opening||closing;
addEventListener('resize',()=>{if(cur)fit()});
