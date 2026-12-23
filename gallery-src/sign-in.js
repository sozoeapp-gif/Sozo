// S02–S05 use fictional accounts only. No provider or network requests.
const galleryProfiles={}
function sampleAccount(driver){
 return driver?{name:'Imran Raza',email:'imran@example.com',initials:'IR'}:
  {name:'Aarif Khan',email:'aarif@example.com',initials:'AK'}
}
function signInView(id,driver,failed,profile,go=jump){
 const {name,email,initials}=sampleAccount(driver)
 const header=div('head flex',go('back',icon('back'),'backBtn','Back')+logo)
 const sheet=body=>app(div('detail',header+div('sheet stack',body)),'login')
 if(id==='S02')return sheet(title('Welcome to Sozo')+'<p>Sign in or create an account.</p>'+
  go('S03','<b>G</b> Continue with Google','google')+
  div('terms','By continuing, you agree to our<br><u>Terms of Service</u> and <u>Privacy Policy</u>'))
 if(id==='S03')return sheet(title('Choose an account')+
  go('S04',avatar(initials)+split(name,email)+icon('right'),'tool')+
  small('Sample Google account')+go('S02','Cancel','action'))
 if(id==='S04')return sheet(failed?title('Sign-in failed')+small('Check your connection and try again.')+
  go('retrySignIn','Retry','action')+go('S06','Get help','plain'):
  title('Signing in…')+div('spinner','')+small('Checking your Google account.'))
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
}
