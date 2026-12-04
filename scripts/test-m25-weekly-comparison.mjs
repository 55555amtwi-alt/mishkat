import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/chart-reveal-motion.ts');
const motionModule=load(motion,n=>{if(n==='./ui-motion')return {};throw Error(n)});
const jsx=await import('react/jsx-runtime');
const {WeeklyComparisonCard}=load(transpile('src/components/WeeklyComparisonCard.tsx'),n=>{
 if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;
 if(n==='../lib/chart-reveal-motion')return motionModule;
 if(n==='./AnimatedMetric')return {AnimatedMetric:({value,inline})=>React.createElement(inline?'span':'strong',{'aria-label':String(value)},String(value))};
 if(n.endsWith('.css'))return {};throw Error(n);
});
const card=(label,current,previous)=>React.createElement(WeeklyComparisonCard,{key:label,label,current,previous});
const overview=readFileSync('src/components/OperationsOverview.tsx','utf8');
for(const token of ['data.manage&&','data.weeks.length===2','current={data.weeks[0][key]}','previous={data.weeks[1][key]}','آخر سبعة أيام مكتملة'])assert.ok(overview.includes(token),token);
const css=['src/mishkat.css','src/m24-chart-reveal.css','src/m25-weekly-comparison.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const html=renderToStaticMarkup(React.createElement('main',{className:'mishkat light',dir:'rtl'},React.createElement('div',{className:'m25-week-grid'},[card('الحضور',12,6),card('الغياب',3,9),card('سجلات الحفظ',0,0),card('سجلات المراجعة',5,0),card('التقارير المؤكدة',0,4),card('غير متاح',NaN,4)])));
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
  await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});const root=document.querySelector('[data-m25-card]');let stop;window.play=()=>{stop?.();stop=ex.bindChartReveal(root)};window.cancel=()=>stop?.();},motion);
  const cards=page.locator('[data-m25-card]'),first=cards.first(),bars=first.locator('[data-m24-bar]');
  assert.deepEqual(await cards.locator('.m25-week-delta').evaluateAll(es=>es.map(e=>e.dataset.direction)),['up','down','flat','up','down','unknown']);
  assert.deepEqual(await cards.nth(2).locator('[data-m24-bar]').evaluateAll(es=>es.map(e=>e.style.width)),['0%','0%']);
  assert.equal(await cards.nth(5).locator('[data-m24-bar]').count(),1);
  assert.ok((await cards.nth(1).innerText()).includes('-6'));
  assert.ok((await cards.nth(3).innerText()).includes('+5'));
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
   await page.waitForFunction(()=>document.querySelector('[data-m25-card]').dataset.m24Motion==='gsap');
   await page.waitForFunction(()=>{const t=getComputedStyle(document.querySelector('[data-m24-bar]')).transform;return t!=='none'&&new DOMMatrix(t).a<.98});
   assert.ok((await first.innerText()).includes('12'));assert.ok((await first.innerText()).includes('+6'));
   await page.waitForFunction(()=>!document.querySelector('[data-m25-card]').dataset.m24Motion);
   assert.deepEqual(await bars.evaluateAll(es=>es.map(e=>e.style.width)),['100%','50%']);
   assert.ok(await cards.evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1})));
   await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m25-card]').dataset.m24Motion==='native');
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m25-card]').dataset.m24Motion);
   assert.ok(await bars.evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
   await page.evaluate(()=>window.play());assert.equal(await first.getAttribute('data-m24-motion'),null);
   await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});
   assert.equal(await first.getAttribute('data-m24-motion'),null);
   console.log('M25 rendered comparison card, exact signed delta, shared scale, real GSAP/fallback, RTL, reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
