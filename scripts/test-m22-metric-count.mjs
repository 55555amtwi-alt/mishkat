import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {chromium} from 'playwright';
const component=readFileSync('src/components/AnimatedMetric.tsx','utf8');
for(const token of ['IntersectionObserver','current.current??0','},[value])','aria-label={String(value)}','aria-hidden="true"','startMetricCount(from,f.target','observer?.disconnect();stop?.()'])assert.ok(component.includes(token),token);
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const motion=transpile('src/lib/metric-count-motion.ts'),format=transpile('src/lib/metric-format.ts');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
  await page.setContent('<main class="mishkat light" dir="rtl"><strong class="animated-metric"><span aria-hidden="true"></span></strong></main>');
  await page.addStyleTag({content:readFileSync('src/m22-metric-count.css','utf8')});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(({motion,format})=>{const f={},m={};new Function('exports',format)(f);new Function('exports','require',motion)(m,name=>{if(name==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(name)});const node=document.querySelector('.animated-metric');let stop;window.play=(from,raw)=>{stop?.();window.frames=[];window.done=0;const fmt=f.metricFormat(raw);node.setAttribute('aria-label',String(raw));node.firstElementChild.textContent=String(raw);if(!fmt){window.done=1;return;}stop=m.startMetricCount(from,fmt.target,n=>{window.frames.push(n);node.firstElementChild.textContent=fmt.frame(n)},()=>{window.done++;node.firstElementChild.textContent=String(raw)});};window.cancel=()=>stop?.();},{motion,format});
  const metric=page.locator('.animated-metric');
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play(0,'٨٧٫٥٪');},theme);
   await page.waitForFunction(()=>window.frames.some(n=>n>0&&n<87.5));
   assert.equal(await metric.getAttribute('aria-label'),'٨٧٫٥٪');
   await page.waitForFunction(()=>window.done===1);
   assert.equal(await metric.innerText(),'٨٧٫٥٪');
   assert.ok(await page.evaluate(()=>window.frames.every((n,i,a)=>n>=0&&n<=87.5&&(i===0||n>=a[i-1]))));
   await page.evaluate(()=>window.play(87.5,'20%'));await page.waitForFunction(()=>window.frames.some(n=>n>20&&n<87.5));
   await page.evaluate(()=>window.play(42,64));await page.waitForFunction(()=>window.done===1);assert.equal(await metric.innerText(),'64');
   assert.ok(await page.evaluate(()=>window.frames.every(n=>n>=42&&n<=64)));
   await page.evaluate(()=>{window.fallback=true;window.play(0,128)});await page.waitForFunction(()=>window.frames.some(n=>n>0&&n<128));await page.waitForFunction(()=>window.done===1);assert.equal(await metric.innerText(),'128');
   await page.evaluate(()=>window.play(0,500));await page.waitForFunction(()=>window.frames.length>0);await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>window.done===1);assert.equal(await metric.innerText(),'500');
   await page.evaluate(()=>window.play(0,'—'));assert.equal(await metric.innerText(),'—');
   await page.evaluate(()=>window.play(0,'2026-12-04'));assert.equal(await metric.innerText(),'2026-12-04');
   await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play(0,999);window.cancel()});assert.equal(await page.evaluate(()=>window.done),0);
   console.log('M22 actual GSAP/native metric interpolation, exact Arabic percent, bounds, cancellation and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
