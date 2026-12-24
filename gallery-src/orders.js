// C27–C28. Retain summaries without handover codes, contact details or payment notes.
const orderPages=['C27','C28','C29','C31']
const orderStatus={request:'Waiting for offers',offer:'Quote received',booked:'Assigned',pickup:'At pickup',moving:'In transit',delivery:'At delivery',hold:'On hold',cancel:'Cancellation pending',due:'Payment due',paid:'Awaiting confirmation',issue:'Payment issue',done:'Paid',closed:'Closed'}
function pastOrder(s){
 return {...loadValues(s),from:s.from,to:s.to,slot:s.slot,carrier:s.carrier,loading:s.loading,unloading:s.unloading,
  vehicleType:s.vehicleType,bodyType:s.bodyType,stackable:s.stackable,step:s.step,stage:orderStatus[s.step],
  paid:s.step==='done'?s.fee:0,fee:s.step==='done'?s.fee:null,collectedAt:s.collectedAt,method:s.method,
  rating:s.rating,acceptedOffer:s.acceptedOffer,cancellation:s.cancellation}
}
function orderGroup(s){
 if(['done','closed'].includes(s.step))return 'Past'
 if(['request','offer','booked'].includes(s.step)&&s.slot>Date.now())return 'Upcoming'
 return 'Active'
}
function orderSample(s){
 if(s!==previewDriver)return s
 return {...jobState(s,'D28'),step:s.paymentStep||'moving',pastJobs:[{from:'Depot',to:'Old Town',quantity:3,weight:45,step:'done',stage:'Paid',paid:850,fee:850,method:'Cash'}]}
}
function orderAt(s,index){
 if(index==null)return s
 const past=s.pastJobs?.[index]
 return past?{...past,step:past.step||(past.paid?'done':'closed'),fee:past.paid||null}:s
}
function orderView(id,owner,empty){
 if(id==='C29'||id==='C31')return editOrderView(id,owner)
 const s=orderSample(owner),current=orderGroup(s),tab=owner.orderTab||current
 const status=r=>r.step==='request'&&r.mode==='direct'?'Request sent':orderStatus[r.step]
 const amount=r=>r.step==='closed'?small('Nothing due'):r.fee==null?small('Awaiting price'):price(r.fee)
 if(id==='C27'){
  const show=!empty&&tab===current&&!!status(s)
  const history=!empty&&tab==='Past'?(s.pastJobs||[]).map((item,i)=>workRow('past'+i,'box',workLabel(item),item.stage+(item.paid?' · ₹'+item.paid:''))).join(''):''
  const block=show?div('orderBlock stack',pair(h('Current booking'),tag(status(s)))+
   div('miniMap',workMap(s,'route'))+listingRoute(s)+rule+pair(small(bookingText(requestDetails(s).cargo)),amount(s))+
   workBtn('detail','Order details','action')):''
  return workPage(id,'Orders',div('options',['Active','Upcoming','Past'].map(t=>workBtn(t,t,t===tab?'on':'')).join(''))+
   (block+history||div('emptyArt',art())+h('No '+tab.toLowerCase()+' orders')+small(empty&&lastCancellation?'Request cancelled · '+lastCancellation:'Your bookings will appear here.')+
    (empty||['draft','closed','done'].includes(s.step)?workBtn('start','Find a carrier','action'):'')),null,tabs(false,'Orders',workBtn))
 }
 const r=orderAt(s,owner.orderIndex),past=r!==s,paid=r.step==='done',closed=r.step==='closed'
 const action=past||closed?null:paid?'View receipt':r.step==='moving'?'Track delivery':'View booking'
 const problem=['moving','hold','delivery','pickup'].includes(r.step)
 return workPage(id,'Order details',tag(status(r))+jobSummary(r)+pair(paid?'Paid':'Total',amount(r))+
  (r.cancellation?small('Cancelled · '+bookingText(r.cancellation.reason)):'')+
  (past&&paid?small('Booking receipt · '+(r.method||'Cash'))+(r.acceptedOffer?quotePrices(r.acceptedOffer):'')+pair('Balance',price(0)):'')+
  (r.rating?small('Your rating · '+r.rating.stars+'/5'):'')+
  (['request','offer'].includes(r.step)?workRow('edit','edit','Edit request',''):'')+
  ((paid||closed)&&['draft','closed','done'].includes(s.step)?workRow('repeat','time','Book again',''):'')+
  (problem?workRow('help','help','Get help',''):'')+
  (['due','paid','issue','done'].includes(r.step)&&!past?workRow('payment','cash','Payment help',''):'')+
  (['request','offer','booked','pickup'].includes(r.step)?workBtn('cancel','Cancel booking','plain'):''),action)
}
function bindOrder(form,s,go){
 const demo=s===previewDriver,id=form.dataset.workPage,home=demo?'C01':'home'
 if(['C29','C31'].includes(id))return bindOrderEdit(form,s,go)
 const list=form.querySelector('.task')
 if(id==='C27')list.scrollTop=s.ordersScroll||0
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='back')return go(backTarget(s,id,id==='C27'?home:'C27'))
  if(op==='C01')return go(home)
  if(op==='start')return go(!demo&&['done','closed'].includes(s.step)?'newBooking':home)
  if(op==='C27'||op==='S14')return go(op)
  if(['Active','Upcoming','Past'].includes(op)){
   s.orderTab=op;s.ordersScroll=0;return go(id)
  }
  if(op==='edit'||op==='repeat'){orderDrafts.delete(s);return go(op==='edit'?'C29':'C31')}
  if(op==='detail'||op.startsWith('past')){
   s.ordersScroll=list.scrollTop;s.orderIndex=op==='detail'?null:Number(op.slice(4))
   return go('C28')
  }
  if(op==='help')return go(demo?'S22':'help')
  if(op==='payment'){s.paymentReviewReturn=id;return go('C32')}
  if(op==='cancel'){
   if(demo)return go('C30')
   if(!canMoveBooking(s,'cancel'))return go('booking')
   s.resume=s.step;s.initiator='Customer';s.step='cancel';return go('booking')
  }
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  if(!form.querySelector('[type=submit]'))return
  go(demo?customerTrip[s.paymentStep||'moving']||payPage(s.paymentStep,false)||'C19':'booking')
 }
}

