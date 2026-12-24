// Direct gallery links offer independent examples until a driver actually submits.
const driverStatusPages=['D08','D09','D10','D11','D40']
const statusRoute=r=>r.application==='pending'?'D08':r.application==='fix'?'D09':'D10'
function standaloneDriver(id){
 const r=sampleApplication('Imran Raza',0)
 r.personalDone=r.vehicleDone=true
 if(id==='D09')Object.assign(r,decideDriver(r,r.revision,'Correction requested',1))
 else if(id!=='D08'){
  r.inspected=[0,1,2,3]
  Object.assign(r,decideDriver(r,r.revision,'Approved'))
 }
 return r
}
function connectApplication(r){
 Object.assign(galleryDriver,r,{personalDone:true,vehicleDone:true,plate:17})
 reviewList(previewDriver)[0]=galleryDriver
 Object.assign(reviewSelection(previewDriver),{index:0,file:galleryDriver.replaceIndex??1,filter:'all',snapshot:null,tab:reviewTab(galleryDriver)})
 states.D11=false
}
function gallerySubmission(){
 const patch=submitDriver(galleryDriver)
 if(patch)connectApplication(patch)
 inspect(statusRoute(galleryDriver),'D07')
}
function galleryEligible(){
 return office.drivers[0].status!=='Restricted'&&(!galleryDriver.revision||currentApproval(galleryDriver))
}
function driverStatusView(id,online){
 const r=galleryDriver.revision?galleryDriver:standaloneDriver(id)
 const page=(name,body,action)=>workPage(id,name,body,action)
 const help=workRow('S21','user','Get help','')
 const history=workRow('history','doc','View application','Submission '+r.revision)
 if(id==='D11'&&office.drivers[0].status==='Restricted')return page('New work paused',hint('shield','Existing deliveries remain available.')+workRow('D28','truck','My jobs','')+help)
 if(id==='D11'&&currentApproval(r)){
  const home=driverHome(workBtn,online,online?{title:'New request',route:routeLine,fee:700,target:'D26'}:null,undefined,r.submittedTruck)
  return home.replace('<div class="app ','<form data-work-page="D11" class="app workPage ').replace(/<\/div>$/,'</form>')
 }
 if(id==='D40'){
  const expired=invalidDocument(r)
  return page('Vehicle documents',carInfo('Mini truck · DEMO 17',r.submittedTruck?truckSummary(r.submittedTruck):undefined)+driverFiles.map((name,i)=>workRow('renew-'+i,'doc',name,documentLabel(r,i))).join('')+
   small(reviewedDriver(r)?'Choose a document to replace. New work pauses during review.':'Wait for approval or follow the requested correction.')+(currentApproval(r)?workBtn('expire','Simulate expiry','plain'):'')+workRow('D11','truck','Work dashboard',''),reviewedDriver(r)?'Update '+driverFiles[expired<0?2:expired].toLowerCase():'View application status')
 }
 if(id==='D08'&&r.application==='pending')return page('Application in review',art(true)+tag('Under review','amber')+h('Documents submitted')+small('New work stays locked until approval.')+officeGroup(history,help),'Review as admin')
 if(id==='D09'&&r.application==='fix')return page('One file needs a fix',art(true)+h(driverFiles[r.replaceIndex])+div('caseNote',bookingText(r.reason))+small('The other three files are retained.')+history,'Replace file')
 if(id==='D10'&&r.application==='rejected')return page('Application rejected',art(true)+div('caseNote',bookingText(r.reason))+history+help)
 if(!currentApproval(r))return page('Application status',art(true)+h(reviewedDriver(r)?'Renewal required':r.application==='pending'?'Under review':r.application==='fix'?'Correction requested':'Rejected')+small('New work is unavailable.')+help,'View status')
 return page('You’re approved',div('photo driver','')+tag('Verified')+h('Welcome, '+reviewerName(r))+workRow('D40','truck','Mini truck','DEMO 17')+small('You can go online when you’re ready to take jobs.'),'Open Work')
}
function bindDriverStatus(form,go){
 const id=form.dataset.workPage
 const record=()=>galleryDriver.revision?galleryDriver:standaloneDriver(id)
 function replace(i){
  const r=record()
  if(!reviewedDriver(r))return go(statusRoute(r))
  if(reviewList(previewDriver)[0]===galleryDriver)reviewList(previewDriver)[0]=structuredClone(r)
  Object.assign(galleryDriver,{...r,docs:r.docs.slice(),driverDraft:{...r.driverDraft},application:'fix',replaceIndex:i,fileIndex:i,reason:driverFiles[i]+' renewal',online:false})
  galleryDriver.docs[i]=false
  go('D05')
 }
 function review(to){
  if(!galleryDriver.revision)connectApplication(record())
  selectRecord('DEMO 17');go(to)
 }
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='expire'&&currentApproval(record())){
   const r=record()
   connectApplication({...r,documentUntil:r.documentUntil.map((until,i)=>i===2?Date.now()-1:until)})
   previewDriver.published=false;galleryDriver.online=false;go(id);return
  }
  if(op==='history')return review('A11')
  if(op.startsWith('renew-'))return replace(Number(op.slice(6)))
  if(op==='toggle'){if(galleryEligible()){states.D11=!states.D11;galleryDriver.online=states.D11};return go('D11')}
  if(op==='back')return go(backTarget(previewDriver,id,id==='D40'?'S14':'D01'))
  go(op)
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  const r=record()
  if(id==='D40')return reviewedDriver(r)?replace(invalidDocument(r)<0?2:invalidDocument(r)):go(statusRoute(r))
  if(id==='D08'&&r.application==='pending')return review('A08')
  if(id==='D09'&&r.application==='fix'){
   if(!galleryDriver.revision)Object.assign(galleryDriver,r)
   galleryDriver.fileIndex=r.replaceIndex
   return go('D05')
  }
  if(currentApproval(r)){if(!galleryDriver.revision)connectApplication(r);return go('D11')}
  go(reviewedDriver(r)?'D40':statusRoute(r))
 }
}
