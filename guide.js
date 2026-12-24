(()=>{
 const guide=document.querySelector('.guide')
 const home=document.querySelector('#home')
 const slot=document.querySelector('.guide-slot')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let scheduled=false, lastY=0, active=false, timer
 const note=guide.querySelector('.guide-note')
 const greeting=guide.querySelector('.hello-note')
 let arriving=true,arrival=0,naming=false
 const landingTime=1.12
 const line=document.querySelector('.walk-line')
 let centerY,startX,leftEnd,rightEnd,walkTime=0,walkFrame=-1,gesture=-1
 let leapSheet,leapReady=false,leapFrame=-1
 let walkSheet,walkReady=false,actions,actionsReady=false,dropFrame=-1
 function prepareWalk(){
  if(walkSheet||motion.matches)return
  walkSheet=new Image()
  walkSheet.decoding='async'
  walkSheet.fetchPriority='low'
  walkSheet.onload=()=>decoded(walkSheet,()=>{walkReady=true})
  walkSheet.src='milo-walk.webp'
 }
 // The largest sheet waits until the first stop, which always uses the wave.
 function prepareActions(){
  if(actions||motion.matches)return
  actions=new Image()
  actions.decoding='async'
  actions.fetchPriority='low'
  actions.onload=()=>decoded(actions,()=>{actionsReady=true})
  actions.src='milo-gestures.webp'
 }
 function prepareLeap(){
  if(leapSheet||motion.matches)return
  leapSheet=new Image()
  leapSheet.decoding='async'
  leapSheet.fetchPriority='low'
  leapSheet.onload=()=>decoded(leapSheet,()=>{leapReady=true})
  leapSheet.src='milo-leap.webp'
 }
 function center(){
  return {x:startX,y:centerY,size:heroSize}
 }
 function endArrival(){
  stopGlide()
  release(greeting)
  arriving=false
  guide.classList.toggle('live',loaded)
  guide.classList.toggle('arriving',false)
  guide.classList.toggle('naming',false)
  greeting.style.opacity=0
  greeting.style.transform=''
  life=0;lastFrame=-1
 }
 function hover(){
  const p=center()
  p.y-=Math.min(heroSize*1.32,Math.max(24,(centerY-80)*.52))
  return p
 }
 let glide
 function stopGlide(){
  if(!glide)return
  glide.bot.cancel()
  glide=null
 }
 function descend(){
  const target=hover()
  if(glide){
   if(glide.x===target.x&&glide.y===target.y&&glide.size===heroSize)return
   stopGlide()
  }
  const t=clamp(arrival/landingTime)
  const x=target.x,y=target.y-(target.y+.73*heroSize)*(1-t)**2
  place(x,y)
  if(!document.timeline||!guide.animate)return
  // The landing runs on the browser timeline, independent of canvas redraws.
  const bot=[]
  for(let i=0;i<=36;i++){
   const u=i/36,p={x,y:target.y-(target.y+.73*heroSize)*(1-u)**2}
   bot.push({transform:'translate3d('+p.x+'px,'+p.y+'px,0)'})
  }
  const opts={duration:landingTime*1000,fill:'both'}
  glide={...target,bot:guide.animate(bot,opts)}
  glide.bot.currentTime=arrival*1000
 }
 let returnSeconds=null,walkOrigin=null,menuLanding=false
 function touchdown(seconds){
  const u=clamp(seconds/.84),bounce=clamp((u-.72)/.28)
  const high=hover().y
  dropFrame=Math.round(u*47)
  place(startX,high+(centerY-high)*clamp(u/.72)**1.65-heroSize*.13*Math.sin(Math.PI*bounce)*(1-bounce))
  if(u===1){if(arriving)endArrival();startWalk()}
 }
 function startWalk(){
  returnSeconds=null
  walkOrigin=null
  release(greeting)
  walkTime=0
  reactionStop=null;legId=null
  gesture=walkFrame=-1
  prepareWalk()
  place(startX,centerY)
 }
 function returnGreeting(){
  prepareWalk()
  walkOrigin=null
  returnSeconds=0
  walkTime=0;life=0;lastFrame=-1
  greeting.style.opacity='0'
  greeting.textContent="Got an idea? Let's build!"
  guide.classList.toggle('welcoming',true)
 }
 const smooth=u=>u*u*(3-2*u)
 const clamp=u=>Math.min(1,Math.max(0,u))
 // A single canvas and animation clock stay with the visitor throughout the page.
 const canvas=guide.querySelector('canvas')
 const ctx=canvas.getContext('2d')
 const intro=new Image(),sheet=new Image(),fall=new Image()
 let fallReady=false
 let introReady=false,fullReady=false
 let previous=0,tickId,lastFrame=-1,loaded=false
 const lowerLine=document.querySelector(".intro h1 span")
 let width,heroSize,lineStep,lowerWidth,perch
 function measure(){
  if(width!==document.documentElement.clientWidth)legId=null
  width=document.documentElement.clientWidth
  heroSize=slot.offsetWidth
  // Layout offsets exclude the button's entrance transform.
  const size=Math.min(heroSize,back.offsetWidth*1.5)
  perch={x:back.offsetLeft+(back.offsetWidth-size)/2,y:back.offsetTop-size-1,size}
  lineStep=line.offsetHeight
  lowerWidth=lowerLine.offsetWidth
  let top=0
  for(let el=line;el;el=el.offsetParent)top+=el.offsetTop
  centerY=top+line.offsetHeight*.16-heroSize*.89
  const half=Math.min(width/2-6,line.offsetWidth/2)
  leftEnd=width/2-half
  rightEnd=width/2+half-heroSize
  startX=Math.min(rightEnd,Math.max((width-heroSize)/2,Math.min(270,width*.69)-heroSize*.14))

 }
 function pose(){
  return perch
 }
 let drawnSize=0
 function setSize(size){
  size=Math.round(size*2)/2
  if(size===drawnSize)return
  drawnSize=size
  guide.style.setProperty('--robot-size',size+'px')
 }
 function dock(){
  const p=pose()
  setSize(p.size)
  place(p.x,p.y)
 }
 // The 3D pose loop runs independently of travel, even while writing the menu.
 const speed=.55
 let life=0
 // A card starts at the chest pocket, tracks the lifting paw, then opens.
 const hands=[new Image(),new Image()],ready=[false,false]
 let presenting=null
 function loadHand(i){
  if(hands[i].src||motion.matches)return
  hands[i].decoding='async'
  hands[i].onload=()=>decoded(hands[i],()=>{ready[i]=true})
  hands[i].src=i?'milo-right.webp':'milo-pocket.webp'
 }
 function present(el,seconds,duration,right=false,above=false){
  if(motion.matches)return
  const side=right?1:0,dir=right?1:-1
  const phase=Math.max(0,Math.min(seconds/.78,(duration-seconds)/.38))
  const reach=smooth(clamp((phase-.28)/.46))
  const open=smooth(clamp((phase-.5)/.5))
  const arc=Math.sin(Math.PI*open)
  const ax=above?0:dir*.36,ay=above?0:.44
  const dx=(dir*(.07+.30*reach)-ax)*(1-open)*drawnSize
  const dy=(.68-.27*reach-ay-.12*open)*(1-open)*drawnSize
  if(phase<1||presenting?.el!==el||!presenting.open){
  el.style.opacity=clamp((phase-.285)/.11)
  el.style.transform='translate3d('+dx+'px,'+dy+'px,0) rotate('+dir*14*(1-open)+'deg) scale('+(.045+.955*open+.08*arc)+')'
  }
  const f=phase<1?Math.floor(phase*47):47+Math.round(8-8*Math.cos((seconds-.78)*6))
  presenting={el,side,f,open:phase>=1}
 }
 function release(el){
  if(presenting?.el===el)presenting=null
  el.style.opacity=''
  el.style.transform=''
 }
 let invite,inviteReady=false,landedAt=null
 function prepareInvite(){
  if(invite||motion.matches)return
  invite=new Image()
  invite.decoding='async'
  invite.fetchPriority='low'
  invite.onload=()=>decoded(invite,()=>{inviteReady=true})
  invite.src='milo-invite.webp'
 }
 // Ease into the stride and shorten the last step before each stop.
 function stride(a,b,y,t){
  const ramp=.14
  const u=clamp(t)
  const edge=Math.min(u,1-u)
  const fraction=(edge<ramp?edge*edge/(2*ramp):edge-ramp/2)/(1-ramp)
  const distance=(u<.5?fraction:1-fraction)*(b-a)
  walkFrame=(b>a?32:0)+Math.floor(Math.abs(distance)*32/(heroSize*.67))%32
  place(a+distance,y)
 }
 function hopLine(a,b,y0,y1,t,flight){
  const prep=.18,settle=.23
  const u=clamp((t-prep)/flight)
  // Ballistic arc measured in mascot heights, with the feet planted
  // through the anticipation and the weight transfer after impact.
  const gravity=heroSize*12
  const rise=.5*gravity*flight*flight*u*(1-u)
  const f=t<prep?9*t/prep:u<1?9+26*u:35+12*clamp((t-prep-flight)/settle)
  if(leapReady)leapFrame=(b>a?48:0)+Math.round(f)
  else if(fallReady)dropFrame=Math.round(f)
  place(a+(b-a)*u,y0+(y1-y0)*u-rise)
 }
 // Draw from a shuffled set, preserving the remaining choices across visits.
 let choices=[],lastMove=-1,reactionStop=null,move=0,legId=null,midway=false,split=.5
 function nextMove(){
  if(!actionsReady){prepareActions();return 0}
  if(!choices.length){
   choices=Array.from({length:13},(_,i)=>i)
   for(let i=choices.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[choices[i],choices[j]]=[choices[j],choices[i]]
   }
   if(choices[12]===lastMove)choices.unshift(choices.pop())
  }
  lastMove=choices.pop()
  return lastMove
 }
 function reactAt(id,x,y,u){
  if(reactionStop!==id){
   reactionStop=id
   move=nextMove()
  }
  gesture=move?64+(move-1)*32+Math.round(31*u):introReady?Math.round(63*Math.sin(Math.PI*u)):-1
  const cheer=move===2?Math.sin(Math.PI*clamp((u-.22)/.56))**2:0
  place(x,y-heroSize*.34*cheer)
 }
 let midTime=-1,midDuration=0,midX,midY
 function patrol(delta){
  const span=rightEnd-leftEnd
  const from=walkOrigin===null?startX:leftEnd+span*walkOrigin
  const leftFirst=from>=(leftEnd+rightEnd)/2-1
  const a=leftFirst?leftEnd:rightEnd,b=leftFirst?rightEnd:leftEnd
  const speed=Math.max(heroSize*1.1,span/6)
  const first=Math.abs(from-a)/speed
  if(!walkReady||span<=0||motion.matches){place(from,centerY);return}
  // Keep the stride clock still during an optional mid-line performance.
  if(midway&&legId!==null&&midTime<midDuration&&midTime>=0){
   midTime+=delta
   reactAt(legId+.5,midX,midY,clamp(midTime/midDuration))
   return
  }
  walkTime+=delta
  if(walkTime<first){stride(from,a,centerY,walkTime/first);return}
  // On small screens stay on the top line, clear of the words.
  const single=width<=800
  if(!single)prepareLeap()
  const inset=single?0:Math.min(span*.45,Math.max(0,(span+heroSize-lowerWidth)/2))
  const c=a+(leftFirst?inset:-inset),d=b+(leftFirst?-inset:inset)
  const low=single?centerY:centerY+lineStep
  const upperWalk=span/speed,lowerWalk=Math.abs(c-d)/speed
  const pause=1.65
  const flight=Math.min(.84,Math.max(.61,Math.sqrt(2*lineStep/(12*heroSize))+.24,inset/heroSize*.36))
  const jump=single?0:flight+.41
  const period=upperWalk+lowerWalk+2*(pause+jump)
  const cycle=Math.floor((walkTime-first)/period)
  let t=(walkTime-first)%period
  const lower=t>=pause+jump+lowerWalk
  if(lower)t-=pause+jump+lowerWalk
  const leg=cycle*2+Number(lower)
  if(t<pause){
   reactAt(leg,lower?d:a,lower?low:centerY,t/pause)
  }else if(t<pause+jump){
   hopLine(lower?d:a,lower?b:c,lower?low:centerY,lower?centerY:low,t-pause,flight)
  }else{
   t-=pause+jump
   const x0=lower?b:c,x1=lower?a:d,y=lower?centerY:low
   const duration=lower?upperWalk:lowerWalk
   if(legId!==leg){
    legId=leg
    midway=duration>1.7&&Math.random()<.55
    midTime=-1
    split=.36+Math.random()*.28
    midDuration=1.32+Math.random()*.54
   }
   const u=t/duration
   if(!midway)stride(x0,x1,y,u)
   else{
    const stop=x0+(x1-x0)*split
    if(u<split)stride(x0,stop,y,u/split)
    else if(midTime<0){
     midTime=0;midX=stop;midY=y
     reactAt(leg+.5,stop,y,0)
    }else stride(stop,x1,y,(u-split)/(1-split))
   }
  }
 }
 function draw(){
  if(writing&&introReady&&!motion.matches){
   const trick=play&&tricksReady
   const key=trick?2100+play.cell:2000
   if(lastFrame===key)return
   lastFrame=key
   const n=canvas.width
   ctx.clearRect(0,0,n,n)
   if(trick)ctx.drawImage(tricks,play.cell%16*128,Math.floor(play.cell/16)*128,128,128,0,0,n,n)
   else ctx.drawImage(intro,0,288,144,144,0,0,n,n)
   return
  }
  if(leapFrame>=0&&!active&&!writing&&!flying){
   const f=leapFrame,n=canvas.width
   if(lastFrame===1000+f)return
   lastFrame=1000+f
   ctx.clearRect(0,0,n,n)
   ctx.drawImage(leapSheet,f%16*144,Math.floor(f/16)*144,144,144,0,0,n,n)
   return
  }
  if((arriving&&!naming)||dropFrame>=0){
   if(!fallReady)return
   const f=dropFrame>=0?dropFrame:Math.min(24,Math.floor(arrival/landingTime*25)),n=canvas.width
   if(lastFrame===500+f)return
   lastFrame=500+f
   ctx.clearRect(0,0,n,n)
   ctx.drawImage(fall,f%16*144,Math.floor(f/16)*144,144,144,0,0,n,n)
   return
  }
  if(!loaded)return
  if(presenting&&!motion.matches&&!writing&&!flying&&ready[presenting.side]){
   const {f,side}=presenting,key=600+side*64+f,n=canvas.width
   if(lastFrame===key)return
   lastFrame=key
   ctx.clearRect(0,0,n,n)
   ctx.drawImage(hands[side],f%16*144,Math.floor(f/16)*144,144,144,0,0,n,n)
   return
  }
  if(!writing&&!flying&&!active&&!motion.matches&&(walkFrame>=0||gesture>=0)){
   const waving=gesture>=0,f=waving?gesture:walkFrame
   const key=1200+f+(waving?64:0),n=canvas.width
   if(key===lastFrame)return
   lastFrame=key
   ctx.clearRect(0,0,n,n)
   const cell=waving&&f>=64?f-64:f
   const tile=waving&&f>=64?128:144
   ctx.drawImage(waving?(f>=64?actions:intro):walkSheet,cell%16*tile,Math.floor(cell/16)*tile,tile,tile,0,0,n,n)
   return
  }
  const poseIndex=motion.matches?0:life*24%240
  // Use the dedicated high-frame-rate wave for the entire toss. On slow
  // connections the waving paw keeps moving until the full loop is decoded.
  const pointing=inviteReady&&landedAt!==null&&!motion.matches&&!writing&&!flying&&!tour
  const waving=introReady&&(poseIndex<32||!fullReady)
  const waveIndex=Math.floor(poseIndex*2)
  const frame=pointing?Math.floor(Math.max(0,life-landedAt)*24)%128:waving?(waveIndex<64?waveIndex:37+Math.abs((waveIndex-63)%52-26)):Math.floor(poseIndex)
  const key=pointing?310+frame:waving?frame+240:frame
  if(lastFrame===key)return
  lastFrame=key
  const size=canvas.width,cell=pointing||waving?144:(sheet.naturalWidth||size*16)/16
  ctx.clearRect(0,0,size,size)
  ctx.drawImage(pointing?invite:waving?intro:sheet,frame%16*cell,Math.floor(frame/16)*cell,cell,cell,0,0,size,size)
 }
 function tick(now){
  const delta=previous?Math.min(64,now-previous)/1000:0
  previous=now
  walkFrame=gesture=dropFrame=leapFrame=-1
  if(arriving){
   arrival=glide?glide.bot.currentTime/1000:arrival+delta
   if(arrival<landingTime){
    life+=delta*.84
    draw()
    if(!glide)descend()
    tickId=requestAnimationFrame(tick)
    return
   }
   if(!naming){
    stopGlide()
    place(startX,hover().y)
    prepareWalk()
    naming=true
    guide.classList.toggle('live',loaded)
    guide.classList.toggle('naming',true)
    life=0
   }
   const elapsed=arrival-landingTime
   if(elapsed>=1.85&&naming===true){
    naming=2
    guide.classList.toggle('naming',false)
    life=0
   }
   if(elapsed<4.46)present(greeting,naming===true?elapsed:elapsed-1.85,naming===true?1.85:2.61,false,false)
   else if(presenting?.el===greeting)release(greeting)
   const high=hover().y
   if(elapsed<4.46){
    place(startX,high+heroSize*.045*Math.sin(elapsed*4*Math.PI/4.46))
   }else{
    touchdown(elapsed-4.46)
   }
  }
  if(writing&&play)perform(delta)
  if(crossing)advanceCrossing(delta)
  if(!flying)life+=delta*.84
  if(!arriving&&!writing&&!active&&!flying&&!menuLanding){
   if(returnSeconds!==null){
    returnSeconds+=delta
    if(returnSeconds<3.5){
     place(startX,hover().y+heroSize*.045*Math.sin(returnSeconds*4*Math.PI/3.5))
     present(greeting,returnSeconds,3.5)
    }else{
     if(presenting?.el===greeting)release(greeting)
     touchdown(returnSeconds-3.5)
    }
   }
   if(returnSeconds===null)patrol(delta)
  }
  draw()
  tickId=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(tickId)
  previous=0
  if(document.hidden||flying)return
  if(motion.matches){release(note);release(greeting);if(arriving)endArrival();lastFrame=-1;draw();return}
  if(!intro.src){
   const compact=document.documentElement.clientWidth<=800
   canvas.width=canvas.height=compact?144:208
   fall.decoding='async'
   fall.onload=()=>decoded(fall,()=>{
    fallReady=true
    if((arriving&&!naming)||dropFrame>=0){draw();guide.classList.toggle('live',true)}
   })
   if(arriving)fall.src='milo-fall.webp'
   loadHand(0)
   intro.decoding='async'
   intro.fetchPriority='high'
   intro.src='milo-wave48.webp'
  }
  if(loaded||arriving)tickId=requestAnimationFrame(tick)
 }
 function loadLoop(){
   if(sheet.src||motion.matches)return
   const compact=document.documentElement.clientWidth<=800
   sheet.fetchPriority='low'
   sheet.decoding='async'
   sheet.src=compact?'milo-small.webp':'milo-k-motion.webp'
 }
 function begin(){
  if(loaded)return
  loaded=true
  draw()
  if(!arriving||naming)guide.classList.toggle('live',true)
  sync()
 }
 function decoded(image,ready){
  if(image.decode)image.decode().then(ready,ready)
  else ready()
 }
 intro.onerror=loadLoop
 intro.onload=()=>decoded(intro,()=>{introReady=true;begin()})
 sheet.onload=()=>decoded(sheet,()=>{fullReady=true;begin()})
 document.addEventListener('visibilitychange',sync)
 motion.addEventListener('change',()=>{if(flying&&motion.matches)finish(false);if(writing)settleMenu();sync();schedule()})
 function place(x,y){
  const transform='translate3d('+x+'px,'+y+'px,0)'
  if(guide.style.transform!==transform)guide.style.transform=transform
 }
 function reset(){
  stopTour()
  clearTimeout(timer)
  settle()
  release(note)
  guide.classList.toggle('fetching',false)
  guide.classList.toggle('carrying',false)
  guide.classList.toggle('announcing',false)
  guide.style.setProperty('--lean','0deg')
  note.style.transform=''
  note.style.opacity=''
  note.textContent=''
 }
 const city=document.querySelector('.city-view')
 let nearCity=true
 if(city&&typeof IntersectionObserver!=='undefined'){
  new IntersectionObserver(([entry])=>{
   nearCity=entry.isIntersecting
   if(!nearCity)roofIndex=0
   schedule()
  },{rootMargin:'150px 0px'}).observe(city)
 }
 const roofs=[
  [.61,.53,'Prototypes'],[.42,.62,'Websites'],[.19,.47,'Web apps'],
  [.29,.27,'Mobile apps'],[.79,.30,'Client portals'],[.68,.45,'Dashboards'],
  [.23,.53,'Internal tools'],[.58,.24,'SaaS platforms'],[.49,.66,'APIs'],
  [.45,.21,'Cloud services'],[.75,.47,'AI assistants'],[.31,.39,'Automations'],[.70,.34,'Software']
 ]
 let tour=null,roofIndex=0
 function stopTour(){
  if(!tour)return
  cancelAnimationFrame(tour.frame)
  tour=null
  release(note)
  guide.classList.toggle('on-roofs',false)
  guide.classList.toggle('to-right',false)
  guide.classList.toggle('announcing',false)
  guide.style.setProperty('--lean','0deg')
  note.textContent=''
 }
 function hop(now){
  const box=city.getBoundingClientRect()
  const size=Math.max(44,Math.min(88,box.width*.145))
  const elapsed=Math.max(0,now-tour.start)*speed
  const step=Math.floor(elapsed/2300)
  const index=(tour.first+step)%roofs.length
  const ms=elapsed%2300
  const u=clamp(ms/560),ease=smooth(u)
  const current=roofs[index]
  const prev=roofs[(index+roofs.length-1)%roofs.length]
  const x=box.left+box.width*current[0],y=box.top+box.height*current[1]
  const fromX=step?box.left+box.width*prev[0]:tour.x
  const fromY=step?box.top+box.height*prev[1]:tour.y
  const arc=4*u*(1-u)
  const lift=Math.min(size*1.35,Math.max(0,Math.min(fromY,y)-size-72))
  const bounce=ms>560&&ms<720?Math.sin(Math.PI*(ms-560)/160)*3:0
  const diameter=step?size:tour.size+(size-tour.size)*ease
  setSize(diameter)
  place(fromX+(x-fromX)*ease-diameter/2,fromY+(y-fromY)*ease-lift*arc+bounce-diameter*.87)
  guide.style.setProperty('--lean',Math.sign(x-fromX)*14*arc+'deg')
  const talking=ms>=720&&ms<2130
  if(talking&&note.textContent!==current[2]){
   roofIndex=(index+1)%roofs.length
   note.textContent=current[2]
   guide.classList.toggle('to-right',current[0]<.5)
  }
  if(talking)present(note,(ms-720)/550,1410/550,current[0]<.5)
  else if(presenting?.el===note)release(note)
  if(!talking&&ms<560)note.textContent=''
  guide.classList.toggle('announcing',talking)
  tour.frame=requestAnimationFrame(hop)
 }
 function visitCity(){
  if(!city||motion.matches)return false
  const box=city.getBoundingClientRect()
  if(box.top+box.height<0||box.top>innerHeight){
   roofIndex=0
  }
  if(!box.width||box.top+box.height*.21<104||box.top+box.height*.66>innerHeight-12)return false
  if(!tour){
   const start=guide.getBoundingClientRect()
   returnFlight?.cancel()
   clearTimeout(timer)
   reset()
   guide.classList.toggle('on-roofs',true)
   tour={first:roofIndex,start:performance.now(),x:start.left+start.width/2,y:start.top+start.width*.87,size:start.width}
   hop(tour.start)
  }
  return true
 }
 // Scroll sets the destination. The animation clock limits travel on fast flicks.
 let crossing=null
 function stopCrossing(){
  if(!crossing)return
  crossing=null
  guide.classList.toggle('crossing',false)
  settle()
 }
 function advanceCrossing(dt){
  const c=crossing
  if(c.progress===c.goal&&c.goal!==1)return
  const step=dt/.68
  c.progress+=Math.max(-step,Math.min(step,c.goal-c.progress))
  const u=smooth(c.progress),end=hover(),arc=4*u*(1-u)
  const lift=Math.min(innerHeight*.095,Math.max(0,end.y-64)*.7)
  const startX=Math.min(c.x,width-c.size)
  const x=startX+(end.x-startX)*u
  const startY=Math.min(c.y,innerHeight-c.size)
  const y=startY+(end.y-startY)*u-lift*arc
  const scale=1+(end.size/c.size-1)*u
  guide.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')'
  guide.style.setProperty('--lean',(-9*arc)+'deg')
  if(c.progress===1&&scrollY<=1){
   stopCrossing()
   lastY=0
   update()
  }
 }
 function crossToHero(y,range){
  if(!crossing){
   const box=guide.getBoundingClientRect()
   if(!box.width)return false
   reset()
   returnFlight?.cancel()
   guide.classList.toggle('crossing',true)
   crossing={x:box.left,y:box.top,size:box.width,progress:0}
   setSize(box.width)
  }
  crossing.goal=y<=1?1:clamp(1-y/range)
  return true
 }
 let lastScrollTime=0
 function follow(y,remaining){
  const p=pose(),height=innerHeight
  const approach=Math.min(360,height*.48)
  const amount=motion.matches?Number(remaining<=1):smooth(clamp(1-remaining/approach))
  const x=p.x,top=p.y
  // On phones the corner is over content, so Milo rests until the footer.
  guide.classList.toggle('tucked',width<=650&&amount<.85)
  setSize(p.size+(heroSize-p.size)*amount)
  if(amount>0){
   const end=slot.getBoundingClientRect()
   const arc=Math.sin(Math.PI*amount)*Math.min(64,height*.075)
   place(x+(end.left-x)*amount,top+(end.top-remaining-top)*amount-arc)
  }else place(x,top)
  if(y!==lastY&&!motion.matches){
   const now=performance.now()
   const velocity=(y-lastY)/Math.max(16,Math.min(60,now-lastScrollTime))
   lastScrollTime=now
   const tilt=Math.tanh(velocity*.75)*(1-amount)
   guide.style.setProperty('--lean',(-8*tilt)+'deg')
   guide.style.setProperty('--lift',(-p.size*.055*tilt)+'px')
   clearTimeout(timer)
   timer=setTimeout(settle,130)
  }
 }
 function settle(){
  guide.style.setProperty('--lean','0deg')
  guide.style.setProperty('--lift','0px')
 }
 function update(){
  scheduled=false
  if(writing){if(!penFrame)park();return}
  if(flying)return
  const y=Math.max(0,scrollY)
  if(arriving&&(y>1||motion.matches))endArrival()
  const height=innerHeight, width=document.documentElement.clientWidth
  const remaining=Math.max(0,document.documentElement.scrollHeight-height-y)
  if(y>1){loadHand(1);loadLoop()}
  if(remaining<height*1.75)prepareInvite()
  if(remaining<=2&&landedAt===null)landedAt=life
  if(remaining>2)landedAt=null
  const threshold=Math.max(100,Math.min(height,home.offsetHeight)*.42)
  const range=Math.min(height*.65,home.offsetHeight*.65)
  if(active&&loaded&&!motion.matches&&y<range&&(crossing||lastY>y)){
   if(crossToHero(y,range)){lastY=y;return}
  }
  stopCrossing()
  const show=y>1||remaining<100
  if(show!==active){
   active=show
   if(!show){clearTimeout(timer);settle()}
   if(show){if(menuLanding){menuLanding=false;returnFlight?.cancel()}returnSeconds=null;release(greeting);guide.classList.toggle('welcoming',false)}
   else{previous=0;returnGreeting();draw()}
   guide.classList.toggle('following',show)
  }
  if(!show){
   if(tour||note.textContent)reset()
   roofIndex=0
   if(arriving){
    setSize(heroSize)
    if(!naming)descend()
    else place(startX,hover().y)
   }else{
    prepareWalk();setSize(heroSize)
    if(returnSeconds!==null&&!motion.matches)place(startX,hover().y)
    else patrol(0)
   }
   lastY=y
   return
  }
  if(nearCity&&y>=threshold&&visitCity()){lastY=y;return}
  stopTour()
  canvas.style.transform=''
  follow(y,remaining)
  lastY=y
 }
 const back=document.querySelector('.back')
 let flying=false,frame
 function finish(landed){
  if(!flying)return
  flying=false
  cancelAnimationFrame(frame)
  guide.classList.toggle('launching',false)
  guide.style.setProperty('--lean','0deg')
  if(landed){
   if(!active)returnGreeting()
   history.replaceState(history.state,'','#home')
   home.setAttribute('tabindex','-1')
   home.focus({preventScroll:true})
  }
  lastY=scrollY
  update()
  sync()
 }
 function launch(event){
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
  if(motion.matches){returnGreeting();return}
  event.preventDefault()
  if(writing||flying||scrollY<=0)return
  prepareWalk()
  const start=scrollY,box=guide.getBoundingClientRect()
  stopCrossing()
  returnFlight?.cancel()
  const x=box.left,y=box.top,size=box.width
  const target=pose().x
  const duration=Math.min(1250,580+Math.sqrt(start)*8)
  flying=true
  cancelAnimationFrame(tickId)
  reset()
  clearTimeout(timer)
  guide.classList.toggle('launching',true)
  guide.style.setProperty('--lean','0deg')
  const began=performance.now()
  const launchLife=life
  function lift(now){
   const elapsed=Math.max(0,now-began)*speed
   life=launchLife+elapsed*.001
   draw()
   const t=Math.min(1,Math.max(0,(elapsed-210)/duration))
   const travel=t*t*(3-2*t)
   const arc=Math.min(1,t*2)
   const destination=hover()
   const settle=smooth(clamp((t-.45)/.55))
   const dx=x+(target-x)*smooth(arc)
   const dy=y+9*Math.sin(Math.PI*Math.min(1,elapsed/210))
   setSize(size+(destination.size-size)*settle)
   place(dx+(destination.x-dx)*settle,dy+(destination.y-dy)*travel-55*Math.sin(Math.PI*t))
   guide.style.setProperty('--thrust',1-settle)
   guide.style.setProperty('--lean',Math.min(18,(target-x)*.09)*Math.sin(Math.PI*arc)+'deg')
   window.scrollTo({top:start*(1-travel),behavior:'instant'})
   if(t===1)finish(true)
   else frame=requestAnimationFrame(lift)
  }
  lift(began)
 }
 back.addEventListener('click',launch)
 for(const type of ['wheel','touchstart','pointerdown','keydown']){
  addEventListener(type,event=>{
   if(flying&&(type==='wheel'||type==='keydown'||!back.contains(event.target)))finish(false)
  },{passive:true})
 }
 // Use the same mascot while this same canvas writes the menu.
 const menuButton=document.querySelector('#menu')
 const nav=document.querySelector('#nav')
 const labels=[...nav.querySelectorAll('a span')]
 let writing=false,penFrame,returnFlight,origin,started
 function wand(angle,scale){
  guide.style.setProperty('--wand-angle',angle+'rad')
  guide.style.setProperty('--wand-scale',scale)
 }
 const point=document.querySelector('#spell-point')
 let play=null,tricks,tricksReady=false
 function loadTricks(){
  if(tricks||motion.matches)return
  tricks=new Image()
  tricks.decoding='async'
  tricks.onload=()=>decoded(tricks,()=>{tricksReady=true})
  tricks.onerror=()=>{tricks=null}
  tricks.src='milo-starlight.webp'
 }
 function menuPose(panel){
  const size=Math.min(78,panel.width*.218,panel.height*.37)
  return {size,x:panel.right-size-8,y:panel.top+panel.height*.69-size*.5}
 }
 function grip(x=0,y=0){
  guide.style.setProperty('--grip-x',x+'%')
  guide.style.setProperty('--grip-y',y+'%')
 }
 function park(){
  penFrame=0
  const {x,y,size}=menuPose(nav.getBoundingClientRect())
  play={x,y,size,time:0,cell:0}
  grip()
  wand(1,1)
  setSize(size)
  place(x,y)
  guide.style.setProperty('--lean','0deg')
  guide.classList.toggle('inking',false)
 }
 // The sprite and prop share a 25 fps clock. These are the hand coordinates
 // used to render the matching 3D poses, including the wind-up and catch.
 // All positions use the same 100-unit stage as the character and wand.
 function trickPose(t){
  const limit=v=>Math.min(1,Math.max(0,v))
  const ease=v=>{v=limit(v);return v*v*(3-2*v)}
  const pulse=(a,b)=>Math.sin(Math.PI*limit((t-a)/(b-a)))**2
  const arc=(a,b)=>{const u=limit((t-a)/(b-a));return 4*u*(1-u)}
  const wave=pulse(.25,2.6), flourish=pulse(5.3,8.3), bow=pulse(11.1,12.65)
  const beat=Math.sin((t-.25)*5.2),twirl=Math.sin((t-5.3)*5.8)
  const first=t<7, start=first?3.32:8.96, duration=first?1.16:1.04
  const end=start+duration, u=limit((t-start)/duration)
  const prep=pulse(start-.67,start-.07), dip=pulse(end-.035,end+.52)
  const throwLift=ease((t-start+.24)/.24)*(1-ease((t-start)/.38))
  const receive=ease((t-end+.39)/.39)*(1-ease((t-end)/.24))
  const lift=throwLift+receive
  const bounce=arc(5.72,6.24)+arc(6.42,6.98)
  const bob=1.25*Math.sin(t*Math.PI*10/12.8)+5*prep+6*dip-3*lift+5*bow
  const side=first?-1:1
  const holder=u<.5?side:-side
  const hands=[-1,1].map(sign=>{
   const holding=sign===holder
   const power=sign===side?throwLift:receive
   const extend=sign===side?1-ease(u*3):ease((u-.46)/.38)
   const play=sign===-1?wave*beat:flourish*twirl
   const reach=22*extend+3*power-5*(holding?prep+dip:0)
   const x=50+sign*(17+reach*.46+play*3)
   const y=68+ bob-14*extend-9*power+5*play+4*(holding?prep+dip:0)
   return [x,y]
  })
  const take=hands[holder===-1?0:1]
  let x=take[0],y=take[1],angle=holder<0?1:Math.PI-1
  angle+=holder*(.48*prep+.39*dip-.34*lift)+.36*wave*beat+.32*flourish*twirl-.62*bow
  const airborne=u>0&&u<1
  if(airborne){
   const from=side<0?1.34:Math.PI-1.34
   const to=Math.PI-from
   angle=from+(to-from+side*2*Math.PI)*u
   const radius=29
   const mid=28.5+radius*Math.cos(1.34)
   x=50+side*mid*(1-2*u)+radius*Math.cos(angle)
   y=42-radius*Math.sin(1.34)-(first?76:67)*4*u*(1-u)+radius*Math.sin(angle)
  }
  return {x,y,angle,jump:7*bounce}
 }
 function perform(delta){
  if(!tricksReady||!introReady)return
  const {x,y,size}=play
  play.time=(play.time+delta)%12.8
  const cell=Math.floor(play.time*25)
  if(cell===play.cell)return
  play.cell=cell
  const t=cell/25
  const pose=trickPose(t)
  // Step inward before the right-hand catch to leave room for the star.
  const shift=smooth(clamp((t-3.32)/1.1))*(1-smooth(clamp((t-8.96)/1.04)))
  place(x-size*.42*shift,y-size*pose.jump/100)
  grip(pose.x-23,pose.y-53)
  wand(pose.angle,1)
 }
 function write(now){
  const elapsed=Math.max(0,now-started)
  const arrive=smooth(clamp(elapsed/235))
  const flick=smooth(clamp((elapsed-150)/110))
  const travel=clamp((elapsed-260)/165)
  const phase=Math.max(0,(elapsed-425)/215)
  const row=Math.min(labels.length-1,Math.floor(phase))
  const stroke=clamp((phase-row)/.74)
  const hop=smooth(clamp((phase-row-.74)/.26))
  const panel=nav.getBoundingClientRect()
  const line=labels[row].getBoundingClientRect()
  const next=labels[row+1]?.getBoundingClientRect()
  const {x,y,size}=menuPose(panel)
  const angle=1+.44*smooth(clamp(elapsed/150))-.89*flick+.45*smooth(clamp((elapsed-260)/530))
  const casting=elapsed>=260&&phase<labels.length
  if(casting){
   // Launch a single free spark, then let it follow the visible text edge.
   const sx=23-64*Math.cos(.55),sy=53-64*Math.sin(.55)
   const edge=line.left+line.width*stroke
   const tx=(edge+((next?.left??edge)-edge)*hop-x)*100/size
   const ty=(line.top+line.height*.56+((next?.top??line.top)-line.top)*hop-y)*100/size
   const px=sx+(tx-sx)*travel
   const py=sy+(ty-sy)*travel-65*Math.sin(Math.PI*travel)+3*Math.sin(stroke*4*Math.PI)
   const scale=1-smooth(clamp((phase-labels.length+.26)/.26))
   point?.setAttribute('transform','translate('+px+' '+py+') rotate('+elapsed*.32+') scale('+scale+')')
  }
  wand(angle,arrive)
  labels.forEach((label,i)=>{
   const ink=i<row?1:i===row?stroke:0
   const clip=ink===1?'none':'inset(-4px '+(100-ink*100)+'% -4px 0)'
   if(label.style.clipPath!==clip)label.style.clipPath=clip
  })
  setSize(origin.width+(size-origin.width)*arrive)
  place(origin.left+(x-origin.left)*arrive,origin.top+(y-origin.top)*arrive)
  guide.classList.toggle('inking',casting)
  guide.style.setProperty('--lean',8*(arrive-2*flick+smooth(clamp((elapsed-260)/420)))+'deg')
  if(phase<labels.length)penFrame=requestAnimationFrame(write)
  else park()
 }
 function menuState(){
  const open=menuButton.getAttribute('aria-expanded')==='true'
  if(open===writing)return
  const box=guide.getBoundingClientRect()
  stopCrossing()
  returnFlight?.cancel()
  cancelAnimationFrame(penFrame)
  menuLanding=false
  play=null
  grip()
  writing=open
  if(open){
   loadTricks()
   if(arriving){endArrival();dock()}
   if(flying)finish(false)
   clearTimeout(timer)
   reset()
   origin=box
   canvas.style.transform=''
   guide.classList.toggle('writing',true)
   draw()
   nav.scrollTop=0
   started=performance.now()
   if(motion.matches)park()
   else write(started)
  }else{
   labels.forEach(label=>label.style.clipPath='')
   guide.classList.toggle('inking',false)
   previous=0
   draw()
   update()
   if(!active&&!motion.matches&&scrollY<=1){
    startWalk()
    walkOrigin=clamp((box.left+box.width/2-heroSize/2-leftEnd)/Math.max(1,rightEnd-leftEnd))
    menuLanding=true
    patrol(0)
   }
   const dest=guide.getBoundingClientRect()
   guide.classList.toggle('writing',false)
   if(!motion.matches&&!tour&&dest.width){
    const scale=box.width/dest.width
    returnFlight=guide.animate([
     {transform:'translate3d('+box.left+'px,'+box.top+'px,0) scale('+scale+')',transformOrigin:'0 0',zIndex:5},
     {transform:guide.style.transform,transformOrigin:'0 0',zIndex:5}
    ],{duration:530,easing:'cubic-bezier(.25,.8,.3,1)'})
    returnFlight.onfinish=()=>{menuLanding=false;previous=0}
   }else{
    menuLanding=false
   }
  }
 }
 new MutationObserver(menuState).observe(menuButton,{attributeFilter:['aria-expanded']})
 function settleMenu(){
  if(!writing)return
  loadTricks()
  cancelAnimationFrame(penFrame)
  labels.forEach(label=>label.style.clipPath='')
  park()
 }
 addEventListener('resize',settleMenu)
 function schedule(){
  if(scheduled||flying)return
  scheduled=true;requestAnimationFrame(update)
 }
 addEventListener('scroll',schedule,{passive:true})
 // Mobile browser chrome changes the viewport height during the return flight.
 addEventListener('resize',()=>{
  if(flying&&document.documentElement.clientWidth!==width)finish(false)
  measure()
  schedule()
 })
 addEventListener('pageshow',schedule)
 const resize=new ResizeObserver(()=>{measure();schedule()})
 resize.observe(line)
 resize.observe(home)
 if(city)resize.observe(city)
 resize.observe(document.body)
 resize.observe(slot)
 resize.observe(back)
 measure()
 update()
 sync()
})()
