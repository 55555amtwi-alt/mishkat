import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/SurahSelect.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'•')};throw Error(n);};
const {SurahSelect}=load(code,n=>resolve(React,n));
const surahs=JSON.parse(readFileSync('src/surahs.json','utf8'));
assert.equal(surahs.length,114);
const limited=surahs.filter(s=>s.number>=110&&s.number<=114).slice().reverse();
let chosen;const props={title:'من',value:114,options:limited,onChange:v=>chosen=v};
const refs=[];let cursor=0,effect,cleanup,played=0,cleaned=0;
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {SurahSelect:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
function step(value){cleanup?.();cursor=0;const el=invoke({...props,value});refs[0].current={};cleanup=effect();return el.props.children[1];}
const control=step(114);assert.equal(played,0);control.props.onChange({target:{value:'113'}});assert.equal(chosen,113);step(113);assert.equal(played,1);step(112);assert.equal(cleaned,1);assert.equal(played,1);
const source=readFileSync('src/components/RecitationPanel.tsx','utf8');
for(const token of ['<SurahSelect title={title}','value={value.surah}','onChange={surah=>onChange({surah,ayah:1})}','surahs.filter(s=>s.number>=range.end&&s.number<=range.start).slice().reverse():surahs','Array.from({length:surahs[value.surah-1].count}','measureRecitation(chosen)','await saveRecitation','draftKey(...draftScope'])assert.ok(source.includes(token),token);
const h=React.createElement;
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('div',{className:'staff-toolbar'},h(SurahSelect,props),h('label',null,'الآية',h('select',null,h('option',null,'1')))),h('div',{className:'staff-toolbar'},h(SurahSelect,{...props,title:'إلى',options:surahs}),h('label',null,'الآية',h('select',null,h('option',null,'1'))))));
const css=['src/mishkat.css','src/m51-surah-select.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m51-feedback]'),'check')};window.cancel=()=>stop?.();},motion);
 const field=page.getByLabel('من السورة'),icon=page.locator('[data-m51-feedback]').first();
 assert.deepEqual(await field.locator('option').evaluateAll(es=>es.map(e=>Number(e.value))),[114,113,112,111,110]);assert.equal(await page.getByLabel('إلى السورة').locator('option').count(),114);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m51-feedback]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m51-feedback]').dataset.m40Motion);
  assert.ok(await field.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=-1&&r.right<=innerWidth+1;}));
  await field.focus();assert.ok(await field.evaluate(e=>e===document.activeElement));await field.selectOption('113');assert.equal(await field.inputValue(),'113');
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m51-feedback]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m51-feedback]').dataset.m40Motion);
  assert.equal(await icon.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await icon.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await icon.getAttribute('data-m40-motion'),null);
  console.log('M51 native surah selection, milestone order, focus, GSAP/native, RTL and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
