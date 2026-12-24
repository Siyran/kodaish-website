const $=q=>document.querySelector(q),header=$('header'),menu=$('#menu')
function toggle(open){
 header.classList.toggle('open',open)
 menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')
 menu.setAttribute('aria-expanded',open)
}
menu.onclick=()=>toggle(!header.classList.contains('open'))
document.addEventListener('click',e=>{
 if(!menu.contains(e.target))toggle(false)
 const trigger=e.target.closest('[data-open]')
 if(trigger){const panel=document.getElementById(trigger.dataset.open);if(panel.id==='enquiry')brief.service.value=trigger.dataset.topic||'General enquiry';panel.showModal();panel.scrollTop=0}
 if(e.target.matches('dialog a'))e.target.closest('dialog').close()
})
// Close a pop-up when a press both starts and ends on its backdrop.
const outside=(panel,e)=>{
 const box=panel.getBoundingClientRect()
 return e.target===panel&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)
}
document.querySelectorAll('dialog').forEach(panel=>{
 let pressed=false
 panel.addEventListener('pointerdown',e=>{pressed=outside(panel,e)})
 panel.addEventListener('click',e=>{if(pressed&&outside(panel,e))panel.close();pressed=false})
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&header.classList.contains('open')){toggle(false);menu.focus()}
})
document.addEventListener('focusin',e=>{if(!header.contains(e.target))toggle(false)})
matchMedia('(min-width: 1024px)').addEventListener('change',()=>toggle(false))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
document.querySelectorAll('.brand').forEach(brand=>{
 brand.addEventListener('click',event=>{
  if(brand===document.querySelector('header .brand')){
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
   event.preventDefault()
   if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)
   window.scrollTo({top:0,behavior:'instant'})
   location.reload()
   return
  }
  if(reduced.matches)return
  brand.querySelectorAll('.symbol path').forEach(part=>{
   part.getAnimations?.().forEach(animation=>{animation.currentTime=0;animation.play()})
  })
  brand.querySelector('.brand-name').animate?.(
   [{transform:'scale(1)'},{transform:'scale(.94)'},{transform:'scale(1)'}],
   {duration:290,easing:'ease-out'}
  )
 })
})
let waveFrame
if('IntersectionObserver' in window){
 const watcher=new IntersectionObserver(entries=>entries.forEach(entry=>{
  const el=entry.target
  if(el.matches('.tech-strip,.strip')){
   el.classList.toggle('offscreen',!entry.isIntersecting)
   return
  }
  if(el.matches('.brand')){
   el.classList.toggle('assembling',entry.isIntersecting)
   return
  }
  if(el.matches('.word')){
   fillLogo(entry.isIntersecting)
   return
  }
  if(!entry.isIntersecting)return
  el.classList.add('seen')
  watcher.unobserve(el)
 }),{threshold:0})
 document.querySelectorAll('.reveal,.word,footer .brand,.tech-strip,.strip').forEach(el=>watcher.observe(el))
}
const brief=$('#brief')
document.querySelectorAll('.service-card button').forEach(button=>{
 brief.service.add(new Option(button.dataset.topic))
})
brief.addEventListener('input',()=>{
 brief.message.setCustomValidity('')
 $('output').textContent=''
})
brief.onsubmit=e=>{
 e.preventDefault()
 const name=brief.customer.value.trim()
 const details=brief.message.value.trim()
 if(!details){
   brief.message.setCustomValidity('Please add a few details about your project.')
   brief.message.reportValidity()
   return
 }
 const service=brief.service.value
 const general=service==='General enquiry'
 const topic=({
   'Custom software':'a custom software project',
   'Web development':'a website or web application',
   'Mobile apps':'a mobile app for iOS and Android',
   'API integration':'an API integration',
   'Workflow automation':'a workflow automation project',
   'AI integration':'AI integration for a software product'
 })[service] || 'a software project'
 const app=e.submitter?.value==='whatsapp'
 const subject=general?'Project enquiry':'Project enquiry – '+service
 const draft=app
   ? `Hello Kodaish team, I’m ${name}. I’d like to discuss ${topic}.\n\n${details}\n\nHow would you suggest we get started?`
   : `Dear Kodaish Technologies team,\n\nI’m interested in working with you on ${topic}.\n\n${details}\n\nPlease let me know how you would approach this project and what additional information you need from me.\n\nKind regards,\n${name}`
 if(app) window.open('https://wa.me/919390923357?text='+encodeURIComponent(draft),'_blank','noopener,noreferrer')
 else location.href='mailto:info.kodaish@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft.replace(/\n/g,'\r\n'))
 $('output').textContent=app?'If WhatsApp didn’t open, message +91 93909 23357.':'If your mail app didn’t open, email info.kodaish@gmail.com.'
}

function fillLogo(visible){
 cancelAnimationFrame(waveFrame)
 const path=$('#tide')
 if(!visible||reduced.matches){path.setAttribute('d',reduced.matches?'M0 0H365V72H0Z':'M0 72H365V72Z');return}
 const start=performance.now()
 function fill(t){
 const u=Math.min(1,(t-start)/1750),p=1-(1-u)**2
 let d='M0 74'
 for(let x=0;x<=366;x+=2){
 const y=84-89*p+Math.sin(Math.PI*u)*(10*Math.sin(x*.031-u*8)+4*Math.sin(x*.064-u*11)+.07*(x-182))
 d+='L'+x+' '+y.toFixed(2)
 }
 path.setAttribute('d',d+'L366 74Z')
 if(u<1)waveFrame=requestAnimationFrame(fill)
 }
 waveFrame=requestAnimationFrame(fill)
}
const back=$('.back')
let pending=false,shownY=scrollY,rising=false
// On phones the button covers content, so show it only on the way up or at the end.
const phone=matchMedia('(max-width: 650px)')
function scrollUpdate(){
 pending=false
 const y=scrollY,range=Math.max(1,document.documentElement.scrollHeight-innerHeight)
 if(Math.abs(y-shownY)>4){rising=y<shownY;shownY=y}
 back.classList.toggle('show',y>1&&(!phone.matches||rising||range-y<120))
 back.style.setProperty('--progress',Math.min(1,Math.max(0,y/range)))
 header.classList.toggle('scrolled',y>40)
}
function scheduleScroll(){
 if(!pending){pending=true;requestAnimationFrame(scrollUpdate)}
}
addEventListener('scroll',scheduleScroll,{passive:true})
addEventListener('resize',scheduleScroll)
reduced.addEventListener('change',scheduleScroll)
scrollUpdate()

// Show brand colours on touch without intercepting the native link action.
document.querySelectorAll('.social a').forEach(link=>{
 let timer
 const clear=()=>{clearTimeout(timer);link.classList.remove('touching')}
 link.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse')return
  clearTimeout(timer)
  link.classList.add('touching')
  timer=setTimeout(clear,650)
 },{passive:true})
 link.addEventListener('pointercancel',clear)
})

const industryToggle=$('#industry-toggle')
industryToggle.addEventListener('click',()=>{
 const expanded=industryToggle.getAttribute('aria-expanded')!=='true'
 industryToggle.setAttribute('aria-expanded',String(expanded))
 industryToggle.textContent=expanded?'Show less':'Explore'
 $('#industry-list').classList.toggle('expanded',expanded)
})
