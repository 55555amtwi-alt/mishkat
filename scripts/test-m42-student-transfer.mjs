import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/student-transfer-motion.ts'),jsx=await import('react/jsx-runtime');
const {TransferRoute,TransferFeedback}=load(transpile('src/components/TransferFeedback.tsx'),n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/student-transfer-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'•')};throw Error(n);});
const h=React.createElement,render=phase=>renderToStaticMarkup(h(TransferFeedback,{phase}));
assert.equal(render('idle'),'');assert.ok(render('pending').includes('جارٍ نقل الطالب'));assert.ok(!render('pending').includes('بنجاح'));assert.ok(render('success').includes('بنجاح'));assert.ok(render('refresh-error').includes('تعذر تحديث القائمة'));assert.ok(render('error').includes('تعذر تأكيد النقل'));
const panel=readFileSync('src/components/AttendancePanel.tsx','utf8');
for(const token of ["can('enroll')","can('accounts')&&<TransferStudentContact",'fromCircle:transferStudent.circle_id','transferLock.current','<TransferRoute','<TransferFeedback','data-m42-save','transferStudent.circle_id===target','await enrollStudent','return completed?'])assert.ok(panel.includes(token),token);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('form',{className:'staff-form','data-m42-transfer':''},h(TransferRoute,{from:'حلقة تجريبية طويلة الاسم',to:'حلقة ثانية'}),h('select',{required:true,defaultValue:''},h('option',{value:''},'اختر الحلقة'),h('option',{value:'demo'},'حلقة ثانية')),h('button',{type:'submit','data-m42-save':''},'نقل الطالب'),h(TransferFeedback,{phase:'pending'}))));
const css=['src/mishkat.css','src/m42-student-transfer.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindTransferMotion(document.querySelector('[data-m42-route]'))};window.cancel=()=>stop?.();},motion);
 const root=page.locator('[data-m42-route]'),select=page.locator('select'),save=page.locator('[data-m42-save]');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m42-route]').dataset.m42Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m42-route]').dataset.m42Motion);
  assert.ok(await root.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}));assert.ok(await save.evaluate(e=>e.getBoundingClientRect().height>=44));
  await select.focus();await select.selectOption('demo');assert.equal(await select.inputValue(),'demo');assert.ok((await root.innerText()).includes('الحلقة الحالية'));assert.ok((await page.locator('[data-m42-feedback]').innerText()).includes('جارٍ نقل الطالب'));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m42-route]').dataset.m42Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m42-route]').dataset.m42Motion);
  assert.ok(await root.locator('[data-m42-reveal]').evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
  await page.evaluate(()=>window.play());assert.equal(await root.getAttribute('data-m42-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await root.getAttribute('data-m42-motion'),null);
  console.log('M42 transfer route, honest status, GSAP/native, RTL, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
