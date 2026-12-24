// One current listing for the demo truck. A saved draft never changes a published fare.
const listingPages=['D16','D17','D18','D19','D20','D21']
const draftLimit=s=>(s===previewDriver?galleryDriver:s).submittedTruck?.kg??Math.min(750,Number(s.driverDraft?.payload)||750)
function listingDraft(s,route){
 return {route:{...route},payload:draftLimit(s),base:450,loading:150,unloading:100}
}
function listingTotal(d){
 return Number(d.base)+Number(d.loading)+Number(d.unloading)
}
function listingPrices(d){
 return lines(['Transport',price(Number(d.base))],['Loading',price(Number(d.loading))],['Unloading',price(Number(d.unloading))])+cashTotal('Total',listingTotal(d))
}
function listingProblem(s,d){
 const r=d.route
 if(!s.work.routes.some(item=>item.id===r.id&&['from','to','day','start','end','repeat'].every(k=>item[k]===r[k])))return 'Route changed. Choose the route again.'
 const problem=workError(s,r)
 if(problem)return problem
 if(r.day+r.end*60000<=Date.now()&&!r.repeat)return 'This window has ended. Choose a later departure.'
 const application=s===previewDriver?galleryDriver:s
 if((s!==previewDriver||application.revision)&&!currentApproval(application,r.day+r.end*60000-1))return 'Your documents must cover this departure window.'
 for(const key of ['payload','base','loading','unloading']){
  const value=d[key]
  if(!/^\d{1,5}$/.test(String(value))||Number(value)<(key==='loading'||key==='unloading'?0:1))
   return key==='payload'?'Enter a positive whole number of kilograms.':'Enter whole rupee amounts and a positive vehicle price.'
 }
 if(Number(d.payload)>draftLimit(s))return 'Available payload cannot exceed '+draftLimit(s)+' kg.'
 return ''
}
function listedRouteMatches(s,now=Date.now()){
 const d=s.work?.listing
 if(!d||s.mode==='open'&&s.step==='offer')return true
 if(!s.published||d.closed||Number(s.weight)>d.payload||s.bodyType==='Open')return false
 const r=d.route,t=s.slot??now,day=pickupMidnight(t)
 return addressKey(s.from||'')===addressKey(r.from)&&addressKey(s.to||'')===addressKey(r.to)&&
  runsOn(r,day)&&t>=day+r.start*60000&&t<day+r.end*60000&&(!s.slot||t+2*pickupHour<=day+r.end*60000)
}
function listingView(id,s,empty){
 const w=workData(s),route=w.routes.find(r=>r.id===w.selected)||w.routes[0]
 const demo=listingDraft(s,route),live=w.listing||demo,d=w.draft||demo
 const status=live.closed?'Closed':s.published?'Published':w.listing?'Paused':s===previewDriver&&galleryEligible()?'Published':'Draft'
 const summary=r=>div('panel stack',ribbon(bookingText(r.from),bookingText(r.to))+small(workDayLabel(r)))
 const truck=carInfo('Mini truck','DEMO 17 · Covered')
 const terms=x=>summary(x.route)+pair('Payload',tag(Number(x.payload)+' kg'))+listingPrices(x)
 if(id==='D16'){
  const tab=w.listTab||'Published'
  const bar=div('options', ['Published','Drafts','Closed'].map(t=>workBtn('tab-'+t,t,t===tab?'on':'')).join(''))
  const card=(x,action,label)=>workRow(action,'truck',workLabel(x.route),label+' · ₹'+listingTotal(x)+' · '+workDayLabel(x.route))
  const listing=tab==='Published'?(empty||live.closed||(!w.listing&&s!==previewDriver)?'':card(live,'showListing',status)):
   tab==='Drafts'?(w.draft?card(d,'resumeListing','Draft'):''):(w.archive||[]).map((x,i)=>card(x,'archive-'+i,'Closed')).join('')
  return workPage(id,'Listings',bar+(listing||div('emptyArt',art())+h(tab==='Drafts'?'No drafts':tab==='Closed'?'No closed listings':'No listings yet')+small('Choose a route to offer your truck.'))+
   workRow('myRoutes','route','My routes',w.routes.length+' saved routes'),'Create listing',tabs(true,'Listings',workBtn))
 }
 if(id==='D17')return workPage(id,'New listing',h('Choose route')+w.routes.map(r=>
  workChoice('choose-'+r.id,split(workLabel(r),workDayLabel(r)),d.route.id===r.id)).join('')+
  workRow('addRoute','add','Add route','')+h('Vehicle')+truck+small('One listing at a time for DEMO 17.'),'Set listing terms')
 if(id==='D18'){
  const money=(key,label)=>workField(key,label,d[key],'inputmode="numeric" maxlength="5"')
  return workPage(id,'Listing terms',workRow('chooseRoute','route',workLabel(d.route),workDayLabel(d.route))+
   money('payload','Available payload (kg)')+money('base','Vehicle price (₹)')+
   money('loading','Loading · 1 helper (₹)')+money('unloading','Unloading · 1 helper (₹)')+
   '<div aria-live="polite" data-sum>'+cashTotal('Total',listingTotal(d)||0)+'</div>','Review listing')
 }
 if(id==='D19')return workPage(id,'Publish listing',truck+terms(d)+small('Requests need your approval. Publishing replaces your current listing.')+workBtn('editTerms','Edit terms','plain'),'Publish listing')
 if(id==='D20'){
  const archived=w.archive?.[w.archiveIndex]
  const item=archived||live
  const pending=s===previewDriver||s.step==='request'&&s.mode==='direct'&&s.carrier==='mini'
  return workPage(id,'Your listing',tag(archived?'Closed':status)+truck+terms(item)+
   (!archived&&!live.closed?(pending?workRow('manage','gear','Manage listing',''):'')+h('Requests')+
    (pending?workRow('request','box',s===previewDriver?job:bookingText(requestDetails(s).cargo),'Review request'):small('No pending requests.')):''),
   archived||live.closed?'Back to listings':pending?'Review request':'Manage listing')
 }
 const resume=status==='Paused'
 return workPage(id,'Manage listing',summary(live.route)+workRow('editTerms','edit','Edit terms','')+
  workChoice('pause',resume?'Accept new requests':'Pause new requests',!w.closeChoice)+workChoice('close','Close listing',!!w.closeChoice)+
  small('Confirmed bookings will continue.'),w.closeChoice?'Confirm close':resume?'Resume listing':'Pause listing')
}
function bindListing(form,s,go,persist,eligible,fail){
 const id=form.dataset.workPage,w=workData(s)
 const current=()=>w.routes.find(r=>r.id===w.selected)||w.routes[0]
 const draft=()=>w.draft??=listingDraft(s,current())
 const live=()=>w.listing??=listingDraft(s,current())
 const list=()=>{w.listTab='Published';delete w.archiveIndex;go('D16')}
 const manage=()=>{w.closeChoice=false;go('D21')}
 const openRequest=()=>go(s===previewDriver?'D26':'booking')
 const terms=()=>{
  if(id!=='D18')return
  const d=draft()
  for(const key of ['payload','base','loading','unloading'])d[key]=form.elements[key].value
  const total=listingTotal(d)
  form.querySelector('[data-sum]').innerHTML=cashTotal('Total',Number.isSafeInteger(total)&&total>=0?total:'—')
  form.querySelector('[role=alert]').hidden=true
  persist()
 }
 if(id==='D18')form.oninput=terms
 function control(op){
  if(['D11','D28','D38','S14'].includes(op))return go(op)
  if(op==='back')return id==='D20'?list():go(({D16:'D11',D17:'D16',D18:'D17',D19:'D18',D21:'D20'})[id])
  if(op.startsWith('tab-')){w.listTab=op.slice(4);return go('D16')}
  if(op.startsWith('archive-')){w.archiveIndex=Number(op.slice(8));return go('D20')}
  if(op==='showListing'){delete w.archiveIndex;return go('D20')}
  if(op==='resumeListing')return go('D18')
  if(op==='myRoutes')return go('D12')
  if(op.startsWith('choose-')){
   const r=w.routes.find(route=>route.id===Number(op.slice(7)))
   w.selected=r.id;draft().route={...r};return go('D17')
  }
  if(op==='chooseRoute')return go('D17')
  if(op==='addRoute'){
   w.edit={from:'',to:'',day:pickupMidnight(Date.now())+pickupDay,start:600,end:720}
   w.returnToListing=true;return go('D13')
  }
  if(op==='manage')return manage()
  if(op==='editTerms'){
   if(id==='D21')w.draft={...live(),route:{...live().route}}
   return go('D18')
  }
  if(op==='pause'||op==='close'){w.closeChoice=op==='close';return go('D21')}
  if(op==='request')return openRequest()
 }
 function publish(d){
  const problem=listingProblem(s,d)
  if(problem)return fail(problem)
  if(!eligible())return fail('Driver approval is required.')
  if(w.listing&&!w.listing.closed)archive()
  w.listing={...d,route:{...d.route},payload:Number(d.payload),base:Number(d.base),loading:Number(d.loading),unloading:Number(d.unloading),revision:(w.listing?.revision||0)+1}
  s.published=true;delete w.draft;delete w.archiveIndex;go('D20')
 }
 function archive(){
  w.archive=[{...live(),closed:true},...(w.archive||[])]
 }
 form.onclick=e=>{e.stopPropagation();const op=e.target.closest('[data-work]')?.dataset.work;if(op)control(op)}
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  if(id==='D16'){draft();return go('D17')}
  if(id==='D17'){draft();return go('D18')}
  if(id==='D18'){
   terms()
   const error=listingProblem(s,draft())
   if(error)return fail(error)
   return go('D19')
  }
  if(id==='D19')return publish(draft())
  if(id==='D20'){
   if(w.archive?.[w.archiveIndex]||w.listing?.closed)return list()
   if(s===previewDriver||s.step==='request'&&s.mode==='direct'&&s.carrier==='mini')return openRequest()
   return manage()
  }
  if(w.closeChoice){archive();w.listing.closed=true;s.published=false;return go('D20')}
  if(!s.published&&w.listing){
   const problem=listingProblem(s,w.listing)
   if(problem)return fail(problem)
   if(!eligible())return fail('Driver approval is required.')
   s.published=true
  }else{live();s.published=false}
  go('D20')
 }
}
