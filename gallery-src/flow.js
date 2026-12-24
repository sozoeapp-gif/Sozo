function nextDemoBooking(previous={}){
 let {step,pastJobs=[],guided,application,online,docs,revision,published,pickupRecent,approvedRevision,versions,reviewHistory,inspected,reason,replaceIndex,profiles,settings,supportCases,driverDraft,checklist,submittedTruck,personalDone,vehicleDone,fileIndex,documentUntil,work}=previous
 if(['done','closed'].includes(step))pastJobs=[pastOrder(previous),...pastJobs].slice(0,20)
 if(work){for(const key of ['declining','withdrawn','withdrawing','quoteDraft','jobsTab','quoteMode','declineIndex'])delete work[key]}
 return {pastJobs,step:'draft',from:'Mill Lane',to:'Lake Road',weight:90,fee:700,log:['New booking'],tries:0,
  guided,application,online,docs,revision,published,pickupRecent,approvedRevision,versions,reviewHistory,inspected,reason,replaceIndex,profiles,settings,supportCases,driverDraft,checklist,submittedTruck,personalDone,vehicleDone,fileIndex,documentUntil,work}
}
;(()=>{
const root=document.createElement('div')
root.className='lab'
root.hidden=true
document.body.append(root)
const key='sozo.demo.1'
const fresh=nextDemoBooking
let lastSaved=null
let s=fresh(), role='Customer', reveal=false, reset=false, memory=false
try{lastSaved=localStorage.getItem(key);const data=JSON.parse(lastSaved);if(data&&Object.hasOwn(bookingSteps,data.step)&&Array.isArray(data.log))s=data}catch{memory=true}
// Upgrade approvals saved by the original four-sample walkthrough.
if(s.application==='approved'&&s.approvedRevision===undefined&&completeFiles(s.docs)&&s.revision>0)s.approvedRevision=s.revision
if(s.revision&&!s.versions)s.versions=driverFiles.map(()=>s.revision)
if(s.revision&&s.documentUntil===undefined){
 s.documentUntil=sampleDeadlines()
 persist()
}
if(!currentApproval(s)){
 s.online=s.published=false
 if(s.application==='approved'&&!reviewedDriver(s))s.application='draft'
}
const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// A second view may have accepted a quote while this one was editing.
function shareGuided(){
 office.guided=s;office.saveGuided=persist
 if(s.orderRef)office.sequence=Math.max(office.sequence,Number(s.orderRef.slice(1))||0)
 if(s.ledger&&!staffCash.includes(s.ledger)){
  const old=staffCash.findIndex(x=>x.id===s.ledger.id)
  if(old>=0)staffCash[old]=s.ledger
  else staffCash.push(s.ledger)
  if(!getJob(s.ledger.id))dispatchJobs.push({id:s.ledger.id,driver:Math.max(0,office.drivers.findIndex(x=>x.id===demoCarriers[s.carrier]?.plate)),customer:0,tab:'Past',state:'Delivered',route:0,stops:workLabel(s),fare:s.fee,events:['Delivery verified']})
 }
}
shareGuided()
function persist(){
 try{
  const saved=localStorage.getItem(key)
  if(!memory&&saved!==lastSaved){
   const latest=JSON.parse(saved)
   lastSaved=saved
   s=latest&&Object.hasOwn(bookingSteps,latest.step)&&Array.isArray(latest.log)?latest:fresh()
   const detail=screen==='C29'&&s.guided&&!s.signedOut&&s.step!=='draft'
   if(detail)s.orderIndex=null
   screen=s.signedOut?'login':detail?'C28':s.guided?'roles':'welcome'
   if(s.signedOut)role=s.signedOut
   renderFlow()
   return false
  }
  shareGuided()
  const next=JSON.stringify(s)
  localStorage.setItem(key,next)
  lastSaved=next
 }catch{memory=true}
 return true
}
let actions={}
const draftPages=new Set(['pickupSearch','pickupMap','delivery','load','vehicle','timing','post','route','carriers','filters','listing','requestReview'])
const resumeDraft=s.guided&&s.step==='draft'&&draftPages.has(s.draftScreen)
if(s.signedOut)role=s.signedOut
let screen=s.signedOut?'login':resumeDraft?s.draftScreen:s.guided?'roles':s.step==='draft'?'welcome':'booking'
function visit(next,r=role){
 if(next==='newBooking'){
  s=nextDemoBooking(s);persist();next=s.guided?'home':'booking';r='Customer'
 }
 if(s.guided&&r==='Customer'&&s.step==='draft'&&draftPages.has(next)){
  if(s.draftScreen!==next)delete s.editorDraft
  s.draftScreen=next;persist()
 }else if(s.draftScreen&&(s.step!=='draft'||next==='home')){
  delete s.draftScreen;delete s.editorDraft;persist()
 }
 if(!supportPages.includes(next)&&s.guestHelp){delete s.guestHelp;if(s.supportCases)delete s.supportCases.Guest;persist()}
 if(next==='inbox')next='S12'
 if(next==='help')next='S21'
 if(next==='orders')next='C27'
 rememberEntry(s,next,screen)
 role=r;screen=next;reveal=reset=false;renderFlow()
}
function renderFlow(){
 if(matchExpired(s)&&!reset&&['booking','D22','D23','D24','D26','D27'].includes(screen)){
  s.step='closed';s.log.unshift('Request expired · Matching window ended');screen='booking'
  if(!persist())return
 }
 if(s.guided&&reviewedDriver(s)&&!currentApproval(s)&&(s.online||s.published)){
  s.online=s.published=false;persist()
 }
 if(s.guided&&role==='Driver'){
  if((['listings','approved'].includes(screen)||workPages.includes(screen)&&!tripPages.includes(screen)&&!paymentPages.includes(screen)&&!supportPages.includes(screen)&&!accountPages.includes(screen)&&!recoveryPages.includes(screen))&&!currentApproval(s))screen='driver'
  if(['driverDocs','renewInsurance'].includes(screen)&&!reviewedDriver(s))screen='driver'
  if(screen==='booking'&&['request','offer'].includes(s.step)&&requestDetails(s).primary==='mini'&&!eligibleForPickup(s))screen='driver'
 }
 if(screen==='booking'&&s.guided&&s.mode&&role==='Driver'&&!reset){
  if(s.step==='request')screen=s.mode==='open'?'D22':'D26'
  if(s.step==='offer')screen='D25'
 }
 if(screen==='booking'&&s.guided&&s.mode&&role==='Customer'&&s.step==='offer'&&!reset){
  screen=s.mode==='open'?'quotes':'confirmCarrier'
 }
 if(screen==='booking'&&s.guided&&s.mode&&!reset)screen=(role==='Driver'?driverTrip:customerTrip)[s.step]||payPage(s.step,role==='Driver')||screen
 if(screen!=='booking'){
  root.className='journey'
  showJourney(root,s,role,visit,persist,clean,screen,()=>{
   if(memory)return true
   try{
    const saved=JSON.parse(localStorage.getItem(key))
    if(saved?.revision===s.revision&&saved?.application===s.application)return true
    location.reload()
    return false
   }catch{return false}
  })
  return
 }
 root.className='lab'
 root.onclick=e=>{const btn=e.target.closest('[data-action]');if(btn)actions[btn.dataset.action]?.()}
 actions={}
 let n=0
 const button=(name,handler,style='')=>{
  actions[++n]=handler
  return '<button type="button" class="'+style+'" data-action="'+n+'">'+name+'</button>'
 }
 const switchTo=r=>visit(s.guided&&r==='Driver'&&primary==='mini'&&!hasAssignment(s)&&(!s.online||!eligibleForPickup(s))?'driver':'booking',r)
 const line=(a,b)=>'<div class="line">'+a+'<b>'+clean(b)+'</b></div>'
 const input=(id,label,value='',extra='')=>'<label>'+label+'<input id="demo-'+id+'" value="'+clean(value)+'" '+extra+'></label>'
 const val=id=>root.querySelector('#demo-'+id).value.trim()
 const fail=(message,id)=>{root.querySelector('[role=alert]').textContent=message;if(id)root.querySelector('#demo-'+id).focus()}
 const go=(step,event)=>{
  if(!canMoveBooking(s,step))return renderFlow()
  if(step===s.step)s.tries=0
  if(step==='cancel'||step==='hold'){s.resume=s.step;s.initiator=role}
  s.step=step;s.log.unshift(role+' · '+event);reveal=reset=false;persist();renderFlow()
 }
 const c=role==='Customer', stage=s.step
 const {carrier,primary,matches,loading,unloading,total:estimate,cargo,time}=requestDetails(s)
 let title='',hint='',body='',buttons='',who='',phase='Booking'
 function act(label,step,event=label,style=buttons?'':'primary'){
  buttons+=button(label,()=>go(step,event),style)
 }
 const cancel=()=>act('Cancel booking','cancel','Requested cancellation','')
 const quote=s.acceptedOffer||s.offers?.find(o=>o.id===primary)
 const total=()=>{
  const extra=quote?.extra||0
  return line('Transport','₹'+(quote?.base??(s.fee-loading-unloading)))+
   (extra?line('Extra distance','₹'+extra):'')+
   line('Loading','₹'+(quote?.loading??loading))+line('Unloading','₹'+(quote?.unloading??unloading))+line('Cash total','₹'+s.fee)
 }
 if(reset){
  title='Start over?';hint='This clears the booking, history and driver setup on this browser.'
  buttons=button('Clear demo',()=>{const guided=s.guided;s=fresh();persist();visit(guided?'welcome':'booking','Customer')},'primary')+button('Keep booking',()=>switchTo(role))
 }else switch(stage){
 case 'draft':
  title='Move your load';hint='Try a covered truck with help at both stops.';who='Customer'
  if(c){
   body=input('from','Pickup',s.from,'maxlength="60"')+input('to','Delivery',s.to,'maxlength="60"')+input('kg','Six boxes · total weight in kg',s.weight,'inputmode="numeric" type="number" min="1" max="750"')
   buttons=button('Review booking',()=>{
    const from=val('from'),to=val('to'),weight=Number(val('kg'))
    if(from.length<3)return fail('Enter a pickup address.','from')
    if(to.length<3||from.toLowerCase()===to.toLowerCase())return fail('Enter a different delivery address.','to')
    if(!Number.isInteger(weight)||weight<1||weight>750)return fail('Enter 1 to 750 kg in whole kilograms.','kg')
    Object.assign(s,{from,to,weight});go('review','Checked load')
   },'primary')
  }break
 case 'review':
  title='Check your request';who='Customer';hint='The driver can accept or suggest a new price.'
  if(c){body=total();act('Request truck','request','Sent request');act('Edit details','draft')}break
 case 'request':
  if(s.mode){
   const open=s.mode==='open'
   const amount=estimate(primary)
   title=open?(c?'Waiting for offers':'Open load'):(c?'Waiting for the driver':'New job request')
   who='Driver'
   hint=open?'Drivers can quote for this load. You choose the final offer.':'The customer confirms the final price before assignment.'
   body=open?line('Loading',loading?'1 helper':'No help')+line('Unloading',unloading?'1 helper':'No help'):total()
   if(c){
    if(Number.isFinite(s.requestedAt))body+='<div class="line">Time elapsed<b data-wait-start="'+s.requestedAt+'">'+elapsedRequest(s.requestedAt)+'</b></div>'
    if(s.guided)buttons+=button('Order details',()=>{s.orderIndex=null;visit('C28')})
    act('Cancel request','cancel','Requested cancellation','cancelRequest')
   }
   else{
    const respond=fee=>{if(matchExpired(s))return renderFlow();if(s.guided&&primary==='mini'&&!eligibleForPickup(s))return visit('driver');s.fee=fee;s.quotedAt=Date.now();s.offers=driverOffers(s,fee,s.quotedAt);go('offer',carrier.name+' quoted ₹'+fee+(open?matches.slice(1).map(id=>' · '+demoCarriers[id].name+' also quoted ₹'+estimate(id)).join(''):''))}
    buttons=button((open?'Send quote · ₹':'Accept at ₹')+amount,()=>respond(amount),'primary')
    buttons+=button('Offer ₹'+(amount+50)+' for extra distance',()=>respond(amount+50))
    act('Decline request','closed','Declined job')
   }
   break
  }
  title=c?'Request sent':'New job request';who='Driver';hint='Six boxes, with loading and unloading included.'
  body=total()
  if(c)cancel()
  else{
   act('Accept at ₹700','booked','Accepted ₹700')
   act('Offer ₹750','offer','Proposed ₹750 for extra distance')
   act('Decline request','closed','Declined job')
  }break
 case 'offer':
  if(s.mode){
   title='Waiting for customer';who='Customer';hint='The customer must confirm before you head to pickup.'
   body=total()
   const current=s.offers?.find(o=>o.id===primary)
   if(!c&&quoteAvailable(current)){
    const amount=estimate(primary)+(current.extra?0:50)
    buttons+=button('Revise quote to ₹'+amount,()=>{
     if(s.guided&&primary==='mini'&&!eligibleForPickup(s))return visit('driver')
     const revision=reviseOffer(s,current,amount)
     if(!revision)return renderFlow()
     s.offers=s.offers.map(o=>o.id===primary?revision:o)
     s.fee=amount
     s.log.unshift('Driver · Updated quote to ₹'+amount)
     persist();renderFlow()
    })
   }
   break
  }
  title='Revised offer';who='Customer';hint='Extra distance adds ₹50 to transport. The original estimate was ₹700.'
  body=line('Proposed total','₹750')
  if(c){buttons=button('Accept ₹750',()=>{s.fee=750;go('booked','Accepted ₹750')},'primary');act('Decline offer','closed','Declined revised price')}break
 case 'booked':
  title='Truck booked';who='Driver';hint='Head to the pickup address.';body=total()
  if(!c)act('Arrived at pickup','pickup','Reached pickup')
  cancel();break
 case 'cancel':
  title='Cancel this booking?';hint='The load is still with the sender.'
  who=s.initiator||(s.log[0].startsWith('Customer')?'Customer':'Driver')
  if(who===role){
   body=cancellationReasons.map((text,i)=>'<label class="reason"><input name="reason" type="radio" value="'+i+'" '+(i?'':'checked')+'>'+text+'</label>').join('')
   buttons+=button('Confirm cancellation',()=>{
    const reason=cancellationReasons[root.querySelector('[name=reason]:checked')?.value]
    if(!reason||!canMoveBooking(s,'closed'))return
    s.cancellation={reason,role,from:s.resume,at:Date.now()}
    s.offers=[]
    go('closed','Cancelled before pickup · '+reason)
   },'primary')
   buttons+=button('Keep booking',()=>go(s.resume||(s.log.some(x=>x.includes('Accepted'))?'booked':'request'),'Kept booking'))
  }break
 case 'pickup':case 'delivery':{
  const first=stage==='pickup', code=first?'3184':'6259'
  phase=first?'Pickup':'Delivery';title=phase+' check'
  if(s.tries>=3){
   title='Verification paused';hint='Three wrong codes. Keep the goods safe. A support review is required.'
   buttons=button('Simulate support reopening',()=>go(stage,'Simulated review completed'),'primary');break
  }
  if(c){
   hint=first?'Only share the pickup code once the goods are loaded.':'The receiver should inspect the boxes before sharing this code. You play the receiver here.'
   if(reveal){body='<div class="code">'+code+'</div>';who='Driver'}
   else buttons=button('Show '+stage+' code',()=>{reveal=true;renderFlow()},'primary')
  }else{
   hint='Ask the '+(first?'sender':'receiver')+' for the code. Switch to Customer to view it in this demo.'
   body=input('code',phase+' code','','maxlength="4" inputmode="numeric" autocomplete="off"')
   buttons=button(first?'Verify and start trip':'Verify delivery',()=>{
    if(!/^\d{4}$/.test(val('code')))return fail('Enter four digits.','code')
    if(val('code')!==code){
     s.tries++;persist()
     if(s.tries===3)return renderFlow()
     return fail('Wrong code. Attempts left '+(3-s.tries)+'.','code')
    }
    s.tries=0;go(first?'moving':'due',phase+' verified')
   },'primary')
   act(first?'Load does not fit':'Receiver unavailable','hold',first?'Load mismatch':'Receiver unavailable')
  }
  if(first)cancel()
  break
 }
 case 'hold':
  title='Handover on hold';who='Driver';hint='Contact support. Do not leave the goods unattended or mark the job complete.'
  if(!c)act('Resume after resolution',s.resume||(s.log[0].includes('mismatch')?'pickup':'delivery'),'Issue resolved in demo')
  break
 case 'moving':
  title='On the way';phase='In transit';who='Driver';hint='Pickup verified. Delivery is still pending.'
  if(!c)act('Arrived at delivery','delivery','Reached delivery address')
  break
 case 'due':case 'paid':case 'issue':
  phase='Payment';body=total();who=stage==='paid'?'Driver':'Customer'
  title=stage==='paid'?'Check cash received':stage==='issue'?'Cash not confirmed':'Delivered'
  hint=stage==='paid'?'The customer reports paying in cash. The driver must confirm.':'Check the amount together before continuing.'
  if(stage==='paid'&&!c){act('Confirm ₹'+s.fee+' received','done','Confirmed cash');act('Report missing cash','issue','Cash missing')}
  if(stage!=='paid'&&c)act('I paid ₹'+s.fee+' in cash','paid','Reported cash payment')
  break
 case 'done':
  title='Payment confirmed';phase='Receipt';hint='The driver confirmed receipt of the full amount.';body=total()+line('Balance','₹0')
  break
 case 'closed':title='Booking closed';if(s.cancellation)body=line('Reason',s.cancellation.reason);hint='No goods were collected. No cash is due.';break
 default:s=fresh();return renderFlow()
 }
 if(who&&who!==role)buttons=button('Continue as '+who,()=>switchTo(who),'next')+buttons
 if(stage==='moving'&&s.guided&&c&&!reset)buttons=button('Track delivery',()=>visit('tracking'),'primary')+button('Continue as Driver',()=>switchTo('Driver'),'next')
 if(['closed','done'].includes(stage)&&!reset)buttons=button('New booking',()=>visit('newBooking'),'primary')
 const tabs=['Customer','Driver'].map(r=>button(r,()=>switchTo(r)).replace('<button','<button aria-pressed="'+(role===r)+'"')).join('')
 const handling=s.mode?line('Body',listingBody(s,primary))+line('Access',accessText(s))+
  (s.accessNote?line('Note',s.accessNote):'')+line('Stacking',s.stackable?'Allowed':'Do not stack'):''
 const route=stage==='draft'||reset?'':line('Pickup',s.from)+line('Delivery',s.to)+(s.mode?line('Pickup time',time)+handling:'')
 const vehicle=s.mode?(s.carrier?carrier.name+' · '+carrier.vehicle:'Open load'):'Covered truck'
 root.innerHTML='<header>'+(s.guided?button('‹ Home',()=>visit(c?'home':'driver')):button('‹ Gallery',()=>{location.hash=''}))+'<div class="group">'+tabs+'</div>'+button('Reset',()=>{reset=true;renderFlow()})+'</header>'+
 '<div class="panel"><div class="badge">Demo · '+phase+'</div><h1 tabindex="-1">'+title+'</h1><p>'+hint+'</p>'+
 (reset?'':'<div class="ticket">'+(stage==='request'&&c?div('searchPulse',vehicleArt(carrier.type)):vehicleArt(carrier.type))+'<div><b>'+vehicle+'</b>'+(stage==='draft'?'Up to 750 kg':clean(cargo))+'</div></div>')+
 '<div>'+route+'</div>'+body+'<div role="alert"></div>'+buttons+'</div><aside><h2>Booking history</h2><p>Sample data · '+(memory?'Session only':'Saved in this browser')+'</p><ol>'+s.log.map(x=>'<li>'+clean(x)+'</li>').join('')+'</ol></aside>'
 window.scrollTo(0,0)
 presentPhone(root)
 root.querySelector('h1').focus({preventScroll:true})
}
root.addEventListener('input',e=>{
 const key=e.target.dataset.draft
 if(key&&s.step==='draft'){
  if(key==='from'){s.pickupDraft=null;s.pickupPoint=null}
  if(key==='to'&&s.delivery)s.delivery={...s.delivery,to:e.target.value,landmark:dropOffPlace(e.target.value)?.note||''}
  s[key==='kg'?'weight':key]=e.target.type==='checkbox'?e.target.checked:e.target.value
  persist();return
 }
 const field={'demo-from':'from','demo-to':'to','demo-kg':'weight'}[e.target.id]
 if(field&&s.step==='draft'){s[field]=e.target.value;persist()}
})
function sync(){
 const on=location.hash==='#flow'
 root.hidden=!on;document.body.classList.toggle('testing',on)
 if(on)renderFlow()
 else if(main.children.length===0)restore()
}
// A tab left open past midnight must stop advertising new work.
setInterval(()=>{
 if(!root.hidden&&matchExpired(s)&&screen==='booking')renderFlow()
 if(!root.hidden&&s.guided&&reviewedDriver(s)&&!currentApproval(s)&&(s.online||s.published))renderFlow()
},30000)
window.addEventListener('hashchange',sync)
sync()
})()
