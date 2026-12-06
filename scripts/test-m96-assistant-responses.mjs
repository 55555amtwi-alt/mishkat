import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const code=transpile('src/components/AssistantResponse.tsx'),motion=transpile('src/lib/assistant-response-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/assistant-response-motion')return {animateAssistantResponse:animate};if(n.endsWith('.css'))return {};throw Error(n)});return ex;};
const {AssistantResponseCard:C,appendAssistantResponse}=load(React);
const message=id=>({id,q:'سؤال '+id,a:'إجابة '+id+'\n'+('نص طويل '.repeat(8))+'<script>test</script>',source:id%2?'ai':'guide'});
let history=[];for(let i=1;i<=12;i++)history=appendAssistantResponse(history,message(i));assert.deepEqual(history.map(m=>m.id),[3,4,5,6,7,8,9,10,11,12]);
const previous={current:0},card={},root={current:{querySelector:()=>card}};let i=0,effects=[],calls=0,stopped=0,cleanup;
const F=load({...React,useRef:()=>[root,previous][i++],useEffect:f=>effects.push(f)},()=>{calls++;return ()=>stopped++;}).useAssistantResponseMotion;
function commit(messages,active=true){i=0;effects=[];assert.equal(F(messages,active),root);cleanup?.();cleanup=effects[0]();}
commit([]);assert.equal(calls,0);commit([message(1)]);assert.equal(calls,1);commit([message(1)]);assert.equal(calls,1);root.current=null;commit([message(2)]);assert.equal(calls,1);root.current={querySelector:()=>card};commit([message(2)]);assert.equal(calls,1);commit(history);assert.equal(calls,2);commit(history,false);assert.equal(stopped,2);commit(history,true);assert.equal(calls,2);commit([message(13)],false);commit([message(13)],true);assert.equal(calls,2);cleanup?.();
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('section',{className:'assistant-dialog'},h(C,{message:message(11)}),h(C,{message:message(12)}))));
assert.ok(html.includes('إجابة الذكاء الاصطناعي')&&html.includes('الدليل المحلي أو رسالة الخدمة')&&html.includes('&lt;script&gt;test&lt;/script&gt;'));
const src=readFileSync('src/components/MishkatAssistant.tsx','utf8'),polish=readFileSync('src/lib/ui-motion.ts','utf8'),server=readFileSync('src/lib/assistant.functions.ts','utf8');
for(const token of ["useAssistantResponseMotion(messages,open&&mode==='chat'&&!!status)",'ref={responseRoot}','<AssistantResponseCard key={m.id} message={m}/>','const response={id:++responseSequence.current,q,a:a.answer,source:a.source}','appendAssistantResponse(v,response)','askMishkat({data:{question:q,useAI:external}})','status.aiConfigured','setQuestion(\'\')','تعذر الإجابة','<AssistantWindow onClose={closeAssistant}>','developmentAlerts()','60000'])assert.ok(src.includes(token),token);
assert.ok(polish.includes('.assistant-answer:not([data-m96-response])'));assert.ok(server.includes('store:false'));assert.ok(server.includes('safeQuestion(x.question)'));
const css=['src/mishkat.css','src/m95-assistant-window.css','src/m96-assistant-responses.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();const el=document.querySelector('[data-m96-response="12"]');el.scrollIntoView({block:'nearest'});stop=ex.animateAssistantResponse(el)};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const card=page.locator('[data-m96-response="12"]'),older=page.locator('[data-m96-response="11"]');
  await page.waitForFunction(()=>document.querySelector('[data-m96-response="12"]').dataset.m96Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m96-response="12"]').dataset.m96Motion);
  assert.equal(await older.getAttribute('data-m96-motion'),null);assert.equal(await card.locator('.monitor-text').textContent(),message(12).a);assert.equal(await card.evaluate(e=>getComputedStyle(e).animationName),'none');assert.equal(await card.locator('.monitor-text').evaluate(e=>getComputedStyle(e).animationName),'none');
  for(const el of [card,card.locator('.monitor-text')]){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {w:r.width,l:r.left,r:r.right,v:innerWidth,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));}
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m96-response="12"]').dataset.m96Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m96-response="12"]').dataset.m96Motion);await page.evaluate(()=>window.play());assert.equal(await card.getAttribute('data-m96-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M96 stable IDs, exact text, RTL, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
