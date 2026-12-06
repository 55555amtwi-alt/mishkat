import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/AssistantWaiting.tsx'),motion=transpile('src/lib/assistant-waiting-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/assistant-waiting-motion')return {animateAssistantWaiting:animate};if(n.endsWith('.css'))return {};throw Error(n)});return ex;};
const {AssistantWaiting:C,AssistantWaitingStatus:S}=load(React);
assert.ok(renderToStaticMarkup(h(S,{waiting:true})).includes('جارٍ انتظار رد المساعد'));assert.ok(!renderToStaticMarkup(h(S,{waiting:false})).includes('جارٍ انتظار'));
let calls=0,stopped=0,cleanup;const F=load({...React,useRef:()=>({current:{}}),useEffect:f=>{cleanup=f();}},()=>{calls++;return ()=>stopped++;}).AssistantWaiting;F();assert.equal(calls,1);cleanup();assert.equal(stopped,1);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'assistant-dialog m95-assistant-window'},h(S,{waiting:true}),h('button',{className:'primary assistant-send',disabled:true,'aria-busy':true},h(C),'جارٍ تجهيز الإجابة'))));
assert.ok(html.includes('role="status"')&&html.includes('aria-busy="true"')&&html.includes('disabled=""'));
const src=readFileSync('src/components/MishkatAssistant.tsx','utf8'),server=readFileSync('src/lib/assistant.functions.ts','utf8');
for(const token of ['<AssistantWaitingStatus waiting={answerPending}/>','answerPending?<AssistantWaiting/>','aria-busy={answerPending}','disabled={busy}','busy?','if(actionLock.current)return','actionLock.current=true','actionLock.current=false','setAnswerPending(true)','setAnswerPending(false)','askMishkat({data:{question:q,useAI:external}})','appendAssistantResponse(v,response)','تعذر الإجابة','60000'])assert.ok(src.includes(token),token);
assert.ok(server.includes('store:false'));assert.ok(server.includes('safeQuestion(x.question)'));
const css=['src/mishkat.css','src/m95-assistant-window.css','src/m97-assistant-loading.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.animateAssistantWaiting(document.querySelector('.m97-waiting-dots'))};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m97-waiting-dots'),button=page.getByRole('button',{name:'جارٍ تجهيز الإجابة'});
  await page.waitForFunction(()=>document.querySelector('.m97-waiting-dots').dataset.m97Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m97-waiting-dots').dataset.m97Motion);
  assert.equal(await cue.locator('i').count(),3);assert.ok(await button.isDisabled());assert.equal(await button.getAttribute('aria-busy'),'true');assert.ok((await page.getByRole('status').textContent()).includes('جارٍ انتظار'));
  const g=await button.evaluate(e=>{const r=e.getBoundingClientRect();return {h:r.height,w:r.width,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.h>=44&&g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m97-waiting-dots').dataset.m97Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m97-waiting-dots').dataset.m97Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m97-motion'),null);
  assert.ok(await cue.locator('i').evaluateAll(es=>es.every(e=>getComputedStyle(e).animationName==='none')));
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M97 actual waiting, bounded animation, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
