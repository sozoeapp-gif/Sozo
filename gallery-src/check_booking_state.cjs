const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
const source=readFileSync(join(__dirname,'booking-state.js'),'utf8')
const allowed=runInNewContext(source+'\ncanMoveBooking')
function walk(path,mode){
 const steps=path.split(' ')
 for(let i=1;i<steps.length;i++)
  assert(allowed({step:steps[i-1],mode},steps[i]),steps[i-1]+' → '+steps[i])
}
for(const mode of ['direct','open']){
 walk('draft request offer booked pickup moving delivery due paid issue paid done',mode)
 assert(!allowed({step:'request',mode},'booked'))
}
walk('draft review draft review request booked cancel booked pickup hold pickup moving delivery hold delivery due paid done')
walk('draft request cancel request cancel closed')
walk('draft request offer closed')
for(const step of ['pickup','delivery']){
 assert(allowed({step,tries:3},step))
 assert(!allowed({step,tries:3},step==='pickup'?'moving':'due'))
 assert(!allowed({step,tries:0},step))
}
assert(!allowed({step:'cancel',resume:'request'},'booked'))
assert(!allowed({step:'hold',resume:'pickup'},'delivery'))
for(const [step,next] of [['request','request'],['moving','cancel'],['due','done'],['paid','paid'],['done','paid'],['closed','booked'],['invalid','request']])
 assert(!allowed({step},next),step+' → '+next)
console.log('Booking path and transition guard checks passed.')

// Run the actual matching and pricing helpers with a fixed clock.
const code=['sign-in.js','screens.js','timing.js','settings.js','account.js','support.js','orders.js','payment.js','driver-trip.js','driver-jobs.js','driver-listings.js','driver-review.js','admin-review.js','operations.js','admin-listings.js','admin-dispatch.js','admin-ledger.js','admin-cases.js','admin.js','driver-status.js','driver-work.js','request.js','carriers.js','quotes.js']
 .map(file=>readFileSync(join(__dirname,file),'utf8')).join('\n')
const {newTerms,configValues,matchExpired,carrierResults,listedRouteMatches,carrierRates,bookingOffers,quoteAvailable,quoteRemaining,currentOffer,reviseOffer}=runInNewContext(
 code+'\n;({newTerms,configValues,matchExpired,carrierResults,listedRouteMatches,carrierRates,bookingOffers,quoteAvailable,quoteRemaining,currentOffer,reviseOffer})',
 {paths:{},setInterval(){},document:{addEventListener(){}}})
const load={quantity:6,weight:90}
const start=1700000000000
const normal=bookingOffers(load,start)
assert.deepEqual(Array.from(normal,o=>[o.id,o.amount]),[['mini',700],['pickup',920]])
assert.equal(bookingOffers({...load,loading:false},start)[0].amount,550)
assert.equal(bookingOffers({...load,unloading:false},start)[1].amount,820)
assert.equal(bookingOffers({...load,loading:false,unloading:false},start)[0].amount,450)
assert.deepEqual(Array.from(bookingOffers(load,start,750),o=>o.amount),[750,920])
assert.equal(bookingOffers({...load,vehicleType:'auto',weight:400},start).length,0)
assert.equal(bookingOffers({...load,vehicleType:'pickup'},start)[0].id,'pickup')
const end=start+600000
assert.equal(quoteRemaining(normal[0].until,start),'Expires in 10:00')
assert.equal(quoteRemaining(normal[0].until,end-1),'Expires in 0:01')
assert(quoteAvailable(normal[0],end-1))
assert(!quoteAvailable(normal[0],end))
assert.equal(quoteRemaining(normal[0].until,end),'Expired')
const partial=bookingOffers(load,start,null,true)
assert(!quoteAvailable(partial[0],start))
assert(quoteAvailable(partial[1],start))
const state={...load,step:'offer',offers:normal}
const revised=reviseOffer(state,normal[0],750,start+1)
assert(currentOffer(state,normal[0],start))
assert(!currentOffer(state,normal[0],end))
assert.equal(reviseOffer(state,normal[0],750,end),null)
state.offers=[revised,normal[1]]
assert(!currentOffer(state,normal[0],start+1))
assert(currentOffer(state,revised,start+1))
assert(!currentOffer({...state,step:'booked'},revised,start+1))
assert(!currentOffer({...state,declined:['mini']},revised,start+1))
console.log('Quote price, fit, revision and expiry checks passed.')

// Independent expectations for every ordered pair, including forbidden moves.
const edges={
 draft:'review request',review:'draft request',request:'offer booked cancel closed',
 offer:'booked closed cancel request',booked:'pickup cancel hold',cancel:'request offer booked pickup closed',
 pickup:'hold moving cancel',hold:'pickup delivery booked moving',moving:'delivery hold',delivery:'hold due',
 due:'paid',paid:'issue done',issue:'paid',closed:'',done:''
}
assert.deepEqual(Array.from(runInNewContext(source+'\nObject.keys(bookingSteps)')).sort(),Object.keys(edges).sort())
for(const step of Object.keys(edges))for(const next of Object.keys(edges)){
 const expected=edges[step].split(' ').includes(next)
 assert.equal(allowed({step,resume:next},next),expected,step+' → '+next)
}
console.log('All 225 booking step pairs checked.')

