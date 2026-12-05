import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/ReportExportButton.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=react=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion')return {bindSelectionMotion:()=>{}};if(n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'M12 3v12m-5-5 5 5 5-5'}))};throw Error(n)});return ex;};
const {ReportExportButton,requestReportExport}=load(React);
let count=0;assert.equal(requestReportExport(()=>count++),'requested');assert.equal(count,1);assert.equal(requestReportExport(()=>{throw Error('blocked')}),'error');
const props={kind:'csv',label:'تنزيل التقرير CSV',onClick:()=>count++};
const phases=[];const fake={...React,useState:()=>['idle',p=>phases.push(p)],useRef:v=>({current:v}),useEffect:()=>{}};
const node=load(fake).ReportExportButton(props);const click=node.props.children[0].props.onClick;click();click();assert.equal(count,2);assert.deepEqual(phases,['requested']);
const render=()=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('div',{className:'actions'},h(ReportExportButton,props),h(ReportExportButton,{...props,kind:'print',label:'طباعة التقرير'}),h(ReportExportButton,{...props,disabled:true,label:'تنزيل نتائج البحث CSV'}))));
const html=render();assert.ok(html.includes('data-m86-kind="csv"')&&html.includes('data-m86-kind="print"')&&html.includes('disabled=""'));assert.ok(!html.includes('تم حفظ الملف'));
const report=readFileSync('src/components/ReportsPanel.tsx','utf8'),missing=readFileSync('src/components/MissingRecitationReport.tsx','utf8');
for(const token of ['<ReportExportButton kind="csv"','onClick={exportCSV}','<ReportExportButton kind="print"','window.print()','mishkat-report.csv','rows.map(r=>r.map(safe)','setTimeout(()=>URL.revokeObjectURL(url),1000)'])assert.ok(report.includes(token),token);
for(const token of ['<ReportExportButton kind="csv"','disabled={!visible.length}','onClick={exportCSV}','mishkat-missing-recitation.csv','...visible.map','lines.map(r=>r.map(safe)'])assert.ok(missing.includes(token),token);
const css=['src/mishkat.css','src/m86-report-export.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m86-export-cue'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m86-export-cue').first();
  await page.waitForFunction(()=>document.querySelector('.m86-export-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m86-export-cue').dataset.m40Motion);
  for(const el of await page.locator('.m86-export-button').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {h:r.height,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.h>=44&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));}
  const b=page.getByRole('button',{name:props.label,exact:true});await b.focus();assert.ok(await b.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m86-export-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m86-export-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference',media:'print'});assert.equal(await page.locator('.m86-export-action').first().evaluate(e=>getComputedStyle(e).display),'none');await page.emulateMedia({media:'screen'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M86 export request, RTL, GSAP/native, print and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
