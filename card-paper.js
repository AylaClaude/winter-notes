// 贺卡和圣诞树上礼盒共用的颜色、花纹（card.html / our-tree.html）。12-24 从 card.html 抽出来
(function(){
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=h=>{const[r,g,b]=hex(h);return(r*.299+g*.587+b*.114)/255};
const mixc=(a,b,t)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
/* —— 花纹 —— */
const PATS={
 none:['素色',()=>{}],
 dots:['波点',(g,n,c)=>{const u=34*n;return[u,u,(g)=>{g.fillStyle=c;for(const[x,y]of[[u/4,u/4],[u*.75,u*.75]]){g.beginPath();g.arc(x,y,u*.105,0,7);g.fill()}}]}],
 half:['渐变点',null],
 ging:['格纹',(g,n,c)=>{const u=52*n;return[u,u,g=>{g.fillStyle=c;g.globalAlpha=.34;g.fillRect(0,0,u/2,u);g.fillRect(0,0,u,u/2)}]}],
 plaid:['苏格兰格',(g,n,c)=>{const u=96*n;return[u,u,g=>{g.fillStyle=c;for(const h of[0,1]){g.save();if(h){g.transform(0,1,1,0,0,0)}g.globalAlpha=.24;g.fillRect(0,0,u*.36,u);g.globalAlpha=.5;g.fillRect(u*.66,0,u*.035,u);g.fillRect(u*.17,0,u*.02,u);g.globalAlpha=.16;g.fillRect(u*.60,0,u*.15,u);g.restore()}}]}],
 stripe:['条纹',(g,n,c)=>{const u=30*n;return[u,u,g=>{g.fillStyle=c;g.globalAlpha=.42;g.fillRect(0,0,u/2,u)}]}],
 cane:['糖棍',(g,n,c)=>{const u=54*n;return[u,u,g=>{g.fillStyle=c;g.globalAlpha=.6;for(const o of[-u,0,u]){g.beginPath();g.moveTo(o,u);g.lineTo(o+u,0);g.lineTo(o+u*1.42,0);g.lineTo(o+u*.42,u);g.fill()}}]}],
 snow:['雪花',(g,n,c)=>{const u=92*n;return[u,u,g=>{g.strokeStyle=c;g.lineCap='round';g.globalAlpha=.85;const f=(x,y,r)=>{g.lineWidth=Math.max(1.4,r*.13);for(let i=0;i<6;i++){g.save();g.translate(x,y);g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);g.moveTo(-r*.27,-r*.86);g.lineTo(0,-r*.58);g.lineTo(r*.27,-r*.86);g.stroke();g.restore()}};f(u*.27,u*.28,u*.15);f(u*.76,u*.72,u*.1);g.fillStyle=c;for(const[x,y]of[[.72,.2],[.24,.78]]){g.beginPath();g.arc(x*u,y*u,u*.022,0,7);g.fill()}}]}]};
const tiles={};
function paintPat(g,key,x,y,w,h,col,n,q){
 if(!key||key=='none')return;
 if(key=='half'){                                   // 点子从两个对角往里变小
  const u=26*n;g.fillStyle=col;
  for(let r=0,yy=y+u/2;yy<y+h;yy+=u*.86,r++)for(let xx=x+(r%2?u:u/2);xx<x+w;xx+=u){
   const a=((x+w-xx)/w)*.62+((yy-y)/h),b=((xx-x)/w)*.62+((y+h-yy)/h),d=Math.min(a,b),k=1-d/.62;if(k<=.06)continue;g.beginPath();g.arc(xx,yy,u*.46*Math.pow(k,.7),0,7);g.fill()}
  return}
 const id=[key,col,n.toFixed(2),q.toFixed(2)].join();let t=tiles[id];
 if(!t){const[u,v,f]=PATS[key][1](null,n,col),k=document.createElement('canvas');k.width=Math.max(2,Math.round(u*q));k.height=Math.max(2,Math.round(v*q));const o=k.getContext('2d');o.scale(k.width/u,k.height/v);f(o);t=tiles[id]={k,sx:u/k.width,sy:v/k.height};const ks=Object.keys(tiles);if(ks.length>60)delete tiles[ks[0]]}
 const p=g.createPattern(t.k,'repeat');p.setTransform(new DOMMatrix([t.sx,0,0,t.sy,x,y]));g.fillStyle=p;g.fillRect(x,y,w,h);
}
/* 配色：名 / 前面那张（盒身）/ 后面那张（盒盖）/ 花纹 */
const SETS=[['圣诞','#8e1b26','#1f4a3a','#f3e6e2'],['墨','#1f2226','#8d9197','#ffffff'],['黑玫','#1b1a1e','#d64b74','#e98aa6'],['松针','#1f4a3a','#c9d5cf','#e8f0ec'],['雾蓝','#a9c4de','#6f8fb4','#ffffff'],['樱粉','#f3c3d0','#d98aa2','#ffffff'],['雪','#ffffff','#c4d0de','#b9c8da'],['莓果','#5b2a4a','#cdb7d6','#e7a9c4']];
window.cardPaper={SETS,cl,hex,lum,mixc,PATS,paintPat,patInk:(base,p)=>lum(base)>.82&&lum(p)>.82?mixc(base,'#7d8da3',.45):p};
})();
