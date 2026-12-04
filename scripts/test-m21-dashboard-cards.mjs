import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
for(const file of ['ManagementDashboard','FamilyDashboard','ReportsPanel']){
 const s=readFileSync('src/components/'+file+'.tsx','utf8');assert.ok(s.includes('data-m21-grid="" ref={metricGrid}')&&s.includes('useDashboardCardEntrance('),file);
}
const hook=readFileSync('src/components/useDashboardCardEntrance.ts','utf8');
assert.ok(hook.includes('},[active])')&&hook.includes('animateDashboardCards(grid.current)'));
assert.ok(readFileSync('src/lib/page-reveal-motion.ts','utf8').includes("el.matches('[data-m21-grid]')||el.querySelector('[data-m21-grid]')"));
const js=ts.transpileModule(readFileSync('src/lib/dashboard-card-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8')+'\n'+readFileSync('src/m21-dashboard-cards.css','utf8');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><section class="management-dashboard"><div class="dashboard-metrics" data-m21-grid>'+['الطلاب','الحلقات','الشيوخ','الحضور','التقارير','المشرفون'].map((n,i)=>'<article class="dashboard-metric-card" data-id="'+i+'"><small>'+n+'</small><strong>'+i+'</strong></article>').join('')+'</div></section></main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const exports={};new Function('exports','require',code)(exports,name=>{if(name==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(name)});let stop;const grid=document.querySelector('[data-m21-grid]');window.enter=()=>{stop?.();stop=exports.animateDashboardCards(grid)};window.cancel=()=>stop?.();},js);
  const grid=page.locator('[data-m21-grid]'),cards=grid.locator('article');
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;document.documentElement.dataset.mishkatAppearance=t;window.fallback=false;window.enter();},theme);
   await page.waitForFunction(()=>document.querySelector('[data-m21-grid]').dataset.m21Motion==='gsap');
   assert.ok(await cards.evaluateAll(es=>es.every(e=>getComputedStyle(e).animationName==='none')));
   const sample=await grid.evaluate(g=>{const a=[...g.children];return a.map(e=>Number(getComputedStyle(e).opacity));});assert.ok(sample.some(x=>x<1));
   await cards.nth(0).locator('strong').evaluate(e=>e.textContent='99');
   assert.equal(await cards.nth(0).locator('strong').textContent(),'99');
   await page.waitForFunction(()=>!document.querySelector('[data-m21-grid]').dataset.m21Motion);
   assert.ok(await cards.evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return !e.style.transform&&!e.style.opacity&&r.left>=-1&&r.right<=innerWidth+1;})));
   assert.deepEqual(await cards.evaluateAll(es=>es.map(e=>e.dataset.id)),['0','1','2','3','4','5']);
   await page.evaluate(()=>{window.enter();window.cancel()});assert.equal(await grid.getAttribute('data-m21-motion'),null);
   await page.evaluate(()=>{window.fallback=true;window.delays=[];const original=Element.prototype.animate;Element.prototype.animate=function(frames,options){if(this.matches('[data-m21-grid]>article'))window.delays.push(options.delay);return original.call(this,frames,options)};try{window.enter()}finally{queueMicrotask(()=>queueMicrotask(()=>{Element.prototype.animate=original}))}});await page.waitForFunction(()=>document.querySelector('[data-m21-grid]').dataset.m21Motion==='waapi');
   const delays=await page.evaluate(()=>window.delays);assert.ok(delays.length>=2&&delays.every((d,i)=>d===i*45),'M21 actual WAAPI stagger delays: '+JSON.stringify(delays));
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m21-grid]').dataset.m21Motion);
   await page.evaluate(()=>window.enter());assert.equal(await grid.getAttribute('data-m21-motion'),null);
   await page.emulateMedia({reducedMotion:'no-preference'});
   console.log('M21 real GSAP helper, unchanged order/value, fallback stagger and cancellation: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
