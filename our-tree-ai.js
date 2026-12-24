// AI 那一侧：把树写成一段字，认 AI 的回话，把它写的信画成卡片。our-tree.html 与导出的单文件 HTML 共用（改完要重跑 build-tree-standalone.sh）
const P=window.cardPaper;
const clip=(s,n)=>typeof s==='string'?s.replace(/\r\n?/g,'\n').trim().slice(0,n):'';

/* 枝头 → 「上层左边」。左右前后以看树的人为准 */
export function placer(tips){
 const ys=tips.map(t=>t.p.y),lo=Math.min(...ys),hi=Math.max(...ys);
 return(i,ry)=>{
  const t=tips[i],h=(t.p.y-lo)/(hi-lo),x=t.d.x*Math.cos(ry)+t.d.z*Math.sin(ry),z=t.d.z*Math.cos(ry)-t.d.x*Math.sin(ry);
  return{lv:h>.62?'上层':h>.3?'中层':'下层',sd:Math.abs(x)>Math.abs(z)*1.15?(x<0?'左边':'右边'):z>0?'正面':'背面',x,z,h};
 };
}
/* 「中层靠左」→ 最合适的空枝头；没说清的部分就挑正面 */
export function pickTip(at,tips,used,ry,where){
 const s=String(at||''),lv=/顶|上/.test(s)?.76:/底|下/.test(s)?.16:/中/.test(s)?.46:null;
 let X=0,Z=0;if(/左/.test(s))X=-1;else if(/右/.test(s))X=1;
 if(/背|后/.test(s))Z=-1;else if(/正|前/.test(s))Z=1;
 if(!X&&!Z)Z=1;else if(!Z)Z=.45;
 const L=Math.hypot(X,Z);X/=L;Z/=L;
 let best=-1,bs=-1e9;
 tips.forEach((t,i)=>{
  let near=9;for(const j of used)near=Math.min(near,tips[j].p.distanceTo(t.p));
  if(near<.3)return;
  const w=where(i,ry),q=(w.x*X+w.z*Z)*1.6-Math.abs(w.h-(lv??.45))*(lv==null?.8:3)+Math.min(near,.9)*.5;
  if(q>bs){bs=q;best=i}
 });
 return best;
}

export function describe(snap,names,tips,inFile){
 const where=placer(tips),L=[],at=i=>{const w=where(i,snap.ry||0);return w.lv+w.sd};
 L.push('【一棵圣诞树，给你玩】','这是一棵 3D 圣诞树，能转，能拆礼盒。你看不到画面也没关系，树上有什么都写在下面。','挑一两样挂上去，再写几句话。你写的话会变成一张卡片，装进系红线的礼盒里挂在树上，拆开就能看到。','');
 if(snap.note){L.push('树上的留言：'+snap.note);if(snap.from)L.push('—— '+snap.from);L.push('')}
 L.push(`现在是${snap.night?'夜里，灯串亮着':'白天，雪地很亮，灯串也开着'}。`);
 if(snap.items.length){
  L.push('树上挂着（左右以看树的人为准）：');
  for(const d of snap.items){
   const by=d.by?`（${d.by} 挂的）`:'';
   if(d.k.startsWith('g:')){const g=snap.gifts[d.k.slice(2)]||{};L.push(`- ${at(d.i)}：礼盒${by}${g.say?`，里面是${g.say}`:''}`)}
   else L.push(`- ${at(d.i)}：${d.k.startsWith('m:')?'亲手堆的小雪人':names[d.k]||'挂件'}${by}`);
  }
 }else L.push('树上还是空的，第一件等你来挂。');
 const all=Object.keys(names).map(k=>names[k]);
 L.push('','你能挂的：'+all.join('、'),'能挂的位置：上层 / 中层 / 下层，加上 正面 / 左边 / 右边 / 背面','礼盒颜色：'+P.SETS.map(x=>x[0]).join('、'),'礼盒花纹：'+Object.values(P.PATS).map(x=>x[0]).join('、'),'',
 '照这个格式回一段，内容换成你自己的：',
 '{"from":"你的名字","hang":[{"what":"月亮","at":"上层左边"}],"letter":"你想说的话","box":"雾蓝","paper":"雪花"}','',
 'hang 最多 5 件，letter 300 字以内，两样可以只写一样。letter 里要换行就写 \\n，别用英文双引号。');
 L.push(inFile?'你现在读的是这棵树的文件。能改文件，就把那段 JSON 写进下面 id="ai-reply" 的标签里，存好再打开，东西就挂上了。能在打开的页面里运行脚本，就用 ourTree.apply({...})，ourTree.read() 能随时再看一遍树。都不行，就把那段 JSON 回给人，让人替你写进去。'
  :'把这段传给 ourTree.apply({...})，或者加进 tree.js，刷新就挂上了。');
 return L.join('\n');
}

