// One visual index of the actual artwork used by the standalone gallery.
const library=$('#library'),assetDialog=$('#assetDialog')
const assetGroups=[
 ['Scenery',[
  ['night','Lakeside at night','Welcome and sign-in'],
  ['day','Mountain delivery','Customer home'],
  ['driver','Driver portrait','Driver setup']
 ]],
 ['Illustrations',[
  ['truck','Mini truck',van()],['pickup','Pickup',van(true)],
  ['boxes','Six cartons',art()],['documents','Document folder',art(true)],
  ['vehicle-marker','Vehicle marker',svg('36 56','<g transform="translate(18 28)">'+mapTruck+'</g>')]
 ]],
 ['Maps',[['pin','Pickup pin'],['work','Driver location'],['track','Live route'],['stale','Last known route']].map(([mode,label])=>{
  const template=document.createElement('template')
  template.innerHTML=map(mode)
  return ['map-'+mode,label,template.content.querySelector('svg.map').outerHTML]
 })],
 ['Icons',Object.keys(paths).map(name=>{
   const label=({aim:'Locate',ok:'Check',earn:'Earnings',doc:'Document',gear:'Settings',user:'Account',library:'Assets',bell:'Notifications',pin:'Location',zoom:'Expand',list:'Listings'})[name]||name[0].toUpperCase()+name.slice(1)
   return ['icon-'+name,label,icon(name)]
 }).sort((a,b)=>a[1].localeCompare(b[1]))]
]
const pictures=new Map()
function loadLibrary(){
 const indexes=assetGroups.map(([heading,items],index)=>{
  const tiles=items.map(([key,name,source])=>{
   const scene=index===0
   const visual=scene?'<img alt="" decoding="async">':source
   pictures.set(key,{name,scene})
   return '<button type="button" data-asset="'+key+'" aria-label="Preview '+name+'"><span class="sample">'+visual+'</span><span class="sampleName">'+name+(scene?small(source):'')+'</span></button>'
  }).join('')
  return div('collection collection'+index,'<h2>'+heading+' <span>'+items.length+'</span></h2>'+div('samples',tiles))
 }).join('')
 library.innerHTML='<div class="libraryTitle"><h1>Assets</h1><span>'+pictures.size+' files</span></div>'+indexes+
  div('collection','<h2>Type and interface marks</h2>'+div('marks',div('mark',logo+small('Wordmark'))+div('mark google','<b>G</b>'+small('Sign-in placeholder'))+div('mark',ribbon('Pickup','Drop-off')+small('Route endpoints'))))
 const css=getComputedStyle(root)
 for(const [id] of assetGroups[0][1]){
  const url=css.getPropertyValue('--'+id).trim().replace(/^url\(["']?|["']?\)$/g,'')
  library.querySelector('[data-asset="'+id+'"] img').src=url
 }
}
function setLibrary(on){
 if(assetDialog.open)assetDialog.close()
 document.body.classList.toggle('showLibrary',on)
 library.hidden=!on
 $('#assetsLink').setAttribute('aria-pressed',on)
 if(!on)return
 document.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed','false'))
 if(!library.childElementCount)loadLibrary()
 window.scrollTo(0,0)
}
const download=$('#assetDownload')
let fileUrl
library.addEventListener('click',e=>{
 const target=e.target.closest('[data-asset]')
 if(!target)return
 const key=target.dataset.asset,{scene,name}=pictures.get(key)
 const art=target.querySelector('.sample').firstElementChild.cloneNode(true)
 $('#assetName').textContent=name
 $('#assetArt').replaceChildren(art)
 const info=$('#assetInfo')
 if(scene){
  const report=()=>{info.textContent='WebP · '+art.naturalWidth+' × '+art.naturalHeight+' px'}
  art.onload=report
  if(art.complete)report()
  download.href=art.src
 }else{
  const {width,height}=art.viewBox.baseVal
  art.setAttribute('preserveAspectRatio','xMidYMid meet')
  info.textContent='SVG · '+width+' × '+height
  const svg=art.cloneNode(true)
  svg.setAttribute('xmlns','http://www.w3.org/2000/svg')
  svg.setAttribute('width',width)
  svg.setAttribute('height',height)
  svg.removeAttribute('aria-hidden')
  svg.removeAttribute('class')
  svg.setAttribute('color','#111923')
  fileUrl=URL.createObjectURL(new Blob([svg.outerHTML],{type:'image/svg+xml'}))
  download.href=fileUrl
 }
 download.download='sozo-'+key+(scene?'.webp':'.svg')
 download.textContent='Download '+(scene?'WebP':'SVG')
 assetDialog.showModal()
})
assetDialog.onclose=()=>{
 if(fileUrl)URL.revokeObjectURL(fileUrl)
 fileUrl=null
 download.removeAttribute('href')
 $('#assetArt').replaceChildren()
}
$('#closeAsset').innerHTML=icon('close')
$('#closeAsset').onclick=()=>assetDialog.close()
$('#assetsLink').innerHTML=icon('library')+'<span>Assets</span>'
$('#assetsLink').onclick=()=>{location.hash='assets'}
