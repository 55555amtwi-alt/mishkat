import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
const url='http://127.0.0.1:4189/';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4189','--strictPort'],{stdio:'inherit'});
let browser;
try{
 let ready=false;
 for(let i=0;i<60;i++){try{if((await fetch(url,{signal:AbortSignal.timeout(1500)})).ok){ready=true;break;}}catch{}await delay(500);}
 assert.ok(ready,'M09 preview unavailable');browser=await chromium.launch({headless:true});
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,serviceWorkers:'block',reducedMotion:'no-preference'});
  await page.goto(url);await page.locator('.login-journey-art').waitFor({state:'visible',timeout:25000});
  const form=page.locator('.login-panel form'),fields=form.locator('.login-input-shell'),notice=form.locator('.notice[role="alert"]'),submit=form.locator('button.primary');
  for(const theme of ['light','dark']){
   if(await page.locator('html').getAttribute('data-mishkat-appearance')!==theme){await page.locator('.login-header .mode').click();await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,theme);}
   await page.locator('#username').fill('synthetic-only');await page.locator('#code').fill('synthetic-only');
   const handler=async route=>{if(route.request().method()!=='POST')return route.continue();await route.abort();};
   await page.route('**/_serverFn/**',handler);
   try{
    // Fail a synthetic request locally, never send credentials to the database.
    await page.reload();await form.waitFor({state:'visible',timeout:25000});await page.locator('#username').fill('synthetic-only');await page.locator('#code').fill('synthetic-only');
    assert.equal(await notice.count(),0);assert.ok(await fields.evaluateAll(es=>es.every(e=>getComputedStyle(e).animationName==='none')));
    if(width<=390)await submit.tap();else await submit.click();
    await notice.waitFor({state:'visible'});assert.match(await notice.innerText(),/تعذر تسجيل الدخول/);
    assert.equal(await notice.evaluate(e=>getComputedStyle(e).animationName),'mishkat-m09-notice');
    assert.ok(await fields.evaluateAll(es=>es.every(e=>getComputedStyle(e).animationName==='mishkat-m09-shake'&&getComputedStyle(e).animationIterationCount==='1')));
    assert.equal(await page.locator('#code').getAttribute('type'),'password');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await notice.evaluate(e=>getComputedStyle(e).animationName),'none');assert.ok(await fields.evaluateAll(es=>es.every(e=>getComputedStyle(e).animationName==='none')));
    assert.match(await notice.innerText(),/تعذر تسجيل الدخول/);
    await page.locator('#username').fill('synthetic-retry');assert.equal(await page.locator('#username').inputValue(),'synthetic-retry');
   }finally{await page.unroute('**/_serverFn/**',handler);await page.emulateMedia({reducedMotion:'no-preference'});}
   console.log('M09 actual network failure, finite feedback, retry input, masking and reduced motion: '+width+'px '+theme);
  }
  await page.close();
 }
}finally{await browser?.close();server.kill();}
