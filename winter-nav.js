// 《冬日手记》全局导航菜单与统一返回栈（History API + 草稿落盘保护）
// 入口：雪地写字 / 堆雪人 / 制作拍立得 / 写圣诞贺卡 / 包装礼物 / 装饰圣诞树 / 我的作品
(function(){
const ITEMS=[
 {k:'draw',u:'first-snow.html?mode=draw',label:'雪地写字',icon:'<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>'},
 {k:'snowman',u:'first-snow.html?mode=snowman',label:'堆雪人',icon:'<circle cx="12" cy="7.5" r="3"/><circle cx="12" cy="15.5" r="5"/><path d="M5.5 13 8 14.5M18.5 13 16 14.5"/>'},
 {k:'card',u:'card.html',label:'制作拍立得',icon:'<rect x="4" y="3" width="16" height="18" rx="2"/><rect x="7" y="6" width="10" height="9" rx="1"/><circle cx="12" cy="10.5" r="2.2"/>'},
 {k:'letter',u:'letter-card.html',label:'写圣诞贺卡',icon:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5 12 13l8.5-6.5"/>'},
 {k:'wrap',u:'our-tree.html?open=wrap',label:'包装礼物',icon:'<path d="M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9C8 9 6 3 9 3s3 6 3 6 0-6 3-6 1 6-3 6"/>'},
 {k:'tree',u:'our-tree.html',label:'装饰圣诞树',icon:'<path d="M12 3 6.5 11h3L5.5 17h13l-4-6h3L12 3ZM12 17v4M9.5 21h5"/>'},
 {k:'works',u:'our-tree.html?open=works',label:'我的作品',icon:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5-5 5-2.5-2.5L3 19"/>'}
];

const TRAIL_KEY='winter.trail.v1';
const pathFile=()=>location.pathname.split('/').pop()||'our-tree.html';
function detectActive(){
 const f=pathFile(),q=new URLSearchParams(location.search);
 if(f==='first-snow.html')return q.get('mode')==='snowman'?'snowman':'draw';
 if(f==='card.html')return'card';
 if(f==='letter-card.html')return'letter';
 if(f==='our-tree.html'){
  if(q.get('open')==='wrap')return'wrap';
  if(q.get('open')==='works')return'works';
  return'tree';
 }
 return'tree';
}

const st=document.createElement('style');
st.textContent=`
::view-transition-group(*){animation-duration:.26s;animation-timing-function:cubic-bezier(.22,.88,.32,1)}
::view-transition-old(root),::view-transition-new(root){animation-duration:.22s}
#wnBtn{position:fixed;z-index:20;top:calc(14px + env(safe-area-inset-top,0px));left:14px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.68);background:rgba(229,239,250,.76);color:#3a5572;display:grid;place-items:center;padding:0;cursor:pointer;box-shadow:0 4px 16px rgba(52,78,108,.16);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:transform .1s ease,background .25s,color .25s,opacity .18s;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#wnBtn:active{transform:scale(.91)}
#wnBtn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;display:block}
.night #wnBtn{background:rgba(28,43,68,.78);border-color:rgba(169,195,228,.24);color:#d8e5f5;box-shadow:0 4px 18px rgba(4,10,22,.42)}
body.drawing #wnBtn{opacity:0;pointer-events:none}
#wnMask{position:fixed;inset:0;z-index:30;background:rgba(34,52,74,.22);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .22s ease}
#wnMask.open{opacity:1;pointer-events:auto}
.night #wnMask{background:rgba(4,9,18,.45)}
#wnMenu{position:fixed;z-index:31;top:calc(66px + env(safe-area-inset-top,0px));left:14px;width:min(242px,calc(100vw - 28px));max-height:calc(100dvh - 88px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));overflow-y:auto;display:block;padding:8px;border-radius:20px;background:rgba(229,239,250,.94);border:1px solid rgba(255,255,255,.86);box-shadow:0 14px 36px rgba(38,60,86,.22),inset 0 1px 0 rgba(255,255,255,.7);backdrop-filter:blur(22px) saturate(1.25);-webkit-backdrop-filter:blur(22px) saturate(1.25);color:#2a425b;font:15px/1.2 -apple-system,"PingFang SC","Noto Sans SC",sans-serif;transform-origin:16px 0;transform:translateY(-6px) scale(.96);opacity:0;pointer-events:none;transition:transform .2s cubic-bezier(.2,.85,.3,1),opacity .13s ease}
#wnMenu.open{transform:translateY(0) scale(1);opacity:1;pointer-events:auto}
.night #wnMenu{background:rgba(22,36,58,.90);border-color:rgba(168,195,228,.24);color:#e2ecf8;box-shadow:0 16px 40px rgba(2,7,18,.55),inset 0 1px 0 rgba(255,255,255,.08)}
#wnMenu .wn-hd{display:flex;align-items:center;justify-content:space-between;padding:6px 10px 8px;border-bottom:1px solid rgba(79,108,141,.14);margin-bottom:6px}
.night #wnMenu .wn-hd{border-bottom-color:rgba(190,210,236,.14)}
#wnMenu .wn-title{font:italic 15px Georgia,serif;letter-spacing:.4px;opacity:.88}
#wnMenu .wn-x{width:34px;height:34px;border-radius:50%;border:0;background:transparent!important;color:inherit;display:grid;place-items:center;cursor:pointer;padding:0;opacity:.75;flex:0 0 auto}
#wnMenu .wn-x:active{transform:scale(.9)}
#wnMenu .wn-list{display:flex;flex-direction:column;gap:3px}
#wnMenu .wn-list a{display:flex;align-items:center;justify-content:flex-start;gap:12px;width:100%;height:auto;min-height:44px;padding:0 12px;border-radius:13px;color:inherit;text-decoration:none;white-space:nowrap;transition:background .14s,transform .1s;touch-action:manipulation;-webkit-tap-highlight-color:transparent;font:15px/1.2 -apple-system,"PingFang SC","Noto Sans SC",sans-serif}
#wnMenu .wn-list a:active{transform:scale(.97);background:rgba(105,134,166,.16)}
#wnMenu .wn-list a svg{width:19px;height:19px;flex:0 0 auto;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;opacity:.88;display:block}
#wnMenu .wn-list a span{flex:1;font-size:15px;letter-spacing:.02em;text-align:left;white-space:nowrap}
#wnMenu .wn-list a[aria-current="page"]{background:rgba(93,125,160,.22);color:#1f3852;font-weight:600}
#wnMenu .wn-list a[aria-current="page"]::after{content:"";width:6px;height:6px;border-radius:50%;background:#b4232f;flex:0 0 auto}
.night #wnMenu .wn-list a[aria-current="page"]{background:rgba(128,162,202,.26);color:#ffffff}
#wnMenu .wn-list a.busy{opacity:.55}
#wnToast{position:fixed;z-index:40;left:50%;top:calc(68px + env(safe-area-inset-top,0px));transform:translate(-50%,-10px);max-width:min(90vw,360px);display:flex;align-items:center;gap:10px;padding:10px 16px;border-radius:22px;background:rgba(41,59,80,.92);color:#fff;font:14px/1.35 -apple-system,"PingFang SC",sans-serif;box-shadow:0 8px 24px rgba(18,30,48,.26);opacity:0;pointer-events:none;transition:opacity .2s,transform .22s cubic-bezier(.2,.85,.3,1);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
#wnToast.on{opacity:1;pointer-events:auto;transform:translate(-50%,0)}
#wnToast button{flex:0 0 auto;height:30px;padding:0 12px;border-radius:15px;border:0;background:#fff;color:#2d455e;font:600 13px/1 -apple-system,"PingFang SC",sans-serif;cursor:pointer}
@media(prefers-reduced-motion:reduce){::view-transition-group(*),::view-transition-old(root),::view-transition-new(root),#wnMenu,#wnMask,#wnToast{transition:none!important;animation:none!important}}
`;
document.head.append(st);

const btn=document.createElement('button');
btn.id='wnBtn';btn.type='button';btn.setAttribute('aria-label','打开导航菜单');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','wnMenu');
btn.innerHTML='<svg viewBox="0 0 24 24"><path d="M4.5 7.5h15M4.5 12h15M4.5 16.5h10.5"/></svg>';

const mask=document.createElement('div');mask.id='wnMask';mask.setAttribute('aria-hidden','true');

const menu=document.createElement('div');menu.id='wnMenu';menu.setAttribute('role','navigation');menu.setAttribute('aria-label','冬日手记导航');menu.setAttribute('aria-hidden','true');
menu.innerHTML='<div class="wn-hd"><span class="wn-title">冬日手记</span><button type="button" class="wn-x" aria-label="关闭菜单"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="wn-list"></div>';
const listEl=menu.querySelector('.wn-list');

const toastEl=document.createElement('div');toastEl.id='wnToast';toastEl.setAttribute('role','status');

let activeKey=detectActive(),navBusy=false,menuOpen=false;
const anchors=new Map();

// 站内访问轨迹，仅记录本会话内跳转，不劫持用户直接离开网站
function getTrail(){try{return JSON.parse(sessionStorage.getItem(TRAIL_KEY)||'[]')}catch{return[]}}
function setTrail(a){try{sessionStorage.setItem(TRAIL_KEY,JSON.stringify(a.slice(-16)))}catch{}}
function recordVisit(fromHref){
 if(!fromHref)return;
 const a=getTrail();
 if(a[a.length-1]!==fromHref)a.push(fromHref);
 setTrail(a);
}

// 统一返回栈：记录本页弹窗/菜单/预览层，严格按栈顺序退出
const layers=[]; // [{id, onClose, hasHistory}]
let historyDepth=0,ignoringPop=0;

function syncMenuUI(){
 mask.classList.toggle('open',menuOpen);
 menu.classList.toggle('open',menuOpen);
 btn.setAttribute('aria-expanded',String(menuOpen));
 menu.setAttribute('aria-hidden',String(!menuOpen));
 mask.setAttribute('aria-hidden',String(!menuOpen));
}

function setActive(k){
 activeKey=k;
 anchors.forEach((a,key)=>{
  if(key===k)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
}

function pushLayer(id,onClose){
 // 去重：如果已在栈顶，不重复压入 history
 const idx=layers.findIndex(x=>x.id===id);
 if(idx>=0){layers[idx].onClose=onClose;return}
 const entry={id,onClose,hasHistory:true};
 layers.push(entry);
 try{
  history.pushState({__wnLayer:id,__wnSeq:++historyDepth},'',location.href);
 }catch{entry.hasHistory=false}
}

function popLayer(id,fromPopstate=false){
 const idx=id?layers.findIndex(x=>x.id===id):layers.length-1;
 if(idx<0)return false;
 const [entry]=layers.splice(idx,1);
 if(!fromPopstate&&entry.hasHistory&&history.state&&history.state.__wnLayer===entry.id){
  queueMicrotask(()=>{
   if(navBusy)return;
   if(history.state&&history.state.__wnLayer===entry.id){
    ignoringPop++;
    try{history.back()}catch{ignoringPop=Math.max(0,ignoringPop-1)}
   }
  });
 }
 return true;
}

function closeMenu(fromPopstate=false){
 if(!menuOpen)return;
 menuOpen=false;
 syncMenuUI();
 popLayer('__wn_menu',fromPopstate);
}

function openMenu(){
 if(menuOpen){closeMenu();return}
 menuOpen=true;
 syncMenuUI();
 pushLayer('__wn_menu',()=>{menuOpen=false;syncMenuUI()});
}

async function flushLeave(){
 try{
  await Promise.race([
   Promise.resolve(window.winterLeave?.()),
   new Promise(k=>setTimeout(k,2800))
  ]);
 }catch{}
}

async function go(url,opts={}){
 if(navBusy)return;
 navBusy=true;
 // 切页前仅视觉收起菜单，绝不触发异步 history.back() 与 location.href 竞态
 if(menuOpen){
  menuOpen=false;syncMenuUI();
  const idx=layers.findIndex(x=>x.id==='__wn_menu');
  if(idx>=0)layers.splice(idx,1);
 }
 await flushLeave();
 if(!opts.skipTrail){
  const cur=pathFile()+location.search;
  if(cur!==url)recordVisit(cur);
 }
 if(opts.replace)location.replace(url);
 else location.href=url;
}

let stepBackHandler=null;
async function goBack(fallback='our-tree.html'){
 // 1. 菜单优先
 if(menuOpen){closeMenu();return true}
 // 2. 最上层弹窗/预览
 if(layers.length){
  const top=layers[layers.length-1];
  popLayer(top.id,false);
  try{top.onClose?.()}catch{}
  return true;
 }
 // 3. 局部编辑态 / 步骤回退
 if(stepBackHandler){
  try{
   const handled=await Promise.resolve(stepBackHandler());
   if(handled)return true;
  }catch{}
 }
 // 4. 站内上一页或 fallback
 const trail=getTrail();
 let target=null;
 const cur=pathFile()+location.search;
 while(trail.length){
  const cand=trail.pop();
  if(cand&&cand!==cur){target=cand;break}
 }
 setTrail(trail);
 await go(target||fallback,{skipTrail:true});
 return true;
}

let toastTimer=0;
function toast(msg,actionText,actionFn,ms=4200){
 clearTimeout(toastTimer);
 toastEl.replaceChildren();
 const s=document.createElement('span');s.textContent=msg;toastEl.append(s);
 if(actionText&&actionFn){
  const b=document.createElement('button');b.type='button';b.textContent=actionText;
  b.onclick=()=>{toastEl.classList.remove('on');actionFn()};
  toastEl.append(b);
 }
 toastEl.offsetWidth;
 toastEl.classList.add('on');
 toastTimer=setTimeout(()=>toastEl.classList.remove('on'),ms);
}

ITEMS.forEach(item=>{
 const a=document.createElement('a');
 a.href=item.u;
 a.dataset.k=item.k;
 a.innerHTML=`<svg viewBox="0 0 24 24">${item.icon}</svg><span>${item.label}</span>`;
 a.onclick=async e=>{
  e.preventDefault();
  if(navBusy)return;
  // 若就在同一页内切换（比如雪地<->雪人，或者树页打开礼盒/作品）直接页内响应，体验最顺
  if(window.winterMenuSelect){
   const handled=await Promise.resolve(window.winterMenuSelect(item.k,item.u));
   if(handled){closeMenu();return}
  }
  if(item.k===activeKey){closeMenu();return}
  a.classList.add('busy');
  await go(item.u);
 };
 anchors.set(item.k,a);
 listEl.append(a);
});
setActive(activeKey);

btn.onclick=e=>{e.stopPropagation();openMenu()};
mask.onclick=()=>closeMenu();
menu.querySelector('.wn-x').onclick=()=>closeMenu();
addEventListener('keydown',e=>{if(e.key==='Escape'){if(menuOpen)closeMenu();else if(layers.length){const t=layers[layers.length-1];popLayer(t.id,false);t.onClose?.()}}});

addEventListener('popstate',()=>{
 if(ignoringPop>0){ignoringPop--;return}
 if(menuOpen){menuOpen=false;syncMenuUI();layers.splice(layers.findIndex(x=>x.id==='__wn_menu'),1);return}
 if(layers.length){
  const top=layers.pop();
  try{top.onClose?.()}catch{}
  return;
 }
 // 若页面注册了步骤/编辑态返回，优先消耗一次步骤返回并把当前页留在原处
 if(stepBackHandler){
  Promise.resolve(stepBackHandler()).then(handled=>{
   if(handled){try{history.pushState({__wnStay:1},'',location.href)}catch{}}
  });
 }
});

addEventListener('pageshow',e=>{
 navBusy=false;
 anchors.forEach(a=>a.classList.remove('busy'));
 if(e.persisted&&window.winterFresh)location.reload();
});

document.body.append(btn,mask,menu,toastEl);

window.winterNav={
 setActive,
 openMenu,
 closeMenu,
 pushLayer,
 popLayer,
 onStepBack(fn){stepBackHandler=fn},
 go,
 goBack,
 flushLeave,
 toast,
 hasTrail:()=>getTrail().length>0
};
})();
