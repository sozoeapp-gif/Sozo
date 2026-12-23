// C07. The demo service area uses India Standard Time year-round.
// Store an absolute start so reopening a draft never shifts "tomorrow".
const pickupHour=3600000,pickupDay=24*pickupHour,indiaOffset=5.5*pickupHour
const pickupHours=[8,10,12,14,16,18],pickupDays=5,pickupNotice=30
const indiaDate=options=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',...options})
const pickupDate=indiaDate({day:'numeric',month:'short',year:'numeric'})
const pickupWeekday=indiaDate({weekday:'short'})
const pickupClock=indiaDate({hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const pickupMidnight=ms=>Math.floor((ms+indiaOffset)/pickupDay)*pickupDay-indiaOffset
const windowText=start=>pickupClock.format(start)+'–'+pickupClock.format(start+2*pickupHour)
function pickupLabel(start){
 if(start==null)return 'Now'
 if(!Number.isSafeInteger(start)||Math.abs(start)>8e15)return 'Choose a new pickup time'
 return pickupDate.format(start)+' · '+windowText(start)+' IST'
}
function validPickup(start,now=Date.now()){
 if(start==null)return true
 if(!Number.isSafeInteger(start)||start<now+pickupNotice*60000)return false
 return start<pickupMidnight(now)+pickupDays*pickupDay&&pickupHours.includes((start-pickupMidnight(start))/pickupHour)
}

function timingScreen(){
 const mode=(value,i,text)=>'<label><input type="radio" name="when" value="'+value+'">'+icon(i)+text+'</label>'
 const schedule=div('schedule stack',
  div('pair','<b class="dayTitle"></b>'+small('India time · IST'))+
  '<div class="dayStrip" role="group" aria-label="Pickup date"></div>'+
  div('pair','<b>Pickup window</b>'+small(pickupNotice+' min notice'))+
  '<div class="windowGrid" role="group" aria-label="Pickup window"></div>')
 const sheetBody=title('Pickup time')+
  div('tripBrief flex','<span class="vehicleArt"></span>'+div('grow','<b></b><small></small>'))+
  '<div class="options" role="group" aria-label="When to pick up">'+mode('now','time','Now')+mode('later','calendar','Later')+'</div>'+
  schedule+'<small class="nowHint">We’ll show the earliest arrival for each carrier.</small>'
 return '<form class="app timingScreen">'+
  map('route')+'<button type="button" class="backBtn" aria-label="Back">'+icon('back')+'</button>'+
  div('sheet stack scroller',sheetBody)+
  div('foot','<div class="timeSummary flex" role="status"></div><button type="submit" class="action"></button>')+'</form>'
}
function bindTiming(form,booking,initial,action,back,accept,later=initial!=null,changed=()=>{}){
 const get=selector=>form.querySelector(selector)
 const fields=form.elements,confirm=get('.action'),status=get('[role=status]')
 const dayStrip=get('.dayStrip'),grid=get('.windowGrid')
 const {vehicleType,bodyType,loading,unloading}=handlingValues(booking)
 const help=loading?(unloading?'Help at both stops':'Loading help'):(unloading?'Unloading help':'No helpers')
 const count=Number(booking.quantity??6)
 const cargo=booking.review?'Load needs review':count+(count===1?' box':' boxes')+' · '+Number(booking.weight??90)+' kg'
 get('.vehicleArt').innerHTML=vehicleArt(vehicleType)
 get('.tripBrief b').textContent=booking.from+' → '+booking.to
 get('.tripBrief small').textContent=cargo+' · '+bodyType+' '+(vehicleTypes[vehicleType]?.name.toLowerCase()||'body')+' · '+help
 confirm.textContent=action
 fields.when.value=later?'later':'now'
 let today=pickupMidnight(Date.now())
 let start=validPickup(initial)?initial:null
 let day=start?pickupMidnight(start):today
 let expired=initial!=null&&!start
 const slots=date=>pickupHours.map(hour=>date+hour*pickupHour)
 const option=(name,value,label,checked,disabled=false)=>'<label><input type="radio" name="'+name+'" value="'+value+'"'+
  (checked?' checked':'')+(disabled?' disabled':'')+'>'+label+'</label>'
 function render(){
  const now=Date.now(),later=fields.when.value==='later'
  today=pickupMidnight(now)
  if(day<today||day>=today+pickupDays*pickupDay)day=today
  if(!validPickup(start,now)){start=null;expired=true}
  get('.schedule').hidden=!later
  get('.nowHint').hidden=later
  if(later){
   const days=Array.from({length:pickupDays},(_,i)=>today+i*pickupDay)
   if(!start&&!expired){
    start=slots(day).find(t=>validPickup(t,now))
    if(!start&&day===today&&dayStrip.childElementCount===0){
     day=days[1]
     start=slots(day)[0]
    }
   }
   get('.dayTitle').textContent=pickupDate.format(day)
   dayStrip.innerHTML=days.map((date,i)=>option('day',date,
    small(i?pickupWeekday.format(date):'Today')+'<b>'+new Date(date+indiaOffset).getUTCDate()+'</b>',date===day)).join('')
   grid.innerHTML=slots(day).map(t=>option('start',t,windowText(t),t===start,!validPickup(t,now))).join('')
  }
  updateSummary()
 }
 function updateSummary(){
  const later=fields.when.value==='later'
  confirm.disabled=later&&!start
  const message=!later?'Now · '+pickupClock.format(Date.now())+' IST':start?pickupLabel(start):
   expired?'That window expired. Choose a new time.':'No windows left today. Choose another date.'
  status.innerHTML=icon('time')+'<span>'+message+'</span>'
 }
 form.onclick=e=>{e.stopPropagation();if(e.target.closest('.backBtn'))back()}
 form.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();back()}
 }
 form.onchange=e=>{
  const input=e.target
  if(input.name==='start'){
   start=Number(input.value)
   expired=false
   if(validPickup(start)){updateSummary();return}
  }
  if(input.name==='day'){day=Number(input.value);start=null;expired=false}
  render()
  if(input.name==='day')get('[name=day]:checked').focus({preventScroll:true})
 }
 form.addEventListener('change',()=>changed({start,later:fields.when.value==='later'}))
 form.onsubmit=e=>{
  e.preventDefault()
  if(fields.when.value==='now')return accept(null)
  if(!start||!validPickup(start)){render();return}
  accept(start)
 }
 form.refreshTime=()=>{
  if(fields.when.value==='now')updateSummary()
  else if(today!==pickupMidnight(Date.now())||[...grid.querySelectorAll('input:enabled')].some(input=>!validPickup(Number(input.value)))){
   const focused=form.contains(document.activeElement)?document.activeElement.name:null
   render()
   if(focused==='day'||focused==='start')get('[name=day]:checked').focus({preventScroll:true})
  }
 }
 render()
}
// Long-lived gallery cards can cross a window cutoff or midnight.
function refreshPickupTimes(){
 for(const form of document.querySelectorAll('.timingScreen'))form.refreshTime?.()
}
setInterval(refreshPickupTimes,60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshPickupTimes()})

