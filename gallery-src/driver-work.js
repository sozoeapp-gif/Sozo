// Driver scheduling. Day is midnight IST, start/end are minutes on that date.
const workPages=['D12','D13','D14','D15',...listingPages,...jobPages,...tripPages,...paymentPages,...orderPages,...supportPages,...accountPages,...recoveryPages,...staffPages,...officePages,...listingAdminPages,...dispatchPages,...ledgerPages,...caseAdminPages,...configPages,...driverStatusPages,...reviewPages]
const previewDriver={}
function workData(s){
 if(!s.work){
  const today=pickupMidnight(Date.now())
  s.work={selected:1,routes:[
   {id:1,from:'Mill Lane',to:'Lake Road',day:today,start:600,end:840},
   {id:2,from:'North Gate',to:'Depot',day:today+pickupDay,start:810,end:990}
  ]}
 }
 return s.work
}
const workDate=day=>day===pickupMidnight(Date.now())?'Today':day===pickupMidnight(Date.now())+pickupDay?'Tomorrow':pickupDate.format(day)
const workTime=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
const workWindow=r=>workTime(r.start)+'–'+workTime(r.end)
const workLabel=r=>bookingText(r.from)+' → '+bookingText(r.to)
const workDayLabel=r=>workDate(r.day)+' · '+workWindow(r)+(r.repeat?' · Weekdays':'')
const isWorkday=day=>![0,6].includes(new Date(day+indiaOffset).getUTCDay())
const runsOn=(r,day)=>day===r.day||(r.repeat&&day>r.day&&isWorkday(day))
function workOverlap(a,b){
 if(a.end<=b.start||b.end<=a.start)return false
 return (a.repeat&&b.repeat)||runsOn(a,b.day)||runsOn(b,a.day)
}
function confirmedWindow(s){
 if(s===previewDriver)return {day:pickupMidnight(Date.now()),start:900,end:960}
 if(!hasAssignment(s)||s.carrier!=='mini')return null
 const start=s.slot??s.acceptedOffer?.acceptedAt??s.requestedAt
 return start?{day:pickupMidnight(start),start:(start-pickupMidnight(start))/60000,end:(start-pickupMidnight(start))/60000+120}:null
}
function workError(s,r){
 if(!r.from.trim()||!r.to.trim())return 'Enter both stops.'
 if(addressKey(r.from)===addressKey(r.to))return 'Choose two different stops.'
 if(!Number.isSafeInteger(r.day)||r.day<pickupMidnight(Date.now()))return 'Choose today or a later date.'
 if(!Number.isInteger(r.start)||!Number.isInteger(r.end)||r.start<0||r.end>1440||r.end<=r.start)return 'Choose an end time after the start time.'
 if(r.repeat&&!isWorkday(r.day))return 'Choose a weekday to start the repeating window.'
 const job=confirmedWindow(s)
 if(job&&workOverlap(r,job))return 'Conflicts with J017. Choose another window.'
 const clash=s.work.routes.find(other=>other.id!==r.id&&workOverlap(r,other))
 if(clash)return 'Overlaps '+clash.from+' → '+clash.to+' · '+workWindow(clash)+'. Choose another time.'
 return ''
}
const workBtn=(op,label,cls='row',aria='')=>'<button type="button" data-work="'+op+'" class="'+cls+'"'+(aria?' aria-label="'+aria+'"':'')+'>'+label+'</button>'
const workRow=(op,i,label,note)=>workBtn(op,icon(i)+split(label,note)+icon('right'))
const workField=(key,label,value,attrs='')=>'<label class="labeled">'+small(label)+'<input class="field" name="'+key+'" value="'+bookingText(value).replaceAll('"','&quot;')+'" autocomplete="off" '+attrs+'></label>'
const workPick=(key,label)=>div('labeled',small(label)+bookingPicker(key,label,'field'))
const workChoice=(op,label,on)=>workBtn(op,label+'<span class="radio"></span>','flex offer '+(on?'selected':'choice')).replace('<button','<button aria-pressed="'+!!on+'"')
function workMap(r,mode='track'){
 return map(mode).replace(/Mill Lane|Lake Road/g,m=>bookingText((m==='Mill Lane'?r.from:r.to).slice(0,16)))
}
function workPage(id,name,body,action,extra='',custom=''){
 const bar=div('head flex',workBtn('back',icon('back'),'backBtn','Back'))
 const alert='<small role="alert" hidden></small>'
 const foot=action?div('foot','<button type="submit" class="action">'+action+'</button>'):''
 return '<form class="app workPage" data-work-page="'+id+'">'+(custom||bar+div('scroller pad stack task',title(name)+body+alert)+foot+extra)+'</form>'
}
function workView(id,s,empty=false,actor='Customer'){
 if(driverStatusPages.includes(id))return driverStatusView(id,empty)
 if(officePages.includes(id))return officeView(id,empty)
 if(listingAdminPages.includes(id))return listingAdminView(id,empty)
 if(dispatchPages.includes(id))return dispatchView(id,empty)
 if(ledgerPages.includes(id))return ledgerView(id,empty)
 if(caseAdminPages.includes(id))return caseAdminView(id,empty)
 if(configPages.includes(id))return configView(id)
 if(reviewPages.includes(id))return reviewView(id,s,empty)
 if(staffPages.includes(id))return staffView(id)
 if(recoveryPages.includes(id))return recoveryView(id,actor)
 if(accountPages.includes(id))return accountPage(id,s,actor)
 if(supportPages.includes(id))return supportView(id,s,actor)
 if(orderPages.includes(id))return orderView(id,s,empty)
 if(paymentPages.includes(id))return paymentView(id,s,empty)
 if(tripPages.includes(id))return tripView(id,s,empty)
 if(jobPages.includes(id))return jobView(id,s,empty)
 if(listingPages.includes(id))return listingView(id,s,empty)
 const w=workData(s),selected=w.routes.find(r=>r.id===w.selected)||w.routes[0]
 const r=(id==='D15'?w.hours:w.edit)||selected
 const times=div('workTimes',workPick('start','Available from')+workPick('end','Available until'))
 if(id==='D12')return workPage(id,'My routes',
  div('miniMap',workMap(selected))+w.routes.map(route=>workRow('route-'+route.id,'route',workLabel(route),workDayLabel(route)+
   (s.published&&w.listing?.route.id===route.id?' · 1 listing':''))).join('')+
  workRow('availability','time','Manage availability',workLabel(selected)),'Add route')
 if(id==='D13'){
  const stop=(key,label)=>workField(key,label,r[key],'maxlength="60"')+div('stopSuggestions','')
  return workPage(id,r.id?'Edit route':'Add route',
   div('workStops',div('',stop('from','Start')+stop('to','Destination'))+
    workBtn('swap','⇅','swapStops','Swap stops'))+div('miniMap',workMap(r))+
   workPick('day','Day')+times+row('truck','Mini truck','DEMO 17'),'Preview route')
 }
 if(id==='D14')return workPage(id,'Route preview','',null,'',
  div('detail',workMap(r).replace(div('circle',icon('back')),()=>workBtn('back',icon('back'),'circle','Back')).replace(div('circle',icon('aim')),'')+
   div('sheet stack',pair(title('Route preview'),workBtn('edit','Edit','plain'))+
    ribbon(bookingText(r.from),bookingText(r.to))+pair(small(workDayLabel(r)),tag('Mini truck'))+
    workRow('availability','time','Manage availability','')+workRow('publishRoute','add','Create a listing','')+
    '<small role="alert" hidden></small><button type="submit" class="action">Save route</button>')))
 if(id==='D15'){
  const job=confirmedWindow(s)
  return workPage(id,'Availability',h(workLabel(r))+workPick('day','Day')+times+
   (job?div('panel',pair(h('Booked · J017'),small(workDate(job.day)))+small(workWindow(job))):'')+
   h('Repeat')+workChoice('repeat','Weekdays',r.repeat)+workChoice('once','This day only',!r.repeat)+
   small('Confirmed jobs keep their original times.'),'Save hours')
 }
}
function bindWork(form,s,visit,persist,eligible){
 const id=form.dataset.workPage,w=workData(s),f=form.elements
 const current=()=>w.routes.find(r=>r.id===w.selected)||w.routes[0]
 const error=form.querySelector('[role=alert]')
 const clear=()=>{error.hidden=true}
 const fail=message=>{error.textContent=message;error.hidden=false;error.scrollIntoView({block:'nearest'})}
 const go=to=>{if(persist()!==false)visit(to)}
 if(driverStatusPages.includes(id))return bindDriverStatus(form,go)
 if(officePages.includes(id))return bindOffice(form,go,fail)
 if(listingAdminPages.includes(id))return bindListingAdmin(form,go,fail)
 if(dispatchPages.includes(id))return bindDispatch(form,go,fail)
 if(ledgerPages.includes(id))return bindLedger(form,go,fail)
 if(caseAdminPages.includes(id))return bindCaseAdmin(form,go,fail)
 if(configPages.includes(id))return bindConfig(form,go,fail)
 if(reviewPages.includes(id))return bindReview(form,s,go,fail)
 if(staffPages.includes(id))return bindStaff(form,s,go,fail)
 if(recoveryPages.includes(id))return bindRecovery(form,s,go)
 if(accountPages.includes(id))return bindAccount(form,s,go,fail)
 if(supportPages.includes(id))return bindSupport(form,s,go,fail)
 if(orderPages.includes(id))return bindOrder(form,s,go)
 if(paymentPages.includes(id))return bindPayment(form,s,go,persist,fail)
 if(tripPages.includes(id))return bindTrip(form,s,go,persist,fail)
 if(jobPages.includes(id))return bindJob(form,s,go,persist,eligible,fail)
 if(listingPages.includes(id))return bindListing(form,s,go,persist,eligible,fail)
 const draft=()=>w.edit??={...current()}
 function save(route,to){
  const problem=workError(s,route)
  if(problem)return fail(problem)
  const saved={...route,id:route.id||Math.max(0,...w.routes.map(r=>r.id))+1,from:route.from.trim(),to:route.to.trim()}
  if(route.id)w.routes=w.routes.map(o=>o.id===route.id?saved:o)
  else w.routes.push(saved)
  w.selected=saved.id
  delete w.edit;delete w.hours;delete w.previewBack
  if(w.returnToListing||to==='D17'){
   delete w.returnToListing
   w.draft={...(w.draft||listingDraft(s,saved)),route:{...saved}}
   return go('D17')
  }
  go(to)
 }
 function back(){
  if(id==='D12')return go(backTarget(s,id,'D11'))
  if(id==='D13'){delete w.edit;const target=w.returnToListing?'D17':'D12';delete w.returnToListing;return go(target)}
  if(id==='D14'){
   const to=w.previewBack||'D12'
   if(to==='D12')delete w.edit
   return go(to)
  }
  if(id==='D15'){delete w.hours;return go(w.hoursBack||'D12')}
 }
 if(id==='D13'||id==='D15'){
  const r=id==='D13'?draft():(w.hours??={...current()})
  const day=pickupMidnight(Date.now())
  const days=Object.fromEntries(Array.from({length:7},(_,i)=>{
   const date=day+i*pickupDay
   return [date,workDate(date)+' · '+pickupWeekday.format(date)]
  }))
  if(!days[r.day])days[r.day]=pickupDate.format(r.day)
  const slots=offset=>Object.fromEntries(Array.from({length:48},(_,i)=>[(i+offset)*30,workTime((i+offset)*30)]))
  for(const [key,choices] of Object.entries({day:days,start:slots(0),end:slots(1)})){
   f[key].value=r[key]
   bindPicker(f[key],choices,()=>{r[key]=Number(f[key].value);clear();persist()})
  }
  if(id==='D13'){
   const update=()=>{
    for(const key of ['from','to'])r[key]=f[key].value
    form.querySelector('.miniMap').innerHTML=workMap(r)
    clear();persist()
   }
   for(const key of ['from','to']){
    const input=f[key],menu=input.parentElement.nextElementSibling
    input.oninput=()=>{
     update()
     menu.replaceChildren()
     const term=addressKey(input.value)
     if(!term)return
     for(const name of [...pickupPlaces.map(p=>p.name),'Depot'].filter(n=>addressKey(n).includes(term)).slice(0,3)){
      const b=document.createElement('button')
      b.type='button';b.className='tool';b.textContent=name
      b.onclick=()=>{input.value=name;menu.replaceChildren();update();input.focus()}
      menu.append(b)
     }
    }
    input.onkeydown=e=>{if(e.key==='Escape')menu.replaceChildren()}
   }
  }
 }
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='back')return back()
  if(op.startsWith('route-')){
   w.selected=Number(op.slice(6));w.edit={...current()};w.previewBack='D12';return go('D14')
  }
  if(op==='swap'){
   const r=draft();[r.from,r.to]=[r.to,r.from];return go('D13')
  }
  if(op==='edit'){draft();return go('D13')}
  if(op==='availability'){w.hoursBack=id;w.hours={...(id==='D14'?draft():current())};return go('D15')}
  if(op==='repeat'||op==='once'){
   w.hours.repeat=op==='repeat';return go('D15')
  }
  if(op==='publishRoute')return save(draft(),'D17')
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  if(id==='D12'){
   w.edit={from:'',to:'',day:pickupMidnight(Date.now())+pickupDay,start:600,end:720}
   return go('D13')
  }
  if(id==='D13'){
   const problem=workError(s,draft())
   if(problem)return fail(problem)
   w.previewBack='D13';return go('D14')
  }
  if(id==='D14')return save(draft(),'D12')
  if(id==='D15')return save(w.hours,'D12')
 }
}
function connectWork(form){
 bindWork(form,previewDriver,to=>inspect(to,form.dataset.workPage),()=>{},galleryEligible)
}
