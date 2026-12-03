import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
const source=readFileSync('src/routes/index.tsx','utf8');
const enter=source.slice(source.indexOf('async function enter(e:FormEvent)'),source.indexOf('async function leave('));
assert.ok(enter.includes("if(!r.ok){")&&enter.indexOf("setLoginSuccess(true)")>enter.indexOf("return;}if(remember)"));
assert.ok(enter.includes("prefers-reduced-motion: reduce")&&enter.includes("setLoginSuccess(false);if(r.complexes.length===1&&!r.isOwner)goComplex"));
const markup="<div class=\"login-m10-success\" role=\"status\" aria-live=\"polite\"><span class=\"login-m10-symbol\" aria-hidden=\"true\"><svg viewBox=\"0 0 48 48\" fill=\"none\" focusable=\"false\"><circle cx=\"24\" cy=\"24\" r=\"21\"/><path pathLength=\"1\" d=\"m14 24 7 7 14-15\"/></svg></span><strong>تم تسجيل الدخول بنجاح</strong><small>جارٍ الانتقال...</small></div>";
const url='http://127.0.0.1:4191/';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4191','--strictPort'],{stdio:'inherit'});
let browser;
try{
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(url,{signal:AbortSignal.timeout(1500)})).ok){ready=true;break;}}catch{}await delay(500);}
 assert.ok(ready,'M10 preview unavailable');browser=await chromium.launch({headless:true});
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block',reducedMotion:'no-preference'});
  await page.goto(url);await page.locator('.login-journey-art').waitFor({state:'visible',timeout:25000});
  for(const theme of ['light','dark']){
   if(await page.locator('html').getAttribute('data-mishkat-appearance')!==theme){await page.locator('.login-header .mode').click();await page.waitForFunction(t=>document.documentElement.dataset.mishkatAppearance===t,theme);}
   assert.equal(await page.locator('.login-m10-success').count(),0);
   const handler=async route=>{if(route.request().method()!=='POST')return route.continue();await route.abort();};
   await page.route('**/_serverFn/**',handler);
   try{await page.locator('#username').fill('synthetic-only');await page.locator('#code').fill('synthetic-only');await page.locator('.login-panel form>button.primary').click();await page.locator('.login-panel form>.notice[role=alert]').waitFor({state:'visible'});assert.equal(await page.locator('.login-m10-success').count(),0);}
   finally{await page.unroute('**/_serverFn/**',handler);}
   // Visual fixture only, separate from authentication; do not fake a successful server session.
   await page.evaluate(html=>document.querySelector('main.mishkat').insertAdjacentHTML('beforeend',html),markup);
   const overlay=page.locator('.login-m10-success'),check=overlay.locator('path');
   assert.equal(await overlay.getAttribute('role'),'status');assert.equal(await check.evaluate(e=>getComputedStyle(e).animationName),'mishkat-m10-check');
   assert.ok(await overlay.evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width<=innerWidth+1&&r.height<=innerHeight+1&&s.pointerEvents==='none';}));
   await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await check.evaluate(e=>getComputedStyle(e).animationName),'none');
   await overlay.evaluate(e=>e.remove());await page.emulateMedia({reducedMotion:'no-preference'});await page.reload();await page.locator('.login-journey-art').waitFor({state:'visible',timeout:25000});
   console.log('M10 failure exclusion, success visual fixture and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser?.close();server.kill();}
