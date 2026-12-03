import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const source=readFileSync('src/lib/ui-motion.ts','utf8');
const component=readFileSync('src/components/SectionDrawer.tsx','utf8');
assert.ok(component.includes('el.showModal()')&&component.includes('animateDrawerRows(el)')&&component.includes('rowsMotion.current?.()')&&component.includes('onCancel='));
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><button id="trigger">الأقسام</button><dialog class="staff-section-drawer"><div class="staff-drawer-header"><div class="staff-drawer-brand">أقسام الإدارة</div><button id="close" class="staff-drawer-close">إغلاق</button></div><div class="staff-drawer-scroll"><div class="staff-tabs">'+Array.from({length:5},(_,i)=>'<button class="staff-tab">قسم '+(i+1)+'</button>').join('')+'</div></div><footer class="staff-drawer-footer">رحلتك مع القرآن تبدأ بآية</footer></dialog></main>');
  await page.addStyleTag({content:css});
  await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(async code=>{const exports={};new Function('exports','require',code)(exports,name=>{if(name==='gsap')return {gsap:window.gsap};throw Error('Unexpected test dependency '+name)});window.motionTest=exports;await exports.preloadGSAP();const d=document.querySelector('dialog'),trigger=document.querySelector('#trigger');let stop;const close=()=>{stop?.();stop=undefined;d.close()};trigger.onclick=()=>{d.showModal();stop=exports.animateDrawerRows(d)};document.querySelector('#close').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close()});},js);
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;document.documentElement.dataset.mishkatAppearance=t;},theme);
   await page.locator('#trigger').click();
   const d=page.locator('dialog');
   assert.equal(await d.getAttribute('data-gsap-rows'),'true');assert.ok(await d.evaluate(e=>e.matches(':modal')));
   assert.ok(await d.locator('.staff-drawer-brand,.staff-tab,.staff-drawer-footer').evaluateAll(els=>els.every(e=>getComputedStyle(e).animationName==='none')));
   await page.waitForFunction(()=>{const d=document.querySelector('dialog');return d.getBoundingClientRect().right<=innerWidth+1&&[...d.querySelectorAll('.staff-drawer-brand,.staff-tab,.staff-drawer-footer')].every(e=>Number(getComputedStyle(e).opacity)>.99);});
   assert.ok(await d.evaluate(el=>{const r=el.getBoundingClientRect(),bs=[...el.querySelectorAll('.staff-tab')];return r.left>=-1&&r.right<=innerWidth+1&&r.height<=innerHeight+1&&bs.every((b,i)=>b.getBoundingClientRect().height>=44&&(i===0||b.getBoundingClientRect().top>=bs[i-1].getBoundingClientRect().bottom-1));}));
   await page.keyboard.press('Escape');assert.equal(await d.evaluate(e=>e.open),false);assert.equal(await d.getAttribute('data-gsap-rows'),null);
   await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#trigger').click();assert.equal(await d.getAttribute('data-gsap-rows'),null);
   assert.ok(await d.locator('.staff-drawer-brand,.staff-tab,.staff-drawer-footer').evaluateAll(els=>els.every(e=>getComputedStyle(e).animationName==='none'&&getComputedStyle(e).transform==='none')));
   await page.locator('#close').click();assert.equal(await d.evaluate(e=>e.open),false);
   await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M11 real motion helper in isolated native-dialog fixture, RTL layout and cleanup: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
