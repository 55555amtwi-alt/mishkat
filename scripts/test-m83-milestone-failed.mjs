import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/MilestoneFailed.tsx'),motion=transpile('src/lib/account-selection-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion')return {bindSelectionMotion:animate};if(n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'M12 6v15M2 4h8l2 2 2-2h8v15h-8l-2 2-2-2H2z',fill:'none',stroke:'currentColor'}))};throw Error(n)});return ex;};
const {MilestoneFailed,isRecordedFailure}=load(React);
for(const result of [null,'failed','absent','passed'])for(const cancelled of [true,false]){const expected=result==='failed'&&!cancelled;assert.equal(isRecordedFailure(result,cancelled),expected);const s=renderToStaticMarkup(h(MilestoneFailed,{result,cancelled}));assert.equal(s.includes('لم يجتز المرحلية'),expected);assert.equal(s.includes('نتيجة الاختبار المسجلة: راسب'),expected);}
const render=()=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('article',{className:'staff-person exam-card'},h(MilestoneFailed,{result:'failed'}))));
const source=readFileSync('src/components/MilestoneExams.tsx','utf8');for(const token of ['<MilestoneFailed result={e.result} cancelled={!!e.cancelled_at}/>','<MilestonePassed result={e.result} cancelled={!!e.cancelled_at}/>','await recordExamResult','resultEdits[e.id]?.result','عدم الحضور حالة منفصلة عن الرسوب','confirmExamNotice','MessageCopyButton'])assert.ok(source.includes(token),token);
let previous={current:true},cue={current:{}},effects=[],i=0,calls=0,cleanups=0,listener;
global.document={visibilityState:'visible',addEventListener:(_,f)=>listener=f,removeEventListener:()=>listener=undefined};
const fake={...React,useRef:()=>[previous,cue][i++],useEffect:fn=>effects.push(fn)};
const F=load(fake,(_target,kind)=>{assert.equal(kind,'count');calls++;return ()=>cleanups++;}).MilestoneFailed;
let cleanup;
function commit(result,cancelled=false){i=0;effects=[];F({result,cancelled});cleanup?.();cleanup=effects[0]();}
commit('failed');assert.equal(calls,0);commit('passed');commit('failed');assert.equal(calls,1);document.visibilityState='hidden';listener();assert.equal(cleanups,1);document.visibilityState='visible';commit('failed');assert.equal(calls,1);commit('absent');commit('failed',true);assert.equal(calls,1);delete global.document;
const css=['src/mishkat.css','src/m83-milestone-failed.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(render());await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m83-failed-cue'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m83-failed-cue');
  await page.waitForFunction(()=>document.querySelector('.m83-failed-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m83-failed-cue').dataset.m40Motion);
  const g=await page.locator('[data-m83-failed]').evaluate(e=>{const r=e.getBoundingClientRect();return {h:r.height,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.h>=44&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m83-failed-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m83-failed-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M83 recorded non-pass, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
