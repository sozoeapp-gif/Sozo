// Reuse the app's keyframes, icons and illustrations. Replay never touches a booking.
function motionLibrary(){
 const pill=(text,symbol='')=>'<span class="motionPill">'+(symbol?icon(symbol):'')+text+'</span>'
 const panel='<span class="motionPanel"><i></i>Filters'+pill('Show results')+'</span>'
 const wheel='<span class="motionWheel"></span>'
 const list='<span class="motionLines"><i></i><i></i><i></i></span>'
 const track=svg('115 130','<path d="M4 100 40 90 81 9" fill="none" stroke="#173553" stroke-width="4"/><g transform="translate(-135 -130)"><g class="motionTruck" transform="translate(193 186) rotate(26)">'+mapTruck+'</g></g>')
 const bone=(shape,body)=>'<span data-skeleton="'+shape+'">'+body+'</span>'
 const home=driver=>'<span class="miniHome">'+bone('scene',driver?van():icon('pin'))+bone('line',driver?'Mini truck':'Recent places')+'</span>'
 const rows=[
  ['Customer home skeleton','C01','skeletonSweep',1500,home(false)],
  ['Driver home skeleton','D11','skeletonSweep',1500,home(true)],
  ['List skeleton','S12 · D16 · A07','skeletonSweep',1500,bone('row',pill('Imran Raza','user'))],
  ['Card skeleton','C08 · C27 · D22','skeletonSweep',1500,bone('summary',van())],
  ['Welcome logo','S01','phoneBrand',760,logo],
  ['Account entry','S02–S05 · S08','phoneReveal',480,pill('Aarif Khan','user')],
  ['Signing in','S04 · S08 · C12','turn',1000,wheel],
  ['Page forward','All apps','phoneForward',420,list],
  ['Go back','All apps','phoneBack',400,list],
  ['Button press','All apps','phoneTap',300,pill('Continue')],
  ['Active tab','C01 · D11','phoneTab',500,icon('home')],
  ['Open panel','C06 · C09','phoneSheetIn',440,panel],
  ['Close panel','C06 · C09','phoneSheetOut',280,panel],
  ['Select filter','C09 · A07','phoneChoose',360,pill('Covered','ok')],
  ['Clear filters','C09','phoneFade',340,list],
  ['List and map','C08','phoneReveal',420,van()],
  ['No matches','C08','sozoScan',2800,icon('search')],
  ['Searching','C13','sozoRadar',1800,art()],
  ['Route update','C19','sozoDrive',2600,track],
  ['Success','C17 · C25 · S09','sozoCheck',580,icon('ok')],
  ['Empty state','C27 · D38','sozoFloat',3000,art()],
  ['Confirmation','C16 · C30 · S20','phoneConfirm',400,pill('Confirm','ok')],
  ['Document added','D06 → D04','phoneProgress',860,art(true)],
  ['Notifications','S12','phoneReveal',450,list],
  ['Settings switch','S17','phoneSwitch',260,'<span class="motionSwitch"><i></i></span>'],
  ['Saved message','S15 · A27–A33','sozoRise',360,pill('Saved','ok')],
  ['Offline message','All apps','sozoRise',360,pill('Offline')],
  ['Inline error','Forms','sozoInline',320,pill('Try again')]
 ]
 const tiles=rows.map(([name,where,key,ms,visual])=>
  '<button type="button" aria-label="Replay '+name+'" data-motion="'+key+'" style="--movement:'+key+';--duration:'+ms+'ms">'+
  '<span class="sample motionStage" aria-hidden="true"><span class="motionExample">'+visual+'</span><span class="motionPlay">↻</span></span>'+
  '<span class="sampleName">'+name+small(where)+'</span></button>').join('')
 return div('collection motionCollection','<h2>Animations <span>'+rows.length+'</span></h2>'+
  '<p class="motionHelp">Tap a tile to replay. These samples use the same motion as the app.</p>'+
  '<p class="motionQuiet">Reduced motion is on. Previews stay still.</p>'+div('samples',tiles))
}
function replaySample(button){
 if(window.matchMedia?.('(prefers-reduced-motion:reduce)').matches)return
 const example=button.querySelector('.motionExample')
 const fresh=example.cloneNode(true)
 fresh.classList.add('playing')
 example.replaceWith(fresh)
}
