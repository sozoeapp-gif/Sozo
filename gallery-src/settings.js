// Prototype controls only. Never request device permissions or modify an account.
const settingsPages=['S16','S17','S18','S19','S20']
const preferenceSwitch=(key,label,on)=>'<label class="row pref">'+div('grow',label)+'<span class="prefSwitch"><input role="switch" aria-label="'+label+'" name="'+key+'" type="checkbox" '+(on?'checked':'')+'><i aria-hidden="true"><i></i></i></span><span class="prefValue" aria-hidden="true">'+ (on?'On':'Off')+'</span></label>'
function settingsView(id,s,role,page,p){
 const driver=role==='Driver'
 const options=rows=>div('tools noticeList',rows)
 const flag=preferenceSwitch
 if(id==='S16')return page('Settings',options(
  workRow('S17','bell','Notifications','Booking and payment updates')+
  workRow('S18','pin','Location and privacy','Location access and data')+
  workRow('S19','shield','Security','Signed-in devices'))+
  (p.savedPrefs?small('Preferences saved'):'')+rule+
  workBtn('terms','Terms of service','plain')+workBtn('privacy','Privacy policy','plain'))
 if(id==='S17')return page('Notifications',h('Updates')+
  flag('booking','Booking updates',p.booking!==false)+flag('payments','Payment updates',p.payments!==false)+flag('news','Product news',!!p.news)+
  rule+pair(h('Device alerts'),tag(p.permission||'Off'))+
  workBtn('permission',p.permission?'Manage notifications':'Enable notifications','plain')+
  small('Simulated permission. Your in-app inbox stays available.'),'Save preferences')
 if(id==='S18')return page('Location access',roundMark('pin')+
  h(p.location?'While using Sozo':'Manual entry')+
  small(driver?p.location&&s.step==='moving'?'Sample location sharing is active for this trip.':'Location sharing is only used during a trip.':'Location can suggest a pickup. You can always enter an address manually.')+
  workRow('access','gear','Manage access','Simulated permission')+rule+h('Your data')+
  (p.deletion?small('Demo request recorded. Your account is unchanged.'):workRow('deletion','user','Request account deletion','')))
 if(id==='S19')return page('Security',hint('shield','Signed in with Google · Sample account')+h('Devices')+
  pair('This phone',tag('Current'))+(p.revoked?small('Other sample session signed out.'):workRow('revoke','time','Chrome · Yesterday','Sign out this sample session'))+
  workBtn('expire','Simulate session expiry','plain')+workBtn('S20','Sign out of this device','plain'))
 return page('Sign out?',small('You’ll need to sign in again to manage your bookings.')+
  (orderStatus[s.step]&&!['done','closed'].includes(s.step)?hint('shield','Your current booking will remain assigned.'):'')+
  workBtn('cancel','Cancel','plain'),'Sign out')
}
function settingsSheet(form,titleText,copy,actions){
 const old=document.activeElement,shade=document.createElement('div')
 const children=Array.from(form.children)
 shade.className='pickerShade'
 shade.innerHTML='<div role="dialog" class="sheet stack pickerSheet" aria-modal="true" aria-label="'+titleText+'">'+h(titleText)+small(copy)+
  actions.map(([label],i)=>workBtn('option'+i,label,i?'plain':'action')).join('')+
  workBtn('close',actions.length?'Cancel':'Close','plain')+'</div>'
 for(const el of children)el.inert=true
 form.append(shade)
 const buttons=[...shade.querySelectorAll('button')]
 function close(){
  dismissSheet(shade);for(const el of children)el.inert=false
  old?.focus()
 }
 shade.onclick=e=>{
  e.stopPropagation()
  if(e.target===shade)return close()
  const i=buttons.indexOf(e.target.closest('button'))
  if(i>=0){close();actions[i]?.[1]()}
 }
 shade.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
  if(e.key==='Tab'){
   e.preventDefault()
   const i=buttons.indexOf(document.activeElement)
   buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()
  }
 }
 buttons[0].focus()
}
function bindSettings(form,s,go,fail,p,role){
 const id=form.dataset.workPage,demo=s===previewDriver
 const sheet=(name,copy,actions=[])=>settingsSheet(form,name,copy,actions)
 const update=patch=>()=>{Object.assign(p,patch);go(id)}
 const permission=value=>()=>{form.dataset.permission=value;form.querySelector('.pill').textContent=value;form.querySelector('[data-work=permission]').textContent='Manage notifications'}
 form.onchange=e=>{
  if(e.target.matches('[role=switch]'))e.target.closest('.pref').querySelector('.prefValue').textContent=e.target.checked?'On':'Off'
 }
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='back'||op==='cancel')return go(backTarget(s,id,['S16','S20'].includes(id)?'S14':'S16'))
  if(settingsPages.includes(op)){p.savedPrefs=false;return go(op)}
  if(op==='expire'){if(!demo)s.signedOut=role;return go('S11')}
  if(op==='terms')return sheet('Terms of service','Prototype preview. Bookings are examples. No transport or payment is arranged.')
  if(op==='privacy')return sheet('Privacy policy','Prototype preview. Try flow stores sample details in this browser. Use fictional names and contact details.')
  if(op==='permission')return sheet('Device alerts','Simulate a choice without changing device permissions.',[['Allow in demo',permission('Allowed')],['Deny in demo',permission('Denied')]])
  if(op==='access')return sheet('Location access','Choose the sample location mode.',[['While using Sozo',update({location:true})],['Manual entry',update({location:false})]])
  if(op==='deletion')return sheet('Request account deletion?','This records a local example only. No data will be deleted.',[['Confirm demo request',update({deletion:true})]])
  if(op==='revoke')return sheet('Sign out of Chrome?','This only removes the fictional session from this demo.',[['Sign out sample session',update({revoked:true})]])
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  if(form.querySelector('.pickerShade'))return
  if(id==='S17'){
   for(const key of ['booking','payments','news'])p[key]=form.elements[key].checked
   p.permission=form.dataset.permission||p.permission
   p.savedPrefs=true;return go('S16')
  }
  if(id==='S20'){
   delete p.message;delete s.caseId;delete s.orderIndex;delete s.transaction
   orderDrafts.delete(s)
   if(demo)return go('S02')
   s.signedOut=role
   go('login')
  }
 }
}
