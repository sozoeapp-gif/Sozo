// Visual route components. The guided demo supplies its own destinations.
Object.assign(paths,{
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 down:'m6 9 6 6 6-6',calendar:'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
 star:'m12 2 3 6.4 7 .9-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-.9Z',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01',
 shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6',
 play:'M7 4v16l12-8Z',pause:'M8 5v14m8-14v14',
 gear:'M9 4l1-2h4l1 2 2 1 3 0 2 4-2 2v2l2 2-2 4h-3l-2 1-1 2h-4l-1-2-2-1H4l-2-4 2-2v-2L2 9l2-4h3ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z'
})
const jump=(to,label,cls='',aria='')=>'<button type="button" class="'+cls+'" data-screen="'+to+'"'+(aria?' aria-label="'+aria+'"':'')+'>'+label+'</button>'
function tabs(driver,on,go=jump){
 const items=driver?[['D11','Work','truck'],['D16','Listings','list'],['D28','Jobs','jobs'],['D38','Earnings','earn'],['S14','Account','user']]:[['C01','Home','home'],['C27','Orders','box'],['S14','Account','user']]
 return '<nav class="tabs '+(driver?'five':'three')+'" aria-label="'+(driver?'Driver':'Customer')+'">'+items.map(([id,name,i])=>{
  const selected=name===on
  const tab=go(id,icon(i)+'<span>'+name+'</span>','tab'+(selected?' on':''))
  return selected?tab.replace('<button','<button aria-current="page"'):tab
 }).join('')+'</nav>'
}
const bell=go=>go('S12',icon('bell')+'<i></i>','inbox','Notifications')
const dockHead=(go=jump,amount='')=>head(div('flex',(amount?go('D38',amount,'today'):'')+bell(go)))
const split=(label,note='')=>div('grow','<b>'+label+'</b>'+(note?small(note):''))
const tool=(i,t,n,to,go=jump)=>go(to,icon(i)+split(t,n)+icon('right'),'tool')
const ribbon=(a='Mill Lane',b='Lake Road')=>div('route','<b>'+a+'</b><b>'+b+'</b>')
const labeled=(name,value)=>div('labeled',small(name)+field(value))
const hint=(i,text)=>div('notice',icon(i)+text)
const cashTotal=(t='Total',n='700')=>div('pricebar',h(t)+price(n))
const lines=(...rows)=>div('prices',rows.map(([a,b])=>pair(a,'<b>'+b+'</b>')).join(''))
const segments=(...a)=>div('options',a.map(l=>'<b>'+l+'</b>').join(''))
const avatar=letters=>div('avatar',letters)
const summaryBox=()=>div('panel stack',route+rule+pair(job,tag('Covered')))
const amountList=()=>div('prices',rates)+cashTotal()
const carInfo=(name='Mini truck',note='Covered · Up to 750 kg')=>div('vehicle flex',van()+split(name,note))
const roundMark=(i='ok')=>div('roundMark',icon(i))
const task=(name,body,label='',to='',cls='')=>app(div('head flex',jump('back',icon('back'),'backBtn','Back'))+div('scroller pad stack task '+cls,title(name)+body)+(label?div('foot',jump(to,label,'action')):''))
const place=(id,i,t,n)=>tool(i,t,n,id)
const contacts=(d=false)=>div('flex',avatar(d?'IR':'AK')+split(d?'Imran Raza':'Aarif Khan',d?'Mini truck · DEMO 17':'Sender · Mill Lane')+div('call',icon('phone')))
const entryForm=(name,txt,button,to)=>app(div('detail',div('head flex',jump('back',icon('back'),'backBtn','Back')+logo)+div('sheet stack',title(name)+txt+(button?jump(to,button,'action'):''))),'login')
function customerHome(go=jump,current=null){
 const active=current&&current.active
 const search=div('addressBox',go('C02',div('dot','')+'Pickup location'+icon('aim'),'address')+go('C04',div('square','')+'Drop-off location'+icon('right'),'address'))
 const header=pair(title('Where to?'),go('C07',icon('time')+'Now'+icon('down'),'when'))
 const recent=go('C02',icon('time')+split('Mill Lane','Lake Road')+icon('right'),'tool recent')
 const post=go('C11',icon('add')+split('Post a load','Get quotes from drivers')+icon('right'),'tool post')
 const hero=active?div('liveMap',map('track')):div('photo','')
 const focus=active?div('stack',pair(title(current.title),tag('J017'))+div('flex',van()+split(current.route,current.note))+go('C19',current.cta,'action')):''
 return app(dockHead(go)+div('scroller',hero+div('orderSheet stack',focus+(active?go('C27','View orders','plain'):header+search+h('Recent')+recent+post)))+tabs(false,'Home',go),'start')
}
function driverHome(go=jump,online=false,jobInfo=null,earnings='₹1,450 today'){
 const change=go('toggle',icon(online?'pause':'play')+(online?'Go offline':'Go online'),'availability'+(online?' live':''))
 const titleRow=pair(title(online?'You’re online':'You’re offline'),jobInfo?.locked?tag('On job'):change)
 const jobLink=jobInfo?go('D28',icon('box')+split(jobInfo.title,jobInfo.route)+price(jobInfo.fee)+icon('right'),'openJob'):null
 const vehicle=div('vehicle flex',van()+split('Mini truck','DEMO 17 · 750 kg'))
 const links=div('workLinks',go('D12',icon('route')+'My routes','shortcut')+go('D22',icon('search')+'Find jobs','shortcut'))
 const work=div('sheet stack',titleRow+(jobLink||vehicle)+links)
 return app(dockHead(go,earnings)+div('detail',map('work')+work)+tabs(true,'Work',go),'mapview driverHome')
}
function accountView(d,go=jump){
 const profile=div('profile flex',avatar(d?'IR':'AK')+split(d?'Imran Raza':'Aarif Khan',d?'imran@example.com':'aarif@example.com'))
 const item=(i,label,n,to)=>tool(i,label,n,to,go)
 return app(dockHead(go)+content(title('Account')+profile+div('tools',item('user','Edit profile','','S15')+(d?item('truck','Vehicle and documents','Mini truck · DEMO 17','D40'):'')+item('bell','Notifications','','S12')+item('gear','Settings','','S16')+item('help','Help and support','','S21')+item('back','Sign out','','S20')))+tabs(d,'Account',go),'account')
}
function emptyState(name,copy,to,action){return div('empty stack',art()+h(name)+small(copy)+jump(to,action,'action'))}
function summaryPage(i,empty){
 const [name,filters,first,second,tab]={
  C27:['Orders',['Active','Upcoming','Past'],'In transit','Track delivery','C19'],
  D28:['Jobs',['Active','Assigned','Past'],'In transit','Open job','D32'],
  D16:['Listings',['Published','Drafts','Closed'],'Published','View requests','D20']
 }[i]
 const listing=i==='D16',customer=i==='C27'
 const contentBlock=empty?emptyState('No '+name.toLowerCase()+' yet',customer?'Plan a delivery to get started.':listing?'Choose a route to offer your truck.':'Find a load that fits your route.',customer?'C01':listing?'D17':'D22',customer?'Find a carrier':listing?'Create listing':'Find jobs'):
 div('orderBlock stack',pair(h(listing?'Mini truck':'J017'),tag(first))+
 (listing?carInfo('One request','Today · 10:00–14:00'):div('miniMap',map('track')))+route+rule+
 pair(listing?'750 kg · Covered':job,price('700'))+jump(tab,second,'action'))+
 (listing?place('D17','add','Create listing',''):customer?place('C28','doc','Order details','Imran · DEMO 17'):place('D22','search','Find jobs','See other loads'))
 return app(dockHead()+content(title(name)+segments(...filters)+contentBlock)+tabs(!customer,name),'overview')
}
function screenView(id,v,r){
 const d=r==='driver',driverName=d?'Imran Raza':'Aarif Khan',email=d?'imran@example.com':'aarif@example.com'
 const page=(t,b,l,to=destination(id,r),cls)=>task(t,b,l,to,cls)
 const info=(label,body,action,to,mark)=>page(label,roundMark(mark)+body,action,to,'result')
 const mapPage=(name,mode,body,label)=>app(div('detail',map(mode)+sheet(title(name)+body+jump(destination(id,r),label,'action'))),'mapview')
 const inboxBooking=d?'D29':'C28'
 if(id.startsWith('A'))return adminView(id,v)
 switch(id){
 case 'C01':return customerHome(jump,v?{active:true,title:'On the way',route:routeLine,note:'12 min remaining',cta:'Track delivery'}:null)
 case 'D11':return driverHome(jump,v,v?{title:'New request',route:routeLine,fee:700}:null)
 case 'C27':case 'D16':case 'D28':return summaryPage(id,v)
 case 'S03':return entryForm('Choose an account',jump('S05',avatar(d?'IR':'AK')+split(driverName,email)+icon('right'),'tool')+small('Sample Google account'),'Cancel','S02')
 case 'S04':return entryForm(v?'Sign-in failed':'Signing in…',v?small('Check your connection and try again.'):div('spinner','')+small('Checking your Google account.'),v?'Get help':'',v?'S06':'S05')
 case 'S05':return app(head('')+div('scroller',div('photo'+(d?' driver':''),'')+div('pad stack',title('What should we call you?')+labeled('Full name',driverName)+small(email)))+div('foot',jump(destination(id,r),'Continue','action')))
 case 'S06':return entryForm('Trouble signing in?',small('Check which Google account you used.')+jump('S07','Recover account','plain')+jump('S21','Get help','plain'),'Try another account','S03')
 case 'S07':return info('Recover account',h('Continue with Google')+small('Google handles account recovery. Return here when you’re ready to sign in.'),'Back to sign-in','S02','shield')
 case 'S08':return page('Sozo Admin',labeled('Staff email','review@example.com')+labeled('Password','••••••••••')+small('Invited staff only.'),'Sign in')
 case 'S09':return page('Verify your sign-in',roundMark('shield')+labeled('Authenticator code','6 digits')+small('Enter the code from your authenticator app.'),'Verify')
 case 'S10':return info('Access restricted',h('This account can’t open this page.')+small('Check your account or ask for help.'),r==='admin'?'Switch account':'Get help',undefined,'shield')
 case 'S11':return info('Sign in again',small('Your session expired. Sign in to continue.'),'Sign in',undefined,'time')
 case 'S12':return page('Notifications',h('Today')+div('tools',place('S13','bell',d?'New request':'Driver assigned','J017 · Just now')+place(d?'D25':'C15','doc',d?'Quote accepted':'New quote','Mill Lane → Lake Road · 9:25'))+h('Earlier')+place(d?'D39':'C25','cash','Payment confirmed','J016 · Yesterday'))
 case 'S13':return page(d?'New booking request':'Your driver is on the way',small('Today · 10:42')+carInfo()+h('Booking J017')+summaryBox(),d?'View request':'View booking')
 case 'S14':return accountView(d)
 case 'S15':return page('Edit profile',avatar(d?'IR':'AK')+labeled('Full name',driverName)+labeled('Contact number','+91 ••••• ••123')+labeled('Google account',email)+small('Change your sign-in email in Google.'),'Save changes')
 case 'S16':return page('Settings',div('tools',place('S17','bell','Notifications','Bookings and payments')+place('S18','pin','Location and privacy','Location access and data')+place('S19','shield','Security','Signed-in devices'))+rule+small('Terms of service · Privacy policy'))
 case 'S17':return page('Notifications',h('Updates')+lines(['Booking updates',tag('On')],['Payment updates',tag('On')],['Product news',tag('Off','neutral')])+hint('bell','Notifications are allowed on this device.'),'Save preferences')
 case 'S18':return page('Location access',roundMark('pin')+h('While using Sozo')+small(d?'Share location during an active trip.':'Use your location to suggest a pickup. You can also enter an address manually.')+row('gear','Manage access')+rule+small('Your data')+row('user','Request account deletion'))
 case 'S19':return page('Security',hint('shield','Signed in with Google')+h('Devices')+row('user','This phone',tag('Current'))+row('time','Chrome · Yesterday','Sign out'))
 case 'S20':return page('Sign out?',small('You’ll need to sign in again to manage your bookings.')+jump('S14','Cancel','plain'),'Sign out')
 case 'S21':return page('Help',place(inboxBooking,'box','Booking J017',routeLine)+h('What do you need?')+div('tools',place('S22','truck','A delivery problem')+place(d?'D37':'C32','cash','Payments')+place('S06','user','Account access')+place('S23','doc','My support cases')),'Contact support')
 case 'S22':return page('Report a problem',h('J017 · '+routeLine)+labeled('Category','Damaged item')+labeled('What happened?','One carton was dented at delivery.')+row('add','Attach photo · Optional'),'Submit issue')
 case 'S23':return page('Case H04',tag('Under review','amber')+h('Booking J017')+small('Damaged carton at delivery')+rule+row('time','Review started'+small('Today · 11:40'),'')+row('ok','Report received'+small('Today · 11:32'),''),'Add information')
 case 'C02':return page('Pickup location',field(icon('search')+'Mill Lane')+place('C03','aim','Use my location')+place('C03','pin','Choose on map')+h('Recent places')+place('C03','time','Mill Lane','Blue gate')+place('C03','time','North Gate','Market entrance'),'Confirm on map')
 case 'C04':return page('Where’s it going?',labeled('Drop-off location','Lake Road')+labeled('Landmark','Opposite Hill Park')+h('Who will receive it?')+choice('I’ll receive it',true)+choice('Someone else')+row('phone','+91 ••••• ••123',tag('Verified')),'Continue')
 case 'C06':return page('Vehicle and help',carInfo()+choice('Covered body',true)+choice('Open body')+h('Handling')+row('box','Loading','1 helper')+row('box','Unloading','1 helper')+row('route','Access','Ground floor')+small('Keep boxes upright. Do not stack.'),'Choose pickup time')
 case 'C07':return page('Pickup time',summaryBox()+choice(icon('time')+'Now',!v)+choice(icon('calendar')+'Schedule for later',v)+(v?labeled('Date','Tomorrow')+labeled('Pickup window','10:00–11:00'):small('We’ll show the earliest arrival for each carrier.')),'Find carriers')
 case 'C09':return page('Filters',h('Vehicle')+choice('Covered mini truck',true)+choice('Pickup')+h('Handling')+row('box','Loading help',tag('On'))+row('box','Unloading help',tag('On'))+labeled('Maximum total','₹1,000'),'Apply filters')
 case 'C10':return page('Mini truck',div('vehicleHero',van())+pair(h('Imran'),tag('Verified'))+lines(['Pickup','8 min'],['Body','Covered'],['Capacity','750 kg'],['Helpers','1 at each end'])+cashTotal('Estimated total')+small('Driver confirmation required.'),'Request this truck')
 case 'C11':return page('Post a load',art()+small('Ask drivers on this route for quotes.')+div('tools',place('C02','route',routeLine,'Pickup and delivery')+place('C05','box',job,'60 × 40 × 35 cm')+place('C06','truck','Covered truck','Help at both stops')+place('C07','time','Pickup now')),'Review request')
 case 'C12':return page('Review request',summaryBox()+lines(['Pickup','Now'],['Loading','1 helper'],['Unloading','1 helper'],['Payment','Cash at delivery'] )+hint('doc','Review the final price before booking.'),'Send request')
 case 'C13':return page(v?'Request expired':'Waiting for quotes',div('miniMap',map('work'))+summaryBox()+small(v?'No drivers responded. Change the pickup time or try again.':'We’ll let you know when drivers respond.')+place('C30','close','Cancel request'),v?'Edit request':'View offers')
 case 'C14':return page('Compare quotes',summaryBox()+[false,true].map(other=>jump('C15',van(other)+split(other?'Adil':'Imran',other?'Pickup · 18 min':'Mini truck · 8 min')+price(other?'920':'700'),'tool bid')).join('')+hint('user','Both include help at each stop.'),'Review ₹700 quote')
 case 'C15':return page('Your quote',carInfo('Imran · Mini truck','8 min to pickup')+tag('Valid for 10 min','amber')+amountList()+small('Covered vehicle and one helper at each stop.')+jump('C14','Decline quote','plain'),'Review booking')
 case 'C17':return mapPage('Driver assigned','track',contacts(true)+pair(h('8 min to pickup'),price('700'))+place('C28','doc','Booking J017',routeLine),'Pickup instructions')
 case 'C18':return page('Pickup handover',contacts(true)+summaryBox()+h('Pickup code')+div('pinCode','3184')+hint('shield','Share only after checking the truck and loading all six boxes.')+place('S22','help','Report a problem'),'Track delivery')
 case 'C20':return page('At delivery',contacts(true)+h('Lake Road')+small('Opposite Hill Park · 6 boxes')+rule+h('Delivery code')+div('pinCode','6259')+small('Check every box before giving the driver this code.')+place('S22','help','Something is wrong'))
 case 'C21':return info('Delivered',h('6 boxes received')+small('Lake Road · Today at 11:18')+cashTotal('Still to pay'),'Pay ₹700')
 case 'C23':return page('Confirm payment',carInfo('Imran','Cash · J017')+amountList()+hint('cash','Only confirm after handing the driver ₹700.'),'I paid ₹700 in cash')
 case 'C24':return info(v?'Cash disputed':'Waiting for Imran',cashTotal('You reported')+small(v?'The driver has not received the full amount. Ask support to review it.':'The driver needs to confirm receipt. Don’t pay again.')+place('C32','help','Get payment help'),v?'Report issue':'',undefined,'time')
 case 'C25':return page('Booking receipt',pair(h('J017'),tag('Paid'))+small('Today · 11:20 · Cash')+summaryBox()+amountList()+pair('Balance',price('0')),'Rate delivery')
 case 'C26':return page('How was the delivery?',contacts(true)+div('stars',icon('star').repeat(5))+h('What went well?')+choice('Careful handling',true)+choice('On time')+labeled('Comment · Optional','All six boxes arrived safely.')+jump('C27','Skip','plain'),'Submit rating')
 case 'C28':return page('Order J017',tag('In transit')+contacts(true)+summaryBox()+lines(['Pickup','10:42'],['Arrival','11:18'],['Cash due','₹700'] )+place('S21','help','Get help'),'Track delivery')
 case 'C29':return page('Edit request',place('C02','route',routeLine)+place('C05','box',job)+place('C07','time','Tomorrow · 10:00–11:00')+hint('time','Drivers will need to review your changes.'),'Save changes')
 case 'C30':return page('Cancel request?',summaryBox()+small('The driver hasn’t collected your load.')+choice('Plans changed',true)+choice('No longer needed')+jump('C13','Keep request','plain'),'Confirm cancellation')
 case 'C31':return page('Book again',summaryBox()+carInfo()+small('Review the load and choose a new pickup time. Prices may change.')+place('C05','box','Edit load details'),'Choose a time')
 case 'C32':return page('Payment issue',cashTotal('Reported cash')+h('Booking J017')+labeled('Issue','Driver hasn’t confirmed')+labeled('Details','I paid the driver at Lake Road.')+row('add','Attach proof · Optional')+hint('shield','Don’t pay again while we review this.'),'Request review')
 case 'D02':return page('Your details',avatar('IR')+labeled('Full name','Imran Raza')+labeled('Contact number','+91 ••••• ••456')+labeled('Google account',email)+small('Use the name on your driving licence.'),'Continue')
 case 'D03':return page('Your vehicle',carInfo()+labeled('Registration','DEMO 17')+labeled('Vehicle type','Mini truck')+labeled('Body','Covered')+labeled('Payload capacity','750 kg')+labeled('Load bed · L × W × H','210 × 145 × 140 cm'),'Continue')
 case 'D05':return page('Vehicle registration',art(true)+h('Include all four corners')+small('Keep the plate number in focus. Avoid glare and shadows.')+place('D06','doc','Choose a file','JPG, PNG or PDF'),'Take a photo')
 case 'D06':return page('Check the photo',div('documentPreview',art(true)+h('Registration · DEMO 17'))+small('Can you read the plate number and expiry date?')+place('D05','doc','Retake or replace'),'Use this file')
 case 'D07':return page('Review application',carInfo()+place('D02','user','Imran Raza','Contact verified')+place('D03','truck','DEMO 17','Mini truck · Covered')+place('D04','doc','4 documents','Ready for review')+hint('time','You can take jobs after approval.'),'Submit application')
 case 'D10':if(v)return info('Not approved',h('Vehicle details don’t match')+small('Contact support before submitting another application.'),'Get help','S21','shield');break
 case 'D12':return page('My routes',div('miniMap',map('track'))+place('D14','route',routeLine,'Today · 10:00–14:00')+place('D14','route','North Gate → Depot','Tomorrow · 13:30')+place('D15','time','Manage availability'),'Add route')
 case 'D13':return page('Add route',labeled('Start','Mill Lane')+labeled('Destination','Lake Road')+labeled('Day','Today')+labeled('Departure window','10:00–14:00')+row('truck','Mini truck','DEMO 17'),'Preview route')
 case 'D14':return mapPage('Route preview','track',route+pair('Today','10:00–14:00')+place('D17','add','Create a listing'),'Save route')
 case 'D15':return page('Availability',h('Mill Lane → Lake Road')+labeled('Available from','10:00')+labeled('Available until','14:00')+h('Repeat')+choice('Weekdays',true)+choice('Just today')+small('Confirmed jobs keep their original times.'),'Save hours')
 case 'D17':return page('New listing',h('Choose route')+choice(routeLine,true)+choice('North Gate → Depot')+place('D13','add','Add route')+h('Vehicle')+carInfo('Mini truck','DEMO 17 · 750 kg'),'Set listing terms')
 case 'D18':return page('Listing terms',labeled('Departure','Today · 10:00–14:00')+labeled('Available payload','750 kg')+labeled('Vehicle price','₹450')+labeled('Loading · 1 helper','₹150')+labeled('Unloading · 1 helper','₹100')+cashTotal(),'Review listing')
 case 'D19':return page('Publish listing',carInfo()+div('panel stack',route+small('Today · 10:00–14:00'))+amountList()+small('Requests need your approval.'),'Publish listing')
 case 'D20':return page('Your listing',tag('Published')+carInfo()+route+cashTotal('Listed price')+place('D21','gear','Manage listing')+h('Requests')+place('D26','box',job,'Pickup now · 2 helpers'),'Review request')
 case 'D21':return page('Manage listing',route+place('D18','doc','Edit terms')+choice('Pause new requests',true)+choice('Close listing')+small('Confirmed bookings will continue.'),'Pause listing')
 case 'D22':if(v)return page('Find jobs',emptyState('No loads nearby','Change the route or check back later.','D12','View routes'));break
 case 'D23':return page('Load details',art()+summaryBox()+lines(['Largest box','60 × 40 × 35 cm'],['Pickup','Now'],['Body','Covered'],['Helpers','1 at each end'] )+hint('ok','Within your 750 kg limit.'),'Make an offer')
 case 'D25':return page('Offer sent',tag('Awaiting customer','amber')+summaryBox()+amountList()+small('You can start once the customer confirms the booking.')+place('D22','search','Find other jobs'))
 case 'D26':return page('New job request',tag('Pickup now','amber')+summaryBox()+carInfo()+lines(['Helpers','1 at each end'],['Payment','Cash'] )+cashTotal('Requested price'),'Review response')
 case 'D27':return page('Respond to request',summaryBox()+amountList()+place('D24','doc','Suggest another price')+jump('D20','Decline request','plain'),'Accept ₹700')
 case 'D29':return page('Job J017',tag('Assigned')+contacts()+summaryBox()+lines(['Pickup','Mill Lane · Blue gate'],['Helpers','1 at each end'],['Collect','₹700'] )+place('D35','help','Report a problem'),'Head to pickup')
 case 'D30':return mapPage('Pickup · Mill Lane','track',contacts()+row('pin','Blue gate','')+small('Confirm arrival when you reach the sender.'),'I’ve arrived')
 case 'D32':return mapPage('In transit','track',pair(h('Lake Road'),tag('12 min'))+small('Opposite Hill Park · 6 boxes')+place('D35','help','Report a delay'),'Arrived at delivery')
 case 'D33':return page('Verify delivery',h('Lake Road')+small('Opposite Hill Park · J017')+art()+row('ok','6 boxes unloaded','')+labeled('Receiver’s delivery code','Enter 4 digits')+place('D35','help','Receiver unavailable'),'Verify delivery')
 case 'D34':return info('Delivery verified',h('J017 · Lake Road')+small('All six boxes received at 11:18.')+cashTotal('Collect in cash'),'Record collection')
 case 'D35':return page('Delivery problem',summaryBox()+choice('Receiver unavailable',true)+choice('Goods damaged')+choice('Delay on route')+hint('shield','Stay with the load until support confirms what to do.'),'Contact support')
 case 'D36':return page('Cash collection',contacts()+amountList()+labeled('Amount received','₹700')+small('Only confirm the amount in your hand.')+place('S22','help','Report missing cash'),'Confirm ₹700 received')
 case 'D37':return info(v?'Amounts differ':'Cash confirmed',lines(['Sender reported','₹700'],['You reported',v?'₹600':'₹700'])+small(v?'The ₹100 difference needs review.':'This payment is included in earnings.'),v?'Get help':'View transaction',undefined,v?'help':'ok')
 case 'D39':return page('Transaction J017',tag('Confirmed')+small('Today · 11:20 · Cash')+summaryBox()+amountList()+place('S22','help','Report a payment issue'))
 case 'D40':return page('Vehicle documents',carInfo('Mini truck · DEMO 17')+row('list','Insurance',tag('Due soon','amber'))+row('doc','Registration',tag('Valid'))+row('card','Driving licence',tag('Valid'))+small('Submit a replacement before your insurance expires.'),'Update insurance')
 }
}
