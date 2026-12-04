import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const route=readFileSync('src/routes/index.tsx','utf8');
for(const token of ['animateAccountMenu(panel)','data-m16-menu','aria-expanded={menuOpen}','header-account-options',"e.key==='Escape'","menuButton.current?.focus()"])assert.ok(route.includes(token),token);
const js=ts.transpileModule(readFileSync('src/lib/account-menu-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8')+'\n'+readFileSync('src/m16-account-menu.css','utf8');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><header class="signed-in-header"><div class="brand">مشكاة</div><div class="account header-actions"><div class="account-menu"><button class="plain account-menu-trigger" aria-expanded="false" aria-controls="header-account-options" aria-label="قائمة الحساب"><svg class="ui-icon" width="23" height="23" viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button></div></div></header><button id="outside">خارج القائمة</button></main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,name=>{if(name==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(name)});const t=document.querySelector('.account-menu-trigger'),host=t.parentElement;let stop;window.action=0;const close=()=>{stop?.();host.querySelector('.account-menu-panel')?.remove();t.setAttribute('aria-expanded','false')};t.onclick=()=>{if(host.querySelector('.account-menu-panel')){close();return;}const p=document.createElement('div');p.className='account-menu-panel';p.dataset.m16Menu='';p.id='header-account-options';p.setAttribute('role','group');p.innerHTML='<button>إعدادات الحساب</button><button>مركز الاسترجاع</button><button class="account-menu-logout">تسجيل الخروج</button>';host.append(p);p.querySelector('button').onclick=()=>{window.action++;close()};t.setAttribute('aria-expanded','true');stop=exports.animateAccountMenu(p)};document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();t.focus()}});document.addEventListener('pointerdown',e=>{if(!host.contains(e.target))close()});},js);
  const trigger=page.locator('.account-menu-trigger'),panel=page.locator('.account-menu-panel');
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;document.documentElement.dataset.mishkatAppearance=t;window.fallback=false;},theme);
   if(width<=390)await trigger.tap();else{await trigger.focus();await page.keyboard.press('Enter');}
   assert.equal(await trigger.getAttribute('aria-expanded'),'true');await page.waitForFunction(()=>document.querySelector('.account-menu-panel')?.dataset.m16Motion==='gsap');
   assert.equal(await panel.evaluate(e=>getComputedStyle(e).animationName),'none');
   await page.waitForFunction(()=>document.querySelector('.account-menu-panel')?.dataset.m16Motion==='settled');
   const fit=await panel.evaluate(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,bottom:r.bottom,width:innerWidth,height:innerHeight,targets:[...e.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)};});assert.ok(fit.left>=-1&&fit.right<=fit.width+1&&fit.bottom<=fit.height+1&&fit.targets.every(h=>h>=44),'M16 viewport/targets: '+JSON.stringify(fit));
   await page.keyboard.press('Escape');assert.equal(await panel.count(),0);assert.equal(await trigger.getAttribute('aria-expanded'),'false');assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);
   await trigger.click();await page.locator('#outside').click();assert.equal(await panel.count(),0);
   await trigger.click();await panel.locator('button').first().click();assert.equal(await panel.count(),0);
   await page.evaluate(()=>window.fallback=true);await trigger.click();assert.equal(await panel.evaluate(e=>getComputedStyle(e).animationName),'mishkat-m16-expand');
   await page.keyboard.press('Escape');await page.emulateMedia({reducedMotion:'reduce'});await trigger.click();assert.equal(await panel.evaluate(e=>getComputedStyle(e).animationName),'none');assert.equal(await panel.getAttribute('data-m16-motion'),null);await page.keyboard.press('Escape');
   await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M16 account-menu helper fixture, RTL bounds, GSAP/CSS, native actions and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
