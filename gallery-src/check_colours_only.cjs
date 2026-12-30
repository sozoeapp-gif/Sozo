const fs=require('fs'),{pathToFileURL}=require('url'),assert=require('assert/strict')
process.chdir(__dirname+'/../design/review')
const source=fs.readFileSync('colour-preview.html','utf8')
const data=source.split('const {cards,css}=')[1].split('\nconst graphite=')[0]
const html=source.split('<main>')[0].replace('Sozo · Colour review','Sozo · Colours only')+`
<main><header><h1>Sozo · Colours only</h1><label><input type=checkbox id=original> Show original colours first</label></header>
<nav><select aria-label="Screen" id=pages style="margin:0"></select></nav>
<div class=choices></div></main>
<script>
const {cards,css}=${data}
const options=[
 ['Mulberry + melon','#55244B','#FFAF88','#F6EEF4','#FFE5D7'],
 ['Gallery','#111923','#FFBF24','#F3F4F6','#FFF0C3'],
 ['Cocoa + sky','#51342D','#93D5FF','#F6F1EC','#E0F3FF']]
const base=new CSSStyleSheet()
base.replaceSync(css+':host{display:block;container-type:size;font:16px "Segoe UI",system-ui,sans-serif}.app *{animation:none!important}.app :is(button,input,textarea,select){pointer-events:none}')
const select=document.querySelector('#pages'),check=document.querySelector('#original')
for(const [id,[title]] of Object.entries(cards))select.add(new Option(title,id))
const samples=options.map((opt,i)=>{
 const el=document.createElement('article')
 el.innerHTML='<h2></h2><div class=swatches style="margin-top:10px"></div><div class=window><div class=phone></div></div>'
 document.querySelector('.choices').append(el)
 const host=el.querySelector('.phone'),root=host.attachShadow({mode:'open'})
 root.adoptedStyleSheets=[base]
 function fit(){const w=Math.min(el.clientWidth-34,340);host.style.transform='scale('+w/390+')';host.parentNode.style.cssText='width:'+w+'px;height:'+w*844/390+'px'}
 new ResizeObserver(fit).observe(el);fit()
 return ()=>{
 const original=i===(check.checked?0:1)
 const [name,p,a,t,h]=original?['Original','#111923','#FFBF24','#F3F4F6','#FFF0C3']:(i===1?options[0]:opt)
 el.querySelector('h2').textContent=name
 el.querySelector('.swatches').innerHTML=[p,a,t].map(x=>'<span><i style="background:'+x+'"></i>'+x+'</span>').join('')
 root.innerHTML=cards[select.value][1]
 if(!original)root.querySelectorAll('button.action:not(.light):not(:disabled)').forEach(btn=>{if(getComputedStyle(btn).backgroundColor==='rgb(16, 17, 18)')btn.style.setProperty('background-color',p,'important')})
 if(!original)root.querySelector('.app').style.cssText+=';--ink:'+p+';--accent:'+p+';--green:'+p+';--gold:'+a+';--mist:'+t+';--mint:'+t+';--honey:'+h
 }
})
function show(){samples.forEach(fn=>fn())}
select.onchange=check.onchange=show
show()
</script></html>`
fs.writeFileSync('colours-only.html',html)
;(async()=>{
const b=await require('playwright-core').chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1230,height:1010},reducedMotion:'reduce'})
 await p.goto(pathToFileURL(process.cwd()+'/colours-only.html').href)
 await p.locator('.phone .app').first().waitFor({timeout:5000})
 await p.screenshot({path:'colours-only.png'})
 for(const id of ['C08','C01','D11','A01']){
 await p.selectOption('#pages',id)
 await p.check('#original')
 const dims=await p.evaluate(()=>[...document.querySelectorAll('.phone')].map(h=>[...h.shadowRoot.querySelectorAll('.app *')].map(n=>[n.offsetLeft,n.offsetTop,n.offsetWidth,n.offsetHeight])))
 await p.uncheck('#original')
 const first=await p.evaluate(()=>[...document.querySelector('.phone').shadowRoot.querySelectorAll('.app *')].map(n=>[n.offsetLeft,n.offsetTop,n.offsetWidth,n.offsetHeight]))
 for(const d of [...dims.slice(1),first])assert.deepEqual(d,dims[0])
 console.log(id,'geometry matched')
 }
}finally{await b.close()}
})()

