import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/statistics-refresh-motion.ts'),jsx=await import('react/jsx-runtime');
const {StatisticsRefresh}=load(transpile('src/components/StatisticsRefresh.tsx'),n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/statistics-refresh-motion')return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'↻')};if(n.endsWith('.css'))return {};throw Error(n);});
const render=(busy,phase)=>renderToStaticMarkup(React.createElement(StatisticsRefresh,{busy,phase,onRefresh(){}}));
assert.ok(render(true,'pending').includes('aria-busy="true"'));assert.ok(!render(true,'pending').includes('تم تحديث الإحصائيات.'));
assert.ok(render(false,'success').includes('تم تحديث الإحصائيات.'));assert.ok(!render(false,'error').includes('تم تحديث الإحصائيات.'));
for(const file of ['ManagementDashboard','FamilyDashboard','OperationsOverview']){const s=readFileSync('src/components/'+file+'.tsx','utf8');assert.ok(s.includes('useStatisticsRefresh')&&s.includes('<StatisticsRefresh'),file);}
const hook=transpile('src/components/useStatisticsRefresh.ts');
let state=[],refs=[],si=0,ri=0,effects=[];
const fake={useState(init){const i=si++;if(!(i in state))state[i]=init;return [state[i],v=>{state[i]=v;}];},useRef(init){const i=ri++;return refs[i]??=( {current:init});},useEffect(fn){effects.push(fn);}};
const {useStatisticsRefresh}=load(hook,n=>{if(n==='react')return fake;throw Error(n)});
let resolve,reject,calls=0;const fetcher=()=>{calls++;return new Promise((yes,no)=>{resolve=yes;reject=no;});};
const read=()=>{si=0;ri=0;effects=[];return useStatisticsRefresh(fetcher);};
let h=read();const cleanup=effects[0]();resolve({n:12});await Promise.resolve();h=read();assert.deepEqual(h.data,{n:12});assert.equal(h.phase,'idle');
h.refresh();h.refresh();assert.equal(calls,2);h=read();assert.equal(h.phase,'pending');assert.deepEqual(h.data,{n:12});resolve({n:18});await Promise.resolve();h=read();assert.equal(h.phase,'success');assert.deepEqual(h.data,{n:18});
h.refresh();reject(Error('failure'));await Promise.resolve();h=read();assert.equal(h.phase,'error');assert.equal(h.data,null);
h.refresh();cleanup();resolve({n:99});await Promise.resolve();h=read();assert.equal(h.data,null);assert.notEqual(h.phase,'success');
const css=['src/mishkat.css','src/m29-statistics-refresh.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent('<main class="mishkat light" dir="rtl">'+render(false,'success')+'</main>');await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});const root=document.querySelector('.m29-refresh');let stop;window.play=phase=>{stop?.();stop=ex.bindRefreshFeedback(root,phase)};window.cancel=()=>stop?.();},motion);
 const root=page.locator('.m29-refresh'),button=root.getByRole('button');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play('success')},theme);
  await page.waitForFunction(()=>document.querySelector('.m29-refresh').dataset.m29Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m29-refresh').dataset.m29Motion);
  assert.ok(await button.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.height>=44;}));
  await button.focus();assert.ok(await button.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play('pending')});await page.waitForFunction(()=>document.querySelector('.m29-refresh').dataset.m29Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m29-refresh').dataset.m29Motion);
  assert.equal(await root.locator('[data-m29-icon]').evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play('success'));assert.equal(await root.getAttribute('data-m29-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play('pending');window.cancel()});assert.equal(await root.getAttribute('data-m29-motion'),null);
  console.log('M29 refresh request gating, rendered states, GSAP/native, RTL, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
