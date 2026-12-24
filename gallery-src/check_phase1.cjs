// Offline DOM integration checks. Never touch the user's Chrome data.
const {JSDOM,VirtualConsole}=require('jsdom')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const assert=require('node:assert/strict')
const html=readFileSync(join(__dirname,'../gallery/index.html'),'utf8')
const key='sozo.demo.1'
function demo(state){
 const errors=[],virtualConsole=new VirtualConsole()
 virtualConsole.on('jsdomError',e=>errors.push(e.cause||e))
 const dom=new JSDOM(html,{url:'https://sozo.test/#flow',runScripts:'dangerously',virtualConsole,
  beforeParse(w){
   w.matchMedia=()=>({matches:false,addEventListener(){}})
   w.scrollTo=w.HTMLElement.prototype.scrollIntoView=()=>{}
   w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
   w.HTMLDialogElement.prototype.close=function(){this.open=false}
   w.ResizeObserver=class{observe(){} disconnect(){}}
   w.requestAnimationFrame=fn=>fn(0)
   w.structuredClone=structuredClone
   if(state)w.localStorage.setItem(key,JSON.stringify(state))
  }})
 const w=dom.window,d=w.document
 function check(){
  if(errors.length)throw errors[0]
 }
 function tap(...labels){
  for(const label of labels){
   const buttons=[...d.querySelectorAll('.journey button,.lab button')].filter(b=>!b.disabled&&!b.closest('[hidden]'))
   const name=b=>(b.getAttribute('aria-label')||b.textContent).trim()
   const button=buttons.find(b=>typeof label==='string'?name(b)===label:label.test(name(b)))
   assert(button,'Missing '+label+' among '+buttons.map(name).join(' / '))
   button.click()
   check()
  }
 }
 function input(selector,value){
  const field=d.querySelector(selector)
  assert(field,selector)
  field.value=value
  field.dispatchEvent(new w.Event('input',{bubbles:true}))
  check()
 }
 check()
 return {tap,input,d,w,check,state:()=>JSON.parse(w.localStorage.getItem(key)),close:()=>w.close()}
}
function run(state,test){
 let app
 try{app=demo(state);test(app);app.check()}
 catch(e){console.error(e.stack);process.exit(1)}
 finally{app?.close()}
}
const draft={guided:true,step:'draft',from:'Mill Lane',to:'Lake Road',quantity:6,weight:90,fee:700,tries:0,log:[],application:'approved',revision:1,approvedRevision:1,docs:[true,true,true,true],online:true}
function complete({tap,state,input,d},amount){
 tap('Continue as Driver','Head to pickup','Arrived at pickup',/Load does not fit/,'Contact support','Resume after resolution')
 d.querySelector('.journey [name=checkedLoad]').click()
 for(let i=0;i<3;i++){input('#demo-code','1111');tap('Verify and start trip')}
 assert.equal(state().tries,3)
 tap('Simulate support reopening')
 d.querySelector('.journey [name=checkedLoad]').click()
 input('#demo-code','3184')
 tap('Verify and start trip')
 assert(!d.querySelector('.journey').textContent.includes('Cancel booking'))
 tap('Arrived at delivery',/Receiver unavailable/,'Contact support','Resume after resolution')
 d.querySelector('.journey [name=checkedLoad]').click()
 input('#demo-code','6259')
 const pay='I paid ₹'+amount+' in cash'
 tap('Verify delivery','Continue as Customer','Pay ₹'+amount,'Continue',pay,'Continue as Driver','Report missing cash','Continue as Customer','Reconfirm report',pay,'Continue as Driver','Confirm ₹'+amount+' received')
 assert.equal(state().step,'done')
 assert.equal(state().fee,amount)
 assert.equal(state().acceptedOffer.amountPaise,amount*100)
 assert(d.querySelector('.journey').textContent.includes('Balance₹0'))
 tap('New booking')
 assert.equal(state().step,'draft')
 assert(!state().acceptedOffer)
}
run(draft,app=>{
 const {tap,state}=app
 tap('Customer',/Find a carrier/i,'See carriers','View details','Request booking','Send request to Imran',
  'Continue as Driver','Review response','Accept at ₹700',/Revise quote/)
 app.input('.journey [name=base]','500')
 tap('Send revision','Continue as Customer','Accept ₹750 and confirm')
 assert.equal(state().acceptedOffer.amountPaise,75000)
 assert.equal(state().acceptedOffer.revision,2)
 assert.equal(state().step,'booked')
 complete(app,750)
})
run(draft,app=>{
 const {tap,state}=app
 tap('Customer',/Post a load/i,'Review request','Request quotes','Continue as Driver','View load','Make an offer','Send quote',
  'Continue as Customer','Cancel request','Keep booking',/Adil/,'View offer','Review booking','Confirm booking · ₹920')
 assert.equal(state().carrier,'pickup')
 assert.equal(state().step,'booked')
 complete(app,920)
})
console.log('Direct and open bookings through payment, exceptions and restart passed.')

