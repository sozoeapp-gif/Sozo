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
// Shared pickup search. The gallery has its own sample state, separate from Try flow.
const pickupPlaces=[
 {name:'Mill Lane',note:'Blue gate',x:143,y:218},
 {name:'North Gate',note:'Market entrance',x:209,y:93},
 {name:'Hill Park',note:'Main entrance',x:113,y:125},
 {name:'Lake Road',note:'Opposite Hill Park',x:244,y:228},
 {name:'Market Lane',note:'Near the depot',x:171,y:171},
 {name:'Old Town',note:'Clock tower',x:168,y:282}
]
const galleryPickup={query:'Mill Lane'}
const pickupButton=(key,body,cls,aria='')=>'<button type="button" data-pick="'+key+'" class="'+cls+'"'+(aria?' aria-label="'+aria+'"':'')+'>'+body+'</button>'
const pickupRow=(key,i,label,note)=>pickupButton(key,icon(i)+split(label,note)+icon('right'),'tool')
const pickupBack=()=>pickupButton('back',icon('back'),'backBtn','Back')
function pickupSearch(){
 const search=div('field pickupField',icon('search')+
  '<input type="search" aria-label="Search pickup" placeholder="Search pickup" maxlength="60" autocomplete="off" enterkeyhint="search">'+
  pickupButton('clear',icon('close'),'clearPickup','Clear pickup'))
 return app(div('head flex',pickupBack())+div('scroller pad stack task',
  title('Pickup location')+search+pickupRow('locate','aim','Use my location')+pickupRow('map','pin','Choose on map')+
  '<div class="stack pickupResults" aria-live="polite"></div>')+
  div('foot',pickupButton('confirm','Confirm on map','action')),'pickupSearch')
}

function bindPickupSearch(page,draft,back,preview,changed,focus){
 const input=page.querySelector('input')
 const results=page.querySelector('.pickupResults')
 const clear=page.querySelector('.clearPickup')
 const normalize=t=>t.trim().replace(/\s+/g,' ').toLowerCase()
 const recent=draft.recent||pickupPlaces.slice(0,2)
 const places=[...recent,...pickupPlaces.filter(p=>!recent.some(r=>r.name===p.name))]
 let matches=[]
 function update(){
  clear.hidden=!input.value
  const query=draft.editing?normalize(input.value):''
  matches=query?places.filter(p=>normalize(p.name+' '+p.note).includes(query)):recent
  results.innerHTML=h(query?'Search results':'Recent places')
  if(!matches.length)results.insertAdjacentHTML('beforeend',small('No saved match. Enter the full address and confirm it on the map.'))
  matches.forEach((place,index)=>{
   // Insert manually typed addresses as text, never as markup.
   results.insertAdjacentHTML('beforeend',pickupRow(index,query?'pin':'time','',' '))
   results.lastElementChild.querySelector('b').textContent=place.name
   results.lastElementChild.querySelector('small').textContent=place.note
  })
 }
 const setQuery=()=>{
  draft.query=input.value
  draft.editing=true
  draft.point=null
  draft.source=''
  update()
  changed()
 }
 const choose=(point,source='')=>{
  draft.point=point
  draft.source=source
  preview()
 }
 function submit(onMap){
  const name=input.value.trim().replace(/\s+/g,' ')
  if(!name&&onMap)return choose(pickupPlaces[0])
  const exact=[draft.point,...places].find(p=>p&&normalize(p.name)===normalize(name))
  if(exact)return choose(exact)
  if(matches.length&&name&&draft.editing)return choose(matches[0])
  if(name.length<3){
   results.innerHTML=small('Enter at least three characters or choose a place on the map.')
   input.focus()
   return
  }
  choose({name,note:'',x:187,y:198})
 }
 input.value=draft.query??'Mill Lane'
 input.oninput=setQuery
 input.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit(false)}
 }
 page.onclick=e=>{
  e.stopPropagation()
  if(e.target.closest('.pickupField')&&!e.target.closest('button'))input.focus()
  const key=e.target.closest('[data-pick]')?.dataset.pick
  if(key==='back')return back()
  if(key==='locate')return choose(pickupPlaces[1],'Sample location')
  if(key==='clear'){input.value='';setQuery();input.focus();return}
  if(key==='map'||key==='confirm')return submit(key==='map')
  if(matches[key])choose(matches[key])
 }
 update()
 if(focus){input.focus({preventScroll:true});input.select()}
}

