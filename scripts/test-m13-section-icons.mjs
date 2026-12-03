import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const route=readFileSync('src/routes/index.tsx','utf8');
assert.ok(route.includes('!animateSectionIcon(control))pressControl(control)'));
const js=ts.transpileModule(readFileSync('src/lib/section-icon-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8')+'\n'+readFileSync('src/m13-section-icons.css','utf8');
const browser=await chromium.launch({headless:true});
const svg='<svg class="ui-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 12h18M12 3v18"/></svg>';
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><nav class="mishkat-main-nav"><button id="section" style="min-height:44px">'+svg+'<span>الأقسام</span></button><button id="disabled" disabled>'+svg+'مغلق</button></nav><button id="other">عادي</button><dialog class="staff-section-drawer"><button class="staff-tab" style="min-height:44px">'+svg+'إدارة الطلاب</button></dialog></main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,name=>{if(name==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.gsap)};throw Error(name)});window.iconTest=exports.animateSectionIcon;window.count=0;document.querySelector('#section').onclick=()=>window.count++;document.querySelector('main').addEventListener('click',e=>{const b=e.target.closest('button');if(b)exports.animateSectionIcon(b)},true);},js);
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;document.documentElement.dataset.mishkatAppearance=t;},theme);
   const b=page.locator('#section'),i=b.locator('svg'),before=await b.boundingBox(),count=await page.evaluate(()=>window.count);
   if(width<=390)await b.tap();else{await b.focus();await page.keyboard.press('Enter');}
   assert.equal(await page.evaluate(()=>window.count),count+1,'Navigation must not wait for motion');
   await page.waitForFunction(()=>document.querySelector('#section svg').dataset.m13Motion==='gsap');
   assert.equal(await i.evaluate(e=>getComputedStyle(e).animationName),'none');
   const during=await b.boundingBox();assert.ok(Math.abs(during.width-before.width)<1&&Math.abs(during.height-before.height)<1);
   await page.waitForFunction(()=>!document.querySelector('#section svg').dataset.m13Motion);
   assert.equal(await page.evaluate(()=>window.iconTest(document.querySelector('#other'))),false);
   assert.equal(await page.evaluate(()=>window.iconTest(document.querySelector('#disabled'))),true);
   assert.equal(await page.locator('#disabled svg').getAttribute('data-m13-motion'),null);
   await page.evaluate(()=>document.querySelector('dialog').showModal());
   const row=page.locator('dialog .staff-tab');await row.click();await page.waitForFunction(()=>document.querySelector('dialog svg').dataset.m13Motion==='gsap');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('dialog svg').dataset.m13Motion);
   assert.equal(await row.locator('svg').evaluate(e=>getComputedStyle(e).animationName),'none');
   await page.evaluate(()=>document.querySelector('dialog').close());
   await b.click();assert.equal(await i.getAttribute('data-m13-motion'),null);assert.equal(await i.evaluate(e=>getComputedStyle(e).animationName),'none');
   await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M13 section icon GSAP fixture, immediate action, stable targets, disabled and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
