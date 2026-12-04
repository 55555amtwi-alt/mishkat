import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const code=ts.transpileModule(readFileSync('src/lib/search-results-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
for(const file of ['AttendancePanel','ReportsPanel','RecitationPanel','AttendanceHistoryPanel','SupervisorReports','AccountRoleTabs']){
 const source=readFileSync('src/components/'+file+'.tsx','utf8');assert.ok(source.includes('useSearchResultsMotion'),file);
}
const hook=readFileSync('src/components/useSearchResultsMotion.ts','utf8');assert.ok(hook.includes('prev?.scope===scope')&&hook.includes('stop.current?.()'));
const css=['src/mishkat.css','src/m33-search-results.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent('<main class="mishkat light" dir="rtl"><div id="results"></div></main>');await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});const root=document.querySelector('#results');let stop;const row=n=>{const el=document.createElement('article');el.className='staff-person';el.dataset.m33Result='';el.textContent=n;return el;};window.reset=()=>{stop?.();root.replaceChildren(row('أ'),row('ب'),row('ج'));};window.play=()=>{stop?.();const before=ex.captureSearchResults(root);root.firstElementChild.remove();root.append(row('د'));const after=ex.captureSearchResults(root);if(ex.sameSearchResults(before,after))throw Error('same-count change missed');stop=ex.bindSearchResults(before,after);};window.cancel=()=>stop?.();},code);
 const root=page.locator('#results');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.reset();window.play()},theme);
  assert.deepEqual(await root.locator('article').allTextContents(),['ب','ج','د']);
  await page.waitForFunction(()=>document.querySelector('#results').dataset.m33Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('#results').dataset.m33Motion);
  assert.ok(await root.locator('article').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&!e.style.transform;})));
  await page.evaluate(()=>{window.fallback=true;window.reset();window.play()});await page.waitForFunction(()=>document.querySelector('#results').dataset.m33Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('#results').dataset.m33Motion);
  assert.ok(await root.locator('article').evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
  await page.evaluate(()=>{window.reset();window.play()});assert.equal(await root.getAttribute('data-m33-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.reset();window.play();window.cancel()});assert.equal(await root.getAttribute('data-m33-motion'),null);
  console.log('M33 immediate removal, same-count replacement, GSAP/native, RTL, reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
