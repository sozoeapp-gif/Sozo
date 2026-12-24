const caseAdminPages=['A35','A36']
const staffCases=[
 {id:'H04',topic:'damage',job:'J017',updates:[{note:'One carton was dented at delivery.',at:Date.now()}]},
 {id:'H03',topic:'payment',job:'J016',updates:[{note:'The cash receipt and driver report differ.',at:Date.now()-86400000}]}
]
function roleCases(s){
 return [...(s?.supportCases?.Customer||[]),...(s?.supportCases?.Driver||[])]
}
const staffCaseList=()=>[...roleCases(office.guided),...staffCases]
const nextCaseId=()=>'H'+String(Math.max(4,...staffCaseList().map(c=>Number(c.id.slice(1))))+1).padStart(2,'0')
const handoverCase=job=>staffCaseList().find(x=>x.job===job&&x.topic==='handover'&&!x.resolved)
function linkHandover(job,note){
 const list=staffCaseList()
 let c=handoverCase(job)
 if(!c){
  const next=Math.max(...list.map(x=>Number(x.id.slice(1))),0)+1
  c={id:'H'+String(next).padStart(2,'0'),topic:'handover',job,updates:[{note:'Delivery is on hold. Support is checking the handover.',at:Date.now()}]}
  staffCases.unshift(c)
  logOffice(c.id,'Handover case opened',job,'A36')
 }
 ;(c.notes??=[]).push(note)
 return c
}
const staffCase=()=>staffCaseList().find(x=>x.id===(office.selected.H||'H04'))||staffCaseList()[0]
const caseTitle=c=>c.id+' · '+(c.id==='H04'?'Damaged carton':c.id==='H03'?'Missing cash':supportTopics[c.topic])
const caseState=c=>c.resolved?'Resolved':c.waiting?'Waiting for reply':c.owner?'Under review':'Unassigned'
function caseAdminView(id){
 const c=staffCase(),tab=office.filters.A35||'Open'
 if(id==='A35'){
  const list=staffCaseList().filter(x=>!!x.resolved===(tab==='Closed')).sort((a,b)=>Number(b.topic==='handover')-Number(a.topic==='handover'))
  return staffPage(id,adminFilters(['Open','Closed'],tab)+officeGroup(...list.map(x=>officeRow(x.id,caseTitle(x),(x.job||'Account')+' · '+caseState(x)+' · '+supportTime(x.updates.at(-1).at),'help')),list.length?'':small('No cases in this section.')))
 }
 const blocked=c.topic==='handover'&&getJob(c.job)?.tab==='Active'
 const mode=blocked&&office.caseMode==='Resolve'?'Reply':office.caseMode||'Reply'
 const linked=(c.topic==='payment'&&staffCash.some(x=>x.id===c.job))?officeRow('cash','Payment review',c.job,'cash'):c.job==='J017'?officeGroup(officeRow('trip','Trip events','J017','time'),officeRow('issue','Delivery exception','Receiver unavailable','help')):''
 const details=h(caseTitle(c))+small((c.author||'Customer')+' · '+(c.job||'Account')+' · '+caseState(c))+
  c.updates.map(u=>div('panel stack',small(supportTime(u.at))+div('caseNote',bookingText(u.note))+(u.file?small(bookingText(u.file.name)):''))).join('')+
  (c.notes||[]).map(n=>hint('shield','Internal · '+bookingText(n))).join('')+linked+officeRow('preview',c.author==='Driver'?'Driver view':'Customer view','S23 · Public replies only','user')
 if(c.resolved||!c.owner)return staffPage(id,details,c.resolved?null:'Claim case')
 return staffPage(id,details+(blocked?hint('shield','Keep open until a verified handover or return.'):'')+adminFilters(blocked?['Reply','Note']:['Reply','Note','Resolve'],mode)+
  workField('message',mode==='Note'?'Internal note':'Public reply','','maxlength="300" placeholder="'+(mode==='Note'?'Only staff can see this':'Write a reply')+'"')+
  (mode==='Resolve'?workField('reason','Resolution reason','','maxlength="180" placeholder="Explain the outcome"')+small('Closing support leaves the booking and cash records unchanged.'):''),
  ({Reply:'Request information',Note:'Save private note',Resolve:'Resolve case'})[mode])
}
function bindCaseAdmin(form,go,fail){
 const id=form.dataset.workPage,c=staffCase(),o=office,mode=o.caseMode||'Reply'
 const version=()=>[c.owner,c.resolved,c.updates.length,c.notes?.length].join('/')
 const seen=version()
 bindAdminActions(form,to=>{o.caseMode=null;go(to)},id==='A35'?'A01':'A35',op=>{
  if(op==='Open'||op==='Closed'){o.filters.A35=op;return go(id)}
  if(op.startsWith('H')){selectRecord(op);o.caseMode=null;return go('A36')}
  if(op==='preview'){office.previewCase=true;previewDriver.caseId=c.id;selectRecord(c.id);return go('S23')}
  if(['cash','issue','trip'].includes(op)){
   selectRecord(c.job)
   return go(op==='cash'?staffMismatch(staffCash.find(x=>x.id===c.job))?'A25':'A24':op==='trip'?'A21':'A22')
  }
  o.caseMode=op;go(id)
 },()=>{
  if(id!=='A36'||c.resolved)return
  if(seen!==version())return fail('Case changed. Reopen the latest version.')
  const message=form.elements.message?.value.trim(),reason=form.elements.reason?.value.trim()
  if(!c.owner){c.owner='Sozo Reviewer';logOffice(c.id,'Case claimed',caseTitle(c),'A36')}
  else{
   if(!message||mode==='Resolve'&&!reason)return fail('Complete the required fields.')
   if(mode==='Resolve'&&c.topic==='handover'&&getJob(c.job)?.tab==='Active')return fail('Verify handover or return first.')
   if(mode==='Resolve'&&c.topic==='payment'&&staffCash.some(x=>x.id===c.job&&staffMismatch(x)))return fail('Review the cash mismatch first.')
   if(mode==='Note')(c.notes??=[]).push(message)
   else{
    c.resolved=mode==='Resolve';c.waiting=!c.resolved
    c.updates.push({at:Date.now(),note:'Support · '+message})
    if(c.resolved)o.filters.A35='Closed'
   }
   logOffice(c.id,mode==='Note'?'Private note added':c.resolved?'Case resolved':'Information requested',reason||'Staff update','A36')
  }
  if(roleCases(o.guided).includes(c)&&o.saveGuided()===false)return fail('Case changed. Reopen the latest version.')
  o.caseMode=null;selectRecord(c.id);go(id)
 })
}
