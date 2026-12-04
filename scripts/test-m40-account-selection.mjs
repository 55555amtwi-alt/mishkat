import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),code=transpile('src/components/AccountSelection.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion')return {};if(n.endsWith('.css'))return {};throw Error(n);};
const {SelectionCheckbox,SelectionCount}=load(code,n=>resolve(React,n));
const {SelectionCheckbox:invoke}=load(code,n=>resolve({...React,useRef:v=>({current:v}),useEffect:()=>{}},n));
let value=false;invoke({checked:false,disabled:false,onChange:e=>{value=e.target.checked;}}).props.onChange({target:{checked:true}});assert.equal(value,true);
const h=React.createElement;
assert.ok(renderToStaticMarkup(h(SelectionCheckbox,{checked:true,disabled:true,onChange(){}})).includes('disabled=""'));
const panel=readFileSync('src/components/AttendancePanel.tsx','utf8');
const preview=panel.includes('<BulkAccountList');
const source=preview?readFileSync('src/components/BulkAccountList.tsx','utf8'):panel;
for(const token of ['<SelectionCheckbox','<SelectionCount','data-m40-panel','data-m40-row','مراجعة حذف المحدد','تأكيد حذف ','إلغاء الكل'])assert.ok(source.includes(token),token);
if(preview){for(const token of ['review.length>LIMIT','review.every','lock.current','onDelete(ids)','const LIMIT=20'])assert.ok(source.includes(token),token);}
else{for(const token of ['selectedPeople.length>20','bulkLock.current','await deletePerson({data:{id:p.id}})','bulkReview','eligibleAccounts'])assert.ok(source.includes(token),token);}
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'staff-form bulk-account-panel','data-m40-panel':''},h(SelectionCount,{count:1}),h('div',{className:'actions'},h('button',null,'تحديد النتائج الظاهرة (حتى ٢٠)'),h('button',null,'إلغاء الكل'))),...['حساب تجريبي طويل الاسم','حساب ثانٍ','غير متاح للحذف'].map((name,i)=>h('label',{key:i,className:'staff-person bulk-account-row','data-m40-row':''},h(SelectionCheckbox,{checked:i===0,disabled:i===2,onChange(){}}),h('span',null,name)))));
const css=['src/mishkat.css','src/m40-account-selection.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=kind=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector(kind==='check'?'[data-m40-check]':'[data-m40-count]'),kind)};window.cancel=()=>stop?.();},motion);
 const checks=page.getByRole('checkbox'),count=page.locator('[data-m40-count]');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play('count')},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m40-count]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m40-count]').dataset.m40Motion);
  assert.equal(await count.innerText(),'1');assert.ok(await checks.first().isChecked());assert.ok(await checks.nth(2).isDisabled());
  assert.ok(await page.locator('[data-m40-row]').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.height>=54;})));
  await checks.nth(1).focus();await page.keyboard.press('Space');assert.ok(await checks.nth(1).isChecked());await page.keyboard.press('Space');assert.ok(!(await checks.nth(1).isChecked()));
  await page.evaluate(()=>window.play('check'));await page.waitForFunction(()=>document.querySelector('[data-m40-check]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m40-check]').dataset.m40Motion);
  await page.evaluate(()=>{window.fallback=true;window.play('check')});await page.waitForFunction(()=>document.querySelector('[data-m40-check]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m40-check]').dataset.m40Motion);
  assert.equal(await checks.first().evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play('count'));assert.equal(await count.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play('check');window.cancel()});assert.equal(await checks.first().getAttribute('data-m40-motion'),null);
  console.log('M40 selection components, count, keyboard, disabled rows, GSAP/native, RTL, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
