import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
const url='http://127.0.0.1:4192/';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4192','--strictPort'],{stdio:'inherit'});
let browser;
try{
 let ready=false;
 for(let i=0;i<60;i++){try{if((await fetch(url,{signal:AbortSignal.timeout(1500)})).ok){ready=true;break;}}catch{}await delay(500);}
 assert.ok(ready,'M18 preview unavailable');
 browser=await chromium.launch({headless:true});
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.goto(url);await page.locator('.login-journey-art').waitFor({state:'visible',timeout:25000});
  const button=page.locator('.login-header .mode.appearance-icon-only'),icon=button.locator('.theme-motion-icon');
  await page.waitForFunction(()=>document.querySelector('.mishkat')?.dataset.motionEngine==='gsap');
  assert.equal(await icon.getAttribute('data-m18-motion'),null,'No entrance animation on load');
  for(let i=0;i<2;i++){
   const before=await page.locator('html').getAttribute('data-mishkat-appearance'),next=before==='dark'?'light':'dark';
   const size=await button.boundingBox();assert.ok(size.width>=44&&size.height>=44);
   if(width<=390)await button.tap();else{await button.focus();await page.keyboard.press('Enter');}
   await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,next);
   await page.waitForFunction(()=>document.querySelector('.login-header .theme-motion-icon')?.dataset.m18Motion==='gsap');
   assert.equal(await icon.getAttribute('data-m18-direction'),next==='dark'?'sun':'moon');
   assert.equal(await icon.locator('circle').count(),next==='dark'?1:0);
   assert.equal(await icon.evaluate(e=>getComputedStyle(e).animationName),'none');
   const during=await button.boundingBox();assert.ok(Math.abs(during.width-size.width)<1&&Math.abs(during.height-size.height)<1);
   await page.waitForFunction(()=>!document.querySelector('.login-header .theme-motion-icon')?.dataset.m18Motion);
   assert.equal(await page.evaluate(()=>localStorage.getItem('mishkat-display-theme')),next);
   await page.reload();await button.waitFor({state:'visible'});await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,next);
   assert.equal(await icon.getAttribute('data-m18-motion'),null);
   assert.equal(await button.getAttribute('aria-label'),next==='dark'?'تفعيل الوضع النهاري':'تفعيل الوضع الليلي');
   console.log('M18 real login theme toggle, GSAP, stable hit target and persistence: '+width+'px '+next);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  const next=(await page.locator('html').getAttribute('data-mishkat-appearance'))==='dark'?'light':'dark';
  await button.click();await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,next);
  assert.equal(await icon.getAttribute('data-m18-motion'),null);assert.equal(await icon.evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.close();
 }
}finally{await browser?.close();server.kill();}
