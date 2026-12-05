import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/RecitationSaveButton.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:({name})=>React.createElement('svg',{className:'ui-icon','data-icon':name})};throw Error(n);};
const {RecitationSaveButton,beginRecitationSave}=load(code,n=>resolve(React,n));
const lock={current:false};const release=beginRecitationSave(lock);assert.ok(release);assert.equal(beginRecitationSave(lock),null);release();const second=beginRecitationSave(lock);assert.ok(second);release();assert.equal(lock.current,true);second();assert.equal(lock.current,false);
let requests=0;let resolveRequest;const pending=new Promise(r=>resolveRequest=r);async function submit(){const done=beginRecitationSave(lock);if(!done)return;try{requests++;await pending;}finally{done();}}
const a=submit(),b=submit();await b;assert.equal(requests,1);resolveRequest();await a;assert.equal(lock.current,false);
async function failed(){const done=beginRecitationSave(lock);try{throw Error('test rejection');}finally{done();}}
await assert.rejects(failed());assert.equal(lock.current,false);
const h=React.createElement,render=p=>renderToStaticMarkup(h(RecitationSaveButton,p));
assert.ok(render({busy:false,disabled:false}).includes('type="submit"'));
assert.ok(render({busy:true,disabled:false}).includes('disabled=""'));assert.ok(render({busy:true,disabled:false}).includes('aria-busy="true"'));assert.ok(render({busy:true,disabled:false}).includes('جارٍ حفظ الرصد…'));assert.ok(!render({busy:true,disabled:false}).includes('data-icon="check"'));
assert.ok(render({busy:false,disabled:true}).includes('disabled=""'));
const source=readFileSync('src/components/RecitationPanel.tsx','utf8');
for(const token of ['if(!none&&(!amount||!grade||!chosen))return','beginRecitationSave(saveLock)','if(!release)return','finally{release();setBusy(false);}','<fieldset className="m55-save-fields" disabled={busy}>','<RecitationSaveButton busy={busy} disabled={busy||(!none&&(!amount||!grade))}','assessment:none?null:{grade:grade as Grade}','await saveRecitation','clearDraft(key)','lines:saved.lines,pages:saved.pages',"notifySuccess('تم حفظ رصد التسميع.',5000,!autoNext)","notifyError('تعذر الحفظ.')"])assert.ok(source.includes(token),token);
assert.ok(source.indexOf('beginRecitationSave(saveLock)')<source.indexOf('await saveRecitation'));assert.ok(source.indexOf('await saveRecitation')<source.indexOf("notifySuccess('تم حفظ رصد التسميع.'"));
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('form',{className:'staff-form'},h('fieldset',{className:'m55-save-fields',disabled:true},h('input',{defaultValue:'561'}),h('select',null,h('option',null,'ممتاز'))),h(RecitationSaveButton,{busy:true,disabled:false})),h('form',{className:'staff-form'},h(RecitationSaveButton,{busy:false,disabled:false}))));
const css=['src/mishkat.css','src/m55-recitation-save.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m55-feedback]'),'check')};window.cancel=()=>stop?.();window.submissions=0;document.querySelectorAll('form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();window.submissions++;}));},motion);
 const pending=page.locator('[data-m55-save]').first(),idle=page.locator('[data-m55-save]').last(),icon=page.locator('[data-m55-feedback]').first();
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m55-feedback]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m55-feedback]').dataset.m40Motion);
  assert.ok(await pending.isDisabled());assert.ok(await page.locator('fieldset input').isDisabled());assert.ok(await page.locator('fieldset select').isDisabled());assert.equal(await pending.getAttribute('aria-busy'),'true');
  for(const btn of [pending,idle])assert.ok(await btn.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=-1&&r.right<=innerWidth+1;}));
  await idle.focus();assert.ok(await idle.evaluate(e=>e===document.activeElement));const before=await page.evaluate(()=>window.submissions);await idle.press('Enter');assert.equal(await page.evaluate(()=>window.submissions),before+1);
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m55-feedback]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m55-feedback]').dataset.m40Motion);assert.equal(await icon.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await icon.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await icon.getAttribute('data-m40-motion'),null);
  console.log('M55 actual save control, single-flight lock, pending/failure, keyboard, GSAP/native, RTL and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
