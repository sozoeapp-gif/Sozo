// The ten-minute response window is a prototype setting from the C15 brief.
const quoteDuration=10*60*1000
function makeQuote(s,id,start,amount,revision=1){
 const {total}=requestDetails(s)
 const {base,loading,unloading}=carrierRates(s,id)
 const extra=amount-total(id)
 return {id,amount,revision,until:start+(s.terms?Number(s.terms.rules.validity)*60000:quoteDuration),base,loading,unloading,extra,
  amountPaise:amount*100,reason:extra?'Extra distance':'',body:listingBody(s,id),
  route:[s.from,s.to],slot:s.slot??null,load:loadValues(s)}
}
function bookingOffers(s,start,firstPrice,expiredFirst=false){
 const {matches,total}=requestDetails(s)
 return matches.map((id,index)=>makeQuote(s,id,expiredFirst&&index===0?-quoteDuration:start,
  index===0&&firstPrice!=null?firstPrice:total(id)))
}
function driverOffers(s,amount,now=Date.now()){
 if(s.mode==='open')return bookingOffers(s,now,amount)
 return [makeQuote(s,s.carrier,now,amount)]
}
function reviseOffer(s,offer,amount,now=Date.now()){
 if(!quoteAvailable(offer,now)||s.step!=='offer'||amount===offer.amount)return null
 return {...makeQuote(s,offer.id,now,amount,offer.revision+1),previous:offer.amount}
}
function currentOffer(s,offer,now=Date.now()){
 if(s.step!=='offer'||!quoteAvailable(offer,now)||s.declined?.includes(offer.id))return false
 const stored=s.offers?.find(o=>o.id===offer.id)
 return !!stored&&stored.revision===offer.revision&&stored.amount===offer.amount&&
  stored.until===offer.until&&stored.amountPaise===offer.amount*100&&
  matchingListings(s).includes(offer.id)&&validPickup(s.slot,now)
}
function quotePrices(o){
 return lines(['Transport',price(o.base)],['Loading',price(o.loading)],['Unloading',price(o.unloading)],
  ...(o.extra?[[o.reason,price(o.extra)]]:[]))
}
function quoteChange(o){
 const previous=o.previous??o.amount-o.extra
 if(previous===o.amount)return ''
 return hint('doc','Previous ₹'+previous+' · Updated ₹'+o.amount+' · '+(o.reason||'Extra distance charge removed'))
}
function quoteRemaining(until,now=Date.now()){
 const seconds=Math.ceil((until-now)/1000)
 return seconds>0?'Expires in '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Expired'
}
function quoteAvailable(offer,now=Date.now()){
 return !!offer&&Number.isFinite(offer.until)&&offer.until>now
}
function quoteClock(offer){
 return '<span class="quoteClock" data-until="'+offer.until+'">'+quoteRemaining(offer.until)+'</span>'
}
function updateQuoteClocks(){
 for(const clock of document.querySelectorAll('.quoteClock')){
  const remaining=quoteRemaining(Number(clock.dataset.until))
  if(clock.textContent!==remaining)clock.textContent=remaining
  if(remaining!=='Expired')continue
  const scope=clock.closest('.quoteCard,.app')
  if(scope.classList.contains('expiredQuote'))continue
  scope.classList.add('expiredQuote')
  if(scope.dataset.workPage==='D25'){
   for(const b of scope.querySelectorAll('[data-work="revise"],[data-work="withdraw"]'))b.disabled=true
   continue
  }
  for(const control of scope.querySelectorAll('.quoteSelect,.action'))control.disabled=true
 }
}
function quoteHelp(s){
 const {loading,unloading}=requestDetails(s)
 return loading?(unloading?'1 helper at each end':'Loading only'):unloading?'Unloading only':'No helpers'
}
function compareOffers(s,offers,choice,go,back,decline=''){
 const selected=offers.find(o=>o.id===choice&&quoteAvailable(o))||offers.find(o=>quoteAvailable(o))
 const cards=offers.map(o=>{
  const v=demoCarriers[o.id],active=selected===o,enabled=quoteAvailable(o)
  const header=div('flex quoteDriver',vehicleArt(v.type)+split(v.name,v.vehicle+' · '+listingBody(s,o.id))+price(o.amount))
  const arrival=s.slot?pickupLabel(s.slot):(o.minutes??v.minutes)+' min to pickup'
  const service=div('quoteService',small(icon('time')+arrival)+small(icon('user')+quoteHelp(s)))
  const select=go(o.id,header+service,'quoteSelect',!enabled)
   .replace('<button','<button aria-pressed="'+active+'"')
  const action=active?go('view','View offer','action',false):''
  return div('quoteCard'+(active?' chosenQuote':'')+(enabled?'':' expiredQuote'),select+pair(quoteClock(o),action))
 }).join('')
 const scope=div('panel stack',listingRoute(s)+rule+split(bookingText(requestDetails(s).cargo),bookingText(boxSize(s))+' · '+pickupLabel(s.slot)))
 return app(div('head flex',back)+div('scroller pad stack task',title('Compare quotes')+scope+
  (cards||small('No matching offers. Review your load and vehicle.'))+decline),'quotePage')
}
function offerDetail(s,o,back,decline,review){
 const v=demoCarriers[o.id]
 return app(div('head flex',back)+div('scroller pad stack task listingDetail',title(v.name+'’s offer')+
  div('listingDriver',vehicleArt(v.type)+split(v.vehicle,s.slot?pickupLabel(s.slot):(o.minutes??v.minutes)+' min to pickup')+tag('Verified'))+
  div('panel stack',listingRoute(s)+rule+split(bookingText(requestDetails(s).cargo),quoteHelp(s)))+
  quoteClock(o)+quoteChange(o)+quotePrices(o)+cashTotal('Total',o.amount)+decline)+div('foot',review),'quotePage')
}
function confirmOffer(s,o,back,decline,confirm){
 const v=demoCarriers[o.id]
 return app(div('head flex',back)+div('scroller pad stack task listingDetail',
  title(o.extra||o.previous?'Quote updated':'Confirm booking')+
  div('panel stack',listingRoute(s)+rule+split(bookingText(requestDetails(s).cargo),pickupLabel(s.slot)))+
  div('listingDriver',vehicleArt(v.type)+split(v.name+' · '+v.vehicle,o.body+' · '+quoteHelp(s)+(o.minutes&&!s.slot?' · '+o.minutes+' min':'')))+
  quoteClock(o)+quoteChange(o)+quotePrices(o)+cashTotal('Total',o.amount)+
  small('Sender pays cash at delivery. You can cancel before pickup handover.')+decline)+
  div('foot',confirm),'quotePage')
}
function confirmLabel(o){
 return o.extra||o.previous?'Accept ₹'+o.amount+' and confirm':'Confirm booking · ₹'+o.amount
}

