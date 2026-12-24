// Feedback belongs to the visible phone only. Nothing here changes booking data.
function visiblePhone(){
 return document.querySelector('.journey:not([hidden]) .demoPhone .app, .lab:not([hidden]) > .panel') ||
  document.querySelector('#viewer[open] #stage .app')
}
function showSaved(message,fileSaved=false){
 const phone=visiblePhone()
 if(!phone)return
 phone.querySelector('.feedbackToast')?.remove()
 const toast=document.createElement('div')
 toast.className='feedbackToast'
 if(fileSaved)toast.dataset.fileSaved=''
 toast.setAttribute('role','status')
 toast.innerHTML=icon('ok')
 toast.append(message)
 phone.append(toast)
 setTimeout(()=>toast.remove(),2600)
}
function connectionStatus(phone){
 if(!phone)return
 const old=phone.querySelector('.connectionNote')
 if(navigator.onLine!==false){old?.remove();return}
 if(old)return
 const note=document.createElement('div')
 note.className='connectionNote'
 note.setAttribute('role','status')
 note.textContent='Offline · Demo only'
 phone.prepend(note)
}
// The navigation handlers still run synchronously. Only the departing sheet is retained visually.
function dismissSheet(shade,phone=shade.parentElement){
 const scroll=shade.querySelector('.scroller')||shade.firstElementChild
 const y=scroll.scrollTop
 shade.remove()
 if(!phone||!window.matchMedia?.('(prefers-reduced-motion:no-preference)').matches)return
 const copy=shade.cloneNode(true)
 copy.inert=true
 copy.setAttribute('aria-hidden','true')
 copy.classList.replace('pickerShade','leavingSheet')
 for(const field of copy.querySelectorAll('button,input,select,textarea')){
  field.removeAttribute('name')
  field.tabIndex=-1
 }
 copy.firstElementChild.removeAttribute('role')
 copy.firstElementChild.removeAttribute('aria-modal')
 phone.append(copy)
 ;(copy.querySelector('.scroller')||copy.firstElementChild).scrollTop=y
 setTimeout(()=>copy.remove(),300)
}
let returnTap=false
document.addEventListener('click',event=>{
 const local=event.target.closest?.('[data-local-action]')
 if(local){
  event.stopPropagation()
  showSaved(local.dataset.localAction==='call'?'Demo only · No call placed':'Map already centered')
  return
 }
 returnTap=!!event.target.closest?.('.backBtn,[aria-label="Back"],[data-work="back"],[data-setup="back"],[data-do="prev"],.closeFilters')
 setTimeout(()=>{returnTap=false},0)
},true)
const arrivals=new WeakMap()
// Use the space already reserved for records. Keep search, filters, forms and navigation available.
function markRecords(phone){
 if(!phone||phone.classList.contains('carrierFilters'))return
 const mark=(shape,selectors)=>{
  for(const node of phone.querySelectorAll(selectors))node.dataset.skeleton=shape
 }
 const id=phone.dataset.workPage||phone.dataset.stage
 mark('row',[
  '.orderSheet .recent','.orderSheet>.stack>.flex','.driverHome .vehicle','.driverHome .openJob',
  '.noticeList>button','.quoteSelect','.listingDriver','.account .profile',
  '[data-work^="route-"]','[data-work^="past"]','[data-work^="transaction"]',
  '[data-work^="renew-"]','[data-work^="caseH"]','[data-setup^="file"]',
  '[data-work="request"]','.panel:has(>.caseNote)'
 ].join(','))
 mark('scene','.start .photo,.start .liveMap,.driverHome .detail>[data-map],.orderBlock .miniMap,.resultMap')
 mark('value','.driverHome .today,.totals .number,.orderBlock>.pair:first-child,.matchCount')
 if(id==='D01')mark('value','.row>.pill')
 if(id==='D16')mark('row','.task>.row:not([data-work="myRoutes"])')
 if(id==='D20')mark('row','.task>.route')
 if(id==='D17')mark('row','[data-work^="choose-"]')
 if(['D22','D28'].includes(id)){
  mark('line','.task>.panel>:is(h3,.pair,small)')
  mark('row','.task>.panel>.route')
 }
 mark('line','.officeResults:empty + [data-empty]')
 if(id==='C27'){
  mark('line','.orderBlock>.pair:last-of-type')
  mark('row','.orderBlock>.route')
 }
 if(id==='A11')mark('line','.task>.panel>h3')
 if(id==='A20')mark('scene','.miniMap')
 if(['A11','A21','A24'].includes(id))mark('row','.task>.stack>.panel,.task>.panel>h3,.tools>.row')
 if(['A08','A20','A26'].includes(id))mark('row','.task>.row,.task>.tools>button')
 if(id==='A01'){
  for(const row of phone.querySelectorAll('.noticeList button')){
   delete row.dataset.skeleton
   const total=row.querySelector('small')
   if(total?.textContent)total.dataset.skeleton='value'
  }
 }
}
function presentPhone(container,screen){
 const phone=container.querySelector('.app, .lab > .panel')
 if(!phone)return
 markRecords(phone)
 const previous=arrivals.get(container)
 const id=phone.dataset.workPage||phone.dataset.stage||screen||phone.querySelector('h1')?.textContent
 const sheet=phone.querySelector('.filterSheet')?.parentElement
 const confirmation=['C16','C30','S20'].includes(id)
 phone.dataset.arrival=sheet?'filter':returnTap?'back':confirmation?'confirm':previous?.id===id?'refresh':'next'
 if(previous?.sheet&&!sheet&&phone.classList.contains('carrierScreen')){
  phone.dataset.arrival='refresh'
  dismissSheet(previous.sheet,phone)
 }
 arrivals.set(container,{id,sheet})
 const heading=phone.querySelector('h1')
 if(heading&&['Truck booked','Driver assigned','Booking receipt','Payment confirmed','Delivery verified','You’re approved','Driver approved','Listing published'].includes(heading.textContent)){
  heading.insertAdjacentHTML('afterbegin','<span class="statusCheck" aria-hidden="true">'+icon('ok')+'</span>')
 }
 connectionStatus(phone)
}

