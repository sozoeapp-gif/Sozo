// Separate design review. Capture only local demo markup and styles, with no application scripts.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const url=pathToFileURL(join(__dirname,'../gallery/index.html')).href
const folder=join(__dirname,'../design/review')
const out=join(folder,'colour-preview.html')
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
 const code=fs.readFileSync(join(__dirname,'palette.template.html'),'utf8')
 fs.writeFileSync(out,code.replace('/*DEMO*/',()=>JSON.stringify({cards,css:css.replaceAll(':root',':host')}).replaceAll('<','\\u003c')))
 await page.setViewportSize({width:1320,height:1170})
 await page.goto(pathToFileURL(out).href)
 await page.locator('.phone .app').first().waitFor()
 assert.equal((await page.locator('.swatches span').allTextContents()).filter(x=>/^#[0-9A-F]{6}$/.test(x)).length,9)
 await page.screenshot({path:join(folder,'colour-options.png')})
 await page.screenshot({path:join(folder,'route-options.png'),clip:{x:64,y:200,width:1192,height:352}})
 await page.locator('section').first().screenshot({path:join(folder,'colour-states.png')})
 const pairs=await page.evaluate(()=>states.map(([name,fg,bg])=>[name,fg,bg]))
 const lum=h=>h.slice(1).match(/../g).reduce((s,v,i)=>{const x=parseInt(v,16)/255;return s+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)},0)
 for(const [name,fg,bg] of pairs)assert((lum(bg)+.05)/(lum(fg)+.05)>=4.5,name)
 for(const [name,copy,primary,pick,wash,soft,pressed] of await page.evaluate(()=>[...palettes,reference])){
  for(const [fg,bg] of [[primary,'#FFFFFF'],[pressed,'#FFFFFF'],['#111923',pick],[primary,wash],[primary,soft],[primary,pick]]){
   const ratio=(lum(bg)+.05)/(lum(fg)+.05)
   assert(ratio>=4.5,name+' '+fg+' '+bg+' '+ratio)
  }
  console.log(name, (1.05/(lum(primary)+.05)).toFixed(2))
 }
 await page.selectOption('#alternate','6')
 assert.equal(await page.locator('article h2').last().innerText(),'Original route')
 await page.selectOption('#pages','D11')
 await page.check('#previous')
 assert.equal(await page.inputValue('#pages'),'D11')
 assert.equal(await page.locator('article h2').first().innerText(),'City streets')
 await page.uncheck('#previous')
 for(const id of Object.keys(cards)){
  await page.selectOption('select#pages',id)
  assert.equal(await page.locator('.phone').count(),3)
  assert.equal(await page.locator('.phone').first().evaluate(el=>el.shadowRoot.querySelector('.app').clientHeight),844)
 }
 await page.setViewportSize({width:390,height:844})
 await page.reload()
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.getByRole('button',{name:/Driver/}).first().click()
 assert.equal(await page.inputValue('#pages'),'D11')
 await page.getByRole('button',{name:/Admin/}).first().click()
 assert.equal(await page.inputValue('#pages'),'A01')
 assert.deepEqual(errors,[])
 console.log('25 sample screens, three Graphite backgrounds and mobile role controls verified')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
