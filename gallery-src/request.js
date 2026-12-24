// A listing identifies a driver, not a vehicle class. The original three IDs
// also identify the sample drivers who respond to open quote requests.
function listing(name,type,plate,minutes,departIn,extraHelper,base,body=null){
 return {name,type,vehicle:vehicleTypes[type].name,plate:'DEMO '+plate,minutes,departIn,extraHelper,base,body}
}
const demoCarriers = {
 mini:listing('Imran','mini',17,8,5,true,450),
 pickup:listing('Adil','pickup',24,18,15,false,670),
 auto:listing('Rafi','auto',31,12,10,true,350),
 zahid:listing('Zahid','pickup',42,14,10,true,550,'Open'),
 saba:listing('Saba','mini',53,21,15,false,600,'Covered'),
 bilal:listing('Bilal','auto',64,25,20,false,400,'Open'),
 hina:listing('Hina','pickup',75,32,25,true,850,'Covered'),
 javed:listing('Javed','mini',86,38,30,true,1000,'Open'),
 danish:listing('Danish','pickup',97,50,45,false,1300,'Open'),
 farah:listing('Farah','mini',98,65,60,true,1750,'Covered')
}
const listingBody=(s,id)=>id==='mini'&&(s.work?.listing||searchApplication(s))?'Covered':demoCarriers[id].body||s.bodyType||'Covered'
function carrierRates(s,id){
 const d=id==='mini'?(s.requestListing||s.work?.listing):null
 return {base:d?.base??demoCarriers[id].base,loading:s.loading===false?0:d?.loading??150,unloading:s.unloading===false?0:d?.unloading??100}
}
function requestDetails(s){
 const matches=compatibleVehicles(s,s).filter(id=>s.vehicleType||id!=='auto')
 const primary=s.carrier||matches[0]||'mini'
 const carrier=demoCarriers[primary]
 const {loading,unloading}=carrierRates(s,primary)
 const total=id=>{
  const rate=carrierRates(s,id)
  return rate.base+rate.loading+rate.unloading
 }
 const quantity=s.quantity??6
 const cargo=quantity+(Number(quantity)===1?' box':' boxes')+' · '+s.weight+' kg'
 const time=pickupLabel(s.slot)
 return {carrier,primary,matches,loading,unloading,total,cargo,time}
}