const {submitDriver,decideDriver,currentApproval,eligibleForPickup,hasAssignment}=runInNewContext(
 readFileSync(join(__dirname,'timing.js'),'utf8')+'\n'+
 readFileSync(join(__dirname,'driver-review.js'),'utf8')+'\n;({submitDriver,decideDriver,currentApproval,eligibleForPickup,hasAssignment})',{setInterval(){},document:{addEventListener(){}}})
const application={docs:[true,true,true,true]}
assert.equal(submitDriver({docs:[true,true,false,true]}),null)
const pending={...application,...submitDriver(application)}
assert.equal(submitDriver(pending),null)
assert.equal(decideDriver(pending,1,'Approved'),null)
pending.inspected=[0,1,2,3]
assert.equal(decideDriver(pending,0,'Approved'),null)
const approved={...pending,...decideDriver(pending,1,'Approved')}
assert(currentApproval(approved))
assert(!currentApproval({...approved,revision:2}))
assert(!currentApproval({...approved,docs:[]}))
assert.equal(decideDriver(approved,1,'Rejected'),null)
for(let i=0;i<4;i++){
 const correction={...pending,...decideDriver(pending,1,'Correction requested',i)}
 assert.equal(correction.docs[i],false)
 assert.equal(submitDriver(correction),null)
 const updated=submitDriver({...correction,docs:application.docs})
 assert.equal(updated.versions[i],2)
 for(let j=0;j<3;j++){
  if(i===j)assert(updated.documentUntil[j]>Date.now()+300*86400000)
  else assert.equal(updated.documentUntil[j],pending.documentUntil[j])
 }
 assert.equal(updated.inspected.length,0)
 assert(!currentApproval(updated))
}
console.log('Driver revision and approval checks passed.')

const until=approved.documentUntil[2]
assert(currentApproval(approved,until-1))
assert(!currentApproval(approved,until))
assert(!currentApproval({...approved,documentUntil:[null,until,until]}))
assert(eligibleForPickup({...approved,slot:until-7200000},until-86400000))
assert(!eligibleForPickup({...approved,slot:until-7199999},until-86400000))
assert.equal(decideDriver({...pending,documentUntil:[1,2,3]},1,'Approved'),null)
for(const step of ['pickup','moving','hold','delivery','due','paid','issue'])assert(hasAssignment({step}))
assert(!hasAssignment({step:'offer'}))
console.log('Expiry, pickup window and existing work checks passed.')

const tripDay=Date.UTC(2027,0,2)-19800000
const custom={route:{from:'Mill Lane',to:'Lake Road',day:tripDay,start:600,end:840},payload:500,base:555,loading:170,unloading:120}
const search={...load,work:{listing:custom},published:true,from:'Mill Lane',to:'Lake Road',slot:tripDay+36000000}
assert(listedRouteMatches(search))
assert(!listedRouteMatches({...search,published:false}))
assert(!listedRouteMatches({...search,weight:501}))
assert(!listedRouteMatches({...search,from:'Lake Road',to:'Mill Lane'}))
assert(!listedRouteMatches({...search,slot:tripDay+13*3600000}))
assert.equal(carrierRates(search,'mini').base,555)
assert.equal(carrierRates(search,'pickup').loading,150)
assert.equal(carrierRates({...search,requestListing:custom,work:{}},'mini').base,555)
console.log('Published route, window, payload and price checks passed.')

const customDraft={payload:'420',lengthCm:'180',widthCm:'120',heightCm:'100'}
const submitted=submitDriver({...application,driverDraft:customDraft})
const checked={...application,...submitted,inspected:[0,1,2,3]}
const liveTruck={...checked,...decideDriver(checked,1,'Approved'),online:true,guided:true,driverDraft:customDraft}
customDraft.payload='700'
assert.equal(liveTruck.submittedTruck.kg,420)
const findTruck=(overrides={},query='Imran')=>carrierResults({...liveTruck,...load,...overrides},{query}).eligible.includes('mini')
assert(findTruck({weight:420,boxLength:120,boxWidth:180,boxHeight:100}))
for(const invalid of [{weight:421},{boxLength:181},{boxWidth:181},{boxHeight:101},{bodyType:'Open'},
 {online:false},{application:'pending'},{application:'rejected'},{application:'fix'},{revision:2},
 {slot:liveTruck.documentUntil[2]-3600000},{documentUntil:[1,2,3]},{requestListing:{payload:89}}]){
 assert(!findTruck(invalid),JSON.stringify(invalid))
}
assert(carrierResults({...liveTruck,...load,weight:421},{query:'Saba'}).eligible.includes('saba'))
console.log('Approved truck limits, orientation, validity, availability and other carriers passed.')

const originalTerms=newTerms()
configValues.A30.validity='18'
configValues.A30.timeout='7'
const policyDraft={...load,terms:newTerms(),step:'request',requestedAt:start}
assert.equal(originalTerms.rules.validity,'10')
assert.equal(bookingOffers(policyDraft,start)[0].until,start+18*60000)
assert(!matchExpired(policyDraft,start+7*60000-1))
assert(matchExpired(policyDraft,start+7*60000))
console.log('Request snapshot, quote validity and matching cutoff passed.')
