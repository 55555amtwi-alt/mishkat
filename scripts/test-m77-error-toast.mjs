import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/lib/error-toast-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement,ex={};
new Function('exports','require',transpile('src/components/OperationToasts.tsx'))(ex,n=>{if(n==='./ToastDuration')return {ToastDuration:()=>null};if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/error-toast-motion'||n==='../lib/success-toast-motion'||n==='../lib/toasts'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:({name})=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:name==='check'?'m5 12 4 4L19 6':'M12 7v6m0 4h.01',stroke:'currentColor',fill:'none'}))};throw Error(n)});
const success=renderToStaticMarkup(h(ex.ToastSymbol,{error:false})),error=renderToStaticMarkup(h(ex.ToastSymbol,{error:true}));
assert.ok(error.includes('data-m77-error'));assert.ok(!success.includes('data-m77-error'));assert.ok(success.includes('data-m76-success'));
const source=readFileSync('src/components/OperationToasts.tsx','utf8');for(const token of ["error?animateErrorToast(ref.current):animateSuccessToast(ref.current)","role={i.kind==='error'?'alert':'status'}",'window.addEventListener(toastEvent,receive)','expires:started+d.duration','[scope]','<ToastDuration started={i.started} expires={i.expires}/>','setItems(old=>old.filter(x=>x.id!==i.id))'])assert.ok(source.includes(token),token);
const css=['src/mishkat.css','src/m76-success-toast.css','src/m77-error-toast.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent('<main class="mishkat light" dir="rtl"><div class="operation-toasts"><article class="operation-toast toast-error" role="alert">'+error+'<div class="toast-copy"><strong>تعذر التنفيذ</strong><span>تعذر حفظ البيانات '+ 'A'.repeat(100)+'</span></div><button class="toast-close" aria-label="إغلاق التنبيه">×</button></article><article class="operation-toast toast-success" role="status">'+success+'<div class="toast-copy">تم بنجاح</div></article></div></main>');await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.animateErrorToast(document.querySelector('[data-m77-error]'))};window.cancel=()=>stop?.();},code);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m77-error]').dataset.m77Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m77-error]').dataset.m77Motion);
  assert.equal(await page.locator('[data-m76-success]').getAttribute('data-m77-motion'),null);
  await page.locator('.toast-error').evaluate(async e=>{await Promise.all(e.getAnimations().filter(a=>a.effect?.target===e&&a.playState==='running').map(a=>a.finished.catch(()=>{})));});
  for(const el of await page.locator('.toast-error,.toast-error .toast-close,.toast-error .toast-copy').all()){const g=await el.evaluate(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,w:r.width,h:r.height,l:r.left,r:r.right,sw:e.scrollWidth,cw:e.clientWidth,v:innerWidth}});assert.ok(g.w>0&&g.l>=-1&&g.r<=g.v+1&&g.sw<=g.cw+1&&(g.tag!=='BUTTON'||g.h>=44&&g.w>=44),JSON.stringify({width,theme,...g}));}
  await page.getByRole('button',{name:'إغلاق التنبيه'}).focus();assert.ok(await page.locator('.toast-close').evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m77-error]').dataset.m77Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m77-error]').dataset.m77Motion);
  await page.evaluate(()=>window.play());assert.equal(await page.locator('[data-m77-error]').getAttribute('data-m77-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});
  console.log('M77 error-only motion, RTL, GSAP/native, close and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
