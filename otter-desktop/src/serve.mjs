// เซิร์ฟเวอร์ในเครื่องสำหรับเรนเดอร์เฟรม: node serve.mjs
import http from 'http';import fs from 'fs';import path from 'path';
const here=import.meta.dirname,files={'/':[here+'/render.html','text/html; charset=utf-8'],'/model.js':[path.join(here,'../../otter/model.js'),'text/javascript']};
http.createServer((q,r)=>{const u=q.url.split('?')[0];
 if(q.method=='POST'&&q.headers.origin=='http://localhost:8743'&&/^\/save\/[\w.]+$/.test(u)){const b=[];q.on('data',d=>b.push(d));q.on('end',()=>{fs.writeFileSync(here+'/frames/'+u.slice(6),Buffer.concat(b));r.end('ok')});return}
 const f=files[u];if(!f){r.statusCode=404;return r.end()}r.setHeader('Content-Type',f[1]);r.end(fs.readFileSync(f[0]))}).listen(8743,'127.0.0.1',()=>console.log('ready'));
