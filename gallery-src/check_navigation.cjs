// Probe every initially enabled button, switch and disclosure on fresh local samples.
// These DOM activation checks complement the touch and keyboard walkthroughs.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const {writeFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const file=pathToFileURL(join(__dirname,'../gallery/index.html')).href
function probe(index){
 const stage=document.querySelector('#stage')
 const controls=[...stage.querySelectorAll('button,summary,input[type=radio],input[type=checkbox]')].filter(el=>
  !el.disabled&&!el.closest('[inert],[hidden]')&&el.getClientRects().length&&getComputedStyle(el).visibility==='visible')
 const b=controls[index]
 if(!b)return {count:controls.length}
 const label=b.getAttribute('aria-label')||b.innerText.trim().replace(/\s+/g,' ')||b.name||b.className
 const selected=b.matches('[aria-current],[aria-pressed=true],.on,.selected,:checked')
 const state=()=>stage.innerHTML+Array.from(stage.querySelectorAll('input,select,textarea'),f=>f.value+f.checked).join()
 const before=state()
 b.click()
 const target=document.querySelector('#focusTitle').textContent.slice(0,3)
 const effect=before!==state()?'changed':selected?'selected':!b.isConnected?'redraw':'unchanged'
 return {label:label.slice(0,50),target,effect,count:controls.length,key:b.dataset.work||b.dataset.screen||b.dataset.setup||b.dataset.pick||b.className}
}
async function run(browser,prefix,count){
 const results=[],errors=[]
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(5000)
 let at=''
 p.on('pageerror',e=>errors.push(at+' '+e.message))
 for(let i=1;i<=count;i++){
  const id=prefix+String(i).padStart(2,'0')
  const role=prefix==='D'?'driver':prefix==='A'||['S08','S09'].includes(id)?'admin':'customer'
  for(const variant of [false,true]){
  for(let index=0,total=1;index<total;index++){
   at=id+' #'+index
   await p.goto(file+'?probe='+id+index+variant+'#role='+role+'&id='+id+'&states='+(variant?id:'')+'&focus=1',{waitUntil:'domcontentloaded'})
   if(variant&&index===0&&!await p.evaluate(id=>new URLSearchParams(location.hash.slice(1)).get('states')?.includes(id)&&!!records[id]?.[2],id))break
   const start=await p.locator('#focusTitle').textContent()
   assert(start.startsWith(id),at+' opened '+start)
   const row=await p.evaluate(probe,index)
   total=row.count
   if(!row.target)continue
   results.push({id,variant,...row})
   if(row.effect==='unchanged'||!row.label||!row.target)console.log(id,variant?'alt':'default',row.key,row.label,row.effect)
  }
  }
 }
 await p.close()
 if(process.env.SOZO_REPORT)writeFileSync(join(process.env.SOZO_REPORT,'Sozo-nav-'+prefix+'.json'),JSON.stringify({results,errors},null,2))
 console.log(prefix,count,'screens',results.filter(r=>!r.variant).length,'default',results.filter(r=>r.variant).length,'alternate',errors.length,'errors')
 assert.deepEqual(errors,[])
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{for(const [prefix,count] of Object.entries({S:23,C:32,D:40,A:36})){
  if(!process.env.SOZO_ROLE||process.env.SOZO_ROLE.includes(prefix))await run(b,prefix,count)
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
