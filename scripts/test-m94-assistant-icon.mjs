import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/components/useAssistantIconMotion.ts'),motion=transpile('src/lib/account-selection-motion.ts'),h=React.createElement;
const load=(react,animate=()=>{})=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='react')return react;if(n==='../lib/account-selection-motion')return {bindSelectionMotion:animate};if(n.endsWith('.css'))return {};throw Error(n)});return ex;};
const {assistantLauncherLabel}=load(React);
assert.equal(assistantLauncherLabel(false,0),'فتح مساعد مشكاة');assert.equal(assistantLauncherLabel(true,0),'إغلاق مساعد مشكاة');assert.ok(assistantLauncherLabel(false,5).includes('5 إشعار تطوير غير مقروء'));
let previous={current:false},cue={current:{}},i=0,effects=[],calls=0,stopped=0,listener;
global.document={visibilityState:'visible',addEventListener:(_,f)=>listener=f,removeEventListener:()=>listener=undefined};
const fake={...React,useRef:()=>[cue,previous][i++],useEffect:f=>effects.push(f)};
const F=load(fake,()=>{calls++;return ()=>stopped++;}).useAssistantIconMotion;
let cleanup;function commit(open){i=0;effects=[];assert.equal(F(open),cue);cleanup?.();cleanup=effects[0]();}
commit(false);assert.equal(calls,0);commit(true);assert.equal(calls,1);document.visibilityState='hidden';listener();assert.equal(stopped,1);document.visibilityState='visible';commit(true);assert.equal(calls,1);commit(false);assert.equal(calls,2);cleanup?.();delete global.document;
const fixture=(open,unread)=>h('div',{className:'mishkat-assistant'},h('button',{type:'button',className:'assistant-fab','aria-label':assistantLauncherLabel(open,unread),'aria-expanded':open},h('span',{className:'assistant-toggle-motion m94-assistant-cue','aria-hidden':true},h('svg',{className:'ui-icon',viewBox:'0 0 24 24'},h('path',{d:'M12 5v15M3 4h18v15H3z'}))),'مشكاة',unread>0?h('span',{className:'assistant-count','aria-hidden':true},unread):null));
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},fixture(false,3)));
assert.ok(html.includes('aria-expanded="false"')&&html.includes('3 إشعار تطوير غير مقروء'));
const src=readFileSync('src/components/MishkatAssistant.tsx','utf8'),route=readFileSync('src/routes/index.tsx','utf8');
for(const token of ['useAssistantIconMotion(open)','aria-label={assistantLauncherLabel(open,unread)}','aria-expanded={open}','onClick={()=>setOpen(v=>!v)}','ref={assistantCue}','name={open?\'close\':\'book\'}','unread>0','developmentAlerts()','60000','if(document.hidden||running)return','assistantStatus()','developmentRequests()','askMishkat({data:{question:q,useAI:external}})','status.aiConfigured','status?.canRequest','status.owner','الموافقة لا تنشرها تلقائيًا'])assert.ok(src.includes(token),token);
assert.ok(route.includes("user?.policyAccepted&&user.role!=='student'&&view!=='rolePreview'&&<MishkatAssistant key={user.complexId+':'+user.username}/>"));
const css=['src/mishkat.css','src/m94-assistant-icon.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.bindSelectionMotion(document.querySelector('.m94-assistant-cue'),'count')};window.cancel=()=>stop?.();},motion);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const cue=page.locator('.m94-assistant-cue'),b=page.getByRole('button',{name:assistantLauncherLabel(false,3)});
  await page.waitForFunction(()=>document.querySelector('.m94-assistant-cue').dataset.m40Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('.m94-assistant-cue').dataset.m40Motion);
  assert.equal(await cue.evaluate(e=>getComputedStyle(e).animationName),'none');assert.equal(await page.locator('.assistant-count').textContent(),'3');
  const g=await b.evaluate(e=>{const r=e.getBoundingClientRect();return {h:r.height,w:r.width,l:r.left,r:r.right,t:r.top,b:r.bottom,v:innerWidth,vh:innerHeight,sw:e.scrollWidth,cw:e.clientWidth}});assert.ok(g.h>=44&&g.w>=44&&g.l>=-1&&g.r<=g.v+1&&g.t>=-1&&g.b<=g.vh+1&&g.sw<=g.cw+1,JSON.stringify({width,theme,...g}));
  await b.focus();assert.ok(await b.evaluate(e=>e===document.activeElement));await b.evaluate(e=>{e.dataset.clicks='0';e.onclick=()=>e.dataset.clicks=String(Number(e.dataset.clicks)+1)});await b.press('Space');await b.press('Enter');assert.equal(await b.getAttribute('data-clicks'),'2');
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('.m94-assistant-cue').dataset.m40Motion==='native');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.m94-assistant-cue').dataset.m40Motion);await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m40-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});console.log('M94 launcher, existing count, RTL, keyboard, GSAP/native and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
