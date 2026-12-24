// Help uses sample cases. No contact or file leaves the device.
const supportPages=['S21','S22','S23']
const supportTopics={damage:'Damaged item',delay:'Delivery delay',handover:'Handover problem',payment:'Payment issue',access:'Account access',other:'Other'}
const supportTime=at=>new Date(at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
function supportContext(s,role){
 const guest=role==='Guest',demo=s===previewDriver
 const pool=demo?staffCases:roleCases(s)
 const cases=guest?s.supportCases?.Guest||[]:role==='Admin'?staffCaseList():pool.filter(c=>c.job||c.author===role||s.supportCases?.[role]?.includes(c))
 const active=cases.find(c=>c.id===s.caseId)||cases[0]
 const booking=!guest&&(demo||!!orderStatus[s.step])
 return {guest,demo,cases,active,booking,route:booking?demo?'Mill Lane → Lake Road':workLabel(s):'Account access'}
}
function supportView(id,s,role){
 if(s.guestHelp)role='Guest'
 if(id==='S23'&&s===previewDriver&&office.previewCase)role='Admin'
 const {cases,active,booking,route,guest,demo}=supportContext(s,role)
 const page=(title,body,action)=>workPage(id,title,body,action).replace('<form ','<form data-actor="'+role+'" ')
 const sample={id:'H04',topic:'damage',updates:[{note:'One carton was dented at delivery.',at:Date.now()}]}
 if(id==='S21')return page('Help',(booking?workRow('booking','box','Current booking',route):'')+
  h('What do you need?')+div('tools',(booking?workRow('damage','truck','A delivery problem','')+workRow('payment','cash','Payments',''):'')+
   workRow('access','user','Account access','')+workRow('urgent','phone','Urgent help',''))+
  '<small data-call hidden role="status">Sample call only. This demo cannot reach a support agent.</small>'+
  (cases.length?h('My support cases')+cases.map(c=>workRow('case'+c.id,'doc',c.id+' · '+supportTopics[c.topic],c.resolved?'Resolved':c.waiting?'Waiting for reply':'Under review')).join(''):demo&&!guest?workRow('caseH04','doc','My support cases','H04 · Under review'):''),
  'Contact support')
 if(id==='S22'){
  const adding=s.addInfo&&active
  return page(adding?'Add information':'Report a problem',h(adding?active.id:route)+
   (adding?small(supportTopics[active.topic]):guest?small('Sign-in help'):workPick('topic','Category'))+
   '<label class="labeled">'+small(adding?'New information':'What happened?')+
   '<textarea class="field" name="note" maxlength="500" placeholder="Describe what happened"></textarea></label>'+
   '<label class="row supportPhoto">'+icon('add')+'<span class="grow">Attach photo · Optional<small data-file>JPEG or PNG · Up to 5 MB</small></span><input type="file" name="photo" accept="image/jpeg,image/png"></label>'+
   (booking?small('Booking issues are shared with the driver, customer and support. Account access issues stay private to support.'):'')+small('Use sample details only. The demo keeps the file name and size, without uploading the photo.'),
   adding?'Add information':'Submit issue')
 }
 const c=active||(demo&&!guest?sample:null)
 if(demo&&role==='Admin'&&c)return staffPage('S23',tag(c.resolved?'Resolved':c.waiting?'Waiting for reply':'Under review')+h(supportTopics[c.topic])+c.updates.map(u=>div('panel stack',small(supportTime(u.at))+div('caseNote',bookingText(u.note)))).join('')+workBtn('return','Back to case','plain'),null,'Case '+c.id).replace('<form ','<form data-actor="Admin" ')
 if(!c)return page('Support cases',div('emptyArt',art())+h('No cases yet'),'Back to help')
 return page('Case '+c.id,tag(c.resolved?'Resolved':c.waiting?'Waiting for you':'Under review',c.resolved?'':'amber')+h(supportTopics[c.topic])+
  (booking&&c.topic!=='access'?workRow('booking','box','Related booking',route):'')+
  small('Local demo · No report was sent.')+rule+
  [...c.updates].reverse().map(u=>div('panel stack',small(supportTime(u.at)+' IST')+div('caseNote',bookingText(u.note))+(u.file?small(bookingText(u.file.name)):''))).join('')+
  workBtn('help','Back to help','plain'),c.resolved?null:'Add information')
}
function bindSupport(form,s,go,fail){
 const id=form.dataset.workPage,role=form.dataset.actor
 const {active,booking,guest,demo}=supportContext(s,role)
 const {topic,note,photo}=form.elements
 if(id==='S23'&&role==='Admin'&&demo){form.onclick=e=>{e.stopPropagation();const op=e.target.closest('[data-work]')?.dataset.work;if(op)office.previewCase=false;if(op)go(['A01','A02'].includes(op)?op:'A36')};return}
 if(topic){
  const options=booking?supportTopics:{access:'Account access',other:'Other'}
  topic.value=options[s.supportTopic]?s.supportTopic:booking?'damage':'access'
  bindPicker(topic,options,()=>{})
 }
 if(photo)photo.onchange=()=>{
  form.querySelector('[data-file]').textContent=photo.files[0]?.name||'JPEG or PNG · Up to 5 MB'
 }
 const start=t=>{s.supportTopic=t;s.addInfo=false;go('S22')}
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='back')return go(backTarget(s,id,id==='S21'?guest?'S06':demo?'S14':'account':id==='S22'&&s.addInfo?'S23':'S21'))
  if(op==='help')return go('S21')
  if(op==='booking'){s.orderIndex=null;return go(role==='Driver'?demo?'D29':'booking':'C28')}
  if(op==='urgent'){form.querySelector('[data-call]').hidden=false;return}
  if(op.startsWith('case')){s.caseId=op.slice(4);return go('S23')}
  if(Object.hasOwn(supportTopics,op))return start(op)
 }
 let sent=false
 form.onsubmit=async e=>{
  e.preventDefault();e.stopPropagation()
  if(sent)return
  if(id==='S21')return start(booking?'other':'access')
  if(id==='S23'){
   if(active?.resolved||!active&&!demo)return go('S21')
   if(demo&&!active){
    s.supportCases??={}
    s.supportCases[role]=[{id:'H04',topic:'damage',updates:[{note:'One carton was dented at delivery.',at:Date.now()}]}]
   }
   s.addInfo=true;return go('S22')
  }
  if(note.value.trim().length<5)return fail('Add a description of at least five characters.')
  const file=photo.files[0]
  const update={note:role+' · '+note.value.trim(),at:Date.now()}
  sent=true
  if(file){
   if(!['image/jpeg','image/png'].includes(file.type)||!file.size||file.size>5*1024*1024){
    sent=false;return fail('Choose a JPEG or PNG up to 5 MB.')
   }
   try{
    photo.closest('label').setAttribute('aria-busy','true')
    const image=await createImageBitmap(file)
    image.close()
   }catch{sent=false;return fail('Choose a readable photo.')}
   finally{photo.closest('label').removeAttribute('aria-busy')}
   if(!form.isConnected||photo.files[0]!==file){sent=false;return}
   update.file={name:file.name,size:file.size}
  }
  s.supportCases??={}
  const list=demo&&!guest?staffCases:(s.supportCases[role]??=[])
  if(s.addInfo&&active?.resolved){sent=false;return fail('This case is resolved. Start a new issue.')}
  if(s.addInfo&&active){active.waiting=false;active.updates.push(update);s.caseId=active.id}
  else{
   s.caseId=guest?'G'+(list.length+1):nextCaseId()
   list.unshift({id:s.caseId,author:role,job:booking&&topic?.value!=='access'?s.orderRef||'J017':null,topic:topic?.value||'access',updates:[update]})
  }
  s.addInfo=false;go('S23')
 }
}
