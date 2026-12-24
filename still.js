// One switch for all looping motion: the visitor's system setting or the pause button.
const still=new EventTarget()
;(()=>{
 const system=matchMedia('(prefers-reduced-motion: reduce)')
 const button=document.querySelector('#motion-toggle')
 let paused=false
 Object.defineProperty(still,'matches',{get:()=>system.matches||paused})
 const announce=()=>still.dispatchEvent(new Event('change'))
 system.addEventListener('change',announce)
 button.addEventListener('click',()=>{
  paused=!paused
  document.documentElement.classList.toggle('still',paused)
  button.setAttribute('aria-label',paused?'Play animations':'Pause animations')
  button.title=button.getAttribute('aria-label')
  announce()
 })
})()