function pickupMap(){
 const address=pickupButton('back',icon('pin')+div('label','')+icon('right'),'row')
 const landmark='<label class="row landmark">'+icon('doc')+
  '<input class="label" aria-label="Pickup landmark" placeholder="Add a landmark" maxlength="100" autocomplete="off" enterkeyhint="done">'+icon('right')+'</label>'
 const body=title('Confirm pickup')+address+landmark+pickupButton('use','Use this pickup','action')
 return app(div('detail',map('pin')+sheet(body)),'mapview pickupMap')
}
function bindPickupMap(page,draft,back,accept){
 const svg=page.querySelector('svg.map')
 const tools=page.querySelector('.maptools')
 const address=page.querySelector('.sheet button .label')
 const landmark=page.querySelector('.landmark input')
 const start=draft.point||pickupPlaces[0]
 const places=[start,...pickupPlaces.filter(p=>p.name!==start.name)]
 const edits=new Map()
 let selected=start,drag=null
 tools.innerHTML=pickupButton('back',icon('back'),'circle','Back')+pickupButton('center',icon('aim'),'circle','Recenter map')
 const pin=svg.querySelector('.pickupPin')
 svg.removeAttribute('aria-hidden')
 svg.setAttribute('tabindex','0')
 svg.setAttribute('role','group')
 svg.setAttribute('aria-label','Pickup map. Drag or use arrow keys to position the pin.')
 address.setAttribute('aria-live','polite')
 function nearest(x,y){
  const distance=p=>Math.hypot(x-p.x,y-p.y)
  return places.reduce((a,b)=>distance(a)<=distance(b)?a:b)
 }
 // Pan continuously inside the illustrated area. Only the street name uses the nearest sample.
 function show({x,y}){
  x=Math.max(80,Math.min(270,x))
  y=Math.max(76,Math.min(310,y))
  const place=nearest(x,y)
  selected={...place,x,y}
  svg.setAttribute('viewBox',[x-195,y-195,390,390].join(' '))
  pin.setAttribute('transform','translate('+(x-187)+' '+(y-198)+')')
  const name=place.name+(place===start&&draft.source?' · '+draft.source:'')
  if(address.textContent!==name){
   address.textContent=name
   landmark.value=edits.get(place.name)??place.note
  }
 }
 show(start)
 landmark.oninput=()=>edits.set(selected.name,landmark.value)
 landmark.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)landmark.blur()}
 svg.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  svg.setPointerCapture(e.pointerId)
  // Capture the original transform so the preview's phone scale and changing viewBox don't affect drag distance.
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,point:selected,inverse:svg.getScreenCTM().inverse()}
 }
 svg.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<4)return
  drag.moved=true
  const delta=new DOMPoint(dx,dy,0,0).matrixTransform(drag.inverse)
  show({x:drag.point.x-delta.x,y:drag.point.y-delta.y})
 }
 svg.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  if(!drag.moved){
   const tap=new DOMPoint(e.clientX,e.clientY).matrixTransform(drag.inverse)
   show(nearest(tap.x,tap.y))
  }
  drag=null
 }
 svg.onlostpointercapture=()=>{drag=null}
 svg.onkeydown=e=>{
  const delta={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key]
  if(!delta)return
  e.preventDefault()
  e.stopPropagation()
  show({x:selected.x+delta[0],y:selected.y+delta[1]})
 }
 page.onclick=e=>{
  e.stopPropagation()
  const key=e.target.closest('[data-pick]')?.dataset.pick
  if(key==='back')return back()
  if(key==='center')return show(start)
  if(key==='use'){
   const place={...selected,note:landmark.value.trim()}
   draft.point=place
   draft.source=''
   draft.query=place.name
   draft.editing=false
   draft.recent=[place,...(draft.recent||pickupPlaces.slice(0,2)).filter(p=>p.name!==place.name)].slice(0,5)
   accept(place)
   return
  }
 }
}

