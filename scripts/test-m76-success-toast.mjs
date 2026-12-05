import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const code=transpile('src/lib/success-toast-motion.ts'),jsx=await import('react/jsx-runtime'),h=React.createElement,ex={};
new Function('exports','require',transpile('src/components/OperationToasts.tsx'))(ex,n=>{if(n==='react')return React;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/ui-motion'||n==='../lib/success-toast-motion'||n==='../lib/toasts'||n.endsWith('.css'))return {};if(n==='./Ui')return {UiIcon:({name})=>h('svg',{className:'ui-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:name==='check'?'m5 12 4 4L19 6':'M12 7v6m0 4h.01',stroke:'currentColor',fill:'none'}))};throw Error(n)});
const success=renderToStaticMarkup(h(ex.ToastSymbol,{error:false})),error=renderToStaticMarkup(h(ex.ToastSymbol,{error:true}));
assert.ok(success.includes('data-m76-success'));assert.ok(!error.includes('data-m76-success'));assert.ok(error.includes('toast-symbol-error'));
const source=readFileSync('src/components/OperationToasts.tsx','utf8');for(const token of ["error?animateNoticeIcon(ref.current):animateSuccessToast(ref.current)",'role={i.kind===\'error\'?\'alert\':\'status\'}','window.addEventListener(toastEvent,receive)','expires:started+d.duration','[scope]','animationDuration:i.duration','setItems(old=>old.filter(x=>x.id!==i.id))'])assert.ok(source.includes(token),token);
const css=['src/mishkat.css','src/m76-success-toast.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent('<main class="mishkat light" dir="rtl"><div class="operation-toasts"><article class="operation-toast toast-success" role="status">'+success+'<div class="toast-copy"><strong>تم بنجاح</strong><span>تم حفظ التقدم '+ 'A'.repeat(100)+'</span></div><button class="toast-close" aria-label="إغلاق التنبيه">×</button></article><article class="operation-toast toast-error" role="alert">'+error+'<div class="toast-copy">تعذر التنفيذ</div></article></div></main>');await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,()=>({motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)}));let stop;window.play=()=>{stop?.();stop=ex.animateSuccessToast(document.querySelector('[data-m76-success]'))};window.cancel=()=>stop?.();},code);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play()},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m76-success]').dataset.m76Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m76-success]').dataset.m76Motion);
  assert.equal(await page.locator('.toast-symbol-error').getAttribute('data-m76-motion'),null);
  const cue=page.locator('[data-m76-success]'),path=cue.locator('path');assert.equal(await path.evaluate(e=>getComputedStyle(e).strokeDashoffset),'0px');
  for(const el of await page.locator('.toast-success,.toast-success .toast-close,.toast-success .toast-copy').all())assert.ok(await el.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1&&(e.tagName!=='BUTTON'||r.height>=44&&r.width>=44)}));
  await page.getByRole('button',{name:'إغلاق التنبيه'}).focus();assert.ok(await page.locator('.toast-close').evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>{window.fallback=true;window.play()});await page.waitForFunction(()=>document.querySelector('[data-m76-success]').dataset.m76Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m76-success]').dataset.m76Motion);assert.equal(await path.evaluate(e=>getComputedStyle(e).strokeDashoffset),'0px');
  await page.evaluate(()=>window.play());assert.equal(await cue.getAttribute('data-m76-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play();window.cancel()});
  console.log('M76 confirmed success only, RTL, GSAP/native, close and reduced motion: '+width+'px '+theme);
 }await page.close();
}}finally{await browser.close();}
