// node serve.js : apre il gioco su http://localhost:8765
const h=require('http'),fs=require('fs'),p=require('path');
const F={'/':['index.html','text/html'],'/index.html':['index.html','text/html'],'/engine.js':['engine.js','text/javascript'],'/evento.js':['evento.js','text/javascript'],'/testi.js':['testi.js','text/javascript'],'/grafica.js':['grafica.js','text/javascript'],'/gioco.js':['gioco.js','text/javascript'],'/stile.css':['stile.css','text/css']};
h.createServer((q,r)=>{const f=F[q.url.split('?')[0]];if(!f){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f[1]+'; charset=utf-8','cache-control':'no-store'});r.end(fs.readFileSync(p.join(__dirname,f[0])))}).listen(8765,'127.0.0.1');
