// Local cash reports remain unchanged when a reviewer appends a decision.
const ledgerPages=['A23','A24','A25','A26']
const staffCash=[
 {id:'J017',day:'Today',events:['10:22 · Cash agreed']},
 {id:'J016',day:'Yesterday',payer:700,driver:600,events:['11:18 · Delivery confirmed','11:20 · Sender reported ₹700','11:21 · Driver reported ₹600']},
 {id:'J015',day:'Today',payer:600,driver:600,events:['09:31 · Both parties confirmed ₹600']}
]
const staffCashStatus=r=>r.resolved||r.driver!=null&&r.driver===r.payer?'Confirmed':r.driver==null?'Pending':r.flag?'Disputed':'Mismatch'
const staffMismatch=r=>['Mismatch','Disputed'].includes(staffCashStatus(r))
const staffCashRecord=()=>staffCash.find(x=>x.id===office.selected.J)||staffCash[1]
const cashLabel=n=>n==null?'Unreported':'₹'+n
function staffTransactions(){
 return staffCash.filter(x=>(office.period!=='Today'||x.day==='Today')&&(office.payDriver==null||getJob(x.id).driver===office.payDriver))
}
function ledgerView(id){
 const o=office,r=staffCashRecord(),j=getJob(r.id),driver=o.drivers[o.payDriver??0],tab=o.filters.A23||'All'
 const page=(body,action)=>staffPage(id,body,action)
 if(office.roleView==='Reviewer')return page(hint('shield','Payment access requires an administrator.'))
 const reports=x=>lines(['Expected',cashLabel(getJob(x.id).fare)],['Sender',cashLabel(x.payer)],['Driver',cashLabel(x.driver)])
 const row=x=>officeRow(x.id,x.id+' · '+cashLabel(getJob(x.id).fare)+' · '+staffCashStatus(x),x.day+' · '+(x.method||'Cash')+' · '+o.drivers[getJob(x.id).driver].name,'cash')
 if(id==='A23'){
  const list=staffTransactions().filter(x=>tab==='All'||(tab==='Issues'?staffMismatch(x):staffCashStatus(x)==='Pending'))
  return page(adminFilters(['All','Pending','Issues'],tab)+
   (o.payDriver!=null?workBtn('clear',driver.name+' · '+(o.period||'Both days')+' · Clear filter','plain'):'')+
   officeGroup(...list.map(row),list.length?'':small('No transactions here.'),officeRow('summary','Driver earnings','Confirmed collections','cash')))
 }
 if(id==='A26'){
  const list=staffTransactions().filter(x=>o.drivers[getJob(x.id).driver]===driver)
  const confirmed=list.filter(x=>staffCashStatus(x)==='Confirmed'),pending=list.filter(x=>staffCashStatus(x)!=='Confirmed')
  const sum=items=>cashLabel(items.reduce((a,x)=>a+getJob(x.id).fare,0))
  return page(h(driver.name)+small(driver.id+' · Direct payments')+adminFilters(['Today','Both days'],o.period||'Both days')+
   (list.length?lines(['Confirmed',sum(confirmed)],['Unconfirmed',sum(pending)],['Completed',String(list.filter(x=>getJob(x.id).tab==='Past').length)])+officeGroup(...list.map(row)):small('No receipts for this driver.'))+
   officeRow('A05','Change driver','Choose a driver and tap Earnings','truck'),'Open ledger')
 }
 const header=h(r.id+' · Direct '+(r.method||'cash'))+tag(staffCashStatus(r),staffMismatch(r)?'amber':'')+reports(r)
 if(id==='A24'||!staffMismatch(r))return page(header+staffStream(r.events)+officeGroup(officeRow('A18','View booking',j.id,'box'),officeRow('A34','Audit log','','time')),staffMismatch(r)?'Review difference':null)
 return page(header+workField('evidence','Evidence','','maxlength="150" placeholder="Recount or receipt reference"')+
  workField('reason','Reason','','maxlength="160" placeholder="Explain the decision"')+
  workField('amount','Confirmed amount','','inputmode="numeric" placeholder="Amount in rupees"')+
  hint('shield','Demo notice to sender and driver · Confirmed '+(r.method||'cash')+' ₹'+j.fare+'. Both reports stay on file. No money moves.')+
  (r.flag?'':workBtn('flag','Flag dispute','plain'))+workBtn('back','Keep open','plain'),'Record resolution')
}
function bindLedger(form,go,fail){
 const id=form.dataset.workPage,o=office,r=staffCashRecord(),j=getJob(r.id),version=r.events.length

 function record(flag){
  if(office.roleView==='Reviewer')return fail('Administrator required.')
  if(!staffMismatch(r)||r.events.length!==version||flag&&r.flag)return fail('Record changed. Open the latest payment record.')
  const evidence=form.elements.evidence.value.trim(),reason=form.elements.reason.value.trim()
  if(!evidence||!reason)return fail('Enter evidence and a reason.')
  if(!flag&&form.elements.amount.value.trim()!==String(j.fare))return fail('Only the full agreed amount closes this case. Keep a difference open.')
  const label=flag?'Dispute flagged':(r.method||'Cash')+' confirmed ₹'+j.fare
  const note=evidence+' · '+reason
  if(flag)r.flag=true
  else{
   r.resolved=true
   const a=o.alerts.find(x=>x.ref===r.id)
   if(a){a.closed=true;a.read=true;a.note='Resolved';a.to='A24'}
  }
  r.events.push(supportTime(Date.now())+' · Staff · '+label+' · '+note+' · Demo notices for sender and driver')
  if(!flag&&!settleShared(r))return fail('The booking changed. Reopen the payment record.')
  logOffice(r.id,label,note,'A24')
  go('A24')
 }
 bindAdminActions(form,to=>{if(id==='A24'||id==='A25')selectRecord(r.id);go(to)},({A23:'A01',A24:'A23',A25:'A24',A26:'A23'})[id],op=>{
  if(op==='flag')return record(true)
  if(op==='summary'){o.payDriver??=0;return go('A26')}
  if(op==='clear'){o.period=null;o.payDriver=null;return go(id)}
  if(getJob(op)){selectRecord(op);return go('A24')}
  if(id==='A26')o.period=op
  else o.filters.A23=op
  go(id)
 },()=>{
  if(id==='A26'){o.payDriver??=0;o.filters.A23='All';return go('A23')}
  if(id==='A24'&&staffMismatch(r)){selectRecord(r.id);return go('A25')}
  if(id==='A25'&&staffMismatch(r))record(false)
 })
}

