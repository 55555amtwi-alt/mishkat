import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/lib/toast-duration-motion.ts'),ex={};new Function('exports','require',code)(ex,()=>({}));
for(const [start,end,now,ms,fraction] of [[1000,6000,0,5000,1],[1000,6000,3500,2500,.5],[1000,6000,6000,0,0],[1000,6000,7000,0,0],[1000,1000,1000,0,0]])assert.deepEqual(ex.toastRemaining(start,end,now),{ms,fraction});
const jsx=await import('react/jsx-runtime'),h=React.createElement,comp={};
new Function('exports','require',transpile('src/components/ToastDuration.tsx'))(comp,n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/toast-duration-motion'||n.endsWith('.css'))return {};throw Error(n)});
const markup=renderToStaticMarkup(h(comp.ToastDuration,{started:Date.now()-1000,expires:Date.now()+4000}));assert.ok(markup.includes('data-m78-duration'));assert.ok(markup.includes('aria-hidden="true"'));assert.ok(markup.includes('animation-duration:'));
const source=readFileSync('src/components/OperationToasts.tsx','utf8');for(const token of ['<ToastDuration started={i.started} expires={i.expires}/>','expires:started+d.duration','items[0].expires-Date.now()','setItems(old=>old.filter(x=>x.id!==i.id))','[scope]'])assert.ok(source.includes(token),token);
const css=['src/mishkat.css','src/m76-success-toast.css','src/m77-error-toast.css','src/m78-toast-duration.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent('<main class="mishkat light" dir="rtl"><div class="operation-toasts"><article class="operation-toast toast-success"><div class="toast-copy">تم بنجاح</div>'+markup+'</article></div></main>');await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();const now=Date.now();window.deadline=now+2000;stop=ex.bindToastDuration(document.querySelector('[data-m78-duration] i'),now-2000,window.deadline)};window.cancel=()=>stop?.();window.fraction=()=>{const t=getComputedStyle(document.querySelector('[data-m78-duration] i')).transform;return t==='none'?1:new DOMMatrix(t).a;};},code);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  const el=page.locator('[data-m78-duration] i');
  await page.waitForFunction(()=>document.querySelector('[data-m78-duration] i').dataset.m78Engine==='gsap');assert.ok(await page.evaluate(()=>window.fraction()<=.51&&window.fraction()>=.2));
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('[data-m78-duration] i').dataset.m78Engine==='static');const fraction=await page.evaluate(()=>window.fraction());assert.ok(fraction<=.51&&fraction>=0);assert.equal(await el.evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>document.querySelector('[data-m78-duration] i').dataset.m78Engine==='gsap');assert.ok(await page.evaluate(()=>window.fraction()<=.51));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m78-duration] i').dataset.m78Engine==='native');assert.ok(await page.evaluate(()=>window.fraction()<=.51));
  await page.locator('.operation-toast').evaluate(async e=>{await Promise.all(e.getAnimations().filter(a=>a.effect?.target===e&&a.playState==='running').map(a=>a.finished.catch(()=>{})));});
  const g=await page.locator('[data-m78-duration]').evaluate(e=>{const r=e.getBoundingClientRect();return {w:r.width,l:r.left,r:r.right,h:r.height,v:innerWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.h>=4,JSON.stringify({width,theme,...g}));
  await page.evaluate(()=>window.cancel());assert.equal(await el.getAttribute('data-m78-engine'),null);
  console.log('M78 remaining deadline, GSAP/native, reduced motion and RTL: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
