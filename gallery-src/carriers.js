// C08 shares the sample vehicle limits and prices with the guided request.
const galleryResults={}
const defaultFilters={query:'',type:'',covered:false,helper:false,departure:0,limit:0}
// Fixed sample positions stay put as filters hide other listings.
const carrierPins={mini:[16,12],pickup:[74,12],auto:[45,10],zahid:[13,36],saba:[38,33],
 bilal:[61,34],hina:[18,60],javed:[12,85],danish:[35,82],farah:[58,86]}
// Only DEMO 17 belongs to the editable driver. Other trucks keep their own limits.
function searchApplication(s){
 if(s.galleryTruck)return galleryDriver.revision?galleryDriver:reviewList(previewDriver)[0]
 return s.guided||s.revision?s:null
}
function carrierTruck(s,id){
 const type=vehicleTypes[demoCarriers[id].type]
 if(id!=='mini')return type
 const r=searchApplication(s)
 const truck=r?.submittedTruck||(r?truckMeasurements(r.driverDraft):null)||type
 const capacity=(s.requestListing||s.work?.listing)?.payload
 const policy=bookingTerms(s).vehicle
 return {kg:Math.min(truck.kg,capacity??truck.kg,+policy.payload),bed:[Math.min(truck.bed[0],+policy.lengthCm),Math.min(truck.bed[1],+policy.widthCm),truck.bed[2]]}
}
function truckAvailable(s){
 const r=searchApplication(s)
 if(!r)return true
 if(s.galleryTruck&&office.drivers[0].status==='Restricted')return false
 return eligibleForPickup({...r,slot:s.slot})&&!!(r.online||s.published||s.requestListing)
}
function matchingListings(s){
 const types=compatibleVehicles(s,s)
 return Object.keys(demoCarriers).filter(id=>{
  const v=demoCarriers[id]
  if(id==='mini'){
   const policy=bookingTerms(s).vehicle
   if(!truckAvailable(s)||policy.archive||searchApplication(s)&&policy.body!=='covered'||s.bodyType&&s.bodyType.toLowerCase()!==policy.body&&searchApplication(s))return false
   if(vehicleFit(s,v.type,s.stackable,carrierTruck(s,id)).error)return false
   if(s.work?.listing&&!s.requestListing&&!listedRouteMatches(s))return false
  }
  return types.includes(v.type)&&(!s.bodyType||!v.body||s.bodyType===v.body)
 })
}
function gallerySearch(){
 return {...galleryLoad,...galleryVehicle,galleryTruck:true,work:previewDriver.work,published:previewDriver.published,from:galleryPickup.point?.name||'Mill Lane',
  to:galleryDelivery.to,slot:galleryTiming.slot}
}
function carrierResults(s,view,empty=false){
 const {total,loading,unloading,cargo}=requestDetails(s)
 const words=(view.query||'').toLowerCase().split(/\s+/)
 const eligible=empty||s.review?[]:matchingListings(s).filter(id=>{
  const v=demoCarriers[id]
  const text=[v.name,v.vehicle,id==='mini'?bookingTerms(s).vehicle.vehicle:'',listingBody(s,id),truckSummary(carrierTruck(s,id))].join(' ').toLowerCase()
  return words.every(word=>text.includes(word))&&(!view.type||view.type===v.type)&&
   (!view.limit||total(id)<=view.limit)&&(!view.covered||listingBody(s,id)==='Covered')&&
   (!view.helper||v.extraHelper)&&(!view.departure||v.departIn<=view.departure)
 })
 eligible.sort((a,b)=>(s.slot?0:demoCarriers[a].minutes-demoCarriers[b].minutes)||total(a)-total(b))
 const selected=eligible.includes(view.selected)?view.selected:eligible[0]
 const help=loading?(unloading?'1 helper at each end':'Loading help'):(unloading?'Unloading help':'No helpers')
 return {eligible,selected,help,total,cargo}
}
function carrierScreen(){
 return app(div('head flex','<button class="backBtn" aria-label="Back">'+icon('back')+'</button>')+
  div('scroller pad stack',title('Choose a carrier')+
   div('panel compact',row('route','','')+row('box','','')+row('time','',''))+
   pair(div('options','<button data-view="list">List</button><button data-view="map">Map</button>'),
    '<button class="filters">'+icon('filter')+'<span>Filters</span></button>')+
   '<small class="matchCount" role="status"></small>'+div('resultMap',map('carriers')+div('markers','')+
    '<div class="mapInfo" role="region" aria-label="Selected carrier" hidden></div>')+
   div('carrierRows stack','')+small('Estimates include selected helpers. Drivers confirm fit.')+
   '<button class="plain postLoad">'+icon('add')+'Post a load</button>')+
  div('foot','<button class="action">View details</button>'),'carrierScreen')
}
function bindCarriers(root,s,view,{back,details,post,filters,reset,changed},empty=false){
 const get=selector=>root.querySelector(selector)
 const {eligible,selected,help,total,cargo}=carrierResults(s,view,empty)
 const [route,load,when]=root.querySelectorAll('.panel .label')
 route.textContent=s.from+' → '+s.to
 load.textContent=s.review?'Load needs review':cargo
 when.parentNode.hidden=!s.slot
 when.textContent=pickupLabel(s.slot)
 const hasFilters=Object.keys(defaultFilters).filter(key=>view[key]).length
 get('.filters span').textContent=hasFilters?'Filters · '+hasFilters:'Filters'
 const rows=get('.carrierRows'),markers=get('.markers'),action=get('.foot .action')
 const resultMap=get('.resultMap'),info=get('.mapInfo')
 const scene=resultMap.querySelector('svg.map')
 scene.setAttribute('viewBox','-68 0 390 390')
 scene.setAttribute('preserveAspectRatio','xMidYMid meet')
 get('.matchCount').textContent=eligible.length+(eligible.length===1?' carrier':' carriers')
 markers.innerHTML=eligible.map(id=>{
  const [x,y]=carrierPins[id],v=demoCarriers[id]
  const label=v.name+' · '+v.vehicle+' · ₹'+total(id)
  return '<button class="pin" style="left:'+x+'%;top:'+y+'%" data-carrier="'+id+'" aria-label="'+label+'" aria-expanded="false">'+
   vehicleArt(v.type)+'<span>'+v.name+'</span><b>₹'+total(id)+'</b></button>'
 }).join('')
 function carrierInfo(id){
  const v=demoCarriers[id],fit=vehicleFit(s,v.type,s.stackable,carrierTruck(s,id))
  const eta=s.slot?'Scheduled':v.minutes+' min'
  const note=fit.review?'Check fit':listingBody(s,id)
  const extras=small(truckSummary(carrierTruck(s,id)))+(view.helper?small('Extra helper available'):'')+
   (view.departure?small('Departs in '+v.departIn+' min'+(s.slot?' from window start':'')):'')
  return {v,eta,note,extras}
 }
 rows.innerHTML=eligible.map(id=>{
  const {v,eta,note,extras}=carrierInfo(id)
  const header=div('offerHeader flex',vehicleArt(v.type)+div('grow',h(id==='mini'?bookingText(bookingTerms(s).vehicle.vehicle):v.vehicle)+small(v.name+' · '+note))+
   '<span class="radio" aria-hidden="true"></span>')
  const service=div('serviceInfo',small(icon('time')+eta)+small(icon('box')+help))
  return '<button class="offer" data-skeleton="summary" data-carrier="'+id+'">'+header+
   div('offerSummary',service+price(total(id)))+(extras?div('offerExtras',extras):'')+'</button>'
 }).join('')
 action.textContent=eligible.length?'View details':'Post a load'
 if(!eligible.length){
  rows.innerHTML=div('emptyArt',art()+icon('search'))+h('No matching carriers')+small(hasFilters?'Try fewer filters or post your load for quotes.':'Try another pickup time or post your load for quotes.')+
   (hasFilters||empty?'<button class="plain clearResults">Clear filters</button>':'')
 }
 function closeInfo(restore=false){
  const pin=markers.querySelector('[aria-expanded=true]')
  if(pin)pin.setAttribute('aria-expanded','false')
  info.hidden=true
  info.replaceChildren()
  if(restore)pin?.focus({preventScroll:true})
 }
 function openInfo(pin){
  const id=pin.dataset.carrier,{v,eta,note,extras}=carrierInfo(id)
  const above=carrierPins[id][1]>50
  info.classList.toggle('above',above)
  info.innerHTML=div('flex',div('grow',h(v.vehicle+' · '+v.name)+small(note))+
   price(total(id))+'<button type="button" class="plain closeInfo" aria-label="Close carrier information">'+icon('close')+'</button>')+
   div('mapService flex',small(icon('time')+eta)+small(icon('box')+help))+extras+
   '<button type="button" class="action mapDetails">View details</button>'
  info.hidden=false
  pin.setAttribute('aria-expanded','true')
  info.querySelector('.closeInfo').focus({preventScroll:true})
 }
 function sync(){
  const showMap=!!view.map&&eligible.length>0
  resultMap.hidden=!showMap
  rows.hidden=get('.matchCount').hidden=get('.foot').hidden=showMap
  get('.carrierRows + small').hidden=get('.postLoad').hidden=showMap||!eligible.length
  root.classList.toggle('mapResults',showMap)
  for(const b of root.querySelectorAll('[data-view]')){
   b.disabled=!eligible.length&&b.dataset.view==='map'
   b.setAttribute('aria-pressed',String(b.dataset.view===(showMap?'map':'list')))
  }
  for(const b of root.querySelectorAll('[data-carrier]')){
   const active=b.dataset.carrier===view.selected
   b.setAttribute('aria-pressed',String(active))
   if(b.classList.contains('offer')){
    b.classList.toggle('selected',active)
    b.classList.toggle('choice',!active)
   }
  }
 }
 if(selected)view.selected=selected
 sync()
 resultMap.onkeydown=e=>{
  if(e.key==='Escape'&&!info.hidden){e.preventDefault();e.stopPropagation();closeInfo(true)}
 }
 root.onclick=e=>{
  e.stopPropagation()
  const b=e.target.closest('button')
  if(b?.matches('.mapDetails'))return details(view.selected)
  if(b?.matches('.closeInfo'))return closeInfo(true)
  if(info.contains(e.target))return
  const expanded=b?.getAttribute('aria-expanded')==='true'
  closeInfo()
  if(!b)return
  if(b.matches('.backBtn'))return back()
  if(b.matches('.filters'))return filters()
  if(b.matches('.clearResults'))return reset()
  if(b.matches('.postLoad')||b===action&&!eligible.length)return post()
  if(b===action)return details(view.selected)
  if(b.dataset.view)view.map=b.dataset.view==='map'
  if(b.dataset.carrier)view.selected=b.dataset.carrier
  sync()
  if(b.matches('.pin')&&!expanded)openInfo(b)
  changed()
 }
}

