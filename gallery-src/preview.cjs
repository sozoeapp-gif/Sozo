// Serve the single public mockup only. No directory browsing or file-path inputs.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const file = path.resolve(__dirname, '../gallery/index.html');
const port = 5173;
const wifi = (os.networkInterfaces()['Wi-Fi'] || []).find(n => n.family === 'IPv4' &&
  /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address));
const network = (ip, mask) => ip.split('.').map((v,i)=> v & mask.split('.')[i]).join('.');
function listen(host, allowed) {
  const server = http.createServer((req,res) => {
    if (!allowed(req.socket.remoteAddress)) return res.writeHead(403).end();
    if (!['/','/index.html'].includes(req.url) || !['HEAD','GET'].includes(req.method)) return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  });
  server.on('error', err => console.error(host,err.message));
  server.listen(port,host,()=>console.log('http://' + host + ':' + port));
}
listen('127.0.0.1', ip => ip === '127.0.0.1');
if (process.argv.includes('--wifi') && wifi) {
  listen(wifi.address, ip => network(ip,wifi.netmask) === network(wifi.address,wifi.netmask));
}