function paymentReport(owner,s,next){
 const id=owner.orderRef??='J'+(++office.sequence)
 const method=owner.method||'Cash'
 const vehicle=demoCarriers[s.carrier||'mini']
 let driver=office.drivers.findIndex(x=>x.id===vehicle.plate)
 if(driver<0)driver=office.drivers.push({id:vehicle.plate,name:vehicle.name,vehicle:vehicle.vehicle,kg:vehicleTypes[vehicle.type].kg,status:'Offline',sample:true})-1
 let row=staffCash.find(x=>x.id===id)
 if(!row){
  row={id,day:'Today',events:[],method}
  staffCash.push(row)
  if(!getJob(id))dispatchJobs.push({id,driver,customer:0,tab:'Past',state:'Delivered',route:0,stops:workLabel(s),fare:s.fee,events:['Delivery verified']})
 }
 if(staffCashStatus(row)==='Confirmed')return false
 owner.ledger=row
 row.method=method
 row.payer=s.fee
 row.events.push(supportTime(Date.now())+' · '+(next==='paid'?'Sender reported ₹'+s.fee:'Driver reported ₹'+owner.received))
 if(next!=='paid')row.driver=owner.received
 if(next==='issue'&&!office.alerts.some(a=>a.ref===id&&!a.closed))office.alerts.unshift({name:'Payment mismatch',ref:id,note:method,to:'A25'})
 if(next==='done')for(const a of office.alerts)if(a.ref===id){a.closed=true;a.read=true;a.to='A24';a.note='Resolved'}
 return true
}
function driverReceipts(week,owner){
 const index=Math.max(0,office.drivers.findIndex(x=>x.id===demoCarriers[owner.assignment?.carrier]?.plate))
 return staffCash.filter(x=>getJob(x.id).driver===index&&(week||x.day==='Today')).map(x=>{
  const j=getJob(x.id),confirmed=staffCashStatus(x)==='Confirmed'
  return {id:x.id,from:x.id,to:jobRoute(j),fee:j.fare,paid:confirmed?j.fare:0,method:x.method||'Cash'}
 }).reverse()
}
function settleShared(row){
 const owner=previewDriver.ledger===row?previewDriver:office.guided?.ledger===row?office.guided:null
 if(!owner)return true
 if(owner===previewDriver){
  owner.paymentStep='done';owner.transaction=null;states.C24=states.D37=false
 }else{
  owner.transaction=null;owner.step='done';owner.collectedAt=Date.now();owner.log.unshift('Admin · Payment confirmed')
  if(office.saveGuided()===false)return false
 }
 return true
}
