import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const jsx=await import('react/jsx-runtime'),motion=transpile('src/lib/account-selection-motion.ts'),code=transpile('src/components/RecitationPlayButton.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-selection-motion'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:({name})=>React.createElement('span',{className:'ui-icon','data-icon':name},'•')};throw Error(n);};
const {RecitationPlayButton}=load(code,n=>resolve(React,n));
const h=React.createElement,props={playing:false,starting:false,disabled:false,onClick(){}};
const render=p=>renderToStaticMarkup(h(RecitationPlayButton,{...props,...p}));
assert.ok(render({}).includes('data-m64-play="idle"'));
assert.ok(render({starting:true,disabled:true}).includes('إلغاء بدء التلاوة'));assert.ok(!render({starting:true,disabled:true}).includes('disabled=""'));
assert.ok(render({playing:true}).includes('data-icon="pause"'));assert.ok(render({disabled:true}).includes('disabled=""'));
let effect,played=0,cleaned=0,cursor=0,cleanup;const refs=[];
const mock={...React,useRef(v){const i=cursor++;return refs[i]??(refs[i]={current:v});},useEffect(fn){effect=fn;}};
const {RecitationPlayButton:invoke}=load(code,n=>n==='../lib/account-selection-motion'?{bindSelectionMotion(){played++;return()=>cleaned++;}}:resolve(mock,n));
function step(p){cleanup?.();cursor=0;invoke({...props,...p});refs[0].current={};cleanup=effect();}
step({});assert.equal(played,0);step({starting:true});assert.equal(played,0);step({playing:true});assert.equal(played,1);step({});assert.equal(cleaned,1);assert.equal(played,2);
const source=readFileSync('src/components/HifzReader.tsx','utf8');
for(const t of ['<RecitationPlayButton playing={playing} starting={starting} disabled={!current} onClick={play}/>','[starting,setStarting]=useState(false)','audio.current?.pause();setStarting(false);setPlaying(false)','setStarting(true);setPlaying(false);a.src=url','await a.play();if(token===run.current&&live.current&&activeRun.current===token){setStarting(false);setPlaying(true);}','if(activeRun.current!==null){stop();return;}','nextHifzAudio(kind,index.current,to,remaining.current,repeat)','remaining.current=next.remaining','a.currentTime=0','hifzAudioUrl(reciter,surah,n,v.number)','onEnded={ended}','const writer=demo?onDemoMark:onMark'])assert.ok(source.includes(t),t);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'reader'},h('div',{className:'actions'},h(RecitationPlayButton,{...props,playing:true}),h('button',{className:'plain'},'إعادة النطاق من البداية')),h('div',{className:'actions'},h(RecitationPlayButton,{...props,starting:true}),h(RecitationPlayButton,{...props,disabled:true})))));
const css=['src/mishkat.css','src/m64-play-button.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('[data-m64-play=playing] [data-m64-cue]'),'check')};window.cancel=()=>stop?.();},motion);
 const button=page.locator('[data-m64-play=playing]'),cue=button.locator('[data-m64-cue]'),pending=page.locator('[data-m64-play=starting]');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m64-play=playing] [data-m64-cue]').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m64-play=playing] [data-m64-cue]').dataset.m40Motion);
  assert.ok(await pending.isEnabled());assert.equal(await pending.getAttribute('aria-busy'),'true');assert.ok(await page.locator('[data-m64-play=idle]').isDisabled());
  for(const b of await page.locator('[data-m64-play]').all())assert.ok(await b.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=-1&&r.right<=innerWidth+1;}));
  await button.focus();assert.ok(await button.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m64-play=playing] [data-m64-cue]').dataset.m40Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m64-play=playing] [data-m64-cue]').dataset.m40Motion);assert.equal(await cue.evaluate(e=>getComputedStyle(e).transform),'none');assert.equal(await pending.locator('[data-m64-cue]').evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});assert.equal(await cue.getAttribute('data-m40-motion'),null);
  console.log('M64 playback action, pending cancellation, GSAP/native, RTL and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