// Destination details stay local to the gallery until entered separately in Try flow.
const sampleReceiver={name:'Aarif Khan',phone:'+91 ••••• ••123'}
const addressKey=text=>text.trim().replace(/\s+/g,' ').toLowerCase()
const dropOffPlace=text=>pickupPlaces.find(p=>addressKey(p.name)===addressKey(text))
const galleryDelivery={to:'Lake Road'}
function deliveryScreen(){
 const fieldInput=(key,label,attrs)=>'<label class="labeled">'+small(label)+
  '<input class="field" name="'+key+'" autocomplete="off" '+attrs+'></label>'
 const option=(key,name)=>'<label class="flex offer choice">'+name+
  '<input class="radio" type="radio" name="receiver" value="'+key+'"></label>'
 return '<form class="app deliveryScreen" novalidate>'+
  div('head flex','<button class="backBtn" type="button" aria-label="Back">'+icon('back')+'</button>')+
  div('scroller pad stack task',title('Where’s it going?')+
   fieldInput('drop','Drop-off location','maxlength="60" placeholder="Search or enter an address"')+
   '<div class="dropMatches" aria-live="polite"></div>'+
   fieldInput('landmark','Landmark','maxlength="100" placeholder="Add a landmark"')+
   h('Who will receive it?')+option('self','I’ll receive it')+option('other','Someone else')+
   div('myContact',row('phone',sampleReceiver.phone,tag('Verified')))+
   div('otherContact stack',fieldInput('person','Receiver name','maxlength="60"')+
    fieldInput('phone','Contact number','type="tel" maxlength="20" placeholder="10-digit mobile number"')+
    small('Use fictional details for this demo.'))+
   '<div role="alert"></div>')+
  div('foot','<button type="submit" class="action">Continue</button>')+'</form>'
}
function bindDelivery(form,data,pickup,back,accept){
 const {drop,landmark,person,phone,receiver}=form.elements
 const results=form.querySelector('.dropMatches'),error=form.querySelector('[role=alert]')
 const contactFields=form.querySelector('.otherContact')
 drop.value=data.to
 landmark.value=data.landmark??dropOffPlace(data.to)?.note??''
 receiver.value=data.other?'other':'self'
 person.value=data.other?data.name:''
 phone.value=data.other?data.phone:''
 function contacts(){
  contactFields.hidden=receiver.value==='self'
  form.querySelector('.myContact').hidden=!contactFields.hidden
  for(const radio of receiver){
   radio.parentNode.classList.toggle('selected',radio.checked)
   radio.parentNode.classList.toggle('choice',!radio.checked)
  }
 }
 contacts()
 function clearError(){
  form.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid')
  error.textContent=''
 }
 function invalid(input,message){
  input.setAttribute('aria-invalid','true')
  input.parentNode.after(error)
  error.textContent=message
  input.focus()
  error.scrollIntoView({block:'nearest'})
 }
 function choose(place){
  drop.value=place.name
  landmark.value=place.note
  results.replaceChildren()
  clearError()
  landmark.focus()
  landmark.select()
 }
 form.oninput=e=>{
  clearError()
  if(e.target.name==='receiver'){
   contacts()
   if(!contactFields.hidden)contactFields.scrollIntoView({block:'nearest'})
  }
  if(e.target!==drop)return
  results.replaceChildren()
  const query=addressKey(drop.value)
  const exact=dropOffPlace(query)
  landmark.value=exact?.note??''
  if(!query||exact)return
  for(const place of pickupPlaces){
   if(!addressKey(place.name+' '+place.note).includes(query))continue
   const item=document.createElement('button')
   item.type='button'
   item.className='tool'
   item.innerHTML=icon('pin')+split(place.name,place.note)+icon('right')
   item.onclick=()=>choose(place)
   results.append(item)
  }
 }
 for(const input of [landmark,person,phone,...receiver])input.onfocus=()=>results.replaceChildren()
 form.onclick=e=>{
  e.stopPropagation()
  if(e.target.closest('.backBtn'))back()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  clearError()
  results.replaceChildren()
  const to=drop.value.trim().replace(/\s+/g,' ')
  if(to.length<3)return invalid(drop,'Enter a drop-off address.')
  if(addressKey(to)===addressKey(pickup()))return invalid(drop,'Choose a drop-off different from your pickup.')
  const other=receiver.value==='other'
  let contact=sampleReceiver
  if(other){
   const name=person.value.trim()
   if(!/\p{L}/u.test(name))return invalid(person,'Enter the receiver’s name.')
   const number=phone.value.replace(/[\s()-]/g,'').replace(/^\+91/,'')
   if(!/^[6-9]\d{9}$/.test(number))return invalid(phone,'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.')
   contact={name,phone:number}
  }
  accept({to,landmark:landmark.value.trim(),other,...contact})
 }
}

