// Guided review uses only fixture documents. No identity information leaves the browser.
function showJourney(root,s,role,visit,persist,clean,screen,reviewCurrent){
 const editing=s.editorDraft?.screen===screen?s.editorDraft.data:null
 const remember=data=>{s.editorDraft={screen,data};persist()}
 const docs=driverFiles
 const files=s.docs||[false,false,false,false]

 const status=s.application||'draft'
 const pending=status==='pending', approved=currentApproval(s),fix=status==='fix',rejected=status==='rejected'
 const replaceIndex=s.replaceIndex??1,revision=s.revision
 const inspected=s.inspected||[]
 const history=()=>link('Review history','reviewHistory','secondary')
 const active=!['draft','closed','done'].includes(s.step)
 const locked=active&&!['review','request'].includes(s.step)
 const {carrier,cargo,primary}=requestDetails(s)
 const sampleDriver=primary!=='mini'&&s.step!=='draft'
 const events=[]
 const btn=(label,handler,cls='action',disabled=false)=>'<button class="'+cls+'" type="button" data-j="'+(events.push(handler)-1)+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 const link=(label,to,cls,r=role)=>btn(label,()=>visit(to,r),cls)
 const item=(i,label,handler,detail='')=>btn(icon(i)+div('grow',label)+detail+icon('right'),handler,'row')
 const back=(to)=>link(icon('back')+'Back',to,'return')
 const layout=(name,inside,buttons='',to='roles')=>app(div('head pair',back(to)+logo)+content(title(name)+inside)+(buttons?div('foot stack',buttons):''))
 const save=(patch,to,r=role)=>{
  if('step' in patch&&!canMoveBooking(s,patch.step))return visit('booking')
  Object.assign(s,patch);persist();visit(to,r)
 }
 const amount=s.fee==null||(s.mode==='open'&&s.step==='offer')?'Open request':price(s.fee)
 const summary=()=>div('panel stack',pair(h('J017'),tag(({draft:'Draft',review:'Draft',request:'Requested',offer:'Offer',booked:'Booked',pickup:'At pickup',moving:'In transit',delivery:'At delivery',hold:'On hold',due:'Cash due',paid:'Check cash',issue:'Disputed',done:'Paid',closed:'Closed',cancel:'Cancelling'})[s.step]))+ribbon(clean(s.from),clean(s.to))+pair(clean(cargo),amount))
 const list=()=>docs.map((name,i)=>pair(name,tag(files[i]?'Attached':'Missing',files[i]?'':'amber'))).join('')
 const driver=role==='Driver'
 const go=(id,label,cls='',name='')=>{
  const pages={C01:'home',C19:'booking',C27:'orders',D11:'driver',D16:'listings',D12:'routes',D22:'jobs',D28:'jobs',D38:'earnings',S12:'inbox',S14:'account',S15:'profile',S16:'settings',S20:'signOut',S21:'help',D40:'driverDocs'}
  const action=()=>{
   if(id==='C02'&&cls==='address'){
    save({pickupReturn:'home',pickupDraft:s.pickupDraft||{query:s.from,point:s.pickupPoint,recent:s.pickupRecent}},'pickupSearch')
    return
   }
   if(id==='C04'){
    save({deliveryReturn:'home'},'delivery')
    return
   }
   if(['C02','C11'].includes(id)){
    const open=id==='C11'
    const recent=cls==='tool recent'
    save({mode:open?'open':'direct',carrier:null,...(recent?{from:'Mill Lane',to:'Lake Road',pickupDraft:null,pickupPoint:null,delivery:null}:{})},open?'post':'route')
    return
   }
   if(id==='C07'){save({timeReturn:'home'},'timing');return}
   if(id==='toggle'){if(!locked&&currentApproval(s)&&reviewCurrent())save({online:!s.online},'driver');return}
   if(id==='D28'&&cls==='openJob'){visit('booking');return}
   if(id==='C19'&&s.step==='moving'){visit('tracking');return}
   visit(pages[id])
  }
  if(cls==='openJob')name=s.fee==null?'Open load':(s.step==='request'?'New job request':'Current job')+' ₹'+s.fee
  return btn(label,action,cls).replace('<button','<button data-nav="'+id+'"'+(name?' aria-label="'+name+'"':''))
 }
 const tabPage=(label,body)=>app(dockHead(go)+content(title(label)+body)+tabs(driver,label,go),'overview')
 const href=clean(s.from)+' → '+clean(s.to)
 const assigned=hasAssignment(s)
 const expired=invalidDocument(s)
 const renewal=expired>=0?expired:invalidDocument(s,s.slot==null?Date.now():s.slot+2*pickupHour-1)
 const renewalIndex=renewal<0?2:renewal
 const renewalName=docs[renewalIndex].toLowerCase()
 const hasJob=assigned||(approved&&s.online&&active&&s.step!=='review'&&eligibleForPickup(s))
 let ui='',extra=link('Switch role','roles','return')
 switch(screen){
 case 'pickupSearch':
  ui=pickupSearch()
  break
 case 'pickupMap':
  ui=pickupMap()
  break
 case 'delivery':
  ui=deliveryScreen()
  break
 case 'load':
  ui=loadScreen()
  break
 case 'vehicle':
  ui=vehicleScreen(s.vehicleReturn!=='load')
  break
 case 'timing':
  ui=timingScreen()
  break
 case 'carriers':
  ui=carrierScreen()
  break
 case 'listing':
  ui=carrierDetail(s,s.carrier,false,(to,label,cls,aria)=>
   btn(label,()=>visit(to==='C08'?'carriers':'requestReview'),cls)
    .replace('<button',aria?'<button aria-label="'+aria+'"':'<button'))
  break
 case 'filters':
  ui=carrierFilters(s,s.results||{})
  break
 case 'route':case 'post':case 'requestReview':case 'quotes':case 'offerDetail':case 'confirmCarrier':
  ui=customerRequest({root,s,screen,btn,visit,save,clean})
  break
 case 'welcome':
  extra=s.signedOut?'':s.guided?link('Resume','roles','return'):link('Quick test','booking','return','Customer')
  ui=app(div('pad stack scroller',logo+div('grow','')+div('',title(driver?'Drive with Sozo':'Send a load')+link('Get started'+icon('arrow'),'login','action light'))),'welcome')
  break
 case 'signOut':
  ui=layout('Sign out?',small('You’ll need to sign in again to manage your bookings.'),
   btn('Sign out',()=>save({signedOut:role},'login'))+link('Cancel','account','plain'),'account')
  break
 case 'login':case 'S03':case 'S04':case 'S05':case 'signInFailed':{
  const id=screen==='login'?'S02':screen==='signInFailed'?'S04':screen
  const failed=screen==='signInFailed'
  const backTo={S02:'welcome',S03:'login',S04:'S03',S05:'S03'}
  const signInButton=(to,label,cls,aria)=>{
   const target=to==='back'?backTo[id]:to==='S02'?'login':to==='retrySignIn'?'S04':to
   const html=link(label,target,cls)
   return aria?html.replace('<button','<button aria-label="'+aria+'"'):html
  }
  extra=id==='S02'&&!s.signedOut?link(driver?'Customer':'Driver','login','return',driver?'Customer':'Driver'):
   id==='S03'?link('Simulate error','signInFailed','return'):''
  ui=signInView(id,driver,failed,s.profiles?.[role],signInButton)
  break
 }
 case 'S06':
  extra=''
  ui=layout('Trouble signing in?',small('Check which Google account you used.'),link('Try another account','S03'),'login')
  break
 case 'roles':
  extra=link('Welcome','welcome','return','Customer')
  ui=app(head('')+div('scroller',div('photo','')+div('pad stack',title('Choose a role')+small('Switch roles to test both sides of one booking.')+
   item('box','Customer',()=>visit('home','Customer'))+item('truck','Driver',()=>visit('driver','Driver'))+item('doc','Admin review',()=>visit('admin','Admin'),pending?tag('1 waiting','amber'):'') )))
  break
 case 'home':{
  const trip=s.step==='moving'
  if(['done','closed'].includes(s.step)){
   ui=tabPage('Home',summary()+link(s.step==='done'?'View receipt':'View booking','booking')+link('New booking','newBooking','secondary'))
   break
  }
  const heading=({request:s.mode==='open'?'Waiting for quotes':'Request sent',offer:s.mode==='open'?'Quotes received':'Quote received',booked:'Driver assigned',pickup:'At pickup',moving:'On the way',hold:'Delivery on hold',delivery:'At delivery',due:'Payment due',paid:'Awaiting receipt',issue:'Payment issue'})[s.step]
  ui=customerHome(go,active?{active:true,title:heading||'Your delivery',route:href,note:clean(cargo),cta:trip?'Track delivery':s.step==='offer'?'Review quotes':'View booking'}:null,s.slot?'Later':'Now')
  break
 }
 case 'account':
  ui=accountView(driver,go,s.profiles?.[role]);break
 case 'profile':
  ui=layout('Profile',avatar(driver?'IR':'AK')+h(clean(s.profiles?.[role]||sampleAccount(driver).name))+small(driver?'imran@example.com':'aarif@example.com')+small('Sample profile for this walkthrough.'),'','account');break
 case 'settings':
  ui=layout('Settings',small('This walkthrough uses sample notifications and map locations. No device permissions are needed.')+item('bell','Notifications',()=>visit('inbox')),'','account');break
 case 'help':
  ui=layout('Help',small('Switch roles to review both sides of a booking. Use the Gallery to explore support and payment issue screens.')+item('box','Booking history',()=>visit(driver?'jobs':'orders')),'','account');break
 case 'inbox':
  ui=layout('Notifications',s.log.slice(0,5).map(event=>row('bell',clean(event),'')).join(''),'',driver?'driver':'home');break
 case 'driverDocs':{
  if(expired<0)extra+=btn('Simulate expiry',()=>{
   if(!reviewCurrent())return
   const dates=[...s.documentUntil]
   dates[2]=pickupMidnight(Date.now())
   save({documentUntil:dates,online:false,published:false},'driverDocs')
  },'return')
  const rows=docs.map((name,i)=>pair(name,tag(documentLabel(s,i),i===renewal||s.documentUntil[i]<=Date.now()+14*pickupDay?'amber':''))).join('')
  ui=layout('Vehicle and documents',carInfo('Mini truck','DEMO 17 · 750 kg')+rows+
   small(assigned?'Finish your current job before renewal.':expired>=0?'New work is paused. Renew the document and wait for approval.':renewal>=0?'Renew to cover the scheduled pickup window.':'Sample dates in India time. A replacement pauses new work until approval.'),
   assigned?link('Open current job','booking'):btn('Update '+renewalName,()=>visit('renewInsurance')),approved?'account':'driver')
  break
 }
 case 'renewInsurance':
  ui=layout('Replace '+renewalName+'?',art(true)+small('Submit sample '+renewalName+' for a new review. This takes you offline and pauses your listing.'),
   btn('Submit replacement',()=>{
    if(assigned||!reviewedDriver(s)||!reviewCurrent())return
    save(submitDriver({...s,application:'fix',replaceIndex:renewalIndex}),'driver')
   })+link('Keep current '+renewalName,'driverDocs','secondary'),'driverDocs');break
 case 'jobs':
  ui=tabPage('Jobs',hasJob?summary()+link(s.step==='request'?'View request':'Open job','booking'):s.step==='done'?summary()+link('View payment','booking'):art()+h('No jobs yet')+small(s.online?'Check back for incoming requests.':'Go online to see new requests.')+link('Open Work','driver'));break
 case 'listings':case 'routes':{
  const block=carInfo()+ribbon()+pair('Capacity','750 kg')+pair('Cash price',price('700'))+tag(s.published?'Published':'Draft',s.published?'':'amber')+btn(s.published?'Pause listing':'Publish sample listing',()=>{if(currentApproval(s)&&reviewCurrent())save({published:!s.published},'listings')})
  ui=screen==='routes'?layout('My routes',block,'','driver'):tabPage('Listings',block)
  break
 }
 case 'tracking':case 'paused':{
  const stale=screen==='paused'
  const base=map(stale?'stale':'track').replaceAll('Mill Lane',()=>clean(s.from.slice(0,14))).replaceAll('Lake Road',()=>clean(s.to.slice(0,14)))
  ui=app(div('detail',base+sheet(title(stale?'Location paused':'On the way')+
    pair(stale?'Last update at 10:42':'12 min remaining',tag(stale?'Stale':'Sample GPS',stale?'amber':''))+
    timeline+small(carrier.name+' · '+carrier.plate+' · Simulated route')+
    link(stale?'Restore signal':'Simulate signal loss',stale?'tracking':'paused','secondary')+link('Back to trip','booking'))),'mapview')
  break
 }
 case 'orders':
  ui=tabPage('Orders',(s.step==='draft'?art()+h('No orders yet')+small('Your first request will appear here.'):summary())+link(s.step==='draft'?'Plan delivery':'View booking',s.step==='draft'?'home':'booking'))
  break
 case 'driver':
  if(sampleDriver){
   ui=layout(carrier.name+' · '+carrier.vehicle,tag('Approved sample driver')+summary(),link('Open job','booking'))
  }else if(reviewedDriver(s)&&(!approved||(['request','offer'].includes(s.step)&&!eligibleForPickup(s)))){
   ui=layout('Renew your documents',art(true)+h(docs[renewalIndex])+small(expired>=0?'This document has expired or needs a valid date. New work is paused.':'This document does not cover the pickup window. Renew before quoting.')+
    (assigned?summary():''),
    (assigned?link('Open current job','booking'):'')+link('Vehicle and documents','driverDocs',assigned?'secondary':'action'))
  }else if(approved){
   ui=driverHome(go,s.online,hasJob?{title:s.step==='request'?'New job request':'Current job',route:href,fee:s.fee,locked}:null,'₹'+(s.step==='done'?s.fee:0)+' today')
  }else if(pending){
   ui=layout('Application in review',art(true)+tag('Under review','amber')+small('New jobs are locked until approval.')+list(),link('Review as admin','admin','action','Admin'))
  }else if(rejected){
   ui=layout('Application declined',art(true)+small(clean(s.reason))+small('New work is unavailable.'),link('Get help','help'))
  }else if(fix){
   ui=layout('One file needs a fix',art(true)+h(docs[replaceIndex])+small(clean(s.reason||'Replace the blurred registration.'))+list(),link('Replace file','D04'))
  }else ui=setupView('D01',s)
  break
 case 'D02':case 'D03':case 'D04':case 'D05':case 'D06':case 'D07':
  ui=setupView(screen,s)
  break
 case 'admin':{
  const decide=(outcome,i)=>{
   if(!reviewCurrent())return
   const patch=decideDriver(s,revision,outcome,i)
   if(patch)save(patch,'decision')
  }
  const rows=docs.map((name,i)=>item(['card','doc','list','truck'][i],name,()=>save({reviewFile:i},'inspectFile'),
   tag(expired===i?'Expired':inspected.includes(i)?'Checked':'Review',inspected.includes(i)&&expired!==i?'':'amber'))).join('')
  ui=layout('Driver review',pending?h(clean(s.driverDraft?.fullName||'Imran')+' · DEMO 17')+small('Sample submission '+revision)+rows+history():
   art(true)+h('Queue empty')+small(reviewedDriver(s)&&!approved?'Renewal required.':approved?'Imran is approved.':fix?'Waiting for a replacement.':rejected?'Application declined.':'No documents submitted yet.')+history(),
   pending?btn('Approve driver',()=>decide('Approved'),'action',expired>=0||!docs.every((_,i)=>inspected.includes(i)))+
    btn('Decline application',()=>visit('rejectDriver'),'secondary'):link(approved?'Open Work':'View driver setup','driver','action','Driver'))
  break
 }
 case 'inspectFile':{
  const i=s.reviewFile
  const correction=()=>{
   if(!reviewCurrent())return
   const patch=decideDriver(s,revision,'Correction requested',i)
   if(patch)save(patch,'decision')
  }
  ui=layout(docs[i],art(true)+h(clean(s.driverDraft?.fullName||'Imran')+' · DEMO 17')+small('Sample file · Version '+(s.versions?.[i]||revision))+small(documentLabel(s,i))+
   small(['Driving licence · Imran','Registration · DEMO 17','Insurance · DEMO 17','Mini truck · Covered'][i]),
   btn('Mark checked',()=>{if(reviewCurrent())save({inspected:[...new Set([...inspected,i])]},'admin')})+
   btn(expired===i?'Request renewal':'Request clearer image',correction,'secondary'),'admin')
  break
 }
 case 'rejectDriver':
  ui=layout('Decline application?',small('Vehicle details do not match the application. The driver cannot publish or go online.'),
   btn('Confirm decline',()=>{
    if(!reviewCurrent())return
    const patch=decideDriver(s,revision,'Rejected')
    if(patch)save(patch,'decision')
   })+link('Keep reviewing','admin','secondary'),'admin')
  break
 case 'reviewHistory':
  ui=layout('Review history',(s.reviewHistory||[]).slice().reverse().map(entry=>
   div('panel stack',h('Submission '+entry.revision+' · '+clean(entry.outcome))+
   (entry.reason?small(clean(entry.reason)):'')+docs.map((name,i)=>pair(name,'v'+(entry.versions?.[i]||entry.revision))).join(''))).join('')||small('No recorded decisions yet.'),'','admin')
  break
 case 'decision':
  ui=layout(approved?'Driver approved':rejected?'Application declined':'Correction requested',art(true)+small(approved?'Imran can now go online.':clean(s.reason)),link('Continue as Driver',approved?'approved':'driver','action','Driver'),'admin')
  break
 case 'approved':
  ui=layout('You’re approved',div('photo driver','')+tag('Verified')+h('Welcome, Imran')+small('You can go online when you’re ready to take jobs.'),link('Open Work','driver'))
  break
 case 'earnings':
  ui=tabPage('Earnings',small('Latest booking only')+div('panel accountTotal',div('',h('Confirmed')+div('number','₹'+(s.step==='done'?s.fee:0)))+icon('ok'))+pair('Outstanding',price(['due','paid','issue'].includes(s.step)?s.fee:0))+
   (['due','paid','issue','done'].includes(s.step)?summary()+link('View payment','booking'):small('No collections yet.')))
  break
 }
 root.innerHTML='<header>'+btn('‹ Gallery',()=>{location.hash=''},'return')+'<strong>Sozo demo</strong>'+extra+'</header><div class="preview"><div class="demoPhone">'+ui+'</div></div>'
 root.onclick=e=>{const b=e.target.closest('[data-j]');if(b&&!b.disabled)events[b.dataset.j]()}
 const setup=root.querySelector('.driverSetup')
 if(setup)bindSetup(setup,s,to=>visit(to==='D01'?'driver':to),persist,()=>{
  const patch=submitDriver(s)
  if(patch&&reviewCurrent())save(patch,'driver')
 })
 if(screen==='S04'||screen==='S05'){
  const page=root.querySelector('.app')
  const finish=name=>save({guided:true,signedOut:null,profiles:{...s.profiles,[role]:name}},
   driver?'driver':s.step==='draft'&&s.draftScreen?s.draftScreen:'home',role)
  if(screen==='S05')page.onsubmit=e=>{e.preventDefault();e.stopPropagation();confirmProfile(page,finish)}
  else setTimeout(()=>{
   if(!page.isConnected||root.hidden)return
   const name=s.profiles?.[role]
   if(name)finish(name)
   else visit('S05')
  },850)
 }
 if(screen==='pickupSearch'){
  bindPickupSearch(root.querySelector('.pickupSearch'),s.pickupDraft,()=>visit(s.pickupReturn),()=>save({},'pickupMap'),persist,true)
  window.scrollTo(0,0)
  return
 }
 if(screen==='pickupMap'){
  const mapDraft=editing?{...s.pickupDraft,point:editing}:s.pickupDraft
  bindPickupMap(root.querySelector('.pickupMap'),mapDraft,()=>visit('pickupSearch'),place=>{
   if(s.pickupReturn==='requestReview')return save({from:place.name,pickupPoint:place,pickupRecent:mapDraft.recent,pickupDraft:null},'requestReview')
   const open=s.pickupReturn==='post'
   const fromHome=s.pickupReturn==='home'
   save({from:place.name,pickupPoint:place,pickupRecent:mapDraft.recent,pickupDraft:null,carrier:null,
    mode:open?'open':'direct',deliveryReturn:'pickupMap'},fromHome?'delivery':open?'post':'route')
  },remember)
 }
 if(screen==='delivery'){
  const origin=s.deliveryReturn
  const cancel=()=>{
   if(origin==='pickupMap')save({pickupDraft:{query:s.from,point:s.pickupPoint,recent:s.pickupRecent}},'pickupMap')
   else visit(origin)
  }
  bindDelivery(root.querySelector('.deliveryScreen'),editing||s.delivery||{to:s.to},()=>s.from,cancel,delivery=>{
   if(origin==='requestReview')return save({delivery,to:delivery.to},origin)
   const open=origin==='post'
   const fromHome=origin==='home'||origin==='pickupMap'
   save({delivery,to:delivery.to,mode:open?'open':'direct',carrier:null,loadReturn:'delivery'},fromHome?'load':open?'post':'route')
  },remember)
 }
 if(screen==='load'){
  const draft=s.loadDraft||loadValues(s)
  const reviewing=s.loadReturn==='requestReview'
  bindLoad(root.querySelector('.loadScreen'),draft,()=>reviewing?save({loadDraft:null},s.loadReturn):visit(s.loadReturn),values=>{
   if(reviewing)return save({...values,loadDraft:null},s.loadReturn)
   const fromHome=s.loadReturn==='delivery'
   save({...values,loadDraft:null,carrier:null,...(fromHome?{vehicleReturn:'load'}:{})},fromHome?'vehicle':s.loadReturn)
  },()=>{s.loadDraft=draft;persist()})
 }
 if(screen==='vehicle'){
  const origin=s.vehicleReturn,fromLoad=origin==='load'
  const reviewing=origin==='requestReview'
  const initial=fromLoad?s:{...s,vehicleType:s.vehicleType||(reviewing&&s.carrier?demoCarriers[s.carrier].type:'any'),
   bodyType:reviewing&&s.carrier?listingBody(s,s.carrier):s.bodyType}
  bindVehicle(root.querySelector('.vehicleScreen'),s.loadDraft||s,editing||s.vehicleDraft||initial,()=>save({vehicleDraft:null},origin),settings=>{
   if(s.loadDraft)return visit('load')
   if(reviewing)return save({...settings,vehicleDraft:null},origin)
   save({...settings,vehicleDraft:null,carrier:null,timeReturn:'vehicle'},fromLoad?'timing':origin)
  },vehicleDraft=>save({vehicleDraft,loadReturn:fromLoad?'delivery':'vehicle'},'load'),remember)
 }
 if(screen==='carriers'){
  const view=s.results??={}
  bindCarriers(root.querySelector('.carrierScreen'),s,view,{
   back:()=>visit('route'),filters:()=>visit('filters'),changed:persist,
   details:id=>save({carrier:id,mode:'direct'},'listing'),
   post:()=>save({mode:'open',carrier:null},'post'),
   reset:()=>save({results:{...view,...defaultFilters}},'carriers')
  })
 }
 if(screen==='filters'){
  bindCarrierFilters(root.querySelector('.carrierFilters'),s,s.results||{},()=>visit('carriers'),
   values=>save({results:{...s.results,...values}},'carriers'))
 }
 if(screen==='timing'){
  const origin=['post','route','vehicle','requestReview'].includes(s.timeReturn)?s.timeReturn:'home'
  const search=origin==='vehicle'
  bindTiming(root.querySelector('.timingScreen'),s,editing?editing.start:s.slot,search?'Find carriers':'Save pickup time',
   ()=>visit(origin),slot=>save({slot,carrier:origin==='requestReview'?s.carrier:null},search?'carriers':origin),editing?editing.later:s.slot!=null,remember)
 }
 const heading=root.querySelector('h1:not(.filterPreview h1)')
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 window.scrollTo(0,0)
}
