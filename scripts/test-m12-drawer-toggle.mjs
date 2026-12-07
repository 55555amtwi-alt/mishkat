import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const component=readFileSync('src/components/SectionDrawer.tsx','utf8');
for(const token of ['aria-expanded={open}','aria-label="إغلاق قائمة الأقسام"','m12-close-glyph','animateDrawerToggle(el)','glyphMotion.current?.()','onCancel='])assert.ok(component.includes(token),token);
const js=ts.transpileModule(readFileSync('src/lib/drawer-toggle-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8')+'\n'+readFileSync('src/m12-drawer-toggle.css','utf8');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><header class="signed-in-header has-section-drawer"><div class="staff-header-slot"><button class="plain staff-drawer-trigger" aria-label="الأقسام" aria-expanded="false"><span class="staff-hamburger" aria-hidden="true"><i></i><i></i><i></i></span><span class="staff-drawer-label">الأقسام</span></button></div><div class="brand"><img alt=""><div class="complex-brand"><b>مشكاة</b><small>جهة التحفيظ</small></div></div><div class="account header-actions"><button class="plain global-search-trigger" aria-label="البحث">⌕</button><button class="mode appearance-icon-only" aria-label="المظهر">☼</button><div class="account-menu"><button class="plain account-menu-trigger" aria-label="الحساب">⋮</button></div></div></header><dialog class="staff-section-drawer"><header class="staff-drawer-header"><strong>أقسام الإدارة</strong><button class="plain staff-drawer-close" aria-label="إغلاق قائمة الأقسام"><span class="staff-hamburger m12-close-glyph" aria-hidden="true"><i></i><i></i><i></i></span></button></header></dialog></main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,name=>{if(name==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.gsap)};throw Error(name)});const d=document.querySelector('dialog'),t=document.querySelector('.staff-drawer-trigger');let stop;const close=()=>{stop?.();d.close();t.setAttribute('aria-expanded','false')};t.onclick=()=>{d.showModal();t.setAttribute('aria-expanded','true');stop=exports.animateDrawerToggle(d)};d.querySelector('button').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close()});},js);
  const trigger=page.locator('.staff-drawer-trigger'),dialog=page.locator('dialog'),close=page.locator('.staff-drawer-close'),glyph=close.locator('.m12-close-glyph');
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;document.documentElement.dataset.mishkatAppearance=t;},theme);
   assert.equal(await trigger.count(),1);
   assert.ok(await page.locator('.signed-in-header').evaluate(h=>{const t=h.querySelector('.staff-drawer-trigger').getBoundingClientRect(),b=h.querySelector('.brand').getBoundingClientRect(),a=h.querySelector('.header-actions').getBoundingClientRect(),r=h.getBoundingClientRect();return t.width>=44&&t.height>=44&&t.right<=r.right+1&&t.left>=b.right-1&&b.left>=a.right-1&&a.left>=r.left-1&&h.scrollWidth<=h.clientWidth+1;}),'header RTL bounds '+width+' '+theme);
   if(width<=390)await trigger.tap();else{await trigger.focus();await page.keyboard.press('Enter');}
   assert.equal(await trigger.getAttribute('aria-expanded'),'true');assert.ok(await dialog.evaluate(e=>e.matches(':modal')));
   await glyph.waitFor({state:'visible'});
   assert.equal(await glyph.locator('i').nth(0).evaluate(e=>getComputedStyle(e).animationName),'mishkat-m12-top');
   await page.waitForFunction(()=>{const g=document.querySelector('.m12-close-glyph');return g.dataset.m12Motion==='gsap'||Number(getComputedStyle(g.children[1]).opacity)===0;});
   await page.waitForFunction(()=>{const g=document.querySelector('.m12-close-glyph');return Number(getComputedStyle(g.children[1]).opacity)===0&&!g.dataset.m12Motion;});
   assert.ok(await close.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&getComputedStyle(e).transform==='none';}));
   await page.keyboard.press('Escape');assert.equal(await dialog.evaluate(e=>e.open),false);assert.equal(await trigger.getAttribute('aria-expanded'),'false');assert.equal(await glyph.getAttribute('data-m12-motion'),null);
   await page.emulateMedia({reducedMotion:'reduce'});await trigger.click();assert.equal(await glyph.getAttribute('data-m12-motion'),null);
   assert.ok(await glyph.locator('i').evaluateAll(es=>es.every(e=>getComputedStyle(e).animationName==='none')));
   assert.equal(await glyph.locator('i').nth(1).evaluate(e=>getComputedStyle(e).opacity),'0');await close.click();assert.equal(await dialog.evaluate(e=>e.open),false);
   await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M12 native dialog fixture, three-line glyph, GSAP spring, stable target and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
