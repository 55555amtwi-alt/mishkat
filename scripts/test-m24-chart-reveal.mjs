import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const component=readFileSync('src/components/CinematicChart.tsx','utf8');
for(const token of ['aria-hidden="true"','chartWidths(bars.map','[active,signature]','toLocaleString','bindChartReveal(root.current)'])assert.ok(component.includes(token),token);
for(const file of ['ManagementDashboard','ReportsPanel','FamilyDashboard'])assert.ok(readFileSync('src/components/'+file+'.tsx','utf8').includes('<CinematicChart'),file);
const code=ts.transpileModule(readFileSync('src/lib/chart-reveal-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const css=readFileSync('src/mishkat.css','utf8')+'\n'+readFileSync('src/m24-chart-reveal.css','utf8');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><figure class="m24-chart"><figcaption>إحصاءات</figcaption><ul>'+[12,6,0,3].map((v,i)=>'<li><div class="m24-chart-label"><span>الحالة '+i+'</span><strong>'+v+'</strong></div><div class="m24-chart-track" aria-hidden="true"><i data-m24-bar data-tone="'+['present','late','absent','excused'][i]+'"></i></div></li>').join('')+'</ul></figure></main>');
  await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});window.widths=ex.chartWidths;const root=document.querySelector('.m24-chart');[...root.querySelectorAll('[data-m24-bar]')].forEach((e,i)=>e.style.width=ex.chartWidths([12,6,0,3])[i]+'%');let stop;window.play=()=>{stop?.();stop=ex.bindChartReveal(root)};window.cancel=()=>stop?.();},code);
  assert.deepEqual(await page.evaluate(()=>window.widths([12,6,0,3,-1,NaN])),[100,50,0,25,null,null]);
  assert.deepEqual(await page.evaluate(()=>window.widths([0,0])),[0,0]);
  const root=page.locator('.m24-chart'),bars=root.locator('[data-m24-bar]');
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
   await page.waitForFunction(()=>document.querySelector('.m24-chart').dataset.m24Motion==='gsap');
   await page.waitForFunction(()=>{const x=getComputedStyle(document.querySelector('[data-m24-bar]')).transform;return x!=='none'&&new DOMMatrix(x).a<.98});
   assert.deepEqual(await root.locator('strong').allTextContents(),['12','6','0','3']);
   await page.waitForFunction(()=>!document.querySelector('.m24-chart').dataset.m24Motion);
   assert.deepEqual(await bars.evaluateAll(es=>es.map(e=>e.style.width)),['100%','50%','0%','25%']);
   assert.ok(await root.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1}));
   await page.evaluate(()=>{window.fallback=true;window.play()});
   await page.waitForFunction(()=>document.querySelector('.m24-chart').dataset.m24Motion==='native');
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.waitForFunction(()=>!document.querySelector('.m24-chart').dataset.m24Motion);
   assert.ok(await bars.evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
   await page.evaluate(()=>window.play());assert.equal(await root.getAttribute('data-m24-motion'),null);
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await root.getAttribute('data-m24-motion'),null);
   console.log('M24 actual helper: GSAP, native fallback, exact values, RTL, cancellation, reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
