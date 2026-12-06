import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/HealthCheckSummary.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion')return {bindSelectionMotion:animate};if(n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'M3 12h4l3-7 4 14 3-7h4'}))};throw Error(n)});return ex;};
const {HealthCheckSummary:C,healthState,integrityState}=load(React);
assert.equal(healthState(false,false,null),'unknown');assert.equal(healthState(true,false,{databaseOk:true,rosterOk:true}),'pending');assert.equal(healthState(false,true,null),'error');
for(const databaseOk of [true,false])for(const rosterOk of [true,false])assert.equal(healthState(false,false,{databaseOk,rosterOk}),databaseOk&&rosterOk?'ready':'review');
assert.equal(integrityState(false,false,{checks:[]}),'unknown');assert.equal(integrityState(false,false,{checks:[{ok:false,count:null}]}),'review');assert.equal(integrityState(false,false,{checks:[{ok:true,count:1}]}),'review');assert.equal(integrityState(false,false,{checks:[{ok:true,count:0}]}),'ready');assert.equal(integrityState(true,false,null),'pending');assert.equal(integrityState(false,true,null),'error');
let previous={current:null},cue={current:{}},i=0,effects=[],calls=0,listener;
global.document={visibilityState:'visible',addEventListener:(_,f)=>listener=f,removeEventListener:()=>listener=undefined};
const fake={...React,useRef:()=>[cue,previous][i++],useEffect:f=>effects.push(f)};
const F=load(fake,()=>{calls++;return ()=>{};}).HealthCheckSummary;
let cleanup;function commit(state,checkedAt){i=0;effects=[];F({kind:'health',state,checkedAt});cleanup?.();cleanup=effects[0]();}
commit('pending',null);assert.equal(calls,0);commit('ready',1);assert.equal(calls,1);commit('ready',1);assert.equal(calls,1);commit('pending',1);commit('review',2);assert.equal(calls,2);commit('error',null);assert.equal(calls,2);cleanup?.();delete global.document;
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'staff-form m93-health-panel'},h(C,{kind:'health',state:'ready',checkedAt:1}),h('button',{className:'plain'},'تحديث صحة النظام'),h(C,{kind:'integrity',state:'review',checkedAt:2}),h('button',{className:'primary',disabled:true},'بدء فحص سلامة البيانات'))));
assert.ok(html.includes('data-m93-state="ready"')&&html.includes('data-m93-state="review"')&&html.includes('توجد ملاحظات أو فحوص متعذرة'));
const src=readFileSync('src/components/SystemHealthPanel.tsx','utf8'),server=readFileSync('src/lib/system-health.functions.ts','utf8');
for(const token of ['<HealthCheckSummary kind="health" state={healthState(busy,!!error,health)} checkedAt={health?.checkedAt??null}/>','<HealthCheckSummary kind="integrity" state={integrityState(scanning,!!scanError,scan)} checkedAt={scan?.checkedAt??null}/>','await systemHealth()','await scanIntegrity()','navigator.onLine','<AnimatedMetric value={roundTrip','<AnimatedMetric value={health?.dbMs','scan.checks.map','!c.ok','لا يتم حذف أي شيء تلقائيًا','خاص بالمالك','لا يمثل نسبة التوفر'])assert.ok(src.includes(token),token);
assert.ok(server.includes("if(a.role!=='owner')throw Error('Unauthorized')"));assert.ok(server.includes('databaseOk,rosterOk,dbMs'));assert.ok(server.includes('count:null,ok:false'));
const css=['src/mishkat.css','src/m93-system-health.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m93-health-cue'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m93-health-cue').first();
  await page.waitForFunction(()=>document.querySelector('.m93-health-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m93-health-cue').dataset.m40Motion);
  assert.equal(await page.locator('[data-m93-kind=integrity]').getAttribute('data-m93-state'),'review');assert.ok(await page.getByRole('button',{name:'بدء فحص سلامة البيانات'}).isDisabled());
  for(const el of await page.locator('.m93-health-summary,.m93-health-panel button').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,h:r.height,w:r.width,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1&&(g.tag!=='BUTTON'||g.h>=44),JSON.stringify({width,theme,...g}));}
  const b=page.getByRole('button',{name:'تحديث صحة النظام'});await b.focus();assert.ok(await b.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m93-health-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m93-health-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M93 independent health and integrity states, RTL, focus, GSAP/native: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
