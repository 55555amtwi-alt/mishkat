import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const src=readFileSync('src/components/InstallApp.tsx','utf8');
const code=ts.transpileModule(src,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const jsx=await import('react/jsx-runtime');
const render=(state,show=false)=>{const ex={};let i=0;new Function('exports','require',code)(ex,n=>{if(n==='react')return {...React,useState:()=>[i++===0?state:show,()=>{}],useEffect:()=>{},useRef:()=>({current:null}),useId:()=>':test:'};if(n==='react/jsx-runtime')return jsx;if(n.includes('build-version'))return {buildVersion:'test'};if(n.includes('install-motion'))return {animateInstallCue:()=>{}};if(n.endsWith('.css'))return {};throw Error(n)});return renderToStaticMarkup(React.createElement(ex.InstallApp));};
assert.ok(render('installed').includes('تم تأكيد تثبيته'));assert.ok(!render('installed').includes('m99-install-button'));
assert.ok(render('accepted').includes('بانتظار تأكيد المتصفح'));assert.ok(render('pending').includes('disabled=""'));
assert.ok(render('manual',true).includes('aria-expanded="true"'));assert.ok(render('ready').includes('تثبيت تطبيق مشكاة'));
for(const token of ['installPending=true','installPending=false','installConfirmed=true','installAccepted=true','event.prompt()','event.userChoice','appinstalled','display-mode: standalone','navigator.serviceWorker.register','/app-version.json'])assert.ok(src.includes(token),token);
const browser=await chromium.launch({headless:true});try{for(const width of [320,390,768,1024,1440]){const page=await browser.newPage({viewport:{width,height:900}});for(const theme of ['light','dark']){await page.setContent('<html dir="rtl"><body style="margin:0"><main class="mishkat '+theme+'">'+render('manual',true)+'</main></body></html>');await page.addStyleTag({content:['src/mishkat.css','src/m99-install-app.css'].map(p=>readFileSync(p,'utf8')).join('\n')});const b=page.getByRole('button',{name:'إخفاء خطوات الإضافة'});assert.ok(await b.isVisible());const g=await b.evaluate(e=>({h:e.getBoundingClientRect().height,w:e.clientWidth,sw:e.scrollWidth,r:e.getBoundingClientRect().right,l:e.getBoundingClientRect().left,v:innerWidth}));assert.ok(g.h>=44&&g.w>0&&g.sw<=g.w+1&&g.l>=-1&&g.r<=g.v+1,JSON.stringify(g));await b.focus();assert.ok(await b.evaluate(e=>e===document.activeElement));await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.m99-install-status').evaluate(e=>getComputedStyle(e).animationName),'none');await page.emulateMedia({reducedMotion:'no-preference'});console.log('M99 install UI '+width+'px '+theme);}await page.close();}}finally{await browser.close();}
