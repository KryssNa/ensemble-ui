const projects=[
  ['Above','the park','Residential','From the tower to the living room. A guided apartment tour with a floor selector and 360° views.','A sunlit living room with floor-to-ceiling windows overlooking the city','0:04'],
  ['Hillside','villa','Construction','Follow a villa from the first walls to the entrance hall. Visitors can explore both floors and compare the house in three kinds of light.','A timber villa taking shape among cypress trees','0:05'],
  ['Lake','retreat','Hospitality','Step from the kitchen into a bedroom overlooking the lake. Visitors can follow the camera or explore each room at their own pace.','A walk through a lakeside house','0:05'],
]
const get=selector=>document.querySelector(selector)
const film=get('video'), player=get('.play'), modal=get('dialog'), brief=get('#brief')
let selected=0, timer
function playback(playing) {
  const icon=document.createElement('span')
  icon.setAttribute('aria-hidden','true')
  icon.textContent=playing?'Ⅱ':'▶'
  player.replaceChildren(icon,playing?'Pause preview':'Play preview')
}
function toggle(){
  if(film.paused)film.play().catch(()=>{film.controls=true})
  else film.pause()
}
film.controls=false
film.addEventListener('play',()=>playback(true))
film.addEventListener('pause',()=>playback(false))
film.addEventListener('click',toggle)
player.addEventListener('click',toggle)
const options=document.querySelectorAll('nav button')
options.forEach((button,index)=>button.addEventListener('click',()=>{
  if(selected===index)return
  selected=index
  options.forEach(item=>item.setAttribute('aria-pressed',String(item===button)))
  const [first,second,kind,detail,alt,duration]=projects[index]
  const path='./studio/0'+(index+1)
  film.pause()
  film.poster=path+'.webp'
  film.src=path+'.mp4'
  film.setAttribute('aria-label',alt)
  film.load()
  get('time').textContent=duration
  get('#label').textContent='0'+(index+1)+' / 03   ·   '+kind
  get('#title').replaceChildren(first,document.createElement('br'),second)
  get('#description').textContent=detail
}))
function message() {
  const title=projects[selected].slice(0,2).join(' ')
  const text='Hello Krishna,\n\nI would like a quote for a website inspired by “'+title+'”.\n\n'+brief.value.trim()
  get('#subject').textContent='Website inquiry · '+title
  get('#email').href='mailto:Krishna.kryss@gmail.com?subject='+encodeURIComponent('Website quote · '+title)+'&body='+encodeURIComponent(text)
  return text
}
const copy=get('#copy')
function reset(){
  clearTimeout(timer)
  copy.textContent='Copy brief'
  copy.classList.remove('copied')
  get('#manual').hidden=true
}
get('section .quote').addEventListener('click',event=>{
  event.preventDefault()
  film.pause()
  reset()
  message()
  modal.showModal()
  brief.focus()
})
brief.addEventListener('input',()=>{reset();message()})
get('#close').addEventListener('click',()=>modal.close())
copy.addEventListener('click',async()=>{
  const text=message()
  try {
    await navigator.clipboard.writeText(text)
    copy.textContent='Copied'
    copy.classList.add('copied')
    clearTimeout(timer)
    timer=setTimeout(reset,1700)
  }catch{
    const field=get('#manual')
    field.hidden=false
    field.value=text
    field.select()
  }
})
