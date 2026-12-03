import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const route=readFileSync('src/routes/index.tsx','utf8');
assert.ok(route.includes('return bindActiveIndicator(nav,indicator)')&&route.includes('aria-current='));
const js=ts.transpileModule(readFileSync('src/lib/active-indicator-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8')+'\n'+readFileSync('src/m14-active-indicator.css','utf8');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><div class="workspace"><aside><nav class="mishkat-main-nav"><span class="mishkat-nav-travel" aria-hidden="true"></span><button aria-current="page">الرئيسية</button><button>الطلاب</button><button>التقارير</button></nav></aside></div></main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,name=>{if(name==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.gsap)};throw Error(name)});const nav=document.querySelector('nav'),indicator=nav.querySelector('span');let dispose=exports.bindActiveIndicator(nav,indicator);window.selectSection=i=>{dispose();nav.querySelectorAll('button').forEach((b,j)=>{if(i===j)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});dispose=exports.bindActiveIndicator(nav,indicator)};nav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>window.selectSection(i));},js);
  const nav=page.locator('nav'),line=nav.locator('.mishkat-nav-travel');
  const aligned=()=>page.waitForFunction(()=>{const n=document.querySelector('nav'),b=n.querySelector('button[aria-current=page]'),s=n.querySelector('.mishkat-nav-travel'),r=s.getBoundingClientRect(),a=b.getBoundingClientRect();return Math.abs((r.left+r.right)/2-(a.left+a.right)/2)<2&&Math.abs(r.top-(a.bottom-5))<2&&!s.dataset.m14Motion;});
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;document.documentElement.dataset.mishkatAppearance=t;window.selectSection(0);},theme);
   await aligned();const button=nav.locator('button').nth(1);
   if(width<=390)await button.tap();else{await button.focus();await page.keyboard.press('Enter');}
   assert.equal(await button.getAttribute('aria-current'),'page');await aligned();
   assert.equal(await nav.locator('[aria-current=page]').count(),1);assert.equal(await line.count(),1);
   await page.evaluate(()=>{window.selectSection(2);window.selectSection(0);window.selectSection(2);});await aligned();
   await page.setViewportSize({width:width+20,height:900});await aligned();await page.setViewportSize({width,height:900});await aligned();
   await page.emulateMedia({reducedMotion:'reduce'});await nav.locator('button').first().click();assert.equal(await line.evaluate(e=>getComputedStyle(e).display),'none');assert.equal(await nav.locator('[aria-current=page]').count(),1);
   await page.emulateMedia({reducedMotion:'no-preference'});await aligned();
   await page.evaluate(()=>window.selectSection(-1));assert.equal(await line.evaluate(e=>e.style.opacity),'0');await page.evaluate(()=>window.selectSection(0));await aligned();
   console.log('M14 real indicator helper fixture, RTL alignment, rapid changes, resize and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
