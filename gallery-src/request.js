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
const listingBody=(s,id)=>demoCarriers[id].body||s.bodyType||'Covered'
function requestDetails(s){
 const matches=compatibleVehicles(s,s).filter(id=>s.vehicleType||id!=='auto')
 const primary=s.carrier||matches[0]||'mini'
 const carrier=demoCarriers[primary]
 const loading=s.loading===false?0:150, unloading=s.unloading===false?0:100
 const total=id=>demoCarriers[id].base+loading+unloading
 const quantity=s.quantity??6
 const cargo=quantity+(Number(quantity)===1?' box':' boxes')+' · '+s.weight+' kg'
 const time=pickupLabel(s.slot)
 return {carrier,primary,matches,loading,unloading,total,cargo,time}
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
 const choiceRow=(id,amount,handler)=> {
  const v=demoCarriers[id]
  return btn(vehicleArt(v.type)+split(v.vehicle,v.name+' · '+(s.slot?'Scheduled':v.minutes+' min'))+price(amount)+icon('right'),handler,'tool bid')
   .replace('<button','<button aria-label="'+v.name+' · '+v.vehicle+' · ₹'+amount+'"')
 }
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
 if(screen==='route'||screen==='post'){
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
  const other=open?btn('Choose a carrier instead',()=>save({mode:'direct'},'route'),'plain'):openInstead
  return page(open?'Post a load':'Find a carrier',
   small(open?'Ask drivers for quotes. Choose who takes the load after they reply.':'Compare vehicles for your route. Drivers confirm fit and access.')+
   fields+load+handling+service+timing+other,btn(s.loadDraft?'Finish load details':open?'Review request':'See carriers',submit))
 }
 const costs=amount=>div('panel stack',lines(['Transport',price(amount-loading-unloading)],['Loading',price(loading)],['Unloading',price(unloading)])+rule+cashTotal('Total',amount))
 const vehicle=id=>div('vehicle flex',vehicleArt(demoCarriers[id].type)+split(demoCarriers[id].name,demoCarriers[id].vehicle+' · '+listingBody(s,id)))
 if(screen==='requestReview'){
  const send=()=>{
   if(!validPickup(s.slot))return editTime()
   const event=open?'Posted a load for quotes':'Sent request to '+carrier.name
   save({step:'request',fee:open?null:total(s.carrier),log:['Customer · '+event,...s.log]},'booking')
  }
  const receiver=s.delivery?.other?clean(s.delivery.name)+' · ending in '+clean(s.delivery.phone.slice(-3)):'I’ll receive it'
  return page('Review request',tag(open?'Open request':'Selected carrier')+summary+
   split(receiver,clean(s.delivery?.landmark||''))+
   btn('Edit delivery details',()=>visit(form),'plain')+
   (open?small('Drivers will send their prices. No carrier has been chosen.'):vehicle(s.carrier)+cashTotal('Estimated total',total(s.carrier)))+
   small('No payment now. Confirm the final quote before booking.'),
   btn(open?'Request quotes':'Send request to '+carrier.name,send),open?'post':'listing')
 }
 if(screen==='quotes'){
  return page('Compare quotes',summary+small('Prices include the help you selected.')+
   matches.map((id,i)=>choiceRow(id,i?total(id):s.fee,()=>save({choice:id},'confirmCarrier'))).join(''),
   btn(matches.length===1?'Decline quote':matches.length===2?'Decline both quotes':'Decline all quotes',()=>save({step:'closed',log:['Customer · Declined quotes',...s.log]},'booking'),'plain'))
 }
 if(screen==='confirmCarrier'){
  const id=open?s.choice:s.carrier
  const amount=open&&id!==matches[0]?total(id):s.fee
  const confirm=()=>save({carrier:id,fee:amount,step:'booked',log:['Customer · Confirmed '+demoCarriers[id].name+' at ₹'+amount,...s.log]},'booking')
  const decline=()=>save({step:'closed',log:['Customer · Declined quote',...s.log]},'booking')
  return page('Confirm booking',vehicle(id)+summary+
   (amount!==total(id)?hint('doc','Extra distance · ₹50 more than the ₹'+total(id)+' estimate.'):'')+
   costs(amount)+small('Pay the driver in cash at delivery.')+
   (open?'':btn('Decline quote',decline,'plain')),
   btn('Confirm booking · ₹'+amount,confirm),open?'quotes':'home')
 }
}