// The gallery and Try flow use the same form but keep independent drafts.
const boxMeasures={boxLength:'Length',boxWidth:'Width',boxHeight:'Height'}
function loadValues(s={}){
 return {quantity:s.quantity??6,weight:s.weight??90,boxLength:s.boxLength??60,
  boxWidth:s.boxWidth??40,boxHeight:s.boxHeight??35}
}
const galleryLoad=loadValues()
function boxSize(s){
 const load=loadValues(s)
 return Object.keys(boxMeasures).map(key=>load[key]).join(' × ')+' cm'
}
// Keep menus inside the scaled phone in both the gallery and Try flow.
function bookingPicker(name,title,classes,content='',value='<span class="picked"></span>'){
 return '<button type="button" class="bookingPicker '+classes+'" name="'+name+'" data-title="'+title+
  '" aria-haspopup="dialog" aria-expanded="false">'+content+value+icon('down')+'</button>'
}
function bindPicker(trigger,options,onPick){
 function sync(){
  const label=options[trigger.value]
  trigger.querySelector('.picked').textContent=label
  trigger.setAttribute('aria-label',trigger.dataset.title+', '+label)
 }
 function open(){
  const form=trigger.form
  const shade=document.createElement('div')
  shade.className='pickerShade'
  shade.innerHTML='<div class="sheet pickerSheet" role="dialog" aria-modal="true" aria-label="'+trigger.dataset.title+'">'+
   '<div class="flex"><h3 class="grow">'+trigger.dataset.title+'</h3><button type="button" class="plain" aria-label="Close">'+icon('close')+'</button></div></div>'
  const sheet=shade.firstElementChild
  const cancel=sheet.querySelector('button')
  function close(){
   shade.remove()
   for(const child of background)child.inert=false
   trigger.setAttribute('aria-expanded','false')
   trigger.focus({preventScroll:true})
  }
  cancel.onclick=close
  shade.onclick=e=>{if(e.target===shade)close()}
  const rows=Object.entries(options).map(([value,label])=>{
   const row=document.createElement('button')
   const selected=value===trigger.value
   row.type='button'
   row.className='flex offer '+(selected?'selected':'choice')
   row.setAttribute('aria-pressed',selected)
   const vehicle=trigger.name==='vehicleType'&&vehicleTypes[value]
   row.innerHTML=(vehicle?vehicleArt(value):'')+'<span class="grow">'+label+
    (vehicle?small('Up to '+vehicle.kg+' kg'):'')+'</span><span class="radio" aria-hidden="true"></span>'
   row.onclick=()=>{
    close()
    if(selected)return
    trigger.value=value
    sync()
    onPick()
   }
   sheet.append(row)
   return row
  })
  shade.onkeydown=e=>{
   e.stopPropagation()
   const i=rows.indexOf(e.target)
   if(e.key==='Escape'){e.preventDefault();close();return}
   if(e.key==='Tab'){
    if(e.shiftKey&&e.target===cancel){e.preventDefault();rows.at(-1).focus()}
    if(!e.shiftKey&&i===rows.length-1){e.preventDefault();cancel.focus()}
    return
   }
   const next={ArrowDown:i+1,ArrowUp:i<1?rows.length-1:i-1,Home:0,End:rows.length-1}[e.key]
   if(next!==undefined){e.preventDefault();rows[next%rows.length].focus()}
  }
  const background=[...form.children].filter(child=>!child.inert)
  trigger.setAttribute('aria-expanded','true')
  form.append(shade)
  for(const child of background)child.inert=true
  const current=rows.find(row=>row.getAttribute('aria-pressed')==='true')||rows[0]
  current.focus({preventScroll:true})
  if(sheet.scrollHeight>sheet.clientHeight)sheet.scrollTop=current.offsetTop-sheet.clientHeight/2
 }
 trigger.onclick=open
 trigger.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open()}
 }
 if(trigger.value)sync()
 return sync
}
function loadScreen(){
 const number=(name,label,unit='cm')=>'<input name="'+name+'" type="number" inputmode="'+(unit?'decimal':'numeric')+
  '" step="'+(unit?'any':'1')+'" aria-label="'+label+(unit?' ('+unit+')':'')+'">'
 const step=(by,label)=>'<button type="button" data-step="'+by+'" aria-label="'+label+'">'+icon(by>0?'plus':'minus')+'</button>'
 const quantity=div('measure',small('Quantity')+div('field stepper',step(-1,'Decrease quantity')+
  number('quantity','Quantity','')+step(1,'Increase quantity')))
 const weight='<label class="measure">'+small('Total weight')+'<span class="field mass">'+
  number('weight','Total weight','kg')+'<span>kg</span></span></label>'
 const dimensions=div('measure',small('Largest box (cm)')+div('metrics flex',Object.entries(boxMeasures).map(
  ([key,label])=>'<label class="field">'+small(label)+number(key,label)+'</label>').join('')))
 const goods='<details><summary class="row">'+icon('box')+div('label','Boxes')+icon('right')+'</summary>'+
  small('This demo supports dry boxed goods. Measure the largest packed box and weigh all boxes together.')+'</details>'
 const unsure='<label class="flex unsure"><input type="checkbox" name="unsure">I’m not sure</label>'+
  '<div class="reviewMeasure" hidden>'+small('Check')+bookingPicker('check','Measurements to check','field')+'</div>'
 return '<form class="app loadScreen" novalidate>'+
  div('head flex','<button class="backBtn" type="button" aria-label="Back">'+icon('back')+'</button>')+
  div('scroller pad stack loadForm',title('What are you moving?')+art()+goods+quantity+weight+dimensions+unsure+
   '<div role="alert"></div><div role="status"></div>')+
  div('foot','<button class="action" type="submit">Continue</button>')+'</form>'
}
function bindLoad(form,draft,back,accept,changed){
 const fields=form.elements
 const {quantity,weight,unsure,check}=fields
 const syncCheck=bindPicker(check,{weight:'Total weight',size:'Box dimensions',both:'Weight and dimensions'},review)
 const minus=form.querySelector('[data-step="-1"]')
 const action=form.querySelector('.action')
 const error=form.querySelector('[role="alert"]'),status=form.querySelector('[role="status"]')
 const keys=Object.keys(loadValues())
 function render(){
  unsure.checked=!!draft.review
  check.parentNode.hidden=!draft.review
  check.value=draft.review||'weight'
  syncCheck()
  for(const key of keys){
   const input=fields[key]
   const unknown=key!=='quantity'&&(draft.review==='both'||draft.review===(key==='weight'?'weight':'size'))
   input.disabled=unknown
   input.placeholder=unknown?(key==='weight'?'Unknown':'—'):''
   input.value=unknown?'':draft[key]
  }
  weight.nextElementSibling.hidden=weight.disabled
  minus.disabled=Number(quantity.value)<=1
  status.textContent=draft.flagged?'Marked for review in this demo. Enter the missing measurements before choosing a vehicle.':''
  action.textContent=draft.flagged?'Enter measurements':draft.review?'Request a size check':'Continue'
 }
 function edit(){
  draft.flagged=false
  error.replaceChildren()
  form.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid')
  status.textContent=''
  minus.disabled=Number(quantity.value)<=1
  action.textContent=draft.review?'Request a size check':'Continue'
  changed()
 }
 function invalid(input,message){
  input.setAttribute('aria-invalid','true')
  input.closest('.measure').after(error)
  error.innerHTML=icon('help')
  error.append(message)
  input.focus()
  error.scrollIntoView({block:'nearest'})
 }
 function review(){
  draft.review=unsure.checked?check.value:''
  edit()
  render()
  if(draft.review)check.scrollIntoView({block:'nearest'})
 }
 form.oninput=e=>{
  const input=e.target
  if(input===unsure){
   if(unsure.checked&&Object.keys(boxMeasures).some(key=>!fields[key].value)){
    check.value=weight.value?'size':'both'
   }
   review()
  }else if(keys.includes(input.name)){
   draft[input.name]=input.value
   edit()
  }
 }
 form.onclick=e=>{
  e.stopPropagation()
  if(e.target.closest('.backBtn'))return back()
  const button=e.target.closest('[data-step]')
  if(!button)return
  const value=Number(quantity.value)
  const next=Number.isSafeInteger(value)?Math.max(1,value+Number(button.dataset.step)):1
  if(!Number.isSafeInteger(next))return invalid(quantity,'Enter a smaller quantity.')
  draft.quantity=quantity.value=next
  edit()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(draft.flagged){
   const first=weight.disabled?weight:fields.boxLength
   draft.review=''
   edit()
   render()
   first.focus()
   first.select()
   return
  }
  const values={}
  for(const key of keys){
   const input=fields[key]
   if(input.disabled)continue
   const n=input.valueAsNumber
   if(key==='quantity'&&(!Number.isSafeInteger(n)||n<1))return invalid(input,'Enter a whole number of boxes, at least 1.')
   if(!Number.isFinite(n)||n<=0)return invalid(input,key==='weight'?'Enter a weight above 0 kg.':'Enter a '+boxMeasures[key].toLowerCase()+' above 0 cm.')
   if(key==='weight'&&n>750)return invalid(input,'The demo vehicles carry up to 750 kg. Reduce the load.')
   values[key]=n
  }
  if(draft.review){
   draft.flagged=true
   changed()
   render()
   status.scrollIntoView({block:'nearest'})
   return
  }
  accept(values)
 }
 render()
}
// Fictional usable cargo space in cm for the offline prototype.
const vehicleTypes={
 mini:{name:'Mini truck',kg:750,bed:[210,145,150]},
 pickup:{name:'Pickup',kg:750,bed:[190,140,140]},
 auto:{name:'Cargo auto',kg:350,bed:[150,110,120]}
}
const accessChoices=['Ground floor','Lift available','Stairs only']
const galleryVehicle={}
function handlingValues(s){
 return {vehicleType:s.vehicleType||'mini',bodyType:s.bodyType||'Covered',loading:s.loading!==false,
  unloading:s.unloading!==false,stackable:!!s.stackable,pickupAccess:s.pickupAccess||accessChoices[0],
  dropAccess:s.dropAccess||accessChoices[0],narrow:!!s.narrow,accessNote:s.accessNote||''}
}
function accessText(s){
 const {pickupAccess:a,dropAccess:b,narrow}=handlingValues(s)
 return (a===b?a:'Pickup · '+a+' / Drop-off · '+b)+(narrow?' · Narrow lane':'')
}
function vehicleFit(load,type,stackable){
 const {quantity,weight,boxLength:l,boxWidth:w,boxHeight:h}=loadValues(load)
 const {name,kg,bed}=vehicleTypes[type]
 const [length,width,height]=bed
 if(load.review||!Number.isSafeInteger(+quantity)||+quantity<1||![weight,l,w,h].every(n=>Number.isFinite(+n)&&+n>0))
  return {error:'Finish the measurements in Load details first.'}
 if(+weight>kg)return {error:name+' carries up to '+kg+' kg. Your load weighs '+weight+' kg.'}
 // Boxes stay upright. Compare both floor orientations and only stack with permission.
 const across=(a,b)=>Math.floor(length/a)*Math.floor(width/b)
 const layers=stackable?Math.floor(height/h):1
 const count=Math.max(across(l,w),across(w,l))*layers
 if(h>height||!count)return {error:'The largest box exceeds the '+name.toLowerCase()+' space of '+bed.join(' × ')+' cm upright.'}
 return {count,review:count<quantity}
}
function compatibleVehicles(load,settings){
 const types=settings.vehicleType&&settings.vehicleType!=='any'?[settings.vehicleType]:Object.keys(vehicleTypes)
 return types.filter(id=>!vehicleFit(load,id,settings.stackable).error)
}
function vehicleArt(type){
 if(type!=='auto')return van(type==='pickup')
 return svg('166 83','<ellipse cx="82" cy="75" rx="74" ry="5" fill="#11192318"/>'+
  '<path d="M15 51V12Q15 7 21 7H91V53M95 54V15H121Q128 15 134 26L147 53V63H15V51Z" fill="#ffbf24" stroke="#a96d04" stroke-width="2"/>'+
  '<path d="M22 14H84V44H22Z" fill="#ffdf84"/><path d="M103 21H123L134 39H103ZM14 52H140V61H14Z" fill="#243547"/>'+
  [40,130].map(x=>'<circle cx="'+x+'" cy="62" r="14" fill="#17212b"/><circle cx="'+x+'" cy="62" r="7" fill="#c8d0d4"/>').join(''),'car')
}
function vehicleScreen(editing=false){
 const vehicle=bookingPicker('vehicleType','Vehicle','vehicle row vehiclePicker',
  '<span class="vehicleArt"></span>','<span class="grow"><b class="picked"></b><small></small></span>')
 const body=t=>'<label class="flex offer choice">'+t+' body<input type="radio" name="bodyType" class="radio" value="'+t+'"></label>'
 const helper=(key,label)=>bookingPicker(key,label+' help','row helpRow',icon('box')+'<span class="label">'+label+'</span>')
 const access=(key,label)=>bookingPicker(key,label+' access','row helpRow','<span class="label">'+label+'</span>')
 const tick=(key,label)=>'<label class="flex handlingCheck"><input type="checkbox" name="'+key+'">'+label+'</label>'
 const details='<details class="access"><summary class="row">'+icon('route')+'<span class="label">Access</span><span class="accessValue"></span>'+icon('down')+'</summary>'+
  div('stack',access('pickupAccess','Pickup')+access('dropAccess','Drop-off')+tick('narrow','Narrow lane')+
   '<label>'+small('Access note · Optional')+'<input name="accessNote" class="field" maxlength="140" placeholder="Floor, stairs or gate instructions" autocomplete="off"></label>')+'</details>'
 return '<form class="app vehicleScreen">'+div('head flex','<button class="backBtn" type="button" aria-label="Back">'+icon('back')+'</button>')+
  div('scroller pad stack task',title('Vehicle and help')+vehicle+'<div role="alert"></div>'+
   body('Covered')+body('Open')+h('Handling')+helper('loading','Loading')+helper('unloading','Unloading')+details+
   tick('stackable','Boxes can be stacked')+'<small role="status"></small>')+
  div('foot','<button class="action" type="submit">'+(editing?'Save changes':'Choose pickup time')+'</button>')+'</form>'
}
function bindVehicle(form,load,initial,back,accept,editLoad){
 const f=form.elements,settings=handlingValues(initial)
 const alert=form.querySelector('[role=alert]'),status=form.querySelector('[role=status]')
 for(const [key,value] of Object.entries(settings)){
  if(f[key].type==='checkbox')f[key].checked=value
  else f[key].value=typeof value==='boolean'?(value?'yes':'no'):value
 }
 const vehicles={any:'Help me choose',...Object.fromEntries(Object.entries(vehicleTypes).map(([id,v])=>[id,v.name]))}
 const help={no:'No help',yes:'1 helper'}
 const access=Object.fromEntries(accessChoices.map(t=>[t,t]))
 for(const [name,options] of Object.entries({vehicleType:vehicles,loading:help,unloading:help,pickupAccess:access,dropAccess:access})){
  bindPicker(f[name],options,update)
 }
 function update(){
  for(const key of Object.keys(settings)){
   const input=f[key]
   settings[key]=input.type==='checkbox'?input.checked:['loading','unloading'].includes(key)?input.value==='yes':input.value
  }
  for(const radio of f.bodyType){
   radio.parentNode.classList.toggle('selected',radio.checked)
   radio.parentNode.classList.toggle('choice',!radio.checked)
  }
  const same=settings.pickupAccess===settings.dropAccess
  form.querySelector('.accessValue').textContent=settings.narrow?'Narrow lane':same?settings.pickupAccess:'Different floors'
  const any=settings.vehicleType==='any'
  const candidates=compatibleVehicles(load,settings).sort((a,b)=>vehicleTypes[a].kg-vehicleTypes[b].kg)
  const type=any?(candidates.find(id=>!vehicleFit(load,id,settings.stackable).review)||candidates[0]||'mini'):settings.vehicleType
  const v=vehicleTypes[type],fit=vehicleFit(load,type,settings.stackable)
  form.querySelector('.vehicleArt').innerHTML=vehicleArt(type)
  form.querySelector('.vehiclePicker small').textContent=any?(fit.error?'Check load details':v.name+' suggested · '+v.kg+' kg'):settings.bodyType+' · Up to '+v.kg+' kg'
  alert.replaceChildren()
  if(fit.error){
   alert.textContent=any&&!load.review?'No sample vehicle matches. '+fit.error:fit.error
   const change=document.createElement('button')
   change.type='button'
   change.className='plain'
   change.textContent='Edit load details'
   change.onclick=()=>editLoad({...settings,accessNote:f.accessNote.value.trim()})
   alert.append(change)
  }
  status.textContent=fit.error?'':(fit.review?'Estimated fit · '+fit.count+(fit.count===1?' box':' boxes')+' at the largest size. ':'')+
   'Keep boxes upright. '+(settings.stackable?'':'Do not stack. ')+
   'Driver to confirm fit, access and help. Sample space · '+v.bed.join(' × ')+' cm.'
  return !fit.error
 }
 form.onclick=e=>{
  e.stopPropagation()
  if(e.target.closest('.backBtn'))back()
 }
 form.oninput=e=>{if(e.target!==f.accessNote)update()}
 form.onsubmit=e=>{
  e.preventDefault()
  if(!update()){alert.scrollIntoView({block:'center'});return}
  settings.accessNote=settings.accessNote.trim()
  accept(settings)
 }
 update()
}
function connectBookingGallery(scope,focus=false){
 connectCarrierGallery(scope)
 const search=scope.querySelector('.pickupSearch'),confirm=scope.querySelector('.pickupMap')
 if(search)bindPickupSearch(search,galleryPickup,()=>inspect('C01'),()=>inspect('C03'),()=>{},focus)
 if(confirm)bindPickupMap(confirm,galleryPickup,()=>inspect('C02'),()=>inspect('C04'))
 const delivery=scope.querySelector('.deliveryScreen')
 if(delivery)bindDelivery(delivery,galleryDelivery,()=>galleryPickup.point?.name||pickupPlaces[0].name,
  ()=>inspect('C03'),details=>{Object.assign(galleryDelivery,details);inspect('C05')})
 const vehicle=scope.querySelector('.vehicleScreen')
 if(vehicle)bindVehicle(vehicle,galleryLoad,galleryVehicle,()=>inspect('C05'),settings=>{
  Object.assign(galleryVehicle,settings)
  inspect('C07','C06')
 },settings=>{Object.assign(galleryVehicle,settings);inspect('C05')})
 const timing=scope.querySelector('.timingScreen')
 if(timing)connectGalleryTiming(timing)
 const load=scope.querySelector('.loadScreen')
 if(load){
  if(!states.C05){galleryLoad.review='';galleryLoad.flagged=false}
  else if(!galleryLoad.review)galleryLoad.review='weight'
  bindLoad(load,galleryLoad,()=>inspect('C04'),values=>{
   Object.assign(galleryLoad,values)
   inspect('C06')
  },()=>{
   const review=!!galleryLoad.review
   if(review===!!states.C05)return
   states.C05=review
   $('#frame-C05 .variant')?.setAttribute('aria-pressed',String(review))
   if(viewer.open)focusBar.querySelector('.variant').setAttribute('aria-pressed',String(review))
   save()
  })
 }
}
const place=(id,i,t,n)=>tool(i,t,n,id)
const contacts=(d=false)=>div('flex',avatar(d?'IR':'AK')+split(d?'Imran Raza':'Aarif Khan',d?'Mini truck · DEMO 17':'Sender · Mill Lane')+div('call',icon('phone')))
const entryForm=(name,txt,button,to)=>app(div('detail',div('head flex',jump('back',icon('back'),'backBtn','Back')+logo)+div('sheet stack',title(name)+txt+(button?jump(to,button,'action'):''))),'login')
function customerHome(go=jump,current=null,when='Now'){
 const active=current&&current.active
 const search=div('addressBox',go('C02',div('dot','')+'Pickup location'+icon('aim'),'address')+go('C04',div('square','')+'Drop-off location'+icon('right'),'address'))
 const header=pair(title('Where to?'),go('C07',icon('time')+when+icon('down'),'when'))
 const recent=go('C02',icon('time')+split('Mill Lane','Lake Road')+icon('right'),'tool recent')
 const post=go('C11',icon('add')+split('Post a load','Compare quotes from drivers')+icon('right'),'tool post')
 const hero=active?div('liveMap',map('track')):div('photo','')
 const focus=active?div('stack',pair(title(current.title),tag('J017'))+div('flex',van()+split(current.route,current.note))+go('C19',current.cta,'action')):''
 const direct=div('directSearch',search+go('C02',icon('search')+'Find a carrier','action findCarrier'))
 return app(dockHead(go)+div('scroller',hero+div('orderSheet stack',focus+(active?go('C27','View orders','plain'):header+direct+post+h('Recent')+recent)))+tabs(false,'Home',go),'start')
}
function driverHome(go=jump,online=false,jobInfo=null,earnings='₹1,450 today'){
 const change=go('toggle',icon(online?'pause':'play')+(online?'Go offline':'Go online'),'availability'+(online?' live':''))
 const titleRow=pair(title(online?'You’re online':'You’re offline'),jobInfo?.locked?tag('On job'):change)
 const jobLink=jobInfo?go('D28',icon('box')+split(jobInfo.title,jobInfo.route)+(jobInfo.fee==null?tag('Open load'):price(jobInfo.fee))+icon('right'),'openJob'):null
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
 case 'C01':return customerHome(jump,v?{active:true,title:'On the way',route:routeLine,note:'12 min remaining',cta:'Track delivery'}:null,galleryTiming.slot?'Later':'Now')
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
 case 'C02':return pickupSearch()
 case 'C03':return pickupMap()
 case 'C04':return deliveryScreen()
 case 'C05':return loadScreen()
 case 'C06':return vehicleScreen()
 case 'C07':return timingScreen()
 case 'C08':return carrierScreen()
 case 'C09':return carrierFilters(gallerySearch(),galleryResults)
 case 'C10':{
  const s=gallerySearch()
  return carrierDetail(s,carrierResults(s,galleryResults,states.C08).selected,v)
 }
 case 'C11':return page('Post a load',art()+small('Ask drivers on this route for quotes.')+div('tools',place('C02','route',routeLine,'Pickup and delivery')+place('C05','box',job,'60 × 40 × 35 cm')+place('C06','truck','Covered truck','Help at both stops')+place('C07','time','Pickup time',pickupLabel(galleryTiming.slot))),'Review request')
 case 'C12':return galleryRequestId?directReview(galleryRequestId):page('Review request',summaryBox()+lines(['Pickup','Now'],['Loading','1 helper'],['Unloading','1 helper'],['Payment','Cash at delivery'] )+hint('doc','Review the final price before booking.'),'Send request')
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
 case 'C29':return page('Edit request',place('C02','route',routeLine)+place('C05','box',job)+place('C07','time','Pickup time',pickupLabel(galleryTiming.slot))+hint('time','Drivers will need to review your changes.'),'Save changes')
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
