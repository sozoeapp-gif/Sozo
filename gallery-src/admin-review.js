// A07–A11 use the same decision checks as the guided driver application.
const reviewPages=['A07','A08','A09','A10','A11']
const reviewTabs=['Waiting','Returned','Done']
const reviewTab=r=>r.application==='pending'?'Waiting':r.application==='fix'?'Returned':'Done'
const reviewNames=['Imran Raza','Adil Shah','Hina Ali','Yasir Mir']
const reviewChoices=['Approved','Correction requested','Rejected']
function sampleApplication(name,i){
 const r={driverDraft:{fullName:name},plate:[17,24,75,20][i],application:'draft',docs:driverFiles.map(()=>true)}
 Object.assign(r,submitDriver(r))
 if(i===0){
  Object.assign(r,decideDriver(r,1,'Correction requested',1))
  r.docs[1]=true
  Object.assign(r,submitDriver(r))
  r.inspected=[0,2,3]
 }
 return r
}
function reviewList(s){
 if(s===previewDriver)return s.applications??=reviewNames.map(sampleApplication)
 return s.revision?[s]:[]
}
const reviewUI=new WeakMap()
function reviewSelection(s){
 if(!reviewUI.has(s))reviewUI.set(s,{index:0,file:1,filter:'all'})
 return reviewUI.get(s)
}
const reviewerName=r=>bookingText(r.driverDraft?.fullName||'Imran Raza')
const reviewTruck=(r,t=r.submittedTruck)=>t&&(!r.plate||r.plate===17)?small(truckSummary(t)):''
function reviewSummary(r){
 return div('panel stack',pair(h(reviewerName(r)),tag(reviewTab(r)))+small('DEMO '+(r.plate||17)+' · Submission '+r.revision)+reviewTruck(r))
}
function adminFilters(tabs,selected){
 return div('options',tabs.map(t=>workBtn(t,t,t===selected?'on':'').replace('<button','<button aria-pressed="'+(t===selected)+'"')).join(''))
}
function approvalReady(r){
 return !!decideDriver(r,r.revision,'Approved')
}
function reviewView(id,s,empty){
 const list=reviewList(s),ui=reviewSelection(s),r=list[ui.index]
 const tab=ui.tab||(r?reviewTab(r):'Waiting')
 const page=(heading,body,action)=>workPage(id,heading,body,action)
 if(!reviewerCan('review'))return page('Review unavailable',hint('shield','Document review access is disabled.')+workBtn('A27',s===previewDriver?'Back to configuration':'Back to roles','plain'))
 if(id==='A07'||!r){
  const rows=list.map((row,i)=>reviewTab(row)!==tab||empty?'':workRow('review-'+i,'user',reviewerName(row),
    'DEMO '+(row.plate||17)+(i===0&&row.submittedTruck?' · '+row.submittedTruck.kg+' kg':'')+' · '+(row.application==='pending'?row.revision>1?'Resubmitted':'New application':row.reviewHistory?.at(-1)?.outcome||row.application))).join('')
  return page('Verification queue',adminFilters(reviewTabs,tab)+(rows?div('tools noticeList',rows):div('emptyArt',art())+h(tab==='Waiting'?'All caught up':'No applications')+small('No files in this section.')))
 }
 const pending=r.application==='pending',i=ui.file
 const history=r.reviewHistory||[],snap=history[ui.snapshot]
 const details=reviewSummary(r)
 if(id==='A08'){
  const rows=driverFiles.slice(0,requiredFiles(r)).map((name,n)=>{
   const checked=r.inspected?.includes(n)
   const label=!r.docs[n]?'Requested':invalidDocument(r)===n?'Expired':checked?'Checked':'Review'
   return workBtn('file-'+n,icon('doc')+div('grow',name)+tag(label,checked?'':'amber')+icon('right'),'tool')
  }).join('')
  const actions=pending?workBtn('approve','Approve driver','action').replace('<button',approvalReady(r)?'<button':'<button disabled')+
   workBtn('reject','Decline application','plain'):small(bookingText(r.reason||'Decision recorded.'))
  return page('Application review',details+div('tools',rows)+workBtn('history','Review history','plain')+actions+workBtn('queue','Verification queue','plain'))
 }
 if(id==='A09'){
  const version=(snap||r).versions?.[i]||(snap||r).revision
  const status=snap?'Historical copy · Read only':!r.docs[i]?'Replacement requested':'Sample file'
  const canCheck=!snap&&pending&&i<requiredFiles(r)
  return page(driverFiles[i],div('documentPreview',art(true)+h('Version '+version))+h(reviewerName(r))+
   (snap?reviewTruck(r,snap.truck||null):reviewTruck(r))+small(status)+small(documentLabel(snap||r,i))+
   (canCheck&&reviewerCan('corrections')?workBtn('correct',invalidDocument(r)===i?'Request renewal':'Request clearer image','plain'):''),
   canCheck?'Mark checked':snap?'Back to history':'Back to application')
 }
 if(id==='A10'){
  if(!pending)return page('Decision recorded',details+small(bookingText(r.reason||'Driver approved.')),'Review history')
  const choice=ui.choice??0
  const labels=['Approve driver','Request correction','Decline application']
  const defaults=['The driver can now go online.',driverFiles[i]+(invalidDocument(r)===i?' needs renewal.':' needs a clearer image.'),'Vehicle details do not match the application.']
  return page('Driver decision',details+labels.map((label,n)=>n===1&&!reviewerCan('corrections')?'':workChoice('choose-'+n,label,n===choice)).join('')+
   (choice===1?workPick('document','Document'):'')+
   (choice?workField('reason','Reason',ui.reason??defaults[choice],'maxlength="180"'):hint('shield',approvalReady(r)?'All four files checked.':'Review all required files before approval.'))+
   div('panel stack',small('Message to driver')+'<div data-note>'+bookingText(ui.reason??defaults[choice])+'</div>'),
   'Confirm decision').replace('<button type="submit"',!choice&&!approvalReady(r)?'<button disabled type="submit"':'<button type="submit"')
 }
 const rows=history.map((item,index)=>{
  const files=driverFiles.slice(0,requiredFiles(r)).map((name,n)=>ui.filter==='all'||Number(ui.filter)===n?
   workRow('snapshot-'+index+'-'+n,'doc',name,'Version '+(item.versions?.[n]||item.revision)):'').join('')
  return div('panel stack',h('Submission '+item.revision+' · '+bookingText(item.outcome))+
   reviewTruck(r,item.truck||null)+small(item.outcome==='Submitted'?'Driver':'Sozo Reviewer')+(item.reason?small(bookingText(item.reason)):'')+div('tools',files))
 }).reverse().join('')
 return page('Review history',h(reviewerName(r))+(s===previewDriver&&ui.index===0?workBtn('driverStatus','View driver status','plain'):'')+workPick('document','Document')+(rows||small('No recorded decisions yet.')))
}
function bindReview(form,s,go,fail){
 const ui=reviewSelection(s),id=form.dataset.workPage,demo=s===previewDriver
 const r=reviewList(s)[ui.index],revision=r?.revision
 const toQueue=()=>go('A07')
 const start=choice=>{if(choice===1&&!reviewerCan('corrections'))return fail('Corrections disabled.');ui.choice=choice;delete ui.reason;go('A10')}
 const picker=form.elements.document
 if(picker){
  const options=Object.fromEntries(driverFiles.slice(0,requiredFiles(r)).map((name,i)=>[String(i),name]))
  picker.value=id==='A11'?ui.filter:String(ui.file)
  bindPicker(picker,id==='A11'?{...options,all:'All files'}:options,()=>{
   if(id==='A11')ui.filter=picker.value
   else{ui.file=Number(picker.value);delete ui.reason}
   go(id)
  })
 }
 const reason=form.elements.reason
 if(reason)reason.oninput=()=>{ui.reason=reason.value;form.querySelector('[data-note]').textContent=reason.value}
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(!reviewerCan('review'))return go(demo?'A27':'roles')
  if(op==='back'){
   if(id==='A07'||!r)return go(backTarget(s,id,demo?'A01':'roles'))
   if(id==='A08')return go(backTarget(s,id,'A07'))
   if(id==='A11')return go(backTarget(s,id,'A08'))
   return go(id==='A09'&&ui.snapshot!=null?'A11':'A08')
  }
  if(reviewTabs.includes(op)){ui.tab=op;return toQueue()}
  const [action,a,b]=op.split('-')
  if(action==='review'){
   Object.assign(ui,{index:+a,file:1,filter:'all',snapshot:null})
   return go('A08')
  }
  if(action==='file'){ui.file=+a;ui.snapshot=null;return go('A09')}
  if(action==='snapshot'){ui.snapshot=+a;ui.file=+b;return go('A09')}
  if(action==='choose')return start(+a)
  if(op==='driverStatus'&&demo&&ui.index===0){connectApplication(r);return go(statusRoute(r))}
  if(op==='queue')return toQueue()
  if(op==='history')return go('A11')
  if(op==='approve')return start(0)
  if(op==='correct')return start(1)
  if(op==='reject')return start(2)
 }
 form.onsubmit=e=>{
  e.stopPropagation();e.preventDefault()
  if(!r||!reviewerCan('review'))return
  if(id==='A09'){
   if(ui.snapshot!=null)return go('A11')
   if(r.application==='pending')r.inspected=Array.from(new Set([...(r.inspected||[]),ui.file]))
   return go('A08')
  }
  if(id!=='A10')return
  if(r.application!=='pending')return go('A11')
  const choice=ui.choice??0
  if(choice===1&&(!reviewerCan('corrections')||ui.file>=requiredFiles(r)))return fail('Choose a required file with correction access.')
  const patch=decideDriver(r,revision,reviewChoices[choice],ui.file)
  if(!patch)return fail('Check the current submission and all required documents first.')
  if(choice){
   if(!reason?.value.trim())return fail('Enter a reason for the driver.')
   patch.reason=reason.value.trim()
   patch.reviewHistory.at(-1).reason=patch.reason
  }
  Object.assign(r,patch)
  if(demo&&ui.index===0){
   if(!galleryDriver.revision)connectApplication(r)
   if(currentApproval(r)&&r.submittedTruck)office.drivers[0].kg=r.submittedTruck.kg
   states.D11=false;previewDriver.published=false
  }
  if(demo)logOffice('DEMO '+r.plate,reviewChoices[choice],patch.reason||'All files checked','A11')
  ui.tab=reviewTab(r)
  go(demo?'A11':'decision')
 }
}