for(const [draftScreen,selector,value] of [
 ['pickupMap','.journey .landmark input','North gate'],
 ['delivery','.journey [name=landmark]','Side door'],
 ['vehicle','.journey [name=accessNote]','Two steps']
]){
 let saved
 run({...draft,draftScreen,pickupDraft:{}},({input,state})=>{input(selector,value);saved=state()})
 run(saved,({d})=>assert.equal(d.querySelector(selector).value,value))
}
let later
run({...draft,draftScreen:'timing'},({d,state})=>{
 d.querySelector('.journey [value=later]').click()
 later=state()
})
run(later,({d})=>assert(d.querySelector('.journey [value=later]').checked))
console.log('Draft recovery passed.')
for(const accepted of [true,false])run({...draft,step:'offer',mode:'open',offers:[{id:'mini',amount:700}]},({tap,input,state,w,d})=>{
 tap('Customer','Orders','Order details',/Edit request/,/Load details/)
 input('.journey [name=weight]','110')
 tap('Continue')
 if(accepted)w.localStorage.setItem(key,JSON.stringify({...state(),step:'booked',carrier:'mini'}))
 tap('Save changes')
 assert.equal(state().step,accepted?'booked':'request')
 assert.equal(state().weight,accepted?90:110)
 if(accepted)assert(d.querySelector('.journey [data-work-page=C28]'))
 else assert.deepEqual(state().offers,[])
})
console.log('Order revisions and stale edits passed.')

for(const step of ['request','booked','pickup']){
 run({...draft,guided:false,step},({tap,state,d})=>{
  tap('Cancel booking','Keep booking')
  assert.equal(state().step,step)
  assert(!state().cancellation)
  tap('Cancel booking')
  d.querySelector('.lab [name=reason][value="1"]').click()
  tap('Confirm cancellation')
  assert.equal(state().step,'closed')
  assert.equal(state().cancellation.reason,'No longer needed')
  assert.equal(state().cancellation.from,step)
 })
}
console.log('Cancellation and keep checks passed.')

