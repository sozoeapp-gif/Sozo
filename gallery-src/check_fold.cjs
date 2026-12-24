const fs=require('fs'),{pathToFileURL}=require('url')
process.chdir(__dirname+'/../design/review')
const {cards}=JSON.parse(fs.readFileSync('colour-preview.html','utf8').split('const {cards,css}=')[1].split('\nconst graphite=')[0])
const icons=['C01','D11','A01'].map(id=>cards[id][1].match(/<svg.*?<\/svg>/gs))
fs.writeFileSync('fold.html',fs.readFileSync('../../gallery-src/fold.template.html','utf8').replace('ICONS',()=>JSON.stringify(icons)))
;(async()=>{
const b=await require('playwright-core').chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1230,height:938}})
await p.goto(pathToFileURL(process.cwd()+'/fold.html').href)
await p.locator('#A01').waitFor()
await p.screenshot({path:'fold.png'})
await p.setViewportSize({width:390,height:844})
console.log(await p.evaluate(()=>[document.documentElement.scrollWidth,...[...document.querySelectorAll('.body')].map(x=>x.scrollWidth-x.clientWidth)]))
}finally{await b.close()}
})()
