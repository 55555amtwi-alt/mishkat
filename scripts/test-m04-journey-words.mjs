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
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,serviceWorkers:'block',reducedMotion:'no-preference'});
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
   // M05: actual focus only, native typing, stable field size and pointer-transparent decoration.
   const username=page.locator('#username'),password=page.locator('#code');
   await password.focus();
   const before=await username.evaluate(e=>{const s=e.parentElement,r=s.getBoundingClientRect();return {w:r.width,h:r.height,animation:getComputedStyle(s,'::after').animationName};});
   assert.equal(before.animation,'none');
   await page.keyboard.press('Shift+Tab');assert.ok(await username.evaluate(e=>document.activeElement===e));
   const focused=await username.evaluate(e=>{const s=e.parentElement,r=s.getBoundingClientRect(),a=getComputedStyle(s),b=getComputedStyle(s,'::before'),c=getComputedStyle(s,'::after');return {w:r.width,h:r.height,outline:a.outlineStyle,outlineWidth:a.outlineWidth,border:a.borderTopColor,accent:a.getPropertyValue('--accent').trim(),halo:b.animationName,trace:c.animationName,finite:b.animationIterationCount==='1'&&c.animationIterationCount==='1',transparent:b.pointerEvents==='none'&&c.pointerEvents==='none'};});
   assert.ok(Math.abs(focused.w-before.w)<1&&Math.abs(focused.h-before.h)<1);
   assert.equal(focused.outline,'solid');assert.equal(focused.outlineWidth,'2px');assert.equal(focused.halo,'mishkat-m05-halo');assert.equal(focused.trace,'mishkat-m05-trace');assert.ok(focused.finite&&focused.transparent);
   await username.fill('synthetic-test');assert.equal(await username.inputValue(),'synthetic-test');await username.clear();
   await password.focus();assert.equal(await username.evaluate(e=>getComputedStyle(e.parentElement,'::after').animationName),'none');assert.equal(await password.evaluate(e=>getComputedStyle(e.parentElement,'::after').animationName),'none');
   if(width<=390)await username.tap();else await username.click();assert.ok(await username.evaluate(e=>document.activeElement===e));
   await page.emulateMedia({reducedMotion:'reduce'});const reduced=await username.evaluate(e=>{const s=e.parentElement;return [getComputedStyle(s,'::before').animationName,getComputedStyle(s,'::after').animationName,getComputedStyle(s).outlineStyle]});assert.deepEqual(reduced,['none','none','solid']);await password.focus();await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M05 username focus, keyboard/touch, stable geometry and reduced motion: '+width+'px '+theme);
   // M06: lock and focus ornament are decorative; password masking and eye stay native.
   await username.focus();
   const lock=page.locator('.login-password-shell .login-input-icon .ui-icon'),eye=page.locator('.login-password-shell .login-eye');
   const idle=await password.evaluate(e=>{const s=e.parentElement,r=s.getBoundingClientRect();return {w:r.width,h:r.height,halo:getComputedStyle(s,'::before').animationName};});
   assert.equal(idle.halo,'none');assert.equal(await lock.evaluate(e=>getComputedStyle(e).animationName),'none');
   await page.keyboard.press('Tab');assert.ok(await password.evaluate(e=>document.activeElement===e));
   const codeFocus=await password.evaluate(e=>{const s=e.parentElement,r=s.getBoundingClientRect(),style=getComputedStyle(s),halo=getComputedStyle(s,'::before'),icon=getComputedStyle(s.querySelector('.login-input-icon .ui-icon'));return {w:r.width,h:r.height,outline:style.outlineStyle,halo:halo.animationName,icon:icon.animationName,finite:halo.animationIterationCount==='1'&&icon.animationIterationCount==='1',pointer:halo.pointerEvents,masked:e.type==='password'};});
   assert.ok(Math.abs(codeFocus.w-idle.w)<1&&Math.abs(codeFocus.h-idle.h)<1);
   assert.equal(codeFocus.outline,'solid');assert.equal(codeFocus.halo,'mishkat-m06-halo');assert.equal(codeFocus.icon,'mishkat-m06-lock');assert.ok(codeFocus.finite&&codeFocus.masked);assert.equal(codeFocus.pointer,'none');
   await password.fill('synthetic-code');assert.equal(await password.inputValue(),'synthetic-code');assert.equal(await password.getAttribute('type'),'password');
   await eye.click();assert.equal(await password.getAttribute('type'),'text');assert.equal(await eye.getAttribute('aria-pressed'),'true');
   await eye.click();assert.equal(await password.getAttribute('type'),'password');assert.equal(await eye.getAttribute('aria-pressed'),'false');await password.clear();
   await username.focus();assert.equal(await lock.evaluate(e=>getComputedStyle(e).animationName),'none');
   if(width<=390)await password.tap();else await password.click();assert.ok(await password.evaluate(e=>document.activeElement===e));
   await page.emulateMedia({reducedMotion:'reduce'});const codeStill=await password.evaluate(e=>{const s=e.parentElement,i=s.querySelector('.login-input-icon .ui-icon');return [getComputedStyle(s,'::before').animationName,getComputedStyle(i).animationName,getComputedStyle(s).outlineStyle,e.type];});assert.deepEqual(codeStill,['none','none','solid','password']);
   await username.focus();await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M06 lock and password focus, masking, eye toggle, touch/keyboard and reduced motion: '+width+'px '+theme);
   // M08: intercept all local server-function POSTs; no real credentials or login attempt.
   const submit=page.locator('.login-panel form>button.primary');
   await username.fill('synthetic-only');await password.fill('synthetic-only');
   assert.equal(await submit.getAttribute('aria-busy'),'false');
   let requests=0,release;
   const gate=new Promise(resolve=>{release=resolve});
   const handler=async route=>{if(route.request().method()!=='POST')return route.continue();requests++;await gate;await route.abort();};
   await page.route('**/_serverFn/**',handler);
   try{
    const layout=await submit.evaluate(e=>({w:e.offsetWidth,h:e.offsetHeight,pointer:getComputedStyle(e,'::after').pointerEvents,overflow:getComputedStyle(e).overflow}));
    assert.ok(layout.w>0&&layout.h>=44);assert.equal(layout.pointer,'none');assert.equal(layout.overflow,'hidden');
    if(width<=390)await submit.tap();else{await submit.focus();await page.keyboard.press('Enter');}
    await page.waitForFunction(()=>{const e=document.querySelector('.login-panel form>button.primary');return e.disabled&&e.getAttribute('aria-busy')==='true';});
    assert.match(await submit.innerText(),/جارٍ الدخول/);
    assert.equal(await submit.evaluate(e=>getComputedStyle(e,'::after').animationName),'mishkat-m08-ripple');
    await submit.evaluate(e=>{e.click();e.form.requestSubmit();});
    await delay(150);assert.equal(requests,1,'Duplicate login request');
    await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await submit.evaluate(e=>getComputedStyle(e,'::after').animationName),'none');
   }finally{release();}
   await page.waitForFunction(()=>{const e=document.querySelector('.login-panel form>button.primary');return e&&!e.disabled&&e.getAttribute('aria-busy')==='false';});
   await page.unroute('**/_serverFn/**',handler);await page.emulateMedia({reducedMotion:'no-preference'});
   await username.clear();await password.clear();
   console.log('M08 submit ripple, actual busy state, single intercepted request, keyboard/touch and reduced motion: '+width+'px '+theme);



  }
  await page.close();
 }
}finally{await browser?.close();server.kill();}
