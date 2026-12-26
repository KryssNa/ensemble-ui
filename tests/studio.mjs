import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {server} from './serve.mjs'
import {mkdir,readdir} from 'node:fs/promises'

const require=createRequire(import.meta.url)
const {chromium}=require('playwright')
const browser=await chromium.launch({channel:'chrome'})
const base='http://127.0.0.1:'+server.address().port
const failures=[]
try{
  const names=await readdir('docs/studio')
  assert.deepEqual(names.sort(),['01.mp4','01.webp','02.mp4','02.webp','03.mp4','03.webp','gallery.css','gallery.js'])
  await mkdir('.qa/studio',{recursive:true})
  for(const [width,height] of [[1440,900],[390,844],[768,1024],[320,568]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,permissions:['clipboard-read','clipboard-write']})
    page.setDefaultTimeout(6500)
    page.on('pageerror',e=>failures.push(e.message))
    page.on('response',r=>{if(r.status()>=400)failures.push([r.url(),r.status()])})
    await page.goto(base+'/studio')
    await page.evaluate(()=>document.fonts.ready)
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
    const audit=async()=>{
      const found=await page.evaluate(async()=>{
        await Promise.allSettled(document.getAnimations().map(a=>a.finished))
        const results=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
        return results.violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary])
      })
      failures.push(...found)
    }
    await audit()
    assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true)
    await page.screenshot({path:'.qa/studio/preview-'+width+'.png',fullPage:true})
    for (let i=0;i<3;i++){
      await page.locator('nav button').nth(i).click()
      await page.locator('.play').click()
      await page.waitForFunction(()=>document.querySelector('video').currentTime>0)
      await page.locator('.play').click()
      const duration=await page.locator('video').evaluate(v=>v.duration)
      assert.ok(duration<6)
      assert.equal(await page.locator('video').evaluate(v=>v.paused),true)
    }
    await page.locator('section .quote').click()
    await page.locator('#brief').fill('Lake lodge with a terrace & kitchen')
    await audit()
    await page.screenshot({path:'.qa/studio/inquiry-'+width+'.png'})
    const draft=new URL(await page.locator('#email').getAttribute('href'))
    assert.equal(draft.protocol,'mailto:')
    assert.equal(draft.pathname,'Krishna.kryss@gmail.com')
    assert.match(draft.searchParams.get('body'),/Lake retreat/)
    const button=page.locator('#copy')
    const size=await button.boundingBox()
    await button.click()
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),draft.searchParams.get('body'))
    assert.equal((await button.boundingBox()).width,size.width)
    await page.keyboard.press('Escape')
    await page.locator('dialog').waitFor({state:'hidden'})
    await page.close()
  }
  assert.deepEqual(failures,[])
  console.log('Preview playback, private draft, copy, responsive layout and axe passed')
}finally{
  await browser.close()
  server.close()
}
