const listingAdminPages=['A12','A13','A14','A15','A16']
const staffRoutes=[{from:'Mill Lane',to:'Lake Road'},{from:'North Gate',to:'Depot'}]
const staffPosts=[
 {id:'L017',route:0,item:'Mini truck',owner:'Imran Raza',time:'10:00–14:00',kg:750,fare:700,count:1,job:'J017'},
 {id:'L018',route:1,item:'Pickup',owner:'Adil Shah',time:'15:00–17:00',kg:500,fare:920,count:0},
 {id:'L019',route:0,item:'Mini truck',owner:'Imran Raza',time:'13:00–15:00',kg:750,fare:820,count:0,status:'Paused',reason:'Overlaps J017'},
 {id:'R018',route:0,item:'Cartons',owner:'Sara Mir',time:'16:00–18:00',kg:120,fare:650,count:2}
]
// Published examples recur on weekdays. Booking and overlap are specific to today.
function staffRouteWeek(route,posts){
 const today=pickupMidnight(Date.now()),offset=office.routeDay||0
 const dates=Array.from({length:7},(_,n)=>today+n*pickupDay)
 const day=dates[offset]
 const runs=posts.filter(x=>!offset||isWorkday(day)&&x.id!=='L019'&&x.status!=='Closed')
 const buttons=dates.map((d,n)=>workBtn('day-'+n,small(pickupWeekday.format(d))+'<b>'+new Date(d+indiaOffset).getUTCDate()+'</b>',n===offset?'selected':'choice',workDate(d)).replace('<button','<button aria-pressed="'+(n===offset)+'"')).join('')
 const schedule=runs.map(x=>officeRow(x.id,staffPostLabel(x),x.owner+' · '+x.time,'truck')+
  (x.job&&!offset?officeRow(x.job,x.job+' · Confirmed','10:00–14:00 · Imran Raza','box'):''))
 return h('Next seven days')+div('staffDays',buttons)+small(pickupDate.format(day)+' · India time')+
  (!offset&&runs.some(x=>x.id==='L019'&&x.status!=='Closed')?hint('shield','L019 overlaps J017 from 13:00 to 14:00. This vehicle is reserved.'):'')+
  officeGroup(...schedule,schedule.length?'':small('No scheduled departures.'))
}
const staffRouteLabel=i=>staffRoutes[i].from+' → '+staffRoutes[i].to
const staffPost=()=>staffPosts.find(p=>p.id===office.selected.L)||staffPosts[0]
const staffActions=p=>[p.status==='Paused'?'Restore':'Pause','Close']
const staffPostLabel=p=>p.id+' · '+p.item+' · '+(p.status||'Published')
function listingAdminView(id){
 const o=office,p=staffPost(),i=o.route||0,route=staffRouteLabel(p.route)
 const page=(body,action)=>staffPage(id,body,action)
 const tab=o.filters[id]||(id==='A12'?'Listings':'List')
 const detail=x=>(x.id.startsWith('L')?'Driver':'Customer')+' · '+x.time+' · '+x.count+(x.count===1?' offer':' offers')+(x.reason?' · '+bookingText(x.reason):'')
 const linked=x=>x.job?officeRow(x.job,x.job+' · Confirmed','View booking','box'):''
 if(id==='A12')return page(adminFilters(['Listings','Loads'],tab)+officeSearch(id,'Route or ID',staffPosts.filter(x=>x.id.startsWith(tab==='Loads'?'R':'L')).map(x=>
  officeRow(x.id,staffRouteLabel(x.route),staffPostLabel(x)+' · '+detail(x),'route'))))
 const info=h(staffPostLabel(p))+small(route)
 if(id==='A13')return page(info+div('miniMap',workMap(staffRoutes[p.route],'route'))+
  lines(['Created by',p.owner],['Weight',p.kg+' kg'],['Departure',p.time],['Repeat',p.id==='L019'||p.id.startsWith('R')?'Once':'Weekdays'],['Price','₹'+p.fare],['Offers',String(p.count)])+
  (p.reason?hint('shield',bookingText(p.reason)):'')+officeGroup(linked(p),officeRow('history','View history','','time')),p.status==='Closed'?null:'Review visibility')
 if(id==='A14')return page(info+staffActions(p).map((a,n)=>workChoice(a,a,!n)).join('')+
  workField('reason','Reason','','maxlength="160" placeholder="Explain this decision"')+
  div('panel','<small data-preview></small>')+hint('shield',(p.job?p.job+' stays confirmed. ':'')+p.count+(p.count===1?' existing offer stays on record.':' existing offers stay on record.'))+
  workBtn('back','Cancel','plain'),p.status==='Closed'?null:'Confirm change')
 const posts=n=>staffPosts.filter(x=>x.route===n&&x.id.startsWith('L'))
 const conflict=n=>posts(n).some(x=>x.id==='L019'&&x.status!=='Closed')
 if(id==='A15')return page(adminFilters(['List','Map'],tab)+officeSearch(id,'Search routes',staffRoutes.map((r,n)=>{
  const active=posts(n).filter(x=>!x.status)
  return div('panel stack',(tab==='Map'?div('miniMap',workMap(r,'route')):'')+h(staffRouteLabel(n))+small(active.length+' active · '+(active[0]?.time||'No departures')+(conflict(n)?' · Overlap':''))+workBtn('route-'+n,'','staffMapTap',staffRouteLabel(n)))
 })))
 return page(h(staffRouteLabel(i))+div('miniMap',workMap(staffRoutes[i],'route'))+
  staffRouteWeek(i,posts(i)))
}
function bindListingAdmin(form,go,fail){
 const id=form.dataset.workPage,o=office,p=staffPost()
 let action=staffActions(p)[0]
 bindOfficeSearch(form)
 const reason=form.elements.reason
 function preview(){
  form.querySelector('[data-preview]').textContent='Notice preview · '+p.id+' will be '+({Pause:'paused',Restore:'restored',Close:'closed'})[action]+'. '+reason.value
 }
 if(reason){reason.oninput=preview;preview()}
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='back')return go(({A13:o.fromRoute?'A16':'A12',A14:'A13',A16:'A15'})[id]||'A01')
  if(['List','Map','Listings','Loads'].includes(op)){o.filters[id]=op;if(id==='A12')o.queries[id]='';return go(id)}
  if(staffActions(p).includes(op)){
   action=op
   for(const b of form.querySelectorAll('[aria-pressed]')){
    const on=b.dataset.work===op
    b.classList.toggle('selected',on);b.classList.toggle('choice',!on);b.setAttribute('aria-pressed',on)
   }
   return preview()
  }
  if(op.startsWith('day-')){o.routeDay=Number(op.slice(4));return go('A16')}
  if(op.startsWith('route-')){o.routeDay=0;o.route=Number(op.slice(6));return go('A16')}
  if(/^[LRJ]\d/.test(op)){o.fromRoute=id==='A16';selectRecord(op);return go(op.startsWith('J')?'A18':'A13')}
  if(op==='history'){o.queries.A34=p.id;return go('A34')}
  if(/^A\d\d$/.test(op))go(op)
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  if(p.status==='Closed')return
  if(id==='A13')return go('A14')
  if(id!=='A14')return
  if(!reason.value.trim())return fail('Enter a reason first.')
  if(action==='Restore'&&p.id==='L019')return fail('This vehicle is reserved for J017.')
  p.status=({Pause:'Paused',Close:'Closed',Restore:null})[action]
  p.reason=p.status?reason.value.trim():''
  logOffice(p.id,p.status||'Restored',reason.value.trim(),'A13')
  go('A13')
 }
}
