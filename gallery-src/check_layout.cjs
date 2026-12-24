// Check the actual focused gallery at two mobile sizes, including every shared screen.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
const assert=require('node:assert/strict')
const url=pathToFileURL(join(__dirname,'../gallery/index.html')).href
async function audit(browser,width){
 const page=await browser.newPage({viewport:{width,height:width===320?568:844},isMobile:true,hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'})
 const faults=[],seen=new Set()
 page.on('pageerror',e=>faults.push(e.message))
 page.setDefaultTimeout(5500)
 for(const [prefix,count] of Object.entries({C:32,D:40,A:36,S:23})){
  for(let n=1;n<=count;n++){
   const id=prefix+String(n).padStart(2,'0')
   const role=prefix==='D'?'driver':prefix==='A'||['S08','S09'].includes(id)?'admin':'customer'
   await page.goto(url+'#role='+role+'&id='+id+'&focus=1')
   await page.locator('#focusTitle').filter({hasText:id}).waitFor({state:'attached'})
   const app=page.locator('#stage .app').first()
   await app.waitFor()
   const issues=await app.evaluate(el=>{
    const result=[]
    const animate=!matchMedia('(prefers-reduced-motion:reduce)').matches
    if((getComputedStyle(el).animationName!=='none')!==animate)result.push('unexpected page motion')
    for(const effect of el.getAnimations({subtree:true})){
     if(Number.isFinite(effect.effect.getTiming().iterations))effect.finish()
    }
    for(const node of el.querySelectorAll('.scroller,.foot,.head,.task,h1,.labeled,.tabs')){
     if(node.clientWidth&&node.scrollWidth>node.clientWidth+1)result.push((node.className||node.tagName)+' +'+(node.scrollWidth-node.clientWidth))
    }
    if(!el.textContent.trim())result.push('blank')
    return [...new Set(result)]
   })
   if(issues.length)faults.push(id+' '+issues.join(', '))
   seen.add(id)
   if(process.env.SOZO_SHOTS&&['C01','C05','C08','C13','C17','C19','C25','C27','D03','D11','D38','A01','A22','S08','S15'].includes(id))
    await page.screenshot({path:join(process.env.SOZO_SHOTS,'Sozo-'+id+'-'+width+'.png')})
  }
  console.log(width,prefix,seen.size,faults.join(' | ').slice(-420))
 }
 await page.close()
 assert.equal(seen.size,131)
 assert.deepEqual(faults,[])
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{for(const width of [320,390])await audit(browser,width)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
