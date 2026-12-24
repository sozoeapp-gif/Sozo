// Staff training data. Customer confirmation and verified handover are independent of staff notes.
const dispatchPages=['A17','A18','A19','A20','A21','A22']
const dispatchJobs=[
 {id:'J017',tab:'Active',state:'Receiver unavailable',route:0,fare:700,driver:0,customer:0,events:['10:22 · Customer confirmed ₹700','10:23 · Imran accepted','10:31 · Driver arrived','10:42 · Pickup verified','11:15 · Driver reported two unanswered calls']},
 {id:'J018',tab:'Pending',state:'Waiting for driver',route:0,fare:650,customer:1,events:['10:30 · Customer requested a truck']},
 {id:'J019',tab:'Pending',state:'Offer sent',route:1,fare:920,customer:1,events:['10:32 · Driver offered ₹920']},
 {id:'J020',tab:'Pending',state:'Reassignment',route:2,fare:800,driver:2,customer:0,events:['10:35 · Customer confirmed ₹800','10:40 · Hina requested replacement']},
 {id:'J016',tab:'Past',state:'Delivered',route:0,fare:700,driver:0,customer:0,events:['11:18 · Delivery verified']},
 {id:'J015',tab:'Past',state:'Delivered',route:1,fare:600,driver:0,customer:1,events:['09:30 · Delivery verified']}
]
const getJob=ref=>dispatchJobs.find(x=>x.id===ref)
const jobRoute=j=>j.route===2?'Depot → Old Town':staffRouteLabel(j.route)
const dispatchJob=id=>id==='A20'||id==='A22'?getJob('J017'):getJob(office.selected.J)||getJob(id==='A19'?'J020':'J017')
const staffStream=items=>div('stack',items.slice().reverse().map(line=>div('panel',small(bookingText(line)))).join(''))
function bindAdminActions(form,go,back,click,submit){
 const id=form.dataset.workPage
 bindOfficeSearch(form)
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='back')return go(back)
  if(/^A\d\d$/.test(op))return go(op)
  click(op)
 }
 form.onsubmit=e=>{e.preventDefault();e.stopPropagation();submit?.()}
}
function dispatchView(id,stale){
 const o=office,j=dispatchJob(id),active=j.tab==='Active',driver=o.drivers[j.driver],customer=o.customers[j.customer]
 const page=(body,action,heading)=>staffPage(id,body,action,heading)
 const info=h(j.id+' · '+j.state)+small(jobRoute(j))
 const payment=j.tab!=='Pending'?officeRow('A24','Payment record','Cash · ₹'+j.fare,'cash'):''
 const incident=active&&handoverCase(j.id)
 const support=incident?officeRow('incident',incident.id+' · Handover support',caseState(incident),'help'):''
 const exception=active?officeRow('A22','Review exception','Goods with '+driver.name,'help'):''
 const timeline=officeRow('A21','View trip events',j.id,'time')
 if(id==='A17'){
  if(o.phoneOrder)return page(small('Source · Phone order · Local demo')+workField('callback','Callback number','','type="tel" maxlength="15" placeholder="Customer number"')+hint('shield','Confirm the callback before opening the customer booking form.')+workChoice('verified','Callback verified',false)+workBtn('cancel','Cancel','plain'),'Continue to pickup','Assisted booking')
  const tab=o.filters.A17||'Pending'
  return page(adminFilters(['Pending','Active','Past'],tab)+officeSearch(id,'Booking ID or route',dispatchJobs.filter(x=>x.tab===tab).map(x=>officeRow(x.id,x.id+' · '+x.state,jobRoute(x)+' · ₹'+x.fare,'box'))),'Assisted booking')
 }
 if(id==='A18')return page(info+lines(['Customer',customer.name],['Driver',driver?.name||'Unassigned'],['Load','Cartons'],['Total','₹'+j.fare])+
  workBtn('reveal',o.contact===j.id?'Hide contact':'Reveal contact','plain')+(o.contact===j.id?small(customer.email):'')+
  (j.tab==='Pending'?hint('shield',j.state==='Reassignment'?'Before pickup · Replacement requested.':'Awaiting acceptance. Staff cannot confirm on behalf of both parties.'):'')+
  officeGroup(timeline,payment,exception),j.state==='Reassignment'?'Review replacement':null)
 if(id==='A19'){
  if(j.state!=='Reassignment')return page(info+hint('shield','Replacement unavailable.')+exception+timeline)
  return page(info+lines(['Original driver',driver.name],['Replacement','Adil Shah'],['Pickup','14 min'],['Price','₹800 · Unchanged'])+
   workField('reason','Reason','','maxlength="160" placeholder="Why change the driver?"')+workChoice('verified','Customer agreed',false)+
   hint('shield','Hina will lose access. Adil must accept before assignment.')+workBtn('back','Cancel','plain'),'Send replacement request')
 }
 if(id==='A20'){
  const mode=o.signal||(stale?'Stale':'Current')
  return page(adminFilters(['Current','Stale','No GPS'],mode)+(mode==='No GPS'?hint('shield','Location unavailable. Showing trip events only.'):
   div('miniMap',workMap(staffRoutes[0],mode==='Stale'?'stale':'track')+workBtn('A21','','staffMapTap','Open J017 on map'))+
   small(mode==='Stale'?'Last seen 10:42 · Location paused':'Sample location · Just updated'))+
   officeRow('A21','J017 · On hold',driver.name+' · '+jobRoute(j),'truck')+small(bookingText(j.events.at(-1)))+exception,'Trip events')
 }
 if(id==='A21')return page(info+(active?hint('shield','With Imran Raza · Awaiting receiver handover'):'')+staffStream(j.events)+officeGroup(exception,support,payment))
 return page(info+hint('shield','Goods remain with Imran Raza. No handover or payment is confirmed.')+small('Last contact attempt · 11:15')+
  workField('evidence','Evidence','','maxlength="180" placeholder="Contact attempts or callback details"')+
  workField('reason','Reason','','maxlength="160" placeholder="Why is follow-up needed?"')+
  workField('next','Next step','','maxlength="150" placeholder="Retry handover at 11:45"')+small('This adds a private note to handover support. The customer sees a delivery hold notice.')+officeGroup(timeline,support),'Record next step')
}
function bindDispatch(form,go,fail){
 const id=form.dataset.workPage,o=office,j=dispatchJob(id),fields=form.elements

 const back={A17:o.phoneOrder?'A17':'A01',A18:'A17',A19:'A18',A20:'A01',A21:'A18',A22:'A21'}
 let verified=false
 bindAdminActions(form,to=>{
  if(id!=='A17')selectRecord(j.id)
  o.phoneOrder=false;o.contact=null
  if(to==='A17'&&id==='A18')o.filters.A17=j.tab
  go(to)
 },back[id],op=>{
  if(op==='incident'){selectRecord(handoverCase(j.id).id);o.caseMode=null;o.filters.A35='Open';return go('A36')}
  if(op==='verified'){
   verified=!verified
   const b=form.querySelector('[data-work=verified]')
   b.classList.toggle('selected',verified);b.classList.toggle('choice',!verified);b.setAttribute('aria-pressed',verified)
  }else if(op==='reveal'){o.contact=o.contact===j.id?null:j.id;go(id)}
  else if(op==='cancel'){o.phoneOrder=false;go('A17')}
  else if(getJob(op)){selectRecord(op);o.contact=null;go('A18')}
  else if(id==='A17'){o.filters.A17=op;go(id)}
  else if(id==='A20'){o.signal=op;go(id)}
 },()=>{
  if(id==='A17'){
   if(!o.phoneOrder){o.phoneOrder=true;return go(id)}
   const number=fields.callback.value.trim()
   if(!/^\+?\d{7,14}$/.test(number)||!verified)return fail('Check the number and verify the callback.')
   o.phoneOrder=false
   logOffice('Phone','Assisted entry','Callback verified · ending '+number.slice(-4),'A17')
   return go('C02')
  }
  if(id==='A18'&&j.state==='Reassignment'){selectRecord(j.id);return go('A19')}
  if(id==='A20'){selectRecord(j.id);return go('A21')}
  const reason=fields.reason?.value.trim()
  if(id==='A19'&&j.state==='Reassignment'){
   if(!reason||!verified)return fail('Enter a reason and confirm customer consent.')
   if(o.drivers[1].status==='Restricted')return fail('Adil cannot accept new work.')
   selectRecord(j.id);j.driver=null;j.state='Replacement pending'
   j.events.push(supportTime(Date.now())+' · Staff released Hina and requested Adil with customer consent · '+reason)
   logOffice(j.id,'Replacement requested',reason,'A18')
   return go('A18')
  }
  if(id==='A22'){
   const evidence=fields.evidence.value.trim(),next=fields.next.value.trim()
   if(!reason||!evidence||!next)return fail('Enter evidence, a reason and the next step.')
   const note=[evidence,reason,next].join(' · ')
   selectRecord(j.id)
   j.events.push(supportTime(Date.now())+' · Staff follow-up · '+note)
   linkHandover(j.id,note)
   logOffice(j.id,'Follow-up recorded',note,'A21')
   go('A21')
  }
 })
}
