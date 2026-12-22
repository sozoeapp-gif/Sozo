;(()=>{
const root=document.createElement('div')
root.className='lab'
root.hidden=true
document.body.append(root)
const key='sozo.demo.1'
const fresh=()=>({step:'draft',from:'Mill Lane',to:'Lake Road',weight:90,fee:700,log:['New booking'],tries:0})
let s=fresh(), role='Customer', reveal=false, reset=false, memory=false
try{const data=JSON.parse(localStorage.getItem(key));if(data&&Array.isArray(data.log))s=data}catch{memory=true}
const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function persist(){try{localStorage.setItem(key,JSON.stringify(s))}catch{memory=true}}
let actions={}
let screen=s.guided?'roles':s.step==='draft'?'welcome':'booking'
function visit(next,r=role){
 role=r;screen=next;reveal=reset=false;renderFlow()
}
function renderFlow(){
 if(screen!=='booking'){
  root.className='journey'
  showJourney(root,s,role,visit,persist,clean,screen)
  return
 }
 root.className='lab'
 root.onclick=e=>{const btn=e.target.closest('[data-action]');if(btn)actions[btn.dataset.action]?.()}
 actions={}
 let n=0
 const button=(name,handler,style='')=>{
  actions[++n]=handler
  return '<button type="button" class="'+style+'" data-action="'+n+'">'+name+'</button>'
 }
 const switchTo=r=>visit(s.guided&&r==='Driver'&&(!s.online||s.application!=='approved')?'driver':'booking',r)
 const line=(a,b)=>'<div class="line">'+a+'<b>'+clean(b)+'</b></div>'
 const input=(id,label,value='',extra='')=>'<label>'+label+'<input id="demo-'+id+'" value="'+clean(value)+'" '+extra+'></label>'
 const val=id=>root.querySelector('#demo-'+id).value.trim()
 const fail=(message,id)=>{root.querySelector('[role=alert]').textContent=message;if(id)root.querySelector('#demo-'+id).focus()}
 const go=(step,event)=>{
  if(step==='cancel'||step==='hold'){s.resume=s.step;s.initiator=role}
  s.step=step;s.log.unshift(role+' · '+event);reveal=reset=false;persist();renderFlow()
 }
 const c=role==='Customer', stage=s.step
 let title='',hint='',body='',buttons='',who='',phase='Booking'
 function act(label,step,event=label,style=buttons?'':'primary'){
  buttons+=button(label,()=>go(step,event),style)
 }
 const cancel=()=>act('Cancel booking','cancel','Requested cancellation','')
 const total=()=>line('Transport','₹'+(s.fee-250))+line('Loading','₹150')+line('Unloading','₹100')+line('Cash total','₹'+s.fee)
 if(reset){
  title='Start over?';hint='This clears the booking, history and driver setup on this browser.'
  buttons=button('Clear demo',()=>{const guided=s.guided;s=fresh();persist();visit(guided?'welcome':'booking','Customer')},'primary')+button('Keep booking',()=>switchTo(role))
 }else switch(stage){
 case 'draft':
  title='Move your load';hint='Try a covered truck with help at both stops.';who='Customer'
  if(c){
   body=input('from','Pickup',s.from,'maxlength="60"')+input('to','Delivery',s.to,'maxlength="60"')+input('kg','Six boxes · total weight in kg',s.weight,'inputmode="numeric" type="number" min="1" max="750"')
   buttons=button('Review booking',()=>{
    const from=val('from'),to=val('to'),weight=Number(val('kg'))
    if(from.length<3)return fail('Enter a pickup address.','from')
    if(to.length<3||from.toLowerCase()===to.toLowerCase())return fail('Enter a different delivery address.','to')
    if(!Number.isInteger(weight)||weight<1||weight>750)return fail('Enter 1 to 750 kg in whole kilograms.','kg')
    Object.assign(s,{from,to,weight});go('review','Checked load')
   },'primary')
  }break
 case 'review':
  title='Check your request';who='Customer';hint='The driver can accept or suggest a new price.'
  if(c){body=total();act('Request truck','request','Sent request');act('Edit details','draft')}break
 case 'request':
  title=c?'Request sent':'New job request';who='Driver';hint='Six boxes, with loading and unloading included.'
  body=total()
  if(c)cancel()
  else{
   act('Accept at ₹700','booked','Accepted ₹700')
   act('Offer ₹750','offer','Proposed ₹750 for extra distance')
   act('Decline request','closed','Declined job')
  }break
 case 'offer':
  title='Revised offer';who='Customer';hint='Extra distance adds ₹50 to transport. The original estimate was ₹700.'
  body=line('Proposed total','₹750')
  if(c){buttons=button('Accept ₹750',()=>{s.fee=750;go('booked','Accepted ₹750')},'primary');act('Decline offer','closed','Declined revised price')}break
 case 'booked':
  title='Truck booked';who='Driver';hint='Head to the pickup address.';body=total()
  if(!c)act('Arrived at pickup','pickup','Reached pickup')
  cancel();break
 case 'cancel':
  title='Cancel this booking?';hint='The load is still with the sender.'
  who=s.initiator||(s.log[0].startsWith('Customer')?'Customer':'Driver')
  if(who===role){
   act('Confirm cancellation','closed','Cancelled before pickup')
   buttons+=button('Keep booking',()=>go(s.resume||(s.log.some(x=>x.includes('Accepted'))?'booked':'request'),'Kept booking'))
  }break
 case 'pickup':case 'delivery':{
  const first=stage==='pickup', code=first?'3184':'6259'
  phase=first?'Pickup':'Delivery';title=phase+' check'
  if(s.tries>=3){
   title='Verification paused';hint='Three wrong codes. Keep the goods safe. A support review is required.'
   buttons=button('Simulate support reopening',()=>{s.tries=0;go(stage,'Simulated review completed')},'primary');break
  }
  if(c){
   hint=first?'Only share the pickup code once the goods are loaded.':'The receiver should inspect the boxes before sharing this code. You play the receiver here.'
   if(reveal){body='<div class="code">'+code+'</div>';who='Driver'}
   else buttons=button('Show '+stage+' code',()=>{reveal=true;renderFlow()},'primary')
  }else{
   hint='Ask the '+(first?'sender':'receiver')+' for the code. Switch to Customer to view it in this demo.'
   body=input('code',phase+' code','','maxlength="4" inputmode="numeric" autocomplete="off"')
   buttons=button(first?'Verify and start trip':'Verify delivery',()=>{
    if(!/^\d{4}$/.test(val('code')))return fail('Enter four digits.','code')
    if(val('code')!==code){
     s.tries++;persist()
     if(s.tries===3)return renderFlow()
     return fail('Wrong code. Attempts left '+(3-s.tries)+'.','code')
    }
    s.tries=0;go(first?'moving':'due',phase+' verified')
   },'primary')
   act(first?'Load does not fit':'Receiver unavailable','hold',first?'Load mismatch':'Receiver unavailable')
  }break
 }
 case 'hold':
  title='Handover on hold';who='Driver';hint='Contact support. Do not leave the goods unattended or mark the job complete.'
  if(!c)act('Resume after resolution',s.resume||(s.log[0].includes('mismatch')?'pickup':'delivery'),'Issue resolved in demo')
  break
 case 'moving':
  title='On the way';phase='In transit';who='Driver';hint='Pickup verified. Delivery is still pending.'
  if(!c)act('Arrived at delivery','delivery','Reached delivery address')
  break
 case 'due':case 'paid':case 'issue':
  phase='Payment';body=total();who=stage==='paid'?'Driver':'Customer'
  title=stage==='paid'?'Check cash received':stage==='issue'?'Cash not confirmed':'Delivered'
  hint=stage==='paid'?'The customer reports paying in cash. The driver must confirm.':'Check the amount together before continuing.'
  if(stage==='paid'&&!c){act('Confirm ₹'+s.fee+' received','done','Confirmed cash');act('Report missing cash','issue','Cash missing')}
  if(stage!=='paid'&&c)act('I paid ₹'+s.fee+' in cash','paid','Reported cash payment')
  break
 case 'done':
  title='Payment confirmed';phase='Receipt';hint='The driver confirmed receipt of the full amount.';body=total()+line('Balance','₹0')
  break
 case 'closed':title='Booking closed';hint='No goods were collected. No cash is due.';break
 default:s=fresh();return renderFlow()
 }
 if(who&&who!==role)buttons=button('Continue as '+who,()=>switchTo(who),'next')+buttons
 if(stage==='moving'&&s.guided&&c&&!reset)buttons=button('Track delivery',()=>visit('tracking'),'primary')+button('Continue as Driver',()=>switchTo('Driver'),'next')
 if(['closed','done'].includes(stage)&&!reset)buttons=button('New booking',()=>{
  const {guided,application,online,docs,revision,published}=s
  s={...fresh(),guided,application,online,docs,revision,published};persist();visit('booking','Customer')
 },'primary')
 const tabs=['Customer','Driver'].map(r=>button(r,()=>switchTo(r)).replace('<button','<button aria-pressed="'+(role===r)+'"')).join('')
 const route=stage==='draft'||reset?'':line('Pickup',s.from)+line('Delivery',s.to)
 root.innerHTML='<header>'+(s.guided?button('‹ Home',()=>visit(c?'home':'driver')):button('‹ Gallery',()=>{location.hash=''}))+'<div class="group">'+tabs+'</div>'+button('Reset',()=>{reset=true;renderFlow()})+'</header>'+
 '<div class="panel"><div class="badge">Demo · '+phase+'</div><h1 tabindex="-1">'+title+'</h1><p>'+hint+'</p>'+
 (reset?'':'<div class="ticket">'+van()+'<div><b>Covered truck</b>'+(stage==='draft'?'Up to 750 kg':clean(s.weight)+' kg · 6 boxes')+'</div></div>')+
 '<div>'+route+'</div>'+body+'<div role="alert"></div>'+buttons+'</div><aside><h2>Booking history</h2><p>Sample data · '+(memory?'Session only':'Saved in this browser')+'</p><ol>'+s.log.map(x=>'<li>'+clean(x)+'</li>').join('')+'</ol></aside>'
 window.scrollTo(0,0)
 root.querySelector('h1').focus({preventScroll:true})
}
root.addEventListener('input',e=>{
 const field={'demo-from':'from','demo-to':'to','demo-kg':'weight'}[e.target.id]
 if(field&&s.step==='draft'){s[field]=e.target.value;persist()}
})
function sync(){
 const on=location.hash==='#flow'
 root.hidden=!on;document.body.classList.toggle('testing',on)
 if(on)renderFlow()
 else if(main.children.length===0)restore()
}
window.addEventListener('hashchange',sync)
sync()
})()