// Only narrow the set that already fits the booking.
function carrierFilters(s,view){
 const group=(key,heading,items)=>'<fieldset><legend>'+heading+'</legend>'+div('filterChoices',items.map(([value,label])=>
  '<label><input type="radio" name="'+key+'" value="'+value+'"'+(value===defaultFilters[key]?' checked':'')+'>'+label+'</label>').join(''))+'</fieldset>'
 const tick=(key,label)=>'<label class="flex handlingCheck"><input type="checkbox" name="'+key+'">'+label+'</label>'
 const availableTypes=new Set(matchingListings(s).map(id=>demoCarriers[id].type))
 const types=compatibleVehicles(s,s).filter(id=>availableTypes.has(id)).map(id=>[id,vehicleTypes[id].name])
 const body='<label class="field carrierSearch">'+icon('search')+
  '<input type="search" aria-label="Search carriers" name="query" maxlength="60" placeholder="Driver, vehicle or capacity" autocomplete="off"></label>'+
  group('type','Vehicle',[['','Any'],...types])+
  div('requirements',tick('covered','Covered body')+tick('helper','Extra helper available'))+
  group('departure',s.slot?'Depart within window':'Depart within',[[0,'Any time'],...[5,10,15,30,60].map(n=>[n,n+' min'])])+
  (s.slot?small('Measured from the start of your pickup window.'):'')+
  '<label class="maxPrice">Maximum total (₹)<input class="field" type="number" inputmode="numeric" name="limit" min="1" step="1" placeholder="Any price"></label>'
 const panel='<form class="sheet filterSheet" role="dialog" aria-modal="true" aria-label="Filters">'+
  pair(title('Filters'),'<button type="button" class="plain closeFilters" aria-label="Close filters">'+icon('close')+'</button>')+
  div('scroller stack',body)+
  div('filterActions flex','<button type="button" class="plain clearResults">Clear</button><button class="action" type="submit">Show results</button>')+'</form>'
 return app('<div inert aria-hidden="true" class="filterPreview">'+carrierScreen()+'</div>'+div('pickerShade',panel),'carrierFilters')
}
function bindCarrierFilters(root,s,view,back,apply,empty=false){
 const form=root.querySelector('form'),f=form.elements
 bindCarriers(root.querySelector('.carrierScreen'),s,{...view},{},empty)
 const show=values=>{
  const filters={...defaultFilters,...values}
  f.query.value=filters.query
  const types=[...form.querySelectorAll('[name=type]')]
  const selected=types.find(input=>input.value===filters.type)||types[0]
  selected.checked=true
  f.departure.value=String(filters.departure)
  f.covered.checked=filters.covered
  f.helper.checked=filters.helper
  f.limit.value=filters.limit||''
 }
 show(view)
 root.onclick=e=>{
  e.stopPropagation()
  if(e.target.closest('.closeFilters')||e.target.matches('.pickerShade'))return back()
  if(e.target.closest('.clearResults')){
   show(defaultFilters)
   if(window.matchMedia?.('(prefers-reduced-motion:no-preference)').matches)form.querySelector('.scroller').animate([{opacity:.35},{opacity:1}],340)
  }
 }
 root.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();back()}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  apply({query:f.query.value.trim(),type:f.type.value,covered:f.covered.checked,helper:f.helper.checked,departure:Number(f.departure.value),limit:Number(f.limit.value)})
 }
 if(root.closest('#stage,.journey'))form.querySelector('.closeFilters').focus({preventScroll:true})
}
let galleryRequestId=null
let closedListingId=null
function galleryListing(){
 return carrierResults(gallerySearch(),galleryResults,states.C08).selected
}
function syncListing(){
 states.C10=!!closedListingId&&closedListingId===galleryListing()
 const frame=$('#frame-C10')
 if(frame)frame.outerHTML=card('C10')
}
const bookingText=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function listingRoute(s){
 return ribbon(bookingText(s.from),bookingText(s.to))
}
let postEdit=null
function galleryPost(){
 return {...gallerySearch(),loadDraft:states.C11||states.C05}
}
function carrierDetail(s,id,closed,button=jump){
 const v=demoCarriers[id],{total,cargo}=requestDetails(s),{base,loading,unloading}=v?carrierRates(s,id):{}
 const available=v&&!closed&&matchingListings(s).includes(id)
 const head=div('head flex',button('C08',icon('back'),'backBtn','Back'))
 const routeMap=s.from==='Mill Lane'&&s.to==='Lake Road'?div('miniMap',map('route')):''
 const summary=v?div('listingDriver',vehicleArt(v.type)+split(v.name,listingBody(s,id)+' · '+truckSummary(carrierTruck(s,id)))+tag('Verified')):''
 const details=available?
  div('panel stack',routeMap+listingRoute(s)+rule+split(s.slot?pickupLabel(s.slot):v.minutes+' min to pickup',cargo))+
  lines(['Transport',price(base)],[loading?'Loading · 1 helper':'Loading',loading?price(loading):'No helper'],[unloading?'Unloading · 1 helper':'Unloading',unloading?price(unloading):'No helper'])+
  cashTotal('Estimated total',total(id))+small('The driver must confirm the request. No payment now.'):
  small(v?'This listing is closed. Return to your search to choose another carrier.':'Try another vehicle or change your filters.')
 return app(head+div('scroller pad stack task listingDetail',title(available?v.vehicle:v?'Listing closed':'No matching carriers')+summary+details)+
  div('foot',button(available?'C12':'C08',available?'Request booking':'Back to results','action')),'listingPage')
}
let sentReview=null
function galleryReview(){
 return {...(galleryRequestId?gallerySearch():galleryPost()),delivery:{...galleryDelivery},pickupPoint:galleryPickup.point,carrier:galleryRequestId}
}
function sameReview(s){
 // Saving an editor can fill in default values without changing the request.
 const terms=draft=>JSON.stringify([
  draft.carrier,draft.from,draft.pickupPoint?.note||'',draft.to,
  draft.delivery.landmark||'',draft.delivery.other?draft.delivery.name:'',draft.delivery.other?draft.delivery.phone:'',
  loadValues(draft),handlingValues({...draft,
   vehicleType:draft.vehicleType||(draft.carrier?demoCarriers[draft.carrier].type:'any'),
   bodyType:draft.carrier?listingBody(draft,draft.carrier):draft.bodyType}),draft.slot
 ])
 return sentReview&&terms(sentReview)===terms(s)
}
let waitingSince=Date.now(),cancelFromWait=false
function elapsedRequest(start){
 const seconds=Math.max(0,Math.floor((Date.now()-start)/1000))
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
setInterval(()=>{
 if(document.hidden)return
 if(active==='C13'&&sentReview&&!states.C13&&Date.now()-waitingSince>=Number(bookingTerms(sentReview).rules.timeout)*60000)toggle('C13')
 updateQuoteClocks()
 document.querySelectorAll('[data-wait-start]').forEach(clock=>{
  if(clock.getClientRects().length)clock.textContent=elapsedRequest(Number(clock.dataset.waitStart))
 })
},1000)
function waitingDestination(){
 if(states.C13)return 'C12'
 const draft=sentReview||galleryReview()
 return draft.carrier?(states.C16?'C15':'C16'):'C14'
}
function waitingSummary(s){
 const {cargo,time}=requestDetails(s)
 return div('panel stack',listingRoute(s)+rule+split(bookingText(cargo),time))
}
// Keep the selected driver and helper fees on the existing response previews.
function waitingReview(s,expired){
 const driver=demoCarriers[s.carrier]
 const heading=expired?'Request expired':driver?'Waiting for the driver':'Waiting for offers'
 const timer='<span data-wait-start="'+waitingSince+'">'+elapsedRequest(waitingSince)+'</span>'
 const status=expired?small('No response in time. Review the details or try again.'):
  div('waitTime',icon('time')+'Time elapsed '+timer+small('Match window · '+bookingTerms(s).rules.timeout+' min'))
 const details=driver?pair(split(driver.name,driver.vehicle),price(requestDetails(s).total(s.carrier))):''
 const actions=expired?
  jump('C12','Edit request','action reviseRequest')+jump('C13','Try again','action'):
  jump('C30','Cancel request','action cancelRequest')+jump(waitingDestination(),'View offers','action')
 return app(div('head flex',jump('C12',icon('back'),'backBtn','Back'))+
  div('scroller pad stack task waitSummary',title(heading)+(expired?art():div('searchPulse',art()))+status+waitingSummary(s)+details+
   small('No booking or payment yet.'))+div('foot stack',actions),'waitingPage')
}
function refreshCarrierCard(id){
 const device=$('#frame-'+id+' .device')
 if(!device)return
 device.innerHTML=render(id,states[id])
 connectCarrierGallery(device)
}
function connectCarrierGallery(scope){
 const results=scope.querySelector('.carrierScreen:not(.filterPreview > *)'),filters=scope.querySelector('.carrierFilters')
 const apply=values=>{
  Object.assign(galleryResults,values)
  states.C08=false
  $('#frame-C08 .variant')?.setAttribute('aria-pressed','false')
  refreshCarrierCard('C08')
  refreshCarrierCard('C09')
  syncListing()
  inspect('C08')
 }
 if(filters)bindCarrierFilters(filters,gallerySearch(),galleryResults,()=>inspect('C08'),apply,states.C08)
 if(results)bindCarriers(results,gallerySearch(),galleryResults,{
  back:()=>inspect('C07'),details:()=>{refreshCarrierCard('C10');inspect('C10')},
  filters:()=>{refreshCarrierCard('C09');inspect('C09')},
  post:()=>{refreshCarrierCard('C11');inspect('C11')},
  reset:()=>apply(defaultFilters),changed:syncListing
 },states.C08)
}
