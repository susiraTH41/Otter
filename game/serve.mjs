// เปิดเล่นในเครื่อง: node serve.mjs แล้วเข้า http://localhost:8744
import http from 'http';import fs from 'fs';
const ok={'/':'index.html','/game.js':'game.js','/walk.js':'walk.js','/model.js':'model.js'};
http.createServer((q,r)=>{const f=ok[q.url.split('?')[0]];if(!f){r.statusCode=404;return r.end()}r.setHeader('Content-Type',f.endsWith('html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8');r.setHeader('Cache-Control','no-store');r.end(fs.readFileSync(import.meta.dirname+'/'+f))}).listen(8744,'127.0.0.1',()=>console.log('ready'));
