import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
const url='http://127.0.0.1:4184/';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4184','--strictPort'],{stdio:'inherit'});
let browser;
try{
 let ready=false;
 for(let i=0;i<60;i++){try{if((await fetch(url,{signal:AbortSignal.timeout(1500)})).ok){ready=true;break;}}catch{}await delay(500);}
 assert.ok(ready,'M04 preview server unavailable');
 browser=await chromium.launch({headless:true});
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
  await page.goto(url);await page.locator('.login-journey-art').waitFor({state:'visible',timeout:25000});
  for(const theme of ['light','dark']){
   if(await page.locator('html').getAttribute('data-mishkat-appearance')!==theme){await page.locator('.login-header .mode').click();await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,theme);}
   const result=await page.evaluate(()=>{const a=document.querySelector('.login-journey-art'),c=a.querySelector('figcaption'),r=a.getBoundingClientRect();return {lines:[c.querySelector('strong').textContent,c.lastElementChild.textContent],rtl:getComputedStyle(c).direction,words:[...c.querySelectorAll('.journey-word')].map(el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect();return {text:el.textContent,animation:s.animationName,delay:parseFloat(s.animationDelay),count:s.animationIterationCount,within:b.left>=r.left-1&&b.right<=r.right+1}}),noOverflow:document.documentElement.scrollWidth<=innerWidth+1};});
   assert.deepEqual(result.lines,['رحلتك مع القرآن','تبدأ بآية']);assert.equal(result.rtl,'rtl');assert.deepEqual(result.words.map(w=>w.text),['رحلتك','مع','القرآن','تبدأ','بآية']);
   assert.ok(result.noOverflow&&result.words.every((w,i)=>w.animation==='mishkat-m04-word'&&w.count==='1'&&w.within&&(i===0||w.delay>result.words[i-1].delay)));
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.ok(await page.locator('.journey-word').evaluateAll(els=>els.every(e=>{const s=getComputedStyle(e);return s.animationName==='none'&&s.opacity==='1'&&s.transform==='none'})));
   await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M04: intact Arabic words, stagger, RTL, bounds and reduced motion at '+width+'px '+theme);
  }
  await page.close();
 }
}finally{await browser?.close();server.kill();}
