// Local-only viewer for the real built prototype. No user input or booking data is logged.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const html=path.join(__dirname,'../gallery/index.html'),watch=path.join(__dirname,'watch.html')
const stamp=()=>[html,watch].map(p=>fs.statSync(p).mtimeMs).join('-')
let progress='Waiting for preview'
http.createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.headers.host!=='127.0.0.1:5194')return res.writeHead(403).end()
 if(req.url==='/version')return res.end(stamp())
 if(req.url==='/progress')return res.end(progress)
 if(req.method==='POST'&&req.headers.origin==='http://127.0.0.1:5194'&&/^\/check\/(pass|fail|step)\/[A-Z]\d\d\/\d+$/.test(req.url)){
  progress=req.url.slice(7);console.log(progress);return res.end('OK')
 }
 if(req.url!=='/'&&!/^\/index\.html(?:\?run=\d+)?$/.test(req.url))return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
 fs.createReadStream(req.url==='/'?watch:html).pipe(res)
}).listen(5194,'127.0.0.1',()=>console.log('http://127.0.0.1:5194/'))
