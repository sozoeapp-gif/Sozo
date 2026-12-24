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
const jobRoute=j=>j.stops||(j.route===2?'Depot → Old Town':staffRouteLabel(j.route))
const dispatchJob=id=>id==='A20'||id==='A22'?getJob('J017'):getJob(office.selected.J)||getJob(id==='A19'?'J020':'J017')
const staffStream=items=>div('stack',items.slice().reverse().map(line=>div('panel',small(bookingText(line)))).join(''))
function bindAdminActions(form,go,back,click,submit){
 const id=form.dataset.workPage
 bindOfficeSearch(form)
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='back')return go(backTarget(previewDriver,id,back))
  if(/^A\d\d$/.test(op))return go(op)
  click(op)
 }
 form.onsubmit=e=>{e.preventDefault();e.stopPropagation();submit?.()}
}
function replacementActions(j){
 if(j.state!=='Replacement pending')return ''
 const ready=currentApproval(reviewList(previewDriver)[1])&&office.drivers[1].status!=='Restricted'
 return officeGroup(small('Adil Shah · ₹800 · Sample response'),
  ready?workBtn('acceptReplacement','Simulate driver acceptance','action'):officeRow('reviewAdil','Review Adil’s documents','Approval required','shield'),
  workBtn('declineReplacement','Simulate driver decline','plain'))
}
function recordDispatch(j,label,reason,to){
 j.events.push(supportTime(Date.now())+' · '+label+' · '+reason)
 logOffice(j.id,label,reason,to)
}
function completeCustody(j,returned,note){
 const state=returned?'Returned to sender':'Delivered'
 j.state=state;j.tab='Past'
 const receipt=(returned?'Return receipt · '+j.returnRef:'Receiver receipt · '+j.id)
 recordDispatch(j,state,receipt,'A21')
 const incident=linkHandover(j.id,note)
 incident.resolved=true;incident.waiting=false
 incident.updates.push({at:Date.now(),note:'Support · '+state+'. '+receipt+'. Payment is tracked separately.'})
 const alert=office.alerts.find(a=>a.ref===j.id)
 if(alert){alert.closed=alert.read=true;alert.note=state;alert.to='A21'}
 for(const user of [...office.drivers,...office.customers])if(user.trip===j.id)delete user.trip
 const cash=staffCash.find(x=>x.id===j.id)
 cash.events.push(receipt+' · Balance still pending')
 if(!returned&&!previewDriver.orderRef){
  previewDriver.orderRef=j.id
  previewDriver.terms=newTerms()
  previewDriver.terms.methods={cash:true,upi:false}
 }
 previewDriver.reported=false
}
function dispatchView(id,stale){
 const o=office,j=dispatchJob(id),active=j.tab==='Active',driver=o.drivers[j.driver],customer=o.customers[j.customer]
 const page=(body,action,heading)=>staffPage(id,body,action,heading)
 const info=h(j.id+' · '+j.state)+small(jobRoute(j))
 const ledger=staffCash.find(x=>x.id===j.id)
 const payment=ledger?officeRow('A24','Payment record',(ledger.method||'Cash')+' · ₹'+j.fare+' · '+staffCashStatus(ledger),'cash'):''
 const incident=staffCaseList().find(c=>c.job===j.id&&c.topic==='handover')
 const support=incident?officeRow('incident',incident.id+' · Handover support',caseState(incident),'help'):''
 const exception=active&&j.id==='J017'?officeRow('A22','Review exception','Goods with '+driver.name,'help'):''
 const timeline=officeRow('A21','View trip events',j.id,'time')
 if(id==='A17'){
  if(o.phoneOrder)return page(small('Source · Phone order · Local demo')+workField('callback','Callback number','','type="tel" maxlength="15" placeholder="Customer number"')+hint('shield','Confirm the callback before opening the customer booking form.')+workChoice('verified','Callback verified',false)+workBtn('cancel','Cancel','plain'),'Continue to pickup','Assisted booking')
  const tab=o.filters.A17||'Pending'
  return page(adminFilters(['Pending','Active','Past'],tab)+officeSearch(id,'Booking ID or route',dispatchJobs.filter(x=>x.tab===tab).map(x=>officeRow(x.id,x.id+' · '+x.state,jobRoute(x)+' · ₹'+x.fare,'box'))),'Assisted booking')
 }
 if(id==='A18')return page(info+lines(['Customer',customer.name],['Driver',driver?.name||'Unassigned'],['Load','Cartons'],['Total','₹'+j.fare])+
  workBtn('reveal',o.contact===j.id?'Hide contact':'Reveal contact','plain')+(o.contact===j.id?small(customer.email):'')+
  (j.tab==='Pending'?hint('shield',j.state==='Reassignment'?'Before pickup · Replacement requested.':'Awaiting acceptance. Staff cannot confirm on behalf of both parties.'):'')+
  replacementActions(j)+officeGroup(timeline,payment,exception),j.state==='Reassignment'?'Review replacement':null)
 if(id==='A19'){
  if(j.state!=='Reassignment')return page(info+hint('shield','Replacement unavailable.')+exception+timeline)
  return page(info+lines(['Original driver',driver?.name||'Released'],['Replacement','Adil Shah'],['Pickup','14 min'],['Price','₹800 · Unchanged'])+
   workField('reason','Reason','','maxlength="160" placeholder="Why change the driver?"')+workChoice('verified','Customer agreed',false)+
   hint('shield','Hina will lose access. Adil must accept before assignment.')+workBtn('back','Cancel','plain'),'Send replacement request')
 }
 if(id==='A20'){
  if(!active)return page(info+small('No trips in transit.')+timeline)
  const mode=o.signal||(stale?'Stale':'Current')
  return page(adminFilters(['Current','Stale','No GPS'],mode)+(mode==='No GPS'?hint('shield','Location unavailable. Showing trip events only.'):
   div('miniMap',workMap(staffRoutes[0],mode==='Stale'?'stale':'track')+workBtn('A21','','staffMapTap','Open J017 on map'))+
   small(mode==='Stale'?'Last seen 10:42 · Location paused':'Sample location · Just updated'))+
   officeRow('A21','J017 · '+(j.returnRef?'Returning':'On hold'),driver.name+' · '+jobRoute(j),'truck')+small(bookingText(j.events.at(-1)))+exception,'Trip events')
 }
 if(id==='A21')return page(info+(active?hint('shield',j.id==='J020'?'Before pickup · Adil accepted':j.returnRef?'With Imran Raza · Returning to sender':'With Imran Raza · Awaiting receiver handover'):'')+staffStream(j.events)+officeGroup(exception,support,payment))
 if(!active)return page(info+hint('shield','Custody ended. Payment is separate.')+timeline+payment)
 const outcomes=j.returnRef?['Follow up','Return']:['Follow up','Delivery','Start return']
 const outcome=outcomes.includes(o.outcome)?o.outcome:'Follow up'
 const follow=outcome==='Follow up'
 const label=outcome==='Start return'?'Simulate sender approval':outcome==='Delivery'?'Simulate receiver verification':'Simulate sender receipt'
 return page(info+adminFilters(outcomes,outcome)+(j.returnRef?small(j.returnRef+' · Lake Road → Mill Lane'):'')+hint('shield','Goods remain with Imran Raza. No handover or payment is confirmed.')+small('Last contact attempt · 11:15')+
  workField('evidence','Evidence','','maxlength="180" placeholder="Contact attempts or callback details"')+
  workField('reason','Reason','','maxlength="160" placeholder="Why is follow-up needed?"')+
  (follow?workField('next','Next step','','maxlength="150" placeholder="Retry handover at 11:45"')+small('This adds a private note to handover support. The customer sees a delivery hold notice.'):workChoice('verified',label,false)+small('Local simulation · No actual handover or transfer of funds.'))+officeGroup(timeline,support),follow?'Record next step':outcome==='Start return'?'Confirm return trip':outcome==='Delivery'?'Confirm delivery':'Confirm return receipt')
}
function bindDispatch(form,go,fail){
 const id=form.dataset.workPage,o=office,j=dispatchJob(id),fields=form.elements

 const back={A17:o.phoneOrder?'A17':'A01',A18:'A17',A19:'A18',A20:'A01',A21:'A18',A22:'A21'}
 const version=j.events.length
 const outcome=o.outcome||'Follow up'
 let verified=false
 bindAdminActions(form,to=>{
  if(id!=='A17')selectRecord(j.id)
  o.phoneOrder=false;o.contact=null
  if(to==='A17'&&id==='A18')o.filters.A17=j.tab
  go(to)
 },back[id],op=>{
  if(['Follow up','Delivery','Start return','Return'].includes(op)){
   o.outcome=op;return go(id)
  }
  if(op==='reviewAdil'){selectRecord('DEMO 24');return go('A08')}
  if(op==='acceptReplacement'||op==='declineReplacement'){
   if(j.state!=='Replacement pending'||j.events.length!==version)return fail('Reopen the booking.')
   const accept=op==='acceptReplacement'
   if(accept&&(!currentApproval(reviewList(previewDriver)[1])||o.drivers[1].status==='Restricted'||o.drivers[1].trip))return fail('Adil is unavailable. Review eligibility.')
   j.driver=accept?1:null;j.state=accept?'Assigned before pickup':'Reassignment'
   if(accept){j.tab='Active';o.drivers[1].trip=j.id}
   recordDispatch(j,accept?'Adil accepted':'Adil declined','Replacement · ₹800','A18')
   return go(id)
  }
  if(op==='incident'){selectRecord(staffCaseList().find(c=>c.job===j.id&&c.topic==='handover').id);o.caseMode=null;o.filters.A35='Open';return go('A36')}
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
  if(id==='A19'&&j.state==='Reassignment'&&j.tab==='Pending'&&j.events.length===version){
   if(!reason||!verified)return fail('Enter a reason and confirm customer consent.')
   if(o.drivers[1].status==='Restricted')return fail('Adil cannot accept new work.')
   selectRecord(j.id);j.driver=null;j.state='Replacement pending'
   j.events.push(supportTime(Date.now())+' · Staff released Hina and requested Adil with customer consent · '+reason)
   logOffice(j.id,'Replacement requested',reason,'A18')
   return go('A18')
  }
  if(id==='A22'){
   if(j.tab!=='Active'||version!==j.events.length)return fail('The trip changed. Reopen the latest trip.')
   const evidence=fields.evidence.value.trim(),next=fields.next?.value.trim()
   if(outcome!=='Follow up'){
    if(!evidence||!reason||!verified)return fail('Add evidence, a reason and verification.')
    if(!!j.returnRef!==(outcome==='Return'))return fail('Review the current trip before confirming.')
    const note=evidence+' · '+reason
    selectRecord(j.id);o.outcome=null
    if(outcome==='Start return'){
     j.returnRef='RT-'+j.id;j.state='Return in progress'
     linkHandover(j.id,note)
     recordDispatch(j,'Return authorized',j.returnRef+' · Lake Road → Mill Lane','A21')
    }else completeCustody(j,outcome==='Return',note)
    return go('A21')
   }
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
