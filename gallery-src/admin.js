// Configuration versions live only in the gallery session. Existing records retain their terms.
const configPages=['A27','A28','A29','A30','A31','A32','A33']
const configValues={
 A28:{vehicle:'Mini truck',payload:'750',lengthCm:'210',widthCm:'145',body:'covered',archive:false},
 A29:{photo:true,expiry:true},
 A30:{validity:'10',timeout:'5',waiting:'15',attempts:'3'},
 A31:{cash:true,upi:true},
 A32:{event:'assigned',message:'{driver} is on the way. View {booking}.'},
 A33:{review:true,corrections:true}
}
function newTerms(){
 return {vehicle:{...configValues.A28},rules:{...configValues.A30},methods:{...configValues.A31},notice:{...configValues.A32}}
}
function bookingTerms(s){
 return s.terms||newTerms()
}
function matchExpired(s,now=Date.now()){
 return s.step==='request'&&s.terms&&Number.isFinite(s.requestedAt)&&now>=s.requestedAt+Number(s.terms.rules.timeout)*60000
}
function startGalleryOrder(draft){
 const p=previewDriver
 p.terms=newTerms();p.assignment=null;p.arrived=false
 draft.terms=p.terms
 p.tries=0
 p.orderRef='J'+(++office.sequence)
 p.ledger=null;p.paymentStep=null;p.method=null;p.received=null;p.rating=null;p.paymentReview=null;p.transaction=null
}
function assignedNotice(s,driver){
 const t=bookingTerms(s).notice
 if(t.event==='arrival'&&!s.arrived&&!['pickup','moving','delivery','due','paid','issue','done'].includes(s.step))return 'Driver assigned'
 return t.message.replaceAll('{driver}',driver).replaceAll('{booking}',s.orderRef||'J017')
}
function reviewerCan(action){
 return office.roleView!=='Reviewer'||configValues.A33[action]
}
const configVersions={},configChoices={body:{covered:'Covered',open:'Open'},event:{assigned:'Driver assigned',arrival:'Driver arrived'}}
const configLabels={A28:'vehicle type',A29:'checklist',A30:'booking rules',A31:'methods',A32:'template',A33:'permissions'}
function configView(id){
 const v=configValues[id],version=configVersions[id]||1
 if(id==='A27')return staffPage(id,small('Local demo · Configuration')+adminFilters(['Administrator','Reviewer'],office.roleView||'Administrator')+
  (office.roleView==='Reviewer'?hint('shield','Reviewers cannot change configuration.')+officeRow('A07','Driver verification','','shield'):
  officeGroup(...configPages.slice(1).map(key=>officeRow(key,names[key],configVersions[key]?'Revision '+configVersions[key]:'Initial settings','gear')),officeRow('A34','Audit log','','time'))))
 if(office.roleView==='Reviewer')return staffPage(id,hint('shield','Administrator access required.')+officeRow('A27','Back to configuration'))
 const field=(key,label,number=false)=>workField(key,label,v[key],number?'inputmode="numeric" maxlength="5"':'maxlength="50"')
 const toggle=(key,label)=>preferenceSwitch(key,label,v[key])
 const preview=h('Preview')+div('panel caseNote','<span data-config-preview></span>')
 let body=''
 if(id==='A28')body=field('vehicle','Vehicle type')+field('payload','Payload (kg)',true)+field('lengthCm','Bed length (cm)',true)+field('widthCm','Bed width (cm)',true)+workPick('body','Body type')+toggle('archive','Archive type')+preview
 if(id==='A29')body=h(bookingText(configValues.A28.vehicle))+lines(['Driving licence','Required'],['Registration','Required'],['Insurance','Required'])+
  toggle('photo','Vehicle photo')+toggle('expiry','Check expiry')+preview+hint('shield',reviewList(previewDriver).filter(r=>r.application==='pending').length+' pending applications keep their original checklist.')
 if(id==='A30')body=field('validity','Offer validity (min)',true)+field('timeout','Matching timeout (min)',true)+field('waiting','Free waiting (min)',true)+field('attempts','Handover attempts',true)+preview
 if(id==='A31')body=officeGroup(toggle('cash','Cash'),toggle('upi','Direct UPI'))+lines(['Online checkout','Not configured'])+preview
 if(id==='A32')body=workPick('event','Event')+small('In-app · Use {driver} and {booking} only. Leave out addresses and codes.')+
  '<label class="labeled">'+small('Message')+'<textarea class="field" maxlength="160" name="message" placeholder="Write the notification">'+bookingText(v.message)+'</textarea></label>'+preview+small('Demo only. No message will be sent.')
 if(id==='A33')body=h('Document reviewer')+small('1 sample account')+officeGroup(toggle('review','Review files'),toggle('corrections','Request corrections'))+
  lines(['Payments','Blocked'],['Permissions','Blocked'],['Last admin','Protected'])+preview
 return staffPage(id,small('Revision '+version+' · Existing records stay unchanged')+body+
  '<div class="panel stack" data-config-review hidden></div>'+workBtn('back','Cancel','plain'),'Review changes')
}
function bindConfig(form,go,fail){
 const id=form.dataset.workPage,fields=form.elements,v=configValues[id]
 if(id==='A27'||office.roleView==='Reviewer')return bindAdminActions(form,go,id==='A27'?'A01':'A27',op=>{office.roleView=op;go(id)})
 const revision=configVersions[id]||1,review=form.querySelector('[data-config-review]'),button=form.querySelector('[type=submit]')
 const draft=()=>Object.fromEntries(Object.keys(v).map(k=>[k,fields[k].type==='checkbox'?fields[k].checked:fields[k].value.trim()]))
 const describe=d=>{
  switch(id){
   case 'A28':return d.vehicle+' · '+d.payload+' kg · '+d.lengthCm+' × '+d.widthCm+' cm · '+configChoices.body[d.body]+(d.archive?' · Archived for new listings':' · Available to new listings')
   case 'A29':return (d.photo?'4 required files':'3 required files')+(d.expiry?' · Check expiry':' · No expiry check')
   case 'A30':return 'Match for '+d.timeout+' min · Offers expire after '+d.validity+' min · '+d.waiting+' min free · '+d.attempts+' attempts'
   case 'A31':return [d.cash?'Cash':'',d.upi?'Direct UPI':''].filter(Boolean).join(' or ')||'No methods available'
   case 'A32':return configChoices.event[d.event]+' · '+d.message.replaceAll('{driver}','Imran').replaceAll('{booking}','J017')
   case 'A33':return (d.review?'Can review':'Cannot review')+(d.corrections?' · Can request corrections':' · Cannot request corrections')
  }
 }
 let pending=null
 function sync(){
  pending=null;review.hidden=true;button.textContent='Review changes'
  form.querySelector('[data-config-preview]').textContent=describe(draft())
  for(const box of form.querySelectorAll('[role=switch]'))box.closest('.pref').querySelector('.prefValue').textContent=box.checked?'On':'Off'
  form.querySelector('[role=alert]').hidden=true
 }
 for(const key of Object.keys(v))if(configChoices[key]){
  fields[key].value=v[key];bindPicker(fields[key],configChoices[key],sync)
 }
 form.oninput=sync
 sync()
 bindAdminActions(form,go,'A27',()=>{},()=>{
  if(office.roleView==='Reviewer'||revision!==(configVersions[id]||1))return fail('Reopen the latest settings.')
  const d=draft()
  if([...form.querySelectorAll('[inputmode=numeric]')].some(x=>!/^\d+$/.test(x.value)||Number(x.value)<(x.name==='waiting'?0:1)))return fail('Use whole numbers in the units shown. Only free waiting may be zero.')
  if(id==='A28'&&!d.vehicle)return fail('Enter a vehicle type.')
  if(id==='A30'&&Number(d.timeout)>Number(d.validity))return fail('Matching cannot outlast the offer.')
  if(id==='A31'&&!d.cash&&!d.upi)return fail('Keep at least one method available.')
  if(id==='A32'&&(!d.message.includes('{driver}')||!d.message.includes('{booking}')||/[{}0-9]/.test(d.message.replace(/\{(driver|booking)\}/g,''))))return fail('Use {driver} and {booking}. Remove other placeholders and numbers.')
  if(id==='A33'&&d.corrections&&!d.review)return fail('Review access is required to request corrections.')
  if(JSON.stringify(v)===JSON.stringify(d))return fail('Change a setting before reviewing.')
  if(pending!==JSON.stringify(d)){
   pending=JSON.stringify(d)
   review.textContent='Confirm revision '+(revision+1)+' · '+describe(d)
   review.hidden=false;button.textContent='Confirm '+configLabels[id];review.scrollIntoView({block:'nearest'})
   return
  }
  configValues[id]=d;configVersions[id]=revision+1
  logOffice(id,'Revision '+(revision+1),describe(d),id)
  go('A27')
  showSaved('Settings saved')
 })
}