// Changes stay separate from the active request until Save.
const orderDrafts=new WeakMap()
function orderSource(s,repeat){
 if(s!==previewDriver)return repeat?orderAt(s,s.orderIndex):s
 return repeat?orderAt(orderSample(s),s.orderIndex):sentReview||galleryReview()
}
function editOrderView(id,s){
 const repeat=id==='C31',r=orderSource(s,repeat),d=orderDrafts.get(s)||r
 if(d.editor)return (d.editor==='load'?loadScreen():timingScreen()).replace('class="app ','data-work-page="'+id+'" class="app workPage orderEditor ')
 const changed=d.slot!==r.slot
 return workPage(id,repeat?'Book again':'Edit request',listingRoute(r)+
  workRow('load','box','Load details',bookingText(requestDetails(d).cargo))+
  (repeat?(r.fee?pair('Previous price',price(r.fee)):'')+small('Check the receiver and help needed. Choose a new time to see current prices.')+
   '<label class="row"><input type="checkbox" name="loadHelp" '+(d.loading===false?'':'checked')+'> Loading help</label>'+
   '<label class="row"><input type="checkbox" name="unloadHelp" '+(d.unloading===false?'':'checked')+'> Unloading help</label>':
   workRow('time','time','Pickup time',pickupLabel(d.slot))+(changed?tag('Time changed'):'')+hint('time','Existing offers will need a fresh review.'))+
  workBtn('discard','Discard','plain'),repeat?'Check availability':'Save changes')
}
function bindOrderEdit(form,s,go){
 const id=form.dataset.workPage,repeat=id==='C31',demo=s===previewDriver
 const source=orderSource(s,repeat)
 const fail=message=>{
  const el=form.querySelector('[role=alert]')
  el.hidden=false;el.textContent=message;el.scrollIntoView({block:'nearest'})
 }
 const finish=to=>{orderDrafts.delete(s);go(to)}
 function draft(){
  if(!orderDrafts.has(s))orderDrafts.set(s,{...source,...loadValues(source),slot:repeat?null:source.slot,editor:null})
  return orderDrafts.get(s)
 }
 if(form.classList.contains('orderEditor')){
  const d=draft()
  const back=()=>{d.editor=null;go(id)}
  if(d.editor==='load')bindLoad(form,loadValues(d),back,values=>{Object.assign(d,values);back()},()=>{})
  else bindTiming(form,d,d.slot,'Save pickup time',back,slot=>{d.slot=slot;back()})
  return
 }
 function remember(){
  const d=draft()
  if(repeat){d.loading=form.elements.loadHelp.checked;d.unloading=form.elements.unloadHelp.checked}
  return d
 }
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(op==='back'||op==='discard')return finish('C28')
  if(op==='load'||op==='time'){remember().editor=op;go(id)}
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  const d=remember()
  if(!demo&&!((repeat?['draft','closed','done']:['request','offer']).includes(s.step)))return finish('C28')
  const patch={...loadValues(d),slot:d.slot??null}
  if(repeat){
   const copy={...patch,from:d.from,to:d.to,loading:d.loading,unloading:d.unloading,stackable:!!d.stackable,vehicleType:'any',mode:'direct'}
   if(!compatibleVehicles(copy,copy).length)return fail('Check the box sizes and weight before searching.')
   if(demo){
    Object.assign(galleryLoad,loadValues(copy))
    galleryPickup.point={name:copy.from};galleryPickup.query=copy.from
    for(const key of Object.keys(galleryDelivery))delete galleryDelivery[key]
    galleryDelivery.to=copy.to
    Object.assign(galleryVehicle,handlingValues(copy))
    galleryTiming.slot=null;states.C07=false;states.C05=false;states.C08=false
    sentReview=null;resetGalleryQuotes()
    return finish('C07')
   }
   const next={...nextDemoBooking(s),...copy,timeReturn:'vehicle'}
   for(const key of Object.keys(s))delete s[key]
   Object.assign(s,next)
   return finish('repeatTime')
  }
  if(!validPickup(patch.slot))return fail('Choose a new pickup time.')
  if(!compatibleVehicles(d,d).length||d.carrier&&!matchingListings({...d,requestListing:null}).includes(d.carrier))return fail('This load or time no longer fits. Adjust it before saving.')
  if(JSON.stringify(loadValues(source))===JSON.stringify(loadValues(d))&&(source.slot??null)===patch.slot)return fail('Change the load or pickup time first.')
  if(demo){
   if(assignedQuote)return finish('C28')
   Object.assign(galleryLoad,loadValues(d));galleryTiming.slot=patch.slot
   states.C07=patch.slot!=null;states.C13=false;states.C05=false
   sentReview={...source,...patch};waitingSince=Date.now();resetGalleryQuotes()
   refreshCarrierCard('C13')
   return finish('C13')
  }
  if(s.step==='offer'&&!canMoveBooking(s,'request'))return finish('C28')
  Object.assign(s,patch,{step:'request',requestedAt:Date.now(),offers:[],declined:[],quotedAt:null,fee:s.mode==='open'?null:requestDetails(d).total(s.carrier)})
  for(const key of ['revising','quoteDraft','withdrawn','declining','withdrawing'])delete s.work[key]
  delete s.orderTab
  s.log.unshift('Customer · Revised request. Previous offers cleared.')
  finish('booking')
 }
}
