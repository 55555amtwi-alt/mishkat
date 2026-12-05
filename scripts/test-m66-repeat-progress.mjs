import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/HifzRepeatProgress.tsx');
const listening=load(transpile('src/lib/hifz-listening.ts'),n=>{throw Error(n);});
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/hifz-listening')return listening;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('svg',{className:'ui-icon'})};throw Error(n);};
const {HifzRepeatProgress}=load(code,n=>resolve(React,n)),h=React.createElement;
const render=(completed,repeat)=>renderToStaticMarkup(h(HifzRepeatProgress,{completed,repeat,verseKey:'112:2'}));
for(const repeat of [1,3,5,20])for(let n=0;n<=repeat;n++){const s=render(n,repeat);assert.ok(s.includes('data-completed-repeats="'+n+'"'));assert.equal((s.match(/data-m66-segment="done"/g)||[]).length,n);assert.equal((s.match(/data-m66-segment="remaining"/g)||[]).length,repeat-n);}
assert.ok(!render(21,20).includes('<progress'));assert.ok(!render(0,0).includes('<progress'));
let effect,played=0,cleaned=0,cursor=0,cleanup;const refs=[];
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {HifzRepeatProgress:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
function step(completed,repeat=3,verseKey='112:2'){cleanup?.();cursor=0;invoke({completed,repeat,verseKey});refs[0].current={};cleanup=effect();}
step(0);assert.equal(played,0);step(1);assert.equal(played,1);step(2);assert.equal(cleaned,1);assert.equal(played,2);step(0);assert.equal(played,2);step(1,3,'112:3');assert.equal(played,2);step(2,5,'112:3');assert.equal(played,2);
const source=readFileSync('src/components/HifzReader.tsx','utf8');
for(const token of ['<HifzRepeatProgress completed={completedRepeats} repeat={repeat} verseKey={surah+\':\'+verse}/>','data-m66-repeat-setup=""','HIFZ_REPEAT_PRESETS.map','data-repeat-value={repeat}','repeat<=MIN_HIFZ_REPEAT','repeat>=MAX_HIFZ_REPEAT','boundedHifzRepeat(repeat-1)','boundedHifzRepeat(repeat+1)','nextHifzAudio(kind,index.current,to,remaining.current,repeat)','setCompletedRepeats(repeat-next.remaining)','setCompletedRepeats(0);void playAt(next.ayah,token)','setCompletedRepeats(repeat)','!a.ended','<HifzAudioStatus phase={audioPhase}/>'])assert.ok(source.includes(token),token);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'hifz-study'},h(HifzRepeatProgress,{completed:5,repeat:20,verseKey:'112:2'}),h('fieldset',{className:'hifz-repeat-card','data-m66-repeat-setup':''},h('legend',null,'تكرار كل آية'),h('div',{className:'hifz-repeat-stepper'},h('button',{className:'plain'},'−'),h('div',{className:'hifz-repeat-value'},h('strong',null,'20')),h('button',{className:'plain',disabled:true},'+')),h('div',{className:'hifz-repeat-presets'},...listening.HIFZ_REPEAT_PRESETS.map(n=>h('button',{key:n,className:'plain'},n)))))));
const css=['src/mishkat.css','src/m66-repeat-progress.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m66-cue]'),'count')};window.cancel=()=>stop?.();},motion);
 const cue=page.locator('[data-m66-cue]'),count=page.locator('[data-completed-repeats]');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m66-cue]').dataset.m40Motion==='gsap');assert.equal(await count.innerText(),'5 / 20');await page.waitForFunction(()=>!document.querySelector('[data-m66-cue]').dataset.m40Motion);
  assert.equal(await page.locator('[data-m66-segment=done]').count(),5);assert.equal(await page.locator('progress').getAttribute('value'),'5');
  for(const el of await page.locator('[data-m66-repeat],fieldset,button').all())assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1&&(e.tagName!=='BUTTON'||r.height>=44);}));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m66-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m66-cue]').dataset.m40Motion);assert.equal(await cue.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await cue.getAttribute('data-m40-motion'),null);
  console.log('M66 exact per-ayah repeat count, reset, bounds, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
