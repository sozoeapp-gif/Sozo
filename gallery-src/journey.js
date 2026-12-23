// Guided review uses only fixture documents. No identity information leaves the browser.
function showJourney(root,s,role,visit,persist,clean,screen){
 const docs=['Driving licence','Vehicle registration','Insurance','Vehicle photo']
 const files=s.docs||[false,false,false,false]
 const count=files.filter(Boolean).length
 const status=s.application||'draft'
 const pending=status==='pending', approved=status==='approved',fix=status==='fix'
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
 const save=(patch,to,r=role)=>{Object.assign(s,patch);persist();visit(to,r)}
 const amount=s.fee==null||(s.mode==='open'&&s.step==='offer')?'Open request':price(s.fee)
 const summary=()=>div('panel stack',pair(h('J017'),tag(({draft:'Draft',review:'Draft',request:'Requested',offer:'Offer',booked:'Booked',pickup:'At pickup',moving:'In transit',delivery:'At delivery',hold:'On hold',due:'Cash due',paid:'Check cash',issue:'Disputed',done:'Paid',closed:'Closed',cancel:'Cancelling'})[s.step]))+ribbon(clean(s.from),clean(s.to))+pair(clean(cargo),amount))
 const list=()=>docs.map((name,i)=>pair(name,tag(files[i]?'Attached':'Missing',files[i]?'':'amber'))).join('')
 const driver=role==='Driver'
 const go=(id,label,cls='',name='')=>{
  const pages={C01:'home',C19:'booking',C27:'orders',D11:'driver',D16:'listings',D12:'routes',D22:'jobs',D28:'jobs',D38:'earnings',S12:'inbox',S14:'account',S15:'profile',S16:'settings',S20:'welcome',S21:'help',D40:'vehicle'}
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
   if(id==='toggle'){if(!locked)save({online:!s.online},'driver');return}
   if(id==='D28'&&cls==='openJob'){visit('booking');return}
   if(id==='C19'&&s.step==='moving'){visit('tracking');return}
   visit(pages[id])
  }
  if(cls==='openJob')name=s.fee==null?'Open load':(s.step==='request'?'New job request':'Current job')+' ₹'+s.fee
  return btn(label,action,cls).replace('<button','<button data-nav="'+id+'"'+(name?' aria-label="'+name+'"':''))
 }
 const tabPage=(label,body)=>app(dockHead(go)+content(title(label)+body)+tabs(driver,label,go),'overview')
 const href=clean(s.from)+' → '+clean(s.to)
 const hasJob=approved&&s.online&&active&&s.step!=='review'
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
 case 'route':case 'post':case 'requestReview':case 'quotes':case 'confirmCarrier':
  ui=customerRequest({root,s,screen,btn,visit,save,clean})
  break
 case 'welcome':
  extra=s.guided?link('Resume','roles','return'):link('Quick test','booking','return','Customer')
  ui=app(div('pad stack scroller',logo+div('grow','')+div('',title('Send a load')+link('Get started'+icon('arrow'),'login','action light'))),'welcome')
  break
 case 'login':
  extra=''
  ui=app(div('detail',div('head pair',back('welcome')+logo)+div('sheet stack',title('Welcome to Sozo')+'<p>Sign in or create an account.</p>'+btn('<b>G</b> Continue with Google',()=>save({guided:true},'roles'),'google')+div('terms','Demo only · Uses a sample account.'))),'login')
  break
 case 'roles':
  extra=link('Welcome','welcome','return')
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
  ui=accountView(driver,go);break
 case 'profile':
  ui=layout('Profile',avatar(driver?'IR':'AK')+h(driver?'Imran Raza':'Aarif Khan')+small(driver?'imran@example.com':'aarif@example.com')+small('Sample profile for this walkthrough.'),'','account');break
 case 'settings':
  ui=layout('Settings',small('This walkthrough uses sample notifications and map locations. No device permissions are needed.')+item('bell','Notifications',()=>visit('inbox')),'','account');break
 case 'help':
  ui=layout('Help',small('Switch roles to review both sides of a booking. Use the Gallery to explore support and payment issue screens.')+item('box','Booking history',()=>visit(driver?'jobs':'orders')),'','account');break
 case 'inbox':
  ui=layout('Notifications',s.log.slice(0,5).map(event=>row('bell',clean(event),'')).join(''),'',driver?'driver':'home');break
 case 'vehicle':
  ui=layout('Vehicle and documents',carInfo('Mini truck','DEMO 17 · 750 kg')+list(),'','account');break
 case 'jobs':
  ui=tabPage('Jobs',hasJob?summary()+link(s.step==='request'?'View request':'Open job','booking'):s.step==='done'?summary()+link('View payment','booking'):art()+h('No jobs yet')+small(s.online?'Check back for incoming requests.':'Go online to see new requests.')+link('Open Work','driver'));break
 case 'listings':case 'routes':{
  const block=carInfo()+ribbon()+pair('Capacity','750 kg')+pair('Cash price',price('700'))+tag(s.published?'Published':'Draft',s.published?'':'amber')+btn(s.published?'Pause listing':'Publish sample listing',()=>save({published:!s.published},'listings'))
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
  }else if(approved){
   ui=driverHome(go,s.online,hasJob?{title:s.step==='request'?'New job request':'Current job',route:href,fee:s.fee,locked}:null,'₹'+(s.step==='done'?s.fee:0)+' today')
  }else if(pending){
   ui=layout('Application in review',art(true)+tag('Under review','amber')+small('New jobs are locked until approval.')+list(),link('Review as admin','admin','action','Admin'))
  }else{
   ui=layout(fix?'One file needs a fix':'Driver setup',fix?art(true)+h('Vehicle registration')+small('The plate number is blurred. Replace this sample to continue.')+list():
   div('photo driver','')+h('Imran · Mini truck')+small('DEMO 17 · Sample driver and vehicle')+pair('Personal details',tag('Complete'))+pair('Vehicle',tag('Complete'))+pair('Documents',tag(count+' of 4','amber')),link(fix?'Replace file':'Continue setup','docs'))
  }break
 case 'docs':
  ui=layout('Your documents',art(true)+small('Tap a row to attach a sample. No real files are needed.')+div('','<div class="progress" style="--pct:'+count*25+'%"></div>')+
   docs.map((name,i)=>fix&&i!==1?pair(name,tag('Retained')):item(['card','doc','list','truck'][i],name,()=>{
    files[i]=!files[i];save({docs:files},'docs')
   },tag(files[i]?'Added':'Add',files[i]?'':'amber'))).join(''),
   btn(fix?'Resubmit':'Submit for review',()=>save({application:'pending',revision:(s.revision||0)+1},'driver'),'action',count!==4),'driver')
  break
 case 'admin':
  ui=layout('Driver review',pending?h('Imran · DEMO 17')+small('Sample submission '+s.revision)+list()+small('Try requesting a clearer registration to test resubmission.'):art(true)+h('Queue empty')+small(approved?'Imran is approved.':fix?'Waiting for a replacement registration.':'No documents submitted yet.'),
   pending?btn('Approve driver',()=>save({application:'approved',online:false},'decision'))+
   btn('Request clearer registration',()=>save({application:'fix',docs:[true,false,true,true]},'decision'),'secondary'):link(approved?'Open Work':'View driver setup','driver','action','Driver'))
  break
 case 'decision':
  ui=layout(approved?'Driver approved':'Correction requested',art(true)+small(approved?'Imran can now go online.':'Only the registration needs replacing.'),link('Continue as Driver',approved?'approved':'driver','action','Driver'),'admin')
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
 if(screen==='pickupSearch'){
  bindPickupSearch(root.querySelector('.pickupSearch'),s.pickupDraft,()=>visit(s.pickupReturn),()=>save({},'pickupMap'),persist,true)
  window.scrollTo(0,0)
  return
 }
 if(screen==='pickupMap'){
  bindPickupMap(root.querySelector('.pickupMap'),s.pickupDraft,()=>visit('pickupSearch'),place=>{
   const open=s.pickupReturn==='post'
   const fromHome=s.pickupReturn==='home'
   save({from:place.name,pickupPoint:place,pickupRecent:s.pickupDraft.recent,pickupDraft:null,carrier:null,
    mode:open?'open':'direct',deliveryReturn:'pickupMap'},fromHome?'delivery':open?'post':'route')
  })
 }
 if(screen==='delivery'){
  const origin=s.deliveryReturn
  const cancel=()=>{
   if(origin==='pickupMap')save({pickupDraft:{query:s.from,point:s.pickupPoint,recent:s.pickupRecent}},'pickupMap')
   else visit(origin)
  }
  bindDelivery(root.querySelector('.deliveryScreen'),s.delivery||{to:s.to},()=>s.from,cancel,delivery=>{
   const open=origin==='post'
   const fromHome=origin==='home'||origin==='pickupMap'
   save({delivery,to:delivery.to,mode:open?'open':'direct',carrier:null,loadReturn:'delivery'},fromHome?'load':open?'post':'route')
  })
 }
 if(screen==='load'){
  const draft=s.loadDraft||loadValues(s)
  bindLoad(root.querySelector('.loadScreen'),draft,()=>visit(s.loadReturn),values=>{
   const fromHome=s.loadReturn==='delivery'
   save({...values,loadDraft:null,carrier:null,...(fromHome?{vehicleReturn:'load'}:{})},fromHome?'vehicle':s.loadReturn)
  },()=>{s.loadDraft=draft;persist()})
 }
 if(screen==='vehicle'){
  const origin=s.vehicleReturn,fromLoad=origin==='load'
  const initial=fromLoad?s:{...s,vehicleType:s.vehicleType||'any'}
  bindVehicle(root.querySelector('.vehicleScreen'),s.loadDraft||s,s.vehicleDraft||initial,()=>save({vehicleDraft:null},origin),settings=>{
   if(s.loadDraft)return visit('load')
   save({...settings,vehicleDraft:null,carrier:null,timeReturn:'vehicle'},fromLoad?'timing':origin)
  },vehicleDraft=>save({vehicleDraft,loadReturn:fromLoad?'delivery':'vehicle'},'load'))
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
  const origin=['post','route','vehicle'].includes(s.timeReturn)?s.timeReturn:'home'
  const search=origin==='vehicle'
  bindTiming(root.querySelector('.timingScreen'),s,s.slot,search?'Find carriers':'Save pickup time',
   ()=>visit(origin),slot=>save({slot,carrier:null},search?'carriers':origin))
 }
 const heading=root.querySelector('h1:not(.filterPreview h1)')
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 window.scrollTo(0,0)
}
