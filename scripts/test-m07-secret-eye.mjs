import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
const url='http://127.0.0.1:4187/';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4187','--strictPort'],{stdio:'inherit'});
let browser;
try{
 let ready=false;
 for(let i=0;i<60;i++){try{if((await fetch(url,{signal:AbortSignal.timeout(1500)})).ok){ready=true;break;}}catch{}await delay(500);}
 assert.ok(ready,'M07 preview unavailable');
 browser=await chromium.launch({headless:true});
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.goto(url);await page.locator('.login-journey-art').waitFor({state:'visible',timeout:25000});
  const code=page.locator('#code'),eye=page.locator('.login-eye'),icon=eye.locator('.ui-icon');
  for(const theme of ['light','dark']){
   if(await page.locator('html').getAttribute('data-mishkat-appearance')!==theme){await page.locator('.login-header .mode').click();await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,theme);}
   await code.fill('synthetic-only');
   assert.equal(await code.getAttribute('type'),'password');assert.equal(await eye.getAttribute('aria-pressed'),'false');assert.equal(await eye.getAttribute('aria-label'),'إظهار رمز الدخول');
   assert.equal(await icon.locator('circle').count(),1);
   await page.waitForFunction(()=>{const e=document.querySelector('.login-eye'),r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=p.left-1&&r.right<=p.right+1;},null,{timeout:5000});
   const bounds=await eye.evaluate(el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();return {inside:r.left>=p.left-1&&r.right<=p.right+1,w:r.width,h:r.height};});
   assert.ok(bounds.inside&&bounds.w>=44&&bounds.h>=44,'M07 touch target');
   if(width<=390)await eye.tap();else await eye.click();
   assert.equal(await code.getAttribute('type'),'text');assert.equal(await eye.getAttribute('aria-pressed'),'true');assert.equal(await eye.getAttribute('aria-label'),'إخفاء رمز الدخول');assert.equal(await icon.locator('circle').count(),0);
   assert.equal(await icon.evaluate(e=>getComputedStyle(e).animationName),'mishkat-m07-reveal');
   await eye.focus();assert.ok(await eye.evaluate(e=>document.activeElement===e),'M07 keyboard focus');await eye.press('Space');await page.waitForFunction(()=>document.querySelector('#code')?.type==='password'&&document.querySelector('.login-eye')?.getAttribute('aria-pressed')==='false',null,{timeout:5000});
   assert.equal(await code.getAttribute('type'),'password');assert.equal(await eye.getAttribute('aria-pressed'),'false');assert.equal(await icon.locator('circle').count(),1);assert.equal(await icon.evaluate(e=>getComputedStyle(e).animationName),'mishkat-m07-conceal');assert.equal(await code.inputValue(),'synthetic-only');
   await page.emulateMedia({reducedMotion:'reduce'});await eye.press('Enter');await page.waitForFunction(()=>document.querySelector('#code')?.type==='text');assert.equal(await code.getAttribute('type'),'text');assert.equal(await icon.evaluate(e=>getComputedStyle(e).animationName),'none');
   await eye.press('Enter');await page.waitForFunction(()=>document.querySelector('#code')?.type==='password');assert.equal(await code.getAttribute('type'),'password');assert.equal(await icon.evaluate(e=>getComputedStyle(e).animationName),'none');
   await code.clear();await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M07 eye animation, immediate mask state, label, keyboard/touch and reduced motion: '+width+'px '+theme);
  }
  await page.close();
 }
}finally{await browser?.close();server.kill();}
