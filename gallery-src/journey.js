// Guided review uses only fixture documents. No identity information leaves the browser.
function showJourney(root,s,role,visit,persist,clean,screen){
 const docs=['Driving licence','Vehicle registration','Insurance','Vehicle photo']
 const files=s.docs||[false,false,false,false]
 const count=files.filter(Boolean).length
 const status=s.application||'draft'
 const pending=status==='pending', approved=status==='approved',fix=status==='fix'
 const active=!['draft','closed','done'].includes(s.step)
 const locked=active&&!['review','request'].includes(s.step)
 const events=[]
 const btn=(label,handler,cls='action',disabled=false)=>'<button class="'+cls+'" type="button" data-j="'+(events.push(handler)-1)+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 const link=(label,to,cls,r=role)=>btn(label,()=>visit(to,r),cls)
 const item=(i,label,handler,detail='')=>btn(icon(i)+div('grow',label)+detail+icon('right'),handler,'row')
 const back=(to)=>link(icon('back')+'Back',to,'return')
 const layout=(name,inside,buttons='',to='roles')=>app(div('head pair',back(to)+logo)+content(title(name)+inside)+(buttons?div('foot stack',buttons):''))
 const save=(patch,to,r=role)=>{Object.assign(s,patch);persist();visit(to,r)}
 const summary=()=>div('panel stack',pair(h('J017'),tag(({draft:'Draft',review:'Draft',request:'Requested',offer:'Offer',booked:'Booked',pickup:'At pickup',moving:'In transit',delivery:'At delivery',hold:'On hold',due:'Cash due',paid:'Check cash',issue:'Disputed',done:'Paid',closed:'Closed',cancel:'Cancelling'})[s.step]))+div('route','<b>'+clean(s.from)+'</b>'+rule+'<b>'+clean(s.to)+'</b>')+pair(s.weight===''?'Weight needed':clean(s.weight)+' kg · 6 boxes',price(s.fee)))
 const list=()=>docs.map((name,i)=>pair(name,tag(files[i]?'Attached':'Missing',files[i]?'':'amber'))).join('')
 const driver=role==='Driver'
 const go=(id,label,cls='',name='')=>{
  const pages={C01:'home',C02:'booking',C04:'booking',C07:'timing',C11:'booking',C19:'booking',C27:'orders',D11:'driver',D16:'listings',D12:'routes',D22:'jobs',D28:'jobs',D38:'earnings',S12:'inbox',S14:'account',S15:'profile',S16:'settings',S20:'welcome',S21:'help',D40:'vehicle'}
  const action=()=>{
   if(id==='toggle'){if(!locked)save({online:!s.online},'driver');return}
   if(id==='D28'&&cls==='openJob'){visit('booking');return}
   if(id==='C19'&&s.step==='moving'){visit('tracking');return}
   visit(pages[id])
  }
  if(cls==='openJob')name=(s.step==='request'?'New job request':'Current job')+' ₹'+s.fee
  return btn(label,action,cls).replace('<button','<button data-nav="'+id+'"'+(name?' aria-label="'+name+'"':''))
 }
 const tabPage=(label,body)=>app(dockHead(go)+content(title(label)+body)+tabs(driver,label,go),'overview')
 const href=clean(s.from)+' → '+clean(s.to)
 const hasJob=approved&&s.online&&active&&s.step!=='review'
 let ui='',extra=link('Switch role','roles','return')
 switch(screen){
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
  ui=customerHome(go,active?{active:true,title:trip?'On the way':'Your delivery',route:href,note:clean(s.weight)+' kg · 6 boxes',cta:trip?'Track delivery':'View booking'}:null)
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
 case 'timing':
  ui=layout('Pickup time',choice('Now',true)+small('The walkthrough supports immediate pickups. Scheduled requests are shown in the gallery.'),link('Plan delivery','booking'),'home');break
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
    timeline+small('Imran · DEMO 17 · Simulated route')+
    link(stale?'Restore signal':'Simulate signal loss',stale?'tracking':'paused','secondary')+link('Back to trip','booking'))),'mapview')
  break
 }
 case 'orders':
  ui=tabPage('Orders',(s.step==='draft'?art()+h('No orders yet')+small('Your first request will appear here.'):summary())+link(s.step==='draft'?'Plan delivery':'View booking','booking'))
  break
 case 'driver':
  if(approved){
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
 const heading=root.querySelector('h1')
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 window.scrollTo(0,0)
}
