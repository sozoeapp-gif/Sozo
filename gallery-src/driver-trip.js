// Shared handover screens. Only the customer view reveals the sample codes.
const tripPages=['D29','D30','D31','D32','D33','D34','D35','C18','C19','C20','C21']
const driverTrip={booked:'D29',pickup:'D31',moving:'D32',delivery:'D33',hold:'D35',due:'D34'}
const customerTrip={pickup:'C18',moving:'C19',delivery:'C20',due:'C21'}
const tripCode=pickup=>pickup?'3184':'6259'
function tripView(id,owner,variant){
 const preview=owner===previewDriver,s=preview?jobState(owner,'D28'):owner
 const {carrier,cargo}=requestDetails(s),customer=id.startsWith('C')
 const pickup=['D30','D31','C18'].includes(id)
 const landmark=preview?(pickup?'Blue gate':'Opposite Hill Park'):pickup?s.pickupPoint?.note:s.delivery?.landmark
 const stop=h(bookingText(pickup?s.from:s.to))+small(bookingText([landmark,cargo].filter(Boolean).join(' · ')))
 const truckInfo=div('panel stack',h(carrier.name+' · '+carrier.vehicle)+small(carrier.plate))
 const submit=label=>'<button type="submit" class="action">'+label+'</button>'
 const cancel=preview?'':workBtn('cancel','Cancel booking','plain')
 const issue=label=>workRow('issue','help',label,'')
 const screen=(name,body,action)=>workPage(id,name,body,action)
 if(id==='D29')return screen(preview?'Job J017':'Assigned job',tag('Assigned')+jobSummary(s)+small('Free waiting · '+bookingTerms(owner).rules.waiting+' min')+pair('Collect',price(s.fee))+issue('Report a problem')+cancel,'Head to pickup')
 if(['D30','D32','C19'].includes(id)){
  const stale=customer&&(preview?variant:s.signalPaused)
  const base=workMap(s,stale?'stale':'track').replace(div('circle',icon('back')),()=>workBtn('back',icon('back'),'circle','Back')).replace(div('circle',icon('aim')),'')
  const content=customer?pair(stale?'Last update at 10:42':'12 min remaining',tag(stale?'Stale':'Sample GPS',stale?'amber':'green'))+
   small(bookingText(s.to)+' · '+carrier.name+' · '+carrier.plate)+
   '<details><summary>Trip events</summary>'+small('Pickup verified · In transit')+'</details>'+
   workBtn('signal',stale?'Restore signal':'Simulate signal loss','plain')+submit('Continue as Driver'):
   stop+(pickup?small('Confirm arrival when you reach the sender.'):issue('Report a delay'))+submit(pickup?'Arrived at pickup':'Arrived at delivery')
  return workPage(id,'','',null,'',div('detail',base+div('sheet stack',title(customer?stale?'Location paused':'On the way':pickup?'Pickup':'In transit')+content)))
 }
 if(id==='D35'){
  const resume=preview?owner.tripResume:s.resume
  if(preview&&getJob('J017').tab==='Past'&&!['booked','pickup'].includes(resume))return screen('Handover complete',h(getJob('J017').state)+workRow('D28','truck','My jobs',''))
  const reason=({booked:'Replacement requested',pickup:'Load does not fit',moving:'Delay on route'})[resume]||'Receiver unavailable'
  return screen('Handover on hold',jobSummary(s)+[reason,'Goods damaged','Other problem'].map((t,i)=>workChoice('reason'+i,t,(owner.tripReason||0)===i)).join('')+
   hint('shield',owner.reported?'Demo support notified. Keep the goods safe until the issue is resolved.':'Stay with the load. Reporting a problem pauses this trip.'),owner.reported?'Resume after resolution':'Contact support')
 }
 if(id==='C21'||id==='D34')return screen(customer?'Delivered':'Delivery verified',art(true)+stop+pair(customer?'Still to pay':'Collect directly',price(s.fee))+small('Payment is pending.'),customer?'Pay ₹'+s.fee:'Continue as Customer')
 const phase=pickup?'Pickup':'Delivery'
 if(owner.tries>=Number(bookingTerms(owner).rules.attempts))return screen('Verification paused',hint('shield','Attempt limit reached. Keep the goods safe until support reviews the handover.'),customer?'Continue as Driver':'Simulate support reopening')
 if(customer)return screen(pickup?'Pickup handover':'At delivery',truckInfo+stop+h(phase+' code')+
  '<div class="pinCode code" hidden>'+tripCode(pickup)+'</div>'+
  hint('shield',pickup?'Share only after checking the truck and loading the goods.':'The receiver should check the goods before sharing the delivery code.')+
  workRow('help','help','Report a problem',''),'Show '+phase.toLowerCase()+' code')
 return screen(pickup?'Check the load':'Verify delivery',div('panel stack',stop+small(quoteHelp(s)))+
  '<label class="row"><input name="checkedLoad" type="checkbox"> '+(pickup?'Load matches':'Goods unloaded')+'</label>'+
  workField('code',phase+' code','',(preview?'':'id="demo-code" ')+'inputmode="numeric" maxlength="4" placeholder="Enter 4 digits"')+
  small('Ask the '+(pickup?'sender':'receiver')+' at handover.')+
  issue(pickup?'Load does not fit':'Receiver unavailable')+(pickup?cancel:''),pickup?'Verify and start trip':'Verify delivery')
}
function bindTrip(form,s,go,persist,fail){
 const id=form.dataset.workPage,preview=s===previewDriver,pickup=id==='D31',customer=id.startsWith('C')
 if(id==='C19'){
  const svg=form.querySelector('svg.map')
  const offset=s.trackOffset||[0,0]
  const pan=(x,y)=>{
   const clamp=v=>Math.max(-45,Math.min(45,v))
   s.trackOffset=[clamp(x),clamp(y)]
   svg.setAttribute('viewBox',s.trackOffset.join(' ')+' 390 390')
  }
  pan(...offset)
  svg.style.touchAction='none'
  svg.onpointerdown=e=>{
   if(!e.isPrimary)return
   const [x,y]=s.trackOffset,m=svg.getScreenCTM().inverse()
   svg.setPointerCapture(e.pointerId)
   svg.onpointermove=a=>{
    const d=new DOMPoint(a.clientX-e.clientX,a.clientY-e.clientY,0,0).matrixTransform(m)
    pan(x-d.x,y-d.y)
   }
   svg.onlostpointercapture=()=>{svg.onpointermove=null}
  }
 }
 const home=customer?preview?'C01':'home':preview?'D28':'driver'
 function move(step,event){
  if(!preview){
   if(!canMoveBooking(s,step))return go('booking')
   if(['hold','cancel'].includes(step)){s.resume=s.step;s.initiator='Driver'}
   s.step=step;s.log.unshift('Driver · '+event)
   return go('booking')
  }
  go(driverTrip[step])
 }
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='back')return go(backTarget(s,id,id==='D30'?'D29':home))
  if(op==='D28')return go(op)
  if(op==='help')return go(preview?'S22':'help')
  if(op==='cancel')return move('cancel','Requested cancellation')
  if(op==='issue'){
   s.tripReason=0;s.reported=false
   if(preview)s.tripResume=({D29:'booked',D31:'pickup',D32:'moving',D33:'delivery'})[id]
   return move('hold','Handover paused')
  }
  if(op.startsWith('reason')&&!s.reported){s.tripReason=Number(op.slice(-1));return go(id)}
  if(op==='signal'){
   if(preview)states[id]=!states[id]
   else s.signalPaused=!s.signalPaused
   return go(id)
  }
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  if(id==='D29')return go('D30')
  if(id==='D30'){s.arrived=true;return move('pickup','Reached pickup')}
  if(id==='D32')return move('delivery','Reached delivery address')
  if(id==='D34')return go(preview?'D36':'asCustomer')
  if(id==='C21')return go('C22')
  if(id==='D35'){
   if(!s.reported){
    s.reported=true
    if(preview){
     const before=['booked','pickup'].includes(s.tripResume)
     selectRecord(before?'J020':'J017')
     if(!before)linkHandover('J017','Driver · '+form.querySelector('[aria-pressed=true]').textContent)
     return go(before?'A18':'A22')
    }
    if(!preview)s.log.unshift('Driver · '+form.querySelector('[aria-pressed=true]').textContent+' · Demo support notified')
    return go(id)
   }
   s.reported=false
   return move((preview?s.tripResume:s.resume)||'delivery','Issue resolved in demo')
  }
  if(customer){
   const code=form.querySelector('.pinCode')
   if(code?.hidden){
    code.hidden=false
    form.querySelector('.action').textContent='Continue as Driver'
    return
   }
   return go(preview?({C18:'D31',C19:'D32',C20:'D33'})[id]:'asDriver')
  }
  if(s.tries>=Number(bookingTerms(s).rules.attempts)){
   if(!preview&&!canMoveBooking(s,s.step))return
   s.tries=0
   if(!preview)s.log.unshift('Driver · Simulated review completed')
   return go(id)
  }
  const {code,checkedLoad}=form.elements
  if(!checkedLoad.checked)return fail(pickup?'Check that the load matches first.':'Confirm unloading first.')
  if(!/^\d{4}$/.test(code.value))return fail('Enter four digits.')
  if(code.value!==tripCode(pickup)){
   s.tries=(s.tries||0)+1;persist();code.value=''
   if(s.tries>=Number(bookingTerms(s).rules.attempts))return go(id)
   return fail('Wrong code. Attempts left '+(Number(bookingTerms(s).rules.attempts)-s.tries)+'.')
  }
  s.tries=0
  move(pickup?'moving':'due',pickup?'Pickup verified':'Delivery verified')
 }
}
