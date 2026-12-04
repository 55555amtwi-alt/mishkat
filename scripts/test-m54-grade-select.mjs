import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/GradeSelect.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'•')};throw Error(n);};
const {GradeSelect}=load(code,n=>resolve(React,n));
const options=['ممتاز','جيد جدًا','جيد','ضعيف'];let picked;
const props={kind:'memorization',value:'',options,onChange:v=>picked=v};
const refs=[];let cursor=0,effect,cleanup,played=0,cleaned=0;
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {GradeSelect:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
function step(value){cleanup?.();cursor=0;const el=invoke({...props,value});refs[0].current={};cleanup=effect();return el.props.children[1];}
const first=step('');assert.equal(played,0);first.props.onChange({target:{value:'جيد جدًا'}});assert.equal(picked,'جيد جدًا');
const second=step('جيد جدًا');assert.equal(played,1);second.props.onChange({target:{value:'unknown'}});assert.equal(picked,'جيد جدًا');
second.props.onChange({target:{value:''}});assert.equal(picked,'');step('');assert.equal(cleaned,1);assert.equal(played,1);step('ممتاز');assert.equal(played,1);
const source=readFileSync('src/components/RecitationPanel.tsx','utf8');
for(const token of ["const grades=['ممتاز','جيد جدًا','جيد','ضعيف'] as const",'<GradeSelect kind={kind} value={grade} options={grades}','onChange={grade=>change({none,from,to,grade})}','if(!none&&(!amount||!grade||!chosen))return','assessment:none?null:{grade:grade as Grade}','await saveRecitation','clearDraft(key)','disabled={busy||(!none&&(!amount||!grade))}','grades.includes(d.grade)','لم يسمع'])assert.ok(source.includes(token),token);
const h=React.createElement;
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('form',{className:'staff-form'},h(GradeSelect,props),h(GradeSelect,{...props,kind:'review',value:'جيد'}))));
const css=['src/mishkat.css','src/m54-grade-select.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m54-feedback]'),'check')};window.cancel=()=>stop?.();},motion);
 const field=page.getByLabel('تقدير الحفظ'),review=page.getByLabel('تقدير المراجعة'),icon=page.locator('[data-m54-feedback]').first();
 assert.deepEqual(await field.locator('option').evaluateAll(es=>es.map(e=>e.value)),['',...options]);assert.equal(await review.inputValue(),'جيد');assert.ok(await field.evaluate(e=>e.required));
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m54-feedback]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m54-feedback]').dataset.m40Motion);
  for(const f of [field,review]){assert.ok(await f.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=-1&&r.right<=innerWidth+1;}));await f.focus();assert.ok(await f.evaluate(e=>e===document.activeElement));}
  await field.selectOption('');assert.equal(await field.evaluate(e=>e.checkValidity()),false);await field.selectOption('ضعيف');assert.equal(await field.inputValue(),'ضعيف');assert.equal(await field.evaluate(e=>e.checkValidity()),true);
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m54-feedback]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m54-feedback]').dataset.m40Motion);
  assert.equal(await icon.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await icon.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await icon.getAttribute('data-m40-motion'),null);
  console.log('M54 grade selection, native required validation, GSAP/native, RTL and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
