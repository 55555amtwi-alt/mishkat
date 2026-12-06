import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/AssistantWindow.tsx'),motion=transpile('src/lib/assistant-window-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/assistant-window-motion')return {animateAssistantWindow:animate};if(n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:()=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'M6 6l12 12M18 6 6 18'}))};throw Error(n)});return ex.AssistantWindow;};
const C=load(React);
let focus=0,closed=0,animated=0,stopped=0,i=0,cleanup;const refs=[{current:{}},{current:{focus:()=>focus++}}];
const F=load({...React,useRef:()=>refs[i++],useEffect:f=>{cleanup=f();}},()=>{animated++;return ()=>stopped++;});
const node=F({onClose:()=>closed++,children:'test'});assert.equal(focus,1);assert.equal(animated,1);
const key=(k,composing=false,prevented=false)=>node.props.onKeyDown({key:k,defaultPrevented:prevented,nativeEvent:{isComposing:composing},preventDefault(){},stopPropagation(){}});
key('Enter');key('Escape',true);key('Escape',false,true);assert.equal(closed,0);key('Escape');assert.equal(closed,1);node.props.children[0].props.children[1].props.onClick();assert.equal(closed,2);cleanup();assert.equal(stopped,1);
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},h('div',{className:'mishkat-assistant'},h('button',{className:'assistant-fab','aria-expanded':true,'aria-controls':'m95-assistant-window'},'مشكاة'),h(C,{onClose:()=>{}},h('form',null,h('textarea',{placeholder:'سؤال تجريبي'}),h('button',{className:'primary'},'إرسال السؤال'))))));
assert.ok(html.includes('role="dialog"')&&html.includes('aria-modal="false"')&&html.includes('aria-labelledby="m95-assistant-title"'));
const src=readFileSync('src/components/MishkatAssistant.tsx','utf8'),polish=readFileSync('src/lib/ui-motion.ts','utf8');
for(const token of ['<AssistantWindow onClose={closeAssistant}>','</AssistantWindow>','ref={launcherRef}','aria-controls={open?\'m95-assistant-window\':undefined}','launcherRef.current?.focus({preventScroll:true})','useAssistantIconMotion(open)','onClick={()=>setOpen(v=>!v)}','developmentAlerts()','60000','assistantStatus()','developmentRequests()','askMishkat({data:{question:q,useAI:external}})','status.aiConfigured','status?.canRequest','status.owner','الموافقة لا تنشرها تلقائيًا'])assert.ok(src.includes(token),token);
assert.ok(polish.includes('.assistant-dialog:not([data-m95-window])'));
const css=['src/mishkat.css','src/m94-assistant-icon.css','src/m95-assistant-window.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:700},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.animateAssistantWindow(document.querySelector('[data-m95-window]'))};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const panel=page.getByRole('dialog',{name:'مشكاة · مساعد الموقع'}),close=page.getByRole('button',{name:'إغلاق',exact:true});
  await page.waitForFunction(()=>document.querySelector('[data-m95-window]').dataset.m95Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m95-window]').dataset.m95Motion);
  assert.equal(await panel.evaluate(e=>getComputedStyle(e).animationName),'none');
  for(const el of [panel,close,page.locator('.assistant-fab')]){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,h:r.height,w:r.width,l:r.left,r:r.right,t:r.top,b:r.bottom,v:innerWidth,vh:innerHeight,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.t>=-1&&g.b<=g.vh+1&&g.sw<=g.cw+1&&(g.tag!=='BUTTON'||g.h>=44&&g.w>=44),JSON.stringify({width,theme,...g}));}
  await page.locator('#m95-assistant-title').focus();assert.ok(await page.locator('#m95-assistant-title').evaluate(e=>e===document.activeElement));await close.focus();assert.ok(await close.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m95-window]').dataset.m95Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m95-window]').dataset.m95Motion);await page.evaluate(()=>window.play());assert.equal(await panel.getAttribute('data-m95-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M95 dialog geometry, keyboard focus, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
