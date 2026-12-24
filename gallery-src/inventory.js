// Shared screens appear in each applicable role. Each ID occurs once per role.
const entry=['Welcome and sign-in','S01 S02 S03 S05']
const shared=[
 ['Notifications and settings','S12 S13 S15 S16'],
 ['Privacy and security','S17 S18 S19 S20'],
 ['Help and support','S21 S22 S23'],
 ['Sign-in recovery','S04 S06 S07 S10 S11']
]
const sections={
 customer:[entry,['Customer home and tabs','C01 C27 S14'],
 ['Pickup and delivery','C02 C03 C04'],['Load and timing','C05 C06 C07'],
 ['Find a carrier','C08 C09 C10'],['Post a load','C11 C12 C13'],
 ['Compare and book','C14 C15 C16 C17'],['Track the delivery','C18 C19 C20 C21'],
 ['Payment and receipt','C22 C23 C24 C25'],['After delivery','C26 C31 C32'],
 ['Manage an order','C28 C29 C30'],...shared],
 driver:[entry,['Driver home and tabs','D11 D16 D28 D38 S14'],
 ['Driver setup','D01 D02 D03 D04'],['Submit documents','D05 D06 D07'],
 ['Application review','D08 D09 D10 D40'],['Routes and hours','D12 D13 D14 D15'],
 ['Publish a listing','D17 D18 D19'],['Manage requests','D20 D21 D26 D27'],
 ['Find work and quote','D22 D23 D24 D25'],['Pickup','D29 D30 D31'],
 ['Delivery','D32 D33 D34 D35'],['Cash and receipts','D36 D37 D39'],...shared],
 admin:[['Admin access','S08 S09 S10 S11'],['Operations','A01 A02 A07 A17'],
 ['Customers and drivers','A03 A04 A05 A06'],['Driver verification','A08 A09 A10 A11'],
 ['Listings','A12 A13 A14'],['Routes and dispatch','A15 A16 A18 A19'],
 ['Live trips','A20 A21 A22'],['Payments','A23 A24 A25 A26'],
 ['Platform settings','A27 A28 A29 A30'],['Access and audit','A31 A32 A33 A34'],
 ['Support','A35 A36']]
}
const owner=id=>id?.startsWith('D')?'driver':id?.startsWith('A')||['S08','S09'].includes(id)?'admin':'customer'
const roleName=r=>r[0].toUpperCase()+r.slice(1)
const names={
 S01:"Welcome",
 S02:"Google sign-in",
 S03:"Account selection",
 S04:"Sign-in return",
 S05:"Confirm profile",
 S06:"Account help",
 S07:"Provider recovery",
 S08:"Admin sign-in",
 S09:"Staff verification",
 S10:"Access restricted",
 S11:"Session expired",
 S12:"Notifications",
 S13:"Notification detail",
 S14:"Account",
 S15:"Edit profile",
 S16:"Settings",
 S17:"Notification preferences",
 S18:"Location and privacy",
 S19:"Security and sessions",
 S20:"Sign out",
 S21:"Help",
 S22:"Report issue",
 S23:"Issue status",
 C01:"Customer home",
 C02:"Pickup search",
 C03:"Confirm pickup",
 C04:"Destination and receiver",
 C05:"Load details",
 C06:"Vehicle and help",
 C07:"Pickup time",
 C08:"Carrier results",
 C09:"Search filters",
 C10:"Listing detail",
 C11:"Post a load",
 C12:"Review request",
 C13:"Waiting for response",
 C14:"Compare quotes",
 C15:"Quote detail",
 C16:"Final confirmation",
 C17:"Driver assigned",
 C18:"Pickup handover",
 C19:"Active tracking",
 C20:"Delivery instructions",
 C21:"Delivery complete",
 C22:"Choose payment",
 C23:"Confirm payment",
 C24:"Payment status",
 C25:"Receipt",
 C26:"Rate delivery",
 C27:"Orders",
 C28:"Order detail",
 C29:"Edit request",
 C30:"Cancel request",
 C31:"Repeat booking",
 C32:"Payment issue",
 D01:"Driver registration",
 D02:"Driver details",
 D03:"Vehicle details",
 D04:"Document checklist",
 D05:"Add document",
 D06:"Preview document",
 D07:"Review application",
 D08:"Pending approval",
 D09:"Corrections",
 D10:"Application decision",
 D11:"Work dashboard",
 D12:"Routes",
 D13:"Route editor",
 D14:"Route preview",
 D15:"Availability",
 D16:"Listings",
 D17:"Choose route and vehicle",
 D18:"Listing terms",
 D19:"Publish review",
 D20:"Listing and requests",
 D21:"Listing controls",
 D22:"Find jobs",
 D23:"Load detail",
 D24:"Quote editor",
 D25:"Offer status",
 D26:"Incoming request",
 D27:"Respond to request",
 D28:"Jobs",
 D29:"Assigned job",
 D30:"Arrive at pickup",
 D31:"Pickup verification",
 D32:"In transit",
 D33:"Verify delivery",
 D34:"Delivery outcome",
 D35:"Trip exception",
 D36:"Record collection",
 D37:"Payment outcome",
 D38:"Earnings",
 D39:"Transaction",
 D40:"Vehicle renewals",
 A01:"Operations dashboard",
 A02:"Alerts",
 A03:"Customers",
 A04:"Customer record",
 A05:"Drivers",
 A06:"Driver record",
 A07:"Verification queue",
 A08:"Application review",
 A09:"File review",
 A10:"Driver decision",
 A11:"Review history",
 A12:"Listings and requests",
 A13:"Listing review",
 A14:"Moderation",
 A15:"Routes",
 A16:"Route detail",
 A17:"Booking queue",
 A18:"Booking control",
 A19:"Reassignment",
 A20:"Live trips",
 A21:"Trip events",
 A22:"Exception resolution",
 A23:"Payment ledger",
 A24:"Payment record",
 A25:"Reconcile",
 A26:"Earnings summary",
 A27:"Configuration",
 A28:"Vehicles and units",
 A29:"Document requirements",
 A30:"Booking rules",
 A31:"Payment methods",
 A32:"Notification templates",
 A33:"Role permissions",
 A34:"Audit log",
 A35:"Issues",
 A36:"Issue resolution"
}
const alternate={S04:'Sign-in failed',C07:'Schedule',C13:'Timed out',C24:'Cash disputed',C27:'No orders',D16:'No listings',D28:'No jobs',D22:'No jobs nearby',D37:'Amount disputed',D10:'Not approved',A07:'Queue clear',A20:'GPS unavailable'}
const related={S05:'S14',C10:'D20',C11:'D22',C12:'D26',C13:'D27',C14:'D24',C17:'D29',C18:'D31',C20:'D33',C21:'D34',C23:'D36',C24:'D37',C25:'D39',C32:'A25',D07:'A07',D08:'A08',D09:'A09',D10:'A10',D19:'C08',D20:'C10',D23:'C11',D25:'C14',D26:'C12',D27:'C15',D29:'C17',D32:'C19',D33:'C20',D35:'A22',D36:'C23',D37:'C24',A10:'D10',A25:'C24',A36:'S23'}
const nextPage={
 S01:'S02',S02:'S03',S03:'S04',S04:'S05',S06:'S03',S07:'S02',S08:'S09',S09:'A01',S10:'S21',S11:'S02',S12:'S13',S15:'S14',S16:'S17',S17:'S16',S18:'S16',S19:'S16',S20:'S02',S21:'S22',S22:'S23',S23:'S22',
 C01:'C02',C02:'C03',C03:'C04',C04:'C05',C05:'C06',C06:'C07',C07:'C08',C08:'C10',C09:'C08',C10:'C12',C11:'C12',C12:'C13',C13:'C14',C14:'C15',C15:'C16',C16:'C17',C17:'C18',C18:'C19',C19:'C20',C20:'C21',C21:'C22',C22:'C23',C23:'C24',C24:'C25',C25:'C26',C26:'C27',C27:'C28',C28:'C19',C29:'C13',C30:'C27',C31:'C07',C32:'S23',
 D01:'D02',D02:'D03',D03:'D04',D04:'D05',D05:'D06',D06:'D04',D07:'D08',D08:'D10',D09:'D05',D10:'D11',D11:'D22',D12:'D13',D13:'D14',D14:'D12',D15:'D12',D16:'D17',D17:'D18',D18:'D19',D19:'D20',D20:'D26',D21:'D20',D22:'D23',D23:'D24',D24:'D25',D25:'D29',D26:'D27',D27:'D25',D28:'D29',D29:'D30',D30:'D31',D31:'D32',D32:'D33',D33:'D34',D34:'D36',D35:'S23',D36:'D37',D37:'D39',D38:'D39',D39:'D38',D40:'D05',
 A01:'A07',A02:'A22',A03:'A04',A04:'A18',A05:'A06',A06:'A08',A07:'A08',A08:'A09',A09:'A08',A10:'A11',A11:'A09',A12:'A13',A13:'A14',A14:'A13',A15:'A16',A16:'A13',A17:'A18',A18:'A21',A19:'A18',A20:'A21',A21:'A22',A22:'A21',A23:'A24',A24:'A25',A25:'A24',A26:'A23',A27:'A28',A28:'A34',A29:'A34',A30:'A34',A31:'A34',A32:'A34',A33:'A34',A34:'A27',A35:'A36',A36:'A35'
}
for(const [id,name] of Object.entries(names)){
 const card=records[id]??=[name,'']
 card[2] ||= alternate[id]
 card[3] ||= related[id]
}
const homeId=r=>r==='driver'?'D11':r==='admin'?'A01':'C01'
// Return to the caller for screens shared by multiple paths. Keep this out of saved bookings.
const entryPoints=new WeakMap()
const callers={
 S12:['C01','D11','S14','home','driver','account'],S20:['S19','S14','account'],
 S21:['S06','S07','S10','S14','account','D08','D09','D10'],
 S22:['C28','C32','D35','C19','C20','S21','S23'],
 C04:['C01','C03'],C28:['C17','C27','S21','S23'],C19:['C28','C01'],C18:['C17'],
 D12:['D11','D16','D22','D17'],D26:['D20','D11','S13'],D29:['D28','S13'],
 D39:['D38','D37','S13'],D40:['S14','D10'],
 A02:['A01'],A07:['A01','A05'],A08:['A02','A06','A07','A19'],A11:['A06','A08'],
 A18:['A04','A06','A13','A16','A17','A24'],A21:['A18','A20','A22','A36'],
 A22:['A02','A18','A20','A21','A36'],A24:['A18','A21','A23','A26','A36'],
 A25:['A02','A24'],A26:['A06','A23'],A34:['A01','A04','A06','A24','A27'],A36:['A04','A21','A22','A35']
}
function rememberEntry(state,to,from){
 if(to===from)return
 const path=entryPoints.get(state)||[]
 // Collapse reciprocal links instead of cycling between booking and payment details.
 const source=path.lastIndexOf(from)
 const next=source<0?(from?[from]:[]):path.slice(0,source+1)
 const seen=next.indexOf(to)
 if(seen>=0)next.length=seen
 next.push(to)
 entryPoints.set(state,next)
}
function backTarget(state,id,fallback){
 const path=entryPoints.get(state)||[]
 const from=path[path.lastIndexOf(id)-1]
 if(id==='A02'&&/^A[0-9]{2}$/.test(from))return from
 return callers[id]?.includes(from)?from:fallback
}
function previousScreen(id,r){
 if(reviewedQuote&&id==='C16')return 'C15'
 if(sentReview?.carrier&&(id==='C15'||id==='C16'&&!states.C16))return 'C13'
 if(id==='C30'&&cancelFromWait)return 'C13'
 if(id==='C12'&&galleryRequestId)return 'C10'
 if(id==='C10')return 'C08'
 const overrides={S03:'S02',S04:'S03',S05:'S03',S06:'S02',S10:r==='admin'?'S08':'S02',S11:r==='admin'?'S08':'S02',S12:homeId(r),S15:'S14',S16:'S14',S18:'S16',S19:'S16',S20:'S14',S21:'S14',C09:'C08',C10:'C08',C11:'C01',C27:'C01',C29:'C28',C30:'C28',C31:'C28',C32:'C24',D01:'S05',D07:'D04',D10:'D08',D15:'D12',D17:'D16',D22:'D11',D26:'D20',D29:'D28',D35:'D32',D36:'D34',D40:'S14',A07:'A01',A10:'A08',A11:'A08',A19:'A18',A25:'A24'}
 if(overrides[id])return overrides[id]
 const group=sections[r].find(([,s])=>s.split(' ').includes(id))?.[1].split(' ')||[]
 const prior=group[group.indexOf(id)-1]
 return prior||Object.keys(nextPage).find(key=>nextPage[key]===id&&key[0]===id[0])||homeId(r)
}
function destination(id,r){
 if(id==='C14'&&!galleryOffers().selected)return 'C13'
 if(id==='C13')return waitingDestination()
 if(id==='C12')return reviewDestination(galleryReview(),galleryRequestId)
 if(id==='C11')return postDestination(galleryPost())
 if(id==='C10'&&(states.C10||!galleryListing()))return 'C08'
 if(id==='S03')return 'S04'
 if(id==='S05')return r==='driver'?'D01':'C01'
 if(id==='S13')return r==='driver'?'D26':'C28'
 if(id==='S11'&&r==='admin')return 'S08'
 if(id==='S10'&&r==='admin')return 'S08'
 if(states[id]){
  const changed={S04:'S06',C01:'C19',C08:'C11',C13:'C29',C24:'C32',C27:'C01',D10:'S21',D22:'D12',D28:'D22',D37:'S22',A07:'A01'}
  if(changed[id])return changed[id]
 }
 return nextPage[id]
}
function previewLink(id,r,el){
 if(el.closest('.head .icon,.maptools .circle')){
  if(el.closest('.head .icon')&&el.closest('.head').querySelector('.logo')&&!el.closest('.login'))return 'S12'
  return previousScreen(id,r)
 }
 if(el.closest('.action:not(.disabled),.google'))return destination(id,r)
 if(el.closest('.tripRow'))return 'D39'
 if(el.closest('.row')){
  const choices={D01:['D02','D03','D04','D07'],D04:['D06','D05','D05','D05'],D08:['D07','S21'],D09:['D05']}
  return choices[id]?.[Array.from(el.closest('.app').querySelectorAll('.row')).indexOf(el.closest('.row'))]
 }
 if(el.closest('.green'))return ({C08:'C11',D31:'D35',C19:'S21'})[id]
}
