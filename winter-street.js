import * as T from './lib/three/three.module.min.js'

// Two cached paintings share the same street plan. The live scene only mixes them.
export function winterStreet(scene,tree,ground) {
 const panel=new T.ShaderMaterial({
  uniforms:{day:{value:null},eve:{value:null},phase:{value:0}},
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.99999,1.);}',
  fragmentShader:`uniform sampler2D day,eve;uniform float phase;varying vec2 st;
  void main(){gl_FragColor=mix(texture2D(day,st),texture2D(eve,st),phase);
  #include <colorspace_fragment>
  }`,depthWrite:false,depthTest:false,toneMapped:false
 })
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),panel)
 sky.frustumCulled=false;sky.renderOrder=-500;scene.add(sky)
 let key='',shop=null
 function fit(w,h,unit,base){
  const next=[w,h,Math.round(unit),Math.round(base)].join('/')
  if(key===next)return
  key=next
  for(const side of ['day','eve']){
   const tex=panel.uniforms[side],canvas=tex.value?.image||document.createElement('canvas')
   shop=paint(canvas,w,h,unit,base,side==='eve')
   if(!tex.value){
    const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;tex.value=t
   }else tex.value.needsUpdate=true
  }
 }
 // Gently flared foot and longitudinal ridges, independent from the branch seed.
 const bark=new T.CylinderGeometry(.105,.198,1.82,44,14,true),pos=bark.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
  const a=Math.atan2(pos.getX(i),pos.getZ(i)),v=pos.getY(i)+.91
  const ridge=Math.sin(a*13+v*2.5)+.55*Math.cos(a*19-v*3)
  const f=1+.052*ridge+Math.exp(-4*v)*(.29+.19*Math.sin(a*6))
  pos.setXYZ(i,pos.getX(i)*f,pos.getY(i),pos.getZ(i)*f)
  colors.push(...new T.Color('#55352b').lerp(new T.Color('#99674a'),.48+.29*ridge).toArray())
 }
 bark.setAttribute('color',new T.Float32BufferAttribute(colors,3));bark.computeVertexNormals()
 const trunk=new T.Mesh(bark,new T.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.2}))
 trunk.position.y=.83;trunk.castShadow=trunk.receiveShadow=true;tree.add(trunk)
 const soft=new T.MeshStandardMaterial({roughness:1,envMapIntensity:.48,color:0xf2f7ff})
 const mound=new T.InstancedMesh(new T.SphereGeometry(1,18,10),soft,12)
 const obj=new T.Object3D()
 for(let i=0;i<12;i++){
  const a=i*2.4,r=.22+.17*(i%4)/3
  obj.position.set(Math.cos(a)*r,.01+Math.sin(i*5)*.028,Math.sin(a)*r)
  obj.scale.set(.18+.12*Math.cos(i*4)**2,.085+.07*Math.cos(i*7)**2,.22)
  obj.rotation.y=a;obj.updateMatrix();mound.setMatrixAt(i,obj.matrix)
 }
 mound.receiveShadow=true;scene.add(mound)
 return {fit,light(t){panel.uniforms.phase.value=t;ground.opacity=.14+t*.06;soft.color.set('#f6fbff').lerp(moonSnow,t)},
  shopAt(x,y){return !!shop&&x>=shop.l&&x<=shop.r&&y>=shop.t&&y<=shop.b}}
}
const moonSnow=new T.Color('#b3c8ed')
function paint(canvas,w,h,u,base,night){
 const d=Math.min(2,devicePixelRatio||1,Math.sqrt(3200000/(w*h)))
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 const g=canvas.getContext('2d');g.scale(d,d);g.translate(w/2,base);g.scale(u/100,u/100)
 const half=w*50/u,top=-base*100/u,bottom=(h-base)*100/u
 let seed=1559
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const col=(a,b)=>night?b:a
 function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
 function ellipse(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fill()}
 function line(d,c,t=1){g.strokeStyle=c;g.lineWidth=t;g.stroke(new Path2D(d))}
 function fill(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
 function gradient(y,z,...cs){const a=g.createLinearGradient(0,y,0,z);cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));return a}
 function glow(x,y,r,c){const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,a)}
 function at(x,y,s,fn){g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()}
 g.lineCap='round';g.lineJoin='round'
 rect(-half-2,top-2,2*half+4,bottom-top+4,gradient(top,-120,...(night?['#101935','#213860','#615979','#d49a85']:['#dbe8f3','#dfecf5','#fff4ed'])))
 for(let i=0;i<130;i++){
  const x=(rand()*2-1)*half,y=top+rand()*(-220-top)
  ellipse(x,y,.45+rand()*.8,.8,col('#ffffff95','#fffce8a0'))
 }
 const snow=col('#f4f8fc','#8b9fc1'),ice=col('#bdcfdf','#415878'),ink=col('#4a6274','#16243d')
 // Ridge line and a second belt of misty pines.
 for(let layer=0;layer<2;layer++){
  let path='M'+(-half-5)+' 0'
  for(let x=-half-5;x<half+28;x+=18)path+=' L'+x+' '+(-236+layer*52+Math.sin(x*.011+layer*2)*30+Math.sin(x*.029)*10-rand()*8)
  fill(path+' V0Z',layer?col('#c4d4e1','#374868'):col('#d0dfe9','#565978'))
 }
 function fir(x,y,hue,size){
  at(x,y,size,()=>{
   rect(-1,-79,2,79,hue)
   for(let j=0;j<9;j++){
    const a=-90+j*8,k=6+j*2.5
    fill('M0 '+a+'l'+(-k)+' '+(13+j*.8)+'l'+k+' -4l'+k+' 4Z',hue)
    line('M'+(-k*.7)+' '+(a+11)+'l'+(k*.7)+' -8l'+(k*.58)+' 7',col('#f9fdffe0','#91a5c2bd'),1.8)
   }
  })
 }
 for(let x=-half-12;x<half+20;x+=11+rand()*18)fir(x,-140-rand()*45,col('#b5c9d8','#2e4365'),.6+rand()*1.25)
 rect(-half-2,-161,2*half+4,bottom+165,gradient(-161,Math.max(150,bottom),...(night?['#8794b3','#576f99','#364c72','#233853']:['#d5e1ee','#eaf0f8','#f6f8fc','#e2eaf3'])))
 // Distant roofs, steep gables, lit upper windows.
 function village(){
  for(let x=-half-80;x<half+130;x+=92+rand()*35){
   at(x,-145, .68+rand()*.55,()=>{
    rect(-55,-113,110,114,col('#b6c7d6','#344463'))
    rect(22,-156,13,44,ink);rect(19,-159,19,5,snow)
    fill('M-55 -102L0 -165L55 -102V0H-55Z',col('#c6d2de','#465270'))
    line('M-63 -100L0 -167L63 -100',ink,11);line('M-65 -107L0 -173L65 -107',snow,11)
    for(let i=0;i<7;i++){
     const xx=i===6?-8:(i%3-1)*31-8,y=i===6?-120:-82+Math.floor(i/3)*46
     rect(xx-2,y-2,20,29,ink);rect(xx,y,16,25,rand()>.27?col('#ffedcc','#ffd394'):'#627997')
     rect(xx+7,y,2,25,ink);rect(xx,y+9,16,2,ink);rect(xx-3,y+25,22,3,snow)
    }
   })
  }
 }
 g.save();g.globalAlpha=night?.67:.53;village();g.restore()
 const sx=-Math.max(half*.75,half-108),sy=-123
 const shopWidth=Math.min(1.25,Math.max(.78,half/310))
 // Stationer's bay window. Viewable portion doubles as the entrance to the letter desk.
 at(sx,sy,shopWidth,()=>{
  ellipse(0,3,135,11,col('#b4c6d99c','#20355999'))
  const trim=col('#536f79','#203849'),trim2=col('#779298','#2e475a')
  rect(-138,-223,250,223,col('#9fb4bc','#35465c'))
  rect(-102,-290,22,90,trim);rect(-106,-295,31,9,snow)
  fill('M-153 -211L-42 -282L78 -282L127 -211Z',col('#859eaf','#30405c'))
  fill('M-153 -221L-42 -295L80 -295L126 -221Z',snow)
  rect(-142,-218,266,9,trim);line('M-140 -225Q-76 -221 -15 -226T121 -225',snow,10)
  for(const x of [-93,-37,19,75]){
   rect(x-14,-198,31,46,trim);rect(x-11,-195,25,40,gradient(-195,-154,col('#f6ebd8','#ffd898'),col('#aec4cf','#c2754c')))
   rect(x,-195,2,42,trim);rect(x-11,-180,25,2,trim);rect(x-18,-154,37,5,snow)
  }
  rect(-142,-143,259,143,trim);rect(-142,-142,259,32,trim2)
  rect(-141,-140,256,28,trim)
  g.textAlign='center';g.font='bold 17px Georgia,serif';g.fillStyle='#fff0cb';g.fillText('A Y L A',0,-119)
  for(const x of [-47,47]){line('M'+(x-6)+' -125h12m-6 -6v12','#f9e4aa',1.5)}
  for(const x of [-129,-57,15,87]){
   rect(x,-94,64,85,trim2)
   if(x>70)continue
   rect(x+3,-91,58,72,gradient(-91,-19,col('#f6e6c8','#ffca81'),col('#fee2ae','#ffecb0'),col('#d9ad8c','#bc6140')))
   rect(x+3,-69,58,2,trim);rect(x+31,-91,2,43,trim)
   for(let j=0;j<4;j++){
    const left=x+7+j*13,hh=10+rand()*10
    rect(left,-20-hh,12,hh,['#a65851','#527275','#f1e5c4','#c18d5d'][j]);rect(left+5,-20-hh,1.5,hh,'#fbdfa3')
   }
   rect(x,-18,64,3,snow)
   if(night)glow(x+34,-52,70,'#ffc46455')
  }
  rect(87,-96,25,96,trim)
  for(let j=0;j<23;j++){
   const x=-140+j*11
   fill('M'+x+' -109h11l4 17q-6 9 -12 0Z',j%2?col('#b86464','#803747'):col('#ecded5','#ecc2a1'))
   ellipse(x+8,-88,1.6,1.6,'#fff1b3')
  }
  line('M-135 -110Q-60 -107 2 -110T114 -110',snow,5)
  line('M-143 -1Q-82 -11 -32 -4T114 -3',snow,7)
 })
 const dx=half*.83
 fir(half*.66,-105,col('#849eae','#253654'),1.73)
 fir(half*.97,-95,col('#7896a5','#223857'),2.45)
 for(let x=-half;x<half+30;x+=90){
  ellipse(x,-95+rand()*9,95,12,night?'#8194b1':'#e2ebf5')
 }
 // Iron railing under the snow.
 at(0,-91,1,()=>{
  const fence=col('#8096a8','#293f5f')
  for(let x=-half-30;x<half+40;x+=16){
   rect(x,-49,2.5,50,fence);ellipse(x+1,-49,2,4,fence)
  }
  rect(-half,-44,2*half,3,fence);rect(-half,-48,2*half,5,snow);rect(-half,-15,2*half,3,fence)
  for(let x=-half+8;x<half;x+=80){rect(x,-58,7,59,fence);ellipse(x+3,-58,7,6,fence);ellipse(x+3,-62,8,3,snow)}
  line('M'+(-half)+' 0h'+half*2,snow,8)
 })
 // Blue atmospheric perspective behind the foreground.
 rect(-half-1,top,2*half+2,-80-top,gradient(top,-80,night?'#37476b00':'#e4edf500',night?'#49577d11':'#e7eef535',night?'#7386aa24':'#f6f9ff55'))
 for(let i=0;i<180;i++){
  let x=rand()*half*2-half,y=-79+rand()*(bottom+79)
  ellipse(x,y,.3+rand()*2,.55,night?'#f5fbff30':'#91aaca33')
 }
 // Bench with bent iron rails, and a lamp with a frosted cap.
 const bx=Math.max(half*.79,half-138)
 at(bx,-53,.81,()=>{
  ellipse(-2,0,89,8,col('#92a9bf55','#14284666'))
  g.transform(1,.07,0,1,0,0)
  for(const x of [-55,55]){
   line('M'+x+' 0q9 -26 -6 -65m-8 65q18 -12 16 -28',ink,5)
  }
  for(const y of [-63,-49,-35]){
   rect(-71,y,146,11,col('#9a6f60','#503d46'));rect(-71,y,146,2,snow)
  }
  line('M-72 -64Q-29 -68 3 -64T75 -65',snow,6)
  rect(-78,-22,150,7,ink);line('M-78 -25H72',snow,6)
  for(const x of [-65,65])line('M'+x+' -18q-10 -28 7 -23q6 3 3 7',ink,3)
 })
 const lx=Math.min(half-29,Math.max(half*.88,165))
 at(lx,-26,1.11,()=>{
  if(night){at(0,0,1,()=>{g.scale(1,.31);glow(0,0,135,'#ffc17970')})}
  ellipse(1,1,27,4,'#20344c44')
  fill('M-13 0L-11 -8L-8 -12L-6 -35L-4 -44L-2 -201H2L4 -44L6 -35L8 -12L11 -8L13 0Z',ink)
  for(const [y,r] of [[-40,6],[-13,10],[-195,8],[-200,11]])ellipse(0,y,r,3,ink)
  fill('M-13 -201L-21 -244H21L13 -201Z',ink)
  fill('M-10 -206L-17 -241H17L10 -206Z',gradient(-241,-206,'#ffedbd','#fffbe7','#ffcc80'))
  line('M-5 -242L-3 -204M8 -242L6 -204',ink,1.8)
  fill('M-25 -242L0 -267L25 -242Z',ink)
  line('M-24 -248L0 -268L23 -249',snow,5)
  ellipse(0,-270,3,6,ink)
  if(night){glow(0,-223,87,'#ffb34e7d');glow(0,-223,31,'#fff2afbb')}
  ellipse(-10,1,15,4,snow)
 })
 // Contact shadow directly beneath the crown.
 g.save();g.scale(1,.18);glow(0,0,176,night?'#0e1f48a8':'#7089ab73');glow(0,0,68,'#30446b59');g.restore()
 return {l:w/2+(sx-112*shopWidth)*u/100,r:Math.min(w/2-118*u/100,w/2+(sx+108*shopWidth)*u/100),t:base+(sy-148*shopWidth)*u/100,b:base+sy*u/100}
}
