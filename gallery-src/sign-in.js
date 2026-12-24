// S02–S05 use fictional accounts only. No provider or network requests.
const galleryProfiles={}
function sampleAccount(driver){
 return driver?{name:'Imran Raza',email:'imran@example.com',initials:'IR'}:
  {name:'Aarif Khan',email:'aarif@example.com',initials:'AK'}
}
const googleDelay=850
const staffAccount={name:'Sozo Reviewer',initials:'SR',email:'review@example.com'}
function googleStep(id,account,failed,go){
 const {name,email,initials}=account,staff=account===staffAccount
 if(id==='S02')return title(staff?'Sozo Admin':'Welcome to Sozo')+
  '<p>'+(staff?'Sign in with your invited staff account.':'Sign in or create an account.')+'</p>'+
  go('S03','<b>G</b> Continue with Google','google')+
  div('terms','By continuing, you agree to our<br><u>Terms of Service</u> and <u>Privacy Policy</u>')
 if(id==='S03')return title('Choose an account')+
  go('S04',avatar(initials)+split(name,email)+icon('right'),'tool')+
  small('Sample Google account')+
  (staff?div('staffExamples',go('deny','Simulate denied access','plain')+go('error','Simulate error','plain')):'')+
  go('S02','Cancel','action')
 if(id==='S04')return failed?title('Sign-in failed')+small('Check your connection and try again.')+
  go('retrySignIn','Retry','action')+go(staff?'S03':'S06',staff?'Switch account':'Get help','plain'):
  title('Signing in…')+div('spinner','')+small('Checking your Google account.')
 return title('Confirm your account')+div('profile flex',avatar(initials)+split(name,email))+
  small('Continue to staff verification.')+go('verify','Continue','action')+go('S03','Switch account','plain')
}
function signInView(id,driver,failed,profile,go=jump){
 const {name,email}=sampleAccount(driver)
 const header=div('head flex',go('back',icon('back'),'backBtn','Back')+logo)
 const sheet=body=>app(div('detail',header+div('sheet stack',body)),'login')
 if(id!=='S05')return sheet(googleStep(id,sampleAccount(driver),failed,go))
 const value=bookingText(profile||name).replaceAll('"','&quot;')
 return '<form class="app profileEntry">'+header+div('scroller',div('photo'+(driver?' driver':''),'')+
  div('pad stack',title('What should we call you?')+
  '<label class="labeled">'+small('Full name')+'<input name="fullName" class="field" autocomplete="off" maxlength="60" value="'+value+'"></label>'+
  '<small role="alert" hidden></small>'+small(email)))+
  div('foot','<button type="submit" class="action">Continue</button>')+'</form>'
}
function confirmProfile(form,accept){
 const input=form.elements.fullName
 const name=input.value.trim().replace(/\s+/g,' ')
 const error=form.querySelector('[role=alert]')
 if(!/\p{L}/u.test(name)||name.length>60){
  error.textContent='Enter a name with at least one letter.'
  error.hidden=false
  input.setAttribute('aria-invalid','true')
  input.focus()
  input.oninput=()=>{error.hidden=true;input.removeAttribute('aria-invalid')}
  return
 }
 accept(name)
 showSaved('Profile confirmed')
}

