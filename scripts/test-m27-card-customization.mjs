import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/card-customization-motion.ts'),jsx=await import('react/jsx-runtime');
const {CardCustomizationPanel:Panel,CardCustomizationRow:Row}=load(transpile('src/components/CardCustomization.tsx'),n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/card-customization-motion')return {bindCustomizationMotion(){}};if(n==='../lib/card-order-motion')return {captureCardOrder(){return {width:0,positions:new Map()};},bindCardOrderMotion(){}};if(n.endsWith('.css'))return {};throw Error(n);});
const source=readFileSync('src/components/ManagementDashboard.tsx','utf8');
for(const token of ['<CardCustomizationPanel','<CardCustomizationRow','checked={draft.includes(k)}','saveDashboardPreferences({data:draft})','(prefs??defaults).flatMap','moveMetric(k,-1)','moveMetric(k,1)','aria-expanded={custom}'])assert.ok(source.includes(token),token);
const h=React.createElement,html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h(Panel,{active:true,selected:2,total:3},['الطلاب النشطون','الحلقات','التقارير المؤكدة'].map((label,i)=>h(Row,{key:label,active:true,selected:i!==1},h('label',{className:'staff-check'},h('input',{type:'checkbox',defaultChecked:i!==1}),label),h('button',{type:'button',className:'plain'},'↑'),h('button',{type:'button',className:'plain'},'↓'))))));
const css=['src/mishkat.css','src/m27-card-customization.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
  await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});const panel=document.querySelector('.m27-customization'),row=panel.querySelector('[data-m27-row]');let stop;window.play=mode=>{stop?.();stop=ex.bindCustomizationMotion(mode==='panel'?panel:row,mode)};window.cancel=()=>stop?.();},motion);
  const panel=page.locator('.m27-customization'),rows=panel.locator('[data-m27-row]'),first=rows.first();
  assert.equal(await rows.count(),3);assert.equal(await panel.getByRole('checkbox').count(),3);
  assert.deepEqual(await rows.evaluateAll(es=>es.map(e=>e.dataset.selected)),['true','false','true']);
  assert.ok((await panel.locator('.m27-summary').innerText()).includes('2 / 3'));
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play('panel')},theme);
   await page.waitForFunction(()=>document.querySelector('.m27-customization').dataset.m27Motion==='gsap');
   await page.waitForFunction(()=>!document.querySelector('.m27-customization').dataset.m27Motion);
   assert.ok(await rows.evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&!e.style.transform;})));
   const box=first.getByRole('checkbox');await box.focus();assert.ok(await box.evaluate(e=>e===document.activeElement));await box.press('Space');assert.equal(await box.isChecked(),false);await box.press('Space');assert.equal(await box.isChecked(),true);
   await page.evaluate(()=>window.play('selection'));await page.waitForFunction(()=>document.querySelector('[data-m27-row]').dataset.m27Motion==='gsap');
   await page.waitForFunction(()=>!document.querySelector('[data-m27-row]').dataset.m27Motion);
   await page.evaluate(()=>{window.fallback=true;window.play('selection')});await page.waitForFunction(()=>document.querySelector('[data-m27-row]').dataset.m27Motion==='native');
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m27-row]').dataset.m27Motion);
   assert.equal(await first.locator('[data-m27-marker]').evaluate(e=>getComputedStyle(e).transform),'none');
   await page.evaluate(()=>window.play('panel'));assert.equal(await panel.getAttribute('data-m27-motion'),null);
   await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play('panel');window.cancel()});assert.equal(await panel.getAttribute('data-m27-motion'),null);
   console.log('M27 rendered customization and native controls, scoped GSAP/native, keyboard, RTL, reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