const files=['Driving licence','Vehicle registration','Insurance','Vehicle photo']
run({...draft,application:'draft',docs:[],revision:0,approvedRevision:null},({tap,state,d,input,w})=>{
 const timer=w.setTimeout
 w.setTimeout=(fn,ms,...args)=>ms===850?fn():timer(fn,ms,...args)
 tap('Driver','Continue setup','Continue')
 assert(d.querySelector('.driverSetup [role=alert]').textContent.includes('contact'))
 d.querySelector('.driverSetup [name=contact]').click()
 tap('Continue')
 const payload=d.querySelector('.driverSetup [name=payload]')
 payload.value='999'
 tap('Continue')
 assert(d.querySelector('.driverSetup [role=alert]').textContent.includes('750'))
 payload.value='750'
 tap('Continue')
 tap('Driving licenceAdd','Try unsupported file','Back')
 for(const file of files)tap(file+'Add','Use sample photo','Use this file')
 tap('Review application','Submit application','Review as admin',/Continue with Google/,/Sozo Reviewer/,'Continue')
 input('.journey [name=staffCode]','482613');tap('Verify')
 const disabled=()=>[...d.querySelectorAll('.journey button')].find(b=>b.textContent==='Approve driver').disabled
 assert(disabled())
 tap('Vehicle registrationReview','Request clearer image','Confirm decision','Continue as Driver','Replace file')
 assert.deepEqual(state().docs,[true,false,true,true])
 tap('Vehicle registrationAdd','Use sample photo','Simulate upload error','Retry','Resubmit','Review as admin',/Continue with Google/,/Sozo Reviewer/,'Continue')
 input('.journey [name=staffCode]','482613');tap('Verify')
 assert.deepEqual(state().versions,[1,2,1,1])
 assert(disabled())
 for(const file of files)tap(file+'Review','Mark checked')
 tap('Approve driver','Confirm decision','Continue as Driver','Open Work','Listings','Create listing',/North Gate/,'Set listing terms','Review listing','Publish listing','Back')
 assert(state().published)
 tap('Account',/Vehicle and documents/,'Simulate expiry')
 assert(!state().published&&!state().online)
 assert(d.querySelector('.journey').textContent.includes('Expired'))
 tap('Back','Vehicle and documents','Update insurance','Submit replacement')
 assert(state().documentUntil[2]>Date.now())
 assert(!state().published&&!state().online)
 assert.deepEqual(state().versions,[1,2,3,1])
 tap('Review as admin',/Continue with Google/,/Sozo Reviewer/,'Continue')
 input('.journey [name=staffCode]','482613');tap('Verify','Review history')
 assert(d.querySelector('.journey').textContent.includes('Submission 2 · Approved'))
 tap('Back','Decline application','Confirm decision','Continue as Driver')
 assert.equal(state().application,'rejected')
 assert(!state().published)
})
console.log('Driver correction, review, listing, renewal and rejection passed.')

run({...draft,step:'moving',mode:'direct',carrier:'mini',documentUntil:[1,2,3]},({tap,state,d})=>{
 tap('Driver')
 assert(!d.querySelector('.journey').textContent.includes('Go online'))
 tap('Open current job','Arrived at delivery')
 assert.equal(state().step,'delivery')
})
console.log('Expired documents preserve the current delivery.')
async function signInChecks(){
 const app=demo()
 const {tap,input,d,state,check}=app
 const waitForReturn=async()=>{await new Promise(resolve=>setTimeout(resolve,1000));check()}
 try{
  tap('Get started',/Continue with Google/,'Cancel',/Continue with Google/,'Simulate error','Get help',/Recover account/,'Back to sign-in',/Continue with Google/,'Simulate error','Simulate restriction','Get help','Back')
  assert.match(d.querySelector('.journey').textContent,/Access restricted/)
  tap('Switch account',/Continue with Google/,'Simulate error','Get help','Try another account','Simulate error','Retry')
  await waitForReturn()
  input('.profileEntry input','   ')
  tap('Continue')
  assert(!d.querySelector('.profileEntry [role=alert]').hidden)
  input('.profileEntry input','  Demo   Sender ')
  tap('Continue','Account')
  assert.equal(app.w.location.hash,'#flow')
  assert.equal(state().profiles.Customer,'Demo Sender')
  assert(d.querySelector('.journey').textContent.includes('Demo Sender'))
  tap('Sign out','Cancel','Sign out','Sign out',/Continue with Google/,/Aarif Khan/)
  await waitForReturn()
  tap('Switch role','Welcome','Get started','Driver',/Continue with Google/,/Imran Raza/)
  await waitForReturn()
  tap('Continue')
  assert.equal(app.w.location.hash,'#flow')
  assert.equal(state().profiles.Driver,'Imran Raza')
  assert(d.querySelector('.journey').textContent.includes('Driver setup'))
  console.log('Sign-in, retry, validation, role profiles and returning login passed.')
 }finally{app.close()}
}
signInChecks().catch(e=>{console.error(e);process.exitCode=1})
