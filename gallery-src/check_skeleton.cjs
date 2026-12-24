// Check default populated records in phone focus, including the two home layouts.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
const assert=require('node:assert/strict')
const url=pathToFileURL(join(__dirname,'../gallery/index.html')).href
async function check(browser){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.setDefaultTimeout(4000)
 const stage=page.locator('#stage')
 const open=async id=>{
  const role=({D:'driver',A:'admin'})[id[0]]||'customer'
  await page.goto(url+'?test='+id+'#role='+role+'&id='+id+'&focus=1')
  await stage.locator('.app').first().waitFor()
 }
 for(const id of 'C01 C02 C08 C10 C14 C27 D01 D04 D11 D12 D16 D17 D20 D22 D28 D38 D40 S12 S14 S21 S23 A01 A02 A03 A05 A07 A08 A11 A12 A15 A16 A17 A20 A21 A23 A24 A26 A27 A34 A35 A36'.split(' ')){
  await open(id)
  const result=await stage.evaluate(stage=>{
   const nodes=[...stage.querySelectorAll('[data-skeleton]')].filter(n=>n.getClientRects().length)
   for(const a of stage.getAnimations({subtree:true})){
    if(a.animationName==='skeletonSweep'){a.pause();a.currentTime=490}
    else if(a.effect.getTiming().iterations!==Infinity)a.finish()
   }
   const count=nodes.filter(n=>getComputedStyle(n,'::after').animationName==='skeletonSweep').length
   return {count,content:count?'':stage.innerText.slice(0,85),bad:nodes.some(n=>n.matches('.action,.tabs *,input,.backBtn')||getComputedStyle(n,'::after').pointerEvents!=='none')}
  })
  if(!result.count||result.bad)issues.push(id+' '+JSON.stringify(result))
  if(['C01','D11','A01','C08','D22'].includes(id)&&process.env.SOZO_SHOTS)await page.screenshot({path:join(process.env.SOZO_SHOTS,'bones-'+id+'.png')})
 }
 await open('C08')
 await stage.locator('[data-view=map]').tap()
 assert.equal(await stage.locator('.resultMap').evaluate(n=>getComputedStyle(n,'::after').animationName),'skeletonSweep')
 await open('C01')
 await page.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await stage.locator('.recent').evaluate(n=>getComputedStyle(n,'::after').animationName),'none')
 await page.emulateMedia({reducedMotion:'no-preference'})
 await open('D11')
 await stage.evaluate(el=>Promise.all(el.getAnimations({subtree:true}).filter(a=>a.animationName==='skeletonSweep').map(a=>a.finished)))
 assert.equal(await stage.locator('.today').evaluate(n=>getComputedStyle(n,'::after').visibility),'hidden')
 assert.deepEqual(issues,[])
 console.log('Home, lists, reduced motion and reveal passed.')
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{await check(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
