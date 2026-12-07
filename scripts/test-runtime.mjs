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
  // M101: verify real built Worker HTTP responses, not only source text.
  for(const path of ['.env','.env.production','.git/config','.dev.vars','nested/.env','%2eenv','%252eenv','%2egit%2fconfig']){
    for(const method of ['GET','HEAD']){
      const blocked=await fetch(url+path,{method,redirect:'manual'});
      if(blocked.status!==404||blocked.headers.get('cache-control')!=='no-store'||(await blocked.text())!=='')throw Error('M101 sensitive path not blocked: '+path+' '+method+' HTTP '+blocked.status);
    }
  }
  console.log('M101 sensitive configuration and repository paths: 16 HTTP checks passed');
  for(const [name,value] of [['x-frame-options','DENY'],['x-content-type-options','nosniff'],['referrer-policy','same-origin']])if(res.headers.get(name)!==value)throw Error('M104 header missing: '+name);
  if(!res.headers.get('content-security-policy')?.includes("frame-ancestors 'none'"))throw Error('M104 frame policy missing');
  console.log('M104 built Worker baseline headers passed');
  const html=await res.text();
  if(!res.ok || !html.includes('جارٍ التحميل') || html.includes('تعذر تحميل الصفحة') || html.includes("This page didn't load")){
    throw new Error('Homepage smoke test failed: HTTP '+res.status+'; expected initial Mishkat interface not present');
  }
  if(!html.includes('منصة تحفيظ القرآن الكريم')||/name="robots" content="noindex/i.test(html)||!res.headers.get('X-Robots-Tag')?.includes('index, follow'))throw Error('Public SEO smoke test failed');
  if(!html.includes('document.documentElement.dataset.mishkatPalette="p11"'))throw Error('Default palette bootstrap missing');
  const publicPaths=['about','features','faq','privacy','terms','contact'];
  for(const path of publicPaths){
    if(!html.includes('href="/'+path+'"'))throw Error('Missing crawlable link: '+path);
    const page=await fetch(url+path,{redirect:'manual'});
    const markup=await page.text();
    if(page.status!==200||page.headers.get('X-Robots-Tag')!=='index, follow'||!markup.includes('rel="canonical" href="'+url+path+'"')||!markup.includes('<h1>')||!markup.includes('lang="ar"'))throw Error('Public page failed: '+path);
    if(path==='contact'){if(!markup.includes('mailto:55555amtwi@gmail.com?subject=')||!markup.includes('لا ترسل رموز الدخول أو بيانات الطلاب الشخصية عبر البريد.'))throw Error('Stage 03 public contact and privacy warning missing');}
    const scoped=await fetch(url+path+'?complex=main');
    if(!scoped.headers.get('X-Robots-Tag')?.includes('noindex'))throw Error('Scoped public URL indexed: '+path);
    const signed=await fetch(url+path,{headers:{Cookie:'mishkat_session=test'}});
    if(!signed.headers.get('X-Robots-Tag')?.includes('noindex'))throw Error('Session URL indexed: '+path);
    const head=await fetch(url+path,{method:'HEAD'});
    if(head.status!==200||(await head.text())!=='')throw Error('Public HEAD failed: '+path);
  }
  const login=await fetch(url+'login',{redirect:'manual'});
  if(login.status!==302||login.headers.get('location')!=='/')throw Error('Login alias must preserve existing root');
  const privatePage=await fetch(url+'?complex=main');
  if(!privatePage.headers.get('X-Robots-Tag')?.includes('noindex'))throw Error('Scoped page must not be indexed');
  const robots=await (await fetch(url+'robots.txt')).text();
  if(!robots.includes('Allow: /')||/^Disallow: \/$/m.test(robots))throw Error('Robots file blocks public homepage');
  for(const path of ['sitemap.xml','sitemap.xml/']){
    const sitemapRes=await fetch(url+path,{redirect:'manual',headers:{'User-Agent':'Googlebot'}});
    const sitemap=await sitemapRes.text();
    if(sitemapRes.status!==200||!sitemapRes.headers.get('content-type')?.includes('application/xml')||!sitemap.includes('<loc>'+url+'</loc>')||!sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')||sitemapRes.headers.has('location'))throw Error('Invalid public sitemap: '+path+' HTTP '+sitemapRes.status);
    for(const page of publicPaths)if(!sitemap.includes('<loc>'+url+page+'</loc>'))throw Error('Sitemap missing '+page);
    const headRes=await fetch(url+path,{method:'HEAD',redirect:'manual'});
    if(headRes.status!==200||!headRes.headers.get('content-type')?.includes('application/xml'))throw Error('Sitemap HEAD failed');
  }
  const robotRes=await fetch(url+'robots.txt',{redirect:'manual',headers:{'User-Agent':'Googlebot'}});
  if(robotRes.status!==200||!(await robotRes.text()).includes('Sitemap: '+url+'sitemap.xml'))throw Error('Crawler robots response failed');
  console.log('Sitemap and robots served directly to crawler: HTTP 200, XML, no redirect');
  const verification=await fetch(url+'googlea386f87ff77e3972.html',{redirect:'manual'});
  if(verification.status!==200||await verification.text()!=="google-site-verification: googlea386f87ff77e3972.html")throw Error('Google verification file not served exactly at the public root');
  console.log('Google Search Console verification file served exactly: HTTP 200');
  const manifest=await fetch(url+'manifest.webmanifest',{redirect:'manual'});
  if(manifest.status!==200)throw Error('Manifest not available');
  const m=await manifest.json();if(m.display!=='standalone'||m.start_url!=='/'||m.icons.length!==2)throw Error('Invalid app manifest');
  for(const icon of m.icons){const response=await fetch(new URL(icon.src,url));const bytes=Buffer.from(await response.arrayBuffer());const size=Number(icon.sizes.split('x')[0]);if(response.status!==200||bytes.readUInt32BE(16)!==size||bytes.readUInt32BE(20)!==size)throw Error('Invalid PWA icon');}
  if(m.theme_color!=='#142828'||m.background_color!=='#142828'||m.icons.some(i=>!i.src.includes('petrol-v2')))throw Error('Old PWA identity');
  const version=await fetch(url+'app-version.json',{cache:'no-store'});if(!version.ok||!/^[a-f0-9]{20}$/.test((await version.json()).version))throw Error('Missing app release version');
  const worker=await fetch(url+'sw.js',{redirect:'manual'});if(worker.status!==200||!(await worker.text()).includes('cache:\'no-store\''))throw Error('Service worker not available');
  console.log('Install manifest, correctly sized icons and network-only service worker passed');
  console.log('Homepage SSR and public/private SEO smoke tests passed: HTTP '+res.status);
}catch(e){
  console.error(e.message);
  process.exitCode=1;
}finally{child.kill('SIGTERM');const timer=setTimeout(()=>child.kill('SIGKILL'),2000);timer.unref();}
