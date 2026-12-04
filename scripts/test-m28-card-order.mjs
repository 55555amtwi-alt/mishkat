import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/card-order-motion.ts');
const helper=load(motion,n=>{if(n==='./ui-motion')return {};throw Error(n)});
assert.deepEqual(helper.moveCardOrder(['a','b','c'],'b',-1),['b','a','c']);
assert.deepEqual(helper.moveCardOrder(['a','b','c'],'b',1),['a','c','b']);
const initial=['a','b'];assert.equal(helper.moveCardOrder(initial,'a',-1),initial);assert.equal(helper.moveCardOrder(initial,'missing',1),initial);
const jsx=await import('react/jsx-runtime');
const {CardOrderStatus}=load(transpile('src/components/CardOrderStatus.tsx'),n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/card-order-motion')return helper;if(n.endsWith('.css'))return {};throw Error(n)});
const render=(busy,confirmed)=>renderToStaticMarkup(React.createElement(CardOrderStatus,{active:true,busy,confirmed}));
assert.equal(render(false,false),'');assert.ok(render(true,false).includes('data-state="pending"'));assert.ok(!render(true,false).includes('data-m28-confirm-icon'));assert.ok(render(false,true).includes('data-state="confirmed"'));
const source=readFileSync('src/components/ManagementDashboard.tsx','utf8');
for(const token of ['if(prefLock.current)return','saveDashboardPreferences({data:draft})','setPrefConfirmed(true)','returnToPageTop(finish,\'save\')','moveCardOrder(old,k,delta)','<CardOrderStatus','(prefs??defaults).flatMap'])assert.ok(source.includes(token),token);
assert.ok(source.indexOf('setPrefConfirmed(true)')>source.indexOf('await saveDashboardPreferences({data:draft})'));
const custom=readFileSync('src/components/CardCustomization.tsx','utf8');assert.ok(custom.includes('captureCardOrder')&&custom.includes('bindCardOrderMotion')&&custom.includes('data-m28-key'));
const css=['src/mishkat.css','src/m27-card-customization.css','src/m28-card-order.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><section class="staff-form m27-customization">'+['a','b','c'].map(k=>'<div class="dashboard-preference-row m27-preference-row" data-m28-key="'+k+'"><label>'+k+'</label><button type="button">↑</button><button type="button">↓</button></div>').join('')+'</section>'+render(false,true)+'</main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});const panel=document.querySelector('.m27-customization'),status=document.querySelector('.m28-save-status');let stop;window.play=()=>{stop?.();const before=ex.captureCardOrder(panel);panel.insertBefore(panel.children[1],panel.children[0]);stop=ex.bindCardOrderMotion(panel,before)};window.confirm=()=>{stop?.();stop=ex.bindOrderConfirmation(status)};window.cancel=()=>stop?.();},motion);
  const panel=page.locator('.m27-customization'),rows=panel.locator('[data-m28-key]'),status=page.locator('.m28-save-status');
  for(const theme of ['light','dark']){
   const before=await rows.evaluateAll(es=>es.map(e=>e.dataset.m28Key));
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
   await page.waitForFunction(()=>document.querySelector('.m27-customization').dataset.m28Motion==='gsap');
   await page.waitForFunction(()=>!document.querySelector('.m27-customization').dataset.m28Motion);
   assert.deepEqual(await rows.evaluateAll(es=>es.map(e=>e.dataset.m28Key)),[before[1],before[0],before[2]]);
   assert.ok(await rows.evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&!e.style.transform;})));
   await page.evaluate(()=>window.confirm());await page.waitForFunction(()=>document.querySelector('.m28-save-status').dataset.m28Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m28-save-status').dataset.m28Motion);
   assert.equal(await status.getAttribute('data-state'),'confirmed');
   await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m27-customization').dataset.m28Motion==='native');
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m27-customization').dataset.m28Motion);
   assert.ok(await rows.evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
   await page.evaluate(()=>window.play());assert.equal(await panel.getAttribute('data-m28-motion'),null);
   await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await panel.getAttribute('data-m28-motion'),null);
   console.log('M28 order helper, status markup, GSAP/native, actual DOM order, reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
