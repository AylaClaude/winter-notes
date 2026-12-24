// 冬日手记的小相册：雪地页的拍立得、贺卡页的贺卡、堆好的雪人，都收在这儿，圣诞树页与「我的作品」共用。
// 全在这台设备的浏览器里：IndexedDB cardmaker/kv。album=[{id,t,at,...}] 图在 al:<id>，底图在 src:<id>；men=[{id,h}] 图在 man:<id>
(function(){
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('cardmaker',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('blocked'))});
async function run(mode,fn){const d=await db();try{return await new Promise((ok,no)=>{const t=d.transaction('kv',mode),s=t.objectStore('kv');let v;const q=fn(s);if(q)q.onsuccess=()=>v=q.result;t.oncomplete=()=>ok(v);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}}
const get=k=>run('readonly',s=>s.get(k)),put=(k,v)=>run('readwrite',s=>{s.put(v,k)}),del=k=>run('readwrite',s=>{s.delete(k)});
const png=(c,type,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('no blob')),type||'image/png',q));
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)+s.length.toString(36)};
window.snowAlbum={get,put,del,png,
 async add(t,blob,extra){const id=t[0]+Date.now().toString(36)+Math.random().toString(36).slice(2,5);await put('al:'+id,blob);const l=await get('album')||[];l.unshift({id,t,at:Date.now(),...extra});await put('album',l);return id},
 async update(id,blob,extra){const l=await get('album')||[],x=l.find(v=>v.id===id);if(!x)return this.add(extra.t||'polaroid',blob,extra);await put('al:'+id,blob);Object.assign(x,extra,{id,at:Date.now()});await put('album',l);return id},
 async duplicate(id){
  const l=await get('album')||[],x=l.find(v=>v.id===id);if(!x)return null;
  const blob=await get('al:'+id);if(!blob)return null;
  const src=await get('src:'+id);
  const copy=JSON.parse(JSON.stringify(x));delete copy.id;delete copy.at;
  const nid=await this.add(copy.t||'polaroid',blob,copy);
  if(src)await put('src:'+nid,src);
  return nid;
 },
 item:async id=>(await get('album')||[]).find(v=>v.id===id),
 list:async()=>await get('album')||[],blob:id=>get('al:'+id),
 async drop(id){await put('album',(await get('album')||[]).filter(x=>x.id!==id));await run('readwrite',s=>{s.delete('al:'+id);s.delete('src:'+id)})},
 // 收藏盒里的雪人同步过来：同一个造型只存一次，同时保存原始造型参数 manm:<id> 供圣诞树 3D 立体建模；保留 man:<id> 供作品集预览和导出
 async men(models,draw){const old=await get('men')||[],out=[];for(const m of models){const raw=JSON.stringify(m),h=hash(raw);let o=old.find(x=>x.h===h)||out.find(x=>x.h===h);if(!o){const c=draw(m),k=Math.min(1,560/Math.max(c.width,c.height)),s=document.createElement('canvas');s.width=Math.round(c.width*k);s.height=Math.round(c.height*k);const g=s.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,s.width,s.height);o={id:h,h};await put('man:'+h,await png(s))}await put('manm:'+h,JSON.parse(raw));if(!out.includes(o))out.push(o)}await put('men',out);return out},
 menList:async()=>await get('men')||[],man:id=>get('man:'+id),manModel:id=>get('manm:'+id)};
})();
