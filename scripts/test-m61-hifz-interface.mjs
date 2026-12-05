import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/HifzStage.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',{className:'ui-icon'},'•')};throw Error(n);};
const {HifzStage}=load(code,n=>resolve(React,n));
const h=React.createElement;
const render=(started,demo)=>renderToStaticMarkup(h(HifzStage,{started,demo}));
assert.ok(render(false,false).includes('data-m61-stage="setup"'));assert.ok(render(true,true).includes('data-m61-stage="study"'));assert.ok(render(true,true).includes('معاينة تجريبية'));assert.ok(!render(false,false).includes('معاينة تجريبية'));
let effect,played=0,cleaned=0,cursor=0,cleanup;const refs=[];
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {HifzStage:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
function step(started){cleanup?.();cursor=0;invoke({started,demo:false});refs[0].current={};cleanup=effect();}
step(false);assert.equal(played,0);step(true);assert.equal(played,1);step(false);assert.equal(cleaned,1);assert.equal(played,2);
const source=readFileSync('src/components/HifzReader.tsx','utf8');
for(const t of ['<HifzStage started={started} demo={demo}/>','data-m61-interface=""','useHifzMotion(root,started,kind,repeat)','if(ready&&rangeValid){move(from);setStarted(true);}','stop();setStarted(false);',"parts.map(p=>p.text).join('')!==canonical",'current.text','nextHifzAudio(kind,index.current,to,remaining.current,repeat)','const writer=demo?onDemoMark:onMark','await writer(surah,verse,state)','mushaf&&!hidden','onEnded={ended}'])assert.ok(source.includes(t),t);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'hifz-study','data-m61-interface':''},h(HifzStage,{started:true,demo:true}),h('section',{className:'reader'},h('div',{className:'quran-text'},'نص تجريبي لاختبار الواجهة فقط'),h('div',{className:'actions'},h('button',{className:'plain'},'تعديل خطة الحفظ'),h('button',{className:'primary'},'استمع للتلاوة'))))));
const css=['src/mishkat.css','src/m61-hifz-interface.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m61-cue]'),'count')};window.cancel=()=>stop?.();},motion);
 const cue=page.locator('[data-m61-cue]'),quran=page.locator('.quran-text');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m61-cue]').dataset.m40Motion==='gsap');assert.equal(await quran.evaluate(e=>getComputedStyle(e).transform),'none');await page.waitForFunction(()=>!document.querySelector('[data-m61-cue]').dataset.m40Motion);
  assert.ok((await page.locator('.m61-hifz-steps [aria-current=step]').innerText()).includes('الحفظ والتلاوة'));
  for(const el of await page.locator('.m61-hifz-stage,.m61-hifz-steps li,.reader,.actions button').all())assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1;}));
  await page.getByRole('button',{name:'استمع للتلاوة'}).focus();assert.ok(await page.getByRole('button',{name:'استمع للتلاوة'}).evaluate(e=>e===document.activeElement&&e.getBoundingClientRect().height>=44));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m61-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m61-cue]').dataset.m40Motion);assert.equal(await cue.evaluate(e=>getComputedStyle(e).transform),'none');
  await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await cue.getAttribute('data-m40-motion'),null);
  console.log('M61 interface stage, demo isolation, static text, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