// Account recovery is a local return path. The demo never asks for Google credentials.
const recoveryPages=['S06','S07','S10','S11']
function accessPage(id,name,body,action,extra='',actor='Admin'){
 const top=div('head flex',workBtn('back',icon('back'),'backBtn','Back')+logo)
 const content=id==='S08'?googleStep('S02',staffAccount,false,workBtn):title(name)+
  body+'<small role="alert" hidden></small><button class="action" type="submit">'+action+'</button>'+extra
 return workPage(id,name,'',null,'',div('scroller task accessTask',div('accessHero',top)+div('stack accessBody',content)))
  .replace('<form ','<form data-actor="'+actor+'" ')
}
function recoveryView(id,actor){
 const staff=actor==='Admin'
 const page=(name,copy,action)=>workPage(id,name,copy,action).replace('<form ','<form data-actor="'+actor+'" ')
 if(id==='S06')return page('Trouble signing in?',small('Check which Google account you used.')+workRow('recover','shield','Recover account','')+workRow('help','help','Get help',''),'Try another account')
 if(id==='S07')return accessPage(id,'Recover account',small('Use Google to recover the account you signed in with.')+div('panel stack',h('Continue with Google')+small('Follow Google’s recovery steps, then return to Sozo and sign in again.')),'Back to sign-in',workBtn('help','Get help','plain'),actor)
 if(id==='S10')return accessPage(id,'Access restricted',small('This account can’t open this page.')+div('panel stack',h(staff?'Staff access required':'Check your account')+small(staff?'Use your invited staff email. If you still need access, contact your administrator.':'Try the Google account you used to join Sozo.')),'Switch account',staff?'':workBtn('help','Get help','plain'),actor)
 return accessPage(id,'Sign in again',small('Your session expired. Sign in to continue.'),'Sign in','',actor)
}
function bindRecovery(form,s,go){
 const id=form.dataset.workPage,staff=form.dataset.actor==='Admin'
 const login=staff?'S08':s===previewDriver?'S02':'login'
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(op==='back')return go(id==='S07'?'S06':login)
  if(op==='recover')return go('S07')
  if(op==='help'){s.guestHelp=true;return go('S21')}
 }
 form.onsubmit=e=>{e.preventDefault();e.stopPropagation();go(id==='S06'?'S03':login)}
}

// Staff access is a walkthrough. Use only fictional, read-only account details.
const staffPages=['S08','S09']
const staffExample='482613'
function staffView(id){
 if(id==='S08')return accessPage(id)
 return accessPage(id,'Verify your sign-in',
  small('Use the six-digit sample code below to try verification.')+
  div('panel pair',div('',small('Sample code')+h(staffExample))+workBtn('fill','Use code','plain'))+
  workField('staffCode','Authenticator code','','inputmode="numeric" maxlength="6" placeholder="6 digits"'),
  'Verify',workBtn('recover','Need help signing in?','plain')+
  '<small role="status" hidden>For a lost authenticator, contact your staff administrator. Go back to sign-in to retry.</small>')
}
function bindStaffGoogle(form,s,go){
 const body=form.querySelector('.accessBody')
 let stage='S02',timer
 function show(next){
  clearTimeout(timer)
  stage=next
  body.innerHTML=googleStep(next==='error'?'S04':next,staffAccount,next==='error',workBtn)
  body.closest('.accessTask').scrollTop=0
  const heading=body.querySelector('h1')
  heading.tabIndex=-1;heading.focus({preventScroll:true})
  if(stage==='S04')timer=setTimeout(()=>{
   if(form.isConnected&&!form.closest('[hidden]')&&stage==='S04')show('confirm')
  },googleDelay)
 }
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(!op)return
  clearTimeout(timer)
  if(op==='back'){
   if(stage==='S02')return go(s===previewDriver?'S02':'roles')
   return show(stage==='S03'?'S02':'S03')
  }
  if(op==='deny')return go('S10')
  if(op==='verify'&&stage==='confirm')return go('S09')
  show(op==='retrySignIn'?'S04':op)
 }
 form.onsubmit=e=>{e.preventDefault();e.stopPropagation()}
}
function bindStaff(form,s,go,fail){
 if(form.dataset.workPage==='S08')return bindStaffGoogle(form,s,go)
 const demo=s===previewDriver
 form.onclick=e=>{
  e.stopPropagation()
  const op=e.target.closest('[data-work]')?.dataset.work
  if(op==='back')return go('S08')
  if(op==='fill'){code.value=staffExample;code.oninput();code.focus();return}
  if(op==='recover'){
   const note=form.querySelector('[role=status]')
   note.hidden=!note.hidden
   if(!note.hidden)note.scrollIntoView({block:'nearest'})
  }
 }
 const code=form.elements.staffCode
 if(code)code.oninput=()=>{form.querySelector('[role=alert]').hidden=true;code.removeAttribute('aria-invalid')}
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  if(code.value!==staffExample){
   code.setAttribute('aria-invalid','true');code.focus();code.select()
   return fail('Enter the six-digit sample code shown above.')
  }
  code.value=''
  go(demo?'A01':s.revision?'A08':'A07')
  showSaved('Code verified')
 }
}