const galleryTiming={slot:null,origin:'C06'}
function timingDestination(){
 return ['C01','C11','C12','C29'].includes(galleryTiming.origin)?galleryTiming.origin:'C08'
}
function connectGalleryTiming(form){
 const booking={...galleryLoad,...galleryVehicle,from:galleryPickup.point?.name||'Mill Lane',to:galleryDelivery.to}
 const standalone=form.closest('article')&&!phone.matches
 const to=standalone?'C08':timingDestination()
 const origin=standalone?'C06':galleryTiming.origin
 const back=()=>inspect(origin)
 bindTiming(form,booking,states.C07?galleryTiming.slot:null,to==='C08'?'Find carriers':'Save pickup time',back,slot=>{
  galleryTiming.slot=slot
  states.C07=slot!=null
  for(const id of ['C08','C09','C11'])refreshCarrierCard(id)
  syncListing()
  for(const id of ['C01','C07','C29']){
   const cardRoot=$('#frame-'+id)
   if(!cardRoot)continue
   cardRoot.querySelector('.device').innerHTML=render(id,states[id])
   if(id==='C07'){
    cardRoot.querySelector('.variant').setAttribute('aria-pressed',String(states.C07))
    connectGalleryTiming(cardRoot.querySelector('.timingScreen'))
   }
  }
  inspect(to)
 },!!states.C07)
 form.addEventListener('change',e=>{
  if(e.target.name!=='when')return
  const bar=form.closest('article')||focusBar
  bar.querySelector('.variant').setAttribute('aria-pressed',String(e.target.value==='later'))
 })
}
