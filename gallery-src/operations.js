// Session-only staff examples. Operations never changes real accounts.
const officePages=['A01','A02','A03','A04','A05','A06','A34']
const office={
 sequence:100,
 customers:[
  {name:'Aarif Khan',id:'C104',email:'aarif@example.com',status:'Active',trip:'J017',completed:4},
  {name:'Sara Mir',id:'C103',email:'sara@example.com',status:'Active',completed:3},
  {name:'Tariq Ali',id:'C102',email:'tariq@example.com',status:'Restricted',completed:0}
 ],
 drivers:[
  {name:'Imran Raza',id:'DEMO 17',status:'Online',trip:'J017',vehicle:'Mini truck',kg:750},
  {name:'Adil Shah',id:'DEMO 24',status:'Offline',vehicle:'Pickup',kg:500},
  {name:'Hina Ali',id:'DEMO 75',status:'Offline',vehicle:'Mini truck',kg:750},
  {name:'Yasir Mir',id:'DEMO 20',status:'Offline',vehicle:'Mini truck',kg:750}
 ],
 alerts:[
  {name:'Delivery on hold',ref:'J017',note:'Receiver unavailable',to:'A22'},
  {name:'Cash mismatch',ref:'J016',note:'₹100 difference',to:'A25'},
  {name:'Application updated',ref:'DEMO 17',note:'Imran Raza',to:'A08',read:true,closed:true}
 ],
 audit:[],filters:{},queries:{},customer:0,driver:0,selected:{}
}
function logOffice(ref,action,reason,to){
 office.audit.unshift({ref,action,reason,to,at:Date.now()})
}
function staffPage(id,body,action,heading=names[id]){
 const left=id==='A01'?logo:workBtn('back',icon('back'),'backBtn','Back')
 const top=div('head pair',left+div('flex',(id==='A01'?'':workBtn('A01','Operations','plain'))+workBtn('A02',icon('bell'),'inbox','Alerts')))
 const bottom=action?div('foot','<button type="submit" class="action">'+action+'</button>'):''
 return workPage(id,heading,'',null,'',top+div('scroller pad stack task',title(heading)+body+'<small role="alert" hidden></small>')+bottom)
}
const officeRow=(to,label,note='',symbol='doc')=>workRow(to,symbol,label,note)
const officeGroup=(...rows)=>div('tools noticeList',rows.join(''))
function officeSearch(id,label,rows){
 const input=workField('query',label,office.queries[id]||'','type="search" placeholder="Search"')
 return input+div('tools noticeList officeResults',rows.join(''))+'<small data-empty hidden>No matching records.</small>'
}
function selectRecord(ref){
 const o=office
 if(/^DEMO /.test(ref)){
  const index=o.drivers.findIndex(x=>x.id===ref)
  if(index>=0){
   o.driver=index
   Object.assign(reviewSelection(previewDriver),{index,snapshot:null,file:1,filter:'all'})
  }
 }else if(ref.startsWith('C'))o.customer=Math.max(0,o.customers.findIndex(c=>c.id===ref))
 else o.selected[/^[LR]/.test(ref)?'L':ref[0]]=ref
}
function officeView(id){
 const o=office,d=id==='A05'||id==='A06',rows=d?o.drivers:o.customers
 const user=rows[d?o.driver:o.customer]
 const page=(body,action,name)=>staffPage(id,body,action,name)
 const waiting=reviewList(previewDriver).filter(x=>x.application==='pending').length
 if(id==='A01'){
  const alerts=o.alerts.filter(a=>!a.closed).length
  return page(small('Local demo · Staff queues')+officeGroup(
   officeRow('A02','Alerts',alerts+' need attention','bell'),
   officeRow('A07','Driver verification',waiting+' waiting','shield'),
   officeRow('A17','Bookings',dispatchJobs.filter(x=>x.tab==='Pending').length+' pending','box'),
   officeRow('A20','Live trips',getJob('J017').tab==='Active'?'1 active trip':'No trips in transit','truck'),
   officeRow('A23','Payments',staffCash.some(staffMismatch)?staffCash.filter(staffMismatch).length+' to review':'No discrepancies','cash'),
   officeRow('A35','Support',staffCaseList().filter(x=>!x.resolved).length+' open','help'))+
   h('People')+officeGroup(officeRow('A03','Customers',o.customers.length+' accounts','user'),officeRow('A05','Drivers',o.drivers.length+' accounts','truck'))+
   h('Manage')+officeGroup(officeRow('A12','Listings and loads','','box'),officeRow('A15','Routes','','route'),officeRow('A27','Configuration','','gear'),officeRow('A34','Audit log','','time')),'','Operations')
 }
 if(id==='A02'){
  const alerts=closed=>o.alerts.map((a,i)=>!!a.closed===closed?officeRow('alert-'+i,(a.read?'':'● ')+a.name,a.ref+' · '+a.note,'bell'):'').join('')
  return page(h('Needs attention')+officeGroup(alerts(false)||small('No open alerts.'))+h('Earlier')+officeGroup(alerts(true)||small('No earlier alerts.'))+workBtn('readAll','Mark all read','plain'))
 }
 if(id==='A03'||id==='A05'){
  const tab=o.filters[id]||'All'
  const items=rows.map((r,i)=>tab==='All'||r.status===tab?officeRow('person-'+i,r.name,r.id+' · '+r.status,d?'truck':'user'):'')
  return page(adminFilters(d?['All','Online','Offline']:['All','Active','Restricted'],tab)+
   officeSearch(id,d?'Driver or plate':'Name or customer ID',items)+(d?officeRow('A07','Driver verification',waiting+' waiting','shield'):''))
 }
 if(id==='A34')return page(small('Read-only · Current demo session')+
  officeSearch(id,'Record or reviewer',o.audit.map((event,i)=>officeRow('audit-'+i,bookingText(event.ref+' · '+event.action),
   'Sozo Reviewer · '+supportTime(event.at)+' · '+bookingText(event.reason),'time'))))
 const restricted=user.status==='Restricted'
 const affected=user.trip?hint('shield','The active delivery stays assigned. This change affects future bookings only.'):''
 const label=restricted?'Restore access':d?'Suspend new jobs':'Restrict account'
 const info=pair(avatar(profileInitials(user.name)),tag(user.status,restricted?'amber':''))+h(user.name)+small(user.id+' · '+(d?user.vehicle:user.email))
 if(o.confirm===id)return page(info+affected+workField('reason','Reason','','maxlength="180" placeholder="Explain the change"')+workBtn('cancel','Cancel','plain'),'Confirm change',label)
 return page(info+(d?pair(h('Capacity'),small(user.kg+' kg')):pair(h('Completed'),small(String(user.completed))))+
  (user.trip?officeRow('trip',user.trip+' · Active delivery',jobRoute(getJob(user.trip)),'box'):'')+
  (d?officeGroup(user.sample?'':officeRow('application','Application','Review documents'),user.sample?'':officeRow('history','Review history','','time'),officeRow('earnings','Earnings','','cash')):
   user.trip?officeRow('case','H04 · Damaged carton','View case','help'):'')+
  workBtn('change',label,'plain')+officeRow('A34','Audit log','','time'))
}
function bindOffice(form,go,fail){
 const id=form.dataset.workPage,o=office,d=id==='A05'||id==='A06'
 const person=d?o.drivers[o.driver]:o.customers[o.customer]
 bindOfficeSearch(form)
 const back={A02:'A01',A03:'A01',A04:'A03',A05:'A01',A06:'A05',A34:'A01'}
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='cancel'||op==='back'&&o.confirm===id){o.confirm=null;return go(id)}
  if(op==='back')return go(backTarget(previewDriver,id,back[id]||'A01'))
  if(op==='readAll'){o.alerts.forEach(a=>a.read=true);return go(id)}
  if(['All','Active','Restricted','Online','Offline'].includes(op)){o.filters[id]=op;return go(id)}
  const [type,index]=op.split('-')
  if(type==='person'){o.confirm=null;selectRecord((d?o.drivers:o.customers)[+index].id);return go(d?'A06':'A04')}
  if(type==='alert'||type==='audit'){
   const event=(type==='alert'?o.alerts:o.audit)[+index]
   if(type==='alert')event.read=true
   selectRecord(event.ref)
   return go(event.to)
  }
  if(op==='change'){o.confirm=id;return go(id)}
  if(op==='trip'){selectRecord(person.trip);return go('A18')}
  if(op==='case'){selectRecord('H04');return go('A36')}
  if(['application','history','earnings'].includes(op)){
   selectRecord(person.id)
   if(op==='earnings'){o.payDriver=o.driver;o.period=null}
   return go(({application:'A08',history:'A11',earnings:'A26'})[op])
  }
  if(op==='A35')o.filters.A35='Open'
  if(op==='A23'){o.payDriver=null;o.period=null;o.filters.A23=staffCash.some(staffMismatch)?'Issues':'All'}
  if(op==='A07'){reviewSelection(previewDriver).tab='Waiting';states.A07=false}
  if(/^A\d\d$/.test(op)){o.confirm=null;return go(op)}
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  if(!['A04','A06'].includes(id)||o.confirm!==id)return
  const reason=form.elements.reason.value.trim()
  if(!reason)return fail('Enter a reason first.')
  person.status=person.status==='Restricted'?(d?'Offline':'Active'):'Restricted'
  logOffice(person.id,person.status==='Restricted'?'Access restricted':'Access restored',reason,id)
  o.confirm=null;go(id)
 }
}

function bindOfficeSearch(form){
 const id=form.dataset.workPage,o=office
 const search=form.elements.query
 if(search){
  search.oninput=()=>{
   o.queries[id]=search.value
   const query=search.value.trim().toLowerCase()
   let count=0
   for(const b of form.querySelectorAll('.officeResults > *')){
    b.hidden=!b.textContent.toLowerCase().includes(query)
    if(!b.hidden)count++
   }
   form.querySelector('[data-empty]').hidden=count>0
  }
  search.oninput()
 }
}
