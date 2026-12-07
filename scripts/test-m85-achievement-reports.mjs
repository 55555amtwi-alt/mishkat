import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/AchievementReportFrame.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement,ex={};
new Function('exports','require',code)(ex,n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'M4 3v17h17M9 16v-4m5 4V8m5 8V5'}))};throw Error(n)});
const {AchievementReportFrame,achievementReportSignature}=ex;
const values={memorizedPages:12,reviewedPages:30,testedMilestones:3,passedMilestones:0,examAttempts:4},start='2026-01-01',end='2026-02-01';
const sig=achievementReportSignature(start,end,values);assert.equal(sig,achievementReportSignature(start,end,{...values}));assert.notEqual(sig,achievementReportSignature(start,end,{...values,examAttempts:5}));assert.notEqual(sig,achievementReportSignature(start,'2026-03-01',values));
const frame=(individual=false)=>h(AchievementReportFrame,{start,end,values,individual},h('div',{'data-m85-fixture':''},Object.values(values).join(' · ')));
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},frame(),frame(true)));
assert.ok(html.includes('data-m85-report="summary"')&&html.includes('data-m85-report="individual"')&&html.includes(start)&&html.includes(end)&&html.includes('12 · 30 · 3 · 0 · 4'));
const source=readFileSync('src/components/ReportsPanel.tsx','utf8');
for(const token of ['<AchievementReportFrame start={report.start} end={report.end} values={achievements}>','<AchievementReportFrame start={detail.start} end={detail.end} values={detail} individual>','<AchievementCards values={achievements}','<AchievementCards values={detail} individual','تكرار المراجعة يُحتسب كل مرة','seq===generation.current','onClick={exportCSV}','window.print()'])assert.ok(source.includes(token),token);
assert.ok(!source.includes('المرحليات خلال الفترة')&&!source.includes('محاولات الاختبار: {achievements.examAttempts}'));
const css=['src/mishkat.css','src/m85-achievement-reports.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m85-report-cue'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m85-report-cue').first();
  await page.waitForFunction(()=>document.querySelector('.m85-report-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m85-report-cue').dataset.m40Motion);
  assert.deepEqual(await page.locator('[data-m85-fixture]').allTextContents(),['12 · 30 · 3 · 0 · 4','12 · 30 · 3 · 0 · 4']);
  for(const el of await page.locator('.m85-report,.m85-report-head').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {w:r.width,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));}
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m85-report-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m85-report-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference',media:'print'});assert.equal(await cue.evaluate(e=>getComputedStyle(e).transform),'none');assert.equal(await page.locator('.m85-report-head').first().evaluate(e=>getComputedStyle(e).breakInside),'avoid');await page.emulateMedia({media:'screen'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M85 report data, RTL, GSAP/native, print and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
