import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/MilestonePassed.tsx'),motion=transpile('src/lib/success-toast-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/success-toast-motion')return {animateSuccessToast:animate};if(n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'m5 12 4 4L19 6',stroke:'currentColor',fill:'none'}))};throw Error(n)});return ex;};
const {MilestonePassed,isRecordedPass}=load(React);
for(const result of [null,'failed','absent','passed'])for(const cancelled of [true,false]){const expected=result==='passed'&&!cancelled;assert.equal(isRecordedPass(result,cancelled),expected);assert.equal(renderToStaticMarkup(h(MilestonePassed,{result,cancelled})).includes('اجتاز المرحلية'),expected);}
const render=()=>renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('article',{className:'staff-person exam-card'},h(MilestonePassed,{result:'passed'}))));
const source=readFileSync('src/components/MilestoneExams.tsx','utf8');for(const token of ['<MilestonePassed result={e.result} cancelled={!!e.cancelled_at}/>','await recordExamResult','resultEdits[e.id]?.result','تسجيل النجاح لا ينهي تكليف المرحلية تلقائيًا.','confirmExamNotice','MessageCopyButton'])assert.ok(source.includes(token),token);
let prev={current:true},cue={current:{getBoundingClientRect:()=>({width:32,height:32,bottom:40,top:8})}},effects=[],i=0,calls=0;global.innerHeight=900;
const fake={...React,useRef:()=>[prev,cue][i++],useEffect:fn=>effects.push(fn)};
const F=load(fake,()=>{calls++;}).MilestonePassed;
function commit(result,cancelled=false){i=0;effects=[];F({result,cancelled});effects.forEach(fn=>fn());}
commit('passed');assert.equal(calls,0);commit('failed');commit('passed');assert.equal(calls,1);commit('passed');assert.equal(calls,1);commit('passed',true);assert.equal(calls,1);delete global.innerHeight;
const css=['src/mishkat.css','src/m82-milestone-passed.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(render());await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.animateSuccessToast(document.querySelector('.m82-passed-cue'))};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m82-passed-cue');
  await page.waitForFunction(()=>document.querySelector('.m82-passed-cue').dataset.m76Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m82-passed-cue').dataset.m76Motion);
  assert.equal(await cue.locator('path').evaluate(e=>getComputedStyle(e).strokeDashoffset),'0px');
  const g=await page.locator('[data-m82-passed]').evaluate(e=>{const r=e.getBoundingClientRect();return {h:r.height,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.h>=44&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m82-passed-cue').dataset.m76Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m82-passed-cue').dataset.m76Motion);assert.equal(await cue.locator('path').evaluate(e=>getComputedStyle(e).strokeDashoffset),'0px');await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m76-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M82 recorded pass, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
