import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chromium} from 'playwright';
const transpile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const load=(code,require)=>{const exports={};new Function('exports','require',code)(exports,require);return exports;};
const motion=transpile('src/lib/account-info-motion.ts'),jsx=await import('react/jsx-runtime'),code=transpile('src/components/AccountInfo.tsx');
const resolve=(react,n)=>{if(n==='react')return react;if(n==='react/jsx-runtime')return jsx;if(n==='../lib/account-info-motion'||n==='../lib/account-edit-motion')return {};if(n==='./Ui')return {UiIcon:()=>React.createElement('span',null,'•')};if(n.endsWith('.css'))return {};throw Error(n);};
const {AccountInfoButton,AccountInfoRegion}=load(code,n=>resolve(React,n));
const fake={...React,useRef:v=>({current:v}),useEffect:()=>{}};
const {AccountInfoButton:invoke}=load(code,n=>resolve(fake,n));
let clicks=0;const tree=invoke({expanded:false,regionId:'demo',onClick:()=>clicks++});tree.props.onClick();assert.equal(clicks,1);
const h=React.createElement,button=(expanded,disabled=false)=>h(AccountInfoButton,{expanded,disabled,regionId:'demo',onClick(){}});
const region=h(AccountInfoRegion,{id:'demo'},h('div',{className:'staff-form'},h('b',null,'حساب تجريبي'),h('small',null,'رقم الهوية أو الجواز: DEMO'),h('small',null,'جوال ولي الأمر: غير مسجل'),h('div',{className:'owner-login-info'},'بيانات المالك التجريبية')));
assert.ok(!renderToStaticMarkup(button(false)).includes('aria-controls'));assert.ok(renderToStaticMarkup(button(true)).includes('aria-controls="demo"'));assert.ok(renderToStaticMarkup(button(false,true)).includes('disabled=""'));
const html=renderToStaticMarkup(h('main',{className:'mishkat light',dir:'rtl'},button(true),region));
const panel=readFileSync('src/components/AttendancePanel.tsx','utf8');for(const token of ['<AccountInfoButton','<AccountInfoRegion',"can('accounts')&&details?.id===p.id&&editing!==p.id","data.role==='owner'",'personDetails({data:{id}})','setDetails(null)','toggleAccountInfo(p.id)'])assert.ok(panel.includes(token),token);
const css=['src/mishkat.css','src/m37-account-info.css'].map(p=>readFileSync(p,'utf8')).join('\n');
const browser=await chromium.launch({headless:true});
try{for(const width of [320,390,768,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'});
 await page.setContent(html);await page.addStyleTag({content:css});await page.addScriptTag({path:'node_modules/gsap/dist/gsap.min.js'});
 await page.evaluate(code=>{const ex={};new Function('exports','require',code)(ex,n=>{if(n==='./ui-motion')return {motionAllowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,preloadGSAP:()=>Promise.resolve(window.fallback?null:window.gsap)};throw Error(n)});let stop;window.play=kind=>{stop?.();stop=ex.bindAccountInfoMotion(document.querySelector(kind==='toggle'?'[data-m37-toggle]':'[data-m37-region]'),kind)};window.cancel=()=>stop?.();},motion);
 const root=page.locator('[data-m37-region]'),btn=page.getByRole('button');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.querySelector('main').className='mishkat '+t;window.fallback=false;window.play('details')},theme);
  await page.waitForFunction(()=>document.querySelector('[data-m37-region]').dataset.m37Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m37-region]').dataset.m37Motion);
  assert.equal(await btn.getAttribute('aria-expanded'),'true');assert.equal(await root.getAttribute('id'),await btn.getAttribute('aria-controls'));
  assert.ok(await btn.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=-1&&r.right<=innerWidth+1;}));
  assert.ok(await root.evaluate(e=>{const r=e.getBoundingClientRect(),b=e.previousElementSibling.getBoundingClientRect();return r.top>=b.bottom-1&&r.left>=-1&&r.right<=innerWidth+1;}));
  assert.ok((await root.innerText()).includes('جوال ولي الأمر: غير مسجل'));
  await btn.focus();assert.ok(await btn.evaluate(e=>e===document.activeElement));
  await page.evaluate(()=>window.play('toggle'));await page.waitForFunction(()=>document.querySelector('[data-m37-toggle]').dataset.m37Motion==='gsap');await page.waitForFunction(()=>!document.querySelector('[data-m37-toggle]').dataset.m37Motion);
  await page.evaluate(()=>{window.fallback=true;window.play('details')});await page.waitForFunction(()=>document.querySelector('[data-m37-region]').dataset.m37Motion==='native');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('[data-m37-region]').dataset.m37Motion);
  assert.ok(await root.locator('.staff-form>small').evaluateAll(es=>es.every(e=>getComputedStyle(e).transform==='none')));
  await page.evaluate(()=>window.play('toggle'));assert.equal(await btn.getAttribute('data-m37-motion'),null);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>{window.play('details');window.cancel()});assert.equal(await root.getAttribute('data-m37-motion'),null);
  console.log('M37 information region, callback, accessible controls, GSAP/native, RTL, reduced motion: '+width+'px '+theme);
 }
 await page.evaluate(()=>{window.play('details');document.querySelector('[data-m37-region]').remove();window.cancel()});assert.equal(await root.count(),0);
 await page.close();
}}finally{await browser.close();}
