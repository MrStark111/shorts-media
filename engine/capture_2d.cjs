// Capture d'un film canvas 2D : node capture_2d.cjs films/x.html sortie.mp4 t0 t1 [fps]
//                               node capture_2d.cjs films/x.html dossier/ stills t1 t2 ...
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),{spawn}=require('child_process');
(async()=>{const[page,out,a,b,...r]=process.argv.slice(2);
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const s=http.createServer((q,w)=>{try{const f=path.join(__dirname,q.url.split('?')[0]);const d=fs.readFileSync(f);w.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});w.end(d)}catch{w.writeHead(404);w.end()}}).listen(0,'127.0.0.1');
await new Promise(r=>s.on('listening',r));
const br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920}});let bad=0;p.on('pageerror',e=>{console.error(e.message);bad=1});
await p.goto(`http://127.0.0.1:${s.address().port}/${page}`);await p.waitForFunction('window.ready===true',null,{timeout:20000});
const shot=async t=>Buffer.from(await p.evaluate(t=>{renderAt(t);return document.querySelector('canvas').toDataURL('image/jpeg',.93).split(',')[1]},t),'base64');
if(a==='stills'){for(const t of[b,...r])fs.writeFileSync(path.join(out,`s_${(+t).toFixed(2).padStart(6,'0')}.jpg`),await shot(+t))}
else{const fps=+(r[0]||30),ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']});
for(let i=Math.round(a*fps);i<Math.round(b*fps);i++)if(!ff.stdin.write(await shot(i/fps)))await new Promise(r=>ff.stdin.once('drain',r));
ff.stdin.end();if(await new Promise(r=>ff.on('close',r)))bad=1}
await br.close();s.close();process.exit(bad)})();
