import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const source=readFileSync('src/lib/account-menu-motion.ts','utf8');
assert.ok(source.includes("ease:'back.out(1.15)'")&&source.includes('context?.revert()'));
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8')+'\n'+readFileSync('src/m16-account-menu.css','utf8');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><header class="signed-in-header"><div class="brand">مشكاة</div><div class="account header-actions"><div class="account-menu"><button class="plain account-menu-trigger" aria-expanded="false">•••</button></div></div></header></main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,name=>{if(name==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(name)});const host=document.querySelector('.account-menu'),trigger=host.querySelector('button');let stop;const close=()=>{stop?.();stop=undefined;host.querySelector('[data-m16-menu]')?.remove();trigger.setAttribute('aria-expanded','false');};trigger.onclick=()=>{if(host.querySelector('[data-m16-menu]')){close();return;}const p=document.createElement('div');p.className='account-menu-panel';p.dataset.m16Menu='';p.innerHTML='<button>إعدادات الحساب</button><button>تسجيل الخروج</button>';host.append(p);trigger.setAttribute('aria-expanded','true');stop=exports.animateAccountMenu(p);};document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();trigger.focus();}});},js);
  const trigger=page.locator('.account-menu-trigger'),panel=page.locator('[data-m16-menu]');
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;document.documentElement.dataset.mishkatAppearance=t;window.fallback=false;},theme);
   if(width<=390)await trigger.tap();else{await trigger.focus();await page.keyboard.press('Enter');}
   await page.waitForFunction(()=>document.querySelector('[data-m16-menu]')?.dataset.m16Motion==='gsap');
   const sample=await panel.evaluate(p=>{const tw=window.gsap.getTweensOf(p).find(t=>t.vars.scaleY===1);if(!tw)return null;const old=tw.progress();tw.progress(.7);const n=Number(window.gsap.getProperty(p,'scaleY'));tw.progress(old);return n;});
   assert.ok(sample>1&&sample<1.035,'M17 spring must overshoot slightly and stay bounded: '+sample);
   assert.equal(await panel.evaluate(e=>getComputedStyle(e).animationName),'none');
   await page.waitForFunction(()=>document.querySelector('[data-m16-menu]')?.dataset.m16Motion==='settled');
   assert.ok(await panel.evaluate(p=>{const r=p.getBoundingClientRect();return getComputedStyle(p).transform==='none'&&r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;}));
   await page.keyboard.press('Escape');assert.equal(await panel.count(),0);assert.equal(await trigger.getAttribute('aria-expanded'),'false');
   await trigger.click();await page.keyboard.press('Escape');assert.equal(await panel.count(),0);
   await page.evaluate(()=>window.fallback=true);await trigger.click();
   const fallback=await panel.evaluate(p=>{const a=p.getAnimations().find(a=>a.animationName==='mishkat-m16-expand');if(!a)return null;const k=a.effect.getKeyframes();return {name:a.animationName,spring:k.some(f=>String(f.transform).includes('1.015'))};});
   assert.equal(fallback?.name,'mishkat-m16-expand');assert.equal(fallback?.spring,true);
   await page.keyboard.press('Escape');await page.emulateMedia({reducedMotion:'reduce'});await trigger.click();assert.equal(await panel.evaluate(p=>getComputedStyle(p).animationName),'none');assert.equal(await panel.getAttribute('data-m16-motion'),null);await page.keyboard.press('Escape');
   await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M17 actual GSAP bounded spring, CSS fallback, immediate close and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
