import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
const port=4179;
const url='http://127.0.0.1:'+port+'/';
const child=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:['ignore','pipe','pipe']});
let logs='';
for(const stream of [child.stdout,child.stderr])stream.on('data',chunk=>{logs=(logs+chunk).slice(-20000);process.stdout.write(chunk)});
let exited=false;
child.on('exit',()=>{exited=true});
try {
  let res;
  for(let i=0;i<40;i++){
    if(exited)throw new Error('Preview exited before HTTP test');
    try{res=await fetch(url,{signal:AbortSignal.timeout(3000)});break;}catch{await delay(500)}
  }
  if(!res)throw new Error('Local Workers preview did not respond');
  const html=await res.text();
  if(!res.ok || !html.includes('جارٍ التحميل') || html.includes('تعذر تحميل الصفحة') || html.includes("This page didn't load")){
    throw new Error('Homepage smoke test failed: HTTP '+res.status+'; expected initial Mishkat interface not present');
  }
  if(!html.includes('منصة تحفيظ القرآن الكريم')||/name="robots" content="noindex/i.test(html)||!res.headers.get('X-Robots-Tag')?.includes('index, follow'))throw Error('Public SEO smoke test failed');
  const privatePage=await fetch(url+'?complex=main');
  if(!privatePage.headers.get('X-Robots-Tag')?.includes('noindex'))throw Error('Scoped page must not be indexed');
  const robots=await (await fetch(url+'robots.txt')).text();
  if(!robots.includes('Allow: /')||/^Disallow: \/$/m.test(robots))throw Error('Robots file blocks public homepage');
  const sitemap=await (await fetch(url+'sitemap.xml')).text();
  if(!sitemap.includes('<loc>'+url+'</loc>'))throw Error('Missing public sitemap URL');
  const verification=await fetch(url+'googlea386f87ff77e3972.html',{redirect:'manual'});
  if(verification.status!==200||await verification.text()!=="google-site-verification: googlea386f87ff77e3972.html")throw Error('Google verification file not served exactly at the public root');
  console.log('Google Search Console verification file served exactly: HTTP 200');
  console.log('Homepage SSR and public/private SEO smoke tests passed: HTTP '+res.status);
}catch(e){
  console.error(e.message);
  process.exitCode=1;
}finally{child.kill('SIGTERM');const timer=setTimeout(()=>child.kill('SIGKILL'),2000);timer.unref();}
