// Both previews use the same fictional mini truck. Never ask for real documents.
const galleryDriver={}
const driverStages=['D01','D02','D03','D04','D05','D06','D07']
const setupFiles=['Driving licence','Vehicle registration','Insurance','Vehicle photo']
function setupView(id,s){
 const form=s.driverDraft||{},files=s.docs||[],required=requiredFiles(s),count=files.slice(0,required).filter(Boolean).length
 const index=s.fileIndex??1,file=setupFiles[index],fix=s.application==='fix'
 const name=form.fullName??s.profiles?.Driver??'Imran Raza'
 const button=(to,label,cls='row',disabled=false)=>'<button type="button" data-setup="'+to+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 const menu=(to,i,label,note,disabled=false)=>button(to,icon(i)+div('grow',label)+tag(note,disabled?'neutral':'')+icon('right'),'row',disabled)
 const input=(key,label,value,numeric=false)=>'<label class="labeled">'+small(label)+'<input class="field" autocomplete="off" name="'+key+'" maxlength="'+(numeric?4:60)+'" '+(numeric?'inputmode="numeric"':'')+' value="'+bookingText(form[key]??value).replaceAll('"','&quot;')+'"></label>'
 const action=(label,disabled=false)=>'<button class="action" type="submit" '+(disabled?'disabled':'')+'>'+label+'</button>'
 const truck=fix&&s.submittedTruck?s.submittedTruck:truckMeasurements(form)
 const ready=!!truck&&s.personalDone&&s.vehicleDone&&count===required
 let body='',foot='',titleText=''
 switch(id){
 case 'D01':
  body=div('photo driver','')+div('pad stack setup',title('Driver setup')+small('Complete these steps to start taking jobs.')+
   menu('D02','user','Personal details',s.personalDone?'Complete':'Start')+
   menu('D03','truck','Vehicle',s.vehicleDone?'Complete':'Next',!s.personalDone)+
   menu('D04','doc','Documents',count+' of '+required,!s.vehicleDone)+
   menu('D07','list','Review',ready?'Ready':'Locked',!ready))
  foot=action('Continue setup')
  break
 case 'D02':
  titleText='Your details'
  body=avatar('IR')+input('fullName','Full name',name)+labeled('Contact number','+91 ••••• ••456')+
   labeled('Google account','imran@example.com')+small('Use sample details only.')+
   '<label class="flex"><input type="checkbox" name="contact" '+(form.contact?'checked':'')+'>Confirm sample contact</label>'
  foot=action('Continue')
  break
 case 'D03':
  titleText='Your vehicle'
  body=carInfo()+input('plate','Registration','DEMO 17')+labeled('Vehicle type','Mini truck')+labeled('Body','Covered')+
   input('payload','Payload capacity (kg)',750,true)+div('flex',input('lengthCm','Length (cm)',210,true)+input('widthCm','Width (cm)',145,true)+input('heightCm','Height (cm)',140,true))+
   small('Sample limits · 750 kg · 210 × 145 × 150 cm')
  foot=action('Continue')
  break
 case 'D04':
  titleText='Your documents'
  body=art(true)+(truck&&s.vehicleDone?small('DEMO 17 · '+truckSummary(truck)):'')+small('Use sample files only. No real uploads.')+pair(div('grow','<div class="progress" style="--pct:'+count*100/required+'%"></div>'),small(count+' of '+required))+
   setupFiles.slice(0,required).map((n,i)=>fix&&i!==(s.replaceIndex??1)?pair(n,tag('Retained')):
    menu('file'+i,['card','doc','list','truck'][i],n,files[i]?'Added':'Add')).join('')
  foot=action(fix?'Resubmit':'Review application',count!==required)
  break
 case 'D05':
  titleText=file
  body=art(true)+h('Include all four corners')+small('Keep the image in focus. Avoid glare and shadows.')+
   menu('D06','doc','Choose a sample','JPG')+button('invalid','Try unsupported file','plain')
  foot=action('Use sample photo')
  break
 case 'D06':
  titleText='Check the photo'
  body=div('documentPreview',art(true)+h(file+' · DEMO 17'))+small('Check the sample before saving.')+
   button('D05',icon('doc')+'Retake or replace')+button('fail','Simulate upload error','plain')
  foot=action('Use this file')
  break
 case 'D07':
  titleText='Review application'
  body=carInfo('Mini truck',truck?'Covered · '+truck.kg+' kg':'Check measurements')+menu('D02','user',bookingText(name),'Contact confirmed')+
   menu('D03','truck','DEMO 17','Mini truck · Covered')+
   small(truck?truckSummary(truck):'Review vehicle measurements on D03.')+
   menu('D04','doc',count+' documents',ready?'Ready':'Incomplete')+hint('time','You can take jobs after approval.')
  foot=action('Submit application',!ready)
 }
 const header=id==='D01'?head(''):div('head flex',button('back',icon('back'),'backBtn').replace('<button','<button aria-label="Back"')+logo)
 return '<form class="app driverSetup" data-stage="'+id+'">'+header+div(id==='D01'?'scroller':'scroller pad stack task',
  (titleText?title(titleText):'')+body+'<small role="alert" hidden></small>')+div('foot',foot)+'</form>'
}
function bindSetup(form,s,visit,persist,submit){
 const id=form.dataset.stage
 const f=form.elements
 const error=form.querySelector('[role=alert]')
 const fail=(msg,field)=>{
  field?.setAttribute('aria-invalid','true')
  error.textContent=msg;error.hidden=false
  field?.focus();error.scrollIntoView({block:'nearest'})
 }
 const next=()=>!s.personalDone?'D02':!s.vehicleDone?'D03':completeFiles(s.docs,s)?'D07':'D04'
 const back={D02:'D01',D03:'D02',D04:s.application==='fix'?'D01':'D03',D05:'D04',D06:'D05',D07:'D04'}
 form.oninput=()=>{
  form.querySelectorAll('[aria-invalid]').forEach(input=>input.removeAttribute('aria-invalid'))
  error.hidden=true
  const draft=s.driverDraft??={}
  for(const el of form.querySelectorAll('input'))draft[el.name]=el.type==='checkbox'?el.checked:el.value
  if(id==='D02')s.personalDone=false
  if(id==='D03')s.vehicleDone=false
  persist()
 }
 form.onclick=e=>{
  e.stopPropagation()
  const to=e.target.closest('[data-setup]')?.dataset.setup
  if(!to)return
  if(to==='invalid')return fail('Unsupported file. Choose a sample JPG, PNG or PDF.')
  if(to==='fail'){
   form.querySelector('.action').textContent='Retry'
   return fail('Upload failed. Your sample is still here. Try again.')
  }
  if(to.startsWith('file')){s.fileIndex=Number(to.slice(4));persist();return visit('D05')}
  visit(to==='back'?back[id]:to)
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  if(id==='D01')return visit(next())
  if(id==='D02'){
   const name=f.fullName.value.trim().replace(/\s+/g,' ')
   if(!/\p{L}/u.test(name))return fail('Enter a sample name.',f.fullName)
   if(!f.contact.checked)return fail('Confirm the sample contact to continue.',f.contact)
   s.driverDraft={...s.driverDraft,fullName:name,contact:true}
   s.checklist??={...configValues.A29}
   s.personalDone=true
   persist();return visit('D03')
  }
  if(id==='D03'){
   if(!s.personalDone)return visit('D02')
   if(f.plate.value.trim().toUpperCase()!=='DEMO 17')return fail('Use the sample registration DEMO 17.',f.plate)
   for(const [key,max] of Object.entries(truckLimits)){
    if(!/^[1-9]\d*$/.test(f[key].value)||Number(f[key].value)>max)return fail(({payload:'Payload',lengthCm:'Length',widthCm:'Width',heightCm:'Height'})[key]+' must be a whole number from 1 to '+max+(key==='payload'?' kg.':' cm.'),f[key])
   }
   form.oninput()
   s.driverDraft.plate='DEMO 17';s.vehicleDone=true
   const truck=truckMeasurements(s.driverDraft)
   if(s.submittedTruck&&s.application!=='fix'&&truckSummary(truck)!==truckSummary(s.submittedTruck)){
    s.application='draft';s.online=false;s.published=false;s.approvedRevision=null;s.inspected=[]
   }
   persist();return visit('D04')
  }
  if(id==='D05')return visit('D06')
  if(id==='D06'){
   const files=s.docs||[false,false,false,false]
   files[s.fileIndex??1]=true;s.docs=files
   persist();visit('D04')
   return showSaved('Sample document added',true)
  }
  if(!completeFiles(s.docs,s))return visit('D04')
  if(s.application==='fix')return submit()
  if(id==='D04'||next()!=='D07')return visit(next())
  submit()
 }
}

function connectDriverSetup(form){
 bindSetup(form,galleryDriver,to=>inspect(to,form.dataset.stage),()=>{},gallerySubmission)
}
