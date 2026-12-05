import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/ReportPreview.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion')return {bindSelectionMotion:animate};if(n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'M12 5v14M3 4h18v15H3z'}))};throw Error(n)});return ex;};
const {ReportPreview,reportPreviewKey}=load(React);assert.equal(reportPreviewKey('a','2026-01-01','2026-02-01'),reportPreviewKey('a','2026-01-01','2026-02-01'));assert.notEqual(reportPreviewKey('a','x','y'),reportPreviewKey('b','x','y'));assert.notEqual(reportPreviewKey('a','x','y'),reportPreviewKey('a','x','z'));
let focus=0,closed=0,cues=0,stopped=0,listener;global.document={visibilityState:'visible',addEventListener:(_,f)=>listener=f,removeEventListener:()=>{listener=undefined;}};
const refs=[{current:{focus:()=>focus++}},{current:{}}];let i=0,cleanup;
const fake={...React,useRef:()=>refs[i++],useEffect:f=>{cleanup=f();}};
const node=load(fake,()=>{cues++;return ()=>stopped++;}).ReportPreview({name:'طالب تجريبي',onClose:()=>closed++});
assert.equal(focus,1);assert.equal(cues,1);node.props.children[2].props.onClick();assert.equal(closed,1);document.visibilityState='hidden';listener();assert.equal(stopped,1);cleanup();assert.equal(listener,undefined);delete global.document;
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h(ReportPreview,{name:'طالب تجريبي '+ 'أ'.repeat(80),onClose:()=>{}},h('p',{'data-m87-fixture':''},'12 · 30 · 3 · 0'))));
assert.ok(html.includes('data-m87-preview')&&html.includes('tabindex="-1"')&&html.includes('12 · 30 · 3 · 0'));
const source=readFileSync('src/components/ReportsPanel.tsx','utf8');
for(const token of ['<ReportPreview key={reportPreviewKey(detail.studentId,detail.start,detail.end)}','onClose={closeDetail}','await individualReport','seq===generation.current','previewTrigger.current=trigger','restorePreviewFocus.current=previewTrigger.current','if(target?.isConnected&&!target.disabled)target.focus()','generation.current++;setDetail(null);setBusy(false);','<AchievementReportFrame start={detail.start} end={detail.end} values={detail} individual>','<ReportMessages key={name+detail.start+detail.end}','detail.recitations.map','<ReportExportButton kind="csv"'])assert.ok(source.includes(token),token);
const css=['src/mishkat.css','src/m87-report-preview.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m87-preview-cue'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m87-preview-cue');
  await page.waitForFunction(()=>document.querySelector('.m87-preview-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m87-preview-cue').dataset.m40Motion);
  assert.equal(await page.locator('[data-m87-fixture]').textContent(),'12 · 30 · 3 · 0');
  for(const el of await page.locator('.m87-preview,.m87-preview-head,.m87-preview-close').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,h:r.height,w:r.width,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1&&(g.tag!=='BUTTON'||g.h>=44&&g.w>=44),JSON.stringify({width,theme,...g}));}
  await page.locator('[data-m87-heading]').focus();assert.ok(await page.locator('[data-m87-heading]').evaluate(e=>e===document.activeElement));await page.getByRole('button',{name:'إغلاق معاينة التقرير'}).focus();assert.ok(await page.getByRole('button',{name:'إغلاق معاينة التقرير'}).evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m87-preview-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m87-preview-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference',media:'print'});assert.ok(await page.locator('.m87-preview-close').evaluateAll(es=>es.every(e=>getComputedStyle(e).display==='none')));await page.emulateMedia({media:'screen'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M87 preview identity, content, RTL, focus, GSAP/native and print: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
