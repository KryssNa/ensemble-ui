const get=selector=>document.querySelector(selector)
const links=[...document.querySelectorAll('nav a')]
const picker=get('select'), stage=get('#stage'), waiting=get('#waiting'), failure=get('#failure')
const modal=get('dialog'), brief=get('#brief')
let timer, timeout

function showSite(){
  const current=links.find(link=>link.hash===location.hash) || links[0]
  if(modal.open)modal.close()
  for(const link of links){
    if(link===current)link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  picker.value=current.hash.slice(1)
  const name=picker.selectedOptions[0].text
  document.title=name+' · Architecture studio · Ensemble UI'
  const url='./studio/sites/'+picker.value
  get('#standalone').href=url
  waiting.textContent='Opening '+name+'…'
  waiting.hidden=false
  failure.hidden=true
  clearTimeout(timeout)

  // Replace the entire frame so the previous tour releases its renderer and media.
  const frame=document.createElement('iframe')
  frame.title=name+' website'
  frame.src=url
  frame.inert=true
  const fail=()=>{
    if(!frame.isConnected)return
    clearTimeout(timeout)
    frame.remove()
    waiting.hidden=true
    failure.hidden=false
  }
  const ready=()=>{
    if(!frame.isConnected)return
    clearTimeout(timeout)
    waiting.hidden=true
    frame.inert=false
  }
  frame.addEventListener('load',()=>{
    if(!frame.isConnected)return
    const doc=frame.contentDocument
    if(!doc?.getElementById('site'))return fail()
    if(doc.documentElement.dataset.ready)ready()
    else frame.contentWindow.addEventListener('studio-ready',ready,{once:true})
  })
  frame.addEventListener('error',fail)
  timeout=setTimeout(fail,30000)
  stage.replaceChildren(frame)
}
picker.addEventListener('change',()=>{location.hash=picker.value})
window.addEventListener('hashchange',showSite)
get('#retry').addEventListener('click',()=>{
  showSite()
  get('#standalone').focus()
})
showSite()

function message() {
  const title=picker.selectedOptions[0].text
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
get('#inquire').addEventListener('click',event=>{
  event.preventDefault()
  const frame=get('iframe')
  frame?.contentDocument?.querySelectorAll('video').forEach(video=>video.pause())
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
