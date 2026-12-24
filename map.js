(()=>{
const canvas=document.querySelector('#network'),ctx=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI}=Math
// Natural Earth coastlines in a flat equirectangular projection.
const terrain=land.map(row=>Uint8Array.from(row,c=>parseInt(c,16)))
const points=[]
for(let row=11;row<221;row+=2){
 for(let k=0;k<540;k+=2){
  if(terrain[row][k>>2]&(8>>(k%4)))points.push([k*3,(row-10)*3])
 }
}
const places=[ [74.8,34.1],[-122.4,37.7],[-74,40.7],[-46,-23.5],[-.1,51.5],[55.2,25.2],[103.8,1.3],[139.7,35.7],[18.4,-33.9],[151,-34],[36.8,-1.3],[10,59],[116,40],[-99,19],[28,41],[-3,5] ].map(([x,y])=>[(x+180)*4.5,(90-y)*4.5-45])
const routes=[[1,2],[2,4],[1,13],[13,3],[2,3],[3,15],[4,0],[4,11],[4,14],[14,5],[0,5],[0,6],[0,7],[0,10],[10,8],[6,9],[7,9],[12,6],[15,4]]
const base=document.querySelector('#continents'),bg=base.getContext('2d')
const sprite=document.createElement('canvas')
sprite.width=sprite.height=128
const glowCtx=sprite.getContext('2d'),paint=glowCtx.createRadialGradient(64,64,0,64,64,64)
paint.addColorStop(0,'#ccfaff');paint.addColorStop(.14,'#52baff');paint.addColorStop(.37,'#1e71ff99');paint.addColorStop(1,'#1555ff00')
glowCtx.fillStyle=paint;glowCtx.fillRect(0,0,128,128)
const curves=routes.map(([i,j])=>{
 const [x,y]=places[i],[a,b]=places[j],bend=Math.min(155,Math.hypot(a-x,b-y)*.36)
 return u=>[x+(a-x)*u,y+(b-y)*u-2*bend*u*(1-u)]
})
let roundness=1,unit=1,t=0,id=0,active=false,prev=0,px=0,py=0,mx=0,my=0,intensity=0,hover=false
function circle(context,x,y,r){
 context.ellipse(x,y,r,r*roundness,0,0,2*PI)
}
let cachedWidth,cachedHeight,cachedCSS
function cache(){
 const width=Math.min(2400,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)))
 if(!width||!canvas.clientHeight)return
 const height=Math.round(width*canvas.clientHeight/canvas.clientWidth)
 if(cachedWidth===width&&cachedHeight===height&&cachedCSS===canvas.clientWidth)return
 cachedWidth=width;cachedHeight=height;cachedCSS=canvas.clientWidth
 // Keep dots and heartbeat rings circular as the small-screen map gets taller.
 roundness=(width/1620)/(height/730)
 unit=Math.max(.82,1620/canvas.clientWidth)
 for(const layer of [canvas,base]){
 // The static coastline retains its full resolution. Only moving lights repaint.
 const pixels=layer===base?width:Math.min(width,1800)
 layer.width=pixels;layer.height=Math.round(pixels*height/width)
 layer.getContext('2d').setTransform(layer.width/1620,0,0,layer.height/730,0,0)
 }
 const gradient=bg.createLinearGradient(0,0,0,685)
 gradient.addColorStop(0,'#173672');gradient.addColorStop(.23,'#498fff');gradient.addColorStop(.47,'#2367ef');gradient.addColorStop(.8,'#3d8cff');gradient.addColorStop(1,'#102456')
 bg.fillStyle=gradient
 bg.beginPath()
 for(const [x,y] of points){
 const radius=1.65+.35*sin(.036*x-.021*y)
 bg.moveTo(x+radius,y)
 circle(bg,x,y,radius)
 }
 bg.fill()
 bg.lineWidth=1.5;bg.strokeStyle='#509dff9e'
 bg.beginPath()
 for(const curve of curves){
 const [x,y]=curve(0),[a,b]=curve(1),[m,n]=curve(.5)
 bg.moveTo(x,y);bg.quadraticCurveTo(m,n*2-(y+b)*.5,a,b)
 }
 bg.stroke()
 places.forEach(([x,y],i)=>{
 const r=i?22:40
 bg.drawImage(sprite,x-r,y-r,r*2,r*2)
 bg.beginPath();circle(bg,x,y,i?3.4:6);bg.fillStyle='white';bg.fill()
 })
 draw()
}
function draw(){
 ctx.clearRect(0,0,1621,731)
 ctx.lineWidth=1.5
 curves.forEach((curve,n)=>{
 const u=(t*(.14+.03*(n%4))+n*.317)%1,[cx,cy]=curve(u)
 const [tx,ty]=curve(Math.max(0,u-.24))
 const trail=ctx.createLinearGradient(tx,ty,cx+.001,cy)
 trail.addColorStop(0,'#398aff00');trail.addColorStop(1,'#c6f8ff')
 ctx.strokeStyle=trail;ctx.beginPath();ctx.moveTo(tx,ty)
 // The midpoint uniquely determines this quadratic sub-arc.
 const [hx,hy]=curve((u+Math.max(0,u-.24))*.5)
 ctx.quadraticCurveTo(2*hx-(tx+cx)*.5,2*hy-(ty+cy)*.5,cx,cy)
 ctx.stroke();ctx.drawImage(sprite,cx-10,cy-10,20,20)
 })
 places.forEach(([x,y],i)=>{
 if(!i)return
 const phase=(t*.47+i*.17)%1
 ctx.beginPath();circle(ctx,x,y,5+phase*23);ctx.strokeStyle='rgba(98,185,255,'+(1-phase)+')';ctx.stroke()
 })
 if(intensity>.005){
 ctx.fillStyle='#90dbff'
 const cx=Math.round(px/6)*6,cy=Math.round(py/6)*6+3
 for(let x=cx-132;x<=cx+132;x+=6){
 if(x<0||x>=1620)continue
 const k=x/3
 for(let y=cy-132;y<=cy+132;y+=6){
 const row=y/3+10
 if(row<11||row>=221||!(terrain[row][k>>2]&(8>>(k%4))))continue
 const d=Math.hypot(x-px,y-py)
 if(d>132)continue
 ctx.globalAlpha=intensity*(1-d/132)*(.53+.47*cos(d*.09-t*5))
 ctx.fillRect(x-2,y-2,4,4)
 }
 }
 ctx.globalAlpha=1
 }
 originRipple()
}
// The first location is Srinagar. A single wave fades before the next begins.
function originRipple(){
 const [x,y]=places[0]
 const scale=Math.min(3.4,unit)
 ctx.fillStyle='#fff'
 ctx.beginPath();circle(ctx,x,y,4.5*scale);ctx.fill()
 if(reduced.matches)return
 const u=(t%1.8)/1.5
 if(u>=1)return
 const radius=(5+36*(1-(1-u)**1.6))*scale
 ctx.lineWidth=(1.8-u)*scale
 ctx.strokeStyle='rgba(146,229,255,'+(.95*(1-u)**1.5)+')'
 ctx.beginPath();circle(ctx,x,y,radius);ctx.stroke()
}
let pointer=null
function frame(now){
 id=0
 if(!active||reduced.matches)return
 const dt=Math.min(50,now-prev)
 if(dt>=15){
 prev=now;t+=dt*.001
 if(pointer){
  const rect=canvas.getBoundingClientRect()
  mx=(pointer.clientX-rect.left)*1620/rect.width
  my=(pointer.clientY-rect.top)*730/rect.height
  if(!hover){px=mx;py=my}
  hover=mx>=0&&mx<=1620&&my>=0&&my<=730
  pointer=null
 }
 const ease=1-Math.exp(-dt/85)
 px+=(mx-px)*ease;py+=(my-py)*ease;intensity+=((hover?1:0)-intensity)*ease
 draw()
 }
 start()
}
function start(){if(active&&!reduced.matches&&!id)id=requestAnimationFrame(frame)}
new ResizeObserver(cache).observe(canvas)
new IntersectionObserver(([e])=>{active=e.isIntersecting;start()}).observe(canvas)
const hero=document.querySelector('#home')
hero.onpointermove=e=>{
 if(reduced.matches||e.pointerType==='touch')return
 pointer=e
}
hero.onpointerleave=()=>{pointer=null;hover=false}
reduced.onchange=()=>{draw();start()}
})()