function postMissing(s){
 const load=loadValues(s)
 return {
  C02:!s.from||s.from.trim().length<3,
  C04:!s.to||s.to.trim().length<3||addressKey(s.from||'')===addressKey(s.to),
  C05:!!(s.review||s.loadDraft)||!Object.values(load).every(n=>Number.isFinite(+n)&&+n>0)||
   !Number.isSafeInteger(+load.quantity)||load.weight>750,
  C06:!!s.vehicleDraft||!compatibleVehicles(s,s).length,
  C07:!validPickup(s.slot)
 }
}
function postDestination(s,missing=postMissing(s)){
 return Object.keys(missing).find(key=>missing[key])||'C12'
}
function postLoad(s,go=jump){
 const missing=postMissing(s),to=postDestination(s,missing)
 const row=(id,i,label,note)=>tool(i,label,missing[id]?'Add details':note,id,go)
 const help=carrierResults(s,{}).help
 const vehicle=vehicleTypes[s.vehicleType]?.name||'Help me choose'
 const items=row('C02','pin','Pickup',bookingText(s.from))+
  row('C04','route','Drop-off',bookingText(s.to))+
  row('C05','box','Load details',bookingText(requestDetails(s).cargo+' · '+boxSize(s)))+
  row('C06','truck','Vehicle and help',vehicle+' · '+(s.bodyType||'Covered')+' · '+help)+
  row('C07','time','Pickup time',pickupLabel(s.slot))
 return app(div('head flex',go('C01',icon('back'),'backBtn','Back'))+
  div('scroller pad stack task postSummary',title('Post a load')+
   div('postIntro',art()+split('Get quotes from drivers','Compare prices before choosing a driver.'))+
   div('tools',items)+go('C08','Choose a carrier instead','plain'))+
  div('foot',go(to,to==='C12'?'Review request':'Add details','action')),'postPage')
}
function reviewDestination(s,id){
 const next=postDestination(s)
 if(next!=='C12')return next
 return id&&!matchingListings(s).includes(id)?'C08':'C13'
}
function reviewRequest(s,id,go=jump,sent=false){
 const driver=demoCarriers[id],{total,cargo,loading,unloading,time}=requestDetails(s)
 const next=reviewDestination(s,id)
 const missing=postMissing(s)
 const row=(key,mark,label,value)=>go(key,icon(mark)+split(label,missing[key]?'Add details':bookingText(value))+icon('edit'),'tool')
 const delivery=s.delivery||{}
 const receiver=delivery.other?delivery.name+' · ending in '+String(delivery.phone).slice(-3):'I’ll receive it'
 const vehicle=driver?.vehicle||vehicleTypes[s.vehicleType]?.name||'Help me choose'
 const body=id&&next!=='C08'?listingBody(s,id):s.bodyType||'Covered'
 const help=loading?(unloading?'1 helper at each end':'Loading only'):unloading?'Unloading only':'No helpers'
 const rows=row('C02','pin','Pickup',[s.from,s.pickupPoint?.note].filter(Boolean).join(' · '))+
  row('C04','route','Drop-off',[s.to,delivery.landmark,receiver].filter(Boolean).join(' · '))+
  row('C05','box','Load details',cargo+' · '+boxSize(s))+
  row('C06','truck','Vehicle and help',[vehicle,body,help,accessText(s),s.stackable?'Can stack':'Do not stack',s.accessNote].filter(Boolean).join(' · '))+
  row('C07','time','Pickup time',time)
 const source=driver?div('listingDriver',vehicleArt(driver.type)+split(driver.name,driver.vehicle)+tag('Selected carrier')):
  pair(tag('Open request'),small('No driver selected'))
 const issue=next==='C08'?'This vehicle no longer fits your request. Choose another carrier.':
  next!=='C13'?'Complete the missing details before sending.':''
 const estimate=issue?div('notice',issue):driver?cashTotal('Estimated total',total(id)):small('Compare driver quotes before choosing a carrier.')
 const action=issue?(next==='C08'?'Choose a carrier':'Add details'):sent?'View request':driver?'Send request to '+driver.name:'Request quotes'
 return app(div('head flex',go(driver?'C10':'C11',icon('back'),'backBtn','Back'))+
  div('scroller pad stack task reviewSummary',title('Review request')+source+div('tools',rows)+estimate)+
  div('foot stack',div('reviewPayment',icon('shield')+'No payment yet')+go(next,action,'action')),'reviewPage')
}
function customerRequest({root,s,screen,btn,visit,save,clean}){
 const {carrier,matches,loading,unloading,total,cargo,time}=requestDetails(s)
 const open=s.mode==='open'
 const form=open?'post':'route'
 const stops=ribbon(clean(s.from),clean(s.to))
 const help=(loading?'Loading':'')+(loading&&unloading?' and ':'')+(unloading?'unloading':'')||'No helpers'
 const preference=vehicleTypes[s.vehicleType]?.name||'Help me choose'
 const bodyType=!open&&s.carrier?listingBody(s,s.carrier):s.bodyType||'Covered'
 const summary=div('panel stack',stops+rule+split(clean(cargo),'Largest box · '+clean(boxSize(s)))+
  small(clean(time)+' · '+help)+split(preference+' · '+bodyType,clean(accessText(s))+' · '+(s.stackable?'Can stack':'Do not stack'))+
  (s.accessNote?small(clean(s.accessNote)):''))
 const input=(key,label,value,attrs='')=>'<label>'+label+'<input id="demo-'+key+'" data-draft="'+key+'" value="'+clean(value)+'" '+attrs+'></label>'
 const helper=(key,label,fee)=>'<label class="helper"><input type="checkbox" data-draft="'+key+'" '+(fee?'checked':'')+'>'+label+'</label>'
 const error=(key,msg)=>{
  const field=root.querySelector('#demo-'+key)
  const alert=root.querySelector('[role=alert]')
  root.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid')
  field.setAttribute('aria-invalid','true')
  field.after(alert)
  alert.textContent=msg
  field.focus()
  field.closest('label').scrollIntoView({block:'nearest'})
 }
 const header=(backTo)=>div('head pair',btn(icon('back')+'Back',()=>visit(backTo),'return')+logo)
 const page=(heading,body,actions,backTo='home')=>app(header(backTo)+content(title(heading)+body+'<div role="alert"></div>')+div('foot stack',actions),'requestPage')
 const openInstead=btn('Post this load for quotes',()=>save({mode:'open',carrier:null},'post'),'plain')
 const editLoad=()=>save({loadReturn:form},'load')
 const editVehicle=()=>s.loadDraft?editLoad():save({vehicleReturn:form},'vehicle')
 const editTime=()=>save({timeReturn:form},'timing')
 const submit=()=>{
  const from=s.from.trim(),to=s.to.trim()
  if(from.length<3)return error('from','Enter a pickup address.')
  if(to.length<3||addressKey(from)===addressKey(to))return error('to','Choose a different drop-off address.')
  if(s.loadDraft)return editLoad()
  const quantity=Number(s.quantity??6), weight=Number(s.weight)
  if(!Number.isSafeInteger(quantity)||quantity<1)return error('quantity','Enter a whole number of boxes, at least 1.')
  if(!Number.isFinite(weight)||weight<=0||weight>750)return error('kg','Enter a weight above 0 kg and up to 750 kg.')
  if(s.vehicleDraft||!compatibleVehicles(s,s).length)return editVehicle()
  if(!validPickup(s.slot))return editTime()
  save({from,to,quantity,weight,carrier:null},open?'requestReview':'carriers')
 }
 if(screen==='post'){
  const actions={
   C01:()=>visit('home'),
   C02:()=>save({pickupReturn:'post',pickupDraft:s.pickupDraft||{query:s.from,point:s.pickupPoint,recent:s.pickupRecent}},'pickupSearch'),
   C04:()=>save({deliveryReturn:'post'},'delivery'),
   C05:editLoad,C06:editVehicle,C07:editTime,
   C08:()=>save({mode:'direct',carrier:null},'route'),
   C12:()=>{
    const next=postDestination(s)
    if(next==='C12')submit()
    else actions[next]()
   }
  }
  return postLoad(s,(id,label,cls,aria)=>btn(label,actions[id],cls)
   .replace('<button',aria?'<button aria-label="'+aria+'"':'<button'))
 }
 if(screen==='route'){
  const searchPickup=btn(icon('search')+'Search',()=>save({pickupReturn:form,pickupDraft:s.pickupDraft||{query:s.from,point:s.pickupPoint,recent:s.pickupRecent}},'pickupSearch'),'pickAddress')
  const editDelivery=btn(icon('user')+'Receiver',()=>save({deliveryReturn:form},'delivery'),'pickAddress')
  const fields=div('stops stack',div('pickupEntry',input('from','Pickup',s.from,'maxlength="60"')+searchPickup)+
   div('pickupEntry',input('to','Drop-off',s.to,'maxlength="60"')+editDelivery))
  const quickLoad=div('loadFields',input('quantity','Boxes',s.quantity??6,'type="number" inputmode="numeric" min="1"')+
    input('kg','Total weight (kg)',s.weight,'type="number" inputmode="decimal" min="0" step="any" max="750"'))
  const loadInfo=s.loadDraft?(s.loadDraft.review?'Measurements need review':'Finish editing the load'):'Largest box · '+clean(boxSize(s))
  const load=(s.loadDraft?'':quickLoad)+btn(icon('box')+split('Load details',loadInfo)+icon('right'),editLoad,'tool')
  const handling=btn(icon('truck')+split('Vehicle and help',preference+' · '+bodyType)+icon('right'),editVehicle,'tool')
  const timing=btn(icon('time')+split('Pickup time',clean(time))+icon('right'),editTime,'tool')
  const service=div('stack assistance',helper('loading','Loading help · ₹150',loading)+helper('unloading','Unloading help · ₹100',unloading))
  return page('Find a carrier',
   small('Compare vehicles for your route. Drivers confirm fit and access.')+
   fields+load+handling+service+timing+openInstead,btn(s.loadDraft?'Finish load details':'See carriers',submit))
 }
 if(screen==='requestReview'){
  let sending=false
  const send=()=>{
   if(sending)return
   const next=reviewDestination(s,s.carrier)
   if(next!=='C13')return actions[next]()
   sending=true
   const event=open?'Posted a load for quotes':'Sent request to '+carrier.name
   save({step:'request',terms:newTerms(),orderRef:'J'+(++office.sequence),requestListing:!open&&s.carrier==='mini'?s.work?.listing:null,requestedAt:Date.now(),fee:open?null:total(s.carrier),log:['Customer · '+event,...s.log]},'booking')
  }
  const actions={
   C02:()=>save({pickupReturn:screen,pickupDraft:{query:s.from,point:s.pickupPoint,recent:s.pickupRecent}},'pickupSearch'),
   C04:()=>save({deliveryReturn:screen},'delivery'),
   C05:()=>save({loadReturn:screen},'load'),
   C06:()=>save({vehicleReturn:screen},'vehicle'),
   C07:()=>save({timeReturn:screen},'timing'),
   C08:()=>save({carrier:null},'carriers'),
   C10:()=>visit(reviewDestination(s,s.carrier)==='C08'?'carriers':'listing'),
   C11:()=>visit('post'),C13:send
  }
  return reviewRequest(s,open?null:s.carrier,(key,label,cls,aria)=>btn(label,actions[key],cls)
   .replace('<button',aria?'<button aria-label="'+aria+'"':'<button'))
 }
 const offers=(s.offers||[]).filter(o=>!s.declined?.includes(o.id)&&(o.id!=='mini'||eligibleForPickup(s)))
 const selected=offers.find(o=>o.id===s.choice)
 const closeOffers=()=>save({step:'closed',log:['Customer · Declined quotes',...s.log]},'booking')
 const backButton=to=>btn(icon('back'),()=>visit(to),'backBtn').replace('<button','<button aria-label="Back"')
 if(screen==='quotes'){
  const go=(id,label,cls,disabled)=>btn(label,()=>{
   if(id!=='view')return save({choice:id},'quotes')
   const current=selected||offers.find(o=>quoteAvailable(o))
   if(!quoteAvailable(current))return visit('quotes')
   save({choice:current.id},'offerDetail')
  },cls,disabled)
  return compareOffers(s,offers,s.choice,go,backButton('home'),
   btn(offers.length===1?'Decline quote':'Decline all quotes',closeOffers,'plain')+btn('Cancel request',()=>save({step:'cancel',resume:'offer',initiator:'Customer'},'booking'),'plain'))
 }
 if(screen==='offerDetail'){
  if(!selected)return page('Offer unavailable',small('Choose another offer.'),btn('Compare quotes',()=>visit('quotes')),'quotes')
  const decline=()=>offers.length===1?closeOffers():save({declined:[...(s.declined||[]),s.choice],choice:null},'quotes')
  return offerDetail(s,selected,backButton('quotes'),btn('Decline quote',decline,'plain'),
   btn('Review booking',()=>visit(quoteAvailable(selected)?'confirmCarrier':'quotes'),'action',!quoteAvailable(selected)))
 }
 if(screen==='confirmCarrier'){
  const id=open?s.choice:s.carrier
  const offer=open?selected:offers.find(o=>o.id===id)
  if(id==='mini'&&!eligibleForPickup(s))return page('Driver unavailable',summary,open?btn('Compare quotes',()=>visit('quotes')):btn('Close request',closeOffers),'home')
  if(!currentOffer(s,offer))return page('Offer expired',summary,open?btn('Compare quotes',()=>visit('quotes')):btn('Close request',closeOffers),'home')
  const confirm=()=>{
   if((id==='mini'&&!eligibleForPickup(s))||!currentOffer(s,offer))return visit('confirmCarrier')
   save({carrier:id,fee:offer.amount,acceptedOffer:{...offer,acceptedAt:Date.now()},offers:[],step:'booked',
    log:['Customer · Confirmed '+demoCarriers[id].name+' at ₹'+offer.amount,...s.log]},'booking')
  }
  const decline=()=>open&&offers.length>1?save({declined:[...(s.declined||[]),id],choice:null},'quotes'):closeOffers()
  return confirmOffer(s,offer,backButton(open?'offerDetail':'home'),btn('Decline quote',decline,'plain'),btn(confirmLabel(offer),confirm))
 }
}
