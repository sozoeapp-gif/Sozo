// Fictional attachments only. Each submission freezes the four file versions.
const driverFiles=['Driving licence','Vehicle registration','Insurance','Vehicle photo']
const truckLimits={payload:750,lengthCm:210,widthCm:145,heightCm:150}
function truckMeasurements(draft={}){
 const values=Object.entries(truckLimits).map(([key,max])=>Number(draft[key]??(key==='heightCm'?140:max)))
 if(values.some((n,i)=>!Number.isSafeInteger(n)||n<1||n>Object.values(truckLimits)[i]))return null
 return {kg:values[0],bed:values.slice(1)}
}
const truckSummary=truck=>truck.kg+' kg · '+truck.bed.join(' × ')+' cm'
function requiredFiles(s){
 return s.checklist?.photo===false?3:4
}
function completeFiles(files,s={}){
 if(requiredFiles(s)===3)return !!files&&[0,1,2].every(i=>files[i]===true)
 return Array.isArray(files)&&files.length===driverFiles.length&&driverFiles.every((_,i)=>files[i]===true)
}
// Exclusive midnight cutoffs in India time. The sample vehicle photo has no expiry.
function sampleDeadlines(now=Date.now()){
 return [180,365,14].map(days=>pickupMidnight(now)+days*pickupDay)
}
function invalidDocument(s,at=Date.now()){
 return [0,1,2].findIndex(i=>{
  const until=s.documentUntil?.[i]
  return !Number.isSafeInteger(until)||until<=at||until>8e15
 })
}
function documentLabel(s,i,now=Date.now()){
 if(i===3)return 'No expiry'
 const until=s.documentUntil?.[i]
 if(!Number.isSafeInteger(until)||until>8e15)return 'Date missing'
 if(until<=now)return 'Expired'
 return (until<=now+14*pickupDay?'Due soon · ':'Valid to ')+pickupDate.format(until-1)
}
function reviewedDriver(s){
 return s.application==='approved'&&completeFiles(s.docs,s)&&Number.isSafeInteger(s.revision)&&
  s.revision>0&&s.approvedRevision===s.revision
}
function currentApproval(s,at=Date.now()){
 return reviewedDriver(s)&&invalidDocument(s,at)===-1
}
function eligibleForPickup(s,now=Date.now()){
 return currentApproval(s,Math.max(now,s.slot==null?now:s.slot+2*pickupHour-1))
}
function hasAssignment(s){
 return ['booked','pickup','moving','hold','delivery','due','paid','issue'].includes(s.step)||
  (s.step==='cancel'&&['booked','pickup'].includes(s.resume))
}
function submitDriver(s){
 if(!['draft','fix'].includes(s.application||'draft')||!completeFiles(s.docs,s))return null
 const truck=s.application==='fix'&&s.submittedTruck?s.submittedTruck:truckMeasurements(s.driverDraft)
 if(!truck)return null
 const revision=(s.revision||0)+1
 const versions=driverFiles.map((_,i)=>!s.versions||s.replaceIndex===i?revision:s.versions[i])
 const now=Date.now()
 const documentUntil=sampleDeadlines(now).map((until,i)=>{
  if(!s.documentUntil)return until
  if(i!==s.replaceIndex)return s.documentUntil[i]
  return Math.max(s.documentUntil[i]||0,pickupMidnight(now)+365*pickupDay)
 })
 return {checklist:s.checklist||{photo:true,expiry:true},submittedTruck:truck,application:'pending',revision,versions,documentUntil,approvedRevision:null,online:false,published:false,
  inspected:[],replaceIndex:null,reviewHistory:[...(s.reviewHistory||[]),{revision,truck,versions,documentUntil,outcome:'Submitted'}]}
}
function decideDriver(s,revision,outcome,index){
 if(s.application!=='pending'||revision!==s.revision||!completeFiles(s.docs,s))return null
 const approve=outcome==='Approved',fix=outcome==='Correction requested'
 if(approve&&(s.checklist?.expiry!==false&&invalidDocument(s)!==-1||!driverFiles.slice(0,requiredFiles(s)).every((_,i)=>s.inspected?.includes(i))))return null
 if(fix&&(!Number.isInteger(index)||!driverFiles[index]))return null
 if(!approve&&!fix&&outcome!=='Rejected')return null
 const reason=fix?driverFiles[index]+(invalidDocument(s)===index?' needs renewal.':' needs a clearer image.'):approve?'':'Vehicle details do not match the application.'
 return {application:approve?'approved':fix?'fix':'rejected',approvedRevision:approve?revision:null,
  online:false,published:false,replaceIndex:fix?index:null,reason,
  docs:s.docs.map((attached,i)=>fix&&i===index?false:attached),
  reviewHistory:[...(s.reviewHistory||[]),{revision,truck:s.submittedTruck,versions:s.versions,documentUntil:s.documentUntil,outcome,reason}]}
}
