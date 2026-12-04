import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/bulk-review-motion.ts'),jsx=await import('react/jsx-runtime');
const {BulkReview,BulkPending,BulkResult}=load(transpile('src/components/BulkReview.tsx'),n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/bulk-review-motion'||n.endsWith('.css'))return {};throw Error(n);});
const panel=readFileSync('src/components/AttendancePanel.tsx','utf8'),preview=panel.includes('<BulkAccountList'),source=preview?readFileSync('src/components/BulkAccountList.tsx','utf8'):panel;
for(const token of ['<BulkReview','<BulkPending','<BulkResult','مراجعة حذف المحدد','تأكيد حذف ','رجوع للتحديد'])assert.ok(source.includes(token),token);
if(preview){for(const token of ['review.length>LIMIT','review.every','lock.current','onDelete(ids)','const LIMIT=20'])assert.ok(source.includes(token),token);}
else{for(const token of ['selectedPeople.length>20','bulkLock.current','await deletePerson({data:{id:p.id}})','reviewSnapshot.current','failed.push(p.full_name)'])assert.ok(source.includes(token),token);}
const h=React.createElement,result='نُقل 1 من 2 حسابًا إلى سلة المحذوفات. تعذر تأكيد حذف: حساب تجريبي.';
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h(BulkReview,{running:true},h('h3',null,'تأكيد النقل إلى سلة المحذوفات'),h('ul',null,h('li',null,'حساب تجريبي ١'),h('li',null,'حساب تجريبي ٢')),h(BulkPending),h('button',{disabled:true},'جارٍ تنفيذ الحذف…')),h(BulkResult,{message:result})));
assert.ok(html.includes('aria-busy="true"')&&html.includes('تعذر تأكيد حذف')&&html.includes('disabled=""'));
const css=['src/mishkat.css','src/m41-bulk-delete.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=kind=>{stop?.();stop=ex.bindBulkReviewMotion(document.querySelector(kind==='review'?'[data-m41-review]':'[data-m41-result]'),kind)};window.cancel=()=>stop?.();},motion);
 const review=page.getByRole('group',{name:'مراجعة الحسابات المحددة'}),out=page.locator('[data-m41-result]');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play('review')},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m41-review]').dataset.m41Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m41-review]').dataset.m41Motion);
  assert.equal(await review.locator('li').count(),2);assert.ok(await review.getByRole('button').isDisabled());
  assert.ok(await review.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}));
  assert.equal(await out.innerText(),result);
  await page.evaluate(()=>window.play('result'));await page.waitForFunction(()=>document.querySelector('[data-m41-result]').dataset.m41Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m41-result]').dataset.m41Motion);
  await page.evaluate(()=>{window.fallback=true;window.play('review')});await page.waitForFunction(()=>document.querySelector('[data-m41-review]').dataset.m41Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m41-review]').dataset.m41Motion);
  assert.ok(await review.locator('li').evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
  await page.evaluate(()=>window.play('result'));assert.equal(await out.getAttribute('data-m41-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play('review');window.cancel()});assert.equal(await review.getAttribute('data-m41-motion'),null);
  console.log('M41 review, busy, partial result, GSAP/native, RTL, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
