import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime');
const {FreezeStatus,FreezePending}=load(transpile('src/components/FreezeStatus.tsx'),n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'•')};throw Error(n);});
const h=React.createElement;
assert.ok(renderToStaticMarkup(h(FreezeStatus,{frozen:true})).includes('مجمّد'));assert.ok(renderToStaticMarkup(h(FreezeStatus,{frozen:false})).includes('نشط'));assert.ok(renderToStaticMarkup(h(FreezePending,{freezing:true})).includes('جارٍ التجميد'));assert.ok(renderToStaticMarkup(h(FreezePending,{freezing:false})).includes('جارٍ فك التجميد'));
const source=readFileSync('src/components/AccountFreezePanel.tsx','utf8'),server=readFileSync('src/lib/account-freeze.functions.ts','utf8');
for(const token of ['window.confirm','lock.current','await setAccountFrozen({data:{id:p.id,frozen}})','<FreezeStatus','<FreezePending','setPending(null)','await listFreezableAccounts()','if(confirmed!==true)'])assert.ok(source.includes(token),token);
for(const token of ["a.role!=='owner'","p.id==='owner'",'DELETE FROM mishkat_sessions WHERE username=?','auditStatements','mishkat_account_freezes'])assert.ok(server.includes(token),token);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'staff-form account-freeze-panel','data-m43-panel':''},h('article',{className:'freeze-row','data-m43-row':'','data-frozen':false},h('div',null,h('strong',null,'حساب تجريبي طويل الاسم'),h('small',null,'طالب · ',h(FreezeStatus,{frozen:false}))),h('button',{type:'button',disabled:true,'aria-busy':true},h(FreezePending,{freezing:true}))),h('article',{className:'freeze-row','data-m43-row':'','data-frozen':true},h('div',null,h('strong',null,'حساب ثانٍ'),h('small',null,h(FreezeStatus,{frozen:true}))),h('button',{type:'button'},'فك التجميد')))));
const css=['src/mishkat.css','src/m43-account-freeze.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m43-icon]'),'check')};window.cancel=()=>stop?.();},motion);
 const icon=page.locator('[data-m43-icon]').first(),rows=page.locator('[data-m43-row]');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m43-icon]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m43-icon]').dataset.m40Motion);
  assert.ok((await page.locator('[data-m43-status=active]').innerText()).includes('نشط'));assert.ok((await page.locator('[data-m43-status=frozen]').innerText()).includes('مجمّد'));
  assert.ok(await rows.first().getByRole('button').isDisabled());assert.ok((await rows.first().innerText()).includes('جارٍ التجميد'));
  assert.ok(await rows.evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&e.querySelector('button').getBoundingClientRect().height>=44;})));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m43-icon]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m43-icon]').dataset.m40Motion);
  assert.equal(await icon.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await icon.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await icon.getAttribute('data-m40-motion'),null);
  console.log('M43 real status component, pending, owner guard, GSAP/native, RTL, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
