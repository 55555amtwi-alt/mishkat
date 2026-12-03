import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const route=readFileSync('src/routes/index.tsx','utf8');
assert.ok(route.includes('revealPageSections(el,view)')&&route.includes('data-view={view}'));
const js=ts.transpileModule(readFileSync('src/lib/page-reveal-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><div class="workspace"><div class="content" data-view="home"><section class="welcome">أهلًا بك</section><h1>الرئيسية</h1><div class="stats"><article>الإنجاز</article></div><section class="staff-form"><label>الاسم<input value="test"></label></section><div class="surah-list">نص محفوظ</div><div class="hifz-study">نص القارئ</div><section hidden class="staff-form">مخفي</section></div></div></main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,name=>{if(name==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.useFallback?null:window.gsap)};throw Error(name)});let dispose;window.playView=view=>{dispose?.();dispose=exports.revealPageSections(document.querySelector('.content'),view)};},js);
  const root=page.locator('.content');
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;document.documentElement.dataset.mishkatAppearance=t;window.useFallback=false;window.playView('home');},theme);
   await page.waitForFunction(()=>document.querySelector('.content').dataset.m15Motion==='gsap');
   assert.ok(await root.locator('.surah-list,.hifz-study,[hidden]').evaluateAll(es=>es.every(e=>!e.style.transform&&!e.style.opacity)));
   assert.equal(await root.locator('input').inputValue(),'test');
   await page.waitForFunction(()=>!document.querySelector('.content').dataset.m15Motion);
   assert.ok(await root.locator('.welcome,h1,.stats,.staff-form').evaluateAll(es=>es.every(e=>!e.style.transform&&!e.style.opacity)));
   await page.evaluate(()=>{window.playView('home');window.playView('read')});assert.equal(await root.getAttribute('data-m15-motion'),null);
   await page.evaluate(()=>{window.useFallback=true;window.playView('home')});await page.waitForFunction(()=>document.querySelector('.content').dataset.m15Motion==='waapi');
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.content').dataset.m15Motion);
   await page.evaluate(()=>window.playView('home'));assert.equal(await root.getAttribute('data-m15-motion'),null);
   await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M15 actual page motion helper, GSAP/WAAPI, reader exclusion, cleanup and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
