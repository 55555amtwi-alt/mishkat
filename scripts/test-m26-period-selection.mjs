import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const choices=load(transpile('src/lib/period-choices.ts'),()=>{throw Error('unexpected dependency')});
assert.deepEqual(choices.periodChoices('2026-01-01').map(p=>[p.start,p.end]),[['2026-01-01','2026-01-01'],['2025-12-31','2025-12-31'],['2026-01-01','2026-01-01']]);
assert.equal(choices.periodChoices('2024-03-01')[1].start,'2024-02-29');
assert.equal(choices.periodChoices('2026-12-04')[2].start,'2026-12-01');
assert.deepEqual(choices.periodChoices('2026-02-30'),[]);
const motion=transpile('src/lib/period-selection-motion.ts');
const jsx=await import('react/jsx-runtime');
const component=transpile('src/components/PeriodQuickSelect.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/period-choices')return choices;if(n==='../lib/period-selection-motion')return {bindPeriodSelection(){}};if(n.endsWith('.css'))return {};throw Error(n);};
const {PeriodQuickSelect}=load(component,n=>resolve(React,n));
const fake={...React,useRef:()=>({current:null}),useEffect:()=>{}};
const {PeriodQuickSelect:invoke}=load(component,n=>resolve(fake,n));
let chosen;const tree=invoke({today:'2026-12-04',start:'2026-12-04',end:'2026-12-04',onSelect:p=>{chosen=p;}});
const buttons=tree.props.children[1].props.children;
assert.equal(buttons[0].props['aria-pressed'],true);assert.equal(buttons[1].props.type,'button');
buttons[1].props.onClick();assert.equal(chosen.start,'2026-12-03');
buttons[2].props.onClick();assert.equal(chosen.start,'2026-12-01');
for(const file of ['ReportsPanel','MissingRecitationReport','AttendanceHistoryPanel']){const s=readFileSync('src/components/'+file+'.tsx','utf8');assert.ok(s.includes('<PeriodQuickSelect')&&s.includes('type="date"'),file);}
const reports=readFileSync('src/components/ReportsPanel.tsx','utf8');assert.ok(reports.includes('if(seq===generation.current)')&&reports.includes('invalidatePeriod()'));
const html=renderToStaticMarkup(React.createElement('main',{className:'mishkat light',dir:'rtl'},React.createElement(PeriodQuickSelect,{today:'2026-12-04',start:'2026-12-03',end:'2026-12-03',onSelect:()=>{}})));
const css=['src/mishkat.css','src/m26-period-selection.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
  await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
  await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});const root=document.querySelector('.m26-period');let stop;window.play=()=>{stop?.();stop=ex.bindPeriodSelection(root)};window.cancel=()=>stop?.();},motion);
  const root=page.locator('.m26-period'),selected=root.locator('[aria-pressed=true]'),indicator=selected.locator('[data-m26-indicator]');
  assert.equal(await selected.innerText(),'أمس');
  assert.ok(await root.getByRole('button').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.height>=44;})));
  for(const theme of ['light','dark']){
   await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
   await page.waitForFunction(()=>document.querySelector('.m26-period').dataset.m26Motion==='gsap');
   await page.waitForFunction(()=>{const t=getComputedStyle(document.querySelector('[aria-pressed=true] [data-m26-indicator]')).transform;return t!=='none'&&new DOMMatrix(t).a<.99});
   await page.waitForFunction(()=>!document.querySelector('.m26-period').dataset.m26Motion);
   assert.equal(await selected.getAttribute('aria-pressed'),'true');assert.equal(await indicator.evaluate(e=>getComputedStyle(e).visibility),'visible');
   await selected.focus();assert.ok(await selected.evaluate(e=>e===document.activeElement));
   await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m26-period').dataset.m26Motion==='native');
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m26-period').dataset.m26Motion);
   assert.equal(await indicator.evaluate(e=>getComputedStyle(e).transform),'none');
   await page.evaluate(()=>window.play());assert.equal(await root.getAttribute('data-m26-motion'),null);
   await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});
   assert.equal(await root.getAttribute('data-m26-motion'),null);
   console.log('M26 real selector markup and choice handlers, calendar boundaries, scoped GSAP/native, keyboard focus, RTL and reduced motion: '+width+'px '+theme);
  }await page.close();
 }
}finally{await browser.close();}
