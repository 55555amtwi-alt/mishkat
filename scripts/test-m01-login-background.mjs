import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
// All built client and server JS/CSS must be free of the retired launcher and external call.
const walk=dir=>existsSync(dir)?readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):e.isFile()?[join(dir,e.name)]:[]):[];
const assets=walk('dist').filter(p=>/\.(?:js|mjs|cjs|css)$/.test(p));
assert.ok(assets.length>0,'Built assets missing');
for(const path of assets){const code=readFileSync(path,'utf8');for(const token of ['mishkat-assistant','assistant-fab','assistant-dialog','api.openai.com/v1/responses','اسأل مشكاة','فتح مساعد مشكاة'])assert.ok(!code.includes(token),'Retired assistant in '+path+': '+token);}
console.log('Stage 02 built client/server assets contain no retired assistant launcher or external AI endpoint');
const url='http://127.0.0.1:4182/';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4182','--strictPort'],{stdio:'inherit'});
let browser;
try{
 let ready=false;
 for(let i=0;i<60;i++){try{if((await fetch(url,{signal:AbortSignal.timeout(1500)})).ok){ready=true;break;}}catch{}await delay(500);}
 assert.ok(ready,'M01 preview server unavailable');
 browser=await chromium.launch({headless:true});
 for(const width of [1440,1024,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
  await page.goto(url);await page.locator('.login-journey-art').waitFor({state:'visible',timeout:25000});
  for(const theme of ['light','dark']){
   if(await page.locator('html').getAttribute('data-mishkat-appearance')!==theme){await page.locator('.login-header .mode').click();await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,theme);}
   const info=await page.evaluate(()=>{const layer=document.querySelector('.login-m01-backdrop'),shell=layer.parentElement;const style=getComputedStyle(layer);const motifs=[...layer.querySelectorAll('svg')].map(el=>{const s=getComputedStyle(el);return {animation:s.animationName,count:s.animationIterationCount,width:el.getBoundingClientRect().width,focus:el.getAttribute('focusable'),color:s.color};});return {aria:layer.getAttribute('aria-hidden'),pointer:style.pointerEvents,overflow:style.overflow,isolated:getComputedStyle(shell).isolation,scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,motifs};});
   assert.equal(info.aria,'true');assert.equal(info.pointer,'none');assert.equal(info.overflow,'hidden');assert.equal(info.isolated,'isolate');assert.ok(info.scroll<=info.viewport+1,'Horizontal overflow');
   assert.equal(info.motifs.length,2);for(const m of info.motifs){assert.equal(m.animation,'mishkat-m01-rosette');assert.equal(m.count,'1');assert.equal(m.focus,'false');assert.ok(m.width>0);}
   await page.locator('#username').click();await page.locator('#username').fill('synthetic-test');assert.equal(await page.locator('#username').inputValue(),'synthetic-test');await page.locator('#username').clear();
   await page.emulateMedia({reducedMotion:'reduce'});assert.ok(await page.locator('.login-m01-rosette').evaluateAll(els=>els.every(el=>getComputedStyle(el).animationName==='none')));await page.emulateMedia({reducedMotion:'no-preference'});
   assert.equal(await page.locator('.mishkat-assistant,.assistant-fab,.assistant-dialog').count(),0);
   assert.equal(await page.locator('#username').count(),1);
   assert.equal(await page.locator('.support-link').count(),1);assert.equal(await page.locator('.policy-footer .footer-contact-links .support-link').count(),1);assert.equal(await page.locator('.policy-footer .footer-contact-links .footer-whatsapp').count(),1);assert.equal(await page.locator('.policy-footer .footer-whatsapp').getAttribute('href'),'https://wa.me/966500980496');assert.equal(await page.locator('.login-panel .support-link').count(),0);
   console.log('Stage 03 built guest app: single footer contact group, no login-card duplicate '+width+'px '+theme);
   console.log('Stage 02 built public app: assistant absent, login preserved: '+width+'px '+theme);
   console.log('M01 decorative background, login interaction and reduced motion: '+width+'px '+theme);
   // M02: original logo, non-interactive ornament and finite, reduced-motion-safe reveal.
   const logo=await page.evaluate(()=>{const b=document.querySelector('.login-m02-brand'),img=b.querySelector('img'),frame=b.querySelector('.login-m02-frame'),trace=frame.querySelector('.login-m02-trace'),spark=frame.querySelector('.login-m02-spark'),mode=document.querySelector('.login-header .mode');const a=b.getBoundingClientRect(),m=mode.getBoundingClientRect();return {src:img.getAttribute('src'),frameHidden:frame.getAttribute('aria-hidden'),frameFocus:frame.getAttribute('focusable'),pointer:getComputedStyle(frame).pointerEvents,logoAnimation:getComputedStyle(img).animationName,traceAnimation:getComputedStyle(trace).animationName,sparkAnimation:getComputedStyle(spark).animationName,finite:[img,trace,spark].every(el=>getComputedStyle(el).animationIterationCount==='1'),noOverlap:a.right<=m.left+1||m.right<=a.left+1,viewport:a.left>=0&&a.right<=innerWidth+1};});
   assert.equal(logo.src,'/assets/mishkat-mark.png');assert.equal(logo.frameHidden,'true');assert.equal(logo.frameFocus,'false');assert.equal(logo.pointer,'none');
   assert.equal(logo.logoAnimation,'mishkat-m02-logo');assert.equal(logo.traceAnimation,'mishkat-m02-trace');assert.equal(logo.sparkAnimation,'mishkat-m02-spark');assert.ok(logo.finite&&logo.noOverlap&&logo.viewport,'M02 header layout or animation');
   await page.emulateMedia({reducedMotion:'reduce'});assert.ok(await page.locator('.login-m02-brand>img,.login-m02-trace,.login-m02-spark').evaluateAll(els=>els.every(el=>getComputedStyle(el).animationName==='none')));await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M02 original logo, traced frame, sparkle, layout and reduced motion: '+width+'px '+theme);
   // M03: animate the existing photograph, not its caption or container geometry.
   const camera=await page.evaluate(()=>{const art=document.querySelector('.login-journey-art'),img=art.querySelector('img'),caption=art.querySelector('figcaption');const i=getComputedStyle(img),l=getComputedStyle(art,'::before'),c=getComputedStyle(caption),r=art.getBoundingClientRect();return {src:img.getAttribute('src'),animation:i.animationName,iterations:i.animationIterationCount,origin:i.transformOrigin,fit:i.objectFit,position:i.objectPosition,light:l.animationName,lightCount:l.animationIterationCount,lightPointer:l.pointerEvents,lightZ:Number(l.zIndex),captionZ:Number(c.zIndex),captionAnimation:c.animationName,aspect:r.width/r.height,clip:getComputedStyle(art).overflow};});
   assert.equal(camera.src,'/assets/mishkat-login-original.webp');assert.equal(camera.animation,'mishkat-m03-camera');assert.equal(camera.iterations,'1');assert.equal(camera.light,'mishkat-m03-light');assert.equal(camera.lightCount,'1');assert.equal(camera.lightPointer,'none');assert.ok(camera.captionZ>camera.lightZ);assert.equal(camera.captionAnimation,'none');assert.equal(camera.fit,'cover');assert.equal(camera.position,'50% 69%');assert.ok(Math.abs(camera.aspect-2.15)<.08);assert.equal(camera.clip,'hidden');
   await page.emulateMedia({reducedMotion:'reduce'});const still=await page.evaluate(()=>{const a=document.querySelector('.login-journey-art'),i=getComputedStyle(a.querySelector('img')),l=getComputedStyle(a,'::before');return [i.animationName,i.transform,l.animationName,l.opacity]});assert.deepEqual(still,['none','none','none','0']);await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M03 original photo, camera/light motion, caption layering, responsive crop and reduced motion: '+width+'px '+theme);


  }
  await page.close();
 }
}finally{await browser?.close();server.kill();}
