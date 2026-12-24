// Separate design review. Capture only local demo markup and styles, with no application scripts.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const url=pathToFileURL(join(__dirname,'../gallery/index.html')).href
const folder=join(__dirname,'../design/review')
const out=join(folder,'citrus.html')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 page.setDefaultTimeout(5000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const cards={}
 for(const id of 'C08 C01 C09 C13 C17 C19 C25 C27 D11 D16 D22 D28 D38 A01 A07 A10 A17 A23 A27 S02 S08 S12 S15 S17 S22'.split(' ')){
  const role=id==='S08'?'admin':({A:'admin',D:'driver'})[id[0]]||'customer'
  await page.goto(url+'#role='+role+'&id='+id+'&focus=1')
  await page.locator('#focusTitle').filter({hasText:id}).waitFor({state:'attached'})
  cards[id]=await page.evaluate(()=>{
   const app=document.querySelector('#stage .app').cloneNode(true)
   for(const el of app.querySelectorAll('button,input,textarea,select,summary,[tabindex]'))el.tabIndex=-1
   return [document.querySelector('#focusTitle').textContent,app.outerHTML]
  })
 }
 const css=await page.evaluate(()=>[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n'))
 const code=fs.readFileSync(join(__dirname,'citrus.template.html'),'utf8')
 fs.writeFileSync(out,code.replace('/*DEMO*/',()=>JSON.stringify({cards,css:css.replaceAll(':root',':host')}).replaceAll('<','\\u003c')))
 await page.setViewportSize({width:414,height:1040})
 await page.goto(pathToFileURL(out).href)
 for(const id of Object.keys(cards)){
  await page.selectOption('select',id)
  assert(await page.evaluate(()=>{
   const hosts=[...document.querySelectorAll('.phone')]
   function measure(h){return JSON.stringify([...h.shadowRoot.querySelectorAll('.app *')].map(n=>[n.offsetLeft,n.offsetTop,n.offsetWidth,n.offsetHeight]))}
   const original=hosts[0].dataset.theme
   delete hosts[0].dataset.theme
   const baseline=measure(hosts[0])
   hosts[0].dataset.theme=original
   return hosts.every(h=>measure(h)===baseline)
  }),id)
  if(['C01','C08','D11','A01'].includes(id))await page.screenshot({path:join(folder,'citrus-'+id+'.png')})
 }
 await page.setViewportSize({width:390,height:844})
 await page.selectOption('select','C08')
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.equal(await page.locator('.options button[aria-pressed=true]').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(196, 235, 57)')
 const tint=page.locator('input[type=range]').first()
 const colours=()=>page.evaluate(()=>[...document.querySelectorAll('.phone')].map(h=>getComputedStyle(h.shadowRoot.querySelector('.app')).backgroundColor))
 assert.deepEqual(await colours(),['rgb(240, 248, 205)'])
 await tint.press('End')
 assert.deepEqual(await colours(),['rgb(237, 246, 195)'])
 await tint.press('Home')
 assert.deepEqual(await colours(),['rgb(255, 255, 255)'])
 assert.deepEqual(errors,[])
 console.log('25 screens checked')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


