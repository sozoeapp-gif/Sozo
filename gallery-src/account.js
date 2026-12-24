// Role-specific local demo preferences and booking messages.
const accountPages=['S12','S13','S15',...settingsPages]
function roleSettings(s,role){
 s.settings??={}
 return s.settings[role]??={}
}
function profileInitials(name){
 return bookingText(name.trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase())
}
function inboxEvents(s,role){
 const demo=s===previewDriver,driver=role==='Driver'
 if(demo)return [
  {name:driver?'New request':s.terms?assignedNotice(s,demoCarriers[s.assignment?.carrier]?.name||'Imran'):'Driver assigned',time:'10:42',to:driver?'D26':'C17'},
  {name:driver?'Quote accepted':'New quote',time:'09:25',to:driver?'D29':'C17'},
  {name:'Payment confirmed',time:'Yesterday',to:driver?'D39':'C25'}]
 const items=(s.log||[]).filter(event=>event!=='New booking').slice(0,20)
 if(s.terms&&hasAssignment(s)&&!driver)items.unshift(assignedNotice(s,requestDetails(s).carrier.name))
 return items.map((name,i)=>({name,time:i?'Earlier':'Latest',to:orderStatus[s.step]?'booking':null}))
}
function unreadEvents(s,role){
 const prefs=roleSettings(s,role)
 return inboxEvents(s,role).some(event=>!prefs.read?.includes(event.name))
}
function accountPage(id,s,role){
 const driver=role==='Driver',demo=s===previewDriver,p=roleSettings(s,role)
 const page=(label,body,action)=>workPage(id,label,body,action).replace('<form ','<form data-actor="'+role+'" ')
 const profile=sampleAccount(driver)
 const name=(demo?galleryProfiles[role.toLowerCase()]:s.profiles?.[role])||profile.name
 const events=inboxEvents(s,role)
 if(id==='S12'){
  const rows=events.map((ev,i)=>{
   const unread=!p.read?.includes(ev.name)
   return workRow('open'+i,'bell',unread?'<b class="newEvent">'+bookingText(ev.name)+'</b>':bookingText(ev.name),ev.time)
  })
  return page('Notifications',rows.length?pair(h(demo?'Today':'Recent'),unreadEvents(s,role)?workBtn('read','Mark all read','plain'):small('All read'))+
   div('tools noticeList',rows.slice(0,2).join(''))+(rows.length>2?h('Earlier')+div('tools noticeList',rows.slice(2).join('')):''):div('emptyArt',art())+h('No updates yet')+small('Booking and payment updates will appear here.'))
 }
 if(id==='S13'){
  const ev=events.find(item=>item.name===p.message)||(!p.message&&events[0])
  return page(ev?bookingText(ev.name):'Update unavailable',ev?small(ev.time)+(ev.to?jobSummary(demo?jobState(s,'D28'):s):small('No current booking.')):small('Return to the inbox for recent updates.'),ev?.to?'View booking':'Back to inbox')
 }
 if(id==='S15')return page('Edit profile',avatar(profileInitials(name))+workField('fullName','Full name',name,'maxlength="60"')+
  workField('contact','Contact number',p.phone||'','type="tel" inputmode="numeric" placeholder="Sample number · 10 digits" maxlength="10"')+
  small(p.phone?'Unverified · Demo only':'Optional · Use a sample number')+h('Google account')+small(profile.email)+workBtn('cancel','Cancel','plain'),'Save changes')
 return settingsView(id,s,role,page,p)
}
function bindAccount(form,s,go,fail){
 const id=form.dataset.workPage,role=form.dataset.actor,demo=s===previewDriver,p=roleSettings(s,role)
 const events=inboxEvents(s,role)
 if(!['S12','S13','S15'].includes(id))return bindSettings(form,s,go,fail,p,role)
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='back'||op==='cancel')return go(backTarget(s,id,id==='S13'?'S12':'S14'))
  if(op==='read'){p.read=events.map(ev=>ev.name);return go(id)}
  if(op.startsWith('open')){
   const ev=events[Number(op.slice(4))]
   p.message=ev.name
   p.read=[ev.name,...(p.read||[]).filter(n=>n!==ev.name)].slice(0,20)
   go('S13')
  }
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  if(id==='S13')return go((events.find(ev=>ev.name===p.message)||(!p.message&&events[0]))?.to||'S12')
  if(id!=='S15')return
  const name=form.elements.fullName.value.trim().replace(/\s+/g,' ')
  const phone=form.elements.contact.value.trim()
  if(!/\p{L}/u.test(name)||name.length>60)return fail('Enter a name with at least one letter.')
  if(phone&&!/^\d{10}$/.test(phone))return fail('Enter a 10-digit sample number or leave it blank.')
  if(demo)galleryProfiles[role.toLowerCase()]=name
  else{s.profiles??={};s.profiles[role]=name}
  p.phone=phone
  go('S14')
  showSaved('Profile saved')
 }
}
