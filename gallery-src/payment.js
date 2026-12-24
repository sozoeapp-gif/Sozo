// Direct payment reports only. No money is moved by this prototype.
const paymentPages=['C22','C23','C24','C25','C26','C32','D36','D37','D38','D39']
const payPage=(step,driver)=>(driver?{paid:'D36',issue:'D37',done:'D37'}:{paid:'C24',issue:'C24',done:'C25'})[step]
function paySample(owner,id,variant){
 if(owner!==previewDriver)return owner
 const step=id==='D38'||id==='D39'?owner.paymentStep||(id==='D38'?'due':'done'):
  ['C24','D37'].includes(id)&&variant?'issue':id==='C24'?'paid':'done'
 return {...jobState(owner,'D28'),method:owner.method,step,received:step==='issue'?owner.received??600:700,rating:owner.rating,paymentReview:owner.paymentReview}
}
function earningsRows(s,week=false){
 const now=Date.now(),day=t=>Math.floor((t+19800000)/86400000)
 const rows=(s.pastJobs||[]).filter(r=>r.paid&&r.collectedAt&&day(now)-day(r.collectedAt)<(week?7:1))
 if(['due','paid','issue','done'].includes(s.step)&&day(now)-day(s.collectedAt||now)<(week?7:1))rows.unshift({...s,current:true,paid:s.step==='done'?s.fee:0})
 return rows
}
function paymentView(id,owner,variant){
 const demo=owner===previewDriver,s=paySample(owner,id,variant),fee=s.fee,method=s.method||'Cash',cash=method==='Cash'
 const name=requestDetails(s).carrier.name
 const page=(title,body,action,nav)=>workPage(id,title,body,action,nav)
 const conflict=s.step==='issue',confirmed=s.step==='done'
 const bill=jobSummary(s)+(s.acceptedOffer?quotePrices(s.acceptedOffer):demo?quotePrices(carrierRates({},'mini')):'')+pair('Total',price(fee))
 const help=workRow('review','help',s.paymentReview?'View payment issue':'Get payment help','')
 const note=small('Direct payment · '+method)
 if(id==='C22')return page('Pay ₹'+fee,jobSummary(s)+h('Payment method')+workChoice('Cash',icon('cash')+'Cash',cash)+workChoice('UPI',icon('card')+'UPI',!cash)+hint('user','Pay '+name+' directly. This demo cannot transfer money.'),'Continue')
 if(id==='C23')return page('Confirm payment',note+bill+hint('shield','Only confirm after paying '+name+'.'),'I paid ₹'+fee+(cash?' in cash':' by UPI'))
 if(id==='C24')return page(conflict?'Amounts differ':'Waiting for '+name,note+pair('You reported',price(fee))+(conflict?pair('Driver reported',price(s.received||0)):'')+hint('shield','Don’t pay again. Check with the driver first.')+help,conflict?'Reconfirm report':'Continue as Driver')
 if(id==='C32')return page('Payment issue',note+pair('Total',price(fee))+(s.paymentReview?tag('Review requested')+small(bookingText(s.paymentReview.details))+small('Saved locally. No message was sent.'):
  workField('details','What happened?','','maxlength="240" placeholder="Describe the payment issue"')+hint('shield','Do not include banking details. This sample review stays on this device.')),s.paymentReview?'Back to payment':'Request review')
 if(id==='C25')return page('Booking receipt',pair(tag('Paid'),note)+bill+pair('Balance',price(0))+help+(s.rating?small('Your rating · '+s.rating.stars+'/5'):'')+workBtn('orders','Orders','plain'),s.rating?'New booking':'Rate delivery')
 if(id==='C26')return page('How was the delivery?',h(name)+div('ratingStars',[1,2,3,4,5].map(n=>workBtn('star'+n,icon('star'),'plain',n+' stars')).join(''))+
  ['Careful handling','On time'].map(t=>'<label class="row"><input type="checkbox" name="feedback" value="'+t+'">'+t+'</label>').join('')+
  workField('comment','Comment · Optional','','maxlength="200"')+small('Saved privately on this device.')+workBtn('orders','Skip','plain'),'Submit rating')
 if(id==='D36')return page(cash?'Cash collection':'UPI collection',bill+workField('amount','Amount received (₹)',fee,'inputmode="numeric" maxlength="7"')+
  small('Only confirm the amount you received.')+workBtn('missing',cash?'Report missing cash':'Report missing payment','plain'),'Confirm ₹'+fee+' received')
 if(id==='D37')return page(conflict?'Amounts differ':'Payment confirmed',note+pair('Customer reported',price(fee))+pair('You reported',price(conflict?s.received||0:fee))+
  (conflict?hint('shield','Check the difference together. This amount stays outstanding.')+help:pair('Balance',price(0))+small('Included in confirmed earnings.')+workBtn('asCustomer','Continue as Customer','plain')+workBtn('new','New booking','plain')),conflict?'Continue as Customer':'View transaction')
 if(id==='D38'){
  const rows=demo&&variant?[]:earningsRows(s,owner.week)
  const total=rows.reduce((a,r)=>a+r.paid,0)
  const outstanding=rows.reduce((a,r)=>a+(r.paid?0:r.fee),0)
  return page('Earnings',div('options',workBtn('today','Today',owner.week?'':'on')+workBtn('week','Last 7 days',owner.week?'on':''))+
   div('totals',div('',h('Confirmed')+div('number','₹'+total))+div('',h('Outstanding')+div('number','₹'+outstanding)))+
   (rows.length?rows.map((r,i)=>workRow('transaction'+i,'truck',workLabel(r),(r.paid?'Confirmed':'Outstanding')+' · ₹'+(r.paid||r.fee))).join(''):art()+h('No receipts yet')+small('Your collections will appear here.')),null,tabs(true,'Earnings',workBtn))
 }
 const item=owner.transaction||s
 return page('Transaction',tag(item.paid||!owner.transaction&&confirmed?'Confirmed':'Outstanding')+small('Direct payment · '+(item.method||'Cash'))+
  (owner.transaction?listingRoute(item)+pair('Total',price(item.paid)):bill+help),owner.transaction?null:confirmed?'View earnings':'View payment')
}
function bindPayment(form,s,go,persist,fail){
 const id=form.dataset.workPage,demo=s===previewDriver,customer=id.startsWith('C')
 const sample=paySample(s,id,demo&&states[id]),fee=sample.fee
 const home=customer?demo?'C01':'home':demo?'D11':'driver'
 const orders=demo?'C27':'orders'
 const back={C22:'C21',C23:'C22',C25:orders,C26:'C25',D39:'D38',C32:s.paymentReviewReturn||home}
 function record(next,event){
  if(demo){
   s.paymentStep=next
   states.C24=states.D37=next==='issue'
   return go(next==='paid'?'C24':'D37')
  }
  if(!canMoveBooking(s,next))return go('booking')
  s.step=next;s.log.unshift(event)
  if(next==='done')s.collectedAt=Date.now()
  go('booking')
 }
 const amount=form.elements.amount
 if(amount)amount.oninput=()=>{form.querySelector('.action').textContent=amount.value===String(fee)?'Confirm ₹'+fee+' received':'Report amount'}
 let stars=0
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  if(op==='back')return go(back[id]||home)
  if(op==='orders'){s.orderTab='Past';return go(orders)}
  if(op==='new')return go(demo?'C01':'newBooking')
  if(op==='asCustomer')return go(demo?'C25':'asCustomer')
  if(['S14','D11','D28','D16','D38'].includes(op))return go(op)
  if(op==='Cash'||op==='UPI'){s.method=op;return go(id)}
  if(op==='review'){s.paymentReviewReturn=id;return go('C32')}
  if(op==='missing'){s.received=0;return record('issue','Driver · Missing payment')}
  if(op==='today'||op==='week'){s.week=op==='week';return go(id)}
  if(op.startsWith('transaction')){
   const row=earningsRows(sample,s.week)[Number(op.slice(11))]
   s.transaction=row?.current?null:row
   return go('D39')
  }
  if(op.startsWith('star')){
   stars=Number(op.slice(-1))
   form.querySelectorAll('.ratingStars button').forEach((b,i)=>b.setAttribute('aria-pressed',i<stars))
   form.querySelector('[role=alert]').hidden=true
  }
 }
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  switch(id){
  case 'C22':if(demo){s.paymentStep='due';s.rating=null;s.paymentReview=null} s.method||='Cash';return go('C23')
  case 'C23':return record('paid','Customer · Reported '+s.method+' payment')
  case 'C24':return go(sample.step==='issue'?'C23':demo?'D36':'asDriver')
  case 'C32':
   if(s.paymentReview)return go(back.C32)
   if(!form.elements.details.value.trim())return fail('Describe what happened first.')
   s.paymentReview={details:form.elements.details.value.trim(),at:Date.now()}
   return go(id)
  case 'C25':return go(s.rating?demo?'C01':'newBooking':'C26')
  case 'C26':
   if(!stars)return fail('Choose a rating or skip.')
   s.orderTab='Past'
   s.rating={stars,tags:new FormData(form).getAll('feedback'),comment:form.elements.comment.value.trim()}
   return go(orders)
  case 'D36':{
   if(!/^\d{1,7}$/.test(amount.value))return fail('Enter the amount received in whole rupees.')
   s.received=Number(amount.value)
   return s.received===fee?record('done','Driver · Confirmed payment'):record('issue','Driver · Payment mismatch')
  }
  case 'D37':s.transaction=null;return go(sample.step==='issue'?demo?'C24':'asCustomer':'D39')
  case 'D39':return go(sample.step==='done'?'D38':demo?'D36':'booking')
  }
 }
}