/* 认回话：前后有闲话、有代码框、中文引号、多余逗号都尽量认 */
export function parse(input,names){
 let o=input;
 if(typeof input==='string'){
  const a=input.indexOf('{'),b=input.lastIndexOf('}');if(a<0||b<=a)return null;
  const s=input.slice(a,b+1),nl=t=>t.replace(/"(?:[^"\\]|\\[^])*"/g,m=>m.replace(/\n/g,'\\n')),fix=t=>nl(t).replace(/,\s*([}\]])/g,'$1');
  const cn=s.replace(/[“”]/g,'"').replace(/，(?=\s*["{}\]])/g,',').replace(/：(?=\s*["\[{])/g,':');
  o=null;
  for(const f of[s,fix(s),fix(cn)])try{o=JSON.parse(f);break}catch{}
 }
 if(!o||typeof o!=='object')return null;
 const byName=v=>{const s=String(v||'').trim();if(!s)return null;if(Object.hasOwn(names,s))return s;return Object.keys(names).find(k=>names[k]===s)||Object.keys(names).find(k=>s.includes(names[k])||names[k].includes(s))||null};
 const hang=[],miss=[];
 for(const h of(Array.isArray(o.hang)?o.hang:o.hang?[o.hang]:[]).slice(0,5)){const w=typeof h==='string'?h:h?.what??h?.k,k=byName(w);k?hang.push({k,at:clip(h?.at,20)}):miss.push(clip(String(w??''),12))}
 const letter=clip(o.letter,300),from=clip(o.from,20);
 if(!hang.length&&!letter)return null;
 const set=P.SETS.find(x=>x[0]===o.box)||P.SETS[4],pa=Object.keys(P.PATS).find(k=>P.PATS[k][0]===o.paper||k===o.paper)||'snow';
 return{from,hang,miss,letter,style:{a:set[1],b:set[2],p:set[3],pa,dens:1}};
}

/* 信：礼盒同一张包装纸做边，中间一张冷白纸 */
export function letterCard(text,from,m){
 const W=900,H=1200,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 g.fillStyle=m.a;g.fillRect(0,0,W,H);P.paintPat(g,m.pa,0,0,W,H,P.patInk(m.a,m.p),1.7,1);
 const B=62;g.save();g.shadowColor='rgba(20,32,52,.34)';g.shadowBlur=16;g.shadowOffsetY=5;g.fillStyle='#f8fafd';g.fillRect(B,B,W-B*2,H-B*2);g.restore();
 const ink=P.lum(m.a)<.42?m.a:P.lum(m.b)<.5?P.mixc(m.b,'#101722',.45):'#2b3a50',X=B+74,RW=W-X*2,TOP=B+84,BOT=H-B-(from?150:84);
 const F='"Kaiti SC","STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif';
 let size=50,lines,lh;
 const wrap=()=>{const out=[];for(const p of text.split('\n')){let l='';for(const w of p.match(/[A-Za-z0-9'’\-]+|\s|./gu)||['']){
   if(l&&g.measureText(l+w).width>RW){if(/^[，。！？、；：…）」』”,.!?;:)]$/u.test(w)){l+=w;continue}out.push(l);l=w.trim()?w:''}else l+=w}out.push(l)}return out};
 for(;;size-=2){g.font=`${size}px ${F}`;lh=size*1.72;lines=wrap();if(lines.length*lh<=BOT-TOP||size<=22)break}
 g.fillStyle=ink;g.textBaseline='middle';
 let y=TOP+Math.max(0,(BOT-TOP-lines.length*lh)*.42)+lh/2;for(const l of lines){g.fillText(l,X,y);y+=lh}
 if(from){g.textAlign='right';g.font=`38px ${F}`;g.fillText('—— '+from,W-X,H-B-88,RW)}
 return c;
}