let quoteStart=Date.now(),quoteChoice=null,reviewedQuote=null,declinedQuotes=[],assignedQuote=null
function resetGalleryQuotes(){
 quoteStart=Date.now()
 quoteChoice=reviewedQuote=assignedQuote=null
 declinedQuotes=[]
}
function galleryOffers(){
 const s=sentReview&&!sentReview.carrier?sentReview:gallerySearch()
 const offers=bookingOffers(s,quoteStart,null,states.C14).filter(o=>!declinedQuotes.includes(o.id))
 const selected=offers.find(o=>o.id===quoteChoice&&quoteAvailable(o))||offers.find(o=>quoteAvailable(o))
 return {s,offers,selected}
}
function galleryComparison(){
 const {s,offers}=galleryOffers()
 const go=(id,label,cls,disabled)=>jump(id==='view'?'C15':'quote-'+id,label,cls)
  .replace('<button',disabled?'<button disabled':'<button')
 return compareOffers(s,offers,quoteChoice,go,jump('C13',icon('back'),'backBtn','Back'),
  jump('retryQuotes','Review request again','plain quoteRetry'))
}
function galleryQuote(){
 const direct=!!sentReview?.carrier&&!reviewedQuote
 const s=direct?sentReview:reviewedQuote?.s||galleryOffers().s
 const id=direct?s.carrier:reviewedQuote?.offer.id||galleryOffers().selected?.id
 if(!id)return null
 const amount=requestDetails(s).total(id)
 const offer=makeQuote(s,id,quoteStart,amount+(states.C16?50:0),states.C16?2:1)
 if(reviewedQuote)offer.until=reviewedQuote.offer.until
 return {s,offer,direct}
}
function galleryOfferScreen(id){
 const current=galleryQuote()
 const backTo=current?.direct?'C13':'C14'
 if(!current||!quoteAvailable(current.offer))return task('Offer expired',small('Choose an available offer or review your request.'),'Back to results',backTo)
 const {s,offer,direct}=current
 const back=jump(id==='C16'&&(!direct||states.C16)?'C15':backTo,icon('back'),'backBtn','Back')
 const decline=jump('declineQuote','Decline quote','plain')
 return id==='C15'?offerDetail(s,offer,back,decline,jump('C16','Review booking','action')):
  confirmOffer(s,offer,back,decline,jump('C17',confirmLabel(offer),'action'))
}
