// A resized layout viewport approximates keyboard space. Hardware IME testing is separate.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
const assert=require('node:assert/strict')
const url=pathToFileURL(join(__dirname,'../gallery/index.html')).href
async function check(browser){
 const full={width:320,height:568}
 const p=await browser.newPage({viewport:full,isMobile:true,hasTouch:true})
 p.setDefaultTimeout(4000)
 const errors=[],issues=[]
 p.on('pageerror',e=>errors.push(e.message))
 const stage=p.locator('#stage')
 async function open(id){
  const role=id.startsWith('D')?'driver':id.startsWith('A')||id==='S09'?'admin':'customer'
  await p.goto(url+'?compact='+id+'#role='+role+'&id='+id+'&focus=1')
  await stage.locator('form').first().waitFor()
 }
 const cases={C05:'boxHeight',D03:'heightCm',S22:'note',S09:'staffCode',A14:'reason',A22:'next',A25:'amount',A28:'widthCm',A30:'attempts',A32:'message'}
 for(const [id,name] of Object.entries(cases)){
  await open(id)
  const field=stage.locator('[name='+name+']')
  await field.tap()
  await p.setViewportSize({width:320,height:310})
  await p.waitForTimeout(250)
  const result=await field.evaluate(el=>{
   const b=el.getBoundingClientRect(),action=el.form.querySelector('[type=submit],.foot button')
   return [document.activeElement===el,el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)),!action||action.getBoundingClientRect().bottom<=innerHeight+1]
  })
  if(result.includes(false))issues.push([id,...result])
  const tree=await stage.ariaSnapshot()
  if(/- (textbox|spinbutton|button|switch|checkbox)(?:$| \[|:)/m.test(tree))issues.push([id,'missing name',tree.match(/- (textbox|spinbutton|button|switch|checkbox)(?:$| \[|:).*/m)[0]])
  await p.setViewportSize(full)
 }
 await open('C05')
 for(const key of ['boxLength','boxWidth','boxHeight']){
  const field=stage.locator('[name='+key+']')
  await field.fill('0')
  await stage.locator('.foot button').tap()
  assert.equal(await field.getAttribute('aria-invalid'),'true')
  assert.match(await stage.locator('[role=alert]').innerText(),/above 0 cm/)
  await field.fill('30')
 }
 await open('D02')
 await stage.locator('[name=contact]').check()
 await stage.locator('.foot button').tap()
 for(const [key,limit] of Object.entries({payload:750,lengthCm:210,widthCm:145,heightCm:150})){
  const field=stage.locator('[name='+key+']')
  for(const invalid of ['0','1.5',String(limit+1)]){
   await field.fill(invalid)
   await stage.locator('.foot button').tap()
   assert.equal(await field.getAttribute('aria-invalid'),'true')
   assert(await field.evaluate(el=>el===document.activeElement))
   assert.match(await stage.locator('[role=alert]').innerText(),new RegExp(String(limit)))
  }
  await field.fill(String(limit))
 }
 await stage.locator('.foot button').tap()
 await stage.locator('[data-stage=D04]').waitFor()
 await open('A28')
 const picker=stage.locator('[name=body]')
 await picker.focus()
 await p.keyboard.press('Enter')
 const sheet=stage.locator('.pickerSheet')
 await sheet.waitFor()
 await p.keyboard.press('End')
 assert.equal(await sheet.evaluate(el=>document.activeElement.innerText.trim()),'Open')
 await p.keyboard.press('Tab')
 assert.equal(await sheet.evaluate(el=>document.activeElement.getAttribute('aria-label')),'Close')
 await p.keyboard.press('Escape')
 assert(await picker.evaluate(el=>document.activeElement===el))
 assert.equal(await picker.getAttribute('aria-expanded'),'false')
 assert.deepEqual(errors,[])
 assert.deepEqual(issues,[])
 console.log('Compact fields, accessible names C05/D03 dimensions and picker keyboard controls passed.')
}
;(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{await check(b)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
