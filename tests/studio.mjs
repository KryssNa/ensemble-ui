import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {server} from './serve.mjs'
import {mkdir,readdir,readFile} from 'node:fs/promises'

const require=createRequire(import.meta.url)
const {chromium}=require('playwright')
const hardware=process.env.STUDIO_HARDWARE !== '0' && !!process.env.DISPLAY
const browser=await chromium.launch({channel:'chrome',headless:!hardware,
  args:hardware?['--window-position=-2000,-2000','--disable-accelerated-video-decode']:['--enable-unsafe-swiftshader']})
const base=process.env.STUDIO_URL || 'http://127.0.0.1:'+server.address().port+'/studio'
const failures=[]
const projects={park:'Above the park',villa:'Hillside villa',lake:'Lake retreat',northbank:'Northbank'}
const forbidden=/\.(?:zip|map|tsx?|jsx|blend|glb|bin|svg)(?:$|[?#])|source\.txt|starter\.zip/i
const output=process.env.STUDIO_SHOTS || '.qa/studio'
const views=[[1440,900],[390,844],[768,1024],[320,568]]
async function inspectBuild(){
  const root='docs/studio'
  assert.deepEqual((await readdir(root)).sort(),['gallery.css','gallery.js','sites'])
  const files=await readdir(root+'/sites',{recursive:true,withFileTypes:true})
  for(const file of files){
    if(file.isDirectory())continue
    const path=file.parentPath+'/'+file.name
    assert(file.isFile() && /\.(?:woff2|webp|mp4|js|html)$|\/NOTICE\.txt$/.test(path),path)
    if(/\.(js|html)$/.test(path)){
      const body=await readFile(path,'utf8')
      assert(!/\.zip\b|source\.txt|plan\.svg|\.tsx\b|sourcesContent|sourceMappingURL|NEXT_PUBLIC_|Use template|Download project|Get source|Copy source|Copy agent brief/i.test(body),path)
    }
  }
}
async function audit(page,label){
  const found=await page.evaluate(async()=>{
    await Promise.allSettled(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished))
    const results=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
    return results.violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary])
  })
  if(found.length)failures.push([label,found])
}
async function select(page,key,initial=false){
  if(!initial){
    if(await page.locator('select').isVisible())await page.locator('select').selectOption(key)
    else await page.locator('nav a[href="#'+key+'"]').click()
  }
  const frame=page.locator('iframe[src$="/'+key+'"]:not([inert])')
  await frame.waitFor()
  assert.equal(await page.locator('iframe').count(),1)
  assert.equal(await frame.getAttribute('title'),projects[key]+' website')
  assert.equal(await page.locator('#standalone').getAttribute('href'),'./studio/sites/'+key)
  assert.equal(await page.locator('nav a[aria-current]').getAttribute('href'),'#'+key)
  assert.equal(await page.locator('select').inputValue(),key)
  const site=await (await frame.elementHandle()).contentFrame()
  await site.evaluate(()=>document.fonts.ready)
  assert.equal(await site.locator('[download],a[href*=".zip"],.fw-template-trigger,.md-template,.ens-archive').count(),0)
  assert(await site.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key+' width')
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth && document.body.scrollHeight<=innerHeight))
  return site
}
async function quote(page,key,width){
  await page.locator('#inquire').click()
  await page.locator('#brief').fill('Lake lodge with a terrace & kitchen')
  const draft=new URL(await page.locator('#email').getAttribute('href'))
  assert.equal(draft.protocol,'mailto:')
  assert.equal(draft.pathname,'Krishna.kryss@gmail.com')
  assert(draft.searchParams.get('body').includes(projects[key]))
  const copy=page.locator('#copy')
  const size=await copy.boundingBox()
  await copy.click()
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),draft.searchParams.get('body'))
  assert.equal((await copy.boundingBox()).width,size.width)
  if(key==='lake'){
    await audit(page,'quote '+width)
    await page.screenshot({path:output+'/inquiry-'+width+'.png'})
  }
  await page.keyboard.press('Escape')
  await page.locator('dialog').waitFor({state:'hidden'})
  assert(await page.locator('#inquire').evaluate(el=>document.activeElement===el))
}
try{
  await inspectBuild()
  await mkdir(output,{recursive:true})
  for(const [width,height] of views){
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,
      reducedMotion:width===320?'reduce':'no-preference',permissions:['clipboard-read','clipboard-write']})
    page.setDefaultTimeout(process.env.STUDIO_URL||!hardware?35000:16000)
    const requests=[]
    page.on('console',m=>{if(m.text().includes('control room instead'))console.log(m.text().slice(0,160))})
    page.on('pageerror',e=>failures.push(e.message.slice(0,220)))
    page.on('response',r=>{if(r.status()>=400)failures.push([r.url(),r.status()])})
    page.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.url())})
    await page.goto(base,{waitUntil:'domcontentloaded'})
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
    for(const key of Object.keys(projects)){
      const site=await select(page,key,key==='park')
      await page.evaluate(()=>document.fonts.ready)
      await page.screenshot({path:output+'/'+key+'-'+width+'.png',animations:'disabled'})
      await audit(page,key+' '+width)
      if(key==='park'){
        assert(!requests.some(r=>/\.mp4|360\.webp|fieldwork\/|stillwater\//.test(r)))
        await site.locator('.md-model').waitFor({state:'attached'})
        if(width===1440){
          const row=site.locator('[data-floor="20"]').first()
          await row.hover()
          await site.locator('[data-floor="20"][data-lit=true]').first().waitFor({state:'attached'})
          assert.equal(await site.locator('[data-floor="20"][data-lit=true]').count(),4)
          await site.getByLabel('Rotate left').click()
          assert.match(await site.locator('.md-model').getAttribute('style'),/rotateY\(-45deg/)
        }
        await site.locator('.md-up').click()
        assert.equal(await site.locator('.md-level').innerText(),'19')
        assert(!requests.some(r=>r.includes('/meridian/walk/')))
        await site.getByRole('button',{name:'Walk inside'}).click()
        const apartment=site.getByRole('dialog',{name:'Meridian apartment, level 19'})
        await apartment.getByRole('heading',{name:'Living room'}).waitFor()
        assert.equal(await apartment.locator('[download],a[href*=".zip"]').count(),0)
        await page.screenshot({path:output+'/apartment-'+width+'.png',animations:'disabled'})
        await audit(page,'Apartment '+width)
        await apartment.getByRole('button',{name:'Rooms and floor plan'}).click()
        const destinations=apartment.getByRole('navigation',{name:'Choose a destination'})
        assert.equal(await destinations.getByRole('button').count(),7)
        await destinations.getByText('Kitchen & dining').click()
        await apartment.getByRole('heading',{name:'Kitchen & dining'}).waitFor()
        await apartment.getByRole('button',{name:'Next room'}).waitFor()
        await apartment.getByRole('button',{name:'Tower',exact:true}).click()
        await apartment.waitFor({state:'detached'})
        assert.equal(await site.locator('.md-level').innerText(),'19')
        await site.locator('.md-plan-link').click()
        await site.locator('.md-scene[data-index="0"]').waitFor()
        assert.equal(await site.locator('.md-pin').count(),7)
        await site.locator('.md-modes button').last().click()
        await site.locator('.md-plan-sheet img[src$="plan.webp"]').evaluate(img=>img.decode())
        await page.keyboard.press('Escape')
        await site.locator('.md-pin').first().click()
        await site.locator('.md-scene[data-index="1"]').waitFor()
        if(width===1440){
          await site.locator('.md-look').click()
          await site.locator('.md-pan-hint').waitFor()
          await site.waitForFunction(()=>!document.querySelector('.md-pan-hint')?.textContent.includes('Loading'))
          assert.match(await site.locator('.md-pan-hint').innerText(),/Reset view/)
          await page.keyboard.press('ArrowRight')
          await page.keyboard.press('Escape')
          await site.locator('.md-pan').waitFor({state:'detached'})
        }
      }else if(key==='villa'){
        await site.getByRole('button',{name:'Night',exact:true}).click()
        await site.locator('.fw-exposures img[data-lit=true][src$="moon.webp"]').evaluate(img=>img.decode())
        await site.locator('.fw-enter').click()
        await site.waitForFunction(()=>Math.abs(document.getElementById('build').getBoundingClientRect().top)<2)
        await site.locator('.fw-drawing').click()
        await site.getByRole('button',{name:'Upper floor'}).click()
        await site.locator('.fw-plan img[src$="upper.webp"]').evaluate(img=>img.decode())
        await page.keyboard.press('Escape')
      }else if(key==='lake'){
        await site.locator('.ens-doorway').click()
        await site.getByRole('heading',{name:'Entrance hall'}).waitFor()
        await site.getByRole('button',{name:'Next room'}).click()
        await site.getByRole('heading',{name:'Living room'}).waitFor()
        await site.getByRole('button',{name:'Back to the lake'}).click()
        await site.locator('[data-phase="exterior"]').waitFor()
      }else{
        await site.locator('#view').waitFor()
        await site.locator('#browse').click()
        assert.equal(await site.locator('#directory button').count(),8)
        await site.locator('#directory button').nth(5).click()
        assert.match(await site.locator('#title').innerText(),/Controller cabinet/)
        await site.locator('#another').click()
        assert.match(await site.locator('#title').innerText(),/Motor drive A/)
        await site.locator('#close').click()
        await site.locator('#control').click()
        const [room]=await Promise.all([page.context().waitForEvent('page'),site.locator('#tune a[data-control-room]').click()])
        await room.waitForLoadState()
        assert.match(room.url(),/\/control-room$/)
        assert.equal(await room.locator('[download],a[href*=".zip"]').count(),0)
        const image=async name=>room.locator('#picture[src$="/'+name+'.webp"]').evaluate(img=>img.decode())
        const click=selector=>room.locator(selector).click()
        const read=selector=>room.locator(selector).textContent()
        await image('station')
        await click('[data-tab="orbit"]')
        await click('[data-step="1"]')
        await image('spin01')
        assert.equal(await room.locator('#angle').inputValue(),'3')
        await click('[data-tab="sheet"]')
        await click('[data-sheet="section"]')
        await image('section')
        await click('[data-tab="pid"]')
        await room.locator('#drawing svg').waitFor()

        await click('[data-mode="manual"]')
        await room.locator('#setting').fill('50')
        await click('#apply')
        await room.waitForFunction(()=>document.getElementById('drive').textContent==='50.0%')
        await click('#alarm')
        assert.equal(await read('#run'),'Start pump B')
        await click('#run')
        await click('#alarm')
        assert.match(await read('#eventTitle'),/Acknowledged/)
        await click('#alarm')
        await click('[data-mode="auto"]')
        await room.waitForFunction(()=>!document.getElementById('alarm').disabled)
        await click('#alarm')
        await room.waitForFunction(()=>document.getElementById('eventNote').textContent.includes('took over'))
        await click('#reset')

        await click('nav a[href="#signals"]')
        await click('[data-stage="3"]')
        await click('#demoCommand')
        assert.match(await read('#writeOut'),/Accepted/)
        await room.waitForFunction(()=>document.getElementById('packet').textContent==='Feedback received')
        await click('nav a[href="#engineering"]')
        await click('#configure')
        await click('[data-slot="1"]')
        await click('[data-slot="2"]')
        await click('#configure')
        await click('#configure')
        assert.equal(await read('#setupStep'),'Subscribed')
        await click('#disconnect')
        assert(await room.locator('#setting').isDisabled())
        assert.match(await read('#quality'),/Stale/)
        await click('#disconnect')
        assert(await room.locator('#setting').isEnabled())
        await click('nav a[href="#history"]')
        await click('[data-log="records"]')
        await room.locator('#entries tr').first().waitFor()
        await room.close()
      }
      if(width===1440 || key==='lake' || key==='northbank')await quote(page,key,width)
      console.log(width,key,'passed')
    }
    assert(!requests.some(r=>forbidden.test(r)))
    await page.close()
  }
  const page=await browser.newPage()
  await page.goto(base+'#northbank')
  await select(page,'northbank',true)
  await page.goto(base+'#villa')
  await select(page,'villa',true)
  await select(page,'lake')
  await page.goBack()
  await select(page,'villa',true)
  await page.route('**/studio/sites/park',route=>route.fulfill({status:404,body:'Page missing'}),{times:1})
  await page.locator('nav a[href="#park"]').click()
  await page.locator('#retry').click()
  await select(page,'park',true)
  assert.deepEqual(failures,[])
  console.log('Live websites, project links, retry, quote drafts, clipboard, layout and axe passed')
}finally{
  await browser.close()
  server.close()
}
