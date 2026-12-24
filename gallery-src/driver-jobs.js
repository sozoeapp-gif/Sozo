// D22–D28. Gallery jobs are fixtures, Try flow uses the current customer request.
const jobPages=['D22','D23','D24','D25','D26','D27','D28']
function jobState(s,id){
 if(s!==previewDriver)return s
 const w=workData(s)
 if(id==='D28'&&s.assignment)return {...s.assignment,work:w,step:'booked'}
 const second=w.jobIndex===1&&['D23','D24','D25'].includes(id)
 return {from:second?'North Gate':'Mill Lane',to:second?'Depot':'Lake Road',
  quantity:second?4:6,weight:second?55:90,carrier:'mini',mode:w.quoteMode||'open',
  step:id==='D28'?'booked':id==='D25'||id==='D24'&&w.revising?'offer':'request',fee:700,work:w}
}
function jobSummary(s){
 const {cargo,time}=requestDetails(s)
 return div('panel stack',listingRoute(s)+small(bookingText(cargo)+' · '+time)+small(quoteHelp(s)))
}
function jobList(s){
 if(s===previewDriver)return [jobState(s,'D22'),{...jobState(s,'D22'),from:'North Gate',to:'Depot',weight:55,quantity:4}]
 return s.step==='request'&&s.mode==='open'?[s]:[]
}
function driverOffer(s){
 const {primary}=requestDetails(s)
 return s.offers?.find(o=>o.id===primary&&!s.declined?.includes(primary))
}
function startingTerms(s){
 const {primary}=requestDetails(s),o=driverOffer(s)
 return o?{base:o.base+o.extra,loading:o.loading,unloading:o.unloading,minutes:o.minutes??demoCarriers[primary].minutes}:
  {...carrierRates(s,primary),minutes:demoCarriers[primary].minutes}
}
function jobView(id,owner,empty){
 const w=workData(owner),preview=owner===previewDriver,s=jobState(owner,id)
 const {primary,cargo,total}=requestDetails(s),amount=total(primary)
 const ready=preview||primary!=='mini'||owner.online&&eligibleForPickup(s)
 const summary=jobSummary(s)
 const edit=w.quoteDraft||startingTerms(s)
 const quote=preview?w.sampleQuote||makeQuote(s,primary,Date.now(),amount):driverOffer(s)
 const priceRows=listingPrices(startingTerms(s))
 const decline=workBtn('decline','Decline request','plain')
 const offered=s.step==='offer'
 const jobTabs=tabs(true,'Jobs',workBtn)
 if(id==='D22'){
  const jobs=empty?[]:jobList(owner)
  const choice=w.jobFilter||'all'
  const shown=jobs.map((job,i)=>({job,i})).filter(({job})=>choice==='all'||w.routes.some(r=>String(r.id)===choice&&addressKey(job.from)===addressKey(r.from)&&addressKey(job.to)===addressKey(r.to)))
  const list=!ready?h('You’re offline')+small('Go online from Work to see new loads.')+workBtn('D11','Open Work','plain'):
   w.offlineDemo?div('emptyArt',art())+h('Couldn’t refresh jobs')+workBtn('retryJobs','Retry','action'):
   !shown.length?div('emptyArt',art())+h('No loads nearby')+small('Try another route or check again later.')+workRow('D12','route','View routes',''):
   shown.map(({job,i})=>div('panel stack',pair(h(workLabel(job)),tag('Open'))+small(bookingText(requestDetails(job).cargo)+' · '+pickupLabel(job.slot))+small(quoteHelp(job))+workBtn('load-'+i,'View load','action'))).join('')
  return workPage(id,'Find jobs',workPick('jobFilter','Route')+list+(preview&&!w.offlineDemo?workBtn('offline','Simulate connection error','plain'):''),'',jobTabs)
 }
 if(id==='D28'){
  const current=['booked','pickup','request','offer'].includes(s.step)?'Assigned':['moving','hold','delivery','due','paid','issue','cancel'].includes(s.step)?'Active':'Past'
  const tab=w.jobsTab||(s.step==='draft'?'Assigned':current)
  const menu=div('options',['Assigned','Active','Past'].map(t=>workBtn('jobs-'+t,t,t===tab?'on':'')).join(''))
  const past=(s.pastJobs||[]).map(item=>div('panel stack',h(workLabel(item))+pair(small(item.stage),item.paid?price(item.paid):small('No cash due')))).join('')
  const show=tab===current&&s.step!=='draft'&&s.step!=='review'
  const label=({booked:'Assigned',pickup:'At pickup',moving:'In transit',delivery:'At delivery',hold:'On hold',done:'Payment confirmed',closed:'Closed',request:'Requested',offer:'Offer sent',cancel:'Cancellation pending'})[s.step]||'Payment pending'
  return workPage(id,'Jobs',menu+(show?div('panel stack',pair(h('J017'),tag(label))+listingRoute(s)+small(bookingText(cargo)+' · '+pickupLabel(s.slot))+
   workBtn('openJob',s.step==='done'?'View receipt':'Open job','action')):'')+(tab==='Past'?past:'')+
   (!show&&!(tab==='Past'&&past)?div('emptyArt',art())+h('No jobs here')+workRow('D22','search','Find jobs',''):''),
   '',jobTabs)
 }
 if(w.declining&&['D23','D26','D27'].includes(id))return workPage(id,'Decline request?',summary+
  ['Not available','Load does not fit','Outside my route'].map((t,i)=>workChoice('reason-'+i,t,(w.declineIndex||0)===i)).join('')+
  workBtn('keepJob','Keep request','plain'),'Confirm decline')
 if(id==='D23'||id==='D26'){
  const direct=id==='D26'
  const fit=!s.review&&compatibleVehicles(s,s).includes(demoCarriers[primary].type)
  const note=fit?'Check the load and access before pickup.':'Ask the customer to confirm the load before quoting.'
  return workPage(id,direct?'New job request':'Load details',
   (direct?tag('Direct request','amber'):div('miniMap',workMap(s)))+summary+
   lines(['Largest box',bookingText(boxSize(s))],['Body',listingBody(s,primary)],['Access',bookingText(accessText(s))],['Payment','Sender · Cash'])+
   (direct?cashTotal('Requested price',amount):hint('shield',note))+decline,fit?direct?'Review response':'Make an offer':'Request clarification')
 }
 if(id==='D27')return workPage(id,'Respond to request',summary+priceRows+
  workRow('counter','doc','Suggest another price','')+decline,'Accept at ₹'+amount)
 if(id==='D24'){
  const field=(k,label)=>workField(k,label,edit[k],'maxlength="5" inputmode="numeric"')
  return workPage(id,offered?'Revise quote':'Your quote',summary+
   field('base','Vehicle (₹)')+div('workTimes',(s.loading===false?labeled('Loading','No help'):field('loading','Loading (₹)'))+
   (s.unloading===false?labeled('Unloading','No help'):field('unloading','Unloading (₹)')))+
   (s.slot?labeled('Arrival',pickupLabel(s.slot)):field('minutes','Arrival (minutes)'))+
   small('Valid for 10 minutes. No waiting charge included.')+
   '<div data-sum aria-live="polite">'+cashTotal('Total',listingTotal(edit)||0)+'</div>',offered?'Send revision':'Send quote')
 }
 if(id==='D25'){
  const available=quoteAvailable(quote)&&!(preview&&w.withdrawn)
  const message=preview&&w.withdrawn?'Quote withdrawn':quote?'Quote expired':'Offer unavailable'
  if(!available)return workPage(id,message,summary+small('This quote cannot be accepted.'),'Find jobs')
  if(w.withdrawing)return workPage(id,'Withdraw quote?',summary+cashTotal('Total',quote.amount)+workBtn('keepOffer','Keep quote','plain'),'Confirm withdrawal')
  return workPage(id,'Offer sent',tag('Awaiting customer','amber')+summary+quoteClock(quote)+quotePrices(quote)+cashTotal('Total',quote.amount)+
   small('Wait for customer confirmation before heading to pickup.')+
   workRow('revise','edit','Revise quote','')+workBtn('withdraw','Withdraw quote','plain'),preview?'Find other jobs':'Continue as Customer')
 }
}
function bindJob(form,owner,go,persist,eligible,fail){
 const id=form.dataset.workPage,w=workData(owner),preview=owner===previewDriver,s=jobState(owner,id)
 const {primary,total}=requestDetails(s)
 const ready=()=>preview?eligible()&&(!galleryDriver.revision||states.D11):primary!=='mini'||s.online&&eligibleForPickup(s)&&eligible()
 const quote=driverOffer(s)
 const edit=()=>w.quoteDraft??=startingTerms(s)
 function change(){
  const d=edit()
  for(const k of ['base','loading','unloading','minutes'])if(form.elements[k])d[k]=form.elements[k].value
  const amount=listingTotal(d)
  form.querySelector('[data-sum]').innerHTML=cashTotal('Total',Number.isInteger(amount)&&amount>=0?amount:'—')
  form.querySelector('[role=alert]').hidden=true
  persist()
 }
 if(id==='D24')form.oninput=change
 if(id==='D22'){
  const filter=form.elements.jobFilter
  const choices={all:'All routes'}
  for(const r of w.routes)choices['r'+r.id]=workLabel(r)
  filter.value=w.jobFilter&&w.jobFilter!=='all'?'r'+w.jobFilter:'all'
  bindPicker(filter,choices,()=>{w.jobFilter=filter.value.replace(/^r/,'');go('D22')})
 }
 function send(d){
  if(!preview&&matchExpired(s))return go('booking')
  if(!ready())return fail('Go online with valid documents before quoting.')
  const amount=listingTotal(d),now=Date.now()
  const revised=s.step==='offer'
  if(revised&&!preview&&!quoteAvailable(quote))return fail('Quote expired. Return to Jobs.')
  const next={...makeQuote(s,primary,now,amount,((preview?w.sampleQuote:quote)?.revision||0)+1),
   base:Number(d.base),loading:Number(d.loading),unloading:Number(d.unloading),minutes:Number(d.minutes),extra:0,
   previous:revised?(preview?w.sampleQuote:quote)?.amount:amount===total(primary)?undefined:total(primary),reason:'Driver quote'}
  if(revised&&!preview&&['base','loading','unloading','minutes'].every(k=>next[k]===(quote[k]??demoCarriers[primary].minutes)))return fail('Change the price or arrival before sending a revision.')
  if(preview){w.sampleQuote=next;w.withdrawn=false;w.revising=false}
  else{
   if(!revised&&!canMoveBooking(s,'offer'))return fail('This request has closed.')
   s.offers=(revised?s.offers:driverOffers(s,amount,now)).map(o=>o.id===primary?next:o)
   s.quotedAt=now;s.fee=amount;s.step='offer'
   s.log.unshift('Driver · '+demoCarriers[primary].name+(revised?' revised to ₹':' quoted ₹')+amount)
  }
  delete w.quoteDraft;go('D25')
 }
 function close(reason){
  if(!preview){
   if(!canMoveBooking(s,'closed'))return
   s.step='closed';s.log.unshift('Driver · '+reason);s.offers=[]
  }
  w.declining=false;w.withdrawing=false;delete w.quoteDraft;delete w.declineIndex
  go(preview?'D22':'booking')
 }
 function action(op){
  if(op==='back'){
   if(w.declining||w.withdrawing){w.declining=w.withdrawing=false;return go(id)}
   if(id==='D26')return go(backTarget(owner,id,'D11'))
   return go(({D22:'D11',D23:'D22',D24:s.step==='offer'?'D25':s.mode==='direct'?'D27':'D23',D25:'D28',D26:'D11',D27:'D26',D28:'D11'})[id])
  }
  if(op==='decline'||op==='keepJob'){w.declining=op==='decline';return go(id)}
  if(op.startsWith('reason-')){w.declineIndex=Number(op.slice(-1));return go(id)}
  if(op==='withdraw'||op==='keepOffer'){w.withdrawing=op==='withdraw';return go(id)}
  if(op==='offline'||op==='retryJobs'){w.offlineDemo=op==='offline';return go('D22')}
  if(op.startsWith('load-')){
   w.revising=false;w.jobIndex=Number(op.slice(-1));w.quoteMode='open';delete w.quoteDraft;return go('D23')
  }
  if(op==='counter'||op==='revise'){
   if(op==='counter')w.jobIndex=0
   w.revising=op==='revise'
   w.quoteMode=op==='counter'?'direct':s.mode
   w.quoteDraft=op==='revise'&&preview&&w.sampleQuote?{...w.sampleQuote}:startingTerms(s)
   return go('D24')
  }
  if(op.startsWith('jobs-')){w.jobsTab=op.slice(5);return go('D28')}
  if(op==='openJob')return go(preview?'D29':'booking')
  if(['D11','D12','D16','D38','S14'].includes(op))return go(op)
 }
 form.onclick=e=>{e.stopPropagation();const op=e.target.closest('[data-work]')?.dataset.work;if(op)action(op)}
 form.onsubmit=e=>{
  e.stopPropagation();e.preventDefault()
  if(w.declining)return close('Declined · '+['Not available','Load does not fit','Outside my route'][w.declineIndex||0])
  if(id==='D25'){
   if(w.withdrawing){
    w.withdrawing=false;w.withdrawn=true
    if(preview)return go('D25')
    const other=s.offers.filter(o=>o.id!==primary&&quoteAvailable(o)&&!s.declined?.includes(o.id))
    if(!other.length)return close('Withdrew quote')
    s.offers=other;s.log.unshift('Driver · Withdrew quote');return go('customerQuotes')
   }
   return go(preview?'D22':'customerQuotes')
  }
  if(id==='D23'||id==='D26'){
   if(s.review||!compatibleVehicles(s,s).includes(demoCarriers[primary].type))return fail('Load clarification requested. Wait for updated details.')
   if(id==='D26')return go('D27')
   w.quoteMode='open';return go('D24')
  }
  if(id==='D27')return send(startingTerms(s))
  if(id==='D24'){
   change()
   const d=edit()
   if(!['base','loading','unloading'].every(k=>/^\d{1,5}$/.test(d[k]))||Number(d.base)<1)return fail('Enter whole rupee amounts and a positive vehicle price.')
   if(!/^\d{1,3}$/.test(d.minutes)||Number(d.minutes)<1)return fail('Arrival must be 1 to 999 minutes.')
   return send(d)
  }
 }
}
